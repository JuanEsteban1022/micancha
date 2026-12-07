// Cancelar una reserva (HU-005). TypeScript puro.
import { horaEnColombia } from "./agenda";
import type { Jornada } from "./cancha";
import { ErrorDeDominio } from "./errores";
import { diaDeLaJornada } from "./reservas";

/** Reserva tal como la ve el dueño al cancelarla (R10). */
export interface ReservaACancelar {
  id: string;
  cancha: string;
  jornada: Jornada;
  inicioReal: Date;
  finReal: Date;
  estado: "activa" | "cancelada";
  cliente: { nombre: string; apellido: string; celular: string };
}

/** R4: máximo 100 caracteres, contados después de quitar los espacios de los extremos. */
export const MAXIMO_DEL_MOTIVO = 100;

/** R4a: sugerencias que llenan el campo del motivo. */
export const MOTIVOS_SUGERIDOS = ["Lluvia", "Falta de quórum", "Reserva falsa", "A pedido del cliente"] as const;

/** R10a y R12 (primeras tres comprobaciones): la reserva existe, está activa y no ha empezado. */
export function comprobarCancelable(reserva: ReservaACancelar | null, ahora: Date): ReservaACancelar {
  if (!reserva) {
    throw new ErrorDeDominio("Esta reserva ya no existe"); // R1, R3a: inexistente o de otro complejo
  }
  if (reserva.estado !== "activa") {
    throw new ErrorDeDominio("Esta reserva ya estaba cancelada"); // R2
  }
  if (reserva.inicioReal <= ahora) {
    throw new ErrorDeDominio("No se puede cancelar un turno que ya empezó"); // R3
  }
  return reserva;
}

/** R2–R4, en el orden de R12. Devuelve el motivo limpio y el instante de la cancelación. */
export function validarCancelacion(
  reserva: ReservaACancelar | null,
  motivo: string,
  ahora: Date,
): { reserva: ReservaACancelar; motivo: string; canceladaEn: Date } {
  const cancelable = comprobarCancelable(reserva, ahora);
  const limpio = motivo.trim();
  if (limpio === "") {
    throw new ErrorDeDominio("Escribe el motivo de la cancelación");
  }
  // R4: se cuenta en caracteres, no en unidades UTF-16 (un emoji cuenta como uno).
  if ([...limpio].length > MAXIMO_DEL_MOTIVO) {
    throw new ErrorDeDominio("El motivo puede tener máximo 100 caracteres");
  }
  return { reserva: cancelable, motivo: limpio, canceladaEn: ahora };
}

/** "Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00" (el día es el de la jornada). */
export function mensajeDeCancelacion(reserva: ReservaACancelar): string {
  return `Reserva cancelada: ${reserva.cancha}, ${diaDeLaJornada(reserva.jornada)}, ${horaEnColombia(reserva.inicioReal)}`;
}

/** R11a: el aviso solo si la reserva está cancelada y es de la jornada que se ve. */
export function avisoDeReservaCancelada(reserva: ReservaACancelar | null, jornada: Jornada): string | undefined {
  if (!reserva || reserva.estado !== "cancelada" || reserva.jornada !== jornada) return undefined;
  return mensajeDeCancelacion(reserva);
}
