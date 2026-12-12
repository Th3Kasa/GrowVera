/**
 * Offline tests for the weekly CRM export and summary (export.ts). A temp
 * store holds three leads: one suppressed, one with a reply, one with a model
 * event and a collected address. No network, no real keys.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { EXPORT_COLUMNS, exportRows, spotCheckSample, stageOf, toCsv, weeklySummary } from "../export";
import { LeadStore } from "../store";
import type { ContactEvidence, Lead, LeadEvent, QueueItem } from "../types";

const CREATED = "2026-12-01T00:00:00.000Z";
const SIGNAL_AT = "2026-12-02T00:00:00.000Z";
const NOW = new Date("2026-12-14T00:00:00.000Z");

function lead(id: string, host: string, extra: Partial<Lead> & { name?: string } = {}): Lead {
  const { name, ...rest } = extra;
  return {
    id,
    placeId: `place-${id}`,
    trade: "solar",
    corridor: "penrith",
    code: `C${id}`,
    site: {
      fetchedAt: SIGNAL_AT,
      inputUrl: `https://${host}/`,
      finalUrl: `https://${host}/`,
      status: "own",
      reason: "test",
      identity: { phones: [], name: name ?? `Business ${id}` },
      signals: [{ id: "no_tel_link", kind: "quotable", fetchedAt: SIGNAL_AT, detail: "No tap-to-call (tel:) link on the home page" }],
      limits: [],
    },
    score: { total: 80, grade: "B", lines: [], reason: "test" },
    createdAt: CREATED,
    updatedAt: CREATED,
    ...rest,
  };
}

function item(leadId: string, step: QueueItem["step"], status: QueueItem["status"], postedAt?: string): QueueItem {
  return { key: `${leadId}:${step}`, leadId, step, status, template: "test.v1", draft: "Hello there", history: [], createdAt: CREATED, updatedAt: postedAt ?? CREATED, postedAt };
}

export async function run(): Promise<void> {
  assert.deepEqual(EXPORT_COLUMNS, ["business", "abn", "suburb", "trade", "place_id", "website", "email", "source_url", "date_found", "snapshot_sha256", "finding", "finding_date", "tier", "grade", "stage", "unsubscribed_at", "last_model", "last_prompt_version", "last_verdict", "open_incidents"]);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-export-"));
  const store = new LeadStore(dir);

  // L1: tier A, suppressed. Quoting trap in the name (comma, quote, formula start).
  store.upsertLead(lead("X1", "l1.example", { tier: "A", name: `=HYPERLINK("x"), "Solar"`, abn: "12345678901", suburb: "Penrith" }));
  // L2: tier B, replied yes.
  store.upsertLead(lead("X2", "l2.example", { tier: "B" }));
  // L3: no tier (counts as B), collected address, model event, bounced.
  store.upsertLead(lead("X3", "l3.example"));

  const evidence: ContactEvidence = {
    leadId: "X3",
    email: "info@l3.example",
    basis: "role",
    pageUrl: "https://l3.example/contact",
    seenAt: "2026-12-08T00:00:00.000Z",
    noRefusalStatement: true,
    pageCheck: { fetchedAt: "2026-12-08T00:00:00.000Z", addressShown: true, refusalPhrase: null },
    by: "collect.v1",
    auto: {
      rule: "role address on own domain (info@)",
      snippet: "Email info@l3.example",
      pageSha256: "a".repeat(64),
      pagesScanned: [{ url: "https://l3.example/contact", fetchedAt: "2026-12-08T00:00:00.000Z", sha256: "b".repeat(64) }],
      refusalScan: "none",
      collector: "collect.v1",
    },
  };
  store.addContact(evidence);
  store.addContact({
    leadId: "X2",
    email: "owner@l2.example",
    basis: "owner",
    pageUrl: "https://l2.example/contact",
    seenAt: "2026-12-05T00:00:00.000Z",
    noRefusalStatement: true,
    pageCheck: { fetchedAt: "2026-12-05T00:00:00.000Z", addressShown: true, refusalPhrase: null },
    by: "test-owner",
  });

  const events: LeadEvent[] = [
    // L1
    { type: "email_sent", leadId: "X1", at: "2026-12-10T02:00:00.000Z", step: "email", by: "outreach" },
    { type: "incident", leadId: "X1", at: "2026-12-09T00:00:00.000Z", scope: "all", open: true, detail: "test", by: "owner" },
    { type: "incident", leadId: "X1", at: "2026-12-09T01:00:00.000Z", scope: "mail", open: true, detail: "test", by: "owner" },
    { type: "incident", leadId: "X1", at: "2026-12-10T01:00:00.000Z", scope: "mail", open: false, detail: "test", by: "owner" },
    { type: "model", leadId: "X1", at: "2026-12-09T00:00:00.000Z", task: "email", promptVersion: "email.v1", model: "claude-haiku-5-5", verdict: "pass", by: "outreach" },
    { type: "model", leadId: "X1", at: "2026-12-10T00:00:00.000Z", task: "email", promptVersion: "email.v2", model: "claude-sonnet-5-5", verdict: "held", by: "outreach" },
    { type: "suppress", leadId: "X1", at: "2026-12-11T01:00:00.000Z", reason: "opt-out", dueBy: "2026-12-13T00:00:00.000Z", by: "owner" },
    // L2
    { type: "email_sent", leadId: "X2", at: "2026-12-09T02:00:00.000Z", step: "email", by: "outreach" },
    { type: "reply", leadId: "X2", at: "2026-12-10T00:00:00.000Z", bounce: false, optOut: false, by: "outreach", kind: "yes", needsCheck: true },
    { type: "email_sent", leadId: "X2", at: "2026-12-12T02:00:00.000Z", step: "followup1", by: "outreach" },
    { type: "reply", leadId: "X2", at: "2026-11-20T00:00:00.000Z", bounce: false, optOut: true, by: "outreach", kind: "unsubscribe" },
    // L3
    { type: "email_sent", leadId: "X3", at: "2026-12-08T02:00:00.000Z", step: "email", by: "outreach" },
    { type: "reply", leadId: "X3", at: "2026-12-08T12:00:00.000Z", bounce: true, optOut: false, by: "outreach" },
    { type: "incident", leadId: "X3", at: "2026-12-13T00:00:00.000Z", scope: "complaint", open: true, detail: "test", by: "owner" },
    { type: "model", leadId: "X3", at: "2026-12-08T00:00:00.000Z", task: "email", promptVersion: "email.v2", model: "claude-haiku-5-5", verdict: "pass", by: "outreach" },
  ];
  for (const e of events) store.appendEvent(e);

  store.putQueueItem(item("X1", "email", "posted", "2026-12-10T02:00:00.000Z"));
  store.putQueueItem(item("X2", "followup1", "posted", "2026-12-12T02:00:00.000Z"));
  store.putQueueItem(item("X3", "email", "posted", "2026-12-08T02:00:00.000Z"));
  store.putQueueItem(item("X2", "email", "posted", "2026-11-20T00:00:00.000Z"));
  store.putQueueItem(item("X3", "letter", "posted", "2026-12-09T00:00:00.000Z"));

  // ---- stage
  assert.equal(stageOf(store, "X1"), "suppressed");
  assert.equal(stageOf(store, "X2"), "replied");
  assert.equal(stageOf(store, "X3"), "sent");

  // ---- rows and columns
  const rows = exportRows(store);
  assert.equal(rows.length, 3);
  for (const row of rows) assert.deepEqual(Object.keys(row).sort(), [...EXPORT_COLUMNS].sort(), "one cell per export column");
  const r1 = rows.find((r) => r.place_id === "place-X1")!;
  const r2 = rows.find((r) => r.place_id === "place-X2")!;
  const r3 = rows.find((r) => r.place_id === "place-X3")!;
  assert.equal(r1.stage, "suppressed");
  assert.equal(r1.unsubscribed_at, "2026-12-11T01:00:00.000Z", "first suppress event");
  assert.equal(r1.email, "", "no address for a lead without evidence");
  assert.equal(r1.snapshot_sha256, "");
  assert.equal(r1.open_incidents, "1", "scope mail closed, scope all open");
  assert.equal(r1.last_model, "claude-sonnet-5-5");
  assert.equal(r1.last_prompt_version, "email.v2");
  assert.equal(r1.last_verdict, "held");
  assert.equal(r1.finding, "no_tel_link");
  assert.equal(r1.finding_date, "2026-12-02");
  assert.equal(r1.date_found, "2026-12-01");
  assert.equal(r1.abn, "12345678901");
  assert.equal(r1.suburb, "Penrith");
  assert.equal(r1.tier, "A");
  assert.equal(r1.grade, "B");
  assert.equal(r1.website, "https://l1.example/");
  assert.equal(r2.stage, "replied");
  assert.equal(r2.unsubscribed_at, "", "the old opt-out reply is not a suppress event");
  assert.equal(r2.email, "owner@l2.example");
  assert.equal(r2.snapshot_sha256, "");
  assert.equal(r2.open_incidents, "0");
  assert.equal(r3.email, "info@l3.example", "address from the latest evidence");
  assert.equal(r3.snapshot_sha256, "a".repeat(64), "snapshot is the evidence's page hash");
  assert.equal(r3.tier, "", "no tier stays blank in the export");
  assert.equal(r3.last_model, "claude-haiku-5-5");
  assert.equal(r3.last_verdict, "pass");
  assert.equal(r3.open_incidents, "1", "complaint incident still open");
  assert.equal(r3.stage, "sent");
  assert.equal(r3.source_url, "https://l3.example/contact", "the page where the address was found, not the site root");
  assert.equal(r2.source_url, "https://l2.example/contact");
  assert.equal(r1.source_url, "", "no evidence, no source page");

  // ---- CSV: header, RFC 4180 quoting, formula escaping
  const csv = toCsv(rows);
  const lines = csv.split("\r\n");
  assert.equal(lines[0], EXPORT_COLUMNS.join(","));
  assert.equal(lines.filter((l) => l !== "").length, 4, "header plus three rows");
  assert.ok(csv.includes(`"'=HYPERLINK(""x""), ""Solar"""`), "formula start gets a leading quote, and the cell is quoted with doubled quotes");
  assert.ok(lines.slice(1).every((l) => !/(^|,)[=+\-@]/.test(l)), "no cell starts with = + - @ unescaped");
  assert.equal(toCsv([{ business: "+61 Solar", email: "a@b.example" }]).split("\r\n")[1].startsWith("'+61 Solar"), true);
  assert.equal(toCsv([{ business: "Plain" }]).split("\r\n")[1].split(",")[0], "Plain");

  // ---- weekly summary
  const summary = weeklySummary(store, NOW);
  assert.ok(!summary.includes("@"), "no addresses in the summary");
  assert.ok(!summary.includes("example"), "no domains in the summary");
  assert.ok(!summary.includes("Business X"), "no business names in the summary");
  assert.match(summary, /First emails sent: 3/);
  assert.match(summary, /Follow-ups sent: 1/);
  assert.match(summary, /Bounces: 1 \(25\.0% of 4 emails sent\)/);
  assert.match(summary, /Opt-outs: 0/, "the opt-out before the window is not counted");
  assert.match(summary, /Complaints: 1 /);
  assert.match(summary, /Positive replies, Tier A: 0 of 1 first emails \(0\.0%\)/);
  assert.match(summary, /Positive replies, Tier B: 1 of 2 first emails \(50\.0%\)/, "a missing tier counts as B");
  assert.match(summary, /Scorecards: 0/);
  assert.match(summary, /Reply SLA breaches: 1/);
  const targets = summary.split("\n").find((l) => l.startsWith("Targets:"));
  assert.ok(targets, "targets line present");
  assert.match(targets!, /bounce under 2%: not met/);
  assert.match(targets!, /complaints under 0\.1%/);
  assert.match(targets!, /Tier B positive replies 4% or more: met/);
  assert.match(targets!, /Tier A positive replies 10% or more: not met/);
  assert.match(targets!, /STOP: complaints at or above 0\.3%/, "25% complaints in the fixture");

  // ---- spot check sample: email steps posted in the last 7 days only
  const eligible = ["X1:email", "X2:followup1", "X3:email"];
  const all = spotCheckSample(store, NOW, 5, () => 0);
  assert.equal(all.length, eligible.length, "fewer eligible than n: returns them all");
  assert.deepEqual([...all].sort(), [...eligible].sort(), "no old email, no letter");
  const two = spotCheckSample(store, NOW, 2, () => 0.99);
  assert.equal(two.length, 2, "n respected");
  assert.equal(new Set(two).size, 2, "no repeats");
  assert.ok(two.every((k) => eligible.includes(k)));
  assert.equal(spotCheckSample(store, NOW, 0).length, 0);
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-export-empty-"));
  assert.equal(spotCheckSample(new LeadStore(emptyDir), NOW).length, 0, "empty store: empty sample");
  assert.match(weeklySummary(new LeadStore(emptyDir), NOW), /First emails sent: 0/);

  // ---- complaints: a reply flagged complaint:true counts; a reply without the flag does not
  const twoSent = (prefix: string): LeadStore => {
    const s = new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), prefix)));
    s.upsertLead(lead("Y1", "y1.example"));
    s.upsertLead(lead("Y2", "y2.example"));
    s.appendEvent({ type: "email_sent", leadId: "Y1", at: "2026-12-10T02:00:00.000Z", step: "email", by: "outreach" });
    s.appendEvent({ type: "email_sent", leadId: "Y2", at: "2026-12-10T03:00:00.000Z", step: "email", by: "outreach" });
    return s;
  };
  const flagged = twoSent("leadgen-complaint-flag-");
  flagged.appendEvent({ type: "reply", leadId: "Y1", at: "2026-12-11T00:00:00.000Z", bounce: false, optOut: false, by: "outreach", complaint: true });
  const flaggedSummary = weeklySummary(flagged, NOW);
  assert.match(flaggedSummary, /Complaints: 1 \(50\.0% of 2 emails sent\)/, "reply with complaint:true counts");
  assert.match(flaggedSummary, /STOP: complaints at or above 0\.3%/);
  const plain = twoSent("leadgen-complaint-plain-");
  plain.appendEvent({ type: "reply", leadId: "Y1", at: "2026-12-11T00:00:00.000Z", bounce: false, optOut: false, by: "outreach", kind: "yes" });
  const plainSummary = weeklySummary(plain, NOW);
  assert.match(plainSummary, /Complaints: 0 \(0\.0% of 2 emails sent\)/, "reply without complaint does not count");
  assert.ok(!plainSummary.includes("STOP"), "no STOP note below 0.3%");
}
