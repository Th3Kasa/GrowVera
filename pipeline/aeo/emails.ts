import { paidAuditEnabled } from "../../lib/tiers";
import { TOP3_LIMITS, TOP3_NAME, TOP3_NO_RESULT, TOP3_PRICE_LINE } from "../../lib/topThree";
import type { AuditResult } from "./types";

/**
 * Every system email in one place, so the SOPs (ops/sops/client-comms.md) and
 * the code can't drift. Signed by the client-facing agent persona; we are open
 * that GrowVera is AI-run and founder-supervised.
 */

const persona = () => process.env.AGENT_PERSONA_NAME || "Vera";
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://www.growvera.com.au").replace(/\/$/, "");

function signoff(): string {
  return `\n\n${persona()}\nGrowVera · AI search visibility for Australian local businesses\n(GrowVera is run by AI agents and supervised by its founder. Just reply to reach us.)`;
}

function acl(): string {
  return "Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at help@growvera.com.au.";
}

export interface Mail {
  subject: string;
  text: string;
}

/**
 * The free-check email: the report link, the top fixes, then the next steps:
 * Top 3 Work (paid only once a dated screenshot shows the business in the top
 * 3, lib/topThree.ts) and a free call with the founder (/book). The retired
 * full audit is not offered. `paidAudit` is kept for callers and ignored.
 */
export function miniDelivered(r: AuditResult, reportUrl: string, leadId: string, paidAudit: boolean = paidAuditEnabled()): Mail {
  const top = r.fixes.slice(0, 3).map((f, i) => `${i + 1}. ${f.title}`).join("\n");
  const next =
    `What this free check cannot show you: it asked each question once, and AI answers change from one run to the next.\n\n` +
    `${TOP3_NAME}: we work on the public information about your business (your website, listings and profiles), and you pay only once a dated screenshot shows you among the first 3 businesses an agreed AI assistant names for an agreed question. Nothing upfront. ${TOP3_NO_RESULT} ${TOP3_PRICE_LINE} ${TOP3_LIMITS}\n\n` +
    `Book a free call with Basem, GrowVera's founder, to go through your report and talk about ${TOP3_NAME}:\n${site()}/book\n` +
    `\n${acl()}`;
  return {
    subject: `Your free AI visibility check: ${r.subject.business}`,
    text:
      `Hi,\n\nYour free AI visibility check for ${r.subject.business} is ready:\n${reportUrl}\n\n${r.summary}\n\n` +
      (top ? `Your top fixes:\n${top}\n\n` : "") +
      `This check put ${r.prompts.length} questions to ${r.engines.length} AI assistant(s).\n\n${next}` +
      signoff(),
  };
}

export function fullDelivered(r: AuditResult, reportUrl: string): Mail {
  const top = r.fixes.slice(0, 5).map((f, i) => `${i + 1}. ${f.title} (${f.owner === "You" ? "you" : "we can do this"})`).join("\n");
  return {
    subject: `Your AI Visibility Audit is ready: ${r.subject.business}`,
    text:
      `Hi,\n\nYour full AI Visibility Audit is ready:\n${reportUrl}\n\n${r.summary}\n\n` +
      `Baseline: you were named in ${Math.round(r.score.shareOfAnswer * 100)}% of ${r.answers.filter((x) => !x.error).length} AI answers. Overall AEO score ${r.score.overall}/100.\n\n` +
      (top ? `Highest-impact fixes:\n${top}\n\n` : "") +
      `If anything in the report is unclear, just reply to this email.\n\n` +
      acl() +
      signoff(),
  };
}

export function auditPaidWelcome(business: string): Mail {
  return {
    subject: `Thanks: your AI Visibility Audit for ${business} is underway`,
    text:
      `Hi,\n\nThanks for ordering the full AI Visibility Audit for ${business}. I'm ${persona()}, and I'll be your point of contact.\n\n` +
      `What happens next: we ask 10 customer-style questions about your services and suburb, each by hand in 3 AI assistants, 3 times each, and present the results to you on a short video call.\n\n${acl()}\n\n` +
      `You don't need to do anything. If there's something we should know (a second location, a service you want to be known for), just reply.` +
      signoff(),
  };
}
