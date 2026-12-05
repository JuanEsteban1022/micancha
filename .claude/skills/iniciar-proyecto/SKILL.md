---
name: iniciar-proyecto
description: Adapta la plantilla a un producto concreto. Si el repositorio está vacío, entrevista al usuario y escribe la ficha de la idea; si ya tiene código, lo analiza. En ambos casos completa CLAUDE.md y CONTEXT.md.
disable-model-invocation: true
---

# Iniciar proyecto

Cada **⏸** es un punto de parada: muestra el resultado y espera un "ok". No inventes datos: lo que no sepas, pregúntalo.

## 1. Diagnóstico
- ¿Hay código del producto fuera de `docs/`, `specs/`, `plantillas/`, `scripts/` y `.claude/`? (busca `package.json`, `pyproject.toml`, `go.mod`, `pubspec.yaml`, `src/`, etc.)
- ¿Existen ya `docs/ficha-idea.md`, `docs/prd.md`, `specs/` o `docs/adr/`?
- Rama actual: si es `main`, sugiere `./scripts/nueva-tarea.sh docs iniciar-proyecto` antes de escribir nada.
- Resume en 3 líneas qué encontraste y cuál de los dos caminos sigues. **⏸**

## 2a. Proyecto nuevo: la ficha de la idea
Actúa como product manager. Entrevista al usuario con **una pregunta a la vez**, en este orden:
1. ¿Qué problema resuelve?
2. ¿Para quién? (usuario principal, concreto: "dueña de una peluquería con 2 empleadas", no "pymes")
3. ¿Cómo lo resuelven hoy y qué les duele de eso?
4. ¿Qué propones? (una frase)
5. ¿Cómo sabremos que funciona? (una métrica)
6. ¿Qué NO es este producto?

Si una respuesta es vaga, repregunta. Escribe `docs/ficha-idea.md` desde `plantillas/ficha-idea.md`. Al final, lista tres supuestos sin validar. **⏸**

## 2b. Proyecto existente: análisis
- Identifica stack, comandos (instalar, pruebas, lint, compilar, levantar), estructura de carpetas y convenciones.
- Lee el README y la documentación que haya. Pregunta al usuario el problema, el usuario principal y lo que NO es el producto.
- Propón desde qué fase arrancar (normalmente la 2 si no hay PRD, o la 4 si ya hay requisitos claros). **⏸**

## 3. Completar `CLAUDE.md`
- Sección **Producto**: nombre y frase.
- Sección **Stack y comandos**: solo si ya se conocen (en un proyecto nuevo se deciden en la fase 3; déjalos con el marcador).
- Sección **Código**: solo en un proyecto existente.
- No cambies las secciones "Cómo trabajamos", "Git" ni "Idioma" salvo que el usuario lo pida. Muestra el diff. **⏸**

## 4. Completar `CONTEXT.md`
- Estado actual: producto, fase, tarea en curso, fecha de hoy y siguiente paso.
- Marca las fases que ya estén cubiertas por lo que existe.
- Muestra el diff. **⏸**

## 5. Cierre
- Commit: `docs: iniciar proyecto <nombre>`.
- Indica la guía de la siguiente fase en `docs/guias/` y sugiere `/cerrar-tarea` para abrir el PR.
