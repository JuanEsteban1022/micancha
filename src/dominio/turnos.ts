import type { Cancha, Hora, Jornada, ReservaExistente } from "./cancha";
import { aHora, aMinutos, cierreEnMinutosDeJornada } from "./horario";

export interface Turno {
  jornada: Jornada;
  inicio: Hora;
  fin: Hora;
  inicioReal: Date;
  finReal: Date;
}

const MS_POR_MINUTO = 60_000;

/**
 * Instante real de un minuto de la jornada, en hora de Colombia (UTC−5 fijo, sin horario de verano).
 * No depende de la zona horaria del proceso: en Vercel el servidor corre en UTC (ADR-0001).
 */
function instanteDeJornada(jornada: Jornada, minutos: number): Date {
  const inicioDeJornada = new Date(`${jornada}T00:00:00-05:00`).getTime();
  return new Date(inicioDeJornada + minutos * MS_POR_MINUTO);
}

function seSolapan(turno: { inicioReal: Date; finReal: Date }, reserva: ReservaExistente): boolean {
  return reserva.inicioReal < turno.finReal && reserva.finReal > turno.inicioReal;
}

/** Turnos ofrecidos de una cancha en una jornada, sin los que se solapan con reservas activas (R9, R10, R12). */
export function turnosDeCancha(cancha: Cancha, jornada: Jornada, reservas: readonly ReservaExistente[]): Turno[] {
  const reservasActivas = reservas.filter((r) => r.estado === "activa" && r.canchaId === cancha.id);
  const cierre = cierreEnMinutosDeJornada(cancha);
  const turnos: Turno[] = [];

  for (let inicio = aMinutos(cancha.apertura); inicio + cancha.duracionMinutos <= cierre; inicio += cancha.duracionMinutos) {
    const fin = inicio + cancha.duracionMinutos;
    const turno: Turno = {
      jornada,
      inicio: aHora(inicio),
      fin: aHora(fin),
      inicioReal: instanteDeJornada(jornada, inicio),
      finReal: instanteDeJornada(jornada, fin),
    };
    if (!reservasActivas.some((reserva) => seSolapan(turno, reserva))) {
      turnos.push(turno);
    }
  }
  return turnos;
}
