import { buildPrompts } from "./prompts";
import { enginesFor, noApprovedEngineReason, simulatedEngine, type Engine } from "./engines";
import { extractRecommended, locateSubject, sameBusiness, domainOf } from "./analyze";
import { checkSite, lookupNearby, lookupPlace } from "./technical";
import { scoreAudit } from "./score";
import { buildFixes, buildSummary, gbpRiskFlags } from "./fixes";
import { costReport } from "../llm";
import type { AuditPrompt, AuditResult, AuditSubject, AuditTier, CompetitorFacts, EngineAnswer, NearbyFacts } from "./types";

/**
 * Run one AI visibility audit end to end.
 *
 *   mini: 5 questions × up to 3 approved engines × 1 run   (< A$1, the free lead magnet)
 *   full: 20+ questions × every approved engine × 2 runs   (automated full tier; the A$537 Full Audit is run by hand, see src/lib/tiers.ts)
 *
 * Each question runs twice in a full audit because AI answers vary between
 * runs; share-of-answer over many answers is stable enough to guarantee on.
 */

export interface AuditOptions {
  /** Reuse a frozen prompt set (baseline re-measurement). */
  prompts?: AuditPrompt[];
  /** Force the offline simulated engine (tests/CI). */
  simulate?: boolean;
  /**
   * No-AI mini mode (free Scorecard while no engine is approved): zero engines,
   * no simulated engine, never marked simulated. Website, Google reviews and
   * nearby installers only. See hasAi in score.ts.
   */
  noAi?: boolean;
  /** Override runs per question. */
  runs?: number;
  log?: (msg: string) => void;
}

const SAMPLE_COMPETITORS = ["Harbourside Plumbing & Gas", "Southern Cross Trades", "Bayview Services Co"];
const SAMPLE_NEARBY: NearbyFacts[] = [
  { name: "Sample Rooftop Energy", rating: 4.7, reviews: 158 },
  { name: "Sample Home Power", rating: 4.9, reviews: 96 },
  { name: "Sample Sun Electrical", rating: 4.8, reviews: 212 },
];

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

export async function runAudit(subject: AuditSubject, tier: AuditTier, opts: AuditOptions = {}): Promise<AuditResult> {
  const log = opts.log ?? (() => {});
  const prompts = opts.prompts ?? buildPrompts(subject, tier);
  // Only approved engines (configured AND in PUBLIC_ENGINES); see approvedEngines in engines.ts.
  let engines: Engine[] = opts.simulate || opts.noAi ? [] : enginesFor(tier);
  const simulated = engines.length === 0 && !opts.noAi;
  if (opts.noAi) log("no-AI mini mode: no engines are called; website, Google reviews and nearby installers only.");
  if (simulated && !opts.simulate) log(`${noApprovedEngineReason()} Falling back to the simulated engine; a simulated audit is never emailed.`);
  if (simulated) engines = [simulatedEngine(subject.business, SAMPLE_COMPETITORS)];
  const runs = opts.runs ?? (tier === "full" && !simulated ? 2 : 1);
  if (!opts.noAi) log(`audit ${tier}: ${prompts.length} questions × ${engines.map((e) => e.label).join(", ")} × ${runs} run(s)${simulated ? " [SIMULATED]" : ""}`);

  const llmBefore = costReport().usd;
  const jobs = engines.flatMap((engine) => prompts.flatMap((p) => Array.from({ length: runs }, (_, run) => ({ engine, p, run: run + 1 }))));

  const answers: EngineAnswer[] = await pool(jobs, 4, async ({ engine, p, run }) => {
    try {
      const reply = await engine.ask(p.text);
      const recommended = await extractRecommended(reply.text);
      const where = locateSubject(subject.business, subject.website, reply.text, reply.citations, recommended);
      return {
        engine: engine.label,
        promptId: p.id,
        prompt: p.text,
        run,
        text: reply.text.slice(0, 2500),
        citations: reply.citations.slice(0, 12),
        recommended,
        ...where,
        ...(simulated ? { simulated: true } : {}),
      };
    } catch (err) {
      log(`  ${engine.label} failed on "${p.id}": ${(err as Error).message.slice(0, 160)}`);
      return { engine: engine.label, promptId: p.id, prompt: p.text, run, text: "", citations: [], recommended: [], mentioned: false, position: null, error: (err as Error).message.slice(0, 300) };
    }
  });

  // Competitors: every business AI named that isn't the client, by frequency.
  const tally = new Map<string, number>();
  for (const a of answers) {
    for (const name of new Set(a.recommended)) {
      if (sameBusiness(name, subject.business)) continue;
      const key = [...tally.keys()].find((k) => sameBusiness(k, name)) ?? name;
      tally.set(key, (tally.get(key) ?? 0) + 1);
    }
  }
  const competitors: CompetitorFacts[] = [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, mentions]) => ({ name, mentions }));

  const domains = new Map<string, number>();
  for (const a of answers) for (const d of new Set(a.citations.map(domainOf).filter(Boolean))) domains.set(d, (domains.get(d) ?? 0) + 1);
  const citedDomains = [...domains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([domain, count]) => ({ domain, count }));

  const [gbp, nearby] = await Promise.all([
    lookupPlace(subject.business, subject.suburb),
    simulated ? Promise.resolve(SAMPLE_NEARBY) : lookupNearby(subject.trade, subject.suburb, subject.business),
  ]);
  const website = subject.website || gbp.website || null;
  const site = await checkSite(website, subject.suburb, subject.trade, subject.phone || gbp.phone);

  // Full audits benchmark reviews against the top 3 competitors.
  if (tier === "full") {
    for (const c of competitors.slice(0, 3)) {
      const f = await lookupPlace(c.name, subject.suburb);
      if (f.found) Object.assign(c, { rating: f.rating, reviews: f.reviews });
    }
  }

  const score = scoreAudit(answers, gbp, site, competitors);
  const searchCost = answers.reduce((s, a) => s + (engines.find((e) => e.label === a.engine)?.costPerQuery() ?? 0), 0);
  const costUsd = Math.round((searchCost + (costReport().usd - llmBefore)) * 1000) / 1000;

  const base = {
    tier,
    subject: { ...subject, website },
    createdAt: new Date().toISOString(),
    prompts: opts.noAi ? [] : prompts, // no questions were asked in no-AI mode
    engines: engines.map((e) => e.label),
    answers,
    gbp,
    site,
    nearby,
    competitors,
    citedDomains,
    score,
    costUsd,
    simulated,
  };
  const gbpRisk = gbpRiskFlags(base);
  const fixes = buildFixes(base);
  const summary = buildSummary({ ...base, fixes });
  log(opts.noAi ? `  overall ${score.overall} · cost ~US$${costUsd}` : `  share ${Math.round(score.shareOfAnswer * 100)}% · overall ${score.overall} · cost ~US$${costUsd}`);
  return { ...base, fixes, summary, ...(gbpRisk.length ? { gbpRisk } : {}) };
}
