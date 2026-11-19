/**
 * Top 3 Work: the paid offer (owner decision 19 Nov 2026).
 *
 *   "We work on getting you into the first 3 businesses AI assistants name.
 *    You pay once a dated screenshot shows you there."
 *
 * Single source of truth for how the offer is described on the site, in
 * emails, in reports and in the Terms. Rules:
 *   - Payment is conditional on the result. The result itself is never
 *     promised: say "you pay once you're in the top 3", never "we will get
 *     you into the top 3" (lib/claims.ts bans the promise forms).
 *   - The success test is one dated screenshot (owner decision). The written
 *     agreement names the questions, the AI assistants, the price and the
 *     period before any work starts.
 *   - No public price: each price is set in writing for the business.
 *   - No assistant is named here. Which assistants count is agreed per client.
 *
 * The A$537 Full Audit is retired from public pages. Its checkout code stays
 * behind PAID_AUDIT_ENABLED (lib/tiers.ts), which must stay off.
 */
/* No imports: lib/tiers.ts reads this file, and lib/site.ts reads lib/tiers.ts. */

export const TOP3_NAME = "Top 3 Work";

/** The offer in one sentence. */
export const TOP3_ONE_LINE =
  "We work on getting your business into the first 3 businesses AI assistants name for your trade and suburb. You pay once a dated screenshot shows you there.";

/** What counts as "in the top 3": the billing trigger. */
export const TOP3_TEST =
  "Your business is one of the first 3 businesses named in an AI assistant's answer to a customer-style question, with the assistant and the question agreed with you in writing, shown in a dated screenshot.";

/** What a screenshot does not show. Shown next to the test wherever it appears. */
export const TOP3_LIMITS =
  "A screenshot shows one answer at one moment. The same question can get a different answer later or on another device. We cannot promise that an assistant will put you in the top 3, or that you will stay there.";

/** If the result never comes. */
export const TOP3_NO_RESULT = "If it does not happen within the agreed period, you owe us nothing for that work.";

/** Price wording. There is no public price. */
export const TOP3_PRICE_LINE =
  "Top 3 Work has no public price. The price is set in writing for your business before any work starts, and you pay it only once a dated screenshot shows you in the top 3.";

/** How it is arranged, in order. */
export const TOP3_STEPS: readonly string[] = [
  "Before any work starts, we agree in writing the questions, the AI assistants, the price and the period",
  "We work on the public information about your business: your website, listings and profiles",
  // Terms clause 3: nothing is published or sent without the client's written approval of the exact wording.
  "Nothing is published for your business until you approve the exact wording in writing",
  "When a dated screenshot shows you in the first 3 names, we send it to you with the invoice",
  TOP3_NO_RESULT.replace(/\.$/, ""),
];
