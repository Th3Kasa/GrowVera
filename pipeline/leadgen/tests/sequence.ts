/**
 * Offline tests for the cold sequence v3 builder (sequence.ts). Fixture leads
 * from pipeline/leadgen/fixtures, the dry-run sender, and a fake route: no
 * network, no keys.
 */
import assert from "node:assert/strict";
import { classifyReply } from "../replies";
import { candidates } from "../fixtures";
import { findingMatchesData } from "../gates";
import { DRY_RUN_SENDER, longDate } from "../letters";
import { checkSequence, gateExtras, buildSequence, draftSequence, email3Variant, PROMPT_VERSION, rebateLine, SEQUENCE_TEMPLATE, type SequenceOptions } from "../sequence";
import { sydneyYmd } from "../schedule";
import type { Lead, Signal } from "../types";
import { lintBatch } from "../../../src/lib/outreachLint";

const NOW = new Date("2026-12-12T00:00:00Z");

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

export async function run(): Promise<void> {
  // ---- three drafts per lead; each passes the lint (dry-run path) and the data gate
  for (const lead of [solar(), hvac(), hvacForm()]) {
    const { drafts, drafting } = await draftSequence(lead, opts(lead));
    assert.equal(drafts.length, 3, `${lead.id}: three drafts`);
    assert.equal(drafting.verdict, "pass", `${lead.id}: ${drafting.reasons.join("; ")}`);
    assert.equal(drafting.model, "template");
    assert.equal(drafting.promptVersion, PROMPT_VERSION);
    assert.equal(drafting.step3Variant, "no_places", "default variant is recorded");
    await lintOk(lead, drafts);
    const extra = gateExtras(opts(lead));
    drafts.forEach((d) => {
      const g = findingMatchesData(d, lead, extra);
      assert.ok(g.ok, `${lead.id}: ${g.reasons.join("; ")}`);
      assert.ok(d.includes(`template: ${SEQUENCE_TEMPLATE}`), "template front matter");
      assert.ok(!/\b(has to|decides)\b/.test(d), "no interpretive sentence");
      assert.ok(d.includes(`Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}`), "footer carries the opt-out line");
      assert.ok(!/https?:\/\//.test(d), "no link in a v3 cold email");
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

  // ---- email 1: intro, finding sentence only, v3 Scorecard line
  {
    const lead = solar();
    const [e1] = buildSequence(lead, opts(lead));
    assert.ok(e1.includes("I'm Basem from GrowVera. We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits."), "intro sentence");
    assert.ok(e1.includes('Want a free Scorecard? I do it by hand: how fast you reply to a test enquiry (with your OK), who\'s advertising near you, how your site and reviews look on a phone, and the arithmetic for 10 booked quote visits (assumptions shown, not a forecast). Just reply "yes".'), "Scorecard line");
    assert.ok(!e1.includes("copy it out") && !e1.includes("small fix"), "no interpretive sentence");
  }

  // ---- email 3: numbered breakup, two variants (default: no places open)
  {
    const lead = hvac();
    const [, , e3] = buildSequence(lead, opts(lead));
    assert.ok(e3.includes("1 - send me the free Scorecard"), "numbered line 1");
    assert.ok(e3.includes("2 - not now, try me in a few months"), "numbered line 2");
    assert.ok(e3.includes("3 - stop emailing me"), "numbered line 3");
    assert.ok(e3.includes("Last email from me about western-air-ducted.example."), "breakup names the domain");
    assert.ok(!/trial|60|10-visit/.test(e3), "the default variant never mentions the trial");
    assert.equal(email3Variant({}), "no_places");
    assert.equal(email3Variant({ trialPlaceOpen: false }), "no_places");

    const open = opts(lead, { trialPlaceOpen: true });
    const { drafts, drafting } = await draftSequence(lead, open);
    assert.equal(drafting.step3Variant, "places_open", "variant recorded with the step");
    assert.equal(drafting.verdict, "pass", drafting.reasons.join("; "));
    assert.ok(drafts[2].includes("The free trial is 10 booked quote visits in 60 days, free until they're counted. No guarantee."), "trial sentence");
    assert.ok(drafts[2].includes("2 - tell me about the free 10-visit trial"), "trial option");
    assert.ok(!drafts[2].includes("not now, try me"), "no not-now option");
    await lintOk(lead, drafts);
    // The recorded variant drives the reply mapping of a bare "2".
    assert.deepEqual(classifyReply("2", "", { email3Variant: drafting.step3Variant }), { kind: "trial", needsCheck: true });
    assert.deepEqual(classifyReply("2", "", { email3Variant: "no_places" }), { kind: "not_now", needsCheck: false });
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
    assert.ok(noPhone.includes("The home page has no tap-to-call link."), "no phone on the page: the template line");
    assert.ok(!/02 5550/.test(noPhone.split("I found this address")[0]), "no phone is invented in the body (the sender block has its own)");
  }

  // ---- email 2: rebate line (solar only), "What we do" line, no AI variant
  {
    const lead = solar();
    const [, e2] = buildSequence(lead, opts(lead));
    assert.ok(e2.includes("The government has announced the battery rebate steps down on 1 March 2027"), "solar email 2 carries the rebate line");
    assert.ok(e2.includes("What we do, in one sentence: we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking."), "what we do");
    assert.ok(e2.includes('If that\'s useful, I\'ll send the free Scorecard first. Just reply "yes".'));
    const [, , e3] = buildSequence(lead, opts(lead));
    assert.ok(!e3.includes("rebate"), "no rebate line in email 3");
    const h = hvac();
    const [, bump] = buildSequence(h, opts(h));
    assert.ok(!bump.includes("rebate"), "HVAC gets no rebate line");
    assert.ok(bump.includes("A quick follow-up on my note about western-air-ducted.example"), "bump when there is no second finding");
    assert.ok(bump.includes("What we do, in one sentence"), "bump carries the what-we-do line");
    assert.ok(!/asked |ChatGPT/.test(e2 + bump), "no AI check in email 2");
    await lintOk(h, buildSequence(h, opts(h)));
  }

  // ---- email 2: the second stored finding 
  {
    const lead = solar();
    const [, e2] = buildSequence(lead, opts(lead));
    assert.ok(e2.includes(`One more thing from the same check on ${longDate(at)}. I couldn't find a quote or enquiry form on the home page.\n`), "second finding, sentence only");
    assert.equal(subjectOf(e2), "nepean-sun-solar.example quote form", "subject follows the second finding");
    await lintOk(lead, buildSequence(lead, opts(lead)));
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

  console.log("sequence tests: ok");
}
