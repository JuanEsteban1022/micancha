import type { Jornada, ReservaExistente } from "./cancha";
import type { Complejo } from "./complejo";
import type { Turno } from "./turnos";

export type VistaPublica =
  | { mensaje: string }
  | { canchas: { nombre: string; duracionMinutos: number; turnos: Turno[] }[] };

/** Lo que ve un cliente en el link público para una jornada (R1, R2). Sin datos personales. */
export function vistaPublica(complejo: Complejo, jornada: Jornada, reservas: readonly ReservaExistente[]): VistaPublica {
  void complejo;
  void jornada;
  void reservas;
  throw new Error("No implementado");
}
