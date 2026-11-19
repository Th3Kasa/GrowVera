/**
 * Unit checks for the "What could more work be worth?" estimator maths
 * (lib/stakes.ts) and its copy (CI runs it: npm run stakes:test). Pure
 * functions; no network.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { capacityBand, cleanStakeInputs, estimateStakes, formatAudWhole, formatMoreJobs, jobValueBand, STAKE_DEFAULTS, STAKE_LIMITS, stakeSentences } from "../lib/stakes";
import { CAPACITIES, JOB_VALUES } from "../lib/qualify";
import { findBannedClaims } from "../lib/claims";

// Defaults: room for 4 more jobs at A$800 = A$3,200 a month, A$38,400 a year; 1 in 10 → A$320.
assert.deepEqual(STAKE_DEFAULTS, { jobValue: 800, moreJobs: 4, aiInTen: 1 });
assert.deepEqual(STAKE_LIMITS.jobValue, { min: 100, max: 20000, step: 50 });
assert.deepEqual([STAKE_LIMITS.moreJobs.min, STAKE_LIMITS.moreJobs.max], [1, 40]);
assert.deepEqual([STAKE_LIMITS.aiInTen.min, STAKE_LIMITS.aiInTen.max], [0, 10]);
assert.deepEqual(estimateStakes(STAKE_DEFAULTS), { valuePerMonth: 3200, valuePerYear: 38400, aiValuePerMonth: 320 });
assert.deepEqual(stakeSentences(STAKE_DEFAULTS), {
  headline: "4 more jobs a month would be worth about A$3,200 a month (A$38,400 a year).",
  aiLine: "At your guess, about 1 in 10 new customers start by asking an AI assistant, so roughly A$320 a month of that extra work would come from customers who asked one first.",
});

// Worked example: A$2,500 a job, room for 6 more, 3 in 10 → A$15,000 a month, A$180,000 a year, A$4,500.
assert.deepEqual(estimateStakes({ jobValue: 2500, moreJobs: 6, aiInTen: 3 }), { valuePerMonth: 15000, valuePerYear: 180000, aiValuePerMonth: 4500 });

// k = 0: no AI figure at all, and the line says so plainly.
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, aiInTen: 0 }).aiValuePerMonth, 0);
const none = stakeSentences({ ...STAKE_DEFAULTS, aiInTen: 0 });
assert.equal(none.aiLine, "At your guess, none of your new customers start with an AI assistant.");
assert.ok(!/A\$/.test(none.aiLine), "k = 0 omits the AI dollar figure");

// k = 10 and the largest inputs.
assert.deepEqual(estimateStakes({ jobValue: 20000, moreJobs: 40, aiInTen: 10 }), { valuePerMonth: 800000, valuePerYear: 9600000, aiValuePerMonth: 800000 });
assert.equal(stakeSentences({ jobValue: 20000, moreJobs: 40, aiInTen: 10 }).headline, "40 more jobs a month would be worth about A$800,000 a month (A$9,600,000 a year).");

// One job reads "1 more job", never "1 more jobs".
assert.equal(stakeSentences({ ...STAKE_DEFAULTS, moreJobs: 1 }).headline, "1 more job a month would be worth about A$800 a month (A$9,600 a year).");

// Untrusted input (strings from inputs, blanks, NaN, out of range, fractions) is clamped, rounded or defaulted, never NaN.
assert.deepEqual(cleanStakeInputs({ jobValue: "", moreJobs: "", aiInTen: "" }), STAKE_DEFAULTS, "blank inputs use the defaults");
assert.deepEqual(cleanStakeInputs({}), STAKE_DEFAULTS);
assert.deepEqual(cleanStakeInputs({ jobValue: "abc", moreJobs: "150", aiInTen: "-5" }), { jobValue: 800, moreJobs: 40, aiInTen: 0 });
assert.deepEqual(cleanStakeInputs({ jobValue: "5", moreJobs: "0" }), { jobValue: 100, moreJobs: 1, aiInTen: 1 });
assert.deepEqual(cleanStakeInputs({ jobValue: "999999", aiInTen: "11" }), { jobValue: 20000, moreJobs: 4, aiInTen: 10 });
assert.deepEqual(cleanStakeInputs({ jobValue: "850.6", moreJobs: "2.5", aiInTen: "1.4" }), { jobValue: 851, moreJobs: 3, aiInTen: 1 }, "whole numbers only");
assert.equal(cleanStakeInputs({ jobValue: Infinity }).jobValue, 800);
for (const v of Object.values(estimateStakes({ jobValue: "x", moreJobs: undefined }))) assert.ok(Number.isInteger(v));
// Any whole-dollar job value with an odd tenth still prints whole dollars.
assert.equal(estimateStakes({ jobValue: 855, moreJobs: 1, aiInTen: 1 }).aiValuePerMonth, 86);

// AUD formatting: whole dollars, always "A$", thousands separators. Jobs are always whole.
assert.equal(formatAudWhole(320), "A$320");
assert.equal(formatAudWhole(38400), "A$38,400");
assert.equal(formatAudWhole(1234.5), "A$1,235");
assert.equal(formatAudWhole(NaN), "A$0");
assert.equal(formatMoreJobs(1), "1 more job");
assert.equal(formatMoreJobs(4), "4 more jobs");
assert.equal(formatMoreJobs(2.6), "3 more jobs");
for (let k = 0; k <= 10; k++) for (const n of [1, 3, 7, 40]) {
  const s = stakeSentences({ jobValue: 855, moreJobs: n, aiInTen: k });
  assert.ok(!/\d\.\d/.test(s.headline + s.aiLine), "no fractional jobs or cents in the copy");
}

// Bands map onto the form's step-2 values (capacity: under 5, 5–15, 15–40, 40+).
assert.deepEqual([99, 499, 500, 1999, 2000, 10000, 10001].map(jobValueBand), ["under-500", "under-500", "500-2000", "500-2000", "2000-10000", "2000-10000", "over-10000"]);
assert.deepEqual([1, 4, 5, 14, 15, 39, 40].map(capacityBand), ["under-5", "under-5", "5-15", "5-15", "15-40", "15-40", "40+"]);
const jobValues = new Set<string>(JOB_VALUES.map((o) => o.value));
const capacities = new Set<string>(CAPACITIES.map((o) => o.value));
for (const n of [100, 800, 2500, 20000]) assert.ok(jobValues.has(jobValueBand(n)));
for (const n of [1, 4, 10, 30, 40]) assert.ok(capacities.has(capacityBand(n)));

// Copy: the estimator's own text and sentences pass the claims guard and carry the required labels.
const src = readFileSync(join(__dirname, "../components/StakeEstimator.tsx"), "utf8");
assert.ok(src.includes("Illustrative estimate from the numbers you enter. Not a prediction and not a result for your business."));
assert.ok(src.includes("What&apos;s a typical job worth to you?"));
assert.ok(src.includes("How many more jobs a month could you take on?"));
assert.ok(src.includes("Out of every 10 new customers, how many do you think ask an AI assistant first?"));
assert.ok(src.includes("Your guess. There&apos;s no reliable figure for this yet."));
assert.ok(src.includes("The free check records whether AI assistants name your business. With Top 3 Work you pay only once you&apos;re in the first 3 names."));
assert.ok(src.includes("Use these numbers in my request"));
const sentences = [STAKE_DEFAULTS, { ...STAKE_DEFAULTS, aiInTen: 0 }, { ...STAKE_DEFAULTS, moreJobs: 1 }].flatMap((i) => Object.values(stakeSentences(i)));
assert.deepEqual(findBannedClaims(src + " " + sentences.join(" ")), [], "estimator copy passes the claims guard");
const home = readFileSync(join(__dirname, "../app/page.tsx"), "utf8") + readFileSync(join(__dirname, "../components/home/HomeView.tsx"), "utf8");
assert.ok(home.includes("What could more work be worth to you?"), "section heading");
assert.ok(home.includes("The figure is illustrative, not a prediction."), "estimator caveat kept");
assert.ok(!/\blosing\b|\blost\b/i.test(src + home + sentences.join(" ")), "no loss wording on the estimator or home page");

console.log("Stakes test passed.");
