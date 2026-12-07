import { jornadaDeHoy } from "../src/dominio/reservas";
import { sumarDias } from "../src/dominio/agenda";

// Datos de la E2E. La contraseña es solo de la base de pruebas.
export const E2E = {
  complejo: "Canchas E2E",
  slug: "canchas-e2e",
  correo: "dueno-e2e@example.com",
  contrasena: "contraseña de prueba e2e",
  canchaDobleReserva: "Cancha 2",
};

/** Jornada de mañana en Colombia: sus turnos de la tarde siempre están en el futuro. */
export const manana = () => sumarDias(jornadaDeHoy(new Date()), 1);
