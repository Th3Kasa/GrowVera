/**
 * Renders the client welcome pack (ops/onboarding/template.html) to a 2-page A4 PDF.
 *
 *   npm run onboarding:pdf -- --business "Sample Solar & Battery Co" --contact Sam \
 *     --suburb Penrith --trade "solar and battery" --tier capture [--out path.pdf]
 *
 * Plan wording, price, ABN and email come from lib/, never from this file.
 * Output lands in ops/onboarding/out/ (gitignored: it carries client names).
 */
import { fileURLToPath } from "node:url";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { getPlan, planPriceLong, planTermLine, LEGACY_PLAN_NAMES, type PlanId } from "../src/lib/plans";
import { LEGACY_PLAN_AMOUNTS, formatAud } from "../src/lib/tiers";
import { SITE } from "../src/lib/site";
import { INVOICE_FOOTER } from "../src/lib/checkout";

/** The three packages sold since 16 Dec 2026, then capture and pipeline for clients who bought them before (legacy). */
export const CURRENT_TIERS = ["booked", "booked_plus", "booked_ultra"] as const;
export const LEGACY_TIERS = ["capture", "pipeline"] as const;
export type OnboardingTier = Exclude<PlanId, "free"> | (typeof LEGACY_TIERS)[number];
export const ONBOARDING_TIERS: readonly OnboardingTier[] = [...CURRENT_TIERS, ...LEGACY_TIERS];

const LEGACY_TERM_LINES: Record<(typeof LEGACY_TIERS)[number], string> = {
  capture: "Your plan has a 3-month minimum, then runs month to month. A cancellation takes effect at the end of the month you have paid for. There is no exit fee.",
  pipeline: "Your plan runs month to month from the first payment. A cancellation takes effect at the end of the month you have paid for. There is no exit fee.",
};

function tierDetails(tier: OnboardingTier): { name: string; price: string; term: string } {
  if (tier === "capture" || tier === "pipeline") {
    return { name: LEGACY_PLAN_NAMES[tier], price: `${formatAud(LEGACY_PLAN_AMOUNTS[tier])} a month`, term: LEGACY_TERM_LINES[tier] };
  }
  const plan = getPlan(tier);
  return { name: plan.name, price: planPriceLong(plan), term: planTermLine(tier) };
}

export interface OnboardingInput {
  business: string;
  contact: string;
  suburb: string;
  trade: string;
  tier: OnboardingTier;
}

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_PATH = path.join(REPO_ROOT, "ops", "onboarding", "template.html");
const OUT_DIR = path.join(REPO_ROOT, "ops", "onboarding", "out");
const FALLBACK_CHROMIUM = "/opt/pw-browsers/chromium";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Position just after the close tag matching an opening tag of `name` that ends at `from`. */
function findClosingTagEnd(html: string, name: string, from: number): number {
  const tag = new RegExp(`<(/?)${name}\\b[^>]*>`, "gi");
  tag.lastIndex = from;
  let depth = 1;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(html))) {
    if (m[1] === "/") {
      depth -= 1;
      if (depth === 0) return m.index + m[0].length;
    } else if (!m[0].endsWith("/>")) {
      depth += 1;
    }
  }
  throw new Error(`onboarding template: no closing </${name}> for a data-tiers block`);
}

/** Drop elements whose data-tiers list lacks `tier`; keep the rest and strip the attribute. */
function applyTiers(html: string, tier: OnboardingTier): string {
  let out = html;
  let pos = 0;
  for (;;) {
    const open = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\sdata-tiers="([^"]*)"([^>]*)>/g;
    open.lastIndex = pos;
    const m = open.exec(out);
    if (!m) break;
    const [whole, name, before, tiers, after] = m;
    const start = m.index;
    const keep = tiers.split(/\s+/).filter(Boolean).includes(tier);
    if (keep) {
      const openTag = `<${name}${before}${after}>`;
      out = out.slice(0, start) + openTag + out.slice(start + whole.length);
      pos = start + openTag.length;
    } else {
      const end = findClosingTagEnd(out, name, start + whole.length);
      out = out.slice(0, start) + out.slice(end);
      pos = start;
    }
  }
  return out;
}

export function renderOnboardingHtml(input: OnboardingInput): string {
  const details = tierDetails(input.tier);
  const values: Record<string, string> = {
    BUSINESS_NAME: input.business,
    CONTACT: input.contact,
    SUBURB: input.suburb,
    TRADE: input.trade,
    PLAN_NAME: details.name,
    PLAN_PRICE: details.price,
    MIN_TERM_LINE: details.term,
    EMAIL: SITE.email,
    FOUNDER: SITE.founderFirstName,
    FOOTER: INVOICE_FOOTER,
  };

  const template = readFileSync(TEMPLATE_PATH, "utf8");
  const withTiers = applyTiers(template, input.tier);
  // A replacer function keeps "$" in values (as in prices) from being read as a replacement pattern.
  const html = withTiers.replace(/\{\{([A-Z_]+)\}\}/g, (token, key: string) => {
    if (!(key in values)) throw new Error(`onboarding template: unknown token ${token}`);
    return escapeHtml(values[key]);
  });

  if (html.includes("{{")) throw new Error("onboarding template: unfilled {{ token remains");
  return html;
}

export function slugify(business: string): string {
  const slug = business
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "client";
}

async function launchChromium() {
  try {
    return await chromium.launch();
  } catch {
    return chromium.launch({ executablePath: FALLBACK_CHROMIUM });
  }
}

export async function writeOnboardingPdf(input: OnboardingInput, outPath?: string): Promise<string> {
  const target = path.resolve(outPath ?? path.join(OUT_DIR, `${slugify(input.business)}-onboarding.pdf`));
  mkdirSync(path.dirname(target), { recursive: true });
  const html = renderOnboardingHtml(input);

  const browser = await launchChromium();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.emulateMedia({ media: "print" });
    await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
  } finally {
    await browser.close();
  }
  return target;
}

const USAGE =
  'Usage: npm run onboarding:pdf -- --business "Sample Solar & Battery Co" --contact Sam --suburb Penrith --trade "solar and battery" --tier capture [--out path.pdf]\n' +
  `  --tier must be one of: ${ONBOARDING_TIERS.join(", ")}`;

function fail(message: string): never {
  console.error(`${message}\n${USAGE}`);
  process.exit(1);
}

/** Accepts `--flag value` and `--flag=value`. Returns values keyed by canonical name. */
function parseArgs(argv: string[]): Record<string, string> {
  const aliases: Record<string, string> = { business: "business", client: "business", contact: "contact", suburb: "suburb", trade: "trade", tier: "tier", out: "out" };
  const values: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) fail(`Unexpected argument: ${arg}`);
    const eq = arg.indexOf("=");
    const rawName = eq >= 0 ? arg.slice(2, eq) : arg.slice(2);
    const name = aliases[rawName];
    if (!name) fail(`Unknown flag: --${rawName}`);
    let value: string;
    if (eq >= 0) {
      value = arg.slice(eq + 1);
    } else {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) fail(`Missing value for --${rawName}`);
      value = next;
      i++;
    }
    if (values[name] !== undefined && values[name] !== value.trim()) fail(`Use only one of --business and --client`);
    values[name] = value.trim();
  }
  return values;
}

async function main(argv: string[]): Promise<void> {
  const args = parseArgs(argv);
  for (const key of ["business", "contact", "suburb", "trade", "tier"]) {
    if (!args[key]) fail(`Missing or empty required flag: --${key}`);
  }
  if (args.out !== undefined && args.out === "") fail("--out must not be empty");
  if (!(ONBOARDING_TIERS as readonly string[]).includes(args.tier)) fail(`Invalid --tier: ${args.tier}`);

  const written = await writeOnboardingPdf(
    {
      business: args.business,
      contact: args.contact,
      suburb: args.suburb,
      trade: args.trade,
      tier: args.tier as OnboardingTier,
    },
    args.out,
  );
  console.log(`Wrote ${written}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
