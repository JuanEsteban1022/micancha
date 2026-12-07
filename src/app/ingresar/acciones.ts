"use server";

// Server Actions de acceso del dueño (HU-001a).
import { redirect } from "next/navigation";
import { cerrarSesion, iniciarSesion } from "@/datos/acceso";
import { prisma } from "@/datos/prisma";
import { ErrorDeDominio } from "@/dominio";
import { borrarCookieDeSesion, guardarCookieDeSesion, tokenDeSesion } from "@/app/lib/sesion";

export interface ResultadoDeIngreso {
  error?: string;
  identificador?: string;
}

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : "";
}

export async function accionIngresar(_previo: ResultadoDeIngreso, formData: FormData): Promise<ResultadoDeIngreso> {
  const identificador = texto(formData, "identificador");
  try {
    const { token, venceEn } = await iniciarSesion(prisma(), identificador, texto(formData, "contrasena"), new Date());
    await guardarCookieDeSesion(token, venceEn);
  } catch (error) {
    // Se devuelve el identificador para no obligar a escribirlo de nuevo; la contraseña nunca.
    if (error instanceof ErrorDeDominio) return { error: error.message, identificador };
    throw error;
  }
  redirect("/configuracion");
}

export async function accionCerrarSesion(): Promise<void> {
  await cerrarSesion(prisma(), await tokenDeSesion(), new Date());
  await borrarCookieDeSesion();
  redirect("/ingresar");
}
