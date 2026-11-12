/**
 * Unit checks for the "What's at stake" estimator maths (lib/stakes.ts) and
 * its copy (CI runs it: npm run stakes:test). Pure functions; no network.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { capacityBand, cleanStakeInputs, estimateStakes, formatAudWhole, formatJobs, jobValueBand, NOT_SURE_NAMED_SHARE, STAKE_DEFAULTS } from "../lib/stakes";
import { CAPACITIES, JOB_VALUES } from "../lib/qualify";
import { findBannedClaims } from "../lib/claims";

// Defaults: 10 jobs x 10% = 1 AI-started job a month at A$800; 20% name you → A$640 named elsewhere.
assert.deepEqual(STAKE_DEFAULTS, { jobValue: 800, jobsPerMonth: 10, aiShare: 10, namedShare: 20 });
assert.equal(NOT_SURE_NAMED_SHARE, 20);
const d = estimateStakes(STAKE_DEFAULTS);
assert.deepEqual(d, { aiJobsPerMonth: 1, aiValuePerMonth: 800, aiValuePerYear: 9600, elsewhereValuePerMonth: 640, elsewhereValuePerYear: 7680 });

// Worked example: 30 jobs, 25% start with AI, A$2,500 a job, named in 40%.
const w = estimateStakes({ jobValue: 2500, jobsPerMonth: 30, aiShare: 25, namedShare: 40 });
assert.equal(w.aiJobsPerMonth, 7.5);
assert.equal(w.aiValuePerMonth, 18750);
assert.equal(w.aiValuePerYear, 225000);
assert.equal(w.elsewhereValuePerMonth, 11250);
assert.equal(w.elsewhereValuePerYear, 135000);

// Edges: 0% AI → nothing at stake; named in 100% → nothing named elsewhere.
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, aiShare: 0 }).aiValuePerYear, 0);
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, namedShare: 100 }).elsewhereValuePerYear, 0);
assert.equal(estimateStakes({ ...STAKE_DEFAULTS, namedShare: 0 }).elsewhereValuePerMonth, 800);

// Untrusted input (strings from inputs, blanks, NaN, out of range) is clamped or defaulted, never NaN.
assert.deepEqual(cleanStakeInputs({ jobValue: "", jobsPerMonth: "abc", aiShare: "150", namedShare: "-5" }), { jobValue: 800, jobsPerMonth: 10, aiShare: 100, namedShare: 0 });
assert.deepEqual(cleanStakeInputs({ jobValue: "5", jobsPerMonth: "1000" }), { jobValue: 100, jobsPerMonth: 100, aiShare: 10, namedShare: 20 });
assert.equal(cleanStakeInputs({ jobValue: Infinity }).jobValue, 800);
for (const v of Object.values(estimateStakes({ jobValue: "x", jobsPerMonth: undefined }))) assert.ok(Number.isFinite(v));

// AUD formatting: whole dollars, always "A$", thousands separators.
assert.equal(formatAudWhole(640), "A$640");
assert.equal(formatAudWhole(7680), "A$7,680");
assert.equal(formatAudWhole(225000), "A$225,000");
assert.equal(formatAudWhole(1234.5), "A$1,235");
assert.equal(formatAudWhole(NaN), "A$0");
assert.equal(formatJobs(1), "1");
assert.equal(formatJobs(7.5), "7.5");
assert.equal(formatJobs(0.333), "0.3");

// Bands map onto the form's step-2 values.
assert.deepEqual([99, 499, 500, 1999, 2000, 10000, 10001].map(jobValueBand), ["under-500", "under-500", "500-2000", "500-2000", "2000-10000", "2000-10000", "over-10000"]);
assert.deepEqual([1, 4, 5, 14, 15, 39, 40, 100].map(capacityBand), ["under-5", "under-5", "5-15", "5-15", "15-40", "15-40", "40+", "40+"]);
const jobValues = new Set<string>(JOB_VALUES.map((o) => o.value));
const capacities = new Set<string>(CAPACITIES.map((o) => o.value));
for (const n of [100, 800, 2500, 20000]) assert.ok(jobValues.has(jobValueBand(n)));
for (const n of [1, 10, 30, 100]) assert.ok(capacities.has(capacityBand(n)));

// Copy: the estimator's own text passes the claims guard and carries the required labels.
const src = readFileSync(join(__dirname, "../components/StakeEstimator.tsx"), "utf8");
assert.ok(src.includes("Illustrative estimate from the numbers you enter. Not a prediction and not a result for your business."));
assert.ok(src.includes("There is no reliable industry figure for this yet"));
assert.deepEqual(findBannedClaims(src), [], "estimator copy passes the claims guard");
const home = readFileSync(join(__dirname, "../app/page.tsx"), "utf8");
assert.ok(home.includes("An example only. It is not a result from your business."), "example card kept");
assert.ok(!/\blosing\b|\blost\b/i.test(src + home), "no loss wording on the estimator or home page");

console.log("Stakes test passed.");
