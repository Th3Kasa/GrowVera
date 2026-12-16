# Google Ads set-up and weekly check: process (Booked Ultra)

Manual. Not sold until Basem approves this file. Written 16 Dec 2026. Stages are in `ops/delivery/service-pipelines.md` §6 (U2).

**What it is.** Google search ads for the client, in a Google Ads account in the client's own name. The client pays Google directly, from their own card. We get access by invitation, set up conversion tracking so a booked visit is the goal, and check the account each week.

**Rules**
- The client owns the account, the billing, the data and the conversion tracking. Ad money never passes through us.
- Access by invitation only. Never collect a password. The client can remove our access at any time.
- Each ad's wording is approved by the client in writing before it runs (Terms clause 3). Run `findBannedClaims` on it first.
- No promise of clicks, leads, visits, jobs, rankings or revenue.
- Homeowner details stay in the client's systems. Conversion tracking sends the event "a visit was booked", not a person's details.

## Stages

| # | Stage | Done when | Owner |
|---|---|---|---|
| G0 | Account | The client has created a Google Ads account in their own business name, with billing set to their own card, and has accepted the terms. We don't create it for them under our details | Client |
| G1 | Access by invitation | The client invites the GrowVera address (as in `ops/onboarding/`) to the account at the lowest access level that lets us build campaigns, and accepts nothing from us beyond that. Level names are unverified here: check the current labels in Google Ads. Basem accepts, and notes the date | Client, Basem |
| G2 | Conversion tracking to booked visits | A conversion action named for the booked visit exists, fires on a completed booking, and is tested with a labelled test booking, then the test is deleted. See "Tracking" below | Basem, client |
| G3 | Campaigns | One search campaign per trade and area in the scope, with keywords, the agreed daily budget, the service area and negative keywords agreed with the client. Ads approved in writing before they run. Starts paused until approval | Basem |
| G4 | Go live | The client confirms the daily budget and their billing is active. Campaigns switched on, the date written down | Basem |
| G5 | Weekly check | See below. Each week | Basem |

## Tracking

Goal: Google Ads learns that a booking was made, without any homeowner details leaving the client's systems.

1. **Preferred.** A Google tag on the booking confirmation step, in the client's own tag set-up, firing a conversion when a booking completes. Whether the client's booking tool (Cal.com on its current plan) lets a tag run on its confirmation page is unverified: test it on the first client.
2. **Not used until WS3 approves.** Importing conversions with a click ID or hashed details. It moves personal data between systems, so it needs owner approval first (Terms 20(j), Privacy).
3. **If no method works for the client's tool.** Report Google's own clicks, spend and form or call conversions, and say plainly that booked visits from Google aren't tracked in Google. Basem decides before the item is sold to that client.
4. Bookings from Google need a source tag (for example `utm_source=google`) on the booking link so they appear separately on the count page. Whether the count tool classifies a non-Meta source is unverified: check `src/lib/founding.ts` before relying on it. Terms 20 describes booked visits from Facebook and Instagram ads, so the count for the Founding Offer stays Meta only.

## Weekly check (each week, in the client's account, read-only unless a change is approved)

- Spend this week and to date, against the daily budget the client approved.
- Clicks, conversions (booked visits) and cost per conversion, for the week and the month so far.
- Search terms that triggered the ads: add negative keywords for terms that don't fit, and tell the client of any change.
- Ads and extensions still approved by Google. Anything disapproved goes to the client the same day.
- Billing active and no account warnings.
- Write the numbers in the tracker, and the weekly numbers email carries them. One change at a time, with its date.

## Checks

- The conversion test passed, and test data was deleted.
- Every ad has written approval on file and 0 `findBannedClaims` hits.
- Spend stayed inside the approved budget. If it didn't, it is a process issue and the client is told in writing.
- Our access is still by invitation and at the level agreed.

## What is manual

All of it. No tool in this repo reads or changes a Google Ads account. A person works in the Google Ads screens.

## Unverified

- Google Ads access-level names and what each can do.
- Whether the client's booking tool can fire a Google tag on its confirmation step.
- Whether the count tool takes a non-Meta source.
- Google's current rules for ads in these trades.

## Owner and WS3 to approve

- Terms and Privacy wording that covers Google Ads (clause 20 and the package terms name Meta only).
- Whether Google conversion import (click ID or hashed details) is ever allowed.
- The client-facing line that the account and billing are the client's.
