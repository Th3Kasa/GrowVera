import type { AuditScore, CompetitorFacts, EngineAnswer, GbpFacts, SiteFacts } from "./types";

/**
 * Share of answer = answers that name the client ÷ answers received. This is
 * the number the Fix Sprint guarantee is measured on.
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

export function technicalScore(gbp: GbpFacts, site: SiteFacts, competitors: CompetitorFacts[]): number {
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
    [site.reachable && crawlers.length > 0 && crawlers.every(Boolean), 10],
    [site.mentionsTrade && site.mentionsSuburb, 10],
    [site.phoneOnPage, 5],
  ];
  return Math.round(checks.reduce((s, [ok, w]) => s + (ok ? w : 0), 0));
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
  const technical = technicalScore(gbp, site, competitors);
  return {
    overall: Math.round(visibility * 0.6 + technical * 0.4),
    visibility,
    technical,
    shareOfAnswer: shareOfAnswer(answers),
    perEngine,
  };
}
