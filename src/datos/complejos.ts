// Repositorio de complejos y canchas (HU-001b). Carga el agregado Complejo desde la base,
// deja que el dominio aplique las reglas y guarda el resultado. Las reglas viven en src/dominio.
import {
  Complejo,
  ErrorDeDominio,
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

/**
 * Si dos pestañas guardan el mismo nombre a la vez, el dominio no lo ve (cada una cargó el complejo
 * antes) y lo frena el índice único de la base (P2002). Se traduce al mismo mensaje de negocio (R3).
 */
async function conNombreUnico<T>(operacion: () => Promise<T>): Promise<T> {
  try {
    return await operacion();
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      throw new ErrorDeDominio("Ya tienes una cancha con ese nombre");
    }
    throw error;
  }
}

export async function registrarCancha(db: PrismaClient, slug: string, datos: DatosDeCancha): Promise<Cancha> {
  const { id: complejoId, complejo } = await cargarOFallar(db, slug);
  const cancha = complejo.registrarCancha(datos);
  await conNombreUnico(() =>
    db.cancha.create({
      data: {
        id: cancha.id,
        complejoId,
        nombre: cancha.nombre,
        apertura: cancha.apertura,
        cierre: cancha.cierre,
        duracionMinutos: cancha.duracionMinutos,
      },
    }),
  );
  return cancha;
}

/**
 * Edita nombre y horario a la vez, todo o nada: el dominio valida los dos cambios en memoria
 * y solo entonces se guarda, en una sola escritura.
 */
export async function editarCancha(
  db: PrismaClient,
  slug: string,
  nombreActual: string,
  cambios: DatosDeCancha,
): Promise<void> {
  const { complejo } = await cargarOFallar(db, slug);
  const { id } = complejo.cancha(nombreActual);
  complejo.reconfigurarCancha(nombreActual, cambios);
  complejo.renombrarCancha(nombreActual, cambios.nombre);
  const editada = complejo.canchas.find((c) => c.id === id);
  if (!editada) return;
  await conNombreUnico(() =>
    db.cancha.update({
      where: { id },
      data: {
        nombre: editada.nombre,
        apertura: editada.apertura,
        cierre: editada.cierre,
        duracionMinutos: editada.duracionMinutos,
      },
    }),
  );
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

/**
 * Lo que ve un cliente en el link público para una jornada. Null si el complejo no existe.
 * Con `ahora`, se ocultan los turnos que ya empezaron (HU-002 R8a).
 */
export async function vistaPublicaDelComplejo(
  db: PrismaClient,
  slug: string,
  jornada: Jornada,
  ahora?: Date,
): Promise<{ nombre: string; vista: VistaPublica } | null> {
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
  return {
    nombre: cargado.complejo.nombre,
    vista: vistaPublica(cargado.complejo, jornada, reservas.map(aReservaExistente), ahora),
  };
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
