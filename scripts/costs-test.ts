/** npm run costs:test: the running-cost maths in lib/costs.ts. */
import assert from "node:assert/strict";
import { COSTS, USD_TO_AUD, costLine, monthlyAud, runningCost, type CostLine } from "../src/lib/costs";

const base: Omit<CostLine, "cadence" | "amount" | "currency"> = { id: "t", name: "t", role: "t", status: "active", source: "test", checkedOn: "2026-12-11" };

assert.equal(monthlyAud({ ...base, cadence: "monthly", amount: 10, currency: "AUD" }), 10);
assert.equal(monthlyAud({ ...base, cadence: "monthly", amount: 10, currency: "USD" }), Math.round(10 * USD_TO_AUD * 100) / 100);
assert.equal(monthlyAud({ ...base, cadence: "annual", amount: 24, currency: "AUD" }), 2);
assert.equal(monthlyAud({ ...base, cadence: "monthly", amount: null, currency: "AUD" }), null, "unconfirmed stays null");

const perUnit: CostLine = { ...base, id: "u", cadence: "per_unit", amount: 0.035, currency: "USD", unit: "search", freePerMonth: 1000 };
assert.equal(monthlyAud(perUnit, { units: { u: 900 } }), 0, "inside the free allowance costs nothing");
assert.equal(monthlyAud(perUnit, { units: { u: 1100 } }), Math.round(100 * 0.035 * USD_TO_AUD * 100) / 100);

const pct: CostLine = { ...base, cadence: "percent", amount: 1.7, currency: "AUD", fixedFeeAud: 0.3 };
assert.equal(monthlyAud(pct, { paymentsAud: 2450, paymentCount: 1 }), 41.95);

const ledger: CostLine[] = [
  { ...base, id: "a", cadence: "monthly", amount: 5, currency: "AUD" },
  { ...base, id: "b", cadence: "monthly", amount: null, currency: "AUD" },
  { ...base, id: "c", status: "planned", cadence: "monthly", amount: 7, currency: "AUD" },
];
const now = runningCost({}, ["active"], ledger);
assert.equal(now.totalAud, 5);
assert.deepEqual(now.unconfirmed, ["b"]);
assert.equal(runningCost({}, ["active", "planned"], ledger).totalAud, 12);

// The real ledger: unique ids, valid dates, every confirmed line has a source.
const ids = new Set<string>();
for (const c of COSTS) {
  assert.ok(!ids.has(c.id), `duplicate cost id ${c.id}`);
  ids.add(c.id);
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(c.checkedOn) && !Number.isNaN(Date.parse(c.checkedOn)), `${c.id}: checkedOn must be YYYY-MM-DD`);
  assert.ok(c.source.length > 3, `${c.id}: needs a source`);
  if (c.cadence === "per_unit") assert.ok(c.unit, `${c.id}: per_unit needs a unit`);
}
assert.match(costLine(), /^Running cost: A\$\d+\.\d{2} a month known today/);

console.log("costs tests: ok");
