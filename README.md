This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## El Viaje hacia la Salud deployment

The `aformativouniversity.com` root is rewritten to `/viaje-salud` by middleware. The free form uses `BREVO_API_KEY` and sends from `manager@ajamaker.com`.

The VIP checkout button uses `NEXT_PUBLIC_ONVO_VIP_CHECKOUT_URL`. Set it to the test payment link locally and the live payment link in Vercel; restart or redeploy after changing it. In the ONVO dashboard, set its success URL to `https://www.aformativouniversity.com/viaje-salud/confirmacion`. Create a **signed, live** webhook endpoint for `checkout_session.succeeded` at `https://www.aformativouniversity.com/api/webhooks/onvo-vip` and use ONVO's connection test.

The confirmation page can also send a browser Meta Purchase event when its return URL includes `sessionId=<ONVO checkout session ID>`. It first checks the paid record created by the signed webhook, and uses the same `vip:<sessionId>` event ID as the server event for Meta deduplication. Verify the actual ONVO redirect includes that parameter; without it, the browser event is intentionally skipped and the server Purchase remains the source of truth.

Configure these server-only Vercel environment variables before accepting VIP payments:

- `ONVO_VIP_WEBHOOK_SECRET`: the signed endpoint's `whsec_...` secret.
- `ONVO_SECRET_KEY`: the existing ONVO secret API key for looking up the buyer. For the live VIP checkout, this key must be in live mode.
- `ONVO_VIP_PAYMENT_LINK_ID`: optional override for the payment link ID in the checkout session's `paymentLinkId` field. By default, the webhook uses the identifier at the end of `NEXT_PUBLIC_ONVO_VIP_CHECKOUT_URL` (for example, `live_hs_...`). Set an override only if an actual signed ONVO event shows a different internal ID.
- `FACEBOOK_PIXEL_ID`: Meta Pixel ID used for PageView on the journey and VIP confirmation pages.
- `META_CONVERSIONS_API_ACCESS_TOKEN`: server-only Meta Conversions API token for a Purchase event after ONVO verifies a paid VIP checkout. Without this token, PageView works but Purchase tracking is skipped; set it in Vercel for each environment where purchase tracking is needed.
- `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SUPABASE_URL`: for the existing `onvo_webhook_events` idempotency table. Apply the Supabase migration in `supabase/migrations` first.
- `BREVO_API_KEY`: for buyer and internal confirmation emails.
- `VIP_WHATSAPP_INVITE_URL`: optional for now. Until set, the buyer email says the VIP WhatsApp invitation will be sent separately. Never set this to a placeholder URL.

For a full test payment, also use a test-mode ONVO API key, test-mode signed webhook secret, and the test payment link's `paymentLinkId`. Changing only the public checkout URL switches the button, but does not switch webhook verification or fulfillment.

The old `/api/webhooks/onvo` endpoint remains for the separate Vitalidad funnel. Do not point the new signed ONVO endpoint to it.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
