# Founding Offer: written scope

Terms clause 20(a): "The written scope you sign before any ads run sets out the details below."

Fill every blank at the first meeting. Sign before any ad runs. Keep a copy for both sides. Placeholders only: do not paste real names, emails or phone numbers into this file in the repo. Fill a copy outside the repo.

Package names and prices: check against src/lib/plans.ts before each use.

## 1. The parties

| Field | Entry |
|---|---|
| Business name | [BUSINESS_NAME] |
| ABN | [CLIENT_ABN] |
| Contact person (first name) | [CONTACT_FIRST_NAME] |
| GrowVera | GrowVera, ABN 50 329 139 726 (as published on the site: check against src/lib/site.ts) |
| GrowVera contact | help@growvera.com.au |

## 2. What we work on

| Field | Entry |
|---|---|
| Trade or trades (solar, battery and ducted HVAC together; one or more) | [TRADE] |
| Service area, postcode list (the count matches on postcode) | [POSTCODE_LIST] |
| Suburbs (optional, display only) | [SUBURBS] |
| Services in scope, one line each | [SERVICES] |

### Booking set-up details

The booking tool is Cal.com, in the client's name. Homeowner names, addresses and phone numbers stay in the client's Cal.com. GrowVera never collects or stores them. Cal.com sends confirmations and reminders (default email text on Free). Confirm with WS6 (docs/delivery/founding-offer-system.md) before use.

| Field | Entry |
|---|---|
| Visit length | [VISIT_LENGTH] |
| Days and hours | [DAYS_AND_HOURS] |
| Minimum notice | [MIN_NOTICE] |
| Maximum visits per day | [MAX_PER_DAY] |
| Buffer between visits | [BUFFER] |
| Calendar (Google or Microsoft 365) | [CALENDAR_TYPE]; account email: [CALENDAR_ACCOUNT_EMAIL] |
| Cal.com account owned by the client. Access: Teams trial, or the client sets it up with us on a screen share (open decision for Basem; never passwords) | [ ] exists  [ ] created during onboarding with our help |
| Reminders | Cal.com email, default text (free). No SMS to homeowners. |
| Meta ad account ID | [AD_ACCOUNT_ID] |
| Facebook page name | [PAGE_NAME] |
| Ad go-live date | [DATE] |

## 3. Package and price (Terms clause 20(e))

Terms clause 20(e): "At our first meeting, and before any ad runs, we agree in writing which plan you move to (Local Growth or Full Pipeline) and its monthly price. It is recorded in the scope."

The free trial runs at the Booked level of service. After the 10 counted visits the client picks one package. Tick one. Package facts follow the pivot of 16 Dec 2026; check against src/lib/plans.ts before each use.

- [ ] Booked. From $990 a month.
- [ ] Booked Plus. From $1,650 a month.
- [ ] Booked Ultra. From $2,950 a month.

All three are month to month: no minimum term, no setup fee, no fee per kW, lead or visit.

Monthly price agreed for this client: $[AGREED_MONTHLY_PRICE] a month.

## 4. Ad budget (Terms clause 20(d))

Terms clause 20(d): "The daily or monthly ad budget is agreed in the scope. You pay it directly to Meta from your own ad account. It never passes through us, we do not mark it up, and it is owed to Meta whatever the result. It is not part of our fee."

| Field | Entry |
|---|---|
| Ad budget (daily or monthly) | $[AD_BUDGET] [per day / per month] |
| Paid to Meta from | the client's own ad account, by the client's own payment method |

## 5. What counts as a booked quote visit (Terms clause 20(b))

Terms clause 20(b): "A booked quote visit is a booking by a homeowner who responds to the Facebook or Instagram ads we run for you, for a time for you to visit their property to quote, using the booking set-up we install, for a service and area named in the written scope. These do not count: a repeat booking for the same person or property, a booking outside the trade or area in the scope, and a booking you show us is fake."

Terms clause 20(b): "A booking counts once it is made and not cancelled by the homeowner before the visit. A homeowner who does not turn up still counts."

Terms clause 20(b): "We keep a count you can see at any time. It lists each counted booking by date, booking reference and suburb."

## 6. The 60 days (Terms clause 20(c))

Terms clause 20(c): "The 60 days start on the day your first ad goes live, after the scope is signed, the price is agreed and we have the access in (j). They end at midnight Sydney time on day 60. Days when the ads are off at your request, because your ad account or payment method is paused, or because you removed our access, do not count towards the 60. We tell you in writing when that happens."

| Field | Entry |
|---|---|
| Scope signed on | [DATE] |
| First ad live (day 1) | [DATE, filled in when the ad goes live] |
| Day 60 ends at midnight Sydney time on | [DATE, filled in when day 1 is known] |

## 7. Access list (Terms clause 20(j))

Terms clause 20(j): "We work through user or partner access you give us to your Meta Business account, ad account, Facebook page, Instagram account, calendar and booking tool. They stay yours. You can remove our access at any time. If you remove it during the 60 days, the work stops and (c) applies. Bookings and homeowner details stay in your systems."

| Access | Given on | Notes |
|---|---|---|
| Meta Business account | [DATE] | |
| Ad account | [DATE] | |
| Facebook page | [DATE] | |
| Instagram account | [DATE] | |
| Calendar | [DATE] | |
| Booking tool (Cal.com) | [DATE] | A client's existing tool works only if it sends signed webhooks. Flag to WS6. |

We never ask for a password.

## 8. The count list

We keep one row per counted booking. The booking reference is the Cal.com booking uid. Nobody sets it by hand. No names. No contact details (Privacy: the count list holds "no names or contact details").

| # | Date | Booking reference | Suburb |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |
| 9 | | | |
| 10 | | | |

## 9. If 10 are reached (Terms clause 20(f))

Terms clause 20(f): "When the 10th booked quote visit is counted within the 60 days, we email you the count. From then you are a client on the plan and price agreed in (e). These Terms apply to that plan as they do to any client, including clause 6(d). For Local Growth, the 3-month minimum term runs from your first monthly payment. Your first monthly payment is due 7 days after our email."

## 10. If 10 are not reached (Terms clause 20(g))

Terms clause 20(g): "If fewer than 10 booked quote visits are counted by the end of the 60 days, the Founding Offer finishes and you owe us nothing for our work. The ad spend paid to Meta stays yours to bear. What we set up in your accounts stays yours. We remove our access unless you ask us to continue on a paid plan by a new written agreement."

## 11. No promise of results (Terms clause 20(h))

Terms clause 20(h): "We do not guarantee that you will get 10 booked quote visits, any number of visits, any jobs or any revenue. The Founding Offer only sets when our fee starts. Clause 4 and the Disclaimer apply."

## 12. Leads (Terms clause 20(k))

Terms clause 20(k): "Leads and bookings from your ads are yours. We never buy, sell or share them."

## 13. Your rights (Terms clause 20(l))

Terms clause 20(l): "Nothing in this clause limits your rights under the Australian Consumer Law (clause 12)."

## 14. Signatures

The full Terms of Service apply, including clause 20. By signing, both sides agree to this scope.

| | Client | GrowVera |
|---|---|---|
| Name | [CLIENT_SIGNER_NAME] | Basem, GrowVera |
| Signature | | |
| Date | [DATE] | [DATE] |
