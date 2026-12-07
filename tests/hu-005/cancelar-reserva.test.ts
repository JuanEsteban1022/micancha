import { describe, expect, it } from "vitest";
import {
  agendaDelDia,
  avisoDeReservaCancelada,
  comprobarCancelable,
  Complejo,
  mensajeDeCancelacion,
  MOTIVOS_SUGERIDOS,
  validarCancelacion,
  vistaPublica,
  type CanchaDeAgenda,
  type ReservaACancelar,
  type ReservaDeAgenda,
} from "@/dominio";

// HU-005 · Cancelar una reserva. Un test por escenario Gherkin de specs/HU-005/spec.md, con el
// mismo nombre, y tests de las reglas de su sección 7 que se prueban en el dominio. Lo que guarda
// la base y la cancelación simultánea están en tests/integracion/cancelar-reserva.test.ts.
// Los tests salen de la spec: no se cambian para que pasen.

const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

function reservaDe(cambios: Partial<ReservaACancelar> = {}): ReservaACancelar {
  return {
    id: "r1",
    cancha: "Cancha 1",
    jornada: "2026-12-05",
    inicioReal: enColombia("2026-12-05T19:00"),
    finReal: enColombia("2026-12-05T20:00"),
    estado: "activa",
    cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567" },
    ...cambios,
  };
}

function rechazo(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return (error as Error).message;
  }
  return undefined;
}

describe("HU-005 · Cancelar una reserva", () => {
  it("Cancelar a pedido del cliente", () => {
    const ahora = enColombia("2026-12-05T15:00");
    const reserva = reservaDe();

    const cancelacion = validarCancelacion(reserva, "Lluvia", ahora);

    expect(cancelacion).toMatchObject({ motivo: "Lluvia", canceladaEn: enColombia("2026-12-05T15:00") });
    expect(mensajeDeCancelacion(reserva)).toBe("Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00");

    // El turno vuelve a aparecer libre en la agenda y en el link público.
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });
    const c1 = complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    const cancelada: ReservaDeAgenda = {
      id: "r1",
      canchaId: c1.id,
      jornada: "2026-12-05",
      inicioReal: reserva.inicioReal,
      finReal: reserva.finReal,
      estado: "cancelada",
      origen: "link",
      cliente: { ...reserva.cliente, equipo: null },
    };
    const canchas: CanchaDeAgenda[] = complejo.canchas.map((c) => ({ ...c, eliminadaEn: null }));
    const agenda = agendaDelDia({ canchas, reservas: [cancelada], ahora, jornada: "2026-12-05" });
    expect(agenda.canchas[0].entradas.find((e) => e.inicio === "19:00")?.estado).toBe("libre");
    const vista = vistaPublica(complejo, "2026-12-05", [cancelada], ahora);
    const turno = "canchas" in vista ? vista.canchas[0].turnos.find((t) => t.inicio === "19:00") : undefined;
    expect(turno?.estado).toBe("libre");
  });

  it("Cancelar una reserva falsa", () => {
    const reserva = reservaDe({
      cancha: "Cancha 2",
      inicioReal: enColombia("2026-12-05T20:00"),
      finReal: enColombia("2026-12-05T21:00"),
      cliente: { nombre: "Pepito", apellido: "Pérez", celular: "3000000000" },
    });

    expect(validarCancelacion(reserva, "Reserva falsa", enColombia("2026-12-05T11:00")).motivo).toBe("Reserva falsa");
  });

  it("Cancelar sin motivo", () => {
    const reserva = reservaDe();

    expect(rechazo(() => validarCancelacion(reserva, "", enColombia("2026-12-05T15:00")))).toBe("Escribe el motivo de la cancelación");
    expect(reserva.estado).toBe("activa");
  });

  it("Motivo demasiado largo", () => {
    const reserva = reservaDe();

    expect(rechazo(() => validarCancelacion(reserva, "x".repeat(101), enColombia("2026-12-05T15:00")))).toBe(
      "El motivo puede tener máximo 100 caracteres",
    );
    expect(reserva.estado).toBe("activa");
  });

  it("Cancelar un turno que ya empezó", () => {
    const reserva = reservaDe();

    expect(rechazo(() => validarCancelacion(reserva, "Falta de quórum", enColombia("2026-12-05T19:10")))).toBe(
      "No se puede cancelar un turno que ya empezó",
    );
    expect(reserva.estado).toBe("activa");
  });

  it("Cancelar una reserva que ya estaba cancelada", () => {
    const reserva = reservaDe({ estado: "cancelada" });

    expect(rechazo(() => validarCancelacion(reserva, "Falta de quórum", enColombia("2026-12-05T15:00")))).toBe(
      "Esta reserva ya estaba cancelada",
    );
  });
});

// specs/HU-005/spec.md §7: reglas que se prueban en el dominio, sin Gherkin.
describe("HU-005 · reglas sin escenario", () => {
  const A_LAS_15 = enColombia("2026-12-05T15:00");

  it("R1/R3a: una reserva que no existe (o de otro complejo) se rechaza", () => {
    expect(rechazo(() => validarCancelacion(null, "Lluvia", A_LAS_15))).toBe("Esta reserva ya no existe");
  });

  it("R3: justo a la hora de inicio, el turno ya empezó", () => {
    expect(rechazo(() => validarCancelacion(reservaDe(), "Lluvia", enColombia("2026-12-05T19:00")))).toBe(
      "No se puede cancelar un turno que ya empezó",
    );
    expect(validarCancelacion(reservaDe(), "Lluvia", enColombia("2026-12-05T18:59")).motivo).toBe("Lluvia");
  });

  it("R3: un turno de medianoche se decide por su hora real, y el mensaje usa el día de la jornada", () => {
    const deMedianoche = reservaDe({
      cancha: "Cancha 3",
      jornada: "2026-12-05",
      inicioReal: enColombia("2026-12-06T00:00"),
      finReal: enColombia("2026-12-06T01:00"),
    });

    expect(validarCancelacion(deMedianoche, "Lluvia", enColombia("2026-12-05T23:30")).motivo).toBe("Lluvia");
    expect(rechazo(() => validarCancelacion(deMedianoche, "Lluvia", enColombia("2026-12-06T00:05")))).toBe(
      "No se puede cancelar un turno que ya empezó",
    );
    expect(mensajeDeCancelacion(deMedianoche)).toBe("Reserva cancelada: Cancha 3, sábado 5 de diciembre, 00:00");
  });

  it("R3: una reserva fuera de la grilla se cancela con su hora real", () => {
    const fueraDeGrilla = reservaDe({ inicioReal: enColombia("2026-12-05T19:30"), finReal: enColombia("2026-12-05T20:30") });

    expect(mensajeDeCancelacion(fueraDeGrilla)).toBe("Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:30");
  });

  it.each([
    ["  Lluvia  ", "Lluvia"],
    ["x".repeat(100), "x".repeat(100)],
    [`  ${"x".repeat(100)}  `, "x".repeat(100)],
    ["⚽".repeat(100), "⚽".repeat(100)],
  ])("R4: el motivo %j se acepta y se guarda como %j", (escrito, guardado) => {
    expect(validarCancelacion(reservaDe(), escrito, A_LAS_15).motivo).toBe(guardado);
  });

  it("R4: los emojis cuentan como un carácter (101 emojis son demasiados)", () => {
    expect(rechazo(() => validarCancelacion(reservaDe(), "⚽".repeat(101), A_LAS_15))).toBe("El motivo puede tener máximo 100 caracteres");
  });

  it("R4: un motivo de solo espacios está vacío", () => {
    expect(rechazo(() => validarCancelacion(reservaDe(), "   ", A_LAS_15))).toBe("Escribe el motivo de la cancelación");
  });

  it("R4a: las sugerencias del motivo", () => {
    expect(MOTIVOS_SUGERIDOS).toEqual(["Lluvia", "Falta de quórum", "Reserva falsa", "A pedido del cliente"]);
  });

  it.each([
    ["inexistente antes que motivo vacío", null, "", A_LAS_15, "Esta reserva ya no existe"],
    ["cancelada antes que empezada", reservaDe({ estado: "cancelada" }), "", enColombia("2026-12-05T19:10"), "Esta reserva ya estaba cancelada"],
    ["empezada antes que motivo vacío", reservaDe(), "", enColombia("2026-12-05T19:10"), "No se puede cancelar un turno que ya empezó"],
    ["empezada antes que motivo largo", reservaDe(), "x".repeat(101), enColombia("2026-12-05T19:10"), "No se puede cancelar un turno que ya empezó"],
  ])("R12: orden de validación (%s)", (_caso, reserva, motivo, ahora, mensaje) => {
    expect(rechazo(() => validarCancelacion(reserva, motivo, ahora))).toBe(mensaje);
  });

  it("R10a: al abrir la pantalla se comprueba lo mismo que al cancelar, sin el motivo", () => {
    expect(comprobarCancelable(reservaDe(), A_LAS_15).id).toBe("r1");
    expect(rechazo(() => comprobarCancelable(null, A_LAS_15))).toBe("Esta reserva ya no existe");
    expect(rechazo(() => comprobarCancelable(reservaDe({ estado: "cancelada" }), A_LAS_15))).toBe("Esta reserva ya estaba cancelada");
    expect(rechazo(() => comprobarCancelable(reservaDe(), enColombia("2026-12-05T19:05")))).toBe("No se puede cancelar un turno que ya empezó");
  });

  it("R11a: el aviso sale solo para una reserva cancelada de la jornada que se ve", () => {
    expect(avisoDeReservaCancelada(reservaDe({ estado: "cancelada" }), "2026-12-05")).toBe(
      "Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00",
    );
    expect(avisoDeReservaCancelada(reservaDe({ estado: "activa" }), "2026-12-05")).toBeUndefined();
    expect(avisoDeReservaCancelada(reservaDe({ estado: "cancelada" }), "2026-12-06")).toBeUndefined();
    expect(avisoDeReservaCancelada(null, "2026-12-05")).toBeUndefined();
  });

  it("R9: en la agenda, solo las reservas que no han empezado son cancelables", () => {
    const canchas: CanchaDeAgenda[] = [{ id: "c1", nombre: "Cancha 1", apertura: "18:00", cierre: "22:00", duracionMinutos: 60, eliminadaEn: null }];
    const reserva = (id: string, desde: string, hasta: string): ReservaDeAgenda => ({
      id,
      canchaId: "c1",
      jornada: "2026-12-05",
      inicioReal: enColombia(desde),
      finReal: enColombia(hasta),
      estado: "activa",
      origen: "link",
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: null },
    });
    const reservas = [reserva("a", "2026-12-05T18:00", "2026-12-05T19:00"), reserva("b", "2026-12-05T20:00", "2026-12-05T21:00")];

    const hoy = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-05T19:20"), jornada: "2026-12-05" });
    const pasado = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-07T10:00"), jornada: "2026-12-05" });

    expect(hoy.canchas[0].entradas.map((e) => [e.inicio, e.estado, e.cancelable])).toEqual([
      ["18:00", "ocupado", false],
      ["19:00", "libre", false],
      ["20:00", "ocupado", true],
      ["21:00", "libre", false],
    ]);
    expect(pasado.canchas.flatMap((c) => c.entradas).every((e) => !e.cancelable)).toBe(true);
  });
});
