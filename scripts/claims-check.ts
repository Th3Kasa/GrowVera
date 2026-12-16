/**
 * Truthful-claims guard, run by `npm run seo:check`. Fails when a banned phrase
 * (timing promise, guarantee, refund promise, doubling, result promise) or an
 * engine name outside PUBLIC_ENGINES reaches customer-facing text:
 *
 *   - public page and component source (literal copy, including OG image text)
 *   - generated copy: site description, FAQ, offers, JSON-LD
 *   - every system email, rendered from a simulated audit
 *   - the client report template, rendered from a simulated audit
 *   - public/llms.txt, the customer-facing agent playbooks under ops/ and the
 *     outreach draft examples in ops/drafts/examples/
 *
 * The rendered-page version of the same guard is in scripts/seo-html-check.mjs.
 * Phrases and the ACL allowlist live in src/lib/claims.ts.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { APPROVED_SENTENCES, FOUNDER_PROFILE_URLS, findBannedClaims, findNamedBannedPhrases, formatClaimHits, type ClaimOptions } from "../src/lib/claims";
import { describeEnginesUsed, formatEngineList, hiddenEngines, publicEngines } from "../src/lib/answerEngines";
import { FAQS, OFFERS } from "../src/lib/tiers";
import { publicLadderText, pricingStructuredData } from "../src/lib/plans";
import { SITE, siteDescription, structuredData } from "../src/lib/site";
import { COMPLIANCE_FOOTER } from "../src/lib/clientMail";
import { LEGAL_PARTY_LINE } from "../src/lib/legalParty";
import { OFFER_PLACES_LINE, OFFER_SENTENCES } from "../src/lib/offerSentences";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Agent playbooks whose text is sent or posted to customers, or tells the bot what to promise them. */
export const CUSTOMER_FACING_PLAYBOOKS = [
  "ops/skills/client-comms.md",
  "ops/skills/acquisition-playbook.md",
  "ops/skills/refunds-guarantee.md",
  "ops/skills/delivery-design.md",
  "ops/agents/acquisition.md",
  "ops/agents/client_relations.md",
  "ops/agents/ceo.md",
  "ops/drafts/README.md",
];

/** Source files whose string literals are customer-facing copy. Engine names are checked on rendered output instead. */
const COPY_SOURCES = ["pipeline/aeo/fixes.ts", "pipeline/pitcher.ts"];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

/** Public pages and components. /admin and API routes are not customer-facing copy. */
function publicSources(): string[] {
  const app = walk(join(root, "src", "app")).filter((path) => /\.tsx$/.test(path) && !/[\\/]app[\\/](admin|api)[\\/]/.test(path));
  const components = walk(join(root, "src", "components")).filter((path) => path.endsWith(".tsx"));
  return [...app, ...components];
}

function selfTest() {
  const bad = [
    "Results in about 15 minutes.",
    "Your report arrives in minutes.",
    "We'll email it within 6 hours.",
    "Refund if not emailed within 3 business days.",
    "Money-back guarantee.",
    "Full refund, no questions asked.",
    "If your share hasn't doubled you get every cent back.",
    "We get you recommended by AI.",
    "You are losing jobs to the plumber down the road.",
    "Act now: only 3 spots left.",
    "Plumber One is better than you.",
    "The Fix Sprint is closed.",
    "If it is not delivered, we make it good or credit that month.",
    "MORKOS, BASEM EZZAT",
    // Loss claims with an amount or a number between the verb and the noun (owner rule 11 Nov 2026, widened 9 Dec 2026).
    "You are losing $15,000 jobs a year.",
    "Your website lost 3 leads last month.",
    "Your phone missed 12 calls on weekends.",
    "You are missing A$40k of work each year.",
    "Stop wasting your paid leads.",
    "Stop wasting leads on the wrong suburbs.",
  ];
  for (const text of bad) assert.ok(findBannedClaims(text, { engines: false }).length > 0, `guard missed: ${text}`);
  for (const text of ["Results in about 15 minutes.", "Ready in minutes.", "fifteen", "We doubled it.", "Full refund today.", "A money-back offer.", "Book a Fix Sprint.", "we make it good", "credit that month", "MORKOS, BASEM EZZAT"]) {
    assert.ok(findNamedBannedPhrases(text).length > 0, `named guard missed: ${text}`);
  }
  assert.deepEqual(findNamedBannedPhrases("Book a call with Basem. $537 comes off the first month."), [], "founder first name and the audit credit are not the banned lines");
  // Legal party (owner decision 18 Nov 2026): the exact line passes only with allowLegalParty, which only /terms uses.
  const party = `These Terms are between you and ${LEGAL_PARTY_LINE} (ABN 50 329 139 726).`;
  assert.ok(findBannedClaims(party, { engines: false }).length > 0, "legal party must fail without the /terms allowance");
  assert.ok(findNamedBannedPhrases(party).length > 0, "legal party must fail the named guard without the /terms allowance");
  assert.deepEqual(findBannedClaims(party, { engines: false, allowLegalParty: true }), [], "legal party line must pass on /terms");
  assert.deepEqual(findNamedBannedPhrases(party, { allowLegalParty: true }), [], "legal party line must pass the named guard on /terms");
  for (const loose of ["Contact Basem Morkos directly.", "MORKOS, BASEM EZZAT", `${LEGAL_PARTY_LINE}. Also Morkos again.`]) {
    assert.ok(findBannedClaims(loose, { engines: false, allowLegalParty: true }).length > 0, `allowance must not cover: ${loose}`);
    assert.ok(findNamedBannedPhrases(loose, { allowLegalParty: true }).length > 0, `named allowance must not cover: ${loose}`);
  }
  // Founder profile link: the exact URL passes, the surname elsewhere still fails.
  for (const url of FOUNDER_PROFILE_URLS) {
    const payload = `{"href":"${url}","target":"_blank"}`;
    assert.deepEqual(findBannedClaims(payload, { engines: false }), [], `profile URL must pass: ${url}`);
    assert.deepEqual(findNamedBannedPhrases(payload), [], `profile URL must pass the named guard: ${url}`);
    assert.ok(findNamedBannedPhrases(`${payload} Basem Morkos`).length > 0, "surname outside the profile URL must still fail");
  }
  assert.ok(findNamedBannedPhrases("https://www.linkedin.com/in/basem-morkos-2/").length > 0, "only the exact profile URL passes");
  const allowed = [
    "Our services come with guarantees that cannot be excluded under the Australian Consumer Law.",
    "Consumer guarantees under the Australian Consumer Law apply where the law says they apply.",
    "GrowVera does not guarantee a Google ranking. There is no guarantee of placement. Naming is not guaranteed.",
    "We aim to respond to an access request within 30 days.",
    "Reply STOP and I'll remove you within 2 business days.",
    "Plumber One was named in 3 of the 10 answers.",
    "Book a call with Basem.",
    // Ladder wording (owner decision 9 Dec 2026): a plain disclaimer and the minimum term pass.
    "We do not guarantee more enquiries, more installs or a place in any search or AI answer.",
    "The three packages are month to month, with no minimum term.",
    "The three packages are month to month, with no minimum term. There is no setup fee.",
  ];
  for (const text of allowed) assert.deepEqual(findBannedClaims(text, { engines: false }), [], `guard over-matched: ${text}`);

  // Approved sentences (allowlist in src/lib/claims.ts): each passes as written.
  assert.equal(APPROVED_SENTENCES.length, 1, "approved sentence list changed");
  for (const sentence of APPROVED_SENTENCES) assert.deepEqual(findBannedClaims(sentence, { engines: false }), [], `approved sentence failed: ${sentence}`);
  // Each variant must still fail: one word changed, a truncated sentence, or the wrong promise.
  const scorecardLine = APPROVED_SENTENCES[0];
  const variants = [
    "Delivery guarantee: more enquiries within 7 days.",
    "We guarantee more installs.",
    "Your Scorecard is emailed within 2 business days.",
    "on time or we refund in full",
    "Delivery guarantee: the agreed work list is delivered within 7 days of scope sign-off, on time or we refund every cent.",
    scorecardLine.replace("within 2 business days", "within 5 business days"),
  ];
  for (const variant of variants) assert.ok(findBannedClaims(variant, { engines: false }).length > 0, `approved-sentence variant passed: ${variant}`);
  // Offer sentences (src/lib/offerSentences.ts) must pass on their own. They are not added to APPROVED_SENTENCES,
  // because that list is stripped before the banned rules run and would loosen the gate.
  for (const sentence of OFFER_SENTENCES) assert.deepEqual(findBannedClaims(sentence, { engines: false }), [], `offer sentence failed: ${sentence}`);
  assert.ok(OFFER_PLACES_LINE.includes("No guarantee."), "offer places line must keep its exact disclaimer");
  // An approved sentence inside a paragraph with clean text passes.
  const embedded = `<p>Booked is $990 a month.</p><p>${scorecardLine}</p><p>Book a call with Basem.</p>`;
  assert.deepEqual(findBannedClaims(embedded, { engines: false }), [], "approved sentence embedded in clean page text must pass");

  assert.deepEqual(publicEngines(""), []);
  assert.deepEqual(publicEngines(" chatgpt, Perplexity ,Bard,ChatGPT"), ["ChatGPT", "Perplexity"]);
  assert.deepEqual(hiddenEngines("ChatGPT,Perplexity"), ["Grok", "Gemini"]);
  assert.equal(formatEngineList([]), "AI assistants");
  assert.equal(formatEngineList(["ChatGPT", "Perplexity"]), "ChatGPT and Perplexity");
  assert.equal(describeEnginesUsed(["ChatGPT", "Grok", "Perplexity"], ["ChatGPT", "Perplexity"]), "ChatGPT, Perplexity and 1 other AI assistant");
  assert.equal(describeEnginesUsed(["Grok", "Gemini"], []), "2 AI assistants");
  const pair: ClaimOptions = { publicEnginesRaw: "ChatGPT,Perplexity" };
  assert.deepEqual(findBannedClaims("Ask ChatGPT, Grok, Perplexity or Gemini.", pair).map((hit) => hit.match), ["Grok", "Gemini"]);
  assert.deepEqual(findBannedClaims("Grokbot runs the agents.", pair), [], "agent platform name is not the Grok engine");
}

async function generatedEmailsAndReports(): Promise<[string, string][]> {
  // Offline: simulated engine, no Places lookup, no website fetch.
  process.env.GOOGLE_PLACES_API_KEY = "";
  const { runAudit } = await import("../pipeline/aeo/audit");
  const { renderReport } = await import("../pipeline/aeo/report");
  const emails = await import("../pipeline/aeo/emails");
  const subject = { leadId: "claims", business: "Cronulla Rapid Plumbing", suburb: "Cronulla NSW", trade: "Plumber", website: null };
  const out: [string, string][] = [];
  for (const tier of ["mini", "full"] as const) {
    const r = await runAudit(subject, tier, { simulate: true });
    // Recorded AI answers are quoted evidence, not our claims: check the template around them.
    const template = { ...r, answers: r.answers.map((a) => ({ ...a, text: "Recorded answer." })) };
    out.push([`report (${tier}, upgrade link)`, renderReport(template, { upgradeUrl: "https://example.com/buy" })]);
    out.push([`report (${tier}, reply link)`, renderReport(template)]);
    if (tier === "mini") {
      for (const paid of [false, true]) {
        const mail = emails.miniDelivered(r, "https://example.com/r", "claims", paid);
        out.push([`email miniDelivered (paid audit ${paid ? "on" : "off"})`, `${mail.subject}\n${mail.text}`]);
      }
    } else {
      const mail = emails.fullDelivered(r, "https://example.com/r");
      out.push(["email fullDelivered", `${mail.subject}\n${mail.text}`]);
    }
  }
  for (const [name, mail] of [
    ["auditPaidWelcome", emails.auditPaidWelcome("Cronulla Rapid Plumbing")],
  ] as const) {
    out.push([`email ${name}`, `${mail.subject}\n${mail.text}`]);
  }
  out.push(["email compliance footer", COMPLIANCE_FOOTER]);
  return out;
}

export async function checkClaims(): Promise<void> {
  selfTest();
  const failures: string[] = [];
  const scan = (label: string, text: string, options?: ClaimOptions) => failures.push(...formatClaimHits(label, findBannedClaims(text, options)));

  for (const path of publicSources()) scan(relative(root, path), readFileSync(path, "utf8"), { engines: false });
  for (const path of COPY_SOURCES) scan(path, readFileSync(join(root, path), "utf8"), { engines: false });

  scan("SITE.description", SITE.description);
  for (const paid of [false, true]) {
    scan(`siteDescription (paid audit ${paid ? "on" : "off"})`, siteDescription(paid));
    scan(`structuredData (paid audit ${paid ? "on" : "off"})`, JSON.stringify(structuredData(paid)));
  }
  scan("FAQS", FAQS.map((item) => `${item.q}\n${item.a}`).join("\n"));
  scan("public ladder", publicLadderText());
  scan("pricing structured data", JSON.stringify(pricingStructuredData()));
  const pricingLd = JSON.stringify(pricingStructuredData());
  // Offers carry only the prices shown on /pricing (scripts/pricing-check.ts). Never rating or review markup.
  assert.equal(pricingLd.includes("AggregateRating"), false);
  assert.equal(/"@type":"Review"/.test(pricingLd), false);
  for (const offer of OFFERS) {
    scan(`offer ${offer.id}`, [offer.name, offer.outcome, offer.desc, ...offer.includes, offer.turnaround, offer.guarantee, offer.priceNote].join("\n"));
  }
  scan("structuredData", JSON.stringify(structuredData()));
  scan("public/llms.txt", readFileSync(join(root, "public/llms.txt"), "utf8"));
  for (const path of CUSTOMER_FACING_PLAYBOOKS) scan(path, readFileSync(join(root, path), "utf8"));
  // Outreach draft examples the bots copy (the full pre-send lint is npm run outreach:lint).
  for (const path of walk(join(root, "ops/drafts/examples")).filter((p) => p.endsWith(".md"))) scan(relative(root, path), readFileSync(path, "utf8"));
  for (const [label, text] of await generatedEmailsAndReports()) scan(label, text);

  if (failures.length) {
    throw new Error(`Truthful-claims guard failed (${failures.length}):\n${failures.join("\n")}`);
  }
  console.log(`claims check passed (PUBLIC_ENGINES=${publicEngines().join(",") || "none"})`);
}
