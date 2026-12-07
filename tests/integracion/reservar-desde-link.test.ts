import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registrarCancha } from "@/datos/complejos";
import { crearClientePrisma } from "@/datos/prisma";
import { reservarDesdeLink } from "@/datos/reservas";
import type { SolicitudDeReserva } from "@/dominio";

// HU-002 contra la base de pruebas. El escenario de reservas simultáneas lo garantiza PostgreSQL
// (restricción Reserva_sin_solapamiento), por eso su test vive aquí y no en el dominio.
// Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos. Solo con `npm run test:integracion`.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

function solicitud(nombre: string, celular = "3001234567", apellido = "Rojas"): SolicitudDeReserva {
  return { cancha: "Cancha 1", jornada: "2026-12-10", inicio: "19:00", cliente: { nombre, apellido, celular }, autorizaDatos: true };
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

describe("HU-002 · Reservar una hora libre desde el link (integración)", () => {
  it("Dos clientes reservan el mismo turno al mismo tiempo", async () => {
    const resultados = await Promise.allSettled([
      reservarDesdeLink(db, SLUG, solicitud("Camilo"), SABADO_5_A_LAS_10),
      reservarDesdeLink(db, SLUG, solicitud("Andrés", "3109876543"), SABADO_5_A_LAS_10),
    ]);

    // "Entonces solo una de las dos reservas queda confirmada"
    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    // "Y la otra se rechaza con el mensaje …"
    const rechazo = resultados.find((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(rechazo?.reason?.name).toBe("ErrorDeDominio");
    expect(rechazo?.reason?.message).toBe("Este horario ya está reservado. Elige otro");
    expect(await db.reserva.count({ where: { estado: "activa" } })).toBe(1);
  });

  it("guarda la reserva con origen link, celular normalizado y la autorización con su fecha y hora", async () => {
    await reservarDesdeLink(db, SLUG, solicitud("  Camilo ", "+57 300 123 4567", " Rojas "), SABADO_5_A_LAS_10);

    const guardada = await db.reserva.findFirstOrThrow();
    expect(guardada).toMatchObject({
      origen: "link",
      estado: "activa",
      clienteNombre: "Camilo",
      clienteApellido: "Rojas",
      clienteCelular: "3001234567",
      clienteEquipo: null,
      inicio: enColombia("2026-12-10T19:00"),
      fin: enColombia("2026-12-10T20:00"),
      autorizacionEn: SABADO_5_A_LAS_10,
      creadaPorCuentaId: null,
    });
    expect(guardada.jornada.toISOString().slice(0, 10)).toBe("2026-12-10");
  });

  it("una segunda reserva del mismo turno, ya guardada la primera, se rechaza con el mensaje de la spec", async () => {
    await reservarDesdeLink(db, SLUG, solicitud("Andrés", "3109876543"), SABADO_5_A_LAS_10);

    await expect(reservarDesdeLink(db, SLUG, solicitud("Camilo"), SABADO_5_A_LAS_10)).rejects.toThrow(
      "Este horario ya está reservado. Elige otro",
    );
  });

  it("un complejo que no existe da un mensaje para el cliente, no un error técnico", async () => {
    await expect(reservarDesdeLink(db, "no-existe", solicitud("Camilo"), SABADO_5_A_LAS_10)).rejects.toThrow(
      "Este complejo ya no existe",
    );
  });
});
