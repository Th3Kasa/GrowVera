/**
 * "What would better follow-up be worth to you?" calculator on the home page.
 * Pure arithmetic on the visitor's own numbers: leads bought, cost per lead,
 * the close rate they have now and the close rate they want to test. Nothing
 * here is a benchmark, a forecast or a statistic about any business.
 *
 * Outputs (see estimateStakes):
 *   leadSpend                 leads x cost per lead
 *   salesNow                  leads x current close rate
 *   costPerSaleNow            leadSpend / salesNow (null when there are no sales)
 *   salesTested               leads x close rate to test
 *   costPerSaleTested         leadSpend / salesTested (null when there are no sales)
 *   extraInstalls             salesTested - salesNow, never below 0
 *   extraRevenuePerMonth      extraInstalls x job value
 *   extraRevenuePerYear       extraRevenuePerMonth x 12
 *   extraGrossProfit*         the same, x gross margin, only when a margin is entered
 *
 * Starting values (the job value presets, 5% and 10% close rates) are labelled
 * in the component as values to replace with the visitor's own.
 */
import type { CapacityBand, JobValueBand } from "./qualify";
import { formatAud } from "./tiers";

export interface StakeInputs {
  /** Average job value, whole A$. */
  jobValue: number;
  /** Leads bought a month. */
  leads: number;
  /** Cost per lead, whole A$. */
  costPerLead: number;
  /** Current close rate, percent (one decimal). */
  closeNow: number;
  /** Close rate to test, percent (one decimal). */
  closeTested: number;
  /** Gross margin, percent (one decimal), or null when left blank. */
  marginPct: number | null;
}

export interface StakeEstimate {
  leadSpend: number;
  salesNow: number;
  costPerSaleNow: number | null;
  salesTested: number;
  costPerSaleTested: number | null;
  extraInstalls: number;
  extraRevenuePerMonth: number;
  extraRevenuePerYear: number;
  extraGrossProfitPerMonth: number | null;
  extraGrossProfitPerYear: number | null;
}

/** Input ranges. Percentages are 0 to 100; money and counts are whole numbers. */
export const STAKE_LIMITS = {
  jobValue: { min: 100, max: 50000, step: 50 },
  leads: { min: 0, max: 1000, step: 1 },
  costPerLead: { min: 0, max: 1000, step: 1 },
  closeNow: { min: 0, max: 100, step: 0.1 },
  closeTested: { min: 0, max: 100, step: 0.1 },
  marginPct: { min: 0, max: 100, step: 0.1 },
} as const;

/** Defaults rendered before any input. The close rates are starting values the visitor should replace. */
export const STAKE_DEFAULTS: StakeInputs = {
  jobValue: 15000,
  leads: 30,
  costPerLead: 60,
  closeNow: 5,
  closeTested: 10,
  marginPct: null,
};

/** Job value presets. "Custom" leaves the value as the visitor typed it. */
export const JOB_PRESETS = [
  { id: "solar", label: "Solar + battery", jobValue: 15000 },
  { id: "aircon", label: "Ducted air-con", jobValue: 10756 },
  { id: "custom", label: "Custom", jobValue: null },
] as const;

/** A blank, null, boolean or non-numeric value is NaN, so the caller can choose a default. */
function parseNumber(value: unknown): number {
  const v = typeof value === "string" ? value.trim() : value;
  if (v === "" || v == null || typeof v === "boolean") return NaN;
  return Number(v);
}

/** Clamp to [min, max], then round to `decimals` places. NaN stays NaN. */
function clampRound(n: number, min: number, max: number, decimals: number): number {
  if (!Number.isFinite(n)) return NaN;
  const f = 10 ** decimals;
  return Math.round(Math.min(max, Math.max(min, n)) * f) / f;
}

/**
 * Untrusted input (strings from fields, blanks, NaN, negatives, over 100%) becomes
 * a usable number: out-of-range values are clamped, blank or NaN money and count
 * fields use the default, and a blank margin stays null (no gross profit line).
 */
export function cleanStakeInputs(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeInputs {
  const pick = (k: Exclude<keyof StakeInputs, "marginPct">, decimals: number): number => {
    const n = clampRound(parseNumber(raw[k]), STAKE_LIMITS[k].min, STAKE_LIMITS[k].max, decimals);
    return Number.isFinite(n) ? n : STAKE_DEFAULTS[k];
  };
  const margin = clampRound(parseNumber(raw.marginPct), STAKE_LIMITS.marginPct.min, STAKE_LIMITS.marginPct.max, 1);
  return {
    jobValue: pick("jobValue", 0),
    leads: pick("leads", 0),
    costPerLead: pick("costPerLead", 0),
    closeNow: pick("closeNow", 1),
    closeTested: pick("closeTested", 1),
    marginPct: Number.isFinite(margin) ? margin : null,
  };
}

export function estimateStakes(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeEstimate {
  const i = cleanStakeInputs(raw);
  // Multiply before dividing by 100 so 30 x 5% is exactly 1.5, not a float near it.
  const leadSpend = i.leads * i.costPerLead;
  const salesNow = (i.leads * i.closeNow) / 100;
  const salesTested = (i.leads * i.closeTested) / 100;
  const extraInstalls = Math.max(0, salesTested - salesNow);
  const extraRevenuePerMonth = extraInstalls * i.jobValue;
  const extraGrossProfitPerMonth = i.marginPct == null ? null : (extraRevenuePerMonth * i.marginPct) / 100;
  return {
    leadSpend,
    salesNow,
    costPerSaleNow: salesNow > 0 ? leadSpend / salesNow : null,
    salesTested,
    costPerSaleTested: salesTested > 0 ? leadSpend / salesTested : null,
    extraInstalls,
    extraRevenuePerMonth,
    extraRevenuePerYear: extraRevenuePerMonth * 12,
    extraGrossProfitPerMonth,
    extraGrossProfitPerYear: extraGrossProfitPerMonth == null ? null : extraGrossProfitPerMonth * 12,
  };
}

/** Whole Australian dollars with "A$", the repo's standard money format (lib/tiers.ts). */
export function formatAudWhole(amount: number): string {
  return formatAud(Math.round(Number.isFinite(amount) ? amount : 0));
}

/** Install counts to one decimal place: "1.5", "3", "0". Never negative. */
export function formatInstalls(n: number): string {
  const v = Math.max(0, Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
  return new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 }).format(v);
}

/** Percent as typed, without trailing zeros: "5%", "7.3%". */
export function formatPercent(n: number): string {
  return `${new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 }).format(n)}%`;
}

/** Browser event the component used to fire to prefill the form (still exported for LeadForm's listener). */
export const PREFILL_EVENT = "gv:prefill-bands";
export interface PrefillDetail {
  jobValue: JobValueBand;
  capacity: CapacityBand;
}
