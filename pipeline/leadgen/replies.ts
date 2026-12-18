/**
 * Reply classification (what a person's reply says) and the reply SLA
 * (how long a yes, not-now or unclear reply waits for the owner, in business
 * hours). Code decides first; anything unclear is treated as an opt-out.
 */

import type { LeadStore } from "./store";
import { sendingHoursOk } from "./schedule";
import { OPT_OUT } from "./outcomes";
import type { Email3Variant, ReplyKind } from "./types";

const ONLY_THREE = /^\s*(3|three)\s*[.)]?\s*$/i;
const ONLY_ONE = /^\s*1\s*[.)]?\s*$/;
const ONLY_TWO = /^\s*2\s*[.)]?\s*$/;
const NO_WORDS = /^\s*no\b|\bno thanks\b|\bnot interested\b|\bremove\b|\bunsubscribe\b/i;
const OOO_BODY = /out of (the )?office|auto(matic)?[- ]?reply|on (annual )?leave|away until|limited access to email/i;
const OOO_SUBJECT = /^\s*(automatic reply|out of office)\b/i;
const YES_WORDS = /\b(yes|yep|sure|keen|interested|send (it|me|the)|go ahead|sounds good|happy to|call me|let'?s (talk|chat))\b/i;
const NOT_NOW_WORDS = /\b(not (right )?now|maybe later|next (month|year|quarter)|after (christmas|the new year|january)|busy)\b/i;

/**
 * Decides what a reply says. `ownText` is the person's own words, quoted history removed.
 * `opts.email3Variant` is the email 3 variant sent to that lead (sequence v3): a bare "2" is a trial request
 * only for "places_open"; otherwise (including unknown) it stays "not_now".
 */
export function classifyReply(ownText: string, subject = "", opts: { email3Variant?: Email3Variant } = {}): { kind: ReplyKind; needsCheck: boolean } {
  const text = ownText.trim();
  if (text === "") return { kind: "unclear", needsCheck: true };
  if (ONLY_THREE.test(text)) return { kind: "unsubscribe", needsCheck: false };
  if (OPT_OUT.test(text) || NO_WORDS.test(text)) return { kind: "unsubscribe", needsCheck: false };
  if (OOO_BODY.test(text) || OOO_SUBJECT.test(subject)) return { kind: "ooo", needsCheck: false };
  if (ONLY_ONE.test(text)) return { kind: "yes", needsCheck: true };
  if (ONLY_TWO.test(text)) return opts.email3Variant === "places_open" ? { kind: "trial", needsCheck: true } : { kind: "not_now", needsCheck: false };
  if (YES_WORDS.test(text)) return { kind: "yes", needsCheck: true };
  if (NOT_NOW_WORDS.test(text)) return { kind: "not_now", needsCheck: false };
  return { kind: "unclear", needsCheck: true };
}

/** "Any doubt = unsubscribe": these kinds stop the lead from being contacted again. */
export function treatAsOptOut(kind: ReplyKind): boolean {
  return kind === "unsubscribe" || kind === "no" || kind === "unclear";
}

const SLOT_MS = 15 * 60 * 1000;

/** Business hours (Mon-Fri 09:00-17:00 Sydney, no listed public holiday) from `from` to `to`, in 15-minute steps. */
export function businessHoursBetween(from: Date, to: Date): number {
  const end = to.getTime();
  let slots = 0;
  for (let t = from.getTime(); t < end; t += SLOT_MS) {
    if (sendingHoursOk(new Date(t))) slots++;
  }
  return (slots * SLOT_MS) / (60 * 60 * 1000);
}

export const REPLY_SLA_HOURS = 4;

export interface ReplySlaRow {
  leadId: string;
  repliedAt: string;
  answeredAt?: string;
  hours: number;
  breached: boolean;
}

/** Every reply that needs the owner (yes, trial, not_now, unclear; not bounces), with business hours until it was answered. */
export function replySla(store: LeadStore, now: Date): ReplySlaRow[] {
  const events = store.events();
  const rows: ReplySlaRow[] = [];
  for (const e of events) {
    if (e.type !== "reply" || e.bounce) continue;
    if (e.kind !== "yes" && e.kind !== "trial" && e.kind !== "not_now" && e.kind !== "unclear") continue;
    const repliedMs = Date.parse(e.at);
    const answer = events.find((a) => a.type === "answered" && a.leadId === e.leadId && Date.parse(a.at) >= repliedMs);
    const until = answer ? new Date(answer.at) : now;
    const hours = businessHoursBetween(new Date(e.at), until);
    rows.push({
      leadId: e.leadId,
      repliedAt: e.at,
      ...(answer ? { answeredAt: answer.at } : {}),
      hours,
      breached: hours > REPLY_SLA_HOURS,
    });
  }
  return rows;
}
