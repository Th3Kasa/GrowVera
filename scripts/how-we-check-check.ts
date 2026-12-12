/**
 * /how-we-check regressions, run by `npm run seo:check`:
 *
 *   - the worked example's tally equals its table
 *   - the example questions are worded exactly as a free check words them
 *   - the method facts on the page still match the pipeline code
 *   - each "thing to look at" is a check the real report runs
 *   - the server-rendered page carries "Made-up example" inside the sample,
 *     names no engine with PUBLIC_ENGINES unset (and only the allowed ones when
 *     set), links to /audit#check and passes the truthful-claims guard
 *
 * The rendered-HTML version against `next start` is in scripts/seo-html-check.mjs.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FREE_CHECK_METHOD, SAMPLE_BUSINESS, SAMPLE_CHECK, tallySample } from "../src/lib/sampleCheck";
import { SCORECARD_SAMPLE } from "../src/lib/samplePreview";
import { ANSWER_ENGINES } from "../src/lib/answerEngines";
import { findBannedClaims, formatClaimHits } from "../src/lib/claims";
import { buildPrompts } from "../pipeline/aeo/prompts";
import { enginesFor } from "../pipeline/aeo/engines";
import HowWeCheckPage from "../src/app/how-we-check/page";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ENGINE_ENV = ["OPENAI_API_KEY", "OPENAI_SEARCH_MODEL", "XAI_API_KEY", "XAI_SEARCH_MODEL", "PERPLEXITY_API_KEY", "PERPLEXITY_MODEL", "GEMINI_API_KEY", "GEMINI_MODEL"];

function withEnv<T>(values: Record<string, string | undefined>, fn: () => T): T {
  const saved = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return fn();
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function fixture() {
  const s = SAMPLE_CHECK;

  // The tally is the table, counted the way score.ts counts share of answer.
  const tally = tallySample();
  assert.equal(tally.named, s.namedAnswers, "namedAnswers must equal the cells that name the business");
  assert.equal(tally.received, s.answersReceived, "answersReceived must equal the number of cells");
  assert.equal(s.answersReceived, s.rows.length * s.assistantsAsked);
  for (const row of s.rows) assert.equal(row.named.length, s.assistantsAsked, row.question);

  // Only made-up names appear in the example.
  const names = new Set(s.rows.flatMap((row) => row.named.flat()));
  for (const name of names) assert.ok(name === SAMPLE_BUSINESS || /^Business [A-Z]$/.test(name), `unexpected name in the sample: ${name}`);
  const json = JSON.stringify(s);
  for (const engine of ANSWER_ENGINES) assert.ok(!new RegExp(`\\b${engine}\\b`, "i").test(json), `the sample names ${engine}`);
  assert.deepEqual(findBannedClaims(json, { publicEnginesRaw: "" }), []);

  // Questions are the free check's, for the made-up trade and suburb (not plumber.v1.json).
  const mini = buildPrompts({ leadId: "sample", business: s.business, trade: s.trade, suburb: s.suburb }, "mini").map((p) => p.text);
  assert.deepEqual(s.rows.map((row) => row.question), mini, "sample questions drifted from buildPrompts(…, \"mini\")");

  // Method facts stated on the page.
  assert.equal(FREE_CHECK_METHOD.questions, mini.length, "free check question count");
  const allKeys = Object.fromEntries(ENGINE_ENV.map((key) => [key, "set"]));
  const allPublic = { ...allKeys, PUBLIC_ENGINES: ANSWER_ENGINES.join(",") };
  assert.equal(withEnv(allPublic, () => enginesFor("mini").length), FREE_CHECK_METHOD.maxAssistants, "free check assistant cap");
  assert.equal(withEnv({ ...allKeys, PUBLIC_ENGINES: "" }, () => enginesFor("mini").length), 0, "free check asks only engines in PUBLIC_ENGINES");
  assert.ok(s.assistantsAsked <= FREE_CHECK_METHOD.maxAssistants);
  const audit = readFileSync(join(root, "pipeline/aeo/audit.ts"), "utf8");
  assert.ok(/tier === "full" && !simulated \? 2 : 1/.test(audit) && FREE_CHECK_METHOD.runsPerQuestion === 1, "free check runs each question once");
  const score = readFileSync(join(root, "pipeline/aeo/score.ts"), "utf8");
  assert.ok(score.includes("ok.filter((a) => a.mentioned).length / ok.length"), "share is named answers over answers received");

  // Every "thing to look at" is a check the real report runs and turns into a fix.
  const fixes = readFileSync(join(root, "pipeline/aeo/fixes.ts"), "utf8");
  for (const item of s.thingsToLookAt) {
    const field = item.check.split(".")[1];
    assert.ok(fixes.includes(`.${field}`), `${item.check} is not used by pipeline/aeo/fixes.ts`);
  }
}

/** The status words ScorecardSample renders for each enquiry status (src/components/visuals/ScorecardSample.tsx). */
const STATUS_TEXT = { ok: "Found", fix: "Needs fix", missing: "Missing" } as const;

/** Structure of the sample card: headings in order, lists, status labels and one subject row. */
function assertScorecardStructure(label: string, card: string) {
  let at = -1;
  for (const heading of ["1. Website enquiry path", "2. Google reviews, next to nearby installers", "3. Bonus: AI assistant answers", "Fixes to look at first (sample)"]) {
    const i = card.search(new RegExp(`<h[2-4][^>]*>${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h[2-4]>`));
    assert.ok(i > at, `${label}: section heading "${heading}" is a heading element, in order`);
    at = i;
  }
  assert.ok((card.match(/<ul\b/g) || []).length >= 2 && /<ol\b/.test(card) && /<li\b/.test(card), `${label}: the sample lists are ul and ol with li items`);
  for (const item of SCORECARD_SAMPLE.enquiry) {
    assert.ok(card.includes(`${item.label}</b>`), `${label}: enquiry item "${item.label}" is shown`);
    assert.ok(card.includes(`>${STATUS_TEXT[item.status]}</span>`), `${label}: status "${STATUS_TEXT[item.status]}" is shown`);
  }
  assert.equal((card.match(/\(this business\)/g) || []).length, 1, `${label}: exactly one row is marked as the subject business`);
  const subject = SCORECARD_SAMPLE.google.find((g) => g.isSubject);
  assert.ok(subject && card.includes(`${subject.name.replace(/&/g, "&amp;")} (this business)`), `${label}: the subject row is the sample business`);
}

function render(publicEnginesRaw: string | undefined): string {
  return withEnv({ PUBLIC_ENGINES: publicEnginesRaw }, () => renderToStaticMarkup(createElement(HowWeCheckPage)));
}

function rendered() {
  for (const raw of [undefined, "", "ChatGPT,Perplexity"]) {
    const label = `/how-we-check (PUBLIC_ENGINES=${raw ?? "unset"})`;
    const html = render(raw);
    const hits = findBannedClaims(html, { publicEnginesRaw: raw });
    assert.deepEqual(hits, [], formatClaimHits(label, hits).join("\n"));

    // The card is the Scorecard figure with its one caption (src/components/howWeCheck/SampleReport.tsx, src/components/visuals/ScorecardSample.tsx).
    const card = html.match(/<div data-sample-check[\s\S]*?<\/figure>/)?.[0] ?? "";
    assert.ok(card.length > 0, `${label}: sample card is rendered`);
    assert.ok(!html.includes("data-sample-ribbon") && !/Made-up example/.test(html), `${label}: no top ribbon or "Made-up example" bar`);
    assert.equal((card.match(/Illustrative example using fictional businesses\./g) || []).length, 1, `${label}: exactly one caption on the sample card`);
    assertScorecardStructure(label, card);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${label}: one h1`);
    assert.ok(html.includes('href="/audit#check"'), `${label}: links to the form at /audit#check`);
    assert.ok(!/cal\.com/.test(html), `${label}: CTA goes to the form, not straight to the booking page`);
    assert.ok(html.includes("Straight answers before you request one"), `${label}: straight-answers card`);
    assert.ok(/Checked by Basem before it(?:&#x27;|')s sent/.test(html) && html.includes("No logins needed"), `${label}: straight-answers bullets`);
    assert.ok(html.includes("Honest scope, no guarantee of rankings or installs"), `${label}: honest-scope bullet`);
    assert.ok(/Get my free Scorecard/.test(html) && /Talk to Basem/.test(html), `${label}: closing band CTAs`);
    for (const banned of ["stores a request", "does not produce a result", "promised turnaround", "Made-up example"]) {
      assert.ok(!html.includes(banned), `${label}: "${banned}" is removed`);
    }

    for (const engine of ANSWER_ENGINES) {
      assert.equal(new RegExp(`\\b${engine}\\b`).test(html), false, `${label}: ${engine} must not be named`);
    }
    assert.ok(html.includes("AI assistants"), `${label}: generic wording`);
  }
}

export function checkHowWeCheck(): void {
  fixture();
  rendered();
  console.log("how-we-check check passed");
}
