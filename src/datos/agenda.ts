// Datos de la agenda del dueño (HU-003). Solo se usa con la sesión del dueño (R1): el slug sale de
// la sesión. Las reglas (pasado, grilla, canchas eliminadas) están en src/dominio/agenda.ts.
import type { CanchaDeAgenda, Jornada, ReservaDeAgenda } from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";

export interface DatosDeAgendaCargados {
  nombre: string;
  canchas: CanchaDeAgenda[];
  reservas: ReservaDeAgenda[];
}

const comoFecha = (jornada: Jornada) => new Date(`${jornada}T00:00:00Z`);

/** Canchas del complejo (también las eliminadas, R6b) y sus reservas con jornada entre `desde` y `hasta`. */
export async function cargarAgenda(
  db: PrismaClient,
  slug: string,
  desde: Jornada,
  hasta: Jornada,
): Promise<DatosDeAgendaCargados | null> {
  const complejo = await db.complejo.findUnique({
    where: { slug },
    include: { canchas: { orderBy: { nombre: "asc" } } },
  });
  if (!complejo) return null;

  const reservas = await db.reserva.findMany({
    where: {
      canchaId: { in: complejo.canchas.map((c) => c.id) },
      jornada: { gte: comoFecha(desde), lte: comoFecha(hasta) },
    },
    orderBy: { inicio: "asc" },
  });

  return {
    nombre: complejo.nombre,
    canchas: complejo.canchas.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      apertura: c.apertura,
      cierre: c.cierre,
      duracionMinutos: c.duracionMinutos,
      eliminadaEn: c.eliminadaEn,
    })),
    reservas: reservas.map((r) => ({
      id: r.id,
      canchaId: r.canchaId,
      jornada: r.jornada.toISOString().slice(0, 10),
      inicioReal: r.inicio,
      finReal: r.fin,
      estado: r.estado,
      origen: r.origen,
      cliente: { nombre: r.clienteNombre, apellido: r.clienteApellido, celular: r.clienteCelular, equipo: r.clienteEquipo },
    })),
  };
}
