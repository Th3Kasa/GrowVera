/**
 * Offline tests for automatic outreach: the collector (collect.ts), the
 * evidence record (evidence.ts) and the sender (autosend.ts). No network: every
 * page, CRM read and mailbox is a stub.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chooseAddress, collectAddress, MAX_PAGES } from "../collect";
import { evidenceRow, recordEvidence } from "../evidence";
import { approveBatch, bounceBrake, ownWords, processInbox, replyAlert, tick, type OutreachConfig, type OutreachDeps } from "../autosend";
import { draftSha, enqueue } from "../queue";
import { LeadStore, assertNoEmail } from "../store";
import type { FetchDeps } from "../fetchSafe";
import type { Lead } from "../types";
import { collectAddresses } from "../cli";
import { assertCollectionPolicyLive } from "../send";

const HOME_FOOT = "<footer>Solar panels and home batteries installed across Penrith. ABN 12 345 678 901</footer>";

/** A fake web: host → path → html (or a redirect). Records every URL requested. */
function web(sites: Record<string, Record<string, string | { redirect: string }>>, log: string[] = []): FetchDeps {
  return {
    resolve: async (h) => {
      if (!sites[h.replace(/^www\./, "")]) throw new Error("no such host");
      return ["203.0.113.20"];
    },
    fetch: (async (input: string | URL | Request) => {
      const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
      log.push(u.toString());
      const page = sites[u.hostname.replace(/^www\./, "")]?.[u.pathname];
      if (page === undefined) return new Response("not found", { status: 404 });
      if (typeof page !== "string") return new Response("", { status: 301, headers: { location: page.redirect } });
      return new Response(page, { status: 200, headers: { "content-type": "text/html" } });
    }) as typeof fetch,
  };
}

function lead(id: string, host: string): Lead {
  const at = "2026-12-01T00:00:00.000Z";
  return {
    id,
    placeId: `place-${id}`,
    trade: "solar",
    corridor: "penrith",
    code: `C${id}`,
    site: { fetchedAt: at, finalUrl: `https://${host}/`, status: "own", reason: "test", identity: { phones: [], name: "Acme Solar" }, signals: [{ id: "no_tel_link", kind: "quotable", fetchedAt: at, detail: "No tap-to-call (tel:) link on the home page" }], limits: [] },
    score: { total: 80, grade: "B", lines: [], reason: "test" },
    createdAt: at,
    updatedAt: at,
  };
}

const home = (extra = "") => `<html><body><nav><a href="/contact-us">Contact</a> <a href="/about">About us</a></nav><h1>Acme Solar</h1>${extra}${HOME_FOOT}</body></html>`;

export async function run(): Promise<void> {
  // ---- acceptance rules (pure)
  assert.deepEqual(chooseAddress(["john@acme.example", "info@acme.example"], "acme.example"), { email: "info@acme.example", basis: "role", rule: "role address on own domain (info@)" }, "a role address wins over named staff");
  assert.equal((chooseAddress(["john@acme.example", "accounts@acme.example"], "acme.example") as { skip: string }).skip, "2 addresses published and none is a role address on acme.example", "named staff only: skip");
  assert.equal((chooseAddress(["acmesolar@gmail.com"], "acme.example") as { basis: string }).basis, "sole", "the only address, on free-mail, is a sole trader's published contact");
  assert.match((chooseAddress(["hello@webagency.example"], "acme.example") as { skip: string }).skip, /another domain/, "an address on another domain is skipped");
  assert.match((chooseAddress(["accounts@acme.example"], "acme.example") as { skip: string }).skip, /accounts, jobs/, "accounts@ alone is skipped");
  assert.match((chooseAddress(["sales@other.example", "info@acme.example".replace("info", "jobs")], "acme.example") as { skip: string }).skip, /none is a role/);
  assert.match((chooseAddress([], "acme.example") as { skip: string }).skip, /no email address/);

  // ---- the collector on a fake site
  {
    const log: string[] = [];
    const deps = web({
      "acme.example": {
        "/": home(`<a href="https://directory.example/acme">Contact us on Directory</a>`),
        "/contact-us": `<html><body><p>Email <a href="mailto:Info@Acme.example?subject=Quote">Info@Acme.example</a> or John at john@acme.example</p></body></html>`,
        "/about": `<html><body>About Acme</body></html>`,
      },
      "directory.example": { "/acme": "<p>listing@directory.example</p>" },
    }, log);
    const r = await collectAddress(lead("L1", "acme.example"), deps, () => new Date("2026-12-15T00:00:00Z"));
    assert.ok(r.ok, JSON.stringify(r));
    if (r.ok) {
      assert.equal(r.evidence.email, "info@acme.example");
      assert.equal(r.evidence.basis, "role");
      assert.equal(r.evidence.pageUrl, "https://acme.example/contact-us");
      assert.ok(r.evidence.auto && r.evidence.auto.snippet.toLowerCase().includes("info@acme.example") && /^[0-9a-f]{64}$/.test(r.evidence.auto.pageSha256), "snippet and page hash recorded");
      assert.equal(r.evidence.auto?.refusalScan, "none");
      assert.ok(r.pages.length <= MAX_PAGES);
    }
    assert.ok(log.every((u) => new URL(u).hostname === "acme.example"), `a third-party host is never fetched: ${log.join(", ")}`);
  }
  {
    // A redirect off the site is refused before connecting.
    const log: string[] = [];
    const deps = web({ "acme.example": { "/": home(), "/contact-us": { redirect: "https://evil.example/contact" }, "/about": "<p>About</p>" }, "evil.example": { "/contact": "<p>info@evil.example</p>" } }, log);
    const r = await collectAddress(lead("L2", "acme.example"), deps);
    assert.ok(!r.ok);
    assert.ok(!log.some((u) => u.includes("evil.example")), "a redirect to another host is never followed");
  }
  {
    // A refusal statement anywhere read (here the footer of the about page) skips the business.
    const deps = web({ "acme.example": { "/": home(), "/contact-us": "<p>info@acme.example</p>", "/about": "<footer>No cold calls or sales emails.</footer>" } });
    const r = await collectAddress(lead("L3", "acme.example"), deps);
    assert.ok(!r.ok && r.refusal && /no cold calls/i.test(r.refusal), JSON.stringify(r));
  }
  {
    // No ICP trade words: not relevant to them (cl 4(2)(e)-(g)), skip.
    const deps = web({ "acme.example": { "/": "<html><body><a href='/contact'>Contact</a> Bakery</body></html>", "/contact": "<p>info@acme.example</p>" } });
    const r = await collectAddress(lead("L4", "acme.example"), deps);
    assert.ok(!r.ok && /trade words/.test(r.skip));
  }

  // ---- no collection until the live Privacy Policy describes it
  await assert.rejects(
    () => assertCollectionPolicyLive((async () => new Response("<p>A person copies the address by hand</p>", { status: 200 })) as unknown as typeof fetch),
    /does not yet say how addresses are collected/,
  );
  await assertCollectionPolicyLive((async () => new Response(`<p>If we contact your business first, our software finds it on your own website.</p>`, { status: 200 })) as unknown as typeof fetch);

  // ---- evidence: CRM first, and the full record or nothing
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto-"));
  const store = new LeadStore(dir);
  store.upsertLead(lead("E1", "acme.example"));
  store.upsertLead(lead("E2", "acme.example"));
  store.save();
  const deps = web({ "acme.example": { "/": home(), "/contact-us": "<p>Email info@acme.example</p>", "/about": "<p>About</p>" } });
  const now = new Date("2026-12-15T00:00:00Z");
  {
    const lines = await collectAddresses(store, now, 1, deps, async () => false, async () => {});
    assert.match(lines[0], /not accepted/, "no CRM evidence write: not accepted");
    assert.equal(store.contacts().length, 0);
    assert.ok(!store.events().some((e) => e.type === "collect"), "a failed evidence write is retried later, not marked as tried");
  }
  const rows: Record<string, unknown>[] = [];
  {
    await collectAddresses(store, now, 1, deps, async (row) => (rows.push(row), true), async () => {});
    assert.equal(store.contacts().length, 1, "accepted after the CRM write");
    for (const k of ["LeadId", "Email", "Basis", "Rule", "PageUrl", "FetchedAt", "Snippet", "PageSha256", "PagesScanned", "RefusalScan", "Collector", "CreatedBy"]) assert.ok(rows[0][k], `evidence row has ${k}`);
  }
  {
    const c = store.contacts()[0];
    assert.throws(() => store.addContact({ ...c, leadId: "E2", auto: { ...c.auto!, pageSha256: "" } }), /incomplete evidence/, "no address is stored without the full record");
    assert.throws(() => store.addContact({ ...c, leadId: "E2", auto: { ...c.auto!, pagesScanned: [...c.auto!.pagesScanned, { url: "https://other.example/x", fetchedAt: "", sha256: "a".repeat(64) }] } }), /off the lead's own site/);
    const { auto, ...noAuto } = c;
    void auto;
    assert.throws(() => store.addContact({ ...noAuto, leadId: "E2", basis: "sole" }), /basis must be/, "basis sole only with a collector record");
    assert.throws(() => assertNoEmail({ note: "info@acme.example" }), /contains an email address/, "addresses stay out of leads, events and the queue");
    await assert.rejects(() => recordEvidence(c, "t", async () => false), /could not be written/);
    assert.equal(evidenceRow(c, "t").RefusalScan, "none");
  }

  // ---- the sender
  const savedEnv = Object.fromEntries(["LEADGEN_DIR", "UNSUBSCRIBE_SECRET", "AIRTABLE_API_KEY", "AIRTABLE_BASE_ID", "CRM_BACKEND"].map((k) => [k, process.env[k]]));
  process.env.LEADGEN_DIR = dir;
  process.env.UNSUBSCRIBE_SECRET = "test-only-secret-0123456789abcdef";
  process.env.AIRTABLE_API_KEY = "test-only";
  process.env.AIRTABLE_BASE_ID = "appTEST";
  delete process.env.CRM_BACKEND;
  let suppressedInCrm = false;
  let crmDown = false;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const u = String(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (u.includes("growvera.com.au/privacy")) return new Response("<h2>If we contact your business first</h2>", { status: 200 });
    if (u.includes("api.airtable.com")) return crmDown ? new Response("down", { status: 503 }) : new Response(JSON.stringify({ records: suppressedInCrm ? [{ id: "r", fields: { Email: "info@acme.example" }, createdTime: "" }] : [] }), { status: 200 });
    throw new Error(`unexpected fetch ${u}`);
  }) as typeof fetch;

  const sent: { to: string; headers: Record<string, string>; text: string }[] = [];
  let inbox: { uid: number; from: string; subject: string; text: string; raw: string }[] = [];
  let dnsGood = true;
  const notes: { subject: string; text: string }[] = [];
  const od: OutreachDeps = {
    sendMail: async (m) => void sent.push(m),
    inbox: async (after) => inbox.filter((m) => m.uid > after),
    dnsOk: async () => ({ ok: dnsGood, detail: dnsGood ? "ok" : "no DKIM" }),
    notify: async (subject, text) => (notes.push({ subject, text }), true),
    fetch: deps,
    random: () => 0,
  };
  const cfg: OutreachConfig = { mode: "off", batchDays: 2, dailyCap: 2, gapMinutes: [5, 5], smtp: { host: "h", port: 465, user: "outreach@growvera.com.au", pass: "p" }, imap: { host: "h", port: 993 }, domain: "growvera.com.au", dkimSelector: "zmail", notifyTo: "n@growvera.com.au" };
  const draft = (leadId: string) => `---\nkind: cold\nto: info@acme.example\nleadId: ${leadId}\nsubject: acme.example: something I noticed\nstep: 0\n---\nHi,\nUnsubscribe: {{unsubscribe_url}}\n`;
  const queueOne = (leadId: string, t: Date) => {
    const item = enqueue(store, { leadId, step: "email", template: "site-cold.v1", draft: draft(leadId), signal: "no_tel_link" }, "t", t);
    return item.key;
  };
  const stampLint = () => {
    for (const q of store.queue()) store.putQueueItem({ ...q, lint: { ok: true, at: now.toISOString(), draftSha: draftSha(q.draft), report: "" } });
  };
  const tue10 = new Date("2026-12-14T23:00:00Z"); // Tue 15 Dec 2026, 10:00 Sydney
  const queueDue = async () => [];

  const key = queueOne("E1", tue10);
  let r = await tick(store, cfg, od, tue10, queueDue);
  assert.match(r.status, /^off/, "kill switch: off by default sends nothing");
  assert.equal(sent.length, 0);

  cfg.mode = "batch";
  r = await tick(store, cfg, od, new Date("2026-12-15T08:00:00Z"), queueDue); // 19:00 Sydney
  assert.match(r.status, /outside sending hours/);
  dnsGood = false;
  r = await tick(store, cfg, od, tue10, queueDue);
  assert.match(r.status, /DNS check failed/, "SPF/DKIM/DMARC must pass before sending");
  dnsGood = true;
  fs.writeFileSync(path.join(dir, "outreach-state.json"), JSON.stringify({ lastUid: 0, sendingDays: [], batchApproved: [] }));
  r = await tick(store, cfg, od, tue10, queueDue);
  assert.match(r.status, /waiting for today's batch approval/, "batch mode waits for the owner's one click");
  stampLint();
  const { approved } = await approveBatch(store, "Basem", tue10);
  // approveBatch lints for real; the test draft has no sender block, so stamp and approve directly.
  if (!approved.length) store.putQueueItem({ ...store.queue().find((q) => q.key === key)!, status: "approved", lint: { ok: true, at: now.toISOString(), draftSha: draftSha(draft("E1")), report: "" } });
  const st = JSON.parse(fs.readFileSync(path.join(dir, "outreach-state.json"), "utf8"));
  fs.writeFileSync(path.join(dir, "outreach-state.json"), JSON.stringify({ ...st, batchApproved: ["2026-12-15"] }));

  crmDown = true;
  await assert.rejects(() => tick(store, cfg, od, tue10, queueDue), /could not read the do-not-contact list/, "a CRM outage refuses the send");
  crmDown = false;
  assert.equal(sent.length, 0);

  r = await tick(store, cfg, od, tue10, queueDue);
  assert.equal(r.status, "sent", r.status);
  assert.equal(sent.length, 1);
  assert.match(sent[0].headers["List-Unsubscribe"], /^<https:\/\/[^>]+>, <mailto:outreach@growvera\.com\.au\?subject=unsubscribe>$/);
  assert.equal(sent[0].headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click", "RFC 8058 one-click");
  assert.ok(!sent[0].text.includes("{{unsubscribe_url}}") && !/<img|https?:\/\/[^\s]*\?(?:utm|track)/i.test(sent[0].text), "plain text, no tracking");
  assert.ok(store.events().some((e) => e.type === "email_sent" && e.leadId === "E1"));

  // A second email right away waits for the random gap.
  store.upsertLead({ ...lead("E3", "acme.example") });
  store.addContact({ ...store.contacts()[0], leadId: "E3" });
  queueOne("E3", tue10);
  stampLint();
  store.putQueueItem({ ...store.queue().find((q) => q.key === "E3:email")!, status: "approved" });
  r = await tick(store, cfg, od, new Date(tue10.getTime() + 60_000), queueDue);
  assert.match(r.status, /next send after/, "random gap between sends");

  // The other lead replied STOP before its turn: suppressed, nothing more goes.
  inbox = [{ uid: 7, from: "info@acme.example", subject: "Re: acme.example: something I noticed", text: "Please stop emailing me.\n\nOn Tue, GrowVera wrote:\n> Reply STOP", raw: "" }];
  r = await tick(store, cfg, od, new Date(tue10.getTime() + 10 * 60_000), queueDue);
  assert.ok(store.events().some((e) => e.type === "suppress" && e.leadId === "E3"), "an opt-out reply suppresses");
  assert.equal(store.queue().find((q) => q.key === "E3:email")?.status, "cancelled");
  assert.equal(sent.length, 1, "nothing goes to a lead that opted out");

  // A real reply is emailed to the owner at once: lead code and site, never the address.
  {
    assert.equal(replyAlert(store, ["E3: replied with an opt-out; x"]), null, "opt-outs are not reply alerts");
    const a = replyAlert(store, ["E1: replied (sequence stopped; answer it yourself)"]);
    assert.ok(a && /replied/.test(a.subject) && a.text.includes(store.getLead("E1")!.code) && !a.text.includes("@"), "reply alert names the lead code only");
  }

  // The bounce brake: two or more bounces above 2% of the last 14 days' sends pause sending.
  {
    const bs = new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-brake-")));
    const at = tue10.toISOString();
    for (let i = 0; i < 10; i++) bs.appendEvent({ type: "email_sent", leadId: `B${i}`, at, step: "email", by: "t" });
    bs.appendEvent({ type: "reply", leadId: "B1", at, bounce: true, optOut: true, by: "t" });
    assert.equal(bounceBrake(bs, tue10).paused, false, "one bounce never pauses");
    bs.appendEvent({ type: "reply", leadId: "B2", at, bounce: true, optOut: true, by: "t" });
    assert.equal(bounceBrake(bs, tue10).paused, true, "2 bounces in 10 sends is above 2%");
    assert.equal(bounceBrake(bs, new Date(tue10.getTime() + 15 * 86_400_000)).paused, false, "the window clears after 14 days");
    notes.length = 0;
    const rb = await tick(bs, cfg, od, tue10, queueDue);
    assert.match(rb.status, /^paused: 2 bounces in 10 sends/, rb.status);
    assert.ok(notes.some((n) => /^Outreach paused/.test(n.subject)), "the owner is told once a day");
    await tick(bs, cfg, od, new Date(tue10.getTime() + 60_000), queueDue);
    assert.equal(notes.filter((n) => /^Outreach paused/.test(n.subject)).length, 1, "not told twice the same day");
  }

  // A plain reply stops the sequence without suppressing; quoted "Reply STOP" from our own email is ignored.
  assert.equal(ownWords("Sounds good, call me.\n\nOn Tue 15 Dec, Basem wrote:\n> Reply STOP and I'll remove you"), "Sounds good, call me.");
  const s2 = new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto2-")));
  s2.upsertLead(lead("R1", "acme.example"));
  s2.addContact({ ...store.contacts()[0], leadId: "R1" });
  const state = { lastUid: 0, sendingDays: [], batchApproved: [] };
  const log = await processInbox(s2, { ...od, inbox: async () => [{ uid: 1, from: "info@acme.example", subject: "Re: hi", text: "Sounds good, call me.\n\nOn Tue 15 Dec, Basem wrote:\n> Reply STOP and I'll remove you", raw: "" }] }, state, tue10);
  assert.match(log[0], /replied/);
  assert.ok(s2.events().some((e) => e.type === "reply" && !e.optOut) && !s2.events().some((e) => e.type === "suppress"), "an interested reply stops follow-ups but is not an opt-out");
  // A bounce naming the address suppresses.
  const s3 = new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto3-")));
  s3.upsertLead(lead("B1", "acme.example"));
  s3.addContact({ ...store.contacts()[0], leadId: "B1" });
  await processInbox(s3, { ...od, inbox: async () => [{ uid: 2, from: "MAILER-DAEMON@mx.example", subject: "Undelivered Mail Returned to Sender", text: "", raw: "Final-Recipient: rfc822; info@acme.example" }] }, { lastUid: 0, sendingDays: [], batchApproved: [] }, tue10);
  assert.ok(s3.events().some((e) => e.type === "suppress"), "a bounce suppresses the address");

  // The finding is no longer true on send day: cancelled, not sent.
  const s4dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto4-"));
  process.env.LEADGEN_DIR = s4dir;
  const s4 = new LeadStore(s4dir);
  s4.upsertLead(lead("F1", "fixed.example"));
  s4.addContact({ ...store.contacts()[0], leadId: "F1", pageUrl: "https://fixed.example/contact-us", auto: { ...store.contacts()[0].auto!, pagesScanned: [{ url: "https://fixed.example/contact-us", fetchedAt: "", sha256: "b".repeat(64) }] } });
  enqueue(s4, { leadId: "F1", step: "email", template: "site-cold.v1", draft: draft("F1"), signal: "no_tel_link" }, "t", tue10);
  s4.putQueueItem({ ...s4.queue()[0], status: "approved", lint: { ok: true, at: "", draftSha: draftSha(draft("F1")), report: "" } });
  fs.writeFileSync(path.join(s4dir, "outreach-state.json"), JSON.stringify({ lastUid: 0, sendingDays: [], batchApproved: ["2026-12-15"] }));
  const fixedSite = web({ "fixed.example": { "/": `<a href="tel:0255501234">Call</a> solar` } });
  const before = sent.length;
  r = await tick(s4, cfg, { ...od, fetch: fixedSite }, tue10, queueDue);
  assert.equal(s4.queue()[0].status, "cancelled", "a finding that is no longer true cancels the email");
  assert.equal(sent.length, before);

  // A recorded send attempt with no confirmed send (a crash) is never retried automatically.
  {
    inbox = [];
    const dir5 = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto5-"));
    process.env.LEADGEN_DIR = dir5;
    const s5 = new LeadStore(dir5);
    s5.upsertLead(lead("D1", "acme.example"));
    s5.addContact({ ...store.contacts()[0], leadId: "D1" });
    enqueue(s5, { leadId: "D1", step: "email", template: "site-cold.v1", draft: draft("D1"), signal: "no_tel_link" }, "t", tue10);
    s5.putQueueItem({ ...s5.queue()[0], status: "approved", lint: { ok: true, at: "", draftSha: draftSha(draft("D1")), report: "" } });
    s5.appendEvent({ type: "send_attempt", leadId: "D1", at: tue10.toISOString(), key: "D1:email", by: "outreach" });
    fs.writeFileSync(path.join(dir5, "outreach-state.json"), JSON.stringify({ lastUid: 0, sendingDays: [], batchApproved: ["2026-12-15"] }));
    const n = sent.length;
    let persisted = 0;
    await tick(s5, cfg, { ...od, persist: async () => void persisted++ }, tue10, queueDue);
    assert.equal(s5.queue()[0].status, "cancelled", "an unconfirmed earlier attempt cancels instead of sending again");
    assert.equal(sent.length, n);
    // A fresh item: the attempt is recorded and persisted before the send.
    enqueue(s5, { leadId: "D1", step: "followup1", template: "site-cold.v1", draft: draft("D1"), signal: "no_tel_link" }, "t", tue10);
    const fu = s5.queue().find((q) => q.key === "D1:followup1")!;
    s5.putQueueItem({ ...fu, status: "approved", lint: { ok: true, at: "", draftSha: draftSha(fu.draft), report: "" } });
    fs.writeFileSync(path.join(dir5, "outreach-state.json"), JSON.stringify({ lastUid: 0, sendingDays: [], batchApproved: ["2026-12-15"] }));
    const r5 = await tick(s5, cfg, { ...od, persist: async () => void persisted++ }, tue10, queueDue);
    assert.equal(persisted, 1, `the attempt is saved before sending (${r5.status})`);
    assert.ok(s5.events("D1").some((e) => e.type === "send_attempt" && e.key === "D1:followup1"));
  }

  // Auto mode: no system approvals before 3 owner approvals, and any open incident stops the send.
  {
    const dir6 = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-auto6-"));
    process.env.LEADGEN_DIR = dir6;
    const s6 = new LeadStore(dir6);
    s6.upsertLead(lead("G1", "acme.example"));
    s6.addContact({ ...store.contacts()[0], leadId: "G1" });
    enqueue(s6, { leadId: "G1", step: "email", template: "site-cold.v1", draft: draft("G1"), signal: "no_tel_link" }, "t", tue10);
    s6.putQueueItem({ ...s6.queue()[0], lint: { ok: true, at: "", draftSha: draftSha(draft("G1")), report: "" } });
    fs.writeFileSync(path.join(dir6, "outreach-state.json"), JSON.stringify({ lastUid: 0, sendingDays: ["2026-12-10", "2026-12-11"], batchApproved: [] }));
    const n6 = sent.length;
    const r6 = await tick(s6, { ...cfg, mode: "auto" }, od, tue10, queueDue);
    assert.equal(s6.queue()[0].status, "pending_review", "auto mode does not approve before the owner's 3 approvals");
    assert.match(r6.status, /waiting for today's batch approval/);
    assert.equal(sent.length, n6);
    s6.appendEvent({ type: "incident", leadId: "G1", at: tue10.toISOString(), scope: "all", open: true, detail: "could not block [address]", by: "t" });
    const r7 = await tick(s6, { ...cfg, mode: "auto" }, od, tue10, queueDue);
    assert.match(r7.status, /^paused: open incident \(all\): could not block \[address\]/, r7.status);
    assert.equal(sent.length, n6, "an open incident stops sending");
  }

  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  console.log("auto outreach tests: ok");
}
