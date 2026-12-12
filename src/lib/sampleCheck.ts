import type { GbpFacts, SiteFacts } from "../../pipeline/aeo/types";

/**
 * The worked example on /how-we-check. Hand-written. It is NOT engine output,
 * not a result for any business, and the page labels it "Made-up example" in a
 * permanent ribbon, in the heading and in the footer line.
 *
 * The business, the suburb, "Business A/B/C" and every answer below are made
 * up. Name check, 12 November 2026: a web search found no Australian suburb or
 * locality called "Sampleton" and no business trading as "Fictional Plumbing
 * Co". ABN Lookup and Google Maps could not be reached from the build
 * environment, so confirm both there before this page goes live.
 *
 * The questions are illustrative, written for the made-up business. They are
 * worded exactly as the free check words them for a plumber (the "mini" set in
 * pipeline/aeo/prompts.ts); `npm run seo:check` fails if the two drift apart.
 * They are not taken from pipeline/cells/questions/plumber.v1.json (a sample).
 */

/**
 * Method facts the page states about a free check (the "mini" tier). They are
 * copied from the code, not from a plan: buildPrompts(…, "mini") in
 * pipeline/aeo/prompts.ts (questions), enginesFor("mini") in
 * pipeline/aeo/engines.ts (up to three approved assistants: configured AND in
 * PUBLIC_ENGINES) and runAudit in pipeline/aeo/audit.ts
 * (one run per question). `npm run seo:check` fails if the code changes and
 * these do not.
 */
export const FREE_CHECK_METHOD = {
  questions: 5,
  maxAssistants: 3,
  runsPerQuestion: 1,
} as const;

export const SAMPLE_BUSINESS = "Fictional Plumbing Co";

/** Where in the real report a "thing to look at" comes from (pipeline/aeo/technical.ts, fixes.ts). */
export type ReportCheck = `site.${keyof SiteFacts}` | `gbp.${keyof GbpFacts}`;

export interface SampleRow {
  question: string;
  /** Businesses each made-up assistant named, in order: [Assistant 1, Assistant 2]. */
  named: [string[], string[]];
}

export interface SampleCheck {
  methodVersion: string;
  /** Shown on the page. Change it when the method or this example changes. */
  updated: string;
  business: string;
  trade: string;
  suburb: string;
  /** Shown as "Assistant 1" and "Assistant 2", never named. */
  assistantsAsked: 2;
  rows: SampleRow[];
  namedAnswers: number;
  answersReceived: number;
  thingsToLookAt: { text: string; check: ReportCheck }[];
}

export const SAMPLE_CHECK: SampleCheck = {
  methodVersion: "v2",
  updated: "2026-12-09",
  business: SAMPLE_BUSINESS,
  trade: "plumber",
  suburb: "Sampleton",
  assistantsAsked: 2,
  rows: [
    {
      question: "Who is the best plumber in Sampleton?",
      named: [
        ["Business A", "Business B", "Business C"],
        ["Business A", SAMPLE_BUSINESS, "Business C"],
      ],
    },
    {
      question: "Can you recommend a plumber near Sampleton?",
      named: [
        ["Business B", "Business A"],
        ["Business A", "Business C"],
      ],
    },
    {
      question: "I need an emergency plumber in Sampleton today. Who should I call?",
      named: [
        ["Business C", SAMPLE_BUSINESS],
        ["Business B", "Business C"],
      ],
    },
    {
      question: "Which plumbers in Sampleton have the best reviews?",
      named: [
        ["Business A", "Business B", "Business C"],
        ["Business A", "Business B"],
      ],
    },
    {
      question: "Who can help with a blocked drain in Sampleton?",
      named: [
        ["Business B", "Business C"],
        [SAMPLE_BUSINESS, "Business B"],
      ],
    },
  ],
  namedAnswers: 3,
  answersReceived: 10,
  thingsToLookAt: [
    { text: "The home page doesn't mention Sampleton by name.", check: "site.mentionsSuburb" },
    { text: "The Google Business Profile has no opening hours listed.", check: "gbp.hasHours" },
    {
      text: "No page on the website answers the questions customers ask, such as who can help with a blocked drain.",
      check: "site.hasFaq",
    },
  ],
};

/** "12 November 2026" for an ISO date, in Australian order. */
export function formatSampleDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Count the table the way the report does: answers that named the business, out of answers received. */
export function tallySample(check: SampleCheck = SAMPLE_CHECK): { named: number; received: number } {
  const cells = check.rows.flatMap((row) => row.named);
  return { named: cells.filter((names) => names.includes(check.business)).length, received: cells.length };
}
