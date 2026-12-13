/**
 * Aggregate study of installer websites (docs/growth/PLAN.md, step B4).
 *
 * Counts come ONLY from the stored `site` findings of leads whose site.status
 * is "own". Nothing here carries a name, domain, prospect code, placeId or
 * lead id: assertAnonymous refuses the study if one does.
 *
 * A study is unpublished until the owner sets `approved: true`, `approvedBy`
 * and `approvedAt` by hand in src/content/studies/<slug>.json (see its README).
 *
 *   npx tsx pipeline/leadgen/study.ts --slug solar-western-sydney-2026 \
 *     --title "Solar installer websites in Western Sydney" --trade solar --area "Western Sydney"
 *
 * Run on the first 100 own sites, with the mini-check results from the lead store (optional):
 *   npx tsx pipeline/leadgen/study.ts --slug sydney-installers-on-a-phone --title "..." --trade both --area "Sydney" --limit 100 --from-store
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { findBannedClaims, formatClaimHits } from "../../src/lib/claims";
import { latestMiniCheck, type MiniCheckRow } from "./minicheck";
import { sydneyYmd } from "./schedule";
import { LeadStore } from "./store";
import type { Lead, SignalId } from "./types";

export type { MiniCheckRow };

export interface Study {
  slug: string;
  title: string;
  checkedFrom: string;
  checkedTo: string;
  trade: "solar" | "hvac" | "both";
  area: string;
  n: number;
  counts: { id: string; label: string; count: number }[];
  /** Present only when a mini-check file was given. */
  metrics?: StudyMetric[];
  method: string;
  limits: string[];
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
}

/** Google Places review counts may not be stored (Maps Platform terms; ops/icp.md). */
const NO_REVIEW_COUNTS = "reviewCount is not accepted: Google Places review counts may not be stored (Maps Platform terms; ops/icp.md)";
export interface StudyMetric { id: string; label: string; value: number; n: number } // value SUPPRESSED (-1) when n < MIN_CELL

/** A study needs at least this many own sites. */
export const MIN_N = 30;
/** A cell with fewer sites than this is suppressed. */
export const MIN_CELL = 5;
/** The count written for a suppressed cell: reported as "fewer than 5". */
export const SUPPRESSED = -1;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const CELLS: { id: string; label: string; signal: SignalId }[] = [
  { id: "no_tel_link", label: "No tap-to-call link on the home page", signal: "no_tel_link" },
  { id: "no_enquiry_form", label: "No enquiry form or online booking link on the home page", signal: "no_enquiry_form" },
  { id: "ads_tag", label: "Had a Google Ads tag installed (tracking present, not proof of spend)", signal: "ads_tag" },
  { id: "meta_pixel", label: "Had a Meta (Facebook) pixel installed (tracking present, not proof of spend)", signal: "meta_pixel" },
  { id: "gtm", label: "Had Google Tag Manager installed (tracking present, not proof of spend)", signal: "gtm" },
];

const LIMITS = [
  "Static HTML only: tags or links that JavaScript adds after the page loads are not seen.",
  "Home page only: other pages of each site were not checked.",
  "One load per site, on the date shown. A site can change after it was checked.",
  "A tag means tracking is installed, not that any advertising was bought or paid for.",
];

export function tradeWords(trade: Study["trade"]): string {
  if (trade === "solar") return "solar";
  if (trade === "hvac") return "HVAC";
  return "solar and HVAC";
}

function methodText(trade: Study["trade"], area: string, from: string, to: string): string {
  return (
    `Installer websites were found with a Google Places API search for ${tradeWords(trade)} installers in ${area}. ` +
    "Each website was checked once: its home page was loaded as static HTML, with no logins and no forms submitted. " +
    "The check records whether the page has a tap-to-call link and an enquiry form, and whether a tracking tag appears in the page source. " +
    `Sites were checked between ${from} and ${to} (Sydney time). ` +
    "This is a snapshot of those sites on those dates, not a survey of the whole market."
  );
}

function domainOf(lead: Lead): string | undefined {
  const raw = lead.site.finalUrl ?? lead.site.inputUrl;
  if (!raw) return undefined;
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

function identityTokens(lead: Lead): [string, string | undefined][] {
  return [
    ["id", lead.id],
    ["code", lead.code],
    ["placeId", lead.placeId],
    ["domain", domainOf(lead)],
    ["business name", lead.site.identity.name],
  ];
}

/** Throws if the study text names any lead's id, code, placeId, domain or business name. */
export function assertAnonymous(study: Study, leads: Lead[]): void {
  const json = JSON.stringify(study).toLowerCase();
  for (const lead of leads) {
    for (const [what, value] of identityTokens(lead)) {
      if (value && json.includes(value.toLowerCase())) throw new Error(`refused: study contains the ${what} of lead ${lead.id}`);
    }
  }
}

function assertClean(text: string): void {
  const hits = findBannedClaims(text);
  if (hits.length > 0) throw new Error(`refused: banned claim in study text\n${formatClaimHits("study", hits).join("\n")}`);
}

function isCount(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0;
}

/** Metrics from mini-check rows already restricted to own-site leads. Throws on an invalid row. */
function miniCheckMetrics(rows: MiniCheckRow[]): StudyMetric[] {
  let checked = 0;
  let named = 0;
  for (const r of rows) {
    if ("reviewCount" in r) throw new Error(NO_REVIEW_COUNTS);
    const c = r.aiAnswersChecked;
    const k = r.aiAnswersNamingAnyInstaller;
    if (c !== undefined || k !== undefined) {
      if (!isCount(c) || !isCount(k) || k > c) {
        throw new Error(`AI answer counts must be non-negative integers with named <= checked (lead ${r.leadId})`);
      }
      checked += c;
      named += k;
    }
  }
  return [
    {
      id: "ai_named_any",
      label: "AI answers that named any installer (share of answers checked)",
      value: checked < MIN_CELL ? SUPPRESSED : Math.round((100 * named) / checked),
      n: checked,
    },
  ];
}

/** The first `n` own sites by fetchedAt, oldest first. Non-own leads are dropped. Pure. */
export function limitOwn(leads: Lead[], n: number): Lead[] {
  if (!Number.isInteger(n) || n < 1) throw new Error(`--limit must be a positive integer, got ${n}`);
  const own = leads.filter((l) => l.site.status === "own");
  const time = (l: Lead) => Date.parse(l.site.fetchedAt);
  if (own.some((l) => Number.isNaN(time(l)))) throw new Error("a site has an unreadable fetchedAt date");
  return [...own].sort((a, b) => time(a) - time(b)).slice(0, n);
}

/**
 * The latest mini-check row for each own-site lead, in `leads` order. Pure: `latest` is the lookup
 * (in the CLI, latestMiniCheck on the store). Leads that are not own sites are never looked up; undefined rows are skipped.
 */
export function miniCheckFromStore(leads: Lead[], latest: (leadId: string) => MiniCheckRow | undefined): MiniCheckRow[] {
  const rows: MiniCheckRow[] = [];
  for (const lead of leads) {
    if (lead.site.status !== "own") continue;
    const row = latest(lead.id);
    if (row !== undefined) rows.push(row);
  }
  return rows;
}

/**
 * Aggregates the own-site findings in `leads` into a study. Pure: writes nothing.
 * `miniCheck`, when given, adds `metrics`; rows for leads that are not own sites are ignored.
 */
export function buildStudy(
  leads: Lead[],
  opts: { slug: string; title: string; trade: Study["trade"]; area: string },
  miniCheck?: MiniCheckRow[],
): Study {
  if (!SLUG.test(opts.slug)) throw new Error(`slug must be lowercase words joined by hyphens: "${opts.slug}"`);
  const own = leads.filter((l) => l.site.status === "own");
  const n = own.length;
  if (n < MIN_N) throw new Error(`not enough sites for a study: ${n} own sites, need ${MIN_N}`);

  const times = own.map((l) => Date.parse(l.site.fetchedAt));
  if (times.some((t) => Number.isNaN(t))) throw new Error("a site has an unreadable fetchedAt date");
  const checkedFrom = sydneyYmd(new Date(Math.min(...times)));
  const checkedTo = sydneyYmd(new Date(Math.max(...times)));

  const counts = CELLS.map((cell) => {
    const hit = own.filter((l) => l.site.signals.some((s) => s.id === cell.signal)).length;
    return { id: cell.id, label: cell.label, count: hit < MIN_CELL ? SUPPRESSED : hit };
  });

  const method = methodText(opts.trade, opts.area, checkedFrom, checkedTo);
  const study: Study = {
    slug: opts.slug,
    title: opts.title,
    checkedFrom,
    checkedTo,
    trade: opts.trade,
    area: opts.area,
    n,
    counts,
    method,
    limits: [...LIMITS],
    approved: false,
  };
  if (miniCheck !== undefined) {
    const ownIds = new Set(own.map((l) => l.id));
    study.metrics = miniCheckMetrics(miniCheck.filter((r) => ownIds.has(r.leadId)));
  }

  const metricLabels = (study.metrics ?? []).map((m) => m.label);
  for (const text of [study.title, study.area, study.method, ...study.limits, ...counts.map((c) => c.label), ...metricLabels]) assertClean(text);
  assertAnonymous(study, leads);
  return study;
}

/** Writes src/content/studies/<slug>.json. Refuses to overwrite a study the owner has approved. */
export function writeStudy(study: Study, dir: string): string {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${study.slug}.json`);
  if (fs.existsSync(file)) {
    const prev = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Study>;
    if (prev.approved === true) throw new Error(`${file} is approved; refusing to overwrite it. Edit it by hand.`);
  }
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(study, null, 2) + "\n");
  fs.renameSync(tmp, file);
  writeStudyIndex(dir);
  return file;
}

/** Regenerates src/content/studies/index.ts from every <slug>.json, so the site imports the data instead of reading files. */
export function writeStudyIndex(dir: string): void {
  const studies = fs
    .readdirSync(dir)
    .filter((f) => /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Study);
  const src = `/**
 * GENERATED by pipeline/leadgen/study.ts (writeStudy) from src/content/studies/*.json.
 * Do not edit by hand: edit the JSON, then run the study command again.
 * The site imports this module so no page reads the file system at runtime
 * (Cloudflare Workers). No study is published until the owner approves it.
 */
import type { Study } from "../../../pipeline/leadgen/study";

export const STUDIES: Study[] = ${studies.length ? JSON.stringify(studies, null, 2) : "[]"};
`;
  fs.writeFileSync(path.join(dir, "index.ts"), src);
}

const USAGE =
  "usage: npx tsx pipeline/leadgen/study.ts --slug <slug> --title <title> --trade solar|hvac|both --area <area> [--limit <n>] [--from-store | --mini-check <file.json>]";

function readMiniCheck(file: string): MiniCheckRow[] {
  const raw: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(raw)) throw new Error(`--mini-check ${file} must hold a JSON array of rows`);
  for (const r of raw as Partial<MiniCheckRow>[]) {
    if (!r || typeof r.leadId !== "string" || typeof r.checkedAt !== "string") {
      throw new Error(`--mini-check ${file}: every row needs a string leadId and checkedAt`);
    }
    if ("reviewCount" in r) throw new Error(NO_REVIEW_COUNTS);
  }
  return raw as MiniCheckRow[];
}

function main(argv: string[]): void {
  const { values } = parseArgs({
    args: argv,
    options: {
      slug: { type: "string" },
      title: { type: "string" },
      trade: { type: "string" },
      area: { type: "string" },
      limit: { type: "string" },
      "mini-check": { type: "string" },
      "from-store": { type: "boolean" },
    },
    strict: true,
  });
  const { slug, title, trade, area } = values;
  if (!slug || !title || !trade || !area) throw new Error(USAGE);
  if (trade !== "solar" && trade !== "hvac" && trade !== "both") throw new Error(`--trade must be solar, hvac or both\n${USAGE}`);
  if (values.limit !== undefined && !/^[1-9]\d*$/.test(values.limit)) throw new Error(`--limit must be a positive integer\n${USAGE}`);
  if (values["from-store"] && values["mini-check"] !== undefined) throw new Error(`--from-store and --mini-check cannot be used together\n${USAGE}`);
  const miniCheckFile = values["mini-check"] === undefined ? undefined : readMiniCheck(values["mini-check"]);

  const store = new LeadStore();
  let leads = store.leads().filter((l) => trade === "both" || l.trade === trade);
  if (values.limit !== undefined) leads = limitOwn(leads, Number(values.limit));
  const miniCheck = values["from-store"] ? miniCheckFromStore(leads, (id) => latestMiniCheck(store, id)) : miniCheckFile;
  const study = buildStudy(leads, { slug, title, trade, area }, miniCheck);
  const file = writeStudy(study, path.join(process.cwd(), "src", "content", "studies"));
  console.log(`wrote ${file}`);
  console.log(`n=${study.n} own sites, checked ${study.checkedFrom} to ${study.checkedTo}`);
  console.log("Unpublished: approved is false. Set approved: true, approvedBy and approvedAt by hand to publish (see src/content/studies/README.md).");
}

if (/(?:^|[\\/])study\.ts$/.test(process.argv[1] ?? "")) {
  try {
    // After approving a study by hand in its JSON: npx tsx pipeline/leadgen/study.ts --reindex
    if (process.argv.includes("--reindex")) writeStudyIndex(path.join(process.cwd(), "src", "content", "studies"));
    else main(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${(err as Error).message}`);
    process.exitCode = 1;
  }
}
