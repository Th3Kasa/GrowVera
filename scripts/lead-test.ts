/**
 * Offline regression for the free-check lead route (CI runs it): founder
 * alerts, first-touch attribution, explicit consent, honest repeat handling
 * and the marketing-consent guard on the shared mail sender.
 *
 * Nothing leaves the process. Airtable is an in-memory fake behind fetch,
 * SMTP is a fake nodemailer transport and GitHub dispatch is a counter. Any
 * other network call fails the test.
 *
 *   npm run lead:test
 */
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";

const AIRTABLE_ENV = { AIRTABLE_API_KEY: "pat_fake", AIRTABLE_BASE_ID: "appFake" };
Object.assign(process.env, { ...AIRTABLE_ENV, ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test", GITHUB_DISPATCH_TOKEN: "ghp_fake", UNSUBSCRIBE_SECRET: "lead-test-secret" });

interface SentMail {
  to: string;
  subject: string;
  text: string;
}
const mails: SentMail[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: SentMail) => {
    mails.push({ to: m.to, subject: m.subject, text: m.text });
    return { messageId: "fake" };
  },
});
const founderMails = () => mails.filter((m) => m.to === "founder@example.test");

type Row = { id: string; createdTime: string; fields: Record<string, unknown> };
const tables = new Map<string, Row[]>();
const rows = (t: string) => tables.get(t) ?? tables.set(t, []).get(t)!;
let failing = false;
/** What Airtable answers while `failing` (default: a 503 outage). */
let failure: { status: number; body: unknown } = { status: 503, body: { error: "SERVICE_UNAVAILABLE" } };
let failPatch = false;
/** Only reads fail (a 503 on GET): writes still land. */
let failGet = false;
/** Reads of these tables fail (503); other tables work. */
let failGetTables = new Set<string>();
/** Writes to these tables throw (a network error, not an HTTP status). */
let throwPostTables = new Set<string>();
/** Fields the fake base does not have: a write naming one gets Airtable's 422 UNKNOWN_FIELD_NAME. */
let missingFields = new Set<string>();
let dispatches = 0;
let nextId = 1;

function matches(formula: string | null, fields: Record<string, unknown>): boolean {
  if (!formula) return true;
  const conds = [...formula.matchAll(/(LOWER\()?\{(\w+)\}\)?\s*=\s*'((?:\\'|[^'])*)'/g)].map((m) => ({ lower: !!m[1], field: m[2], value: m[3].replace(/\\'/g, "'") }));
  return conds.every((c) => (c.lower ? String(fields[c.field] ?? "").toLowerCase() : String(fields[c.field] ?? "")) === c.value);
}

globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.hostname === "api.github.com") {
    // workflow_dispatch on deliver.yml: the token needs only Actions: write (not Contents, as repository_dispatch would).
    assert.equal(url.pathname, "/repos/th3kasa/growvera/actions/workflows/deliver.yml/dispatches");
    const sent = JSON.parse(String(init?.body ?? "{}"));
    assert.equal(sent.ref, "main");
    assert.equal(typeof sent.inputs?.lead, "string");
    dispatches++;
    return new Response(null, { status: 204 });
  }
  if (url.hostname !== "api.airtable.com") throw new Error(`unexpected network call in lead test: ${url.href}`);
  if (failing) return new Response(JSON.stringify(failure.body), { status: failure.status });
  const table = decodeURIComponent(url.pathname.split("/")[3] ?? "");
  const method = init?.method ?? "GET";
  if (method === "POST" && throwPostTables.has(table)) throw new TypeError("fetch failed");
  if ((failGet || failGetTables.has(table)) && method === "GET") return new Response(JSON.stringify({ error: "SERVICE_UNAVAILABLE" }), { status: 503 });
  if (method === "GET") {
    const max = Number(url.searchParams.get("maxRecords") || 0);
    const found = rows(table).filter((r) => matches(url.searchParams.get("filterByFormula"), r.fields));
    return Response.json({ records: max ? found.slice(0, max) : found });
  }
  const body = JSON.parse(String(init?.body ?? "{}")) as { records: { id?: string; fields: Record<string, unknown> }[] };
  if (body.records.some((r) => Object.keys(r.fields).some((k) => missingFields.has(k)))) {
    return new Response(JSON.stringify({ error: { type: "UNKNOWN_FIELD_NAME" } }), { status: 422 });
  }
  if (method === "POST") {
    const created = body.records.map((r) => ({ id: `rec${nextId++}`, createdTime: new Date().toISOString(), fields: { ...r.fields } }));
    rows(table).push(...created);
    return Response.json({ records: created });
  }
  if (method === "PATCH") {
    if (failPatch) return new Response(JSON.stringify({ error: { type: "UNKNOWN_FIELD_NAME" } }), { status: 422 });
    for (const u of body.records) Object.assign(rows(table).find((r) => r.id === u.id)?.fields ?? {}, u.fields);
    return Response.json({ records: body.records });
  }
  throw new Error(`unexpected Airtable ${method}`);
}) as typeof fetch;

const leads = () => rows("Leads");
const postForm = async (route: (r: NextRequest) => Promise<Response>, form: Record<string, string>) => {
  const res = await route(new NextRequest("https://www.growvera.com.au/api/lead", { method: "POST", body: new URLSearchParams(form).toString(), headers: { "content-type": "application/x-www-form-urlencoded" } }));
  return { status: res.status, location: res.headers.get("location") ?? "" };
};
const post = async (route: (r: NextRequest) => Promise<Response>, body: unknown) => {
  const res = await route(new NextRequest("https://www.growvera.com.au/api/lead", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
};

const base = (email: string, extra: Record<string, unknown> = {}) => ({
  name: "Sam Owner",
  business: "Cronulla Rapid Plumbing",
  trade: "Plumber",
  suburb: "Cronulla NSW",
  email,
  website: "example.com.au",
  teamSize: "2-5",
  jobValue: "500-2000",
  capacity: "5-15",
  findsVia: "referrals",
  interest: "check",
  consentVersion: "consent-v3",
  consentMarketing: false,
  ...extra,
});

/** Step 1 only: the four fields and the trade, as the form sends them before the optional questions. */
const bare = (email: string, extra: Record<string, unknown> = {}) => ({
  name: "Sam Owner",
  business: "Cronulla Rapid Plumbing",
  trade: "solar installer",
  suburb: "Cronulla NSW",
  email,
  consentVersion: "consent-v3",
  consentMarketing: false,
  ...extra,
});

async function main() {
  const { POST } = await import("../src/app/api/lead/route");
  const { CONSENT_LABELS } = await import("../src/lib/consent");
  const { findBannedClaims } = await import("../src/lib/claims");
  const { cleanAttribution, sourceFor, recordFirstTouch, readFirstTouch, touchFromLocation, sanitiseCode } = await import("../src/lib/attribution");
  const { sendClientEmail } = await import("../src/lib/clientMail");
  const { fitScore, fitReason, bookingLink, pushBooking, QUESTIONS, INTERESTS } = await import("../src/lib/qualify");
  const { SITE } = await import("../src/lib/site");
  const reset = () => {
    mails.length = 0;
    tables.clear();
    dispatches = 0;
    missingFields = new Set();
  };

  // ===== 1. accepted request: one founder alert, row carries attribution and consent
  {
    reset();
    const attribution = { code: "k7q2", utmSource: "letter", utmMedium: "mail", utmCampaign: "nov-batch", referrer: "https://example.org/a/b?secret=1", landingPath: "/?c=K7Q2", firstSeenAt: new Date().toISOString() };
    const r = await post(POST, base("owner1@example.test", { attribution, consentMarketing: true, name: "Pat Owner", phone: "0400 000 000" }));
    assert.deepEqual([r.status, r.json.queued], [200, true]);
    assert.equal(leads().length, 1);
    const f = leads()[0].fields;
    assert.equal(f.Status, "mini_requested");
    assert.equal(f.Code, "K7Q2");
    assert.equal(f.UtmSource, "letter");
    assert.equal(f.UtmCampaign, "nov-batch");
    assert.equal(f.Referrer, "https://example.org/a/b", "referrer stored without its query string");
    assert.equal(f.LandingPath, "/");
    assert.ok(f.FirstSeenAt);
    assert.equal(f.Source, "Letter", "code + utm_medium mail → Letter");
    assert.deepEqual([f.ConsentResult, f.ConsentMarketing, f.ConsentText], [true, true, "consent-v3"]);
    assert.ok(!Number.isNaN(Date.parse(String(f.ConsentAt))));
    assert.ok(!Object.keys(f).some((k) => /^ip/i.test(k)), "no IP stored");
    assert.equal(dispatches, 1);
    assert.equal(founderMails().length, 1, "one founder alert");
    const t = founderMails()[0].text;
    for (const needle of ["owner1@example.test", "Plumber", "Cronulla NSW", "0400 000 000", "code: K7Q2", "utmSource: letter", "marketing email: yes", "consent-v3", "Source: Letter"]) assert.ok(t.includes(needle), `alert includes ${needle}`);
    assert.deepEqual(
      [f.TeamSize, f.JobValueBand, f.CapacityBand, f.FindsCustomersVia, f.Interest, f.FitScore],
      ["2–5", "A$500–2,000", "5–15", "Referrals", "Just the free Scorecard", "B"],
      "qualification answers stored as labels, with the FitScore",
    );
    assert.equal(founderMails()[0].subject, "[B] New free check request: Cronulla Rapid Plumbing (Plumber, Cronulla NSW)");
    assert.ok(t.startsWith("Fit: B (neither A nor C rule matched)\n  Team size: 2–5\n  Typical job: A$500–2,000\n"), "fit and answers lead the alert");
    console.log("✓ accepted: 1 row with attribution + consent + qualification, 1 [B] founder alert, 1 dispatch");
  }

  // ===== 2. ?utm_source=x and c=K7Q2 via the same helper the browser uses
  {
    reset();
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    recordFirstTouch(storage, touchFromLocation("?utm_source=x&c=k7q2", "https://www.google.com/search?q=1", "/"));
    const r = await post(POST, base("owner2@example.test", { attribution: readFirstTouch(storage) }));
    assert.equal(r.status, 200);
    const f = leads()[0].fields;
    assert.deepEqual([f.Code, f.UtmSource, f.Source, f.Referrer], ["K7Q2", "x", "x", "https://www.google.com/search"]);
    console.log("✓ ?utm_source=x and c=K7Q2 reach the row (Source = utm_source)");
  }

  // ===== 3. Source fallbacks
  {
    const a = (o: Record<string, string>) => cleanAttribution(o);
    assert.equal(sourceFor(a({ code: "K7Q2", utmMedium: "call" })), "Call");
    assert.equal(sourceFor(a({ code: "K7Q2", utmSource: "flyer" })), "flyer", "unknown code channel falls through to utm_source");
    assert.equal(sourceFor(a({ referrer: "https://www.facebook.com/x" })), "facebook.com");
    assert.equal(sourceFor(a({ referrer: "https://www.growvera.com.au/audit" })), "Direct", "own-site referrer is not a source");
    assert.equal(sourceFor(a({})), "Direct");
    console.log("✓ Source: Letter/Call → utm_source → referrer host → Direct");
  }

  // ===== 4. consent: sending the form is the result consent (consent-v3); older wording is rejected
  {
    reset();
    for (const bad of [{ consentVersion: "consent-v0" }, { consentVersion: "consent-v1" }, { consentVersion: "consent-v2" }, { consentVersion: undefined }]) {
      const r = await post(POST, base("owner4@example.test", bad));
      assert.equal(r.status, 400, JSON.stringify(bad));
      assert.match(String(r.json.error), /reload/i);
    }
    assert.equal(leads().length, 0);
    assert.equal(founderMails().length, 0);
    const r = await post(POST, base("owner4@example.test", { consentMarketing: false }));
    assert.equal(r.status, 200);
    assert.equal(leads()[0].fields.ConsentMarketing, false, "unticked marketing is stored false");
    assert.deepEqual([leads()[0].fields.ConsentResult, leads()[0].fields.ConsentText], [true, "consent-v3"], "sending is the result consent");
    const b = await post(POST, { ...base("owner4b@example.test"), consentMarketing: undefined });
    assert.equal(b.status, 200);
    assert.equal(leads()[1].fields.ConsentMarketing, false, "absent marketing is false");
    const c = await post(POST, base("owner4c@example.test", { consentResult: false, consentMarketing: true }));
    assert.equal(c.status, 200, "consent-v3 has no result box to tick");
    assert.equal(leads()[2].fields.ConsentMarketing, true);
    assert.ok(!findBannedClaims(`${CONSENT_LABELS.result} ${CONSENT_LABELS.marketing}`).length, "consent labels pass the claims guard");
    console.log("✓ consent-v3: sending is the result consent; marketing only when ticked; consent-v0/v1/v2 rejected");
  }

  // ===== 5. honeypot
  {
    reset();
    const r = await post(POST, base("bot@example.test", { company_url: "http://spam.test" }));
    assert.deepEqual([r.status, r.json.queued], [200, true]);
    assert.equal(leads().length, 0);
    assert.equal(founderMails().length, 0);
    assert.equal(dispatches, 0);
    console.log("✓ honeypot: 200, no row, no alert");
  }

  // ===== 6. repeat within 7 days
  {
    reset();
    assert.equal((await post(POST, base("repeat@example.test"))).json.queued, true);
    mails.length = 0;
    dispatches = 0;
    const r = await post(POST, base("Repeat@Example.test"));
    assert.deepEqual([r.status, r.json.queued, r.json.reason], [200, false, "recent_request"]);
    assert.equal(leads().length, 1);
    assert.equal(mails.length, 0);
    assert.equal(dispatches, 0);
    console.log("✓ repeat: {queued:false, reason:recent_request}, nothing new queued, no alert");
  }

  // ===== 7. CRM store failure, and Airtable unset
  {
    reset();
    failing = true;
    const r = await post(POST, base("fail@example.test", { attribution: { code: "K7Q2" } }));
    failing = false;
    assert.equal(r.status, 502);
    assert.equal(r.json.queued, false);
    assert.equal(founderMails().length, 1, "alert attempted");
    assert.match(founderMails()[0].subject, /NOT stored/);
    for (const needle of ["fail@example.test", "Plumber", "Cronulla NSW", "example.com.au", "code: K7Q2", "result email: yes"]) assert.ok(founderMails()[0].text.includes(needle), `failure alert includes ${needle}`);
    assert.equal(dispatches, 0);

    // Rate limit and the Free plan's monthly API cap: same path, the full lead reaches the founder.
    for (const f of [
      { status: 429, body: { errors: [{ error: "RATE_LIMIT_REACHED" }] } },
      { status: 429, body: { errors: [{ error: "PUBLIC_API_BILLING_LIMIT_EXCEEDED", message: "billing limit exceeded" }] } },
    ]) {
      reset();
      failing = true;
      failure = f;
      const r2 = await post(POST, base("capped@example.test"));
      failing = false;
      failure = { status: 503, body: { error: "SERVICE_UNAVAILABLE" } };
      assert.equal(r2.status, 502, "visitor is told it was not stored (and to email us)");
      assert.equal(founderMails().length, 1);
      assert.match(founderMails()[0].subject, /NOT stored/);
      for (const needle of ["capped@example.test", "Plumber", "Cronulla NSW"]) assert.ok(founderMails()[0].text.includes(needle), `${JSON.stringify(f.body)} alert includes ${needle}`);
    }

    reset();
    delete process.env.AIRTABLE_API_KEY;
    delete process.env.AIRTABLE_BASE_ID;
    const u = await post(POST, base("unset@example.test"));
    Object.assign(process.env, AIRTABLE_ENV);
    assert.equal(u.status, 502);
    assert.equal(founderMails().length, 1, "alert attempted with Airtable unset");
    assert.ok(founderMails()[0].text.includes("unset@example.test"));
    console.log("✓ store failure and Airtable unset: founder alert with full payload, 502");
  }

  // ===== 8. malicious / oversized attribution
  {
    reset();
    const evil = "x".repeat(5000);
    const r = await post(POST, base("evil@example.test", {
      attribution: {
        code: "K7Q2<script>alert(1)</script>",
        utmSource: `${evil}`,
        utmMedium: "a\u0000b\nc‮d",
        utmCampaign: { nested: true },
        utmTerm: 42,
        referrer: "javascript:alert(1)",
        landingPath: "//evil.example/steal",
        firstSeenAt: "2999-01-01T00:00:00Z",
      },
    }));
    assert.equal(r.status, 200);
    const f = leads()[0].fields;
    assert.equal(f.Code, undefined, "bad code is dropped");
    assert.equal(String(f.UtmSource).length, 100);
    assert.equal(f.UtmMedium, "a b c d");
    assert.equal(f.UtmCampaign, undefined);
    assert.equal(f.UtmTerm, undefined);
    assert.equal(f.Referrer, undefined);
    assert.equal(f.LandingPath, undefined);
    assert.equal(f.FirstSeenAt, undefined);
    assert.equal(sanitiseCode("a".repeat(17)), "");
    assert.equal(sanitiseCode(" k7-q2 "), "K7-Q2");
    assert.equal(cleanAttribution({ referrer: `https://example.org/${"p".repeat(900)}` }).referrer.length, 300);
    assert.equal(cleanAttribution("not an object").code, "");
    console.log("✓ malicious/oversized attribution trimmed or dropped");
  }

  // ===== 9. first-touch storage: kept 90 days, code can be added, expires
  {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const t0 = Date.now();
    recordFirstTouch(storage, touchFromLocation("?utm_source=first", "", "/audit", t0), t0);
    recordFirstTouch(storage, touchFromLocation("?utm_source=second", "", "/", t0 + 1000), t0 + 1000);
    assert.equal(readFirstTouch(storage, t0 + 2000).utmSource, "first", "first touch wins");
    recordFirstTouch(storage, touchFromLocation("?c=zz9", "", "/", t0 + 3000), t0 + 3000);
    assert.deepEqual([readFirstTouch(storage, t0 + 4000).utmSource, readFirstTouch(storage, t0 + 4000).code], ["first", "ZZ9"], "a later code is added to the first touch");
    assert.equal(readFirstTouch(storage, t0 + 91 * 86_400_000).utmSource, "", "expired after 90 days");
    recordFirstTouch(storage, touchFromLocation("?utm_source=third", "", "/", t0 + 91 * 86_400_000), t0 + 91 * 86_400_000);
    assert.equal(readFirstTouch(storage, t0 + 91 * 86_400_000 + 1000).utmSource, "third");
    const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    recordFirstTouch(broken, touchFromLocation("?c=K7Q2", "", "/"));
    assert.equal(readFirstTouch(broken).code, "", "blocked storage degrades quietly");
    console.log("✓ first touch kept 90 days; code added later; expires; blocked storage is safe");
  }

  // ===== 9b. an existing lead whose update Airtable rejects is not reported as stored
  {
    reset();
    leads().push({ id: "recOld", createdTime: "", fields: { LeadId: "web-old", Email: "old@example.test", Status: "mini_sent", UpdatedAt: "2026-01-01T00:00:00.000Z", AuditAt: "2026-01-01T00:00:00.000Z" } });
    failPatch = true;
    const r = await post(POST, base("old@example.test"));
    failPatch = false;
    assert.deepEqual([r.status, r.json.queued], [502, false], "rejected update → 502, not queued");
    assert.equal(dispatches, 0, "no delivery dispatched");
    assert.ok(founderMails().some((m) => m.subject.startsWith("[B] Lead NOT stored")), "founder told it was not stored");
    console.log("✓ rejected update on an existing lead: 502 and a not-stored alert");
  }

  // ===== 10. marketing mail only to leads who opted in
  {
    reset();
    await post(POST, base("optin@example.test", { consentMarketing: true }));
    await post(POST, base("optout@example.test", { consentMarketing: false }));
    leads().push({ id: "recProspect", createdTime: "", fields: { LeadId: "gm-1", Email: "prospect@example.test", Status: "ready", Source: "gmaps" } });
    mails.length = 0;
    const send = (to: string) => sendClientEmail({ to, subject: "Hello", text: "x", kind: "marketing", sender: "acquisition" });
    const out = await send("optout@example.test");
    assert.deepEqual([out.ok, out.reason], [false, "no marketing consent from this person"]);
    assert.equal(mails.length, 0);
    assert.ok((await send("optin@example.test")).ok, "opted-in lead can receive marketing");
    assert.deepEqual([(await send("prospect@example.test")).ok, mails.length], [false, 1], "a public-listing prospect without recorded consent is blocked (no cold email)");
    assert.equal((await send("stranger@example.test")).ok, false, "an address with no Leads row is blocked");
    assert.ok((await sendClientEmail({ to: "optout@example.test", subject: "Report", text: "x", kind: "transactional", automated: true, sender: "delivery" })).ok, "the requested result still sends");
    console.log("✓ marketing send: default deny; allowed only with ConsentMarketing; result email unaffected");
  }

  // ===== the do-not-contact check fails closed; an opt-out is never lost
  {
    reset();
    await post(POST, base("optin2@example.test", { consentMarketing: true }));
    mails.length = 0;
    const marketing = () => sendClientEmail({ to: "optin2@example.test", subject: "Hello", text: "x", kind: "marketing", sender: "acquisition" });
    const agentMail = () => sendClientEmail({ to: "optin2@example.test", subject: "Re: your question", text: "x", kind: "transactional", sender: "client_relations" });
    const receipt = () => sendClientEmail({ to: "optin2@example.test", subject: "Receipt", text: "x", kind: "transactional", automated: true, sender: "delivery" });
    failGet = true;
    for (const [name, send] of [["marketing", marketing], ["agent-written", agentMail]] as const) {
      const r = await send();
      assert.ok(!r.ok && /could not check the do-not-contact list/.test(r.reason ?? ""), `Airtable 503: ${name} email refused (${r.reason})`);
    }
    assert.equal(mails.length, 0);
    const { createUnsubscribeToken } = await import("../src/lib/unsubscribe");
    const { POST: unsubscribe } = await import("../src/app/api/unsubscribe/route");
    const t = createUnsubscribeToken("outage@example.test");
    const u = await unsubscribe(new NextRequest(`https://www.growvera.com.au/api/unsubscribe?t=${encodeURIComponent(t)}`, { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } }));
    assert.ok(u.status < 500);
    assert.ok(rows("Suppression").some((r) => r.fields.Email === "outage@example.test"), "an unsubscribe during a read outage is still recorded");
    failGet = false;
    const saved = { ...AIRTABLE_ENV };
    delete process.env.AIRTABLE_API_KEY;
    delete process.env.AIRTABLE_BASE_ID;
    const r = await agentMail();
    assert.ok(!r.ok && /could not check the do-not-contact list/.test(r.reason ?? ""), `no CRM configured: refused (${r.reason})`);
    const rec = await receipt();
    assert.ok(rec.ok, `the automated receipt the person asked for skips the check and still sends (${rec.reason})`);
    Object.assign(process.env, saved);
    // The throttle and the 6-a-day ceiling fail closed too: Messages unreadable, Suppression fine.
    failGetTables = new Set(["Messages"]);
    const t1 = await agentMail();
    assert.ok(!t1.ok && /could not check recent sends/.test(t1.reason ?? ""), `Messages unreadable: refused (${t1.reason})`);
    const t2 = await marketing();
    assert.ok(!t2.ok && /could not check recent sends/.test(t2.reason ?? ""), `marketing refused too (${t2.reason})`);
    const t3 = await receipt();
    assert.ok(t3.ok, `the automated receipt the person asked for still sends (${t3.reason})`);
    failGetTables = new Set();

    // The Suppression write throws (network error): the founder is still alerted, and nobody is told "you're unsubscribed".
    mails.length = 0;
    throwPostTables = new Set(["Suppression"]);
    const t4 = createUnsubscribeToken("throws@example.test");
    const oc = await unsubscribe(new NextRequest(`https://www.growvera.com.au/api/unsubscribe?t=${encodeURIComponent(t4)}`, { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const ocText = await oc.text();
    assert.equal(oc.status, 200, ocText);
    assert.ok(!/You are unsubscribed/i.test(ocText) && /within 2 business days/.test(ocText), `one-click: neutral text (${ocText})`);
    assert.ok(founderMails().some((m) => /Unsubscribe NOT recorded/.test(m.subject) && m.subject.includes("throws@example.test")), "the founder is alerted to add it by hand");
    const form = await unsubscribe(new NextRequest("https://www.growvera.com.au/api/unsubscribe", { method: "POST", body: new URLSearchParams({ t: t4 }).toString(), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const loc = form.headers.get("location") ?? "";
    assert.ok(/status=recorded/.test(loc) && !/[?&]r=/.test(loc), `form: the neutral page, no receipt (${loc})`);
    throwPostTables = new Set();
    console.log("✓ do-not-contact check fails closed (read outage, no CRM); an unsubscribe during an outage still records; throttle fails closed");
  }


  // ===== 11. business name required, website optional, phone checked
  {
    reset();
    for (const business of ["", "   ", undefined]) {
      const r = await post(POST, base("nobiz@example.test", { business }));
      assert.deepEqual([r.status, r.json.error], [400, "Please add your business name."], `business ${JSON.stringify(business)}`);
    }
    for (const name of ["", "  ", undefined]) {
      const r = await post(POST, base("noname@example.test", { name }));
      assert.deepEqual([r.status, r.json.error], [400, "Please add your name."], `name ${JSON.stringify(name)}`);
    }
    const { validateIntake } = await import("../src/lib/intake");
    assert.ok(validateIntake({ business: "B", trade: "Plumber", suburb: "Cronulla NSW", email: "" }, { emailOptional: true }).ok, "the paid checkout path still accepts no name");
    assert.equal((await post(POST, base("nobiz@example.test", { website: "not a website" }))).status, 400, "a given website is still validated");
    assert.equal((await post(POST, base("nobiz@example.test", { phone: "12345" }))).status, 400, "a given phone must be Australian");
    assert.equal(leads().length, 0);
    assert.equal(founderMails().length, 0);
    const r = await post(POST, base("nosite@example.test", { website: "", phone: "+61 412 345 678" }));
    assert.deepEqual([r.status, r.json.queued], [200, true], "no website is fine");
    assert.equal(leads()[0].fields.Website, undefined);
    assert.equal(leads()[0].fields.Business, "Cronulla Rapid Plumbing");
    assert.equal(leads()[0].fields.Phone, "+61 412 345 678");
    console.log("✓ business name and your name required (400; checkout unaffected); website optional; phone checked when given");
  }

  // ===== 12. every qualification answer must be one of the listed values
  {
    reset();
    const bad: Record<string, unknown>[] = [
      ...QUESTIONS.map((q) => ({ [q.key]: undefined })),
      ...QUESTIONS.map((q) => ({ [q.key]: "something-else" })),
      { teamSize: "Just me" }, // a label, not a value
      { jobValue: ["2000-10000"] },
      { interest: { value: "call" } },
      { capacity: "5-15 " + "x".repeat(300) },
    ];
    for (const extra of bad) {
      const r = await post(POST, base("q@example.test", extra));
      assert.equal(r.status, 400, JSON.stringify(extra).slice(0, 80));
      assert.match(String(r.json.error), /^Please (answer|choose an answer from the list for) "/);
    }
    assert.equal(leads().length, 0, "nothing stored");
    assert.equal(founderMails().length, 0);
    console.log(`✓ invalid or missing qualification answers → 400 (${bad.length} cases), nothing stored`);
  }

  // ===== 13. FitScore rules and the alert prefix
  {
    const q = (o: Record<string, string>) => ({ teamSize: "2-5", jobValue: "500-2000", capacity: "5-15", findsVia: "google", interest: "check", ...o }) as Parameters<typeof fitScore>[0];
    const cases: [Record<string, string>, string][] = [
      [{ interest: "call" }, "A"],
      [{ teamSize: "solo", jobValue: "under-500", capacity: "under-5", interest: "call" }, "A"],
      [{ jobValue: "2000-10000", capacity: "5-15" }, "A"],
      [{ jobValue: "over-10000", capacity: "40+" }, "A"],
      [{ teamSize: "6-15", jobValue: "under-500", capacity: "15-40" }, "A"],
      [{ teamSize: "16+", capacity: "5-15" }, "A"],
      [{ jobValue: "over-10000", capacity: "under-5" }, "B"],
      [{ teamSize: "16+", capacity: "under-5" }, "B"],
      [{}, "B"],
      [{ teamSize: "solo", jobValue: "under-500", capacity: "5-15" }, "B"],
      [{ teamSize: "solo", jobValue: "under-500", capacity: "under-5" }, "C"],
    ];
    for (const [o, want] of cases) assert.equal(fitScore(q(o)), want, JSON.stringify(o));
    assert.equal(fitReason(q({ interest: "call" })), "asked for a call");
    assert.equal(pushBooking(q({ teamSize: "solo", jobValue: "under-500", capacity: "under-5" })), false, "C without a call ask gets the softer booking");
    assert.equal(pushBooking(q({})), true);

    reset();
    await post(POST, base("a@example.test", { interest: "call" }));
    await post(POST, base("c@example.test", { teamSize: "solo", jobValue: "under-500", capacity: "under-5" }));
    assert.deepEqual(founderMails().map((m) => m.subject.slice(0, 4)), ["[A] ", "[C] "]);
    assert.deepEqual(leads().map((l) => [l.fields.FitScore, l.fields.Interest]), [["A", INTERESTS[1].label], ["C", "Just the free Scorecard"]]);
    assert.ok(founderMails()[0].text.startsWith("Fit: A (asked for a call)"));
    console.log(`✓ FitScore A/B/C (${cases.length} cases); subject prefixed [A]/[B]/[C]`);
  }

  // ===== 14. qualification fields missing in Airtable: stored without them, founder told
  {
    reset();
    missingFields = new Set(["TeamSize", "FitScore"]);
    const r = await post(POST, base("nofields@example.test", { interest: "call" }));
    assert.deepEqual([r.status, r.json.queued], [200, true], "the request is not lost");
    assert.equal(leads().length, 1);
    assert.equal(leads()[0].fields.FitScore, undefined);
    assert.equal(leads()[0].fields.Interest, undefined, "all qualification fields dropped together");
    assert.equal(leads()[0].fields.Email, "nofields@example.test");
    assert.equal(dispatches, 1);
    const t = founderMails()[0].text;
    assert.match(founderMails()[0].subject, /^\[A\] New free check request/);
    assert.ok(t.includes("NOT stored on the row") && t.includes("TeamSize, JobValueBand, CapacityBand, FindsCustomersVia, Interest, FitScore"), "alert names the fields to create");
    assert.ok(t.includes("Wants: The Scorecard, then a call"), "answers are in the alert");
    console.log("✓ Leads without the qualification fields: lead stored without them, alert says so");
  }

  // ===== 15. the form without JavaScript: urlencoded post → 303 to /audit/received
  {
    reset();
    const form = { ...(base("nojs@example.test") as Record<string, unknown>), consentMarketing: "on", website: "" } as Record<string, string>;
    delete (form as Record<string, unknown>).attribution;
    const ok = await postForm(POST, form);
    assert.equal(ok.status, 303);
    assert.equal(new URL(ok.location).pathname + new URL(ok.location).search, "/audit/received?s=ok");
    assert.deepEqual([leads()[0].fields.ConsentResult, leads()[0].fields.ConsentMarketing, leads()[0].fields.FitScore], [true, true, "B"]);
    const again = await postForm(POST, form);
    assert.ok(again.location.endsWith("/audit/received?s=recent"));
    assert.ok((await postForm(POST, { ...form, email: "nojs2@example.test", consentVersion: "consent-v2" })).location.endsWith("/audit/received?s=invalid"), "out-of-date consent wording");
    assert.ok((await postForm(POST, { ...form, email: "nojs3@example.test", teamSize: "lots" })).location.endsWith("/audit/received?s=invalid"));
    failing = true;
    assert.ok((await postForm(POST, { ...form, email: "nojs4@example.test" })).location.endsWith("/audit/received?s=error"));
    failing = false;
    const bot = await postForm(POST, { ...form, email: "bot2@example.test", company_url: "x" });
    assert.ok(bot.location.endsWith("/audit/received?s=ok"));
    assert.equal(leads().length, 1, "only the first form post stored a row");
    const step1 = await postForm(POST, { ...bare("nojs5@example.test"), consentVersion: "consent-v3", consentMarketing: "" } as Record<string, string>);
    assert.ok(step1.location.endsWith("/audit/received?s=ok"), "the step-1 post without answers is accepted");
    assert.equal(leads()[1].fields.FitScore, undefined, "no answers, no FitScore");
    console.log("✓ no-JS form post: 303 to /audit/received?s=ok|recent|invalid|error");
  }

  // ===== 15b. the five answers are optional: step 1 stores the lead, a token lets the browser add them
  {
    reset();
    const { verifyQualifyToken } = await import("../src/lib/unsubscribe");
    const created = await post(POST, bare("noans@example.test", { consentMarketing: true }));
    assert.deepEqual([created.status, created.json.queued], [200, true]);
    assert.ok(verifyQualifyToken(created.json.qualifyToken).ok, "a token is returned when UNSUBSCRIBE_SECRET is set");
    const f = leads()[0].fields;
    assert.deepEqual([f.Status, f.TeamSize, f.FitScore, f.Interest, f.ConsentMarketing], ["mini_requested", undefined, undefined, undefined, true]);
    assert.equal(founderMails()[0].subject, "[?] New free check request: Cronulla Rapid Plumbing (solar installer, Cronulla NSW)");
    assert.ok(founderMails()[0].text.startsWith("No qualifying answers yet.\n"), "alert says there are no answers yet");
    assert.equal(dispatches, 1);

    const partial = await post(POST, bare("partial@example.test", { teamSize: "2-5" }));
    assert.equal(partial.status, 400, "some answers but not all five");
    assert.match(String(partial.json.error), /^Please answer "What is a typical job worth\?"/);
    assert.equal(leads().length, 1, "a partial answer set stores nothing");

    delete process.env.UNSUBSCRIBE_SECRET;
    const unset = await post(POST, bare("nosecret@example.test"));
    Object.assign(process.env, { UNSUBSCRIBE_SECRET: "lead-test-secret" });
    assert.deepEqual([unset.status, unset.json.queued], [200, true]);
    assert.equal("qualifyToken" in unset.json, false, "no token when the secret is unset");
    console.log("✓ no answers: lead stored, [?] alert, token only when UNSUBSCRIBE_SECRET is set; partial answers → 400");
  }

  // ===== 15c. POST /api/lead/qualify: token, answers, FitScore, alert, failures
  {
    reset();
    const { POST: QUALIFY } = await import("../src/app/api/lead/qualify/route");
    const { createQualifyToken } = await import("../src/lib/unsubscribe");
    const send = async (body: unknown) => {
      const res = await QUALIFY(new NextRequest("https://www.growvera.com.au/api/lead/qualify", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
      return { status: res.status, json: (await res.json()) as Record<string, unknown> };
    };
    const answers = { website: "qual-example.test", phone: "0412 345 678", teamSize: "6-15", jobValue: "2000-10000", capacity: "15-40", findsVia: "google", interest: "call" };
    const created = await post(POST, bare("qual@example.test"));
    const token = String(created.json.qualifyToken);
    mails.length = 0;

    const ok = await send({ token, ...answers });
    assert.deepEqual([ok.status, ok.json.ok, ok.json.fit], [200, true, "A"]);
    const f = leads()[0].fields;
    assert.deepEqual([f.TeamSize, f.JobValueBand, f.CapacityBand, f.FindsCustomersVia, f.Interest, f.FitScore], ["6–15", "A$2,000–10,000", "15–40", "Google search", INTERESTS[1].label, "A"]);
    assert.ok(String(f.Website).includes("qual-example.test"), "website stored");
    assert.equal(f.Phone, "0412 345 678", "mobile stored");
    assert.equal(founderMails()[0].subject, "[A] Answers for Cronulla Rapid Plumbing");
    assert.ok(founderMails()[0].text.startsWith("Fit: A (asked for a call)"));

    assert.equal((await send({ ...answers })).status, 401, "no token");
    assert.equal((await send({ token: "nonsense", ...answers })).status, 401, "malformed token");
    assert.equal((await send({ token: `${token.slice(0, -2)}xx`, ...answers })).status, 401, "tampered token");
    const expired = createQualifyToken(String(f.LeadId), { now: Date.now() - 25 * 3600 * 1000 });
    assert.equal((await send({ token: expired, ...answers })).status, 401, "token older than 24 hours");
    assert.equal((await send({ token: createQualifyToken("web-ghost"), ...answers })).status, 404, "a lead that no longer exists");

    assert.equal((await send({ token, ...answers, teamSize: "Just me" })).status, 400, "a label is not a value");
    assert.equal((await send({ token, ...answers, website: "not a website" })).status, 400);
    assert.equal((await send({ token, ...answers, phone: "12345" })).status, 400);

    const second = await post(POST, bare("qual2@example.test"));
    failPatch = true;
    const down = await send({ token: String(second.json.qualifyToken), ...answers });
    failPatch = false;
    assert.equal(down.status, 502, "store failure");
    assert.equal(leads().find((l) => l.fields.Email === "qual2@example.test")?.fields.FitScore, undefined, "nothing written when the store fails");

    const third = await post(POST, bare("qual3@example.test"));
    missingFields = new Set(["TeamSize"]);
    mails.length = 0;
    const partialStore = await send({ token: String(third.json.qualifyToken), ...answers });
    missingFields = new Set();
    assert.deepEqual([partialStore.status, partialStore.json.fit], [200, "A"]);
    const row3 = leads().find((l) => l.fields.Email === "qual3@example.test")!.fields;
    assert.deepEqual([row3.TeamSize, row3.Phone], [undefined, "0412 345 678"], "contact details stored when the answer columns are rejected");
    assert.match(founderMails()[0].text, /The answers were NOT stored on the row/);
    console.log("✓ qualify: token checked (missing, malformed, tampered, expired → 401; unknown lead → 404); answers + FitScore + alert; invalid → 400; store failure → 502; rejected columns → contact details kept");
  }

  // ===== 15d. Scorecard v2: numbers, the response-test tick-box, the scorecard name
  {
    reset();
    const { POST: QUALIFY } = await import("../src/app/api/lead/qualify/route");
    const { RESPONSE_TEST_LABEL } = await import("../src/lib/qualify");
    const send = async (body: unknown) => {
      const res = await QUALIFY(new NextRequest("https://www.growvera.com.au/api/lead/qualify", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
      return { status: res.status, json: (await res.json()) as Record<string, unknown> };
    };
    const answers = { teamSize: "2-5", jobValue: "2000-10000", capacity: "5-15", findsVia: "google", interest: "check" };
    const numbers = { avgJobValue: "15,000", leadsPerMonth: "30", leadSpendPerMonth: "1800", jobsWonPerMonth: "3" };
    const DAY = 86_400_000;
    const row = (email: string) => leads().find((l) => l.fields.Email === email)!.fields;

    // (a) the tick-box: consent with the exact wording and time, the test due 1 to 7 days later, and the alert says so
    const a = await post(POST, bare("v2a@example.test"));
    mails.length = 0;
    assert.equal((await send({ token: String(a.json.qualifyToken), ...answers, responseTest: "on" })).status, 200);
    const fa = row("v2a@example.test");
    assert.equal(fa.ResponseTestConsent, true);
    assert.equal(new Date(String(fa.ResponseTestConsentAt)).toISOString(), fa.ResponseTestConsentAt, "consent time is ISO");
    assert.equal(fa.ResponseTestConsentText, RESPONSE_TEST_LABEL);
    const due = Date.parse(String(fa.ResponseTestAt)) - Date.parse(String(fa.ResponseTestConsentAt));
    assert.ok(due >= DAY && due <= 7 * DAY, `test due 1 to 7 days after consent (${due} ms)`);
    assert.match(founderMails()[0].text, /Response test: consented at .*send the labelled test enquiry .*\(Sydney time\)/);
    assert.match(founderMails()[0].text, /Never call\./);
    console.log("✓ response test: consent, wording, test time 1 to 7 days out, alert says Never call");

    // (b) unticked: none of the consent fields are written
    const b = await post(POST, bare("v2b@example.test"));
    assert.equal((await send({ token: String(b.json.qualifyToken), ...answers })).status, 200);
    const fb = row("v2b@example.test");
    assert.deepEqual([fb.ResponseTestConsent, fb.ResponseTestConsentAt, fb.ResponseTestConsentText, fb.ResponseTestAt, fb.ScorecardAnswers], [undefined, undefined, undefined, undefined, undefined], "no consent, no numbers: nothing written");
    console.log("✓ response test unticked: no consent fields written");

    // (c) numbers: stored as JSON, and the alert prices the leak (A$1,800 over 3 jobs is A$600 a job won)
    const c = await post(POST, bare("v2c@example.test"));
    mails.length = 0;
    assert.equal((await send({ token: String(c.json.qualifyToken), ...answers, ...numbers })).status, 200);
    assert.equal(row("v2c@example.test").ScorecardAnswers, JSON.stringify({ avgJobValue: 15000, leadsPerMonth: 30, leadSpendPerMonth: 1800, jobsWonPerMonth: 3 }));
    assert.match(founderMails()[0].text, /Leak \(their numbers\):\n  Cost per job won: A\$600\n/);
    assert.ok(founderMails()[0].text.includes("A$600"), "cost per job won in the alert");
    console.log("✓ numbers: stored as JSON with only the given values; alert shows the leak");

    // (d) a decimal is refused: 400, and nothing is written for this lead
    const d = await post(POST, bare("v2d@example.test"));
    const dRes = await send({ token: String(d.json.qualifyToken), ...answers, leadsPerMonth: "1.5" });
    assert.equal(dRes.status, 400);
    assert.match(String(dRes.json.error), /"New leads a month"/);
    assert.deepEqual([row("v2d@example.test").TeamSize, row("v2d@example.test").ScorecardAnswers], [undefined, undefined], "bad numbers store nothing");
    console.log("✓ bad number: 400 and nothing written");

    // (e) the store rejects ScorecardAnswers: the answers still go in, and the alert says the numbers were not stored
    const e = await post(POST, bare("v2e@example.test"));
    missingFields = new Set(["ScorecardAnswers"]);
    mails.length = 0;
    const eRes = await send({ token: String(e.json.qualifyToken), ...answers, ...numbers });
    missingFields = new Set();
    assert.equal(eRes.status, 200);
    const fe = row("v2e@example.test");
    assert.deepEqual([fe.TeamSize, fe.ScorecardAnswers], ["2–5", undefined], "answers stored, numbers not");
    assert.match(founderMails()[0].text, /The numbers and response-test consent were NOT stored on the row/);
    assert.doesNotMatch(founderMails()[0].text, /The answers were NOT stored/, "the answers themselves were stored");
    console.log("✓ rejected numbers column: answers kept, alert says the numbers were NOT stored");

    // (f) /api/lead: the scorecard name is kept only when it is one of the two known names
    reset();
    const okName = await post(POST, bare("sc1@example.test", { scorecardName: "Lost-Job Scorecard" }));
    assert.deepEqual([okName.status, okName.json.queued], [200, true]);
    assert.equal(row("sc1@example.test").ScorecardName, "Lost-Job Scorecard");
    assert.ok(founderMails()[0].text.includes("Scorecard name: Lost-Job Scorecard"), "the alert names the scorecard");
    const badName = await post(POST, bare("sc2@example.test", { scorecardName: "Hacked" }));
    assert.deepEqual([badName.status, badName.json.queued], [200, true]);
    assert.equal(row("sc2@example.test").ScorecardName, undefined, "an unknown name is ignored");
    assert.ok(founderMails()[1].text.includes("Scorecard name: -"));
    // A store that rejects the column keeps the lead (the retry drops ScorecardName)
    missingFields = new Set(["ScorecardName"]);
    const retry = await post(POST, bare("sc3@example.test", { scorecardName: "Enquiry & Visibility Scorecard" }));
    missingFields = new Set();
    assert.deepEqual([retry.status, retry.json.queued], [200, true]);
    assert.equal(row("sc3@example.test").ScorecardName, undefined, "retry without the column");
    console.log("✓ scorecardName: the two known names are stored, others ignored, and a rejected column is dropped on retry");
  }

  // ===== 16. booking link: Cal.com prefill (name, email, notes)
  {
    const link = new URL(bookingLink(SITE.bookingUrl, { name: "Pat Owner", email: "pat@example.test", phone: "0412 345 678", business: "Cronulla Rapid Plumbing", trade: "Plumber", suburb: "Cronulla NSW" }, { teamSize: "6-15", jobValue: "2000-10000", capacity: "5-15", findsVia: "directories", interest: "call" }));
    assert.equal(link.origin + link.pathname, "https://cal.com/growvera/book-audit");
    assert.equal(link.searchParams.get("name"), "Pat Owner");
    assert.equal(link.searchParams.get("email"), "pat@example.test");
    assert.equal(link.searchParams.get("attendeePhoneNumber"), "+61412345678", "phone prefilled in international form");
    for (const phone of ["", "  ", "12345", undefined]) assert.equal(new URL(bookingLink(SITE.bookingUrl, { name: "P", phone })).searchParams.has("attendeePhoneNumber"), false, `no phone param for ${JSON.stringify(phone)}`);
    assert.equal(new URL(bookingLink(SITE.bookingUrl, { phone: "(02) 9123 4567" })).searchParams.get("attendeePhoneNumber"), "+61291234567");
    const notes = link.searchParams.get("notes") ?? "";
    for (const needle of ["Business: Cronulla Rapid Plumbing", "Trade: Plumber", "Suburb: Cronulla NSW", "Team size: 6–15", "Typical job: A$2,000–10,000", "Customers find them via: Directories like hipages or Oneflare", "Wants: The Scorecard, then a call"]) assert.ok(notes.includes(needle), `notes include ${needle}`);
    assert.equal(new URL(bookingLink(SITE.bookingUrl, {})).search, "", "no details, no params");
    assert.equal(SITE.founderFirstName, "Basem", "founder first name is the owner's decision");
    assert.ok(!findBannedClaims(QUESTIONS.flatMap((q) => [q.question, ...q.options.map((o) => o.label)]).join("\n")).length, "question copy passes the claims guard");
    console.log("✓ booking link prefills name, email, phone (only when given) and a notes summary");
  }

  // ===== 17. Cal.com webhook: signed only, records the booking, never changes Status
  {
    reset();
    const { POST: CAL } = await import("../src/app/api/cal-webhook/route");
    const crypto = await import("node:crypto");
    const secret = "cal-test-secret";
    const call = async (body: unknown, opts: { sign?: string | null; secretSet?: boolean } = {}) => {
      const raw = JSON.stringify(body);
      const prev = process.env.CAL_WEBHOOK_SECRET;
      if (opts.secretSet === false) delete process.env.CAL_WEBHOOK_SECRET;
      else process.env.CAL_WEBHOOK_SECRET = secret;
      const sig = opts.sign === undefined ? crypto.createHmac("sha256", secret).update(raw).digest("hex") : opts.sign;
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (sig) headers["x-cal-signature-256"] = sig;
      try {
        const res = await CAL(new NextRequest("https://www.growvera.com.au/api/cal-webhook", { method: "POST", body: raw, headers }));
        return { status: res.status, json: (await res.json()) as Record<string, unknown> };
      } finally {
        if (prev === undefined) delete process.env.CAL_WEBHOOK_SECRET;
        else process.env.CAL_WEBHOOK_SECRET = prev;
      }
    };
    const booking = (triggerEvent: string, extra: Record<string, unknown> = {}) => ({
      triggerEvent,
      payload: { startTime: "2026-11-13T01:00:00Z", attendees: [{ email: "Owner17@Example.test", name: "Pat Owner", phoneNumber: "+61412345678" }], metadata: {}, ...extra },
    });

    // a waiting free check
    const r = await post(POST, base("owner17@example.test"));
    assert.equal(r.status, 200);
    const row = () => leads().find((l) => l.fields.Email === "owner17@example.test")!;
    assert.equal(row().fields.Status, "mini_requested");
    mails.length = 0;

    // refused: no secret configured, no signature, wrong signature
    assert.equal((await call(booking("BOOKING_CREATED"), { secretSet: false })).status, 503, "no secret → 503");
    assert.equal((await call(booking("BOOKING_CREATED"), { sign: null })).status, 401, "unsigned → 401");
    assert.equal((await call(booking("BOOKING_CREATED"), { sign: "00".repeat(32) })).status, 401, "bad signature → 401");
    assert.equal(row().fields.BookedAt, undefined, "refused requests change nothing");
    assert.equal(founderMails().length, 0, "refused requests alert nobody");

    // booked: BookedAt + CallAt + note; Status untouched so the check is still delivered
    const created = await call(booking("BOOKING_CREATED"));
    assert.deepEqual([created.status, created.json.matched, created.json.stored], [200, true, true]);
    assert.equal(row().fields.Status, "mini_requested", "booking never changes Status");
    const { QUEUE_STATUSES } = await import("../src/lib/clients");
    assert.ok(QUEUE_STATUSES[String(row().fields.Status)], "lead is still in the delivery queue after booking");
    assert.ok(row().fields.BookedAt, "BookedAt set");
    assert.equal(row().fields.CallAt, "2026-11-13T01:00:00.000Z");
    assert.match(String(row().fields.Notes), /Call booked for 13 Nov 2026, 12:00\s?pm Sydney time\./i);
    assert.equal(founderMails().length, 1);
    assert.match(founderMails()[0].subject, /Call booked: Cronulla Rapid Plumbing/);
    assert.match(founderMails()[0].text, /Mobile: \+61412345678/);
    assert.ok(!/saw pricing/i.test(founderMails()[0].text), "no unverified claim about what they saw");

    // rescheduled: CallAt moves, BookedAt kept
    const bookedAt = row().fields.BookedAt;
    await call(booking("BOOKING_RESCHEDULED", { startTime: "2026-11-14T03:30:00Z" }));
    assert.equal(row().fields.CallAt, "2026-11-14T03:30:00.000Z");
    assert.equal(row().fields.BookedAt, bookedAt);
    assert.match(String(row().fields.Notes), /Call moved for 14 Nov 2026, 2:30\s?pm Sydney time\./i);

    // cancelled: both cleared, reason noted, Status still untouched
    await call(booking("BOOKING_CANCELLED", { cancellationReason: "Away on a job" }));
    assert.equal(row().fields.BookedAt, null);
    assert.equal(row().fields.CallAt, null);
    assert.match(String(row().fields.Notes), /Call cancelled \(Away on a job\)\./);
    assert.equal(row().fields.Status, "mini_requested");
    assert.equal(founderMails().length, 3, "one alert per booking event");

    // unknown attendee: alert says so, nothing written
    const before = leads().length;
    const stranger = await call({ triggerEvent: "BOOKING_CREATED", payload: { startTime: "2026-11-13T01:00:00Z", attendees: [{ email: "nobody@example.test", name: "Nobody" }] } });
    assert.deepEqual([stranger.status, stranger.json.matched], [200, false]);
    assert.equal(leads().length, before);
    assert.match(founderMails().at(-1)!.text, /No matching lead/);

    // Airtable refuses the update: founder warned, still 200 (no retry storm)
    await call(booking("BOOKING_CREATED"));
    missingFields = new Set(["CallAt"]);
    const refused = await call(booking("BOOKING_CREATED"));
    assert.deepEqual([refused.status, refused.json.stored], [200, false]);
    assert.match(founderMails().at(-1)!.text, /Airtable refused the booking update/);
    missingFields = new Set();

    // other events are acknowledged and ignored
    const ping = await call({ triggerEvent: "PING", payload: {} });
    assert.deepEqual([ping.status, ping.json.ignored], [200, "PING"]);
    console.log("✓ Cal.com webhook: signed only; booked/moved/cancelled recorded without touching Status");
  }

  // ===== demo sites load nothing from other sites (Privacy Policy names no font or image host)
  {
    const { buildSite, stripThirdPartyAssets } = await import("../pipeline/builder");
    const { gather } = await import("../pipeline/gatherer");
    const { SAMPLE_BUSINESSES } = await import("../pipeline/sampleData");
    // Any absolute or protocol-relative URL in a loading position, other than our own site.
    const foreign = (html: string) => {
      const urls: string[] = [];
      for (const m of html.matchAll(/\s(?:src|poster|data|background|xlink:href)\s*=\s*["']?([^"'\s>]+)/gi)) urls.push(m[1]);
      for (const m of html.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi)) urls.push(...m[1].split(",").map((s) => s.trim().split(/\s+/)[0]));
      for (const m of html.matchAll(/<link\b[^>]*\shref\s*=\s*["']([^"']+)["']/gi)) urls.push(m[1]);
      for (const m of html.matchAll(/url\(\s*["']?([^"')]+)/gi)) urls.push(m[1]);
      for (const m of html.matchAll(/@import\s+(?:url\()?["']?([^"')\s;]+)/gi)) urls.push(m[1]);
      return urls.filter((u) => /^(?:https?:)?\/\//i.test(u.trim()) && !/^(?:https?:)?\/\/(?:www\.)?growvera\.com\.au\//i.test(u.trim()));
    };
    for (const b of SAMPLE_BUSINESSES) {
      const g = gather(b);
      assert.ok(g.photos.every((p) => !/picsum/.test(p)), "no placeholder image host");
      const site = await buildSite({ ...g, photos: [...g.photos, "https://www.growvera.com.au/api/places-photo?name=x&w=1200"] });
      assert.equal(site.generatedBy, "template", "no LLM call leaves this test (the fetch stub refuses it)");
      assert.deepEqual(foreign(site.html), [], `demo template loads nothing from another site: ${foreign(site.html).join(", ")}`);
    }
    const own = "https://www.growvera.com.au/api/places-photo?name=y";
    const ai = [
      `<html><head><link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet"><link rel="preconnect" href="//fonts.gstatic.com">`,
      `<style>@import url("https://fonts.googleapis.com/x"); @import '//cdn.example.com/b.css'; @font-face{font-family:X;src:url(https://fonts.gstatic.com/x.woff2) format("woff2")} .hero{background:url('//images.example.com/h.jpg')} .own{background:url("${own}")}</style>`,
      `<script src="https://cdn.example.com/a.js"></script><script src='//cdn.example.com/c.js'></script></head>`,
      `<body style="background-image:url(https://picsum.photos/9/9)"><div style='background: url(&quot;https://picsum.photos/8/8&quot;)'>x</div>`,
      `<img src="https://picsum.photos/1/2"><img src=//picsum.photos/3/4><img src="${own}" srcset="https://picsum.photos/5/5 2x, ${own} 1x">`,
      `<picture><source srcset="//images.example.com/a.webp 1x" type="image/webp"><source src="https://images.example.com/s.jpg"></picture>`,
      `<video poster="https://images.example.com/p.jpg" src="https://media.example.com/v.mp4"><source src="//media.example.com/v.webm"></video><audio src="https://media.example.com/a.mp3"></audio>`,
      `<iframe src="https://www.youtube.com/embed/x"></iframe><svg><image href="https://images.example.com/i.png"/></svg>`,
      `<a href="https://example.com/a-link-loads-nothing">their site</a><a href="tel:0255501234">Call</a></body></html>`,
    ].join("");
    assert.ok(foreign(ai).length >= 15, `the sample covers every case (${foreign(ai).length})`);
    assert.deepEqual(foreign(stripThirdPartyAssets(ai)), [], "an AI-built page is stripped of fonts, scripts and outside images");
    const cleaned = stripThirdPartyAssets(ai);
    assert.equal((cleaned.match(/places-photo\?name=y/g) ?? []).length, 3, "our own photo proxy stays (img src, srcset, CSS url)");
    assert.ok(cleaned.includes('href="https://example.com/a-link-loads-nothing"') && cleaned.includes('href="tel:0255501234"'), "plain links, which load nothing, stay");
    assert.ok(!/<iframe|youtube/i.test(cleaned));
    // The /demo route: a Content-Security-Policy built from our own hosts, and no navigation tags.
    {
      reset();
      const { GET: shell } = await import("../src/app/demo/[id]/route");
      const { GET: demo } = await import("../src/app/demo/[id]/frame/route");
      const { OWN_HOSTS } = await import("../src/lib/demoAssets");
      leads().push({ id: "recDemo", createdTime: "", fields: { LeadId: "demo-1", DemoHtml: `<html><head><base href="https://evil.example/"><base data-x=">" href="https://evil.example/2/"><meta http-equiv="refresh" content="0;url=https://evil.example/"><meta data-x=">" http-equiv="refresh" content="0;url=https://evil.example/x"><meta http-equiv=refresh content="0;url=https://evil.example/y"><meta http-equiv="re&#102;resh" content="0;url=https://evil.example/a"><meta http-equiv="&#x52;efresh" content="0;url=https://evil.example/b"><meta http-equiv="refresh " content="0;url=https://evil.example/c"><meta http-equiv content="0;url=https://evil.example/d"><meta name="description" data-http-equiv="x" content="kept"><meta name="viewport" content="width=device-width"></head><body><img src="${own}"></body></html>` } });
      const ctx = { params: Promise.resolve({ id: "demo-1" }) };
      // The shell: no script, frames only our own origin, one sandboxed iframe without allow-same-origin.
      {
        const sres = await shell(new NextRequest("https://www.growvera.com.au/demo/demo-1"), ctx);
        assert.equal(sres.status, 200);
        assert.equal(sres.headers.get("content-security-policy"), "default-src 'none'; frame-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'", "shell CSP");
        assert.equal(sres.headers.get("referrer-policy"), "no-referrer");
        assert.equal(sres.headers.get("x-robots-tag"), "noindex");
        assert.equal(sres.headers.get("x-dns-prefetch-control"), "off", "shell turns DNS prefetch off");
        const sbody = await sres.text();
        assert.ok(!/<script/i.test(sbody), "the shell has no script");
        const iframes = sbody.match(/<iframe\b[^>]*>/gi) ?? [];
        assert.equal(iframes.length, 1, "one iframe");
        assert.match(iframes[0], /\ssandbox="allow-scripts allow-top-navigation-to-custom-protocols"/, "sandboxed: scripts and tel:/mailto: only");
        assert.ok(!/allow-same-origin|allow-top-navigation(?!-to-custom-protocols)|allow-popups|allow-forms/.test(iframes[0]), "no allow-same-origin, top navigation, popups or forms");
        assert.match(iframes[0], /\ssrc="\/demo\/demo-1\/frame"/);
        const missing = await shell(new NextRequest("https://www.growvera.com.au/demo/nope"), { params: Promise.resolve({ id: "nope" }) });
        assert.equal(missing.status, 404, "no shell for a demo that does not exist");
      }
      // The frame, opened top-level (or by a browser that sends no Sec-Fetch-Dest), goes to the shell.
      for (const dest of [undefined, "document", "empty"]) {
        const r = await demo(new NextRequest("https://www.growvera.com.au/demo/demo-1/frame", { headers: dest ? { "sec-fetch-dest": dest } : {} }), ctx);
        assert.equal(r.status, 302, `frame with Sec-Fetch-Dest ${dest ?? "(none)"} redirects`);
        assert.equal(r.headers.get("location"), "/demo/demo-1");
        assert.ok(!(await r.text()).includes("evil"), "the redirect carries no demo HTML");
      }
      const res = await demo(new NextRequest("https://www.growvera.com.au/demo/demo-1/frame", { headers: { "sec-fetch-dest": "iframe" } }), ctx);
      assert.equal(res.status, 200);
      const csp = res.headers.get("content-security-policy") ?? "";
      assert.ok(csp.includes("frame-ancestors 'self'") && !csp.includes("frame-ancestors 'none'"), "the frame may be framed only by our own shell");
      assert.equal(res.headers.get("x-dns-prefetch-control"), "off", "frame turns DNS prefetch off");
      for (const h of OWN_HOSTS) assert.ok(new RegExp(`img-src [^;]*https://${h.replace(/\./g, "\\.")}`).test(csp), `img-src allows ${h}`);
      for (const d of ["default-src 'none'", "form-action 'self'", "base-uri 'none'", "frame-src 'none'", "object-src 'none'"]) assert.ok(csp.includes(d), `CSP has ${d}`);
      assert.ok(!/evil\.example/.test(csp) && !/\*/.test(csp), "no wildcard or outside host in the CSP");
      const body = await res.text();
      assert.ok(!/<base\b/i.test(body) && !/(?<=[\s"'/])http-equiv/i.test(body) && !/evil\.example/.test(body), `base and meta refresh are stripped, also with a ">" inside an earlier quoted attribute (CSP cannot stop navigation): ${body}`);
      assert.ok(body.includes('<meta name="viewport" content="width=device-width">'), "other meta tags stay");
      assert.ok(body.includes('<meta name="description" data-http-equiv="x" content="kept">'), "a data-http-equiv attribute is not an http-equiv meta");
      assert.ok(body.includes(own));
      // Quote-aware generic passes, ping, and CSS url() with &amp;.
      const more = stripThirdPartyAssets(`<img alt="a>b" src="https://evil.example/gt.png"><img alt="x"src="https://evil.example/nospace.png"><a href="#" ping="https://evil.example/p">x</a><a href="#"ping="https://evil.example/p2">y</a><p style="background:url(&quot;https://evil.example/a.png?x=1&amp;y=2&quot;)">z</p><script data-x=">" src="https://evil.example/s.js"></script><link title="a>b" rel="stylesheet" href="https://evil.example/c.css">`);
      assert.ok(!/evil\.example/.test(more), `quoted ">" in alt/title, attributes with no space, ping, and &amp; in CSS url() are all stripped: ${more}`);
      // Every <link> goes (rel and href may be written with character references), and references are decoded before URLs are judged.
      const links = stripThirdPartyAssets(`<head><link rel="preconnect" href="https://evil.example"><link rel="&#112;reconnect" href="&#104;ttps://evil.example"><link rel="dns-prefetch" href="//evil.example"><link rel="&#x64;ns-prefetch" href="//evil.example"><link rel="stylesheet" href="https://evil.example/s.css"><link rel="st&#121;lesheet" href="https://evil.example/s2.css"><link title="a>b" rel="stylesheet" href="/own.css"></head><body><img src="https:&#47;&#47;evil.example/e.png"><img src="https&colon;//evil.example/c.png"><img src="h&Tab;ttps://evil.example/t.png"><img src="/own.png"></body>`);
      assert.ok(!/<link/i.test(links), `no <link> of any rel survives: ${links}`);
      assert.ok(!/evil\.example/.test(links), `entity-encoded outside URLs are stripped: ${links}`);
      assert.ok(links.includes('<img src="/own.png">'), "own relative images stay");
      // A test or preview site keeps photos from its own proxy.
      const { demoOwnHosts } = await import("../src/lib/demoServe");
      const previewPhoto = '<img src="https://preview.example.dev/api/places-photo?name=z">';
      assert.ok(stripThirdPartyAssets(previewPhoto, demoOwnHosts(["https://preview.example.dev"])).includes(previewPhoto), "the preview host's photo proxy stays");
      assert.ok(!stripThirdPartyAssets(previewPhoto).includes("preview.example.dev"), "without it, another host is still stripped");
    }
    console.log("✓ demo sites load no third-party fonts, scripts or placeholder images; /demo is a sandboxed shell, the frame sends a CSP");
  }

  console.log("Lead test passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
