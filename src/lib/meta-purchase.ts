import "server-only";
import { createHash } from "node:crypto";

export async function sendMetaVipPurchase(checkoutId: string, email: string, amount: unknown, currency: unknown) {
  const pixelId = process.env.FACEBOOK_PIXEL_ID;
  const accessToken = process.env.META_CONVERSIONS_API_ACCESS_TOKEN;
  if (!pixelId || !accessToken) {
    console.warn("[Meta Purchase] Skipped: configuration missing", { checkoutId, hasPixelId: Boolean(pixelId), hasAccessToken: Boolean(accessToken) });
    return false;
  }
  if (!/^\d+$/.test(pixelId)) throw new Error("Invalid Meta Pixel ID");

  const customData: Record<string, string | number> = { content_name: "El Viaje hacia la Salud · Primera Clase VIP" };
  if (typeof amount === "number" && Number.isFinite(amount) && amount >= 0 && typeof currency === "string" && /^[A-Z]{3}$/.test(currency)) {
    customData.value = amount / 100;
    customData.currency = currency;
  }
  console.info("[Meta Purchase] Sending event", { checkoutId, pixelId, hasValueAndCurrency: "value" in customData });
  const response = await fetch(`https://graph.facebook.com/v25.0/${pixelId}/events`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      access_token: accessToken,
      data: [{
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: `vip:${checkoutId}`,
        action_source: "other",
        user_data: { em: [createHash("sha256").update(email.trim().toLowerCase()).digest("hex")] },
        custom_data: customData,
      }],
    }),
    cache: "no-store",
  });
  console.info("[Meta Purchase] API response", { checkoutId, status: response.status });
  if (!response.ok) throw new Error(`Meta Purchase delivery failed: ${response.status}`);
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("events_received" in result) || result.events_received !== 1) {
    throw new Error("Meta did not accept the Purchase event");
  }
  console.info("[Meta Purchase] Event accepted", { checkoutId, pixelId, eventsReceived: result.events_received });
  return true;
}
