import { SCORECARD_TURNAROUND_LINE } from "./claims";

/**
 * The defined method of the free Scorecard, in its fixed order (owner decision
 * 9 Dec 2026): the website's enquiry path, then Google reviews next to nearby
 * installers, then the bonus AI check. The home page, /audit and /how-we-check
 * use it.
 *
 * Basem reads every Scorecard before it is emailed, in both modes. While the
 * free check is held he checks each one by hand. Once FREE_CHECK_LIVE is on,
 * the Scorecard is emailed from Basem after he has read it. Pages say what is
 * true for the mode they are built in, and never say a Scorecard is sent
 * without Basem reading it first.
 */
export const FREE_CHECK_METHOD: readonly string[] = [
  "Your website's enquiry path: whether it has a tap-to-call link, an enquiry form, a clear way to ask for a quote, and your business details in a form Google can read.",
  "Your Google rating and review count, next to up to 3 nearby installers.",
  "As a bonus, whether AI assistants name you for 5 questions a homeowner would ask, and who they name instead.",
  "Fixes to look at first, each marked as something you can do yourself, part of the Enquiry Fix or part of a monthly plan. With your consent, we also time one test enquiry.",
];

/** Same list as FREE_CHECK_METHOD. Kept so existing imports keep working. */
export const FREE_CHECK_METHOD_LIVE: readonly string[] = FREE_CHECK_METHOD;

/** The method list. */
export function freeCheckMethod(_live: boolean = freeCheckLive()): readonly string[] {
  return FREE_CHECK_METHOD;
}

/**
 * Whether the free check runs by itself and emails a report (pipeline/aeo/deliver.ts
 * via .github/workflows/deliver.yml). Owner switch, site build env FREE_CHECK_LIVE (Cloudflare build env):
 * only "1" or "true" turn it on. Until it is on, every request is held and the
 * site keeps the "we follow up by email" wording.
 */
export function freeCheckLive(raw: string | undefined = process.env.FREE_CHECK_LIVE): boolean {
  return raw === "1" || raw === "true";
}

/** The one sentence each surface uses for what happens after the form is sent. */
export function freeCheckLine(live: boolean = freeCheckLive()): string {
  return live
    ? "We check your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, AI assistant answers. Basem reads every Scorecard before it is emailed to you."
    : "Basem checks your Scorecard by hand and emails it to you.";
}

/** The closing-band line, beside the full form. */
export function freeCheckBandLine(live: boolean = freeCheckLive()): string {
  return live ? "It is free and needs no logins. Basem reads it before it is emailed to you." : "It is free and needs no logins. Basem checks it by hand and emails it to you.";
}

/**
 * Differently worded versions of the "free, no logins" reassurance, so pages do not
 * all carry the same sentence (duplicate-copy.md A2). Index 0 is the original
 * wording, which freeCheckBandLine() keeps (the /audit test locks it). Callers pick
 * one by index; it wraps, so any number is safe. Every variant is true in both modes.
 */
export function freeCheckNoteVariants(live: boolean = freeCheckLive()): readonly string[] {
  return [
    freeCheckBandLine(live),
    live
      ? "Free. Nothing to sign up for, and Basem reads it before it is emailed."
      : "Free. Nothing to sign up for, and Basem prepares it by hand before it is emailed.",
    live
      ? "You pay nothing and give no passwords. Basem reads it, then emails it to you."
      : "You pay nothing and give no passwords. Basem checks it by hand, then emails it to you.",
    live
      ? "No cost, no account to open. It arrives by email once Basem has read it."
      : "No cost, no account to open. It arrives by email once Basem has checked it.",
  ];
}

/** One reassurance line by index (wraps). Use a different index on each page. */
export function freeCheckNote(index: number, live: boolean = freeCheckLive()): string {
  const all = freeCheckNoteVariants(live);
  return all[((index % all.length) + all.length) % all.length];
}

/**
 * Names of the free Scorecard. Switch SCORECARD_NAME to .b for the A/B test on
 * the first 20 requests; the name is recorded with each lead.
 */
export const SCORECARD_NAME_VARIANTS = { a: "Enquiry & Visibility Scorecard", b: "Lost-Job Scorecard" } as const;
export const SCORECARD_NAME: string = SCORECARD_NAME_VARIANTS.a;

/** Basem flips this once the review queue has met 2 business days on real requests. */
export const SCORECARD_TURNAROUND_CONFIRMED = false;

/** The turnaround sentence, shown only once the turnaround is confirmed. Empty until then. */
export function scorecardTurnaroundLine(confirmed: boolean = SCORECARD_TURNAROUND_CONFIRMED): string {
  return confirmed ? SCORECARD_TURNAROUND_LINE : "";
}
