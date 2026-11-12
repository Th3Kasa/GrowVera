/**
 * Run one cell (one trade x one suburb): put a fixed question set to the
 * answer engines once, store every raw answer, and turn the answers into a
 * dated per-prospect finding. Reuses the AEO engine adapters and recommendation
 * parser; nothing here talks to the network except `engine.ask`.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ANSWER_ENGINES, publicEngines } from "../../lib/answerEngines";
import { extractRecommended } from "../aeo/analyze";
import { ALL_ENGINES, type Engine } from "../aeo/engines";
import { matchProspect } from "./match";
import { assignCodes, type Prospect } from "./prospects";
import { resolveQuestions, suburbShort, type QuestionSet } from "./questions";
import { writePages, sydneyDate, type CellMeta, type Findings, type GridEntry, type ProspectAnswer, type ProspectFinding } from "./render";

/** Default ceiling on the estimated spend of one run (USD). Override with CELL_MAX_COST_USD. */
export const DEFAULT_MAX_COST_USD = 2;

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const slug = (s: string) => key(s).replace(/\s+/g, "-");

/** The model id each adapter is configured with (the adapters read the same variables). */
export function configuredModel(engineId: string): string {
  const m: Record<string, string | undefined> = {
    chatgpt: process.env.OPENAI_SEARCH_MODEL,
    grok: process.env.XAI_SEARCH_MODEL,
    perplexity: process.env.PERPLEXITY_MODEL,
    gemini: process.env.GEMINI_MODEL,
  };
  return m[engineId] ?? "unknown";
}

export interface SelectOptions {
  all?: Engine[];
  /** Labels from --engines, or undefined for the default. */
  requested?: string[];
  publicRaw?: string;
}

/** Default: configured AND public. --engines narrows; an engine with no key, or not public, is refused. */
export function selectEngines(opts: SelectOptions = {}): Engine[] {
  const all = opts.all ?? ALL_ENGINES;
  const shown = publicEngines(opts.publicRaw ?? process.env.PUBLIC_ENGINES).map((l) => l.toLowerCase());
  const isPublic = (e: Engine) => shown.includes(e.label.toLowerCase());
  if (!opts.requested) {
    const picked = all.filter((e) => e.available() && isPublic(e));
    if (!picked.length) {
      throw new Error(
        `no engine is both configured (key + model env) and listed in PUBLIC_ENGINES. Configured: ${all.filter((e) => e.available()).map((e) => e.label).join(", ") || "none"}. PUBLIC_ENGINES: ${shown.join(", ") || "empty"}.`,
      );
    }
    return picked;
  }
  const out: Engine[] = [];
  for (const name of opts.requested) {
    const e = all.find((x) => x.label.toLowerCase() === name.trim().toLowerCase() || x.id === name.trim().toLowerCase());
    if (!e) throw new Error(`unknown engine "${name}". Known: ${ANSWER_ENGINES.join(", ")}`);
    if (!e.available()) throw new Error(`engine ${e.label} refused: no API key and model configured for it in this environment`);
    if (!isPublic(e)) throw new Error(`engine ${e.label} refused: it is not listed in PUBLIC_ENGINES, so a finding could not name it`);
    if (!out.includes(e)) out.push(e);
  }
  if (!out.length) throw new Error("--engines is empty");
  return out;
}

export interface Plan {
  questions: string[];
  engines: { id: string; label: string; model: string; costPerQuery: number }[];
  plannedCalls: number;
  maxCalls: number;
  callsToMake: number;
  estimatedCostUsd: number;
}

export function planCell(questions: string[], engines: Engine[], maxCalls?: number): Plan {
  const planned = questions.length * engines.length;
  const cap = Math.min(planned, maxCalls ?? planned);
  // Calls go question by question across engines, so the first `cap` calls are what runs.
  let cost = 0;
  for (let i = 0; i < cap; i++) cost += engines[i % engines.length].costPerQuery();
  return {
    questions,
    engines: engines.map((e) => ({ id: e.id, label: e.label, model: configuredModel(e.id), costPerQuery: e.costPerQuery() })),
    plannedCalls: planned,
    maxCalls: maxCalls ?? planned,
    callsToMake: cap,
    estimatedCostUsd: Math.round(cost * 10000) / 10000,
  };
}

export interface RunOptions {
  trade: string;
  suburb: string;
  questionSet: QuestionSet;
  questionsFile: string;
  prospects: Prospect[];
  engines: Engine[];
  outDir: string;
  maxCalls?: number;
  maxCostUsd?: number;
  force?: boolean;
  now?: () => Date;
  extract?: (text: string) => Promise<string[]>;
  publicEnginesRaw?: string;
  log?: (line: string) => void;
}

export interface RawAnswer {
  questionIndex: number;
  question: string;
  engineId: string;
  engine: string;
  model: string;
  askedAt: string;
  text: string;
  citations: string[];
  parse: { recommended: string[]; parser: string };
  error?: string;
}

export interface RunResult {
  dir: string;
  cell: CellMeta;
  findings: Findings;
}

function writeJson(path: string, data: unknown) {
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
}

export async function runCell(o: RunOptions): Promise<RunResult> {
  const log = o.log ?? (() => {});
  const now = o.now ?? (() => new Date());
  const extract = o.extract ?? extractRecommended;

  if (key(o.questionSet.trade) !== key(o.trade)) throw new Error(`question set is for "${o.questionSet.trade}", not "${o.trade}"`);
  const questions = resolveQuestions(o.questionSet, o.suburb);
  const coded = assignCodes(o.trade, o.suburb, o.prospects);
  if (!coded.length) throw new Error("no prospects for this cell");
  if (!o.engines.length) throw new Error("no engines selected");
  for (const e of o.engines) if (!e.available()) throw new Error(`engine ${e.label} refused: no API key and model configured`);

  const plan = planCell(questions, o.engines, o.maxCalls);
  const cap = o.maxCostUsd ?? DEFAULT_MAX_COST_USD;
  if (plan.estimatedCostUsd > cap) throw new Error(`estimated cost $${plan.estimatedCostUsd.toFixed(2)} is over the cap $${cap.toFixed(2)} (CELL_MAX_COST_USD)`);

  const started = now();
  const date = sydneyDate(started);
  const hash = createHash("sha256")
    .update(JSON.stringify([o.trade, o.suburb, date, o.questionSet.version, questions, o.engines.map((e) => e.id)]))
    .digest("hex")
    .slice(0, 6);
  const cellId = `${slug(o.trade)}-${slug(o.suburb)}-${date}-${hash}`;
  const dir = join(o.outDir, cellId);
  if (existsSync(dir) && !o.force) throw new Error(`${dir} already exists (same cell, date, questions and engines). Use --force to overwrite, or delete it.`);
  mkdirSync(dir, { recursive: true });

  const answers: RawAnswer[] = [];
  let incompleteReason: string | null = null;
  let calls = 0;
  outer: for (let q = 0; q < questions.length; q++) {
    for (const engine of o.engines) {
      if (calls >= plan.callsToMake) {
        incompleteReason = `stopped at the --max-calls limit (${plan.maxCalls} of ${plan.plannedCalls} planned calls)`;
        break outer;
      }
      calls++;
      const askedAt = now().toISOString();
      const base = { questionIndex: q, question: questions[q], engineId: engine.id, engine: engine.label, model: configuredModel(engine.id), askedAt };
      try {
        const reply = await engine.ask(questions[q]);
        const recommended = await extract(reply.text);
        answers.push({ ...base, text: reply.text, citations: reply.citations, parse: { recommended, parser: "aeo/analyze extractRecommended" } });
        log(`  q${q + 1} ${engine.label}: ${recommended.length} named`);
      } catch (err) {
        const message = (err as Error).message;
        answers.push({ ...base, text: "", citations: [], parse: { recommended: [], parser: "aeo/analyze extractRecommended" }, error: message });
        incompleteReason = `${engine.label} failed on question ${q + 1}: ${message.slice(0, 200)}. Stopped; ${calls} of ${plan.plannedCalls} calls made.`;
        log(`  ${incompleteReason}`);
        break outer;
      }
      writeJson(join(dir, "raw.json"), { cellId, answers });
    }
  }
  writeJson(join(dir, "raw.json"), { cellId, answers });

  const ok = answers.filter((a) => !a.error);
  const incomplete = incompleteReason !== null || ok.length < plan.plannedCalls;
  const cell: CellMeta = {
    cellId,
    trade: o.trade,
    suburb: o.suburb,
    suburbShort: suburbShort(o.suburb),
    runAt: started.toISOString(),
    date,
    questionsVersion: o.questionSet.version,
    questionsStatus: o.questionSet.status,
    questionsFile: o.questionsFile,
    questions,
    engines: plan.engines.map((e) => ({ id: e.id, label: e.label, model: e.model })),
    plannedCalls: plan.plannedCalls,
    completedCalls: ok.length,
    maxCalls: plan.maxCalls,
    estimatedCostUsd: plan.estimatedCostUsd,
    incomplete,
    incompleteReason: incomplete ? incompleteReason ?? "fewer answers than planned" : null,
    qa: { status: "pending", by: null, at: null, reason: null },
  };

  // Findings: who each assistant named, and whether each prospect was named.
  const grid: GridEntry[] = answers.map((a) => ({ q: a.questionIndex, engine: a.engine, names: a.parse.recommended.slice(0, 3), error: !!a.error }));
  const names = coded.map((p) => p.business);
  const prospects: ProspectFinding[] = coded.map((p) => {
    const others = names.filter((n) => n !== p.business);
    const per: ProspectAnswer[] = answers.map((a) => {
      if (a.error) return { q: a.questionIndex, engine: a.engine, named: false, method: null, ambiguous: false, ambiguousNames: [], cited: false, error: true };
      const m = matchProspect({ business: p.business, website: p.website, otherBusinesses: others }, { text: a.text, citations: a.citations, recommended: a.parse.recommended });
      return { q: a.questionIndex, engine: a.engine, named: m.named, method: m.method, ambiguous: m.ambiguous, ambiguousNames: m.ambiguousNames, cited: m.cited, error: false };
    });
    return {
      code: p.code,
      business: p.business,
      website: p.website,
      phone: p.phone,
      address: p.address,
      namedCount: per.filter((x) => x.named).length,
      answersTotal: per.filter((x) => !x.error).length,
      ambiguousCount: per.filter((x) => x.ambiguous).length,
      answers: per,
    };
  });
  const findings: Findings = { cellId, grid, prospects };
  writeJson(join(dir, "cell.json"), cell);
  writeJson(join(dir, "findings.json"), findings);

  // Customer-facing text must pass the claims guard; evidence above is already saved either way.
  writePages(dir, cell, findings, now(), o.publicEnginesRaw);
  return { dir, cell, findings };
}

export function loadCell(dir: string): { cell: CellMeta; findings: Findings } {
  const read = <T,>(f: string): T => {
    const p = join(dir, f);
    if (!existsSync(p)) throw new Error(`${p} not found (is ${dir} a cell run folder?)`);
    return JSON.parse(readFileSync(p, "utf8")) as T;
  };
  return { cell: read<CellMeta>("cell.json"), findings: read<Findings>("findings.json") };
}

export { writeJson };
