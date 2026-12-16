# Founding Offer: onboarding checklist

Do the steps in this order. Plan names and prices: check against src/lib/plans.ts before each use.

## 1. Before anything runs

- [ ] Scope signed by the client and by Basem (scope-template.md).
- [ ] Plan and monthly price agreed and written in the scope (Terms clause 20(e)).
- [ ] Ad budget agreed and written in the scope (Terms clause 20(d)).

No ad runs until all three are done. Terms clause 20(c): "The 60 days start on the day your first ad goes live, after the scope is signed, the price is agreed and we have the access in (j)."

## 2. Access requests, in this order

Terms clause 20(j): "We work through user or partner access you give us to your Meta Business account, ad account, Facebook page, Instagram account, calendar and booking tool."

How to ask: ask the client to add GrowVera as a partner or a user from their own account. Never ask for a password, a login code or a card number.

1. [ ] Meta Business account: Business Manager partner access.
2. [ ] Ad account: access to run ads. The client's payment method stays on their account.
3. [ ] Facebook page: access to post and run ads from it.
4. [ ] Instagram account: access linked to the Business account.
5. [ ] Calendar (Google or Microsoft 365): access to see and add visit times.
6. [ ] Booking tool: a free Cal.com account owned by the client. Free is one user, so a team member needs Teams, and Cal.com's help docs show no safe access path on Free. Access: Teams trial, or the client sets it up with us on a screen share. OPEN DECISION for Basem. We never ask for passwords. If they have no account, they create it during onboarding with our help.

Record each date in the scope (section 7).

## 3. Booking set-up hand-off to WS6

Hand this to WS6. Their system is described in docs/delivery/founding-offer-system.md (branch claude/ws6-delivery-ops, in progress): confirm with WS6 before use. The booking tool must be Cal.com. Access is partner or user access, never passwords.

| # | WS6 needs | Value |
|---|---|---|
| 1 | Trading name and ABN | [BUSINESS_NAME], [CLIENT_ABN] |
| 2 | Trade or trades in scope: solar, battery and/or ducted HVAC | [TRADE] |
| 3 | Service area as a postcode list (suburbs optional, display only; the count matches on postcode) | [POSTCODE_LIST] |
| 4 | Services in scope, one line each | [SERVICES] |
| 5 | Visit rules: length, days and hours, minimum notice, maximum visits per day, buffer | [VISIT_RULES] |
| 6 | Calendar: Google or Microsoft 365, plus the account email to connect | [CALENDAR_TYPE], [CALENDAR_ACCOUNT_EMAIL] |
| 7 | Free Cal.com account owned by the client. Access: Teams trial, or the client sets it up with us on a screen share (open decision for Basem; never passwords) | [EXISTS / CREATE DURING ONBOARDING] |
| 8 | Reminders: Cal.com email with default text (free; a 24h reminder from GrowVera's Worker is planned, WS6, behind a flag), or plus SMS using credits the client buys (needs their written yes) | [REMINDERS] |
| 9 | Meta: Business Manager partner access to the ad account, Facebook page and Instagram; ad account ID and page name | [AD_ACCOUNT_ID], [PAGE_NAME] |
| 10 | From the scope: ad go-live date, budget, agreed plan and price | [DATE], [AD_BUDGET], [PLAN_AND_PRICE] |
| 11 | A test contact email for one test booking, deleted afterwards | [TEST_EMAIL] |

Notes for WS6:

- The Cal.com booking uid is the booking reference in the count list. Nobody sets it by hand.
- A client's existing booking tool works only if it sends signed webhooks. If the client uses one, flag it to WS6.
- The homeowner's address, name and phone stay in the client's Cal.com. GrowVera never collects or stores them.
- Where the count list is read from, and how a cancelled booking shows: confirm with WS6.

## 4. First ad live is day 1

- [ ] Make one test booking with the test email. Check it appears in the count. Delete it afterwards.
- [ ] Make the first ad live.
- [ ] Write the date in the scope (section 6) as day 1.
- [ ] Work out day 60. It ends at midnight Sydney time (Terms clause 20(c)).

## 5. Keep the count list

Terms clause 20(b): "We keep a count you can see at any time. It lists each counted booking by date, booking reference and suburb."

- [ ] One row per counted booking: date, booking reference (the Cal.com booking uid), suburb.
- [ ] No names. No contact details.
- [ ] Do not count a repeat booking for the same person or property, a booking outside the trade or area in the scope, or a booking the client shows us is fake (Terms clause 20(b)).
- [ ] Terms clause 20(b): "A booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts."
- [ ] Show the client the count list when they ask.

## 6. Pauses

Terms clause 20(c): "Days when the ads are off at your request, because your ad account or payment method is paused, or because you removed our access, do not count towards the 60. We tell you in writing when that happens."

When a pause starts, send this written notice the same day. When it ends, send a second one.

> Subject: Your Founding Offer days are paused
>
> Hi [CONTACT_FIRST_NAME],
>
> Your ads are off from [DATE] because [at your request / your ad account or payment method is paused / our access was removed]. Under Terms clause 20(c), these days do not count towards the 60. Days counted so far: [DAYS_COUNTED]. Booked quote visits counted so far: [COUNT].
>
> Basem
> GrowVera
> help@growvera.com.au

If the client removes our access during the 60 days, the work stops (Terms clause 20(j)).

## 7. Email: you've reached 10

Send when the 10th booked quote visit is counted within the 60 days. Terms clause 20(f): "When the 10th booked quote visit is counted within the 60 days, we email you the count. From then you are a client on the plan and price agreed in (e). These Terms apply to that plan as they do to any client, including clause 6(d). For Local Growth, the 3-month minimum term runs from your first monthly payment. Your first monthly payment is due 7 days after our email."

Take the plan and price from the signed scope. Delete the line that does not apply.

> Subject: Your count: 10 booked quote visits
>
> Hi [CONTACT_FIRST_NAME],
>
> The 10th booked quote visit was counted on [DATE], within the 60 days. The count list is attached.
>
> From now you are a client on [PLAN_FROM_SCOPE] at A$[PRICE_FROM_SCOPE] a month, as agreed in your scope.
>
> Your first monthly payment is due 7 days after this email, on [DATE_PLUS_7].
>
> [Local Growth only: The 3-month minimum term runs from your first monthly payment.]
>
> The Terms apply to your plan as they do to any client.
>
> Basem
> GrowVera
> help@growvera.com.au

## 8. Email: day 60, under 10

Send after midnight Sydney time on day 60, if fewer than 10 are counted. Terms clause 20(g): "If fewer than 10 booked quote visits are counted by the end of the 60 days, the Founding Offer finishes and you owe us nothing for our work. The ad spend paid to Meta stays yours to bear. What we set up in your accounts stays yours. We remove our access unless you ask us to continue on a paid plan by a new written agreement."

> Subject: Your Founding Offer: day 60
>
> Hi [CONTACT_FIRST_NAME],
>
> The 60 days are over. The count is [COUNT] booked quote visits. The count list is attached.
>
> You owe us nothing for our work. The ad spend paid to Meta stays yours to bear. What we set up in your accounts stays yours.
>
> We will remove our access on [DATE], unless you ask us to continue on a paid plan by a new written agreement.
>
> Basem
> GrowVera
> help@growvera.com.au

## 9. After the offer

- [ ] If 10 reached: record the first payment date. Start the plan.
- [ ] If under 10: remove access on the date in the email, unless a new written agreement is signed.
- [ ] Leads and bookings stay the client's. We never buy, sell or share them (Terms clause 20(k)).
