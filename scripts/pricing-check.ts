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
import { FOUNDING_FREE_AUDITS, OFFERS, PLAN_AMOUNTS, getOffer } from "../lib/tiers";
import {
  GST_LINE,
  PRICING_DESCRIPTION,
  PUBLIC_PLANS,
  fullAuditSummary,
  planPriceLabel,
  pricingStructuredData,
  publicLadderText,
} from "../lib/plans";
import PricingPage from "../app/pricing/page";
import AuditPage from "../app/audit/page";
import Footer from "../components/Footer";
import HomeView from "../components/home/HomeView";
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
  // Owner decision 18 Nov 2026: Free A$0 · Full Audit A$250 one-off · Managed custom price.
  assert.equal(getOffer("audit")?.price, 250);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => plan.id), ["free", "audit", "managed"]);
  assert.deepEqual(PUBLIC_PLANS.map((plan) => planPriceLabel(plan)), ["A$0", "A$250", "Custom price"]);
  assert.equal(PLAN_AMOUNTS.auditCreditDays, 30);
  assert.equal(FOUNDING_FREE_AUDITS, 10);
  assert.equal("yearly" in PLAN_AMOUNTS, false);
  assert.ok(PRICING_DESCRIPTION.length > 0 && PRICING_DESCRIPTION.length <= 160);
  assert.notEqual(PRICING_DESCRIPTION, SITE.description);
  assert.ok(PUBLIC_PLANS.every((plan) => plan.cta === "free-check" || plan.cta === "book" || plan.cta === "audit"));
  assert.equal(LEGAL_IDENTITY.gstRegistered, false);
  assert.equal(LEGAL_IDENTITY.abn, SITE.abn);

  const ladder = publicLadderText();
  assert.match(ladder, /A\$250/);
  assert.match(ladder, /Custom price/);
  assert.doesNotMatch(ladder, /A\$79|A\$249|A\$790|A\$590|\bMonitor\b|\bBuild\b/);
  assert.match(fullAuditSummary(), /A\$250/);
  assert.doesNotMatch(ladder, /A\$2,?490|A\$790 a year|yearly/i);
  assert.doesNotMatch(ladder, /refund|buy now|stripe|checkout/i);
  assertClean("ladder text", ladder);

  const ld = JSON.stringify(pricingStructuredData());
  assert.equal(ld.includes('"@type":"Offer"'), false);
  assert.equal(ld.includes("AggregateRating"), false);
  assert.doesNotMatch(ld, /79|149|249|250|590|790/);

  const pricing = renderToStaticMarkup(createElement(PricingPage));
  assertClean("pricing page", pricing);
  assert.match(pricing, /A\$250/);
  assert.match(pricing, /Custom price/);
  assert.doesNotMatch(pricing, /A\$79|A\$249|A\$790|A\$590|\bMonitor\b|\bBuild\b/);
  assert.match(pricing, /10 customer-style questions/);
  assert.match(pricing, /3 AI assistants, 3 times each/);
  assert.match(pricing, />90</);
  assert.match(pricing, /Run my free check/);
  assert.match(pricing, /href="\/audit#check"/);
  assert.doesNotMatch(pricing.replace(/<script[\s\S]*?<\/script>/g, " "), /20\+|AEO score|30\/60\/90|\bschema\b|crawler/i);

  const home = renderToStaticMarkup(createElement(HomeView, { paidAudit: false }));
  assert.match(home, /A\$250/);
  assert.match(home, /Custom price/);
  assert.doesNotMatch(home, /A\$79|A\$249|A\$790|A\$590|\bMonitor\b|\bBuild\b/);
  assert.match(pricing, new RegExp(GST_LINE.replace(/[.]/g, "\\.")));
  assert.match(pricing, /Free AI Check/);
  assert.match(pricing, /https:\/\/cal\.com\/growvera\/book-audit/);
  assert.match(pricing, /Book a call with Basem/);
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
  assert.match(audit, /A\$250/);
  assert.match(audit, /Managed is custom-priced/);
  assert.doesNotMatch(audit, /A\$79|A\$249|A\$790|A\$590|\bMonitor\b|\bBuild\b/);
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
  assert.doesNotMatch(footer, /#full-audit|A\$149|A\$250/);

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
