import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { crearCuentaDeDueno } from "@/datos/acceso";
import { eliminarCancha, registrarCancha, vistaPublicaDelComplejo } from "@/datos/complejos";
import { crearClientePrisma } from "@/datos/prisma";
import { guardarReservaManual, reservarDesdeLink } from "@/datos/reservas";
import type { SolicitudDeReserva, SolicitudManual } from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";

// HU-004 contra la base de pruebas: lo que guarda la reserva manual, el link público y las carreras
// con un cliente (R7, R7a). Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

let cuentaId = "";
let cancha2 = "";

function manual(cambios: Partial<SolicitudManual> = {}): SolicitudManual {
  return {
    canchaId: cancha2,
    jornada: "2026-12-11",
    inicio: "20:00",
    cliente: { nombre: "Andrés", apellido: "Gómez", celular: "3109876543" },
    autorizaDatos: true,
    ...cambios,
  };
}

const desdeElLink: SolicitudDeReserva = {
  cancha: "Cancha 2",
  jornada: "2026-12-11",
  inicio: "20:00",
  cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567" },
  autorizaDatos: true,
};

/** Cliente de Prisma que, justo antes de guardar una reserva, deja entrar a la rival (carrera determinista). */
function conRivalAntesDeGuardar(rival: () => Promise<unknown>): PrismaClient {
  let yaEntro = false;
  return db.$extends({
    query: {
      reserva: {
        async create({ args, query }) {
          if (!yaEntro) {
            yaEntro = true;
            await rival();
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
  cancha2 = (await registrarCancha(db, SLUG, { nombre: "Cancha 2", apertura: "18:00", cierre: "22:00", duracionMinutos: 60 })).id;
  await crearCuentaDeDueno(db, { slug: SLUG, correo: "hernan@example.com", contrasena: "una contraseña larga" });
  cuentaId = (await db.cuentaDueno.findFirstOrThrow()).id;
});

afterAll(async () => {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await db.$disconnect();
});

describe("HU-004 · Registrar a mano una reserva (integración)", () => {
  it("Registrar una reserva que llegó por WhatsApp: guarda origen manual, la autorización y quién la registró", async () => {
    const reserva = await guardarReservaManual(db, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10);

    const guardada = await db.reserva.findUniqueOrThrow({ where: { id: reserva.id } });
    expect(guardada).toMatchObject({
      canchaId: cancha2,
      inicio: enColombia("2026-12-11T20:00"),
      fin: enColombia("2026-12-11T21:00"),
      estado: "activa",
      origen: "manual",
      clienteNombre: "Andrés",
      clienteApellido: "Gómez",
      clienteCelular: "3109876543",
      autorizacionEn: SABADO_5_A_LAS_10,
      creadaPorCuentaId: cuentaId,
    });

    const publica = await vistaPublicaDelComplejo(db, SLUG, "2026-12-11", SABADO_5_A_LAS_10);
    const vista = publica?.vista;
    const turno = vista && "canchas" in vista ? vista.canchas.find((c) => c.nombre === "Cancha 2")?.turnos.find((t) => t.inicio === "20:00") : undefined;
    expect(turno?.estado).toBe("ocupado");
    expect(JSON.stringify(publica)).not.toContain("Gómez");
  });

  it("Turno ya reservado desde el link (con la base)", async () => {
    await reservarDesdeLink(db, SLUG, desdeElLink, SABADO_5_A_LAS_10);

    expect(await rechazo(guardarReservaManual(db, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10))).toBe(
      "Este horario ya está reservado por Camilo Rojas",
    );
  });

  it("El dueño y un cliente reservan el mismo turno al mismo tiempo", async () => {
    const resultados = await Promise.allSettled([
      guardarReservaManual(db, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10),
      reservarDesdeLink(db, SLUG, desdeElLink, SABADO_5_A_LAS_10),
    ]);

    // "Entonces solo una de las dos reservas queda confirmada"
    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await db.reserva.count({ where: { estado: "activa" } })).toBe(1);
    const [delDueno, delCliente] = resultados;
    if (delDueno.status === "rejected") {
      // "Y si gana Camilo, Hernán ve el mensaje …"
      expect(delDueno.reason?.message).toBe("Este horario ya está reservado por Camilo Rojas");
    } else {
      // "Y si gana Hernán, Camilo ve el mensaje …"
      expect(delCliente.status === "rejected" && delCliente.reason?.message).toBe("Este horario ya está reservado. Elige otro");
    }
  });

  it("carrera (a): si el cliente entra entre la validación y la escritura del dueño, el dueño ve quién ganó", async () => {
    const dbConRival = conRivalAntesDeGuardar(() => reservarDesdeLink(db, SLUG, desdeElLink, SABADO_5_A_LAS_10));

    expect(await rechazo(guardarReservaManual(dbConRival, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10))).toBe(
      "Este horario ya está reservado por Camilo Rojas",
    );
    expect(await db.reserva.findMany({ where: { estado: "activa" }, select: { origen: true } })).toEqual([{ origen: "link" }]);
  });

  it("carrera (b): si el dueño entra entre la validación y la escritura del cliente, el cliente no ve datos de nadie", async () => {
    const dbConRival = conRivalAntesDeGuardar(() => guardarReservaManual(db, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10));

    expect(await rechazo(reservarDesdeLink(dbConRival, SLUG, desdeElLink, SABADO_5_A_LAS_10))).toBe("Este horario ya está reservado. Elige otro");
    expect(await db.reserva.findMany({ where: { estado: "activa" }, select: { origen: true } })).toEqual([{ origen: "manual" }]);
  });

  it("R7b: si la ganadora de la carrera ya no se puede leer, el mensaje va sin nombre", async () => {
    const dbConRival = conRivalAntesDeGuardar(async () => {
      await reservarDesdeLink(db, SLUG, desdeElLink, SABADO_5_A_LAS_10);
      // La base la frena por la ganadora, pero al releer ya no hay a quién nombrar.
      await db.$executeRawUnsafe(`UPDATE "Reserva" SET "clienteNombre" = '', "clienteApellido" = ''`);
    });

    expect(await rechazo(guardarReservaManual(dbConRival, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10))).toBe("Este horario ya está reservado");
  });

  it("R1: una cancha de otro complejo se rechaza aunque se envíe su id", async () => {
    await db.complejo.create({ data: { nombre: "Otro", slug: "otro" } });
    const ajena = await registrarCancha(db, "otro", { nombre: "Cancha A", apertura: "18:00", cierre: "22:00", duracionMinutos: 60 });

    expect(await rechazo(guardarReservaManual(db, SLUG, cuentaId, manual({ canchaId: ajena.id }), SABADO_5_A_LAS_10))).toBe(
      "Esa cancha ya no existe. Recarga la página",
    );
    expect(await db.reserva.count()).toBe(0);
  });

  it("R1a: una cancha eliminada se rechaza", async () => {
    await eliminarCancha(db, SLUG, "Cancha 2", SABADO_5_A_LAS_10);

    expect(await rechazo(guardarReservaManual(db, SLUG, cuentaId, manual(), SABADO_5_A_LAS_10))).toBe("Esa cancha ya no existe. Recarga la página");
  });

  it("un complejo que no existe se rechaza", async () => {
    expect(await rechazo(guardarReservaManual(db, "no-existe", cuentaId, manual(), SABADO_5_A_LAS_10))).toBe("Este complejo ya no existe");
  });
});
