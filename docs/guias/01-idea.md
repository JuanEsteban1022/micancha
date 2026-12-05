# Fase 1 · Idea

> El agente no adivina lo que quieres construir: lo lee. Aquí escribes lo primero que va a leer.

**Entrada:** una idea (o un repo existente). **Salida:** `docs/ficha-idea.md`, `CLAUDE.md` y `CONTEXT.md` completos.

## Conceptos

| Concepto | En una línea |
|---|---|
| Agente | Un modelo que actúa en un bucle: lee, planea, usa herramientas, verifica y repite |
| CLAUDE.md | Instrucciones que el agente carga **siempre** al empezar en esta carpeta |
| Plan mode | El agente investiga y propone un plan sin tocar nada hasta que lo apruebes (`Shift + Tab`) |
| Ventana de contexto | Lo que el agente "tiene en mente". Si se llena, olvida: por eso escribimos las cosas en archivos |

## Pasos

### 1. Prepara la rama

```bash
./scripts/verificar-entorno.sh
./scripts/nueva-tarea.sh docs ficha-idea
claude
```

### 2. La ficha: deja que el agente te entreviste

```text
/iniciar-proyecto
```

O, si prefieres el prompt a mano:

```text
Actúa como product manager. Necesito la ficha de una página de mi producto.
Entrevístame con UNA pregunta a la vez: problema, usuario principal (concreto), cómo lo resuelven hoy
y qué les duele, propuesta en una frase, métrica de éxito y qué NO es el producto.
Si mi respuesta es vaga, repregunta. Al final escribe docs/ficha-idea.md usando plantillas/ficha-idea.md.
No inventes datos que no te di.
```

### 3. Pon a prueba la ficha

```text
Encuentra tres supuestos sin validar en docs/ficha-idea.md y agrégalos al final.
```

Léela en voz alta: si alguien de afuera no entiende el problema en 30 segundos, reescríbela.

### 4. Completa CLAUDE.md y CONTEXT.md

```text
Lee docs/ficha-idea.md y completa la sección "Producto" de CLAUDE.md. No cambies las otras secciones. Muéstrame el diff.
```

## Hecho cuando

```bash
grep -c "^## " docs/ficha-idea.md     # 6 o más secciones
```

- [ ] `docs/ficha-idea.md` responde las 6 preguntas con datos de **tu** producto.
- [ ] `CLAUDE.md` tiene el nombre y la frase del producto.
- [ ] `CONTEXT.md` tiene el estado actual al día.
- [ ] Cerraste con `/cerrar-tarea` (PR abierto o tarea cerrada en local).
