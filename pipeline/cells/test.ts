/**
 * Offline regression for the cell runner (CI: npm run cell:test). Engines are
 * mocks that return fixture answers; any real network call throws.
 */
import "./test-env";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ANSWER_ENGINE_LABELS } from "../../src/lib/answerEngines";
import type { Engine } from "../aeo/engines";
import { runCell, selectEngines } from "./cell";
import { mentionsDomain } from "./match";
import { CODE_ALPHABET, CODE_RE, assignCodes, parseProspects, prospectsForCell } from "./prospects";
import { applyQa } from "./qa";
import { parseQuestionSet, loadQuestionSet } from "./questions";
import { ClaimsError, FINDING_MAX_AGE_DAYS, isExpired, watermarkFor, type CellMeta } from "./render";

const HERE = dirname(fileURLToPath(import.meta.url));
const guard = (): never => {
  throw new Error("real network call attempted in an offline test");
};
globalThis.fetch = guard as unknown as typeof fetch;

let passed = 0;
const ok = (name: string) => {
  passed++;
  console.log(`✓ ${name}`);
};

/** Mock engine: answers come from a per-question fixture list. */
function mockEngine(id: keyof typeof ANSWER_ENGINE_LABELS, answers: string[], opts: { available?: boolean; failAt?: number } = {}) {
  const calls: string[] = [];
  const engine: Engine = {
    id,
    label: ANSWER_ENGINE_LABELS[id],
    available: () => opts.available ?? true,
    costPerQuery: () => 0.01,
    async ask(prompt) {
      const n = calls.length;
      calls.push(prompt);
      if (opts.failAt === n) throw new Error("503: engine unavailable");
      return { text: answers[n] ?? "No businesses to suggest.", citations: ["https://www.hipages.com.au/"] };
    },
  };
  return { engine, calls };
}

const list = (...names: string[]) => names.map((n, i) => `${i + 1}. **${n}**: reviewed locally.`).join("\n");
const CHATGPT = [
  list("Cronulla Rapid Plumbing", "Shire Flow and Drain", "Sutherland Shire Plumbing"),
  list("Harbour Gas Services", "Cronulla Rapid Plumbing"),
  list("Harbour Gas Services"),
  list("Harbour Gas Services"),
  "You could try Bayview Plumbers at bayviewplumbers.com.au for this job.",
];
const PERPLEXITY = [list("Cronulla Rapid Plumbing"), list("Shire Flow & Drain"), list("Harbour Gas Services"), list("Harbour Gas Services"), list("Harbour Gas Services")];

const csv = readFileSync(join(HERE, "fixtures/prospects.csv"), "utf8");
const set = loadQuestionSet(join(HERE, "questions/plumber.v1.json"));
const T0 = new Date("2026-11-12T01:00:00Z"); // 12 Nov 2026, Sydney
const DAY = 24 * 60 * 60 * 1000;

function baseOpts(outDir: string, engines: Engine[], extra: Partial<Parameters<typeof runCell>[0]> = {}) {
  return {
    trade: "plumber",
    suburb: "Cronulla NSW",
    questionSet: set,
    questionsFile: "pipeline/cells/questions/plumber.v1.json",
    prospects: prospectsForCell(parseProspects(csv), "plumber", "Cronulla NSW"),
    engines,
    outDir,
    now: () => T0,
    publicEnginesRaw: "ChatGPT,Perplexity",
    ...extra,
  };
}

async function main() {
  const tmp = mkdtempSync(join(tmpdir(), "cell-test-"));

  // --- Question sets
  assert.equal(set.questions.length, 5);
  assert.match(set.status ?? "", /sample/);
  assert.throws(() => parseQuestionSet({ trade: "plumber", questions: set.questions }), /version/);
  assert.throws(() => parseQuestionSet({ trade: "plumber", version: "v1", questions: ["Who is the best plumber?", ...set.questions.slice(1)] }), /suburb/);
  assert.throws(() => parseQuestionSet({ trade: "plumber", version: "v1", questions: set.questions.slice(0, 4) }), /exactly 5/);
  assert.throws(() => parseQuestionSet({ trade: "plumber", version: "v1", questions: ["Does ChatGPT know a plumber in {suburb}?", ...set.questions.slice(1)] }), /engine/);
  ok("question sets: version required, suburb placeholder required, 5 questions, no engine names");

  // --- Prospect CSV
  assert.throws(() => parseProspects("business,website,phone,address,suburb,trade,email\nA,a.com,1,2,Cronulla,plumber,a@b.com"), /email column/);
  assert.throws(() => parseProspects("business,website,phone,address,suburb,trade,E-mail\nA,a.com,1,2,Cronulla,plumber,"), /email column/);
  assert.throws(() => parseProspects("business,website,phone,address,suburb,trade\nA,a.com,owner@a.com,2,Cronulla,plumber"), /email address/);
  assert.throws(() => parseProspects("business,website,phone,address,suburb\nA,a.com,1,2,Cronulla"), /missing column/);
  const all = parseProspects(csv);
  assert.equal(all.length, 5);
  assert.equal(all[3].business, "Bayview Plumbers, Gas & Drains", "quoted comma kept");
  assert.equal(prospectsForCell(all, "Plumber", "cronulla").length, 4, "cell filter ignores case and state");
  ok("prospects CSV: email column or address rejected, quoted fields parsed, cell filter");

  // --- Codes
  const coded = assignCodes("plumber", "Cronulla NSW", prospectsForCell(all, "plumber", "Cronulla NSW"));
  assert.equal(new Set(coded.map((c) => c.code)).size, coded.length, "codes unique");
  for (const c of coded) {
    assert.match(c.code, CODE_RE);
    assert.ok([...c.code].every((ch) => CODE_ALPHABET.includes(ch)));
    assert.ok(!/[01OI]/.test(c.code), "no 0/O/1/I");
  }
  const reversed = assignCodes("plumber", "Cronulla NSW", [...prospectsForCell(all, "plumber", "Cronulla NSW")].reverse());
  for (const c of coded) assert.equal(reversed.find((r) => r.business === c.business)?.code, c.code, "stable regardless of row order");
  const again = assignCodes("plumber", "Cronulla NSW", prospectsForCell(all, "plumber", "Cronulla NSW"));
  assert.deepEqual(again.map((c) => c.code), coded.map((c) => c.code), "stable across reruns");
  const many = Array.from({ length: 3000 }, (_, i) => ({ business: `Business ${i} ${(i * 7919).toString(36)}`, website: "", phone: "", address: "", suburb: "Cronulla", trade: "plumber" }));
  const manyCoded = assignCodes("plumber", "Cronulla", many);
  assert.equal(new Set(manyCoded.map((c) => c.code)).size, 3000, "no collisions across 3000 prospects");
  assert.ok(manyCoded.every((c) => CODE_RE.test(c.code) && !/[01OI]/.test(c.code)));
  assert.throws(() => assignCodes("plumber", "Cronulla", [many[0], { ...many[0], business: many[0].business.toUpperCase() }]), /more than once/);
  ok("codes: unique, stable, unambiguous alphabet, collision-free at 3000");

  // --- Engine selection
  const chatgpt = mockEngine("chatgpt", CHATGPT);
  const perplexity = mockEngine("perplexity", PERPLEXITY);
  const grok = mockEngine("grok", [], { available: true });
  const gemini = mockEngine("gemini", [], { available: false });
  const all4 = [chatgpt.engine, grok.engine, perplexity.engine, gemini.engine];
  assert.deepEqual(selectEngines({ all: all4, publicRaw: "ChatGPT,Perplexity" }).map((e) => e.label), ["ChatGPT", "Perplexity"], "default = configured and public");
  assert.deepEqual(selectEngines({ all: all4, publicRaw: "ChatGPT,Perplexity", requested: ["perplexity"] }).map((e) => e.label), ["Perplexity"], "--engines narrows");
  assert.throws(() => selectEngines({ all: all4, publicRaw: "ChatGPT,Gemini", requested: ["Gemini"] }), /no API key/);
  assert.throws(() => selectEngines({ all: all4, publicRaw: "ChatGPT,Perplexity", requested: ["Grok"] }), /PUBLIC_ENGINES/);
  assert.throws(() => selectEngines({ all: all4, publicRaw: "", requested: undefined }), /PUBLIC_ENGINES/);
  assert.throws(() => selectEngines({ all: all4, requested: ["Nope"], publicRaw: "ChatGPT" }), /unknown engine/);
  await assert.rejects(runCell(baseOpts(join(tmp, "x1"), [gemini.engine])), /no API key/);
  ok("engines: no-key engine refused, non-public engine refused, default is configured and public");

  // --- Full run
  const cg = mockEngine("chatgpt", CHATGPT);
  const px = mockEngine("perplexity", PERPLEXITY);
  const runsDir = join(tmp, "runs");
  const res = await runCell(baseOpts(runsDir, [cg.engine, px.engine]));
  assert.equal(cg.calls.length + px.calls.length, 10, "5 questions x 2 engines");
  assert.ok(cg.calls[0].includes("Cronulla") && !cg.calls[0].includes("NSW") && !cg.calls[0].includes("{"), "suburb put into the question");
  assert.match(res.cell.cellId, /^plumber-cronulla-nsw-2026-11-12-[0-9a-f]{6}$/);
  for (const f of ["raw.json", "cell.json", "findings.json", "findings.csv"]) assert.ok(existsSync(join(res.dir, f)), f);
  const raw = JSON.parse(readFileSync(join(res.dir, "raw.json"), "utf8"));
  assert.equal(raw.answers.length, 10);
  assert.ok(raw.answers.every((a: Record<string, unknown>) => a.askedAt && a.engine && "model" in a && typeof a.text === "string" && Array.isArray(a.citations) && a.parse), "raw answers carry timestamp, engine, model, text, citations, parse");
  const cellJson = JSON.parse(readFileSync(join(res.dir, "cell.json"), "utf8"));
  assert.equal(cellJson.questionsVersion, "v1");
  assert.deepEqual(cellJson.qa, { status: "pending", by: null, at: null, reason: null });
  assert.equal(cellJson.incomplete, false);
  const by = (name: string) => res.findings.prospects.find((p) => p.business.startsWith(name))!;
  assert.deepEqual([by("Cronulla Rapid").namedCount, by("Cronulla Rapid").answersTotal], [3, 10]);
  assert.deepEqual([by("Shire Flow").namedCount, by("Shire Flow").answersTotal], [2, 10], "& and 'and' normalise to the same name");
  assert.equal(by("Sutherland").namedCount, 0, "ambiguous name not counted");
  assert.equal(by("Sutherland").ambiguousCount, 1);
  assert.deepEqual([by("Bayview").namedCount, by("Bayview").answers.find((a) => a.named)?.method], [1, "domain"], "named by website domain in the answer text");
  assert.equal(res.findings.prospects.length, 4, "Manly prospect is a different cell");
  assert.equal(readdirSync(join(res.dir, "pages")).length, 4);
  const csvOut = readFileSync(join(res.dir, "findings.csv"), "utf8");
  assert.ok(csvOut.includes("Named in 3 of 10 answers.") && /ambiguous/.test(csvOut));
  const page = readFileSync(join(res.dir, "pages", `${by("Cronulla Rapid").code}.html`), "utf8");
  assert.ok(page.includes("On 12 November 2026 we asked ChatGPT and Perplexity 5 questions a customer in Cronulla might ask."));
  assert.ok(page.includes("Your business was named in 3 of 10 answers."));
  assert.ok(page.includes(`growvera.com.au/audit?c=${by("Cronulla Rapid").code}`));
  assert.ok(page.includes("@page { size: A4"));
  assert.ok(page.includes("not a ranking"));
  assert.ok(page.includes("DRAFT – NOT QA&#39;D"), "watermark while QA pending");
  ok("full run: files written, per-prospect counts correct, ambiguous not counted, domain match, page wording");
  // Domain matching needs a boundary: a longer domain that ends the same way is a different business.
  assert.equal(mentionsDomain("Try bestplumbing.com.au for blocked drains.", "plumbing.com.au"), false, "suffix of a longer domain is not a mention");
  assert.equal(mentionsDomain("See plumbing.com.au.example.net", "plumbing.com.au"), false, "prefix of a longer host is not a mention");
  assert.equal(mentionsDomain("Call them via www.plumbing.com.au/contact.", "plumbing.com.au"), true, "www. and a path still count");
  assert.equal(mentionsDomain("Their site is Plumbing.com.au.", "plumbing.com.au"), true, "case-insensitive, sentence full stop allowed");
  ok("domain mention needs a boundary (no suffix or prefix false positives)");

  // --- PUBLIC_ENGINES respected
  for (const f of readdirSync(join(res.dir, "pages"))) {
    const html = readFileSync(join(res.dir, "pages", f), "utf8");
    for (const hidden of ["Grok", "Gemini"]) assert.ok(!html.includes(hidden), `${hidden} absent from ${f}`);
  }
  assert.ok(!csvOut.includes("Grok") && !csvOut.includes("Gemini"));
  assert.ok(raw.answers.every((a: { engine: string }) => ["ChatGPT", "Perplexity"].includes(a.engine)));
  ok("PUBLIC_ENGINES respected: unlisted engine names absent from pages and csv");

  // Rerun the same cell: refused without --force
  await assert.rejects(runCell(baseOpts(runsDir, [mockEngine("chatgpt", CHATGPT).engine, mockEngine("perplexity", PERPLEXITY).engine])), /already exists/);
  ok("rerun of the same cell and day refuses to overwrite");

  // --- Banned claims guard
  const bad = mockEngine("chatgpt", [list("Best Price Guarantee Plumbing"), list("Harbour Gas Services"), list("Harbour Gas Services"), list("Harbour Gas Services"), list("Harbour Gas Services")]);
  const badDir = join(tmp, "bad");
  await assert.rejects(runCell(baseOpts(badDir, [bad.engine])), (err: unknown) => err instanceof ClaimsError && /guarantee/.test(err.message));
  const badCell = readdirSync(badDir)[0];
  assert.ok(existsSync(join(badDir, badCell, "raw.json")) && existsSync(join(badDir, badCell, "findings.json")), "evidence kept");
  assert.ok(!existsSync(join(badDir, badCell, "pages")) && !existsSync(join(badDir, badCell, "findings.csv")), "no pages or csv written when the guard trips");
  ok("banned-claims guard fails the run on an injected phrase and writes no pages");

  // --- --max-calls and engine errors
  const m1 = mockEngine("chatgpt", CHATGPT);
  const m2 = mockEngine("perplexity", PERPLEXITY);
  const capped = await runCell(baseOpts(join(tmp, "cap"), [m1.engine, m2.engine], { maxCalls: 3 }));
  assert.equal(m1.calls.length + m2.calls.length, 3, "stops at --max-calls");
  assert.equal(capped.cell.incomplete, true);
  assert.match(capped.cell.incompleteReason ?? "", /max-calls/);
  assert.equal(capped.cell.completedCalls, 3);
  assert.equal(watermarkFor(capped.cell, T0), "INCOMPLETE – DO NOT SEND");
  assert.throws(() => applyQa(capped.dir, { status: "pass", by: "Michael" }, T0), /incomplete/);
  const e1 = mockEngine("chatgpt", CHATGPT, { failAt: 1 });
  const e2 = mockEngine("perplexity", PERPLEXITY);
  const errored = await runCell(baseOpts(join(tmp, "err"), [e1.engine, e2.engine]));
  assert.equal(errored.cell.incomplete, true);
  assert.match(errored.cell.incompleteReason ?? "", /ChatGPT failed on question 2/);
  assert.ok(e1.calls.length + e2.calls.length < 10, "stopped cleanly after the error");
  const errRaw = JSON.parse(readFileSync(join(errored.dir, "raw.json"), "utf8"));
  assert.ok(errRaw.answers.some((a: { error?: string }) => a.error), "error recorded in raw.json");
  ok("--max-calls stops early and marks incomplete; an engine error stops cleanly with partial results");

  // --- Cost cap
  await assert.rejects(runCell(baseOpts(join(tmp, "cost"), [mockEngine("chatgpt", CHATGPT).engine], { maxCostUsd: 0.01 })), /over the cap/);
  ok("cost cap refuses an over-budget run before any call");

  // --- QA and watermark logic
  const meta = (over: Partial<CellMeta> = {}): CellMeta => ({ ...res.cell, ...over });
  assert.equal(watermarkFor(meta(), T0), "DRAFT – NOT QA'D");
  assert.equal(watermarkFor(meta({ qa: { status: "pass", by: "Michael", at: T0.toISOString(), reason: null } }), T0), null);
  assert.equal(watermarkFor(meta({ qa: { status: "fail", by: "Michael", at: T0.toISOString(), reason: "x" } }), T0), "QA FAILED – DO NOT SEND");
  const passed13 = new Date(T0.getTime() + 13 * DAY);
  const day14 = new Date(T0.getTime() + FINDING_MAX_AGE_DAYS * DAY);
  const pass = meta({ qa: { status: "pass", by: "Michael", at: T0.toISOString(), reason: null } });
  assert.equal(watermarkFor(pass, passed13), null, "13 days old is still usable");
  assert.equal(watermarkFor(pass, day14), "EXPIRED – rerun", "14 days old is expired");
  assert.ok(isExpired(pass, day14) && !isExpired(pass, passed13));

  assert.throws(() => applyQa(res.dir, { status: "fail", by: "Michael" }, T0), /reason/);
  assert.throws(() => applyQa(res.dir, { status: "pass", by: "" }, T0), /--by/);
  assert.throws(() => applyQa(res.dir, { status: "pass", by: "Michael" }, T0), /ambiguous/, "ambiguous matches need an explicit accept");
  const failed = applyQa(res.dir, { status: "fail", by: "Michael", reason: "Wrong suburb in Q3" }, T0);
  assert.equal(failed.cell.qa.status, "fail");
  assert.ok(readFileSync(join(res.dir, "pages", `${by("Cronulla Rapid").code}.html`), "utf8").includes("QA FAILED"));
  const passedQa = applyQa(res.dir, { status: "pass", by: "Michael", acceptAmbiguous: true }, T0);
  assert.deepEqual([passedQa.cell.qa.status, passedQa.cell.qa.by, passedQa.cell.qa.at], ["pass", "Michael", T0.toISOString()]);
  const cleanPage = readFileSync(join(res.dir, "pages", `${by("Cronulla Rapid").code}.html`), "utf8");
  assert.ok(!cleanPage.includes("DRAFT") && !cleanPage.includes("QA FAILED") && cleanPage.includes('id="wm"></div>'), "no watermark after pass");
  assert.equal(JSON.parse(readFileSync(join(res.dir, "cell.json"), "utf8")).qa.status, "pass");
  assert.throws(() => applyQa(res.dir, { status: "pass", by: "Michael", acceptAmbiguous: true }, day14), /older than 14 days/);
  const expiredPage = readFileSync(join(res.dir, "pages", `${by("Cronulla Rapid").code}.html`), "utf8");
  assert.ok(expiredPage.includes(`Date.now() >= ${T0.getTime() + 14 * DAY}`), "page script shows EXPIRED once 14 days pass");
  ok("QA watermark: pending, fail, pass, incomplete, expired at 14 days; pass needs --by and accepted ambiguity");

  // --- Dry run: zero network, zero engine calls
  const noNet = join(HERE, "fixtures/no-network.cjs");
  const tsx = join(HERE, "../../node_modules/.bin/tsx");
  const dryOut = join(tmp, "dry");
  const env = { ...process.env, PUBLIC_ENGINES: "ChatGPT,Perplexity", OPENAI_API_KEY: "test-not-real", OPENAI_SEARCH_MODEL: "model-a", PERPLEXITY_API_KEY: "test-not-real", PERPLEXITY_MODEL: "model-b" };
  const prospectsFile = join(tmp, "prospects.csv");
  writeFileSync(prospectsFile, csv);
  const args = ["--require", noNet, join(HERE, "run.ts"), "--trade", "plumber", "--suburb", "Cronulla NSW", "--questions", join(HERE, "questions/plumber.v1.json"), "--prospects", prospectsFile, "--out", dryOut, "--dry-run"];
  const dry = spawnSync(tsx, args, { env, encoding: "utf8" });
  assert.equal(dry.status, 0, dry.stdout + dry.stderr);
  assert.match(dry.stdout, /DRY RUN: nothing was sent/);
  assert.match(dry.stdout, /Calls: 10 /);
  assert.match(dry.stdout, /Estimated cost: \$0\.20/);
  assert.ok(!existsSync(dryOut), "dry run writes no run folder");
  const refused = spawnSync(tsx, [...args, "--engines", "Grok"], { env, encoding: "utf8" });
  assert.equal(refused.status, 1);
  assert.match(refused.stdout, /REFUSED/);
  const noEmail = spawnSync(tsx, [...args.slice(0, -1), "--prospects", (() => { const f = join(tmp, "email.csv"); writeFileSync(f, "business,website,phone,address,suburb,trade,email\nA,a.com,1,2,Cronulla,plumber,a@b.com\n"); return f; })(), "--dry-run"], { env, encoding: "utf8" });
  assert.equal(noEmail.status, 1);
  assert.match(noEmail.stderr, /email column/);
  const noVersion = spawnSync(tsx, [...args.slice(0, 7), "--questions", (() => { const f = join(tmp, "nov.json"); writeFileSync(f, JSON.stringify({ trade: "plumber", questions: set.questions })); return f; })(), ...args.slice(9)], { env, encoding: "utf8" });
  assert.equal(noVersion.status, 1);
  assert.match(noVersion.stderr, /version/);
  const guardCheck = spawnSync(process.execPath, ["--require", noNet, "-e", "try{fetch('https://example.com');process.exit(0)}catch(e){process.exit(3)}"], { encoding: "utf8" });
  assert.equal(guardCheck.status, 3, "the no-network preload really blocks fetch");
  ok("dry run: plan and cost printed, zero network calls, nothing written; CLI refuses unkeyed engine, email CSV, unversioned set");

  console.log(`\nCell runner tests passed (${passed} groups).`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
