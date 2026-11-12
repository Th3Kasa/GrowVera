import { listRecords, createRecords, escapeFormulaValue, isConfigured, AIRTABLE } from "../lib/airtable";
import { sendClientEmail } from "../lib/clientMail";
import { isOutreachEnabled } from "../lib/settings";
import type { Lead, LeadStore } from "./types";

/**
 * FROZEN (owner decision 11 Nov 2026: no cold email to tradies). This legacy
 * engine emailed public-listing prospects who never gave consent. It now sends
 * nothing unless OUTREACH_ENGINE_V2=1, which no workflow sets; first contact is
 * a posted letter or a Do-Not-Call-washed permission call, and email follows
 * only express consent (see ops/drafts/README.md). Even with the flag, every
 * send still goes through lib/clientMail.ts, which refuses marketing without
 * ConsentMarketing = true and without UNSUBSCRIBE_SECRET.
 *
 * Autonomous outreach — with hard guardrails. Sends the drafted pitch for
 * "ready" leads, but ONLY when:
 *   - the kill switch is on (Airtable Settings outreach_enabled, or env
 *     OUTREACH_ENABLED — default OFF, nothing sends by accident),
 *   - under the daily cap (DAILY_OUTREACH_CAP, default 15),
 *   - the recipient isn't on the Suppression (do-not-contact) list.
 *
 * Channel reality: cold prospects from Places give us a phone, not an email, and
 * unsolicited cold email/SMS is restricted under the Australian Spam Act 2003. So
 * we auto-SEND only where we have a contactable email; leads without one stay
 * "ready" and surface in the dashboard queue for a compliant human send (DM /
 * call) — which also converts best for trades. Every send is logged to Outreach.
 */

const COMPLIANCE_FOOTER =
  "\n\n—\nGrowVera · Sydney, Australia · ABN 50 329 139 726\nWe sent this because we checked how AI assistants answer questions about your trade and area. " +
  "If you'd rather not hear from us, reply STOP or email help@growvera.com.au and we'll remove you immediately.";

function dailyCap(): number {
  return Math.max(0, parseInt(process.env.DAILY_OUTREACH_CAP || "15", 10));
}

async function suppressedEmails(): Promise<Set<string>> {
  const set = new Set<string>();
  if (!isConfigured()) return set;
  const recs = await listRecords<{ Email?: string }>(AIRTABLE.tables.suppression());
  for (const r of recs) {
    const e = r.fields?.Email;
    if (typeof e === "string" && e) set.add(e.toLowerCase().trim());
  }
  return set;
}

/** Fetch emails for ready leads from Airtable (keyed by LeadId). */
async function emailsForLeads(leadIds: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (!isConfigured() || leadIds.length === 0) return map;
  // Airtable OR() formula, chunked to keep the URL sane.
  for (let i = 0; i < leadIds.length; i += 25) {
    const chunk = leadIds.slice(i, i + 25);
    const formula = `OR(${chunk.map((id) => `{LeadId}='${escapeFormulaValue(id)}'`).join(",")})`;
    const recs = await listRecords<{ LeadId?: string; Email?: string }>(AIRTABLE.tables.leads(), { filterByFormula: formula });
    for (const r of recs) {
      const id = r.fields?.LeadId;
      const email = r.fields?.Email;
      if (typeof id === "string" && typeof email === "string" && email) map.set(id, email);
    }
  }
  return map;
}

async function logOutreach(lead: Lead, channel: string, email: string): Promise<void> {
  if (!isConfigured()) return;
  await createRecords(AIRTABLE.tables.outreach(), [
    {
      LeadId: lead.business.id,
      Business: lead.business.name,
      Channel: channel,
      Variant: lead.variant || "default",
      Email: email,
      SentAt: new Date().toISOString(),
    },
  ]);
}

export interface OutreachResult {
  sent: number;
  queued: number;
  skipped: number;
  reason?: string;
}

export const FROZEN_REASON = "legacy cold-email engine is frozen (set OUTREACH_ENGINE_V2=1 to run it; owner decision 11 Nov 2026: no cold email)";

/** True only when the owner has deliberately unfrozen the engine. */
export function outreachEngineV2(raw: string | undefined = process.env.OUTREACH_ENGINE_V2): boolean {
  return raw === "1";
}

/** Run a capped, compliant outreach pass over the CRM's ready leads. */
export async function runOutreach(crm: LeadStore): Promise<OutreachResult> {
  // Hard stop before any CRM, Settings or SMTP call.
  if (!outreachEngineV2()) {
    console.log(`[outreach] ${FROZEN_REASON}. Nothing sent.`);
    return { sent: 0, queued: 0, skipped: 0, reason: FROZEN_REASON };
  }
  if (!(await isOutreachEnabled())) {
    return { sent: 0, queued: 0, skipped: 0, reason: "outreach disabled (kill switch / OUTREACH_ENABLED)" };
  }

  const ready = crm.byStatus("ready").filter((l) => l.pitch && l.offerUrl);
  if (ready.length === 0) return { sent: 0, queued: 0, skipped: 0 };

  const [suppressed, emails] = await Promise.all([
    suppressedEmails(),
    emailsForLeads(ready.map((l) => l.business.id)),
  ]);

  let cap = dailyCap();
  let sent = 0;
  let queued = 0;
  let skipped = 0;

  for (const lead of ready) {
    const email = emails.get(lead.business.id);
    if (!email) {
      queued++; // no compliant email channel — leave for the founder queue
      continue;
    }
    if (suppressed.has(email.toLowerCase().trim())) {
      crm.setStatus(lead.business.id, "suppressed");
      skipped++;
      continue;
    }
    if (cap <= 0) {
      queued++; // over the daily cap — try next run
      continue;
    }

    const subject = `Who AI recommends for ${lead.business.category.toLowerCase()} work in ${lead.business.region.replace(/\s+(NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\b.*$/i, "")}`;
    // Through the single guarded sender: suppression, per-recipient throttle, Messages log.
    const res = await sendClientEmail({ to: email, subject, text: lead.pitch as string, kind: "marketing", footer: COMPLIANCE_FOOTER, leadId: lead.business.id, sender: "acquisition" });
    const ok = res.ok;
    if (ok) {
      crm.update(lead.business.id, { status: "pitched", channel: "email", sentAt: new Date().toISOString(), touches: lead.touches + 1 });
      await logOutreach(lead, "email", email);
      sent++;
      cap--;
    } else {
      queued++; // SMTP not configured / failed — leave ready
    }
  }

  return { sent, queued, skipped };
}
