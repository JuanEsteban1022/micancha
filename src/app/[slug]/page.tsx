import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { vistaPublicaDelComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { esJornadaValida, etiquetaCorta, etiquetaLarga, hoyEnColombia, jornadasDesde } from "@/app/lib/fechas";
import { Aviso, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";

// Link público del complejo (HU-001b R1, R2). Sin datos personales.
// La reserva desde aquí llega con HU-002.

const DIAS_VISIBLES = 7;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function LinkPublico({ params, searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Reserva tu cancha" titulo="Cargando…" volverA="/" />
          <Contenido>
            <p className="text-cesped-800">Cargando horarios…</p>
          </Contenido>
        </>
      }
    >
      <Horarios params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Horarios({ params, searchParams }: Props) {
  const { slug } = await params;
  const { dia } = await searchParams;
  await connection(); // la hora actual se lee en cada visita, no al compilar

  const hoy = hoyEnColombia(new Date());
  const jornadas = jornadasDesde(hoy, DIAS_VISIBLES);
  const elegida = typeof dia === "string" && esJornadaValida(dia) && jornadas.includes(dia) ? dia : hoy;

  const publica = await vistaPublicaDelComplejo(prisma(), slug, elegida);
  if (!publica) notFound();
  const { nombre, vista } = publica;

  return (
    <>
      <Encabezado antetitulo="Reserva tu cancha" titulo={nombre} volverA="/">
        {"canchas" in vista && (
          <nav aria-label="Días" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
            {jornadas.map((jornada) => {
              const activa = jornada === elegida;
              return (
                <Link
                  key={jornada}
                  href={`/${slug}?dia=${jornada}`}
                  aria-current={activa ? "date" : undefined}
                  className={`shrink-0 rounded-full px-4 py-2 font-display text-base font-bold uppercase tracking-wide transition-colors ${
                    activa ? "bg-amarillo-400 text-cesped-900" : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {jornada === hoy ? "Hoy" : etiquetaCorta(jornada)}
                </Link>
              );
            })}
          </nav>
        )}
      </Encabezado>

      <Contenido>
        {"mensaje" in vista ? (
          <Aviso>{vista.mensaje}</Aviso>
        ) : (
          <>
            <p className="mb-4 font-display text-lg font-semibold uppercase tracking-wide text-cesped-700">
              {etiquetaLarga(elegida)}
            </p>
            <div className="space-y-4">
              {vista.canchas.map((cancha) => (
                <Tarjeta key={cancha.nombre}>
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <TituloSeccion>{cancha.nombre}</TituloSeccion>
                    <span className="rounded-full bg-cesped-50 px-2.5 py-0.5 text-xs font-semibold text-cesped-700">
                      Turnos de {cancha.duracionMinutos} min
                    </span>
                  </div>
                  {cancha.turnos.length === 0 ? (
                    <p className="text-sm text-cesped-800/70">No quedan horarios libres este día.</p>
                  ) : (
                    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {cancha.turnos.map((turno) => (
                        <li
                          key={turno.inicio}
                          className="rounded-xl border-2 border-cesped-200 bg-cesped-50 px-2 py-2.5 text-center"
                        >
                          <span className="block font-display text-2xl font-bold leading-none text-cesped-800">{turno.inicio}</span>
                          <span className="mt-1 block text-xs font-medium text-cesped-600">hasta {turno.fin}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Tarjeta>
              ))}
            </div>
          </>
        )}
      </Contenido>
    </>
  );
}
