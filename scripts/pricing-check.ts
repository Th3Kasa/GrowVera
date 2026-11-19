/**
 * Pricing ladder regressions, run by `npm run seo:check`.
 * Renders the pricing page, the audit price block and the footer without booting Next.
 * Checkout stays limited to the existing full-audit offer, and only while its flag is on.
 */
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { findBannedClaims, findNamedBannedPhrases, formatClaimHits } from "../lib/claims";
import { LEGAL_IDENTITY, PUBLIC_IDENTITY_LINE, PUBLIC_STATUS_LINE, SITE } from "../lib/site";
import { FAQS, FOUNDING_FREE_AUDITS, OFFERS, getOffer } from "../lib/tiers";
import {
  GST_LINE,
  PRICING_DESCRIPTION,
  PUBLIC_PLANS,
  planCta,
  planPriceLabel,
  pricingStructuredData,
  publicLadderText,
} from "../lib/plans";
import PricingPage from "../app/pricing/page";
import AuditPage from "../app/audit/page";
import Footer from "../components/Footer";
import HomeView from "../components/home/HomeView";
import BookPage from "../app/book/page";
import { TOP3_LIMITS, TOP3_NAME, TOP3_TEST } from "../lib/topThree";
import { CHAT_SAMPLES, DASHBOARD_SAMPLE, SAMPLE_BUSINESSES, SAMPLE_LABEL, SEARCH_SAMPLE, dashboardTotals } from "../lib/samplePreview";
import { PUBLIC_STATS, PUBLIC_STATS_SOURCE } from "../lib/publicStats";
import { CaseStudies, ClientLogos, Counters, FounderBio, FounderPhoto, LeadMagnet, PartnerBlock, Reviews, SocialLinks, Testimonials, VideoSlot } from "../components/proof/slots";

function assertClean(label: string, html: string) {
  const banned = findBannedClaims(html, { engines: false });
  assert.deepEqual(banned, [], formatClaimHits(label, banned).join("\n"));
  const named = findNamedBannedPhrases(html);
  assert.deepEqual(named, [], formatClaimHits(label, named).join("\n"));
}

export function checkPricing(): void {
  assert.deepEqual(OFFERS.map((offer) => offer.id), ["mini", "audit"]);
  assert.equal(getOffer("monitor"), undefined);
  assert.equal(getOffer("build"), undefined);
  assert.equal(getOffer("managed"), undefined);
  // Owner decision 19 Nov 2026: Free A$0 · Top 3 Work, A$0 upfront, a price set in writing, paid only once
  // a dated screenshot shows the client in the top 3. The A$537 audit stays in OFFERS for checkout code only.
  assert.equal(getOffer("audit")?.price, 537);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.id), ["free", "top3"]);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => planPriceLabel(plan)), ["A$0", "A$0"]);
  assert.equal(planCta(PUBLIC_PLANS[1]).href, "/book");
  assert.equal(FOUNDING_FREE_AUDITS, 10);
  // Payment is conditional on the result, and the limits always travel with the test.
  assert.match(TOP3_TEST, /dated screenshot/);
  assert.match(TOP3_LIMITS, /cannot promise/);
  for (const faq of FAQS) assert.doesNotMatch(`${faq.q} ${faq.a}`, /A\$537|Full (?:AI Visibility )?Audit|Managed/, `home FAQ still sells the retired audit: ${faq.q}`);
  assert.ok(PRICING_DESCRIPTION.length > 0 && PRICING_DESCRIPTION.length <= 160);
  assert.notEqual(PRICING_DESCRIPTION, SITE.description);
  assert.ok(PUBLIC_PLANS.every((plan) => plan.cta === "free-check" || plan.cta === "book"));
  assert.equal(LEGAL_IDENTITY.gstRegistered, false);
  assert.equal(LEGAL_IDENTITY.abn, SITE.abn);

  const ladder = publicLadderText();
  assert.match(ladder, new RegExp(TOP3_NAME));
  assert.match(ladder, /top 3/);
  assert.doesNotMatch(ladder, /A\$537|A\$79|A\$249|A\$250|A\$790|A\$590|Custom price|\bManaged\b|\bMonitor\b|\bBuild\b/);
  assert.doesNotMatch(ladder, /A\$2,?490|A\$790 a year|yearly/i);
  assert.doesNotMatch(ladder, /refund|buy now|stripe|checkout/i);
  assertClean("ladder text", ladder);

  const ld = JSON.stringify(pricingStructuredData());
  assert.equal(ld.includes('"@type":"Offer"'), false);
  assert.equal(ld.includes("AggregateRating"), false);
  assert.doesNotMatch(ld, /79|149|249|250|537|590|790/);

  const pricing = renderToStaticMarkup(createElement(PricingPage));
  assertClean("pricing page", pricing);
  assert.match(pricing, /Top 3 Work/);
  assert.match(pricing, /dated screenshot/);
  assert.match(pricing, /cannot promise/);
  assert.doesNotMatch(pricing, /A\$537|A\$79|A\$249|A\$250|A\$790|A\$590|Custom price|\bManaged\b|Full Audit|\bMonitor\b|\bBuild\b/);
  assert.match(pricing, /Start with the free check/);
  assert.match(pricing, /href="\/audit#check"/);
  assert.doesNotMatch(pricing.replace(/<script[\s\S]*?<\/script>/g, " "), /20\+|AEO score|30\/60\/90|\bschema\b|crawler/i);

  const home = renderToStaticMarkup(createElement(HomeView, { paidAudit: false }));
  assert.match(home, /Top 3 Work/);
  assert.match(home, /Pay only once you are\./);
  assert.match(home, /dated screenshot/);
  assert.doesNotMatch(home, /A\$537|A\$79|A\$249|A\$250|A\$790|A\$590|Custom price|\bManaged\b|Full (?:AI Visibility )?Audit|\bMonitor\b|\bBuild\b/);
  // Homepage mocks (lib/samplePreview.ts): made-up names only, labelled, and the numbers follow the audit's shape.
  const sampleNames = [
    ...Object.values(SAMPLE_BUSINESSES),
    ...Object.values(CHAT_SAMPLES).flatMap((c) => c.names.map((n) => n.name)),
    ...SEARCH_SAMPLE.results.map((r) => r.title.split(/ [|—] /).find((part) => /^(?:Sample|Example)\b/.test(part)) ?? r.title),
    ...DASHBOARD_SAMPLE.named.map((n) => n.name),
  ];
  for (const name of sampleNames) assert.match(name, /^(?:Sample|Example)\b/, `sample name must read as made up: ${name}`);
  assert.ok(SEARCH_SAMPLE.results.every((r) => r.url.endsWith(".example")), "sample URLs use the reserved .example domain");
  const d = DASHBOARD_SAMPLE;
  assert.equal(d.questions.length, 10);
  assert.deepEqual(["Discovery", "Comparison", "Trust", "Logistics"].map((k) => d.questions.filter((q) => q.kind === k).length), [4, 2, 2, 2]);
  assert.equal(d.totalAnswers, 90);
  assert.equal(d.answersPerRun * d.namedPerRun.length, d.totalAnswers);
  const totals = dashboardTotals(d);
  assert.equal(d.questions.reduce((sum, q) => sum + q.named, 0), totals.named, "question coverage must add up to the named total");
  assert.equal(d.named.find((n) => n.isSubject)?.answers, totals.named, "the subject's bar must equal the named total");
  assert.ok(d.questions.every((q) => q.named <= d.totalAnswers / d.questions.length));
  assertClean("sample preview data", JSON.stringify({ SAMPLE_BUSINESSES, CHAT_SAMPLES, SEARCH_SAMPLE, DASHBOARD_SAMPLE }));
  // Homepage figures (lib/publicStats.ts): each has a source, a date and a link, and the page shows all three.
  assert.ok(PUBLIC_STATS.length >= 1 && PUBLIC_STATS.length <= 4);
  // One source covers every figure (lib/publicStats.ts): named, dated, linked, and shown on the page.
  assert.ok(PUBLIC_STATS_SOURCE.name && PUBLIC_STATS_SOURCE.date && /^https:\/\//.test(PUBLIC_STATS_SOURCE.url), "the figures need a source, date and link");
  assert.ok(home.includes(`href="${PUBLIC_STATS_SOURCE.url}"`) && home.includes(PUBLIC_STATS_SOURCE.date), "home must show the source link and date");
  for (const stat of PUBLIC_STATS) assert.ok(home.includes(stat.figure), `home must show ${stat.figure}`);
  assertClean("public stats", JSON.stringify(PUBLIC_STATS));
  assertClean("home", home);
  assert.ok((home.match(new RegExp(SAMPLE_LABEL, "g")) || []).length >= 4, "every homepage mock carries the made-up-data label");
  assert.doesNotMatch(home, /refund/i);
  assert.equal((home.match(/<h1\b/g) || []).length, 1);
  assert.match(pricing, new RegExp(GST_LINE.replace(/[.]/g, "\\.")));
  assert.match(pricing, /Free AI Check/);
  // Booking goes through the on-site /book page (Cal.com loads there on click).
  assert.match(pricing, /href="\/book"/);
  assert.match(pricing, /Talk to Basem about Top 3 Work/);
  assert.doesNotMatch(pricing, /make it good|credit that month|MORKOS|BASEM EZZAT/i);
  assert.doesNotMatch(pricing, /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly call|implement the fixes|content plan|Q&A pack|available now|coming soon|dashboard|scheduler|tracked weekly/i);
  assert.doesNotMatch(pricing, /buy\.stripe\.com|Buy now|\/api\/checkout|id="full-audit"/);
  assert.doesNotMatch(pricing, /refund/i);
  assert.equal((pricing.match(/<h1\b/g) || []).length, 1);

  const audit = renderToStaticMarkup(createElement(AuditPage));
  assertClean("audit page", audit);
  assert.match(audit, />ACL rights apply</);
  assert.equal((audit.match(/ACL rights apply/g) || []).length, 1);
  assert.doesNotMatch(audit, /refund/i);
  assert.match(audit, /Top 3 Work has no public price\./);
  assert.doesNotMatch(audit, /A\$537|A\$79|A\$249|A\$250|A\$790|A\$590|Custom price|\bManaged\b|full audit|\bMonitor\b|\bBuild\b/i);

  const book = renderToStaticMarkup(createElement(BookPage));
  assertClean("book page", book);
  assert.doesNotMatch(book, /A\$537|\bManaged\b|full audit|the audit/i);
  assert.match(book, /Top 3 Work/);
  assert.doesNotMatch(audit, /buy\.stripe\.com|Buy now|id="full-audit"/);
  assert.doesNotMatch(audit, /WordPress|schema snippets|email support|listings clean-up|pieces a month|readiness scan|monthly call|implement the fixes|content plan|Q&A pack/i);

  const footer = renderToStaticMarkup(createElement(Footer, { paidAudit: false }));
  assertClean("footer", footer);
  assert.equal(PUBLIC_IDENTITY_LINE, "GrowVera, ABN 50 329 139 726");
  assert.equal(PUBLIC_STATUS_LINE, "Sole trader · Not registered for GST · Online only");
  assert.match(footer, /Australian local service businesses/);
  assert.match(footer, /GrowVera, ABN 50 329 139 726/);
  assert.match(footer, /Sole trader · Not registered for GST · Online only/);
  assert.match(footer, /No street address is published\./);
  assert.doesNotMatch(footer, /MORKOS|BASEM EZZAT|Business name registration not confirmed|registered business name/i);
  assert.match(footer, /href="\/pricing"/);
  assert.doesNotMatch(footer, /Sydney, Australia/);
  assert.doesNotMatch(footer, /tel:|04\d{2}\s?\d{3}\s?\d{3}/);
  assert.doesNotMatch(footer, /#full-audit|A\$149|A\$250|A\$537/);

  for (const [name, node] of [
    ["ClientLogos", createElement(ClientLogos)],
    ["CaseStudies", createElement(CaseStudies)],
    ["Testimonials", createElement(Testimonials)],
    ["Reviews", createElement(Reviews)],
    ["Counters", createElement(Counters)],
    ["VideoSlot", createElement(VideoSlot)],
    ["LeadMagnet", createElement(LeadMagnet)],
    ["PartnerBlock", createElement(PartnerBlock)],
    ["FounderPhoto", createElement(FounderPhoto)],
    ["FounderBio", createElement(FounderBio)],
    ["SocialLinks", createElement(SocialLinks)],
  ] as const) {
    assert.equal(renderToStaticMarkup(node), "", `${name} must render nothing while proof data is empty`);
  }

  console.log("pricing check passed");
}
