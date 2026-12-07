// E2E de MiCancha (fase 5). Levanta su PROPIO servidor compilado en el puerto 3100, apuntando a la
// base de PRUEBAS (DATABASE_URL_PRUEBAS), que se vacía antes de empezar. Nunca toca la base principal
// ni el `npm run dev` del puerto 3000. No se corre a la vez que `npm run test:integracion`.
import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

const PUERTO = 3100;
/** En GitHub Actions (Linux) se usa Chromium y la app ya viene compilada por el paso "build" del pipeline. */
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
  // En local (Windows) se usa el Edge instalado (Chromium por dentro): la descarga de Chromium de Playwright
  // se quedaba colgada al descomprimir. En CI (Linux) se usa Chromium (`npx playwright install --with-deps chromium`).
  projects: EN_CI
    ? [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }]
    : [{ name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } }],
  webServer: {
    command: EN_CI ? `npx next start -p ${PUERTO}` : `npm run build && npx next start -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { DATABASE_URL: process.env.DATABASE_URL_PRUEBAS ?? "" },
  },
});
