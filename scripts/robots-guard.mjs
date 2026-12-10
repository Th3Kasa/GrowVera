/**
 * Pre-upload guard for Worker deploys: the build's indexing must match the
 * deploy it is for. Prerendered pages bake DEPLOY_ENV in at build time, so a
 * production build made without DEPLOY_ENV=production would ship the whole
 * live site noindex (and a preview built as production would be indexable).
 *
 *   node scripts/robots-guard.mjs production   # after DEPLOY_ENV=production vite build
 *   node scripts/robots-guard.mjs preview      # after DEPLOY_ENV=preview vite build
 *
 * Checks the Worker name, its DEPLOY_ENV binding and every prerendered public page (a
 * page with a canonical link), home included. Exits 1 before anything uploads.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const mode = process.argv[2];
if (mode !== "production" && mode !== "preview") {
  console.error("usage: node scripts/robots-guard.mjs production|preview");
  process.exit(2);
}
const OUT = process.argv[3] || ".cloudflare/output/v1/workers/default";
const want = mode === "production" ? "index, follow" : "noindex, nofollow";
const problems = [];

const configFile = join(OUT, "worker.config.json");
if (!existsSync(configFile)) {
  console.error(`robots guard: no build output at ${OUT}; build first.`);
  process.exit(1);
}
const config = JSON.parse(readFileSync(configFile, "utf8"));
const binding = config.env?.DEPLOY_ENV?.value;
if (binding !== mode) problems.push(`Worker binding DEPLOY_ENV is ${JSON.stringify(binding)}, expected "${mode}"`);
// Preview and production are separate Workers (cloudflare.config.ts).
const wantName = mode === "production" ? "growvera" : "growvera-preview";
if (config.name !== wantName) problems.push(`Worker name is ${JSON.stringify(config.name)}, expected "${wantName}" for a ${mode} deploy`);
// Production must not also be served on workers.dev or version preview URLs (a second indexable copy with live keys).
if (mode === "production" && (config.workersDev !== false || config.previewUrls !== false)) problems.push(`production Worker must have workersDev and previewUrls false (got ${config.workersDev}, ${config.previewUrls})`);

const cacheDir = join(OUT, "assets/_vinext/static-cache");
const pages = existsSync(cacheDir) ? readdirSync(cacheDir).filter((f) => f.endsWith(".html")) : [];
let publicPages = 0;
let home = false;
for (const f of pages) {
  const html = readFileSync(join(cacheDir, f), "utf8");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) continue; // admin, 404 and other private pages carry their own noindex
  publicPages++;
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? "(none)";
  const path = new URL(canonical).pathname;
  if (path === "/" || path === "") home = true;
  if (robots !== want) problems.push(`${path}: robots "${robots}", expected "${want}"`);
}
if (!home) problems.push("prerendered home page not found in the build output");
if (publicPages < 5) problems.push(`only ${publicPages} prerendered public pages found; expected the full static set`);

if (problems.length) {
  console.error(`robots guard FAILED for a ${mode} deploy; nothing was uploaded:\n  - ${problems.join("\n  - ")}`);
  console.error(mode === "production" ? "Rebuild with DEPLOY_ENV=production." : "Rebuild with DEPLOY_ENV=preview.");
  process.exit(1);
}
console.log(`robots guard passed: ${mode} build for Worker "${config.name}", DEPLOY_ENV binding "${binding}", ${publicPages} prerendered public pages all "${want}".`);
