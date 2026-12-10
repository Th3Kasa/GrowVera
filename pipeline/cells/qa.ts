/**
 * Human QA gate for a cell. Michael marks each cell pass or fail; pages carry a
 * DRAFT watermark until it passes. Pages are re-rendered after every change.
 *
 *   npm run cell:qa -- runs/<cellId> --status pass|fail --by Michael --reason "..."
 *   npm run cell:render -- runs/<cellId>    (re-render pages only; see render-cli.ts)
 */
import { parseArgs } from "node:util";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCell, writeJson } from "./cell";
import { ClaimsError, isExpired, writePages, type CellMeta, type Findings } from "./render";

export function applyQa(
  dir: string,
  input: { status: string; by: string; reason?: string; acceptAmbiguous?: boolean },
  now: Date = new Date(),
): { cell: CellMeta; findings: Findings } {
  const { cell, findings } = loadCell(dir);
  if (input.status !== "pass" && input.status !== "fail") throw new Error('--status must be "pass" or "fail"');
  if (!input.by?.trim()) throw new Error("--by is required (who did the QA pass)");
  if (input.status === "fail" && !input.reason?.trim()) throw new Error("--reason is required when marking a cell as fail");
  if (input.status === "pass") {
    if (cell.incomplete) throw new Error(`cannot pass an incomplete cell (${cell.incompleteReason}). Rerun it.`);
    if (isExpired(cell, now)) throw new Error("cannot pass a cell older than 14 days. Rerun it.");
    const amb = findings.prospects.filter((p) => p.ambiguousCount > 0);
    if (amb.length && !input.acceptAmbiguous) {
      throw new Error(
        `${amb.length} prospect(s) have an ambiguous name match (not counted): ${amb.map((p) => `${p.business} [${p.code}]`).join(", ")}. Check findings.json, then pass with --accept-ambiguous to confirm they stay uncounted.`,
      );
    }
    if (amb.length) cell.ambiguousAccepted = true;
  }
  cell.qa = { status: input.status, by: input.by.trim(), at: now.toISOString(), reason: input.reason?.trim() || null };
  writeJson(join(dir, "cell.json"), cell);
  writePages(dir, cell, findings, now);
  return { cell, findings };
}

export function rerender(dir: string, now: Date = new Date()): void {
  const { cell, findings } = loadCell(dir);
  writePages(dir, cell, findings, now);
}

function cli() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { status: { type: "string" }, by: { type: "string" }, reason: { type: "string" }, "accept-ambiguous": { type: "boolean", default: false } },
  });
  const dir = positionals[0];
  if (!dir) throw new Error("give the cell folder, e.g. runs/<cellId>");
  const { cell } = applyQa(dir, { status: values.status ?? "", by: values.by ?? "", reason: values.reason, acceptAmbiguous: values["accept-ambiguous"] });
  console.log(`${cell.cellId}: QA ${cell.qa.status} by ${cell.qa.by} at ${cell.qa.at}. Pages re-rendered.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    cli();
  } catch (err) {
    console.error(err instanceof ClaimsError ? err.message : `Error: ${(err as Error).message}`);
    process.exitCode = 1;
  }
}
