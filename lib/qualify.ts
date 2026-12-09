/**
 * Step 2 of the free-check form: quick qualification answers, the FitScore
 * built from them, and the booking link shown after a request.
 *
 * Pure and client-safe: ScorecardForm uses the same options and score as
 * /api/lead, so the browser and the server always agree.
 *
 * FitScore (written to Leads.FitScore and prefixed to the founder alert):
 *   A  asked for a call; or (typical job A$2,000+ or a team of 6+) and room
 *      for 5+ new jobs a month
 *   C  works alone, typical job under A$500 and room for under 5 new jobs a
 *      month (and did not ask for a call)
 *   B  everyone else
 * It is a triage hint for the founder, not a judgement shown to the visitor.
 */
import { auPhoneE164 } from "./intake";

export interface Choice<V extends string = string> {
  value: V;
  label: string;
}

export const TEAM_SIZES = [
  { value: "solo", label: "Just me" },
  { value: "2-5", label: "2–5" },
  { value: "6-15", label: "6–15" },
  { value: "16+", label: "16+" },
] as const satisfies readonly Choice[];

export const JOB_VALUES = [
  { value: "under-500", label: "Under A$500" },
  { value: "500-2000", label: "A$500–2,000" },
  { value: "2000-10000", label: "A$2,000–10,000" },
  { value: "over-10000", label: "Over A$10,000" },
] as const satisfies readonly Choice[];

export const CAPACITIES = [
  { value: "under-5", label: "Under 5" },
  { value: "5-15", label: "5–15" },
  { value: "15-40", label: "15–40" },
  { value: "40+", label: "40+" },
] as const satisfies readonly Choice[];

export const FINDS_VIA = [
  { value: "google", label: "Google search" },
  { value: "referrals", label: "Referrals" },
  { value: "directories", label: "Directories like hipages or Oneflare" },
  { value: "social", label: "Social media" },
  { value: "other", label: "Other" },
] as const satisfies readonly Choice[];

export const INTERESTS = [
  { value: "check", label: "Just the free Scorecard" },
  { value: "call", label: "The Scorecard, then a call about my leads and quotes" },
] as const satisfies readonly Choice[];

export type TeamSize = (typeof TEAM_SIZES)[number]["value"];
export type JobValueBand = (typeof JOB_VALUES)[number]["value"];
export type CapacityBand = (typeof CAPACITIES)[number]["value"];
export type FindsVia = (typeof FINDS_VIA)[number]["value"];
export type Interest = (typeof INTERESTS)[number]["value"];
export type FitScore = "A" | "B" | "C";

export interface Qualification {
  teamSize: TeamSize;
  jobValue: JobValueBand;
  capacity: CapacityBand;
  findsVia: FindsVia;
  interest: Interest;
}

/** Form field name → question, options and Leads column. The order is the order on the form. */
export const QUESTIONS = [
  { key: "teamSize", column: "TeamSize", question: "How many people work in the business?", short: "Team size", options: TEAM_SIZES },
  { key: "jobValue", column: "JobValueBand", question: "What is a typical job worth?", short: "Typical job", options: JOB_VALUES },
  { key: "capacity", column: "CapacityBand", question: "How many new jobs a month could you take on?", short: "Room for new jobs a month", options: CAPACITIES },
  { key: "findsVia", column: "FindsCustomersVia", question: "Where do most new customers find you now?", short: "Customers find them via", options: FINDS_VIA },
  { key: "interest", column: "Interest", question: "What would you like?", short: "Wants", options: INTERESTS },
] as const satisfies readonly { key: keyof Qualification; column: string; question: string; short: string; options: readonly Choice[] }[];

export const QUALIFY_COLUMNS = [...QUESTIONS.map((q) => q.column), "FitScore"] as const;
export type QualifyColumn = (typeof QUALIFY_COLUMNS)[number];

export type QualificationResult = { ok: true; value: Qualification } | { ok: false; error: string };

/** Server-side check: every answer must be one of the listed values. Labels are never accepted as values. */
export function validateQualification(body: Record<string, unknown>): QualificationResult {
  const out: Partial<Record<keyof Qualification, string>> = {};
  for (const q of QUESTIONS) {
    const raw = body[q.key];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!(q.options as readonly Choice[]).some((o) => o.value === value)) {
      return { ok: false, error: value ? `Please choose an answer from the list for "${q.question}"` : `Please answer "${q.question}"` };
    }
    out[q.key] = value;
  }
  return { ok: true, value: out as Qualification };
}

export function labelFor(key: keyof Qualification, value: string): string {
  const q = QUESTIONS.find((x) => x.key === key);
  return (q?.options as readonly Choice[] | undefined)?.find((o) => o.value === value)?.label ?? value;
}

const BIG_JOB = new Set<JobValueBand>(["2000-10000", "over-10000"]);
const BIG_TEAM = new Set<TeamSize>(["6-15", "16+"]);
const ROOM = new Set<CapacityBand>(["5-15", "15-40", "40+"]);

export function fitScore(q: Qualification): FitScore {
  if (q.interest === "call") return "A";
  if ((BIG_JOB.has(q.jobValue) || BIG_TEAM.has(q.teamSize)) && ROOM.has(q.capacity)) return "A";
  if (q.teamSize === "solo" && q.jobValue === "under-500" && q.capacity === "under-5") return "C";
  return "B";
}

/** One line for the founder: why this score. */
export function fitReason(q: Qualification): string {
  if (q.interest === "call") return "asked for a call";
  const score = fitScore(q);
  if (score === "A") return `${BIG_JOB.has(q.jobValue) ? "typical job A$2,000+" : "team of 6+"} and room for 5+ new jobs a month`;
  if (score === "C") return "works alone, typical job under A$500, room for under 5 new jobs a month";
  return "neither A nor C rule matched";
}

/** Answers as Leads columns (labels, so the CRM reads plainly). */
export function qualificationFields(q: Qualification): Record<QualifyColumn, string> {
  const fields = Object.fromEntries(QUESTIONS.map((x) => [x.column, labelFor(x.key, q[x.key])])) as Record<QualifyColumn, string>;
  fields.FitScore = fitScore(q);
  return fields;
}

/** Plain-text lines: "Team size: 2–5", one per answer. */
export function qualificationLines(q: Qualification): string[] {
  return QUESTIONS.map((x) => `${x.short}: ${labelFor(x.key, q[x.key])}`);
}

/** Whether the success state should lead with the booking button. */
export function pushBooking(q: Qualification): boolean {
  return q.interest === "call" || fitScore(q) !== "C";
}

/**
 * Cal.com booking link prefilled through URL parameters. Cal.com prefills a
 * booking field whose slug matches a query key; `name`, `email` and `notes`
 * are the default fields' slugs. The mobile goes in `attendeePhoneNumber`
 * (international form): that is the identifier Cal.com gives the "Mobile"
 * phone question on the book-audit event, and it cannot be renamed. It is left
 * out when no valid Australian number was given.
 */
export function bookingLink(base: string, who: { name?: string; email?: string; phone?: string; business?: string; trade?: string; suburb?: string }, q?: Qualification): string {
  const url = new URL(base);
  if (who.name?.trim()) url.searchParams.set("name", who.name.trim());
  if (who.email?.trim()) url.searchParams.set("email", who.email.trim());
  const phone = auPhoneE164(who.phone ?? "");
  if (phone) url.searchParams.set("attendeePhoneNumber", phone);
  const notes = [
    who.business?.trim() && `Business: ${who.business.trim()}`,
    who.trade?.trim() && `Trade: ${who.trade.trim()}`,
    who.suburb?.trim() && `Suburb: ${who.suburb.trim()}`,
    ...(q ? qualificationLines(q) : []),
  ].filter(Boolean);
  if (notes.length) url.searchParams.set("notes", notes.join("\n").slice(0, 1000));
  return url.toString();
}
