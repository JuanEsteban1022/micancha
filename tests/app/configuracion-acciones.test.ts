import { beforeEach, describe, expect, it, vi } from "vitest";

// HU-001a R6 / HU-001b R13: cada Server Action privada exige la sesión ANTES de tocar datos.
// Si alguien quita exigirSesion() de una acción, este test falla. (Revisión de seguridad 2026-12-07.)

const SIN_SESION = new Error("NEXT_REDIRECT /ingresar");

vi.mock("@/app/lib/sesion", () => ({ exigirSesion: vi.fn(async () => Promise.reject(SIN_SESION)) }));
vi.mock("@/datos/prisma", () => ({ prisma: vi.fn(() => ({})) }));
vi.mock("@/datos/complejos", () => ({
  registrarCancha: vi.fn(),
  editarCancha: vi.fn(),
  eliminarCancha: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const complejos = await import("@/datos/complejos");
const { exigirSesion } = await import("@/app/lib/sesion");
const { accionEditarCancha, accionEliminarCancha, accionRegistrarCancha } = await import("@/app/configuracion/acciones");

function formulario(campos: Record<string, string>) {
  const datos = new FormData();
  for (const [campo, valor] of Object.entries(campos)) datos.set(campo, valor);
  return datos;
}

describe("las acciones de la configuración exigen sesión", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ["registrar cancha", () => accionRegistrarCancha({}, formulario({ nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: "60" }))],
    ["editar cancha", () => accionEditarCancha({}, formulario({ nombreActual: "Cancha 1", nombre: "Cancha 9", apertura: "16:00", cierre: "23:00", duracionMinutos: "60" }))],
    ["eliminar cancha", () => accionEliminarCancha({}, formulario({ nombre: "Cancha 1" }))],
  ])("%s sin sesión no toca los datos", async (_nombre, accion) => {
    await expect(accion()).rejects.toBe(SIN_SESION);

    expect(exigirSesion).toHaveBeenCalledOnce();
    expect(complejos.registrarCancha).not.toHaveBeenCalled();
    expect(complejos.editarCancha).not.toHaveBeenCalled();
    expect(complejos.eliminarCancha).not.toHaveBeenCalled();
  });
});
