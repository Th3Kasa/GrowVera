/**
 * Cold sequence v3 (template site-cold.v3): three emails per lead, written to
 * ops/drafts/sequence-v3.md. Code fills every sentence from the stored check;
 * no model writes or rewords anything. The code gate (findingMatchesData +
 * lintBatch) runs on every draft; a failure holds the sequence with its
 * reasons and never throws.
 *
 * Pure apart from the injected route, transport and ledger (unused in v3, kept
 * so callers keep compiling). Drafts carry lead ids and the stored finding only.
 */
import { lintBatch, type Draft } from "../../src/lib/outreachLint";
import { findingMatchesData } from "./gates";
import { DRY_RUN_SENDER, domainOf, formatAuPhone, longDate, pageLabel, senderBlock, sydneyDay, type Sender } from "./letters";
import { bestFinding } from "./score";
import { sydneyYmd } from "./schedule";
import { type RouteOpts, type RouteResult, type SpendLedger, type Transport } from "../llmRoute";
import type { Email3Variant, Lead, Signal, Trade } from "./types";

export const SEQUENCE_TEMPLATE = "site-cold.v3";
export const PROMPT_VERSION = "seq-v3.0";

/**
 * A rebate line for email 2, used until its date (docs/research/2026-12-ws4-au-cold-email.md, checked 12 Dec 2026).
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

export interface SequenceOptions {
  sender: Sender;
  businessName: string;
  contact: { email: string; pageUrl: string; seenAt: string };
  tier: "A" | "B";
  now: Date;
  /** True only when a trial place is open (owner-set): email 3 then offers the trial. Default false: the no-places variant. */
  trialPlaceOpen?: boolean;
}

/** Unused in v3 (no model writes any sentence); kept so existing callers still compile. */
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
  /** Which email 3 variant was drafted; replies.ts reads it to map a bare "2". */
  step3Variant: Email3Variant;
}

const DRAFT_SENDER_LINE = "Reply \"no\" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}";
const OFFER = `Want a free Scorecard? I do it by hand: how fast you reply to a test enquiry (with your OK), who's advertising near you, how your site and reviews look on a phone, and the arithmetic for 10 booked quote visits (assumptions shown, not a forecast). Just reply "yes".`;
const INTRO = "I'm Basem from GrowVera. We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits.";
const WALK_THROUGH = (domain: string) => `I recorded a 90-second walk-through of what I saw on ${domain}. Want me to send it? Just reply "yes".`;
const WHAT_WE_DO = "What we do, in one sentence: we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking.";
const EMAIL2_ASK = `If that's useful, I'll send the free Scorecard first. Just reply "yes".`;
const BUMP_ASK = `If you'd like the free Scorecard, just reply "yes".`;
const EMAIL3_PLACES_OPEN = `Places are limited; I'll tell you if one is open. The free trial is 10 booked quote visits in 60 days, free until they're counted. No guarantee.

Reply with a number and I'll take it from there:
1 - send me the free Scorecard
2 - tell me about the free 10-visit trial
3 - stop emailing me`;
const EMAIL3_NO_PLACES = `Reply with a number and I'll take it from there:
1 - send me the free Scorecard
2 - not now, try me in a few months
3 - stop emailing me`;

interface FindingParts {
  subject: string;
  /** Email 1: the dated finding sentence only. */
  first: string;
  /** Email 2, a second finding: "One more thing from the same check on <date>." then the finding sentence. */
  second: string;
}

/** The copy for each finding the v3 sequence covers: the finding sentence only, nothing interpretive. */
function findingParts(lead: Lead, signal: Signal, domain: string): FindingParts {
  const day = longDate(signal.fetchedAt);
  switch (signal.id) {
    case "no_tel_link": {
      const phones = lead.site.identity.phones;
      const fact = phones.length
        ? `The number on the home page, ${formatAuPhone(phones[0])}, is plain text, not a tap-to-call link.`
        : `The home page has no tap-to-call link.`;
      return {
        subject: `${domain} on a phone`,
        first: `I checked ${domain} on a phone on ${day}. ${fact}`,
        second: `One more thing from the same check on ${day}. ${fact}`,
      };
    }
    case "no_enquiry_form": {
      const fact = `I couldn't find a quote or enquiry form on the home page.`;
      return {
        subject: `${domain} quote form`,
        first: `I checked ${domain} on ${day} and couldn't find a quote or enquiry form on the home page.`,
        second: `One more thing from the same check on ${day}. ${fact}`,
      };
    }
    default:
      throw new Error(`lead ${lead.id}: signal ${signal.id} has no cold sequence v3 copy`);
  }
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

/** The email 3 variant for these options: the places-open one only when `trialPlaceOpen` is true. */
export function email3Variant(o: Pick<SequenceOptions, "trialPlaceOpen">): Email3Variant {
  return o.trialPlaceOpen === true ? "places_open" : "no_places";
}

/** The three drafts in the lint format. Throws only when the lead has no finding the v3 copy covers. */
export function buildSequence(lead: Lead, o: SequenceOptions): string[] {
  const signal = bestFinding(lead.site);
  if (!signal) throw new Error(`lead ${lead.id} has no quotable finding; nothing true and specific to write`);
  const domain = domainOf(lead.site.finalUrl ?? lead.site.inputUrl);
  const f = findingParts(lead, signal, domain);
  const biz = o.businessName;

  const ask = o.tier === "A" ? WALK_THROUGH(domain) : OFFER;
  const email1 = `Hi ${biz} team,

${INTRO}

${f.first}

${ask}`;

  const rebate = rebateLine(lead.trade, o.now);
  const rebatePara = rebate ? `${rebate}\n\n` : "";
  const other = otherFinding(lead, signal, domain);
  let email2Subject: string;
  let email2Body: string;
  if (other) {
    email2Subject = other.subject;
    email2Body = `Hi ${biz} team,

${other.second}

${rebatePara}${WHAT_WE_DO}

${EMAIL2_ASK}`;
  } else {
    email2Subject = f.subject;
    email2Body = `Hi ${biz} team,

A quick follow-up on my note about ${domain}, checked on ${longDate(signal.fetchedAt)}. Sites change, so it may already be sorted.

${rebatePara}${WHAT_WE_DO}

${BUMP_ASK}`;
  }

  const email3 = `Hi ${biz} team,

Last email from me about ${domain}.

${email3Variant(o) === "places_open" ? EMAIL3_PLACES_OPEN : EMAIL3_NO_PLACES}`;

  const bodies: [0 | 1 | 2, string, string][] = [
    [0, f.subject, email1],
    [1, email2Subject, email2Body],
    [2, "last one from me", email3],
  ];
  return bodies.map(([step, subject, body]) => `${frontMatter(lead, o, signal, step, subject)}\n${body}\n\n${footer(o)}\n`);
}

/** The quotable finding that email 2 may use: the lead's second site finding. */
function otherFinding(lead: Lead, chosen: Signal, domain: string): FindingParts | undefined {
  for (const id of ["no_tel_link", "no_enquiry_form"] as const) {
    if (id === chosen.id) continue;
    const s = lead.site.signals.find((x) => x.id === id && x.kind === "quotable");
    if (s) return findingParts(lead, s, domain);
  }
  return undefined;
}

/**
 * Gate extras: the dates and numbers the drafts may quote beyond the lead's own data. 10 and 60 are allowed in
 * every draft (60 is only used by the places-open email 3 variant; allowing it always keeps this simple).
 */
export function gateExtras(o: Pick<SequenceOptions, "contact" | "now" | "tier">): string[] {
  const out = [longDate(o.contact.seenAt), "10", "60"];
  if (o.tier === "A") out.push("90");
  for (const r of REBATE_LINES) out.push(r.until, longDate(`${r.until}T12:00:00Z`));
  return out;
}

/**
 * The code gate: every draft must quote only stored facts (findingMatchesData)
 * and pass the outreach lint (dry-run path only for DRY_RUN_SENDER). Never throws.
 */
export async function checkSequence(lead: Lead, drafts: string[], o: Pick<SequenceOptions, "sender" | "contact" | "now" | "tier">): Promise<{ verdict: "pass" | "held"; reasons: string[] }> {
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

/**
 * The three drafts and the gate verdict. v3 has no model step: every sentence comes from the template and the
 * stored finding. `deps` is accepted for older callers and ignored.
 */
export async function draftSequence(lead: Lead, o: SequenceOptions, _deps: SequenceDeps = {}): Promise<{ drafts: string[]; drafting: Drafting }> {
  const drafts = buildSequence(lead, o);
  const gate = await checkSequence(lead, drafts, o);
  return { drafts, drafting: { model: "template", promptVersion: PROMPT_VERSION, verdict: gate.verdict, reasons: gate.reasons, step3Variant: email3Variant(o) } };
}
