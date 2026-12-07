import { beforeEach, describe, expect, it, vi } from "vitest";

// HU-004 R1 y HU-005 R1: las acciones de la agenda exigen la sesión ANTES de tocar datos.
// Si alguien quita exigirSesion(), estos tests fallan.

const SIN_SESION = new Error("NEXT_REDIRECT /ingresar");

vi.mock("@/app/lib/sesion", () => ({ exigirSesion: vi.fn(async () => Promise.reject(SIN_SESION)) }));
vi.mock("@/datos/prisma", () => ({ prisma: vi.fn(() => ({})) }));
vi.mock("@/datos/reservas", () => ({ guardarReservaManual: vi.fn() }));
vi.mock("@/datos/cancelaciones", () => ({ cancelarReserva: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const reservas = await import("@/datos/reservas");
const cancelaciones = await import("@/datos/cancelaciones");
const { exigirSesion } = await import("@/app/lib/sesion");
const { redirect } = await import("next/navigation");
const { accionCancelarReserva, accionRegistrarReserva } = await import("@/app/agenda/acciones");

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

describe("la acción de cancelar una reserva exige sesión (HU-005)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("cancelar sin sesión no toca los datos", async () => {
    await expect(accionCancelarReserva({}, formulario({ reserva: "r1", motivo: "Lluvia" }))).rejects.toBe(SIN_SESION);

    expect(exigirSesion).toHaveBeenCalledOnce();
    expect(cancelaciones.cancelarReserva).not.toHaveBeenCalled();
  });

  it("con sesión, el complejo sale de la sesión, no del formulario, y vuelve a la agenda con el id", async () => {
    vi.mocked(exigirSesion).mockResolvedValueOnce({ cuentaId: "cuenta-de-la-sesion", slug: "complejo-de-la-sesion" });
    vi.mocked(cancelaciones.cancelarReserva).mockResolvedValueOnce({ id: "r1", jornada: "2026-12-05" } as never);

    await accionCancelarReserva({}, formulario({ slug: "otro-complejo", reserva: "r1", motivo: "Lluvia" }));

    expect(cancelaciones.cancelarReserva).toHaveBeenCalledWith(expect.anything(), "complejo-de-la-sesion", "r1", "Lluvia", expect.any(Date));
    expect(redirect).toHaveBeenCalledWith("/agenda/2026-12-05?cancelada=r1");
  });

  it("un error del dominio vuelve al formulario con el mensaje", async () => {
    vi.mocked(exigirSesion).mockResolvedValueOnce({ cuentaId: "c", slug: "s" });
    const { ErrorDeDominio } = await import("@/dominio");
    vi.mocked(cancelaciones.cancelarReserva).mockRejectedValueOnce(new ErrorDeDominio("Escribe el motivo de la cancelación"));

    expect(await accionCancelarReserva({}, formulario({ reserva: "r1", motivo: "" }))).toEqual({ error: "Escribe el motivo de la cancelación" });
    expect(redirect).not.toHaveBeenCalled();
  });
});
