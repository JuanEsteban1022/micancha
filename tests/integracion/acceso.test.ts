import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cerrarSesion, crearCuentaDeDueno, iniciarSesion, obtenerSesion } from "@/datos/acceso";
import { esHashDeContrasena, verificarContrasena } from "@/datos/contrasenas";
import { crearClientePrisma } from "@/datos/prisma";

// HU-001a contra la base de pruebas: escenarios que necesitan la base y el hash real.
// Corre contra DATABASE_URL_PRUEBAS y BORRA sus datos. Solo con `npm run test:integracion`.

const db = crearClientePrisma(process.env.DATABASE_URL_PRUEBAS ?? "");
const SLUG = "canchas-el-potrero";
const CLAVE = "clave-de-prueba-123";
const enColombia = (fechaHora: string) => new Date(`${fechaHora}:00-05:00`);
const SABADO_5_A_LAS_10 = enColombia("2026-12-05T10:00");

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
  await crearCuentaDeDueno(db, { slug: SLUG, correo: "hernan@ejemplo.com", celular: "3151234567", contrasena: CLAVE });
});

afterAll(async () => {
  await db.$executeRawUnsafe('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await db.$disconnect();
});

describe("HU-001a · Iniciar sesión como dueño (integración)", () => {
  it("Iniciar sesión como dueño", async () => {
    const { token } = await iniciarSesion(db, "hernan@ejemplo.com", CLAVE, SABADO_5_A_LAS_10);

    // Entra a la configuración de su complejo…
    expect(await obtenerSesion(db, token, SABADO_5_A_LAS_10)).toMatchObject({ estado: "vigente", slug: SLUG });
    // …y la sesión sigue abierta si vuelve dentro de los 14 días siguientes
    expect(await obtenerSesion(db, token, enColombia("2026-12-19T09:59"))).toMatchObject({ estado: "vigente" });
  });

  it("Iniciar sesión con celular", async () => {
    const { token } = await iniciarSesion(db, "3151234567", CLAVE, SABADO_5_A_LAS_10);

    expect(await obtenerSesion(db, token, SABADO_5_A_LAS_10)).toMatchObject({ estado: "vigente", slug: SLUG });
  });

  it("Cerrar sesión", async () => {
    const { token } = await iniciarSesion(db, "hernan@ejemplo.com", CLAVE, SABADO_5_A_LAS_10);

    await cerrarSesion(db, token, enColombia("2026-12-05T11:00"));

    // Luego abre la agenda: se le pide iniciar sesión y no ve ninguna reserva
    expect(await obtenerSesion(db, token, enColombia("2026-12-05T11:01"))).toBeNull();
  });

  it("Entrar a la parte privada sin sesión", async () => {
    expect(await obtenerSesion(db, undefined, SABADO_5_A_LAS_10)).toBeNull();
    expect(await obtenerSesion(db, "token-inventado", SABADO_5_A_LAS_10)).toBeNull();
  });
});

describe("HU-001a · seguridad del acceso (integración)", () => {
  it("la contraseña se guarda con hash, nunca en claro", async () => {
    const cuenta = await db.cuentaDueno.findFirstOrThrow();

    expect(cuenta.hashContrasena).not.toContain(CLAVE);
    expect(esHashDeContrasena(cuenta.hashContrasena)).toBe(true);
    expect(await verificarContrasena(CLAVE, cuenta.hashContrasena)).toBe(true);
    expect(await verificarContrasena("otra-clave", cuenta.hashContrasena)).toBe(false);
  });

  it("en la base solo se guarda el hash del token de la sesión", async () => {
    const { token } = await iniciarSesion(db, "hernan@ejemplo.com", CLAVE, SABADO_5_A_LAS_10);
    const sesion = await db.sesion.findFirstOrThrow();

    expect(sesion.hashToken).not.toBe(token);
    expect(sesion.venceEn).toEqual(enColombia("2026-12-19T10:00"));
  });

  it("una contraseña incorrecta da el mensaje de la spec y cuenta como intento fallido", async () => {
    await expect(iniciarSesion(db, "hernan@ejemplo.com", "mala", SABADO_5_A_LAS_10)).rejects.toThrow(
      "Correo, celular o contraseña incorrectos",
    );
    expect((await db.cuentaDueno.findFirstOrThrow()).intentosFallidos).toBe(1);
  });

  it("un correo que no existe da el mismo mensaje (no revela qué cuentas existen)", async () => {
    await expect(iniciarSesion(db, "nadie@ejemplo.com", CLAVE, SABADO_5_A_LAS_10)).rejects.toThrow(
      "Correo, celular o contraseña incorrectos",
    );
  });

  it("tras 5 fallos seguidos queda bloqueada 15 minutos aunque la clave sea correcta", async () => {
    for (let i = 0; i < 5; i++) {
      await expect(iniciarSesion(db, "hernan@ejemplo.com", "mala", SABADO_5_A_LAS_10)).rejects.toThrow();
    }

    await expect(iniciarSesion(db, "hernan@ejemplo.com", CLAVE, enColombia("2026-12-05T10:05"))).rejects.toThrow(
      "Demasiados intentos. Intenta de nuevo en 15 minutos",
    );
    await expect(iniciarSesion(db, "hernan@ejemplo.com", CLAVE, enColombia("2026-12-05T10:16"))).resolves.toBeDefined();
  });

  it("una sesión vencida se reporta como vencida (para mostrar el aviso)", async () => {
    const { token } = await iniciarSesion(db, "hernan@ejemplo.com", CLAVE, SABADO_5_A_LAS_10);

    expect(await obtenerSesion(db, token, enColombia("2026-12-19T10:01"))).toMatchObject({ estado: "vencida" });
  });

  // Revisión de seguridad del 2026-12-07.
  it("R5: intentos fallidos simultáneos no se saltan el bloqueo", async () => {
    const intentos = Array.from({ length: 8 }, () => iniciarSesion(db, "hernan@ejemplo.com", "mala", SABADO_5_A_LAS_10));
    await Promise.allSettled(intentos);

    // Tras 8 fallos a la vez la cuenta debe estar bloqueada: ni la contraseña correcta entra.
    await expect(iniciarSesion(db, "hernan@ejemplo.com", CLAVE, enColombia("2026-12-05T10:01"))).rejects.toThrow(
      "Demasiados intentos. Intenta de nuevo en 15 minutos",
    );
  });

  it("cambiar la contraseña cierra las sesiones abiertas", async () => {
    const { token } = await iniciarSesion(db, "hernan@ejemplo.com", CLAVE, SABADO_5_A_LAS_10);

    await crearCuentaDeDueno(db, { slug: SLUG, correo: "hernan@ejemplo.com", contrasena: "clave-nueva-456" });

    expect(await obtenerSesion(db, token, enColombia("2026-12-05T10:30"))).toBeNull();
  });

  it("una contraseña enorme se rechaza con el mensaje de siempre, sin calcular su hash", async () => {
    await expect(iniciarSesion(db, "hernan@ejemplo.com", "x".repeat(5000), SABADO_5_A_LAS_10)).rejects.toThrow(
      "Correo, celular o contraseña incorrectos",
    );
  });
});
