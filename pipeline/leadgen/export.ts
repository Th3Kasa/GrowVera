/**
 * Weekly CRM export (CSV, one row per lead) and the weekly summary for the
 * owner. Lead codes only: no names, addresses or page text in the summary.
 * The CSV holds the prospect's email (the CRM is the one place it lives).
 */

import type { LeadStore } from "./store";
import type { LeadEvent, QueueItem } from "./types";
import { sydneyDay } from "./letters";
import { sydneyYmd } from "./schedule";
import { replySla } from "./replies";

export const EXPORT_COLUMNS: string[] = [
  "business",
  "abn",
  "suburb",
  "trade",
  "place_id",
  "website",
  "email",
  "source_url",
  "date_found",
  "snapshot_sha256",
  "finding",
  "finding_date",
  "tier",
  "grade",
  "stage",
  "unsubscribed_at",
  "last_model",
  "last_prompt_version",
  "last_verdict",
  "open_incidents",
];

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const EMAIL_STEPS: ReadonlySet<string> = new Set(["email", "followup1", "followup2"]);

/** The funnel stage of one lead, from its events and queue (highest wins). */
export function stageOf(store: LeadStore, leadId: string): string {
  const ev = store.events(leadId);
  const queue = store.queue().filter((q) => q.leadId === leadId);
  const has = (type: LeadEvent["type"]) => ev.some((e) => e.type === type);
  if (has("suppress")) return "suppressed";
  if (has("paid")) return "paid";
  if (has("booked")) return "booked";
  if (has("scorecard")) return "scorecard";
  // A bounce is not a reply from the prospect.
  if (ev.some((e) => e.type === "reply" && !e.bounce)) return "replied";
  if (has("email_sent") || queue.some((q) => q.status === "posted")) return "sent";
  if (queue.length > 0) return "queued";
  if (store.contacts(leadId).length > 0) return "address_found";
  return "found";
}

export function exportRows(store: LeadStore): Record<string, string>[] {
  const events = store.events();
  const contacts = store.contacts();
  return store.leads().map((lead) => {
    const ev = events.filter((e) => e.leadId === lead.id);
    const contact = contacts.filter((c) => c.leadId === lead.id).pop();
    const finding = lead.site.signals.find((s) => s.kind === "quotable");
    const suppress = ev.find((e) => e.type === "suppress");
    const models = ev.filter((e) => e.type === "model");
    const lastModel = models.length > 0 ? models[models.length - 1] : undefined;
    const latestScope = new Map<string, boolean>();
    for (const e of ev) if (e.type === "incident") latestScope.set(e.scope, e.open);
    const openIncidents = [...latestScope.values()].filter((open) => open).length;
    const row: Record<string, string> = {
      business: lead.site.identity.name ?? "",
      abn: lead.abn ?? "",
      suburb: lead.suburb ?? "",
      trade: lead.trade,
      place_id: lead.placeId,
      website: lead.site.finalUrl ?? "",
      email: contact?.email ?? "",
      source_url: contact?.pageUrl ?? "",
      date_found: sydneyDay(lead.createdAt),
      snapshot_sha256: contact?.auto?.pageSha256 ?? "",
      finding: finding?.id ?? "",
      finding_date: finding ? sydneyDay(finding.fetchedAt) : "",
      tier: lead.tier ?? "",
      grade: lead.score.grade,
      stage: stageOf(store, lead.id),
      unsubscribed_at: suppress?.at ?? "",
      last_model: lastModel?.model ?? "",
      last_prompt_version: lastModel?.promptVersion ?? "",
      last_verdict: lastModel?.verdict ?? "",
      open_incidents: String(openIncidents),
    };
    return row;
  });
}

const FORMULA_START = /^[=+\-@]/;

function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** RFC 4180 CSV with the EXPORT_COLUMNS header. Cells that start with = + - @ get a leading ' so spreadsheets do not run them. */
export function toCsv(rows: Record<string, string>[]): string {
  const lines = [EXPORT_COLUMNS.map(csvCell).join(",")];
  for (const row of rows) lines.push(EXPORT_COLUMNS.map((c) => csvCell(row[c] ?? "")).join(","));
  return lines.join("\r\n") + "\r\n";
}

const pct = (n: number, d: number): string => (d > 0 ? `${((n / d) * 100).toFixed(1)}%` : "n/a");
const ratio = (n: number, d: number): number | null => (d > 0 ? (n / d) * 100 : null);

/** Last 7 days of the funnel for the owner, with the targets line. */
export function weeklySummary(store: LeadStore, now: Date): string {
  const nowMs = now.getTime();
  const since = nowMs - WEEK_MS;
  const inWindow = (e: { at: string }) => {
    const t = Date.parse(e.at);
    return t >= since && t <= nowMs;
  };
  const ev = store.events().filter(inWindow);
  const leads = new Map(store.leads().map((l) => [l.id, l]));
  const tierOf = (leadId: string): "A" | "B" => (leads.get(leadId)?.tier === "A" ? "A" : "B");
  const codeOf = (leadId: string): string => leads.get(leadId)?.code ?? "-";

  const sent = ev.filter((e): e is Extract<LeadEvent, { type: "email_sent" }> => e.type === "email_sent");
  const firstEmails = sent.filter((e) => e.step === "email");
  const followUps = sent.length - firstEmails.length;
  const replies = ev.filter((e): e is Extract<LeadEvent, { type: "reply" }> => e.type === "reply");
  const bounces = replies.filter((r) => r.bounce).length;
  const optOuts = replies.filter((r) => !r.bounce && r.optOut).length;
  // Complaint replies (replies.ts sets complaint) plus complaint incidents.
  const complaints =
    replies.filter((r) => r.complaint === true).length +
    ev.filter((e) => e.type === "incident" && e.scope === "complaint").length;
  const positive = (tier: "A" | "B") => ({
    yes: replies.filter((r) => r.kind === "yes" && !r.bounce && tierOf(r.leadId) === tier).length,
    first: firstEmails.filter((e) => tierOf(e.leadId) === tier).length,
  });
  const posA = positive("A");
  const posB = positive("B");
  const scorecards = ev.filter((e) => e.type === "scorecard").length;
  const bookings = ev.filter((e) => e.type === "booked").length;
  const paid = ev.filter((e) => e.type === "paid").length;
  const breaches = replySla(store, now).filter((r) => r.breached && inWindow({ at: r.repliedAt }));

  const bounceRate = ratio(bounces, sent.length);
  const complaintRate = ratio(complaints, sent.length);
  const posARate = ratio(posA.yes, posA.first);
  const posBRate = ratio(posB.yes, posB.first);
  const check = (ok: boolean | null) => (ok === null ? "no data" : ok ? "met" : "not met");
  const stop = complaintRate !== null && complaintRate >= 0.3 ? " STOP: complaints at or above 0.3%." : "";

  const lines = [
    `Weekly summary, ${sydneyYmd(new Date(since))} to ${sydneyYmd(now)}`,
    `First emails sent: ${firstEmails.length}`,
    `Follow-ups sent: ${followUps}`,
    `Bounces: ${bounces} (${pct(bounces, sent.length)} of ${sent.length} emails sent)`,
    `Opt-outs: ${optOuts}`,
    `Complaints: ${complaints} (${pct(complaints, sent.length)} of ${sent.length} emails sent)`,
    `Positive replies, Tier A: ${posA.yes} of ${posA.first} first emails (${pct(posA.yes, posA.first)})`,
    `Positive replies, Tier B: ${posB.yes} of ${posB.first} first emails (${pct(posB.yes, posB.first)})`,
    `Scorecards: ${scorecards}`,
    `Bookings: ${bookings}`,
    `Paid: ${paid}`,
    `Reply SLA breaches: ${breaches.length}${breaches.length ? ` (lead codes ${breaches.map((b) => codeOf(b.leadId)).join(", ")})` : ""}`,
    `Targets: bounce under 2%: ${check(bounceRate === null ? null : bounceRate < 2)} (${pct(bounces, sent.length)}); complaints under 0.1% (stop at 0.3%): ${check(complaintRate === null ? null : complaintRate < 0.1)} (${pct(complaints, sent.length)}); Tier B positive replies 4% or more: ${check(posBRate === null ? null : posBRate >= 4)} (${pct(posB.yes, posB.first)}); Tier A positive replies 10% or more: ${check(posARate === null ? null : posARate >= 10)} (${pct(posA.yes, posA.first)}).${stop}`,
  ];
  return lines.join("\n") + "\n";
}

/** Up to `n` queue keys of email steps posted in the last 7 days, picked at random for the owner's spot check. */
export function spotCheckSample(store: LeadStore, now: Date, n = 5, random: () => number = Math.random): string[] {
  const nowMs = now.getTime();
  const since = nowMs - WEEK_MS;
  const keys = store
    .queue()
    .filter((q: QueueItem) => {
      if (!EMAIL_STEPS.has(q.step) || q.status !== "posted") return false;
      const t = Date.parse(q.postedAt ?? q.updatedAt);
      return t >= since && t <= nowMs;
    })
    .map((q) => q.key);
  const pool = [...keys];
  const out: string[] = [];
  for (let i = 0; i < Math.min(Math.max(0, n), pool.length); i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
    out.push(pool[i]);
  }
  return out;
}
