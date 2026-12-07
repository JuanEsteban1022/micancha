// Prepara la base de PRUEBAS para la E2E (lo llama e2e/preparar.ts). Corre con Node, como
// db:crear-cuenta, porque el cliente generado de Prisma es un módulo ES que Playwright no carga.
// Vacía DATABASE_URL_PRUEBAS y crea el complejo, la cuenta del dueño y la cancha de la doble reserva.
import { Pool } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import { hashearContrasena } from "../src/datos/contrasenas.ts";
import { esLaMismaBase } from "../src/datos/misma-base.ts";

const datos = JSON.parse(process.argv[2] ?? "{}") as {
  complejo: string;
  slug: string;
  correo: string;
  contrasena: string;
  canchaDobleReserva: string;
};
const url = process.env.DATABASE_URL_PRUEBAS;
if (!url) throw new Error("Falta DATABASE_URL_PRUEBAS en .env: la E2E solo corre contra la base de pruebas.");
// Compara servidor (con o sin pooler) y nombre de base, no el texto: la misma base escrita de otra forma también frena.
if (esLaMismaBase(url, process.env.DATABASE_URL) || esLaMismaBase(url, process.env.DIRECT_URL)) {
  throw new Error("DATABASE_URL_PRUEBAS apunta a la base principal (o no se puede leer): la E2E la vaciaría. Revisa .env.");
}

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
