import type { Cancha, ConfiguracionDeHorario, DatosDeCancha, ReservaExistente } from "./cancha";

export interface OpcionesDeEliminacion {
  reservasActivas: readonly ReservaExistente[];
  ahora: Date;
}

/** Raíz del agregado Complejo: protege canchas, horarios y link (docs/dominio.md). */
export class Complejo {
  static crear(datos: { nombre: string }): Complejo {
    void datos;
    throw new Error("No implementado");
  }

  get nombre(): string {
    throw new Error("No implementado");
  }

  get linkPublico(): string {
    throw new Error("No implementado");
  }

  get canchas(): readonly Cancha[] {
    throw new Error("No implementado");
  }

  cancha(nombre: string): Cancha {
    void nombre;
    throw new Error("No implementado");
  }

  registrarCancha(datos: DatosDeCancha): Cancha {
    void datos;
    throw new Error("No implementado");
  }

  reconfigurarCancha(nombre: string, configuracion: ConfiguracionDeHorario): void {
    void nombre;
    void configuracion;
    throw new Error("No implementado");
  }

  renombrarCancha(nombreActual: string, nombreNuevo: string): void {
    void nombreActual;
    void nombreNuevo;
    throw new Error("No implementado");
  }

  eliminarCancha(nombre: string, opciones: OpcionesDeEliminacion): void {
    void nombre;
    void opciones;
    throw new Error("No implementado");
  }
}
