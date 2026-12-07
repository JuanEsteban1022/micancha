// Configuración de la CLI de Prisma 7 para la base de PRUEBAS de integración.
// Se usa con: prisma migrate deploy --config prisma.pruebas.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL_PRUEBAS"),
  },
});
