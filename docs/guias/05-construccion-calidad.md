# Fase 5 · Construcción y calidad

> Ya no escribes el código: diriges a quien lo escribe y decides qué entra.

**Entrada:** harness y primera historia en `main`. **Salida:** el resto del MVP construido con agentes en paralelo, PR revisados por IA y una prueba E2E del flujo principal.

## Conceptos

| Concepto | En una línea |
|---|---|
| Git worktree | Otra carpeta de trabajo del mismo repo, en otra rama. Cada agente tiene la suya |
| Historias independientes | Se construyen a la vez porque no tocan los mismos archivos |
| PR revisado por IA | Un agente en GitHub Actions comenta el PR; la persona decide |
| E2E | Prueba de punta a punta como la usaría tu usuario |

## Pasos

### 1. Elige historias independientes

```text
Lee docs/historias y specs/. Propón dos historias que se puedan construir en paralelo sin tocar
los mismos archivos y lista los archivos de cada una. Si alguna no tiene spec, escríbela con plantillas/spec.md.
```

Haz commit de las specs en `main` mediante un PR (`docs/specs-hu-00N`) antes de empezar.

### 2. Agentes en paralelo con worktrees

```bash
git worktree add ../mi-app-hu002 -b feat/hu-002 main
git worktree add ../mi-app-hu003 -b feat/hu-003 main
```

En una terminal por worktree: instala dependencias y abre `claude`. Mismo prompt en ambas:

```text
Construye HU-002 desde specs/HU-002/spec.md con TDD: tests en rojo, código mínimo, verde.
Solo toca los archivos de esta historia. Al terminar usa /cerrar-tarea.
```

Alterna entre terminales: aprueba planes, contesta preguntas, frena desvíos con `Esc`. Si ambas necesitan servidor, usa puertos distintos. Al terminar: `git worktree remove ../mi-app-hu002`.

### 3. PR revisados por IA

En Claude Code: `/install-github-app` y sigue el asistente. Luego crea `.github/workflows/revision-ia.yml`:

```yaml
name: Revisión con IA
on:
  pull_request:
    types: [opened, synchronize]
jobs:
  revisar:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      - uses: anthropics/claude-code-action@v1
        with:
          claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          prompt: |
            REPO: ${{ github.repository }}
            PR: ${{ github.event.pull_request.number }}
            Revisa este PR contra la spec de la historia en specs/ y las reglas de CLAUDE.md.
            Publica un solo comentario con: veredicto, hallazgos con archivo y línea, y qué no revisaste.
          claude_args: '--allowedTools "Bash(gh pr comment:*),Bash(gh pr diff:*),Bash(gh pr view:*)"'
```

Lee el comentario, decide qué aceptar y **fusiona tú**.

### 4. Prueba E2E del flujo principal

```text
Configura la herramienta E2E adecuada al stack (Playwright para web; para móvil o API, propón una)
y registra su comando en CLAUDE.md. Recorre el flujo principal del MVP (si hay MCP de navegador, úsalo
para explorar primero) y escribe una prueba E2E de ese recorrido usando roles y textos visibles,
no selectores frágiles. Córrela.
```

Después, una E2E del escenario de error más importante.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| `fatal: '…' is already checked out` | Una rama solo puede estar en un worktree |
| El workflow de revisión no comenta | Mira el log en **Actions**; casi siempre falta el secreto `CLAUDE_CODE_OAUTH_TOKEN` |
| Los dos PR chocan al fusionar | No eran independientes: resuelve el conflicto y vuelve a correr las pruebas |

## Hecho cuando

- [ ] Todos los Must del MVP están fusionados en `main` con sus tests.
- [ ] Los PR tienen comentario del revisor de IA.
- [ ] La E2E del flujo principal pasa.
