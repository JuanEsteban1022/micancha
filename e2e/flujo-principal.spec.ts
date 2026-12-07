import { expect, test, type Page } from "@playwright/test";
import { E2E, manana } from "./datos";

// Flujo principal del MVP (PRD §4): el dueño configura una cancha → un cliente reserva desde el link →
// el dueño la ve en su agenda → registra otra a mano → cancela la del cliente y el turno vuelve a quedar libre.

async function ingresar(page: Page) {
  await page.goto("/ingresar");
  await page.getByLabel("Correo o celular").fill(E2E.correo);
  await page.getByLabel("Contraseña").fill(E2E.contrasena);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/configuracion$/);
}

test("flujo principal: configurar, reservar desde el link, ver la agenda, registrar a mano y cancelar", async ({ page: dueno, browser }) => {
  const dia = manana();
  const tarjetaCancha1 = () =>
    dueno.locator("section").filter({ has: dueno.getByRole("heading", { name: "Cancha 1", exact: true }) });

  // 1. El dueño inicia sesión y configura una cancha (HU-001a, HU-001b).
  await ingresar(dueno);
  await dueno.getByLabel("Nombre de la cancha").fill("Cancha 1");
  await dueno.getByRole("button", { name: "Agregar cancha" }).click();
  await expect(dueno.getByRole("button", { name: "Editar Cancha 1" })).toBeVisible();

  // 2. Un cliente, sin cuenta, reserva desde el link un turno de mañana (HU-002).
  const contextoCliente = await browser.newContext();
  const cliente = await contextoCliente.newPage();
  await cliente.goto(`/${E2E.slug}?dia=${dia}`);
  await cliente.getByRole("link", { name: "Reservar Cancha 1 de 19:00 a 20:00" }).click();
  await cliente.getByLabel("Nombre").fill("Camilo");
  await cliente.getByLabel("Apellido").fill("Rojas");
  await cliente.getByLabel(/Celular/).fill("3001234567");
  await cliente.getByLabel(/Autorizo el tratamiento/).check();
  await cliente.getByRole("button", { name: "Reservar 19:00 a 20:00" }).click();
  await expect(cliente.getByText(/^Reserva confirmada: Cancha 1, .+, 19:00$/)).toBeVisible();

  // 3. El dueño la ve en su agenda, con nombre completo y origen "link" (HU-003).
  await dueno.goto(`/agenda/${dia}`);
  await expect(tarjetaCancha1().getByText("Camilo Rojas")).toBeVisible();
  await expect(tarjetaCancha1().getByText("link", { exact: true })).toBeVisible();

  // 4. El dueño registra a mano otro turno que le llegó por WhatsApp (HU-004).
  await tarjetaCancha1().getByRole("link", { name: "Registrar una reserva a las 20:00" }).click();
  await dueno.getByLabel("Nombre").fill("Andrés");
  await dueno.getByLabel("Apellido").fill("Gómez");
  await dueno.getByLabel(/Celular/).fill("3109876543");
  await dueno.getByLabel(/El cliente autorizó el uso de sus datos/).check();
  await dueno.getByRole("button", { name: "Registrar 20:00 a 21:00" }).click();
  await expect(dueno).toHaveURL(new RegExp(`/agenda/${dia}\\?registrada=`));
  await expect(dueno.getByRole("status")).toHaveText(/^Reserva registrada: Cancha 1, .+, 20:00$/);
  await expect(tarjetaCancha1().getByText("Andrés Gómez")).toBeVisible();
  await expect(tarjetaCancha1().getByText("manual", { exact: true })).toBeVisible();

  // 5. El dueño cancela la reserva del cliente con una sugerencia de motivo (HU-005).
  await tarjetaCancha1().getByRole("link", { name: "Cancelar la reserva de Camilo Rojas a las 19:00" }).click();
  await dueno.getByRole("button", { name: "Lluvia" }).click();
  await expect(dueno.getByLabel(/Motivo de la cancelación/)).toHaveValue("Lluvia");
  await dueno.getByRole("button", { name: "Cancelar reserva" }).click();
  await expect(dueno.getByRole("status")).toHaveText(/^Reserva cancelada: Cancha 1, .+, 19:00$/);
  await expect(tarjetaCancha1().getByText("Camilo Rojas")).toHaveCount(0);

  // El turno de las 19:00 vuelve a estar libre en el link; el de las 20:00 sigue ocupado, sin datos.
  await cliente.goto(`/${E2E.slug}?dia=${dia}`);
  await expect(cliente.getByRole("link", { name: "Reservar Cancha 1 de 19:00 a 20:00" })).toBeVisible();
  await expect(cliente.getByRole("link", { name: "Reservar Cancha 1 de 20:00 a 21:00" })).toHaveCount(0);
  await expect(cliente.getByText("Gómez")).toHaveCount(0);
  await contextoCliente.close();
});
