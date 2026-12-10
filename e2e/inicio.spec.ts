import { expect, test } from "@playwright/test";

// El inicio es para los clientes: ve los horarios y no ofrece el acceso del dueño.
// El dueño entra por /ingresar (guardado en sus favoritos).

test("el inicio muestra los horarios y no ofrece el acceso del dueño", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ver horarios" })).toBeVisible();
  await expect(page.locator('a[href^="/agenda"], a[href^="/ingresar"], a[href^="/configuracion"]')).toHaveCount(0);
});
