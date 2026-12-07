import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { crearClientePrisma } from "@/datos/prisma";

// Reglas que garantiza PostgreSQL y no el código (PRD §7, ADR-0001, prisma/migrations/).
// La más crítica: en una misma cancha no puede haber dos reservas ACTIVAS que se solapen,
// aunque lleguen al mismo tiempo ("Reserva_sin_solapamiento").
// Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos. Solo con `npm run test:integracion`.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");

/** Instante real en hora de Colombia (UTC−5). */
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

/** Códigos SQLSTATE de PostgreSQL. */
const VIOLA_EXCLUSION = "23P01";
const VIOLA_CHECK = "23514";
const VIOLA_UNICIDAD = "23505";

/**
 * Código SQLSTATE de un error de Prisma con el adaptador de Neon.
 * Se compara el código, no el texto del mensaje, que puede cambiar entre versiones.
 */
function codigoPostgres(error: unknown): string | undefined {
  const causa = (error as { meta?: { driverAdapterError?: { cause?: { originalCode?: string; code?: string } } } }).meta
    ?.driverAdapterError?.cause;
  // `originalCode` viene en todos los casos; `code` solo en algunos (p. ej., no en unicidad).
  return causa?.originalCode ?? causa?.code;
}

async function esperarCodigo(promesa: Promise<unknown>, codigo: string) {
  const error = await promesa.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error, "se esperaba que la base rechazara la operación").toBeDefined();
  expect(codigoPostgres(error)).toBe(codigo);
}

let complejoId = "";
let cancha1 = "";
let cancha2 = "";

function reserva(canchaId: string, desde: string, hasta: string, estado: "activa" | "cancelada" = "activa") {
  return db.reserva.create({
    data: {
      canchaId,
      inicio: enColombia(desde),
      fin: enColombia(hasta),
      jornada: new Date(`${desde.slice(0, 10)}T00:00:00Z`),
      estado,
      origen: "link",
      clienteNombre: "Camilo",
      clienteCelular: "3001234567",
      autorizacionEn: enColombia("2026-12-05T10:00"),
    },
  });
}

/** Un solo viaje a la base para dejarla vacía (antes eran 5 borrados seguidos). */
async function vaciarTablas() {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
}

beforeAll(async () => {
  if (!process.env.DATABASE_URL_PRUEBAS) {
    throw new Error("Falta DATABASE_URL_PRUEBAS en .env (base de pruebas de Neon).");
  }
  // Neon suspende la base sin uso: la primera conexión puede tardar o fallar mientras despierta.
  for (let intento = 1; ; intento++) {
    try {
      await db.$queryRaw`SELECT 1`;
      break;
    } catch (error) {
      if (intento === 3) throw error;
    }
  }
});

beforeEach(async () => {
  await vaciarTablas();
  complejoId = (await db.complejo.create({ data: { nombre: "Canchas El Potrero", slug: "canchas-el-potrero" } })).id;
  const [c1, c2] = await db.cancha.createManyAndReturn({
    data: [
      { complejoId, nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 },
      { complejoId, nombre: "Cancha 2", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 },
    ],
  });
  cancha1 = c1.id;
  cancha2 = c2.id;
});

afterAll(async () => {
  await vaciarTablas();
  await db.$disconnect();
});

describe("restricción de no solapamiento en la base de datos", () => {
  it("la restricción existe en la base (que ninguna migración futura la haya borrado)", async () => {
    const filas = await db.$queryRaw<{ conname: string }[]>`
      SELECT conname::text AS conname FROM pg_constraint WHERE conname = 'Reserva_sin_solapamiento' AND contype = 'x'`;
    expect(filas).toHaveLength(1);
  });

  it("rechaza una reserva activa que se solapa en la misma cancha", async () => {
    await reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00");

    await esperarCodigo(reserva(cancha1, "2026-12-10T19:30", "2026-12-10T20:30"), VIOLA_EXCLUSION);
  });

  it("rechaza una reserva de 90 minutos que se cruza con una de 60", async () => {
    await reserva(cancha1, "2026-12-10T20:00", "2026-12-10T21:00");

    await esperarCodigo(reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:30"), VIOLA_EXCLUSION);
  });

  it("permite una reserva contigua: [19:00, 20:00) y [20:00, 21:00) no se solapan", async () => {
    await reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00");

    await expect(reserva(cancha1, "2026-12-10T20:00", "2026-12-10T21:00")).resolves.toBeDefined();
  });

  it("permite la misma hora en otra cancha", async () => {
    await reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00");

    await expect(reserva(cancha2, "2026-12-10T19:00", "2026-12-10T20:00")).resolves.toBeDefined();
  });

  it("una reserva cancelada no ocupa el turno", async () => {
    await reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00", "cancelada");

    await expect(reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00")).resolves.toBeDefined();
  });

  it("de dos reservas iguales enviadas al mismo tiempo, solo una queda confirmada", async () => {
    const resultados = await Promise.allSettled([
      reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00"),
      reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:00"),
    ]);

    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rechazo = resultados.find((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(codigoPostgres(rechazo?.reason)).toBe(VIOLA_EXCLUSION);
    expect(await db.reserva.count({ where: { canchaId: cancha1, estado: "activa" } })).toBe(1);
  });

  it("rechaza una reserva cuyo fin no es posterior al inicio", async () => {
    await esperarCodigo(reserva(cancha1, "2026-12-10T20:00", "2026-12-10T19:00"), VIOLA_CHECK);
  });
});

describe("canchas con borrado lógico", () => {
  it("una cancha eliminada conserva sus reservas pasadas", async () => {
    await reserva(cancha1, "2026-11-01T19:00", "2026-11-01T20:00");

    await db.cancha.update({ where: { id: cancha1 }, data: { eliminadaEn: enColombia("2026-12-05T10:00") } });

    expect(await db.reserva.count({ where: { canchaId: cancha1 } })).toBe(1);
  });

  it("el nombre de una cancha eliminada se puede volver a usar", async () => {
    await db.cancha.update({ where: { id: cancha1 }, data: { eliminadaEn: enColombia("2026-12-05T10:00") } });

    await expect(
      db.cancha.create({ data: { complejoId, nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 90 } }),
    ).resolves.toBeDefined();
  });

  it("no puede haber dos canchas activas con el mismo nombre en un complejo", async () => {
    await esperarCodigo(
      db.cancha.create({ data: { complejoId, nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 } }),
      VIOLA_UNICIDAD,
    );
  });
});

describe("cuenta del dueño", () => {
  it("rechaza una cuenta sin correo ni celular (HU-001a R1)", async () => {
    await esperarCodigo(db.cuentaDueno.create({ data: { complejoId, hashContrasena: "hash-de-prueba" } }), VIOLA_CHECK);
  });
});
