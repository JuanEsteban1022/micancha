# PRD · MiCancha

## 1. Visión
Que reservar una cancha de fútbol 5 sea tan simple como abrir un link, sin esperar respuesta por WhatsApp.

## 2. Problema
Los complejos pequeños de canchas de fútbol 5 coordinan las reservas por WhatsApp y las anotan a mano en un cuaderno o agenda de papel. Como el chat y la agenda no están conectados, el dueño olvida anotar una reserva o la anota a la hora equivocada, y termina confirmando la misma cancha a dos clientes para la misma hora. Además, pasa el día contestando "¿tienes cancha a las 8?", y parte de los clientes que confirman no llegan.

**Evidencia.** Estimación modelada sobre el total de reservas mensuales agendadas en esquemas de gestión manual por WhatsApp en canchas de fútbol 5 en Colombia. Es una cifra de referencia no auditada ni asociada a un complejo real específico: en Colombia no existe una métrica pública consolidada sobre dobles reservas ni sobre clientes que no llegan.

| Situación | Frecuencia | Costo |
|---|---|---|
| Dobles reservas | 3 %–6 % de las reservas mensuales agendadas (6 % en escenarios de mayor fricción o franjas pico) | Devolución de abonos, horas regaladas en compensación y pérdida de venta en tienda o bar: $40.000–$60.000 COP por grupo que se va molesto |
| Reservas sin abono ("de palabra" por chat) que se caen con menos de 3 h de anticipación o no llegan | 12 %–20 % de los turnos agendados | La hora no se alcanza a revender. Es lo más común en complejos de barrio y ciudades intermedias, donde prima la confianza con el capitán |
| Reservas con abono parcial (30 %–50 % por transferencia Nequi/Daviplata) que se caen | 4 %–8 % | Principalmente por lluvias fuertes, falta de quórum de última hora o imprevistos laborales |

## 3. Usuarios
Máximo 2 perfiles, con nombre, objetivo y dolor. Los nombres son ficticios.

| Perfil | Objetivo | Dolor |
|---|---|---|
| **Hernán**, dueño de un complejo pequeño (1–3 canchas de fútbol 5) que atiende solo las reservas por WhatsApp desde su celular | Llenar sus canchas sin confirmar dos veces la misma hora y sin pasar el día respondiendo mensajes | Anota en un cuaderno lo que confirma por chat, se equivoca u olvida anotar, y termina con dobles reservas que le cuestan devoluciones, horas regaladas y ventas perdidas en la tienda o el bar |
| **Camilo**, capitán de un equipo que organiza el partido y reserva la cancha | Asegurar una hora de cancha para su equipo sin esperar respuesta | Tiene que escribir y esperar a que el dueño conteste para saber si hay cancha, y a veces llega y la encuentra ocupada por otro grupo |

## 4. Métricas de éxito
| Métrica | Valor objetivo | Cómo se mide |
|---|---|---|
| Dobles reservas en el complejo piloto | 0 en los primeros 3 meses de uso | Registro del sistema: cada reserva y cualquier choque de horario quedan registrados, y se revisa el registro a los 3 meses |

## 5. Alcance del MVP
Clasificación MoSCoW. El MVP son solo los **Must** (idealmente 3 a 5) y debe cubrir el flujo principal de punta a punta.

| Funcionalidad | Prioridad | Historia |
|---|---|---|
| El dueño configura sus canchas, horario de apertura y duración del turno | Must | HU-001 |
| El cliente ve los horarios libres por cancha y día en un link público y reserva una hora libre con su nombre y teléfono; esa hora queda bloqueada para los demás | Must | HU-002 |
| El dueño ve la agenda del día y de la semana con todas las reservas | Must | HU-003 |
| El dueño registra a mano una reserva que le llegó por WhatsApp o por llamada | Must | HU-004 |
| El dueño cancela una reserva a pedido del cliente y la hora vuelve a quedar libre | Must | HU-005 |
| El dueño marca en la reserva que recibió el abono por transferencia | Should | — |
| Registro de reservas y de intentos de choque de horario, para medir la métrica | Should | — |
| El dueño marca que un cliente no llegó | Could | — |
| El dueño bloquea horas por mantenimiento o lluvia | Could | — |
| Botón para compartir el link de reservas por WhatsApp | Could | — |

Flujo principal que cubren los Must: el dueño configura sus canchas → el cliente (o el dueño, a mano) reserva una hora libre → el dueño hace el seguimiento en su agenda → el dueño cancela si el cliente lo pide. Los Should y Could no entran en el MVP; quedan como siguientes candidatos.

## 6. Fuera del MVP
- **Pagos o anticipos en línea:** MiCancha no es una plataforma de pagos. El abono sigue por transferencia (Nequi/Daviplata) fuera de la plataforma; registrarlo es un Should.
- **Bot o mensajería dentro de la app:** no es una herramienta de mensajería. El dueño sigue hablando con sus clientes por WhatsApp.
- **Torneos y ligas:** fuera del problema que resuelve el producto, que es la doble reserva.
- **Cancelación por el propio cliente, sin pasar por el dueño:** la ficha define que el dueño atiende las cancelaciones.

## 7. Supuestos y riesgos
| Supuesto o riesgo | Impacto | Cómo validarlo o mitigarlo |
|---|---|---|
