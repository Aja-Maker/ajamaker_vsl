"use client";

import { useEffect } from "react";

type PaidStatus = { paid: true; eventId: string; value?: number; currency?: string };
type PixelWindow = Window & { fbq?: (...args: unknown[]) => void };

export default function PurchasePixel() {
  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("sessionId");
    if (!sessionId || !/^[A-Za-z0-9_-]{5,100}$/.test(sessionId)) return;

    let cancelled = false;
    const track = async () => {
      for (let attempt = 0; attempt < 15 && !cancelled; attempt++) {
        try {
          const response = await fetch(`/api/viaje-salud/purchase-status?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
          if (response.ok) {
            const status = await response.json() as PaidStatus;
            if (status.paid && status.eventId === `vip:${sessionId}`) {
              const storageKey = `meta-purchase:${status.eventId}`;
              if (sessionStorage.getItem(storageKey)) return;
              const pixel = (window as PixelWindow).fbq;
              if (typeof pixel === "function") {
                const details: Record<string, string | number> = { content_name: "El Viaje hacia la Salud · Primera Clase VIP" };
                if (typeof status.value === "number" && typeof status.currency === "string") {
                  details.value = status.value;
                  details.currency = status.currency;
                }
                pixel("track", "Purchase", details, { eventID: status.eventId });
                sessionStorage.setItem(storageKey, "sent");
                return;
              }
            }
          }
        } catch {
          // Keep polling while the signed ONVO webhook or Pixel script completes.
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    };
    void track();
    return () => { cancelled = true; };
  }, []);

  return null;
}
