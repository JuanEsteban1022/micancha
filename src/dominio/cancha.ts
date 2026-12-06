/** Hora local de Colombia en formato "HH:MM". */
export type Hora = string;

/** Fecha operativa "AAAA-MM-DD": agrupa la noche bajo la fecha de apertura (R12). */
export type Jornada = string;

export interface ConfiguracionDeHorario {
  apertura: Hora;
  cierre: Hora;
  duracionMinutos: number;
}

export interface DatosDeCancha extends ConfiguracionDeHorario {
  nombre: string;
}

export interface Cancha extends DatosDeCancha {
  id: string;
}

/** Datos mínimos de una reserva que necesita HU-001b. La entidad completa llega con HU-002. */
export interface ReservaExistente {
  canchaId: string;
  inicioReal: Date;
  finReal: Date;
  estado: "activa" | "cancelada";
}
