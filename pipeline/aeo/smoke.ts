/**
 * Offline smoke test for the AEO engine (runs in CI, no keys, no network
 * beyond a failed site fetch): prompts, simulated engine, analysis, scoring,
 * fixes, report rendering and storage encoding round-trip.
 *
 *   npm run aeo:smoke
 */
import assert from "node:assert/strict";
import { ALL_ENGINES } from "./engines";
import { ANSWER_ENGINES } from "../../lib/answerEngines";
import { runAudit } from "./audit";
import { renderReport } from "./report";
import { buildPrompts } from "./prompts";
import { parseRobots } from "./technical";
import { sameBusiness, locateSubject } from "./analyze";
import { encodeAudit, decodeAudit } from "../../lib/auditStore";
import { subjectOf } from "./deliver";
import { validateIntake } from "../../lib/intake";
import type { ClientRecord } from "../../lib/clients";

async function main() {
  // Pure units
  const subject = { leadId: "smoke", business: "Cronulla Rapid Plumbing", suburb: "Cronulla NSW", trade: "Plumber", website: null };
  assert.deepEqual(ALL_ENGINES.map((engine) => engine.label), [...ANSWER_ENGINES], "site engine list matches the engines the audit calls");
  assert.equal(buildPrompts(subject, "mini").length, 5);
  assert.ok(buildPrompts(subject, "full").length >= 20, "full audit has 20+ questions");
  assert.ok(buildPrompts(subject, "mini")[0].text.includes("Cronulla"), "suburb state suffix stripped, suburb kept");

  const robots = parseRobots("User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n");
  assert.equal(robots.GPTBot, false);
  assert.equal(robots.PerplexityBot, true);

  assert.ok(sameBusiness("Cronulla Rapid Plumbing Pty Ltd", "Cronulla Rapid Plumbing"));
  assert.ok(!sameBusiness("Bayview Services Co", "Cronulla Rapid Plumbing"));
  assert.ok(!sameBusiness("Sydney Plumbing", "Cronulla Rapid Plumbing"));
  assert.ok(sameBusiness("Rapid Plumbing Cronulla", "Cronulla Rapid Plumbing"));
  assert.deepEqual(locateSubject("Cronulla Rapid Plumbing", null, "x", [], ["A Co", "Cronulla Rapid Plumbing"]), { mentioned: true, position: 2 });

  // Intake: business name, trade and suburb are required, never defaulted; website and phone are optional but checked
  const form = { business: "Cronulla Rapid Plumbing", email: "owner@example.com", website: "example.com.au", trade: "Plumber", suburb: "Cronulla NSW" };
  const okIntake = validateIntake(form);
  assert.ok(okIntake.ok && okIntake.value.website === "https://example.com.au/" && okIntake.value.business === "Cronulla Rapid Plumbing");
  for (const blank of ["trade", "suburb"] as const) {
    const r = validateIntake({ ...form, [blank]: "   " });
    assert.ok(!r.ok && r.error === `Please add your ${blank}.`, `blank ${blank} rejected`);
  }
  const both = validateIntake({ business: "X", email: "owner@example.com", website: "example.com.au" });
  assert.ok(!both.ok && both.error === "Please add your trade and suburb.");
  const noBusiness = validateIntake({ ...form, business: " " });
  assert.ok(!noBusiness.ok && noBusiness.error === "Please add your business name.", "business name is required even with a website");
  assert.ok(!validateIntake({ ...form, email: "nope" }).ok, "bad email rejected");
  assert.ok(validateIntake({ ...form, website: "" }).ok, "website is optional");
  assert.ok(!validateIntake({ ...form, website: "not a site" }).ok, "a given website must be valid");
  for (const phone of ["0412 345 678", "+61 412 345 678", "(02) 9123 4567", "61-3-9123-4567"]) assert.ok(validateIntake({ ...form, phone }).ok, `phone ${phone} accepted`);
  for (const phone of ["12345", "0412 345 67", "0512 345 678", "call me"]) assert.ok(!validateIntake({ ...form, phone }).ok, `phone ${phone} rejected`);
  assert.ok(validateIntake({ ...form, email: "" }, { emailOptional: true }).ok, "checkout may leave email to Stripe");
  const record = (fields: Record<string, string>) => ({ id: "rec1", fields: { LeadId: "L1", Email: "a@b.co", ...fields } }) as unknown as ClientRecord;
  assert.equal(subjectOf(record({ Business: "X", Category: "", Region: "Cronulla" })), null, "no trade → no audit");
  assert.equal(subjectOf(record({ Business: "X", Category: "Plumber" })), null, "no suburb → no audit");
  assert.deepEqual(
    { trade: subjectOf(record({ Business: "X", Category: " Plumber ", Region: "Cronulla" }))?.trade, suburb: subjectOf(record({ Business: "X", Category: "Plumber", Region: "Cronulla" }))?.suburb },
    { trade: "Plumber", suburb: "Cronulla" },
  );

  // End to end, simulated
  process.env.GOOGLE_PLACES_API_KEY = "";
  for (const tier of ["mini", "full"] as const) {
    const r = await runAudit(subject, tier, { simulate: true });
    assert.ok(r.simulated);
    assert.equal(r.answers.length, r.prompts.length);
    assert.ok(r.score.shareOfAnswer > 0 && r.score.shareOfAnswer < 1, "simulated engine names the subject sometimes");
    assert.ok(r.competitors.length >= 3);
    assert.ok(r.fixes.some((f) => f.title.toLowerCase().includes("website")), "no-website fix present");
    const html = renderReport(r, { upgradeUrl: "https://example.com/buy" });
    assert.ok(html.startsWith("<!DOCTYPE html>") && html.includes("Cronulla Rapid Plumbing") && html.includes("Simulated data"));
    const back = decodeAudit(encodeAudit(r));
    assert.equal(back?.score.overall, r.score.overall);
    console.log(`✓ ${tier}: ${r.prompts.length} questions · share ${Math.round(r.score.shareOfAnswer * 100)}% · score ${r.score.overall} · ${r.fixes.length} fixes · ${html.length} bytes`);
  }
  console.log("AEO smoke test passed.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
