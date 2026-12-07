// Ayudas de pantalla del formulario de reserva (HU-002). No reemplazan las reglas del dominio:
// el servidor valida igual; esto solo evita errores al escribir y señala el campo con problema.

/**
 * Deja solo los 10 dígitos del celular mientras se escribe o se pega: quita lo que no sea
 * número y el indicativo 57 si viene delante ("+57 300 123 4567" → "3001234567").
 */
export function limpiarCelular(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  const sinIndicativo = digitos.length > 10 && digitos.startsWith("57") ? digitos.slice(2) : digitos;
  return sinIndicativo.slice(0, 10);
}

export type CampoDeReserva = "nombre" | "apellido" | "celular" | "equipo" | "autorizaDatos";

/** Mensajes exactos de specs/HU-002/spec.md §4 y specs/HU-004/spec.md §4, y el campo que señalan. */
const CAMPO_POR_MENSAJE: Record<string, CampoDeReserva> = {
  "Escribe tu nombre": "nombre",
  "Escribe tu apellido": "apellido",
  "El nombre puede tener máximo 40 caracteres": "nombre",
  "El apellido puede tener máximo 40 caracteres": "apellido",
  "El equipo puede tener máximo 40 caracteres": "equipo",
  "Escribe un celular de 10 dígitos que empiece por 3": "celular",
  "Debes aceptar la autorización de tratamiento de datos para reservar": "autorizaDatos",
  // HU-004 R2a: reserva manual del dueño.
  "Escribe el nombre del cliente": "nombre",
  "Escribe el apellido del cliente": "apellido",
  "Confirma que el cliente autorizó el uso de sus datos": "autorizaDatos",
};

/** Campo al que corresponde un error, o undefined si es del turno (ocupado, pasado…). */
export function campoDelError(mensaje: string): CampoDeReserva | undefined {
  return CAMPO_POR_MENSAJE[mensaje];
}
