/**
 * Every published figure the public pages show, one entry each (owner rules
 * 19 Nov and 9 Dec 2026): a named source, a date, a link and the scope it
 * covers. These are other people's figures, not GrowVera results.
 * scripts/pricing-check.ts fails a page that shows a figure without its
 * source link.
 *
 * Checked 9 Dec 2026 against the founder's evidence report
 * (au-installer-pain-evidence.pdf) and a web search that returned each URL and
 * the quoted figure. The primary pages could not be opened from the build
 * session's network, so `checkedVia` says so. The founder opens each link
 * before the PR is merged.
 *
 * Left out on purpose:
 *   - Service.com.au "22% hired when quoted in the first hour vs 7% at three
 *     days": in the report, but no source page was found for it.
 *   - Vendor close rates and cost per sale: lead sellers and agencies only.
 *     They appear as labelled calculator assumptions (src/lib/stakes.ts), not as facts.
 *   - Roy Morgan AI-tool use: true, but it does not measure how homeowners
 *     choose an installer, and AI answers are now a bonus check.
 */
export interface PublicStat {
  id: string;
  /** The figure as printed, e.g. "44%". */
  figure: string;
  /** The sentence it sits in. */
  text: string;
  source: string;
  date: string;
  url: string;
  /** What the figure does and does not cover, shown under it. */
  scope: string;
  checkedVia: string;
}

export const PUBLIC_STATS: readonly PublicStat[] = [
  // "first-quote" (44% of home jobs went to the first tradie to quote, Service.com.au) was removed
  // on 10 December 2026: its only source is a wire-service press release, and no Service.com.au page
  // states the figure. To restore it, add the entry back with the primary Service.com.au URL and
  // render it with getStat("first-quote") (see git history for the old entry and its two placements).
  {
    id: "solarquotes-lead",
    figure: "A$60",
    text: "ex GST is what SolarQuotes charges an installer for one solar lead, shared with up to three installers.",
    source: "SolarQuotes lead pricing article",
    date: "June 2026",
    url: "https://support.solarquotes.com.au/hc/en-us/articles/115000931934",
    scope: "One marketplace's price. Others charge differently.",
    checkedVia: "Web search result, 9 Dec 2026. Primary page not opened from the build session.",
  },
];

export function getStat(id: string): PublicStat {
  const stat = PUBLIC_STATS.find((s) => s.id === id);
  if (!stat) throw new Error(`unknown public stat: ${id}`);
  return stat;
}

export const PUBLIC_STATS_NOTE = "These are other businesses' published figures, not GrowVera results.";
