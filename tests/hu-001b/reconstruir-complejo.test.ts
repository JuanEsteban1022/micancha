import { describe, expect, it } from "vitest";
import { Complejo, ErrorDeDominio, type Cancha } from "@/dominio";

// El complejo vive en la base de datos: el repositorio lo reconstruye con sus canchas e ids
// y luego aplica las mismas reglas de HU-001b. No es un escenario Gherkin; protege R3 y R4
// cuando el estado viene de la base.

const canchasGuardadas: Cancha[] = [
  { id: "id-de-la-base-1", nombre: "Cancha 1", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 },
  { id: "id-de-la-base-2", nombre: "Cancha 2", apertura: "18:00", cierre: "01:00", duracionMinutos: 90 },
];

describe("HU-001b · reconstruir el complejo desde la base", () => {
  it("conserva el nombre, el link y las canchas con sus ids", () => {
    const complejo = Complejo.reconstruir({ nombre: "Canchas El Potrero", canchas: canchasGuardadas });

    expect(complejo.linkPublico).toMatch(/\/canchas-el-potrero$/);
    expect(complejo.canchas).toEqual(canchasGuardadas);
  });

  it("aplica el máximo de 3 canchas contando las que ya estaban guardadas", () => {
    const complejo = Complejo.reconstruir({
      nombre: "Canchas El Potrero",
      canchas: [...canchasGuardadas, { ...canchasGuardadas[0], id: "id-de-la-base-3", nombre: "Cancha 3" }],
    });

    expect(() =>
      complejo.registrarCancha({ nombre: "Cancha 4", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 }),
    ).toThrow(new ErrorDeDominio("Puedes registrar máximo 3 canchas"));
  });

  it("una cancha nueva recibe un id distinto de los que ya existían", () => {
    const complejo = Complejo.reconstruir({ nombre: "Canchas El Potrero", canchas: canchasGuardadas });

    const nueva = complejo.registrarCancha({ nombre: "Cancha 3", apertura: "16:00", cierre: "23:00", duracionMinutos: 60 });

    expect(canchasGuardadas.map((c) => c.id)).not.toContain(nueva.id);
  });

  it("no comparte estado con el arreglo recibido", () => {
    const recibidas = canchasGuardadas.map((c) => ({ ...c }));
    const complejo = Complejo.reconstruir({ nombre: "Canchas El Potrero", canchas: recibidas });

    complejo.renombrarCancha("Cancha 1", "Cancha Sintética");

    expect(recibidas[0].nombre).toBe("Cancha 1");
  });
});
