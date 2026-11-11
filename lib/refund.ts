/**
 * Refunds, with the ceiling enforced in code: a refund can only ever return
 * what was actually paid for the audit, and only once. Used by the agent API
 * (refund.issue: Client Relations, CEO).
 */
import { getStripe } from "./stripe";
import { updateClient, type ClientRecord } from "./clients";

export async function refundAudit(client: ClientRecord, reason: string): Promise<{ ok: boolean; reason?: string; amount?: number }> {
  const f = client.fields;
  const pi = f.AuditPaymentIntent;
  const paid = f.AuditPaid;
  if (!pi) return { ok: false, reason: "no audit payment on record" };
  if (!paid || paid <= 0) return { ok: false, reason: "audit was free (promo code), nothing to refund" };

  const stripe = getStripe();
  if (!stripe) return { ok: false, reason: "Stripe not configured" };

  try {
    const intent = await stripe.paymentIntents.retrieve(pi, { expand: ["latest_charge"] });
    const charge = intent.latest_charge;
    const refunded = typeof charge === "object" && charge ? charge.amount_refunded : 0;
    const remaining = intent.amount_received - refunded;
    if (remaining <= 0) return { ok: false, reason: "already refunded" };

    await stripe.refunds.create(
      { payment_intent: pi, amount: remaining, reason: "requested_by_customer", metadata: { offer: "audit", note: reason.slice(0, 450) } },
      { idempotencyKey: `refund-${pi}` },
    );
    await updateClient(client.id, {
      Status: "refunded",
      Notes: `${f.Notes ? `${f.Notes}\n` : ""}[${new Date().toISOString().slice(0, 16)}] Refunded audit A$${(remaining / 100).toFixed(2)}: ${reason}`.slice(-5000),
    });
    return { ok: true, amount: remaining / 100 };
  } catch (err) {
    console.error("[refund] failed:", err);
    return { ok: false, reason: (err as Error).message };
  }
}
