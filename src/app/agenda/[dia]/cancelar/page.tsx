import Link from "next/link";
import { Suspense } from "react";
import { leerReservaParaCancelar } from "@/datos/cancelaciones";
import { prisma } from "@/datos/prisma";
import { comprobarCancelable, ErrorDeDominio, horaEnColombia, jornadaPedidaOHoy, MOTIVOS_SUGERIDOS, nombreCompleto } from "@/dominio";
import { etiquetaLarga } from "@/app/lib/fechas";
import { exigirSesion } from "@/app/lib/sesion";
import { Aviso, claseDeBoton, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { NavDueno } from "@/app/ui/nav-dueno";
import { FormularioDeCancelacion } from "./formulario";

// HU-005: pantalla de confirmación para cancelar una reserva (R10, R10a).

interface Props {
  params: Promise<{ dia: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function CancelarReserva({ params, searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Cancelar reserva" titulo="Cargando…" volverA="/agenda" />
          <Contenido>
            <p className="text-cesped-800">Cargando…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDeCancelacion params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenidoDeCancelacion({ params, searchParams }: Props) {
  const { slug } = await exigirSesion(); // R1: sin sesión, a /ingresar
  const { dia } = await params;
  const consulta = await searchParams;
  const ahora = new Date();
  const jornada = jornadaPedidaOHoy(dia, ahora);
  const id = typeof consulta.reserva === "string" ? consulta.reserva : "";
  const volverALaAgenda = `/agenda/${jornada}`;

  const reserva = await leerReservaParaCancelar(prisma(), slug, id);
  let problema: string | undefined;
  try {
    comprobarCancelable(reserva, ahora); // R10a: las mismas comprobaciones que al cancelar
  } catch (error) {
    if (!(error instanceof ErrorDeDominio)) throw error;
    problema = error.message;
  }

  if (problema || !reserva) {
    // Si la reserva existe, se vuelve a su día, no al de la dirección.
    const volver = reserva ? `/agenda/${reserva.jornada}` : volverALaAgenda;
    return (
      <>
        <Encabezado antetitulo="Cancelar reserva" titulo={etiquetaLarga(reserva?.jornada ?? jornada)} volverA={volver}>
          <NavDueno actual="agenda" />
        </Encabezado>
        <Contenido>
          <div className="space-y-4">
            <Aviso tono="alerta">{problema}</Aviso>
            <Link href={volver} className={claseDeBoton("cancha")}>
              Volver a la agenda
            </Link>
          </div>
        </Contenido>
      </>
    );
  }

  const inicio = horaEnColombia(reserva.inicioReal);
  const fin = horaEnColombia(reserva.finReal);
  return (
    <>
      <Encabezado antetitulo="Cancelar reserva" titulo={`${reserva.cancha} · ${inicio}`} volverA={`/agenda/${reserva.jornada}`}>
        <NavDueno actual="agenda" />
      </Encabezado>
      <Contenido>
        <div className="mx-auto max-w-xl space-y-5">
          <Tarjeta className="space-y-2">
            <TituloSeccion>La reserva</TituloSeccion>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-cesped-900">
              <dt className="font-semibold">Cancha</dt>
              <dd>{reserva.cancha}</dd>
              <dt className="font-semibold">Día</dt>
              <dd className="first-letter:uppercase">{etiquetaLarga(reserva.jornada)}</dd>
              <dt className="font-semibold">Hora</dt>
              <dd>
                {inicio} a {fin}
              </dd>
              <dt className="font-semibold">Cliente</dt>
              <dd>{nombreCompleto(reserva.cliente.nombre, reserva.cliente.apellido)}</dd>
              <dt className="font-semibold">Celular</dt>
              <dd>{reserva.cliente.celular}</dd>
            </dl>
          </Tarjeta>
          <FormularioDeCancelacion reservaId={reserva.id} sugerencias={MOTIVOS_SUGERIDOS} />
        </div>
      </Contenido>
    </>
  );
}
