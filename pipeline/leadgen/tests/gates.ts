/**
 * Offline tests for the send gates (gates.ts): owner approvals, the draft
 * check against stored data, and suppression everywhere. No network: the CRM
 * and the sending provider are stubs.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildColdEmail, DRY_RUN_SENDER, longDate } from "../letters";
import { autoApprovalAllowed, findingMatchesData, openIncidents, ownerApprovals, suppressEverywhere, type SuppressTargets } from "../gates";
import { LeadStore } from "../store";
import type { Lead, QueueItem } from "../types";

function lead(id: string, host: string): Lead {
  const at = "2026-12-01T00:00:00.000Z";
  return {
    id,
    placeId: `place-${id}`,
    trade: "solar",
    corridor: "penrith",
    code: `C${id}`,
    site: {
      fetchedAt: at,
      finalUrl: `https://${host}/`,
      status: "own",
      reason: "test",
      identity: { phones: ["0247210000"], name: "Acme Solar" },
      signals: [{ id: "no_tel_link", kind: "quotable", fetchedAt: at, detail: "No tap-to-call (tel:) link on the home page" }],
      limits: [],
    },
    score: { total: 80, grade: "B", lines: [], reason: "test" },
    createdAt: at,
    updatedAt: at,
  };
}

function queueItem(key: string, leadId: string, step: QueueItem["step"], status: QueueItem["status"], approvedBy?: string, approvedAt = "2026-12-10T00:00:00.000Z"): QueueItem {
  const history: QueueItem["history"] = [{ at: "2026-12-09T00:00:00.000Z", from: null, to: "pending_review", by: "outreach-auto" }];
  if (approvedBy) history.push({ at: approvedAt, from: "pending_review", to: "approved", by: approvedBy });
  return { key, leadId, step, status, template: "site-cold.v1", draft: "x", history, createdAt: history[0].at, updatedAt: history[history.length - 1].at };
}

export async function run(): Promise<void> {
  const savedDir = process.env.LEADGEN_DIR;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-gates-"));
  process.env.LEADGEN_DIR = dir;
  try {
    const store = new LeadStore(dir);
    const now = new Date("2026-12-12T00:00:00.000Z");

    // ---- owner approvals of first emails
    assert.equal(autoApprovalAllowed(store), false, "no approvals: not allowed");
    store.putQueueItem(queueItem("GT1:email", "GT1", "email", "approved", "tester", "2026-12-10T01:00:00.000Z"));
    assert.equal(autoApprovalAllowed(store), false, "1 owner approval: not allowed");
    store.putQueueItem(queueItem("GT2:email", "GT2", "email", "approved", "outreach-auto", "2026-12-10T02:00:00.000Z"));
    assert.deepEqual(ownerApprovals(store), ["GT1:email"], "outreach-auto approvals do not count");
    store.putQueueItem(queueItem("GT3:email", "GT3", "email", "approved", "tester", "2026-12-10T03:00:00.000Z"));
    store.putQueueItem(queueItem("GT5:letter", "GT5", "letter", "approved", "tester"));
    assert.equal(autoApprovalAllowed(store), false, "2 owner first-email approvals (a letter approval does not count): not allowed");
    store.putQueueItem(queueItem("GT4:email", "GT4", "email", "approved", "tester", "2026-12-10T04:00:00.000Z"));
    assert.equal(autoApprovalAllowed(store), true, "3 owner approvals: allowed");
    assert.deepEqual(ownerApprovals(store), ["GT1:email", "GT3:email", "GT4:email"], "owner approvals, oldest first");

    const outreachOnly = new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-gates-only-")));
    for (const n of [1, 2, 3]) outreachOnly.putQueueItem(queueItem(`OA${n}:email`, `OA${n}`, "email", "approved", "outreach-auto"));
    assert.equal(autoApprovalAllowed(outreachOnly), false, "3 outreach-auto approvals are not owner approvals");

    // ---- the draft must match the stored data
    const fixture = lead("GT1", "acme.example");
    const seenAt = "2026-12-03T00:00:00.000Z";
    const extra = [longDate(seenAt).toLowerCase()];
    const { draft } = buildColdEmail(fixture, {
      sender: DRY_RUN_SENDER,
      businessName: "Acme Solar",
      contact: { email: "info@acme.example", pageUrl: "https://acme.example/contact", seenAt },
      step: 0,
    });
    const real = findingMatchesData(draft, fixture, extra);
    assert.deepEqual(real, { ok: true, reasons: [] }, `the real cold draft passes: ${real.reasons.join("; ")}`);
    const follow = buildColdEmail(fixture, {
      sender: DRY_RUN_SENDER,
      businessName: "Acme Solar",
      contact: { email: "info@acme.example", pageUrl: "https://acme.example/contact", seenAt },
      step: 1,
      firstSentAt: "2026-12-04T00:00:00.000Z",
    });
    assert.ok(findingMatchesData(follow.draft, fixture, [...extra, longDate("2026-12-04T00:00:00.000Z").toLowerCase()]).ok, "a follow-up that quotes the first email's date passes");
    assert.equal(findingMatchesData(draft, fixture).ok, false, "without the address-seen date in extra, the source line is refused");

    const expectRefused = (bad: string, token: string, label: string) => {
      const r = findingMatchesData(bad, fixture, extra);
      assert.equal(r.ok, false, `${label}: refused`);
      assert.ok(r.reasons.some((x) => x.includes(token)), `${label}: names ${token}; got ${r.reasons.join("; ")}`);
    };
    expectRefused(draft.replace("1 December 2026", "14 March 2026"), "14 March 2026", "a date not in the data");
    expectRefused(draft.split("acme.example").join("rival.example"), "rival.example", "a domain not in the data");
    expectRefused(draft.replace("I haven't seen", "We won 37 jobs. I haven't seen"), "37", "a number not in the data");
    expectRefused(draft.replace("I haven't seen", "It saves $450 a year. I haven't seen"), "$450", "a dollar amount not in the data");

    // Numbers: digit groups joined by spaces are separate numbers unless they make a phone number.
    const inline = (sentence: string) => findingMatchesData(draft.replace("I haven't seen", `${sentence} I haven't seen`), fixture, extra);
    const teams = inline("In 2026 12 teams.");
    assert.equal(teams.ok, false, "2026 12 teams is refused");
    assert.ok(teams.reasons.some((r) => r.startsWith("number 2026 ")), `2026 gets its own reason: ${teams.reasons.join("; ")}`);
    assert.ok(teams.reasons.some((r) => r.startsWith("number 12 ")), `12 gets its own reason: ${teams.reasons.join("; ")}`);
    assert.ok(!teams.reasons.some((r) => r.includes("2026 12")), "no joined 2026 12 reason");
    const phone = inline("Call 02 4721 0000 today.");
    assert.deepEqual(phone, { ok: true, reasons: [] }, `a stored phone written with spaces passes: ${phone.reasons.join("; ")}`);
    const amount = inline("It saves $450.");
    assert.ok(amount.reasons.includes("amount $450 is not in the stored data"), `the $ amount has no trailing point: ${amount.reasons.join("; ")}`);
    expectRefused(draft.replace("leadId: GT1", "leadId: GT9"), "GT9", "another lead's id");
    expectRefused(draft.replace("findingDate: 2026-12-01", "findingDate: 2026-12-05"), "2026-12-05", "a finding date no signal has");

    // ---- suppression reaches every place
    const crmCalls: string[][] = [];
    const providerCalls: string[] = [];
    const okTargets: SuppressTargets = {
      crm: async (emails) => {
        crmCalls.push(emails);
        return [`crm: suppressed ${emails.length}`];
      },
      provider: {
        blocklist: async (email) => {
          providerCalls.push(email);
        },
      },
    };
    store.upsertLead(fixture);
    store.addContact({
      leadId: "GT1",
      email: "info@acme.example",
      basis: "role",
      pageUrl: "https://acme.example/contact",
      seenAt,
      noRefusalStatement: true,
      pageCheck: { fetchedAt: seenAt, addressShown: true, refusalPhrase: null },
      by: "tester",
    });
    store.putQueueItem(queueItem("GT1:letter", "GT1", "letter", "posted"));
    store.putQueueItem(queueItem("GT1:followup1", "GT1", "followup1", "approved", "tester"));
    store.putQueueItem({ ...queueItem("GT1:email", "GT1", "email", "pending_review"), draft: "x" });

    const log1 = await suppressEverywhere(store, "GT1", "asked to stop", now, "tester", okTargets);
    assert.ok(log1.length > 0);
    assert.equal(store.events("GT1").filter((e) => e.type === "suppress").length, 1, "one suppress event");
    const status = (k: string) => store.queue().find((q) => q.key === k)?.status;
    assert.equal(status("GT1:email"), "cancelled", "pending first email cancelled");
    assert.equal(status("GT1:followup1"), "cancelled", "approved follow-up cancelled");
    assert.equal(status("GT1:letter"), "posted", "a posted item is left alone");
    assert.deepEqual(crmCalls, [["info@acme.example"]], "CRM told once with the lead's address");
    assert.deepEqual(providerCalls, ["info@acme.example"], "provider blocklist called once per address");
    assert.equal(openIncidents(store).length, 0, "no incident on success");

    await suppressEverywhere(store, "GT1", "asked to stop", now, "tester", okTargets);
    assert.equal(store.events("GT1").filter((e) => e.type === "suppress").length, 1, "a second call adds no second suppress event");

    store.upsertLead(lead("GT2", "beta.example"));
    store.addContact({
      leadId: "GT2",
      email: "hello@beta.example",
      basis: "role",
      pageUrl: "https://beta.example/contact",
      seenAt,
      noRefusalStatement: true,
      pageCheck: { fetchedAt: seenAt, addressShown: true, refusalPhrase: null },
      by: "tester",
    });
    const failing: SuppressTargets = {
      crm: async () => [],
      provider: {
        blocklist: async (email) => {
          throw new Error(`provider down for ${email}`);
        },
      },
    };
    const log2 = await suppressEverywhere(store, "GT2", "asked to stop", now, "tester", failing);
    assert.ok(log2.some((l) => l.startsWith("could NOT")), `a provider failure is logged: ${log2.join(" | ")}`);
    const incidents = openIncidents(store);
    assert.equal(incidents.length, 1, "one open incident");
    assert.equal(incidents[0].scope, "all");
    assert.ok(incidents[0].detail.includes("GT2"), "the incident names the lead");
    assert.ok(!incidents[0].detail.includes("@") && !log2.some((l) => l.includes("@")), "no address in the incident or the log");

    // suppression never throws: an invalid Date and a contacts() read that fails
    store.upsertLead(lead("GT7", "gamma.example"));
    const flaky = new Proxy(store, {
      get(target, prop) {
        if (prop === "contacts") return () => {
          throw new Error("contacts read failed");
        };
        const v = Reflect.get(target, prop, target);
        return typeof v === "function" ? v.bind(target) : v;
      },
    });
    const crmBefore = crmCalls.length;
    const logFlaky = await suppressEverywhere(flaky, "GT7", "asked to stop", new Date("not a date"), "tester", okTargets);
    assert.ok(logFlaky.some((l) => l.startsWith("could NOT read the contacts for GT7")), `a contacts read failure is logged: ${logFlaky.join(" | ")}`);
    assert.ok(openIncidents(store).some((i) => i.scope === "all" && i.detail.includes("GT7")), "an all incident is recorded for the contacts failure");
    assert.equal(crmCalls.length, crmBefore, "the CRM is not called when the addresses cannot be read");

    // a CRM line with an address: redacted in the log
    store.upsertLead(lead("GT12", "delta.example"));
    store.addContact({
      leadId: "GT12",
      email: "info@delta.example",
      basis: "role",
      pageUrl: "https://delta.example/contact",
      seenAt,
      noRefusalStatement: true,
      pageCheck: { fetchedAt: seenAt, addressShown: true, refusalPhrase: null },
      by: "tester",
    });
    const logAddr = await suppressEverywhere(store, "GT12", "asked to stop", now, "tester", {
      crm: async (emails) => [`${emails[0]} added to the suppression list`],
    });
    assert.ok(logAddr.includes("[address] added to the suppression list"), `the CRM line is logged redacted: ${logAddr.join(" | ")}`);
    assert.ok(!logAddr.some((l) => l.includes("@")), "no address in the log");

    // a CRM line that says it could not add: an all incident
    store.upsertLead(lead("GT11", "epsilon.example"));
    store.addContact({
      leadId: "GT11",
      email: "sales@epsilon.example",
      basis: "role",
      pageUrl: "https://epsilon.example/contact",
      seenAt,
      noRefusalStatement: true,
      pageCheck: { fetchedAt: seenAt, addressShown: true, refusalPhrase: null },
      by: "tester",
    });
    const logCrm = await suppressEverywhere(store, "GT11", "asked to stop", now, "tester", {
      crm: async (emails) => [`could NOT add ${emails[0]} to the CRM`],
    });
    assert.ok(logCrm.some((l) => l.startsWith("could NOT suppress in the CRM GT11")), `a CRM failure line is logged as a failure: ${logCrm.join(" | ")}`);
    assert.ok(!logCrm.some((l) => l.includes("@")), "no address in the log");
    assert.ok(openIncidents(store).some((i) => i.scope === "all" && i.detail.includes("GT11")), "an all incident is recorded for the CRM failure");
  } finally {
    if (savedDir === undefined) delete process.env.LEADGEN_DIR;
    else process.env.LEADGEN_DIR = savedDir;
  }
}
