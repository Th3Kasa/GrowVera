/**
 * Published industry figures shown in the homepage "Why this matters" tiles.
 *
 * Rules (founder, 19 Nov 2026): every figure has a named source, a date and a
 * link; "US" is said where the study is US-only; no engine is named on the
 * page while PUBLIC_ENGINES is empty, so per-assistant figures are given as a
 * range. These are other people's figures, not GrowVera results.
 *
 * Sources (founder research, re-checked by web search on 19 Nov 2026):
 *   - SOCi, Local Visibility Index 2026 (about 350,000 business locations
 *     across 2,751 brands): ChatGPT recommended 1.2% of locations, Perplexity
 *     7.4%, Gemini 11%; 35.9% appeared in Google's local 3-pack. Covered by
 *     Search Engine Land. The study's country mix is not stated here, so the
 *     page does not call it a US study.
 *   - BrightLocal, Local Consumer Review Survey 2026 (1,002 US adults), as
 *     reported by DesignRush on 7 September 2026: ChatGPT or other AI tools
 *     went from 6% to 45% as a source of local business recommendations.
 */
export interface PublicStat {
  figure: string;
  text: string;
  source: string;
  date: string;
  url: string;
}

export const PUBLIC_STATS: readonly PublicStat[] = [
  {
    figure: "1.2%–11%",
    text: "of about 350,000 business locations were recommended in a 2026 study, depending on which of three AI assistants was asked.",
    source: "SOCi Local Visibility Index, reported by Search Engine Land",
    date: "2026",
    url: "https://searchengineland.com/ai-local-visibility-report-2026-468085",
  },
  {
    figure: "35.9%",
    text: "of the same locations showed in Google's local 3-pack, the map listings at the top of a search.",
    source: "SOCi Local Visibility Index, reported by Search Engine Land",
    date: "2026",
    url: "https://searchengineland.com/ai-local-visibility-report-2026-468085",
  },
  {
    figure: "45%",
    text: "of 1,002 US adults surveyed used AI tools as a source of local business recommendations, up from 6% the year before.",
    source: "BrightLocal Local Consumer Review Survey, reported by DesignRush",
    date: "7 September 2026",
    url: "https://news.designrush.com/ai-local-business-discovery-website-strategy",
  },
];

export const PUBLIC_STATS_NOTE = "Published industry figures, not GrowVera results, and not specific to Australia.";
