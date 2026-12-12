/**
 * Cold sequence v2 (WS4 step 6): three emails per lead, written to
 * ops/drafts/sequence-v2.md. Code fills every fact from the stored check; a
 * free or Claude model may only reword the one "model may reword" sentence of
 * email 1, and only after a check that rejects digits, domains, "!", more than
 * one sentence, more than 25 words and banned claims. The code gate
 * (findingMatchesData + lintBatch) runs on every draft; a failure holds the
 * sequence with its reasons and never throws.
 *
 * Pure apart from the injected route, transport and ledger. Drafts carry lead
 * ids and the stored finding only, never page text in logs.
 */
import { findBannedClaims } from "../../src/lib/claims";
import { lintBatch, type Draft } from "../../src/lib/outreachLint";
import { findingMatchesData } from "./gates";
import { DRY_RUN_SENDER, domainOf, formatAuPhone, longDate, pageLabel, senderBlock, sydneyDay, TRADE_WORDS, type Sender } from "./letters";
import { bestFinding } from "./score";
import { sydneyYmd } from "./schedule";
import { memoryLedger, type RouteOpts, type RouteResult, type SpendLedger, type Transport } from "../llmRoute";
import type { Lead, Signal, Trade } from "./types";

export const SEQUENCE_TEMPLATE = "site-cold.v2";
export const PROMPT_VERSION = "seq-v2.1";

const DAY_MS = 86_400_000;
/** An AI-assistant check is used in email 2 only when it is this recent. */
const AI_MAX_AGE_DAYS = 7;

/**
 * A rebate line for email 3, used until its date (docs/research/2026-12-ws4-au-cold-email.md, checked 12 Dec 2026).
 * Announced in MYEFO on 11 Dec 2026, subject to regulations being made: re-check DCCEEW and the Clean Energy
 * Regulator in January 2027 and remove a line if it changed. "announced" keeps the sentence true either way.
 */
export const REBATE_LINES: { trade: Trade; until: string; text: string; source: string }[] = [
  { trade: "solar", until: "2027-03-01", text: "The government has announced the battery rebate steps down on 1 March 2027 and again on 1 April 2027.", source: "https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries" },
  { trade: "solar", until: "2027-04-01", text: "The government has announced the battery rebate steps down again on 1 April 2027.", source: "https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/" },
];

/** The first line for this trade whose `until` (YYYY-MM-DD) is after the Sydney day of `now`, else "". */
export function rebateLine(trade: Trade, now: Date, lines: { trade: Trade; until: string; text: string }[] = REBATE_LINES): string {
  const today = sydneyYmd(now);
  return lines.find((r) => r.trade === trade && r.until > today)?.text ?? "";
}

/** One AI-assistant answer for the lead's area, from the stored AI check. Never invented. */
export interface AiFinding {
  assistant: string;
  prompt: string;
  /** YYYY-MM-DD (or ISO) of the check. */
  date: string;
  namedCount: number;
}

export interface SequenceOptions {
  sender: Sender;
  businessName: string;
  contact: { email: string; pageUrl: string; seenAt: string };
  tier: "A" | "B";
  ai?: AiFinding;
  now: Date;
  /** Replaces the "(model may reword)" sentence of email 1. */
  reworded?: string;
}

export interface SequenceDeps {
  route?: (o: RouteOpts) => Promise<RouteResult>;
  transport?: Transport;
  ledger?: SpendLedger;
}

export interface Drafting {
  model: string;
  promptVersion: string;
  verdict: "pass" | "held";
  reasons: string[];
}

const DRAFT_SENDER_LINE = "Reply \"no\" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}";
const OFFER = `Want me to send you a free Scorecard of your site, Google reviews and enquiry path? I check it by hand. Just reply "yes".`;
const WALK_THROUGH = (domain: string) => `I recorded a 90-second walk-through of what I saw on ${domain}. Want me to send it? Just reply "yes".`;
const SMALL_OFFER = `Happy to send the free Scorecard if it's useful. Just reply "yes".`;

interface FindingParts {
  subject: string;
  /** Email 1: the dated finding, as written in ops/drafts/sequence-v2.md. */
  first: string;
  /** Email 2, a second finding: "One more thing from the same check on <date>." then the finding. */
  second: string;
  /** The template sentence for email 1 that the model may reword. */
  reword: string;
}

/** The copy for each finding the v2 sequence covers. Other findings have no v2 copy. */
function findingParts(lead: Lead, signal: Signal, domain: string): FindingParts {
  const day = longDate(signal.fetchedAt);
  switch (signal.id) {
    case "no_tel_link": {
      const phones = lead.site.identity.phones;
      const fact = phones.length
        ? `The number on the home page, ${formatAuPhone(phones[0])}, is plain text, not a tap-to-call link. Someone on a mobile has to copy it out to ring you.`
        : `The home page has no tap-to-call link, so someone on a mobile can't ring you with one tap.`;
      return {
        subject: `${domain} on a phone`,
        first: `I checked ${domain} on a phone on ${day}. ${fact}`,
        second: `One more thing from the same check on ${day}. ${fact}`,
        reword: "It's a small fix, and it sits right where a homeowner decides to call for a quote.",
      };
    }
    case "no_enquiry_form": {
      const fact = `Someone browsing at night has to ring or hunt for an email address instead.`;
      return {
        subject: `${domain} quote form`,
        first: `I checked ${domain} on ${day} and couldn't find a quote or enquiry form on the home page. ${fact}`,
        second: `One more thing from the same check on ${day}. I couldn't find a quote or enquiry form on the home page. ${fact}`,
        reword: "That's often where an after-hours enquiry goes quiet.",
      };
    }
    default:
      throw new Error(`lead ${lead.id}: signal ${signal.id} has no cold sequence v2 copy`);
  }
}

/** Email 2 uses the AI check only while it is recent and dated (not in the future). */
function usableAi(o: Pick<SequenceOptions, "ai" | "now">): AiFinding | undefined {
  if (!o.ai) return undefined;
  const t = Date.parse(o.ai.date);
  if (!Number.isFinite(t)) return undefined;
  const age = o.now.getTime() - t;
  return age >= 0 && age <= AI_MAX_AGE_DAYS * DAY_MS ? o.ai : undefined;
}

function frontMatter(lead: Lead, o: SequenceOptions, signal: Signal, step: 0 | 1 | 2, subject: string): string {
  return `---
kind: cold
findingType: site
template: ${SEQUENCE_TEMPLATE}
to: ${o.contact.email}
leadId: ${lead.id}
findingDate: ${sydneyDay(signal.fetchedAt)}
subject: ${subject}
step: ${step}
---`;
}

function footer(o: SequenceOptions): string {
  return `I found this address on your website's ${pageLabel(o.contact.pageUrl)} page on ${longDate(o.contact.seenAt)}.

${senderBlock(o.sender, false)}
${DRAFT_SENDER_LINE}`;
}

/** The three drafts in the lint format. Throws only when the lead has no finding the v2 copy covers. */
export function buildSequence(lead: Lead, o: SequenceOptions): string[] {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding; nothing true and specific to write`);
  const domain = domainOf(lead.site.finalUrl ?? lead.site.inputUrl);
  const f = findingParts(lead, signal, domain);
  const biz = o.businessName;

  const offer = o.tier === "A" ? WALK_THROUGH(domain) : OFFER;
  const email1 = `Hi ${biz} team,

${f.first}

${o.reworded ?? f.reword}

${offer}`;

  const ai = usableAi(o);
  let email2Subject: string;
  let email2Body: string;
  const other = otherFinding(lead, signal, domain);
  if (ai) {
    email2Subject = `asked ${ai.assistant}`.toLowerCase();
    email2Body = `Hi ${biz} team,

One more from the same check. On ${longDate(ai.date)} I asked ${ai.assistant}: "${ai.prompt}". It named ${ai.namedCount} installers. ${biz} wasn't one of them.

Those answers change from week to week, so it's a snapshot, not a ranking.

${SMALL_OFFER}`;
  } else if (other) {
    email2Subject = other.subject;
    email2Body = `Hi ${biz} team,

${other.second}

${OFFER}`;
  } else {
    email2Subject = f.subject;
    email2Body = `Hi ${biz} team,

A quick follow-up on my note about ${domain}, checked on ${longDate(signal.fetchedAt)}. Sites change, so it may already be sorted.

If not, happy to send the free Scorecard. Just reply "yes".`;
  }

  const rebate = rebateLine(lead.trade, o.now);
  const email3 = `Hi ${biz} team,

Last email from me about ${domain}.${rebate ? ` ${rebate}` : ""}

If you reply with a number, I'll take it from there:
1 - send me the free Scorecard
2 - not now, try me in a few months
3 - stop emailing me`;

  const bodies: [0 | 1 | 2, string, string][] = [
    [0, f.subject, email1],
    [1, email2Subject, email2Body],
    [2, "last one from me", email3],
  ];
  return bodies.map(([step, subject, body]) => `${frontMatter(lead, o, signal, step, subject)}\n${body}\n\n${footer(o)}\n`);
}

/** The quotable finding that email 2 may use when there is no AI check: the lead's second site finding. */
function otherFinding(lead: Lead, chosen: Signal, domain: string): FindingParts | undefined {
  for (const id of ["no_tel_link", "no_enquiry_form"] as const) {
    if (id === chosen.id) continue;
    const s = lead.site.signals.find((x) => x.id === id && x.kind === "quotable");
    if (s) return findingParts(lead, s, domain);
  }
  return undefined;
}

/** Gate extras: the dates, numbers and figures the drafts may quote beyond the lead's own data. */
export function gateExtras(o: Pick<SequenceOptions, "contact" | "ai" | "now" | "tier">): string[] {
  const out = [longDate(o.contact.seenAt)];
  if (o.tier === "A") out.push("90");
  for (const r of REBATE_LINES) out.push(r.until, longDate(`${r.until}T12:00:00Z`));
  const ai = usableAi(o);
  if (ai) out.push(longDate(ai.date), ai.date, String(ai.namedCount));
  return out;
}

/**
 * The code gate: every draft must quote only stored facts (findingMatchesData)
 * and pass the outreach lint (dry-run path only for DRY_RUN_SENDER). Never throws.
 */
export async function checkSequence(lead: Lead, drafts: string[], o: Pick<SequenceOptions, "sender" | "contact" | "ai" | "now" | "tier">): Promise<{ verdict: "pass" | "held"; reasons: string[] }> {
  const reasons: string[] = [];
  const extra = gateExtras(o);
  drafts.forEach((d, i) => {
    for (const r of findingMatchesData(d, lead, extra).reasons) reasons.push(`email ${i + 1}: ${r}`);
  });
  const dry = o.sender === DRY_RUN_SENDER;
  const batch: Draft[] = drafts.map((raw, i) => ({ path: dry ? `${process.cwd()}/.leadgen/dry-run/${lead.id}-${i}.md` : `seq/${lead.id}-${i}.md`, raw }));
  const report = await lintBatch(batch, { today: sydneyYmd(o.now) });
  report.files.forEach((f, i) => {
    for (const x of f.failures) reasons.push(`email ${i + 1}: [${x.rule}] ${x.message}`);
  });
  for (const x of report.batch) reasons.push(`[${x.rule}] ${x.message}`);
  return { verdict: reasons.length ? "held" : "pass", reasons };
}

const REWORD_SYSTEM = `You write one sentence for a cold email to the owner of an Australian trade business. Use plain Australian English, written as a peer to a trade owner. One sentence, at most 25 words. No numbers, no dates, no names, no links, no claims about their results. Reply with the sentence only.`;

/** Rejects a model sentence that breaks the rules; null when it is usable. */
export function rewordCheck(text: string): string | null {
  const t = text.trim();
  if (!t) return "empty";
  if (/\n/.test(t)) return "more than one line";
  if (/\d/.test(t)) return "contains a digit";
  if (/!/.test(t)) return "contains !";
  if (/\b[a-z0-9-]+\.[a-z]{2,}\b/i.test(t)) return "contains a dot-domain";
  if (t.split(/\s+/).length > 25) return "more than 25 words";
  if (/[.?]/.test(t.replace(/[.?]+\s*$/, ""))) return "more than one sentence";
  const hits = findBannedClaims(t);
  if (hits.length) return `banned claim [${hits[0].rule}]`;
  return null;
}

const NO_TRANSPORT: Transport = {
  call: async () => {
    throw new Error("no transport configured");
  },
};

/**
 * The three drafts, the reword step (when deps.route is given) and the gate
 * verdict. The reword prompt carries only the trade, the finding id and the
 * template sentence: no business name, domain or address.
 */
export async function draftSequence(lead: Lead, o: SequenceOptions, deps: SequenceDeps = {}): Promise<{ drafts: string[]; drafting: Drafting }> {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding; nothing true and specific to write`);
  let reworded: string | undefined;
  let model = "template";
  if (deps.route) {
    const template = findingParts(lead, signal, domainOf(lead.site.finalUrl ?? lead.site.inputUrl)).reword;
    try {
      const r = await deps.route({
        task: "cold-reword",
        promptVersion: PROMPT_VERSION,
        system: REWORD_SYSTEM,
        prompt: `Trade: ${TRADE_WORDS[lead.trade].short}\nFinding: ${signal.id}\nTemplate sentence: ${template}`,
        dataClass: "prospect_data",
        maxTokens: 80,
        check: rewordCheck,
        transport: deps.transport ?? NO_TRANSPORT,
        ledger: deps.ledger ?? memoryLedger(),
        now: o.now,
      });
      if (r.ok) {
        reworded = r.text.trim();
        model = r.model;
      }
    } catch {
      // Keep the template sentence: a failed reword never holds or breaks the sequence.
    }
  }
  const drafts = buildSequence(lead, { ...o, reworded });
  const gate = await checkSequence(lead, drafts, o);
  return { drafts, drafting: { model, promptVersion: PROMPT_VERSION, verdict: gate.verdict, reasons: gate.reasons } };
}
