# Guías por fase

Cada fase deja un entregable que es la entrada de la siguiente. Puedes hacer una fase en una o en varias tareas (ramas); lo importante es cumplir su "Hecho cuando".

| Fase | Guía | Entregable |
|---|---|---|
| 1 · Idea | [01-idea](01-idea.md) | `docs/ficha-idea.md` + `CLAUDE.md` y `CONTEXT.md` completos |
| 2 · PRD | [02-prd](02-prd.md) | `docs/prd.md` + `docs/historias/` con Gherkin |
| 3 · Spec y arquitectura | [03-spec-arquitectura](03-spec-arquitectura.md) | `specs/HU-001/` + dominio + C4 + ADR del stack + esqueleto |
| 4 · Harness y TDD | [04-harness-tdd](04-harness-tdd.md) | Harness ajustado + primera historia en verde |
| 5 · Construcción y calidad | [05-construccion-calidad](05-construccion-calidad.md) | Historias en paralelo + PR revisados por IA + E2E |
| 6 · Despliegue | [06-despliegue](06-despliegue.md) | CI que bloquea `main` + app en línea + seguridad y observabilidad |

**¿Proyecto que ya tiene código?** Corre `/iniciar-proyecto`: analiza el repo y te dice desde qué fase arrancar. Las fases 1 y 2 siguen valiendo la pena si nunca se escribió qué problema resuelve el producto ni para quién.

## Prompts que sirven en cualquier fase

```text
Sigamos la fase N según su guía en docs/guias/.
Antes de cambiar nada, entra en plan mode y propón el plan.
¿Qué parte de esto no es de la tarea actual? Anótala en Pendientes de CONTEXT.md y no la construyas.
Usa el subagente revisor para revisar la rama actual frente a main.
```

## Ahorro de tokens

| Práctica | Por qué ahorra |
|---|---|
| `/clear` al cambiar de tarea | No arrastras contexto que ya no sirve |
| Subagentes para explorar | La búsqueda gasta su contexto, no el tuyo |
| Señalar archivos con `@ruta` | El agente no tiene que buscarlos |
| `CLAUDE.md` corto | Se carga en **cada** conversación |
| Plan mode antes de editar | Un plan corregido cuesta menos que código rehecho |
| `/model` para tareas simples | Un modelo más rápido basta para renombrar o formatear |
