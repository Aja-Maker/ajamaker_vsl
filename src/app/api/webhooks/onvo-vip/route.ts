import { NextResponse } from "next/server";
import { fulfillVip, verifyOnvoSignature } from "@/lib/onvo-vip-webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.ONVO_VIP_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const rawBody = await request.text();
  if (!verifyOnvoSignature(rawBody, request.headers.get("x-onvo-signature") ?? "", secret)) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  let event: unknown;
  try { event = JSON.parse(rawBody); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!event || typeof event !== "object") return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  const value = event as Record<string, unknown>;
  if (value.type !== "checkout_session.succeeded") return NextResponse.json({ received: true, ignored: true });
  const data = value.data && typeof value.data === "object" ? value.data as Record<string, unknown> : {};
  const checkout = data.object && typeof data.object === "object" ? data.object as Record<string, unknown> : null;
  if (!checkout || typeof value.id !== "string" || typeof checkout.id !== "string") return NextResponse.json({ error: "Invalid checkout event" }, { status: 400 });
  try { const outcome = await fulfillVip(value.id, checkout); return NextResponse.json({ received: true, outcome }); }
  catch (error) { console.error("VIP webhook failed", error); return NextResponse.json({ error: "Processing failed" }, { status: 503, headers: { "Retry-After": "60" } }); }
}
