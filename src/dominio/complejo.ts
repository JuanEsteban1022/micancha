import type { Cancha, ConfiguracionDeHorario, DatosDeCancha, ReservaExistente } from "./cancha";
import { ErrorDeDominio } from "./errores";
import { validarHorario } from "./horario";

export interface OpcionesDeEliminacion {
  reservasActivas: readonly ReservaExistente[];
  ahora: Date;
}

const MAXIMO_DE_CANCHAS = 3;

/** R3: "Cancha 1" y " Cancha 1 " son el mismo nombre. */
const limpiarNombre = (nombre: string) => nombre.trim();

/** Raíz del agregado Complejo: protege canchas, horarios y link (docs/dominio.md). */
export class Complejo {
  private readonly lista: Cancha[];

  private constructor(
    readonly nombre: string,
    canchas: readonly Cancha[] = [],
  ) {
    this.lista = canchas.map((cancha) => ({ ...cancha }));
  }

  static crear(datos: { nombre: string }): Complejo {
    return new Complejo(datos.nombre);
  }

  /** Reconstruye el complejo con el estado guardado en la base (canchas activas, con sus ids). */
  static reconstruir(datos: { nombre: string; canchas: readonly Cancha[] }): Complejo {
    return new Complejo(datos.nombre, datos.canchas);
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

  /** HU-004 R1a: la cancha por su id; si no está entre las activas, el mismo mensaje que por nombre. */
  canchaPorId(id: string): Cancha {
    const cancha = this.lista.find((c) => c.id === id);
    if (!cancha) {
      throw new ErrorDeDominio("Esa cancha ya no existe. Recarga la página");
    }
    return { ...cancha };
  }

  registrarCancha(datos: DatosDeCancha): Cancha {
    const nombre = limpiarNombre(datos.nombre);
    this.validarNombre(nombre);
    if (this.lista.length >= MAXIMO_DE_CANCHAS) {
      throw new ErrorDeDominio("Puedes registrar máximo 3 canchas");
    }
    validarHorario(datos);

    // UUID: no choca con los ids de las canchas que vienen de la base.
    const cancha: Cancha = { ...datos, nombre, id: crypto.randomUUID() };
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
    const nombre = limpiarNombre(nombreNuevo);
    this.validarNombre(nombre, cancha.id);
    cancha.nombre = nombre;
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

  /** Recibe el nombre ya limpio (sin espacios al inicio ni al final). */
  private validarNombre(nombre: string, idQueSeRenombra?: string): void {
    if (nombre === "") {
      throw new ErrorDeDominio("Escribe el nombre de la cancha");
    }
    if (this.lista.some((c) => c.nombre === nombre && c.id !== idQueSeRenombra)) {
      throw new ErrorDeDominio("Ya tienes una cancha con ese nombre");
    }
  }

  private buscar(nombre: string): Cancha {
    const cancha = this.lista.find((c) => c.nombre === limpiarNombre(nombre));
    if (!cancha) {
      // Pasa si otra pestaña la eliminó o la renombró: el dueño debe ver un mensaje, no un error técnico.
      throw new ErrorDeDominio("Esa cancha ya no existe. Recarga la página");
    }
    return cancha;
  }
}
