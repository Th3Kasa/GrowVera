/**
 * One-off audit to a local HTML file. Nothing is stored or emailed.
 *
 *   npm run aeo -- --name "Acme Plumbing" --suburb "Cronulla NSW" --trade Plumber \
 *                  --website acmeplumbing.com.au --tier mini
 *
 * Add --simulate to run offline with the fake engine.
 */
import "../env";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OUTPUT_DIR } from "../config";
import { runAudit } from "./audit";
import { renderReport } from "./report";
import type { AuditTier } from "./types";

function arg(name: string, def = ""): string {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : def;
}

async function main() {
  const business = arg("name");
  if (!business) {
    console.error('Usage: npm run aeo -- --name "Business" --suburb "Suburb NSW" --trade Plumber [--website url] [--phone "02 9123 4567"] [--tier mini|full] [--simulate]');
    process.exitCode = 1;
    return;
  }
  const tier = (arg("tier", "mini") as AuditTier) === "full" ? "full" : "mini";
  const result = await runAudit(
    { leadId: "local", business, suburb: arg("suburb", "Sydney NSW"), trade: arg("trade", "Plumber"), website: arg("website") || null, phone: arg("phone") || undefined },
    tier,
    { simulate: process.argv.includes("--simulate"), log: console.log },
  );
  const dir = path.join(OUTPUT_DIR, "reports");
  mkdirSync(dir, { recursive: true });
  const slug = business.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const file = path.join(dir, `${slug}-${tier}.html`);
  writeFileSync(file, renderReport(result));
  writeFileSync(file.replace(/\.html$/, ".json"), JSON.stringify(result, null, 2));
  console.log(`\n${result.summary}\nReport: ${file}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
