/**
 * The outbox: every outbound touch is a QueueItem that moves through a status
 * ladder. Pure functions over a LeadStore; the CLI and /admin/queue both call these.
 *
 * There is deliberately NO approve-all function. Each item is approved on its own,
 * one at a time, by a named person.
 */

import type { LeadStore } from "./store";
import type { QueueItem, QueueStatus, SignalId, Step } from "./types";

export const ALLOWED: Record<QueueStatus, QueueStatus[]> = {
  pending_review: ["approved", "rejected", "cancelled"],
  approved: ["printed", "cancelled", "pending_review"],
  printed: ["posted", "cancelled"],
  posted: [],
  rejected: [],
  cancelled: [],
};

export const WEEKLY_LETTER_CAP = 20;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export interface EnqueueInput {
  leadId: string;
  step: Step;
  template: string;
  draft: string;
  signal?: SignalId;
  hold?: string;
}

export function enqueue(store: LeadStore, input: EnqueueInput, by: string, now: Date): QueueItem {
  const key = `${input.leadId}:${input.step}`;
  if (store.queue().some((q) => q.key === key)) {
    throw new Error(`duplicate queue key ${key}: one ${input.step} per lead`);
  }
  const at = now.toISOString();
  const item: QueueItem = {
    key,
    leadId: input.leadId,
    step: input.step,
    status: "pending_review",
    template: input.template,
    ...(input.signal !== undefined ? { signal: input.signal } : {}),
    draft: input.draft,
    ...(input.hold !== undefined ? { hold: input.hold } : {}),
    history: [{ at, from: null, to: "pending_review", by }],
    createdAt: at,
    updatedAt: at,
  };
  store.putQueueItem(item);
  return item;
}

function mustGet(store: LeadStore, key: string): QueueItem {
  const item = store.queue().find((q) => q.key === key);
  if (!item) throw new Error(`no queue item ${key}`);
  return item;
}

/** Letters approved (or printed/posted) with their approval in the 7 days up to `now`. */
export function weeklyLetterCount(store: LeadStore, now: Date): number {
  const end = now.getTime();
  const start = end - WEEK_MS;
  return store.queue().filter((q) => {
    if (q.step !== "letter") return false;
    return q.history.some((h) => {
      if (h.to !== "approved") return false;
      const t = Date.parse(h.at);
      return t >= start && t <= end;
    });
  }).length;
}

export function transition(
  store: LeadStore,
  key: string,
  to: QueueStatus,
  by: string,
  now: Date,
  note?: string,
): QueueItem {
  const item = mustGet(store, key);
  const from = item.status;
  if (!ALLOWED[from].includes(to)) {
    throw new Error(`illegal transition ${key}: ${from} -> ${to}`);
  }
  if (to === "approved") {
    if (item.hold) throw new Error(`held: ${item.hold}; the owner decides`);
    if (item.step === "letter" && weeklyLetterCount(store, now) >= WEEKLY_LETTER_CAP) {
      throw new Error(`weekly letter cap of ${WEEKLY_LETTER_CAP} reached; approve next week`);
    }
  }
  const at = now.toISOString();
  const next: QueueItem = {
    ...item,
    status: to,
    updatedAt: at,
    history: [...item.history, { at, from, to, by, ...(note !== undefined ? { note } : {}) }],
  };
  if (to === "posted") next.postedAt = at;
  store.putQueueItem(next);
  return next;
}

/** Edits the draft. Only while pending_review. */
export function edit(store: LeadStore, key: string, newDraft: string, by: string, now: Date): QueueItem {
  const item = mustGet(store, key);
  if (item.status !== "pending_review") {
    throw new Error(`cannot edit ${key} while ${item.status}; only pending_review can be edited`);
  }
  const at = now.toISOString();
  const next: QueueItem = {
    ...item,
    draft: newDraft,
    updatedAt: at,
    history: [...item.history, { at, from: "pending_review", to: "pending_review", by, note: "edited" }],
  };
  store.putQueueItem(next);
  return next;
}

/** The single oldest pending_review item that is not held. One at a time, by design. */
export function next(store: LeadStore): QueueItem | undefined {
  return store
    .queue()
    .filter((q) => q.status === "pending_review" && !q.hold)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : a.key.localeCompare(b.key)))[0];
}
