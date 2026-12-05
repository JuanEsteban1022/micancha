# Fase 3 · Spec, dominio, arquitectura y stack

> Si el agente no sabe dónde va cada cosa, la pone en cualquier parte. La arquitectura escrita es su mapa.

**Entrada:** PRD e historias. **Salida:** spec de la primera historia, dominio, C4, ADR del stack y esqueleto que compila.

## Conceptos

| Concepto | En una línea |
|---|---|
| Spec viva | Especificación técnica de una historia; cambia **en el mismo PR** que el código |
| Lenguaje ubicuo (DDD) | Las mismas palabras en el negocio, la spec y el código |
| Agregado | Grupo que se guarda y valida junto, con una raíz que protege sus reglas |
| C4 | Arquitectura en niveles: Contexto → Contenedores → Componentes → Código |
| ADR | Registro corto de una decisión: contexto, decisión, alternativas y consecuencias |

## Pasos

```bash
./scripts/nueva-tarea.sh docs spec-arquitectura
```

### 1. Spec de la primera historia (plan mode)

Elige la historia que da algo de punta a punta más rápido.

```text
Lee docs/prd.md y docs/historias/HU-001-*.md. Escribe specs/HU-001/spec.md usando plantillas/spec.md.
Copia los Gherkin sin reescribirlos. Cada error del contrato necesita su mensaje exacto.
No escribas código. Si una regla no sale del PRD o la historia, ponla en Preguntas abiertas.
```

### 2. Dominio

```text
A partir del PRD, las historias y la spec, escribe docs/dominio.md usando plantillas/dominio.md.
Usa solo términos del PRD; si propones uno nuevo, márcalo.
```

### 3. Stack: decide y registra

```text
Propón 2 o 3 stacks para este MVP según el tipo de producto (web, móvil, API, CLI), mi experiencia
y el despliegue más simple posible. Compáralos en una tabla. No elijas por mí.
```

Cuando decidas:

```text
Crea docs/adr/0001-stack.md usando plantillas/adr.md con la decisión <stack>, al menos 2 alternativas
y sus consecuencias. Luego completa "Stack y comandos" en CLAUDE.md y "Stack" en CONTEXT.md.
```

### 4. Arquitectura C4

```text
Escribe docs/arquitectura.md usando plantillas/arquitectura.md, con los niveles 1 y 2 en Mermaid
adaptados al stack del ADR. Nada de lo que esté en "Fuera del MVP".
```

### 5. Esqueleto

```text
Crea el esqueleto del proyecto con el generador oficial del stack (si no admite una carpeta con archivos,
créalo en una carpeta temporal al lado y copia el contenido). Combina su .gitignore con el existente,
no lo reemplaces. Deja el dominio separado del framework. Completa la sección "Código" de CLAUDE.md.
Comprueba que compila y arranca.
```

Si el generador trae un `AGENTS.md` o instrucciones para agentes, enlázalo desde `CLAUDE.md`.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| El diagrama Mermaid no se dibuja | El bloque debe empezar con ` ```mermaid ` y los ids de nodos sin tildes |
| El agente diseña microservicios para un MVP | Recuérdale el alcance del PRD y pide la versión más simple que cumpla |

## Hecho cuando

- [ ] `specs/HU-001/spec.md` tiene las 6 secciones y errores con mensaje exacto.
- [ ] `docs/dominio.md` tiene glosario, agregados y eventos.
- [ ] `docs/arquitectura.md` tiene los niveles 1 y 2 en Mermaid.
- [ ] `docs/adr/0001-stack.md` existe y `CLAUDE.md` tiene los comandos del stack.
- [ ] El comando de compilación de `CLAUDE.md` termina sin errores.
