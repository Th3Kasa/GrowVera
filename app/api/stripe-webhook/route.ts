import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { upsertSubscription } from "@/lib/subscriptions";
import { upsertClient, updateClient, getClient, newLeadId, type ClientFields, type ClientRecord } from "@/lib/clients";
import { listRecords, createRecords, isConfigured, AIRTABLE, escapeFormulaValue } from "@/lib/airtable";
import { sendClientEmail } from "@/lib/clientMail";
import { notifyFounder } from "@/lib/notify";
import { dispatchDelivery } from "@/lib/dispatch";
import { decodeAudit } from "@/lib/auditStore";
import { SPRINT_GUARANTEE, formatAud } from "@/lib/tiers";
import { auditPaidWelcome, sprintWelcome } from "@/pipeline/aeo/emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The money path, in code: every payment moves the CRM and starts delivery
 * without any agent having to notice. Configure the Stripe endpoint to send:
 *   checkout.session.completed, charge.refunded,
 *   customer.subscription.created | updated | deleted, invoice.payment_failed
 *
 *   audit    → Status audit_paid, welcome email, deliver.yml dispatched
 *   sprint   → Status sprint_active, guarantee clock starts, Tasks created from the audit's fixes
 *   retainer → Status retainer (+ Supabase entitlement, as before)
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
    console.error("[GrowVera] webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === "payment") await onOneOffPaid(session);
        if (session.subscription && typeof session.subscription === "string") {
          const sub = await stripe.subscriptions.retrieve(session.subscription);
          await recordSubscription(sub, session.customer_details?.email ?? null);
          await onRetainerStarted(session, sub.id);
        }
        break;
      }
      case "charge.refunded": {
        await onRefunded(event.data.object as Stripe.Charge);
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await recordSubscription(sub, null);
        if (event.type === "customer.subscription.deleted" && sub.metadata?.leadId) {
          const c = await getClient(sub.metadata.leadId);
          if (c) await updateClient(c.id, { Status: "churned", Notes: note(c, "Retainer cancelled.") });
        }
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        await notifyFounder("[GrowVera] Retainer payment failed", `Customer ${String(invoice.customer)}. Stripe will retry automatically.`);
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

function note(c: ClientRecord | null, text: string): string {
  const prev = c?.fields.Notes;
  return `${prev ? `${prev}\n` : ""}[${new Date().toISOString().slice(0, 16)}] ${text}`.slice(-5000);
}

function baseFields(session: Stripe.Checkout.Session): ClientFields {
  const m = session.metadata ?? {};
  const fields: ClientFields = {
    LeadId: m.leadId || undefined,
    Business: m.business,
    Website: m.website,
    Region: m.suburb,
    Category: m.trade,
    Name: m.name || session.customer_details?.name || undefined,
    Phone: m.phone || session.customer_details?.phone || undefined,
    Email: session.customer_details?.email ?? session.customer_email ?? undefined,
    StripeCustomer: typeof session.customer === "string" ? session.customer : session.customer?.id,
  };
  return fields;
}

async function onOneOffPaid(session: Stripe.Checkout.Session) {
  const offer = session.metadata?.offer;
  const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? "";
  const paid = (session.amount_total ?? 0) / 100;
  const fields = baseFields(session);
  const existing = fields.LeadId ? await getClient(fields.LeadId) : null;

  if (offer === "audit") {
    if (existing?.fields.AuditPaymentIntent && existing.fields.AuditPaymentIntent === pi) return; // Stripe retry
    const rec = await upsertClient({
      ...fields,
      LeadId: fields.LeadId || newLeadId(),
      Status: "audit_paid",
      Source: existing?.fields.Source || "Website",
      AuditPaymentIntent: pi || `free-${session.id}`,
      AuditPaid: paid,
    });
    const leadId = rec?.fields.LeadId;
    if (fields.Email) {
      const mail = auditPaidWelcome(fields.Business || rec?.fields.Business || "your business");
      await sendClientEmail({ to: fields.Email, subject: mail.subject, text: mail.text, kind: "transactional", leadId, sender: "system" });
    }
    await dispatchDelivery(leadId);
    await notifyFounder(`[GrowVera] Audit sold: ${fields.Business ?? leadId}`, `${paid ? formatAud(paid) : "Free (promo code)"} · ${fields.Email ?? "no email"} · delivery queued.`);
    return;
  }

  if (offer === "sprint") {
    if (existing?.fields.SprintPaymentIntent && existing.fields.SprintPaymentIntent === pi) return;
    const now = new Date();
    const rec = await upsertClient({
      ...fields,
      LeadId: fields.LeadId || newLeadId(),
      Status: "sprint_active",
      SprintPaymentIntent: pi,
      SprintPaid: paid,
      SprintStartedAt: now.toISOString(),
      GuaranteeDueAt: new Date(now.getTime() + SPRINT_GUARANTEE.days * 86_400_000).toISOString(),
    });
    await createSprintTasks(rec);
    if (fields.Email) {
      const mail = sprintWelcome(fields.Business || rec?.fields.Business || "your business");
      await sendClientEmail({ to: fields.Email, subject: mail.subject, text: mail.text, kind: "transactional", leadId: rec?.fields.LeadId, sender: "system" });
    }
    await notifyFounder(`[GrowVera] Fix Sprint sold: ${rec?.fields.Business ?? fields.LeadId}`, `${formatAud(paid)} · guarantee due ${new Date(now.getTime() + SPRINT_GUARANTEE.days * 86_400_000).toDateString()}.`);
  }
}

/** One Tasks row per fix in the client's latest audit: the Delivery agent's checklist. */
async function createSprintTasks(rec: ClientRecord | null) {
  if (!rec || !isConfigured()) return;
  const audit = rec.fields.AuditData ? decodeAudit(rec.fields.AuditData) : null;
  if (!audit) return; // no audit yet: remeasure.yml runs the baseline, Delivery agent builds tasks from it
  const start = Date.now();
  await createRecords(
    AIRTABLE.tables.tasks(),
    audit.fixes.map((f) => ({
      LeadId: rec.fields.LeadId,
      Business: rec.fields.Business,
      Title: f.title,
      Detail: `${f.why}\n\nHow: ${f.how}`,
      Priority: `P${f.priority}`,
      Owner: f.owner,
      Status: "todo",
      DueAt: new Date(start + f.horizon * 86_400_000 * (SPRINT_GUARANTEE.days / 90)).toISOString(),
    })),
  );
}

async function onRetainerStarted(session: Stripe.Checkout.Session, subscriptionId: string) {
  if (session.metadata?.offer !== "retainer") return;
  const fields = baseFields(session);
  const rec = await upsertClient({ ...fields, LeadId: fields.LeadId || newLeadId(), Status: "retainer", RetainerSubscription: subscriptionId });
  await notifyFounder(`[GrowVera] Retainer started: ${rec?.fields.Business ?? fields.LeadId}`, `Subscription ${subscriptionId}.`);
}

async function onRefunded(charge: Stripe.Charge) {
  const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!pi || !isConfigured()) return;
  const v = escapeFormulaValue(pi);
  const [rec] = await listRecords<ClientFields>(AIRTABLE.tables.leads(), {
    filterByFormula: `OR({AuditPaymentIntent} = '${v}', {SprintPaymentIntent} = '${v}')`,
    maxRecords: 1,
  });
  if (rec && rec.fields.Status !== "refunded") {
    await updateClient(rec.id, { Status: "refunded", Notes: note(rec, `Refund recorded by Stripe (${formatAud(charge.amount_refunded / 100)}).`) });
  }
}

async function recordSubscription(sub: Stripe.Subscription, email: string | null) {
  const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end;
  await upsertSubscription({
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer?.id ?? null,
    customer_email: email,
    tier: (sub.metadata?.offer as string) ?? (sub.metadata?.tier as string) ?? null,
    status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  });
}
