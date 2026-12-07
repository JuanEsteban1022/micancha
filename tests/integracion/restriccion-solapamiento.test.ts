import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { crearClientePrisma } from "@/datos/prisma";

// La regla más crítica de MiCancha (PRD §7, ADR-0001): en una misma cancha no puede haber dos
// reservas ACTIVAS que se solapen, aunque lleguen al mismo tiempo. La garantiza PostgreSQL con
// la restricción "Reserva_sin_solapamiento" de prisma/migrations/*_base/migration.sql.
// Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");

/** Instante real en hora de Colombia (UTC−5). */
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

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

/** El rechazo debe venir de la restricción, no de cualquier otro error. */
async function esperarRechazoPorSolapamiento(promesa: Promise<unknown>) {
  await expect(promesa).rejects.toThrow(/Reserva_sin_solapamiento|23P01|exclusion/i);
}

async function vaciarTablas() {
  await db.reserva.deleteMany();
  await db.sesion.deleteMany();
  await db.cuentaDueno.deleteMany();
  await db.cancha.deleteMany();
  await db.complejo.deleteMany();
}

beforeAll(async () => {
  if (!process.env.DATABASE_URL_PRUEBAS) {
    throw new Error("Falta DATABASE_URL_PRUEBAS en .env (base de pruebas de Neon).");
  }
  await vaciarTablas();
});

beforeEach(async () => {
  await vaciarTablas();
  const complejo = await db.complejo.create({ data: { nombre: "Canchas El Potrero", slug: "canchas-el-potrero" } });
  const datosCancha = { complejoId: complejo.id, apertura: "16:00", cierre: "23:00", duracionMinutos: 60 };
  cancha1 = (await db.cancha.create({ data: { ...datosCancha, nombre: "Cancha 1" } })).id;
  cancha2 = (await db.cancha.create({ data: { ...datosCancha, nombre: "Cancha 2" } })).id;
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

    await esperarRechazoPorSolapamiento(reserva(cancha1, "2026-12-10T19:30", "2026-12-10T20:30"));
  });

  it("rechaza una reserva de 90 minutos que se cruza con una de 60", async () => {
    await reserva(cancha1, "2026-12-10T20:00", "2026-12-10T21:00");

    await esperarRechazoPorSolapamiento(reserva(cancha1, "2026-12-10T19:00", "2026-12-10T20:30"));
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
    const rechazo = resultados.find((r) => r.status === "rejected");
    expect(String((rechazo as PromiseRejectedResult).reason)).toMatch(/Reserva_sin_solapamiento|23P01|exclusion/i);
    expect(await db.reserva.count({ where: { canchaId: cancha1, estado: "activa" } })).toBe(1);
  });

  it("rechaza una reserva cuyo fin no es posterior al inicio", async () => {
    await expect(reserva(cancha1, "2026-12-10T20:00", "2026-12-10T19:00")).rejects.toThrow(
      /Reserva_fin_despues_de_inicio|23514|check/i,
    );
  });
});
