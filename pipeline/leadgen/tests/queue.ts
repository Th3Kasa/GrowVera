/**
 * Offline tests for the lead store, outbox, schedule, outcomes and funnel.
 * Run: npm run leads:test
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { LeadStore, assertNoEmail } from "../store";
import { ALLOWED, draftSha, edit, enqueue, gatedTransition, next, transition as rawTransition, weeklyLetterCount } from "../queue";
import type { QueueStatus } from "../types";
import { addBusinessDays, callingHoursOk, dueTouches, heldShare, sydneyYmd } from "../schedule";
import { hasConsent, isSuppressed, recordCall, recordConsent } from "../outcomes";
import { formatFunnel, funnel } from "../funnel";
import type { Lead } from "../types";

const DAY = 24 * 60 * 60 * 1000;
const by = "test-owner";

function tmpStore(): LeadStore {
  return new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-test-")));
}

function makeLead(id: string): Lead {
  const at = "2026-11-01T00:00:00.000Z";
  return {
    id,
    placeId: `place-${id}`,
    trade: "solar",
    corridor: "penrith",
    code: `C${id}`,
    site: { fetchedAt: at, status: "own", reason: "phone matched", identity: { phones: [] }, signals: [], limits: [] },
    score: { total: 60, grade: "B", lines: [], reason: "test lead" },
    createdAt: at,
    updatedAt: at,
  };
}

function addLead(store: LeadStore, id: string): void {
  store.upsertLead(makeLead(id));
}

function letterFor(store: LeadStore, leadId: string, now: Date, signal: "no_tel_link" | "no_enquiry_form" = "no_tel_link") {
  return enqueue(store, { leadId, step: "letter", template: "site-letter.v1", draft: "Dated finding.", signal }, by, now);
}

/** Enqueue a letter and walk it to posted at `t`. */
function postLetter(store: LeadStore, leadId: string, t: Date): void {
  letterFor(store, leadId, t);
  const key = `${leadId}:letter`;
  transition(store, key, "approved", by, t);
  transition(store, key, "printed", by, t);
  transition(store, key, "posted", by, t);
}

/** Stamp a passing lint on the current draft (as gatedTransition would), then transition. */
function transition(store: LeadStore, key: string, to: QueueStatus, who: string, t: Date, note?: string) {
  if (to === "approved" || to === "printed" || to === "posted") {
    const it = store.queue().find((q) => q.key === key);
    if (it) store.putQueueItem({ ...it, lint: { ok: true, at: t.toISOString(), draftSha: draftSha(it.draft), report: "" } });
  }
  return rawTransition(store, key, to, who, t, note);
}

const sydney = (iso: string) => new Date(iso); // all test times carry +11:00 (AEDT)

export async function run(): Promise<void> {
  // assertNoEmail
  assert.throws(() => assertNoEmail({ email: "x" }), /refused/);
  assert.throws(() => assertNoEmail({ contactEmail: "" }), /refused/);
  assert.throws(() => assertNoEmail({ note: "bob@x.com.au" }), /refused/);
  assert.throws(() => assertNoEmail({ nested: [{ ok: 1 }, { contact: { e_mail: "" } }] }), /refused/);
  assert.doesNotThrow(() => assertNoEmail({ name: "Acme Solar", phone: "0412 345 678", note: "tel link missing" }));

  // store round trip and atomic write
  {
    const store = tmpStore();
    addLead(store, "L0");
    const reloaded = new LeadStore(store.dir);
    assert.equal(reloaded.getLead("L0")?.placeId, "place-L0");
    assert.equal(fs.readdirSync(store.dir).some((f) => f.endsWith(".tmp")), false);
    assert.throws(() => store.appendEvent({ type: "call", leadId: "L0", at: "x", result: "yes", note: "a@b.co", by }), /refused/);
  }

  // queue: uniqueness, ladder, edit, hold, next, cap
  {
    const store = tmpStore();
    const t0 = sydney("2026-12-07T10:00:00+11:00");
    addLead(store, "A");
    letterFor(store, "A", t0);
    assert.throws(() => letterFor(store, "A", t0), /duplicate queue key A:letter/);

    assert.throws(() => transition(store, "A:letter", "posted", by, t0), /illegal transition/);
    assert.deepEqual(ALLOWED.posted, []);

    transition(store, "A:letter", "approved", by, t0);
    assert.throws(() => edit(store, "A:letter", "changed", by, t0), /only pending_review/);

    const ed = store.queue().find((q) => q.key === "A:letter")!;
    assert.equal(ed.status, "approved");
    assert.equal(ed.history.length, 2);
  }
  {
    const store = tmpStore();
    const t0 = sydney("2026-12-07T10:00:00+11:00");
    addLead(store, "H");
    enqueue(store, { leadId: "H", step: "letter", template: "site-letter.v1", draft: "d", hold: "no postal address" }, by, t0);
    assert.throws(() => transition(store, "H:letter", "approved", by, t0), /held: no postal address; the owner decides/);

    edit(store, "H:letter", "edited draft", by, t0);
    const item = store.queue().find((q) => q.key === "H:letter")!;
    assert.equal(item.draft, "edited draft");
    assert.equal(item.history.at(-1)?.note, "edited");

    addLead(store, "B");
    addLead(store, "C");
    letterFor(store, "B", sydney("2026-12-07T10:01:00+11:00"));
    letterFor(store, "C", sydney("2026-12-07T10:02:00+11:00"));
    assert.equal(next(store)?.key, "B:letter", "next skips held and returns the oldest");
    assert.equal(heldShare(store).held, 1);
    assert.equal(heldShare(store).total, 3);
  }
  {
    const store = tmpStore();
    const t = sydney("2026-12-07T10:00:00+11:00");
    for (let i = 0; i < 21; i++) {
      addLead(store, `W${i}`);
      letterFor(store, `W${i}`, t);
      transition(store, `W${i}:letter`, "approved", by, t);
      transition(store, `W${i}:letter`, "printed", by, t);
    }
    for (let i = 0; i < 20; i++) transition(store, `W${i}:letter`, "posted", by, t);
    assert.equal(weeklyLetterCount(store, t), 20);
    assert.throws(() => transition(store, "W20:letter", "posted", by, t), /weekly cap: 20 letters already posted/);
    // a week later the window has rolled over
    assert.doesNotThrow(() => transition(store, "W20:letter", "posted", by, new Date(t.getTime() + 7 * DAY + 1000)));
  }

  // the lint gate: no approval without a passing lint on the CURRENT draft; email is not queued locally
  {
    const store = tmpStore();
    const t = sydney("2026-12-07T10:00:00+11:00");
    addLead(store, "G");
    letterFor(store, "G", t);
    assert.throws(() => rawTransition(store, "G:letter", "approved", by, t), /no passing outreach:lint/);
    await assert.rejects(() => gatedTransition(store, "G:letter", "approved", by, t, { confirmed: true }), /outreach:lint failed/);
    assert.equal(store.queue().find((q) => q.key === "G:letter")?.lint?.ok, false, "the failed lint is recorded on the item");
    transition(store, "G:letter", "approved", by, t); // stamped
    assert.throws(() => enqueue(store, { leadId: "G", step: "email", template: "e", draft: "x" }, by, t), /no evidenced address/, "an email needs a hand-copied, evidenced address");
  }

  // calling hours (Sydney)
  assert.equal(callingHoursOk(sydney("2026-12-13T12:00:00+11:00")), false, "Sunday");
  assert.equal(callingHoursOk(sydney("2026-12-12T18:00:00+11:00")), false, "Saturday 18:00");
  assert.equal(callingHoursOk(sydney("2026-12-12T10:00:00+11:00")), true, "Saturday 10:00");
  assert.equal(callingHoursOk(sydney("2026-12-15T10:00:00+11:00")), true, "Tuesday 10:00");
  assert.equal(callingHoursOk(sydney("2026-12-15T07:59:00+11:00")), false, "before 09:00");
  assert.equal(callingHoursOk(sydney("2026-12-25T10:00:00+11:00")), false, "Christmas Day");

  // dueTouches: call window, DNC wash
  {
    const store = tmpStore();
    const posted = sydney("2026-12-01T10:00:00+11:00");
    for (const id of ["L1", "L2", "L3", "L4"]) {
      addLead(store, id);
      postLetter(store, id, posted);
    }
    store.appendEvent({ type: "dnc_wash", leadId: "L1", at: "2026-12-03T10:00:00+11:00", onRegister: false, by });
    store.appendEvent({ type: "dnc_wash", leadId: "L3", at: "2026-11-05T10:00:00+11:00", onRegister: false, by });
    store.appendEvent({ type: "dnc_wash", leadId: "L4", at: "2026-12-03T10:00:00+11:00", onRegister: false, by });

    // posted Tue 1 Dec; business days: 2,3,4 Dec = 1-3; 7,8,9 Dec = 4-6; 10 Dec = 7
    const day5 = sydney("2026-12-08T10:00:00+11:00");
    const r5 = dueTouches(store, day5);
    assert.ok(r5.due.some((t) => t.key === "L1:call"), "day 5 with fresh wash is due");
    assert.ok(r5.blocked.some((t) => t.key === "L2:call" && t.reason === "no DNC wash in the last 30 days"));
    assert.ok(r5.blocked.some((t) => t.key === "L3:call" && t.reason === "no DNC wash in the last 30 days"), "31-day-old wash does not count");
    assert.ok(!r5.due.some((t) => t.key === "L3:call"));

    const day3 = dueTouches(store, sydney("2026-12-04T10:00:00+11:00"));
    assert.ok(!day3.due.some((t) => t.step === "call") && !day3.blocked.some((t) => t.step === "call"), "day 3: not due");
    const day7 = dueTouches(store, sydney("2026-12-10T10:00:00+11:00"));
    assert.ok(!day7.due.some((t) => t.step === "call"), "business day 7: not due");
    assert.ok(day7.blocked.some((t) => t.key === "L1:call" && /window missed/.test(t.reason)), "a missed window is reported, not dropped");
  }

  // consent -> email -> followups at +3 and +8, then nothing
  {
    const store = tmpStore();
    addLead(store, "E");
    recordConsent(store, { leadId: "E", channel: "email", granted: true, words: "yes, send me the details", by }, sydney("2026-12-01T09:00:00+11:00"));
    const d0 = dueTouches(store, sydney("2026-12-01T09:30:00+11:00"));
    assert.ok(d0.due.some((t) => t.key === "E:email"), "email due immediately after consent");

    const emailAt = sydney("2026-12-01T10:30:00+11:00");
    store.appendEvent({ type: "email_sent", leadId: "E", at: emailAt.toISOString(), step: "email", by });

    const none = (t: Date) => dueTouches(store, t).due.filter((x) => x.leadId === "E" && x.step !== "email");
    assert.equal(none(sydney("2026-12-03T10:30:00+11:00")).length, 0, "day 2: no followup");
    const f1 = none(sydney("2026-12-04T10:30:00+11:00"));
    assert.deepEqual(f1.map((x) => x.key), ["E:followup1"], "day 3: followup1");
    store.appendEvent({ type: "email_sent", leadId: "E", at: sydney("2026-12-04T11:00:00+11:00").toISOString(), step: "followup1", by });
    assert.equal(none(sydney("2026-12-08T10:30:00+11:00")).length, 0, "followup1 is not repeated");
    const f2 = none(sydney("2026-12-09T10:30:00+11:00"));
    assert.deepEqual(f2.map((x) => x.key), ["E:followup2"], "day 8: followup2");
    store.appendEvent({ type: "email_sent", leadId: "E", at: sydney("2026-12-09T11:00:00+11:00").toISOString(), step: "followup2", by });
    assert.equal(none(sydney("2026-12-30T10:30:00+11:00")).length, 0, "then nothing");
  }

  // outcomes: opt-out, suppression, consent
  {
    const store = tmpStore();
    const fri = sydney("2026-12-11T10:00:00+11:00");
    addLead(store, "O1");
    addLead(store, "O2");
    letterFor(store, "O1", fri);
    enqueue(store, { leadId: "O1", step: "call", template: "callcard.v1", draft: "call" }, by, fri);
    recordConsent(store, { leadId: "O1", channel: "phone", granted: true, words: "ok", by }, fri);

    recordCall(store, { leadId: "O1", result: "not_now", note: "please don't call again", by }, fri);
    const sup = store.events("O1").find((e) => e.type === "suppress");
    assert.ok(sup && sup.type === "suppress");
    assert.equal(sydneyYmd(new Date(sup.dueBy)), "2026-12-15", "Friday + 2 business days = Tuesday");
    assert.equal(addBusinessDays(fri, 2).getTime() > fri.getTime(), true);
    assert.equal(store.events("O1").some((e) => e.type === "call" && e.result === "do_not_contact"), true);
    assert.equal(store.queue().find((q) => q.key === "O1:letter")?.status, "cancelled");
    assert.equal(store.queue().find((q) => q.key === "O1:call")?.status, "cancelled");
    assert.equal(isSuppressed(store, "O1"), true);
    assert.equal(hasConsent(store, "O1", "phone"), false, "suppressed lead has no consent");

    recordCall(store, { leadId: "O2", result: "not_now", note: "busy this week", by }, fri);
    assert.equal(isSuppressed(store, "O2"), false, "ordinary call note does not suppress");

    // consent is append-only and withdrawal wins
    recordConsent(store, { leadId: "O2", channel: "email", granted: true, words: "yes", by }, fri);
    assert.equal(hasConsent(store, "O2", "email"), true);
    recordConsent(store, { leadId: "O2", channel: "email", granted: false, words: "withdrawn", by }, fri);
    assert.equal(hasConsent(store, "O2", "email"), false);
    const consents = store.events("O2").filter((e) => e.type === "consent");
    assert.equal(consents.length, 2);
    assert.equal(consents[0].type === "consent" && consents[0].granted, true, "earlier consent event untouched");
  }

  // funnel per signal and template
  {
    const store = tmpStore();
    const t = sydney("2026-12-01T10:00:00+11:00");
    addLead(store, "F1");
    addLead(store, "F2");
    postLetter(store, "F1", t);
    letterFor(store, "F2", t, "no_enquiry_form");
    store.queue(); // F2 stays pending: not counted
    transition(store, "F2:letter", "approved", by, t);
    transition(store, "F2:letter", "printed", by, t);
    transition(store, "F2:letter", "posted", by, t);
    store.appendEvent({ type: "qr_visit", leadId: "F1", at: t.toISOString() });
    store.appendEvent({ type: "scorecard", leadId: "F1", at: t.toISOString() });
    store.appendEvent({ type: "booked", leadId: "F1", at: t.toISOString() });
    store.appendEvent({ type: "paid", leadId: "F1", at: t.toISOString() });
    store.appendEvent({ type: "qr_visit", leadId: "F2", at: t.toISOString() });

    const f = funnel(store);
    assert.deepEqual(f.bySignal["no_tel_link"], { letters: 1, qrVisits: 1, scorecards: 1, callsBooked: 1, paid: 1 });
    assert.deepEqual(f.bySignal["no_enquiry_form"], { letters: 1, qrVisits: 1, scorecards: 0, callsBooked: 0, paid: 0 });
    assert.equal(f.overall.letters, 2);
    assert.equal(f.byTemplate["site-letter.v1"].letters, 2);
    const table = formatFunnel(f);
    assert.match(table, /signal:no_tel_link/);
    assert.match(table, /100%/);
    assert.doesNotMatch(table, /NaN|Infinity/);
  }

  console.log("queue tests: ok");
}
