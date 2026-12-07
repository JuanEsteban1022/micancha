# Dominio · MiCancha

Usa solo términos del PRD. Si propones uno nuevo, márcalo con *(nuevo)*.

> Fuentes: `docs/prd.md`, `docs/historias/` y `specs/` (HU-001a y HU-001b). Los términos salen de ahí; los que propongo y no aparecen en esas fuentes van marcados con *(nuevo)*.

## Glosario (lenguaje ubicuo)
| Término | Definición | Ejemplo |
|---|---|---|
| Complejo | Negocio de alquiler de canchas de fútbol 5 con 1 a 3 canchas y un solo dueño | "Canchas El Potrero" |
| Dueño | Persona que administra el complejo, configura las canchas y atiende las reservas. Tiene la única cuenta del complejo | Hernán |
| Cliente | Persona que reserva una cancha, normalmente el capitán de un equipo. No tiene cuenta | Camilo, capitán de "Los Pibes" |
| Cancha | Espacio de juego del complejo, con nombre, horario y duración de turno propios | "Cancha 1" |
| Horario | Hora de apertura y hora de cierre de una cancha, iguales todos los días. Puede cruzar la medianoche | De 18:00 a 01:00 |
| Duración del turno | Minutos que dura cada turno de una cancha: 60 o 90 | 90 minutos |
| Turno | Bloque de tiempo reservable de una cancha, generado seguido desde la apertura según la duración | Cancha 2, jueves 10, de 17:30 a 19:00 |
| Jornada | Fecha operativa de una cancha. Agrupa toda la noche bajo la fecha de apertura, incluidos los turnos después de medianoche | El turno del viernes 11 a las 00:00 pertenece a la jornada del jueves 10 |
| Reserva | Turno apartado a nombre de un cliente. Está activa o cancelada | Cancha 1, jueves 10, 19:00, a nombre de Camilo |
| Origen | Por dónde entró la reserva: **link** (la hizo el cliente) o **manual** (la registró el dueño) | Origen "manual" para una reserva que llegó por WhatsApp |
| Link público | Página de reservas del complejo, sin cuenta. Muestra los turnos libres y los ocupados como "Ocupado", sin datos personales | Link que termina en `/canchas-el-potrero` |
| Ventana de reserva | Jornadas en las que el cliente puede reservar por el link: hoy y los 6 días siguientes. No aplica al dueño | Si hoy es sábado 5: del sábado 5 al viernes 11 |
| Agenda | Vista privada del dueño con las reservas por jornada y por semana, con navegación entre semanas | Agenda del jueves 10 |
| Doble reserva | Dos reservas activas que se solapan en la misma cancha. Es el problema que el producto elimina | Dos grupos que llegan a las 19:00 a la Cancha 1 |
| Solapamiento | Dos reservas de la misma cancha cuyos intervalos reales se cruzan, aunque empiecen a distinta hora | 19:00–20:30 se solapa con 20:00–21:00 |
| Cancelación | Paso de una reserva de activa a cancelada, hecho por el dueño con un motivo antes de que empiece el turno | Cancelada por "Lluvia" |
| Motivo | Texto obligatorio que explica una cancelación | "Falta de quórum", "Reserva falsa" |
| Autorización de datos | Consentimiento para tratar nombre y celular (Ley 1581 de 2012). Lo da el cliente en el link o lo confirma el dueño en una reserva manual | Casilla "El cliente autorizó el uso de sus datos por WhatsApp/teléfono" |
| Sesión | Acceso del dueño a la parte privada. Vence 14 días después del inicio de sesión | Sesión iniciada el sábado 5 a las 10:00 |
| Bloqueo | Suspensión de 15 minutos del inicio de sesión tras 5 intentos fallidos seguidos | Bloqueado hasta las 10:15 |
| Abono | Pago parcial que el cliente hace por transferencia, fuera de la plataforma. Registrarlo es un Should | 30 % por Nequi |

## Entidades y objetos de valor
| Nombre | Tipo (entidad / valor) | Atributos |
|---|---|---|
| Complejo | entidad | id, nombre, link público (fijo, derivado del nombre), canchas |
| Cuenta del dueño | entidad | id, complejo, correo, celular, contraseña (cifrada), intentos fallidos seguidos, bloqueado hasta |
| Sesión | entidad | id, cuenta del dueño, inicio, vencimiento (inicio + 14 días), cerrada |
| Cancha | entidad | id, nombre, horario, duración del turno, eliminada en (borrado lógico: conserva sus reservas pasadas) |
| Reserva | entidad | id, cancha, inicio real, fin real, jornada, cliente, origen, autorización de datos, estado (activa / cancelada), motivo de cancelación |
| Horario | valor | apertura y cierre (HH:MM en :00 o :30), cruza medianoche (sí/no). Apertura ≠ cierre; si cruza la medianoche, cierre ≤ 06:00 |
| Duración del turno | valor | minutos: 60 o 90 |
| Turno | valor | cancha, jornada, inicio real, fin real. Se calcula a partir del horario y la duración; no se guarda |
| Jornada | valor | fecha de apertura (America/Bogota) |
| Cliente | valor | nombre, apellido, celular, equipo (opcional) |
| Celular | valor | 10 dígitos que empiezan por 3 |
| Origen | valor | link / manual |
| Autorización de datos | valor | fecha y hora, quién la registró (el cliente en el link o el dueño en la reserva manual) |
| Motivo | valor | texto no vacío |

Todas las fechas y horas reales se guardan en hora de Colombia (America/Bogota). Los turnos se calculan, no se guardan: solo se guardan las reservas.

## Agregados
| Raíz | Contiene | Regla que protege |
|---|---|---|
| Complejo | Canchas (con su horario y duración del turno) | Máximo 3 canchas; nombres no vacíos y distintos; horario válido (:00/:30, apertura ≠ cierre, cierre ≤ 06:00 si cruza la medianoche); duración de 60 o 90; link fijo |
| Cuenta del dueño | Sesiones | Bloqueo de 15 minutos tras 5 intentos fallidos seguidos; la sesión vence a los 14 días del inicio; cerrar sesión la termina |
| Reserva | Cliente, autorización de datos, motivo | Datos obligatorios válidos; autorización presente; no reservar un turno que ya empezó; ventana de 7 jornadas si el origen es link; cancelar solo si está activa, con motivo y antes de que empiece |

**Reglas que cruzan agregados** (no las protege una sola raíz):
- **Sin solapamiento:** en una misma cancha no puede haber dos reservas activas que se solapen. Como involucra varias reservas, se garantiza con una restricción en la base de datos (PRD §7), no solo en el código de la raíz Reserva.
- **Eliminar una cancha:** el Complejo solo la elimina si no tiene reservas futuras activas. Hay que consultar las reservas antes de eliminar.
- **Cambiar el horario o la duración:** no modifica reservas existentes. Los turnos ofrecidos se calculan excluyendo los que se solapan con reservas activas.

## Eventos de dominio
En pasado: `AlgoOcurrido`.
- `SesionIniciada`
- `InicioDeSesionFallido`
- `CuentaBloqueada`
- `SesionCerrada`
- `CanchaRegistrada`
- `CanchaReconfigurada`: cambió el horario o la duración del turno.
- `CanchaRenombrada`
- `CanchaEliminada`
- `ReservaCreada`: incluye el origen (link / manual). Alimenta la métrica de adopción (PRD §4).
- `ReservaRechazadaPorSolapamiento` *(nuevo)*: alimenta el Should "Registro de intentos de choque" (PRD §5). No es necesario para el MVP.
- `ReservaCancelada`: incluye el motivo.

## Contextos delimitados
Uno solo: **reservas de canchas**. El acceso del dueño (cuenta, sesión y bloqueo) es un módulo de apoyo dentro del mismo contexto, no un contexto aparte. Separar contextos no aporta en un MVP de un solo complejo.
