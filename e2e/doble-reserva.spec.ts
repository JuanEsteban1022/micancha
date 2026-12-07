import { expect, test, type Page } from "@playwright/test";
import { E2E, manana } from "./datos";

// El error más importante: la promesa del producto es que no haya dobles reservas (HU-002, R7).
// Dos clientes abren a la vez el formulario del mismo turno; solo el primero lo confirma.

async function llenar(page: Page, nombre: string, apellido: string, celular: string) {
  await page.getByLabel("Nombre").fill(nombre);
  await page.getByLabel("Apellido").fill(apellido);
  await page.getByLabel(/Celular/).fill(celular);
  await page.getByLabel(/Autorizo el tratamiento/).check();
}

test("doble reserva: dos clientes piden el mismo turno y solo el primero lo obtiene", async ({ browser }) => {
  const formulario = `/${E2E.slug}/reservar?cancha=${encodeURIComponent(E2E.canchaDobleReserva)}&dia=${manana()}&hora=21:00`;
  const [contextoCamilo, contextoAndres] = await Promise.all([browser.newContext(), browser.newContext()]);
  const camilo = await contextoCamilo.newPage();
  const andres = await contextoAndres.newPage();

  // Los dos ven el turno libre y llenan el formulario.
  await camilo.goto(formulario);
  await andres.goto(formulario);
  await llenar(camilo, "Camilo", "Rojas", "3001234567");
  await llenar(andres, "Andrés", "Gómez", "3109876543");

  // Camilo confirma primero.
  await camilo.getByRole("button", { name: "Reservar 21:00 a 22:00" }).click();
  await expect(camilo.getByText(/^Reserva confirmada: Cancha 2, .+, 21:00$/)).toBeVisible();

  // Andrés envía después: se rechaza y conserva lo que escribió.
  await andres.getByRole("button", { name: "Reservar 21:00 a 22:00" }).click();
  // Next tiene su propio role="alert" (anunciador de rutas): se busca la alerta por su texto.
  await expect(andres.getByRole("alert").filter({ hasText: "Este horario ya está reservado. Elige otro" })).toBeVisible();
  await expect(andres.getByLabel("Nombre")).toHaveValue("Andrés");
  await expect(andres.getByLabel(/Celular/)).toHaveValue("3109876543");

  await Promise.all([contextoCamilo.close(), contextoAndres.close()]);
});
