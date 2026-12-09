import type { AuditPrompt, AuditSubject, AuditTier } from "./types";

/**
 * The customer questions we put to the AI assistants. Phrased the way real
 * people ask: suburb-specific, intent-specific, no brand names. The set is
 * frozen at the first full audit (stored on the lead as PromptSet) so any
 * later measurement can reuse identical questions.
 */

/** Typical jobs per trade, so questions sound like real customer needs. */
const JOBS: Record<string, string[]> = {
  plumber: ["a blocked drain", "a burst pipe", "hot water system replacement", "a leaking tap"],
  electrician: ["a switchboard upgrade", "power outage at home", "installing downlights", "a safety switch that keeps tripping"],
  builder: ["a home extension", "a granny flat", "a knockdown rebuild", "a deck"],
  landscaper: ["a backyard makeover", "new turf", "retaining walls", "garden maintenance"],
  roofer: ["a leaking roof", "roof restoration", "gutter replacement", "storm damage repair"],
  "solar installer": ["a 6.6kW solar system", "a home battery", "solar panel repairs", "upgrading an old solar system"],
  mechanic: ["a logbook service", "brake repairs", "a car that won't start", "a roadworthy check"],
  cleaner: ["an end of lease clean", "a regular house clean", "carpet steam cleaning", "an office clean"],
  painter: ["interior house painting", "exterior repaint", "painting a rental before sale", "roof painting"],
  locksmith: ["being locked out", "rekeying locks after moving in", "a broken car key", "installing deadlocks"],
  hvac: ["ducted air conditioning", "split system installation", "an aircon service", "air conditioner repairs"],
  "air conditioning installer": ["ducted air conditioning", "a ducted system replacement", "air conditioning servicing", "air conditioner repairs"],
  "real estate agent": ["selling my house", "a property appraisal", "property management", "selling an investment unit"],
};

function jobsFor(trade: string): string[] {
  const t = trade.toLowerCase().trim();
  const key = Object.keys(JOBS).find((k) => t.includes(k) || k.includes(t));
  return key ? JOBS[key] : [`a ${t} job`, `an urgent ${t} job`];
}

function article(word: string): string {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

export function buildPrompts(subject: AuditSubject, tier: AuditTier): AuditPrompt[] {
  const trade = subject.trade.toLowerCase().trim();
  const sub = subject.suburb.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "").trim() || subject.suburb;
  const a = article(trade);
  const jobs = jobsFor(trade);

  const core: AuditPrompt[] = [
    { id: "best", intent: "best", text: `Who is the best ${trade} in ${sub}?` },
    { id: "recommend", intent: "recommendation", text: `Can you recommend ${a} ${trade} near ${sub}?` },
    { id: "emergency", intent: "urgent", text: `I need an emergency ${trade} in ${sub} today. Who should I call?` },
    { id: "reviews", intent: "trust", text: `Which ${trade}s in ${sub} have the best reviews?` },
    { id: "job0", intent: "job", text: `Who can help with ${jobs[0]} in ${sub}?` },
  ];
  if (tier === "mini") return core.map((p) => ({ ...p, text: p.text.charAt(0).toUpperCase() + p.text.slice(1) }));

  const more: AuditPrompt[] = [
    { id: "affordable", intent: "price", text: `Affordable ${trade} in ${sub}, any suggestions?` },
    { id: "trusted", intent: "trust", text: `What's a reliable, trustworthy ${trade} around ${sub}?` },
    { id: "local", intent: "local", text: `Local ${trade}s servicing ${sub} and nearby suburbs` },
    { id: "top3", intent: "best", text: `List the top 3 ${trade}s in ${sub} and why.` },
    { id: "weekend", intent: "urgent", text: `${trade} available on weekends in ${sub}` },
    { id: "compare", intent: "comparison", text: `How do I choose a good ${trade} in ${sub}? Who would you suggest?` },
    { id: "licensed", intent: "trust", text: `Licensed and insured ${trade} in ${sub}` },
    { id: "quote", intent: "price", text: `Who gives free quotes for ${trade} work in ${sub}?` },
    { id: "newresident", intent: "recommendation", text: `I just moved to ${sub}. Which ${trade} do locals use?` },
    { id: "family", intent: "trust", text: `Family-owned ${trade} business in ${sub}` },
    ...jobs.slice(1).map((job, i) => ({ id: `job${i + 1}`, intent: "job", text: `Best person for ${job} in ${sub}?` })),
    { id: "nearme", intent: "local", text: `${trade} near me in ${sub}` },
    { id: "fast", intent: "urgent", text: `Fastest-responding ${trade} in ${sub}` },
  ];
  const cap = (p: AuditPrompt) => ({ ...p, text: p.text.charAt(0).toUpperCase() + p.text.slice(1) });
  return [...core, ...more].map(cap);
}
