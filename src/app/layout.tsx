import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist } from "next/font/google";
import "./globals.css";

// Títulos: condensada y fuerte, de estilo deportivo. Cuerpo: legible en el celular.
const titulos = Barlow_Condensed({
  variable: "--font-titulos",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const cuerpo = Geist({
  variable: "--font-cuerpo",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MiCancha",
  description: "Reserva tu cancha de fútbol 5 sin esperar respuesta por WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#0f5129",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titulos.variable} ${cuerpo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
