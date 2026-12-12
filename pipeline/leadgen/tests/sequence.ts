/**
 * Offline tests for the cold sequence v2 builder (sequence.ts). Fixture leads
 * from pipeline/leadgen/fixtures, the dry-run sender, and a fake route: no
 * network, no keys.
 */
import assert from "node:assert/strict";
import { candidates } from "../fixtures";
import { findingMatchesData } from "../gates";
import { DRY_RUN_SENDER, longDate } from "../letters";
import { checkSequence, gateExtras, buildSequence, draftSequence, PROMPT_VERSION, rebateLine, rewordCheck, SEQUENCE_TEMPLATE, type SequenceOptions } from "../sequence";
import { sydneyYmd } from "../schedule";
import type { Lead, Signal } from "../types";
import type { RouteOpts, RouteResult } from "../../llmRoute";
import { lintBatch } from "../../../src/lib/outreachLint";

const NOW = new Date("2026-12-12T00:00:00Z");
const TEMPLATE_SENTENCE_TAIL = "a homeowner decides to call for a quote.";

/** A lead built the way auto.ts builds one, from a fixture row. */
function fixtureLead(slug: string, id: string, signals: Signal[], phones: string[]): Lead {
  const row = candidates().find((c) => c.slug === slug);
  if (!row) throw new Error(`no fixture ${slug}`);
  const at = "2026-12-10T23:00:00.000Z";
  return {
    id,
    placeId: row.placeId,
    trade: row.trade,
    corridor: row.corridor,
    code: `C${id}`,
    site: {
      fetchedAt: at,
      finalUrl: `https://${slug}.example/`,
      status: "own",
      reason: "fixture",
      identity: { phones, name: row.name },
      signals,
      limits: [],
    },
    score: { total: 80, grade: "B", lines: [], reason: "fixture" },
    createdAt: at,
    updatedAt: at,
  };
}

const at = "2026-12-10T23:00:00.000Z";
const quotable = (id: Signal["id"]): Signal => ({ id, kind: "quotable", fetchedAt: at, detail: `fixture ${id}` });

/** Solar lead with both site findings and a listed number shown on the home page. */
const solar = () => fixtureLead("nepean-sun-solar", "L1", [quotable("no_tel_link"), quotable("no_enquiry_form")], ["0255500101"]);
/** HVAC lead whose home page shows no number: the tap-to-call finding without a phone. */
const hvac = () => fixtureLead("western-air-ducted", "L2", [quotable("no_tel_link")], []);
/** HVAC lead with only an enquiry-form finding. */
const hvacForm = () => fixtureLead("glenmore-climate", "L3", [quotable("no_enquiry_form")], []);

function opts(lead: Lead, over: Partial<SequenceOptions> = {}): SequenceOptions {
  return {
    sender: DRY_RUN_SENDER,
    businessName: lead.site.identity.name ?? "Fixture",
    contact: { email: `hello@${lead.site.finalUrl!.replace(/^https:\/\//, "").replace(/\/$/, "")}`, pageUrl: `${lead.site.finalUrl}contact`, seenAt: "2026-12-09T03:00:00.000Z" },
    tier: "B",
    now: NOW,
    ...over,
  };
}

async function lintOk(lead: Lead, drafts: string[], today = sydneyYmd(NOW)): Promise<void> {
  const report = await lintBatch(
    drafts.map((raw, i) => ({ path: `${process.cwd()}/.leadgen/dry-run/${lead.id}-${i}.md`, raw })),
    { today },
  );
  assert.ok(report.ok, `lint failed for ${lead.id}: ${JSON.stringify(report.files.map((f) => f.failures.map((x) => x.rule + " " + x.message)))} ${JSON.stringify(report.batch)}`);
}

const subjectOf = (d: string) => d.match(/^subject: (.*)$/m)![1];

/** A fake route: runs the caller's check on a fixed reply, like the real route does on one rung. */
function fakeRoute(reply: string, model = "claude-haiku-5-5") {
  const seen: RouteOpts[] = [];
  const route = async (o: RouteOpts): Promise<RouteResult> => {
    seen.push(o);
    const reason = o.check(reply);
    if (reason) return { ok: false, reason, attempts: [] };
    return { ok: true, text: reply, rung: "haiku", model, attempts: [] };
  };
  return { route, seen };
}

export async function run(): Promise<void> {
  // ---- three drafts per lead; each passes the lint (dry-run path) and the data gate
  for (const lead of [solar(), hvac(), hvacForm()]) {
    const { drafts, drafting } = await draftSequence(lead, opts(lead));
    assert.equal(drafts.length, 3, `${lead.id}: three drafts`);
    assert.equal(drafting.verdict, "pass", `${lead.id}: ${drafting.reasons.join("; ")}`);
    assert.equal(drafting.model, "template");
    assert.equal(drafting.promptVersion, PROMPT_VERSION);
    await lintOk(lead, drafts);
    const extra = gateExtras(opts(lead));
    drafts.forEach((d) => {
      const g = findingMatchesData(d, lead, extra);
      assert.ok(g.ok, `${lead.id}: ${g.reasons.join("; ")}`);
      assert.ok(d.includes(`template: ${SEQUENCE_TEMPLATE}`), "template front matter");
      assert.ok(!d.includes("model may reword"), "the annotation is never printed");
      assert.ok(d.includes(`Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}`), "footer carries the opt-out line");
      assert.ok(!/https?:\/\//.test(d), "no link in a v2 cold email");
    });
  }

  // ---- subjects: 2-4 lowercase words
  {
    const lead = solar();
    const drafts = buildSequence(lead, opts(lead));
    for (const d of drafts) {
      const s = subjectOf(d);
      const words = s.split(/\s+/).length;
      assert.ok(words >= 2 && words <= 4, `subject "${s}" has ${words} words`);
      assert.equal(s, s.toLowerCase(), `subject "${s}" is lowercase`);
    }
    assert.equal(subjectOf(drafts[0]), "nepean-sun-solar.example on a phone", "email 1 subject for the tap-to-call finding");
    assert.equal(subjectOf(drafts[2]), "last one from me");
  }

  // ---- email 3: numbered breakup
  {
    const lead = hvac();
    const [, , e3] = buildSequence(lead, opts(lead));
    assert.ok(e3.includes("1 - send me the free Scorecard"), "numbered line 1");
    assert.ok(e3.includes("2 - not now, try me in a few months"), "numbered line 2");
    assert.ok(e3.includes("3 - stop emailing me"), "numbered line 3");
    assert.ok(e3.includes("Last email from me about western-air-ducted.example."), "breakup names the domain");
  }

  // ---- Tier A: walk-through line in email 1, no link
  {
    const lead = solar();
    const [e1] = buildSequence(lead, opts(lead, { tier: "A" }));
    assert.ok(e1.includes('I recorded a 90-second walk-through of what I saw on nepean-sun-solar.example. Want me to send it? Just reply "yes".'), "walk-through line");
    assert.ok(!e1.includes("free Scorecard"), "Tier A replaces the Scorecard paragraph");
    assert.ok(!/https?:\/\//.test(e1), "Tier A carries no link");
    const tierA = opts(lead, { tier: "A" });
    const gateA = await checkSequence(lead, buildSequence(lead, tierA), tierA);
    assert.equal(gateA.verdict, "pass", `the 90 in the walk-through line is allowed for Tier A: ${gateA.reasons.join("; ")}`);
    await lintOk(lead, buildSequence(lead, tierA));
  }

  // ---- phone: shown in email 1 when the home page shows one; absent otherwise
  {
    const withPhone = buildSequence(solar(), opts(solar()))[0];
    assert.ok(withPhone.includes("The number on the home page, 02 5550 0101, is plain text"), "formatted phone");
    const noPhone = buildSequence(hvac(), opts(hvac()))[0];
    assert.ok(noPhone.includes("so someone on a mobile can't ring you with one tap."), "no phone on the page: the template line");
    assert.ok(!/02 5550/.test(noPhone.split("I found this address")[0]), "no phone is invented in the body (the sender block has its own)");
  }

  // ---- email 2: an AI check from the last 7 days is quoted; a tampered date is held
  {
    const lead = solar();
    const ai = { assistant: "ChatGPT", prompt: "best solar installer in Penrith", date: "2026-12-10", namedCount: 3 };
    const drafts = buildSequence(lead, opts(lead, { ai }));
    assert.equal(subjectOf(drafts[1]), "asked chatgpt", "email 2 subject from the assistant");
    assert.ok(drafts[1].includes(`On ${longDate("2026-12-10")} I asked ChatGPT: "best solar installer in Penrith". It named 3 installers.`), "email 2 quotes the stored answer");
    // Naming an assistant is an engine claim: the gate holds it unless PUBLIC_ENGINES allows that engine.
    const savedEngines = process.env.PUBLIC_ENGINES;
    try {
      delete process.env.PUBLIC_ENGINES;
      const hidden = await checkSequence(lead, drafts, opts(lead, { ai }));
      assert.equal(hidden.verdict, "held");
      assert.ok(hidden.reasons.some((r) => r.includes("engine not in PUBLIC_ENGINES: ChatGPT")), hidden.reasons.join("; "));
      process.env.PUBLIC_ENGINES = "ChatGPT";
      const { verdict, reasons } = await checkSequence(lead, drafts, opts(lead, { ai }));
      assert.equal(verdict, "pass", reasons.join("; "));
      await lintOk(lead, drafts);
    } finally {
      if (savedEngines === undefined) delete process.env.PUBLIC_ENGINES;
      else process.env.PUBLIC_ENGINES = savedEngines;
    }

    // An AI answer older than 7 days is not used.
    const stale = buildSequence(lead, opts(lead, { ai: { ...ai, date: "2026-11-01" } }));
    assert.equal(subjectOf(stale[1]), subjectOf(buildSequence(lead, opts(lead))[1]), "stale AI check falls back to the second finding");
    assert.ok(!stale[1].includes("ChatGPT"), "stale AI answer is not quoted");
  }

  // ---- email 2: the second stored finding when there is no AI check
  {
    const lead = solar();
    const [, e2] = buildSequence(lead, opts(lead));
    assert.ok(e2.includes(`One more thing from the same check on ${longDate(at)}. I couldn't find a quote or enquiry form on the home page.`), "second finding");
    assert.equal(subjectOf(e2), "nepean-sun-solar.example quote form", "subject follows the second finding");
    await lintOk(lead, buildSequence(lead, opts(lead)));
  }

  // ---- reword: a model sentence with a digit, "!" or a domain is rejected, the template kept
  for (const bad of ["Fixing this takes about 2 hours.", "Nice work on the site!", "It is a small fix. It sits where people call.", "See nepean-sun-solar.example for the detail.", "Guaranteed to get you more jobs."]) {
    const lead = solar();
    const { route, seen } = fakeRoute(bad);
    const { drafts, drafting } = await draftSequence(lead, opts(lead), { route });
    assert.equal(drafting.model, "template", `rejected: ${bad}`);
    assert.ok(drafts[0].includes(TEMPLATE_SENTENCE_TAIL), `template kept after: ${bad}`);
    assert.equal(seen.length, 1);
  }

  // ---- reword: a good model sentence is used and drafting.model names the model
  {
    const lead = solar();
    const good = "Fixing that is a small job, and it sits where most people reach for the phone.";
    const { route, seen } = fakeRoute(good, "claude-sonnet-5-5");
    const { drafts, drafting } = await draftSequence(lead, opts(lead), { route });
    assert.equal(drafting.model, "claude-sonnet-5-5");
    assert.equal(drafting.verdict, "pass", drafting.reasons.join("; "));
    assert.ok(drafts[0].includes(good), "the model sentence is in email 1");
    assert.ok(!drafts[0].includes(TEMPLATE_SENTENCE_TAIL), "the template sentence is replaced");
    await lintOk(lead, drafts);
    // The reword prompt carries no business name or domain.
    const prompt = seen[0].prompt;
    assert.ok(!prompt.includes("nepean-sun-solar") && !prompt.includes(lead.site.identity.name!), "no name or domain in the reword prompt");
    assert.equal(seen[0].task, "cold-reword");
  }

  // ---- a tampered date in a draft holds the sequence
  {
    const lead = solar();
    const o = opts(lead);
    const drafts = buildSequence(lead, o);
    const wrongDay = "3 March 2026";
    const tampered = [drafts[0].replace(longDate(at), wrongDay), drafts[1], drafts[2]];
    assert.notEqual(tampered[0], drafts[0]);
    const held = await checkSequence(lead, tampered, o);
    assert.equal(held.verdict, "held");
    assert.ok(held.reasons.some((r) => r.includes(`date "${wrongDay}" is not in the stored data`)), held.reasons.join("; "));
    // A tampered finding date in the front matter is held too.
    const badDate = [drafts[0].replace(/findingDate: .*/, "findingDate: 2026-12-01"), drafts[1], drafts[2]];
    assert.equal((await checkSequence(lead, badDate, o)).verdict, "held");
  }

  // ---- rebate: empty when no line is current; a current line is used for its trade only
  {
    assert.match(rebateLine("solar", NOW), /1 March 2027 and again on 1 April 2027/, "the recorded solar line is used before 1 March 2027");
    assert.equal(rebateLine("hvac", NOW), "", "no HVAC line is recorded");
    assert.match(rebateLine("solar", new Date("2027-03-02T00:00:00Z")), /again on 1 April 2027/, "after 1 March only the April line");
    assert.equal(rebateLine("solar", new Date("2027-04-02T00:00:00Z")), "", "no line after 1 April");
    const lines = [{ trade: "solar" as const, until: "2026-12-31", text: "A solar line.", source: "s" }];
    assert.equal(rebateLine("solar", NOW, lines), "A solar line.");
    assert.equal(rebateLine("hvac", NOW, lines), "", "another trade gets no line");
    assert.equal(rebateLine("solar", new Date("2027-01-01T00:00:00Z"), lines), "", "a line past its date is not used");
  }

  // ---- reword check rules
  assert.equal(rewordCheck("It is a small fix, and it sits right where a homeowner decides to call for a quote."), null);
  assert.ok(rewordCheck("It is 1 fix."));
  assert.ok(rewordCheck("Done. Now."));
  assert.ok(rewordCheck(""));

  console.log("sequence tests: ok");
}
