import { describe, expect, it } from "vitest";
import { campoDelError, limpiarCelular } from "@/app/lib/formulario-reserva";

// Ayudas del formulario de reserva (HU-002): no cambian reglas, solo la experiencia en pantalla.
describe("formulario de reserva", () => {
  it.each([
    ["+57 300 123 4567", "3001234567"],
    ["300-123-4567", "3001234567"],
    ["3001234567890", "3001234567"],
    ["abc300x123y4567", "3001234567"],
    ["573001234567", "3001234567"],
    ["300", "300"],
  ])("el campo del celular deja %s como %s", (escrito, esperado) => {
    expect(limpiarCelular(escrito)).toBe(esperado);
  });

  it.each([
    ["Escribe tu nombre", "nombre"],
    ["Escribe tu apellido", "apellido"],
    ["El nombre puede tener máximo 40 caracteres", "nombre"],
    ["El apellido puede tener máximo 40 caracteres", "apellido"],
    ["El equipo puede tener máximo 40 caracteres", "equipo"],
    ["Escribe un celular de 10 dígitos que empiece por 3", "celular"],
    ["Debes aceptar la autorización de tratamiento de datos para reservar", "autorizaDatos"],
    ["Este horario ya está reservado. Elige otro", undefined],
  ])("el error \"%s\" se marca en el campo %s", (mensaje, campo) => {
    expect(campoDelError(mensaje)).toBe(campo);
  });

  // HU-004 R2a: en la reserva manual los mensajes hablan del cliente.
  it.each([
    ["Escribe el nombre del cliente", "nombre"],
    ["Escribe el apellido del cliente", "apellido"],
    ["Confirma que el cliente autorizó el uso de sus datos", "autorizaDatos"],
    ["Este horario ya está reservado por Camilo Rojas", undefined],
  ])("reserva manual: el error \"%s\" se marca en el campo %s", (mensaje, campo) => {
    expect(campoDelError(mensaje)).toBe(campo);
  });
});
