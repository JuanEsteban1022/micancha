// Prepara la base de PRUEBAS para la E2E (lo llama e2e/preparar.ts). Corre con Node, como
// db:crear-cuenta, porque el cliente generado de Prisma es un módulo ES que Playwright no carga.
// Vacía DATABASE_URL_PRUEBAS y crea el complejo, la cuenta del dueño y la cancha de la doble reserva.
import { Pool } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import { hashearContrasena } from "../src/datos/contrasenas.ts";
import { motivoParaNoVaciar } from "../src/datos/misma-base.ts";

const datos = JSON.parse(process.argv[2] ?? "{}") as {
  complejo: string;
  slug: string;
  correo: string;
  contrasena: string;
  canchaDobleReserva: string;
};
const url = process.env.DATABASE_URL_PRUEBAS;
// Compara bases (servidor con o sin pooler, puerto y nombre), no textos. En CI no hay URL de la base
// principal: se compara con NEON_SERVIDOR_PRINCIPAL (solo el servidor, sin credenciales), que es obligatorio.
const motivo = motivoParaNoVaciar({
  pruebas: url,
  principal: process.env.DATABASE_URL,
  directa: process.env.DIRECT_URL,
  servidorPrincipal: process.env.NEON_SERVIDOR_PRINCIPAL,
  enCI: Boolean(process.env.CI),
});
if (motivo) throw new Error(motivo);

const pool = new Pool({ connectionString: url });
try {
  const complejoId = randomUUID();
  await pool.query('TRUNCATE "Reserva", "Sesion", "CuentaDueno", "Cancha", "Complejo" CASCADE');
  await pool.query('INSERT INTO "Complejo" ("id", "nombre", "slug") VALUES ($1, $2, $3)', [complejoId, datos.complejo, datos.slug]);
  await pool.query('INSERT INTO "CuentaDueno" ("id", "complejoId", "correo", "hashContrasena") VALUES ($1, $2, $3, $4)', [
    randomUUID(),
    complejoId,
    datos.correo,
    await hashearContrasena(datos.contrasena),
  ]);
  await pool.query(
    'INSERT INTO "Cancha" ("id", "complejoId", "nombre", "apertura", "cierre", "duracionMinutos") VALUES ($1, $2, $3, $4, $5, $6)',
    [randomUUID(), complejoId, datos.canchaDobleReserva, "16:00", "23:00", 60],
  );
  console.log("Base de pruebas lista para la E2E.");
} finally {
  await pool.end();
}
