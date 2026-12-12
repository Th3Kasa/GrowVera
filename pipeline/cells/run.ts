/**
 * Cell runner CLI.
 *
 *   npm run cell -- --trade plumber --suburb "Cronulla NSW" \
 *     --questions pipeline/cells/questions/plumber.v1.json --prospects prospects.csv \
 *     [--engines ChatGPT,Perplexity] [--dry-run] [--max-calls N] [--out runs/] [--force]
 *
 * See pipeline/cells/README.md.
 */
import { parseArgs } from "node:util";
import { publicEngines } from "../../src/lib/answerEngines";
import { ALL_ENGINES } from "../aeo/engines";
import { DEFAULT_MAX_COST_USD, planCell, runCell, selectEngines } from "./cell";
import { assignCodes, loadProspects, prospectsForCell } from "./prospects";
import { loadQuestionSet, resolveQuestions } from "./questions";
import { ClaimsError } from "./render";

const USAGE = `Usage: npm run cell -- --trade <trade> --suburb "<Suburb STATE>" --questions <file.json> --prospects <file.csv>
       [--engines ChatGPT,Perplexity] [--dry-run] [--max-calls N] [--out runs/] [--force]`;

async function main() {
  const { values } = parseArgs({
    options: {
      trade: { type: "string" },
      suburb: { type: "string" },
      questions: { type: "string" },
      prospects: { type: "string" },
      engines: { type: "string" },
      "dry-run": { type: "boolean", default: false },
      "max-calls": { type: "string" },
      out: { type: "string", default: "runs" },
      force: { type: "boolean", default: false },
    },
  });
  for (const req of ["trade", "suburb", "questions", "prospects"] as const) {
    if (!values[req]) throw new Error(`missing --${req}\n${USAGE}`);
  }
  const trade = values.trade as string;
  const suburb = values.suburb as string;
  const maxCalls = values["max-calls"] === undefined ? undefined : Number(values["max-calls"]);
  if (maxCalls !== undefined && (!Number.isInteger(maxCalls) || maxCalls < 1)) throw new Error("--max-calls must be a positive whole number");
  const maxCostEnv = Number(process.env.CELL_MAX_COST_USD);
  const maxCostUsd = Number.isFinite(maxCostEnv) && maxCostEnv > 0 ? maxCostEnv : DEFAULT_MAX_COST_USD;

  const set = loadQuestionSet(values.questions as string);
  const questions = resolveQuestions(set, suburb);
  const prospects = assignCodes(trade, suburb, prospectsForCell(loadProspects(values.prospects as string), trade, suburb));
  if (!prospects.length) throw new Error(`no rows for ${trade} x ${suburb} in ${values.prospects}`);
  const requested = values.engines ? values.engines.split(",").map((s) => s.trim()).filter(Boolean) : undefined;

  if (values["dry-run"]) {
    // No network calls. Problems a real run would hit are reported, not hidden.
    const problems: string[] = [];
    const shown = publicEngines().map((l) => l.toLowerCase());
    let engines = ALL_ENGINES.filter((e) => (requested ? requested.some((r) => r.toLowerCase() === e.label.toLowerCase()) : shown.includes(e.label.toLowerCase())));
    try {
      engines = selectEngines({ requested });
    } catch (err) {
      problems.push((err as Error).message);
    }
    const plan = planCell(questions, engines, maxCalls);
    console.log(`DRY RUN: nothing was sent.\nCell: ${trade} x ${suburb}   question set ${set.version}${set.status ? ` (${set.status})` : ""}`);
    console.log(`Prospects: ${prospects.length}`);
    prospects.forEach((p) => console.log(`  ${p.code}  ${p.business}`));
    console.log(`Engines: ${plan.engines.map((e) => `${e.label} (model ${e.model}, ~$${e.costPerQuery}/query)`).join(", ") || "none"}`);
    console.log(`Questions: ${questions.length}`);
    questions.forEach((q, i) => console.log(`  ${i + 1}. ${q}`));
    console.log(`Calls: ${plan.callsToMake} (planned ${plan.plannedCalls}, cap ${plan.maxCalls})`);
    console.log(`Estimated cost: $${plan.estimatedCostUsd.toFixed(2)} (cap $${maxCostUsd.toFixed(2)})`);
    if (plan.estimatedCostUsd > maxCostUsd) problems.push(`estimated cost is over the cap $${maxCostUsd.toFixed(2)}`);
    if (problems.length) {
      console.log(`A real run would be REFUSED:\n  ${problems.join("\n  ")}`);
      process.exitCode = 1;
    }
    return;
  }

  const engines = selectEngines({ requested });
  const result = await runCell({
    trade,
    suburb,
    questionSet: set,
    questionsFile: values.questions as string,
    prospects,
    engines,
    outDir: values.out as string,
    maxCalls,
    maxCostUsd,
    force: values.force,
    log: (l) => console.log(l),
  });
  const { cell, findings } = result;
  console.log(`\nCell ${cell.cellId}: ${cell.completedCalls} of ${cell.plannedCalls} planned answers${cell.incomplete ? " (INCOMPLETE: " + cell.incompleteReason + ")" : ""}`);
  for (const p of findings.prospects) console.log(`  ${p.code}  ${p.business}: named in ${p.namedCount} of ${p.answersTotal}${p.ambiguousCount ? ` (${p.ambiguousCount} ambiguous, not counted)` : ""}`);
  console.log(`Stored in ${result.dir}. QA is pending: npm run cell:qa -- ${result.dir} --status pass --by <name>`);
  if (cell.incomplete) process.exitCode = 2;
}

main().catch((err) => {
  console.error(err instanceof ClaimsError ? err.message : `Error: ${(err as Error).message}`);
  process.exitCode = 1;
});
