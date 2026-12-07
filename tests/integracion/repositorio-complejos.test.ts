import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { crearClientePrisma } from "@/datos/prisma";
import {
  cargarComplejo,
  eliminarCancha,
  reconfigurarCancha,
  registrarCancha,
  renombrarCancha,
  vistaPublicaDelComplejo,
} from "@/datos/complejos";

// Repositorio de HU-001b: aplica las reglas del dominio y guarda el resultado en la base.
// Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos. Solo con `npm run test:integracion`.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);

async function vaciarTablas() {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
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
  await vaciarTablas();
  await db.complejo.create({ data: { nombre: "Canchas El Potrero", slug: SLUG } });
});

afterAll(async () => {
  await vaciarTablas();
  await db.$disconnect();
});

async function reservaActiva(canchaId: string, desde: string, hasta: string) {
  await db.reserva.create({
    data: {
      canchaId,
      inicio: enColombia(desde),
      fin: enColombia(hasta),
      jornada: new Date(`${desde.slice(0, 10)}T00:00:00Z`),
      origen: "link",
      clienteNombre: "Camilo",
      clienteCelular: "3001234567",
      autorizacionEn: enColombia("2026-12-05T10:00"),
    },
  });
}

describe("repositorio de complejos (HU-001b)", () => {
  it("un complejo que no existe devuelve null", async () => {
    expect(await cargarComplejo(db, "no-existe")).toBeNull();
  });

  it("registra una cancha y la vuelve a cargar desde la base", async () => {
    await registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });

    const cargado = await cargarComplejo(db, SLUG);
    expect(cargado?.canchas.map((c) => [c.nombre, c.apertura, c.cierre, c.duracionMinutos])).toEqual([
      ["Cancha 1", "16:00", "23:00", 60],
    ]);
  });

  it("aplica las reglas del dominio: no guarda una cancha inválida", async () => {
    await expect(
      registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:15", cierre: "23:00", duracionMinutos: 60 }),
    ).rejects.toThrow("Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)");

    expect(await db.cancha.count()).toBe(0);
  });

  it("reconfigura y renombra una cancha", async () => {
    await registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });

    await reconfigurarCancha(db, SLUG, "Cancha 1", { apertura: "18:00", cierre: "01:00", duracionMinutos: 90 });
    await renombrarCancha(db, SLUG, "Cancha 1", "Cancha Sintética");

    const [cancha] = (await cargarComplejo(db, SLUG))?.canchas ?? [];
    expect(cancha).toMatchObject({ nombre: "Cancha Sintética", apertura: "18:00", cierre: "01:00", duracionMinutos: 90 });
  });

  it("eliminar es un borrado lógico: la cancha deja de cargarse pero conserva sus reservas pasadas", async () => {
    const cancha = await registrarCancha(db, SLUG, { nombre: "Cancha 3", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    await reservaActiva(cancha.id, "2026-11-01T19:00", "2026-11-01T20:00");

    await eliminarCancha(db, SLUG, "Cancha 3", enColombia("2026-12-05T10:00"));

    expect((await cargarComplejo(db, SLUG))?.canchas).toEqual([]);
    expect(await db.reserva.count({ where: { canchaId: cancha.id } })).toBe(1);
  });

  it("no elimina una cancha con reservas futuras", async () => {
    const cancha = await registrarCancha(db, SLUG, { nombre: "Cancha 2", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
    await reservaActiva(cancha.id, "2026-12-11T20:00", "2026-12-11T21:00");

    await expect(eliminarCancha(db, SLUG, "Cancha 2", enColombia("2026-12-05T10:00"))).rejects.toThrow(
      "No puedes eliminar una cancha con reservas futuras. Cancélalas primero",
    );
    expect((await cargarComplejo(db, SLUG))?.canchas).toHaveLength(1);
  });

  it("la vista pública excluye los turnos reservados", async () => {
    const cancha = await registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:00", cierre: "20:00", duracionMinutos: 60 });
    await reservaActiva(cancha.id, "2026-12-10T18:00", "2026-12-10T19:00");

    const vista = await vistaPublicaDelComplejo(db, SLUG, "2026-12-10");

    expect(vista && "canchas" in vista ? vista.canchas[0].turnos.map((t) => t.inicio) : []).toEqual([
      "16:00",
      "17:00",
      "19:00",
    ]);
  });
});
