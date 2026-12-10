/**
 * Funnel counts: posted letters, then QR visits, scorecards, booked calls and
 * payments. Each stage counts distinct leads, grouped by the letter's signal and template.
 */

import type { LeadStore } from "./store";
import type { LeadEvent } from "./types";

export interface Row {
  letters: number;
  qrVisits: number;
  scorecards: number;
  callsBooked: number;
  paid: number;
}

export interface Funnel {
  overall: Row;
  bySignal: Record<string, Row>;
  byTemplate: Record<string, Row>;
}

const emptyRow = (): Row => ({ letters: 0, qrVisits: 0, scorecards: 0, callsBooked: 0, paid: 0 });

export function funnel(store: LeadStore): Funnel {
  const stages = new Map<string, Set<LeadEvent["type"]>>();
  for (const e of store.events()) {
    if (!stages.has(e.leadId)) stages.set(e.leadId, new Set());
    stages.get(e.leadId)!.add(e.type);
  }

  const out: Funnel = { overall: emptyRow(), bySignal: {}, byTemplate: {} };
  const bucket = (map: Record<string, Row>, name: string): Row => (map[name] ??= emptyRow());

  for (const item of store.queue()) {
    if (item.step !== "letter" || item.status !== "posted") continue;
    const seen = stages.get(item.leadId) ?? new Set<LeadEvent["type"]>();
    const rows = [out.overall, bucket(out.bySignal, item.signal ?? "none"), bucket(out.byTemplate, item.template)];
    for (const row of rows) {
      row.letters++;
      if (seen.has("qr_visit")) row.qrVisits++;
      if (seen.has("scorecard")) row.scorecards++;
      if (seen.has("booked")) row.callsBooked++;
      if (seen.has("paid")) row.paid++;
    }
  }
  return out;
}

/** Plain text table. Each conversion is a share of the stage before it; "-" when the base is zero. */
export function formatFunnel(f: Funnel): string {
  const pct = (num: number, den: number) => (den === 0 ? "-" : `${Math.round((100 * num) / den)}%`);
  const header = ["group", "letters", "qr", "qr%", "scorecard", "sc%", "booked", "bkd%", "paid", "paid%"];
  const line = (name: string, r: Row) => [
    name,
    String(r.letters),
    String(r.qrVisits),
    pct(r.qrVisits, r.letters),
    String(r.scorecards),
    pct(r.scorecards, r.qrVisits),
    String(r.callsBooked),
    pct(r.callsBooked, r.scorecards),
    String(r.paid),
    pct(r.paid, r.callsBooked),
  ];
  const rows: string[][] = [header, line("ALL", f.overall)];
  for (const [k, r] of Object.entries(f.bySignal).sort(([a], [b]) => a.localeCompare(b))) rows.push(line(`signal:${k}`, r));
  for (const [k, r] of Object.entries(f.byTemplate).sort(([a], [b]) => a.localeCompare(b))) rows.push(line(`template:${k}`, r));

  const widths = header.map((_, i) => Math.max(...rows.map((r) => r[i].length)));
  return rows.map((r) => r.map((c, i) => c.padEnd(widths[i])).join("  ").trimEnd()).join("\n");
}
