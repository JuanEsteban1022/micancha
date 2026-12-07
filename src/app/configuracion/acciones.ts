"use server";

// Server Actions de la configuración de canchas (HU-001b).
// SIN AUTENTICACIÓN hasta HU-001a (R13): cualquiera que llegue a esta app en local puede usarlas.
// Cuando exista la sesión, cada acción debe verificarla antes de tocar datos.
import { revalidatePath } from "next/cache";
import { eliminarCancha, reconfigurarCancha, registrarCancha, renombrarCancha } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { ErrorDeDominio } from "@/dominio";
import { SLUG_COMPLEJO_PILOTO } from "./complejo-actual";

export interface ResultadoDeAccion {
  error?: string;
  ok?: string;
}

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : "";
}

function horario(formData: FormData) {
  return {
    apertura: texto(formData, "apertura"),
    cierre: texto(formData, "cierre"),
    duracionMinutos: Number(texto(formData, "duracionMinutos")),
  };
}

/** Los errores de negocio se muestran con su mensaje exacto; los demás se propagan. */
async function ejecutar(accion: () => Promise<void>, mensajeOk: string): Promise<ResultadoDeAccion> {
  try {
    await accion();
  } catch (error) {
    if (error instanceof ErrorDeDominio) return { error: error.message };
    throw error;
  }
  revalidatePath("/configuracion");
  revalidatePath(`/${SLUG_COMPLEJO_PILOTO}`);
  return { ok: mensajeOk };
}

export async function accionRegistrarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  return ejecutar(async () => {
    await registrarCancha(prisma(), SLUG_COMPLEJO_PILOTO, { nombre: texto(formData, "nombre"), ...horario(formData) });
  }, "Cancha registrada");
}

export async function accionEditarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  const nombreActual = texto(formData, "nombreActual");
  const nombreNuevo = texto(formData, "nombre");
  return ejecutar(async () => {
    await reconfigurarCancha(prisma(), SLUG_COMPLEJO_PILOTO, nombreActual, horario(formData));
    if (nombreNuevo.trim() !== nombreActual) {
      await renombrarCancha(prisma(), SLUG_COMPLEJO_PILOTO, nombreActual, nombreNuevo);
    }
  }, "Cambios guardados");
}

export async function accionEliminarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  return ejecutar(async () => {
    await eliminarCancha(prisma(), SLUG_COMPLEJO_PILOTO, texto(formData, "nombre"), new Date());
  }, "Cancha eliminada");
}
