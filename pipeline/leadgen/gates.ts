/**
 * Send gates (WS4 step 2): who may approve for automatic sending, whether a
 * draft says only what our stored data supports, and suppression that reaches
 * every place a lead can be contacted from.
 *
 * Pure apart from the injected suppression targets. Logs and returned lines
 * carry lead ids only: never an address, a name or page text.
 */

import { parseDraft } from "../../src/lib/outreachLint";
import { domainOf, longDate, sydneyDay } from "./letters";
import { transition } from "./queue";
import type { LeadStore } from "./store";
import type { Lead, LeadEvent, QueueItem } from "./types";

/** Owner approvals of a first email needed before the system may approve on its own. */
export const OWNER_FIRST_APPROVALS = 3;

const OWN_DOMAIN = "growvera.com.au";
const MONTH = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
/** Dates: ISO, "1 December 2026", "December 2026", "December 1, 2026" (dates and day-month forms only, never a bare month word). */
const DATE_RE = new RegExp(
  String.raw`\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:${MONTH})(?:\s+\d{4})?\b|\b(?:${MONTH})\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b|\b(?:${MONTH})\s+\d{4}\b`,
  "gi",
);
const URL_RE = /\bhttps?:\/\/[^\s)]+/gi;
const DOMAIN_RE = /\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi;
/** A $ amount: digits in , or . groups, so a sentence-ending point is not part of it. */
const DOLLAR_RE = /\$\s?\d+(?:[,.]\d+)*/g;
/** A run of digit groups joined by single spaces, with an optional % after it. */
const NUMBER_RE = /\d+(?: \d+)*%?/g;
/** Sender block lines (the sender's own verified details) and the unsubscribe line are not checked. */
const SKIP_LINE_RE = /^\s*(?:Name|Legal name|ABN|Phone|Email|Postal address|Unsubscribe):/i;

const normal = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** The Sydney day of each quotable signal, as a fact a draft may quote. */
function quotableSignals(lead: Lead) {
  return lead.site.signals.filter((s) => s.kind === "quotable");
}

/**
 * Lowercased tokens a draft for this lead may contain: its website domain
 * (with and without www.), the long and ISO date of each quotable signal's
 * fetch, the lead code, the phone digits and ABN on its site, and `extra`
 * (e.g. the long date a contact's address was seen, from the evidence record).
 */
export function allowedFacts(lead: Lead, extra: string[] = []): Set<string> {
  const out = new Set<string>();
  const domain = domainOf(lead.site.finalUrl ?? lead.site.inputUrl);
  if (domain) {
    out.add(domain.toLowerCase());
    out.add(`www.${domain}`.toLowerCase());
  }
  for (const s of quotableSignals(lead)) {
    out.add(normal(longDate(s.fetchedAt)));
    out.add(sydneyDay(s.fetchedAt));
  }
  out.add(lead.code.toLowerCase());
  for (const p of lead.site.identity.phones) out.add(p.replace(/\D/g, ""));
  if (lead.abn) out.add(lead.abn.replace(/\D/g, ""));
  for (const x of extra) out.add(normal(x));
  return out;
}

/**
 * Refuses a draft that quotes anything the stored data does not support:
 * front matter must name this lead and the Sydney day of one of its quotable
 * signals; every domain, date, number of 2+ digits or percentage, and every $
 * amount in the body or subject must be in allowedFacts. Each refusal names the token.
 */
export function findingMatchesData(draft: string, lead: Lead, extra: string[] = []): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const parsed = parseDraft({ path: `lead ${lead.id}`, raw: draft });
  if ("error" in parsed) return { ok: false, reasons: [parsed.error] };

  if (parsed.meta.leadId !== lead.id) reasons.push(`front matter leadId ${parsed.meta.leadId ?? "(missing)"} is not ${lead.id}`);
  const days = quotableSignals(lead).map((s) => sydneyDay(s.fetchedAt));
  if (!days.includes(parsed.meta.findingDate ?? "")) reasons.push(`findingDate ${parsed.meta.findingDate ?? "(missing)"} is not the day of a quotable signal`);

  const allowed = allowedFacts(lead, extra);
  // Lines checked: the subject and the body, without sender-block and unsubscribe lines.
  const lines = [parsed.meta.subject ?? "", ...parsed.body.split("\n").filter((l) => !SKIP_LINE_RE.test(l))];
  let text = lines.join("\n");

  for (const m of text.match(URL_RE) ?? []) {
    let host = "";
    try {
      host = new URL(m.replace(/[.,;:]+$/, "")).hostname.toLowerCase();
    } catch {
      host = m;
    }
    if (host !== OWN_DOMAIN && host !== `www.${OWN_DOMAIN}` && !allowed.has(host)) reasons.push(`link to ${host} is not in the stored data`);
  }
  text = text.replace(URL_RE, " ");

  for (const m of text.match(DOMAIN_RE) ?? []) {
    const d = m.toLowerCase();
    if (d === OWN_DOMAIN || d.endsWith(`.${OWN_DOMAIN}`) || allowed.has(d)) continue;
    reasons.push(`domain ${m} is not in the stored data`);
  }
  text = text.replace(DOMAIN_RE, " ");

  for (const m of text.match(DATE_RE) ?? []) {
    if (!allowed.has(normal(m))) reasons.push(`date "${m}" is not in the stored data`);
  }
  text = text.replace(DATE_RE, " ");

  for (const m of text.match(DOLLAR_RE) ?? []) {
    if (!allowed.has(normal(m))) reasons.push(`amount ${m} is not in the stored data`);
  }
  text = text.replace(DOLLAR_RE, " ");

  for (const m of text.match(NUMBER_RE) ?? []) {
    const pct = m.endsWith("%");
    const groups = (pct ? m.slice(0, -1) : m).split(" ");
    const joined = groups.join("");
    // Digit groups joined by spaces are one token only as a phone number (8+ digits, compared by digits).
    if (groups.length > 1 && joined.length >= 8) {
      if (!allowed.has(joined)) reasons.push(`number ${m} is not in the stored data`);
      continue;
    }
    // Otherwise each group is its own number: 2+ digits, or a percentage.
    groups.forEach((g, i) => {
      const token = pct && i === groups.length - 1 ? `${g}%` : g;
      if (!(token.endsWith("%") || g.length >= 2)) return;
      if (!allowed.has(g) && !allowed.has(`${g}%`)) reasons.push(`number ${token} is not in the stored data`);
    });
  }

  return { ok: reasons.length === 0, reasons };
}

/**
 * Keys of first emails (step "email") that a person approved: a move to
 * "approved" whose `by` does not start with "outreach". Oldest approval first.
 */
export function ownerApprovals(store: LeadStore): string[] {
  const found: { key: string; at: string }[] = [];
  for (const q of store.queue()) {
    if (q.step !== "email") continue;
    const h = q.history.find((x) => x.to === "approved" && !x.by.startsWith("outreach"));
    if (h) found.push({ key: q.key, at: h.at });
  }
  return found.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.key.localeCompare(b.key))).map((x) => x.key);
}

/** The system may approve first emails on its own only after OWNER_FIRST_APPROVALS owner approvals. */
export function autoApprovalAllowed(store: LeadStore): boolean {
  return ownerApprovals(store).length >= OWNER_FIRST_APPROVALS;
}

export interface SuppressTargets {
  crm(emails: string[], reason: string): Promise<string[]>;
  provider?: { blocklist(email: string): Promise<void> };
}

const CLOSED = new Set<QueueItem["status"]>(["posted", "rejected", "cancelled"]);

/** Hides addresses from error text before it goes into a log or an incident. */
const redact = (s: string) => s.replace(/[^\s@<>()"']+@[^\s@<>()"']+/g, "[address]");

/** A usable time: `now` itself, or the current time when `now` is not a valid Date. */
function usableNow(now: Date): Date {
  return now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
}

/**
 * Stops everything to a lead: one suppress event (unless one exists), open
 * queue items cancelled, the CRM told, then the sending provider's blocklist
 * for each address. A provider or CRM failure opens a "all" incident, so
 * sending pauses until someone looks. Never throws.
 */
export async function suppressEverywhere(store: LeadStore, leadId: string, reason: string, now: Date, by: string, t: SuppressTargets): Promise<string[]> {
  const log: string[] = [];
  const when = usableNow(now);
  const at = when.toISOString();
  const fail = (what: string, e: unknown) => {
    const detail = `${what} ${leadId}: ${redact(e instanceof Error ? e.message : String(e))}`;
    log.push(`could NOT ${detail}`);
    try {
      store.appendEvent({ type: "incident", leadId, at, scope: "all", open: true, detail, by });
    } catch {
      log.push(`could NOT record the incident for ${leadId}`);
    }
  };

  try {
    if (!store.events(leadId).some((e: LeadEvent) => e.type === "suppress")) {
      store.appendEvent({ type: "suppress", leadId, at, reason, dueBy: at, by });
      log.push(`suppressed ${leadId}`);
    }
  } catch (e) {
    fail("suppress", e);
  }

  let queue: QueueItem[] = [];
  try {
    queue = store.queue();
  } catch (e) {
    fail("read the queue for", e);
  }
  for (const q of queue) {
    if (q.leadId !== leadId || CLOSED.has(q.status)) continue;
    try {
      transition(store, q.key, "cancelled", by, when, `suppressed: ${reason}`);
      log.push(`cancelled ${q.key}`);
    } catch (e) {
      fail(`cancel ${q.key}`, e);
    }
  }

  let emails: string[] | null = null;
  try {
    emails = store.contacts(leadId).map((c) => c.email);
  } catch (e) {
    fail("read the contacts for", e);
  }
  if (!emails) return log;

  try {
    const lines = (await t.crm(emails, reason)).map(redact);
    // A CRM line that says the suppression failed means it did not reach the CRM.
    const failed = lines.find((l) => l.startsWith("could NOT") || /not configured/i.test(l));
    if (failed) fail("suppress in the CRM", new Error(failed));
    else log.push(...lines);
  } catch (e) {
    fail("suppress in the CRM", e);
  }

  if (t.provider) {
    for (const email of emails) {
      try {
        await t.provider.blocklist(email);
        log.push(`blocked ${leadId} at the provider`);
      } catch (e) {
        fail("block at the provider", e);
      }
    }
  }
  return log;
}

/** The latest incident per scope, kept while it is open. */
export function openIncidents(store: LeadStore): { scope: string; detail: string; at: string }[] {
  const latest = new Map<string, Extract<LeadEvent, { type: "incident" }>>();
  for (const e of store.events()) {
    if (e.type === "incident") latest.set(e.scope, e);
  }
  return [...latest.values()].filter((e) => e.open).map((e) => ({ scope: e.scope, detail: e.detail, at: e.at }));
}
