import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cancelarReserva, leerReservaParaCancelar } from "@/datos/cancelaciones";
import { registrarCancha, vistaPublicaDelComplejo } from "@/datos/complejos";
import { crearClientePrisma } from "@/datos/prisma";
import { reservarDesdeLink } from "@/datos/reservas";
import type { PrismaClient } from "@/generated/prisma/client";

// HU-005 contra la base de pruebas: lo que guarda la cancelación, el turno libre de nuevo, la
// cancelación simultánea (R7) y el complejo de la sesión (R1). BORRA los datos de DATABASE_URL_PRUEBAS.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const A_LAS_10 = enColombia("2026-12-05T10:00");
const A_LAS_15 = enColombia("2026-12-05T15:00");

/** Reserva de Camilo Rojas en Cancha 1 hoy a las 19:00, hecha desde el link a las 10:00. */
async function reservaDeCamilo(nombre = "Camilo"): Promise<string> {
  await reservarDesdeLink(
    db,
    SLUG,
    { cancha: "Cancha 1", jornada: "2026-12-05", inicio: "19:00", cliente: { nombre, apellido: "Rojas", celular: "3001234567" }, autorizaDatos: true },
    A_LAS_10,
  );
  return (await db.reserva.findFirstOrThrow({ where: { estado: "activa" }, orderBy: { creadaEn: "desc" } })).id;
}

/** Cliente de Prisma que, justo antes de cancelar, deja que otra pestaña cancele primero (carrera determinista). */
function conOtraPestanaAntes(otra: () => Promise<unknown>): PrismaClient {
  let yaEntro = false;
  return db.$extends({
    query: {
      reserva: {
        async updateMany({ args, query }) {
          if (!yaEntro) {
            yaEntro = true;
            await otra();
          }
          return query(args);
        },
      },
    },
  }) as unknown as PrismaClient;
}

async function rechazo(promesa: Promise<unknown>): Promise<string | undefined> {
  try {
    await promesa;
  } catch (error) {
    return (error as Error).message;
  }
  return undefined;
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
  await registrarCancha(db, SLUG, { nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });
});

afterAll(async () => {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await db.$disconnect();
});

describe("HU-005 · Cancelar una reserva (integración)", () => {
  it("Cancelar a pedido del cliente: guarda el motivo y la hora, conserva los datos y libera el turno", async () => {
    const id = await reservaDeCamilo();

    const cancelada = await cancelarReserva(db, SLUG, id, "  Lluvia ", A_LAS_15);

    expect(cancelada).toMatchObject({ id, jornada: "2026-12-05", estado: "cancelada" });
    const guardada = await db.reserva.findUniqueOrThrow({ where: { id } });
    expect(guardada).toMatchObject({
      estado: "cancelada",
      motivoCancelacion: "Lluvia",
      canceladaEn: A_LAS_15,
      clienteNombre: "Camilo",
      clienteApellido: "Rojas",
      origen: "link",
    });
    const publica = await vistaPublicaDelComplejo(db, SLUG, "2026-12-05", A_LAS_15);
    const vista = publica?.vista;
    const turno = vista && "canchas" in vista ? vista.canchas[0].turnos.find((t) => t.inicio === "19:00") : undefined;
    expect(turno?.estado).toBe("libre");
  });

  it("R6: tras cancelar, el mismo turno se puede volver a reservar", async () => {
    const id = await reservaDeCamilo();
    await cancelarReserva(db, SLUG, id, "Lluvia", A_LAS_15);

    await reservaDeCamilo("Andrés");

    expect(await db.reserva.count({ where: { estado: "activa" } })).toBe(1);
  });

  it("Cancelar sin motivo, o con un turno ya empezado: la reserva sigue activa en la base", async () => {
    const id = await reservaDeCamilo();

    expect(await rechazo(cancelarReserva(db, SLUG, id, "", A_LAS_15))).toBe("Escribe el motivo de la cancelación");
    expect(await rechazo(cancelarReserva(db, SLUG, id, "Falta de quórum", enColombia("2026-12-05T19:10")))).toBe(
      "No se puede cancelar un turno que ya empezó",
    );
    expect((await db.reserva.findUniqueOrThrow({ where: { id } })).estado).toBe("activa");
  });

  it("Cancelar una reserva que ya estaba cancelada: conserva el primer motivo", async () => {
    const id = await reservaDeCamilo();
    await cancelarReserva(db, SLUG, id, "Lluvia", A_LAS_15);

    expect(await rechazo(cancelarReserva(db, SLUG, id, "Falta de quórum", A_LAS_15))).toBe("Esta reserva ya estaba cancelada");
    expect((await db.reserva.findUniqueOrThrow({ where: { id } })).motivoCancelacion).toBe("Lluvia");
  });

  it("R7: si otra pestaña cancela justo antes, esta recibe \"ya estaba cancelada\" y no pisa el motivo", async () => {
    const id = await reservaDeCamilo();
    const dbConOtraPestana = conOtraPestanaAntes(() =>
      db.reserva.update({ where: { id }, data: { estado: "cancelada", motivoCancelacion: "Lluvia", canceladaEn: A_LAS_15 } }),
    );

    expect(await rechazo(cancelarReserva(dbConOtraPestana, SLUG, id, "Falta de quórum", A_LAS_15))).toBe("Esta reserva ya estaba cancelada");
    expect((await db.reserva.findUniqueOrThrow({ where: { id } })).motivoCancelacion).toBe("Lluvia");
  });

  it("R7: dos cancelaciones simultáneas: solo una cancela", async () => {
    const id = await reservaDeCamilo();

    const resultados = await Promise.allSettled([
      cancelarReserva(db, SLUG, id, "Lluvia", A_LAS_15),
      cancelarReserva(db, SLUG, id, "Falta de quórum", A_LAS_15),
    ]);

    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const perdedora = resultados.find((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(perdedora?.reason?.message).toBe("Esta reserva ya estaba cancelada");
  });

  it("R1: una reserva de otro complejo no existe para esta sesión", async () => {
    const id = await reservaDeCamilo();
    await db.complejo.create({ data: { nombre: "Otro", slug: "otro" } });

    expect(await leerReservaParaCancelar(db, "otro", id)).toBeNull();
    expect(await rechazo(cancelarReserva(db, "otro", id, "Lluvia", A_LAS_15))).toBe("Esta reserva ya no existe");
    expect((await db.reserva.findUniqueOrThrow({ where: { id } })).estado).toBe("activa");
  });

  it("leerReservaParaCancelar trae lo que muestra la pantalla de confirmación", async () => {
    const id = await reservaDeCamilo();

    expect(await leerReservaParaCancelar(db, SLUG, id)).toMatchObject({
      id,
      cancha: "Cancha 1",
      jornada: "2026-12-05",
      inicioReal: enColombia("2026-12-05T19:00"),
      estado: "activa",
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567" },
    });
    expect(await leerReservaParaCancelar(db, SLUG, "no-existe")).toBeNull();
  });
});
