// Configuración de la CLI de Prisma 7 para la base PRINCIPAL. Prisma 7 no carga .env solo.
// Las migraciones usan la conexión directa (sin pooler) de Neon: DIRECT_URL.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
