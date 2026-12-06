import { describe, expect, it } from "vitest";

// Test de ejemplo para comprobar que Vitest corre. Se borra cuando lleguen los tests de HU-001b.
describe("configuración de pruebas", () => {
  it("corre un test vacío", () => {
    expect(true).toBe(true);
  });

  it("usa la hora de Colombia (UTC-5)", () => {
    const sabado = new Date("2026-12-05T10:00:00");
    expect(sabado.getTimezoneOffset()).toBe(300);
  });
});
