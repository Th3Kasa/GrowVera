/**
 * Renewal reminder for monthly plans. Stripe sends `invoice.upcoming` ahead of
 * each renewal (7 days, set in the Stripe dashboard); this turns it into the
 * client email that clause 6(d) of the Terms promises, and tells the founder
 * when it could not be sent. Nothing here reads the store or sends on its own:
 * the caller passes the invoice, and the email goes through sendClientEmail.
 */
import type Stripe from "stripe";
import { sendClientEmail, type MailResult } from "./clientMail";
import { notifyFounder } from "./notify";
import { AUD_NOTE, LEGACY_PLAN_NAMES, PLAN_NAMES as CURRENT_PLAN_NAMES } from "./plans";

export const RENEWAL_NOTICE_DAYS = 7;

// Monthly plans that can renew: the three packages (booked, booked_plus, booked_ultra) and, for subscriptions
// bought before the 16 Dec 2026 pivot, the old capture and pipeline plans. The one-off overhaul has no renewal.
export const PLAN_NAMES: Record<string, string> = {
  booked: CURRENT_PLAN_NAMES.booked,
  booked_plus: CURRENT_PLAN_NAMES.booked_plus,
  booked_ultra: CURRENT_PLAN_NAMES.booked_ultra,
  capture: LEGACY_PLAN_NAMES.capture,
  pipeline: LEGACY_PLAN_NAMES.pipeline,
};

export type ReminderBuild = { ok: true; to: string; subject: string; text: string; plan: string } | { ok: false; reason: string };

export interface ReminderDeps {
  send: (mail: { to: string; subject: string; text: string; kind: "transactional"; automated: true; sender: "system" }) => Promise<MailResult>;
  notify: (subject: string, text: string) => Promise<unknown>;
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const MONEY_FORMAT = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function nonEmptyString(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

/** Plan id from the subscription metadata: plan, then offer, then tier, read from the invoice's subscription details. */
function planId(invoice: Stripe.Invoice): string | null {
  const inv = invoice as unknown as {
    subscription_details?: { metadata?: Record<string, unknown> | null } | null;
    parent?: { subscription_details?: { metadata?: Record<string, unknown> | null } | null } | null;
  };
  const sources = [inv.subscription_details?.metadata, inv.parent?.subscription_details?.metadata];
  for (const key of ["plan", "offer", "tier"]) {
    for (const meta of sources) {
      const id = nonEmptyString(meta?.[key]);
      if (id) return id;
    }
  }
  return null;
}

/** Pure: builds the reminder text, or says why it cannot be sent. No I/O. */
export function buildRenewalReminder(invoice: Stripe.Invoice): ReminderBuild {
  const to = nonEmptyString(invoice.customer_email);
  if (!to) return { ok: false, reason: "no customer email on the invoice" };

  const plan = planId(invoice);
  if (!plan) return { ok: false, reason: "no plan in the subscription metadata" };
  if (!Object.prototype.hasOwnProperty.call(PLAN_NAMES, plan)) return { ok: false, reason: `unknown plan "${plan}"` };
  const planName = PLAN_NAMES[plan];

  const amountDue = invoice.amount_due;
  if (typeof amountDue !== "number" || !Number.isFinite(amountDue) || amountDue <= 0) {
    return { ok: false, reason: "amount due is not a positive number" };
  }
  if ((invoice.currency ?? "").toLowerCase() !== "aud") return { ok: false, reason: `currency is not AUD (${invoice.currency ?? "none"})` };

  const renewalSeconds = [invoice.next_payment_attempt, invoice.period_end].find((n): n is number => typeof n === "number" && Number.isFinite(n) && n > 0);
  if (renewalSeconds === undefined) return { ok: false, reason: "no renewal date on the invoice" };

  const date = DATE_FORMAT.format(new Date(renewalSeconds * 1000));
  const amount = `$${MONEY_FORMAT.format(amountDue / 100)}`;

  const subject = `Your ${planName} plan renews on ${date}`;
  const text = [
    "Hi,",
    "",
    `This is your reminder that your GrowVera ${planName} plan renews on ${date}. Stripe will charge ${amount} to the card on file that day. ${AUD_NOTE} No GST is added.`,
    "",
    "If you want to keep the plan, you don't need to do anything.",
    "",
    plan === "capture"
      ? `To cancel, reply to this email or write to help@growvera.com.au before ${date}. After the 3-month minimum term, a cancellation takes effect at the end of the month you have paid for, and there is no exit fee. If you are still inside the minimum term, clause 6(d) of our Terms of Service explains what applies: https://www.growvera.com.au/terms`
      : `To cancel, reply to this email or write to help@growvera.com.au before ${date}. Your plan has no minimum term: a cancellation takes effect at the end of the month you have paid for, and there is no exit fee. Clause 6(d) of our Terms of Service has the details: https://www.growvera.com.au/terms`,
    "",
    "GrowVera · ABN 50 329 139 726 · help@growvera.com.au",
  ].join("\n");

  return { ok: true, to, subject, text, plan };
}

const defaultDeps: ReminderDeps = { send: sendClientEmail, notify: notifyFounder };

async function tell(notify: ReminderDeps["notify"], subject: string, text: string): Promise<void> {
  try {
    await notify(subject, text);
  } catch (err) {
    console.error("[renewal] founder notice failed:", (err as Error).message);
  }
}

/** Builds and sends the reminder for one invoice.upcoming. Never throws for a missing field. */
export async function sendRenewalReminder(invoice: Stripe.Invoice, deps: ReminderDeps = defaultDeps): Promise<{ sent: boolean; reason?: string }> {
  const built = buildRenewalReminder(invoice);
  if (!built.ok) {
    const customer = typeof invoice.customer === "string" ? invoice.customer : (invoice.customer as { id?: string } | null)?.id ?? "none";
    await tell(
      deps.notify,
      `[GrowVera] Renewal reminder NOT sent: ${built.reason}`,
      `Stripe invoice.upcoming could not produce a renewal reminder. If this is a monthly-plan client, send the reminder by hand today (Terms clause 6(d)).\nCustomer id: ${customer}\nCustomer email: ${invoice.customer_email ?? "none"}\nReason: ${built.reason}\n`,
    );
    return { sent: false, reason: built.reason };
  }

  let result: MailResult;
  try {
    result = await deps.send({ to: built.to, subject: built.subject, text: built.text, kind: "transactional", automated: true, sender: "system" });
  } catch (err) {
    result = { ok: false, reason: (err as Error).message || "send threw" };
  }
  if (!result.ok) {
    const reason = result.reason ?? "unknown";
    await tell(deps.notify, `[GrowVera] Renewal reminder failed: ${built.to}`, `The renewal reminder for the ${built.plan} plan was not sent. Clause 6(d) of the Terms promises it: send it by hand today.\nReason: ${reason}\n`);
    return { sent: false, reason };
  }
  await tell(deps.notify, `[GrowVera] Renewal reminder sent: ${built.to}`, `The renewal reminder for the ${built.plan} plan was sent.\n`);
  return { sent: true };
}
