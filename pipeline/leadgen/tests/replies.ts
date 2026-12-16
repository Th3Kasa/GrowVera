/**
 * Offline tests for reply classification and the reply SLA (replies.ts).
 * No network: a temp LeadStore and fixed dates. Sydney is AEDT (UTC+11) in December and January.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { businessHoursBetween, classifyReply, replySla, REPLY_SLA_HOURS, treatAsOptOut } from "../replies";
import { LeadStore } from "../store";

function tmpStore(): LeadStore {
  return new LeadStore(fs.mkdtempSync(path.join(os.tmpdir(), "leadgen-replies-")));
}

export async function run(): Promise<void> {
  // Rule 1: empty is unclear and needs a check.
  assert.deepEqual(classifyReply(""), { kind: "unclear", needsCheck: true });
  assert.deepEqual(classifyReply("   \n "), { kind: "unclear", needsCheck: true });

  // Rule 2: only "3" is the numbered breakup, an unsubscribe.
  for (const t of ["3", "3.", "3)", "three", "Three.", " 3 "]) assert.deepEqual(classifyReply(t), { kind: "unsubscribe", needsCheck: false }, `"${t}"`);
  assert.equal(classifyReply("3 bedroom house, can you help?").kind, "unclear", "a 3 inside a sentence is not the breakup");

  // Rule 3: opt-out words, checked before out-of-office and yes words.
  for (const t of ["No thanks", "no", "No, not for us", "Stop emailing me", "Please unsubscribe me", "Not interested.", "Please remove me from your list", "Don't contact me again", "No more emails please"]) {
    assert.equal(classifyReply(t).kind, "unsubscribe", `"${t}"`);
  }
  assert.equal(classifyReply("Yes, but not interested in more emails").kind, "unsubscribe", "an opt-out wins over a yes word");
  assert.equal(classifyReply("Stop", "Automatic reply").kind, "unsubscribe", "opt-out is checked before out-of-office");

  // Rule 4: auto-replies and out of office.
  assert.equal(classifyReply("Out of office until 6 Jan. I will reply when I am back.").kind, "ooo");
  assert.equal(classifyReply("I am on annual leave until January.").kind, "ooo");
  assert.equal(classifyReply("Thanks for your email.", "Automatic reply: Re: acme.example").kind, "ooo", "subject starting Automatic reply");
  assert.equal(classifyReply("Thanks.", "Out of Office").kind, "ooo", "subject starting Out of Office");
  assert.equal(classifyReply("Out of office until 6 Jan").needsCheck, false, "an out-of-office needs no check");

  // Rule 5: a bare 1 is yes (needs a check), a bare 2 is not now.
  assert.deepEqual(classifyReply("1"), { kind: "yes", needsCheck: true });
  assert.deepEqual(classifyReply("1."), { kind: "yes", needsCheck: true });
  assert.deepEqual(classifyReply("2"), { kind: "not_now", needsCheck: false });
  assert.deepEqual(classifyReply("2)"), { kind: "not_now", needsCheck: false });
  assert.deepEqual(classifyReply("2", "", { email3Variant: "no_places" }), { kind: "not_now", needsCheck: false });
  assert.deepEqual(classifyReply("2", "", { email3Variant: "places_open" }), { kind: "trial", needsCheck: true }, "a places-open 2 is a trial request");
  assert.deepEqual(classifyReply("2.", "", { email3Variant: "places_open" }), { kind: "trial", needsCheck: true });
  assert.equal(classifyReply("1", "", { email3Variant: "places_open" }).kind, "yes", "1 is still a Scorecard yes");
  assert.equal(classifyReply("3", "", { email3Variant: "places_open" }).kind, "unsubscribe");

  // Rule 6: yes words, needs a check.
  for (const t of ["yes send it", "Yep, go ahead", "Sounds good, call me", "Sure, let's talk next week", "Happy to see the scorecard"]) {
    assert.deepEqual(classifyReply(t), { kind: "yes", needsCheck: true }, `"${t}"`);
  }

  // Rule 7: not-now words.
  for (const t of ["after christmas", "Maybe later in the year", "Try me next quarter", "We're busy right now"]) {
    assert.deepEqual(classifyReply(t), { kind: "not_now", needsCheck: false }, `"${t}"`);
  }

  // Rule 8: anything else is unclear, needs a check, and counts as an opt-out.
  for (const t of ["who is this?", "Wrong person, sorry"]) {
    const r = classifyReply(t);
    assert.equal(r.kind, "unclear", `"${t}"`);
    assert.equal(r.needsCheck, true);
  }
  assert.equal(treatAsOptOut("unclear"), true, "any doubt = opt-out");
  assert.equal(treatAsOptOut("unsubscribe"), true);
  assert.equal(treatAsOptOut("no"), true);
  assert.equal(treatAsOptOut("yes"), false);
  assert.equal(treatAsOptOut("not_now"), false);
  assert.equal(treatAsOptOut("trial"), false, "a trial request is never an opt-out");
  assert.equal(treatAsOptOut("ooo"), false);

  // Business hours. Fri 11 Dec 2026 16:00 Sydney = 05:00Z; Mon 14 Dec 10:00 Sydney = 23:00Z Sunday.
  assert.equal(businessHoursBetween(new Date("2026-12-11T05:00:00Z"), new Date("2026-12-13T23:00:00Z")), 2, "Fri 16:00 to Mon 10:00 is 2 business hours");
  assert.equal(businessHoursBetween(new Date("2026-12-13T23:00:00Z"), new Date("2026-12-13T23:00:00Z")), 0, "zero when to equals from");
  assert.equal(businessHoursBetween(new Date("2026-12-14T23:00:00Z"), new Date("2026-12-14T22:00:00Z")), 0, "zero when to is before from");
  assert.equal(businessHoursBetween(new Date("2026-12-14T23:00:00Z"), new Date("2026-12-15T02:00:00Z")), 3, "Tue 10:00 to 13:00 Sydney is 3 hours");
  // Australia Day 2027 (Tue 26 Jan) is a listed public holiday: the whole day counts 0.
  assert.equal(businessHoursBetween(new Date("2027-01-25T13:00:00Z"), new Date("2027-01-26T12:00:00Z")), 0, "26 Jan 2027 counts 0 hours");
  // Weekend: Sat 12 Dec 2026 all day is 0.
  assert.equal(businessHoursBetween(new Date("2026-12-11T14:00:00Z"), new Date("2026-12-12T14:00:00Z")), 0, "a Saturday counts 0 hours");

  // The reply SLA.
  assert.equal(REPLY_SLA_HOURS, 4);
  {
    const s = tmpStore();
    const tue10 = "2026-12-14T23:00:00Z"; // Tue 15 Dec 2026, 10:00 Sydney
    const now = new Date("2026-12-15T04:00:00Z"); // Tue 15:00 Sydney: 5 business hours after the reply
    s.appendEvent({ type: "reply", leadId: "L1", at: tue10, bounce: false, optOut: false, by: "t", kind: "yes", needsCheck: true });
    s.appendEvent({ type: "reply", leadId: "L2", at: tue10, bounce: false, optOut: false, by: "t", kind: "not_now" });
    s.appendEvent({ type: "answered", leadId: "L2", at: "2026-12-15T00:00:00Z", by: "owner" });
    s.appendEvent({ type: "reply", leadId: "L3", at: tue10, bounce: true, optOut: true, by: "t", kind: "unclear" });
    s.appendEvent({ type: "reply", leadId: "L4", at: tue10, bounce: false, optOut: true, by: "t", kind: "unsubscribe" });
    s.appendEvent({ type: "reply", leadId: "L5", at: tue10, bounce: false, optOut: false, by: "t" });
    s.appendEvent({ type: "reply", leadId: "L6", at: tue10, bounce: false, optOut: false, by: "t", kind: "trial", needsCheck: true });
    const rows = replySla(s, now);
    assert.deepEqual(rows.map((r) => r.leadId).sort(), ["L1", "L2", "L6"], "only yes, trial, not_now and unclear replies, never bounces or opt-outs");
    const l1 = rows.find((r) => r.leadId === "L1")!;
    assert.equal(l1.hours, 5);
    assert.equal(l1.breached, true, "a 5-hour unanswered reply breaches the 4-hour SLA");
    assert.equal(l1.answeredAt, undefined);
    const l2 = rows.find((r) => r.leadId === "L2")!;
    assert.equal(l2.answeredAt, "2026-12-15T00:00:00Z");
    assert.equal(l2.hours, 1, "replied 10:00 and answered 11:00 Sydney: 1 business hour");
    assert.equal(l2.breached, false);
    const quick = tmpStore();
    quick.appendEvent({ type: "reply", leadId: "Q1", at: tue10, bounce: false, optOut: false, by: "t", kind: "yes" });
    quick.appendEvent({ type: "answered", leadId: "Q1", at: "2026-12-15T01:00:00Z", by: "owner" });
    const q = replySla(quick, now)[0];
    assert.equal(q.hours, 2, "answered at 12:00 Sydney is 2 business hours");
    assert.equal(q.breached, false);
  }

  console.log("reply tests: ok");
}
