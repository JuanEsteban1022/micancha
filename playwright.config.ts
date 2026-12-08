// E2E de MiCancha (fase 5). Levanta su PROPIO servidor compilado en el puerto 3100, apuntando a la
// base de PRUEBAS (DATABASE_URL_PRUEBAS), que se vacía antes de empezar. Nunca toca la base principal
// ni el `npm run dev` del puerto 3000. No se corre a la vez que `npm run test:integracion`.
import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

const PUERTO = 3100;
/** En GitHub Actions la app ya viene compilada por el paso "build" del pipeline. */
const EN_CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/preparar.ts",
  // Comparten una sola base de datos: un archivo tras otro.
  workers: 1,
  fullyParallel: false,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "retain-on-failure",
  },
  // Se usa el Microsoft Edge instalado (Chromium por dentro), en local y en CI: la instalación de Chromium de
  // Playwright se quedaba colgada en Windows y también en GitHub Actions. La imagen ubuntu-24.04 ya trae Edge.
  projects: [{ name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } }],
  webServer: {
    command: EN_CI ? `npx next start -p ${PUERTO}` : `npm run build && npx next start -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { DATABASE_URL: process.env.DATABASE_URL_PRUEBAS ?? "" },
  },
});
