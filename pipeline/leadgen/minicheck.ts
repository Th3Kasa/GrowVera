/**
 * Mini-check rows for WS5's study: how often the AI answers we checked for a
 * lead name any installer at all. Stored as `minicheck` events (append-only),
 * so the file store and the CRM store both hold them.
 *
 * Only our own counts are stored. Review counts come from Google Places and
 * may not be stored (Maps terms 3.2.3), so they are refused here.
 */

import type { LeadStore } from "./store";
import type { LeadEvent } from "./types";

export interface MiniCheckRow {
  leadId: string;
  checkedAt: string;
  aiAnswersChecked?: number;
  aiAnswersNamingAnyInstaller?: number;
}

const ALLOWED_KEYS: ReadonlySet<string> = new Set(["leadId", "checkedAt", "aiAnswersChecked", "aiAnswersNamingAnyInstaller"]);
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

function count(name: string, value: unknown): void {
  if (value === undefined) return;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw new Error(`${name} must be a whole number, 0 or more`);
}

/** Refuses (throws) an unknown lead, a bad row, or any key the row may not carry. Appends one minicheck event. */
export function recordMiniCheck(store: LeadStore, row: MiniCheckRow, by: string, now = new Date()): void {
  for (const key of Object.keys(row)) {
    if (key === "reviewCount") throw new Error("review counts come from Google Places and may not be stored (Maps terms 3.2.3); compare them in memory only");
    if (!ALLOWED_KEYS.has(key)) throw new Error(`minicheck row may not carry "${key}"`);
  }
  if (!store.getLead(row.leadId)) throw new Error(`no lead ${row.leadId}`);
  if (typeof row.checkedAt !== "string" || !ISO.test(row.checkedAt) || Number.isNaN(Date.parse(row.checkedAt))) throw new Error("checkedAt must be an ISO time");
  count("aiAnswersChecked", row.aiAnswersChecked);
  count("aiAnswersNamingAnyInstaller", row.aiAnswersNamingAnyInstaller);
  if (row.aiAnswersChecked !== undefined && row.aiAnswersNamingAnyInstaller !== undefined && row.aiAnswersNamingAnyInstaller > row.aiAnswersChecked)
    throw new Error("aiAnswersNamingAnyInstaller cannot exceed aiAnswersChecked");

  const event: LeadEvent = {
    type: "minicheck",
    leadId: row.leadId,
    at: now.toISOString(),
    checkedAt: row.checkedAt,
    ...(row.aiAnswersChecked !== undefined ? { aiAnswersChecked: row.aiAnswersChecked } : {}),
    ...(row.aiAnswersNamingAnyInstaller !== undefined ? { aiAnswersNamingAnyInstaller: row.aiAnswersNamingAnyInstaller } : {}),
    by,
  };
  store.appendEvent(event);
}

/** The newest mini-check row for a lead (last written), or undefined. */
export function latestMiniCheck(store: LeadStore, leadId: string): MiniCheckRow | undefined {
  let latest: Extract<LeadEvent, { type: "minicheck" }> | undefined;
  for (const e of store.events(leadId)) if (e.type === "minicheck") latest = e;
  if (!latest) return undefined;
  return {
    leadId: latest.leadId,
    checkedAt: latest.checkedAt,
    ...(latest.aiAnswersChecked !== undefined ? { aiAnswersChecked: latest.aiAnswersChecked } : {}),
    ...(latest.aiAnswersNamingAnyInstaller !== undefined ? { aiAnswersNamingAnyInstaller: latest.aiAnswersNamingAnyInstaller } : {}),
  };
}
