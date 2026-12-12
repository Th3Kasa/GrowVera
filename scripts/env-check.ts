/**
 * Drift guard for src/lib/envSpec.ts (CI runs it: npm run env:check).
 *
 * Fails when:
 *  - code under src/app/ src/lib/ pipeline/ scripts/ src/components/ (plus src/proxy.ts and
 *    next.config.ts) reads process.env.NAME or process.env["NAME"] and NAME is
 *    not in the curated list;
 *  - a workflow passes secrets.NAME / vars.NAME that is missing from the list
 *    or filed under the wrong place (secret vs variable);
 *  - a listed variable is no longer referenced anywhere (stale entry).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ENV_BY_NAME, ENV_SPEC } from "../src/lib/envSpec";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIRS = ["src/app", "src/lib", "pipeline", "scripts", "src/components"];
const FILES = ["src/proxy.ts", "next.config.ts", "vite.config.ts", "cloudflare.config.ts"];
const EXT = /\.(ts|tsx|mjs|js)$/;
const SELF = new Set(["src/lib/envSpec.ts", "scripts/env-check.ts"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.test(name)) out.push(p);
  }
  return out;
}

const sources = [...DIRS.flatMap((d) => walk(join(ROOT, d))), ...FILES.map((f) => join(ROOT, f))].filter((p) => !SELF.has(relative(ROOT, p)));
const problems: string[] = [];
const referenced = new Set<string>();
const text = new Map(sources.map((p) => [relative(ROOT, p), readFileSync(p, "utf8")]));

for (const [file, src] of text) {
  for (const m of src.matchAll(/process\.env(?:\.([A-Z][A-Z0-9_]*)|\[\s*["'`]([A-Z][A-Z0-9_]*)["'`]\s*\])/g)) {
    const name = (m[1] ?? m[2]) as string;
    referenced.add(name);
    if (!ENV_BY_NAME.has(name)) problems.push(`${file} reads process.env.${name}, which is not in src/lib/envSpec.ts`);
  }
}

// Workflows: every secrets.X / vars.X must be listed under the matching place.
const wfDir = join(ROOT, ".github/workflows");
for (const name of readdirSync(wfDir).filter((n) => /\.ya?ml$/.test(n))) {
  const src = readFileSync(join(wfDir, name), "utf8");
  for (const m of src.matchAll(/\b(secrets|vars)\.([A-Z][A-Z0-9_]*)/g)) {
    const [, kind, varName] = m;
    if (varName === "GITHUB_TOKEN") continue;
    referenced.add(varName);
    const spec = ENV_BY_NAME.get(varName);
    const place = kind === "secrets" ? "gh-secret" : "gh-variable";
    if (!spec) problems.push(`.github/workflows/${name} uses ${kind}.${varName}, which is not in src/lib/envSpec.ts`);
    else if (!spec.places.includes(place)) problems.push(`.github/workflows/${name} uses ${kind}.${varName}, but src/lib/envSpec.ts does not list ${varName} as ${place}`);
  }
}

// Stale entries: a listed name that nothing mentions (dynamic names are exempt).
const everything = [...text.values()].join("\n");
for (const spec of ENV_SPEC) {
  if (spec.dynamic || referenced.has(spec.name)) continue;
  if (!new RegExp(`\\b${spec.name}\\b`).test(everything)) problems.push(`src/lib/envSpec.ts lists ${spec.name}, but nothing in the code or workflows references it`);
}

if (problems.length) {
  console.error("env check failed:\n" + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`env check passed (${ENV_SPEC.length} variables listed, ${referenced.size} referenced in ${text.size} files)`);
