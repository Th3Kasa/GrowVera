/**
 * Gate for the client welcome pack: word count, claims, required wording,
 * tier blocks, escaping, no gendered pronouns, and the PDF page count.
 *
 *   npm run onboarding:check
 */
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { findBannedClaims, findNamedBannedPhrases, formatClaimHits, visibleText } from "../src/lib/claims";
import { LEGACY_PLAN_NAMES, getPlan, planPriceLong, planTermLine } from "../src/lib/plans";
import { LEGACY_PLAN_AMOUNTS, formatAud } from "../src/lib/tiers";
import { SITE } from "../src/lib/site";
import { ONBOARDING_TIERS, renderOnboardingHtml, writeOnboardingPdf, type OnboardingInput, type OnboardingTier } from "./generate-onboarding-pdf";

const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ops", "onboarding", "out");
const failures: string[] = [];

async function check(label: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (err) {
    failures.push(`${label}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function sampleInput(tier: OnboardingTier): OnboardingInput {
  return { business: "Sample Solar & Battery Co", contact: "Sam", suburb: "Penrith", trade: "solar and battery", tier };
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((token) => /[A-Za-z0-9]/.test(token)).length;
}

function pageCount(pdfPath: string): number {
  let info: string;
  try {
    info = execFileSync("pdfinfo", [pdfPath], { encoding: "utf8" });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error("pdfinfo is not installed: install poppler-utils (apt-get install -y poppler-utils)");
    }
    throw err;
  }
  const m = /^Pages:\s+(\d+)/m.exec(info);
  if (!m) throw new Error(`could not read Pages from pdfinfo output for ${pdfPath}`);
  return Number(m[1]);
}

const REQUIRED_TEXT = [
  "No—never email or text us a password",
  "We publish nothing on your website, listings or profiles, and send nothing to your customers, unless you have approved the exact wording in writing first.",
  SITE.email,
  SITE.abn,
  "not registered for GST",
  "Sample Solar & Battery Co",
  "Penrith",
];

const META_ITEM = "Give us access to your Meta ad account, Facebook page and booking calendar";
const LEGACY_ONLY = ["Tell us your main lead source", "Give us access to your CRM", "Add us to every lead source", "Set up missed-call text-back in your name"];

const TIER_CHECKS: Record<OnboardingTier, { includes: string[]; excludes: string[] }> = {
  booked: { includes: [planTermLine("booked"), META_ITEM], excludes: [...LEGACY_ONLY, "Open a Google Ads account"] },
  booked_plus: { includes: [planTermLine("booked_plus"), META_ITEM], excludes: [...LEGACY_ONLY, "Open a Google Ads account"] },
  booked_ultra: { includes: [planTermLine("booked_ultra"), META_ITEM, "Open a Google Ads account in your name"], excludes: LEGACY_ONLY },
  // Legacy: clients who bought before 16 Dec 2026.
  capture: { includes: ["3-month minimum", "Tell us your main lead source"], excludes: [META_ITEM, "Give us access to your CRM", "Add us to every lead source"] },
  pipeline: { includes: ["month to month from the first payment", "Give us access to your CRM", "Add us to every lead source"], excludes: [META_ITEM, "Tell us your main lead source"] },
};

function tierNameAndPrice(tier: OnboardingTier): { name: string; price: string } {
  if (tier === "capture" || tier === "pipeline") return { name: LEGACY_PLAN_NAMES[tier], price: `${formatAud(LEGACY_PLAN_AMOUNTS[tier])} a month` };
  const plan = getPlan(tier);
  return { name: plan.name, price: planPriceLong(plan) };
}

async function main(): Promise<void> {
  for (const tier of ONBOARDING_TIERS) {
    const html = renderOnboardingHtml(sampleInput(tier));
    const text = visibleText(html);
    const plan = tierNameAndPrice(tier);
    const words = countWords(text);
    console.log(`${tier}: ${words} words`);

    await check(`${tier} word count`, () => {
      assert.ok(words >= 400 && words <= 550, `expected 400 to 550 words, got ${words}`);
    });

    await check(`${tier} claims`, () => {
      const hits = findBannedClaims(html);
      if (hits.length) console.error(formatClaimHits(tier, hits).join("\n"));
      assert.deepEqual(hits, [], `${hits.length} banned claim(s)`);
    });

    await check(`${tier} named phrases`, () => {
      const hits = findNamedBannedPhrases(html);
      if (hits.length) console.error(formatClaimHits(tier, hits).join("\n"));
      assert.deepEqual(hits, [], `${hits.length} banned named phrase(s)`);
    });

    await check(`${tier} required wording`, () => {
      for (const phrase of [...REQUIRED_TEXT, plan.price, plan.name]) {
        assert.ok(text.includes(phrase), `missing: ${phrase}`);
      }
    });

    await check(`${tier} tier blocks`, () => {
      for (const phrase of TIER_CHECKS[tier].includes) assert.ok(text.includes(phrase), `missing tier text: ${phrase}`);
      for (const phrase of TIER_CHECKS[tier].excludes) assert.ok(!text.includes(phrase), `unexpected tier text: ${phrase}`);
    });

    await check(`${tier} placeholders and markers`, () => {
      assert.ok(!html.includes("{{"), "unfilled {{ token");
      assert.ok(!html.includes("data-tiers"), "data-tiers attribute left in html");
    });

    await check(`${tier} pronouns`, () => {
      assert.ok(!/\b(he|him|his|she|her|hers)\b/i.test(text), "gendered pronoun in visible text");
    });

    await check(`${tier} pdf pages`, async () => {
      const written = await writeOnboardingPdf(sampleInput(tier), path.join(OUT_DIR, `check-${tier}.pdf`));
      assert.equal(pageCount(written), 2, "expected exactly 2 A4 pages");
    });
  }

  await check("escaping", () => {
    const html = renderOnboardingHtml({ business: "A&B <script>", contact: "Sam", suburb: "Penrith", trade: "solar", tier: "booked" });
    assert.ok(!html.includes("<script>"), "business name was not escaped");
    assert.ok(html.includes("A&amp;B &lt;script&gt;"), "business name not escaped as expected");
  });

  if (failures.length) {
    console.error("onboarding:check failed:");
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log("onboarding:check passed");
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
