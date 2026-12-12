/**
 * Applies migrations/*.sql to the growvera-crm D1 database over the REST API,
 * in order, once each (recorded in d1_migrations). Additive migrations only.
 *
 *   CLOUDFLARE_ACCOUNT_ID=… D1_DATABASE_ID=… CLOUDFLARE_D1_TOKEN=… npm run d1:migrate
 *   npm run d1:migrate -- --status    # list applied / pending, change nothing
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { restD1, type D1Like } from "../src/lib/d1";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../migrations");

/** Split a migration into statements: no triggers or string literals with ';' in this schema. */
export function statements(sql: string): string[] {
  return sql
    .split("\n")
    .filter((l) => !l.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function migrate(db: D1Like, opts: { statusOnly?: boolean; log?: (s: string) => void } = {}): Promise<string[]> {
  const log = opts.log ?? console.log;
  await db.prepare(`CREATE TABLE IF NOT EXISTS "d1_migrations" ("name" TEXT PRIMARY KEY, "appliedAt" TEXT NOT NULL)`).run();
  const done = new Set((await db.prepare(`SELECT "name" FROM "d1_migrations"`).all<{ name: string }>()).results.map((r) => r.name));
  const files = readdirSync(DIR).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();
  const applied: string[] = [];
  for (const file of files) {
    if (done.has(file)) {
      log(`  applied  ${file}`);
      continue;
    }
    if (opts.statusOnly) {
      log(`  pending  ${file}`);
      continue;
    }
    for (const s of statements(readFileSync(join(DIR, file), "utf8"))) await db.prepare(s).run();
    await db.prepare(`INSERT INTO "d1_migrations" ("name", "appliedAt") VALUES (?, ?)`).bind(file, new Date().toISOString()).run();
    log(`  APPLIED  ${file}`);
    applied.push(file);
  }
  return applied;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.D1_DATABASE_ID;
  const token = process.env.CLOUDFLARE_D1_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !databaseId || !token) {
    console.error("Set CLOUDFLARE_ACCOUNT_ID, D1_DATABASE_ID and CLOUDFLARE_D1_TOKEN (or CLOUDFLARE_API_TOKEN).");
    process.exit(2);
  }
  migrate(restD1({ accountId, databaseId, token }), { statusOnly: process.argv.includes("--status") }).catch((err) => {
    console.error("migrate failed:", (err as Error).message);
    process.exit(1);
  });
}
