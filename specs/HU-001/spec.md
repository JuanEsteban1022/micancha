# Spec · HU-001 Entrar como dueño y configurar canchas

> Spec viva: cambia **en el mismo PR** que el código. Va en `specs/HU-001/spec.md`.
> Fuentes: `docs/historias/HU-001-configurar-canchas.md` y `docs/prd.md`.

## 1. Contexto
El dueño entra con su cuenta única y configura, por cancha, el horario de apertura y la duración del turno.
Así el link público muestra los turnos reales que puede alquilar, y solo él ve los datos de las reservas.
Es la base de HU-002 a HU-005: sin canchas configuradas no hay turnos que reservar, y sin sesión no hay parte privada.

## 2. Criterios de aceptación
Copiados de la historia sin cambios.

```gherkin
Escenario: Iniciar sesión como dueño
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando inicia sesión con su correo y su contraseña correcta
  Entonces entra a la configuración de su complejo
  Y la sesión sigue abierta si vuelve a abrir el navegador dentro de los 14 días siguientes

Escenario: Sesión vencida
  Dado que Hernán inició sesión el sábado 5 de diciembre de 2026 a las 10:00
  Cuando abre la agenda el domingo 20 de diciembre de 2026
  Entonces se le pide iniciar sesión de nuevo

Escenario: Contraseña incorrecta
  Dado que Hernán tiene una cuenta con el correo "hernan@ejemplo.com"
  Cuando intenta iniciar sesión con una contraseña incorrecta
  Entonces se rechaza con el mensaje "Correo, celular o contraseña incorrectos"

Escenario: Entrar a la parte privada sin sesión
  Dado que nadie ha iniciado sesión en el navegador
  Cuando alguien abre la agenda del complejo
  Entonces se le pide iniciar sesión
  Y no ve ninguna reserva

Escenario: Ver el link público del complejo
  Dado que Hernán inició sesión y su complejo se llama "Canchas El Potrero"
  Cuando abre la configuración
  Entonces ve el link público de reservas de "Canchas El Potrero" listo para copiar

Escenario: Configurar turnos de 60 minutos
  Dado que Hernán registra "Cancha 1" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 60 minutos y guarda
  Entonces los turnos de "Cancha 1" son 16:00, 17:00, 18:00, 19:00, 20:00, 21:00 y 22:00, todos los días

Escenario: Turno que no cabe antes del cierre
  Dado que Hernán registra "Cancha 2" con horario de 16:00 a 23:00
  Cuando elige una duración de turno de 90 minutos y guarda
  Entonces los turnos de "Cancha 2" son 16:00, 17:30, 19:00 y 20:30
  Y no se ofrece un turno a las 22:00 porque terminaría a las 23:30

Escenario: Cada cancha con su propia configuración
  Dado que "Cancha 1" tiene turnos de 60 minutos y "Cancha 2" tiene turnos de 90 minutos
  Cuando un cliente abre el link público
  Entonces ve "Cancha 1" con turnos de 60 minutos y "Cancha 2" con turnos de 90 minutos

Escenario: Cambiar la duración sin afectar reservas existentes
  Dado que "Cancha 1" tiene turnos de 60 minutos de 16:00 a 23:00
  Y que hay una reserva el jueves 10 de diciembre de 19:00 a 20:00 a nombre de "Camilo"
  Cuando Hernán cambia la duración del turno de "Cancha 1" a 90 minutos y guarda
  Entonces la reserva de "Camilo" sigue de 19:00 a 20:00
  Y el jueves 10 de diciembre se ofrecen los turnos de 16:00, 17:30 y 20:30
  Y no se ofrece el turno de 19:00 porque se solapa con la reserva de "Camilo"

Escenario: Horario de cierre anterior a la apertura
  Dado que Hernán registra "Cancha 1"
  Cuando indica un horario de 23:00 a 16:00 y guarda
  Entonces se rechaza con el mensaje "La hora de cierre debe ser posterior a la hora de apertura"

Escenario: Más de 3 canchas
  Dado que Hernán ya registró "Cancha 1", "Cancha 2" y "Cancha 3"
  Cuando intenta registrar "Cancha 4"
  Entonces se rechaza con el mensaje "Puedes registrar máximo 3 canchas"
```

## 3. Reglas de negocio
- **R1.** Hay una sola cuenta de dueño por complejo, con correo o celular más contraseña. No hay roles. _(Historia, notas; PRD §5)_
- **R2.** La cuenta del piloto se crea por fuera: no hay autorregistro ni recuperación de contraseña. _(Historia, notas; PRD §6)_
- **R3.** La sesión dura 14 días. Al vencer, se pide iniciar sesión de nuevo. _(Historia, notas y escenario "Sesión vencida"; PRD §5)_
- **R4.** La parte privada (configuración, agenda, registro y cancelación de reservas) exige sesión iniciada. El link de reservas es público. _(Historia, notas y escenario "Entrar a la parte privada sin sesión")_
- **R5.** En la configuración, el dueño ve el link público de su complejo, listo para copiar. _(Historia, notas y escenario "Ver el link público del complejo")_
- **R6.** Un complejo tiene de 1 a 3 canchas, cada una con un nombre. _(Historia, notas y escenario "Más de 3 canchas")_
- **R7.** Cada cancha tiene su propia hora de apertura, hora de cierre y duración del turno, que es de 60 o 90 minutos. _(Historia, notas y escenario "Cada cancha con su propia configuración")_
- **R8.** La hora de cierre es posterior a la hora de apertura. _(Escenario "Horario de cierre anterior a la apertura")_
- **R9.** El horario es el mismo todos los días de la semana. _(Historia, notas; PRD §5, Could)_
- **R10.** Los turnos se generan seguidos desde la hora de apertura. No se ofrece un turno que termine después del cierre. _(Historia, notas y escenario "Turno que no cabe antes del cierre")_
- **R11.** Cambiar la duración o el horario no es retroactivo: las reservas existentes mantienen su horario y duración, y solo se ofrecen los turnos futuros que no se solapan con reservas activas. _(Historia, notas y escenario "Cambiar la duración sin afectar reservas existentes")_
- **R12.** Todas las horas son de Colombia (America/Bogota). _(Historia, notas)_

## 4. Contrato

**Iniciar sesión**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| identificador | texto | Sí | Correo o celular de la cuenta del dueño (formato del celular: pregunta abierta 7) |
| contraseña | texto | Sí | Debe coincidir con la de la cuenta |

| Salida | Tipo | Descripción |
|---|---|---|
| sesión | sesión del dueño | Da acceso a la parte privada. Vence a los 14 días (R3) |

**Configurar cancha**

| Entrada | Tipo | Obligatoria | Validación |
|---|---|---|---|
| nombre | texto | Sí | Máximo 3 canchas por complejo (R6) |
| apertura | hora (HH:MM) | Sí | Anterior al cierre (R8) |
| cierre | hora (HH:MM) | Sí | Posterior a la apertura (R8) |
| duración del turno | entero (minutos) | Sí | 60 o 90 (R7) |

| Salida | Tipo | Descripción |
|---|---|---|
| turnos de la cancha | lista de (inicio, fin) | Turnos seguidos desde la apertura que terminan antes o justo al cierre, sin solapar reservas activas (R10, R11). Iguales todos los días (R9) |
| link público | URL | Link de reservas del complejo, visible en la configuración (R5) |

| Error | Cuándo | Mensaje exacto |
|---|---|---|
| Credenciales incorrectas | El identificador o la contraseña no coinciden con la cuenta | "Correo, celular o contraseña incorrectos" |
| Horario inválido | La hora de cierre no es posterior a la de apertura | "La hora de cierre debe ser posterior a la hora de apertura" |
| Límite de canchas | Se intenta registrar una cuarta cancha | "Puedes registrar máximo 3 canchas" |

Sin sesión o con la sesión vencida, la parte privada no muestra datos y se pide iniciar sesión. No es un error con mensaje: los Gherkin no definen ningún texto (ver pregunta abierta 5).

## 5. Fuera de alcance
- Autorregistro del dueño y recuperación de contraseña (PRD §6).
- Roles o varios usuarios por complejo.
- Horario distinto por día de la semana (Could en PRD §5).
- Crear reservas (HU-002, HU-004), ver la agenda (HU-003) y cancelar (HU-005). Esta historia solo garantiza que esas pantallas exigen sesión (R4).

## 6. Preguntas abiertas
Reglas que no salen del PRD ni de la historia. No se implementan hasta tener respuesta.

1. **Mensajes exactos de validaciones sin Gherkin:** nombre de cancha vacío, nombre de cancha repetido, duración distinta de 60 o 90, hora con formato inválido y contraseña vacía.
2. **Horario que cruza la medianoche** (p. ej., de 18:00 a 01:00): ¿se permite? Hoy R8 lo rechaza.
3. **Granularidad de las horas:** ¿se aceptan horas con minutos (16:30) o solo en punto?
4. **Conteo de los 14 días de sesión:** ¿desde el inicio de sesión o desde la última actividad?
5. **Aviso al pedir iniciar sesión:** ¿se muestra un mensaje cuando no hay sesión o cuando venció? ¿Cuál?
6. **Intentos fallidos:** ¿hay bloqueo tras varios intentos fallidos de inicio de sesión?
7. **Formato del celular del dueño:** ¿el mismo que el de los clientes (10 dígitos, empieza por 3)?
8. **Nombre del complejo y formato del link público:** ¿de dónde sale el nombre ("Canchas El Potrero") y cómo es el link?
9. **Renombrar o eliminar una cancha:** ¿se puede? ¿Qué pasa si tiene reservas futuras?
10. **Cerrar sesión:** ¿existe? La historia no lo menciona.
11. **Complejo sin canchas:** antes de registrar la primera cancha, ¿qué muestra el link público?
