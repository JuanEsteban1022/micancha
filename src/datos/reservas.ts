// Repositorio de reservas (HU-002). El dominio valida la solicitud; la base garantiza que dos
// reservas activas no se solapen aunque lleguen al mismo tiempo (Reserva_sin_solapamiento).
import { ErrorDeDominio, solicitarReserva, type ReservaNueva, type SolicitudDeReserva } from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";
import { cargarComplejo } from "./complejos";

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const VIOLA_EXCLUSION = "23P01";

/** Código SQLSTATE de un error de Prisma con el adaptador de Neon. */
function codigoPostgres(error: unknown): string | undefined {
  const causa = (error as { meta?: { driverAdapterError?: { cause?: { originalCode?: string; code?: string } } } }).meta
    ?.driverAdapterError?.cause;
  return causa?.originalCode ?? causa?.code;
}

export async function reservarDesdeLink(
  db: PrismaClient,
  slug: string,
  solicitud: SolicitudDeReserva,
  ahora: Date,
): Promise<ReservaNueva> {
  const cargado = await cargarComplejo(db, slug);
  if (!cargado) {
    // Petición manipulada o complejo eliminado mientras el cliente reservaba.
    throw new ErrorDeDominio("Este complejo ya no existe");
  }

  // Reservas activas que pueden cruzarse con la jornada (una jornada puede llegar a las 06:00 del día siguiente).
  const inicioDeJornada = new Date(`${solicitud.jornada}T00:00:00-05:00`);
  const reservasActivas = await db.reserva.findMany({
    where: {
      canchaId: { in: cargado.canchas.map((c) => c.id) },
      estado: "activa",
      fin: { gt: inicioDeJornada },
      inicio: { lt: new Date(inicioDeJornada.getTime() + 2 * MS_POR_DIA) },
    },
    select: { canchaId: true, inicio: true, fin: true, estado: true },
  });

  const reserva = solicitarReserva(cargado.complejo, solicitud, {
    ahora,
    reservasActivas: reservasActivas.map((r) => ({ canchaId: r.canchaId, inicioReal: r.inicio, finReal: r.fin, estado: r.estado })),
  });

  try {
    await db.reserva.create({
      data: {
        canchaId: reserva.canchaId,
        inicio: reserva.inicioReal,
        fin: reserva.finReal,
        jornada: new Date(`${reserva.jornada}T00:00:00Z`),
        estado: "activa",
        origen: reserva.origen,
        clienteNombre: reserva.cliente.nombre,
        clienteApellido: reserva.cliente.apellido,
        clienteCelular: reserva.cliente.celular,
        clienteEquipo: reserva.cliente.equipo,
        autorizacionEn: reserva.autorizacionEn,
      },
    });
  } catch (error) {
    // Otra reserva del mismo turno entró entre la lectura y la escritura: la base la frenó.
    if (codigoPostgres(error) === VIOLA_EXCLUSION) {
      throw new ErrorDeDominio("Este horario ya está reservado. Elige otro");
    }
    throw error;
  }
  return reserva;
}
