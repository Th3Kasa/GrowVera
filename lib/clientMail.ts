/**
 * The ONE path for emailing a client or prospect. Code, not agent memory,
 * enforces the rules that keep an autonomous business looking professional:
 *
 *  - suppression list checked on every send (Spam Act 2003)
 *  - at most one email per recipient per 30 minutes, unless it's a direct reply
 *    or automated transactional mail (a payment receipt, the report itself)
 *  - hard ceiling of 6 emails per recipient per day, whatever the kind
 *  - marketing mail always carries sender identity + opt-out
 *  - marketing mail never goes to someone who used the free-check form unless
 *    they ticked the marketing box (ConsentMarketing); see marketingBlocked
 *  - every send logged to the Messages table
 *
 * Used by the delivery runner, the Stripe webhook and the agent API
 * (email.send, Client Relations role only).
 */
import { listRecords, createRecords, escapeFormulaValue, isConfigured, AIRTABLE } from "./airtable";
import { sendEmail } from "./notify";
import { findClientByEmail } from "./clients";

export type MailKind = "transactional" | "reply" | "marketing";

export const COMPLIANCE_FOOTER =
  "\n\n—\nGrowVera · Sydney, Australia · ABN 50 329 139 726\n" +
  "If you'd rather not hear from us, reply STOP and we'll remove you immediately.";

const THROTTLE_MINUTES = 30;
const DAILY_PER_RECIPIENT = 6;

export interface ClientMail {
  to: string;
  subject: string;
  text: string;
  kind: MailKind;
  leadId?: string;
  /** Who sent it: "system", or an agent role. */
  sender: string;
  /** Marketing only: replace the default compliance footer (must still identify sender + opt-out). */
  footer?: string;
  /**
   * Code-generated transactional mail the client is waiting for (payment
   * welcome, report delivery). Skips the 30-minute throttle so a report is
   * never held back by the receipt sent just before it. Suppression and the
   * daily ceiling still apply. Agents never set this.
   */
  automated?: boolean;
}

export interface MailResult {
  ok: boolean;
  reason?: string;
}

export async function isSuppressed(email: string): Promise<boolean> {
  if (!isConfigured()) return false;
  const recs = await listRecords(AIRTABLE.tables.suppression(), {
    filterByFormula: `LOWER({Email}) = '${escapeFormulaValue(email.toLowerCase().trim())}'`,
    maxRecords: 1,
  });
  return recs.length > 0;
}

async function recentSends(email: string): Promise<{ lastAt: number | null; today: number }> {
  if (!isConfigured()) return { lastAt: null, today: 0 };
  const recs = await listRecords<{ SentAt?: string }>(AIRTABLE.tables.messages(), {
    filterByFormula: `AND(LOWER({To}) = '${escapeFormulaValue(email.toLowerCase().trim())}', IS_AFTER({SentAt}, DATEADD(NOW(), -1, 'days')))`,
    fields: ["SentAt"],
  });
  const times = recs.map((r) => Date.parse(r.fields?.SentAt ?? "")).filter((n) => !Number.isNaN(n));
  return { lastAt: times.length ? Math.max(...times) : null, today: times.length };
}

/**
 * A person who came through the free-check form (the row carries a consent
 * record, or a web- LeadId) may be sent marketing only if they ticked the
 * separate marketing box. Prospects found from public business listings have
 * neither and are governed by the suppression list and the footer instead.
 */
export async function marketingBlocked(email: string): Promise<boolean> {
  const row = await findClientByEmail(email);
  if (!row) return false;
  const f = row.fields;
  const fromForm = !!f.ConsentAt || !!f.ConsentResult || (f.LeadId ?? "").startsWith("web-");
  return fromForm && f.ConsentMarketing !== true;
}

export async function sendClientEmail(mail: ClientMail): Promise<MailResult> {
  const to = mail.to.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { ok: false, reason: "invalid recipient" };
  if (await isSuppressed(to)) return { ok: false, reason: "recipient is on the suppression list" };

  if (mail.kind === "marketing" && (await marketingBlocked(to))) return { ok: false, reason: "no marketing consent from this person" };

  const { lastAt, today } = await recentSends(to);
  if (today >= DAILY_PER_RECIPIENT) return { ok: false, reason: `daily limit (${DAILY_PER_RECIPIENT}) reached for this recipient` };
  const throttled = mail.kind === "marketing" || (mail.kind === "transactional" && !mail.automated);
  if (throttled && lastAt && Date.now() - lastAt < THROTTLE_MINUTES * 60_000) {
    return { ok: false, reason: `already emailed within ${THROTTLE_MINUTES} minutes; batch it into one message` };
  }

  const text = mail.kind === "marketing" ? mail.text + (mail.footer ?? COMPLIANCE_FOOTER) : mail.text;
  const sent = await sendEmail(to, mail.subject, text);
  if (!sent) return { ok: false, reason: "SMTP not configured or send failed" };

  if (isConfigured()) {
    await createRecords(AIRTABLE.tables.messages(), [
      {
        To: to,
        LeadId: mail.leadId ?? "",
        Subject: mail.subject,
        Body: text.slice(0, 20000),
        Kind: mail.kind,
        Sender: mail.sender,
        SentAt: new Date().toISOString(),
      },
    ]);
  }
  return { ok: true };
}
