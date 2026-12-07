import "dotenv/config";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Pruebas de integración contra la base de PRUEBAS de Neon (DATABASE_URL_PRUEBAS).
// Borran datos: nunca apuntes DATABASE_URL_PRUEBAS a la base principal.
// Se corren con `npm run test:integracion`, aparte de `npm test` (que no necesita red).
process.env.TZ = "America/Bogota";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/integracion/**/*.test.ts"],
    env: { TZ: "America/Bogota" },
    // Comparten una sola base: en serie, uno tras otro.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
