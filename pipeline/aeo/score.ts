import type { AuditScore, CompetitorFacts, EngineAnswer, GbpFacts, SiteFacts } from "./types";

/**
 * Share of answer = answers that name the client ÷ answers received. This is
 * the headline number in the report.
 *
 * Visibility credits position: #1 = 100, each place lower −15, floor 40;
 * mentioned but not in the list = 60; absent = 0.
 */
function answerPoints(a: EngineAnswer): number {
  if (!a.mentioned) return 0;
  if (a.position == null) return 60;
  return Math.max(40, 100 - (a.position - 1) * 15);
}

export function shareOfAnswer(answers: EngineAnswer[]): number {
  const ok = answers.filter((a) => !a.error);
  return ok.length ? ok.filter((a) => a.mentioned).length / ok.length : 0;
}

function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function competitorReviewMedian(competitors: CompetitorFacts[]): number {
  return median(competitors.map((c) => c.reviews ?? 0).filter((n) => n > 0));
}

/** True when an audit used at least one answer engine. A no-AI mini run has none. */
export const hasAi = (r: { engines: string[] }): boolean => r.engines.length > 0;

export function technicalScore(gbp: GbpFacts, site: SiteFacts, competitors: CompetitorFacts[], withAi = true): number {
  const crawlers = Object.values(site.aiCrawlers);
  const reviewBar = Math.max(30, competitorReviewMedian(competitors));
  const checks: [boolean, number][] = [
    [gbp.found, 15],
    [(gbp.reviews ?? 0) >= reviewBar, 15],
    [(gbp.rating ?? 0) >= 4.5, 5],
    [!!gbp.hasHours, 5],
    [site.reachable, 10],
    [site.https, 5],
    [site.hasLocalBusinessSchema, 10],
    [site.hasFaq, 10],
    ...(withAi ? ([[site.reachable && crawlers.length > 0 && crawlers.every(Boolean), 10]] as [boolean, number][]) : []),
    [site.mentionsTrade && site.mentionsSuburb, 10],
    [site.phoneOnPage, 5],
  ];
  // Renormalised to 0-100 over the checks that apply. With AI the weights already sum to 100, so this is
  // unchanged; without it the 10-point AI-crawler check is dropped and the other 90 points are scaled to 100.
  const total = checks.reduce((s, [, w]) => s + w, 0);
  return Math.round((checks.reduce((s, [ok, w]) => s + (ok ? w : 0), 0) * 100) / total);
}

export function scoreAudit(answers: EngineAnswer[], gbp: GbpFacts, site: SiteFacts, competitors: CompetitorFacts[]): AuditScore {
  const ok = answers.filter((a) => !a.error);
  const perEngine: AuditScore["perEngine"] = {};
  for (const engine of [...new Set(ok.map((a) => a.engine))]) {
    const xs = ok.filter((a) => a.engine === engine);
    perEngine[engine] = {
      answered: xs.length,
      share: shareOfAnswer(xs),
      visibility: Math.round(xs.reduce((s, a) => s + answerPoints(a), 0) / Math.max(1, xs.length)),
    };
  }
  const visibility = ok.length ? Math.round(ok.reduce((s, a) => s + answerPoints(a), 0) / ok.length) : 0;
  // No answers at all (no-AI mini mode, not a run whose answers all failed): the overall score is the
  // non-AI score alone. The usual 60% visibility / 40% technical weighting renormalises to 0% / 100%,
  // and the technical score drops its AI-crawler check (see technicalScore). Visibility and share are
  // 0 and are never shown or stored for such a run.
  const withAi = answers.length > 0;
  const technical = technicalScore(gbp, site, competitors, withAi);
  return {
    overall: withAi ? Math.round(visibility * 0.6 + technical * 0.4) : technical,
    visibility,
    technical,
    shareOfAnswer: shareOfAnswer(answers),
    perEngine,
  };
}
