/**
 * Web-side lead helpers over Airtable. Used by the public /offer/[id] page and
 * the Cal.com webhook. Kept separate from pipeline/ so the Next app never pulls
 * in the pipeline's Node-only modules (Anthropic SDK, Playwright, etc.).
 */
import { listRecords, updateRecords, escapeFormulaValue, isConfigured, AIRTABLE } from "./airtable";

export interface LeadView {
  recordId: string;
  leadId: string;
  business: string;
  category?: string;
  region?: string;
  signal?: string;
  demoUrl?: string;
  status?: string;
  email?: string;
  phone?: string;
  notes?: string;
  bookedAt?: string;
}

function toView(rec: { id: string; fields: Record<string, unknown> }): LeadView {
  const f = rec.fields;
  const s = (k: string) => (typeof f[k] === "string" ? (f[k] as string) : undefined);
  return {
    recordId: rec.id,
    leadId: s("LeadId") || rec.id,
    business: s("Business") || s("Name") || "your business",
    category: s("Category"),
    region: s("Region"),
    signal: s("Signal"),
    demoUrl: s("DemoUrl"),
    status: s("Status"),
    email: s("Email"),
    phone: s("Phone"),
    notes: s("Notes"),
    bookedAt: s("BookedAt"),
  };
}

/** Fetch a lead by its stable LeadId (the /offer/[id] segment). */
export async function getLeadByLeadId(leadId: string): Promise<LeadView | null> {
  if (!isConfigured()) return null;
  const recs = await listRecords(AIRTABLE.tables.leads(), {
    filterByFormula: `{LeadId} = '${escapeFormulaValue(leadId)}'`,
    maxRecords: 1,
  });
  return recs[0] ? toView(recs[0]) : null;
}

/**
 * Find the lead behind a Cal.com booking: booking metadata leadId first, then
 * the attendee email (case-insensitive, newest row first).
 */
export async function findLeadForBooking(leadId?: string, email?: string): Promise<LeadView | null> {
  if (leadId) {
    const byId = await getLeadByLeadId(leadId);
    if (byId) return byId;
  }
  const e = email?.trim().toLowerCase();
  if (e && isConfigured()) {
    const recs = await listRecords(AIRTABLE.tables.leads(), {
      filterByFormula: `LOWER({Email}) = '${escapeFormulaValue(e)}'`,
      sort: [{ field: "UpdatedAt", direction: "desc" }],
      maxRecords: 1,
    });
    if (recs[0]) return toView(recs[0]);
  }
  return null;
}

export type BookingChange =
  | { kind: "created"; callAt?: string }
  | { kind: "rescheduled"; callAt?: string }
  | { kind: "cancelled"; reason?: string };

/** A call time as Basem reads it: Sydney time, e.g. "13 Nov 2026, 12:00 pm". */
export function sydneyTime(iso?: string): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "an unknown time";
  return new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short" }).format(d);
}

function validIso(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Record a Cal.com booking change on the lead. Never touches Status: the lead
 * stays in whatever queue it is in (a free check that is still waiting must
 * still be delivered). Booked → BookedAt + CallAt; rescheduled → CallAt;
 * cancelled → both cleared. Each change appends a dated line to Notes.
 * Returns false when Airtable refused the write.
 */
export async function recordBooking(lead: LeadView, change: BookingChange, now = new Date()): Promise<boolean> {
  const stamp = now.toISOString().slice(0, 10);
  let fields: Record<string, unknown>;
  let line: string;
  if (change.kind === "cancelled") {
    fields = { BookedAt: null, CallAt: null };
    line = `Call cancelled${change.reason?.trim() ? ` (${change.reason.trim().slice(0, 200)})` : ""}.`;
  } else {
    const callAt = validIso(change.callAt);
    fields = { CallAt: callAt };
    if (change.kind === "created" || !lead.bookedAt) fields.BookedAt = now.toISOString();
    line = `${change.kind === "created" ? "Call booked" : "Call moved"} for ${sydneyTime(callAt ?? undefined)} Sydney time.`;
  }
  const notes = [lead.notes?.trim(), `${stamp}: ${line}`].filter(Boolean).join("\n");
  return updateRecords(AIRTABLE.tables.leads(), [{ id: lead.recordId, fields: { ...fields, Notes: notes, UpdatedAt: now.toISOString() } }]);
}
