# Deleting a person's data

Internal procedure. The Privacy Policy (clause 14) promises a deletion within about 30 days, with a reply when it's done. Owner: the founder. Draft written 18 Nov 2026; walk it through once with a test lead and fix any step that doesn't match.

## 1. Confirm who is asking
- Reply from the address on the record, or ask for one detail only they would know (business name and suburb they entered).
- Log the request date. The 30 days start here.

## 2. Airtable (main record)
1. In the `Leads` table, search the email. Note the `LeadId`.
2. Copy the Stripe ids (`AuditPaymentIntent`, customer id) into the deletion log if present. Tax records may need them.
3. Delete the row.
4. In `Messages` and `AgentLog`, filter by the email and by the `LeadId`. Delete matching rows.
5. In `Suppression`, **add** the email (address only) so it is never emailed again. Do not delete suppression rows.
6. If an `Outreach` row exists for the business, delete it.

## 3. Email (Zoho)
- Search the GrowVera mailboxes for the address. Delete the threads, then empty Trash.

## 4. Stripe
- Do not delete payments. Stripe keeps payment records under its own terms and the law, and we need them for tax.
- If there was no payment, delete the Stripe customer if one exists.

## 5. Reports and delivery artefacts
- GitHub Actions: `deliver.yml` uploads the audit JSON as a run artifact. Delete the artifacts for runs that mention the `LeadId` (Actions → run → Artifacts → delete).
- Hosted report pages (`/report/<id>`) read from Airtable, so they stop working once step 2 is done. Open the link to confirm it no longer shows the report.

## 6. Logs
- Cloudflare (and Vercel, for requests it served until the hosting move) and GitHub keep request and run logs under their own retention settings. We do not edit them. Say so in the reply.

## 7. Reply
- Tell the person what was deleted, what is kept and why (payment records, the suppressed address), and the date.
- Record the completion date in the deletion log.
