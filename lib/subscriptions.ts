/**
 * Subscription state from the Stripe webhook. Stripe is the record of who is
 * subscribed (dashboard and API); nothing else stores it. The webhook passes
 * each subscription event here so the tier it resolved (metadata.plan, then
 * offer, then tier) shows in the Worker logs.
 */

export interface SubscriptionRecord {
  stripe_subscription_id: string;
  stripe_customer_id?: string | null;
  customer_email?: string | null;
  tier?: string | null;
  status: string;
  current_period_end?: string | null;
}

export async function upsertSubscription(record: SubscriptionRecord): Promise<void> {
  console.log("[subscriptions] subscription event (Stripe is the record):", record);
}
