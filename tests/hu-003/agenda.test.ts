import { describe, expect, it } from "vitest";
import {
  agendaDelDia,
  agendaDeLaSemana,
  enlacesDeContacto,
  jornadaDeHoy,
  jornadaPedidaOHoy,
  nombreCompleto,
  sumarDias,
  vistaPublica,
  Complejo,
  type AgendaDelDia,
  type CanchaDeAgenda,
  type ReservaDeAgenda,
} from "@/dominio";

// HU-003 · Ver la agenda del día y de la semana. Un test por escenario Gherkin de
// specs/HU-003/spec.md, con el mismo nombre, y tests de las reglas de su sección 7.
// Los tests salen de la spec: no se cambian para que pasen.

const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

function cancha(id: string, nombre: string, apertura: string, cierre: string, duracionMinutos = 60, eliminadaEn: Date | null = null): CanchaDeAgenda {
  return { id, nombre, apertura, cierre, duracionMinutos, eliminadaEn };
}

let siguienteId = 1;
function reserva(
  canchaId: string,
  jornada: string,
  desde: string,
  hasta: string,
  cliente: Partial<ReservaDeAgenda["cliente"]> & { nombre: string },
  extra: Partial<Pick<ReservaDeAgenda, "estado" | "origen">> = {},
): ReservaDeAgenda {
  return {
    id: `r${siguienteId++}`,
    canchaId,
    jornada,
    inicioReal: enColombia(desde),
    finReal: enColombia(hasta),
    estado: extra.estado ?? "activa",
    origen: extra.origen ?? "link",
    cliente: { apellido: "", celular: "3001234567", equipo: null, ...cliente },
  };
}

/** "Cancha 1 · 19:00 · Camilo Rojas · 3001234567 · Los Pibes · link" (R3a: describe los datos, no la pantalla). */
function lineasOcupadas(agenda: AgendaDelDia): string[] {
  return agenda.canchas.flatMap((c) =>
    c.entradas
      .filter((e) => e.estado === "ocupado")
      .map((e) =>
        [`${c.nombre}${c.eliminada ? " (eliminada)" : ""}`, e.inicio, e.reserva?.nombre, e.reserva?.celular, e.reserva?.equipo, e.reserva?.origen]
          .filter(Boolean)
          .join(" · "),
      ),
  );
}

const libres = (agenda: AgendaDelDia, nombre: string) =>
  agenda.canchas.find((c) => c.nombre === nombre)?.entradas.filter((e) => e.estado === "libre").map((e) => e.inicio);

describe("HU-003 · Ver la agenda del día y de la semana", () => {
  it("Ver la agenda del día", () => {
    const canchas = [cancha("c1", "Cancha 1", "18:00", "22:00"), cancha("c2", "Cancha 2", "18:00", "22:00")];
    const reservas = [
      reserva("c1", "2026-12-05", "2026-12-05T19:00", "2026-12-05T20:00", { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: "Los Pibes" }),
      reserva("c2", "2026-12-05", "2026-12-05T20:00", "2026-12-05T21:00", { nombre: "Andrés", apellido: "Gómez", celular: "3109876543" }, { origen: "manual" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: jornadaDeHoy(SABADO_5_A_LAS_10) });

    expect(lineasOcupadas(agenda)).toEqual([
      "Cancha 1 · 19:00 · Camilo Rojas · 3001234567 · Los Pibes · link",
      "Cancha 2 · 20:00 · Andrés Gómez · 3109876543 · manual",
    ]);
    expect(libres(agenda, "Cancha 1")).toEqual(["18:00", "20:00", "21:00"]);
    expect(libres(agenda, "Cancha 2")).toEqual(["18:00", "19:00", "21:00"]);
  });

  it("Ver la agenda de la semana", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00")];
    const reservas = [reserva("c1", "2026-12-10", "2026-12-10T19:00", "2026-12-10T20:00", { nombre: "Camilo", apellido: "Rojas" })];

    const semana = agendaDeLaSemana({ canchas, reservas, ahora: SABADO_5_A_LAS_10, desde: jornadaDeHoy(SABADO_5_A_LAS_10) });

    expect(semana.map((d) => d.jornada)).toEqual([
      "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11",
    ]);
    const jueves = semana.find((d) => d.jornada === "2026-12-10");
    expect(jueves && lineasOcupadas(jueves).map((l) => l.split(" · ").slice(0, 2).join(" · "))).toEqual(["Cancha 1 · 19:00"]);
  });

  it("Ver una reserva de una semana posterior", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00")];
    const reservas = [
      reserva("c1", "2026-12-20", "2026-12-20T18:00", "2026-12-20T19:00", { nombre: "Andrés", apellido: "Gómez" }, { origen: "manual" }),
    ];
    const dosSemanasDespues = sumarDias(sumarDias(jornadaDeHoy(SABADO_5_A_LAS_10), 7), 7);

    const semana = agendaDeLaSemana({ canchas, reservas, ahora: SABADO_5_A_LAS_10, desde: dosSemanasDespues });

    expect([semana[0].jornada, semana[6].jornada]).toEqual(["2026-12-19", "2026-12-25"]);
    const domingo = semana.find((d) => d.jornada === "2026-12-20");
    expect(domingo?.canchas[0].entradas.find((e) => e.estado === "ocupado")).toMatchObject({
      inicio: "18:00",
      reserva: { nombre: "Andrés Gómez" },
    });
  });

  it("Ver una semana pasada", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00")];
    const reservas = [reserva("c1", "2026-12-01", "2026-12-01T19:00", "2026-12-01T20:00", { nombre: "Andrés", apellido: "Gómez" })];
    const unaSemanaAntes = sumarDias(jornadaDeHoy(SABADO_5_A_LAS_10), -7);

    const semana = agendaDeLaSemana({ canchas, reservas, ahora: SABADO_5_A_LAS_10, desde: unaSemanaAntes });

    expect([semana[0].jornada, semana[6].jornada]).toEqual(["2026-11-28", "2026-12-04"]);
    const martes = semana.find((d) => d.jornada === "2026-12-01");
    expect(martes && lineasOcupadas(martes).map((l) => l.split(" · ").slice(0, 3).join(" · "))).toEqual([
      "Cancha 1 · 19:00 · Andrés Gómez",
    ]);
  });

  it("Turno de medianoche en la jornada de apertura", () => {
    const canchas = [cancha("c3", "Cancha 3", "18:00", "01:00")];
    const reservas = [reserva("c3", "2026-12-10", "2026-12-11T00:00", "2026-12-11T01:00", { nombre: "Camilo", apellido: "Rojas" })];

    const jueves = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-10" });
    const viernes = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-11" });

    const entradasJueves = jueves.canchas[0].entradas;
    expect(entradasJueves.at(-1)).toMatchObject({ inicio: "00:00", estado: "ocupado", reserva: { nombre: "Camilo Rojas" } });
    expect(lineasOcupadas(viernes)).toEqual([]);
  });

  it("De madrugada, hoy sigue siendo la jornada anterior", () => {
    const ahora = enColombia("2026-12-06T00:30");
    const canchas = [cancha("c3", "Cancha 3", "22:00", "03:00")];
    const reservas = [reserva("c3", "2026-12-05", "2026-12-06T01:00", "2026-12-06T02:00", { nombre: "Camilo", apellido: "Rojas" })];

    const agenda = agendaDelDia({ canchas, reservas, ahora, jornada: jornadaDeHoy(ahora) });

    expect(agenda.jornada).toBe("2026-12-05");
    expect(lineasOcupadas(agenda).map((l) => l.split(" · ").slice(0, 3).join(" · "))).toEqual(["Cancha 3 · 01:00 · Camilo Rojas"]);
  });

  it("Una reserva cancelada no ocupa el turno", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00")];
    const reservas = [
      reserva("c1", "2026-12-05", "2026-12-05T19:00", "2026-12-05T20:00", { nombre: "Camilo", apellido: "Rojas" }, { estado: "cancelada" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-05" });

    expect(agenda.canchas[0].entradas.find((e) => e.inicio === "19:00")?.estado).toBe("libre");
  });

  it("Una cancha eliminada conserva sus reservas en días pasados", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00"), cancha("c3", "Cancha 3", "16:00", "23:00", 60, enColombia("2026-12-04T09:00"))];
    const reservas = [reserva("c3", "2026-12-03", "2026-12-03T19:00", "2026-12-03T20:00", { nombre: "Camilo", apellido: "Rojas" })];

    const jueves3 = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-03" });
    const hoy = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-05" });

    expect(lineasOcupadas(jueves3).map((l) => l.split(" · ").slice(0, 3).join(" · "))).toEqual([
      "Cancha 3 (eliminada) · 19:00 · Camilo Rojas",
    ]);
    expect(hoy.canchas.map((c) => c.nombre)).not.toContain("Cancha 3");
  });

  it("El link público no muestra datos personales", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });
    const c1 = complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    const deCamilo = reserva(c1.id, "2026-12-05", "2026-12-05T19:00", "2026-12-05T20:00", { nombre: "Camilo", apellido: "Rojas", celular: "3001234567" });

    const vista = vistaPublica(complejo, "2026-12-05", [deCamilo], SABADO_5_A_LAS_10);

    const turno = "canchas" in vista ? vista.canchas[0].turnos.find((t) => t.inicio === "19:00") : undefined;
    expect(turno?.estado).toBe("ocupado");
    const loQueVeElCliente = JSON.stringify(vista);
    expect(loQueVeElCliente).not.toContain("Camilo");
    expect(loQueVeElCliente).not.toContain("Rojas");
    expect(loQueVeElCliente).not.toContain("3001234567");
  });
});

// specs/HU-003/spec.md §7: reglas que se prueban sin Gherkin.
describe("HU-003 · reglas sin escenario", () => {
  it("R3: si el apellido está vacío se muestra solo el nombre", () => {
    expect(nombreCompleto("Camilo", "Rojas")).toBe("Camilo Rojas");
    expect(nombreCompleto("Camilo", "")).toBe("Camilo");
    expect(nombreCompleto(" Camilo ", "  ")).toBe("Camilo");
  });

  it("R3b: enlaces para llamar y abrir WhatsApp con el indicativo 57", () => {
    expect(enlacesDeContacto("3001234567")).toEqual({ llamar: "tel:+573001234567", whatsapp: "https://wa.me/573001234567" });
  });

  it("R3c: en la jornada de hoy, los turnos que ya empezaron quedan marcados como pasados", () => {
    const canchas = [cancha("c1", "Cancha 1", "18:00", "22:00")];
    const reservas = [reserva("c1", "2026-12-05", "2026-12-05T18:00", "2026-12-05T19:00", { nombre: "Camilo", apellido: "Rojas" })];

    const agenda = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-05T19:20"), jornada: "2026-12-05" });

    expect(agenda.canchas[0].entradas.map((e) => [e.inicio, e.estado, e.pasado])).toEqual([
      ["18:00", "ocupado", true],
      ["19:00", "libre", true],
      ["20:00", "libre", false],
      ["21:00", "libre", false],
    ]);
  });

  it("R7a: en una jornada pasada solo se listan las reservas, sin turnos libres", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00"), cancha("c2", "Cancha 2", "16:00", "23:00")];
    const reservas = [reserva("c1", "2026-12-01", "2026-12-01T19:00", "2026-12-01T20:00", { nombre: "Andrés", apellido: "Gómez" })];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-01" });

    expect(agenda.esPasada).toBe(true);
    expect(agenda.canchas.map((c) => c.nombre)).toEqual(["Cancha 1"]);
    expect(agenda.canchas[0].entradas.every((e) => e.estado === "ocupado")).toBe(true);
  });

  it("R7b: una reserva que no coincide con la grilla se muestra con sus horas reales y tapa los turnos que pisa", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00", 90)];
    const reservas = [reserva("c1", "2026-12-10", "2026-12-10T19:00", "2026-12-10T20:00", { nombre: "Camilo", apellido: "Rojas" })];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-10" });

    expect(agenda.canchas[0].entradas.map((e) => [e.inicio, e.fin, e.estado])).toEqual([
      ["16:00", "17:30", "libre"],
      ["17:30", "19:00", "libre"],
      ["19:00", "20:00", "ocupado"],
      ["20:30", "22:00", "libre"],
    ]);
  });

  it("R6b: una cancha eliminada aparece hoy si tiene reservas que ya empezaron", () => {
    const canchas = [cancha("c3", "Cancha 3", "16:00", "23:00", 60, enColombia("2026-12-05T18:00"))];
    const reservas = [
      reserva("c3", "2026-12-05", "2026-12-05T16:00", "2026-12-05T17:00", { nombre: "Camilo", apellido: "Rojas" }),
      reserva("c3", "2026-12-05", "2026-12-05T21:00", "2026-12-05T22:00", { nombre: "Andrés", apellido: "Gómez" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: enColombia("2026-12-05T18:30"), jornada: "2026-12-05" });

    expect(lineasOcupadas(agenda).map((l) => l.split(" · ").slice(0, 3).join(" · "))).toEqual([
      "Cancha 3 (eliminada) · 16:00 · Camilo Rojas",
    ]);
  });

  it("sin canchas activas, la agenda lo indica (\"Aún no tienes canchas\")", () => {
    const agenda = agendaDelDia({ canchas: [], reservas: [], ahora: SABADO_5_A_LAS_10, jornada: "2026-12-05" });

    expect(agenda.sinCanchas).toBe(true);
  });

  it("R5: sumar y restar semanas cruza meses y años", () => {
    expect(sumarDias("2026-12-05", 7)).toBe("2026-12-12");
    expect(sumarDias("2026-12-05", -7)).toBe("2026-11-28");
    expect(sumarDias("2026-12-28", 7)).toBe("2027-01-04");
  });

  it.each([
    ["2026-12-10", "2026-12-10"],
    ["abc", "2026-12-05"],
    ["2026-13-45", "2026-12-05"],
    ["9999-01-01", "2026-12-05"],
    ["2019-12-31", "2026-12-05"],
    [undefined, "2026-12-05"],
  ])("la fecha de la dirección %s se toma como %s", (valor, esperada) => {
    expect(jornadaPedidaOHoy(valor, SABADO_5_A_LAS_10)).toBe(esperada);
  });

  // Revisión de HU-003 (2026-12-07).
  it("una cancha eliminada y otra nueva con el mismo nombre se distinguen por su id", () => {
    const canchas = [
      cancha("c3-vieja", "Cancha 3", "16:00", "23:00", 60, enColombia("2026-12-02T09:00")),
      cancha("c3-nueva", "Cancha 3", "16:00", "23:00"),
    ];
    const reservas = [
      reserva("c3-vieja", "2026-12-01", "2026-12-01T19:00", "2026-12-01T20:00", { nombre: "Camilo", apellido: "Rojas" }),
      reserva("c3-nueva", "2026-12-01", "2026-12-01T20:00", "2026-12-01T21:00", { nombre: "Andrés", apellido: "Gómez" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-01" });

    expect(agenda.canchas.map((c) => [c.id, c.nombre, c.eliminada])).toEqual([
      ["c3-vieja", "Cancha 3", true],
      ["c3-nueva", "Cancha 3", false],
    ]);
  });

  it("R7 con R6b y R7a: una reserva cancelada no aparece ni en una cancha eliminada ni en un día pasado", () => {
    const canchas = [cancha("c1", "Cancha 1", "16:00", "23:00"), cancha("c3", "Cancha 3", "16:00", "23:00", 60, enColombia("2026-12-02T09:00"))];
    const reservas = [
      reserva("c1", "2026-12-01", "2026-12-01T19:00", "2026-12-01T20:00", { nombre: "Camilo" }, { estado: "cancelada" }),
      reserva("c3", "2026-12-01", "2026-12-01T19:00", "2026-12-01T20:00", { nombre: "Andrés" }, { estado: "cancelada" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-01" });

    expect(agenda.canchas).toEqual([]);
  });

  it("varias reservas canceladas solapadas no ocupan el turno", () => {
    const canchas = [cancha("c1", "Cancha 1", "18:00", "21:00")];
    const reservas = [
      reserva("c1", "2026-12-10", "2026-12-10T19:00", "2026-12-10T20:00", { nombre: "Camilo" }, { estado: "cancelada" }),
      reserva("c1", "2026-12-10", "2026-12-10T19:00", "2026-12-10T20:00", { nombre: "Andrés" }, { estado: "cancelada" }),
    ];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-10" });

    expect(agenda.canchas[0].entradas.map((e) => [e.inicio, e.estado])).toEqual([
      ["18:00", "libre"],
      ["19:00", "libre"],
      ["20:00", "libre"],
    ]);
  });

  it("una reserva que termina a medianoche muestra 00:00 como fin", () => {
    const canchas = [cancha("c3", "Cancha 3", "18:00", "01:00")];
    const reservas = [reserva("c3", "2026-12-10", "2026-12-10T23:00", "2026-12-11T00:00", { nombre: "Camilo" })];

    const agenda = agendaDelDia({ canchas, reservas, ahora: SABADO_5_A_LAS_10, jornada: "2026-12-10" });

    expect(agenda.canchas[0].entradas.find((e) => e.estado === "ocupado")).toMatchObject({ inicio: "23:00", fin: "00:00" });
  });
});
