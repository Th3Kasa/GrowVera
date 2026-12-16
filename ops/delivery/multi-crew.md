# Full Pipeline: delivery checklist

Plan id `pipeline`. Monthly, with the minimum term in `src/lib/plans.ts` (`MIN_TERM_LINE`). The plan name, price and deliverables live in `src/lib/plans.ts` (`PUBLIC_PLANS`, `PLAN_MATRIX`). If this file and `src/lib/plans.ts` disagree, `src/lib/plans.ts` wins: fix this file.

<!-- TODO(WS2): names from WS2 PR; src/lib/plans.ts wins once merged -->

**Everything in `local-growth.md` applies here too.** Run the seven numbered items from that file, plus its Background section, with these changes:

- Follow-up covers every lead source, not just the main one.
- The visibility check covers every suburb the client serves.
- Review calls happen every two weeks, with priority access.

The rules are the same:

- Written scope first, and written approval before anything is published or sent (Terms clause 3).
- No passwords.
- Client customer data stays in the client's own systems (Terms clause 10).
- Messages go from the client's systems, in the client's name.

"Manual" means there's no tool or repo command for it today.

## What the client provides

Everything in `local-growth.md`, plus:

- User access to each lead source they use: SolarQuotes, Hipages, Google and Meta ads accounts, web forms and the phone system or call tracking, as each allows.
- User access to their CRM or quoting tool, so stalled quotes can be followed up inside it.
- Their job software (ServiceM8, Tradify, Simpro or AroFlo), where they use one, with the lead-source tags set up as in `job-software-triggers.md`.

**Customer data (Terms clause 10):** the onboarding PDF asks pipeline clients for user access to their CRM or quoting tool, not for exports. We work inside the client's systems and copy nothing out. Don't accept customer CSV files, spreadsheets or exports, even if a client offers them.

## 1. Enquiry capture and routing across every lead source

PLAN_MATRIX: "Routing across SolarQuotes, Hipages, ads, web forms and phone".

- **Client provides:** access to each source and the rule for who gets which enquiry (crew, area, system type).
- **Steps:**
  1. List each source, where its enquiries land now, and how fast someone replies.
  2. Design one inbox or pipeline inside the client's CRM where every source lands. Use each source's own forwarding, email parsing or integration where it offers one.
  3. Set one source tag on each new job, from the fixed list agreed with the client (see `job-software-triggers.md`).
  4. Set the routing rules in the client's tool. Get written OK on the rules and on any auto-reply wording.
  5. Send a test enquiry through each source the client can safely test, then check it landed and routed.
  6. Each month, count enquiries by source from the client's tool.
- **Tools:** the client's CRM and each lead source's settings, and the job software's source tags where used. No GrowVera tool. Manual.
- **How often:** set up once, then checked monthly and fixed when a source changes.
- **Done when:** every source lands in one place with the agreed routing, tested and approved.
- **Measured by:** monthly enquiry counts by source, read from the client's tool (totals only, dated). For web forms and ads, tag each link with `utm_source` and `utm_medium` (for example `?utm_source=google&utm_medium=cpc`) so the client's tool can record the source. `src/lib/attribution.ts` does this for GrowVera's own site only.
- **Manual today:** all of it.

## 2. Follow-up on stalled and old quotes at 14, 30 and 60 days

PLAN_MATRIX: "Stalled and old quotes followed up at 14, 30 and 60 days".

- **Client provides:** CRM or quoting-tool access, and when a quote counts as "won" or "lost".
- **Steps:**
  1. Draft three follow-up messages, one each for day 14, day 30 and day 60 after the quote. Get written OK.
  2. Set them up for each tool the client uses, as in `job-software-triggers.md`. Follow-up stops when a quote is marked won or lost.
  3. Each month, count from the client's tool how many quotes reached each step and how many changed status after.
- **Tools:** the client's CRM, quoting tool or job software. Per tool:
  - ServiceM8: its native quote follow-up can be set to 14, 30 and 60 days.
  - Tradify: its native follow-up is fixed at 7 and 14 days after sending, so days 30 and 60 are manual tasks.
  - Simpro and AroFlo: not confirmed in `job-software-triggers.md`. Check before setting up; until then, use tasks.
- **How often:** set up once; the counts are read monthly.
- **Done when:** all three steps are live in the client's tool and approved.
- **Measured by:** counts by step, dated, totals only.
- **Manual today:** where a tool has no automation for a step, all of it.

## 3. Rebate re-quote message for every open battery quote before the 1 March and 1 April 2027 changes

Reference: `rebate-requote-sprint.md`. The dates are not yet confirmed. Do not draft any message until each date is confirmed on the DCCEEW or Clean Energy Regulator site.

- **Client provides:** access to their quoting tool and the tool they send from. The list of open battery quotes, with expected install dates. Written OK on each message. Confirmation that the customer asked for the quote (the consent basis; WS3 to confirm).
- **Steps:**
  1. Confirm each date on the DCCEEW or Clean Energy Regulator site.
  2. List every open battery quote in the client's tool, with its expected install date.
  3. Flag each quote whose install falls after a confirmed date.
  4. Re-price each flagged quote with the client.
  5. Draft one factual message per quote: what changes, when, and the new price. No pressure wording. No promise about government decisions.
  6. The client approves the exact wording in writing, then sends each message from their own system, with their business name and an unsubscribe option.
  7. Log counts only.
- **Tools:** the client's quoting tool and messaging tool. Manual.
- **How often:** once before each confirmed date.
- **Done when:** every open quote is flagged, and each flagged quote has either an approved message or a logged decision.
- **Measured by:** counts only (quotes reviewed, flagged, re-priced, messages sent), dated.
- **Manual today:** all of it.

## 4. Past-customer reactivation, only to customers who agreed to hear from the client

- **Client provides:** the customer list segment in their own CRM. For each segment, written confirmation that every customer in it agreed to hear from them. Written OK on the wording.
- **Steps:**
  1. The client confirms in writing, for each segment, that its customers agreed to hear from them.
  2. Draft the message. The client approves the exact wording in writing.
  3. Before sending, the client removes anyone who has unsubscribed or not agreed.
  4. The client sends from their own system, in their own name, with an unsubscribe option.
  5. GrowVera never receives the list. Only totals are logged.
- **Tools:** the client's CRM and messaging tool. Manual.
- **How often:** once for each segment and campaign, after the consent confirmation is on file.
- **Done when:** the message has gone only to the consented segment, the consent confirmation is on file, and the totals are logged.
- **Measured by:** totals only, dated: segment size, messages sent, unsubscribes.
- **Manual today:** all of it.

## 5. Short video updates in place of some fortnightly calls

- **Client provides:** written OK to use a video in place of some calls. Any request for a call instead.
- **Steps:**
  1. Offer the client, in writing, a short screen recording that walks through the monthly report.
  2. Record it, and send it with the monthly report.
  3. The client can ask for a call instead at any time. Book it through Cal.com if they do.
- **Tools:** a screen recording tool, email, and Cal.com for any call. Manual.
- **How often:** in place of some fortnightly calls, as the client agrees.
- **Done when:** the recording is sent with the monthly report, and any request for a call is booked.
- **Measured by:** counts of videos sent and calls booked, dated.
- **Manual today:** all of it.

## 6. Fortnightly review calls and priority access to Basem

- **Client provides:** a time for each call.
- **Steps:** as item 7 in `local-growth.md`, every two weeks. Priority access means this client's emails are answered first in the queue. It's not a response-time promise.
- **Tools:** Cal.com. Manual.
- **How often:** every two weeks.
- **Done when:** the call is held and the notes are sent.
- **Measured by:** not measured.
- **Manual today:** all of it.

## Background

These run alongside the items above.

## 7. Three to four new pages a month for suburbs, system brands and comparisons

PLAN_MATRIX: "New local pages for search and AI answers: 3 to 4 a month"; "Common questions answered on new pages".

- **Client provides:** website user access, and facts for each page: suburbs served, system brands they install, real jobs and licences.
- **Steps:** as the Background item "Background: one local service or suburb page a month, written for search and AI answers" in `local-growth.md`, three or four times a month. Each page also answers the common questions for its topic, in short plain answers that use the client's own facts.
- **Tools:** `findBannedClaims` (`src/lib/claims.ts`) for the wording check; the client's website editor. Manual.
- **How often:** three to four a month.
- **Done when:** the approved pages are live, linked and logged.
- **Measured by:** each page's impressions and clicks in the client's Search Console, if they shared it.
- **Manual today:** all of it.

## 8. The same name, address and phone on every directory

PLAN_MATRIX: "Same details on every directory".

- **Client provides:** the exact business name, address or service area, and phone, matching the Google profile. Logins to directories they already claimed come by invite or by the client making the edit.
- **Steps:**
  1. List the directories where the business appears (Google, Apple Maps, Bing Places, Yelp, True Local, Hipages, SolarQuotes and others found by searching the business name).
  2. Record what each one shows now.
  3. Fix the mismatches, or send the client exact edit steps where only the owner can edit.
  4. Re-check later and log the results.
- **Tools:** none. Manual.
- **How often:** a full pass once, then a monthly spot-check.
- **Done when:** every listed directory matches, or is logged as waiting on the directory or the client.
- **Measured by:** the directory log, with a date for each row.
- **Manual today:** all of it.

## 9. Tracking where you show in Google and AI answers, suburb by suburb

PLAN_MATRIX: "Tracking in Google and AI answers: Every suburb you cover"; "AI assistant answers checked: Monthly, across suburbs".

- **Client provides:** the list of suburbs and services in the written scope, and read access to their Search Console if they want AI clicks in the report.
- **Steps:** as the Background item "Background: a monthly search and AI visibility check across the core region" in `local-growth.md`, for each suburb in the scope.
  - Google positions per suburb come from SerpBear once client tracking is built (design: `ops/vps/serpbear/client-tracking.md`, one domain per client, keywords are service × suburb). Until then they are recorded by hand.
  - AI answers come from `npm run aeo` per suburb when engines are approved, otherwise by hand.
  - AI clicks by page come from the client's Search Console, with `scope=generativeAi`, as in `monthly-report.md`, if they shared read access. If the rows are empty, say so.
- **Tools:** SerpBear (`ops/vps/serpbear/`) once client tracking is built, `npm run aeo`, the Search Console API, and a clean browser for hand checks.
- **How often:** monthly.
- **Done when:** a dated table with one row per suburb is in the report.
- **Measured by:** the table itself.
- **Manual today:** see the Background item "Background: a monthly search and AI visibility check across the core region" in `local-growth.md`.

## 10. Ongoing improvements to quote pages

PLAN_MATRIX: "Ongoing improvements to your quote pages".

- **Client provides:** website access, and their analytics or Search Console if they have them.
- **Steps:**
  1. Each month, pick one change to test on a quote page: form length, button text, trust details or speed.
  2. Get written OK, then make the change. Log the date.
  3. Compare quote-form submissions in the client's records for the periods before and after. Say plainly when the numbers are too small to tell.
- **Tools:** the client's site and analytics. The `npm run aeo` site check for speed and markup. Mostly manual.
- **How often:** one change a month.
- **Done when:** the change is live, approved and logged with its before and after numbers.
- **Measured by:** form submissions from the client's records, dated.
- **Manual today:** all of it except the site check.

## 11. Tap-to-call and a quote button above the fold on core pages

PLAN_MATRIX: "Tap-to-call and quote button fixed on core pages" (ticked for this plan; Local Growth shows "Add the Enquiry Fix").

- **Client provides:** website user access, the phone number to show, and where quote requests should go (email or form).
- **Steps:** as item 2 in `enquiry-fix.md`. It's included in this plan, not an add-on. If the client already bought the Enquiry Fix, check it still works and log the result instead.
- **Tools:** the client's website editor. `npm run aeo` (site check, `checkSite` in `pipeline/aeo/technical.ts`) can be re-run to compare before and after. The phone test is manual.
- **How often:** once, then kept working through the monthly enquiry-path check (the Background item "Background: enquiry path checked each month" in `local-growth.md`).
- **Done when:** as in `enquiry-fix.md` item 2.
- **Measured by:** before and after screenshots and the re-run check, dated.
- **Manual today:** all of it except the re-run site check.
