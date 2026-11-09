import type { AuditResult, Fix } from "./types";
import { competitorReviewMedian } from "./score";
import { domainOf } from "./analyze";

/**
 * Deterministic fix plan: every recommendation is traceable to a measured gap,
 * so the report never contains generic filler. Ordered by priority, then
 * horizon. The Fix Sprint SOP (ops/sops/fix-sprint.md) executes this list.
 */
export function buildFixes(r: Omit<AuditResult, "fixes" | "summary">): Fix[] {
  const fixes: Fix[] = [];
  const { site, gbp, subject, competitors, citedDomains, score } = r;
  const sub = subject.suburb;
  const trade = subject.trade.toLowerCase();

  if (!subject.website || !site.reachable) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: subject.website ? "Get your website back online" : "Get a website AI can read",
      why: "AI assistants lean on websites to decide who to recommend. Without one they can only go on directory listings and reviews.",
      how: `A fast, simple site with a page for each service you offer in ${sub}, your phone number, service area, and structured data.`,
      owner: "GrowVera",
    });
  }

  const blocked = Object.entries(site.aiCrawlers).filter(([, ok]) => !ok).map(([bot]) => bot);
  if (blocked.length) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Stop blocking AI assistants from reading your site",
      why: `Your robots.txt blocks ${blocked.join(", ")}. Those assistants can't read your site, so they can't recommend you from it.`,
      how: "Update robots.txt to allow these crawlers. It takes five minutes.",
      owner: "GrowVera",
    });
  }

  if (!gbp.found) {
    fixes.push({
      priority: 1,
      horizon: 30,
      title: "Claim and complete your Google Business Profile",
      why: "We couldn't find a Google Business Profile for you. AI assistants use Google's local data heavily for 'near me' questions.",
      how: "Claim the profile, set your exact service categories, service area, hours, photos and website link.",
      owner: "You",
    });
  } else {
    if (!gbp.hasHours) {
      fixes.push({ priority: 2, horizon: 30, title: "Add opening hours to your Google profile", why: "Urgent questions ('open now', 'today') favour businesses with published hours.", how: "Add regular and after-hours/emergency hours.", owner: "You" });
    }
    const bar = Math.max(30, competitorReviewMedian(competitors));
    if ((gbp.reviews ?? 0) < bar) {
      fixes.push({
        priority: 1,
        horizon: 60,
        title: `Close the review gap: ${gbp.reviews ?? 0} reviews vs about ${Math.round(bar)} for the businesses AI recommends`,
        why: "Review volume and recency are among the strongest signals AI assistants repeat when they recommend a local business.",
        how: "A simple review request after every completed job, by SMS and email, with a direct link.",
        owner: "GrowVera",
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
      owner: "GrowVera",
    });
  }

  if (site.reachable && !site.hasFaq) {
    fixes.push({
      priority: 2,
      horizon: 30,
      title: "Publish answers to the exact questions customers ask AI",
      why: "Assistants quote pages that directly answer the question. Right now no page on your site does.",
      how: `An FAQ and service pages answering questions like "${r.prompts[0]?.text ?? `best ${trade} in ${sub}`}", in plain language, with FAQPage schema.`,
      owner: "GrowVera",
    });
  }

  if (site.reachable && !(site.mentionsSuburb && site.mentionsTrade)) {
    fixes.push({
      priority: 2,
      horizon: 30,
      title: `Say clearly that you're ${trade === "real estate agent" ? "an agent" : `a ${trade}`} in ${sub}`,
      why: "Your homepage doesn't clearly state your trade and suburb, so AI can't easily match you to local questions.",
      how: "Put the trade and suburbs served in the title, headline, and first paragraph.",
      owner: "GrowVera",
    });
  }

  const mine = domainOf(subject.website);
  const directories = citedDomains.filter((d) => d.domain !== mine).slice(0, 6);
  if (directories.length) {
    fixes.push({
      priority: score.shareOfAnswer < 0.2 ? 1 : 2,
      horizon: 60,
      title: "Get listed on the sites AI actually cites",
      why: `When AI answered these questions it pulled from: ${directories.map((d) => d.domain).join(", ")}.`,
      how: "Create or complete profiles on each, with consistent name, address and phone, and gather reviews there too.",
      owner: "GrowVera",
    });
  }

  if (competitors.length && score.shareOfAnswer < 0.5) {
    const top = competitors.slice(0, 3).map((c) => c.name).join(", ");
    fixes.push({
      priority: 2,
      horizon: 90,
      title: "Out-earn the competitors AI names instead of you",
      why: `${top} come up most often. Their advantage is usually reviews, mentions on cited sites, and pages that answer the question.`,
      how: "Match their review volume, appear on the same cited sources, and publish more specific service pages than they have.",
      owner: "GrowVera",
    });
  }

  if (site.reachable && !site.llmsTxt) {
    fixes.push({
      priority: 3,
      horizon: 90,
      title: "Add an llms.txt file",
      why: "A plain-text summary for AI crawlers. It's cheap to add, but evidence of impact is still thin, so it's low priority.",
      how: "A short file listing your services, service area and key pages.",
      owner: "GrowVera",
    });
  }

  return fixes.sort((a, b) => a.priority - b.priority || a.horizon - b.horizon);
}

export function buildSummary(r: Omit<AuditResult, "summary">): string {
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
