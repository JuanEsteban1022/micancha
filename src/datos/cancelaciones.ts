// Cancelación de reservas (HU-005). El slug sale de la sesión (R1): una reserva de otro complejo
// no existe para esta sesión. Las reglas están en src/dominio/cancelacion.ts.
import { validarCancelacion, type ReservaACancelar } from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";

/** La reserva con lo que muestra la pantalla de confirmación, solo si es del complejo; si no, null. */
export async function leerReservaParaCancelar(db: PrismaClient, slug: string, id: string): Promise<ReservaACancelar | null> {
  if (!id) return null;
  const fila = await db.reserva.findFirst({
    where: { id, cancha: { complejo: { slug } } },
    include: { cancha: { select: { nombre: true } } },
  });
  if (!fila) return null;
  return {
    id: fila.id,
    cancha: fila.cancha.nombre,
    jornada: fila.jornada.toISOString().slice(0, 10),
    inicioReal: fila.inicio,
    finReal: fila.fin,
    estado: fila.estado,
    cliente: { nombre: fila.clienteNombre, apellido: fila.clienteApellido, celular: fila.clienteCelular },
  };
}

/**
 * Cancela de forma atómica (R7): el cambio solo se aplica si, en la base, la reserva sigue activa,
 * sin empezar y del complejo. Si otra pestaña ganó, se relee para dar el mensaje correcto.
 */
export async function cancelarReserva(
  db: PrismaClient,
  slug: string,
  id: string,
  motivo: string,
  ahora: Date,
): Promise<ReservaACancelar> {
  const cancelacion = validarCancelacion(await leerReservaParaCancelar(db, slug, id), motivo, ahora);

  const { count } = await db.reserva.updateMany({
    where: { id, estado: "activa", inicio: { gt: ahora }, cancha: { complejo: { slug } } },
    data: { estado: "cancelada", motivoCancelacion: cancelacion.motivo, canceladaEn: cancelacion.canceladaEn },
  });
  if (count === 0) {
    // Cambió entre la lectura y la escritura: la relectura dice por qué (ya cancelada, ya no existe…).
    validarCancelacion(await leerReservaParaCancelar(db, slug, id), motivo, ahora);
    // Inalcanzable salvo una anomalía (nada reactiva una reserva): que se vea como error, no como mensaje.
    throw new Error(`cancelarReserva: la reserva ${id} no cambió y la relectura no explica por qué`);
  }
  return { ...cancelacion.reserva, estado: "cancelada" };
}
