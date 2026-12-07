// Fechas para mostrar en pantalla, siempre en hora de Colombia (America/Bogota), sin depender
// de la zona horaria del servidor (Vercel corre en UTC).
import type { Jornada } from "@/dominio";

const ZONA = "America/Bogota";
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Fecha de hoy en Colombia, como jornada "AAAA-MM-DD". */
export function hoyEnColombia(ahora: Date): Jornada {
  // en-CA da el formato AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(ahora);
}

/** La jornada dada y las `cantidad - 1` siguientes. */
export function jornadasDesde(jornada: Jornada, cantidad: number): Jornada[] {
  const mediodia = new Date(`${jornada}T12:00:00-05:00`).getTime();
  return Array.from({ length: cantidad }, (_, i) => hoyEnColombia(new Date(mediodia + i * MS_POR_DIA)));
}

/** "jue 10 dic" */
export function etiquetaCorta(jornada: Jornada): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: ZONA,
    weekday: "short",
    day: "numeric",
    month: "short",
  })
    .format(new Date(`${jornada}T12:00:00-05:00`))
    .replaceAll(".", "");
}

/** "jueves 10 de diciembre" */
export function etiquetaLarga(jornada: Jornada): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: ZONA,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${jornada}T12:00:00-05:00`));
}

export function esJornadaValida(valor: string | undefined): valor is Jornada {
  return !!valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) && !Number.isNaN(new Date(`${valor}T12:00:00-05:00`).getTime());
}

/** Partes de la jornada para las pestañas de días: { diaSemana: "jue", dia: "10", mes: "dic" }. */
export function partesDeJornada(jornada: Jornada): { diaSemana: string; dia: string; mes: string } {
  const partes = new Intl.DateTimeFormat("es-CO", {
    timeZone: ZONA,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(`${jornada}T12:00:00-05:00`));
  const parte = (tipo: Intl.DateTimeFormatPartTypes) =>
    (partes.find((p) => p.type === tipo)?.value ?? "").replaceAll(".", "").toLowerCase();
  return { diaSemana: parte("weekday"), dia: parte("day"), mes: parte("month") };
}
