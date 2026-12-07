import type { Hora, Jornada, ReservaExistente } from "./cancha";
import type { Complejo } from "./complejo";
import { ErrorDeDominio } from "./errores";
import { turnosDeCancha } from "./turnos";

/** Lo que el cliente envía desde el link público (HU-002). */
export interface SolicitudDeReserva {
  cancha: string;
  jornada: Jornada;
  inicio: Hora;
  cliente: { nombre: string; apellido: string; celular: string; equipo?: string };
  autorizaDatos: boolean;
}

/** Reserva validada y lista para guardar. */
export interface ReservaNueva {
  canchaId: string;
  cancha: string;
  jornada: Jornada;
  inicio: Hora;
  fin: Hora;
  inicioReal: Date;
  finReal: Date;
  cliente: { nombre: string; apellido: string; celular: string; equipo: string | null };
  origen: "link" | "manual";
  autorizacionEn: Date;
}

export interface ContextoDeReserva {
  ahora: Date;
  reservasActivas: readonly ReservaExistente[];
}

const DIAS_DE_LA_VENTANA = 7;
const MS_POR_DIA = 24 * 60 * 60 * 1000;
const DESFASE_COLOMBIA_MS = 5 * 60 * 60 * 1000; // UTC−5 fijo, sin horario de verano
/** HU-001b R7: el cierre tras medianoche es máximo a las 06:00; hasta esa hora sigue la jornada anterior. */
const CAMBIO_DE_JORNADA_MS = 6 * 60 * 60 * 1000;

/**
 * Jornada vigente en Colombia (R4a): cambia a las 06:00, no a medianoche. A las 00:30 del martes
 * sigue abierta la jornada del lunes. No depende de la zona horaria del proceso.
 */
export function jornadaDeHoy(ahora: Date): Jornada {
  return new Date(ahora.getTime() - DESFASE_COLOMBIA_MS - CAMBIO_DE_JORNADA_MS).toISOString().slice(0, 10);
}

/** Hoy y los 6 días siguientes (R4). */
export function ventanaDeReserva(ahora: Date): Jornada[] {
  const hoy = new Date(`${jornadaDeHoy(ahora)}T12:00:00Z`).getTime();
  return Array.from({ length: DIAS_DE_LA_VENTANA }, (_, i) => new Date(hoy + i * MS_POR_DIA).toISOString().slice(0, 10));
}

/** R2a: se quitan espacios, guiones y el prefijo +57. */
export function normalizarCelular(celular: string): string {
  const sinSeparadores = celular.replace(/[\s-]/g, "");
  return sinSeparadores.startsWith("+57") ? sinSeparadores.slice(3) : sinSeparadores;
}

const CELULAR_COLOMBIANO = /^3\d{9}$/;
const MAXIMO_DE_CARACTERES = 40; // R2b

export function seSolapan(turno: { inicioReal: Date; finReal: Date }, reserva: ReservaExistente): boolean {
  return reserva.inicioReal < turno.finReal && reserva.finReal > turno.inicioReal;
}

export type DatosDelCliente = ReservaNueva["cliente"];

/**
 * Valida y limpia los datos del cliente (HU-002 R2, R2a, R2b; HU-004 R2). Los mensajes de nombre y
 * apellido vacíos cambian según quién escribe: el cliente en el link o el dueño (HU-004 R2a).
 */
export function validarDatosDelCliente(
  cliente: { nombre: string; apellido: string; celular: string; equipo?: string },
  vacios: { nombre: string; apellido: string },
): DatosDelCliente {
  const nombre = cliente.nombre.trim();
  if (nombre === "") {
    throw new ErrorDeDominio(vacios.nombre);
  }
  if (nombre.length > MAXIMO_DE_CARACTERES) {
    throw new ErrorDeDominio("El nombre puede tener máximo 40 caracteres");
  }
  // R2: el apellido evita reservas solo con un nombre común como "Juan".
  const apellido = cliente.apellido.trim();
  if (apellido === "") {
    throw new ErrorDeDominio(vacios.apellido);
  }
  if (apellido.length > MAXIMO_DE_CARACTERES) {
    throw new ErrorDeDominio("El apellido puede tener máximo 40 caracteres");
  }
  const equipo = cliente.equipo?.trim() || null;
  if (equipo && equipo.length > MAXIMO_DE_CARACTERES) {
    throw new ErrorDeDominio("El equipo puede tener máximo 40 caracteres");
  }
  const celular = normalizarCelular(cliente.celular);
  if (!CELULAR_COLOMBIANO.test(celular)) {
    throw new ErrorDeDominio("Escribe un celular de 10 dígitos que empiece por 3");
  }
  return { nombre, apellido, celular, equipo };
}

/** Valida una solicitud del link público contra las reglas de HU-002 (R2–R8). */
export function solicitarReserva(complejo: Complejo, solicitud: SolicitudDeReserva, contexto: ContextoDeReserva): ReservaNueva {
  const { nombre, apellido, celular, equipo } = validarDatosDelCliente(solicitud.cliente, {
    nombre: "Escribe tu nombre",
    apellido: "Escribe tu apellido",
  });
  if (!solicitud.autorizaDatos) {
    throw new ErrorDeDominio("Debes aceptar la autorización de tratamiento de datos para reservar");
  }
  if (!ventanaDeReserva(contexto.ahora).includes(solicitud.jornada)) {
    throw new ErrorDeDominio("Solo puedes reservar dentro de los próximos 7 días");
  }

  const cancha = complejo.cancha(solicitud.cancha);
  const turno = turnosDeCancha(cancha, solicitud.jornada, []).find((t) => t.inicio === solicitud.inicio);
  if (!turno) {
    throw new ErrorDeDominio("Ese horario no está disponible");
  }
  if (turno.inicioReal <= contexto.ahora) {
    throw new ErrorDeDominio("Este horario ya pasó");
  }
  const ocupado = contexto.reservasActivas.some(
    (r) => r.estado === "activa" && r.canchaId === cancha.id && seSolapan(turno, r),
  );
  if (ocupado) {
    throw new ErrorDeDominio("Este horario ya está reservado. Elige otro");
  }

  return {
    canchaId: cancha.id,
    cancha: cancha.nombre,
    jornada: turno.jornada,
    inicio: turno.inicio,
    fin: turno.fin,
    inicioReal: turno.inicioReal,
    finReal: turno.finReal,
    cliente: { nombre, apellido, celular, equipo },
    origen: "link",
    autorizacionEn: contexto.ahora,
  };
}

/** "jueves 10 de diciembre": el día de la jornada (para un turno de medianoche, el día en que abrió). */
export function diaDeLaJornada(jornada: Jornada): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${jornada}T12:00:00-05:00`)).replace(",", "");
}

/** "Reserva confirmada: Cancha 1, jueves 10 de diciembre, 19:00" */
export function mensajeDeConfirmacion(reserva: ReservaNueva): string {
  return `Reserva confirmada: ${reserva.cancha}, ${diaDeLaJornada(reserva.jornada)}, ${reserva.inicio}`;
}
