# Chuleta de comandos

## Flujo de cada tarea

```bash
./scripts/nueva-tarea.sh feat mi-slug   # crea/retoma feat/mi-slug desde main (Windows: .\scripts\nueva-tarea.ps1 feat mi-slug)
claude                                  # abre el agente en la raíz del repo
# … trabajo …
/cerrar-tarea                           # verifica, actualiza CONTEXT.md y abre el PR
gh pr view --web                        # revísalo y fusiónalo tú
```

## Git

| Comando | Para qué |
|---|---|
| `git status --short` | Qué cambió |
| `git switch main && git pull --ff-only` | Traer main sin crear merges |
| `git add -p` | Agregar cambios por partes (commits pequeños) |
| `git commit -m "feat: …"` | Prefijos: `feat`, `fix`, `docs`, `test`, `chore` |
| `git log --oneline main..HEAD` | Commits de la tarea |
| `git diff main...HEAD` | Todo lo que cambió en la tarea |
| `git stash` / `git stash pop` | Guardar y recuperar cambios temporales |
| `git worktree add ../app-x -b feat/x main` | Otra copia de trabajo para un agente en paralelo |
| `git worktree list` / `git worktree remove ../app-x` | Ver y quitar copias de trabajo |

## GitHub CLI

| Comando | Para qué |
|---|---|
| `gh auth status` | Verificar la sesión |
| `gh repo create <nombre> --private --source=. --push` | Crear el repo remoto desde la carpeta actual |
| `gh pr create --base main --fill` | Abrir el PR de la rama actual |
| `gh pr checks --watch` | Seguir los checks de CI |
| `gh run view --log-failed` | Ver el log de un check que falló |

## Claude Code

| Comando / atajo | Para qué |
|---|---|
| `claude` · `claude -c` | Iniciar · continuar la última conversación |
| `Shift + Tab` | Cambiar de modo (normal → aceptar cambios → **plan mode**) |
| `/iniciar-proyecto` · `/cerrar-tarea` | Skills de esta plantilla |
| `/init` | Generar un CLAUDE.md a partir del código |
| `/memory` | Editar CLAUDE.md y memorias |
| `/context` · `/compact` · `/clear` | Ver, resumir o vaciar el contexto |
| `/model` | Cambiar de modelo |
| `/agents` · `/hooks` · `/mcp` | Subagentes, hooks y servidores MCP |
| `/permissions` | Ver y ajustar permisos |
| `Esc` / `Esc Esc` | Interrumpir / volver a un mensaje anterior |

## Comandos de tu stack

Están en `CLAUDE.md`, sección **Stack y comandos**.
