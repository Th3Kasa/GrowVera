import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { upsertSubscription } from "@/lib/subscriptions";
import { getTier } from "@/lib/tiers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe subscription lifecycle webhook. Keeps entitlement state in Neon
 * Postgres (lib/subscriptions.ts) in sync with Stripe. A persistence failure
 * returns 500 so Stripe retries the event. Configure the endpoint in the Stripe
 * dashboard to send:
 *   checkout.session.completed,
 *   customer.subscription.created | updated | deleted,
 *   invoice.payment_failed
 * and set STRIPE_WEBHOOK_SECRET to the signing secret.
 */
export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const sig = request.headers.get("stripe-signature");
  const body = await request.text(); // raw body required for signature verification

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig ?? "", secret);
  } catch (err) {
    // Log the message only: the Stripe error object carries the raw payload
    // (customer email) and the signature header.
    console.error(
      "[GrowVera] webhook signature verification failed:",
      err instanceof Error ? err.message : "unknown error",
    );
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription && typeof session.subscription === "string") {
          const sub = await stripe.subscriptions.retrieve(session.subscription);
          await recordSubscription(sub, session.customer_details?.email ?? null);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        // Re-read the live subscription instead of trusting the event payload:
        // Stripe doesn't guarantee delivery order and retries old events, so a
        // stale "updated: active" must never overwrite a later cancellation.
        const { id } = event.data.object as Stripe.Subscription;
        const sub = await stripe.subscriptions.retrieve(id);
        await recordSubscription(sub, null);
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.warn("[GrowVera] payment failed for customer:", invoice.customer);
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("[GrowVera] webhook handler error:", err);
    return NextResponse.json({ error: "Handler error." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function recordSubscription(sub: Stripe.Subscription, email: string | null) {
  // Since API 2025-03-31 the billing period lives on subscription items.
  const periodEnd =
    sub.items?.data.reduce((latest, item) => Math.max(latest, item.current_period_end ?? 0), 0) || null;
  const tierId = sub.metadata?.tier;
  await upsertSubscription({
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id ?? null,
    customer_email: email,
    // Only persist tiers the site actually sells.
    tier: tierId ? getTier(tierId)?.id ?? null : null,
    status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  });
}
