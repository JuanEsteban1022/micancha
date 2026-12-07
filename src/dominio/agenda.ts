// Agenda del dueño (HU-003). TypeScript puro: recibe canchas y reservas ya cargadas.
import type { Cancha, Hora, Jornada } from "./cancha";
import { jornadaDeHoy } from "./reservas";
import { turnosDeCancha, type Turno } from "./turnos";

export interface ClienteDeReserva {
  nombre: string;
  apellido: string;
  celular: string;
  equipo: string | null;
}

/** Reserva con los datos que solo ve el dueño (R2). */
export interface ReservaDeAgenda {
  id: string;
  canchaId: string;
  jornada: Jornada;
  inicioReal: Date;
  finReal: Date;
  estado: "activa" | "cancelada";
  origen: "link" | "manual";
  cliente: ClienteDeReserva;
}

/** Cancha con su borrado lógico (HU-001b R4). */
export interface CanchaDeAgenda extends Cancha {
  eliminadaEn: Date | null;
}

export interface EntradaDeAgenda {
  inicio: Hora;
  fin: Hora;
  inicioReal: Date;
  finReal: Date;
  estado: "libre" | "ocupado";
  /** Ya empezó (R3c): se muestra en gris. */
  pasado: boolean;
  /** HU-004 R4: libre, sin empezar y de una cancha activa: tiene botón "Registrar". */
  registrable: boolean;
  /** HU-005 R9: ocupada y sin empezar: tiene botón "Cancelar". */
  cancelable: boolean;
  reserva?: { id: string; nombre: string; celular: string; equipo: string | null; origen: "link" | "manual" };
}

export interface CanchaEnAgenda {
  /** Identidad de la cancha: el nombre puede repetirse entre una eliminada y una nueva (HU-001b R4). */
  id: string;
  nombre: string;
  eliminada: boolean;
  entradas: EntradaDeAgenda[];
}

export interface AgendaDelDia {
  jornada: Jornada;
  esHoy: boolean;
  esPasada: boolean;
  /** El complejo no tiene canchas activas: "Aún no tienes canchas". */
  sinCanchas: boolean;
  canchas: CanchaEnAgenda[];
}

export interface DatosDeAgenda {
  canchas: readonly CanchaDeAgenda[];
  reservas: readonly ReservaDeAgenda[];
  ahora: Date;
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;
/** HU-004 R5: el dueño registra hasta 90 jornadas después de hoy. */
export const JORNADAS_DE_RESERVA_MANUAL = 90;
const DESFASE_COLOMBIA_MS = 5 * 60 * 60 * 1000; // UTC−5 fijo
const JORNADA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "19:00": hora real en Colombia, sin depender de la zona horaria del proceso. */
export function horaEnColombia(instante: Date): Hora {
  return new Date(instante.getTime() - DESFASE_COLOMBIA_MS).toISOString().slice(11, 16);
}

/** "Camilo Rojas"; solo "Camilo" si el apellido está vacío (R3). */
export function nombreCompleto(nombre: string, apellido: string): string {
  return [nombre.trim(), apellido.trim()].filter(Boolean).join(" ");
}

/** Enlaces para llamar y abrir WhatsApp (R3b). MiCancha no envía nada: solo abre una app externa. */
export function enlacesDeContacto(celular: string): { llamar: string; whatsapp: string } {
  return { llamar: `tel:+57${celular}`, whatsapp: `https://wa.me/57${celular}` };
}

/** Suma (o resta) días a una jornada. */
export function sumarDias(jornada: Jornada, dias: number): Jornada {
  return new Date(new Date(`${jornada}T12:00:00Z`).getTime() + dias * MS_POR_DIA).toISOString().slice(0, 10);
}

/** "2026-12-10" es una fecha real; "2027-02-30" o "2026-12-10x" no. */
export function esFechaReal(valor: string | undefined): valor is Jornada {
  const partes = valor ? JORNADA.exec(valor) : null;
  if (!partes) return false;
  const [anio, mes, dia] = partes.slice(1).map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

/** La jornada de la dirección si es una fecha real entre 2020 y 2100; si no, hoy (R6a). */
export function jornadaPedidaOHoy(valor: string | undefined, ahora: Date): Jornada {
  if (esFechaReal(valor)) {
    const anio = Number(valor.slice(0, 4));
    if (anio >= 2020 && anio <= 2100) return valor;
  }
  return jornadaDeHoy(ahora);
}

function entradaDeReserva(reserva: ReservaDeAgenda, ahora: Date): EntradaDeAgenda {
  return {
    inicio: horaEnColombia(reserva.inicioReal),
    fin: horaEnColombia(reserva.finReal),
    inicioReal: reserva.inicioReal,
    finReal: reserva.finReal,
    estado: "ocupado",
    pasado: reserva.inicioReal <= ahora,
    registrable: false,
    cancelable: reserva.inicioReal > ahora, // HU-005 R9
    reserva: {
      id: reserva.id,
      nombre: nombreCompleto(reserva.cliente.nombre, reserva.cliente.apellido),
      celular: reserva.cliente.celular,
      equipo: reserva.cliente.equipo,
      origen: reserva.origen,
    },
  };
}

function entradaLibre(turno: Turno, ahora: Date, dentroDelLimite: boolean): EntradaDeAgenda {
  const pasado = turno.inicioReal <= ahora;
  // Solo llegan aquí turnos de canchas activas en hoy o en el futuro (R7b); HU-004 R4 y R5.
  return { ...turno, estado: "libre", pasado, registrable: !pasado && dentroDelLimite, cancelable: false };
}

const seSolapan = (turno: Turno, reserva: ReservaDeAgenda) =>
  reserva.inicioReal < turno.finReal && reserva.finReal > turno.inicioReal;

const porInicio = (a: EntradaDeAgenda, b: EntradaDeAgenda) => a.inicioReal.getTime() - b.inicioReal.getTime();

/** Agenda de una jornada (R3, R3c, R6, R6b, R7, R7a, R7b). */
export function agendaDelDia(datos: DatosDeAgenda & { jornada: Jornada }): AgendaDelDia {
  const { canchas, reservas, ahora, jornada } = datos;
  const hoy = jornadaDeHoy(ahora);
  const esPasada = jornada < hoy;
  const dentroDelLimite = jornada <= sumarDias(hoy, JORNADAS_DE_RESERVA_MANUAL);
  const activasDelDia = reservas.filter((r) => r.estado === "activa" && r.jornada === jornada);

  const enAgenda: CanchaEnAgenda[] = [];
  for (const cancha of canchas) {
    const suyas = activasDelDia.filter((r) => r.canchaId === cancha.id);
    const eliminada = cancha.eliminadaEn !== null;

    if (eliminada || esPasada) {
      // R6b: una cancha eliminada solo muestra lo que ya empezó. R7a: en el pasado, solo la lista de reservas.
      const visibles = eliminada ? suyas.filter((r) => r.inicioReal <= ahora) : suyas;
      if (visibles.length > 0) {
        enAgenda.push({
          id: cancha.id,
          nombre: cancha.nombre,
          eliminada,
          entradas: visibles.map((r) => entradaDeReserva(r, ahora)).sort(porInicio),
        });
      }
      continue;
    }

    // R7b: hoy y futuro, grilla del horario vigente; cada reserva con sus horas reales tapa los turnos que pisa.
    const libres = turnosDeCancha(cancha, jornada, [])
      .filter((turno) => !suyas.some((r) => seSolapan(turno, r)))
      .map((turno) => entradaLibre(turno, ahora, dentroDelLimite));
    const ocupadas = suyas.map((r) => entradaDeReserva(r, ahora));
    enAgenda.push({ id: cancha.id, nombre: cancha.nombre, eliminada: false, entradas: [...libres, ...ocupadas].sort(porInicio) });
  }

  return {
    jornada,
    esHoy: jornada === hoy,
    esPasada,
    sinCanchas: !canchas.some((c) => c.eliminadaEn === null),
    canchas: enAgenda,
  };
}

/** 7 jornadas desde `desde` (R5). Cada día es la agenda de ese día. */
export function agendaDeLaSemana(datos: DatosDeAgenda & { desde: Jornada }): AgendaDelDia[] {
  return Array.from({ length: 7 }, (_, i) => agendaDelDia({ ...datos, jornada: sumarDias(datos.desde, i) }));
}

