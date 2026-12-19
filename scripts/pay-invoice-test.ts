/**
 * Offline check of Pay Invoice (npm run payments:test, also in CI): the on/off switch, what counts as an amount and an
 * invoice number, which invoices can be paid, and the two API routes. Stripe is a plain object and email a fake transport.
 */
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";

delete process.env.PAY_INVOICE_ENABLED;
delete process.env.STRIPE_SECRET_KEY;
delete process.env.STRIPE_PUBLISHABLE_KEY;
Object.assign(process.env, { NODE_ENV: "test", ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test" });

const mails: { to: string; subject: string; text: string; replyTo?: string }[] = [];
let mailDown = false;
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (mail: (typeof mails)[number]) => {
    if (mailDown) throw new Error("smtp down");
    mails.push(mail);
    return { messageId: "fake" };
  },
});

async function main() {
  const { findPayable, formatAud, parseAmount, parseInvoiceNumber, payInvoiceEnabled, tooManyTries } = await import("../src/lib/payInvoice");

  for (const raw of [undefined, "", "0", "TRUE", "yes", " 1"]) assert.equal(payInvoiceEnabled(raw), false, `PAY_INVOICE_ENABLED=${raw}`);
  for (const raw of ["1", "true"]) assert.equal(payInvoiceEnabled(raw), true, `PAY_INVOICE_ENABLED=${raw}`);

  for (const [raw, cents] of [["1250", 125000], ["$1,250.50", 125050], [" 0.5 ", 50], ["19.99", 1999], ["1136.85", 113685]] as const) assert.equal(parseAmount(raw), cents, raw);
  for (const raw of ["", "0", "0.00", "-5", "1.234", "1e5", "12abc", undefined, {}, "99999999"]) assert.equal(parseAmount(raw), null, String(raw));
  assert.equal(formatAud(125050), "$1,250.50");
  assert.equal(parseInvoiceNumber(" #abcd1234-0001 "), "ABCD1234-0001");
  for (const raw of ["", "AB", 'A" OR status:"open', "A B C", "x".repeat(41), undefined]) assert.equal(parseInvoiceNumber(raw), null, String(raw));

  // Only an open AUD invoice with exactly this much left to pay gives up its secret.
  const open = { id: "in_1", number: "ABC-0001", status: "open", currency: "aud", amount_remaining: 125000, hosted_invoice_url: "https://invoice.stripe.com/i/x", confirmation_secret: { client_secret: "pi_1_secret_x", type: "payment_intent" } };
  const queries: string[] = [];
  const stripe = (invoice: object | null, count = invoice ? 1 : 0) =>
    ({
      invoices: {
        search: async ({ query }: { query: string }) => (queries.push(query), { data: Array.from({ length: count }, () => ({ id: "in_1" })) }),
        retrieve: async (_id: string, params: { expand: string[] }) => (assert.deepEqual(params.expand, ["confirmation_secret"]), invoice),
      },
    }) as unknown as Parameters<typeof findPayable>[0];
  const find = (invoice: object | null, count?: number) => findPayable(stripe(invoice, count), "ABC-0001", 125000);

  assert.deepEqual(await find(open), { clientSecret: "pi_1_secret_x" });
  assert.equal(queries[0], 'number:"ABC-0001"');
  assert.deepEqual(await find({ ...open, confirmation_secret: null }), { hostedUrl: open.hosted_invoice_url });
  assert.equal(await find({ ...open, confirmation_secret: null, hosted_invoice_url: null }), null);
  assert.equal(await find(null), null, "no invoice with that number");
  assert.equal(await find(open, 2), null, "two matches are never guessed between");
  for (const wrong of [{ status: "paid" }, { status: "draft" }, { status: "void" }, { currency: "usd" }, { amount_remaining: 125001 }, { amount_remaining: 0 }, { number: "ABC-0002" }]) {
    assert.equal(await find({ ...open, ...wrong }), null, JSON.stringify(wrong));
  }

  for (let i = 0; i < 10; i++) assert.equal(tooManyTries("a", 1000 + i), false);
  assert.equal(tooManyTries("a", 2000), true);
  assert.equal(tooManyTries("b", 2000), false);
  assert.equal(tooManyTries("a", 2000 + 10 * 60 * 1000), false);

  // ---------- routes
  const lookup = (await import("../src/app/api/pay-invoice/lookup/route")).POST;
  const instalments = (await import("../src/app/api/pay-invoice/instalments/route")).POST;
  const call = (post: typeof lookup, body: unknown, ip = "203.0.113.1") =>
    post(new NextRequest("http://localhost/api/pay-invoice", { method: "POST", headers: { "cf-connecting-ip": ip }, body: typeof body === "string" ? body : JSON.stringify(body) }));

  const details = { amount: "1250", invoice: "ABC-0001" };
  const request = { ...details, months: "4 months", upfront: "No, pay in equal instalments", name: "Sam Lee", email: "sam@example.test" };
  assert.equal((await call(lookup, details)).status, 404, "off by default");
  assert.equal((await call(instalments, request)).status, 404, "off by default");

  process.env.PAY_INVOICE_ENABLED = "1";
  for (const bad of ["{", "null", {}, { amount: "1250" }, { invoice: "ABC-0001" }]) assert.equal((await call(lookup, bad)).status, 400, JSON.stringify(bad));
  assert.equal((await call(lookup, details)).status, 503, "no Stripe keys");
  process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
  assert.equal((await call(lookup, details)).status, 503, "a secret key alone is not enough");
  delete process.env.STRIPE_SECRET_KEY;

  for (const bad of [{ months: "12 months" }, { upfront: "x" }, { name: "" }, { email: "nope" }, { amount: "0" }, { invoice: "!" }]) {
    assert.equal((await call(instalments, { ...request, ...bad })).status, 400, JSON.stringify(bad));
  }
  assert.equal((await call(instalments, { ...request, company_url: "http://spam.test" })).status, 200);
  assert.equal(mails.length, 0, "refused requests and bots send nothing");
  assert.equal((await call(instalments, { ...request, name: "Sam\r\nLee" })).status, 200);
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, "founder@example.test");
  assert.equal(mails[0].replyTo, "sam@example.test");
  for (const part of ["ABC-0001", "$1,250.00", "4 months", "Name: Sam Lee", "sam@example.test"]) assert.ok(mails[0].text.includes(part), part);
  mailDown = true;
  assert.equal((await call(instalments, request)).status, 502, "a failed email is never shown as sent");
  mailDown = false;
  for (let i = 0; i < 8; i++) await call(instalments, request);
  assert.equal((await call(instalments, request)).status, 429);
  assert.equal((await call(instalments, request, "203.0.113.2")).status, 200);

  console.log("pay-invoice-test: all checks passed");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
