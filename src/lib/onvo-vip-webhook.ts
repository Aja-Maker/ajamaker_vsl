import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type RecordValue = Record<string, unknown>;
const isRecord = (value: unknown): value is RecordValue => typeof value === "object" && value !== null && !Array.isArray(value);
const escapeHtml = (value: unknown) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export function verifyOnvoSignature(body: string, header: string, secret: string, now = Date.now()) {
  const entries = header.split(",").map(item => item.trim().split("=", 2));
  const timestamp = Number(entries.find(([key]) => key === "t")?.[1]);
  if (!Number.isSafeInteger(timestamp) || Math.abs(Math.floor(now / 1000) - timestamp) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest();
  return entries.filter(([key]) => key === "v1").some(([, value]) => {
    if (!value || !/^[0-9a-f]{64}$/i.test(value)) return false;
    const received = Buffer.from(value, "hex");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

async function onvoGet(path: string) {
  const key = process.env.ONVO_VIP_SECRET_KEY;
  if (!key) throw new Error("ONVO_VIP_SECRET_KEY is missing");
  const response = await fetch(`https://api.onvopay.com/v1/${path}`, { headers: { accept: "application/json", Authorization: `Bearer ${key}` }, cache: "no-store" });
  if (!response.ok) throw new Error(`ONVO lookup failed: ${response.status}`);
  return response.json() as Promise<RecordValue>;
}

async function brevoSend(to: string, name: string, subject: string, htmlContent: string) {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error("BREVO_API_KEY is missing");
  const response = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { accept: "application/json", "content-type": "application/json", "api-key": key }, body: JSON.stringify({ sender: { name: "Aformativo University", email: "manager@ajamaker.com" }, to: [{ email: to, name }], subject, htmlContent }) });
  if (!response.ok) throw new Error(`Brevo delivery failed: ${response.status}`);
}

export async function fulfillVip(eventId: string, checkout: RecordValue) {
  const configuredLinkId = process.env.ONVO_VIP_PAYMENT_LINK_ID;
  if (!configuredLinkId) throw new Error("ONVO_VIP_PAYMENT_LINK_ID is missing");
  if (checkout.paymentLinkId !== configuredLinkId) return "ignored";
  if (checkout.paymentStatus !== "paid" || checkout.status !== "complete") return "ignored";
  if (typeof checkout.customerId !== "string" || typeof checkout.id !== "string") throw new Error("Paid checkout lacks customer information");

  const customer = await onvoGet(`customers/${encodeURIComponent(checkout.customerId)}`);
  const email = typeof customer.email === "string" ? customer.email.trim().toLowerCase() : "";
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Paid checkout lacks buyer email");
  const name = typeof customer.name === "string" && customer.name.trim() ? customer.name.trim() : "Viajero VIP";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase webhook configuration is missing");
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const id = `vip:${checkout.id}`;
  const { data: claim, error: claimError } = await supabase.rpc("claim_onvo_webhook_event", { p_event_id: id, p_event_type: "checkout_session.succeeded", p_payment_intent_id: checkout.paymentIntentId ?? null, p_buyer_email: email, p_payload: { eventId, checkoutId: checkout.id, paymentLinkId: checkout.paymentLinkId, amountTotal: checkout.amountTotal, currency: checkout.currency } });
  if (claimError) throw new Error(`Webhook claim failed: ${claimError.message}`);
  if (claim === "completed" || claim === "processing") return "duplicate";
  const { data: state, error: stateError } = await supabase.from("onvo_webhook_events").select("buyer_email_sent_at,internal_email_sent_at").eq("event_id", id).single();
  if (stateError) throw new Error(`Webhook state failed: ${stateError.message}`);
  try {
    if (!state.buyer_email_sent_at) {
      const groupUrl = process.env.VIP_WHATSAPP_INVITE_URL;
      const groupHtml = groupUrl && /^https:\/\/chat\.whatsapp\.com\//.test(groupUrl) ? `<p><a href="${escapeHtml(groupUrl)}">Entrar al grupo VIP de WhatsApp</a></p>` : "<p>Te enviaremos la invitación al grupo VIP de WhatsApp por separado.</p>";
      await brevoSend(email, name, "Tu Viaje hacia la Salud VIP está confirmado", `<p>Hola, ${escapeHtml(name)}:</p><p>Tu pago e inscripción VIP están confirmados. El encuentro de bienvenida es el 11 de diciembre de 2026 a las 7 p.m. hora de Costa Rica. El recorrido comienza el 12 de diciembre a las 9 a.m., con repetición a las 7 p.m. durante siete días.</p><p>Las grabaciones estarán disponibles hasta el 12 de enero de 2027.</p>${groupHtml}<p>Para ayuda, escribe a manager@ajamaker.com.</p>`);
      const { error } = await supabase.from("onvo_webhook_events").update({ buyer_email_sent_at: new Date().toISOString() }).eq("event_id", id);
      if (error) throw new Error(`Could not save buyer email state: ${error.message}`);
    }
    if (!state.internal_email_sent_at) {
      await brevoSend("marvin.tarrico@gmail.com", "Marvin", "Nueva inscripción VIP · El Viaje hacia la Salud", `<p>Compra VIP confirmada</p><p>Nombre: ${escapeHtml(name)}<br>Email: ${escapeHtml(email)}<br>Checkout: ${escapeHtml(checkout.id)}<br>Monto: ${escapeHtml(checkout.amountTotal)} ${escapeHtml(checkout.currency)}</p>`);
      const { error } = await supabase.from("onvo_webhook_events").update({ internal_email_sent_at: new Date().toISOString() }).eq("event_id", id);
      if (error) throw new Error(`Could not save internal email state: ${error.message}`);
    }
    const { error } = await supabase.from("onvo_webhook_events").update({ status: "completed", completed_at: new Date().toISOString(), last_error: null }).eq("event_id", id);
    if (error) throw new Error(`Could not complete webhook: ${error.message}`);
    return "fulfilled";
  } catch (error) {
    await supabase.from("onvo_webhook_events").update({ status: "failed", last_error: error instanceof Error ? error.message.slice(0, 500) : "Unknown error" }).eq("event_id", id);
    throw error;
  }
}
