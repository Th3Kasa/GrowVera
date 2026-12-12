/**
 * Offline smoke test for the AEO engine (runs in CI, no keys, no network
 * beyond a failed site fetch): prompts, simulated engine, analysis, scoring,
 * fixes, report rendering and storage encoding round-trip, and that checks
 * call only approved engines (configured AND in PUBLIC_ENGINES).
 *
 *   npm run aeo:smoke
 */
import assert from "node:assert/strict";
import { ALL_ENGINES, approvedEngines, enginesFor } from "./engines";
import { ANSWER_ENGINES } from "../../src/lib/answerEngines";
import { runAudit } from "./audit";
import { renderReport } from "./report";
import { buildPrompts } from "./prompts";
import { enquiryFacts, lookupNearby, parseRobots } from "./technical";
import { buildFixes } from "./fixes";
import { findBannedClaims } from "../../src/lib/claims";
import { sameBusiness, locateSubject } from "./analyze";
import { encodeAudit, decodeAudit } from "../../src/lib/auditStore";
import { holdForNoApprovedEngine, NO_APPROVED_ENGINE_NOTE, planSweep, subjectOf } from "./deliver";
import { validateIntake } from "../../src/lib/intake";
import { UNSENT_STATUS, type ClientRecord } from "../../src/lib/clients";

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
  // Scorecard: enquiry path from HTML, the nearby lookup with no key, fixes from the new gaps, and the section order.
  const withEnquiry = `<html><body><a href="/quote">Get a quote</a><a href="tel:0412345678">Call</a><form action="/enquire"><input type="tel" name="phone"></form></body></html>`;
  assert.deepEqual(enquiryFacts(withEnquiry), { hasTapToCall: true, hasEnquiryForm: true, quotePathOnHome: true });
  const bareHtml = `<html><body>${"<p>filler</p>".repeat(200)}<a href="/about">About us</a><form><input name="q"></form></body></html>`;
  assert.deepEqual(enquiryFacts(bareHtml), { hasTapToCall: false, hasEnquiryForm: false, quotePathOnHome: false });
  const lateQuote = `<html><body>${"<p>filler</p>".repeat(200)}<a href="/quote">Get a quote</a></body></html>`;
  assert.equal(enquiryFacts(lateQuote).quotePathOnHome, false, "a quote link below the first third does not count");
  assert.deepEqual(await lookupNearby("solar installer", "Penrith NSW", "Sample Solar"), [], "no Places key: no nearby businesses");

  const sim = await runAudit(subject, "mini", { simulate: true });
  assert.equal(sim.nearby?.length, 3, "simulated audit has 3 nearby businesses");
  assert.ok(sim.nearby!.every((n) => n.name.startsWith("Sample")), "nearby names are made up");
  const gapSite = { ...sim.site, reachable: true, https: true, hasTapToCall: false, hasEnquiryForm: false, quotePathOnHome: false, hasLocalBusinessSchema: true, hasFaq: true, llmsTxt: true, aiCrawlers: {} };
  const gapInput = { ...sim, subject: { ...sim.subject, website: "https://example.com.au/" }, site: gapSite, gbp: { found: true, name: subject.business, rating: 4.5, reviews: 10, hasHours: true } };
  const gapTitles = buildFixes({ ...gapInput, nearby: [{ name: "Sample A", reviews: 100 }, { name: "Sample B", reviews: 200 }, { name: "Sample C", reviews: 300 }] }).map((f) => f.title);
  for (const title of ["Make your phone number a tap-to-call link", "Add an enquiry form", "Put a quote link near the top of the home page", "Close the review gap: 10 reviews vs about 200 for nearby businesses"]) {
    assert.ok(gapTitles.includes(title), `fix from the new gaps: ${title}`);
  }
  assert.equal(gapTitles.filter((t) => t.startsWith("Close the review gap")).length, 1, "one review-gap fix, not two");

  const page = renderReport(sim);
  const sections = ["Your website's enquiry path", "Your Google profile against nearby installers", "AI assistant answers (a bonus)", "Your fix plan", "Every answer we recorded"].map((h) => page.indexOf(h));
  assert.ok(sections.every((i) => i > 0) && sections.every((i, n) => n === 0 || sections[n - 1] < i), `sections in order: ${sections.join(", ")}`);
  assert.ok(page.includes("The Scorecard does not time how fast you reply to enquiries"), "timing sentence present");
  assert.deepEqual(findBannedClaims(page, { engines: false }), [], "report text passes the claims rules");
  assert.ok(!page.includes("Managed month") && !page.includes("comes off your first Managed"), "no old audit-credit wording");
  console.log("✓ scorecard: enquiry facts, nearby fallback, new-gap fixes, section order 1 → 2 → 3");

  await approvedEnginesOnly(subject);
  console.log("AEO smoke test passed.");
}

/**
 * The free check and the full audit call only engines that are configured AND
 * listed in PUBLIC_ENGINES. Every adapter's ask() is replaced with a recorder,
 * so nothing here touches the network.
 */
async function approvedEnginesOnly(subject: { leadId: string; business: string; suburb: string; trade: string; website: null }) {
  const ENGINE_ENV = ["OPENAI_API_KEY", "OPENAI_SEARCH_MODEL", "XAI_API_KEY", "XAI_SEARCH_MODEL", "PERPLEXITY_API_KEY", "PERPLEXITY_MODEL", "GEMINI_API_KEY", "GEMINI_MODEL", "PUBLIC_ENGINES"];
  const savedEnv = Object.fromEntries(ENGINE_ENV.map((k) => [k, process.env[k]]));
  const savedAsk = ALL_ENGINES.map((e) => e.ask);
  const calls: string[] = [];
  ALL_ENGINES.forEach((e) => {
    e.ask = async () => {
      calls.push(e.label);
      return { text: "1. **Harbourside Plumbing & Gas**: well reviewed.\n2. **Southern Cross Trades**: fast call-outs.", citations: [] };
    };
  });
  try {
    // Every engine has a key and a model; only Perplexity has passed QA.
    for (const k of ENGINE_ENV) process.env[k] = "test-not-real";
    process.env.PUBLIC_ENGINES = "Perplexity";
    assert.deepEqual(approvedEngines().map((e) => e.label), ["Perplexity"]);
    assert.deepEqual(enginesFor("mini").map((e) => e.label), ["Perplexity"], "free check: configured AND public only");
    assert.deepEqual(enginesFor("full").map((e) => e.label), ["Perplexity"], "full audit: configured AND public only");
    for (const tier of ["mini", "full"] as const) {
      calls.length = 0;
      const r = await runAudit(subject, tier);
      assert.equal(r.simulated, false);
      assert.deepEqual(r.engines, ["Perplexity"]);
      assert.ok(calls.length > 0 && calls.every((label) => label === "Perplexity"), `${tier}: an engine with a key but not in PUBLIC_ENGINES was called: ${[...new Set(calls)].join(", ")}`);
    }

    // A public engine without a key is not called either; the free check still caps at three.
    process.env.PUBLIC_ENGINES = "ChatGPT,Grok,Perplexity,Gemini";
    assert.deepEqual(enginesFor("mini").map((e) => e.label), ["ChatGPT", "Grok", "Perplexity"]);
    assert.deepEqual(enginesFor("full").map((e) => e.label), ["ChatGPT", "Grok", "Perplexity", "Gemini"]);
    process.env.GEMINI_API_KEY = "";
    process.env.PUBLIC_ENGINES = "Gemini,Grok";
    assert.deepEqual(enginesFor("mini").map((e) => e.label), ["Grok"]);

    // PUBLIC_ENGINES unset: keys alone approve nothing, and runAudit calls no engine.
    delete process.env.PUBLIC_ENGINES;
    assert.deepEqual(enginesFor("mini"), []);
    calls.length = 0;
    const fallback = await runAudit(subject, "mini");
    assert.equal(fallback.simulated, true, "no approved engine: never a live call");
    assert.deepEqual(calls, []);

    // Delivery runner with no approved engine: fresh audits are held (not run), each lead gets one note,
    // the founder gets one alert across repeated sweeps, and the status is left queued.
    const lead = (id: string, fields: Record<string, string>) =>
      ({ id, fields: { LeadId: id, Email: "a@b.co", Business: "X", Category: "Plumber", Region: "Cronulla", ...fields } }) as unknown as ClientRecord;
    const stored = await runAudit(subject, "mini", { simulate: true });
    const queue = [
      lead("rec1", { Status: "mini_requested" }),
      lead("rec2", { Status: "audit_paid" }),
      lead("rec3", { Status: UNSENT_STATUS.mini, AuditData: encodeAudit(stored), ReportUrl: "https://example.test/r" }),
    ];
    assert.deepEqual(planSweep(queue, 1).run.length, 3, "with an approved engine everything runs");
    const plan = planSweep(queue, 0);
    assert.deepEqual(plan.hold.map((c) => c.id), ["rec1", "rec2"], "fresh audits are held");
    assert.deepEqual(plan.run.map((c) => c.id), ["rec3"], "a stored report can still be resent: no engine call");
    const updates: { id: string; fields: Record<string, unknown> }[] = [];
    const alerts: string[] = [];
    const deps = { updateClient: async (id: string, fields: Record<string, unknown>) => void updates.push({ id, fields }), notifyFounder: async (subject: string) => void alerts.push(subject), log: () => {} };
    assert.equal(await holdForNoApprovedEngine(plan.hold, deps), 2);
    assert.equal(await holdForNoApprovedEngine(planSweep(queue, 0).hold, deps), 0, "second sweep: nothing new");
    assert.equal(updates.length, 2, "one note per lead");
    for (const u of updates) {
      assert.deepEqual(Object.keys(u.fields), ["Notes"], "status untouched: not delivered, not failed");
      assert.equal(String(u.fields.Notes).split(NO_APPROVED_ENGINE_NOTE).length - 1, 1);
    }
    assert.equal(alerts.length, 1, "one founder alert, not one per sweep");
    queue.push(lead("rec4", { Status: "mini_requested" }));
    assert.equal(await holdForNoApprovedEngine(planSweep(queue, 0).hold, deps), 1);
    assert.equal(alerts.length, 2, "a newly queued lead alerts once more");
    console.log("✓ checks call only approved engines; none approved → held, one note, one alert");
  } finally {
    ALL_ENGINES.forEach((e, i) => (e.ask = savedAsk[i]));
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
