# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | MiCancha |
| Fase | 3 · Spec y arquitectura |
| Tarea en curso | — |
| Última tarea cerrada | `docs/prd` (PRD e historias del MVP) |
| Fecha | 2026-12-05 |
| Siguiente paso | Crear rama de la fase 3 y seguir `docs/guias/03-spec-arquitectura.md` |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [x] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [ ] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [ ] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

Next.js + TypeScript full-stack, Prisma + PostgreSQL (Neon), sesión propia, Vitest + Playwright, desplegado en Vercel. Detalle en `docs/adr/0001-stack.md`.

## Pendientes

Lo que apareció pero no es de la tarea actual.

- Validar si los clientes aceptan reservar solos por un link (supuesto 1 de la ficha).
- Reemplazar las cifras modeladas de §2 del PRD por datos reales del complejo piloto.
- Al estimar, decidir si HU-001 y HU-002 se parten.

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### docs/prd · PRD e historias del MVP · 2026-12-05
- Entregable: `docs/prd.md` (7 secciones, 2 métricas, 5 Must) y 5 historias en `docs/historias/` con 35 escenarios Gherkin.
- Decisiones: 5 Must (ver y reservar unidos; inicio de sesión dentro de HU-001); el cliente reserva sin cuenta, con nombre, celular y autorización de la Ley 1581; regla anti-choques "sin solapamiento" garantizada en la base de datos; sesión del dueño de 14 días.
- Aprendí: medir solo con el registro del sistema era tautológico porque el sistema bloquea los choques por diseño; las dobles reservas reales solo se ven con el reporte del dueño.
- Pendiente: las cifras de §2 son estimaciones modeladas; HU-001 y HU-002 podrían partirse al estimarlas.

### docs/iniciar-proyecto · Cierre de la fase 1 · Idea · 2026-12-05
- Entregable: ficha de la idea completa y verificada con la lista "Hecho cuando" de la guía 01 (7 secciones).
- Decisiones: web de reservas sin pagos en línea; el foco es eliminar las dobles reservas.
- Aprendí: el problema real no es WhatsApp, sino que la agenda está en papel y desconectada del chat.
- Pendiente: falta saber si los clientes aceptarán reservar solos por un link en vez de escribir por WhatsApp.

### docs/iniciar-proyecto · Iniciar proyecto MiCancha · 2026-12-05
- Entregable: `docs/ficha-idea.md`, sección Producto de `CLAUDE.md` y estado actual en `CONTEXT.md`.
- Decisiones: web de reservas sin pagos en línea, sin bot de WhatsApp y sin torneos. Métrica: 0 dobles reservas en 3 meses en un complejo piloto.
- Aprendí: el dolor principal es la doble reserva por anotar a mano en papel lo que se confirma por WhatsApp.
- Pendiente: validar los 3 supuestos de la ficha.

```
### <tipo/slug> · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
