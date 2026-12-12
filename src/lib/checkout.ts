import type Stripe from "stripe";
import { getStripe } from "./stripe";
import type { Offer } from "./tiers";
import { SITE } from "./site";

/**
 * Footer on every Checkout invoice. GrowVera is not registered for GST, so the
 * invoice must not look like a tax invoice. Change this (and add tax rates)
 * only if the business registers for GST.
 */
export const INVOICE_FOOTER = `Not a tax invoice. GrowVera is not registered for GST, so no GST is charged. Supplier ABN ${SITE.abn}.`;

/**
 * Create a Stripe Checkout Session for a paid offer. Shared by POST
 * /api/checkout (site forms) and GET /buy/[offer] (links in reports/emails).
 * Line items are built inline from src/lib/tiers.ts unless STRIPE_PRICE_ID_<OFFER>
 * is set. Metadata (offer, leadId, business details) drives /api/stripe-webhook.
 */
export async function createCheckout(
  offer: Offer,
  metadata: Record<string, string>,
  base: string,
  email?: string,
): Promise<{ url: string | null; error?: string; status?: number }> {
  if (offer.billing === "free") return { url: null, error: "Free offer.", status: 400 };
  const stripe = getStripe();
  if (!stripe) return { url: null, error: "Checkout is not configured yet. Add STRIPE_SECRET_KEY to go live.", status: 503 };

  const meta: Record<string, string> = { ...metadata, offer: offer.id };
  for (const k of Object.keys(meta)) meta[k] = String(meta[k]).slice(0, 450); // Stripe caps values at 500 chars

  const priceId = offer.stripePriceIdEnv ? process.env[offer.stripePriceIdEnv] : undefined;
  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
    ? { price: priceId, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: "aud",
          unit_amount: Math.round(offer.price * 100),
          product_data: { name: `GrowVera ${offer.name}`, description: offer.outcome },
        },
      };

  // AUD unit amount from src/lib/tiers.ts. GrowVera is not GST-registered:
  // do not set automatic_tax or tax_rates.
  //
  // Business buyers: Checkout offers an optional business name and an
  // optional ABN (Stripe's "au_abn" tax ID), and every payment gets a paid
  // invoice PDF in the buyer's (business) name, emailed with the receipt.
  // The invoice is not a tax invoice (no GST is charged) and says so.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [lineItem],
    allow_promotion_codes: true,
    billing_address_collection: "required",
    ...(email ? { customer_email: email } : {}),
    customer_creation: "always",
    name_collection: { business: { enabled: true, optional: true } },
    tax_id_collection: { enabled: true, required: "never" },
    invoice_creation: {
      enabled: true,
      invoice_data: {
        description: `GrowVera ${offer.name}`,
        footer: INVOICE_FOOTER,
        custom_fields: [{ name: "Supplier ABN", value: SITE.abn }],
        metadata: meta,
      },
    },
    payment_intent_data: { metadata: meta },
    metadata: meta,
    success_url: `${base}/buy/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/audit`,
  });
  return { url: session.url };
}
