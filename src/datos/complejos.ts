// Repositorio de complejos y canchas (HU-001b). Carga el agregado Complejo desde la base,
// deja que el dominio aplique las reglas y guarda el resultado. Las reglas viven en src/dominio.
import {
  Complejo,
  vistaPublica,
  type Cancha,
  type ConfiguracionDeHorario,
  type DatosDeCancha,
  type Jornada,
  type ReservaExistente,
  type VistaPublica,
} from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Complejo cargado desde la base, con su id de base y su agregado de dominio. */
export interface ComplejoCargado {
  id: string;
  slug: string;
  complejo: Complejo;
  canchas: readonly Cancha[];
}

/** Carga un complejo por su link, con sus canchas activas (no eliminadas). */
export async function cargarComplejo(db: PrismaClient, slug: string): Promise<ComplejoCargado | null> {
  const fila = await db.complejo.findUnique({
    where: { slug },
    include: { canchas: { where: { eliminadaEn: null }, orderBy: { nombre: "asc" } } },
  });
  if (!fila) return null;

  const canchas: Cancha[] = fila.canchas.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    apertura: c.apertura,
    cierre: c.cierre,
    duracionMinutos: c.duracionMinutos,
  }));
  const complejo = Complejo.reconstruir({ nombre: fila.nombre, canchas });
  return { id: fila.id, slug: fila.slug, complejo, canchas: complejo.canchas };
}

async function cargarOFallar(db: PrismaClient, slug: string): Promise<ComplejoCargado> {
  const cargado = await cargarComplejo(db, slug);
  if (!cargado) {
    throw new Error(`No existe el complejo "${slug}"`);
  }
  return cargado;
}

export async function registrarCancha(db: PrismaClient, slug: string, datos: DatosDeCancha): Promise<Cancha> {
  const { id: complejoId, complejo } = await cargarOFallar(db, slug);
  const cancha = complejo.registrarCancha(datos);
  await db.cancha.create({
    data: {
      id: cancha.id,
      complejoId,
      nombre: cancha.nombre,
      apertura: cancha.apertura,
      cierre: cancha.cierre,
      duracionMinutos: cancha.duracionMinutos,
    },
  });
  return cancha;
}

export async function reconfigurarCancha(
  db: PrismaClient,
  slug: string,
  nombre: string,
  configuracion: ConfiguracionDeHorario,
): Promise<void> {
  const { complejo } = await cargarOFallar(db, slug);
  complejo.reconfigurarCancha(nombre, configuracion);
  const cancha = complejo.cancha(nombre);
  await db.cancha.update({
    where: { id: cancha.id },
    data: { apertura: cancha.apertura, cierre: cancha.cierre, duracionMinutos: cancha.duracionMinutos },
  });
}

export async function renombrarCancha(
  db: PrismaClient,
  slug: string,
  nombreActual: string,
  nombreNuevo: string,
): Promise<void> {
  const { complejo } = await cargarOFallar(db, slug);
  const { id } = complejo.cancha(nombreActual);
  complejo.renombrarCancha(nombreActual, nombreNuevo);
  const renombrada = complejo.canchas.find((c) => c.id === id);
  await db.cancha.update({ where: { id }, data: { nombre: renombrada?.nombre } });
}

/** Borrado lógico (R4): la cancha deja de aparecer y conserva sus reservas pasadas. */
export async function eliminarCancha(db: PrismaClient, slug: string, nombre: string, ahora: Date): Promise<void> {
  const { complejo } = await cargarOFallar(db, slug);
  const { id } = complejo.cancha(nombre);
  const reservasActivas = await reservasActivasDesde(db, [id], ahora);
  complejo.eliminarCancha(nombre, { reservasActivas, ahora });
  await db.cancha.update({ where: { id }, data: { eliminadaEn: ahora } });
}

/** Lo que ve un cliente en el link público para una jornada. Null si el complejo no existe. */
export async function vistaPublicaDelComplejo(
  db: PrismaClient,
  slug: string,
  jornada: Jornada,
): Promise<VistaPublica | null> {
  const cargado = await cargarComplejo(db, slug);
  if (!cargado) return null;

  // Una jornada que cruza la medianoche puede llegar hasta las 06:00 del día siguiente.
  const inicioDeJornada = new Date(`${jornada}T00:00:00-05:00`);
  const reservas = await db.reserva.findMany({
    where: {
      canchaId: { in: cargado.canchas.map((c) => c.id) },
      estado: "activa",
      fin: { gt: inicioDeJornada },
      inicio: { lt: new Date(inicioDeJornada.getTime() + 2 * MS_POR_DIA) },
    },
  });
  return vistaPublica(cargado.complejo, jornada, reservas.map(aReservaExistente));
}

async function reservasActivasDesde(db: PrismaClient, canchaIds: string[], ahora: Date): Promise<ReservaExistente[]> {
  const reservas = await db.reserva.findMany({
    where: { canchaId: { in: canchaIds }, estado: "activa", fin: { gt: ahora } },
  });
  return reservas.map(aReservaExistente);
}

function aReservaExistente(r: { canchaId: string; inicio: Date; fin: Date; estado: "activa" | "cancelada" }): ReservaExistente {
  return { canchaId: r.canchaId, inicioReal: r.inicio, finReal: r.fin, estado: r.estado };
}
