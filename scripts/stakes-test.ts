/**
 * Unit checks for the home-page stakes calculator maths (lib/stakes.ts) and its
 * copy (CI runs it: npm run stakes:test). Pure functions; no network.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanStakeInputs, estimateStakes, formatAudWhole, formatInstalls, formatPercent, JOB_PRESETS, STAKE_DEFAULTS, STAKE_LIMITS } from "../lib/stakes";
import { findBannedClaims } from "../lib/claims";
import { NO_OUTCOME_LINE } from "../lib/plans";
import { getStat } from "../lib/publicStats";

// Defaults and presets.
assert.deepEqual(STAKE_DEFAULTS, { jobValue: 15000, leads: 30, costPerLead: 60, closeNow: 5, closeTested: 10, marginPct: null });
assert.deepEqual(JOB_PRESETS.map((p) => [p.id, p.jobValue]), [["solar", 15000], ["aircon", 10756], ["custom", null]]);

// Hand-checked: 30 leads x A$60 = A$1,800 a month.
// At 5%: 1.5 sales, A$1,200 a sale. At 10%: 3 sales, A$600 a sale.
{
  const e = estimateStakes(STAKE_DEFAULTS);
  assert.equal(e.leadSpend, 1800);
  assert.equal(e.salesNow, 1.5);
  assert.equal(e.costPerSaleNow, 1200);
  assert.equal(e.salesTested, 3);
  assert.equal(e.costPerSaleTested, 600);
  assert.equal(e.extraInstalls, 1.5);
  // 1.5 extra installs x A$15,000 = A$22,500 a month, x12 = A$270,000 a year.
  assert.equal(e.extraRevenuePerMonth, 22500);
  assert.equal(e.extraRevenuePerYear, 270000);
  // No margin entered: no gross profit lines at all.
  assert.equal(e.extraGrossProfitPerMonth, null);
  assert.equal(e.extraGrossProfitPerYear, null);
}

// Margin: 25% of A$22,500 = A$5,625 a month, A$67,500 a year. Zero margin is a figure, not blank.
{
  const e = estimateStakes({ ...STAKE_DEFAULTS, marginPct: "25" });
  assert.equal(e.extraGrossProfitPerMonth, 5625);
  assert.equal(e.extraGrossProfitPerYear, 67500);
  assert.equal(estimateStakes({ ...STAKE_DEFAULTS, marginPct: 0 }).extraGrossProfitPerMonth, 0);
}

// Blank margin: null, never 0 and never the default.
assert.equal(cleanStakeInputs({ marginPct: "" }).marginPct, null);
assert.equal(cleanStakeInputs({ marginPct: "   " }).marginPct, null);
assert.equal(cleanStakeInputs({ marginPct: "abc" }).marginPct, null);
assert.equal(cleanStakeInputs({}).marginPct, null);

// Clamping: negatives go to the minimum, over-range goes to the maximum.
assert.deepEqual(
  cleanStakeInputs({ jobValue: "-5", leads: "-3", costPerLead: "-1", closeNow: "-0.2", closeTested: "-7", marginPct: "-10" }),
  { jobValue: STAKE_LIMITS.jobValue.min, leads: 0, costPerLead: 0, closeNow: 0, closeTested: 0, marginPct: 0 },
);
assert.deepEqual(
  cleanStakeInputs({ jobValue: "999999", leads: "5000", costPerLead: "9999", closeNow: "150", closeTested: "101", marginPct: "250" }),
  { jobValue: 50000, leads: 1000, costPerLead: 1000, closeNow: 100, closeTested: 100, marginPct: 100 },
);

// Percentages above 100 clamp to 100, so the sales figure can never exceed the leads.
assert.equal(estimateStakes({ leads: 30, closeTested: 250 }).salesTested, 30);

// NaN and non-numeric input: money and count fields fall back to the default, never NaN.
assert.deepEqual(cleanStakeInputs({ jobValue: "abc", leads: NaN, costPerLead: Infinity, closeNow: "x", closeTested: undefined }), STAKE_DEFAULTS);
assert.deepEqual(cleanStakeInputs({ leads: "" }), STAKE_DEFAULTS);
assert.deepEqual(cleanStakeInputs({ leads: "   " }), STAKE_DEFAULTS, "blank count uses the default, not 0");
for (const v of Object.values(estimateStakes({ leads: "abc", closeNow: NaN, marginPct: "" }))) {
  assert.ok(v === null || Number.isFinite(v), "no NaN in outputs");
}

// Zero close rate: no sales now, so cost per sale is null, not Infinity or NaN.
{
  const e = estimateStakes({ ...STAKE_DEFAULTS, closeNow: 0 });
  assert.equal(e.salesNow, 0);
  assert.equal(e.costPerSaleNow, null);
  assert.equal(e.costPerSaleTested, 600);
  assert.equal(e.extraInstalls, 3, "all tested sales are extra when the current rate is 0");
  assert.equal(estimateStakes({ ...STAKE_DEFAULTS, closeTested: 0 }).costPerSaleTested, null);
  assert.equal(estimateStakes({ ...STAKE_DEFAULTS, leads: 0 }).costPerSaleNow, null, "no leads, no cost per sale");
}

// Tested rate at or below the current rate: extra installs are 0, never negative.
for (const closeTested of [5, 3, 0]) {
  const e = estimateStakes({ ...STAKE_DEFAULTS, closeTested });
  assert.equal(e.extraInstalls, Math.max(0, e.salesTested - e.salesNow));
  assert.equal(e.extraInstalls >= 0, true);
  if (closeTested <= 5) {
    assert.equal(e.extraInstalls, 0);
    assert.equal(e.extraRevenuePerMonth, 0);
    assert.equal(e.extraRevenuePerYear, 0);
  }
}

// Rounding: close rates keep one decimal; money is shown in whole dollars; installs to one decimal.
assert.equal(cleanStakeInputs({ closeTested: "7.26" }).closeTested, 7.3);
assert.equal(cleanStakeInputs({ closeNow: "5.04" }).closeNow, 5);
assert.equal(cleanStakeInputs({ jobValue: "10756.4", leads: "29.6", costPerLead: "60.5" }).jobValue, 10756);
assert.equal(cleanStakeInputs({ leads: "29.6" }).leads, 30);
assert.equal(formatAudWhole(1200), "A$1,200");
assert.equal(formatAudWhole(821.9178), "A$822");
assert.equal(formatAudWhole(1234.5), "A$1,235");
assert.equal(formatAudWhole(NaN), "A$0");
assert.equal(formatInstalls(1.5), "1.5");
assert.equal(formatInstalls(3), "3");
assert.equal(formatInstalls(0), "0");
assert.equal(formatInstalls(-0.4), "0", "installs never display as negative");
assert.equal(formatInstalls(0.04), "0");
assert.equal(formatPercent(5), "5%");
assert.equal(formatPercent(7.3), "7.3%");
// 30 leads at 7.3% with A$60 leads: 2.19 sales, A$822 a sale.
assert.equal(formatAudWhole(estimateStakes({ ...STAKE_DEFAULTS, closeTested: 7.3 }).costPerSaleTested!), "A$822");

// Copy: the claims guard passes on the component source and the outcome line is the shared one.
const src = readFileSync(join(__dirname, "../components/StakeEstimator.tsx"), "utf8");
const copy = [NO_OUTCOME_LINE, "Simple arithmetic based on your inputs, not a forecast or guarantee.", getStat("solarquotes-lead").text, getStat("solarquotes-lead").scope];
assert.equal(NO_OUTCOME_LINE, "We do not guarantee more enquiries, more installs or a place in any search or AI answer.");
assert.ok(src.includes("What is the job worth to you?"));
assert.ok(src.includes("Starting value, replace it with your average job."));
assert.ok(src.includes("Starting value, replace it with your own close rate."));
assert.ok(src.includes('getStat("solarquotes-lead")'));
assert.ok(src.includes("Simple arithmetic based on your inputs, not a forecast or guarantee."), "one footnote, not a forecast");
assert.ok(src.includes("Default A$60, "), "cost-per-lead hint names the default");
assert.ok(src.includes("StatFigure") === false, "no SolarQuotes StatFigure inside the calculator");
assert.ok(src.includes("What is the job worth to you?"));
assert.deepEqual(findBannedClaims(src + " " + copy.join(" ")), [], "estimator copy passes the claims guard");
assert.ok(!/\bminutes?\b|\bguarantee|\blos(?:e|ing|t)\b|\bmissed\b|costing you|wasting/i.test(src), "no banned words in the component source");
assert.ok(!copy.some((c) => c.includes("!")), "no exclamation marks in the copy");

console.log("Stakes test passed.");
