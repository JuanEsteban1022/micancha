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
- E2E: `npm run test:e2e` (Playwright) **(pendiente: fase 4 o 5)**
- Lint: `npm run lint`
- Compilar: `npm run build`
- Levantar en local: `npm run dev`
- Migraciones: `npx prisma migrate dev` **(pendiente: se crea con la primera historia que guarde datos)**. La restricción de no solapamiento se escribe a mano en SQL (`--create-only`); nunca la borres.
- No ejecutes un comando marcado como pendiente: todavía no existe.

## Código
- `src/dominio/`: reglas del negocio en TypeScript puro (turnos, jornadas, horario, reservas). No importa Next.js, React, Prisma ni `src/app`: lo bloquea ESLint (`eslint.config.mjs`). Términos de `docs/dominio.md`.
- `src/app/`: UI y servidor de Next.js (App Router): link público, parte privada del dueño, Server Actions o route handlers que llaman al dominio.
- Acceso a datos con Prisma: fuera de `src/dominio`; se crea con la primera historia que guarde datos (HU-001b o HU-001a).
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
