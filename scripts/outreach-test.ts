/**
 * Offline regression for CC-7 (CI runs it): the outreach draft linter, signed
 * unsubscribe links, the unsubscribe endpoint and page, the marketing footer
 * and headers, and the legacy cold-email freeze.
 *
 * Nothing leaves the process. Airtable is an in-memory fake behind fetch and
 * SMTP is a fake nodemailer transport. Any other network call fails the test.
 *
 *   npm run outreach:test
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SECRET = "test-unsubscribe-secret-0123456789";
const AIRTABLE_ENV = { AIRTABLE_API_KEY: "pat_fake", AIRTABLE_BASE_ID: "appFake" };
Object.assign(process.env, { ...AIRTABLE_ENV, ZOHO_SMTP_PASS: "fake", NOTIFY_TO: "founder@example.test", UNSUBSCRIBE_SECRET: SECRET });
delete process.env.OUTREACH_ENGINE_V2;
delete process.env.PUBLIC_ENGINES;

interface SentMail {
  to: string;
  subject: string;
  text: string;
  headers?: Record<string, string>;
}
const mails: SentMail[] = [];
(nodemailer as unknown as { createTransport: unknown }).createTransport = () => ({
  sendMail: async (m: SentMail) => {
    mails.push({ to: m.to, subject: m.subject, text: m.text, headers: m.headers });
    return { messageId: "fake" };
  },
});
const founderMails = () => mails.filter((m) => m.to === "founder@example.test");

type Row = { id: string; createdTime: string; fields: Record<string, unknown> };
const tables = new Map<string, Row[]>();
const rows = (t: string) => tables.get(t) ?? tables.set(t, []).get(t)!;
const methods: string[] = [];
let fetches = 0;
let failWrites = false;
let nextId = 1;

function matches(formula: string | null, fields: Record<string, unknown>): boolean {
  if (!formula) return true;
  const conds = [...formula.matchAll(/(LOWER\()?\{(\w+)\}\)?\s*=\s*'((?:\\'|[^'])*)'/g)].map((m) => ({ lower: !!m[1], field: m[2], value: m[3].replace(/\\'/g, "'") }));
  return conds.every((c) => (c.lower ? String(fields[c.field] ?? "").toLowerCase() : String(fields[c.field] ?? "")) === c.value);
}

globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  fetches++;
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.hostname !== "api.airtable.com") throw new Error(`unexpected network call in outreach test: ${url.href}`);
  const table = decodeURIComponent(url.pathname.split("/")[3] ?? "");
  const method = init?.method ?? "GET";
  methods.push(method);
  if (method === "GET") {
    const max = Number(url.searchParams.get("maxRecords") || 0);
    const found = rows(table).filter((r) => matches(url.searchParams.get("filterByFormula"), r.fields));
    return Response.json({ records: max ? found.slice(0, max) : found });
  }
  if (failWrites) return new Response(JSON.stringify({ error: "SERVICE_UNAVAILABLE" }), { status: 503 });
  const body = JSON.parse(String(init?.body ?? "{}")) as { records: { fields: Record<string, unknown> }[] };
  if (method === "POST") {
    const created = body.records.map((r) => ({ id: `rec${nextId++}`, createdTime: new Date().toISOString(), fields: { ...r.fields } }));
    rows(table).push(...created);
    return Response.json({ records: created });
  }
  throw new Error(`unexpected Airtable ${method}`);
}) as typeof fetch;

const reset = () => {
  mails.length = 0;
  tables.clear();
  methods.length = 0;
  fetches = 0;
};
const lead = (email: string, consent: boolean, extra: Record<string, unknown> = {}) =>
  rows("Leads").push({ id: `rec${nextId++}`, createdTime: "", fields: { LeadId: `web-${nextId}`, Email: email, ConsentMarketing: consent, ...extra } });
const suppression = () => rows("Suppression");

const TODAY = "2026-11-12";
const read = (p: string) => ({ path: p, raw: readFileSync(join(ROOT, p), "utf8") });
const quiet = async <T>(fn: () => Promise<T>): Promise<T> => {
  const log = console.log;
  const warn = console.warn;
  const error = console.error;
  console.log = console.warn = console.error = () => {};
  try {
    return await fn();
  } finally {
    console.log = log;
    console.warn = warn;
    console.error = error;
  }
};

async function main() {
  const lint = await import("../src/lib/outreachLint");
  const cli = await import("./outreach-lint");
  const unsub = await import("../src/lib/unsubscribe");
  const mail = await import("../src/lib/clientMail");
  const { findBannedClaims } = await import("../src/lib/claims");

  // ===== 1. every example passes (one batch, one template version)
  {
    const dir = "ops/drafts/examples";
    const files = readdirSync(join(ROOT, dir)).filter((n) => n.endsWith(".md")).sort();
    const kinds = new Set<string>();
    const report = await lint.lintBatch(files.map((n) => read(`${dir}/${n}`)), { today: TODAY });
    for (const f of report.files) {
      assert.deepEqual(f.failures, [], `${f.path} should pass:\n${lint.formatReport(report)}`);
      if (f.kind) kinds.add(f.kind);
    }
    assert.ok(report.ok, lint.formatReport(report));
    assert.deepEqual([...kinds].sort(), [...lint.KINDS].sort(), "one passing example per kind");
    assert.ok(report.warnings.some((w) => /consent and suppression NOT checked/.test(w)), "warns that consent was not checked without --crm");
    assert.equal(await quiet(() => cli.main(["--today", TODAY, join(ROOT, dir)])), 0, "CLI exits 0 on the examples");
    for (const n of files) assert.deepEqual(findBannedClaims(readFileSync(join(ROOT, dir, n), "utf8")), [], `${n} passes the claims guard`);
    console.log(`✓ ${files.length} examples pass (${[...kinds].sort().join(", ")})`);
  }

  // ===== 2. each fixture fails on its own rule, and the CLI exits non-zero
  {
    const dir = "scripts/fixtures/outreach-lint";
    const files = readdirSync(join(ROOT, dir)).filter((n) => n.endsWith(".md")).sort();
    const extra: Record<string, string[]> = { "placeholder--abn-bracket.md": ["sender-block"] };
    const seen = new Set<string>();
    for (const n of files) {
      const rule = n.split("--")[0];
      const report = await lint.lintBatch([read(`${dir}/${n}`)], { today: TODAY });
      const got = new Set(report.files[0].failures.map((f) => f.rule));
      assert.ok(got.has(rule as never), `${n} should fail ${rule}:\n${lint.formatReport(report)}`);
      for (const r of got) assert.ok(r === rule || extra[n]?.includes(r), `${n} also failed ${r}:\n${lint.formatReport(report)}`);
      assert.equal(report.ok, false);
      seen.add(rule);
    }
    const two = await lint.lintBatch(["a.md", "b.md"].map((n) => read(`${dir}/two-templates/${n}`)), { today: TODAY });
    assert.deepEqual(two.batch.map((b) => b.rule), ["template-versions"]);
    assert.ok(two.files.every((f) => f.failures.length === 0), "each file alone is fine; the batch is not");
    assert.equal(two.ok, false);
    seen.add("template-versions");
    for (const required of ["placeholder", "opt-out", "template-versions", "banned-claim", "stale-finding", "word-count", "links", "sender-block", "unsubscribe-link"]) {
      assert.ok(seen.has(required), `a fixture covers ${required}`);
    }
    assert.equal(await quiet(() => cli.main(["--today", TODAY, join(ROOT, dir, "placeholder--abn-bracket.md")])), 1, "CLI exits 1 on [ABN]");
    assert.equal(await quiet(() => cli.main(["--today", TODAY, join(ROOT, dir, "two-templates")])), 1, "CLI exits 1 on two template versions");
    assert.equal(await quiet(() => cli.main([])), 2, "no input is a usage error");
    console.log(`✓ ${files.length + 1} failing fixtures each fail their own rule ([ABN], opt-out, two versions, banned claim, stale finding, >130 words, two links, ...)`);
  }

  // ===== 3. sample sender details are refused outside the examples; a fresh finding is fine, a 14-day one is not
  {
    const copied = { path: "ops/drafts/batch-1/letter.md", raw: read("ops/drafts/examples/letter.md").raw };
    const report = await lint.lintBatch([copied], { today: TODAY });
    assert.ok(report.files[0].failures.some((f) => f.rule === "sender-block" && /sample value/.test(f.message)), "example sender copied into a real batch fails");
    const at = (findingDate: string) => ({ path: "ops/drafts/examples/x.md", raw: read("ops/drafts/examples/letter.md").raw.replace("findingDate: 2026-11-10", `findingDate: ${findingDate}`) });
    assert.ok((await lint.lintBatch([at("2026-10-30")], { today: TODAY })).ok, "13 days old passes");
    assert.ok(!(await lint.lintBatch([at("2026-10-29")], { today: TODAY })).ok, "14 days old fails");
    assert.ok(!(await lint.lintBatch([at("2026-11-13")], { today: TODAY })).ok, "a future finding fails");
    console.log("✓ example sender values refused in a real batch; finding must be under 14 days old");
  }

  // ===== 4. --crm: read-only consent + suppression check
  {
    reset();
    const examples = readdirSync(join(ROOT, "ops/drafts/examples")).filter((n) => n.endsWith(".md")).map((n) => read(`ops/drafts/examples/${n}`));
    lead("owner@example.test", true, { LeadId: "web-example01" });
    lead("partner@example.test", true);
    const ok = await lint.lintBatch(examples, { today: TODAY, crm: cli.airtableCrm });
    assert.ok(ok.ok, lint.formatReport(ok));
    assert.ok(!ok.warnings.some((w) => /NOT checked/.test(w)));

    rows("Leads")[1].fields.ConsentMarketing = false;
    suppression().push({ id: "recS", createdTime: "", fields: { Email: "Owner@Example.test" } });
    const bad = await lint.lintBatch(examples, { today: TODAY, crm: cli.airtableCrm });
    const by = (p: string) => bad.files.find((f) => f.path.endsWith(p))!.failures.map((f) => f.rule);
    assert.ok(by("email.md").includes("suppression"), "suppressed recipient fails");
    assert.ok(by("partner.md").includes("consent"), "recipient without ConsentMarketing fails");
    assert.ok(by("letter.md").includes("suppression"), "a letter to a lead whose email is suppressed fails");
    assert.deepEqual([...new Set(methods)], ["GET"], "--crm only reads");
    assert.equal(mails.length, 0);

    delete process.env.AIRTABLE_API_KEY;
    const unset = await lint.lintBatch(examples, { today: TODAY, crm: cli.airtableCrm });
    Object.assign(process.env, AIRTABLE_ENV);
    assert.deepEqual(unset.batch.map((b) => b.rule), ["crm"], "--crm without Airtable keys fails");
    console.log("✓ --crm: consent and suppression checked read-only (GET only); unset keys fail");
  }

  // ===== 5. signed tokens: valid, forged, tampered, malformed, wrong secret, rotation
  {
    const token = unsub.createUnsubscribeToken(" Pat@Example.TEST ");
    const ok = unsub.verifyUnsubscribeToken(token);
    assert.ok(ok.ok && ok.email === "pat@example.test", "valid token verifies and carries the normalised email");
    const [e, iat, sig] = token.split(".");
    const forgedEmail = `${Buffer.from("someone@else.test").toString("base64url")}.${iat}.${sig}`;
    const flipped = `${e}.${iat}.${sig.slice(0, -2)}${sig.endsWith("AA") ? "BA" : "AA"}`;
    const otherIat = `${e}.${Number(iat) - 1}.${sig}`;
    const wrongSecret = unsub.createUnsubscribeToken("pat@example.test", { secret: "another-secret" });
    for (const [name, bad] of [["forged email", forgedEmail], ["tampered signature", flipped], ["changed issued-at", otherIat], ["wrong secret", wrongSecret]] as const) {
      const r = unsub.verifyUnsubscribeToken(bad);
      assert.ok(!r.ok && r.reason === "bad_signature", `${name} rejected`);
    }
    for (const bad of ["", "abc", "a.b.c", `${e}.${iat}`, `${e}.x.${sig}`, `${e}=.${iat}.${sig}`, `${Buffer.from("PAT@example.test").toString("base64url")}.${iat}.${sig}`, "x".repeat(700), undefined, 42]) {
      const r = unsub.verifyUnsubscribeToken(bad);
      assert.ok(!r.ok && r.reason === "malformed", `malformed rejected: ${String(bad).slice(0, 30)}`);
    }
    const future = unsub.createUnsubscribeToken("pat@example.test", { now: Date.now() + 3 * 86_400_000 });
    assert.ok(!unsub.verifyUnsubscribeToken(future).ok, "token dated in the future rejected");
    const old = unsub.createUnsubscribeToken("pat@example.test", { now: Date.now() - 400 * 86_400_000 });
    assert.ok(unsub.verifyUnsubscribeToken(old).ok, "no expiry: a 400-day-old link still works");
    const rotated = unsub.createUnsubscribeToken("pat@example.test", { secret: "old-secret" });
    assert.ok(unsub.verifyUnsubscribeToken(rotated, { secrets: ["new-secret", "old-secret"] }).ok, "a previous secret still verifies after rotation");
    assert.ok(!unsub.verifyUnsubscribeToken(token, { secrets: [] }).ok, "no secret, nothing verifies");
    console.log("✓ tokens: forged, tampered, malformed and wrong-secret rejected; no expiry; rotation keeps old links");
  }

  // ===== 6. the endpoint: GET never suppresses; POST/one-click does, once; founder alerted
  {
    reset();
    const { GET, POST } = await import("../src/app/api/unsubscribe/route");
    const token = unsub.createUnsubscribeToken("pat@example.test");
    const url = (t: string) => `https://www.growvera.com.au/api/unsubscribe?t=${encodeURIComponent(t)}`;
    const oneClick = (t: string) =>
      quiet(() => POST(new NextRequest(url(t), { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } })));

    const g = await GET(new NextRequest(url(token)));
    assert.equal(g.status, 303);
    assert.equal(new URL(g.headers.get("location")!).pathname, "/unsubscribe");
    assert.equal(new URL(g.headers.get("location")!).searchParams.get("t"), token, "GET hands the token to the confirmation page");
    const { default: Page } = await import("../src/app/unsubscribe/page");
    const html = renderToStaticMarkup(await Page({ searchParams: Promise.resolve({ t: token }) }));
    assert.ok(html.includes('method="post"') && html.includes('action="/api/unsubscribe"'), "page shows a POST form");
    assert.ok(html.includes("p**@example.test") && !html.includes("pat@example.test"), "page masks the address");
    for (const search of [{ t: token }, { status: "done" }, { t: "forged" }, {}]) {
      const page = renderToStaticMarkup(await Page({ searchParams: Promise.resolve(search) }));
      assert.deepEqual(findBannedClaims(page), [], `unsubscribe page copy passes the claims guard (${JSON.stringify(search)})`);
      assert.ok(!/<script/i.test(page), "no script on the page");
    }
    assert.equal(suppression().length, 0, "GET and the page do not suppress");
    assert.ok(!methods.includes("POST"));

    const at = token.length - 10;
    const tampered = `${token.slice(0, at)}${token[at] === "A" ? "B" : "A"}${token.slice(at + 1)}`;
    const forged = `${Buffer.from("victim@example.test").toString("base64url")}.${token.split(".").slice(1).join(".")}`;
    for (const bad of [tampered, forged, unsub.createUnsubscribeToken("pat@example.test", { secret: "wrong" }), "garbage"]) {
      const r = await oneClick(bad);
      assert.equal(r.status, 400, "forged/tampered/wrong-secret/malformed token → 400");
    }
    assert.equal(suppression().length, 0);
    assert.equal(founderMails().length, 0);

    const r = await oneClick(token);
    assert.equal(r.status, 200);
    assert.match(await r.text(), /unsubscribed/);
    assert.deepEqual(suppression().map((s) => s.fields), [{ Email: "pat@example.test" }], "exactly one Suppression row");
    assert.equal(founderMails().length, 1, "founder alerted");
    assert.match(founderMails()[0].subject, /Unsubscribed: pat@example\.test/);

    const replay = await oneClick(token);
    assert.equal(replay.status, 200, "replay is fine");
    const form = await quiet(() =>
      POST(new NextRequest("https://www.growvera.com.au/api/unsubscribe", { method: "POST", body: new URLSearchParams({ t: token }).toString(), headers: { "content-type": "application/x-www-form-urlencoded" } })),
    );
    assert.equal(form.status, 303, "the page's form redirects");
    // Deliberate change (10 Dec 2026): the redirect carries a signed receipt, and only a valid
    // receipt shows "You're unsubscribed". Typing ?status=done alone shows the neutral page.
    const done = new URL(form.headers.get("location")!);
    assert.equal(done.pathname, "/unsubscribe");
    assert.equal(done.searchParams.get("status"), "done");
    const receipt = done.searchParams.get("r") ?? "";
    assert.deepEqual(unsub.verifyUnsubscribeReceipt(receipt), { ok: true, email: "pat@example.test" }, "the redirect carries a valid receipt for that address");
    assert.equal(unsub.verifyUnsubscribeToken(receipt).ok, false, "a receipt is not an unsubscribe link");
    assert.equal(unsub.verifyUnsubscribeReceipt(token).ok, false, "an unsubscribe link is not a receipt");
    assert.equal(unsub.verifyUnsubscribeReceipt(receipt, { now: Date.now() + (unsub.UNSUBSCRIBE_RECEIPT_TTL_SECONDS + 60) * 1000 }).ok, false, "a receipt expires");
    const donePage = renderToStaticMarkup(await Page({ searchParams: Promise.resolve({ status: "done", r: receipt }) }));
    assert.ok(/unsubscribed/i.test(donePage) && donePage.includes("p**@example.test"), "a valid receipt shows the done state with the masked address");
    for (const search of [{ status: "done" }, { status: "done", r: "forged" }, { status: "done", r: unsub.createUnsubscribeReceipt("pat@example.test", { secret: "wrong" }) }]) {
      const page = renderToStaticMarkup(await Page({ searchParams: Promise.resolve(search) }));
      assert.ok(!/You(?:&#x27;|')re unsubscribed/.test(page), `no done state without a valid receipt (${JSON.stringify(search)})`);
      assert.deepEqual(findBannedClaims(page), [], "neutral page passes the claims guard");
    }
    assert.equal(suppression().length, 1, "replay adds no row");
    assert.equal(founderMails().length, 1, "replay sends no second alert");

    // A write that fails still reaches the founder, who adds it by hand.
    reset();
    failWrites = true;
    const failed = await oneClick(unsub.createUnsubscribeToken("kim@example.test"));
    failWrites = false;
    assert.equal(failed.status, 200);
    assert.equal(suppression().length, 0);
    assert.match(founderMails()[0]?.subject ?? "", /NOT recorded: add kim@example\.test/);

    // Secret unset: the endpoint cannot verify, so it says so (503) and changes nothing.
    reset();
    delete process.env.UNSUBSCRIBE_SECRET;
    const off = await oneClick(token);
    process.env.UNSUBSCRIBE_SECRET = SECRET;
    assert.equal(off.status, 503);
    assert.equal(suppression().length, 0);
    console.log("✓ endpoint: GET → confirm page (no change); bad token 400; one-click → one row + one alert; replay idempotent; failed write alerts; no secret 503");
  }

  // ===== 7. marketing footer + headers; suppression blocks marketing but not the requested result; no secret = refused
  {
    reset();
    lead("optin@example.test", true);
    const send = (to: string, extra: Partial<Parameters<typeof mail.sendClientEmail>[0]> = {}) =>
      mail.sendClientEmail({ to, subject: "The AI answers", text: "Body text.", kind: "marketing", sender: "acquisition", ...extra });

    assert.ok((await send("optin@example.test")).ok);
    const m = mails[0];
    const link = m.text.match(/Unsubscribe: (https:\/\/www\.growvera\.com\.au\/unsubscribe\?t=(\S+))/);
    assert.ok(link, `footer carries the signed link:\n${m.text}`);
    const check = unsub.verifyUnsubscribeToken(decodeURIComponent(link[2]));
    assert.ok(check.ok && check.email === "optin@example.test", "footer token is valid for this recipient");
    assert.ok(m.text.includes("ABN 50 329 139 726") && m.text.includes("Reply STOP"), "sender identity and STOP line in the footer");
    assert.match(m.headers?.["List-Unsubscribe"] ?? "", /^<https:\/\/www\.growvera\.com\.au\/api\/unsubscribe\?t=[^>]+>, <mailto:help@growvera\.com\.au\?subject=unsubscribe>$/);
    assert.equal(m.headers?.["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
    assert.deepEqual(findBannedClaims(mail.COMPLIANCE_FOOTER), [], "footer passes the claims guard");

    // A linted draft brings its own sender block: the token is filled in and no second footer is added.
    mails.length = 0;
    rows("Messages").length = 0;
    const draft = lint.parseDraft(read("ops/drafts/examples/email.md")) as { body: string };
    assert.ok((await send("optin@example.test", { text: draft.body })).ok);
    assert.ok(!mails[0].text.includes(mail.UNSUBSCRIBE_TOKEN) && /unsubscribe here: https:\/\/www\.growvera\.com\.au\/unsubscribe\?t=/.test(mails[0].text));
    assert.equal(mails[0].text.split("ABN").length - 1, 1, "one sender block, not two");
    assert.ok(mails[0].headers?.["List-Unsubscribe"]);

    mails.length = 0;
    rows("Messages").length = 0;
    assert.ok((await send("optin@example.test", { text: `No sender block here. ${mail.UNSUBSCRIBE_TOKEN}` })).ok);
    assert.ok(mails[0].text.includes("ABN 50 329 139 726") && !mails[0].text.includes(mail.UNSUBSCRIBE_TOKEN), "token without a sender block still gets the identity footer");

    mails.length = 0;
    rows("Messages").length = 0;
    const left = await send("optin@example.test", { text: "Hi [first name], ..." });
    assert.deepEqual([left.ok, mails.length], [false, 0], "unfilled placeholder refused");

    // Transactional mail carries no marketing footer or headers.
    assert.ok((await mail.sendClientEmail({ to: "optin@example.test", subject: "Your check", text: "Report.", kind: "transactional", automated: true, sender: "delivery" })).ok);
    assert.equal(mails.at(-1)?.headers, undefined);
    assert.equal(mails.at(-1)?.text, "Report.");

    // Unsubscribe through the endpoint, then try again.
    const { POST } = await import("../src/app/api/unsubscribe/route");
    const t = decodeURIComponent(link[2]);
    await quiet(() => POST(new NextRequest(`https://www.growvera.com.au/api/unsubscribe?t=${encodeURIComponent(t)}`, { method: "POST", body: "List-Unsubscribe=One-Click", headers: { "content-type": "application/x-www-form-urlencoded" } })));
    assert.equal(suppression().length, 1);
    rows("Messages").length = 0; // not testing the throttle here
    mails.length = 0;
    const after = await send("optin@example.test");
    assert.deepEqual([after.ok, after.reason], [false, "recipient is on the suppression list"], "marketing refused after unsubscribe");
    const agent = await mail.sendClientEmail({ to: "optin@example.test", subject: "Hi", text: "x", kind: "transactional", sender: "client_relations" });
    assert.equal(agent.ok, false, "agent-written mail refused after unsubscribe");
    const result = await mail.sendClientEmail({ to: "optin@example.test", subject: "Your check", text: "Report.", kind: "transactional", automated: true, sender: "delivery" });
    assert.ok(result.ok, "the requested result still sends");
    assert.deepEqual(mails.map((x) => x.subject), ["Your check"]);

    // No secret: marketing refused (fail closed) with a clear reason, transactional unaffected.
    reset();
    lead("optin2@example.test", true);
    delete process.env.UNSUBSCRIBE_SECRET;
    const closed = await send("optin2@example.test");
    const tx = await mail.sendClientEmail({ to: "optin2@example.test", subject: "Your check", text: "Report.", kind: "transactional", automated: true, sender: "delivery" });
    process.env.UNSUBSCRIBE_SECRET = SECRET;
    assert.equal(closed.ok, false);
    assert.match(closed.reason ?? "", /UNSUBSCRIBE_SECRET is not set/);
    assert.ok(tx.ok, "transactional mail does not need the secret");
    assert.deepEqual(mails.map((x) => x.subject), ["Your check"]);
    console.log("✓ marketing: signed footer link + List-Unsubscribe headers; refused after unsubscribe and without the secret; requested result unaffected");
  }

  // ===== 8. the legacy cold engine sends nothing without OUTREACH_ENGINE_V2=1
  {
    reset();
    const { runOutreach, outreachEngineV2 } = await import("../pipeline/outreach");
    lead("cold@example.test", true, { LeadId: "gm-1" });
    rows("Settings").push({ id: "recSet", createdTime: "", fields: { Key: "outreach_enabled", Value: "true" } });
    process.env.OUTREACH_ENABLED = "true";
    const crm = {
      byStatus: () => [{ business: { id: "gm-1", name: "Cold Co", category: "Plumber", region: "Cronulla NSW" }, pitch: "Hello", offerUrl: "https://x", touches: 0 }],
      setStatus: () => {
        throw new Error("frozen engine must not touch the CRM");
      },
      update: () => {
        throw new Error("frozen engine must not touch the CRM");
      },
    } as unknown as Parameters<typeof runOutreach>[0];
    for (const flag of [undefined, "", "0", "true", "yes", " 1"]) {
      if (flag === undefined) delete process.env.OUTREACH_ENGINE_V2;
      else process.env.OUTREACH_ENGINE_V2 = flag;
      fetches = 0;
      const out = await quiet(() => runOutreach(crm));
      assert.equal(out.sent, 0, `OUTREACH_ENGINE_V2=${flag}`);
      assert.match(out.reason ?? "", /frozen/);
      assert.equal(fetches, 0, "no CRM, Settings or Suppression call");
      assert.equal(mails.length, 0, "no email");
    }
    assert.equal(outreachEngineV2("1"), true);
    delete process.env.OUTREACH_ENGINE_V2;
    delete process.env.OUTREACH_ENABLED;
    console.log("✓ pipeline/outreach.ts: frozen unless OUTREACH_ENGINE_V2=1 (nothing read, nothing sent)");
  }

  // ===== 9. no timer left on the legacy workflows
  {
    for (const wf of ["lead-engine.yml", "optimize.yml"]) {
      const src = readFileSync(join(ROOT, ".github/workflows", wf), "utf8");
      const code = src.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n");
      assert.ok(!/^\s*schedule\s*:/m.test(code) && !/^\s*-?\s*cron\s*:/m.test(code), `${wf} has no schedule`);
      assert.match(code, /^\s*workflow_dispatch\s*:/m, `${wf} can still be started by hand`);
      assert.ok(!/OUTREACH_ENGINE_V2/.test(code), `${wf} does not pass OUTREACH_ENGINE_V2`);
    }
    console.log("✓ lead-engine.yml and optimize.yml: no schedule, workflow_dispatch kept");
  }

  console.log("Outreach test passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
