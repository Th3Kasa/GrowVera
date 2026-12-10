/**
 * The outbox: every outbound touch is a QueueItem that moves through a status
 * ladder. Pure functions over a LeadStore; the CLI and /admin/queue both call these.
 *
 * There is deliberately NO approve-all function. Each item is approved on its own,
 * one at a time, by a named person.
 */

import { createHash } from "node:crypto";
import { formatReport, lintBatch, sydneyToday } from "../../lib/outreachLint";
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

/** Steps the local queue holds. Email steps go through lib/clientMail.ts and the Leads table (consent lives there). */
export const LOCAL_STEPS: ReadonlySet<Step> = new Set(["letter", "call"]);

export function draftSha(draft: string): string {
  return createHash("sha256").update(draft).digest("hex");
}

export function enqueue(store: LeadStore, input: EnqueueInput, by: string, now: Date): QueueItem {
  if (!LOCAL_STEPS.has(input.step)) throw new Error(`${input.step} is not queued here: consented email is sent through the Leads table and lib/clientMail.ts`);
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

/** Letters POSTED in the 7 days up to `now` (the cap is on what goes in the mail). */
export function weeklyLetterCount(store: LeadStore, now: Date): number {
  const end = now.getTime();
  const start = end - WEEK_MS;
  return store.queue().filter((q) => {
    if (q.step !== "letter") return false;
    return q.history.some((h) => {
      if (h.to !== "posted") return false;
      const t = Date.parse(h.at);
      return t >= start && t <= end;
    });
  }).length;
}

/** Statuses that need a passing outreach:lint result on the current draft. */
const GATED: ReadonlySet<QueueStatus> = new Set(["approved", "printed", "posted"]);

/**
 * The gate the CLI and /admin/queue use: lint the draft as a REAL batch (a
 * non-exempt path, so the sample sender fails), store the result on the item,
 * then transition. A letter's approval also records that a real person
 * confirmed the finding on the live site (`confirmed`).
 */
export async function gatedTransition(
  store: LeadStore,
  key: string,
  to: QueueStatus,
  by: string,
  now: Date,
  opts: { note?: string; confirmed?: boolean; today?: string } = {},
): Promise<QueueItem> {
  const item = mustGet(store, key);
  if (GATED.has(to)) {
    const report = await lintBatch([{ path: `queue/${key.replace(/[^A-Za-z0-9._-]/g, "_")}.md`, raw: item.draft }], { today: opts.today ?? sydneyToday(now) });
    store.putQueueItem({ ...item, lint: { ok: report.ok, at: now.toISOString(), draftSha: draftSha(item.draft), report: formatReport(report) } });
    if (!report.ok) throw new Error(`outreach:lint failed; not ${to}:\n${formatReport(report)}`);
    if (to === "approved" && item.step === "letter" && !opts.confirmed) {
      throw new Error("approve a letter only after opening their site on a phone and confirming the finding is still true (--confirmed)");
    }
  }
  const note = [opts.note, to === "approved" && opts.confirmed ? `finding confirmed on the live site by ${by}` : undefined].filter(Boolean).join("; ") || undefined;
  return transition(store, key, to, by, now, note);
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
  if (to === "approved" && item.hold) throw new Error(`held: ${item.hold}; the owner decides`);
  if (GATED.has(to) && (!item.lint?.ok || item.lint.draftSha !== draftSha(item.draft))) {
    throw new Error(`${key}: no passing outreach:lint on the current draft; use gatedTransition (npm run leads -- queue ${to === "approved" ? "approve" : to} ...)`);
  }
  if (to === "posted" && item.step === "letter" && weeklyLetterCount(store, now) >= WEEKLY_LETTER_CAP) {
    throw new Error(`weekly cap: ${WEEKLY_LETTER_CAP} letters already posted in the last 7 days; post this one later`);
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
    lint: undefined,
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
