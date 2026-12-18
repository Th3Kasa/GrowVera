/**
 * Founder notifications via Zoho SMTP (already used for the lead form). Graceful:
 * if ZOHO_SMTP_PASS isn't set it logs instead, so flows never crash in dev.
 *
 * Env: ZOHO_SMTP_PASS (required to actually send). Optional overrides:
 *   ZOHO_SMTP_HOST (default smtp.zoho.com.au), ZOHO_SMTP_PORT (465),
 *   ZOHO_SMTP_USER / NOTIFY_FROM (default admin@growvera.com.au),
 *   NOTIFY_TO (default admin@growvera.com.au).
 */
import nodemailer from "nodemailer";

function sender(): string {
  return process.env.ZOHO_SMTP_USER || process.env.NOTIFY_FROM || "admin@growvera.com.au";
}

export interface SendOptions {
  /** Extra message headers, e.g. List-Unsubscribe on marketing mail. */
  headers?: Record<string, string>;
  /** Display name for the From header; the address stays the authenticated mailbox. */
  fromName?: string;
  /** Reply-To address (for example the installer's own email on a Founding Offer reply). */
  replyTo?: string;
  /** The recipient is a homeowner: keep the address and any send error out of the logs. */
  redactRecipient?: boolean;
  /** Files to attach (the client portal invitation attaches its PDF guide). */
  attachments?: { filename: string; content: Uint8Array; contentType?: string }[];
}

/**
 * Send an email via Zoho SMTP. Returns true if actually sent. No-ops (returns
 * false) when ZOHO_SMTP_PASS isn't set so flows never crash in dev.
 */
export async function sendEmail(to: string, subject: string, text: string, opts: SendOptions = {}): Promise<boolean> {
  const pass = process.env.ZOHO_SMTP_PASS;
  const user = sender();

  if (!pass) {
    console.log(`[notify] (no SMTP configured) → ${opts.redactRecipient ? "(recipient withheld)" : to}: ${subject}`);
    return false;
  }

  try {
    const transport = nodemailer.createTransport({
      host: process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au",
      port: Number(process.env.ZOHO_SMTP_PORT || 465),
      secure: true,
      auth: { user, pass },
    });
    const info = await transport.sendMail({ from: `${(opts.fromName ?? "GrowVera").replace(/[<>"\r\n]/g, "").trim() || "GrowVera"} <${user}>`, to, subject, text, ...(opts.replyTo ? { replyTo: opts.replyTo } : {}), ...(opts.headers ? { headers: opts.headers } : {}), ...(opts.attachments?.length ? { attachments: opts.attachments.map((a) => ({ filename: a.filename, content: Buffer.from(a.content), contentType: a.contentType })) } : {}) });
    // Proof that Zoho took the message, so a missing alert can be traced: the
    // Message-ID and Zoho's SMTP reply. No address or subject (they carry personal details).
    console.log("[notify] sent:", info.messageId, String(info.response ?? "").slice(0, 120));
    return true;
  } catch (err) {
    if (opts.redactRecipient) console.error(`[notify] send failed: ${(err as { code?: string }).code ?? (err as Error).name}`);
    else console.error("[notify] send failed:", err);
    return false;
  }
}

/** Notify the founder (internal alerts: bookings, run summaries). Returns true if it was sent. */
export async function notifyFounder(subject: string, text: string): Promise<boolean> {
  const to = process.env.NOTIFY_TO || "help@growvera.com.au";
  return sendEmail(to, subject, text);
}
