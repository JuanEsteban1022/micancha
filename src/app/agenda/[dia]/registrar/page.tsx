import Link from "next/link";
import { Suspense } from "react";
import { cargarAgenda } from "@/datos/agenda";
import { prisma } from "@/datos/prisma";
import { agendaDelDia, jornadaPedidaOHoy } from "@/dominio";
import { etiquetaLarga } from "@/app/lib/fechas";
import { exigirSesion } from "@/app/lib/sesion";
import { Aviso, claseDeBoton, Contenido, Encabezado } from "@/app/ui/componentes";
import { NavDueno } from "@/app/ui/nav-dueno";
import { FormularioDeRegistro } from "./formulario";

// HU-004: formulario para registrar a mano el turno que el dueño tocó en la agenda (R4).

interface Props {
  params: Promise<{ dia: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function RegistrarReserva({ params, searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Registrar reserva" titulo="Cargando…" volverA="/agenda" />
          <Contenido>
            <p className="text-cesped-800">Cargando…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDeRegistro params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenidoDeRegistro({ params, searchParams }: Props) {
  const { slug } = await exigirSesion(); // R1: sin sesión, a /ingresar
  const { dia } = await params;
  const consulta = await searchParams;
  const ahora = new Date();
  const jornada = jornadaPedidaOHoy(dia, ahora);
  const canchaId = typeof consulta.cancha === "string" ? consulta.cancha : "";
  const inicio = typeof consulta.inicio === "string" ? consulta.inicio : "";
  const volverALaAgenda = `/agenda/${jornada}`;

  const datos = await cargarAgenda(prisma(), slug, jornada, jornada);
  const agenda = datos ? agendaDelDia({ canchas: datos.canchas, reservas: datos.reservas, ahora, jornada }) : null;
  const cancha = agenda?.canchas.find((c) => c.id === canchaId);
  const turno = cancha?.entradas.find((e) => e.inicio === inicio && e.registrable);

  if (!cancha || !turno) {
    return (
      <>
        <Encabezado antetitulo="Registrar reserva" titulo={etiquetaLarga(jornada)} volverA={volverALaAgenda}>
          <NavDueno actual="agenda" />
        </Encabezado>
        <Contenido>
          <div className="space-y-4">
            <Aviso tono="alerta">Ese horario ya no está disponible. Elige otro en la agenda.</Aviso>
            <Link href={volverALaAgenda} className={claseDeBoton("cancha")}>
              Volver a la agenda
            </Link>
          </div>
        </Contenido>
      </>
    );
  }

  return (
    <>
      <Encabezado antetitulo="Registrar reserva" titulo={`${cancha.nombre} · ${turno.inicio}`} volverA={volverALaAgenda}>
        <p className="mt-2 text-white/85 first-letter:uppercase">
          {etiquetaLarga(jornada)}, de {turno.inicio} a {turno.fin}
        </p>
        <NavDueno actual="agenda" />
      </Encabezado>
      <Contenido>
        <div className="mx-auto max-w-xl">
          <FormularioDeRegistro canchaId={cancha.id} jornada={jornada} inicio={turno.inicio} fin={turno.fin} />
        </div>
      </Contenido>
    </>
  );
}
