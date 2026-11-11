import { formatEngineList } from "../../lib/answerEngines";
import { OFFERS, SPRINT_GUARANTEE, formatAud } from "../../lib/tiers";
import type { AuditResult } from "./types";

/**
 * Every system email in one place, so the SOPs (ops/sops/client-comms.md) and
 * the code can't drift. Signed by the client-facing agent persona; we are open
 * that GrowVera is AI-run and founder-supervised.
 */

const persona = () => process.env.AGENT_PERSONA_NAME || "Vera";
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://growvera.com.au").replace(/\/$/, "");
const offer = (id: string) => OFFERS.find((o) => o.id === id)!;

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

export function miniDelivered(r: AuditResult, reportUrl: string, leadId: string): Mail {
  const a = offer("audit");
  const top = r.fixes.slice(0, 3).map((f, i) => `${i + 1}. ${f.title}`).join("\n");
  return {
    subject: `Your free AI visibility check: ${r.subject.business}`,
    text:
      `Hi,\n\nYour free AI visibility check for ${r.subject.business} is ready:\n${reportUrl}\n\n${r.summary}\n\n` +
      (top ? `Your top fixes:\n${top}\n\n` : "") +
      `This check put ${r.prompts.length} questions to ${r.engines.length} AI assistant(s). The full audit asks 20+ questions across the AI assistants we have configured, compares you with the competitors AI names, and gives you a ranked 30/60/90-day plan. It's ${formatAud(a.price)}.\n${acl()}\n${site()}/buy/audit?lead=${encodeURIComponent(leadId)}` +
      signoff(),
  };
}

export function fullDelivered(r: AuditResult, reportUrl: string, leadId: string): Mail {
  const s = offer("sprint");
  const top = r.fixes.slice(0, 5).map((f, i) => `${i + 1}. ${f.title} (${f.owner === "You" ? "you" : "we can do this"})`).join("\n");
  return {
    subject: `Your AI Visibility Audit is ready: ${r.subject.business}`,
    text:
      `Hi,\n\nYour full AI Visibility Audit is ready:\n${reportUrl}\n\n${r.summary}\n\n` +
      `Baseline: you were named in ${Math.round(r.score.shareOfAnswer * 100)}% of ${r.answers.filter((x) => !x.error).length} AI answers. Overall AEO score ${r.score.overall}/100.\n\n` +
      (top ? `Highest-impact fixes:\n${top}\n\n` : "") +
      `If you'd rather we carry out the work in the report: the ${s.name} is ${formatAud(s.price)}. ${SPRINT_GUARANTEE.text}\n${site()}/buy/sprint?lead=${encodeURIComponent(leadId)}\n\n` +
      acl() +
      signoff(),
  };
}

export function auditPaidWelcome(business: string): Mail {
  return {
    subject: `Thanks: your AI Visibility Audit for ${business} is underway`,
    text:
      `Hi,\n\nThanks for ordering the full AI Visibility Audit for ${business}. I'm ${persona()}, and I'll be your point of contact.\n\n` +
      `What happens next: we put 20+ real customer questions to ${formatEngineList()}, check your website and Google profile, and email you the report.\n\n${acl()}\n\n` +
      `You don't need to do anything. If there's something we should know (a second location, a service you want to be known for), just reply.` +
      signoff(),
  };
}

export function sprintWelcome(business: string): Mail {
  return {
    subject: `Fix Sprint started for ${business}`,
    text:
      `Hi,\n\nYour AEO Fix Sprint has started. We'll send a short progress note as the agreed work proceeds.\n\n` +
      `To get going we need two things (reply to this email):\n1. Access to edit your website (a login, or your web developer's contact).\n2. Optional: manager access to your Google Business Profile, if you'd like us to manage it.\n\n` +
      `${SPRINT_GUARANTEE.text}\n\n${acl()}` +
      signoff(),
  };
}

/** Later measurement on the same questions. It does not promise or start a refund. */
export function remeasureReport(business: string, baseline: number, current: number): Mail {
  const b = Math.round(baseline * 100);
  const c = Math.round(current * 100);
  return {
    subject: `A later measurement for ${business}`,
    text:
      `Hi,\n\nWe asked the same questions again for ${business}. You were named in ${b}% of the earlier answers and ${c}% of the answers in this measurement.\n\n` +
      acl() +
      signoff(),
  };
}
