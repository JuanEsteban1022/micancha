# HU-00N · _(Título con verbo: "Reservar un turno")_

**Como** _(usuario)_ **quiero** _(acción)_ **para** _(beneficio)_.

| Campo | Valor |
|---|---|
| Prioridad | Must / Should / Could |
| Depende de | _(HU-00X o "ninguna")_ |

## Notas
- _(Reglas de negocio que ya se conocen.)_

## Criterios de aceptación

Mínimo un escenario feliz y uno de error. Datos concretos (fechas, horas, nombres), nunca "un valor válido": serán los datos de prueba.

```gherkin
Escenario: _(camino feliz)_
  Dado que _(contexto con datos concretos)_
  Cuando _(acción)_
  Entonces _(resultado observable)_

Escenario: _(error)_
  Dado que _(contexto)_
  Cuando _(acción inválida)_
  Entonces _(se rechaza con el mensaje "…")_
```

## Revisión INVEST
- [ ] Independiente · [ ] Negociable · [ ] Valiosa · [ ] Estimable · [ ] Pequeña · [ ] Verificable
