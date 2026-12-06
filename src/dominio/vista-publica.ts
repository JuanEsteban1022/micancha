import type { Jornada, ReservaExistente } from "./cancha";
import type { Complejo } from "./complejo";
import { turnosDeCancha, type Turno } from "./turnos";

export type VistaPublica =
  | { mensaje: string }
  | { canchas: { nombre: string; duracionMinutos: number; turnos: Turno[] }[] };

/** Lo que ve un cliente en el link público para una jornada (R1, R2). Sin datos personales. */
export function vistaPublica(complejo: Complejo, jornada: Jornada, reservas: readonly ReservaExistente[]): VistaPublica {
  if (complejo.canchas.length === 0) {
    return { mensaje: "Este complejo aún no tiene horarios disponibles" };
  }
  return {
    canchas: complejo.canchas.map((cancha) => ({
      nombre: cancha.nombre,
      duracionMinutos: cancha.duracionMinutos,
      turnos: turnosDeCancha(cancha, jornada, reservas),
    })),
  };
}
