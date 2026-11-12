/**
 * "What's at stake" estimator on the home page. Pure arithmetic on numbers the
 * visitor enters. Nothing here is a measurement, a prediction or a statistic
 * about any business: there is no reliable industry figure yet for how many
 * customers start by asking an AI assistant, so that share is the visitor's own
 * estimate, and so is how often assistants name them today.
 *
 * Outputs (per month, and the per-year figure is month x 12):
 *   aiJobs          new jobs x AI share
 *   aiValue         aiJobs x typical job value
 *   elsewhereValue  aiValue x (1 - named share): the value of AI-started jobs
 *                   where an assistant names another business instead
 */
import type { CapacityBand, JobValueBand } from "./qualify";

export interface StakeInputs {
  /** Typical job value, A$. */
  jobValue: number;
  /** New jobs per month. */
  jobsPerMonth: number;
  /** Percent of new customers who start by asking an AI assistant (the visitor's estimate). */
  aiShare: number;
  /** Percent of those answers that name this business (the visitor's estimate). */
  namedShare: number;
}

export interface StakeEstimate {
  aiJobsPerMonth: number;
  aiValuePerMonth: number;
  aiValuePerYear: number;
  elsewhereValuePerMonth: number;
  elsewhereValuePerYear: number;
}

/** Slider ranges and the defaults rendered before any input. */
export const STAKE_LIMITS = {
  jobValue: { min: 100, max: 20000, step: 50 },
  jobsPerMonth: { min: 1, max: 100, step: 1 },
  aiShare: { min: 0, max: 100, step: 1 },
  namedShare: { min: 0, max: 100, step: 5 },
} as const;

/** "Not sure" for the named share assumes this percent. */
export const NOT_SURE_NAMED_SHARE = 20;

export const STAKE_DEFAULTS: StakeInputs = { jobValue: 800, jobsPerMonth: 10, aiShare: 10, namedShare: NOT_SURE_NAMED_SHARE };

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function cleanStakeInputs(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeInputs {
  // A blank field (mid-edit) uses the default, not 0, and the form says which figure it is using.
  const n = (k: keyof StakeInputs) => clamp(raw[k] === "" || raw[k] == null ? NaN : Number(raw[k]), STAKE_LIMITS[k].min, STAKE_LIMITS[k].max, STAKE_DEFAULTS[k]);
  return { jobValue: n("jobValue"), jobsPerMonth: n("jobsPerMonth"), aiShare: n("aiShare"), namedShare: n("namedShare") };
}

export function estimateStakes(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeEstimate {
  const i = cleanStakeInputs(raw);
  const aiJobsPerMonth = (i.jobsPerMonth * i.aiShare) / 100;
  const aiValuePerMonth = aiJobsPerMonth * i.jobValue;
  const elsewhereValuePerMonth = aiValuePerMonth * (1 - i.namedShare / 100);
  return {
    aiJobsPerMonth,
    aiValuePerMonth,
    aiValuePerYear: aiValuePerMonth * 12,
    elsewhereValuePerMonth,
    elsewhereValuePerYear: elsewhereValuePerMonth * 12,
  };
}

/** Whole Australian dollars, always "A$" (en-AU often prints a bare "$"). */
export function formatAudWhole(amount: number): string {
  const n = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  return formatted.includes("A$") ? formatted : formatted.replace("$", "A$");
}

/** Jobs to one decimal, without a trailing ".0". */
export function formatJobs(jobs: number): string {
  const rounded = Math.round((Number.isFinite(jobs) ? jobs : 0) * 10) / 10;
  return new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 }).format(rounded);
}

/** Step-2 band for a typical job value, used to prefill the form from the estimator. */
export function jobValueBand(jobValue: number): JobValueBand {
  if (jobValue < 500) return "under-500";
  if (jobValue < 2000) return "500-2000";
  if (jobValue <= 10000) return "2000-10000";
  return "over-10000";
}

/** Step-2 band for new jobs a month, used to prefill the form from the estimator. */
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
