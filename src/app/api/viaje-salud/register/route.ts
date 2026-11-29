import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ name: z.string().trim().min(2).max(120), whatsapp: z.string().regex(/^\+[1-9]\d{6,14}$/), email: z.string().trim().email().max(254) });

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Datos inválidos" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Revisa tus datos" }, { status: 400 });
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Servicio no disponible" }, { status: 503 });
  const { name, email, whatsapp } = parsed.data;
  const headers = { accept: "application/json", "content-type": "application/json", "api-key": apiKey };
  try {
    const contact = await fetch("https://api.brevo.com/v3/contacts", { method: "POST", headers, body: JSON.stringify({ email, updateEnabled: true, attributes: { FIRSTNAME: name } }) });
    if (contact.status === 401 || contact.status === 403) {
      console.error("Brevo rejected the registration API key", contact.status);
      return NextResponse.json({ error: "El registro no está disponible temporalmente. Contacta a soporte." }, { status: 503 });
    }
    if (!contact.ok) {
      const detail = await contact.json().catch(() => null);
      console.error("Brevo contact rejected", contact.status, detail?.code, detail?.message);
      throw new Error(`Brevo contact ${contact.status}`);
    }
    const message = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers, body: JSON.stringify({ sender: { name: "Aformativo University", email: "manager@ajamaker.com" }, to: [{ email, name }], subject: "Confirmación de inscripción | El Viaje hacia la Salud", htmlContent: `<p>Hola, ${escapeHtml(name)}:</p><p>Tu inscripción gratuita a <strong>El Viaje hacia la Salud</strong> está confirmada.</p><p>El viaje comienza el 12 de diciembre de 2026. Durante siete días presentaremos un territorio cada día a las 9 a.m. hora de Costa Rica, con repetición a las 7 p.m.</p><p>Te compartiremos la información necesaria para comenzar. Gracias por emprender este viaje con nosotros.</p><p>Aformativo University</p>` }) });
    if (message.status === 401 || message.status === 403) {
      console.error("Brevo rejected the confirmation API key", message.status);
      return NextResponse.json({ error: "El correo de confirmación no está disponible temporalmente. Contacta a soporte." }, { status: 503 });
    }
    if (!message.ok) throw new Error(`Brevo email ${message.status}`);
    // Preserve the working registration path even if this Brevo account has no WhatsApp attribute.
    const attributeResponse = await fetch("https://api.brevo.com/v3/contacts/attributes", { headers: { accept: "application/json", "api-key": apiKey } });
    if (attributeResponse.ok) {
      const attributeData = await attributeResponse.json().catch(() => null);
      const available = new Set((attributeData?.attributes ?? []).map((attribute: { name: string }) => attribute.name));
      if (available.has("WHATSAPP")) {
        const update = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, { method: "PUT", headers, body: JSON.stringify({ attributes: { WHATSAPP: whatsapp } }) });
        if (!update.ok) console.error("Could not save WhatsApp in Brevo", update.status);
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) { console.error("Journey registration failed", error); return NextResponse.json({ error: "No se pudo completar el registro" }, { status: 502 }); }
}

function escapeHtml(value: string) { return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"); }
