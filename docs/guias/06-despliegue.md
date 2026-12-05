# Fase 6 · Despliegue

> En producción no importa lo que el agente dice que hizo. Importa lo que el pipeline deja pasar.

**Entrada:** MVP en `main` con pruebas. **Salida:** pipeline que protege `main`, la app en línea, revisión de seguridad y observabilidad mínima.

## Conceptos

| Concepto | En una línea |
|---|---|
| Pipeline (CI) | Cada PR corre lint, pruebas y build; si algo falla, no se fusiona |
| Contenedor | La app con todo lo que necesita, igual en tu máquina y en el servidor |
| Infraestructura como código | La infraestructura se escribe, se versiona y se revisa como el código |
| Ambientes | Pruebas y producción separados: lo mismo con distinta configuración |
| Prompt injection | Texto escondido en datos que intenta darle órdenes al agente |
| Observabilidad | Logs, métricas y pruebas de carga para saber cómo está la app |

## Pasos

```bash
./scripts/nueva-tarea.sh chore despliegue
```

### 1. CI

```text
Crea .github/workflows/ci.yml para el stack del ADR: instala dependencias y corre lint, pruebas unitarias,
build y E2E con los comandos de CLAUDE.md. Usa versiones fijas de las actions.
```

Abre el PR y sigue los checks con `gh pr checks --watch`. Luego en GitHub: **Settings → Rules → Rulesets** sobre `main` con *Require a pull request* y *Require status checks*.

### 2. Elige cómo desplegar

```text
Compara para este producto: una plataforma administrada (Vercel, Render, Fly.io, Railway, Firebase, tienda de apps…)
frente a contenedor + infraestructura como código (Docker + Terraform). Tabla con arranque, costo, control y
cuándo conviene. No elijas por mí.
```

Registra la decisión en `docs/adr/000N-despliegue.md`.

| | Plataforma administrada | Docker + IaC |
|---|---|---|
| Arranque | Minutos | Una tarde |
| Control | Poco | Total |
| Cuándo | MVP, demos, validar con usuarios | Empresa, nube propia, cumplimiento |

### 3. Implementa el despliegue

- **Plataforma:** conecta el repo; cada PR con vista previa y cada merge a `main` a producción.
- **Contenedor:** pide un `Dockerfile` multietapa con usuario no root y un `.dockerignore` que excluya `.env*`. Si usas Terraform, un workspace por ambiente (`pruebas`, `produccion`).

### 4. Seguridad

```text
Usa el subagente revisor para revisar la app contra el OWASP Top 10: entradas sin validar,
secretos en el código, dependencias vulnerables (corre el auditor del gestor de paquetes)
y cabeceras de seguridad. Solo hallazgos con evidencia.
```

El `settings.json` ya prohíbe al agente leer `.env`. Las claves van en `.env.local` (fuera de Git) y en el repo solo `.env.example` con los nombres.

### 5. Observabilidad

```text
Agrega un endpoint o comando de salud que devuelva estado y versión, y logs estructurados (JSON de una línea).
Escribe una prueba de carga de humo (k6 u otra del stack) con umbrales: <1 % de errores y p95 < 500 ms.
```

## Hecho cuando

- [ ] El pipeline corre en cada PR y `main` lo exige.
- [ ] La app tiene una URL pública (o build publicada).
- [ ] Hay un ADR de despliegue.
- [ ] Hay un informe de seguridad con hallazgos resueltos o anotados.
- [ ] La prueba de carga pasa sus umbrales.
