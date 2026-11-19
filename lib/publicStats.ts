/**
 * Published figures shown in the homepage "problem" section.
 *
 * Rules (founder, 19 Nov 2026): every figure has a named source, a date and a
 * link; these are other people's figures, not GrowVera results; no AI product
 * is named on the page while PUBLIC_ENGINES is empty (lib/answerEngines.ts),
 * so the source's per-product figures are not used.
 *
 * Source, checked against the release itself on 19 Nov 2026:
 *   Roy Morgan, Article No. 10248, "13.6 million Australians now use AI tools",
 *   Tuesday 2 June 2026. Roy Morgan Single Source, January–March 2026.
 *   Base: Australians 14+, n=14,646. "AI tools" means use in an average four
 *   weeks. Quoted figures: 58% of Australians 14+ (13.6 million); 74% of
 *   25-34s; 72% of 35-49s; 50% of 50-64s.
 *
 * What it does not say: it measures general AI tool use, not how people find
 * or choose a local business, and it has no NSW breakdown. The note below
 * says so on the page.
 */
export interface PublicStat {
  figure: string;
  text: string;
}

export const PUBLIC_STATS_SOURCE = {
  name: "Roy Morgan, “13.6 million Australians now use AI tools” (Roy Morgan Single Source, January–March 2026, Australians aged 14+, n=14,646)",
  date: "2 June 2026",
  url: "https://roymorgan-cms-prod.s3.ap-southeast-2.amazonaws.com/wp-content/uploads/2026/06/02050113/10248-Artificial-Intelligence-AI-Tools-Usage-March-2026.pdf",
} as const;

export const PUBLIC_STATS: readonly PublicStat[] = [
  {
    figure: "58%",
    text: "of Australians aged 14 and over, about 13.6 million people, used AI tools in an average four weeks, January to March 2026.",
  },
  {
    figure: "74% and 72%",
    text: "of Australians aged 25–34 and 35–49, the two age groups most likely to use AI tools.",
  },
  {
    figure: "50%",
    text: "of Australians aged 50–64.",
  },
];

export const PUBLIC_STATS_NOTE = "These figures measure general use of AI tools. They do not measure how people choose a local business, and they are not GrowVera results.";
