/**
 * "What could more work be worth?" estimator on the home page. Pure arithmetic
 * on numbers the visitor enters. Nothing here is a measurement, a prediction or
 * a statistic about any business: there is no reliable figure yet for how many
 * customers start by asking an AI assistant, so that share is the visitor's own
 * guess.
 *
 * Inputs: a typical job's value (A$), how many more jobs a month the business
 * could take on, and a guess of how many in 10 new customers ask an AI
 * assistant first. All three are whole numbers.
 *
 * Outputs (whole dollars):
 *   valuePerMonth    more jobs x job value: what the spare capacity is worth
 *   valuePerYear     valuePerMonth x 12
 *   aiValuePerMonth  valuePerMonth x (in 10 / 10): the part of that work that,
 *                    at the visitor's guess, starts with a question to an AI
 *                    assistant
 */
import type { CapacityBand, JobValueBand } from "./qualify";

export interface StakeInputs {
  /** Typical job value, whole A$. */
  jobValue: number;
  /** More jobs a month the business could take on (whole jobs). */
  moreJobs: number;
  /** Out of every 10 new customers, how many the visitor guesses ask an AI assistant first. */
  aiInTen: number;
}

export interface StakeEstimate {
  valuePerMonth: number;
  valuePerYear: number;
  aiValuePerMonth: number;
}

/** Input ranges and the defaults rendered before any input. */
export const STAKE_LIMITS = {
  jobValue: { min: 100, max: 20000, step: 50 },
  moreJobs: { min: 1, max: 40, step: 1 },
  aiInTen: { min: 0, max: 10, step: 1 },
} as const;

export const STAKE_DEFAULTS: StakeInputs = { jobValue: 800, moreJobs: 4, aiInTen: 1 };

const KEYS = ["jobValue", "moreJobs", "aiInTen"] as const satisfies readonly (keyof StakeInputs)[];

function clampWhole(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/** A blank field (mid-edit) uses the default, not 0 or the minimum; the form says which figure it is using. */
export function cleanStakeInputs(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeInputs {
  const out = { ...STAKE_DEFAULTS };
  for (const k of KEYS) {
    const v = raw[k];
    const n = v === "" || v == null || typeof v === "boolean" ? NaN : Number(v);
    out[k] = clampWhole(n, STAKE_LIMITS[k].min, STAKE_LIMITS[k].max, STAKE_DEFAULTS[k]);
  }
  return out;
}

export function estimateStakes(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeEstimate {
  const i = cleanStakeInputs(raw);
  const valuePerMonth = i.moreJobs * i.jobValue;
  return {
    valuePerMonth,
    valuePerYear: valuePerMonth * 12,
    aiValuePerMonth: Math.round((valuePerMonth * i.aiInTen) / 10),
  };
}

/** Whole Australian dollars, always "A$" (en-AU often prints a bare "$"). */
export function formatAudWhole(amount: number): string {
  const n = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  return formatted.includes("A$") ? formatted : formatted.replace("$", "A$");
}

/** "1 more job" / "4 more jobs": whole jobs only, never a fraction. */
export function formatMoreJobs(jobs: number): string {
  const n = Math.max(0, Math.round(Number.isFinite(jobs) ? jobs : 0));
  return `${n} more ${n === 1 ? "job" : "jobs"}`;
}

/** The estimator's sentences, shared by the component and the tests so the copy and the maths stay in step. */
export function stakeSentences(raw: Partial<Record<keyof StakeInputs, unknown>>): { headline: string; aiLine: string } {
  const i = cleanStakeInputs(raw);
  const e = estimateStakes(i);
  const headline = `Room for ${formatMoreJobs(i.moreJobs)} a month is worth about ${formatAudWhole(e.valuePerMonth)} a month (${formatAudWhole(e.valuePerYear)} a year).`;
  const aiLine =
    i.aiInTen === 0
      ? "At your guess, none of your new customers start with an AI assistant."
      : `At your guess, about ${i.aiInTen} in 10 new customers start by asking an AI assistant, so roughly ${formatAudWhole(e.aiValuePerMonth)} a month of that extra work would come from customers who asked one first.`;
  return { headline, aiLine };
}

/** Step-2 band for a typical job value, used to prefill the form from the estimator. */
export function jobValueBand(jobValue: number): JobValueBand {
  if (jobValue < 500) return "under-500";
  if (jobValue < 2000) return "500-2000";
  if (jobValue <= 10000) return "2000-10000";
  return "over-10000";
}

/** Step-2 band for how many more jobs a month the business could take on, used to prefill the form. */
export function capacityBand(jobs: number): CapacityBand {
  if (jobs < 5) return "under-5";
  if (jobs < 15) return "5-15";
  if (jobs < 40) return "15-40";
  return "40+";
}

/** Browser event the estimator fires so the form can prefill step 2. */
export const PREFILL_EVENT = "gv:prefill-bands";
export interface PrefillDetail {
  jobValue: JobValueBand;
  capacity: CapacityBand;
}
