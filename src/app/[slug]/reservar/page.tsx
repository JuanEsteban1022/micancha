import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { vistaPublicaDelComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { esJornadaValida, etiquetaLarga } from "@/app/lib/fechas";
import { Aviso, claseDeBoton, Contenido, Encabezado } from "@/app/ui/componentes";
import { FormularioDeReserva } from "./formulario";

// HU-002: formulario para reservar el turno elegido en el link público.

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function Reservar({ params, searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Reservar" titulo="Cargando…" volverA="/" />
          <Contenido>
            <p className="text-cesped-800">Cargando…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDeReserva params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenidoDeReserva({ params, searchParams }: Props) {
  const { slug } = await params;
  const consulta = await searchParams;
  await connection(); // la disponibilidad se lee en cada visita

  const cancha = typeof consulta.cancha === "string" ? consulta.cancha : "";
  const jornada = typeof consulta.dia === "string" ? consulta.dia : "";
  const inicio = typeof consulta.hora === "string" ? consulta.hora : "";
  const volverAHorarios = esJornadaValida(jornada) ? `/${slug}?dia=${jornada}` : `/${slug}`;

  const publica = esJornadaValida(jornada) ? await vistaPublicaDelComplejo(prisma(), slug, jornada, new Date()) : null;
  if (esJornadaValida(jornada) && !publica) notFound();

  const turno =
    publica && "canchas" in publica.vista
      ? publica.vista.canchas.find((c) => c.nombre === cancha)?.turnos.find((t) => t.inicio === inicio)
      : undefined;

  if (!publica || !turno || turno.estado !== "libre") {
    return (
      <>
        <Encabezado antetitulo="Reservar" titulo={publica?.nombre ?? "MiCancha"} volverA={volverAHorarios} />
        <Contenido>
          <div className="space-y-4">
            <Aviso tono="alerta">Ese horario ya no está disponible. Elige otro.</Aviso>
            <Link href={volverAHorarios} className={claseDeBoton("cancha")}>
              Ver horarios
            </Link>
          </div>
        </Contenido>
      </>
    );
  }

  const diaLargo = etiquetaLarga(jornada);
  return (
    <>
      <Encabezado antetitulo={`Reservar en ${publica.nombre}`} titulo={`${cancha} · ${inicio}`} volverA={volverAHorarios}>
        <p className="mt-2 text-white/85 first-letter:uppercase">
          {diaLargo}, de {turno.inicio} a {turno.fin}
        </p>
      </Encabezado>
      <Contenido>
        <div className="mx-auto max-w-xl">
          <FormularioDeReserva
            slug={slug}
            complejo={publica.nombre}
            cancha={cancha}
            jornada={jornada}
            inicio={turno.inicio}
            fin={turno.fin}
            diaLargo={diaLargo}
          />
        </div>
      </Contenido>
    </>
  );
}
