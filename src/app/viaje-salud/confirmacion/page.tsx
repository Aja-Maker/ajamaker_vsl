import Link from "next/link";
import PurchasePixel from "./purchase-pixel";

export default function ConfirmationPage() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f7f5ee] px-5 py-16 text-[#173e36]"><PurchasePixel /><section className="max-w-xl text-center"><p className="text-xs font-bold uppercase tracking-[.25em] text-[#9a773d]">El Viaje hacia la Salud · VIP</p><h1 className="mt-4 font-serif text-4xl">Tu viaje está en marcha</h1><p className="mt-6 leading-relaxed text-[#4b6258]">Estamos confirmando tu pago con ONVO. Cuando quede confirmado, recibirás un correo con los detalles del viaje y los siguientes pasos. Revisa también tu carpeta de spam.</p><p className="mt-4 text-sm text-[#4b6258]">Esta pantalla por sí sola no confirma el pago. Si necesitas ayuda, escribe a <a href="mailto:manager@ajamaker.com" className="underline">manager@ajamaker.com</a>.</p><Link href="/viaje-salud" className="mt-8 inline-block rounded-full bg-[#173e36] px-7 py-4 font-semibold text-white">Volver al viaje</Link></section></main>;
}
