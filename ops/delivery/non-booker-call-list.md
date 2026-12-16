# Daily call list for leads who didn't book: process (Booked Plus)

Not sold until Basem approves this file. Written 16 Dec 2026. Stages are in `ops/delivery/service-pipelines.md` §5 (P4). It formalises F2 in `service-pipelines.md` §3.2.

**What it is.** Each business day, the installer phones the leads who filled in the form and didn't book. The list lives in the client's own Meta Leads Center or their own CRM, as a saved view. We write the script and check each day that the list is being worked.

**Rules**
- GrowVera does not copy homeowner details out (Terms 20(j)). No export, no spreadsheet, no screenshot showing names or numbers, and nothing kept in this repo, D1 or our tools beyond counts.
- The installer phones. We never phone a homeowner. No SMS to homeowners until Basem approves it. Follow-up from us is email and phone only, and any email goes from the client's system.
- The script is approved by the client in writing before it is used (Terms clause 3) and checked with `findBannedClaims`.
- No pressure wording, no urgency, no promise of price, savings or jobs.

## Stages

| # | Stage | Done when | Time box | Owner |
|---|---|---|---|---|
| C0 | Build the list | A saved view or filter in the client's Leads Center or CRM: leads from the ads with no booking, newest first, with a status the installer can set (called, no answer, booked, not interested). Whether Leads Center offers per-lead statuses is unverified: check in the client's account; use the CRM if it doesn't | At set-up | Basem, with client |
| C1 | Script approved | The call script below, edited for the client, approved in writing | Before the first lead under the package | Basem, client |
| C2 | Run | Installer works the list: first call the same business day in business hours or first thing the next morning; a second attempt on day 1; a third on day 3 (as F3). Status set on every lead | Each business day | Installer |
| C3 | Daily check | Counts only, read on screen in the client's account: leads in the view, leads called, leads with no status, leads booked since. Leads with no status after one business day are chased with the installer by phone or email | Each business day | Basem |
| C4 | Weekly line | Totals for the week go in the weekly numbers email: on the list, reached, booked | Weekly | Basem |

## How we check each day without exporting personal data

- We use the partner or user access the client gave (Terms 20(j)) and look at the counts and statuses on screen only.
- We read numbers, not people. The tracker row holds: date, leads in view, called, no status, booked. No names, numbers, emails or addresses.
- We ask the installer for the answer, not the data: "Of today's list, how many are called?"
- The count page already shows booked visits with a booking reference and suburb only. Leads without a booking aren't in D1, which stores only `leadgen_id` and timestamps (PR #112).

## Draft call script (for the client to edit and approve)

Draft only. The installer says it in their own words.

1. Say who you are and the business name. Say you're calling because they asked about a quote on Facebook or Instagram.
2. Ask if now is an OK time. If not, ask when to call back and note it.
3. Ask what they need quoted and where the property is, in two or three questions.
4. Offer a time for a quote visit and book it in the calendar link or by phone, so it carries the right tags.
5. If they don't want a visit, thank them, set the status "not interested" and stop. Don't call again.
6. If they ask not to be contacted, record it in the client's system the same day and stop.

## Checks

- Every lead in the view has a status by the end of the next business day, or a logged reason.
- Bookings made by phone are made in the booking tool with the `utm_*` tags so they reach the count (F3).
- No call-list data appears in the tracker, the repo or an email from us.
- The script wording is unchanged from the approved version.

## What is manual

All of it: the view, the calls, the statuses and the check.

## Owner and WS3 to approve

- Whether phoning a person who submitted a lead form is allowed for the client under the Do Not Call Register rules, and what consent the form must record. Don't assume.
- The form's consent and privacy wording that tells the homeowner the installer may phone.
- The script above.
- Whether reading counts on screen in a client's Leads Center is consistent with the privacy lines in Terms 20(j) and the Privacy page.
