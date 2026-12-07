import { beforeEach, describe, expect, it, vi } from "vitest";

// HU-002: la acción pública de reservar NO debe revalidar. revalidatePath hacía que Next redibujara la
// página del formulario, que al ver el turno ya ocupado cambiaba la confirmación por "ya no está
// disponible" (hallado por la E2E e2e/doble-reserva.spec.ts). Este test lo vigila sin compilar.

vi.mock("@/datos/prisma", () => ({ prisma: vi.fn(() => ({})) }));
vi.mock("@/datos/reservas", () => ({ reservarDesdeLink: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), refresh: vi.fn() }));

const reservas = await import("@/datos/reservas");
const cache = await import("next/cache");
const { accionReservar } = await import("@/app/[slug]/reservar/acciones");

function formulario(campos: Record<string, string>) {
  const datos = new FormData();
  for (const [campo, valor] of Object.entries(campos)) datos.set(campo, valor);
  return datos;
}

describe("acción pública de reservar (HU-002)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("devuelve la confirmación sin revalidar la página (si no, el cliente no la vería)", async () => {
    vi.mocked(reservas.reservarDesdeLink).mockResolvedValueOnce({
      canchaId: "c1",
      cancha: "Cancha 1",
      jornada: "2026-12-10",
      inicio: "19:00",
      fin: "20:00",
      inicioReal: new Date("2026-12-11T00:00:00Z"),
      finReal: new Date("2026-12-11T01:00:00Z"),
      cliente: { nombre: "Camilo", apellido: "Rojas", celular: "3001234567", equipo: null },
      origen: "link",
      autorizacionEn: new Date("2026-12-05T15:00:00Z"),
    });

    const resultado = await accionReservar(
      {},
      formulario({ slug: "canchas-el-potrero", cancha: "Cancha 1", jornada: "2026-12-10", inicio: "19:00", nombre: "Camilo", apellido: "Rojas", celular: "3001234567", autorizaDatos: "si" }),
    );

    expect(resultado.confirmacion?.mensaje).toBe("Reserva confirmada: Cancha 1, jueves 10 de diciembre, 19:00");
    expect(cache.revalidatePath).not.toHaveBeenCalled();
    expect(cache.revalidateTag).not.toHaveBeenCalled();
    expect(cache.updateTag).not.toHaveBeenCalled();
    expect(cache.refresh).not.toHaveBeenCalled();
  });
});
