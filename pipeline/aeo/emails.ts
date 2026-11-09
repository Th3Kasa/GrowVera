import { OFFERS, SPRINT_GUARANTEE, AUDIT_SLA_HOURS, formatAud } from "../../lib/tiers";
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
      `This check put ${r.prompts.length} questions to ${r.engines.length} AI assistant(s). The full audit asks 20+ questions across every major assistant, benchmarks you against the competitors AI names, and gives you a ranked 30/60/90-day plan. It's ${formatAud(a.price)}, delivered in ${AUDIT_SLA_HOURS.min}–${AUDIT_SLA_HOURS.max} hours, with a full refund if you're not happy:\n${site()}/buy/audit?lead=${encodeURIComponent(leadId)}` +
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
      `If you'd rather we just do all of it: the ${s.name} is ${formatAud(s.price)}. We do every fix in the report over ${SPRINT_GUARANTEE.days} days, then re-measure on exactly the same questions. ${SPRINT_GUARANTEE.text}\n${site()}/buy/sprint?lead=${encodeURIComponent(leadId)}\n\n` +
      `Not happy with the audit itself? Reply and we'll refund it in full.` +
      signoff(),
  };
}

export function auditPaidWelcome(business: string): Mail {
  return {
    subject: `Thanks: your AI Visibility Audit for ${business} is underway`,
    text:
      `Hi,\n\nThanks for ordering the full AI Visibility Audit for ${business}. I'm ${persona()}, and I'll be your point of contact.\n\n` +
      `What happens next: we put 20+ real customer questions to ChatGPT, Grok, Perplexity and Gemini, check your website and Google profile, and benchmark you against the businesses AI recommends. Your report arrives by email within ${AUDIT_SLA_HOURS.min}–${AUDIT_SLA_HOURS.max} hours.\n\n` +
      `You don't need to do anything. If there's something we should know (a second location, a service you want to be known for), just reply.` +
      signoff(),
  };
}

export function sprintWelcome(business: string): Mail {
  return {
    subject: `Fix Sprint started for ${business}`,
    text:
      `Hi,\n\nYour AEO Fix Sprint has started. Over the next ${SPRINT_GUARANTEE.days} days we'll work through every fix in your audit and send you a short progress note each week.\n\n` +
      `To get going we need two things (reply to this email):\n1. Access to edit your website (a login, or your web developer's contact).\n2. Optional: manager access to your Google Business Profile, if you'd like us to manage it.\n\n` +
      `The guarantee: ${SPRINT_GUARANTEE.text}` +
      signoff(),
  };
}

export function guaranteeResult(business: string, baseline: number, current: number, met: boolean, refunded: boolean): Mail {
  const b = Math.round(baseline * 100);
  const c = Math.round(current * 100);
  return met
    ? {
        subject: `${business}: your ${SPRINT_GUARANTEE.days}-day result`,
        text: `Hi,\n\nYour ${SPRINT_GUARANTEE.days}-day re-measure is in. On the same questions as your baseline audit, you went from being named in ${b}% of AI answers to ${c}%.\n\nThank you for trusting us with it. Everything we built is yours to keep. If a customer mentions finding you through ChatGPT or Grok, we'd love to hear about it, and if you know another local business that should get the same check, just reply with their name.\n\nWant us to re-measure in a few months? Reply any time and we'll run it again.` + signoff(),
      }
    : {
        subject: `${business}: your ${SPRINT_GUARANTEE.days}-day result and refund`,
        text: `Hi,\n\nYour ${SPRINT_GUARANTEE.days}-day re-measure is in. On the same questions as your baseline, you went from ${b}% to ${c}% of AI answers. That's short of our guarantee, so ${refunded ? "we've refunded you in full. It should reach your account in 5–10 business days" : "we're processing your full refund now"}.\n\nEverything we built for you stays yours. Thank you for giving us the chance.` + signoff(),
      };
}
