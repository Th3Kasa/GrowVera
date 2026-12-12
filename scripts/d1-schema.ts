/**
 * Writes migrations/0001_crm.sql from src/lib/schema.ts (docs/hosting/d1-plan.md).
 * `npm run d1:test` fails if the committed file drifts from the schema.
 *
 *   npm run d1:schema
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { schemaSql } from "../src/lib/d1";

export const MIGRATION = join(dirname(fileURLToPath(import.meta.url)), "../migrations/0001_crm.sql");

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(MIGRATION, schemaSql());
  console.log(`wrote ${MIGRATION}`);
}
