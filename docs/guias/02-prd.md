# Fase 2 · PRD, MVP e historias

> Un agente construye exactamente lo que le pides. El PRD es cómo le pides lo correcto.

**Entrada:** `docs/ficha-idea.md`. **Salida:** `docs/prd.md` + una historia por Must en `docs/historias/` con escenarios Gherkin.

## Conceptos

| Concepto | En una línea |
|---|---|
| PRD | Qué se construye, para quién y por qué |
| MVP | Lo mínimo que entrega valor real y se puede probar con usuarios |
| MoSCoW | Must, Should, Could y Won't (lo que **no** entra) |
| Historia de usuario | Como \<usuario\> quiero \<acción\> para \<beneficio\> |
| Gherkin | Dado / Cuando / Entonces: se lee como texto y se prueba como código |

## Pasos

```bash
./scripts/nueva-tarea.sh docs prd
```

### 1. Visión y usuarios (plan mode)

```text
Lee docs/ficha-idea.md y crea docs/prd.md con la estructura de plantillas/prd.md.
Llena las secciones 1 a 4 a partir de la ficha. Si falta información, pregúntame antes de inventar.
```

Los perfiles deben ser **personas concretas**, no categorías.

### 2. MVP: qué entra y qué no

```text
Lista todas las funcionalidades que se te ocurran (máximo 15) y clasifícalas con MoSCoW.
Regla: los Must deben cubrir el flujo principal de punta a punta y ser pocos (3 a 5).
Llena las secciones 5 y 6 del PRD. Lo que sea Won't va a "Fuera del MVP" con una línea de por qué.
```

Si hay más de 5 Must, pide ayuda para recortar.

### 3. Historias de usuario

```text
Por cada Must crea docs/historias/HU-00N-<slug>.md usando plantillas/historia.md.
Revisa cada una con INVEST y dime cuál no lo cumple.
```

### 4. Criterios de aceptación en Gherkin

```text
Agrega a cada historia escenarios Gherkin: mínimo uno feliz y uno de error.
Usa datos concretos (fechas, horas, nombres, montos), no "un valor válido".
```

### 5. Revisión crítica

```text
Revisa docs/prd.md y las historias como un tech lead escéptico. Lista contradicciones,
huecos y criterios que no se pueden probar.
```

Resuelve cada hallazgo o anótalo como "Fuera del MVP".

## Problemas comunes

| Síntoma | Solución |
|---|---|
| El agente inventa funcionalidades | "Solo lo que está en la ficha o lo que yo te diga. Pregunta si falta algo" |
| Historias demasiado grandes ("gestionar X") | Pide que la parta por acción del usuario: crear, cancelar, ver |
| Escenarios vagos | Exige valores concretos: serán los datos de prueba |

## Hecho cuando

```bash
grep -c "^## " docs/prd.md                  # 7 secciones
grep -L "Escenario" docs/historias/*.md     # no debe listar nada
```

- [ ] `docs/prd.md` tiene las 7 secciones y "Fuera del MVP" no está vacía.
- [ ] Cada Must tiene su historia en `docs/historias/`.
- [ ] Cada historia tiene al menos un escenario feliz y uno de error.
