# HU-005 · Cancelar una reserva

**Como** dueño del complejo **quiero** cancelar una reserva, anotando el motivo, cuando el cliente me lo pide o cuando es una reserva falsa, **para** liberar la hora y poder alquilarla de nuevo.

| Campo | Valor |
|---|---|
| Prioridad | Must |
| Depende de | HU-001a, HU-001b |

## Notas
- Requiere sesión de dueño iniciada (HU-001a).
- Solo el dueño cancela. El cliente lo pide por fuera (WhatsApp o llamada).
- El motivo es obligatorio y libre (p. ej., "Lluvia", "Falta de quórum", "Reserva falsa"), máximo 100 caracteres; la pantalla ofrece sugerencias que llenan el campo (decidido con el usuario el 2026-12-07).
- El dueño cancela desde la agenda del día, en una pantalla de confirmación, y vuelve a esa agenda con el turno libre (decidido con el usuario el 2026-12-07).
- Se puede cancelar en cualquier momento antes de que empiece el turno. No hay límite de anticipación.
- La reserva cancelada no se borra: queda con su motivo y el turno vuelve a estar libre.
- La política de devolución del abono la maneja el dueño por fuera (ver §6 del PRD).

## Criterios de aceptación

```gherkin
Escenario: Cancelar a pedido del cliente
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán toca "Cancelar" en esa reserva en la agenda y la cancela con el motivo "Lluvia"
  Entonces vuelve a la agenda del sábado 5 de diciembre con el mensaje "Reserva cancelada: Cancha 1, sábado 5 de diciembre, 19:00"
  Y la reserva queda cancelada con el motivo "Lluvia" el sábado 5 de diciembre de 2026 a las 15:00
  Y el turno de las 19:00 en "Cancha 1" vuelve a aparecer libre en la agenda y en el link público

Escenario: Cancelar una reserva falsa
  Dado que hoy es sábado 5 de diciembre de 2026 a las 11:00
  Y que "Cancha 2" abre de 18:00 a 22:00 con turnos de 60 minutos
  Y que "Cancha 2" tiene reservado hoy el turno de las 20:00 a nombre de "Pepito", apellido "Pérez", celular "3000000000"
  Cuando Hernán cancela esa reserva con el motivo "Reserva falsa"
  Entonces la reserva queda cancelada con el motivo "Reserva falsa"
  Y el turno de las 20:00 en "Cancha 2" vuelve a aparecer libre en el link público

Escenario: Cancelar sin motivo
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelarla sin escribir un motivo
  Entonces se rechaza con el mensaje "Escribe el motivo de la cancelación"
  Y la reserva sigue activa

Escenario: Motivo demasiado largo
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelarla con un motivo de 101 caracteres
  Entonces se rechaza con el mensaje "El motivo puede tener máximo 100 caracteres"
  Y la reserva sigue activa

Escenario: Cancelar un turno que ya empezó
  Dado que hoy es sábado 5 de diciembre de 2026 a las 19:10
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que "Cancha 1" tiene reservado hoy el turno de las 19:00 a nombre de "Camilo", apellido "Rojas", celular "3001234567"
  Cuando Hernán intenta cancelar esa reserva con el motivo "Falta de quórum"
  Entonces se rechaza con el mensaje "No se puede cancelar un turno que ya empezó"
  Y la reserva sigue activa

Escenario: Cancelar una reserva que ya estaba cancelada
  Dado que hoy es sábado 5 de diciembre de 2026 a las 15:00
  Y que "Cancha 1" abre de 16:00 a 23:00 con turnos de 60 minutos
  Y que la reserva de "Camilo Rojas" en "Cancha 1" hoy a las 19:00 ya fue cancelada con el motivo "Lluvia"
  Cuando Hernán intenta cancelarla otra vez con el motivo "Falta de quórum"
  Entonces se rechaza con el mensaje "Esta reserva ya estaba cancelada"
  Y la reserva conserva el motivo "Lluvia"
```

## Revisión INVEST
- [x] Independiente · [x] Negociable · [x] Valiosa · [x] Estimable · [x] Pequeña · [x] Verificable
