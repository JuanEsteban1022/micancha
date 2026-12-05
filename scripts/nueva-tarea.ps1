# Crea (o retoma) la rama de una tarea desde main actualizado.
# Uso: .\scripts\nueva-tarea.ps1 <tipo> <slug>
#   tipo: feat | fix | docs | chore | test | refactor
#   ej.:  .\scripts\nueva-tarea.ps1 feat hu-001-reservar
param(
  [Parameter(Mandatory = $true)][ValidateSet("feat", "fix", "docs", "chore", "test", "refactor")][string]$Tipo,
  [Parameter(Mandatory = $true)][ValidatePattern("^[a-z0-9][a-z0-9-]*$")][string]$Slug
)
$ErrorActionPreference = "Stop"

Set-Location (git rev-parse --show-toplevel)
$rama = "$Tipo/$Slug"

if (git status --porcelain) {
  Write-Host "Tienes cambios sin guardar. Haz commit o 'git stash' antes de cambiar de tarea:"
  git status --short
  exit 1
}

Write-Host "-> Actualizando main"
git switch main
git remote get-url origin *> $null
if ($LASTEXITCODE -eq 0) { git pull --ff-only } else { Write-Host "  (sin remoto 'origin': se usa main local)" }

git show-ref --verify --quiet "refs/heads/$rama"
if ($LASTEXITCODE -eq 0) {
  Write-Host "-> La rama $rama ya existe: cambio a ella"; git switch $rama
} else {
  Write-Host "-> Creando la rama $rama desde main"; git switch -c $rama
}

Write-Host ""
Write-Host "Tarea: $rama"
Write-Host "Siguiente: anota la tarea en 'Estado actual' de CONTEXT.md y abre Claude Code con 'claude'."
