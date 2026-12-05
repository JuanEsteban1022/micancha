#!/usr/bin/env bash
# Crea (o retoma) la rama de una tarea desde main actualizado.
# Uso: ./scripts/nueva-tarea.sh <tipo> <slug>
#   tipo: feat | fix | docs | chore | test | refactor
#   ej.:  ./scripts/nueva-tarea.sh feat hu-001-reservar
set -euo pipefail

raiz=$(git rev-parse --show-toplevel)
cd "$raiz"

tipos="feat fix docs chore test refactor"
if [[ $# -ne 2 || ! " $tipos " =~ " $1 " || ! "$2" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
  echo "Uso: ./scripts/nueva-tarea.sh <tipo> <slug>"
  echo "  tipo: ${tipos// / | }"
  echo "  slug: minúsculas, números y guiones (ej.: hu-001-reservar)"
  exit 1
fi
rama="$1/$2"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Tienes cambios sin guardar. Haz commit o 'git stash' antes de cambiar de tarea:"
  git status --short
  exit 1
fi

echo "→ Actualizando main"
git switch main
if git remote get-url origin >/dev/null 2>&1; then
  git pull --ff-only
else
  echo "  (sin remoto 'origin': se usa main local)"
fi

if git show-ref --verify --quiet "refs/heads/$rama"; then
  echo "→ La rama $rama ya existe: cambio a ella"
  git switch "$rama"
else
  echo "→ Creando la rama $rama desde main"
  git switch -c "$rama"
fi

echo
echo "Tarea: $rama"
echo "Siguiente: anota la tarea en 'Estado actual' de CONTEXT.md y abre Claude Code con 'claude'."
