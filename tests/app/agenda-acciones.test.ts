import { beforeEach, describe, expect, it, vi } from "vitest";

// HU-004 R1: la acción de registrar una reserva manual exige la sesión ANTES de tocar datos.
// Si alguien quita exigirSesion(), este test falla.

const SIN_SESION = new Error("NEXT_REDIRECT /ingresar");

vi.mock("@/app/lib/sesion", () => ({ exigirSesion: vi.fn(async () => Promise.reject(SIN_SESION)) }));
vi.mock("@/datos/prisma", () => ({ prisma: vi.fn(() => ({})) }));
vi.mock("@/datos/reservas", () => ({ guardarReservaManual: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const reservas = await import("@/datos/reservas");
const { exigirSesion } = await import("@/app/lib/sesion");
const { redirect } = await import("next/navigation");
const { accionRegistrarReserva } = await import("@/app/agenda/acciones");

function formulario(campos: Record<string, string>) {
  const datos = new FormData();
  for (const [campo, valor] of Object.entries(campos)) datos.set(campo, valor);
  return datos;
}

describe("la acción de la reserva manual exige sesión", () => {
  beforeEach(() => vi.clearAllMocks());

  it("registrar una reserva sin sesión no toca los datos", async () => {
    const pedido = formulario({
      cancha: "c2",
      jornada: "2026-12-11",
      inicio: "20:00",
      nombre: "Andrés",
      apellido: "Gómez",
      celular: "3109876543",
      autorizaDatos: "si",
    });

    await expect(accionRegistrarReserva({}, pedido)).rejects.toBe(SIN_SESION);

    expect(exigirSesion).toHaveBeenCalledOnce();
    expect(reservas.guardarReservaManual).not.toHaveBeenCalled();
  });

  it("con sesión, el complejo y la cuenta salen de la sesión, no del formulario, y vuelve a la agenda con el id", async () => {
    vi.mocked(exigirSesion).mockResolvedValueOnce({ cuentaId: "cuenta-de-la-sesion", slug: "complejo-de-la-sesion" });
    vi.mocked(reservas.guardarReservaManual).mockResolvedValueOnce({ jornada: "2026-12-11", id: "r9" } as never);
    const pedido = formulario({
      slug: "otro-complejo",
      cuentaId: "otra-cuenta",
      cancha: "c2",
      jornada: "2026-12-11",
      inicio: "20:00",
      nombre: "Andrés",
      apellido: "Gómez",
      celular: "3109876543",
      autorizaDatos: "si",
    });

    await accionRegistrarReserva({}, pedido);

    expect(reservas.guardarReservaManual).toHaveBeenCalledWith(
      expect.anything(),
      "complejo-de-la-sesion",
      "cuenta-de-la-sesion",
      expect.objectContaining({ canchaId: "c2", jornada: "2026-12-11", inicio: "20:00", autorizaDatos: true }),
      expect.any(Date),
    );
    expect(redirect).toHaveBeenCalledWith("/agenda/2026-12-11?registrada=r9");
  });
});
