import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!sessionId || !/^[A-Za-z0-9_-]{5,100}$/.test(sessionId)) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.from("onvo_webhook_events")
    .select("payload")
    .eq("event_id", `vip:${sessionId}`)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  if (!data) return NextResponse.json({ paid: false }, { status: 202, headers: { "Cache-Control": "no-store" } });

  const payload = data.payload && typeof data.payload === "object" ? data.payload as Record<string, unknown> : {};
  const amount = payload.amountTotal;
  const currency = payload.currency;
  return NextResponse.json({
    paid: true,
    eventId: `vip:${sessionId}`,
    ...(typeof amount === "number" && Number.isFinite(amount) && amount >= 0 && typeof currency === "string" && /^[A-Z]{3}$/.test(currency)
      ? { value: amount / 100, currency }
      : {}),
  }, { headers: { "Cache-Control": "no-store" } });
}
