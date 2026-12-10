/**
 * Signs a harmless Stripe event locally and posts it to a running copy of the
 * site, to prove webhook verification (constructEventAsync + Web Crypto) works
 * on that runtime. The event type is one the handler ignores, so nothing is
 * written or sent. Use TEST secrets only, never the live signing secret.
 *
 *   STRIPE_WEBHOOK_SECRET=whsec_... node scripts/stripe-webhook-check.mjs http://127.0.0.1:4173
 */
import assert from "node:assert/strict";
import Stripe from "stripe";

const base = (process.argv[2] || "http://127.0.0.1:4173").replace(/\/$/, "");
const secret = process.env.STRIPE_WEBHOOK_SECRET;
if (!secret) {
  console.error("STRIPE_WEBHOOK_SECRET is required (the same test value the server runs with).");
  process.exit(2);
}

const payload = JSON.stringify({ id: `evt_check_${Date.now()}`, object: "event", type: "growvera.check", data: { object: { id: "obj_check" } } });
const header = Stripe.webhooks.generateTestHeaderString({ payload, secret });
const post = (sig) => fetch(`${base}/api/stripe-webhook`, { method: "POST", headers: { "stripe-signature": sig, "content-type": "application/json" }, body: payload });

const ok = await post(header);
assert.equal(ok.status, 200, `valid signature: ${ok.status} ${await ok.text()}`);
const tampered = await post(header.replace(/v1=([0-9a-f])/, (_, c) => `v1=${c === "0" ? "1" : "0"}`));
assert.equal(tampered.status, 400, "tampered signature must be 400");
const missing = await post("");
assert.equal(missing.status, 400, "missing signature must be 400");
console.log("stripe webhook check passed (valid 200, tampered 400, missing 400)");
