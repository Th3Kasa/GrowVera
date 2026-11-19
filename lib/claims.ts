/**
 * Truthful-claims guard. Customer-facing text (public pages, OG image, emails,
 * reports, llms.txt, outreach and the customer-facing agent playbooks) must not
 * promise a turnaround, a guarantee, a refund or a result, and must not name an
 * answer engine that PUBLIC_ENGINES does not allow.
 *
 * Used by scripts/seo-check.ts (source, generated emails and reports) and
 * scripts/seo-html-check.mjs (rendered pages). Add a phrase here, not in the
 * scripts, so both checks stay in step.
 */
import { hiddenEngines } from "./answerEngines";
import { LEGAL_PARTY_LINE } from "./legalParty";

export interface ClaimRule {
  id: string;
  pattern: RegExp;
}

const SMALL_NUMBER = String.raw`(?:\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty-four|forty-eight|a few|few)`;

/** Phrases that are never allowed in customer-facing text. */
export const BANNED_CLAIMS: ClaimRule[] = [
  { id: "timing: 15 minutes", pattern: /\b(?:15|fifteen)[\s-]*min/i },
  { id: "timing: minutes", pattern: /\bminutes?\b/i },
  { id: "timing: within N hours / business days", pattern: new RegExp(String.raw`\bwithin\s+${SMALL_NUMBER}\s+(?:business\s+days?|working\s+days?|hours?|hrs?)\b`, "i") },
  { id: "guarantee", pattern: /guarantee/i },
  { id: "refund in full", pattern: /refund(?:ed)?\s+in\s+full|full\s+refund|money[\s-]+back/i },
  { id: "no questions", pattern: /no\s+questions/i },
  { id: "every cent", pattern: /every\s+cent/i },
  { id: "doubling", pattern: /doubl/i },
  { id: "fix sprint", pattern: /\bfix\s+sprint\b/i },
  { id: "make it good", pattern: /make(?:[\s-]+it)?[\s-]+good/i },
  { id: "credit that month", pattern: /credit that month/i },
  { id: "legal name", pattern: /\bMORKOS\b|BASEM EZZAT/i },
  { id: "result promise", pattern: /get(?:s|ting)?\s+(?:you|local\s+businesses|businesses|your\s+business)\s+recommended/i },
  { id: "emailed results promise", pattern: /results\s+by\s+email|we(?:'|’)ll\s+email\s+your\s+results/i },
  // Top 3 Work (owner decision 19 Nov 2026): payment is conditional on the result; the result is never promised.
  {
    id: "top 3 promise",
    pattern: /\b(?:we(?:'|’)ll|we\s+will|we\s+can|we)\s+(?:get|put|place)\s+(?:you|your\s+business)\s+(?:in|into|on|onto|to)\b|\byou(?:'|’)ll\s+(?:be|rank|appear)\s+(?:in\s+)?(?:the\s+)?top\s*(?:3|three)\b|\byou\s+will\s+(?:be|rank|appear)\s+(?:in\s+)?(?:the\s+)?top\s*(?:3|three)\b/i,
  },
  { id: "engine: Google's AI", pattern: /google(?:'|’)?s\s+ai\b/i },
  { id: "unsupported coverage", pattern: /every\s+major\s+(?:ai\s+)?assistant|top\s+3\s+fixes|5\s+real\s+customer/i },
  // Outreach rules (owner decisions 11 Nov 2026). A snapshot of AI answers shows who was named, not what it cost anyone.
  {
    id: "causal/loss claim",
    pattern: /\b(?:you(?:'|’)re|you\s+are|you(?:'|’)ve\s+been|you\s+have\s+been|you(?:'|’)ll\s+be|you\s+will\s+be|is|are|it(?:'|’)s)\s+(?:already\s+|probably\s+|likely\s+)?(?:losing|missing\s+out\s+on|leaving\s+money|costing\s+you)\b|\b(?:lost|losing|missed)\s+(?:jobs|customers|calls|leads|work|business|sales|revenue)\b|\bcosting\s+you\b|\bgoing\s+to\s+(?:your\s+)?competitors?\b/i,
  },
  {
    id: "urgency",
    pattern: /\b(?:act\s+(?:now|fast|today)|limited[\s-]+time|hurry|don(?:'|’)t\s+miss\s+out|before\s+it(?:'|’)s\s+too\s+late|last\s+chance|today\s+only|only\s+\d+\s+(?:spots?|places?|slots?)\s+left|offer\s+ends|expires?\s+(?:soon|today|tonight)|while\s+(?:spots|places|stocks?)\s+last)\b/i,
  },
  {
    id: "rival named as better",
    pattern: /\b(?:better|preferred|more\s+trusted|more\s+popular|more\s+reliable)\s+than\s+you\b|\b(?:beating|outranking|outranks?|ahead\s+of)\s+you\b|\bAI\s+(?:assistants?\s+)?(?:prefers?|trusts?)\s+(?!no\b)\w+/i,
  },
];

/**
 * Narrow allowlist, removed from the text before the banned rules run:
 * Australian Consumer Law statutory wording and plain negative disclaimers
 * ("does not guarantee"). Nothing here can carry a positive promise.
 */
export const ALLOWED_PHRASES: RegExp[] = [
  /\bconsumer\s+guarantees?\b/gi,
  /\bguarantees?\s+that\s+cannot\s+be\s+excluded\b/gi,
  /\b(?:does|do|did|will|can)\s+not\s+guarantee[ds]?\b/gi,
  /\bcannot\s+guarantee\b/gi,
  /\b(?:does|do|did)n(?:'|’)t\s+guarantee\b/gi,
  /\bno\s+guarantee(?:d)?\b/gi,
  /\bnot\s+guaranteed\b/gi,
  // Spam Act unsubscribe commitment (the Act allows 5 business days; the owner promises 2).
  /\bremove(?:d)?\s+(?:you|your\s+address|it)\s+within\s+2\s+business\s+days\b/gi,
  /\bremovals?\s+(?:are|is)\s+(?:actioned|processed|honoured)\s+within\s+2\s+business\s+days\b/gi,
  // The playbook file name, when another playbook points to it.
  /\brefunds-guarantee\.md\b/gi,
];

/** Strip markup and decode the entities React and markdown emit, so phrases match as read. */
export function visibleText(raw: string): string {
  // Meta descriptions, OG/Twitter alt text, image alt and labels live in attributes.
  const attributes = [...raw.matchAll(/\s(?:content|alt|title|aria-label|placeholder)=(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2] ?? "");
  return [raw, ...attributes]
    .join(" \n ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:apos|#x27|#39|rsquo|lsquo);/gi, "'")
    .replace(/&(?:quot|#x22|#34|ldquo|rdquo);/gi, '"')
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\\u0026/g, "&")
    .replace(/\\u0027/g, "'")
    .replace(/\s+/g, " ");
}

export interface ClaimHit {
  rule: string;
  match: string;
  context: string;
}

export interface ClaimOptions {
  /** Also flag answer-engine names hidden by PUBLIC_ENGINES (default true). */
  engines?: boolean;
  /** PUBLIC_ENGINES value to check against (default: the environment). */
  publicEnginesRaw?: string;
  /**
   * Let the exact LEGAL_PARTY_LINE through (lib/legalParty.ts). Only the /terms
   * render may pass this. Any other use of the surname still fails.
   */
  allowLegalParty?: boolean;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Remove the one permitted legal-party line, when the caller is allowed it. */
function stripLegalParty(text: string, options: { allowLegalParty?: boolean }): string {
  return options.allowLegalParty ? text.replace(new RegExp(escapeRegExp(LEGAL_PARTY_LINE), "g"), " ") : text;
}

function engineRules(raw: string | undefined): ClaimRule[] {
  return hiddenEngines(raw).map((engine) => ({ id: `engine not in PUBLIC_ENGINES: ${engine}`, pattern: new RegExp(String.raw`\b${engine}\b`, "i") }));
}

export function findBannedClaims(raw: string, options: ClaimOptions = {}): ClaimHit[] {
  let text = stripLegalParty(visibleText(raw), options);
  for (const allowed of ALLOWED_PHRASES) text = text.replace(allowed, " ");
  const raw2 = "publicEnginesRaw" in options ? options.publicEnginesRaw : process.env.PUBLIC_ENGINES;
  const rules = options.engines === false ? BANNED_CLAIMS : [...BANNED_CLAIMS, ...engineRules(raw2)];
  const hits: ClaimHit[] = [];
  for (const rule of rules) {
    const global = new RegExp(rule.pattern.source, rule.pattern.flags.includes("g") ? rule.pattern.flags : `${rule.pattern.flags}g`);
    for (const m of text.matchAll(global)) {
      const at = m.index ?? 0;
      hits.push({ rule: rule.id, match: m[0], context: text.slice(Math.max(0, at - 50), at + m[0].length + 50).trim() });
    }
  }
  return hits;
}

export function formatClaimHits(label: string, hits: ClaimHit[]): string[] {
  return hits.map((hit) => `${label}: [${hit.rule}] "${hit.match}" in "…${hit.context}…"`);
}

/**
 * Phrases the rendered-page check must fail on, even if a broader rule is
 * later loosened. No allowlist: none of these is a lawful way to describe the offer.
 */
export const NAMED_BANNED_PHRASES: ClaimRule[] = [
  { id: "15 minutes", pattern: /\b(?:15|fifteen)[\s-]*minutes?\b/i },
  { id: "in minutes", pattern: /\bin\s+minutes\b/i },
  { id: "doubling", pattern: /\bdoubl/i },
  { id: "full refund", pattern: /\bfull\s+refund\b/i },
  { id: "money-back", pattern: /\bmoney[\s-]+back\b/i },
  { id: "fix sprint", pattern: /\bfix\s+sprint\b/i },
  { id: "fifteen", pattern: /\bfifteen\b/i },
  { id: "make it good", pattern: /make(?:[\s-]+it)?[\s-]+good/i },
  { id: "credit that month", pattern: /credit that month/i },
  { id: "legal name", pattern: /\bMORKOS\b|BASEM EZZAT/i },
];

export function findNamedBannedPhrases(raw: string, options: { allowLegalParty?: boolean } = {}): ClaimHit[] {
  const text = stripLegalParty(visibleText(raw), options);
  const hits: ClaimHit[] = [];
  for (const rule of NAMED_BANNED_PHRASES) {
    const global = new RegExp(rule.pattern.source, rule.pattern.flags.includes("g") ? rule.pattern.flags : `${rule.pattern.flags}g`);
    for (const m of text.matchAll(global)) {
      const at = m.index ?? 0;
      hits.push({ rule: rule.id, match: m[0], context: text.slice(Math.max(0, at - 50), at + m[0].length + 50).trim() });
    }
  }
  return hits;
}
