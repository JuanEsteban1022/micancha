import type { Jornada, ReservaExistente } from "./cancha";
import type { Complejo } from "./complejo";
import { turnosDeCancha, type Turno } from "./turnos";

/** Turno tal como lo ve un cliente: sin ningún dato de quien reservó (HU-002 R8). */
export interface TurnoPublico extends Turno {
  estado: "libre" | "ocupado";
}

export type VistaPublica =
  | { mensaje: string }
  | { canchas: { nombre: string; duracionMinutos: number; turnos: TurnoPublico[] }[] };

/**
 * Lo que ve un cliente en el link público para una jornada (HU-001b R1, R2, R2a; HU-002 R8, R8a).
 * Los turnos que se solapan con reservas activas se muestran como "ocupado" y no se ofrecen.
 * Si se pasa `ahora`, se ocultan los turnos que ya empezaron.
 */
export function vistaPublica(
  complejo: Complejo,
  jornada: Jornada,
  reservas: readonly ReservaExistente[],
  ahora?: Date,
): VistaPublica {
  if (complejo.canchas.length === 0) {
    return { mensaje: "Este complejo aún no tiene horarios disponibles" };
  }
  return {
    canchas: complejo.canchas.map((cancha) => {
      const libres = new Set(turnosDeCancha(cancha, jornada, reservas).map((t) => t.inicio));
      const turnos = turnosDeCancha(cancha, jornada, [])
        .filter((t) => !ahora || t.inicioReal > ahora)
        .map((t): TurnoPublico => ({ ...t, estado: libres.has(t.inicio) ? "libre" : "ocupado" }));
      return { nombre: cancha.nombre, duracionMinutos: cancha.duracionMinutos, turnos };
    }),
  };
}
