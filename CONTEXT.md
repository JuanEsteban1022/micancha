# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | MiCancha |
| Fase | 2 · PRD |
| Tarea en curso | — |
| Última tarea cerrada | `docs/iniciar-proyecto` (ficha de la idea) |
| Fecha | 2026-12-05 |
| Siguiente paso | Crear rama `docs/prd` y seguir `docs/guias/02-prd.md` |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [x] 1 · Idea → `docs/ficha-idea.md`
- [ ] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [ ] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [ ] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

_(Resumen de una línea. El detalle y el porqué van en `docs/adr/0001-stack.md`.)_

## Pendientes

Lo que apareció pero no es de la tarea actual.

- Validar si los clientes aceptan reservar solos por un link (supuesto 1 de la ficha).

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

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
