/**
 * Offline checks for the study's mini-check input, --limit and the planned studies. Synthetic data only.
 * Run with:
 *   npx tsx src/content/studies/study-check.ts
 */
import assert from "node:assert/strict";
import { findBannedClaims } from "../../lib/claims";
import { buildStudy, limitOwn, miniCheckFromStore, SUPPRESSED, type MiniCheckRow, type Study } from "../../../pipeline/leadgen/study";
import type { Lead, SiteCheck } from "../../../pipeline/leadgen/types";
import { PLANNED_STUDIES } from "./planned";

const pad = (i: number) => String(i).padStart(3, "0");

/** A synthetic lead. Same shape as pipeline/leadgen/tests/study.ts makeLead (copied, not imported). */
function makeLead(i: number, status: SiteCheck["status"] = "own", fetchedAt = "2026-11-20T02:00:00.000Z"): Lead {
  const p = pad(i);
  return {
    id: `lg-test-${p}`,
    placeId: `ChIJtestplace${p}`,
    trade: "solar",
    corridor: "penrith",
    code: `QXK${p}`,
    site: {
      fetchedAt,
      inputUrl: `https://solarco${p}.test/`,
      finalUrl: `https://www.solarco${p}.test/`,
      status,
      reason: "phone matched",
      identity: { name: `Brightline Works ${p}`, phones: [] },
      signals: [],
      limits: [],
    },
    score: { total: 60, grade: "B", lines: [], reason: "test lead" },
    createdAt: fetchedAt,
    updatedAt: fetchedAt,
  };
}

const OWN = 32;
/** 32 own sites (the study needs 30) and 2 unreachable sites that must never count. */
function fixture(): Lead[] {
  const own = Array.from({ length: OWN }, (_, i) => makeLead(i));
  const notOwn = [OWN, OWN + 1].map((i) => makeLead(i, "unreachable"));
  return [...own, ...notOwn];
}

const OPTS = { slug: "sydney-installers-check", title: "Sydney installer websites, synthetic check", trade: "both" as const, area: "Sydney" };

function row(i: number, extra: Partial<MiniCheckRow> = {}): MiniCheckRow {
  return { leadId: `lg-test-${pad(i)}`, checkedAt: "2026-12-01T00:00:00.000Z", ...extra };
}

function metric(study: Study, id: string) {
  const m = study.metrics?.find((x) => x.id === id);
  assert.ok(m, `metric ${id} present`);
  return m;
}

const leads = fixture();

// 1. Without a mini-check, the study has no metrics key and the same five counts as before.
const plain = buildStudy(leads, OPTS);
assert.equal("metrics" in plain, false, "no metrics key without a mini-check");
assert.equal(plain.counts.length, 5);
assert.equal(plain.n, OWN);

// 2. Review counts are refused: no Google Places review count may enter the study.
//    The variable is not a fresh literal, so the extra key is not an excess-property error.
const withCount = { leadId: `lg-test-${pad(0)}`, checkedAt: "2026-12-01T00:00:00.000Z", reviewCount: 40 };
assert.throws(() => buildStudy(leads, OPTS, [withCount]), /reviewCount is not accepted/, "review count refused");

// 3. AI answers: 7 named an installer out of 20 checked is 35%. Only the ai_named_any metric is produced.
const aiRows = [row(10, { aiAnswersChecked: 10, aiAnswersNamingAnyInstaller: 3 }), row(11, { aiAnswersChecked: 10, aiAnswersNamingAnyInstaller: 4 })];
const ai = buildStudy(leads, OPTS, aiRows);
assert.deepEqual(ai.metrics?.map((m) => m.id), ["ai_named_any"], "only the AI metric");
assert.equal(metric(ai, "ai_named_any").value, 35, "7 of 20 is 35 percent");
assert.equal(metric(ai, "ai_named_any").n, 20);
assert.equal(metric(ai, "ai_named_any").label, "AI answers that named any installer (share of answers checked)");

// 3b. Few answers are suppressed (4 answers checked in total).
const fewAnswers = buildStudy(leads, OPTS, [row(10, { aiAnswersChecked: 4, aiAnswersNamingAnyInstaller: 1 })]);
assert.equal(metric(fewAnswers, "ai_named_any").value, SUPPRESSED, "4 answers suppressed");

// 4. Rows for leads that are not own sites are ignored, as are rows for unknown leads.
const withNoise = buildStudy(leads, OPTS, [
  ...aiRows,
  row(OWN, { aiAnswersChecked: 100, aiAnswersNamingAnyInstaller: 100 }),
  row(OWN + 1, { aiAnswersChecked: 100, aiAnswersNamingAnyInstaller: 0 }),
  { leadId: "lg-test-unknown", checkedAt: "2026-12-01T00:00:00.000Z" },
]);
assert.equal(metric(withNoise, "ai_named_any").value, 35, "non-own AI rows ignored");
assert.equal(metric(withNoise, "ai_named_any").n, 20);

// 5. Invalid AI rows for own sites are refused.
assert.throws(() => buildStudy(leads, OPTS, [row(0, { aiAnswersChecked: 3, aiAnswersNamingAnyInstaller: 5 })]), /AI answer counts/, "named above checked");
assert.throws(() => buildStudy(leads, OPTS, [row(0, { aiAnswersChecked: 3.5, aiAnswersNamingAnyInstaller: 1 })]), /AI answer counts/, "fractional count");
assert.throws(() => buildStudy(leads, OPTS, [row(0, { aiAnswersChecked: -1, aiAnswersNamingAnyInstaller: 0 })]), /AI answer counts/, "negative count");

// 6. Anonymity still runs on a study with metrics.
assert.doesNotThrow(() => JSON.stringify(ai));
assert.ok(!JSON.stringify(ai).includes("Brightline"), "no business name with metrics");

// 7. --limit: the first n own sites by fetchedAt, oldest first, non-own leads dropped.
const base = Date.UTC(2026, 10, 1);
const dated = [
  ...Array.from({ length: 40 }, (_, i) => makeLead(i, "own", new Date(base + ((i * 7) % 40) * 3600e3).toISOString())),
  makeLead(60, "unreachable", new Date(base - 3600e3).toISOString()),
];
const limited = limitOwn(dated, 10);
assert.equal(limited.length, 10);
assert.ok(limited.every((l) => l.site.status === "own"), "only own sites kept");
const times = limited.map((l) => Date.parse(l.site.fetchedAt));
assert.deepEqual([...times].sort((a, b) => a - b), times, "oldest first");
const keptIds = new Set(limited.map((l) => l.id));
const excludedOwn = dated.filter((l) => l.site.status === "own" && !keptIds.has(l.id));
assert.ok(Math.max(...times) <= Math.min(...excludedOwn.map((l) => Date.parse(l.site.fetchedAt))), "kept sites are the earliest");
assert.equal(limitOwn(dated, 100).length, 40, "fewer own sites than the limit keeps them all");
assert.throws(() => limitOwn(dated, 0), /positive integer/);
assert.throws(() => limitOwn(dated, 1.5), /positive integer/);
assert.throws(() => limitOwn(dated, -3), /positive integer/);
assert.equal(buildStudy(limitOwn(dated, 30), OPTS).n, 30, "limited set feeds buildStudy");

// 7b. --from-store: miniCheckFromStore keeps the latest row per own lead, skips undefined, and never asks about non-own leads.
const storeRows = new Map<string, MiniCheckRow>([
  [`lg-test-${pad(0)}`, row(0, { aiAnswersChecked: 5, aiAnswersNamingAnyInstaller: 1 })],
  [`lg-test-${pad(2)}`, row(2, { aiAnswersChecked: 5, aiAnswersNamingAnyInstaller: 0 })],
  [`lg-test-${pad(OWN)}`, row(OWN, { aiAnswersChecked: 9, aiAnswersNamingAnyInstaller: 9 })], // unreachable: must be skipped
]);
const asked: string[] = [];
const fromStore = miniCheckFromStore(leads, (id) => {
  asked.push(id);
  return storeRows.get(id);
});
assert.deepEqual(fromStore.map((r) => r.leadId), [`lg-test-${pad(0)}`, `lg-test-${pad(2)}`], "own leads with a row, in order");
assert.ok(!asked.includes(`lg-test-${pad(OWN)}`) && !asked.includes(`lg-test-${pad(OWN + 1)}`), "non-own leads never looked up");
assert.equal(asked.length, OWN, "one lookup per own lead");
const fromStoreStudy = buildStudy(leads, OPTS, fromStore);
assert.equal(metric(fromStoreStudy, "ai_named_any").value, 10, "1 of 10 answers is 10 percent");
assert.equal(metric(fromStoreStudy, "ai_named_any").n, 10);

// 8. Planned studies: every public sentence passes the claims check.
assert.equal(PLANNED_STUDIES.length, 1);
for (const p of PLANNED_STUDIES) {
  for (const text of [p.title, p.area, p.plannedWindow, p.method, ...p.measures, ...p.limits]) {
    assert.deepEqual(findBannedClaims(text), [], `planned text passes claims: ${text}`);
  }
}

console.log("study-check: ok");
