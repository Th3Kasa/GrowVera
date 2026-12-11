/**
 * What happens after a touch: call outcomes, opt-outs, and consent.
 * Events are append-only. Nothing here edits an earlier event.
 */

import { ALLOWED, transition } from "./queue";
import type { LeadStore } from "./store";
import { addBusinessDays } from "./schedule";
import type { CallResult, Channel, LeadEvent } from "./types";

/** Opt-out wording, checked before anything else in recordCall. */
export const OPT_OUT =
  /\b(stop|unsubscribe|remove me|take me off|don'?t (?:call|contact|write|mail)|do not (?:call|contact|write|mail)|not interested|no more)\b/i;

/** Cancels the lead's queue items that are not posted and can still move to cancelled. */
function cancelOpenItems(
  store: LeadStore,
  leadId: string,
  onlyStep: "call" | null,
  by: string,
  now: Date,
  note: string,
): void {
  for (const item of store.queue()) {
    if (item.leadId !== leadId || item.status === "posted") continue;
    if (onlyStep !== null && item.step !== onlyStep) continue;
    if (!ALLOWED[item.status].includes("cancelled")) continue;
    transition(store, item.key, "cancelled", by, now, note);
  }
}

export function recordCall(
  store: LeadStore,
  input: { leadId: string; result: CallResult; note?: string; by: string },
  now: Date,
): void {
  const at = now.toISOString();
  const optOut = input.note !== undefined && OPT_OUT.test(input.note);

  if (optOut || input.result === "do_not_contact") {
    store.appendEvent({
      type: "suppress",
      leadId: input.leadId,
      at,
      reason: optOut ? `opt-out: ${input.note}` : "call result: do_not_contact",
      dueBy: addBusinessDays(now, 2).toISOString(),
      by: input.by,
    });
    cancelOpenItems(store, input.leadId, null, input.by, now, "suppressed: opt-out");
    store.appendEvent({
      type: "call",
      leadId: input.leadId,
      at,
      result: "do_not_contact",
      ...(input.note !== undefined ? { note: input.note } : {}),
      by: input.by,
    });
    return;
  }

  store.appendEvent({
    type: "call",
    leadId: input.leadId,
    at,
    result: input.result,
    ...(input.note !== undefined ? { note: input.note } : {}),
    by: input.by,
  });
  if (input.result === "wrong_number") {
    cancelOpenItems(store, input.leadId, "call", input.by, now, "wrong number");
  }
}

/** Appends a consent event. A later granted=false withdraws; earlier events stay. */
export function recordConsent(
  store: LeadStore,
  input: { leadId: string; channel: Channel; granted: boolean; words: string; by: string },
  now: Date,
): void {
  store.appendEvent({
    type: "consent",
    leadId: input.leadId,
    at: now.toISOString(),
    channel: input.channel,
    granted: input.granted,
    words: input.words,
    by: input.by,
  });
}

export function isSuppressed(store: LeadStore, leadId: string): boolean {
  return store.events(leadId).some((e: LeadEvent) => e.type === "suppress");
}

export function hasConsent(store: LeadStore, leadId: string, channel: Channel): boolean {
  let latest: boolean | undefined;
  for (const e of store.events(leadId)) {
    if (e.type === "consent" && e.channel === channel) latest = e.granted;
  }
  return latest === true && !isSuppressed(store, leadId);
}
