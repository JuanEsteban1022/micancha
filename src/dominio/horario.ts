import type { ConfiguracionDeHorario, Hora } from "./cancha";
import { ErrorDeDominio } from "./errores";

export const MINUTOS_POR_DIA = 24 * 60;
const CIERRE_MAXIMO_TRAS_MEDIANOCHE = 6 * 60;
const DURACIONES_PERMITIDAS = [60, 90];
const HORA_EN_PUNTO_O_Y_MEDIA = /^([01]\d|2[0-3]):(00|30)$/;

/** Minutos desde las 00:00 de una hora "HH:MM". */
export function aMinutos(hora: Hora): number {
  const [horas, minutos] = hora.split(":").map(Number);
  return horas * 60 + minutos;
}

/** Hora "HH:MM" a partir de minutos; los que pasan de medianoche vuelven a empezar en 00:00. */
export function aHora(minutos: number): Hora {
  const delDia = minutos % MINUTOS_POR_DIA;
  const horas = String(Math.floor(delDia / 60)).padStart(2, "0");
  return `${horas}:${String(delDia % 60).padStart(2, "0")}`;
}

/** Cierre en minutos desde la apertura de la jornada: si cruza la medianoche, suma un día (R7). */
export function cierreEnMinutosDeJornada({ apertura, cierre }: ConfiguracionDeHorario): number {
  const inicio = aMinutos(apertura);
  const fin = aMinutos(cierre);
  return fin < inicio ? fin + MINUTOS_POR_DIA : fin;
}

/** Valida R5, R6 y R7 con los mensajes exactos de la spec. */
export function validarHorario(configuracion: ConfiguracionDeHorario): void {
  const { apertura, cierre, duracionMinutos } = configuracion;

  if (!HORA_EN_PUNTO_O_Y_MEDIA.test(apertura) || !HORA_EN_PUNTO_O_Y_MEDIA.test(cierre)) {
    throw new ErrorDeDominio("Escribe la hora en punto o y media (por ejemplo, 16:00 o 16:30)");
  }
  if (apertura === cierre) {
    throw new ErrorDeDominio("La hora de cierre debe ser distinta de la hora de apertura");
  }
  const cruzaMedianoche = aMinutos(cierre) < aMinutos(apertura);
  if (cruzaMedianoche && aMinutos(cierre) > CIERRE_MAXIMO_TRAS_MEDIANOCHE) {
    throw new ErrorDeDominio("Si cierras después de medianoche, la hora de cierre debe ser máximo las 06:00");
  }
  if (!DURACIONES_PERMITIDAS.includes(duracionMinutos)) {
    throw new ErrorDeDominio("La duración del turno debe ser de 60 o 90 minutos");
  }
}
