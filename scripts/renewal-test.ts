/**
 * Renewal reminder regression (CI runs it): the pure builder against fixture
 * invoices, the send/notify paths with fake deps, the claims guard on the text,
 * and a signed invoice.upcoming POST to the Stripe webhook.
 *
 * Nothing leaves the process. SMTP is a recording fake transport (any send
 * fails the test), the store is unconfigured, and fetch throws. Stripe
 * signatures are generated locally with a test secret.
 *
 *   npm run renewal:test
 */
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import Stripe from "stripe";
import { NextRequest } from "next/server";

// ---------- environment: no SMTP, no store, a test webhook secret only
const SECRET = "whsec_test_renewal_fixture";
for (const k of ["ZOHO_SMTP_PASS", "AIRTABLE_API_KEY", "AIRTABLE_BASE_ID", "CRM_BACKEND", "STRIPE_SECRET_KEY", "NOTIFY_TO"]) delete process.env[k];
process.env.STRIPE_WEBHOOK_SECRET = SECRET;
process.env.NEXT_PUBLIC_SITE_URL = "https://www.growvera.com.au";

// ---------- any transport or network call is a failure
const sentMail: { to: string; subject: string }[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: { to: string; subject: string }) => {
    sentMail.push({ to: m.to, subject: m.subject });
    throw new Error("renewal-test: real send attempted");
  },
});
(globalThis as { fetch: unknown }).fetch = async (url: unknown) => {
  throw new Error(`renewal-test: network call attempted (${String(url)})`);
};

// ---------- fixtures
const SYDNEY_RENEWAL = Date.UTC(2027, 0, 19, 2, 0, 0) / 1000; // 13:00 on 19 Jan 2027 in Sydney (AEDT)
function invoice(over: Record<string, unknown> = {}, meta: Record<string, string> | null = { plan: "capture" }): Stripe.Invoice {
  return {
    id: "in_fixture_1",
    object: "invoice",
    customer: "cus_fixture_1",
    customer_email: "client@example.test",
    amount_due: 135000,
    currency: "aud",
    next_payment_attempt: SYDNEY_RENEWAL,
    period_end: SYDNEY_RENEWAL - 86400,
    parent: meta ? { type: "subscription_details", subscription_details: { metadata: meta } } : null,
    ...over,
  } as unknown as Stripe.Invoice;
}

const { buildRenewalReminder, sendRenewalReminder } = await import("../src/lib/renewalReminder");
const { findBannedClaims } = await import("../src/lib/claims");

// ===== 1. Builder: capture plan, complete invoice
{
  const r = buildRenewalReminder(invoice());
  assert.equal(r.ok, true, "capture plan with email → ok");
  if (!r.ok) throw new Error("unreachable");
  assert.equal(r.to, "client@example.test");
  assert.equal(r.plan, "capture");
  assert.equal(r.subject, "Your Local Growth plan renews on Tuesday 19 January 2027");
  for (const s of [r.subject, r.text]) assert.ok(s.includes("Local Growth"), "plan name");
  assert.ok(r.text.includes("$1,350.00"), "amount in AUD");
  assert.ok(r.text.includes("Tuesday 19 January 2027"), "Sydney renewal date");
  assert.ok(r.text.includes("help@growvera.com.au"), "help address");
  assert.ok(r.text.includes("ABN 50 329 139 726"), "ABN");
  assert.ok(r.text.includes("no exit fee"), "no exit fee wording");
  assert.ok(r.text.startsWith("Hi,\n\nThis is your reminder that your GrowVera Local Growth plan renews on Tuesday 19 January 2027. Stripe will charge $1,350.00 to the card on file that day. Prices are in Australian dollars. No GST is added.\n"), "opening paragraph");
  assert.equal(findBannedClaims(r.text).length, 0, "reminder text passes the claims guard");
  console.log("✓ builder: capture plan → subject, AUD amount, Sydney date, ABN, help address, no exit fee");
}

// ===== 2. Builder: pipeline plan via the invoice's own metadata key, and the period_end fallback
{
  const r = buildRenewalReminder(invoice({ next_payment_attempt: null, amount_due: 245000 }, { plan: "pipeline" }));
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.ok(r.text.includes("Full Pipeline"));
    assert.ok(r.text.includes("$2,450.00"));
    assert.ok(r.text.includes("Monday 18 January 2027"), "period_end used when next_payment_attempt is null (13:00 Sydney on 18 Jan)");
  }
  console.log("✓ builder: pipeline plan, period_end fallback");
}

// ===== 2b. Builder: the three packages (names from src/lib/plans.ts), each at its own amount
{
  const { PLAN_AMOUNTS } = await import("../src/lib/tiers");
  const { PLAN_NAMES: current } = await import("../src/lib/plans");
  for (const id of ["booked", "booked_plus", "booked_ultra"] as const) {
    const r = buildRenewalReminder(invoice({ amount_due: PLAN_AMOUNTS[id] * 100 }, { plan: id }));
    assert.equal(r.ok, true, `${id} → ok`);
    if (!r.ok) throw new Error("unreachable");
    assert.equal(r.plan, id);
    assert.ok(r.subject.includes(current[id]), `${id} subject names the package`);
    assert.ok(r.text.includes(`$${PLAN_AMOUNTS[id].toLocaleString("en-AU")}.00`), `${id} amount in AUD`);
    assert.ok(!r.text.includes("3-month minimum"), `${id} has no minimum term`);
    assert.equal(findBannedClaims(r.text).length, 0, `${id} reminder passes the claims guard`);
  }
  console.log("✓ builder: booked, booked_plus and booked_ultra → names, amounts, no minimum term");
}

// ===== 3. Builder: refusals
{
  const cases: [string, Stripe.Invoice][] = [
    ["(b) missing email", invoice({ customer_email: null })],
    ["(c) unknown plan", invoice({}, { plan: "overhaul" })],
    ["(d) usd currency", invoice({ currency: "usd" })],
    ["(e) zero amount", invoice({ amount_due: 0 })],
  ];
  for (const [label, inv] of cases) {
    const r = buildRenewalReminder(inv);
    assert.equal(r.ok, false, `${label} → ok false`);
    console.log(`✓ builder: ${label} → refused (${!r.ok ? r.reason : ""})`);
  }
}

// ===== 4. sendRenewalReminder: success path with fake deps
{
  const calls: { send: unknown[]; notify: [string, string][] } = { send: [], notify: [] };
  const deps = {
    send: async (mail: unknown) => {
      calls.send.push(mail);
      return { ok: true };
    },
    notify: async (subject: string, text: string) => {
      calls.notify.push([subject, text]);
      return true;
    },
  };
  const out = await sendRenewalReminder(invoice(), deps);
  assert.deepEqual(out, { sent: true });
  assert.equal(calls.send.length, 1, "send called once");
  const mail = calls.send[0] as Record<string, unknown>;
  assert.equal(mail.kind, "transactional");
  assert.equal(mail.automated, true);
  assert.equal(mail.to, "client@example.test");
  assert.equal(mail.sender, "system");
  assert.equal(calls.notify.length, 1);
  assert.equal(calls.notify[0][0], "[GrowVera] Renewal reminder sent: client@example.test");
  console.log("✓ send: success → one transactional automated send, founder told");
}

// ===== 5. sendRenewalReminder: failure paths notify the founder, never throw
{
  const notes: string[] = [];
  const notify = async (subject: string) => {
    notes.push(subject);
    return false;
  };
  const failed = await sendRenewalReminder(invoice(), { send: async () => ({ ok: false, reason: "SMTP not configured or send failed" }), notify });
  assert.deepEqual(failed, { sent: false, reason: "SMTP not configured or send failed" });
  assert.equal(notes.at(-1), "[GrowVera] Renewal reminder failed: client@example.test");

  const thrown = await sendRenewalReminder(invoice(), {
    send: async () => {
      throw new Error("boom");
    },
    notify,
  });
  assert.equal(thrown.sent, false);
  assert.equal(notes.at(-1), "[GrowVera] Renewal reminder failed: client@example.test");

  const noEmail = await sendRenewalReminder(invoice({ customer_email: null }), {
    send: async () => {
      throw new Error("must not be called");
    },
    notify,
  });
  assert.equal(noEmail.sent, false);
  assert.equal(notes.at(-1), `[GrowVera] Renewal reminder NOT sent: no customer email on the invoice`);
  console.log("✓ send: failure and refusal paths notify the founder and do not throw");
}

// ===== 6. Webhook: signed invoice.upcoming → 200, nothing sent
{
  const { POST: webhook } = await import("../src/app/api/stripe-webhook/route");
  const event = {
    id: "evt_renewal_fixture_1",
    object: "event",
    type: "invoice.upcoming",
    data: { object: invoice() },
  };
  const payload = JSON.stringify(event);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  const req = new NextRequest("https://www.growvera.com.au/api/stripe-webhook", {
    method: "POST",
    body: payload,
    headers: { "stripe-signature": header, "content-type": "application/json" },
  });
  const res = await webhook(req);
  assert.equal(res.status, 200, "invoice.upcoming → 200");
  assert.equal(sentMail.length, 0, "no SMTP send from the webhook (no SMTP env)");
  console.log("✓ webhook: signed invoice.upcoming → 200, no email sent");
}

console.log("All renewal reminder checks passed.");
