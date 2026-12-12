/**
 * Unit checks for the home-page stakes calculator maths (src/lib/stakes.ts) and its
 * copy (CI runs it: npm run stakes:test). Pure functions; no network.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanStakeInputs, COLD_PRESETS, estimateStakes, formatAudWhole, formatInstalls, formatPercent, JOB_PRESETS, STAKE_DEFAULTS, STAKE_LIMITS } from "../src/lib/stakes";
import { findBannedClaims } from "../src/lib/claims";
import { NO_OUTCOME_LINE } from "../src/lib/plans";
import { getStat } from "../src/lib/publicStats";
import { costPerJobWon, scorecardLeak } from "../src/lib/stakes";
import { RESPONSE_TEST_LABEL, responseTestConsent, responseTestMessage, validateScorecardNumbers } from "../src/lib/qualify";

// Defaults and presets. No rate defaults to 0.
assert.deepEqual(STAKE_DEFAULTS, { jobValue: 15000, leads: 30, costPerLead: 60, closeRate: 25, coldPct: 25, marginPct: null });
assert.deepEqual(JOB_PRESETS.map((p) => [p.id, p.jobValue]), [["solar", 15000], ["aircon", 10756], ["custom", null]]);
assert.deepEqual([...COLD_PRESETS], [15, 25, 40]);

// Hand-checked at the defaults: 30 leads x A$60 = A$1,800 a month.
// 25% go cold: 7.5 leads, A$450 a month, A$5,400 a year spent on them.
// At a 25% close rate those 7.5 leads would win 1.875 jobs, x A$15,000 = A$28,125 a month, A$337,500 a year.
// Cost per sale: worked leads 22.5 x 25% = 5.625 sales, A$1,800 / 5.625 = A$320. All 30 worked: 7.5 sales, A$240.
{
  const e = estimateStakes(STAKE_DEFAULTS);
  assert.equal(e.leadSpend, 1800);
  assert.equal(e.coldLeads, 7.5);
  assert.equal(e.coldSpendPerMonth, 450);
  assert.equal(e.coldSpendPerYear, 5400);
  assert.equal(e.coldJobs, 1.875);
  assert.equal(e.coldRevenuePerMonth, 28125);
  assert.equal(e.coldRevenuePerYear, 337500);
  assert.equal(e.costPerSaleNow, 320);
  assert.equal(e.costPerSaleAllWorked, 240);
  assert.equal(e.coldGrossProfitPerMonth, null, "no margin entered: no gross profit lines");
  assert.equal(e.coldGrossProfitPerYear, null);
}

// HVAC preset: 1.875 x A$10,756 = A$20,167.50 a month, A$242,010 a year.
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, jobValue: 10756 }).coldRevenuePerYear, 242010);

// Margin: 35% of A$28,125 = A$9,843.75 a month, A$118,125 a year. Zero margin is a figure, not blank.
{
  const e = estimateStakes({ ...STAKE_DEFAULTS, marginPct: "35" });
  assert.equal(e.coldGrossProfitPerMonth, 9843.75);
  assert.equal(e.coldGrossProfitPerYear, 118125);
  assert.equal(estimateStakes({ ...STAKE_DEFAULTS, marginPct: 0 }).coldGrossProfitPerMonth, 0);
}

// Blank margin: null, never 0 and never the default.
assert.equal(cleanStakeInputs({ marginPct: "" }).marginPct, null);
assert.equal(cleanStakeInputs({ marginPct: "   " }).marginPct, null);
assert.equal(cleanStakeInputs({ marginPct: "abc" }).marginPct, null);
assert.equal(cleanStakeInputs({}).marginPct, null);

// Clamping: negatives go to the minimum, over-range goes to the maximum.
assert.deepEqual(
  cleanStakeInputs({ jobValue: "-5", leads: "-3", costPerLead: "-1", closeRate: "-0.2", coldPct: "-7", marginPct: "-10" }),
  { jobValue: STAKE_LIMITS.jobValue.min, leads: 0, costPerLead: 0, closeRate: 0, coldPct: 0, marginPct: 0 },
);
assert.deepEqual(
  cleanStakeInputs({ jobValue: "999999", leads: "5000", costPerLead: "9999", closeRate: "150", coldPct: "101", marginPct: "250" }),
  { jobValue: 50000, leads: 1000, costPerLead: 1000, closeRate: 100, coldPct: 100, marginPct: 100 },
);

// Percentages above 100 clamp to 100, so cold leads never exceed the leads bought.
assert.equal(estimateStakes({ leads: 30, coldPct: 250 }).coldLeads, 30);

// NaN, blank and non-numeric input: every field except margin falls back to its default, never a silent 0.
assert.deepEqual(cleanStakeInputs({ jobValue: "abc", leads: NaN, costPerLead: Infinity, closeRate: "x", coldPct: undefined }), STAKE_DEFAULTS);
assert.deepEqual(cleanStakeInputs({ leads: "", closeRate: "", coldPct: "  " }), STAKE_DEFAULTS, "blank fields use the defaults, not 0");
for (const v of Object.values(estimateStakes({ leads: "abc", closeRate: NaN, marginPct: "" }))) {
  assert.ok(v === null || Number.isFinite(v), "no NaN in outputs");
}

// Zero close rate: no sales, so both costs per sale are null, not Infinity or NaN.
{
  const e = estimateStakes({ ...STAKE_DEFAULTS, closeRate: 0 });
  assert.equal(e.coldJobs, 0);
  assert.equal(e.coldRevenuePerYear, 0);
  assert.equal(e.costPerSaleNow, null);
  assert.equal(e.costPerSaleAllWorked, null);
  assert.equal(estimateStakes({ ...STAKE_DEFAULTS, leads: 0 }).costPerSaleAllWorked, null, "no leads, no cost per sale");
}

// Every lead goes cold: no sales now, so the current cost per sale is null.
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, coldPct: 100 }).costPerSaleNow, null);
// Nothing goes cold: both costs per sale match and nothing is spent on cold leads.
{
  const e = estimateStakes({ ...STAKE_DEFAULTS, coldPct: 0 });
  assert.equal(e.coldSpendPerYear, 0);
  assert.equal(e.costPerSaleNow, e.costPerSaleAllWorked);
}

// Rounding: rates keep one decimal; money is shown in whole dollars; counts to one decimal.
assert.equal(cleanStakeInputs({ coldPct: "7.26" }).coldPct, 7.3);
assert.equal(cleanStakeInputs({ closeRate: "5.04" }).closeRate, 5);
assert.equal(cleanStakeInputs({ jobValue: "10756.4", leads: "29.6", costPerLead: "60.5" }).jobValue, 10756);
assert.equal(cleanStakeInputs({ leads: "29.6" }).leads, 30);
assert.equal(formatAudWhole(1200), "A$1,200");
assert.equal(formatAudWhole(821.9178), "A$822");
assert.equal(formatAudWhole(1234.5), "A$1,235");
assert.equal(formatAudWhole(NaN), "A$0");
assert.equal(formatInstalls(1.875), "1.9");
assert.equal(formatInstalls(7.5), "7.5");
assert.equal(formatInstalls(3), "3");
assert.equal(formatInstalls(-0.4), "0", "counts never display as negative");
assert.equal(formatPercent(25), "25%");
assert.equal(formatPercent(7.3), "7.3%");

// Copy: the claims guard passes on the component source and the outcome line is the shared one.
const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../src/components/StakeEstimator.tsx"), "utf8");
const copy = [NO_OUTCOME_LINE, "Simple arithmetic based on your inputs, not a forecast.", getStat("solarquotes-lead").text, getStat("solarquotes-lead").scope];
assert.equal(NO_OUTCOME_LINE, "We do not guarantee more enquiries, more installs or a place in any search or AI answer.");
assert.ok(src.includes("What is the job worth to you?"));
assert.ok(src.includes("Starting value, replace it with your average job."));
assert.ok(src.includes("Starting value, replace it with your own close rate."));
assert.ok(src.includes("Leads that go cold"), "the leak is one input the visitor recognises");
assert.ok(!src.includes("Close rate to test"), "no second close rate to guess");
assert.ok(src.includes('getStat("solarquotes-lead")'));
assert.ok(src.includes("Simple arithmetic based on your inputs, not a forecast."), "one footnote, not a forecast");
assert.ok(src.includes("Default A$60, "), "cost-per-lead hint names the default");
assert.ok(src.includes("StatFigure") === false, "no SolarQuotes StatFigure inside the calculator");
assert.ok(src.includes("What is the job worth to you?"));
assert.deepEqual(findBannedClaims(src + " " + copy.join(" ")), [], "estimator copy passes the claims guard");
assert.ok(!/\bminutes?\b|\bguarantee|\blos(?:e|ing|t)\b|\bmissed\b|costing you|wasting/i.test(src), "no banned words in the component source");
assert.ok(!copy.some((c) => c.includes("!")), "no exclamation marks in the copy");

// Scorecard v2: cost per job won, the leak arithmetic, the optional numbers and the response test.
assert.equal(costPerJobWon(1200, 0), null, "no jobs won: no cost per job");
assert.equal(costPerJobWon(1200, -1), null);
assert.equal(costPerJobWon(Number.NaN, 4), null);
assert.equal(costPerJobWon(1200, 4), 300);

// Full numbers: A$1,800 on 30 leads, 3 won. A$600 per job won; 27 unwon leads costing A$1,620;
// 15,000 x 27 unwon leads x 10% close rate = A$40,500 (arithmetic on their numbers, not a forecast).
assert.deepEqual(scorecardLeak({ avgJobValue: 15000, leadsPerMonth: 30, leadSpendPerMonth: 1800, jobsWonPerMonth: 3 }), {
  leadSpend: 1800,
  costPerJobWon: 600,
  unwonLeads: 27,
  unwonSpend: 1620,
  jobValueAtStake: 40500,
});
assert.deepEqual(scorecardLeak({}), { leadSpend: null, costPerJobWon: null, unwonLeads: null, unwonSpend: null, jobValueAtStake: null });

{
  const bad = (body: Record<string, unknown>): string => {
    const r = validateScorecardNumbers(body);
    return r.ok ? "accepted" : r.error;
  };
  assert.deepEqual(validateScorecardNumbers({ avgJobValue: "", leadsPerMonth: undefined }), { ok: true, value: {} }, "blank is omitted");
  assert.deepEqual(validateScorecardNumbers({ avgJobValue: "A$15,000" }), { ok: true, value: { avgJobValue: 15000 } });
  assert.deepEqual(validateScorecardNumbers({ leadSpendPerMonth: "$1,800", leadsPerMonth: 30 }), { ok: true, value: { leadSpendPerMonth: 1800, leadsPerMonth: 30 } });
  assert.equal(bad({ leadsPerMonth: "1.5" }), 'Please enter a whole number for "New leads a month", or leave it blank.');
  assert.equal(bad({ leadsPerMonth: "-1" }), 'Please enter a whole number for "New leads a month", or leave it blank.');
  assert.equal(bad({ leadsPerMonth: "2001" }), 'Please enter a whole number for "New leads a month", or leave it blank.', "over the maximum");
  assert.equal(bad({ openBatteryQuotes: "2001" }), 'Please enter a whole number for "Open battery quotes due to install after 1 March 2027", or leave it blank.');
}

{
  const now = new Date("2026-12-12T03:00:00Z");
  assert.equal(responseTestConsent({}, now, () => 0), null, "unticked: no consent");
  assert.equal(responseTestConsent({ responseTest: "off" }, now, () => 0), null);
  const one = responseTestConsent({ responseTest: "on" }, now, () => 0);
  assert.ok(one, "ticked: consent recorded");
  assert.equal(one.ResponseTestConsent, true);
  assert.equal(one.ResponseTestConsentAt, now.toISOString());
  assert.equal(one.ResponseTestConsentText, RESPONSE_TEST_LABEL);
  assert.equal(one.ResponseTestAt, "2026-12-13T03:00:00.000Z", "rng 0 is 1 day ahead");
  assert.equal(responseTestConsent({ responseTest: true }, now, () => 1)?.ResponseTestAt, "2026-12-19T03:00:00.000Z", "rng 1 is 7 days ahead");
  assert.equal(responseTestConsent({ responseTest: "1" }, now, () => 0.5)?.ResponseTestAt, "2026-12-16T03:00:00.000Z");
}

assert.equal(
  responseTestMessage("2026-12-12T03:00:00Z"),
  "This is the GrowVera response test you asked for on 12 December 2026. It is not a real job. Please reply as you would to a customer, so we can add your reply time to your Scorecard.",
);

console.log("Stakes test passed.");
