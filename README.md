# Plantilla de proyecto con agentes

Estructura para construir **cualquier producto** con Claude Code, desde la idea hasta producción, con un método que el agente puede seguir:

```
Idea → PRD + historias → Spec + dominio + arquitectura + ADR → Harness + TDD → Construcción y calidad → Despliegue
```

No impone stack: lo decides en la fase 3 y lo registras en un ADR. Sirve para una app web, una API, una app móvil o un CLI.

---

## Inicio rápido

```bash
# 1. Copia la plantilla ("Use this template" en GitHub o copia la carpeta) y entra
cd mi-producto
git init -b main && git add -A && git commit -m "chore: plantilla inicial"

# 2. Revisa tu entorno
./scripts/verificar-entorno.sh          # macOS / Linux / Git Bash
.\scripts\verificar-entorno.ps1         # Windows PowerShell

# 3. Crea la rama de la primera tarea
./scripts/nueva-tarea.sh docs ficha-idea     # o: .\scripts\nueva-tarea.ps1 docs ficha-idea

# 4. Abre el agente
claude
> /iniciar-proyecto
```

`/iniciar-proyecto` te entrevista y completa `CLAUDE.md`, `CONTEXT.md` y la ficha de la idea. Si el repositorio **ya tiene código**, lo analiza y arranca desde la fase que corresponda.

Instalación de herramientas: [`docs/setup.md`](docs/setup.md).

---

## Cómo se trabaja: una rama por tarea

```
main ──●────────●────────●──────▶   (solo recibe PR revisados)
        \      /  \      /
      feat/reservar  fix/solapamiento ...
```

1. **Iniciar:** `./scripts/nueva-tarea.sh <tipo> <slug>` crea `<tipo>/<slug>` desde `main` actualizado. Tipos: `feat`, `fix`, `docs`, `chore`, `test`, `refactor`.
2. **Trabajar:** commits pequeños en español con prefijo (`feat:`, `docs:`, `test:`, `fix:`, `chore:`).
3. **Cerrar:** `/cerrar-tarea` verifica, actualiza `CONTEXT.md` y abre el PR.
4. **Fusionar:** tú apruebas y fusionas el PR en GitHub. El agente no puede hacerlo (lo bloquea un hook).

---

## Qué hay en el repositorio

| Archivo / carpeta | Para qué sirve |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Instrucciones que el agente carga siempre: producto, stack, comandos y reglas |
| [`CONTEXT.md`](CONTEXT.md) | Estado actual, fases, pendientes y bitácora entre sesiones |
| [`docs/guias/`](docs/guias/README.md) | Una guía por fase con los prompts y cómo verificar el entregable |
| [`plantillas/`](plantillas/) | Documentos en blanco: ficha, PRD, historia, spec, dominio, arquitectura, ADR |
| `docs/` · `specs/` | Donde viven los documentos de **tu** producto |
| `.claude/` | Harness activo: hooks, subagente `revisor`, skills `/iniciar-proyecto` y `/cerrar-tarea` |
| `scripts/` | `nueva-tarea` y `verificar-entorno`, en bash y PowerShell |
| [`docs/comandos.md`](docs/comandos.md) | Chuleta de Git, GitHub CLI y Claude Code |

## El harness incluido

| Pieza | Qué hace |
|---|---|
| `hooks/estado-actual.sh` (SessionStart) | Inyecta la rama y la tabla "Estado actual" de `CONTEXT.md` al iniciar |
| `hooks/proteger-git.sh` (PreToolUse) | Bloquea commit/push en `main`, merges y borrado de ramas; pide permiso para rebase, `push --force`, `reset --hard` |
| `hooks/test-proteger-git.sh` | Pruebas del guardarraíl: `bash .claude/hooks/test-proteger-git.sh` |
| `agents/revisor.md` | Subagente de solo lectura que revisa la rama frente a `main` contra la spec |
| `skills/iniciar-proyecto` | `/iniciar-proyecto`: entrevista inicial o análisis de un repo existente |
| `skills/cerrar-tarea` | `/cerrar-tarea`: verifica, prueba, actualiza `CONTEXT.md` y abre el PR |
| `settings.json` | Registra los hooks y prohíbe al agente leer `.env` |

Requiere `jq` y, en Windows, Git Bash (Claude Code ejecuta los hooks con él).
