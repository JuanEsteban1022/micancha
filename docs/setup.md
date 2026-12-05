# Instalación del entorno

**Siempre:** Git, GitHub CLI (`gh`), jq, Claude Code y un editor.
**Según tu stack:** lo que diga `docs/adr/0001-stack.md` (Node.js, Python, Flutter, Docker…).

Al terminar, corre el verificador desde la raíz del repositorio:

```bash
./scripts/verificar-entorno.sh      # macOS / Linux / Git Bash
.\scripts\verificar-entorno.ps1     # Windows PowerShell
```

---

## Windows

```powershell
winget install --id Git.Git -e              # Git y Git Bash (Claude Code y los hooks lo usan)
winget install --id GitHub.cli -e           # GitHub CLI
winget install --id jqlang.jq -e            # jq: los hooks leen JSON con él
winget install --id Microsoft.VisualStudioCode -e
irm https://claude.ai/install.ps1 | iex     # Claude Code
```

Cierra y vuelve a abrir la terminal para que tome los cambios del PATH.

**Si PowerShell no deja ejecutar scripts:** `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

**Si `claude` no se reconoce:**

```powershell
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path","User") + ";$env:USERPROFILE\.local\bin", "User")
```

**Finales de línea:** el `.gitattributes` fuerza LF en los `.sh`. Si los hooks fallan con `\r: command not found`, guarda tus cambios en un commit y ejecuta `git rm --cached -r . && git reset --hard`.

## macOS

```bash
brew install git gh jq
brew install --cask visual-studio-code
curl -fsSL https://claude.ai/install.sh | bash
```

## Linux (Debian / Ubuntu)

```bash
sudo apt update && sudo apt install -y git jq curl
# GitHub CLI: https://github.com/cli/cli/blob/trunk/docs/install_linux.md
curl -fsSL https://claude.ai/install.sh | bash
```

---

## Herramientas según el stack

| Si usas… | Windows | macOS |
|---|---|---|
| Node.js | `winget install --id OpenJS.NodeJS.LTS -e` | `brew install node` |
| Python | `winget install --id Python.Python.3.12 -e` | `brew install python` |
| Docker | `winget install --id Docker.DockerDesktop -e` | `brew install --cask docker` |
| Terraform | `winget install --id Hashicorp.Terraform -e` | `brew tap hashicorp/tap && brew install hashicorp/tap/terraform` |
| k6 | `winget install --id k6.k6 -e` | `brew install k6` |

## Configuración de una sola vez

```bash
git config --global user.name  "Tu Nombre"
git config --global user.email "tu@correo.com"
git config --global init.defaultBranch main
gh auth login
claude                 # la primera vez pide iniciar sesión
```

Las claves van en `.env.local`, que **nunca** se versiona. En el repo solo se sube `.env.example` con los nombres de las variables, sin valores.
