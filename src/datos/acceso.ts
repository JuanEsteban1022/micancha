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

export async function crearCuentaDeDueno(
  db: PrismaClient,
  datos: { slug: string; correo?: string; celular?: string; contrasena: string },
): Promise<void> {
  const complejo = await db.complejo.findUniqueOrThrow({ where: { slug: datos.slug } });
  const correo = datos.correo ? normalizarIdentificador(datos.correo) : null;
  const celular = datos.celular ? normalizarIdentificador(datos.celular) : null;
  const hashContrasena = await hashearContrasena(datos.contrasena);
  await db.cuentaDueno.upsert({
    where: { complejoId: complejo.id },
    create: { complejoId: complejo.id, correo, celular, hashContrasena },
    update: { correo, celular, hashContrasena, intentosFallidos: 0, bloqueadaHasta: null },
  });
}

/** Inicia sesión y devuelve el token para la cookie. Los errores llevan los mensajes de la spec. */
export async function iniciarSesion(
  db: PrismaClient,
  identificador: string,
  contrasena: string,
  ahora: Date,
): Promise<{ token: string; venceEn: Date }> {
  validarDatosDeIngreso(identificador, contrasena);
  const buscado = normalizarIdentificador(identificador);
  const cuenta = await db.cuentaDueno.findFirst({ where: { OR: [{ correo: buscado }, { celular: buscado }] } });

  if (!cuenta) {
    hashFicticio ??= hashearContrasena("contraseña-que-no-existe");
    await verificarContrasena(contrasena, await hashFicticio);
    throw new ErrorDeDominio("Correo, celular o contraseña incorrectos");
  }

  const bloqueada = cuenta.bloqueadaHasta !== null && ahora < cuenta.bloqueadaHasta;
  const credencialesCorrectas = !bloqueada && (await verificarContrasena(contrasena, cuenta.hashContrasena));
  const resultado = evaluarIntento(
    { intentosFallidos: cuenta.intentosFallidos, bloqueadaHasta: cuenta.bloqueadaHasta },
    { credencialesCorrectas, ahora },
  );

  await db.cuentaDueno.update({
    where: { id: cuenta.id },
    data: { intentosFallidos: resultado.estado.intentosFallidos, bloqueadaHasta: resultado.estado.bloqueadaHasta },
  });
  if (resultado.tipo === "rechazado") {
    throw new ErrorDeDominio(resultado.mensaje);
  }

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
