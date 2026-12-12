/**
 * Pre-send lint for a batch of outreach drafts. Format and rules:
 * ops/drafts/README.md. Logic: src/lib/outreachLint.ts.
 *
 *   npm run outreach:lint -- <folder-or-files...> [--crm] [--today YYYY-MM-DD]
 *
 *   --crm    also check, read-only, that every email recipient has
 *            ConsentMarketing = true in Leads and is not on Suppression
 *            (needs AIRTABLE_API_KEY and AIRTABLE_BASE_ID). Without it the
 *            report warns that consent was not checked.
 *   --today  the date to measure finding and Do-Not-Call wash age from
 *            (default: today in Sydney).
 *
 * Every file named (or found under a folder, recursively; README.md files are
 * skipped) is one batch. Exit 0 = ready to send, 1 = a rule failed, 2 = usage.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isConfigured } from "../src/lib/store";
import { isSuppressed, marketingBlocked } from "../src/lib/clientMail";
import { getClient } from "../src/lib/clients";
import { formatReport, lintBatch, type CrmChecks, type Draft } from "../src/lib/outreachLint";

export const airtableCrm: CrmChecks = {
  configured: isConfigured,
  marketingBlocked,
  isSuppressed,
  async leadEmail(leadId) {
    const row = await getClient(leadId);
    return row ? (row.fields.Email ?? "") : undefined;
  },
};

function collect(path: string, out: string[] = []): string[] {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const name of readdirSync(path).sort()) {
      if (name.startsWith(".") || name === "node_modules") continue;
      const p = join(path, name);
      if (statSync(p).isDirectory()) collect(p, out);
      else if (/\.(md|txt)$/i.test(name) && name.toLowerCase() !== "readme.md") out.push(p);
    }
  } else out.push(path);
  return out;
}

export async function main(argv: string[]): Promise<number> {
  const paths: string[] = [];
  let crm = false;
  let today: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--crm") crm = true;
    else if (a === "--today") today = argv[++i];
    else if (a.startsWith("--today=")) today = a.slice(8);
    else if (a === "--help" || a === "-h") {
      console.log("usage: npm run outreach:lint -- <folder-or-files...> [--crm] [--today YYYY-MM-DD]");
      return 0;
    } else if (a.startsWith("--")) {
      console.error(`unknown option ${a}`);
      return 2;
    } else paths.push(a);
  }
  if (!paths.length) {
    console.error("usage: npm run outreach:lint -- <folder-or-files...> [--crm] [--today YYYY-MM-DD]");
    return 2;
  }
  let files: string[];
  try {
    files = paths.flatMap((p) => collect(p));
  } catch (err) {
    console.error(`cannot read ${err instanceof Error ? err.message : err}`);
    return 2;
  }
  if (!files.length) {
    console.error("no .md or .txt drafts found");
    return 2;
  }
  const drafts: Draft[] = files.map((p) => ({ path: relative(process.cwd(), p) || p, raw: readFileSync(p, "utf8") }));
  try {
    const report = await lintBatch(drafts, { today, crm: crm ? airtableCrm : undefined });
    console.log(formatReport(report));
    return report.ok ? 0 : 1;
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}
