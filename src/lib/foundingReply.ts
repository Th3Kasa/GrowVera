/**
 * The instant reply to a Meta lead (Founding Offer). Off unless FOUNDING_INSTANT_REPLY=1.
 *
 * The homeowner's contact is fetched from Meta by leadgen_id for this one send, used in memory and dropped:
 * it is never stored, logged or returned. One email through the existing client mail path (suppression and
 * throttle checks stay), then one SMS through the SmsProvider only when FOUNDING_SMS=1 (NullProvider: a dry-run log).
 * FirstReplyAt is set when the email goes out, or when only the SMS did.
 */
import { sendClientEmail } from "./clientMail";
import { bookingLink, fetchLeadContact, flagOn, instantReplyEmail, instantReplySms, smsProvider } from "./metaLeads";
import { markFirstReply, noteLead, type ClientRec, type LeadRec } from "./foundingStore";

export type ReplyOutcome = "off" | "already_replied" | "no_booking_url" | "no_contact" | "sent" | "failed";

export async function instantReply(client: ClientRec, lead: LeadRec, now = new Date()): Promise<ReplyOutcome> {
  if (!flagOn("FOUNDING_INSTANT_REPLY")) return "off";
  if (lead.fields.FirstReplyAt) return "already_replied";
  const leadgenId = lead.fields.LeadgenId ?? "";
  const link = bookingLink(client.fields.BookingUrl, leadgenId);
  if (!link) {
    await noteLead(lead, "no reply: client has no valid https BookingUrl");
    return "no_booking_url";
  }
  const installer = client.fields.SenderName || client.fields.Business || "Your installer";
  const contact = await fetchLeadContact(leadgenId);
  if (!contact || (!contact.email && !(flagOn("FOUNDING_SMS") && contact.phone))) {
    await noteLead(lead, "no reply: no contact available from Meta");
    return "no_contact";
  }
  let replied = false;
  if (contact.email) {
    const copy = instantReplyEmail(installer, link);
    const res = await sendClientEmail({ to: contact.email, subject: copy.subject, text: copy.text, kind: "founding", leadKey: leadgenId, sender: "system", fromName: installer, ...(client.fields.ReplyTo ? { replyTo: client.fields.ReplyTo } : {}) });
    replied = res.ok;
    if (!res.ok) await noteLead(lead, `email not sent: ${res.reason ?? "unknown"}`.slice(0, 200));
  }
  if (flagOn("FOUNDING_SMS") && contact.phone) {
    const sms = await smsProvider().send(contact.phone, instantReplySms(installer, link), leadgenId);
    if (sms.ok) replied = true;
  }
  if (!replied) return "failed";
  await markFirstReply(lead, now);
  return "sent";
}
