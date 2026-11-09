import type Stripe from "stripe";
import { getStripe } from "./stripe";
import type { Offer } from "./tiers";

/**
 * Create a Stripe Checkout Session for a paid offer. Shared by POST
 * /api/checkout (site forms) and GET /buy/[offer] (links in reports/emails).
 * Line items are built inline from lib/tiers.ts unless STRIPE_PRICE_ID_<OFFER>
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
  const subscription = offer.billing === "monthly";
  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
    ? { price: priceId, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: "aud",
          unit_amount: Math.round(offer.price * 100),
          product_data: { name: `GrowVera ${offer.name}`, description: offer.outcome },
          ...(subscription ? { recurring: { interval: "month" as const } } : {}),
        },
      };

  const session = await stripe.checkout.sessions.create({
    mode: subscription ? "subscription" : "payment",
    line_items: [lineItem],
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    ...(email ? { customer_email: email } : {}),
    ...(subscription ? { subscription_data: { metadata: meta } } : { customer_creation: "always" as const, payment_intent_data: { metadata: meta } }),
    metadata: meta,
    success_url: `${base}/buy/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/audit`,
  });
  return { url: session.url };
}
