import { describe, expect, it } from "vitest";
import {
  agendaDelDia,
  avisoDeReservaRegistrada,
  Complejo,
  JORNADAS_DE_RESERVA_MANUAL,
  mensajeDeRegistro,
  mensajeDeTurnoOcupado,
  registrarReservaManual,
  vistaPublica,
  type CanchaDeAgenda,
  type OcupanteDeTurno,
  type ReservaDeAgenda,
  type SolicitudManual,
} from "@/dominio";

// HU-004 · Registrar a mano una reserva. Un test por escenario Gherkin de specs/HU-004/spec.md,
// con el mismo nombre, y tests de las reglas de su sección 7 que se prueban en el dominio.
// "El dueño y un cliente reservan el mismo turno al mismo tiempo" lo garantiza la base de datos:
// está en tests/integracion/registrar-reserva-manual.test.ts.
// Los tests salen de la spec: no se cambian para que pasen.

const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

function complejoPiloto() {
  const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });
  const c1 = complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
  const c2 = complejo.registrarCancha({ nombre: "Cancha 2", apertura: "18:00", cierre: "22:00", duracionMinutos: 60 });
  const c3 = complejo.registrarCancha({ nombre: "Cancha 3", apertura: "18:00", cierre: "01:00", duracionMinutos: 60 });
  return { complejo, c1, c2, c3 };
}

const { complejo, c1, c2, c3 } = complejoPiloto();

function solicitud(cambios: Partial<Omit<SolicitudManual, "cliente">> & { cliente?: Partial<SolicitudManual["cliente"]> } = {}): SolicitudManual {
  const { cliente, ...resto } = cambios;
  return {
    canchaId: c2.id,
    jornada: "2026-12-11",
    inicio: "20:00",
    autorizaDatos: true,
    ...resto,
    cliente: { nombre: "Andrés", apellido: "Gómez", celular: "3109876543", ...cliente },
  };
}

const sinReservas = { ahora: SABADO_5_A_LAS_10, reservasActivas: [] };

function ocupante(canchaId: string, desde: string, hasta: string, cliente?: { nombre: string; apellido: string }): OcupanteDeTurno {
  return { canchaId, inicioReal: enColombia(desde), finReal: enColombia(hasta), estado: "activa", cliente };
}

function rechazo(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (error) {
    return (error as Error).message;
  }
  return undefined;
}

describe("HU-004 · Registrar a mano una reserva", () => {
  it("Registrar una reserva que llegó por WhatsApp", () => {
    const reserva = registrarReservaManual(complejo, solicitud(), sinReservas);

    expect(mensajeDeRegistro(reserva)).toBe("Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00");
    expect(reserva).toMatchObject({
      canchaId: c2.id,
      jornada: "2026-12-11",
      inicio: "20:00",
      fin: "21:00",
      origen: "manual",
      autorizacionEn: SABADO_5_A_LAS_10,
      cliente: { nombre: "Andrés", apellido: "Gómez", celular: "3109876543", equipo: null },
    });

    // En la agenda del dueño: ocupado por "Andrés Gómez" con origen "manual".
    const canchas: CanchaDeAgenda[] = complejo.canchas.map((c) => ({ ...c, eliminadaEn: null }));
    const guardada: ReservaDeAgenda = {
      id: "r1",
      canchaId: reserva.canchaId,
      jornada: reserva.jornada,
      inicioReal: reserva.inicioReal,
      finReal: reserva.finReal,
      estado: "activa",
      origen: reserva.origen,
      cliente: reserva.cliente,
    };
    const agenda = agendaDelDia({ canchas, reservas: [guardada], ahora: SABADO_5_A_LAS_10, jornada: "2026-12-11" });
    expect(agenda.canchas.find((c) => c.id === c2.id)?.entradas.find((e) => e.inicio === "20:00")).toMatchObject({
      estado: "ocupado",
      reserva: { nombre: "Andrés Gómez", origen: "manual" },
    });

    // En el link público: "Ocupado", sin datos personales.
    const vista = vistaPublica(complejo, "2026-12-11", [guardada], SABADO_5_A_LAS_10);
    const turno = "canchas" in vista ? vista.canchas.find((c) => c.nombre === "Cancha 2")?.turnos.find((t) => t.inicio === "20:00") : undefined;
    expect(turno?.estado).toBe("ocupado");
    expect(JSON.stringify(vista)).not.toContain("Gómez");
  });

  it("Reservar a más de 7 días", () => {
    const reserva = registrarReservaManual(complejo, solicitud({ canchaId: c1.id, jornada: "2026-12-20", inicio: "18:00" }), sinReservas);

    expect(mensajeDeRegistro(reserva)).toBe("Reserva registrada: Cancha 1, domingo 20 de diciembre, 18:00");
  });

  it("Reservar el último día permitido", () => {
    const reserva = registrarReservaManual(complejo, solicitud({ canchaId: c1.id, jornada: "2027-03-05", inicio: "18:00" }), sinReservas);

    expect(mensajeDeRegistro(reserva)).toBe("Reserva registrada: Cancha 1, viernes 5 de marzo, 18:00");
  });

  it("Reservar a más de 90 días", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ canchaId: c1.id, jornada: "2027-03-06", inicio: "18:00" }), sinReservas))).toBe(
      "Solo puedes registrar reservas hasta 90 días adelante",
    );
  });

  it("Sin marcar la autorización del cliente", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ autorizaDatos: false }), sinReservas))).toBe(
      "Confirma que el cliente autorizó el uso de sus datos",
    );
  });

  it("Turno ya reservado desde el link", () => {
    const contexto = {
      ahora: SABADO_5_A_LAS_10,
      reservasActivas: [ocupante(c2.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Camilo", apellido: "Rojas" })],
    };

    expect(rechazo(() => registrarReservaManual(complejo, solicitud(), contexto))).toBe("Este horario ya está reservado por Camilo Rojas");
  });

  it("Registrar un turno que ya empezó", () => {
    const contexto = { ahora: enColombia("2026-12-05T20:15"), reservasActivas: [] };

    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ jornada: "2026-12-05", inicio: "20:00" }), contexto))).toBe(
      "Este horario ya pasó",
    );
  });

  it("Falta el celular", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ cliente: { celular: "" } }), sinReservas))).toBe(
      "Escribe un celular de 10 dígitos que empiece por 3",
    );
  });

  it("Falta el apellido", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ cliente: { apellido: "" } }), sinReservas))).toBe(
      "Escribe el apellido del cliente",
    );
  });
});

// specs/HU-004/spec.md §7: reglas que se prueban en el dominio, sin Gherkin.
describe("HU-004 · reglas sin escenario", () => {
  it("R1a: una cancha que no existe, eliminada o de otro complejo se rechaza", () => {
    const otro = Complejo.crear({ nombre: "Otro" }).registrarCancha({ nombre: "Cancha 2", apertura: "18:00", cierre: "22:00", duracionMinutos: 60 });

    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ canchaId: otro.id }), sinReservas))).toBe(
      "Esa cancha ya no existe. Recarga la página",
    );
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ canchaId: "no-existe" }), sinReservas))).toBe(
      "Esa cancha ya no existe. Recarga la página",
    );
  });

  it("R2: el celular se normaliza y el equipo es opcional", () => {
    const reserva = registrarReservaManual(complejo, solicitud({ cliente: { celular: "+57 310-987 6543", equipo: "  " } }), sinReservas);

    expect(reserva.cliente).toMatchObject({ celular: "3109876543", equipo: null });
  });

  it.each([
    [{ nombre: "  " }, "Escribe el nombre del cliente"],
    [{ nombre: "A".repeat(41) }, "El nombre puede tener máximo 40 caracteres"],
    [{ apellido: "G".repeat(41) }, "El apellido puede tener máximo 40 caracteres"],
    [{ equipo: "E".repeat(41) }, "El equipo puede tener máximo 40 caracteres"],
    [{ celular: "2109876543" }, "Escribe un celular de 10 dígitos que empiece por 3"],
  ])("R2: datos del cliente %j → %s", (cliente, mensaje) => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ cliente }), sinReservas))).toBe(mensaje);
  });

  it("R4a: una hora que no es un turno de la cancha se rechaza", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ inicio: "20:30" }), sinReservas))).toBe("Ese horario no está disponible");
  });

  it("R5: una jornada anterior a hoy es un horario que ya pasó", () => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ jornada: "2026-12-04" }), sinReservas))).toBe("Este horario ya pasó");
  });

  it("R5: el turno de las 00:00 de la última jornada permitida se acepta, aunque ocurra al día siguiente", () => {
    const reserva = registrarReservaManual(complejo, solicitud({ canchaId: c3.id, jornada: "2027-03-05", inicio: "00:00" }), sinReservas);

    expect(reserva.inicioReal).toEqual(enColombia("2027-03-06T00:00"));
  });

  it("R5: de madrugada, el límite se cuenta desde la jornada que sigue abierta", () => {
    const madrugada = { ahora: enColombia("2026-12-06T00:30"), reservasActivas: [] };

    expect(JORNADAS_DE_RESERVA_MANUAL).toBe(90);
    expect(registrarReservaManual(complejo, solicitud({ canchaId: c1.id, jornada: "2027-03-05", inicio: "18:00" }), madrugada).jornada).toBe("2027-03-05");
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ canchaId: c1.id, jornada: "2027-03-06", inicio: "18:00" }), madrugada))).toBe(
      "Solo puedes registrar reservas hasta 90 días adelante",
    );
  });

  it("R6a: la reserva dura lo que dura el turno de la cancha (90 minutos)", () => {
    const con90 = Complejo.crear({ nombre: "Con 90" });
    const larga = con90.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 90 });

    const reserva = registrarReservaManual(con90, solicitud({ canchaId: larga.id, inicio: "17:30" }), sinReservas);

    expect([reserva.inicio, reserva.fin]).toEqual(["17:30", "19:00"]);
  });

  it("R7a: si la reserva existente no tiene apellido, se muestra solo el nombre", () => {
    const contexto = {
      ahora: SABADO_5_A_LAS_10,
      reservasActivas: [ocupante(c2.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Camilo", apellido: "" })],
    };

    expect(rechazo(() => registrarReservaManual(complejo, solicitud(), contexto))).toBe("Este horario ya está reservado por Camilo");
  });

  it("R7: una reserva cancelada o de otra cancha no ocupa el turno", () => {
    const contexto = {
      ahora: SABADO_5_A_LAS_10,
      reservasActivas: [
        { ...ocupante(c2.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Camilo", apellido: "Rojas" }), estado: "cancelada" as const },
        ocupante(c1.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Pedro", apellido: "Ruiz" }),
      ],
    };

    expect(registrarReservaManual(complejo, solicitud(), contexto).inicio).toBe("20:00");
  });

  it("R7b: si el turno pisa varias reservas, se nombra la que empieza primero", () => {
    const con90 = Complejo.crear({ nombre: "Con 90" });
    const larga = con90.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 90 });
    const contexto = {
      ahora: SABADO_5_A_LAS_10,
      reservasActivas: [
        ocupante(larga.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Pedro", apellido: "Ruiz" }),
        ocupante(larga.id, "2026-12-11T19:00", "2026-12-11T20:00", { nombre: "Camilo", apellido: "Rojas" }),
      ],
    };

    expect(rechazo(() => registrarReservaManual(con90, solicitud({ canchaId: larga.id, inicio: "19:00" }), contexto))).toBe(
      "Este horario ya está reservado por Camilo Rojas",
    );
  });

  it("R7b: si no se puede leer quién tiene el turno, el mensaje va sin nombre", () => {
    expect(mensajeDeTurnoOcupado([])).toBe("Este horario ya está reservado");
    expect(mensajeDeTurnoOcupado([ocupante(c2.id, "2026-12-11T20:00", "2026-12-11T21:00")])).toBe("Este horario ya está reservado");
  });

  it.each([
    ["todo mal: primero el nombre", solicitud({ canchaId: "x", jornada: "2027-12-01", inicio: "20:30", autorizaDatos: false, cliente: { nombre: "", apellido: "", celular: "1" } }), "Escribe el nombre del cliente"],
    ["celular y autorización: primero el celular", solicitud({ autorizaDatos: false, cliente: { celular: "1" } }), "Escribe un celular de 10 dígitos que empiece por 3"],
    ["autorización y cancha: primero la autorización", solicitud({ autorizaDatos: false, canchaId: "x" }), "Confirma que el cliente autorizó el uso de sus datos"],
    ["cancha y límite: primero la cancha", solicitud({ canchaId: "x", jornada: "2027-12-01" }), "Esa cancha ya no existe. Recarga la página"],
    ["límite y hora: primero el límite", solicitud({ jornada: "2027-12-01", inicio: "20:30" }), "Solo puedes registrar reservas hasta 90 días adelante"],
  ])("R11: orden de validación (%s)", (_caso, pedida, mensaje) => {
    const contexto = {
      ahora: SABADO_5_A_LAS_10,
      reservasActivas: [ocupante(c2.id, "2026-12-11T20:00", "2026-12-11T21:00", { nombre: "Camilo", apellido: "Rojas" })],
    };
    expect(rechazo(() => registrarReservaManual(complejo, pedida, contexto))).toBe(mensaje);
  });

  it("R11: hora que no es turno antes que turno pasado, y turno pasado antes que ocupado", () => {
    const a_las_20_15 = {
      ahora: enColombia("2026-12-05T20:15"),
      reservasActivas: [ocupante(c2.id, "2026-12-05T20:00", "2026-12-05T21:00", { nombre: "Camilo", apellido: "Rojas" })],
    };
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ jornada: "2026-12-05", inicio: "19:30" }), a_las_20_15))).toBe(
      "Ese horario no está disponible",
    );
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ jornada: "2026-12-05", inicio: "20:00" }), a_las_20_15))).toBe(
      "Este horario ya pasó",
    );
  });

  it("el mensaje de un turno de medianoche usa el día de la jornada", () => {
    const reserva = registrarReservaManual(complejo, solicitud({ canchaId: c3.id, jornada: "2026-12-10", inicio: "00:00" }), sinReservas);

    expect(mensajeDeRegistro(reserva)).toBe("Reserva registrada: Cancha 3, jueves 10 de diciembre, 00:00");
  });

  it("R4: en la agenda, solo los turnos libres que no han empezado, de canchas activas, son registrables", () => {
    const canchas: CanchaDeAgenda[] = [
      { id: "c1", nombre: "Cancha 1", apertura: "18:00", cierre: "22:00", duracionMinutos: 60, eliminadaEn: null },
      { id: "c9", nombre: "Cancha 9", apertura: "18:00", cierre: "22:00", duracionMinutos: 60, eliminadaEn: enColombia("2026-12-05T18:00") },
    ];
    const reserva = (canchaId: string, desde: string, hasta: string): ReservaDeAgenda => ({
      id: `${canchaId}-${desde}`,
      canchaId,
      jornada: "2026-12-05",
      inicioReal: enColombia(desde),
      finReal: enColombia(hasta),
      estado: "activa",
      origen: "link",
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: null },
    });
    const reservas = [reserva("c1", "2026-12-05T18:00", "2026-12-05T19:00"), reserva("c9", "2026-12-05T18:00", "2026-12-05T19:00")];

    const hoy = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-05T19:20"), jornada: "2026-12-05" });
    const pasado = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-07T10:00"), jornada: "2026-12-05" });

    expect(hoy.canchas.find((c) => c.id === "c1")?.entradas.map((e) => [e.inicio, e.registrable])).toEqual([
      ["18:00", false],
      ["19:00", false],
      ["20:00", true],
      ["21:00", true],
    ]);
    expect(hoy.canchas.find((c) => c.id === "c9")?.entradas.every((e) => !e.registrable)).toBe(true);
    expect(pasado.canchas.flatMap((c) => c.entradas).every((e) => !e.registrable)).toBe(true);
  });

  // Revisión de HU-004 (2026-12-07).
  it.each(["2026-12-10x", "2027-02-30", "abc", ""])("R4a: una jornada que no es una fecha real (%s) no es un horario disponible", (jornada) => {
    expect(rechazo(() => registrarReservaManual(complejo, solicitud({ jornada }), sinReservas))).toBe("Ese horario no está disponible");
  });

  it("R4 con R5: en la agenda, los turnos después del límite de 90 jornadas no son registrables", () => {
    const canchas: CanchaDeAgenda[] = [{ id: "c1", nombre: "Cancha 1", apertura: "18:00", cierre: "20:00", duracionMinutos: 60, eliminadaEn: null }];
    const ultimo = agendaDelDia({ canchas, reservas: [], ahora: SABADO_5_A_LAS_10, jornada: "2027-03-05" });
    const despues = agendaDelDia({ canchas, reservas: [], ahora: SABADO_5_A_LAS_10, jornada: "2027-03-06" });

    expect(ultimo.canchas[0].entradas.map((e) => e.registrable)).toEqual([true, true]);
    expect(despues.canchas[0].entradas.map((e) => e.registrable)).toEqual([false, false]);
  });

  it("R10: el aviso de registro solo sale para una reserva manual de ese día", () => {
    const canchas: CanchaDeAgenda[] = [{ id: "c2", nombre: "Cancha 2", apertura: "18:00", cierre: "22:00", duracionMinutos: 60, eliminadaEn: null }];
    const reserva = (id: string, desde: string, origen: "link" | "manual"): ReservaDeAgenda => ({
      id,
      canchaId: "c2",
      jornada: "2026-12-11",
      inicioReal: enColombia(`2026-12-11T${desde}`),
      finReal: new Date(enColombia(`2026-12-11T${desde}`).getTime() + 60 * 60 * 1000),
      estado: "activa",
      origen,
      cliente: { nombre: "Andrés", apellido: "Gómez", celular: "3109876543", equipo: null },
    });
    const agenda = agendaDelDia({
      canchas,
      reservas: [reserva("manual-1", "20:00", "manual"), reserva("link-1", "19:00", "link")],
      ahora: SABADO_5_A_LAS_10,
      jornada: "2026-12-11",
    });

    expect(avisoDeReservaRegistrada(agenda, "manual-1")).toBe("Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00");
    expect(avisoDeReservaRegistrada(agenda, "link-1")).toBeUndefined();
    expect(avisoDeReservaRegistrada(agenda, "no-existe")).toBeUndefined();
    expect(avisoDeReservaRegistrada(agenda, undefined)).toBeUndefined();
  });
});
