/**
 * Rules-based lead score with a reason per lead and a line per rule
 * (opengtm-style: every point is explained). No learned model yet: outcomes
 * per signal are recorded by outcomes.ts/funnel.ts for later.
 *
 * The Google review count is an ARGUMENT, used here in memory for fit and
 * never returned in any field (Google Maps Platform Terms 3.2.3: no saving of
 * Places content). Score lines say "in the fit range", never the number.
 */
import { ICP, isExcludedBrand } from "./icp";
import type { Grade, Score, ScoreLine, SiteCheck } from "./types";

export const FINDING_MAX_AGE_DAYS = 14;
const DAY_MS = 86_400_000;

const GRADE_FLOOR: [Grade, number][] = [
  // Base 40 + review fit 20 = 60 with nothing to say (C). One quotable finding
  // lifts it to B; two findings, or one plus tracking tags, to A.
  ["A", 90],
  ["B", 75],
  ["C", 60],
  ["D", -Infinity],
];
const ORDER: Grade[] = ["A", "B", "C", "D"];

function gradeOf(total: number): Grade {
  return GRADE_FLOOR.find(([, min]) => total >= min)![0];
}

function capAt(grade: Grade, cap: Grade): Grade {
  return ORDER.indexOf(grade) < ORDER.indexOf(cap) ? cap : grade;
}

export interface ScoreInput {
  site: SiteCheck;
  /** From Places, in memory only. */
  reviewCount?: number;
  /** From Places, in memory only; used for the brand/franchise check. */
  name?: string;
  existingClient?: boolean;
  suppressed?: boolean;
  now?: Date;
}

export function scoreLead(input: ScoreInput): Score {
  const { site } = input;
  const now = input.now ?? new Date();
  const lines: ScoreLine[] = [];
  const add = (rule: string, points: number, reason: string) => lines.push({ rule, points, reason });
  const has = (id: string) => site.signals.some((s) => s.id === id);

  // Disqualifiers first: a disqualified lead is never queued.
  const dq =
    (input.suppressed && "on the suppression list") ||
    (input.existingClient && "existing client") ||
    (input.name && isExcludedBrand(input.name) && "national brand or franchise") ||
    (site.status === "none" && "no own website") ||
    (site.status === "social" && "only a social media page, no own website") ||
    // Wording carries no count or threshold: review data is never stored.
    (typeof input.reviewCount === "number" && input.reviewCount < ICP.reviews.min && "too few Google reviews for the ICP") ||
    (typeof input.reviewCount !== "number" && "review count unknown") ||
    undefined;
  if (dq) return { total: 0, grade: "D", lines: [{ rule: "disqualified", points: 0, reason: dq }], reason: `Not a fit: ${dq}.`, disqualified: dq };

  add("base", 40, "own website on the listing");
  const reviews = input.reviewCount as number;
  if (reviews >= ICP.reviews.fitMin && reviews <= ICP.reviews.fitMax) add("reviews-fit", 20, "Google review count in the fit range (established, not a large operator)");
  else if (reviews < ICP.reviews.fitMin) add("reviews-low", 5, "Google review count just under the fit range");
  else add("reviews-high", -10, "Google review count above the fit range (larger operator, lower fit)");

  // Quotable findings: what a letter can state.
  if (has("no_tel_link")) add("no-tel", 15, "no tap-to-call link on the home page");
  if (has("no_enquiry_form")) add("no-form", 15, "no enquiry form or booking link on the home page");
  if (has("site_unreachable")) add("unreachable", 10, "listed website did not load");
  if (has("site_mismatch")) add("mismatch", 5, "listed website does not match the business");

  // Scoring-only: tracking installed, not proof of spend. Never quoted.
  if (has("ads_tag")) add("ads-tag", 8, "Google Ads tag installed (paid enquiries likely matter; not proof of spend)");
  if (has("meta_pixel")) add("meta-pixel", 4, "Meta pixel installed");
  if (has("gtm")) add("gtm", 2, "Google Tag Manager installed");

  if (site.identity.postalAddress) add("postal", 5, "postal address shown on their own site (a letter can be addressed)");

  // Anti-signals.
  if (site.status === "own" && !has("no_tel_link") && !has("no_enquiry_form")) add("anti-complete", -10, "site already has tap-to-call and an enquiry form");

  const total = lines.reduce((n, l) => n + l.points, 0);
  let grade = gradeOf(total);
  let cap: string | undefined;
  const capTo = (g: Grade, why: string) => {
    const capped = capAt(grade, g);
    if (capped !== grade) {
      grade = capped;
      cap = `capped at ${g}: ${why}`;
    }
  };
  const quotable = site.signals.filter((s) => s.kind === "quotable");
  if (!quotable.length) capTo("D", "no quotable finding, nothing true and specific to write");
  if (has("site_unreachable")) capTo("C", "site did not load; recheck before writing");
  const age = (now.getTime() - new Date(site.fetchedAt).getTime()) / DAY_MS;
  if (age >= FINDING_MAX_AGE_DAYS) capTo("D", `site check is ${Math.floor(age)} days old; recheck (14-day rule)`);

  const top = [...lines].filter((l) => l.points > 0 && l.rule !== "base").sort((a, b) => b.points - a.points).slice(0, 2).map((l) => l.reason);
  const reason = `Grade ${grade} (${total}): ${top.length ? top.join("; ") : "little to say"}${cap ? `; ${cap}` : ""}.`;
  return { total, grade, cap, lines, reason };
}

/** The one finding a letter quotes: the strongest quotable signal. */
export const QUOTE_PRIORITY = ["no_tel_link", "no_enquiry_form", "site_unreachable", "site_mismatch"] as const;

export function bestFinding(site: SiteCheck) {
  for (const id of QUOTE_PRIORITY) {
    const s = site.signals.find((x) => x.id === id && x.kind === "quotable");
    if (s) return s;
  }
  return undefined;
}
