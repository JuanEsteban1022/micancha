// Acceso del dueño (HU-001a): cuentas, inicio y cierre de sesión. Las reglas (intentos, bloqueo,
// vencimiento) están en src/dominio/acceso.ts; aquí van el hash, el token y la base.
import { createHash, randomBytes } from "node:crypto";
import {
  ErrorDeDominio,
  estadoDeSesion,
  evaluarIntento,
  normalizarIdentificador,
  validarDatosDeIngreso,
} from "@/dominio";
import type { PrismaClient } from "@/generated/prisma/client";
import { hashearContrasena, verificarContrasena } from "./contrasenas";

/** El token viaja solo en la cookie; en la base se guarda su hash (si la base se filtra, no sirve). */
function hashDeToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Para no revelar qué cuentas existen: si no hay cuenta se gasta el mismo tiempo de verificación.
let hashFicticio: Promise<string> | undefined;

async function gastarTiempoDeVerificacion(contrasena: string): Promise<void> {
  try {
    hashFicticio ??= hashearContrasena("contraseña-que-no-existe");
    await verificarContrasena(contrasena, await hashFicticio);
  } catch (error) {
    hashFicticio = undefined; // no guardar una promesa fallida para siempre
    throw error;
  }
}

/** Tope antes de calcular el hash: una contraseña enorme no debe costar CPU (revisión de seguridad). */
const LARGO_MAXIMO = 1024;
const CREDENCIALES_INCORRECTAS = "Correo, celular o contraseña incorrectos";

export async function crearCuentaDeDueno(
  db: PrismaClient,
  datos: { slug: string; correo?: string; celular?: string; contrasena: string },
): Promise<void> {
  const complejo = await db.complejo.findUniqueOrThrow({ where: { slug: datos.slug } });
  const correo = datos.correo ? normalizarIdentificador(datos.correo) : null;
  const celular = datos.celular ? normalizarIdentificador(datos.celular) : null;
  const hashContrasena = await hashearContrasena(datos.contrasena);
  const cuenta = await db.cuentaDueno.upsert({
    where: { complejoId: complejo.id },
    create: { complejoId: complejo.id, correo, celular, hashContrasena },
    update: { correo, celular, hashContrasena, intentosFallidos: 0, bloqueadaHasta: null },
  });
  // Si la contraseña cambió (p. ej., porque se filtró), las sesiones abiertas dejan de valer.
  await db.sesion.updateMany({ where: { cuentaId: cuenta.id, cerradaEn: null }, data: { cerradaEn: new Date() } });
}

/** Inicia sesión y devuelve el token para la cookie. Los errores llevan los mensajes de la spec. */
export async function iniciarSesion(
  db: PrismaClient,
  identificador: string,
  contrasena: string,
  ahora: Date,
): Promise<{ token: string; venceEn: Date }> {
  validarDatosDeIngreso(identificador, contrasena);
  if (identificador.length > LARGO_MAXIMO || contrasena.length > LARGO_MAXIMO) {
    throw new ErrorDeDominio(CREDENCIALES_INCORRECTAS);
  }
  const buscado = normalizarIdentificador(identificador);
  const cuenta = await db.cuentaDueno.findFirst({ where: { OR: [{ correo: buscado }, { celular: buscado }] } });

  if (!cuenta) {
    await gastarTiempoDeVerificacion(contrasena);
    throw new ErrorDeDominio(CREDENCIALES_INCORRECTAS);
  }

  // 1) Reservar el intento ANTES de verificar, con la fila bloqueada (SELECT … FOR UPDATE): así varios
  //    intentos simultáneos no leen todos "0 fallos" y no pueden saltarse el bloqueo de R5. Se anota
  //    como si fuera un fallo; si la contraseña resulta correcta, se deshace en el paso 3.
  const reserva = await db.$transaction(async (tx) => {
    const [fila] = await tx.$queryRaw<{ intentosFallidos: number; bloqueadaHasta: Date | null }[]>`
      SELECT "intentosFallidos", "bloqueadaHasta" FROM "CuentaDueno" WHERE "id" = ${cuenta.id} FOR UPDATE`;
    const estado = { intentosFallidos: fila.intentosFallidos, bloqueadaHasta: fila.bloqueadaHasta };
    const comoFallo = evaluarIntento(estado, { credencialesCorrectas: false, ahora });
    const bloqueada = estado.bloqueadaHasta !== null && ahora < estado.bloqueadaHasta;
    if (!bloqueada) {
      await tx.cuentaDueno.update({ where: { id: cuenta.id }, data: comoFallo.estado });
    }
    return { bloqueada, comoFallo };
  });
  if (reserva.bloqueada || reserva.comoFallo.tipo !== "rechazado") {
    // Cuenta bloqueada: ni siquiera se verifica la contraseña.
    throw new ErrorDeDominio(reserva.comoFallo.tipo === "rechazado" ? reserva.comoFallo.mensaje : CREDENCIALES_INCORRECTAS);
  }

  // 2) Verificar la contraseña fuera de la transacción (tarda ~0,4 s y no debe retener el bloqueo).
  if (!(await verificarContrasena(contrasena, cuenta.hashContrasena))) {
    throw new ErrorDeDominio(reserva.comoFallo.mensaje);
  }

  // 3) Acierto: los intentos vuelven a cero (R5) y la sesión vence en 14 días (R3).
  const resultado = evaluarIntento({ intentosFallidos: 0, bloqueadaHasta: null }, { credencialesCorrectas: true, ahora });
  if (resultado.tipo !== "aceptado") throw new Error("Un acierto sin bloqueo siempre se acepta");
  await db.cuentaDueno.update({ where: { id: cuenta.id }, data: resultado.estado });

  const token = randomBytes(32).toString("base64url");
  await db.sesion.create({
    data: { cuentaId: cuenta.id, hashToken: hashDeToken(token), iniciadaEn: ahora, venceEn: resultado.venceEn },
  });
  return { token, venceEn: resultado.venceEn };
}

export type SesionDelDueno = { estado: "vigente"; cuentaId: string; slug: string } | { estado: "vencida" };

/** Sesión del token de la cookie. Null si no hay token, no existe o se cerró (R4, R6). */
export async function obtenerSesion(db: PrismaClient, token: string | undefined, ahora: Date): Promise<SesionDelDueno | null> {
  if (!token) return null;
  const sesion = await db.sesion.findUnique({
    where: { hashToken: hashDeToken(token) },
    include: { cuenta: { include: { complejo: { select: { slug: true } } } } },
  });
  if (!sesion) return null;

  const estado = estadoDeSesion(sesion, ahora);
  if (estado === "cerrada") return null;
  if (estado === "vencida") return { estado: "vencida" };
  return { estado: "vigente", cuentaId: sesion.cuentaId, slug: sesion.cuenta.complejo.slug };
}

export async function cerrarSesion(db: PrismaClient, token: string | undefined, ahora: Date): Promise<void> {
  if (!token) return;
  await db.sesion.updateMany({ where: { hashToken: hashDeToken(token), cerradaEn: null }, data: { cerradaEn: ahora } });
}
