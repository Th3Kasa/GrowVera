/**
 * The defined method of a free check, as the home page and /how-we-check have
 * described it since the 16 Nov deliverable check (docs/deliverable-check.md,
 * status (b)). Conditional on purpose: the form stores a request and does not
 * run a check by itself. Moved here unchanged from the old PUBLIC_PLANS free
 * `includes` when /pricing was reworked (owner decision 18 Nov 2026).
 */
export const FREE_CHECK_METHOD: readonly string[] = [
  "A finished check, if one is later prepared, is meant to cover 5 customer-style questions for one trade and suburb, on up to 3 engines, each question asked once.",
  "It is meant to record whether you were named, and who was named instead.",
  "It is meant to note whether the public site could be fetched, and whether a sitemap and structured data were observed.",
  "It is meant to list fixes to look at first, with no fixed count.",
];

/** Present-tense equivalents of FREE_CHECK_METHOD, used when the check really runs (freeCheckLive()). */
export const FREE_CHECK_METHOD_LIVE: readonly string[] = [
  "A free check covers 5 customer-style questions for one trade and suburb, on up to 3 AI assistants, each question asked once.",
  "It records whether you were named, and who was named instead.",
  "It notes whether the public site could be fetched, and whether a sitemap and structured data were observed.",
  "It lists fixes to look at first, with no fixed count.",
];

/** The method list for the current mode. */
export function freeCheckMethod(live: boolean = freeCheckLive()): readonly string[] {
  return live ? FREE_CHECK_METHOD_LIVE : FREE_CHECK_METHOD;
}

/**
 * Whether the free check runs by itself and emails a report (pipeline/aeo/deliver.ts
 * via .github/workflows/deliver.yml). Owner switch, Vercel build env FREE_CHECK_LIVE:
 * only "1" or "true" turn it on. Turn it on only once at least one engine key and
 * model, and PUBLIC_ENGINES, are set in GitHub Actions; until then every request is
 * held and the site keeps the "we follow up by email" wording.
 */
export function freeCheckLive(raw: string | undefined = process.env.FREE_CHECK_LIVE): boolean {
  return raw === "1" || raw === "true";
}

/** The one sentence each surface uses for what happens after the form is sent. */
export function freeCheckLine(live: boolean = freeCheckLive()): string {
  return live
    ? "We put 5 customer-style questions for your trade and suburb to AI assistants and email you a link to a short report. No set turnaround."
    : "The form stores your request and we follow up by email. No set turnaround.";
}

/** The closing-band line, beside the full form. */
export function freeCheckBandLine(live: boolean = freeCheckLive()): string {
  return live
    ? "It is free and needs no logins. We email you a link to a short report of which businesses AI assistants named. There is no promised turnaround."
    : "It is free and needs no logins. A request is not a finished report, and there is no promised turnaround.";
}
