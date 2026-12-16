import { OFFERS, formatAud, paidAuditEnabled } from "../../src/lib/tiers";
import { APPROVAL_LINE, MIN_TERM_LINE, SCOPE_LINE, TRIAL_LINE, TRIAL_NOT_PROMISE_LINE } from "../../src/lib/plans";
import { SCORECARD_NAME } from "../../src/lib/freeCheck";
import { hasAi } from "./score";
import type { AuditResult } from "./types";

/**
 * Every system email in one place, so the SOPs (ops/sops/client-comms.md) and
 * the code can't drift. Signed by the client-facing agent persona; we are open
 * that GrowVera is AI-run and founder-supervised.
 */

const persona = () => process.env.AGENT_PERSONA_NAME || "Vera";
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://www.growvera.com.au").replace(/\/$/, "");
const offer = (id: string) => OFFERS.find((o) => o.id === id)!;

function signoff(): string {
  return `\n\n${persona()}\nGrowVera · for Australian solar, battery and air-conditioning installers\n(GrowVera is run by AI agents and supervised by its founder. Just reply to reach us.)`;
}

function acl(): string {
  return "Our services come with guarantees that cannot be excluded under the Australian Consumer Law. If you have a problem with a service, contact us at help@growvera.com.au.";
}

export interface Mail {
  subject: string;
  text: string;
}

/**
 * The free Scorecard email: the report link, the top fixes, then the next
 * steps: the free 10-visit trial, the monthly packages and a free call with the founder
 * (/book). The full audit and its checkout link appear only while
 * PAID_AUDIT_ENABLED is on.
 */
export function miniDelivered(r: AuditResult, reportUrl: string, leadId: string, paidAudit: boolean = paidAuditEnabled()): Mail {
  const a = offer("audit");
  const price = formatAud(a.price);
  const top = r.fixes.slice(0, 3).map((f, i) => `${i + 1}. ${f.title}`).join("\n");
  const noAi = !hasAi(r); // no AI wording, no AI promise and no full-audit offer in a no-AI Scorecard email
  const next =
    (noAi ? "" : `What this free Scorecard cannot show you: it asked each AI question once, while AI answers change from one run to the next.\n\n`) +
    (paidAudit && !noAi ? `The Full AI Visibility Audit (${price} one-off, no GST) asks 10 customer-style questions about your services and suburb, each by hand in 3 AI assistants, 3 times each: 90 recorded answers. It shows who is named instead of you, what the answers get wrong, which sources they cite, and a ranked list of fixes, presented on a short video call.\n\n` : "") +
    `${TRIAL_LINE} ${TRIAL_NOT_PROMISE_LINE} ${SCOPE_LINE}. ${APPROVAL_LINE}.\n\n` +
    `${MIN_TERM_LINE}\n\n` +
    `Book a free call with Basem, GrowVera's founder, to go through your report:\n${site()}/book\n` +
    (paidAudit && !noAi ? `\nOr get the full audit now:\n${site()}/buy/audit?lead=${encodeURIComponent(leadId)}\n` : "") +
    `\n${acl()}`;
  return {
    subject: `Your free Scorecard: ${r.subject.business}`,
    text:
      `Hi,\n\nYour free ${SCORECARD_NAME} for ${r.subject.business} is ready:\n${reportUrl}\n\n${r.summary}\n\n` +
      (top ? `Your top fixes:\n${top}\n\n` : "") +
      (noAi ? "" : `The AI section put ${r.prompts.length} questions to ${r.engines.length} AI assistant(s).\n\n`) +
      `${next}` +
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
