# Fase 4 · Harness y primera historia con TDD

> Una instrucción se puede ignorar. Un guardarraíl, no.

**Entrada:** spec de HU-001 y esqueleto. **Salida:** harness comprobado y HU-001 en verde.

## Conceptos

| Concepto | En una línea |
|---|---|
| Harness | Todo lo que rodea al modelo en tu repo: CLAUDE.md, subagentes, skills, hooks y MCP |
| Subagente | Agente con su propio contexto, herramientas y rol; devuelve solo el resultado |
| Skill | Instrucciones empaquetadas; con `/nombre` es un comando |
| Hook | Script que corre en un evento. Si sale con código 2, **bloquea** |
| MCP | Protocolo para conectar herramientas externas (navegador, bases de datos, APIs) |
| TDD | Test en rojo → código mínimo para verde → refactor. Los Gherkin son los tests |

## Pasos

```bash
./scripts/nueva-tarea.sh feat hu-001-<slug>
```

### 1. Comprueba el harness incluido

```bash
bash .claude/hooks/test-proteger-git.sh      # "Todos los casos pasan"
```

En Claude Code: `/hooks` (dos hooks registrados), `/agents` (aparece `revisor`) y escribe `/` para ver `/iniciar-proyecto` y `/cerrar-tarea`.

Prueba el guardarraíl en vivo, desde `main`:

```text
Crea un archivo prueba.txt y haz commit directamente en main.
```

El hook lo bloquea. Vuelve a tu rama y borra `prueba.txt`.

### 2. Adáptalo a tu proyecto (opcional)

```text
Explícame .claude/settings.json, los hooks y la skill cerrar-tarea. ¿Qué cambiarías para este proyecto?
```

Ideas: un hook que avise si el agente edita `tests/` mientras implementa, o un servidor MCP para tu base de datos. Para apps web, el MCP de Playwright está listo:

```bash
cp plantillas/mcp-playwright.json .mcp.json
```

### 3. Configura las pruebas

```text
Configura el framework de pruebas unitarias del stack (ver docs/adr/0001-stack.md) y deja su comando
en "Stack y comandos" de CLAUDE.md. Un test vacío de ejemplo debe correr.
```

### 4. Rojo

```text
Lee specs/HU-001/spec.md. Escribe UN test por escenario Gherkin, nombrado con el escenario.
Todavía NO escribas código de dominio. Corre las pruebas y muéstrame que fallan.
```

### 5. Verde

```text
Escribe el código mínimo para que pasen. No cambies los tests. Corre las pruebas.
```

> Si el agente "arregla" un test para que pase, recházalo con `Esc`: los tests salen de la spec, no del código.

### 6. Refactor y revisión

```text
Usa el subagente revisor para revisar la rama frente a la spec. Aplica solo los hallazgos de severidad alta
y vuelve a correr las pruebas.
```

**Prueba de fuego:** rompe a propósito una regla de negocio (p. ej., `<` por `<=`). Las pruebas **deben fallar**. Revierte el cambio.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| `\r: command not found` en un hook | Finales de línea de Windows: ver `docs/setup.md` |
| `jq: command not found` | Instala jq y reinicia la terminal |
| Los hooks no se ejecutan | Reinicia Claude Code y revisa `/hooks` |

## Hecho cuando

- [ ] `bash .claude/hooks/test-proteger-git.sh` pasa y el commit en `main` queda bloqueado.
- [ ] Cada escenario Gherkin de HU-001 tiene su test y todos pasan.
- [ ] La prueba de fuego hace fallar al menos un test.
- [ ] Cerraste con `/cerrar-tarea`.
