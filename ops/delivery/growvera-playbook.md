# GrowVera playbook: running the Booked packages on GrowVera itself

GrowVera runs the parts of its own package work that make sense on growvera.com.au, so clients can see real, dated records. Those records show the system working. They don't show what a client will get, and this page promises no leads, rankings or revenue.

**16 Dec 2026, business change (owner decision):** the packages are Booked, Booked Plus and Booked Ultra. Stop the Leaks, Local Growth and Full Pipeline are retired, and their checklist files (`enquiry-fix.md`, `local-growth.md`, `multi-crew.md`) are stubs. The package process is in `ops/delivery/service-pipelines.md` §4 to §6, with one file per new deliverable:

- `hot-day-hvac-ads.md`
- `no-show-rebooking.md`
- `non-booker-call-list.md`
- `google-ads-setup.md`
- `video-ad.md`
- `old-quote-chase.md`

Shared references, used by the checklists above:

- `missed-call-text-back.md`
- `job-software-triggers.md`
- `gbp-suspension-risk.md`
- `rebate-requote-sprint.md`
- `monthly-report.md`

`missed-call-text-back.md` isn't part of the Booked packages: it texts callers, and SMS to homeowners waits for Basem's approval. Keep it as reference only.

## Owner decisions this playbook follows

- **GrowVera has no Google Business Profile.** It works by phone and video only. Google allows a profile only for a business with premises customers visit, or one that travels to its customers. So anything that needs a profile (profile checks and review replies) isn't run on GrowVera itself. The Booked packages don't include profile updates.
- **Stand-ins, labelled.** Some items can't be done honestly on GrowVera:
  - review requests after installs;
  - follow-up on quotes;
  - routing across SolarQuotes, Hipages and ads.

  These are shown as stand-ins, using test data only and never real people. Every screen or page that shows one is labelled "Stand-in with test data".
- **Only recorded numbers.** The results page shows numbers taken from records, each with its date and source. Nothing is estimated, rounded up or made up.
- **No client data here.** This repository is public: no client names, customer data or secrets.

## Step 1: Baseline (once, before any monthly work)

Save each item with its date, in a private place (not this repository).

| What | How | Tool |
|---|---|---|
| Scorecard on growvera.com.au | `npm run aeo -- --name "GrowVera" --suburb "Sydney NSW" --trade "Marketing" --website growvera.com.au --tier mini`. The suburb and trade are placeholders; the owner confirms them before the first run. The site and crawler checks run without logins. The AI part needs approved engines (`PUBLIC_ENGINES`); with none, record AI answers by hand. | `pipeline/aeo/` |
| Search Console | Export impressions, clicks and top queries for the last 3 months. | Google Search Console (manual) |
| Google positions | Add GrowVera's target searches to SerpBear on the VPS (`ops/vps/serpbear/README.md`). Until it's running, record them by hand from a clean browser, noting the location. | SerpBear |
| AI check | The same questions each month, to each approved assistant. Save the answers. | `npm run aeo`, or manual |
| Enquiries by source | Count free-check enquiries by first-touch source: the `utm_*` fields, referrer and code stored with each lead (`src/lib/attribution.ts`). | GrowVera CRM (manual export of totals) |

## Step 2: Monthly steps on GrowVera

GrowVera doesn't run Meta or Google ads for installers on itself, and it has no homeowner customers. So most package items can't be run for real here. The table says which can, and which are stand-ins or don't apply.

| Package item | On GrowVera | Real, stand-in or n/a |
|---|---|---|
| Instant reply with a booking link (Booked) | Stand-in: a labelled test lead through a test Instant Form or GrowVera's own free-check form, with the reply time logged. Test data only. | Stand-in |
| Reminders before each visit (Booked) | Stand-in: a test booking in a test Cal.com event. Email only. | Stand-in |
| Live count page and monthly 1-page report (Booked) | Real for GrowVera's own free-check and call bookings, built from its own records as a dated PDF (`monthly-report.md`). Spend, leads, booked visits and cost per booked visit only where those records exist. | Real |
| Enquiry path check: tap-to-call, quote button, form test (Booked) | Check the home, industry and /book pages on a phone and log the result. | Real |
| New ads each month (all packages) | Not run for installers on GrowVera. Any GrowVera ad is the owner's call and is claims-checked the same way. | n/a |
| Retargeting (Booked Plus) | Not applicable. | n/a |
| Hot-day HVAC ads (Booked Plus) | Not applicable: GrowVera isn't an HVAC installer. | n/a |
| No-show rebooking email (Booked Plus) | Stand-in: the process in `no-show-rebooking.md` run on a test booking marked as a no-show. Test data only. | Stand-in |
| Daily call list (Booked Plus) | Stand-in: `non-booker-call-list.md` run on test leads. | Stand-in |
| Review request after each install (Booked Plus) | Stand-in: a sample request on test data. GrowVera has no installs. | Stand-in |
| Weekly numbers email (Booked Plus) | Real: GrowVera's own weekly numbers, from records. | Real |
| Google Ads set-up (Booked Ultra) | Not applicable unless Basem decides to run Google ads for GrowVera. | n/a |
| Video ad from client footage (Booked Ultra) | Not applicable: GrowVera has no client footage. | n/a |
| Landing page each month (Booked Ultra) | Real pages on growvera.com.au, written to the same rules and checked with `src/lib/claims.ts`. | Real |
| Old quotes chased at 14, 30 and 60 days (Booked Ultra) | Stand-in: `old-quote-chase.md` run on test quotes in a test pipeline. | Stand-in |
| Battery re-quotes (Booked Ultra) | Not applicable: dates unconfirmed, and GrowVera has no battery quotes. | n/a |
| Every lead source gets the same first reply (Booked Ultra) | Stand-in: test enquiries from labelled sample sources. | Stand-in |
| Directory check (Booked Ultra) | Real for the directories GrowVera is listed on; log each. | Real |
| Quote-page check (Booked Ultra) | Real: one logged change a month to /book or the free-check form, with before and after enquiry counts. | Real |
| Cost per job won by lead source (Booked Ultra) | Not applicable: GrowVera has no jobs won by source. | n/a |
| Business details tagged and a 90-day action list | Dropped with the leak-fix plans. GrowVera still re-runs the site validators on its core pages and keeps its own action list, as good practice. | Real |
| Monthly and fortnightly calls | Not applicable to GrowVera itself. | n/a |

Tag every link GrowVera places elsewhere with `utm_source`, `utm_medium` and `utm_campaign`, for example `?utm_source=newsletter&utm_medium=email&utm_campaign=dec-2026`. `src/lib/attribution.ts` then records where each free-check enquiry came from.

## Step 3: Monthly results page

A private draft first. It's published only with the owner's OK. Each month has these sections:

1. **Work done.** Each item with its date and link.
2. **Numbers.** Each number with its source and date, for example "Search Console, 1–31 Jan 2027, clicks: N". Show only what the records show.
3. **Stand-ins.** Listed separately and labelled "Stand-in with test data".
4. **What we noticed.** Plain observations, no forecasts.
5. **Fine print.** Use this line every time: "These are GrowVera's own records. They show the system working, not what a client will get. We don't promise enquiries, rankings or revenue."

Check every line against `src/lib/claims.ts` (`findBannedClaims`) before it goes anywhere.

## What's manual today

Most of it. The only repo commands that do part of this work are:

- `npm run aeo` (Scorecard and site checks, AI check when engines are approved);
- `src/lib/claims.ts` (the wording check);
- `src/lib/attribution.ts` (first-touch source on GrowVera's own forms).

- SerpBear (`ops/vps/serpbear/`), for GrowVera's own Google positions.

Client tracking in SerpBear is a design only (`ops/vps/serpbear/client-tracking.md`). Everything else in the checklists is marked manual.
