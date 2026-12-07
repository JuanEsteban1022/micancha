"use server";

// Server Actions de la configuración de canchas (HU-001b).
// Cada acción exige la sesión del dueño (HU-001a R6; HU-001b R13): se pueden invocar con un POST
// directo, sin pasar por la página. El complejo sale de la sesión, nunca del formulario.
import { revalidatePath } from "next/cache";
import { editarCancha, eliminarCancha, registrarCancha } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { ErrorDeDominio } from "@/dominio";
import { exigirSesion } from "@/app/lib/sesion";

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

/**
 * Exige la sesión y ejecuta la acción sobre el complejo del dueño. Los errores de negocio se
 * muestran con su mensaje exacto; los demás se propagan.
 */
async function ejecutar(accion: (slug: string) => Promise<void>, mensajeOk: string): Promise<ResultadoDeAccion> {
  const { slug } = await exigirSesion(); // sin sesión, redirige a /ingresar
  try {
    await accion(slug);
  } catch (error) {
    if (error instanceof ErrorDeDominio) return { error: error.message };
    throw error;
  }
  revalidatePath("/configuracion");
  revalidatePath(`/${slug}`);
  return { ok: mensajeOk };
}

export async function accionRegistrarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  return ejecutar(async (slug) => {
    await registrarCancha(prisma(), slug, { nombre: texto(formData, "nombre"), ...horario(formData) });
  }, "Cancha registrada");
}

export async function accionEditarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  return ejecutar(async (slug) => {
    await editarCancha(prisma(), slug, texto(formData, "nombreActual"), {
      nombre: texto(formData, "nombre"),
      ...horario(formData),
    });
  }, "Cambios guardados");
}

export async function accionEliminarCancha(_previo: ResultadoDeAccion, formData: FormData): Promise<ResultadoDeAccion> {
  return ejecutar(async (slug) => {
    await eliminarCancha(prisma(), slug, texto(formData, "nombre"), new Date());
  }, "Cancha eliminada");
}
