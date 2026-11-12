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
let failPatch = false;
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
    dispatches++;
    return new Response(null, { status: 204 });
  }
  if (url.hostname !== "api.airtable.com") throw new Error(`unexpected network call in lead test: ${url.href}`);
  if (failing) return new Response(JSON.stringify({ error: "SERVICE_UNAVAILABLE" }), { status: 503 });
  const table = decodeURIComponent(url.pathname.split("/")[3] ?? "");
  const method = init?.method ?? "GET";
  if (method === "GET") {
    const max = Number(url.searchParams.get("maxRecords") || 0);
    const found = rows(table).filter((r) => matches(url.searchParams.get("filterByFormula"), r.fields));
    return Response.json({ records: max ? found.slice(0, max) : found });
  }
  const body = JSON.parse(String(init?.body ?? "{}")) as { records: { id?: string; fields: Record<string, unknown> }[] };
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
const post = async (route: (r: NextRequest) => Promise<Response>, body: unknown) => {
  const res = await route(new NextRequest("https://www.growvera.com.au/api/lead", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
};

const base = (email: string, extra: Record<string, unknown> = {}) => ({
  business: "Cronulla Rapid Plumbing",
  trade: "Plumber",
  suburb: "Cronulla NSW",
  email,
  website: "example.com.au",
  consentVersion: "consent-v1",
  consentResult: true,
  consentMarketing: false,
  ...extra,
});

async function main() {
  const { POST } = await import("../app/api/lead/route");
  const { CONSENT_V1 } = await import("../lib/consent");
  const { findBannedClaims } = await import("../lib/claims");
  const { cleanAttribution, sourceFor, recordFirstTouch, readFirstTouch, touchFromLocation, sanitiseCode } = await import("../lib/attribution");
  const { sendClientEmail } = await import("../lib/clientMail");
  const reset = () => {
    mails.length = 0;
    tables.clear();
    dispatches = 0;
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
    assert.deepEqual([f.ConsentResult, f.ConsentMarketing, f.ConsentText], [true, true, "consent-v1"]);
    assert.ok(!Number.isNaN(Date.parse(String(f.ConsentAt))));
    assert.ok(!Object.keys(f).some((k) => /^ip/i.test(k)), "no IP stored");
    assert.equal(dispatches, 1);
    assert.equal(founderMails().length, 1, "one founder alert");
    const t = founderMails()[0].text;
    for (const needle of ["owner1@example.test", "Plumber", "Cronulla NSW", "0400 000 000", "code: K7Q2", "utmSource: letter", "marketing email: yes", "consent-v1", "Source: Letter"]) assert.ok(t.includes(needle), `alert includes ${needle}`);
    console.log("✓ accepted: 1 row with attribution + consent, 1 founder alert, 1 dispatch");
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

  // ===== 4. consent
  {
    reset();
    for (const bad of [{ consentResult: false }, { consentResult: "false" }, { consentResult: undefined }, { consentVersion: "consent-v0" }]) {
      const r = await post(POST, base("owner4@example.test", bad));
      assert.equal(r.status, 400, JSON.stringify(bad));
      assert.match(String(r.json.error), /tick the box|reload/i);
    }
    assert.equal(leads().length, 0);
    assert.equal(founderMails().length, 0);
    const r = await post(POST, base("owner4@example.test", { consentMarketing: false }));
    assert.equal(r.status, 200);
    assert.equal(leads()[0].fields.ConsentMarketing, false, "unticked marketing is stored false");
    assert.equal(leads()[0].fields.ConsentResult, true);
    const b = await post(POST, { ...base("owner4b@example.test"), consentMarketing: undefined });
    assert.equal(b.status, 200);
    assert.equal(leads()[1].fields.ConsentMarketing, false, "absent marketing is false");
    assert.ok(!findBannedClaims(`${CONSENT_V1.result} ${CONSENT_V1.marketing}`).length, "consent labels pass the claims guard");
    console.log("✓ consent: missing result consent → 400 (nothing stored); marketing unticked → false");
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
    assert.ok(founderMails().some((m) => m.subject.startsWith("Lead NOT stored")), "founder told it was not stored");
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

  console.log("Lead test passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
