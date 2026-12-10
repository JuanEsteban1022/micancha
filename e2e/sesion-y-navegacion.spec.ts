import { expect, test } from "@playwright/test";
import { E2E } from "./datos";

// Error reportado en producción: el dueño intenta abrir la agenda sin sesión, inicia sesión y,
// al volver a "Agenda" desde el menú, el navegador lo devuelve a ingresar aunque la sesión es válida.

test("tras iniciar sesión, el menú lleva a la agenda aunque antes se pidió sin sesión", async ({ page }) => {
  // 1. Desde el inicio, sin sesión, el dueño pide su agenda y lo mandan a ingresar (HU-001a R6).
  await page.goto("/");
  await page.getByRole("link", { name: "Soy el dueño: ver mi agenda" }).click();
  await expect(page).toHaveURL(/\/ingresar$/);

  // 2. Inicia sesión y llega a la configuración.
  await page.getByLabel("Correo o celular").fill(E2E.correo);
  await page.getByLabel("Contraseña").fill(E2E.contrasena);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/configuracion$/);

  // 3. Va a "Agenda" desde el menú del dueño: debe ver la agenda, no volver a ingresar.
  await page.getByRole("navigation", { name: "Menú del dueño" }).getByRole("link", { name: "Agenda" }).click();
  await expect(page).toHaveURL(/\/agenda$/);
  await expect(page.getByText("Agenda de la semana")).toBeVisible();
});
