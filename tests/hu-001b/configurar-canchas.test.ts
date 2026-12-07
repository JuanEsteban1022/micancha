import { describe, expect, it } from "vitest";
import { Complejo, ErrorDeDominio, turnosDeCancha, vistaPublica, type ReservaExistente } from "@/dominio";

// HU-001b · Configurar canchas. Un test por escenario Gherkin de specs/HU-001b/spec.md,
// con el mismo nombre. Los tests salen de la spec: no se cambian para que pasen.

/** Instante real en hora de Colombia (UTC−5, sin horario de verano). */
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

const inicios = (turnos: { inicio: string }[]) => turnos.map((t) => t.inicio);

function complejoConCanchas(...canchas: [nombre: string, apertura: string, cierre: string, duracionMinutos: number][]) {
  const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });
  for (const [nombre, apertura, cierre, duracionMinutos] of canchas) {
    complejo.registrarCancha({ nombre, apertura, cierre, duracionMinutos });
  }
  return complejo;
}

function nombresEnLinkPublico(complejo: Complejo, jornada: string) {
  const vista = vistaPublica(complejo, jornada, []);
  return "canchas" in vista ? vista.canchas.map((c) => c.nombre) : [];
}

function esperarRechazo(accion: () => unknown, mensaje: string) {
  expect(accion).toThrow(ErrorDeDominio);
  expect(accion).toThrow(mensaje);
}

describe("HU-001b · Configurar canchas", () => {
  it("Ver el link público del complejo", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    expect(complejo.linkPublico).toMatch(/\/canchas-el-potrero$/);
  });

  it("Complejo sin canchas", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    expect(vistaPublica(complejo, "2026-12-05", [])).toEqual({
      mensaje: "Este complejo aún no tiene horarios disponibles",
    });
  });

  it("Configurar turnos de 60 minutos", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);
    const cancha = complejo.cancha("Cancha 1");
    const esperados = ["16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

    // "todos los días": mismo resultado un jueves, un sábado y un domingo.
    for (const jornada of ["2026-12-10", "2026-12-12", "2026-12-13"]) {
      expect(inicios(turnosDeCancha(cancha, jornada, []))).toEqual(esperados);
    }
  });

  it("Turno que no cabe antes del cierre", () => {
    const complejo = complejoConCanchas(["Cancha 2", "16:00", "23:00", 90]);

    const turnos = inicios(turnosDeCancha(complejo.cancha("Cancha 2"), "2026-12-10", []));

    expect(turnos).toEqual(["16:00", "17:30", "19:00", "20:30"]);
    expect(turnos).not.toContain("22:00");
  });

  it("Horario que cruza la medianoche", () => {
    const complejo = complejoConCanchas(["Cancha 3", "18:00", "01:00", 60]);

    const turnos = turnosDeCancha(complejo.cancha("Cancha 3"), "2026-12-10", []);

    expect(inicios(turnos)).toEqual(["18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00"]);
  });

  it("Cada cancha con su propia configuración", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60], ["Cancha 2", "16:00", "23:00", 90]);

    const vista = vistaPublica(complejo, "2026-12-10", []);

    expect(vista).toHaveProperty("canchas");
    const canchas = "canchas" in vista ? vista.canchas : [];
    expect(canchas.map((c) => [c.nombre, c.duracionMinutos])).toEqual([
      ["Cancha 1", 60],
      ["Cancha 2", 90],
    ]);
  });

  it("Cambiar la duración sin afectar reservas existentes", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);
    const cancha1 = complejo.cancha("Cancha 1");
    const reservaDeCamilo: ReservaExistente = {
      canchaId: cancha1.id,
      inicioReal: enColombia("2026-12-10T19:00"),
      finReal: enColombia("2026-12-10T20:00"),
      estado: "activa",
    };
    const copiaDeLaReserva = structuredClone(reservaDeCamilo);

    complejo.reconfigurarCancha("Cancha 1", { apertura: "16:00", cierre: "23:00", duracionMinutos: 90 });
    const turnos = inicios(turnosDeCancha(complejo.cancha("Cancha 1"), "2026-12-10", [reservaDeCamilo]));

    expect(reservaDeCamilo).toEqual(copiaDeLaReserva);
    expect(turnos).toEqual(["16:00", "17:30", "20:30"]);
    expect(turnos).not.toContain("19:00");
  });

  it("Cierre después de las 06:00 cruzando la medianoche", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 1", apertura: "23:00", cierre: "16:00", duracionMinutos: 60 }),
      "Si cierras después de medianoche, la hora de cierre debe ser máximo las 06:00",
    );
  });

  it("Apertura igual al cierre", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "16:00", duracionMinutos: 60 }),
      "La hora de cierre debe ser distinta de la hora de apertura",
    );
  });

  it("Hora que no es en punto ni y media", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:15", cierre: "23:00", duracionMinutos: 60 }),
      "Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)",
    );
  });

  it("Duración de turno no permitida", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 45 }),
      "La duración del turno debe ser de 60 o 90 minutos",
    );
  });

  it("Cancha sin nombre", () => {
    const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 }),
      "Escribe el nombre de la cancha",
    );
  });

  it("Nombre de cancha repetido", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 }),
      "Ya tienes una cancha con ese nombre",
    );
  });

  it("Más de 3 canchas", () => {
    const complejo = complejoConCanchas(
      ["Cancha 1", "16:00", "23:00", 60],
      ["Cancha 2", "16:00", "23:00", 60],
      ["Cancha 3", "16:00", "23:00", 60],
    );

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: "Cancha 4", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 }),
      "Puedes registrar máximo 3 canchas",
    );
  });

  it("Renombrar una cancha", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);

    complejo.renombrarCancha("Cancha 1", "Cancha Sintética");

    const nombres = nombresEnLinkPublico(complejo, "2026-12-10");
    expect(nombres).toContain("Cancha Sintética");
    expect(nombres).not.toContain("Cancha 1");
  });

  it("Eliminar una cancha sin reservas futuras", () => {
    const ahora = enColombia("2026-12-05T10:00");
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60], ["Cancha 3", "16:00", "23:00", 60]);

    complejo.eliminarCancha("Cancha 3", { reservasActivas: [], ahora });

    expect(nombresEnLinkPublico(complejo, "2026-12-05")).not.toContain("Cancha 3");
  });

  it("Eliminar una cancha con reservas futuras", () => {
    const ahora = enColombia("2026-12-05T10:00");
    const complejo = complejoConCanchas(["Cancha 2", "16:00", "23:00", 60]);
    const reservaDeAndres: ReservaExistente = {
      canchaId: complejo.cancha("Cancha 2").id,
      inicioReal: enColombia("2026-12-11T20:00"),
      finReal: enColombia("2026-12-11T21:00"),
      estado: "activa",
    };

    esperarRechazo(
      () => complejo.eliminarCancha("Cancha 2", { reservasActivas: [reservaDeAndres], ahora }),
      "No puedes eliminar una cancha con reservas futuras. Cancélalas primero",
    );
  });
});

// Casos que no son escenarios Gherkin, pero protegen reglas de la spec frente a bugs encontrados en revisión.
describe("HU-001b · reglas adicionales", () => {
  it("R3: un nombre que solo difiere en espacios al inicio o al final es un nombre repetido", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);

    esperarRechazo(
      () => complejo.registrarCancha({ nombre: " Cancha 1 ", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 }),
      "Ya tienes una cancha con ese nombre",
    );
  });

  it("R3: el nombre se guarda sin espacios al inicio ni al final", () => {
    const complejo = complejoConCanchas(["  Cancha 2  ", "16:00", "23:00", 60]);

    expect(complejo.canchas.map((c) => c.nombre)).toEqual(["Cancha 2"]);
    expect(complejo.cancha("Cancha 2").nombre).toBe("Cancha 2");
  });

  it("R3: renombrar a un nombre que solo difiere en espacios de otra cancha es un nombre repetido", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60], ["Cancha 2", "16:00", "23:00", 60]);

    esperarRechazo(() => complejo.renombrarCancha("Cancha 2", "Cancha 1 "), "Ya tienes una cancha con ese nombre");
  });
});

describe("HU-001b · cancha que ya no existe", () => {
  it("operar sobre una cancha que ya no existe da un mensaje para el dueño", () => {
    const complejo = complejoConCanchas(["Cancha 1", "16:00", "23:00", 60]);

    esperarRechazo(() => complejo.renombrarCancha("Cancha 9", "Cancha 2"), "Esa cancha ya no existe. Recarga la página");
  });
});
