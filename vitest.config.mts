import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Todas las horas del producto son de Colombia (ADR-0001). Se fija antes de lanzar los workers
// para que cualquier Date de los tests use America/Bogota, sin depender de la máquina.
process.env.TZ = "America/Bogota";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    // Los de integración necesitan red y BORRAN la base de pruebas: solo con `npm run test:integracion`.
    exclude: ["tests/integracion/**", "node_modules/**"],
    env: { TZ: "America/Bogota" },
  },
});
