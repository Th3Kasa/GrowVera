/**
 * The defined method of the free Scorecard, in its fixed order (owner decision
 * 9 Dec 2026): the website's enquiry path, then Google reviews next to nearby
 * installers, then the bonus AI check. The home page, /audit and /how-we-check
 * use it. Basem checks every Scorecard by hand before it is emailed.
 */
export const FREE_CHECK_METHOD: readonly string[] = [
  "Your website's enquiry path: whether it has a tap-to-call link, an enquiry form, a clear way to ask for a quote, and business details in structured data.",
  "Your Google rating and review count, next to up to 3 nearby installers.",
  "As a bonus, whether AI assistants name you for 5 questions a homeowner would ask, and who they name instead.",
  "Fixes to look at first, with no fixed count. It does not time how fast you reply to enquiries; we ask you about that on the call.",
];

/** Same list as FREE_CHECK_METHOD. Kept so existing imports keep working. */
export const FREE_CHECK_METHOD_LIVE: readonly string[] = FREE_CHECK_METHOD;

/** The method list. */
export function freeCheckMethod(_live: boolean = freeCheckLive()): readonly string[] {
  return FREE_CHECK_METHOD;
}

/**
 * Whether the free check runs by itself and emails a report (pipeline/aeo/deliver.ts
 * via .github/workflows/deliver.yml). Owner switch, site build env FREE_CHECK_LIVE (Cloudflare build env; Vercel until the DNS cutover):
 * only "1" or "true" turn it on. Until it is on, every request is held and the
 * site keeps the "we follow up by email" wording.
 */
export function freeCheckLive(raw: string | undefined = process.env.FREE_CHECK_LIVE): boolean {
  return raw === "1" || raw === "true";
}

/** The one sentence each surface uses for what happens after the form is sent. */
export function freeCheckLine(live: boolean = freeCheckLive()): string {
  return live
    ? "We check your website's enquiry path, your Google reviews next to nearby installers and, as a bonus, AI assistant answers, then email you a link to your Scorecard. Basem checks it by hand first."
    : "Basem checks your Scorecard by hand and emails it to you.";
}

/** The closing-band line, beside the full form. */
export function freeCheckBandLine(_live: boolean = freeCheckLive()): string {
  return "It is free and needs no logins. Basem checks it by hand and emails it to you.";
}
