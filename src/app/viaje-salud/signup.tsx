"use client";

import { useState, type FormEvent } from "react";
import { isValidPhoneNumber } from "react-phone-number-input";
import { PhoneInput } from "@/components/phone-input";

export default function JourneySignup() {
  const [whatsapp, setWhatsapp] = useState("");
  const [status, setStatus] = useState<"idle"|"loading"|"success"|"error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidPhoneNumber(whatsapp)) { setStatus("error"); setErrorMessage("Ingresa un número de WhatsApp válido con código de país."); return; }
    setStatus("loading");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/viaje-salud/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), whatsapp }) });
      if (!response.ok) { const result = await response.json().catch(()=>null); throw new Error(typeof result?.error === "string" ? result.error : "No pudimos completar tu registro. Inténtalo de nuevo."); }
      setStatus("success");
    } catch (error) { setErrorMessage(error instanceof Error ? error.message : "No pudimos completar tu registro."); setStatus("error"); }
  }

  if (status === "success") return <div role="status" className="mt-8 rounded-2xl bg-white p-8 text-[#173e36]"><h3 className="font-serif text-3xl">¡Ya eres parte del viaje!</h3><p className="mt-3">Qué alegría que hayas decidido emprender esta experiencia. Revisa tu correo para ver la confirmación y preparar tu viaje.</p><p className="mt-4 font-semibold">Nos vemos en la primera parada.</p></div>;

  return <form onSubmit={submit} className="mt-8 grid gap-5 rounded-2xl bg-white p-6 text-left text-[#243a35] shadow-xl sm:p-8">
    <label className="text-sm font-semibold" htmlFor="journey-name">Nombre completo<input id="journey-name" required name="name" autoComplete="name" maxLength={120} className="mt-2 w-full rounded-lg border border-[#cad5ca] p-3 text-base focus-visible:outline-2 focus-visible:outline-[#356653]" /></label>
    <label className="text-sm font-semibold" htmlFor="journey-email">Correo electrónico<input id="journey-email" required name="email" type="email" autoComplete="email" maxLength={254} className="mt-2 w-full rounded-lg border border-[#cad5ca] p-3 text-base focus-visible:outline-2 focus-visible:outline-[#356653]" /></label>
    <div><label className="text-sm font-semibold" htmlFor="journey-whatsapp">WhatsApp con código de país</label><PhoneInput id="journey-whatsapp" defaultCountry="CR" international value={whatsapp} onChange={value=>setWhatsapp(value || "")} className="mt-2" /></div>
    {status === "error" && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
    <button disabled={status === "loading"} className="min-h-14 rounded-full bg-[#173e36] px-6 py-4 font-bold text-white transition hover:bg-[#356653] disabled:opacity-50">{status === "loading" ? "Registrando..." : "CONFIRMAR MI VIAJE GRATIS"}</button>
  </form>;
}
