"use server";

// Server Action de HU-002: reservar un turno desde el link público (sin cuenta).
// Es pública a propósito (R1): cualquiera con el link puede reservar. Las reglas las aplica el
// dominio y la base; aquí solo se leen los campos del formulario.
import { prisma } from "@/datos/prisma";
import { reservarDesdeLink } from "@/datos/reservas";
import { ErrorDeDominio, mensajeDeConfirmacion } from "@/dominio";

export interface ResultadoDeReserva {
  error?: string;
  confirmacion?: { mensaje: string; cancha: string; jornada: string; inicio: string; fin: string; nombre: string };
}

function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : "";
}

export async function accionReservar(_previo: ResultadoDeReserva, formData: FormData): Promise<ResultadoDeReserva> {
  const slug = texto(formData, "slug");
  try {
    const reserva = await reservarDesdeLink(
      prisma(),
      slug,
      {
        cancha: texto(formData, "cancha"),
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
    // Sin revalidatePath: haría que Next redibujara esta página, que al ver el turno ocupado cambia el
    // formulario (con la confirmación) por "ya no está disponible". Las páginas públicas ya leen la
    // disponibilidad en cada visita (connection()). Hallado por la E2E (e2e/doble-reserva.spec.ts).
    return {
      confirmacion: {
        mensaje: mensajeDeConfirmacion(reserva),
        cancha: reserva.cancha,
        jornada: reserva.jornada,
        inicio: reserva.inicio,
        fin: reserva.fin,
        nombre: `${reserva.cliente.nombre} ${reserva.cliente.apellido}`,
      },
    };
  } catch (error) {
    if (error instanceof ErrorDeDominio) return { error: error.message };
    throw error;
  }
}
