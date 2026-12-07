// Configuración de la CLI de Prisma 7 para la base PRINCIPAL. Prisma 7 no carga .env solo.
// Las migraciones usan la conexión directa (sin pooler) de Neon: DIRECT_URL.
// No se usa env("DIRECT_URL") porque falla si la variable no existe, y `prisma generate` (postinstall) no
// se conecta a ninguna base: en CI no hay base principal. Sin DIRECT_URL, las migraciones fallan al conectar.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? "",
  },
});
