/**
 * Offline tests for the aggregate study (step B4). Synthetic leads only.
 * Run with:
 *   npx tsx -e "require('./pipeline/leadgen/tests/study.ts').run()"
 */
import assert from "node:assert/strict";
import { assertAnonymous, buildStudy, MIN_CELL, MIN_N, SUPPRESSED, type Study } from "../study";
import type { Lead, Signal, SignalId, SiteCheck } from "../types";

const KIND: Record<SignalId, Signal["kind"]> = {
  no_tel_link: "quotable",
  no_enquiry_form: "quotable",
  site_unreachable: "quotable",
  site_mismatch: "quotable",
  ads_tag: "scoring",
  meta_pixel: "scoring",
  gtm: "scoring",
};

const pad = (i: number) => String(i).padStart(3, "0");

interface Spec {
  i: number;
  status?: SiteCheck["status"];
  signals?: SignalId[];
  fetchedAt?: string;
}

/** A synthetic lead. Identity values are fake and deliberately distinctive, so a leak is easy to spot. */
function makeLead({ i, status = "own", signals = [], fetchedAt = "2026-11-20T02:00:00.000Z" }: Spec): Lead {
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
      signals: signals.map((id) => ({ id, kind: KIND[id], fetchedAt, detail: id })),
      limits: [],
    },
    score: { total: 60, grade: "B", lines: [], reason: "test lead" },
    createdAt: fetchedAt,
    updatedAt: fetchedAt,
  };
}

/** 40 own sites with known signal counts, plus 3 unreachable sites that must not count. */
function fixture(): Lead[] {
  const own: Lead[] = [];
  for (let i = 0; i < 40; i++) {
    const signals: SignalId[] = [];
    if (i < 12) signals.push("no_tel_link"); // 12: kept
    if (i < 3) signals.push("no_enquiry_form"); // 3: suppressed
    if (i < 20) signals.push("ads_tag"); // 20: kept
    if (i < 5) signals.push("meta_pixel"); // 5: kept (the boundary)
    if (i < 1) signals.push("gtm"); // 1: suppressed
    const fetchedAt = i === 0 ? "2026-11-02T01:00:00.000Z" : i === 39 ? "2026-12-03T23:30:00.000Z" : "2026-11-20T02:00:00.000Z";
    own.push(makeLead({ i, signals, fetchedAt }));
  }
  const notOwn = [40, 41, 42].map((i) =>
    makeLead({ i, status: "unreachable", signals: ["no_tel_link", "no_enquiry_form"], fetchedAt: "2026-10-01T00:00:00.000Z" }),
  );
  return [...own, ...notOwn];
}

const OPTS = { slug: "solar-western-sydney-test", title: "Solar installer websites in Western Sydney", trade: "solar" as const, area: "Western Sydney" };

function count(study: Study, id: string): number {
  const cell = study.counts.find((c) => c.id === id);
  assert.ok(cell, `cell ${id} present`);
  return cell.count;
}

export async function run(): Promise<void> {
  const leads = fixture();
  const study = buildStudy(leads, OPTS);

  // N counts own sites only.
  assert.equal(study.n, 40, "N is the 40 own sites, not the 43 leads");

  // Counts: unreachable sites are ignored; cells under MIN_CELL are suppressed.
  assert.equal(MIN_CELL, 5);
  assert.equal(count(study, "no_tel_link"), 12, "no_tel_link counts own sites only");
  assert.equal(count(study, "no_enquiry_form"), SUPPRESSED, "3 sites is suppressed");
  assert.equal(count(study, "ads_tag"), 20, "ads_tag kept");
  assert.equal(count(study, "meta_pixel"), 5, "exactly MIN_CELL is kept");
  assert.equal(count(study, "gtm"), SUPPRESSED, "1 site is suppressed");
  assert.equal(study.counts.length, 5);

  // Dates are Sydney calendar days: 2026-12-03T23:30Z is already 4 December in Sydney.
  assert.equal(study.checkedFrom, "2026-11-02");
  assert.equal(study.checkedTo, "2026-12-04");

  // Not approved when built.
  assert.equal(study.approved, false);
  assert.equal(study.approvedBy, undefined);
  assert.equal(study.approvedAt, undefined);

  // Nothing identifying in the output.
  assert.doesNotThrow(() => assertAnonymous(study, leads));
  assert.ok(!JSON.stringify(study).includes("Brightline"), "no business name in the study");
  assert.ok(!JSON.stringify(study).includes("solarco"), "no domain in the study");

  // Refusal under MIN_N.
  assert.equal(MIN_N, 30);
  assert.throws(() => buildStudy(leads.slice(0, 29), OPTS), /not enough sites for a study/);

  // assertAnonymous catches a leaked business name, a code and a placeId.
  assert.throws(() => assertAnonymous({ ...study, method: `${study.method} Brightline Works 001` }, leads), /business name/);
  assert.throws(() => assertAnonymous({ ...study, area: "QXK007 area" }, leads), /code/);
  assert.throws(() => assertAnonymous({ ...study, limits: ["ChIJtestplace010"] }, leads), /placeId/);

  // Banned claims in the title are refused.
  assert.throws(() => buildStudy(leads, { ...OPTS, title: "Solar installers: a guarantee" }), /banned claim/);

  // Bad slug is refused.
  assert.throws(() => buildStudy(leads, { ...OPTS, slug: "Not A Slug" }), /slug/);

  console.log("study tests: ok");
}
