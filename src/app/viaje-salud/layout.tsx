import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "El Viaje hacia la Salud Gratis | Aformativo University",
  description: "Recorre seis territorios y 22 paradas para comprender mejor tu salud, conocer tus capacidades y aprender a cuidar tu vida. Comienza gratuitamente con Aformativo University.",
  icons: { icon: "/aformativo-mark.svg" },
  openGraph: { title: "El Viaje hacia la Salud", description: "Seis territorios. 22 paradas. Una vida por descubrir.", type: "website" },
};

export default function JourneyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
