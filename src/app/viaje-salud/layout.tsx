import type { Metadata } from "next";
import Script from "next/script";
import "../globals.css";

export const metadata: Metadata = {
  title: "El Viaje hacia la Salud Gratis | Aformativo University",
  description: "Recorre seis territorios y 22 paradas para comprender mejor tu salud, conocer tus capacidades y aprender a cuidar tu vida. Comienza gratuitamente con Aformativo University.",
  icons: { icon: "/aformativo-mark.svg" },
  openGraph: { title: "El Viaje hacia la Salud", description: "Seis territorios. 22 paradas. Una vida por descubrir.", type: "website" },
};

export default function JourneyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const pixelId = process.env.FACEBOOK_PIXEL_ID;
  return (
    <html lang="es">
      <body>
        {pixelId && /^\d+$/.test(pixelId) && <Script id="meta-pixel-viaje" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(pixelId)});fbq('track','PageView');` }} />}
        {children}
      </body>
    </html>
  );
}
