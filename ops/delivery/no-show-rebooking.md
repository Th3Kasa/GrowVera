# No-show rebooking email: process (Booked Plus)

Not sold until Basem approves this file. Written 16 Dec 2026. Stages are in `ops/delivery/service-pipelines.md` §5 (P3).

**What it is.** When a homeowner books a quote visit and doesn't turn up, one email goes to them offering a new time. Email only. It is sent from the client's own system, in the client's name, with wording the client has approved in writing.

**Rules**
- Email only. No SMS to homeowners until Basem approves it.
- A no-show still counts as a booked visit under Terms 20(b). This email is service, not counting. It never changes the count.
- Homeowner details stay in the client's systems (Terms 20(j)). We never copy a name, address, email or phone out. We see counts.
- Nothing is sent until the client approves the exact wording in writing (Terms clause 3). Save the approval with the job notes.
- Run `findBannedClaims` on the wording before the client sees it.
- No promise of visits, jobs or revenue, no pressure and no urgency wording.

## Stages

| # | Stage | Done when | Time box | Owner |
|---|---|---|---|---|
| N0 | Wording approved | The email text below, edited for the client, approved in writing; items in the WS3 list below cleared | Before the first booked visit under the package | Basem, client, WS3 |
| N1 | Set up in the client's system | The email is saved as a template in the tool the client sends from (their email account, CRM or a Cal.com workflow), with the booking link and their business details | Before the first booked visit | Client, with our steps |
| N2 | Mark and send | After each visit, the installer marks the booking attended or no-show in their calendar or Cal.com. For each no-show the template goes out once, from the client's system | The next business day after the visit | Installer |
| N3 | Daily check | Counts only: bookings with a visit date in the past, bookings marked, no-shows, rebooking emails sent. Any booking still unmarked after one business day is chased with the installer | Each business day | Basem |

How we check without homeowner details: in the client's own Cal.com or calendar, with the partner access Terms 20(j) describes, we read the counts and statuses on screen. We don't download, export or screenshot a booking list that shows names or contacts. We write the counts in the tracker.

## Draft wording (for the client to edit and approve)

Draft only. It is not approved and not for sending until the items in the list below are cleared.

> Subject: Rebook your quote visit with [business name]
>
> Hi [first name],
>
> We had a time booked to visit and quote on [date], and we weren't able to see you. If you still want a quote, you can choose a new time here: [booking link]. If you don't, you don't need to reply.
>
> [Business name], [licence number or ABN], [business phone]
>
> [Unsubscribe line, if WS3 says one is needed]

Rules for the wording: the client's name and contact details, no offer or discount, no price, no pressure, and nothing about the homeowner's reasons.

## Rebooked visits and the count

A rebooking by the same person or property is a repeat booking under Terms 20(b), so it isn't counted a second time. The count tool doesn't classify this automatically unless the client was created with repeat hashing on (`docs/delivery/founding-offer-system.md` §6.5). Mark a rebooking by hand as a repeat. WS3 to confirm that reading of 20(b) for no-show rebookings.

## Checks

- Each no-show has one rebooking email in the client's sent items, or a logged reason it wasn't sent.
- No second email went to the same person for the same visit.
- Unsubscribes and "stop" replies are honoured in the client's system the same day we hear of them, and the person gets nothing more from that system.
- The count still includes the no-show.

## What is manual

Marking no-shows, sending, and the daily check. Whether Cal.com can mark a no-show, and whether a Cal.com workflow can send on that mark, is unverified: test it in a real account before promising a way to automate it.

## Owner and WS3 to approve

- Whether this email is a commercial electronic message under the Spam Act, and so what sender identification and unsubscribe line it needs. Don't treat it as exempt.
- The consent basis: the homeowner asked for the visit.
- The draft wording above, and a standard version for each client to edit.
- The reading of Terms 20(b) for rebookings (above).
- A privacy line for the booking page that says a rebooking email may be sent.
