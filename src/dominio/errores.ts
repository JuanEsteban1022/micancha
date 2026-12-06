// Error de una regla de negocio. El mensaje es el texto exacto de la spec: los tests lo comparan.
export class ErrorDeDominio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorDeDominio";
  }
}
