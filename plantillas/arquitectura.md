# Arquitectura · _(nombre)_

Modelo C4 en Mermaid. Mantén el MVP: nada de lo que esté en "Fuera del MVP".

## Nivel 1 · Contexto

```mermaid
flowchart LR
  usuario([Usuario principal]) -->|usa| sistema[Producto]
  sistema --> externo[(Sistema externo)]
```

_(3 líneas: quién usa el sistema y con qué sistemas externos habla.)_

## Nivel 2 · Contenedores

```mermaid
flowchart LR
  usuario([Usuario]) --> cliente[Cliente<br/>web, móvil o CLI]
  cliente --> api[API / backend]
  api --> dominio[Dominio]
  api --> datos[(Almacenamiento)]
```

_(3 líneas: qué hace cada contenedor y con qué tecnología, según el ADR del stack.)_
