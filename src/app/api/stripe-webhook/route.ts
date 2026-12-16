import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { upsertSubscription } from "@/lib/subscriptions";
import { upsertClient, updateClient, createClient, getClient, findClientByEmail, newLeadId, type ClientFields, type ClientRecord, type ClientStatus } from "@/lib/clients";
import { listRecords, isConfigured, TABLES, eq } from "@/lib/store";
import { sendClientEmail } from "@/lib/clientMail";
import { notifyFounder } from "@/lib/notify";
import { sendRenewalReminder } from "@/lib/renewalReminder";
import { dispatchDelivery } from "@/lib/dispatch";
import { eventProcessed, recordEventProcessed } from "@/lib/stripeEvents";
import { paidAuditEnabled } from "@/lib/tiers";
import { auditPaidWelcome } from "@pipeline/aeo/emails";

export const runtime = "nodejs";

const cryptoProvider = Stripe.createSubtleCryptoProvider();
export const dynamic = "force-dynamic";

/**
 * The money path, in code. No payment is ever silent: every one either starts
 * the paid audit or lands in Leads as `paid_unmatched` with a founder alert.
 * Configure the Stripe endpoint to send:
 *   checkout.session.completed, charge.refunded,
 *   customer.subscription.created | updated | deleted, invoice.payment_failed, invoice.upcoming
 *
 *   audit (PAID_AUDIT_ENABLED on)  → Status audit_paid, welcome email, deliver.yml dispatched
 *   payment link, metadata.plan    → booked, booked_plus or booked_ultra: Status retainer; legacy overhaul: Status overhaul_paid; legacy capture or pipeline: Status retainer.
 *                                     Founder alert, nothing sent to the customer. The plan is set in the
 *                                     link's metadata (and subscription_data.metadata for the monthly plans).
 *   anything else                  → Status paid_unmatched, founder alert, nothing sent to the customer:
 *                                     no or unknown metadata.offer (e.g. a payment link), any
 *                                     subscription checkout, or an audit paid while the switch is off
 *
 * Subscription rows store tier from subscription metadata: plan, then offer, then tier.
 *
 * Unset STRIPE_WEBHOOK_SECRET → 503. Bad signature → 400. Processed event ids
 * are stored (src/lib/stripeEvents.ts), so a replay does nothing. Signature checks
 * need only the webhook secret, not STRIPE_SECRET_KEY.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[GrowVera] STRIPE_WEBHOOK_SECRET is not set; refusing webhook.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const sig = request.headers.get("stripe-signature");
  const body = await request.text(); // raw body required for signature verification

  let event: Stripe.Event;
  try {
    // Async + Web Crypto: the sync verifier needs Node's crypto HMAC, which
    // Cloudflare Workers do not run synchronously. Works on Node too.
    event = await Stripe.webhooks.constructEventAsync(body, sig ?? "", secret, undefined, cryptoProvider);
  } catch (err) {
    console.error("[GrowVera] webhook signature verification failed:", (err as Error).message);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (await eventProcessed(event.id)) return NextResponse.json({ received: true, duplicate: true });

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await onCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case "charge.refunded":
        await onRefunded(event.data.object as Stripe.Charge);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await recordSubscription(event.data.object as Stripe.Subscription);
        break;
      case "invoice.payment_failed":
        await onInvoiceFailed(event.data.object as Stripe.Invoice);
        break;
      case "invoice.upcoming":
        await sendRenewalReminder(event.data.object as Stripe.Invoice);
        break;
      default:
        break;
    }
  } catch (err) {
    // Not marked processed: Stripe retries, and the Leads checks stop a double record.
    console.error("[GrowVera] webhook handler error:", err);
    return NextResponse.json({ error: "Handler error." }, { status: 500 });
  }

  const object = event.data.object as { id?: string };
  await recordEventProcessed({ id: event.id, type: event.type, objectId: object.id });
  return NextResponse.json({ received: true });
}

function note(c: ClientRecord | null, text: string): string {
  const prev = c?.fields.Notes;
  return `${prev ? `${prev}\n` : ""}[${new Date().toISOString().slice(0, 16)}] ${text}`.slice(-5000);
}

/** Minor units → "250.00 AUD". Stripe amounts are in the currency's smallest unit. */
function money(minor: number | null | undefined, currency: string | null | undefined): string {
  return `${((minor ?? 0) / 100).toFixed(2)} ${(currency ?? "unknown").toUpperCase()}`;
}

function idOf(x: string | { id: string } | null | undefined): string {
  return typeof x === "string" ? x : x?.id ?? "";
}

function baseFields(session: Stripe.Checkout.Session): ClientFields {
  const m = session.metadata ?? {};
  return {
    LeadId: m.leadId || undefined,
    Business: m.business,
    Website: m.website,
    Region: m.suburb,
    Category: m.trade,
    Name: m.name || session.customer_details?.name || undefined,
    Phone: m.phone || session.customer_details?.phone || undefined,
    Email: session.customer_details?.email ?? session.customer_email ?? undefined,
    StripeCustomer: idOf(session.customer) || undefined,
  };
}

/** Everything the founder needs to match a payment by hand. */
function paymentSummary(session: Stripe.Checkout.Session): string {
  const email = session.customer_details?.email ?? session.customer_email ?? "none";
  return [
    `Session: ${session.id}`,
    `Amount: ${money(session.amount_total, session.currency)}`,
    `Currency: ${(session.currency ?? "unknown").toUpperCase()}`,
    `Customer email: ${email}`,
    `Mode: ${session.mode}`,
    `metadata.offer: ${session.metadata?.offer || "(none)"}`,
    session.payment_intent ? `Payment intent: ${idOf(session.payment_intent)}` : "",
    session.payment_link ? `Payment link: ${idOf(session.payment_link)}` : "",
    session.subscription ? `Subscription: ${idOf(session.subscription)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// booked, booked_plus and booked_ultra are the packages sold since 16 Dec 2026. overhaul, capture and pipeline are
// kept so a payment link made before then still lands on a Status and never becomes paid_unmatched.
const PLAN_PURCHASES = ["booked", "booked_plus", "booked_ultra", "overhaul", "capture", "pipeline"] as const;
type PlanPurchase = (typeof PLAN_PURCHASES)[number];

/** A Payment Link whose metadata.plan names one of the paid plans (current or legacy), exactly. */
function planPurchase(session: Stripe.Checkout.Session): PlanPurchase | null {
  if (!session.payment_link) return null;
  return PLAN_PURCHASES.find((p) => p === session.metadata?.plan) ?? null;
}

async function onCheckoutCompleted(session: Stripe.Checkout.Session) {
  const plan = planPurchase(session);
  if (plan) return onPlanPurchased(session, plan);

  const offer = session.metadata?.offer;
  if (session.mode === "payment" && offer === "audit" && paidAuditEnabled()) return onAuditPaid(session);

  const reason =
    session.mode === "subscription"
      ? "Subscription checkout. There is no self-serve plan (Pro is by proposal only)."
      : session.mode !== "payment"
        ? `Checkout in "${session.mode}" mode.`
        : !offer
          ? "No metadata.offer on the session (for example a Stripe payment link)."
          : offer === "audit"
            ? "Full Audit payment received while PAID_AUDIT_ENABLED is off. Nothing was delivered."
            : `Unknown offer "${offer}".`;
  await onUnmatched(session, reason);
}

async function onAuditPaid(session: Stripe.Checkout.Session) {
  const pi = idOf(session.payment_intent);
  const paid = (session.amount_total ?? 0) / 100;
  const fields = baseFields(session);
  const existing = fields.LeadId ? await getClient(fields.LeadId) : null;
  if (existing?.fields.AuditPaymentIntent && existing.fields.AuditPaymentIntent === (pi || `free-${session.id}`)) return; // Stripe retry

  const rec = await upsertClient({
    ...fields,
    LeadId: fields.LeadId || newLeadId(),
    Status: "audit_paid",
    Source: existing?.fields.Source || "Website",
    AuditPaymentIntent: pi || `free-${session.id}`,
    AuditPaid: paid,
  });
  const leadId = rec?.fields.LeadId;
  if (isConfigured() && !rec) {
    await notifyFounder(
      `[GrowVera] Audit paid but NOT recorded: ${money(session.amount_total, session.currency)}`,
      `${paymentSummary(session)}\n\nThe Leads row could not be written, so delivery was not queued. Stripe will retry this event.`,
    );
    throw new Error(`CRM write failed for paid audit ${session.id}`);
  }
  if (fields.Email) {
    const mail = auditPaidWelcome(fields.Business || rec?.fields.Business || "your business");
    await sendClientEmail({ to: fields.Email, subject: mail.subject, text: mail.text, kind: "transactional", automated: true, leadId, sender: "system" });
  }
  await dispatchDelivery(leadId);
  await notifyFounder(
    `[GrowVera] Audit sold: ${fields.Business ?? leadId}`,
    `${paid ? money(session.amount_total, session.currency) : "Free (promo code)"} · ${fields.Email ?? "no email"} · delivery queued.\n\n${paymentSummary(session)}`,
  );
}

/** Record a payment no offer claims, and tell the founder. Never emails the customer. */
async function onUnmatched(session: Stripe.Checkout.Session, reason: string) {
  await recordPayment(session, "paid_unmatched", `Payment not matched to an offer: ${reason}`, {
    title: "Payment needs matching",
    next: "Nothing was delivered or emailed to the customer. Decide in Stripe and the CRM: deliver by hand, or refund.",
  });
}

/** A paid plan from a Payment Link. The legacy overhaul is one-off; every other plan is a monthly retainer. */
async function onPlanPurchased(session: Stripe.Checkout.Session, plan: PlanPurchase) {
  const overhaul = plan === "overhaul";
  await recordPayment(session, overhaul ? "overhaul_paid" : "retainer", `Plan purchased: ${plan}.`, {
    title: overhaul ? "Enquiry Fix bought" : `${plan} retainer bought`,
    next: overhaul
      ? "Nothing was emailed to the customer. Deliver the Enquiry Fix by hand, then move the Status on."
      : "Nothing was emailed to the customer. Set up the retainer by hand, then check the Stripe subscription.",
  });
}

/** Write the Leads row (match by LeadId or email, else create) and alert the founder. */
async function recordPayment(
  session: Stripe.Checkout.Session,
  status: ClientStatus,
  reason: string,
  alert: { title: string; next: string },
) {
  const fields = baseFields(session);
  const existing = (fields.LeadId && (await getClient(fields.LeadId))) || (fields.Email && (await findClientByEmail(fields.Email))) || null;
  if (existing?.fields.Notes?.includes(session.id)) return; // already recorded (Stripe retry)

  const text = `${reason} ${paymentSummary(session).replace(/\n/g, " · ")}`;
  let leadId: string | undefined;
  let recorded = false;
  if (isConfigured()) {
    if (existing) {
      await updateClient(existing.id, { Status: status, StripeCustomer: fields.StripeCustomer, Notes: note(existing, text) });
      leadId = existing.fields.LeadId;
      recorded = true;
    } else {
      const rec = await createClient({ ...fields, LeadId: newLeadId("pay"), Status: status, Source: "Stripe", Notes: note(null, text) });
      leadId = rec?.fields.LeadId;
      recorded = !!rec;
    }
  }

  const crm = recorded
    ? `Leads row ${leadId} is now ${status}.`
    : isConfigured()
      ? "The Leads row could NOT be written. Stripe will retry this event."
      : "Airtable is not configured, so nothing was stored. This email is the only record.";
  await notifyFounder(
    `[GrowVera] ${alert.title}: ${money(session.amount_total, session.currency)} from ${fields.Email ?? "unknown email"}`,
    `${reason}\n\n${paymentSummary(session)}\n\n${crm}\n${alert.next}`,
  );
  if (isConfigured() && !recorded) throw new Error(`CRM write failed for payment ${session.id} (${status})`);
}

async function onRefunded(charge: Stripe.Charge) {
  const pi = idOf(charge.payment_intent);
  const amount = money(charge.amount_refunded, charge.currency);
  const [rec] = pi && isConfigured()
    ? await listRecords<ClientFields>(TABLES.leads(), { where: [eq("AuditPaymentIntent", pi)], maxRecords: 1 })
    : [];
  if (rec && rec.fields.Status !== "refunded") {
    await updateClient(rec.id, { Status: "refunded", Notes: note(rec, `Refund recorded by Stripe (${amount}).`) });
  }
  await notifyFounder(
    `[GrowVera] Refund recorded: ${amount}`,
    `Charge: ${charge.id}\nPayment intent: ${pi || "none"}\nCustomer email: ${charge.billing_details?.email ?? charge.receipt_email ?? "none"}\n` +
      (rec ? `Leads row ${rec.fields.LeadId} set to refunded.` : "No Leads row has this payment intent. Match it by hand."),
  );
}

async function onInvoiceFailed(invoice: Stripe.Invoice) {
  await notifyFounder(
    `[GrowVera] Invoice payment failed: ${money(invoice.amount_due, invoice.currency)}`,
    [
      `Invoice: ${invoice.id}`,
      `Customer: ${idOf(invoice.customer) || "unknown"} (${invoice.customer_email ?? "no email"})`,
      `Amount due: ${money(invoice.amount_due, invoice.currency)}`,
      `Hosted invoice: ${invoice.hosted_invoice_url ?? "none"}`,
      "Stripe retries automatically.",
    ].join("\n"),
  );
}

async function recordSubscription(sub: Stripe.Subscription) {
  const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end;
  await upsertSubscription({
    stripe_subscription_id: sub.id,
    stripe_customer_id: idOf(sub.customer) || null,
    customer_email: null,
    tier: sub.metadata?.plan || sub.metadata?.offer || sub.metadata?.tier || null,
    status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  });
}
