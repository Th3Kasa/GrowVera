/**
 * "What are leads that go cold worth to you?" calculator on the home page.
 * Pure arithmetic on the visitor's own numbers: leads bought, cost per lead,
 * their close rate on leads they quote, and the share of leads that go cold
 * (never called back in time, never quoted or never followed up). Nothing
 * here is a benchmark, a forecast or a statistic about any business.
 *
 * Outputs (see estimateStakes):
 *   leadSpend              leads x cost per lead
 *   coldLeads              leads x cold share
 *   coldSpendPerMonth      coldLeads x cost per lead (and x12 a year)
 *   coldJobs               coldLeads x close rate: jobs those leads would have won
 *   coldRevenuePerMonth    coldJobs x job value (and x12 a year)
 *   coldGrossProfit*       the same, x gross margin, only when a margin is entered
 *   costPerSaleNow         leadSpend / sales from the leads that are worked (null when none)
 *   costPerSaleAllWorked   leadSpend / sales if every lead were worked (null when none)
 *
 * Starting values (the job value presets, 25% close rate, 25% cold) are labelled
 * in the component as values to replace with the visitor's own. No rate defaults to 0.
 */
import { formatAud } from "./tiers";

export interface StakeInputs {
  /** Average job value, whole A$. */
  jobValue: number;
  /** Leads bought a month. */
  leads: number;
  /** Cost per lead, whole A$. */
  costPerLead: number;
  /** Close rate on leads you quote, percent (one decimal). */
  closeRate: number;
  /** Share of leads that go cold, percent (one decimal). */
  coldPct: number;
  /** Gross margin, percent (one decimal), or null when left blank. */
  marginPct: number | null;
}

export interface StakeEstimate {
  leadSpend: number;
  coldLeads: number;
  coldSpendPerMonth: number;
  coldSpendPerYear: number;
  coldJobs: number;
  coldRevenuePerMonth: number;
  coldRevenuePerYear: number;
  coldGrossProfitPerMonth: number | null;
  coldGrossProfitPerYear: number | null;
  costPerSaleNow: number | null;
  costPerSaleAllWorked: number | null;
}

/** Input ranges. Percentages are 0 to 100; money and counts are whole numbers. */
export const STAKE_LIMITS = {
  jobValue: { min: 100, max: 50000, step: 50 },
  leads: { min: 0, max: 1000, step: 1 },
  costPerLead: { min: 0, max: 1000, step: 1 },
  closeRate: { min: 0, max: 100, step: 0.1 },
  coldPct: { min: 0, max: 100, step: 0.1 },
  marginPct: { min: 0, max: 100, step: 0.1 },
} as const;

/** Defaults rendered before any input. The rates are starting values the visitor should replace. */
export const STAKE_DEFAULTS: StakeInputs = {
  jobValue: 15000,
  leads: 30,
  costPerLead: 60,
  closeRate: 25,
  coldPct: 25,
  marginPct: null,
};

/** Job value presets. "Custom" leaves the value as the visitor typed it. */
export const JOB_PRESETS = [
  { id: "solar", label: "Solar & Battery", jobValue: 15000 },
  { id: "aircon", label: "HVAC", jobValue: 10756 },
  { id: "custom", label: "Custom", jobValue: null },
] as const;

/** Quick picks for the share of leads that go cold. */
export const COLD_PRESETS = [15, 25, 40] as const;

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
 * a usable number: out-of-range values are clamped, blank or NaN fields use the
 * default (never a silent 0), and a blank margin stays null (no gross profit line).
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
    closeRate: pick("closeRate", 1),
    coldPct: pick("coldPct", 1),
    marginPct: Number.isFinite(margin) ? margin : null,
  };
}

export function estimateStakes(raw: Partial<Record<keyof StakeInputs, unknown>>): StakeEstimate {
  const i = cleanStakeInputs(raw);
  // Multiply before dividing by 100 so 30 x 25% is exactly 7.5, not a float near it.
  const coldLeads = (i.leads * i.coldPct) / 100;
  const coldSpendPerMonth = coldLeads * i.costPerLead;
  const coldJobs = (coldLeads * i.closeRate) / 100;
  const coldRevenuePerMonth = coldJobs * i.jobValue;
  const coldGrossProfitPerMonth = i.marginPct == null ? null : (coldRevenuePerMonth * i.marginPct) / 100;
  const leadSpend = i.leads * i.costPerLead;
  const salesAllWorked = (i.leads * i.closeRate) / 100;
  const salesNow = salesAllWorked - coldJobs;
  return {
    leadSpend,
    coldLeads,
    coldSpendPerMonth,
    coldSpendPerYear: coldSpendPerMonth * 12,
    coldJobs,
    coldRevenuePerMonth,
    coldRevenuePerYear: coldRevenuePerMonth * 12,
    coldGrossProfitPerMonth,
    coldGrossProfitPerYear: coldGrossProfitPerMonth == null ? null : coldGrossProfitPerMonth * 12,
    costPerSaleNow: salesNow > 1e-9 ? leadSpend / salesNow : null,
    costPerSaleAllWorked: salesAllWorked > 1e-9 ? leadSpend / salesAllWorked : null,
  };
}

/** Whole Australian dollars with "A$", the repo's standard money format (src/lib/tiers.ts). */
export function formatAudWhole(amount: number): string {
  return formatAud(Math.round(Number.isFinite(amount) ? amount : 0));
}

/** Lead and job counts to one decimal place: "7.5", "3", "0". Never negative. */
export function formatInstalls(n: number): string {
  const v = Math.max(0, Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
  return new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 }).format(v);
}

/** Percent as typed, without trailing zeros: "5%", "7.3%". */
export function formatPercent(n: number): string {
  return `${new Intl.NumberFormat("en-AU", { maximumFractionDigits: 1 }).format(n)}%`;
}
