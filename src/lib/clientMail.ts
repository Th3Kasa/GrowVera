/**
 * The ONE path for emailing a client or prospect. Code, not agent memory,
 * enforces the rules that keep an autonomous business looking professional:
 *
 *  - suppression list checked on every send (Spam Act 2003). A suppressed
 *    address gets nothing except automated transactional mail it asked for
 *    (the requested check result, a payment receipt): unsubscribing stops
 *    marketing and agent-written mail, not the result someone requested
 *  - at most one email per recipient per 30 minutes, unless it's a direct reply
 *    or automated transactional mail (a payment receipt, the report itself)
 *  - hard ceiling of 6 emails per recipient per day, whatever the kind
 *  - marketing mail always carries sender identity + opt-out: a signed
 *    unsubscribe link in the footer and List-Unsubscribe / List-Unsubscribe-Post
 *    (RFC 8058 one-click) headers; refused outright when UNSUBSCRIBE_SECRET is
 *    unset (fail closed), see src/lib/unsubscribe.ts
 *  - marketing mail only goes to people with ConsentMarketing = true on their
 *    Leads row (default deny); see marketingBlocked
 *  - marketing text with an unfilled placeholder ([...] or {{...}}) is refused
 *  - every send logged to the Messages table
 *
 * Used by the delivery runner, the Stripe webhook and the agent API
 * (email.send, Client Relations role only).
 */
import { listRecordsStrict, createRecords, isConfigured, TABLES, eqCi, withinHours } from "./store";
import { sendEmail } from "./notify";
import { findClientByEmail } from "./clients";
import { SITE } from "./site";
import { createUnsubscribeToken, listUnsubscribeHeaders, unsubscribeConfigured, unsubscribePageUrl } from "./unsubscribe";

export type MailKind = "transactional" | "reply" | "marketing" | "founding";

/** Sender identity and opt-out line on every marketing email (the unsubscribe link is added per recipient). */
export const COMPLIANCE_FOOTER =
  `\n\n—\nGrowVera · Sydney, Australia · ABN ${SITE.abn} · ${SITE.email}\n` +
  "Reply STOP and we'll remove you within 2 business days, or use the unsubscribe link below.";

/**
 * The one placeholder a drafted marketing email may carry: sendClientEmail
 * replaces it with the recipient's signed unsubscribe link. A draft that has
 * it brings its own sender block and opt-out line (see ops/drafts/README.md),
 * so no second footer is appended.
 */
export const UNSUBSCRIBE_TOKEN = "{{unsubscribe_url}}";

export const UNSUBSCRIBE_NOT_CONFIGURED = "UNSUBSCRIBE_SECRET is not set, so marketing email cannot carry a working unsubscribe link (refused)";

/** Unfilled [placeholder] or {{placeholder}} (Markdown links "[text](url)" and the unsubscribe token are fine). */
export function unfilledPlaceholders(text: string): string[] {
  const square = [...text.matchAll(/\[[^\]\n]*\](?!\()/g)].map((m) => m[0]).filter((m) => !/^\[[ xX]?\]$/.test(m));
  const curly = [...text.matchAll(/\{\{[^}\n]*\}\}/g)].map((m) => m[0]).filter((m) => m !== UNSUBSCRIBE_TOKEN);
  return [...square, ...curly];
}

/** Body and headers for one marketing email to one recipient. Needs UNSUBSCRIBE_SECRET. */
export function buildMarketingMessage(to: string, text: string, footer?: string): { text: string; headers: Record<string, string>; unsubscribeUrl: string } {
  const token = createUnsubscribeToken(to);
  const unsubscribeUrl = unsubscribePageUrl(token);
  // A linted draft carries the token and its own sender block (with the ABN). Anything else gets the standard footer.
  const ownBlock = text.includes(UNSUBSCRIBE_TOKEN) && new RegExp(`ABN\\W*${SITE.abn.replace(/ /g, "\\s*")}`).test(text);
  const body = ownBlock ? text.split(UNSUBSCRIBE_TOKEN).join(unsubscribeUrl) : `${text.split(UNSUBSCRIBE_TOKEN).join(unsubscribeUrl)}${footer ?? COMPLIANCE_FOOTER}\nUnsubscribe: ${unsubscribeUrl}`;
  return { text: body, headers: listUnsubscribeHeaders(token, SITE.email), unsubscribeUrl };
}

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
   * never held back by the receipt sent just before it. Suppression is not
   * checked for this automated result the person asked for (Privacy section 4);
   * the daily ceiling still applies. Agents never set this.
   */
  automated?: boolean;
  /**
   * kind "founding" only (the instant reply to a Meta lead, src/app/api/founding-meta/route.ts). `to` is a homeowner's
   * address fetched from Meta for this one send: it is never stored or logged. The throttle, the daily ceiling and the
   * Messages row use this opaque key (the leadgen_id) instead of the address. Suppression is still checked on the address.
   */
  leadKey?: string;
  /** Display name on the From header (the installer's brand). The address stays our authenticated mailbox. */
  fromName?: string;
  /** Reply-To address (the installer's email). */
  replyTo?: string;
}

export interface MailResult {
  ok: boolean;
  reason?: string;
}

/**
 * On the do-not-contact list? Strict: throws when the store is not configured
 * or the read fails (a missing or renamed table included), so callers fail
 * closed. "We never send marketing email to an address that opted out" rests
 * on this.
 */
export async function isSuppressed(email: string): Promise<boolean> {
  const recs = await listRecordsStrict(TABLES.suppression(), {
    where: [eqCi("Email", email)],
    maxRecords: 1,
  });
  return recs.length > 0;
}

/** Sends to this address in the last 24 h. Strict: throws when the store is unset or the read fails. */
async function recentSends(email: string): Promise<{ lastAt: number | null; today: number }> {
  const recs = await listRecordsStrict<{ SentAt?: string }>(TABLES.messages(), {
    where: [eqCi("To", email), withinHours("SentAt", 24, "after")],
    fields: ["SentAt"],
  });
  const times = recs.map((r) => Date.parse(r.fields?.SentAt ?? "")).filter((n) => !Number.isNaN(n));
  return { lastAt: times.length ? Math.max(...times) : null, today: times.length };
}

/**
 * Marketing mail needs express consent (Spam Act 2003; owner decision 11 Nov
 * 2026: no cold email). Default deny: send only when the person's Leads row
 * has ConsentMarketing = true. That is set by the form's marketing box, or by
 * the founder recording consent given on a call or in a reply (with the words
 * and date in ConsentText). No row, or a CRM lookup failure, also blocks.
 */
export async function marketingBlocked(email: string): Promise<boolean> {
  const row = await findClientByEmail(email);
  return row?.fields.ConsentMarketing !== true;
}

export async function sendClientEmail(mail: ClientMail): Promise<MailResult> {
  const to = mail.to.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { ok: false, reason: "invalid recipient" };
  const founding = mail.kind === "founding";
  if (founding && !mail.leadKey) return { ok: false, reason: "founding mail needs a leadKey" };
  // Founding mail never puts the address in the Messages table: the throttle and the log use the lead key.
  const ledgerKey = founding ? `lead:${mail.leadKey}` : to;
  const requestedResult = mail.kind === "transactional" && mail.automated === true;
  if (!requestedResult) {
    // Only the automated result the person asked for (a receipt, the requested check) skips this.
    let suppressed: boolean;
    try {
      suppressed = await isSuppressed(to);
    } catch (err) {
      return { ok: false, reason: `could not check the do-not-contact list (${(err as Error).message}); not sending` };
    }
    if (suppressed) return { ok: false, reason: "recipient is on the suppression list" };
  }

  if (mail.kind === "marketing") {
    if (!unsubscribeConfigured()) return { ok: false, reason: UNSUBSCRIBE_NOT_CONFIGURED };
    const left = unfilledPlaceholders(`${mail.subject}\n${mail.text}`);
    if (left.length) return { ok: false, reason: `unfilled placeholder in marketing email: ${left.slice(0, 3).join(", ")}` };
    if (await marketingBlocked(to)) return { ok: false, reason: "no marketing consent from this person" };
  }

  let recent: { lastAt: number | null; today: number };
  try {
    recent = await recentSends(ledgerKey);
  } catch (err) {
    // The throttle and the daily ceiling cannot be checked: refuse, except the automated result the person asked for.
    if (!requestedResult) return { ok: false, reason: `could not check recent sends (${(err as Error).message}); not sending` };
    recent = { lastAt: null, today: 0 };
  }
  const { lastAt, today } = recent;
  if (today >= DAILY_PER_RECIPIENT) return { ok: false, reason: `daily limit (${DAILY_PER_RECIPIENT}) reached for this recipient` };
  const throttled = mail.kind === "marketing" || founding || (mail.kind === "transactional" && !mail.automated);
  if (throttled && lastAt && Date.now() - lastAt < THROTTLE_MINUTES * 60_000) {
    return { ok: false, reason: `already emailed within ${THROTTLE_MINUTES} minutes; batch it into one message` };
  }

  const marketing = mail.kind === "marketing" ? buildMarketingMessage(to, mail.text, mail.footer) : null;
  const text = marketing ? marketing.text : mail.text;
  const sent = await sendEmail(to, mail.subject, text, marketing ? { headers: marketing.headers } : { ...(mail.fromName ? { fromName: mail.fromName } : {}), ...(mail.replyTo ? { replyTo: mail.replyTo } : {}), ...(founding ? { redactRecipient: true } : {}) });
  if (!sent) return { ok: false, reason: "SMTP not configured or send failed" };

  if (isConfigured()) {
    await createRecords(TABLES.messages(), [
      {
        To: ledgerKey,
        LeadId: mail.leadId ?? "",
        Subject: mail.subject,
        Body: founding ? "(founding instant reply: text and recipient not stored)" : text.slice(0, 20000),
        Kind: mail.kind,
        Sender: mail.sender,
        SentAt: new Date().toISOString(),
      },
    ]);
  }
  return { ok: true };
}
