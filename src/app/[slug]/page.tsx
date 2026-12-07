import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { vistaPublicaDelComplejo } from "@/datos/complejos";
import { prisma } from "@/datos/prisma";
import { esJornadaValida, etiquetaCorta, etiquetaLarga, hoyEnColombia, jornadasDesde } from "@/app/lib/fechas";

// Link público del complejo (HU-001b R1, R2). Sin datos personales.
// La reserva desde aquí llega con HU-002.

const DIAS_VISIBLES = 7;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function LinkPublico({ params, searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <Suspense fallback={<p className="text-zinc-500">Cargando horarios…</p>}>
        <Horarios params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Horarios({ params, searchParams }: Props) {
  const { slug } = await params;
  const { dia } = await searchParams;
  await connection(); // la hora actual se lee en cada visita, no al compilar

  const hoy = hoyEnColombia(new Date());
  const jornadas = jornadasDesde(hoy, DIAS_VISIBLES);
  const elegida = typeof dia === "string" && esJornadaValida(dia) && jornadas.includes(dia) ? dia : hoy;

  const complejo = await prisma().complejo.findUnique({ where: { slug }, select: { nombre: true } });
  const vista = await vistaPublicaDelComplejo(prisma(), slug, elegida);
  if (!complejo || !vista) notFound();

  return (
    <>
      <header className="mb-6">
        <p className="text-sm font-medium text-emerald-700">Reserva tu cancha</p>
        <h1 className="text-2xl font-bold">{complejo.nombre}</h1>
      </header>

      {"mensaje" in vista ? (
        <p className="rounded-lg border border-zinc-200 bg-white p-4 text-zinc-600">{vista.mensaje}</p>
      ) : (
        <>
          <nav aria-label="Días" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
            {jornadas.map((jornada) => (
              <Link
                key={jornada}
                href={`/${slug}?dia=${jornada}`}
                aria-current={jornada === elegida ? "date" : undefined}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
                  jornada === elegida
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-zinc-300 bg-white text-zinc-700 hover:border-emerald-700"
                }`}
              >
                {jornada === hoy ? "Hoy" : etiquetaCorta(jornada)}
              </Link>
            ))}
          </nav>

          <h2 className="mb-3 text-sm font-medium text-zinc-500 first-letter:uppercase">{etiquetaLarga(elegida)}</h2>

          <div className="space-y-4">
            {vista.canchas.map((cancha) => (
              <section key={cancha.nombre} className="rounded-xl border border-zinc-200 bg-white p-4">
                <h3 className="font-semibold">
                  {cancha.nombre} <span className="font-normal text-zinc-500">· turnos de {cancha.duracionMinutos} min</span>
                </h3>
                {cancha.turnos.length === 0 ? (
                  <p className="mt-2 text-sm text-zinc-500">No quedan horarios libres este día.</p>
                ) : (
                  <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {cancha.turnos.map((turno) => (
                      <li
                        key={turno.inicio}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2 text-center text-sm text-emerald-900"
                      >
                        {turno.inicio}
                        <span className="block text-xs text-emerald-700">a {turno.fin}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
