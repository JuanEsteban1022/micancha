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
| Dobles reservas en el complejo piloto | 0 en los primeros 3 meses de uso | Registro del sistema más los incidentes que reporte el dueño (dos grupos que llegan a la misma hora). Los incidentes se recogen en una revisión semanal con el dueño, se compara cada uno con la agenda y a los 3 meses se hace el balance. El sistema bloquea la hora por diseño, así que las dobles reservas reales ocurren fuera de él y solo se ven con el reporte del dueño |
| Adopción del link por los clientes | Al menos el 70 % de las reservas del piloto entra por el link al tercer mes | Origen de cada reserva en el sistema: "link" (HU-002) o "manual" (HU-004) |

## 5. Alcance del MVP
Clasificación MoSCoW. El MVP son solo los **Must** (idealmente 3 a 5) y debe cubrir el flujo principal de punta a punta.

| Funcionalidad | Prioridad | Historia |
|---|---|---|
| El dueño inicia sesión (correo o celular más contraseña, sesión de 14 días), ve su link público y configura por cancha el horario de apertura y la duración del turno | Must | HU-001a (iniciar sesión), HU-001b (configurar canchas) |
| El cliente ve los horarios libres por cancha y día en un link público y reserva una hora libre con su nombre y teléfono, sin crear cuenta y aceptando la autorización de tratamiento de datos (con aviso de privacidad visible); esa hora queda bloqueada para los demás | Must | HU-002 |
| El dueño ve la agenda del día y de la semana (con navegación entre semanas) con todas las reservas | Must | HU-003 |
| El dueño registra a mano una reserva que le llegó por WhatsApp o por llamada | Must | HU-004 |
| El dueño cancela una reserva con motivo (a pedido del cliente o por ser falsa) y la hora vuelve a quedar libre | Must | HU-005 |
| El dueño marca en la reserva que recibió el abono por transferencia | Should | — |
| Registro de reservas y de intentos de choque de horario, para medir la métrica | Should | — |
| El dueño marca que un cliente no llegó | Could | — |
| El dueño bloquea horas por mantenimiento o lluvia | Could | — |
| Botón para compartir el link de reservas por WhatsApp | Could | — |
| Horario distinto por día de la semana (p. ej., fin de semana o días cerrados) | Could | — |

Flujo principal que cubren los Must: el dueño configura sus canchas → el cliente (o el dueño, a mano) reserva una hora libre → el dueño hace el seguimiento en su agenda → el dueño cancela si el cliente lo pide. Los Should y Could no entran en el MVP; quedan como siguientes candidatos.

## 6. Fuera del MVP
- **Pagos o anticipos en línea:** MiCancha no es una plataforma de pagos. El abono sigue por transferencia (Nequi/Daviplata) fuera de la plataforma; registrarlo es un Should.
- **Bot o mensajería dentro de la app:** no es una herramienta de mensajería. El dueño sigue hablando con sus clientes por WhatsApp.
- **Torneos y ligas:** fuera del problema que resuelve el producto, que es la doble reserva.
- **Cancelación por el propio cliente, sin pasar por el dueño:** la ficha define que el dueño atiende las cancelaciones.
- **Autorregistro del dueño:** en el piloto hay un solo complejo; su cuenta se crea por fuera.
- **Recuperación de contraseña:** en el piloto se restablece a mano.

## 7. Supuestos y riesgos
| Supuesto o riesgo | Impacto | Cómo validarlo o mitigarlo |
|---|---|---|
| **Riesgo técnico:** dos reservas simultáneas o solapadas en la misma cancha se confirman las dos | Alto: rompe la promesa del producto | Restricción en la base de datos que impida reservas activas solapadas en la misma cancha (no solo misma hora de inicio, porque pueden convivir turnos de 60 y 90 minutos), y escenario Gherkin de error en HU-002 y HU-004 |
| El dueño mantiene el cuaderno o confirma por WhatsApp sin cargar la reserva (dos agendas) | Alto: vuelven las dobles reservas | Se revisa cada semana en el piloto: cada incidente reportado se compara con la agenda |
| **Observación de usabilidad del piloto:** registrar una reserva a mano (HU-004) es notablemente más rápido que anotarla en el cuaderno | Alto: si es más lento, el dueño vuelve al cuaderno | Observar al dueño y preguntarle en la revisión semanal. Es una meta cualitativa, no un criterio de aceptación |
| Los clientes aceptan abrir un link y reservar solos | Alto: si no, el dueño carga todo a mano | Métrica de adopción de §4: al menos el 70 % de las reservas entra por el link al tercer mes |
| Sesión del dueño abierta 14 días en un celular compartido | Bajo: otra persona podría ver los datos de los clientes | Duración acotada a 14 días desde el inicio de sesión, opción de cerrar sesión y bloqueo tras 5 intentos fallidos (HU-001a) |
| Reservas falsas o malintencionadas, porque no hay registro | Medio: bloquean horas pico | El dueño las ve (HU-003) y las cancela (HU-005). Si se repite, limitar por teléfono (fuera del MVP) |
| Tratamiento de datos personales (nombre y teléfono) | Medio: legal (Ley 1581 de 2012, Habeas Data) | Autorización explícita al reservar y aviso de privacidad visible, dentro de HU-002 |
| Sin abono en la plataforma, los clientes que no llegan no bajan | Medio: la cancha sigue quedando vacía | Fuera del MVP. Medirlo con los Should y Could (registrar abono, marcar que no llegó) antes de decidir |
| Las cifras de §2 son estimaciones modeladas, no datos reales | Medio: la línea base puede estar mal | El piloto mide la cifra real de dobles reservas y de clientes que no llegan |
| Desfase del abono entre el chat y el estado del turno | Bajo en el MVP | Should: el dueño marca el abono recibido en la reserva |
