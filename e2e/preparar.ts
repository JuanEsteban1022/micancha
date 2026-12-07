// Antes de la E2E: vacía la base de PRUEBAS y crea el complejo, la cuenta del dueño y la cancha de la
// prueba de doble reserva (scripts/preparar-e2e.mts). La cancha del flujo principal la configura el
// propio dueño en la prueba.
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { E2E } from "./datos";

export default function preparar() {
  execFileSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/preparar-e2e.mts", JSON.stringify(E2E)],
    { stdio: "inherit", env: process.env },
  );
}
