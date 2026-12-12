/**
 * npm run costs                      what GrowVera costs a month today, in AUD
 * npm run costs -- --planned         include what outreach needs before it is switched on
 * npm run costs -- --all             include parked lines too
 * npm run costs -- --use places-api=300 --use composio=500 --payments 2450 --payment-count 1
 *                                    add this month's usage (per-unit lines and Stripe fees)
 * npm run costs -- --stale 90        list prices not re-checked in 90 days (exit 1 if any)
 *
 * The ledger is lib/costs.ts. Edit it there.
 */
import { COSTS, FX_CHECKED_ON, USD_TO_AUD, formatAudCents, monthlyAud, runningCost, type CostStatus, type Usage } from "../src/lib/costs";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const value = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const usage: Usage = { units: {} };
args.forEach((a, i) => {
  if (a !== "--use") return;
  const [id, n] = String(args[i + 1] ?? "").split("=");
  if (!COSTS.some((c) => c.id === id) || !Number.isFinite(Number(n))) throw new Error(`--use needs <cost id>=<number>, got "${args[i + 1]}"`);
  usage.units![id] = Number(n);
});
if (value("payments")) usage.paymentsAud = Number(value("payments"));
if (value("payment-count")) usage.paymentCount = Number(value("payment-count"));

const stale = value("stale");
if (stale) {
  const days = Number(stale);
  const cutoff = Date.now() - days * 86_400_000;
  const old = COSTS.filter((c) => c.status !== "parked" && Date.parse(c.checkedOn) < cutoff);
  for (const c of old) console.log(`stale: ${c.id} (checked ${c.checkedOn}): ${c.source}`);
  if (Date.parse(FX_CHECKED_ON) < cutoff) console.log(`stale: USD_TO_AUD (checked ${FX_CHECKED_ON})`);
  console.log(old.length ? `${old.length} prices to re-check` : `All prices checked in the last ${days} days`);
  process.exit(old.length ? 1 : 0);
}

const statuses: CostStatus[] = flag("all") ? ["active", "planned", "parked"] : flag("planned") ? ["active", "planned"] : ["active"];
const result = runningCost(usage, statuses);

const pad = (s: string, n: number) => (s.length >= n ? s.slice(0, n - 1) + "…" : s.padEnd(n));
console.log(`GrowVera running cost (AUD a month), US$1 = A$${USD_TO_AUD} (checked ${FX_CHECKED_ON})\n`);
console.log(`${pad("Item", 52)}${pad("Status", 9)}${"A$/month".padStart(10)}  Price basis`);
for (const line of COSTS.filter((c) => statuses.includes(c.status))) {
  const m = monthlyAud(line, usage);
  const basis =
    line.amount === null
      ? "owner to confirm"
      : line.cadence === "per_unit"
        ? `${line.currency === "USD" ? "US$" : "A$"}${line.amount} per ${line.unit}${line.freePerMonth ? `, ${line.freePerMonth} free a month` : ""}`
        : line.cadence === "percent"
          ? `${line.amount}% + A$${line.fixedFeeAud ?? 0} per payment`
          : `${line.currency === "USD" ? "US$" : "A$"}${line.amount} ${line.cadence}`;
  console.log(`${pad(line.name, 52)}${pad(line.status, 9)}${(m === null ? "?" : m.toFixed(2)).padStart(10)}  ${basis}`);
}
console.log(`\nKnown total: ${formatAudCents(result.totalAud)} a month`);
if (result.unconfirmed.length) console.log(`Not in the total (price unconfirmed): ${result.unconfirmed.join(", ")}. Add them in lib/costs.ts.`);
