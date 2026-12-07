"use server";

// Server Actions de la agenda: registrar a mano una reserva (HU-004) y cancelarla (HU-005).
// Privadas (R1): exigen la sesión ANTES de tocar datos; el complejo y la cuenta salen de la sesión.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirSesion } from "@/app/lib/sesion";
import { cancelarReserva } from "@/datos/cancelaciones";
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

export interface ResultadoDeCancelacion {
  error?: string;
}

/** HU-005: cancela con motivo y vuelve a la agenda de ese día (R11, R11a). */
export async function accionCancelarReserva(_previo: ResultadoDeCancelacion, formData: FormData): Promise<ResultadoDeCancelacion> {
  const { slug } = await exigirSesion();

  let destino: string;
  try {
    const cancelada = await cancelarReserva(prisma(), slug, texto(formData, "reserva"), texto(formData, "motivo"), new Date());
    // Solo viaja el id: la agenda lee la reserva y arma el aviso si está cancelada y es de ese día.
    destino = `/agenda/${cancelada.jornada}?cancelada=${cancelada.id}`;
  } catch (error) {
    if (error instanceof ErrorDeDominio) return { error: error.message };
    throw error;
  }
  revalidatePath("/agenda", "layout");
  revalidatePath(`/${slug}`);
  redirect(destino);
}
