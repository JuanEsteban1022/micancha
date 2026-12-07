"use server";

// Server Action de HU-004: el dueño registra a mano una reserva desde su agenda.
// Privada (R1): exige la sesión ANTES de tocar datos; el complejo y la cuenta salen de la sesión.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirSesion } from "@/app/lib/sesion";
import { prisma } from "@/datos/prisma";
import { guardarReservaManual } from "@/datos/reservas";
import { ErrorDeDominio } from "@/dominio";

export interface ResultadoDeRegistro {
  error?: string;
}

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : "";
}

export async function accionRegistrarReserva(_previo: ResultadoDeRegistro, formData: FormData): Promise<ResultadoDeRegistro> {
  const { cuentaId, slug } = await exigirSesion();

  let destino: string;
  try {
    const reserva = await guardarReservaManual(
      prisma(),
      slug,
      cuentaId,
      {
        canchaId: texto(formData, "cancha"),
        jornada: texto(formData, "jornada"),
        inicio: texto(formData, "inicio"),
        cliente: {
          nombre: texto(formData, "nombre"),
          apellido: texto(formData, "apellido"),
          celular: texto(formData, "celular"),
          equipo: texto(formData, "equipo"),
        },
        autorizaDatos: formData.get("autorizaDatos") === "si",
      },
      new Date(),
    );
    // R10: vuelve a la agenda de ese día. Solo viaja el id: el mensaje lo arma la agenda con los datos guardados.
    destino = `/agenda/${reserva.jornada}?registrada=${reserva.id}`;
  } catch (error) {
    if (error instanceof ErrorDeDominio) return { error: error.message };
    throw error;
  }
  revalidatePath("/agenda", "layout");
  revalidatePath(`/${slug}`);
  redirect(destino);
}
