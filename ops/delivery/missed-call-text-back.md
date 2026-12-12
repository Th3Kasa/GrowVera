# Missed-call text-back: delivery reference

Set-up reference for texting a caller back after a missed call. Use it with the client's written scope.

**Rules for every item**

- Work only from the written scope.
- The client owns and pays for the account, in their own name and on their own card. Never collect or store a password. Invite help@ as a user only if the tool allows it.
- Nothing is sent to the client's customers until the client approves the exact wording in writing (Terms clause 3).
- Customer data stays in the client's own systems (Terms clause 10). Reports carry totals only.
- The client confirms they have a lawful basis to contact the caller (Terms clause 10, Spam Act).

## Prices

Each price below comes from a vendor listing or a software directory. Each is unverified, checked 12 Dec 2026. Check the vendor's pricing page before you quote a price to a client.

## Tools

| Tool | Price | How it detects a call | Sender and API |
|---|---|---|---|
| Tradie Texts | about A$49/mo, unverified, checked 12 Dec 2026, check the vendor's pricing page. Solo plan: one number, 200 SMS. 14-day trial, cancel any time. | Texts the caller about 5 seconds after a missed call. Cannot reach withheld numbers or landlines. | Sender not stated in the listing. No API found. |
| MissedCalls.com.au | about A$35/mo, unverified, checked 12 Dec 2026, check the vendor's pricing page. Listings disagree: one quotes a A$29 launch price and A$79 regular. | Not documented. Probably forwarding to their number. Not confirmed. | Sender not stated. No API found. |

**Default:** one of the two tools above, on the client's own account, chosen at onboarding after checking the current price. A text-back should come from a number the caller can reply to, so the sender must be checked at sign-up. The research note assumes both tools do this. Neither listing confirms it.

**Fallback:** Sinch Engage (formerly MessageMedia). Use it only when the client needs webhooks or already runs a cloud phone system.

- about A$45/mo, from a search snippet, unverified, checked 12 Dec 2026, check the vendor's pricing page.
- Sinch does not detect a missed call by itself. The client's phone system or call-tracking number must send a missed-call event. Sinch then sends the text.
- The client owns the account. It includes an Australian virtual mobile number, inbound webhooks and a REST API.
- The missed-call event can come through the client's own Zapier or Make, from a phone system such as RingCentral, Aircall or 3CX.

**Avoid:** agency-held sub-accounts (for example, GoHighLevel-style CRMs) and done-for-you services that the agency holds. The client would not own the account.

## How the forwarding works

1. The client keeps their own business number.
2. The client sets conditional call forwarding on that number. No answer, busy and unreachable calls divert to the tool's number.
3. The tool records the missed call and texts the caller's number.
4. Limits: a withheld number cannot be texted, and a landline caller cannot receive a text. Both need a manual call back. Diverted calls no longer reach the client's carrier voicemail.

Forwarding codes depend on the carrier. Telstra mobile codes are no answer 61, unreachable 62 and busy 67. Telstra's example for no answer, with a 10-second ring, is `**61*<number>*10#`. Turn it off with `##61#`. Most carriers allow ring times from 5 to 30 seconds. Agree a ring time of about 15 to 20 seconds. Check the carrier's own page before the client dials any code. The Telstra and Vodafone pages are linked in the research note.

## The text

Keep it factual. Include the business name, "sorry we missed your call", the job type, the suburb, whether it is urgent, and the licence number or ABN. No offer. No link. Send it only after the client approves the wording in writing.

Example, with placeholders only:

> Hi, this is [business name]. Sorry we missed your call. Reply with the job, the suburb, and whether it is urgent. Licence [number].

## Sender ID

- The SMS Sender ID Register covers branded (alphanumeric) sender IDs only. A text from a mobile or virtual number is outside its scope, so replies need no registration.
- Branded one-way texts, such as reminders that show a business name, need registration. Register through the client's SMS provider, not directly. The ABR contact details must be current.
- From 1 July 2026, a text with an unregistered branded sender ID shows "Unverified" in place of the name. The research note found no source that moved this date or paused the rule.
- Sources: [ACMA, May 2026](https://www.acma.gov.au/articles/2026-05/unregistered-branded-sms-be-labelled-unverified-1-july-acma-warns), [ACMA, About the register](https://www.acma.gov.au/about-register).

## Spam Act

- The research note reads a factual message as one that needs no consent and no unsubscribe, as long as the sender is identified. A factual message says who we are, that we missed the call, the job and suburb, and the licence number.
- An offer, a rebate push or a sales link makes the message commercial. A commercial message needs consent, sender identification and a working unsubscribe. The unsubscribe must be actioned in the period the Act sets, which is 5 working days.
- Consent inferred from the caller having rung is arguable. The ACMA treats inferred consent as weak ([SpinTel report, Nov 2026](https://www.acma.gov.au/sites/default/files/2026-11/SpinTel%20Spam%20investigation%20report_Redacted.pdf)).
- To confirm with the WS3 legal check before first use.

## Item 1: Text-back on a client-owned tool

- **Client provides:** the business number, the carrier, and whether the number is a mobile, a landline or a cloud phone system. Their own account and card. Written OK on the message.
- **Steps:**
  1. Confirm the number, the carrier and the phone type.
  2. The client signs up for the chosen tool in their own name. Invite help@ as a user if the tool allows it.
  3. Draft the text. Get written OK.
  4. Confirm the sender at sign-up. It must be a number the caller can reply to.
  5. The client sets conditional forwarding (no answer, busy, unreachable) to the tool's number, using the carrier's steps. Agree the ring time.
  6. Test from three phones: a mobile outside the team, a landline, and a withheld number. For each, log whether the text arrived and whether a reply reached the team. Expect a withheld call to go to voicemail and need a manual call back.
  7. If the client also wants branded one-way texts, follow the Sender ID section above. Send one test text and check it does not show "Unverified".
  8. Log the set-up date.
- **Tools:** the chosen tool's dashboard and the carrier's forwarding codes. Manual.
- **How often:** set-up once. Totals checked each month.
- **Done when:** the text is approved, forwarding is set, and the three tests are logged with dates.
- **Measured by:** monthly totals from the tool's dashboard: text-backs sent and replies received. No caller numbers go into reports.
- **Manual today:** everything, including the forwarding and the tests.

## Not verified

- Every vendor price in this file.
- How MissedCalls.com.au detects a call.
- Whether either cheap tool sends from a number the caller can reply to.
- Whether the Telstra codes apply to other carriers.
- Whether the factual-message reading of the Spam Act holds. WS3 legal check.
