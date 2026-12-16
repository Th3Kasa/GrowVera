/**
 * Offline payments regression (CI runs it): the paid-audit switch on the
 * checkout and /buy routes and in JSON-LD, the Stripe webhook against signed
 * local fixtures, and the report-email throttle fix.
 *
 * Nothing leaves the process. Airtable is an in-memory fake behind fetch,
 * SMTP is a fake nodemailer transport, GitHub dispatch is a counted fake, and
 * Stripe signatures are generated locally with a test secret. Any other
 * network call fails the test.
 *
 *   npm run payments:test
 */
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import Stripe from "stripe";
import { NextRequest } from "next/server";

// ---------- environment: fakes only
const SECRET = "whsec_test_payments_fixture";
Object.assign(process.env, {
  AIRTABLE_API_KEY: "pat_fake",
  AIRTABLE_BASE_ID: "appFake",
  ZOHO_SMTP_PASS: "fake",
  NOTIFY_TO: "founder@example.test",
  GITHUB_DISPATCH_TOKEN: "ghp_fake",
  NEXT_PUBLIC_SITE_URL: "https://www.growvera.com.au",
});
delete process.env.STRIPE_SECRET_KEY;
delete process.env.PAID_AUDIT_ENABLED;
delete process.env.STRIPE_WEBHOOK_SECRET;

// ---------- fake mailer
interface SentMail {
  to: string;
  subject: string;
  text: string;
}
const mails: SentMail[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: SentMail) => {
    mails.push({ to: m.to, subject: m.subject, text: m.text });
    return { messageId: `fake-${mails.length}` };
  },
});
const founderMails = () => mails.filter((m) => m.to === "founder@example.test");
const customerMails = () => mails.filter((m) => m.to !== "founder@example.test");

// ---------- fake Airtable + GitHub behind fetch
type Row = { id: string; createdTime: string; fields: Record<string, unknown> };
const tables = new Map<string, Row[]>();
const failing = new Set<string>();
let dispatches = 0;
let nextId = 1;
const rows = (t: string) => tables.get(t) ?? tables.set(t, []).get(t)!;

function matches(formula: string | null, fields: Record<string, unknown>): boolean {
  if (!formula) return true;
  const conds = [...formula.matchAll(/(LOWER\()?\{(\w+)\}\)?\s*=\s*'((?:\\'|[^'])*)'/g)].map((m) => ({ lower: !!m[1], field: m[2], value: m[3].replace(/\\'/g, "'") }));
  const test = (c: (typeof conds)[number]) => {
    const v = String(fields[c.field] ?? "");
    return c.lower ? v.toLowerCase() === c.value : v === c.value;
  };
  if (!conds.length) return true;
  return formula.trim().startsWith("OR(") ? conds.some(test) : conds.every(test);
}

globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.hostname === "api.github.com") {
    dispatches++;
    return new Response(null, { status: 204 });
  }
  if (url.hostname !== "api.airtable.com") throw new Error(`unexpected network call in payments test: ${url.href}`);
  const table = decodeURIComponent(url.pathname.split("/")[3] ?? "");
  if (failing.has(table)) return new Response(JSON.stringify({ error: "NOT_FOUND" }), { status: 404 });
  const method = init?.method ?? "GET";
  if (method === "GET") {
    const formula = url.searchParams.get("filterByFormula");
    const max = Number(url.searchParams.get("maxRecords") || 0);
    const found = rows(table).filter((r) => matches(formula, r.fields));
    return Response.json({ records: max ? found.slice(0, max) : found });
  }
  const body = JSON.parse(String(init?.body ?? "{}")) as { records: { id?: string; fields: Record<string, unknown> }[] };
  if (method === "POST") {
    const created = body.records.map((r) => ({ id: `rec${nextId++}`, createdTime: new Date().toISOString(), fields: { ...r.fields } }));
    rows(table).push(...created);
    return Response.json({ records: created });
  }
  if (method === "PATCH") {
    for (const u of body.records) {
      const row = rows(table).find((r) => r.id === u.id);
      if (row) Object.assign(row.fields, u.fields);
    }
    return Response.json({ records: body.records });
  }
  throw new Error(`unexpected Airtable ${method}`);
}) as typeof fetch;

// ---------- helpers
function sessionEvent(id: string, session: Partial<Stripe.Checkout.Session>): Stripe.Event {
  return {
    id,
    object: "event",
    type: "checkout.session.completed",
    api_version: "2025-01-01",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
    data: {
      object: {
        object: "checkout.session",
        mode: "payment",
        payment_status: "paid",
        currency: "aud",
        amount_total: 53700,
        customer: "cus_fixture",
        customer_details: { email: "owner@example.test", name: "Pat Owner", phone: null } as Stripe.Checkout.Session["customer_details"],
        metadata: {},
        payment_intent: `pi_${id}`,
        payment_link: null,
        subscription: null,
        ...session,
      } as Stripe.Checkout.Session,
    },
  } as unknown as Stripe.Event;
}

function signed(event: unknown, secret = SECRET): NextRequest {
  const payload = JSON.stringify(event);
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret });
  return new NextRequest("https://www.growvera.com.au/api/stripe-webhook", { method: "POST", body: payload, headers: { "stripe-signature": header, "content-type": "application/json" } });
}

const leads = () => rows("Leads");
const events = () => rows("StripeEvents");

async function main() {
  const { POST: webhook } = await import("../src/app/api/stripe-webhook/route");
  const { POST: checkout } = await import("../src/app/api/checkout/route");
  const { GET: buy } = await import("../src/app/buy/[offer]/route");
  const { structuredData, SITE } = await import("../src/lib/site");
  const { getStripe } = await import("../src/lib/stripe");
  const { sendClientEmail } = await import("../src/lib/clientMail");
  const { storedUnsentReport } = await import("../pipeline/aeo/deliver");
  const { runAudit } = await import("../pipeline/aeo/audit");
  const { encodeAudit } = await import("../src/lib/auditStore");

  const checkoutReq = (body: Record<string, string>) =>
    checkout(new NextRequest("https://www.growvera.com.au/api/checkout", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
  const buyReq = (offer: string, query = "") => buy(new NextRequest(`https://www.growvera.com.au/buy/${offer}${query}`), { params: Promise.resolve({ offer }) });
  const location = (r: Response) => new URL(r.headers.get("location") ?? "/", "https://www.growvera.com.au");
  const auditBody = { offer: "audit", email: "owner@example.test", business: "Cronulla Rapid Plumbing", website: "example.com.au", trade: "Plumber", suburb: "Cronulla NSW" };
  const offerPrices = (paid: boolean) =>
    ((structuredData(paid)["@graph"] as { "@type": string; offers?: { price: string }[] }[]).find((n) => n["@type"] === "Service")?.offers ?? []).map((o) => o.price);

  // ===== 1. Payment gate: switch OFF (the default)
  {
    const r = await checkoutReq(auditBody);
    assert.equal(r.status, 503);
    assert.equal(((await r.json()) as { code?: string }).code, "paid_audit_disabled");
    for (const offer of ["audit", "sprint", "anything"]) {
      const b = await buyReq(offer, "?lead=web-1");
      assert.equal(b.status, 303);
      assert.equal(location(b).pathname, "/audit", `/buy/${offer} → /audit while off`);
    }
    assert.deepEqual(offerPrices(false), ["0"], "JSON-LD has no paid Offer while off");
    console.log("✓ switch off: checkout 503, /buy/* → /audit, JSON-LD free offer only");
  }

  // ===== 2. Payment gate: switch ON restores the $537 checkout
  {
    process.env.PAID_AUDIT_ENABLED = "1";
    const blank = await checkoutReq({ ...auditBody, trade: " " });
    assert.equal(blank.status, 400, "on: intake validation runs again");
    const noKey = await checkoutReq(auditBody);
    assert.equal(noKey.status, 503);
    assert.notEqual(((await noKey.json()) as { code?: string }).code, "paid_audit_disabled", "on: only a missing Stripe key can refuse");

    process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
    const created: Stripe.Checkout.SessionCreateParams[] = [];
    (getStripe()!.checkout.sessions as unknown as { create: unknown }).create = async (params: Stripe.Checkout.SessionCreateParams) => {
      created.push(params);
      return { url: "https://checkout.stripe.test/c/fixture" };
    };
    const ok = await checkoutReq(auditBody);
    assert.equal(ok.status, 200);
    assert.equal(((await ok.json()) as { url?: string }).url, "https://checkout.stripe.test/c/fixture");
    const item = created[0].line_items![0].price_data!;
    assert.deepEqual([created[0].mode, item.currency, item.unit_amount, created[0].metadata?.offer], ["payment", "aud", 53700, "audit"]);
    // Business buyers: optional business name and ABN, a paid invoice PDF in their name, never a tax invoice.
    assert.deepEqual(created[0].name_collection, { business: { enabled: true, optional: true } }, "business name offered, optional");
    assert.deepEqual(created[0].tax_id_collection, { enabled: true, required: "never" }, "ABN offered, optional");
    assert.equal(created[0].billing_address_collection, "required", "billing address on every invoice");
    const inv = created[0].invoice_creation!;
    assert.equal(inv.enabled, true, "every payment gets an invoice");
    assert.match(inv.invoice_data!.footer!, /Not a tax invoice/, "invoice says it is not a tax invoice");
    assert.match(inv.invoice_data!.footer!, /not registered for GST/);
    assert.deepEqual(inv.invoice_data!.custom_fields, [{ name: "Supplier ABN", value: SITE.abn }], "supplier ABN on the invoice");
    assert.equal(inv.invoice_data!.metadata?.offer, "audit", "invoice carries the offer metadata");
    assert.equal(created[0].automatic_tax, undefined, "no automatic tax (not GST-registered)");

    leads().push({ id: "recLead", createdTime: "", fields: { LeadId: "web-lead", Email: "owner@example.test", Business: "Cronulla Rapid Plumbing", Category: "Plumber", Region: "Cronulla NSW" } });
    const linked = await buyReq("audit", "?lead=web-lead");
    assert.equal(linked.headers.get("location"), "https://checkout.stripe.test/c/fixture", "on: /buy/audit goes to Checkout");
    assert.equal(location(await buyReq("sprint", "?lead=web-lead")).pathname, "/audit", "the Sprint is gone even when on");
    assert.deepEqual(offerPrices(true), ["0", "537"]);
    for (const raw of ["0", "false", "yes", "TRUE", ""]) {
      process.env.PAID_AUDIT_ENABLED = raw;
      assert.equal((await checkoutReq(auditBody)).status, 503, `PAID_AUDIT_ENABLED=${JSON.stringify(raw)} stays off`);
    }
    process.env.PAID_AUDIT_ENABLED = "true";
    assert.equal((await checkoutReq(auditBody)).status, 200, `PAID_AUDIT_ENABLED="true" is on`);
    delete process.env.PAID_AUDIT_ENABLED;
    delete process.env.STRIPE_SECRET_KEY;
    leads().length = 0;
    console.log("✓ switch on: $537 AUD checkout, /buy/audit → Checkout, JSON-LD lists the paid Offer; only \"1\"/\"true\" enable");
  }

  // ===== 3. Webhook: configuration and signatures
  {
    const evt = sessionEvent("evt_unset", {});
    assert.equal((await webhook(signed(evt))).status, 503, "unset secret → 503");
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
    assert.equal((await webhook(signed(evt, "whsec_wrong"))).status, 400, "bad signature → 400");
    const unsigned = new NextRequest("https://www.growvera.com.au/api/stripe-webhook", { method: "POST", body: JSON.stringify(evt) });
    assert.equal((await webhook(unsigned)).status, 400, "missing signature → 400");
    assert.equal(leads().length + mails.length + events().length, 0, "rejected events change nothing");
    console.log("✓ webhook: unset secret 503, bad or missing signature 400, nothing recorded");
  }

  // ===== 4. Payment-link payment (no metadata.offer) → one row + one alert; replay → nothing new
  {
    const evt = sessionEvent("evt_link", { id: "cs_link_1", payment_link: "plink_fixture", metadata: {} });
    const r = await webhook(signed(evt));
    assert.equal(r.status, 200);
    assert.equal(leads().length, 1, "one Leads row");
    assert.equal(leads()[0].fields.Status, "paid_unmatched");
    assert.equal(leads()[0].fields.Email, "owner@example.test");
    assert.equal(founderMails().length, 1, "one founder alert");
    const alert = founderMails()[0];
    for (const needle of ["cs_link_1", "537.00 AUD", "Currency: AUD", "owner@example.test", "plink_fixture"]) assert.ok(alert.text.includes(needle) || alert.subject.includes(needle), `alert includes ${needle}`);
    assert.equal(customerMails().length, 0, "nothing sent to the customer");
    assert.equal(dispatches, 0, "no delivery dispatched");
    assert.equal(events().length, 1, "event id stored");

    const replay = await webhook(signed(evt));
    assert.equal(replay.status, 200);
    assert.equal(((await replay.json()) as { duplicate?: boolean }).duplicate, true);
    assert.equal(leads().length, 1);
    assert.equal(founderMails().length, 1, "replay → no new alert");
    assert.equal(events().length, 1);

    // Same session under a new event id, with the event store down: the Leads note still stops a double record.
    failing.add("StripeEvents");
    const again = await webhook(signed({ ...evt, id: "evt_link_resent" }));
    assert.equal(again.status, 200, "event store down does not crash the webhook");
    assert.equal(leads().length, 1);
    assert.equal(founderMails().length, 1);
    failing.delete("StripeEvents");
    console.log("✓ payment link: 1 paid_unmatched row + 1 founder alert (session, amount, currency, email); replay adds nothing");
  }

  // ===== 5. Subscription checkout → paid_unmatched
  {
    const before = founderMails().length;
    const r = await webhook(signed(sessionEvent("evt_sub", { id: "cs_sub_1", mode: "subscription", subscription: "sub_fixture", payment_intent: null, amount_total: 49900, customer_details: { email: "pro@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: { offer: "pro" } })));
    assert.equal(r.status, 200);
    const row = leads().find((l) => l.fields.Email === "pro@example.test");
    assert.equal(row?.fields.Status, "paid_unmatched");
    assert.equal(founderMails().length, before + 1);
    assert.ok(founderMails().at(-1)!.text.includes("Subscription checkout") && founderMails().at(-1)!.text.includes("cs_sub_1"));
    console.log("✓ subscription checkout → paid_unmatched + alert");
  }

  // ===== 6. Audit paid while the switch is off → recorded and alerted, never dropped, nothing delivered
  {
    const before = founderMails().length;
    const r = await webhook(signed(sessionEvent("evt_audit_off", { id: "cs_audit_off", customer_details: { email: "early@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: { offer: "audit", trade: "Plumber", suburb: "Cronulla NSW", business: "Early Bird Plumbing" } })));
    assert.equal(r.status, 200);
    const row = leads().find((l) => l.fields.Email === "early@example.test");
    assert.equal(row?.fields.Status, "paid_unmatched");
    assert.equal(founderMails().length, before + 1);
    assert.ok(founderMails().at(-1)!.text.includes("PAID_AUDIT_ENABLED is off"));
    assert.equal(customerMails().length, 0, "no welcome email");
    assert.equal(dispatches, 0, "no delivery");
    console.log("✓ audit paid while off → paid_unmatched + alert, no welcome, no delivery");
  }

  // ===== 7. Audit paid while on → audit_paid, welcome, delivery, alert; replay → nothing new
  {
    process.env.PAID_AUDIT_ENABLED = "1";
    const before = founderMails().length;
    const evt = sessionEvent("evt_audit_on", { id: "cs_audit_on", customer_details: { email: "buyer@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: { offer: "audit", trade: "Plumber", suburb: "Cronulla NSW", business: "Buyer Plumbing" } });
    assert.equal((await webhook(signed(evt))).status, 200);
    const row = leads().find((l) => l.fields.Email === "buyer@example.test");
    assert.equal(row?.fields.Status, "audit_paid");
    assert.equal(row?.fields.AuditPaymentIntent, "pi_evt_audit_on");
    assert.equal(customerMails().filter((m) => m.to === "buyer@example.test").length, 1, "welcome email");
    assert.equal(dispatches, 1, "delivery dispatched");
    assert.equal(founderMails().length, before + 1);
    await webhook(signed(evt));
    assert.equal(dispatches, 1);
    assert.equal(founderMails().length, before + 1, "replay → nothing new");
    delete process.env.PAID_AUDIT_ENABLED;
    console.log("✓ audit paid while on → audit_paid, welcome, delivery dispatched; replay adds nothing");
  }

  // ===== 8. invoice.payment_failed alert carries the hosted invoice URL
  {
    const evt = { ...sessionEvent("evt_inv", {}), type: "invoice.payment_failed", data: { object: { object: "invoice", id: "in_fixture", customer: "cus_fixture", customer_email: "pro@example.test", amount_due: 49900, currency: "aud", hosted_invoice_url: "https://invoice.stripe.test/i/fixture" } } };
    assert.equal((await webhook(signed(evt))).status, 200);
    const alert = founderMails().at(-1)!;
    assert.ok(alert.text.includes("https://invoice.stripe.test/i/fixture") && alert.text.includes("499.00 AUD") && alert.text.includes("pro@example.test"));
    console.log("✓ invoice.payment_failed alert includes the hosted invoice URL");
  }

  // ===== 9. CRM write fails → founder still alerted, 500 so Stripe retries
  {
    failing.add("Leads");
    const before = founderMails().length;
    const r = await webhook(signed(sessionEvent("evt_crm_down", { id: "cs_crm_down", customer_details: { email: "lost@example.test" } as Stripe.Checkout.Session["customer_details"] })));
    assert.equal(r.status, 500, "Stripe retries");
    assert.equal(founderMails().length, before + 1, "still alerted");
    assert.ok(founderMails().at(-1)!.text.includes("could NOT be written") && founderMails().at(-1)!.text.includes("cs_crm_down"));
    assert.ok(!events().some((e) => e.fields.EventId === "evt_crm_down"), "not marked processed");
    failing.delete("Leads");
    console.log("✓ CRM down: alert still sent, 500 so Stripe retries, event not marked processed");
  }

  // ===== 10. No Airtable at all → still alerted, no crash
  {
    const key = process.env.AIRTABLE_API_KEY;
    delete process.env.AIRTABLE_API_KEY;
    const before = founderMails().length;
    const r = await webhook(signed(sessionEvent("evt_no_crm", { id: "cs_no_crm" })));
    assert.equal(r.status, 200);
    assert.equal(founderMails().length, before + 1);
    assert.ok(founderMails().at(-1)!.text.includes("only record"));
    process.env.AIRTABLE_API_KEY = key;
    console.log("✓ Airtable not configured: founder alert is the record, no crash");
  }

  // ===== 11. Report email is not blocked by the receipt sent just before it
  {
    rows("Messages").length = 0;
    const to = "throttle@example.test";
    assert.ok((await sendClientEmail({ to, subject: "Welcome", text: "x", kind: "transactional", automated: true, sender: "system" })).ok);
    assert.ok((await sendClientEmail({ to, subject: "Report", text: "x", kind: "transactional", automated: true, sender: "delivery" })).ok, "automated report skips the 30-min throttle");
    const bot = await sendClientEmail({ to, subject: "Bot", text: "x", kind: "transactional", sender: "client_relations" });
    assert.ok(!bot.ok && /30 minutes/.test(bot.reason ?? ""), "agent-written mail is still throttled");

    const audit = await runAudit({ leadId: "u1", business: "Unsent Plumbing", trade: "Plumber", suburb: "Cronulla NSW", website: null }, "full", { simulate: true });
    const rec = (status: string, tier = audit) => ({ id: "recU", fields: { LeadId: "u1", Status: status, AuditData: encodeAudit(tier), ReportUrl: "https://www.growvera.com.au/report/u1?k=k" } });
    assert.equal(storedUnsentReport(rec("audit_unsent"), "full")?.url, "https://www.growvera.com.au/report/u1?k=k", "unsent report is resent, not re-run");
    assert.equal(storedUnsentReport(rec("audit_paid"), "full"), null, "a fresh paid audit runs");
    assert.equal(storedUnsentReport(rec("mini_unsent"), "full"), null, "tier must match");
    console.log("✓ automated report email skips the throttle; an unsent report is held and resent");
  }

  // ===== 12. Payment Link plans: booked, booked_plus, booked_ultra (and legacy capture, pipeline) → retainer, legacy overhaul → overhaul_paid; nothing emailed
  {
    const plan = (email: string, metadata: Record<string, string>, extra: Partial<Stripe.Checkout.Session> = {}) =>
      sessionEvent(`evt_${email}`, {
        id: `cs_${email}`,
        mode: "subscription",
        payment_intent: null,
        subscription: "sub_plan_fixture",
        payment_link: "plink_plan_fixture",
        customer_details: { email, name: "Plan Buyer", phone: null } as Stripe.Checkout.Session["customer_details"],
        metadata,
        ...extra,
      });
    const before = founderMails().length;

    assert.equal((await webhook(signed(plan("capture@example.test", { plan: "capture" }, { amount_total: 135000 })))).status, 200);
    const capture = leads().find((l) => l.fields.Email === "capture@example.test");
    assert.equal(capture?.fields.Status, "retainer", "capture link → retainer");
    assert.ok(String(capture?.fields.Notes).includes("Plan purchased: capture.") && String(capture?.fields.Notes).includes("cs_capture@example.test"), "plan and session in Notes");
    assert.equal(founderMails().length, before + 1, "capture: one founder alert");
    assert.ok(founderMails().at(-1)!.subject.includes("1350.00 AUD") && founderMails().at(-1)!.text.includes("plink_plan_fixture"));

    assert.equal((await webhook(signed(plan("pipeline@example.test", { plan: "pipeline" }, { amount_total: 245000 })))).status, 200);
    const pipeline = leads().find((l) => l.fields.Email === "pipeline@example.test");
    assert.equal(pipeline?.fields.Status, "retainer", "pipeline link → retainer");
    assert.equal(founderMails().length, before + 2, "pipeline: one founder alert");

    // The packages sold since 16 Dec 2026: every new id → retainer, one founder alert each, nothing emailed to the customer.
    const packages = [["booked", 99000], ["booked_plus", 165000], ["booked_ultra", 295000]] as const;
    for (const [i, [id, cents]] of packages.entries()) {
      const email = `${id}@example.test`;
      assert.equal((await webhook(signed(plan(email, { plan: id }, { amount_total: cents })))).status, 200);
      const row = leads().find((l) => l.fields.Email === email);
      assert.equal(row?.fields.Status, "retainer", `${id} link → retainer`);
      assert.ok(String(row?.fields.Notes).includes(`Plan purchased: ${id}.`), `${id} named in Notes`);
      assert.equal(founderMails().length, before + 3 + i, `${id}: one founder alert`);
      assert.ok(founderMails().at(-1)!.subject.includes(`${(cents / 100).toFixed(2)} AUD`), `${id}: founder alert shows the amount`);
      assert.equal(customerMails().filter((m) => m.to === email).length, 0, `${id}: nothing emailed to the customer`);
    }

    assert.equal((await webhook(signed(plan("overhaul@example.test", { plan: "overhaul" }, { mode: "payment", subscription: null, payment_intent: "pi_overhaul_fixture", amount_total: 99000 })))).status, 200);
    const overhaul = leads().find((l) => l.fields.Email === "overhaul@example.test");
    assert.equal(overhaul?.fields.Status, "overhaul_paid", "overhaul link → overhaul_paid");
    assert.equal(founderMails().length, before + 6, "overhaul: one founder alert");
    assert.equal(customerMails().filter((m) => ["capture@example.test", "pipeline@example.test", "overhaul@example.test"].includes(m.to)).length, 0, "no plan email to the customer");
    assert.equal(dispatches, 1, "no delivery dispatched for plan purchases (still only the audit from step 7)");
    console.log("✓ plan links: booked, booked_plus, booked_ultra and legacy capture, pipeline → retainer; legacy overhaul → overhaul_paid; one alert each; nothing emailed");
  }

  // ===== 13. Payment link with an unknown plan, or no plan → paid_unmatched (today's behaviour)
  {
    const before = founderMails().length;
    const unknown = sessionEvent("evt_plan_unknown", { id: "cs_plan_unknown", payment_link: "plink_x", customer_details: { email: "unknown-plan@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: { plan: "enterprise" } });
    assert.equal((await webhook(signed(unknown))).status, 200);
    const u = leads().find((l) => l.fields.Email === "unknown-plan@example.test");
    assert.equal(u?.fields.Status, "paid_unmatched", "unknown plan → paid_unmatched");
    assert.equal(founderMails().length, before + 1);
    assert.ok(founderMails().at(-1)!.text.includes("No metadata.offer"), "unknown plan reason is the no-offer reason");

    const none = sessionEvent("evt_plan_none", { id: "cs_plan_none", payment_link: "plink_x", customer_details: { email: "no-plan@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: {} });
    assert.equal((await webhook(signed(none))).status, 200);
    assert.equal(leads().find((l) => l.fields.Email === "no-plan@example.test")?.fields.Status, "paid_unmatched", "payment link with no metadata → paid_unmatched");
    assert.equal(founderMails().length, before + 2);
    assert.equal(customerMails().filter((m) => m.to.endsWith("plan@example.test")).length, 0, "nothing emailed");
    console.log("✓ payment link with unknown or no plan → paid_unmatched + alert, as before");
  }

  // ===== 14. Audit path unchanged by the plan check (metadata.offer audit, no payment_link)
  {
    const before = founderMails().length;
    const audit = sessionEvent("evt_audit_path", { id: "cs_audit_path", customer_details: { email: "audit-path@example.test" } as Stripe.Checkout.Session["customer_details"], metadata: { offer: "audit", plan: "capture", trade: "Plumber", suburb: "Cronulla NSW", business: "Path Plumbing" }, payment_link: null });
    assert.equal((await webhook(signed(audit))).status, 200);
    assert.equal(leads().find((l) => l.fields.Email === "audit-path@example.test")?.fields.Status, "paid_unmatched", "audit while switch off → paid_unmatched, plan ignored without payment_link");
    assert.equal(founderMails().length, before + 1);
    assert.ok(founderMails().at(-1)!.text.includes("PAID_AUDIT_ENABLED is off"));
    console.log("✓ audit path unchanged; plan metadata ignored without a payment_link");
  }

  // ===== 15. Subscription tier comes from metadata.plan, then offer, then tier
  {
    const logged: unknown[] = [];
    const realLog = console.log;
    console.log = (...args: unknown[]) => {
      if (args[0] === "[subscriptions] subscription event (Stripe is the record):") logged.push(args[1]);
      else realLog(...args);
    };
    try {
      const sub = (id: string, metadata: Record<string, string>) => ({
        id,
        object: "event",
        type: "customer.subscription.created",
        data: { object: { id: `sub_${id}`, object: "subscription", customer: "cus_sub", status: "active", metadata, current_period_end: 1800000000 } },
      });
      await webhook(signed({ ...sub("plan", { plan: "pipeline", offer: "audit", tier: "x" }), id: "evt_sub_plan" }));
      await webhook(signed({ ...sub("offer", { offer: "capture", tier: "x" }), id: "evt_sub_offer" }));
      await webhook(signed({ ...sub("tier", { tier: "overhaul" }), id: "evt_sub_tier" }));
      await webhook(signed({ ...sub("none", {}), id: "evt_sub_none" }));
    } finally {
      console.log = realLog;
    }
    const tiers = logged.map((r) => (r as { tier: string | null }).tier);
    assert.deepEqual(tiers, ["pipeline", "capture", "overhaul", null], "tier order: plan, offer, tier");
    console.log("✓ subscription tier taken from metadata.plan first, then offer, then tier");
  }

  console.log("Payments test passed.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
