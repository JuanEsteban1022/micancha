# CLAUDE.md

> Plantilla. Complétala con `/iniciar-proyecto` o a mano. Mantenla corta: se carga en cada conversación.

## Producto
- Nombre: MiCancha
- En una frase: página web donde los clientes de un complejo pequeño de canchas de fútbol 5 ven la disponibilidad y reservan solos, para que el dueño deje de tener dobles reservas por coordinar por WhatsApp y cuaderno.
- Fuentes de verdad, en este orden: `docs/ficha-idea.md` → `docs/prd.md` → `specs/` → `docs/adr/`.
  Si alguna aún no existe, sáltala.

## Stack y comandos
- Stack: Next.js (App Router) + TypeScript · Prisma + PostgreSQL (Neon) · Vitest + Playwright · Vercel · decidido en `docs/adr/0001-stack.md`
- Instalar: `npm install`
- Pruebas: `npm test` (Vitest, una vez) · `npm run test:watch` (modo observación). Tests en `src/**/*.test.ts` y `tests/**/*.test.ts`; zona horaria fija America/Bogota (`vitest.config.mts`).
- Guardarraíl de arquitectura: `tests/arquitectura/limites-del-dominio.test.ts` falla si `src/dominio` puede importar Next, React, Prisma o `app`. No lo cambies para que pase.
- E2E: `npm run test:e2e` (Playwright, en `e2e/`). Compila la app y la levanta en el puerto 3100 contra `DATABASE_URL_PRUEBAS`, que **vacía** antes de empezar (`scripts/preparar-e2e.mts`). Necesita el **puerto 3100 libre**. Usa **Microsoft Edge** instalado (`channel: "msedge"`), en local y en CI (la imagen `ubuntu-24.04` ya lo trae); en CI (`CI=true`) reutiliza el build del pipeline. Se niega a correr si `DATABASE_URL_PRUEBAS` es la base principal, aunque esté escrita de otra forma. No la corras a la vez que `npm run test:integracion`: comparten la base de pruebas.
- CI: `.github/workflows/ci.yml` corre lint, tipos, `npm test`, build y `npm run test:e2e` en cada PR y en cada push a `main` (Ubuntu 24.04 y Edge; necesita los secretos `DATABASE_URL_PRUEBAS` y `NEON_SERVIDOR_PRINCIPAL` (solo el servidor de la base principal, para que la E2E se niegue a vaciarla) en GitHub). Las ejecuciones se encolan porque la E2E vacía la base de pruebas.
- Lint: `npm run lint`
- Compilar: `npm run build`
- Levantar en local: `npm run dev`
- Integración (Neon, base de pruebas): `npm run test:integracion`. Aplica las migraciones a `DATABASE_URL_PRUEBAS` y **borra sus datos**.
- Base de datos: `npm run db:migrar` (crear y aplicar migración en la principal) · `npm run db:estado` · `npm run db:generar` (también corre en `postinstall`).
- Migraciones nuevas: `npx prisma migrate dev --create-only --name <nombre>`, revisar el SQL y luego `npm run db:migrar`. Hay restricciones escritas a mano en SQL (`Reserva_sin_solapamiento`, `Reserva_fin_despues_de_inicio`, `CuentaDueno_correo_o_celular`), marcadas "NO BORRAR" en `prisma/migrations/`: nunca las borres (las vigila `tests/integracion/`). Si `migrate dev` no puede preguntar (entorno no interactivo), genera el SQL con `npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script`.
- Variables en `.env` (no lo leas ni lo subas; lo llena el usuario): `DATABASE_URL` (Neon con pooler, la app), `DIRECT_URL` (sin pooler, migraciones), `DATABASE_URL_PRUEBAS` (rama `pruebas` de Neon, sin pooler).
- Tras una migración o `prisma generate`, **reinicia `npm run dev`**: el servidor que ya corría conserva en memoria el cliente de Prisma viejo y falla con "Unknown argument".
- Prisma 7 bloquea a los agentes en comandos destructivos (`migrate reset`, `db push --force-reset`): pide consentimiento explícito al usuario y nunca lo inventes.
- No ejecutes un comando marcado como pendiente: todavía no existe.

## Código
- `src/dominio/`: reglas del negocio en TypeScript puro (turnos, jornadas, horario, reservas). No importa Next.js, React, Prisma ni `src/app`: lo bloquea ESLint (`eslint.config.mjs`). Términos de `docs/dominio.md`.
- `src/app/`: UI y servidor de Next.js (App Router): link público, parte privada del dueño, Server Actions o route handlers que llaman al dominio.
- `src/datos/`: acceso a datos con Prisma 7 + adaptador de Neon (`prisma()` para la app, `crearClientePrisma()` para pruebas). El esquema está en `prisma/schema.prisma`; el cliente se genera en `src/generated/prisma` (ignorado en git). `src/dominio` no puede importar ni `src/datos` ni `src/generated`: lo bloquea ESLint.
- Estilos con Tailwind CSS (`src/app/globals.css`).
- Next.js 16: lee `AGENTS.md` antes de escribir código de Next; esta versión cambia APIs y convenciones.

## Cómo trabajamos
- Explica antes de cambiar código: qué harás y por qué.
- Si el cambio toca varios archivos, propón un plan y espera mi "ok".
- Trabaja solo en la tarea actual (ver "Estado actual" en `CONTEXT.md`). Lo que no sea de esta tarea, anótalo en "Pendientes" y no lo hagas.
- No inventes requisitos: si algo no está en el PRD o la spec, pregúntame.
- Las historias se construyen con TDD: un test por escenario Gherkin, en rojo primero. Nunca cambies un test para que pase.

## Git
- Trabaja en una rama de tarea: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`. Nunca hagas commit en `main`.
- Commits pequeños, en español, con prefijo: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- No hagas merge ni push a `main`: los PR los fusiono yo.

## Idioma
Español, Markdown limpio.
