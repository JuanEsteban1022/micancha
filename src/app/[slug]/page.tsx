import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { vistaPublicaDelComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { esJornadaValida, etiquetaLarga, jornadasDesde, partesDeJornada } from "@/app/lib/fechas";
import { jornadaDeHoy } from "@/dominio";
import { Aviso, Contenido, Encabezado, Tarjeta, TituloSeccion } from "@/app/ui/componentes";

// Link público del complejo (HU-001b R1, R2; HU-002 R8, R8a). Sin datos personales.
// Cada turno libre lleva al formulario de reserva; los ocupados se muestran sin datos de quien reservó.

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

  const ahora = new Date();
  const hoy = jornadaDeHoy(ahora); // R4a: la jornada cambia a las 06:00, no a medianoche
  const jornadas = jornadasDesde(hoy, DIAS_VISIBLES);
  const elegida = typeof dia === "string" && esJornadaValida(dia) && jornadas.includes(dia) ? dia : hoy;

  const publica = await vistaPublicaDelComplejo(prisma(), slug, elegida, ahora);
  if (!publica) notFound();
  const { nombre, vista } = publica;

  return (
    <>
      <Encabezado antetitulo="Reserva tu cancha" titulo={nombre} volverA="/">
        {/* Celular: se desplaza de lado. Pantallas anchas: los 7 días ocupan toda la fila. */}
        {"canchas" in vista && (
          <nav aria-label="Días" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
            {jornadas.map((jornada) => {
              const activa = jornada === elegida;
              const { diaSemana, dia, mes } = partesDeJornada(jornada);
              return (
                <Link
                  key={jornada}
                  href={`/${slug}?dia=${jornada}`}
                  aria-current={activa ? "date" : undefined}
                  aria-label={etiquetaLarga(jornada)}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-2xl px-2 py-2 font-display uppercase transition-colors sm:w-auto ${
                    activa ? "bg-amarillo-400 text-cesped-900" : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <span className="text-xs font-bold tracking-widest">{jornada === hoy ? "Hoy" : diaSemana}</span>
                  <span className="text-3xl font-extrabold leading-none">{dia}</span>
                  <span className="text-xs font-semibold opacity-80">{mes}</span>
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
            {/* Una columna en el celular; canchas lado a lado cuando hay espacio. */}
            <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
              {vista.canchas.map((cancha) => (
                <Tarjeta key={cancha.nombre}>
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <TituloSeccion>{cancha.nombre}</TituloSeccion>
                    <span className="rounded-full bg-cesped-50 px-2.5 py-0.5 text-xs font-semibold text-cesped-700">
                      Turnos de {cancha.duracionMinutos} min
                    </span>
                  </div>
                  {cancha.turnos.every((t) => t.estado === "ocupado") ? (
                    <p className="text-sm text-cesped-800">No quedan horarios libres este día.</p>
                  ) : null}
                  {cancha.turnos.length > 0 && (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2">
                      {cancha.turnos.map((turno) =>
                        turno.estado === "libre" ? (
                          <li key={turno.inicio}>
                            <Link
                              href={`/${slug}/reservar?cancha=${encodeURIComponent(cancha.nombre)}&dia=${elegida}&hora=${turno.inicio}`}
                              aria-label={`Reservar ${cancha.nombre} de ${turno.inicio} a ${turno.fin}`}
                              className="block rounded-xl border-2 border-cesped-500 bg-cesped-50 px-2 py-2.5 text-center transition-colors hover:bg-amarillo-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-amarillo-400"
                            >
                              <span className="block font-display text-2xl font-bold leading-none text-cesped-800">{turno.inicio}</span>
                              <span className="mt-1 block text-xs font-medium text-cesped-700">hasta {turno.fin}</span>
                            </Link>
                          </li>
                        ) : (
                          <li
                            key={turno.inicio}
                            className="rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-100 px-2 py-2.5 text-center text-zinc-500"
                          >
                            <span className="block font-display text-2xl font-bold leading-none line-through">{turno.inicio}</span>
                            <span className="mt-1 block text-xs font-semibold uppercase tracking-wide">Ocupado</span>
                          </li>
                        ),
                      )}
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
