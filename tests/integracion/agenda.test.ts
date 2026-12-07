import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cargarAgenda } from "@/datos/agenda";
import { eliminarCancha, registrarCancha } from "@/datos/complejos";
import { crearClientePrisma } from "@/datos/prisma";

// HU-003 contra la base de pruebas: la agenda carga las canchas (también las eliminadas) y las
// reservas del rango, solo del complejo de la sesión. BORRA los datos de DATABASE_URL_PRUEBAS.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

async function reserva(canchaId: string, desde: string, hasta: string, datos: Partial<{ apellido: string; equipo: string; origen: "link" | "manual" }> = {}) {
  await db.reserva.create({
    data: {
      canchaId,
      inicio: enColombia(desde),
      fin: enColombia(hasta),
      jornada: new Date(`${desde.slice(0, 10)}T00:00:00Z`),
      origen: datos.origen ?? "link",
      clienteNombre: "Camilo",
      clienteApellido: datos.apellido ?? "Rojas",
      clienteCelular: "3001234567",
      clienteEquipo: datos.equipo ?? null,
      autorizacionEn: enColombia("2026-12-01T10:00"),
    },
  });
}

beforeAll(async () => {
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
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await db.complejo.create({ data: { nombre: "Canchas El Potrero", slug: SLUG } });
});

afterAll(async () => {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await db.$disconnect();
});

describe("repositorio de la agenda (HU-003)", () => {
  it("carga las reservas del rango con los datos del cliente", async () => {
    const c1 = await registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    await reserva(c1.id, "2026-12-10T19:00", "2026-12-10T20:00", { equipo: "Los Pibes", origen: "manual" });
    await reserva(c1.id, "2026-12-20T19:00", "2026-12-20T20:00"); // fuera del rango

    const agenda = await cargarAgenda(db, SLUG, "2026-12-05", "2026-12-11");

    expect(agenda?.reservas).toHaveLength(1);
    expect(agenda?.reservas[0]).toMatchObject({
      canchaId: c1.id,
      jornada: "2026-12-10",
      inicioReal: enColombia("2026-12-10T19:00"),
      estado: "activa",
      origen: "manual",
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: "Los Pibes" },
    });
  });

  it("incluye las canchas eliminadas para mostrar sus reservas pasadas (R6b)", async () => {
    const c3 = await registrarCancha(db, SLUG, { nombre: "Cancha 3", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    await reserva(c3.id, "2026-12-03T19:00", "2026-12-03T20:00");
    await eliminarCancha(db, SLUG, "Cancha 3", enColombia("2026-12-04T09:00"));

    const agenda = await cargarAgenda(db, SLUG, "2026-11-28", "2026-12-04");

    expect(agenda?.canchas).toMatchObject([{ nombre: "Cancha 3", eliminadaEn: enColombia("2026-12-04T09:00") }]);
    expect(agenda?.reservas).toHaveLength(1);
  });

  it("solo carga datos del complejo pedido", async () => {
    await db.complejo.create({ data: { nombre: "Otro complejo", slug: "otro" } });
    const ajena = await registrarCancha(db, "otro", { nombre: "Cancha A", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    await reserva(ajena.id, "2026-12-10T19:00", "2026-12-10T20:00");

    const agenda = await cargarAgenda(db, SLUG, "2026-12-05", "2026-12-11");

    expect(agenda?.canchas).toEqual([]);
    expect(agenda?.reservas).toEqual([]);
  });

  it("un complejo que no existe devuelve null", async () => {
    expect(await cargarAgenda(db, "no-existe", "2026-12-05", "2026-12-11")).toBeNull();
  });
});
