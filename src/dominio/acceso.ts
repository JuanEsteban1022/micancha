// Reglas de acceso del dueño (HU-001a). TypeScript puro: no sabe de contraseñas, hashes ni cookies.
import { ErrorDeDominio } from "./errores";
import { normalizarCelular } from "./reservas";

const MS_POR_MINUTO = 60_000;
const DURACION_DE_SESION_MS = 14 * 24 * 60 * MS_POR_MINUTO; // R3
const INTENTOS_ANTES_DEL_BLOQUEO = 5; // R5
const DURACION_DEL_BLOQUEO_MS = 15 * MS_POR_MINUTO; // R5

export const MENSAJE_SESION_VENCIDA = "Tu sesión venció. Inicia sesión de nuevo";
const CREDENCIALES_INCORRECTAS = "Correo, celular o contraseña incorrectos";
const DEMASIADOS_INTENTOS = "Demasiados intentos. Intenta de nuevo en 15 minutos";

export interface EstadoDeAcceso {
  intentosFallidos: number;
  bloqueadaHasta: Date | null;
}

export type ResultadoDeIntento =
  | { tipo: "aceptado"; estado: EstadoDeAcceso; venceEn: Date }
  | { tipo: "rechazado"; mensaje: string; estado: EstadoDeAcceso };

/** Error si falta el identificador o la contraseña. */
export function validarDatosDeIngreso(identificador: string, contrasena: string): void {
  if (identificador.trim() === "" || contrasena === "") {
    throw new ErrorDeDominio("Escribe tu correo o celular y tu contraseña");
  }
}

/**
 * Decide un intento de inicio de sesión (R3, R5) a partir del estado de la cuenta.
 * Mientras dura el bloqueo se rechaza incluso con la contraseña correcta. El quinto fallo
 * seguido todavía responde "credenciales incorrectas" y activa el bloqueo para los siguientes.
 */
export function evaluarIntento(
  estado: EstadoDeAcceso,
  intento: { credencialesCorrectas: boolean; ahora: Date },
): ResultadoDeIntento {
  const { credencialesCorrectas, ahora } = intento;

  if (estado.bloqueadaHasta && ahora < estado.bloqueadaHasta) {
    return { tipo: "rechazado", mensaje: DEMASIADOS_INTENTOS, estado };
  }

  if (credencialesCorrectas) {
    return {
      tipo: "aceptado",
      estado: { intentosFallidos: 0, bloqueadaHasta: null },
      venceEn: new Date(ahora.getTime() + DURACION_DE_SESION_MS),
    };
  }

  // Un bloqueo ya vencido no cuenta: los intentos vuelven a empezar.
  const intentosPrevios = estado.bloqueadaHasta ? 0 : estado.intentosFallidos;
  const intentosFallidos = intentosPrevios + 1;
  const seBloquea = intentosFallidos >= INTENTOS_ANTES_DEL_BLOQUEO;
  return {
    tipo: "rechazado",
    mensaje: CREDENCIALES_INCORRECTAS,
    estado: seBloquea
      ? { intentosFallidos: 0, bloqueadaHasta: new Date(ahora.getTime() + DURACION_DEL_BLOQUEO_MS) }
      : { intentosFallidos, bloqueadaHasta: null },
  };
}

export type EstadoDeSesion = "vigente" | "vencida" | "cerrada";

/** Estado de una sesión guardada (R3, R4). Una sesión con fecha de cierre ya no vale, sin excepción. */
export function estadoDeSesion(sesion: { venceEn: Date; cerradaEn: Date | null }, ahora: Date): EstadoDeSesion {
  if (sesion.cerradaEn) return "cerrada";
  return ahora < sesion.venceEn ? "vigente" : "vencida";
}

/** Correo en minúsculas o celular normalizado, para buscar la cuenta (R1). */
export function normalizarIdentificador(identificador: string): string {
  const limpio = identificador.trim();
  return limpio.includes("@") ? limpio.toLowerCase() : normalizarCelular(limpio);
}
