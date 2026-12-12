/**
 * One-off copy of the CRM from Airtable to D1 (docs/hosting/d1-plan.md §4).
 * The OWNER runs this on their own machine. Never in CI, never committed output:
 * the repository is public and these rows are real people's details.
 *
 *   export AIRTABLE_API_KEY=… AIRTABLE_BASE_ID=…
 *   export CLOUDFLARE_ACCOUNT_ID=… D1_DATABASE_ID=… CLOUDFLARE_D1_TOKEN=…
 *   npm run d1:import -- --dry-run           # counts only, writes nothing
 *   npm run d1:import                        # copy every table (re-runnable)
 *   npm run d1:import -- --dump ~/gv-backup  # also save JSON, outside the repo only
 *
 * Rows keep their Airtable record ids and are upserted, so running it again
 * later catches up instead of duplicating. Ends with a per-table count check.
 */
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as airtable from "../src/lib/airtable";
import { d1Upsert, restD1, type D1Like, type StoreRecord } from "../src/lib/d1";
import { SCHEMA } from "../src/lib/schema";

const REPO = realpathSync(join(dirname(fileURLToPath(import.meta.url)), ".."));

/** Refuse a dump directory inside the repository (a public repo must never get CRM rows). */
export function safeDumpDir(dir: string): string {
  const abs = resolve(dir);
  let real = abs;
  try {
    real = realpathSync(abs);
  } catch {
    // Not created yet: judge by the resolved path.
  }
  if (real === REPO || real.startsWith(REPO + sep) || abs === REPO || abs.startsWith(REPO + sep)) {
    throw new Error(`--dump must be outside the repository (${REPO}); CRM rows must never be committed`);
  }
  return abs;
}

export interface ImportDeps {
  list: (airtableTable: string) => Promise<StoreRecord[]>;
  db: D1Like;
  log?: (s: string) => void;
}

/** Copy every SCHEMA table. Returns per-table counts; `mismatch` lists tables whose D1 count differs. */
export async function importAll(deps: ImportDeps, opts: { dryRun?: boolean; dumpDir?: string } = {}) {
  const log = deps.log ?? console.log;
  const counts: { table: string; airtable: number; d1: number }[] = [];
  for (const t of SCHEMA) {
    const airtableName = airtable.AIRTABLE.tables[t.key]();
    const rows = await deps.list(airtableName);
    if (opts.dumpDir) {
      mkdirSync(opts.dumpDir, { recursive: true, mode: 0o700 });
      writeFileSync(join(opts.dumpDir, `${t.defaultName}.json`), JSON.stringify(rows, null, 1), { mode: 0o600 });
    }
    if (!opts.dryRun) await d1Upsert(deps.db, t.defaultName, rows);
    const ids = new Set(rows.map((r) => r.id));
    let inD1 = 0;
    if (!opts.dryRun) {
      const { results } = await deps.db.prepare(`SELECT "id" FROM "${t.defaultName}"`).all<{ id: string }>();
      inD1 = results.filter((r) => ids.has(r.id)).length;
    }
    counts.push({ table: t.defaultName, airtable: rows.length, d1: inD1 });
    log(`  ${t.defaultName.padEnd(13)} Airtable ${String(rows.length).padStart(5)}${opts.dryRun ? "" : `   in D1 ${String(inD1).padStart(5)}`}`);
  }
  const mismatch = opts.dryRun ? [] : counts.filter((c) => c.airtable !== c.d1).map((c) => c.table);
  return { counts, mismatch };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const dryRun = argv.includes("--dry-run");
  const dumpIdx = argv.indexOf("--dump");
  const need = ["AIRTABLE_API_KEY", "AIRTABLE_BASE_ID", ...(dryRun ? [] : ["CLOUDFLARE_ACCOUNT_ID", "D1_DATABASE_ID"])];
  const missing = need.filter((k) => !process.env[k]);
  const token = process.env.CLOUDFLARE_D1_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
  if (missing.length || (!dryRun && !token)) {
    console.error(`Missing: ${[...missing, ...(!dryRun && !token ? ["CLOUDFLARE_D1_TOKEN"] : [])].join(", ")}`);
    process.exit(2);
  }
  (async () => {
    const dumpDir = dumpIdx >= 0 ? safeDumpDir(argv[dumpIdx + 1] ?? "") : undefined;
    const db = dryRun ? (null as unknown as D1Like) : restD1({ accountId: process.env.CLOUDFLARE_ACCOUNT_ID!, databaseId: process.env.D1_DATABASE_ID!, token: token! });
    console.log(dryRun ? "Dry run: counting Airtable rows, writing nothing." : "Copying Airtable → D1 (upsert by record id):");
    const { mismatch } = await importAll({ list: (t) => airtable.listRecords(t), db }, { dryRun, dumpDir });
    if (mismatch.length) {
      console.error(`\nCount mismatch in: ${mismatch.join(", ")}. Re-run; if it persists, do not switch CRM_BACKEND.`);
      process.exit(1);
    }
    console.log(dryRun ? "\nDry run done." : "\nAll tables match. Safe to switch CRM_BACKEND=d1 (docs/hosting/d1-plan.md §7).");
  })().catch((err) => {
    console.error("import failed:", (err as Error).message);
    process.exit(1);
  });
}
