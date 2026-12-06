# Arquitectura · MiCancha

Modelo C4 en Mermaid. Mantén el MVP: nada de lo que esté en "Fuera del MVP".

> Fuentes: `docs/prd.md`, `docs/dominio.md` y `docs/adr/0001-stack.md`.

## Nivel 1 · Contexto

```mermaid
flowchart LR
  cliente([Cliente<br/>capitán del equipo]) -->|ve horarios libres y reserva por el link público| sistema[MiCancha]
  dueno([Dueño del complejo]) -->|configura canchas, ve la agenda, registra y cancela reservas| sistema
  dueno -.->|comparte el link y conversa con clientes<br/>fuera del sistema| whatsapp[WhatsApp]
  cliente -.->|pide cancelaciones o reserva por chat<br/>fuera del sistema| whatsapp
```

Hay dos usuarios: el **cliente** usa el link público sin cuenta y el **dueño** usa la parte privada con su sesión.
MiCancha no se integra con ningún sistema externo en el MVP: no hay pagos en línea ni bot (PRD §6).
WhatsApp aparece con líneas punteadas porque sigue siendo el canal de conversación entre ellos, pero no se conecta con MiCancha.

## Nivel 2 · Contenedores

```mermaid
flowchart LR
  cliente([Cliente]) --> navegador[Navegador del celular<br/>HTML + React]
  dueno([Dueño]) --> navegador
  subgraph appnext[App Next.js en Vercel]
    web[Páginas públicas y privadas,<br/>Server Actions y casos de uso<br/>src/app]
    dominio[Módulo de dominio<br/>TypeScript puro<br/>src/dominio]
    web --> dominio
  end
  navegador -->|HTTPS| web
  web -->|Prisma| datos[(PostgreSQL en Neon<br/>restricción de exclusión<br/>sin solapamiento)]
```

- **App Next.js (Vercel):** es un solo contenedor. Sirve el link público y la parte privada, y ejecuta los casos de uso en el servidor (Server Actions o route handlers). Gestiona la sesión propia con una cookie `httpOnly` (ADR-0001).
- **Módulo de dominio (TypeScript puro):** va dentro de la app y no es un contenedor aparte, porque se despliega con ella. Contiene las reglas de turnos, jornadas, ventana de reserva, horario, reservas y cancelación (`docs/dominio.md`). No depende de Next.js ni de Prisma, y ESLint lo garantiza.
- **PostgreSQL (Neon):** guarda complejo, cuenta, sesiones, canchas y reservas en `timestamptz`. La restricción `EXCLUDE USING gist` impide reservas activas solapadas en la misma cancha, aunque lleguen al mismo tiempo (PRD §7).

## Decisiones transversales
- **Hora:** todo el cálculo de turnos, jornadas y "turno ya pasado" se hace en America/Bogota. El reloj se inyecta para poder fijarlo en los tests.
- **Dirección de dependencias:** la app depende del dominio, y el dominio no depende de nada. Prisma solo se usa en la capa de datos de la app.
- **Privacidad:** el link público nunca recibe nombre ni celular de otros clientes; el servidor solo le envía "Ocupado" (HU-003).
