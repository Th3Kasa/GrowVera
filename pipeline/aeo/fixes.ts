import type { AuditResult, Fix } from "./types";
import { competitorReviewMedian, hasAi } from "./score";
import { domainOf } from "./analyze";

/**
 * Business Profile suspension-risk flags from public data only. Basem checks a
 * wide service area and a visible home address by hand: GbpFacts holds no
 * address and no service area, so nothing is inferred about either here.
 */
export function gbpRiskFlags(r: Pick<AuditResult, "gbp" | "subject">): { flag: string; detail: string }[] {
  const name = r.gbp.found ? (r.gbp.name ?? "").toLowerCase() : "";
  if (!name) return [];
  const suburb = r.subject.suburb.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "").trim().toLowerCase();
  // Stems (first 5 letters) so "Plumber" matches "Plumbing".
  const stems = r.subject.trade.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 4).map((w) => w.slice(0, 5));
  if (suburb && name.includes(suburb) && stems.some((t) => name.includes(t))) {
    return [{ flag: "Business name may be keyword-stuffed", detail: `Your Google profile name, "${r.gbp.name}", includes both your trade and your suburb. Google can suspend a profile whose name is not the name you trade under.` }];
  }
  return [];
}

/**
 * Deterministic fix plan: every recommendation is traceable to a measured gap,
 * so the report never contains generic filler. Ordered by priority, then
 * horizon.
 */
export function buildFixes(r: Omit<AuditResult, "fixes" | "summary">): Fix[] {
  const fixes: Fix[] = [];
  const { site, gbp, subject, competitors, citedDomains, score } = r;
  const ai = hasAi(r); // false for a no-AI mini run: no AI wording and no AI-only fixes
  const sub = subject.suburb;
  const trade = subject.trade.toLowerCase();
  const nearbyMedian = competitorReviewMedian((r.nearby ?? []).map((n) => ({ name: n.name, mentions: 0, rating: n.rating, reviews: n.reviews })));

  // The enquiry path and the nearby review gap come first: they are the Scorecard's first two sections.
  if (site.reachable && !site.hasTapToCall) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Make your phone number a tap-to-call link",
      why: "On a phone, a customer who is ready to ring should be able to tap the number once. A plain number makes them copy it first.",
      how: "Wrap your phone number in a tel: link in the header and on every page that shows it.",
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }
  if (site.reachable && !site.hasEnquiryForm) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Add an enquiry form",
      why: "Without a form, a customer who is not ready to call has no way to send you a question from the site.",
      how: `A short form on the contact page asking for name, phone, suburb and the job, sent to your inbox.`,
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }
  if (site.reachable && !site.quotePathOnHome) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Put a quote link near the top of the home page",
      why: "Most people land on the home page. A quote, enquiry or contact link in the first screen is quick to find on a phone.",
      how: "Add a 'Get a quote' button to the header and near the first screen of the home page.",
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }
  if (gbp.found && nearbyMedian > 0 && (gbp.reviews ?? 0) < nearbyMedian) {
    fixes.push({
      priority: 1,
      horizon: 60,
      title: `Close the review gap: ${gbp.reviews ?? 0} reviews vs about ${Math.round(nearbyMedian)} for nearby businesses`,
      why: "Customers comparing businesses in the same search can see each review count, so a lower count is visible next to yours.",
      how: "A simple review request after every completed job, by SMS and email, with a direct link.",
      owner: "GrowVera", offer: "monthly",
    });
  }

  if (!subject.website || !site.reachable) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: subject.website ? "Get your website back online" : ai ? "Get a website AI can read" : "Get a website customers can find",
      why: ai ? "AI assistants lean on websites to decide who to recommend. Without one they can only go on directory listings and reviews." : "Without a working website, customers can only go on directory listings and reviews.",
      how: `A fast, simple site with a page for each service you offer in ${sub}, your phone number, service area, and structured data.`,
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }

  const blocked = Object.entries(site.aiCrawlers).filter(([, ok]) => !ok).map(([bot]) => bot);
  if (ai && blocked.length) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Stop blocking AI assistants from reading your site",
      why: `Your robots.txt blocks ${blocked.join(", ")}. Those assistants can't read your site, so they can't recommend you from it.`,
      how: "Update robots.txt to allow these crawlers. It is a small change.",
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }

  if (!gbp.found) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Claim and complete your Google Business Profile",
      why: ai ? "We couldn't find a Google Business Profile for you. AI assistants use Google's local data heavily for 'near me' questions." : "We couldn't find a Google Business Profile for you, so customers searching nearby cannot see your rating or reviews.",
      how: "Claim the profile, set your exact service categories, service area, hours, photos and website link.",
      owner: "You", offer: "diy",
    });
  } else {
    if (!gbp.hasHours) {
      fixes.push({ priority: 2, horizon: 30, title: "Add opening hours to your Google profile", why: "Urgent questions ('open now', 'today') favour businesses with published hours.", how: "Add regular and after-hours/emergency hours.", owner: "You", offer: "diy" });
    }
    const bar = Math.max(30, competitorReviewMedian(competitors));
    // The nearby comparison above covers this gap when there is nearby data.
    if (ai && !nearbyMedian && (gbp.reviews ?? 0) < bar) {
      fixes.push({
        priority: 1,
        horizon: 60,
        title: `Close the review gap: ${gbp.reviews ?? 0} reviews vs about ${Math.round(bar)} for the businesses AI recommends`,
        why: "Review volume and recency are among the strongest signals AI assistants repeat when they recommend a local business.",
        how: "A simple review request after every completed job, by SMS and email, with a direct link.",
        owner: "GrowVera", offer: "monthly",
      });
    }
  }

  if (site.reachable && !site.hasLocalBusinessSchema) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Add LocalBusiness structured data",
      why: "Structured data tells machines exactly who you are, what you do, where you work and how to contact you.",
      how: `Add JSON-LD with your business type, services, ${sub} service area, phone, hours and review rating to every page.`,
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }

  if (site.reachable && !site.hasFaq) {
    fixes.push({
      priority: 2,
      horizon: 30,
      title: ai ? "Publish answers to the exact questions customers ask AI" : "Publish answers to the questions customers ask",
      why: ai ? "Assistants quote pages that directly answer the question. Right now no page on your site does." : "A customer with a question looks for a page that answers it directly. Right now no page on your site does.",
      how: `An FAQ and service pages answering questions like "${r.prompts[0]?.text ?? `best ${trade} in ${sub}`}", in plain language, with FAQPage schema.`,
      owner: "GrowVera", offer: "monthly",
    });
  }

  if (site.reachable && !(site.mentionsSuburb && site.mentionsTrade)) {
    fixes.push({
      priority: 2,
      horizon: 30,
      title: `Say clearly that you're ${trade === "real estate agent" ? "an agent" : `a ${trade}`} in ${sub}`,
      why: `Your homepage doesn't clearly state your trade and suburb, so ${ai ? "AI" : "customers"} can't easily match you to local searches.`,
      how: "Put the trade and suburbs served in the title, headline, and first paragraph.",
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }

  const mine = domainOf(subject.website);
  const directories = citedDomains.filter((d) => d.domain !== mine).slice(0, 6);
  if (ai && directories.length) {
    fixes.push({
      priority: score.shareOfAnswer < 0.2 ? 1 : 2,
      horizon: 60,
      title: "Get listed on the sites AI actually cites",
      why: `When AI answered these questions it pulled from: ${directories.map((d) => d.domain).join(", ")}.`,
      how: "Create or complete profiles on each, with consistent name, address and phone, and gather reviews there too.",
      owner: "GrowVera", offer: "monthly",
    });
  }

  if (ai && competitors.length && score.shareOfAnswer < 0.5) {
    const top = competitors.slice(0, 3).map((c) => c.name).join(", ");
    fixes.push({
      priority: 2,
      horizon: 90,
      title: "Out-earn the competitors AI names instead of you",
      why: `${top} come up most often. Their advantage is usually reviews, mentions on cited sites, and pages that answer the question.`,
      how: "Match their review volume, appear on the same cited sources, and publish more specific service pages than they have.",
      owner: "GrowVera", offer: "monthly",
    });
  }

  if (ai && site.reachable && !site.llmsTxt) {
    fixes.push({
      priority: 3,
      horizon: 90,
      title: "Add an llms.txt file",
      why: "A plain-text summary for AI crawlers. It's cheap to add, but evidence of impact is still thin, so it's low priority.",
      how: "A short file listing your services, service area and key pages.",
      owner: "GrowVera", offer: "monthly",
    });
  }

  if (gbpRiskFlags(r).length) {
    fixes.push({
      priority: 2,
      horizon: 30,
      title: "Lower your Business Profile suspension risk",
      why: "Google can suspend a profile whose name or details break its rules, and a suspended profile does not show in local search.",
      how: "Check the profile name matches the name you trade under, then review the address and service-area settings against Google's guidelines.",
      owner: "GrowVera", offer: "enquiry-fix",
    });
  }

  return fixes.sort((a, b) => a.priority - b.priority || a.horizon - b.horizon);
}

export function buildSummary(r: Omit<AuditResult, "summary">): string {
  if (!hasAi(r)) {
    const t0 = r.fixes[0]?.title ?? "";
    return `We checked ${r.subject.business}'s website enquiry path and Google reviews against nearby installers.${t0 ? ` The single biggest fix: ${t0.charAt(0).toLowerCase()}${t0.slice(1)}.` : ""}`;
  }
  const pct = Math.round(r.score.shareOfAnswer * 100);
  const ok = r.answers.filter((a) => !a.error).length;
  const named = r.answers.filter((a) => a.mentioned).length;
  const top = r.competitors[0]?.name;
  const lead =
    named === 0
      ? `Across ${ok} AI answers to questions your customers ask, ${r.subject.business} was not named once.`
      : `${r.subject.business} was named in ${named} of ${ok} AI answers (${pct}%).`;
  const rival = top ? ` The business AI recommends most often instead is ${top}.` : "";
  const t = r.fixes[0]?.title ?? "";
  const first = t ? ` The single biggest fix: ${t.charAt(0).toLowerCase()}${t.slice(1)}.` : "";
  return `${lead}${rival}${first}`;
}
