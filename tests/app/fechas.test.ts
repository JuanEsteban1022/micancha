import { describe, expect, it } from "vitest";
import { esJornadaValida, hoyEnColombia, jornadasDesde, partesDeJornada } from "@/app/lib/fechas";

// Fechas de pantalla en hora de Colombia, sin depender de la zona horaria del servidor.
describe("fechas en hora de Colombia", () => {
  it("a las 23:30 en Colombia sigue siendo el mismo día, aunque en UTC ya sea el siguiente", () => {
    expect(hoyEnColombia(new Date("2026-12-11T04:30:00Z"))).toBe("2026-12-10");
  });

  it("a las 00:30 en Colombia ya es el día siguiente", () => {
    expect(hoyEnColombia(new Date("2026-12-11T05:30:00Z"))).toBe("2026-12-11");
  });

  it("las jornadas cruzan el cambio de mes", () => {
    expect(jornadasDesde("2026-11-29", 3)).toEqual(["2026-11-29", "2026-11-30", "2026-12-01"]);
  });

  it("las jornadas cruzan el cambio de año", () => {
    expect(jornadasDesde("2026-12-30", 4)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });

  it("solo acepta fechas AAAA-MM-DD", () => {
    expect(esJornadaValida("2026-12-10")).toBe(true);
    expect(esJornadaValida("10/12/2026")).toBe(false);
    expect(esJornadaValida(undefined)).toBe(false);
  });

  it("separa la jornada en día de la semana, número y mes para las pestañas", () => {
    expect(partesDeJornada("2026-12-10")).toEqual({ diaSemana: "jue", dia: "10", mes: "dic" });
    expect(partesDeJornada("2027-01-03")).toEqual({ diaSemana: "dom", dia: "3", mes: "ene" });
  });
});
