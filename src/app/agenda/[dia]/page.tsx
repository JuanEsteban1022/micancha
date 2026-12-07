import Link from "next/link";
import { Suspense } from "react";
import { cargarAgenda } from "@/datos/agenda";
import { prisma } from "@/datos/prisma";
import { agendaDelDia, jornadaPedidaOHoy, sumarDias } from "@/dominio";
import { etiquetaLarga } from "@/app/lib/fechas";
import { exigirSesion } from "@/app/lib/sesion";
import { Aviso, claseDeBoton, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";
import { NavDueno } from "@/app/ui/nav-dueno";
import { EntradaDelDia } from "../entrada";

// Agenda del día (HU-003). Parte privada: exige la sesión del dueño (R1).

interface Props {
  params: Promise<{ dia: string }>;
}

export default function AgendaDelDia({ params }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Agenda" titulo="Cargando…" volverA="/agenda" />
          <Contenido>
            <p className="text-cesped-800">Cargando agenda…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDelDia params={params} />
    </Suspense>
  );
}

async function ContenidoDelDia({ params }: Props) {
  const { slug } = await exigirSesion(); // sin sesión, a /ingresar; lee la cookie en cada visita
  const { dia } = await params;
  const ahora = new Date();
  const jornada = jornadaPedidaOHoy(dia, ahora); // fecha inválida → hoy (contrato)

  const datos = await cargarAgenda(prisma(), slug, jornada, jornada);
  if (!datos) return <Aviso tono="alerta">No se encontró tu complejo.</Aviso>;
  const agenda = agendaDelDia({ canchas: datos.canchas, reservas: datos.reservas, ahora, jornada });
  const hayReservas = agenda.canchas.some((c) => c.entradas.some((e) => e.estado === "ocupado"));

  return (
    <>
      <Encabezado antetitulo={agenda.esHoy ? "Agenda · hoy" : "Agenda del día"} titulo={etiquetaLarga(jornada)} volverA="/agenda">
        <NavDueno actual="agenda" />
      </Encabezado>
      <Contenido>
        <div className="space-y-5">
          <nav aria-label="Días" className="grid grid-cols-3 gap-2">
            <Link href={`/agenda/${sumarDias(jornada, -1)}`} className={claseDeBoton("secundario")}>
              ← Día anterior
            </Link>
            <Link href={`/agenda?desde=${jornada}`} className={claseDeBoton("secundario")}>
              Ver semana
            </Link>
            <Link href={`/agenda/${sumarDias(jornada, 1)}`} className={claseDeBoton("secundario")}>
              Día siguiente →
            </Link>
          </nav>

          {agenda.sinCanchas && agenda.canchas.length === 0 ? (
            <Aviso>
              Aún no tienes canchas.{" "}
              <Link href="/configuracion" className="font-semibold underline">
                Agrégalas en la configuración
              </Link>
              .
            </Aviso>
          ) : (
            <>
              {agenda.esPasada && <p className="text-sm text-cesped-700">Día pasado: se muestran solo las reservas que hubo.</p>}
              {!hayReservas && <Aviso>Sin reservas este día.</Aviso>}
              <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
                {agenda.canchas.map((cancha) => (
                  <Tarjeta key={cancha.nombre} className="space-y-3">
                    <TituloSeccion>
                      {cancha.nombre}
                      {cancha.eliminada && <span className="ml-2 text-sm font-semibold normal-case text-cesped-700">(eliminada)</span>}
                    </TituloSeccion>
                    <ul className="space-y-2">
                      {cancha.entradas.map((entrada) => (
                        <EntradaDelDia key={`${entrada.inicioReal.toISOString()}-${entrada.estado}`} entrada={entrada} />
                      ))}
                    </ul>
                  </Tarjeta>
                ))}
              </div>
            </>
          )}
        </div>
      </Contenido>
    </>
  );
}
