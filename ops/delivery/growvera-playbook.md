# GrowVera playbook: running each plan on GrowVera itself

GrowVera runs its own plan work on growvera.com.au, so clients can see real, dated records. Those records show the system working. They don't show what a client will get, and this page promises no leads, rankings or revenue.

The per-plan checklists are in this folder:

- `enquiry-fix.md` (Stop the Leaks)
- `local-growth.md` (Local Growth)
- `multi-crew.md` (Full Pipeline)

<!-- TODO(WS2): names from WS2 PR; src/lib/plans.ts wins once merged -->

Shared references, used by the checklists above:

- `missed-call-text-back.md`
- `job-software-triggers.md`
- `gbp-suspension-risk.md`
- `rebate-requote-sprint.md`
- `monthly-report.md`

## Owner decisions this playbook follows

- **GrowVera has no Google Business Profile.** It works by phone and video only. Google allows a profile only for a business with premises customers visit, or one that travels to its customers. So the profile items (clean-up, four updates a month, review requests and replies) are shown on the first client, with that client's written OK. GrowVera doesn't run them on itself.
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

| Plan item | On GrowVera | Real or stand-in |
|---|---|---|
| Tap-to-call and quote button on core pages (Stop the Leaks) | Check the home, industry and /book pages on a phone and log the result. | Real |
| Business details tagged (Stop the Leaks) | Re-run the validators on the core pages; log the result. | Real |
| 90-day action list (Stop the Leaks) | Keep GrowVera's own list, updated monthly. | Real |
| Profile clean-up and 4 updates a month | Not on GrowVera (no profile). Shown on the first client, with written OK. | Client demo |
| Review requests and reply drafts | Stand-in: a sample request and reply on test data. | Stand-in |
| Follow-up on quotes and missed enquiries | Stand-in: the follow-up sequence run on test leads in a test pipeline. | Stand-in |
| Missed-call text-back (Local Growth, Stop the Leaks) | Stand-in: text-back run on a test number, per `missed-call-text-back.md`. Labelled test data only. | Stand-in |
| Job software triggers: quote follow-up, review requests, lead-source tags (Local Growth, Full Pipeline) | Stand-in: the triggers in `job-software-triggers.md` checked on test jobs in a test account. Labelled test data only. | Stand-in |
| Response test (Local Growth, Full Pipeline) | Real: one labelled test enquiry through GrowVera's own form, with the reply time logged. | Real |
| Monthly client report in Evidence (`monthly-report.md`) | Real: the six sections, built from GrowVera's own records, as a dated PDF. The Business Profile sections show as not applicable, because GrowVera has no profile. | Real |
| Routing across lead sources | Stand-in: test enquiries from labelled sample sources. | Stand-in |
| 1 new page a month (Local Growth) or 3 to 4 a month (Full Pipeline) | Real pages on growvera.com.au, written to the same rules and checked with `src/lib/claims.ts`. | Real |
| Directory details match | Real for the directories GrowVera is listed on; log each. | Real |
| Search and AI visibility check | Real: Step 1 checks, re-run monthly. | Real |
| Quote-page improvements | Real: one logged change a month to /book or the free-check form, with before and after enquiry counts. | Real |
| Review calls | Not applicable to GrowVera itself. | n/a |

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
