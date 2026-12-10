/**
 * Getting an APPROVED email ready for Basem to send from Basem's own mailbox.
 * Nothing here sends anything. Kept free of heavy dependencies because the
 * /admin/queue page imports it.
 */
import { draftBody } from "./draft";

/** The phrase the live Privacy Policy must carry before any first-contact email (docs/growth/law-check.md row 15). */
export const POLICY_PHRASE = "If we contact your business first";

export async function assertPolicyLive(fetchImpl: typeof fetch = fetch): Promise<void> {
  const res = await fetchImpl("https://www.growvera.com.au/privacy", { headers: { "user-agent": "GrowVeraLeadgen/1.0" } }).catch((e: Error) => {
    throw new Error(`could not read the live Privacy Policy (${e.message}); not sending`);
  });
  const html = await res.text();
  if (!res.ok || !html.includes(POLICY_PHRASE)) {
    throw new Error(`the live Privacy Policy at growvera.com.au/privacy does not yet describe first-contact emails ("${POLICY_PHRASE}"). Merge and deploy that change first; until then no cold email goes out.`);
  }
}

/** Fill the signed unsubscribe link and build a mailto: for the owner's own mail app. Sends nothing. */
export async function readyToSend(draft: string): Promise<{ to: string; subject: string; text: string; mailto: string }> {
  const meta = Object.fromEntries([...draft.matchAll(/^(\w+):\s*(.*)$/gm)].slice(0, 12).map((m) => [m[1], m[2].trim()]));
  const to = meta.to;
  const subject = meta.subject;
  await assertPolicyLive();
  const { unsubscribeConfigured, createUnsubscribeToken, unsubscribePageUrl } = await import("../../lib/unsubscribe");
  if (!unsubscribeConfigured()) throw new Error("UNSUBSCRIBE_SECRET is not set here, so the email cannot carry a working unsubscribe link (the Privacy Policy promises one). Set it in .env (same value as the site).");
  const { isConfigured } = await import("../../lib/airtable");
  if (isConfigured()) {
    const { isSuppressed: onSuppressionList } = await import("../../lib/clientMail");
    if (await onSuppressionList(to)) throw new Error(`${to} is on the Airtable Suppression list (they unsubscribed through the site)`);
  }
  const text = draftBody(draft).replace("{{unsubscribe_url}}", unsubscribePageUrl(createUnsubscribeToken(to))).trim();
  const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  return { to, subject, text, mailto };
}


/**
 * Puts a lead's evidenced addresses on the site's do-not-contact list
 * (Suppression), through the same CRM store /api/unsubscribe writes to, so a
 * STOP reply or a phone opt-out reaches it like the unsubscribe link does.
 * Returns one line per address; never throws.
 */
export async function syncSuppression(emails: string[], reason: string): Promise<string[]> {
  const unique = [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))];
  if (!unique.length) return ["no email address on file for this lead, so nothing goes to the do-not-contact list (a phone-only opt-out stays in the local log)"];
  const crm = await import("../../lib/store");
  if (!crm.isConfigured()) return unique.map((e) => `CRM not configured here: add ${e} to the Suppression table by hand within 2 business days`);
  const out: string[] = [];
  for (const email of unique) {
    try {
      const existing = await crm.listRecords(crm.TABLES.suppression(), { where: [crm.eqCi("Email", email)], maxRecords: 1 });
      if (existing.length) {
        out.push(`${email} is already on the do-not-contact list`);
        continue;
      }
      const made = await crm.createRecords(crm.TABLES.suppression(), [{ Email: email }]);
      out.push(made.length ? `${email} added to the do-not-contact list (${reason})` : `could NOT add ${email}: add it to the Suppression table by hand within 2 business days`);
    } catch (err) {
      out.push(`could NOT add ${email} (${(err as Error).message}): add it to the Suppression table by hand within 2 business days`);
    }
  }
  return out;
}
