---
name: cerrar-tarea
description: Cierra la tarea de la rama actual. Verifica el entregable, corre las pruebas, actualiza CONTEXT.md (estado, fases y bitácora) y abre el PR a main para que el usuario lo apruebe y fusione manualmente.
disable-model-invocation: true
---

# Cerrar tarea

Sigue las fases en orden. Cada **⏸** es un punto de parada: muestra el resultado y espera un "ok" explícito antes de continuar. Si algo falla, detente y repórtalo; no lo rodees.

## 1. Precondiciones
- Rama actual: debe ser `<tipo>/<slug>`. Si es `main`, detente.
- `git status --short` limpio. Si hay cambios, lístalos y pregunta qué hacer con ellos.
- Lee "Estado actual" de `CONTEXT.md` para saber el objetivo de la tarea y la fase.

## 2. Verificar el entregable
- Si la tarea implementa una historia, toma los escenarios Gherkin de su spec en `specs/`: cada uno debe tener su test.
- Si la tarea cierra una fase, usa la lista **"Hecho cuando"** de su guía en `docs/guias/` y corre sus comandos.
- Comprueba cada elemento con evidencia (archivo, comando). Presenta una tabla: elemento · cumple sí/no · evidencia.
- Si falta algo, detente. Se puede recortar lo opcional, **nunca el entregable**.
- Ofrece correr el subagente `revisor` sobre la rama.
- **⏸**

## 3. Pruebas
- Corre los comandos de pruebas, lint y compilación que figuran en `CLAUDE.md` (sección "Stack y comandos"). Deben pasar en verde.
- Si todavía no hay pruebas o comandos definidos, dilo explícitamente. No los inventes.

## 4. Datos que solo tiene el usuario
Pregunta en un solo bloque. No los deduzcas del repositorio:
- Decisiones tomadas (y por qué), dudas pendientes y aprendizajes clave.

**Información sensible:** `CONTEXT.md` se versiona. No escribas nombres de terceros, correos, tokens ni datos privados. Si el usuario los menciona, propón una versión anonimizada y pregunta antes de incluir nada.

## 5. Actualizar `CONTEXT.md`
- **Estado actual:** fase, tarea en curso (vacía o la siguiente), última tarea cerrada, fecha de hoy y siguiente paso concreto.
- **Fases:** marca la fase si quedó completa.
- **Stack:** solo si cambió.
- **Pendientes:** agrega lo que quedó fuera de la tarea.
- **Bitácora:** agrega una entrada **arriba** con la plantilla de la bitácora.
- **Nunca reescribas entradas anteriores.** Compruébalo: en `git diff CONTEXT.md` no puede haber líneas eliminadas (`-`) dentro de la bitácora.
- Muestra el diff completo. **⏸**
- Commit: `docs: cerrar <tipo/slug> en CONTEXT.md`.

## 6. Pull request
- Si no hay remoto `origin`, dilo y termina aquí: la tarea queda cerrada en local.
- `git push -u origin <rama>`.
- `gh pr create --base main --head <rama>` con un título en español y un cuerpo que resuma qué se hizo y cómo se verificó.

## 7. Validaciones de GitHub
- `gh pr checks <número> --watch`. Todas deben terminar en verde.
- Si el repositorio aún no tiene checks configurados, dilo explícitamente.
- Si alguno falla, detente y muestra el log (`gh run view --log-failed`).
- **⏸**

## 8. Entrega del PR
- **No hagas merge.** El usuario aprueba y fusiona el PR en GitHub. El hook de Git bloquea `git merge` y `gh pr merge`.
- Resume el cierre: entregable, enlace al PR y siguiente paso.
