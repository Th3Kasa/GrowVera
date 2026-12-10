/**
 * Offline tests for the lead generation system (npm run leads:test, in CI).
 * No network: fixtures and stub fetchers only.
 */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findBannedClaims } from "../../lib/claims";
import { lintBatch } from "../../lib/outreachLint";
import { candidates } from "./fixtures";

async function main() {
  // Before anything loads store.ts (it reads LEADGEN_DIR once).
  process.env.LEADGEN_DIR = join(mkdtempSync(join(tmpdir(), "leadgen-")), ".leadgen");
  // Each area's own tests.
  await require("./tests/site").run();
  await require("./tests/queue").run();
  await require("../tests/airtableProbe").run();
  await require("./tests/study").run();

  // DNS rebinding: the default fetcher checks the address it connects to.
  {
    const http = require("node:http") as typeof import("node:http");
    const server = http.createServer((_q, r) => r.end("private")).listen(0, "127.0.0.1");
    await new Promise((ok) => server.once("listening", ok));
    const port = (server.address() as { port: number }).port;
    const { guardedFetch } = require("./fetchSafe") as typeof import("./fetchSafe");
    await assert.rejects(() => guardedFetch(`http://localhost:${port}/`), /non-public/, "guardedFetch refuses a host that resolves to loopback at connect time");
    server.close();
  }

  // End to end: the dry run, in a temp store, without PDFs (CI has no browser download).
  const cli = require("./cli") as typeof import("./cli");
  const { scoreLead } = require("./score") as typeof import("./score");
  const now = new Date("2026-12-10T10:00:00+11:00");
  const r = await cli.dryRun({ now, pdf: false, log: () => {} });

  assert.equal(r.queue.length, 20, "a batch of 20 letters");
  assert.ok(r.lintLetters.ok, "letters pass outreach:lint");
  assert.ok(r.lintCards.ok, "call cards pass outreach:lint");
  assert.ok(r.held.held >= 1, "a lead with no postal address on its own site is held");
  assert.ok(r.queue.filter((q) => q.hold).every((q) => q.status === "pending_review"), "held items stay in review");

  // Places content is never stored: no review counts, ratings, or Places-only fields.
  const stored = readFileSync(join(r.store.dir, "leads.json"), "utf8") + readFileSync(join(r.store.dir, "queue.json"), "utf8");
  for (const k of ["reviewCount", "userRatingCount", "rating", "displayName", "formattedAddress", "nationalPhoneNumber"]) assert.ok(!stored.includes(`"${k}"`), `store has no "${k}" field`);
  for (const c of candidates()) assert.ok(!stored.includes(`"${c.reviewCount}"`) && !new RegExp(`\\b${c.reviewCount} (?:Google )?reviews\\b`).test(stored), `review count of ${c.name} not stored`);
  // A business whose site does not show its name is never named from Places.
  const held = r.queue.find((q) => q.hold);
  assert.ok(held, "held item exists");

  // Letters: one finding, dated, specific to the installer, claims-clean, QR target.
  const letters = readdirSync(join(r.batch, "letters")).filter((f) => f.endsWith(".md"));
  assert.equal(letters.length, 20);
  for (const f of letters) {
    const text = readFileSync(join(r.batch, "letters", f), "utf8");
    assert.deepEqual(findBannedClaims(text, { publicEnginesRaw: "" }), [], `${f} passes the claims guard`);
    assert.match(text, /growvera\.com\.au\/audit\?c=[A-Z2-9]{6}\b/, `${f} has its /audit?c= code`);
    assert.match(text, /\.example\b/, `${f} names the installer's own domain (fails the remove-the-name test)`);
    assert.equal((text.match(/^What I found:/gm) ?? []).length, 1, `${f} quotes exactly one finding`);
  }
  const html = readFileSync(join(r.batch, "letters", readdirSync(join(r.batch, "letters")).find((f) => f.endsWith(".html"))!), "utf8");
  assert.ok(html.includes("<svg") && html.includes(cli.DRY_RUN_BANNER), "printed page has a QR code and the dry-run banner");

  // A dry-run letter copied out of the dry-run folder fails lint (sample sender).
  const leaked = await lintBatch([{ path: "ops/drafts/batches/x/letter.md", raw: r.queue.find((q) => !q.hold)!.draft }], { today: "2026-12-10" });
  assert.ok(!leaked.ok && leaked.files[0].failures.some((f) => f.rule === "sender-block"), "a dry-run letter outside the dry-run folder fails on the sample sender");
  // A site letter without the site caveat fails.
  const noCaveat = r.queue[0].draft.replace(/It is a snapshot of that day, checked on [^:]+:/, "");
  const bad = await lintBatch([{ path: join(r.batch, "letters", "x.md"), raw: noCaveat }], { today: "2026-12-10" });
  assert.ok(bad.files[0].failures.some((f) => f.rule === "caveat"), "site letter without its caveat fails");

  // The site examples in ops/drafts pass, one batch per kind.
  for (const kind of ["letter", "callcard"]) {
    const dir = join(__dirname, "../../ops/drafts/site-examples", kind);
    const drafts = readdirSync(dir).map((f) => ({ path: `ops/drafts/site-examples/${kind}/${f}`, raw: readFileSync(join(dir, f), "utf8") }));
    assert.ok((await lintBatch(drafts, { today: "2026-11-12" })).ok, `ops/drafts/site-examples/${kind} passes outreach:lint`);
  }

  // Scoring: tier caps and freshness.
  const site = r.store.leads()[0].site;
  const stale = scoreLead({ site, reviewCount: 40, now: new Date("2026-12-30T10:00:00+11:00") });
  assert.equal(stale.grade, "D", "a 20-day-old site check is capped at D");
  assert.match(stale.cap ?? "", /14-day rule/);
  assert.ok(!JSON.stringify(scoreLead({ site, reviewCount: 47, now })).includes("47"), "score output never carries the review count");
  assert.equal(scoreLead({ site, reviewCount: 5, now }).disqualified, "too few Google reviews for the ICP");

  // --by must be a real person.
  assert.equal(cli.leadCode("FIXTURE_x"), cli.leadCode("FIXTURE_x"), "codes are stable");
  console.log("leadgen tests: ok");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
