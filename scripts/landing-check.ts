/**
 * Industry landing pages (src/lib/landing/industries.ts), run from npm run seo:check.
 *
 * For every industry: title ≤ 60 characters (warn above 60, fail above 70),
 * meta description ≤ 160 that names the industry and the free Scorecard, an H1,
 * exactly 3 checks (the Scorecard's three), a static route under its own path,
 * 6 to 8 FAQs, 1 to 8 related slugs (each must exist, none repeated, none
 * itself), made-up mock names, the rules sentence on regulated pages, the
 * truthful-claims guard (src/lib/claims.ts) on all copy, the clinic patterns
 * (src/lib/clinicRules.ts) on the health pages, and uniqueness: the Jaccard
 * similarity of any two pages' industry-specific text (sub, checks, FAQ
 * answers), on word 3-shingles, must be under 0.4.
 */
import assert from "node:assert/strict";
import { findBannedClaims, findNamedBannedPhrases, formatClaimHits } from "../src/lib/claims";
import { findClinicIssues } from "../src/lib/clinicRules";
import { HEALTH_SLUGS, INDUSTRIES, REGULATED_SLUGS, RULES_SENTENCE, industryCopy, industrySpecificText, type Industry } from "../src/lib/landing/industries";
import { FICTIONAL_BUSINESSES } from "../src/lib/samplePreview";
import { INDEXABLE_ROUTES } from "../src/lib/site";

export const TITLE_WARN = 60;
export const TITLE_FAIL = 70;
export const META_MAX = 160;
/** The spec's target (growvera-kit/docs/seo/industry-keywords.md); above it is a warning. */
export const META_TARGET = 155;
export const SIMILARITY_MAX = 0.4;

/** The industries in scope: HVAC and Solar & Battery. */
const SPEC_SLUGS = ["hvac", "solar-battery"];

export function shingles(text: string, n = 3): Set<string> {
  const words = text.toLowerCase().replace(/[’']/g, "").match(/[a-z0-9$]+/g) ?? [];
  const out = new Set<string>();
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(" "));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  let both = 0;
  for (const s of a) if (b.has(s)) both++;
  return both / (a.size + b.size - both);
}

export interface SimilarityResult {
  max: number;
  pair: [string, string];
  pairs: { a: string; b: string; score: number }[];
}

export function similarityMatrix(industries: readonly Industry[] = INDUSTRIES): SimilarityResult {
  const sets = industries.map((i) => shingles(industrySpecificText(i)));
  const pairs: SimilarityResult["pairs"] = [];
  for (let i = 0; i < industries.length; i++) {
    for (let j = i + 1; j < industries.length; j++) pairs.push({ a: industries[i].slug, b: industries[j].slug, score: jaccard(sets[i], sets[j]) });
  }
  pairs.sort((x, y) => y.score - x.score);
  return { max: pairs[0]?.score ?? 0, pair: [pairs[0]?.a ?? "", pairs[0]?.b ?? ""], pairs };
}

function selfTest() {
  assert.equal(jaccard(shingles("the quick brown fox jumps"), shingles("the quick brown fox jumps")), 1);
  assert.equal(jaccard(shingles("one two three"), shingles("four five six")), 0);
  const health = findClinicIssues("We offer anti-wrinkle injections, dermal fillers and Botox. Read our testimonials and before and after photos. Painless.");
  assert.deepEqual([...new Set(health.map((h) => h.rule))].length, 5, "clinic patterns must catch every rule");
  assert.deepEqual(findClinicIssues("Laser hair removal, skin treatments for pigmentation and facials."), []);
}

export function checkLanding(): { warnings: string[]; similarity: SimilarityResult } {
  selfTest();
  const failures: string[] = [];
  const warnings: string[] = [];
  const slugs = INDUSTRIES.map((i) => i.slug);

  if (JSON.stringify([...slugs].sort()) !== JSON.stringify([...SPEC_SLUGS].sort())) failures.push(`industries ${JSON.stringify(slugs)} do not match the in-scope list ${JSON.stringify(SPEC_SLUGS)}`);
  if (new Set(slugs).size !== slugs.length) failures.push("duplicate industry slug");

  const routes = new Set<string>(INDEXABLE_ROUTES.map((r) => r.path));
  const paths = INDUSTRIES.map((i) => i.path);
  if (new Set(paths).size !== paths.length) failures.push("duplicate industry path");
  for (const path of paths) if (!/^\/[a-z]+(?:-[a-z]+)*$/.test(path)) failures.push(`industry path is not a single static segment: ${path}`);

  const titles = new Set<string>();
  const metas = new Set<string>();
  for (const ind of INDUSTRIES) {
    const at = (msg: string) => failures.push(`${ind.slug}: ${msg}`);
    if (!routes.has(ind.path)) at("not in INDEXABLE_ROUTES");
    if (!/^[a-z]+(?:-[a-z]+)*$/.test(ind.slug)) at("slug is not lower-case words with hyphens");

    if (ind.title.length > TITLE_FAIL) at(`title is ${ind.title.length} characters (fail above ${TITLE_FAIL})`);
    else if (ind.title.length > TITLE_WARN) warnings.push(`${ind.slug}: title is ${ind.title.length} characters (target ${TITLE_WARN})`);
    if (!ind.title.endsWith("| GrowVera")) at("title must end with | GrowVera");
    if (titles.has(ind.title)) at("duplicate title");
    titles.add(ind.title);

    const meta = ind.metaDescription;
    if (meta.length > META_MAX) at(`meta description is ${meta.length} characters (max ${META_MAX})`);
    if (!/free Enquiry & Visibility Scorecard/i.test(meta)) at("meta description must name the free Scorecard");
    if (meta.length > META_TARGET) warnings.push(`${ind.slug}: meta description is ${meta.length} characters (target ${META_TARGET})`);
    const nameWords = `${ind.audience} ${ind.noun}`.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && !["and", "business", "businesses", "clinic", "practice", "firm"].includes(w));
    const stem = (w: string) => w.replace(/s$/, "").slice(0, Math.max(3, w.length - 4));
    if (!nameWords.some((w) => meta.toLowerCase().includes(stem(w)))) at("meta description must name the industry");
    if (metas.has(meta)) at("duplicate meta description");
    metas.add(meta);

    if (!ind.h1.trim()) at("needs an H1");
    const answerWords = ind.answer.a.split(/\s+/).length;
    if (answerWords < 40 || answerWords > 60) at(`answer block is ${answerWords} words, needs 40 to 60`);
    if (ind.checks.length !== 3) at(`has ${ind.checks.length} checks, needs exactly 3`);
    if (ind.faqs.length < 6 || ind.faqs.length > 8) at(`has ${ind.faqs.length} FAQs, needs 6 to 8`);
    const answers = ind.faqs.map((f) => f.a);
    if (new Set(answers).size !== answers.length) at("FAQ answers repeat");
    if (!ind.faqs.some((f) => /^No\b/.test(f.a) && /promise .* recommended\?$/i.test(f.q))) at('needs the "Can you promise … recommended?" FAQ with an honest "No"');
    if (!ind.faqs.some((f) => /how long/i.test(f.q) && /no (?:set|fixed|promised) timeframe/i.test(f.a))) at("needs the timing FAQ with no promised timeframe");

    if (ind.related.length < 1 || ind.related.length > 8) at(`has ${ind.related.length} related slugs, needs 1 to 8`);
    if (new Set(ind.related).size !== ind.related.length) at("related slugs repeat");
    for (const r of ind.related) {
      if (r === ind.slug) at("lists itself as related");
      else if (!slugs.includes(r)) at(`related slug ${r} does not exist`);
    }

    const { search, answer } = ind.shift;
    // Every mock name and URL comes from the one approved list (src/lib/samplePreview.ts FICTIONAL_BUSINESSES).
    const approved = Object.values(FICTIONAL_BUSINESSES);
    const directory = FICTIONAL_BUSINESSES.tradeshortlist;
    const resultNames = search.results.map((r) => (r.url === directory.domain ? directory.name : r.title.split(" | ")[0]));
    for (const n of [...answer.names.map((x) => x.name), ...resultNames]) if (!approved.some((b) => b.name === n)) at(`mock name is not on the approved fictional list: ${n}`);
    for (const r of search.results) {
      const b = approved.find((x) => x.domain === r.url);
      if (!b) at(`mock URL is not on the approved fictional list: ${r.url}`);
      else if (!r.title.includes(b.name)) at(`mock URL ${r.url} belongs to ${b.name}, not "${r.title}"`);
      if (r.photo && !/^\/visuals\/search\/[a-z-]+\.webp$/.test(r.photo)) at(`mock photo must live in /visuals/search/: ${r.photo}`);
    }

    const regulated = REGULATED_SLUGS.includes(ind.slug);
    if (regulated && ind.rules?.lead !== RULES_SENTENCE) at("regulated industry needs the rules sentence");
    if (!regulated && ind.rules) at("rules block on an industry not listed in REGULATED_SLUGS");
    if (ind.rules && !/not legal advice/i.test(ind.rules.detail)) at('rules detail must say it is "not legal advice"');

    const copy = industryCopy(ind);
    // Engine names are banned on rendered pages while PUBLIC_ENGINES is empty; the data must never need them.
    for (const line of formatClaimHits(ind.slug, findBannedClaims(copy, { publicEnginesRaw: "" }))) failures.push(line);
    for (const line of formatClaimHits(ind.slug, findNamedBannedPhrases(copy))) failures.push(line);
    if (/most popular|testimonial|\b\d+\+|\byears? of experience\b/i.test(copy)) at("copy has a popularity, testimonial or count claim");
    if (HEALTH_SLUGS.includes(ind.slug)) for (const hit of findClinicIssues(copy)) at(`clinic rule [${hit.rule}] "${hit.match}"`);
  }

  const similarity = similarityMatrix();
  for (const p of similarity.pairs) if (p.score >= SIMILARITY_MAX) failures.push(`${p.a} and ${p.b} are too similar: Jaccard ${p.score.toFixed(3)} (max ${SIMILARITY_MAX})`);

  if (failures.length) throw new Error(`Landing check failed (${failures.length}):\n${failures.join("\n")}`);
  for (const w of warnings) console.warn(`landing check warning: ${w}`);
  console.log(`landing check passed (${INDUSTRIES.length} industries; max similarity ${similarity.max.toFixed(3)}, ${similarity.pair.join(" / ")})`);
  return { warnings, similarity };
}

if (process.argv[1] && /landing-check\.ts$/.test(process.argv[1])) {
  try {
    checkLanding();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
