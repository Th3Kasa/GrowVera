/**
 * Made-up data for the homepage mock visuals (components/visuals/*). One file,
 * so every fictional name and number is in one place.
 *
 * Nothing here is a result, a client, a recorded AI answer or a real business.
 * Every name starts with "Sample" or "Example" so it reads as fictional. Every
 * mock that uses this data shows SAMPLE_LABEL, unblurred. No engine is named
 * and no outcome is described: the "fixes" are neutral sample actions, with no
 * claim about what they changed.
 *
 * The dashboard numbers follow the Full AI Visibility Audit's own shape
 * (lib/tiers.ts OFFERS "audit"): 10 questions (4 discovery, 2 comparison,
 * 2 trust, 2 logistics), 3 AI assistants, 3 runs each = 90 answers, 30 a run.
 * scripts/pricing-check.ts asserts the totals add up.
 */

export const SAMPLE_LABEL = "Example only — made-up data";

/** Mixed industries, all fictional. */
export const SAMPLE_BUSINESSES = {
  salon: "Sample Studio A",
  brow: "Example Brow Bar",
  beauty: "Sample Beauty Rooms",
  lash: "Example Lash Lounge",
  plumber: "Sample Plumbing Co",
  plumber2: "Example Pipe & Drain",
  accountant: "Example Accounting Co",
  accountant2: "Sample Tax Partners",
  dentist: "Example Dental Studio",
} as const;

export interface ChatSample {
  question: string;
  intro: string;
  names: { name: string; note: string }[];
}

/** An AI-assistant style answer, for the hero and "The shift" slide. */
export const CHAT_SAMPLES: Record<"accountant" | "salon", ChatSample> = {
  accountant: {
    question: "Who's a good accountant for a small business near Parramatta?",
    intro: "Here are a few options people often mention:",
    names: [
      { name: SAMPLE_BUSINESSES.accountant, note: "small-business tax and BAS" },
      { name: SAMPLE_BUSINESSES.accountant2, note: "bookkeeping and payroll" },
      { name: "Sample Ledger Group", note: "sole traders and start-ups" },
    ],
  },
  salon: {
    question: "Where can I get brow lamination in Newtown?",
    intro: "A few places that come up for brow lamination nearby:",
    names: [
      { name: SAMPLE_BUSINESSES.brow, note: "brow lamination and tinting" },
      { name: SAMPLE_BUSINESSES.beauty, note: "brows, lashes and facials" },
      { name: SAMPLE_BUSINESSES.lash, note: "lash lifts, books online" },
    ],
  },
};

export interface SearchSample {
  query: string;
  results: { title: string; url: string; snippet: string }[];
}

/** A generic list of search results (no search engine's branding). */
export const SEARCH_SAMPLE: SearchSample = {
  query: "plumber near me",
  results: [
    { title: "Sample Plumbing Co | Local plumber", url: "sampleplumbing.example", snippet: "Blocked drains, hot water and leaks. Open weekdays." },
    { title: "Example Pipe & Drain", url: "examplepipe.example", snippet: "Family plumbing business. See our services and prices." },
    { title: "10 plumbers near you — Sample Directory", url: "sampledirectory.example", snippet: "Compare reviews, hours and service areas." },
    { title: "Sample Hot Water Services", url: "samplehotwater.example", snippet: "Hot water repairs and installs. Request a quote." },
  ],
};

export type QuestionKind = "Discovery" | "Comparison" | "Trust" | "Logistics";

export interface DashboardSampleData {
  business: string;
  totalAnswers: number;
  /** Answers that named the business, per run of 30 (10 questions × 3 assistants). */
  namedPerRun: number[];
  answersPerRun: number;
  /** Named in N of 9 answers (3 assistants × 3 runs), per question. */
  questions: { kind: QuestionKind; question: string; named: number }[];
  /** Who was named, out of 90 answers. */
  named: { name: string; answers: number; isSubject?: boolean }[];
  /** Neutral sample actions, ranked. No result is claimed for any of them. */
  fixes: string[];
}

export const DASHBOARD_SAMPLE: DashboardSampleData = {
  business: SAMPLE_BUSINESSES.salon,
  totalAnswers: 90,
  namedPerRun: [6, 8, 8],
  answersPerRun: 30,
  questions: [
    { kind: "Discovery", question: "Best brow lamination near me", named: 3 },
    { kind: "Discovery", question: "Hair salon open late in the area", named: 1 },
    { kind: "Discovery", question: "Lash lift for sensitive eyes", named: 0 },
    { kind: "Discovery", question: "Salon that does balayage nearby", named: 2 },
    { kind: "Comparison", question: "Which local salon is good for brows?", named: 4 },
    { kind: "Comparison", question: "Salon or home visit for lashes?", named: 2 },
    { kind: "Trust", question: "Is Sample Studio A any good?", named: 5 },
    { kind: "Trust", question: "Does Sample Studio A use patch tests?", named: 3 },
    { kind: "Logistics", question: "Can I book a brow appointment on Sunday?", named: 2 },
    { kind: "Logistics", question: "Salon with parking near the station", named: 0 },
  ],
  named: [
    { name: SAMPLE_BUSINESSES.brow, answers: 41 },
    { name: SAMPLE_BUSINESSES.beauty, answers: 33 },
    { name: SAMPLE_BUSINESSES.salon, answers: 22, isSubject: true },
    { name: SAMPLE_BUSINESSES.lash, answers: 17 },
  ],
  fixes: [
    "Add a service page for brow lamination",
    "Make opening hours match on the website and every listing",
    "Name the suburbs you serve on the home page",
    "Answer the patch-test question on the website",
  ],
};

/** Named answers in total, and as a score out of 100 (the share of answers that named the business). */
export function dashboardTotals(d: DashboardSampleData = DASHBOARD_SAMPLE): { named: number; score: number } {
  const named = d.namedPerRun.reduce((sum, n) => sum + n, 0);
  return { named, score: Math.round((named / d.totalAnswers) * 100) };
}
