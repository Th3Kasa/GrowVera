/**
 * The defined method of the free Scorecard, in its fixed order (owner decision
 * 9 Dec 2026): the website's enquiry path, then Google reviews next to nearby
 * installers, then the bonus AI check. The home page, /audit and /how-we-check
 * use it. The off-mode wording is conditional on purpose: while FREE_CHECK_LIVE
 * is off, the form stores a request and does not run a Scorecard by itself.
 */
export const FREE_CHECK_METHOD: readonly string[] = [
  "A finished Scorecard, if one is later prepared, is meant to check your website's enquiry path first: a tap-to-call link, an enquiry form, a clear way to ask for a quote, and business details in structured data.",
  "It is meant to set your Google rating and review count next to up to 3 nearby installers.",
  "As a bonus, it is meant to record whether AI assistants name you for 5 customer-style questions, and who they name instead.",
  "It is meant to list fixes to look at first, with no fixed count. It does not time how fast you reply to enquiries.",
];

/** Present-tense equivalents of FREE_CHECK_METHOD, used when the check really runs (freeCheckLive()). */
export const FREE_CHECK_METHOD_LIVE: readonly string[] = [
  "First, your website's enquiry path: whether it has a tap-to-call link, an enquiry form, a clear way to ask for a quote, and business details in structured data.",
  "Then your Google rating and review count, next to up to 3 nearby installers.",
  "As a bonus, whether AI assistants name you for 5 customer-style questions, and who they name instead.",
  "Fixes to look at first, with no fixed count. It does not time how fast you reply to enquiries; we ask you about that on the call.",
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
    ? "We check your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, AI assistant answers, then email you a link to your Scorecard. No set turnaround."
    : "The form stores your request and we follow up by email. No set turnaround.";
}

/** The closing-band line, beside the full form. */
export function freeCheckBandLine(live: boolean = freeCheckLive()): string {
  return live
    ? "It is free and needs no logins. We email you a link to your Scorecard. There is no promised turnaround."
    : "It is free and needs no logins. A request is not a finished report, and there is no promised turnaround.";
}
