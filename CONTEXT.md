# CONTEXT.md

Memoria del proyecto entre sesiones. Un hook inyecta la tabla **Estado actual** al iniciar Claude Code. Mantenla corta (máximo 15 filas).

## Estado actual

| Campo | Valor |
|---|---|
| Producto | _(nombre)_ |
| Fase | 1 · Idea |
| Tarea en curso | _(rama y objetivo, p. ej. `docs/ficha-idea`: escribir la ficha)_ |
| Última tarea cerrada | — |
| Fecha | _(AAAA-MM-DD)_ |
| Siguiente paso | Completar la ficha de la idea |

---

## Fases

Guías en [`docs/guias/`](docs/guias/README.md). Marca cada fase al cerrarla.

- [ ] 1 · Idea → `docs/ficha-idea.md`
- [ ] 2 · PRD → `docs/prd.md` + `docs/historias/`
- [ ] 3 · Spec y arquitectura → `specs/` + `docs/dominio.md` + `docs/arquitectura.md` + `docs/adr/` + esqueleto
- [ ] 4 · Harness y primera historia con TDD
- [ ] 5 · Construcción y calidad (historias en paralelo, revisión de PR, E2E)
- [ ] 6 · Despliegue (CI, contenedor o plataforma, seguridad, observabilidad)

## Stack

_(Resumen de una línea. El detalle y el porqué van en `docs/adr/0001-stack.md`.)_

## Pendientes

Lo que apareció pero no es de la tarea actual.

- _(nada aún)_

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

```
### <tipo/slug> · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
