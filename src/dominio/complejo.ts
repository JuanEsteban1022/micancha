import type { Cancha, ConfiguracionDeHorario, DatosDeCancha, ReservaExistente } from "./cancha";
import { ErrorDeDominio } from "./errores";
import { validarHorario } from "./horario";

export interface OpcionesDeEliminacion {
  reservasActivas: readonly ReservaExistente[];
  ahora: Date;
}

const MAXIMO_DE_CANCHAS = 3;

/** Raíz del agregado Complejo: protege canchas, horarios y link (docs/dominio.md). */
export class Complejo {
  private readonly lista: Cancha[] = [];
  private siguienteId = 1;

  private constructor(readonly nombre: string) {}

  static crear(datos: { nombre: string }): Complejo {
    return new Complejo(datos.nombre);
  }

  /** Link fijo derivado del nombre (R1). La normalización completa (tildes, repetidos) está pendiente. */
  get linkPublico(): string {
    return `/${this.nombre.trim().toLowerCase().replace(/\s+/g, "-")}`;
  }

  get canchas(): readonly Cancha[] {
    return this.lista.map((cancha) => ({ ...cancha }));
  }

  cancha(nombre: string): Cancha {
    return { ...this.buscar(nombre) };
  }

  registrarCancha(datos: DatosDeCancha): Cancha {
    this.validarNombre(datos.nombre);
    if (this.lista.length >= MAXIMO_DE_CANCHAS) {
      throw new ErrorDeDominio("Puedes registrar máximo 3 canchas");
    }
    validarHorario(datos);

    const cancha: Cancha = { ...datos, id: `cancha-${this.siguienteId++}` };
    this.lista.push(cancha);
    return { ...cancha };
  }

  reconfigurarCancha(nombre: string, configuracion: ConfiguracionDeHorario): void {
    const cancha = this.buscar(nombre);
    validarHorario(configuracion);
    Object.assign(cancha, {
      apertura: configuracion.apertura,
      cierre: configuracion.cierre,
      duracionMinutos: configuracion.duracionMinutos,
    });
  }

  renombrarCancha(nombreActual: string, nombreNuevo: string): void {
    const cancha = this.buscar(nombreActual);
    this.validarNombre(nombreNuevo, cancha.id);
    cancha.nombre = nombreNuevo;
  }

  /** Solo si no tiene reservas activas que terminen después de "ahora" (R4). */
  eliminarCancha(nombre: string, { reservasActivas, ahora }: OpcionesDeEliminacion): void {
    const cancha = this.buscar(nombre);
    const tieneReservasFuturas = reservasActivas.some(
      (r) => r.canchaId === cancha.id && r.estado === "activa" && r.finReal > ahora,
    );
    if (tieneReservasFuturas) {
      throw new ErrorDeDominio("No puedes eliminar una cancha con reservas futuras. Cancélalas primero");
    }
    this.lista.splice(this.lista.indexOf(cancha), 1);
  }

  private validarNombre(nombre: string, idQueSeRenombra?: string): void {
    if (nombre.trim() === "") {
      throw new ErrorDeDominio("Escribe el nombre de la cancha");
    }
    if (this.lista.some((c) => c.nombre === nombre && c.id !== idQueSeRenombra)) {
      throw new ErrorDeDominio("Ya tienes una cancha con ese nombre");
    }
  }

  private buscar(nombre: string): Cancha {
    const cancha = this.lista.find((c) => c.nombre === nombre);
    if (!cancha) {
      throw new Error(`No existe la cancha "${nombre}" en el complejo`);
    }
    return cancha;
  }
}
