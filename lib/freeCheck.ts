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
