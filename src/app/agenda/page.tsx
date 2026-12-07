import Link from "next/link";
import { Suspense } from "react";
import { cargarAgenda } from "@/datos/agenda";
import { prisma } from "@/datos/prisma";
import { agendaDeLaSemana, jornadaPedidaOHoy, sumarDias } from "@/dominio";
import { partesDeJornada } from "@/app/lib/fechas";
import { exigirSesion } from "@/app/lib/sesion";
import { Aviso, claseDeBoton, Contenido, Encabezado } from "@/app/ui/componentes";
import { NavDueno } from "@/app/ui/nav-dueno";

// Agenda de la semana (HU-003). Parte privada: exige la sesión del dueño (R1).

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function Agenda({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <Encabezado antetitulo="Agenda" titulo="Cargando…" volverA="/" />
          <Contenido>
            <p className="text-cesped-800">Cargando agenda…</p>
          </Contenido>
        </>
      }
    >
      <ContenidoDeLaSemana searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenidoDeLaSemana({ searchParams }: Props) {
  const { slug } = await exigirSesion(); // sin sesión, a /ingresar; lee la cookie en cada visita
  const { desde: pedido } = await searchParams;
  const ahora = new Date();
  const desde = jornadaPedidaOHoy(typeof pedido === "string" ? pedido : undefined, ahora); // inválida → hoy

  const datos = await cargarAgenda(prisma(), slug, desde, sumarDias(desde, 6));
  if (!datos) return <Aviso tono="alerta">No se encontró tu complejo.</Aviso>;
  const semana = agendaDeLaSemana({ canchas: datos.canchas, reservas: datos.reservas, ahora, desde });
  const sinCanchas = semana[0].sinCanchas && semana.every((d) => d.canchas.length === 0);

  return (
    <>
      <Encabezado antetitulo="Agenda de la semana" titulo={datos.nombre} volverA="/">
        <NavDueno actual="agenda" />
      </Encabezado>
      <Contenido>
        <div className="space-y-5">
          <nav aria-label="Semanas" className="grid grid-cols-2 gap-2 sm:flex sm:justify-between">
            <Link href={`/agenda?desde=${sumarDias(desde, -7)}`} className={claseDeBoton("secundario")}>
              ← Semana anterior
            </Link>
            <Link href={`/agenda?desde=${sumarDias(desde, 7)}`} className={claseDeBoton("secundario")}>
              Semana siguiente →
            </Link>
          </nav>

          {sinCanchas ? (
            <Aviso>
              Aún no tienes canchas.{" "}
              <Link href="/configuracion" className="font-semibold underline">
                Agrégalas en la configuración
              </Link>
              .
            </Aviso>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {semana.map((dia) => {
                const { diaSemana, dia: numero, mes } = partesDeJornada(dia.jornada);
                const ocupadas = dia.canchas.flatMap((c) =>
                  c.entradas.filter((e) => e.estado === "ocupado").map((e) => ({ cancha: c, entrada: e })),
                );
                ocupadas.sort((a, b) => a.entrada.inicioReal.getTime() - b.entrada.inicioReal.getTime());
                return (
                  <li key={dia.jornada}>
                    {/* R5a: tocar el día abre su vista del día. */}
                    <Link
                      href={`/agenda/${dia.jornada}`}
                      className={`block h-full rounded-2xl border-2 p-3 transition-colors hover:border-amarillo-400 ${
                        dia.esHoy ? "border-cesped-600 bg-cesped-50" : "border-cesped-100 bg-white"
                      } ${dia.esPasada ? "opacity-70" : ""}`}
                    >
                      <span className="sr-only">
                        Ver el día{dia.esHoy ? " de hoy," : ""} con {ocupadas.length === 1 ? "1 reserva" : `${ocupadas.length} reservas`}:
                      </span>
                      <p className="font-display uppercase text-cesped-700">
                        <span className="text-xs font-bold tracking-widest">{dia.esHoy ? "Hoy" : diaSemana}</span>{" "}
                        <span className="text-2xl font-extrabold text-cesped-900">{numero}</span>{" "}
                        <span className="text-xs font-semibold">{mes}</span>
                      </p>
                      {ocupadas.length === 0 ? (
                        <p className="mt-2 text-sm text-cesped-700">Sin reservas este día</p>
                      ) : (
                        <ul className="mt-2 space-y-1 text-sm">
                          {ocupadas.map(({ cancha, entrada }) => (
                            <li
                              key={`${cancha.id}-${entrada.inicioReal.toISOString()}`}
                              className={entrada.pasado ? "text-cesped-700 opacity-60" : "text-cesped-900"}
                            >
                              <span className="font-bold">{entrada.inicio}</span> · {cancha.nombre}
                              {cancha.eliminada ? " (eliminada)" : ""} · {entrada.reserva?.nombre}
                              {entrada.pasado && <span className="sr-only"> (ya pasó)</span>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </Contenido>
    </>
  );
}
