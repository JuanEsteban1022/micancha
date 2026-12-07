import { describe, expect, it } from "vitest";
import {
  Complejo,
  ErrorDeDominio,
  jornadaDeHoy,
  mensajeDeConfirmacion,
  solicitarReserva,
  vistaPublica,
  type ReservaExistente,
  type SolicitudDeReserva,
} from "@/dominio";

// HU-002 · Reservar una hora libre desde el link. Un test por escenario Gherkin de
// specs/HU-002/spec.md, con el mismo nombre. "Dos clientes reservan el mismo turno al mismo
// tiempo" lo garantiza la base de datos: está en tests/integracion/reservar-desde-link.test.ts.
// Los tests salen de la spec: no se cambian para que pasen.

/** Instante real en hora de Colombia (UTC−5, sin horario de verano). */
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

function complejoPiloto() {
  const complejo = Complejo.crear({ nombre: "Canchas El Potrero" });
  complejo.registrarCancha({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
  complejo.registrarCancha({ nombre: "Cancha 3", apertura: "18:00", cierre: "01:00", duracionMinutos: 60 });
  return complejo;
}

function solicitud(cambios: Partial<SolicitudDeReserva> = {}): SolicitudDeReserva {
  return {
    cancha: "Cancha 1",
    jornada: "2026-12-10",
    inicio: "19:00",
    cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567" },
    autorizaDatos: true,
    ...cambios,
  };
}

function reservaDe(complejo: Complejo, cancha: string, desde: string, hasta: string): ReservaExistente {
  return { canchaId: complejo.cancha(cancha).id, inicioReal: enColombia(desde), finReal: enColombia(hasta), estado: "activa" };
}

function esperarRechazo(accion: () => unknown, mensaje: string) {
  expect(accion).toThrow(ErrorDeDominio);
  expect(accion).toThrow(mensaje);
}

const sinReservas = { ahora: SABADO_5_A_LAS_10, reservasActivas: [] };

describe("HU-002 · Reservar una hora libre desde el link", () => {
  it("Reservar un turno libre", () => {
    const complejo = complejoPiloto();

    const reserva = solicitarReserva(
      complejo,
      solicitud({ cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: "Los Pibes" } }),
      sinReservas,
    );

    expect(mensajeDeConfirmacion(reserva)).toBe("Reserva confirmada: Cancha 1, jueves 10 de diciembre, 19:00");
    // "Y el turno aparece como Ocupado para los demás clientes"
    const vista = vistaPublica(complejo, "2026-12-10", [
      { canchaId: reserva.canchaId, inicioReal: reserva.inicioReal, finReal: reserva.finReal, estado: "activa" },
    ]);
    const cancha1 = "canchas" in vista ? vista.canchas.find((c) => c.nombre === "Cancha 1") : undefined;
    expect(cancha1?.turnos.find((t) => t.inicio === "19:00")?.estado).toBe("ocupado");
  });

  it("Turno ya reservado", () => {
    const complejo = complejoPiloto();
    const reservaDeAndres = reservaDe(complejo, "Cancha 1", "2026-12-10T19:00", "2026-12-10T20:00");

    esperarRechazo(
      () => solicitarReserva(complejo, solicitud(), { ahora: SABADO_5_A_LAS_10, reservasActivas: [reservaDeAndres] }),
      "Este horario ya está reservado. Elige otro",
    );
  });

  it("Reservar el último día de la ventana", () => {
    const reserva = solicitarReserva(complejoPiloto(), solicitud({ jornada: "2026-12-11" }), sinReservas);

    expect(mensajeDeConfirmacion(reserva)).toBe("Reserva confirmada: Cancha 1, viernes 11 de diciembre, 19:00");
  });

  it("Turno de medianoche del último día de la ventana", () => {
    const reserva = solicitarReserva(
      complejoPiloto(),
      solicitud({ cancha: "Cancha 3", jornada: "2026-12-11", inicio: "00:00" }),
      sinReservas,
    );

    expect(mensajeDeConfirmacion(reserva)).toBe("Reserva confirmada: Cancha 3, viernes 11 de diciembre, 00:00");
    expect(reserva.inicioReal).toEqual(enColombia("2026-12-12T00:00"));
    expect(reserva.finReal).toEqual(enColombia("2026-12-12T01:00"));
  });

  it("Reservar fuera de la ventana de 7 días", () => {
    esperarRechazo(
      () => solicitarReserva(complejoPiloto(), solicitud({ jornada: "2026-12-12" }), sinReservas),
      "Solo puedes reservar dentro de los próximos 7 días",
    );
  });

  it("Reservar un turno que ya empezó", () => {
    esperarRechazo(
      () =>
        solicitarReserva(complejoPiloto(), solicitud({ jornada: "2026-12-05" }), {
          ahora: enColombia("2026-12-05T19:20"),
          reservasActivas: [],
        }),
      "Este horario ya pasó",
    );
  });

  it("Celular inválido", () => {
    esperarRechazo(
      () =>
        solicitarReserva(complejoPiloto(), solicitud({ cliente: { nombre: "Camilo", apellido: "Rojas", celular: "12345" } }), sinReservas),
      "Escribe un celular de 10 dígitos que empiece por 3",
    );
  });

  it("Sin aceptar la autorización de datos", () => {
    esperarRechazo(
      () => solicitarReserva(complejoPiloto(), solicitud({ autorizaDatos: false }), sinReservas),
      "Debes aceptar la autorización de tratamiento de datos para reservar",
    );
  });

  it("Turno de madrugada de la jornada que sigue abierta", () => {
    const complejo = complejoPiloto();
    complejo.registrarCancha({ nombre: "Cancha 2", apertura: "22:00", cierre: "03:00", duracionMinutos: 60 });

    const reserva = solicitarReserva(complejo, solicitud({ cancha: "Cancha 2", jornada: "2026-12-07", inicio: "01:00" }), {
      ahora: enColombia("2026-12-08T00:30"),
      reservasActivas: [],
    });

    expect(mensajeDeConfirmacion(reserva)).toBe("Reserva confirmada: Cancha 2, lunes 7 de diciembre, 01:00");
  });

  it("Sin apellido", () => {
    esperarRechazo(
      () =>
        solicitarReserva(complejoPiloto(), solicitud({ cliente: { nombre: "Camilo", apellido: "", celular: "3001234567" } }), sinReservas),
      "Escribe tu apellido",
    );
  });
});

// Reglas de la spec que no son escenarios Gherkin (decididas con el usuario el 2026-12-07).
describe("HU-002 · reglas adicionales", () => {
  it("R2: un apellido solo con espacios se rechaza", () => {
    esperarRechazo(
      () =>
        solicitarReserva(complejoPiloto(), solicitud({ cliente: { nombre: "Camilo", apellido: "   ", celular: "3001234567" } }), sinReservas),
      "Escribe tu apellido",
    );
  });

  it("R2: un nombre vacío o solo con espacios se rechaza", () => {
    esperarRechazo(
      () =>
        solicitarReserva(complejoPiloto(), solicitud({ cliente: { nombre: "   ", apellido: "Rojas", celular: "3001234567" } }), sinReservas),
      "Escribe tu nombre",
    );
  });

  it.each(["300 123 4567", "300-123-4567", "+57 3001234567", "+573001234567"])(
    "R2a: el celular %s se normaliza a 3001234567",
    (celular) => {
      const reserva = solicitarReserva(complejoPiloto(), solicitud({ cliente: { nombre: "Camilo", apellido: "Rojas", celular } }), sinReservas);

      expect(reserva.cliente.celular).toBe("3001234567");
    },
  );

  it.each([
    [{ nombre: "N".repeat(41) }, "El nombre puede tener máximo 40 caracteres"],
    [{ apellido: "A".repeat(41) }, "El apellido puede tener máximo 40 caracteres"],
    [{ equipo: "E".repeat(41) }, "El equipo puede tener máximo 40 caracteres"],
  ])("R2b: más de 40 caracteres se rechaza (%o)", (cambio, mensaje) => {
    const cliente = { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", ...cambio };
    esperarRechazo(() => solicitarReserva(complejoPiloto(), solicitud({ cliente }), sinReservas), mensaje);
  });

  it("R2b: exactamente 40 caracteres se acepta", () => {
    const cliente = { nombre: "N".repeat(40), apellido: "A".repeat(40), celular: "3001234567", equipo: "E".repeat(40) };
    expect(() => solicitarReserva(complejoPiloto(), solicitud({ cliente }), sinReservas)).not.toThrow();
  });

  it("R4a: la jornada de hoy cambia a las 06:00, no a medianoche", () => {
    expect(jornadaDeHoy(enColombia("2026-12-08T00:30"))).toBe("2026-12-07");
    expect(jornadaDeHoy(enColombia("2026-12-08T05:59"))).toBe("2026-12-07");
    expect(jornadaDeHoy(enColombia("2026-12-08T06:00"))).toBe("2026-12-08");
  });

  it("R4a: a las 00:30 un turno de la jornada anterior que ya empezó no se puede reservar", () => {
    const complejo = complejoPiloto();
    esperarRechazo(
      () =>
        solicitarReserva(complejo, solicitud({ cancha: "Cancha 3", jornada: "2026-12-07", inicio: "00:00" }), {
          ahora: enColombia("2026-12-08T00:30"),
          reservasActivas: [],
        }),
      "Este horario ya pasó",
    );
  });

  it("R6a: una hora que no es un turno de la cancha se rechaza", () => {
    esperarRechazo(
      () => solicitarReserva(complejoPiloto(), solicitud({ inicio: "19:30" }), sinReservas),
      "Ese horario no está disponible",
    );
  });

  it("R3 y R9: la reserva queda con origen link, autorización con fecha y hora, y datos limpios", () => {
    const reserva = solicitarReserva(
      complejoPiloto(),
      solicitud({ cliente: { nombre: "  Camilo  ", apellido: " Rojas ", celular: "3001234567", equipo: "   " } }),
      sinReservas,
    );

    expect(reserva).toMatchObject({
      origen: "link",
      autorizacionEn: SABADO_5_A_LAS_10,
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: null },
      inicio: "19:00",
      fin: "20:00",
    });
  });

  it("R8a: en la jornada de hoy se ocultan los turnos que ya empezaron", () => {
    const vista = vistaPublica(complejoPiloto(), "2026-12-05", [], enColombia("2026-12-05T19:20"));

    const cancha1 = "canchas" in vista ? vista.canchas.find((c) => c.nombre === "Cancha 1") : undefined;
    expect(cancha1?.turnos.map((t) => t.inicio)).toEqual(["20:00", "21:00", "22:00"]);
  });

  it("R8: un turno ocupado no expone datos de quien reservó", () => {
    const complejo = complejoPiloto();
    const vista = vistaPublica(complejo, "2026-12-10", [reservaDe(complejo, "Cancha 1", "2026-12-10T19:00", "2026-12-10T20:00")]);

    const cancha1 = "canchas" in vista ? vista.canchas.find((c) => c.nombre === "Cancha 1") : undefined;
    const ocupado = cancha1?.turnos.find((t) => t.inicio === "19:00");
    expect(ocupado?.estado).toBe("ocupado");
    expect(Object.keys(ocupado ?? {}).sort()).toEqual(["estado", "fin", "finReal", "inicio", "inicioReal", "jornada"]);
  });
});
