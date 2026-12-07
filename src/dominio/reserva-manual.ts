// Reserva manual del dueño (HU-004). TypeScript puro.
import { nombreCompleto, sumarDias } from "./agenda";
import type { Hora, Jornada, ReservaExistente } from "./cancha";
import type { Complejo } from "./complejo";
import { ErrorDeDominio } from "./errores";
import { diaDeLaJornada, jornadaDeHoy, seSolapan, validarDatosDelCliente, type ReservaNueva } from "./reservas";
import { turnosDeCancha } from "./turnos";

/** Lo que el dueño envía al tocar "Registrar" en la agenda (R4). */
export interface SolicitudManual {
  canchaId: string;
  jornada: Jornada;
  inicio: Hora;
  cliente: { nombre: string; apellido: string; celular: string; equipo?: string };
  autorizaDatos: boolean;
}

/** Reserva activa con el nombre de su cliente, para decir quién tiene el turno (R7a). */
export interface OcupanteDeTurno extends ReservaExistente {
  cliente?: { nombre: string; apellido: string };
}

export interface ContextoManual {
  ahora: Date;
  reservasActivas: readonly OcupanteDeTurno[];
}

/** R5: hasta 90 jornadas después de hoy. */
export const JORNADAS_DE_RESERVA_MANUAL = 90;

/** Valida una reserva manual contra las reglas de HU-004, en el orden de R11. */
export function registrarReservaManual(complejo: Complejo, solicitud: SolicitudManual, contexto: ContextoManual): ReservaNueva {
  const cliente = validarDatosDelCliente(solicitud.cliente, {
    nombre: "Escribe el nombre del cliente",
    apellido: "Escribe el apellido del cliente",
  });
  if (!solicitud.autorizaDatos) {
    throw new ErrorDeDominio("Confirma que el cliente autorizó el uso de sus datos");
  }
  const cancha = complejo.canchaPorId(solicitud.canchaId); // R1a

  const hoy = jornadaDeHoy(contexto.ahora);
  if (solicitud.jornada > sumarDias(hoy, JORNADAS_DE_RESERVA_MANUAL)) {
    throw new ErrorDeDominio("Solo puedes registrar reservas hasta 90 días adelante");
  }
  const turno = turnosDeCancha(cancha, solicitud.jornada, []).find((t) => t.inicio === solicitud.inicio);
  if (!turno) {
    throw new ErrorDeDominio("Ese horario no está disponible");
  }
  if (solicitud.jornada < hoy || turno.inicioReal <= contexto.ahora) {
    throw new ErrorDeDominio("Este horario ya pasó");
  }
  const ocupantes = contexto.reservasActivas.filter(
    (r) => r.estado === "activa" && r.canchaId === cancha.id && seSolapan(turno, r),
  );
  if (ocupantes.length > 0) {
    throw new ErrorDeDominio(mensajeDeTurnoOcupado(ocupantes));
  }

  return {
    canchaId: cancha.id,
    cancha: cancha.nombre,
    jornada: turno.jornada,
    inicio: turno.inicio,
    fin: turno.fin,
    inicioReal: turno.inicioReal,
    finReal: turno.finReal,
    cliente,
    origen: "manual",
    autorizacionEn: contexto.ahora,
  };
}

/** "Este horario ya está reservado por Camilo Rojas": la que empieza primero; sin nombre si no hay (R7a, R7b). */
export function mensajeDeTurnoOcupado(ocupantes: readonly OcupanteDeTurno[]): string {
  const primera = [...ocupantes].sort((a, b) => a.inicioReal.getTime() - b.inicioReal.getTime())[0];
  const nombre = primera?.cliente ? nombreCompleto(primera.cliente.nombre, primera.cliente.apellido) : "";
  return nombre ? `Este horario ya está reservado por ${nombre}` : "Este horario ya está reservado";
}

/** "Reserva registrada: Cancha 2, viernes 11 de diciembre, 20:00" */
export function mensajeDeRegistro(reserva: Pick<ReservaNueva, "cancha" | "jornada" | "inicio">): string {
  return `Reserva registrada: ${reserva.cancha}, ${diaDeLaJornada(reserva.jornada)}, ${reserva.inicio}`;
}
