import type { Cancha, Hora, Jornada, ReservaExistente } from "./cancha";

export interface Turno {
  jornada: Jornada;
  inicio: Hora;
  fin: Hora;
  inicioReal: Date;
  finReal: Date;
}

/** Turnos ofrecidos de una cancha en una jornada, sin los que se solapan con reservas activas (R9, R10, R12). */
export function turnosDeCancha(cancha: Cancha, jornada: Jornada, reservas: readonly ReservaExistente[]): Turno[] {
  void cancha;
  void jornada;
  void reservas;
  throw new Error("No implementado");
}
