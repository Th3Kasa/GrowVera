# Never Miss a Job: delivery checklist

<!-- TODO(WS2): names from WS2 PR; src/lib/plans.ts wins once merged -->

Plan id `capture`. Monthly, with the minimum term in `src/lib/plans.ts` (`MIN_TERM_LINE`). The plan name, price and deliverables live in `src/lib/plans.ts` (`PUBLIC_PLANS`, `PLAN_MATRIX`). If this file and `src/lib/plans.ts` disagree, `src/lib/plans.ts` wins: fix this file.

Rules for every item:

- Work only from the written scope.
- Nothing is published, and nothing is sent to the client's customers, until the client approves the exact wording in writing (Terms clause 3).
- No passwords; access is by invite only.
- Client customer data stays in the client's own systems (Terms clause 10). We work inside their CRM or inbox with access they can remove. We never export it into GrowVera systems.
- Messages to the client's customers go from the client's systems, in the client's name. The client confirms they have a lawful basis to contact those customers (Terms clause 10, Spam Act).

"Manual" means there's no tool or repo command for it today.

## What the client provides (from the onboarding PDF)

| Item | Status in the PDF |
|---|---|
| Google Business Profile: invite help@ as Manager | Required |
| Website: invite help@ as a user | Required |
| Services they want more of, and suburbs they cover | Required |
| Main lead source, and how review requests are sent now | If in scope |

The PDF doesn't ask for these yet, but some items below need them:

- User access to the CRM, quoting tool, job software or shared inbox where enquiries and quotes live.
- The tool the client sends texts or emails from.
- A missed-call text-back account in the client's own name, and their business number, carrier and phone type (item 1).
- A lead-source tag on every new job, from a fixed list agreed at onboarding (item 6).

## 1. Missed-call text-back kept running on a tool in the client's name

- **Client provides:** an account on the chosen text-back tool, in their own name and on their own card. Their business number, carrier and phone type. Written OK on the message wording.
- **Steps:**
  1. Once a month, make a test call from a phone outside the team. Log whether the text arrived and whether a reply reached the team.
  2. Ask the client to confirm that call forwarding is still set on their number. Use the carrier's codes in `ops/delivery/missed-call-text-back.md`. Forwarding can be lost after a phone or carrier change.
  3. Read the month's totals from the tool's dashboard: text-backs sent and replies received.
  4. If the wording, the sending number or the ring time has changed, get written OK before anything changes.
- **Tools:** the text-back tool's dashboard and the carrier's forwarding codes. Set-up steps are in `ops/delivery/missed-call-text-back.md`. Manual.
- **How often:** set up once. The test call and the totals are checked monthly.
- **Done when:** the text is approved, forwarding is on, and this month's test call and totals are logged with the date.
- **Measured by:** monthly totals from the tool's dashboard: text-backs sent and replies received. No caller numbers go into reports.
- **Manual today:** all of it.

## 2. Quote follow-up and review requests triggered from the client's job software

PLAN_MATRIX: "Follow-up on quotes and missed enquiries: Main lead channel" (earlier item, now covered here).

- **Client provides:** a user account in their job software (ServiceM8, Tradify, Simpro or AroFlo), with access they can remove. The lead-source tag on each job (item 6). Written OK on each message.
- **Steps:**
  1. Confirm which job software the client uses. Pick the trigger method for each trigger from the trigger map in `ops/delivery/job-software-triggers.md`: native, webhook, poll or manual task.
  2. Map the path: where enquiries arrive, who answers them, and where sent quotes are recorded.
  3. Draft the quote follow-up messages and the review request. Get written OK on every message.
  4. Set up the triggers inside the client's tool. Where the tool has no native trigger, set up a manual task for the client's team. Any integration reads job status, dates and the source tag only. It never reads customer names or phone numbers.
  5. Each month, read the counts from the job software: quotes with no follow-up, and finished jobs with no review request.
- **Tools:** the client's job software and its native automations. No GrowVera tool is set up by default. Any integration we build is a separate item with its own written scope.
- **How often:** set up once, then checked monthly.
- **Done when:** each trigger is live, or logged as a manual task. The messages are approved, and the monthly counts are in the report.
- **Measured by:** counts read from the job software each month, dated. Only totals go into the report.
- **Manual today:** any trigger the client's tool does not support, and the tagging of jobs.

## 3. A monthly response test, with the client's written consent

- **Client provides:** written consent to a monthly response test, kept with the job notes. The consent covers one labelled test enquiry a month, sent through the website form. The test never includes a phone call.
- **Steps:**
  1. Check that the written consent is on file and kept with the job notes.
  2. At a random time in the month, send one test enquiry through the client's website form. Label it as a test in the enquiry text, as the consent wording says.
  3. Read from the client's inbox or tool when the first reply came, and whether it came from a person on the team.
  4. Log the time to first reply, with the date. Give the client the figure and the date. No customer details go in the log.
- **Tools:** the client's website form and inbox or CRM. Manual.
- **How often:** once a month, at a random time.
- **Done when:** the test is sent, the time to first reply is logged with the date, and the figure is in the monthly report.
- **Measured by:** the time to first reply for each test, dated. One test a month is a sample, not an average for the business.
- **Manual today:** all of it.

## 4. Google review requests after each install, with reply drafts

PLAN_MATRIX: "Review requests after each install, with reply drafts".

- **Client provides:** the profile's review link, the tool their messages go from, and when an install is finished. Review requests go to every finished job. No review gating and no incentives.
- **Steps:**
  1. Draft the review-request message (text and email versions) with the short review link. Get written OK.
  2. Set it up in the client's tool so it goes after each finished install, from the client.
  3. Each week, read new Google reviews. Draft a reply for each and send the drafts to the client. Post a reply only after the client's explicit written approval. Verbal approval is not enough.
- **Tools:** the client's messaging tool and the profile manager. Once OpenGMB's API is approved, its approval queue (`ops/vps/opengmb/`) can hold the drafts. Nothing is posted from the queue without written approval. Manual until then.
- **How often:** requests after each install. Reply drafts weekly.
- **Done when:** the request message is live and approved, and every new review has an approved reply or a note from the client.
- **Measured by:** review count and average rating from the profile, dated each month. Never promise a number of reviews.
- **Manual today:** all of it.

## 5. Four Google Business Profile updates a month

PLAN_MATRIX: "Google Business Profile: 4 updates a month".

- **Client provides:** Manager access, and job photos with customer details out of shot.
- **Steps:**
  1. Before any edit to the profile's name, category, address or service area, run the suspension-risk check in `ops/delivery/gbp-suspension-risk.md`. Record the answers with the date. Make one change at a time, a few days apart.
  2. Plan four updates for the month: posts, photo sets, offers or service list updates.
  3. Draft each one and get written OK.
  4. Publish them, spread across the month.
  5. Log each one with its date and a link.
- **Tools:** the profile manager. Manual.
- **How often:** four a month.
- **Done when:** four approved updates are live and logged.
- **Measured by:** the log. Profile views, calls and website clicks from the profile's performance screen can be noted with their date, but they aren't promised.
- **Manual today:** all of it.

## 6. A monthly report that leads with cost per job won, by lead source

Built as in `ops/delivery/monthly-report.md`.

- **Client provides:** access to the job software export, the invoices that show spend on each paid lead source, and a lead-source tag on every new job from the fixed list agreed at onboarding (`ops/delivery/job-software-triggers.md`). If the tags are not in place yet, the report says so.
- **Steps:**
  1. Pull each source into the reports database, with `source` and `pulled_at` set.
  2. Lead with cost per job won, by lead source: jobs won per source, and paid spend per source from the invoices. Then response time, reviews, Business Profile actions, AI clicks and work done.
  3. Check each number against its source.
  4. Write the work done and next month's plan.
  5. Run the claims check (`findBannedClaims` in `src/lib/claims.ts`) on the report text. Fix any hit by rewording.
  6. Print to PDF and date the file. Send it only after the claims check passes.
- **Tools:** Evidence Core on the VPS (`ops/vps/evidence/`). Print to PDF has not been tested on this setup.
- **How often:** monthly.
- **Done when:** the dated PDF is sent after the claims check passes, and every number has a source and a date.
- **Measured by:** totals only, each with its `source` and `pulled_at`.
- **Manual today:** loading the client exports, the spend figures, the source tags and the PDF print.

## 6a. A monthly list of past customers, and one approved message to those who said yes

Added 15 Dec 2026 (owner decision D2, `docs/research/2026-12-growvera-differentiation-strategy.md` section 3.2). Consent rule (owner decision D5, 15 Dec 2026): until the lawyer review, which is deferred until 7 paying clients, messages go **only to customers who gave express consent** to hear from the client. No inferred consent.

- **Client provides:** read access to past jobs in their job software, and a consent field or tag on each customer (who said yes to hearing from them). The written OK on each message.
- **Steps:**
  1. Each month, list past customers by what they bought and what they don't have yet: solar without a battery, battery without solar, ducted air without solar. Use only the client's own records, inside the client's system.
  2. Mark who has given express consent. Everyone else is left off the send list.
  3. Draft one message for the month: the next trade, or, before 1 March and 1 April 2027, the battery discount dates in plain words, linked to the official source. No savings, payback or urgency claims. Check against `src/lib/claims.ts`.
  4. Get the client's written OK on the exact wording.
  5. The client's system sends it, in the client's name, with an unsubscribe and the sender identified (Spam Act). Unsubscribes are honoured in the client's system.
- **Tools:** the client's job software and their own email or SMS tool. No export into GrowVera systems (Terms clause 10).
- **How often:** monthly.
- **Done when:** the list is updated, the approved message is sent to consented customers only, and the counts (list size, sent, replies) are in the report.
- **Measured by:** totals only: list size by gap, messages sent, replies. No names in reports.
- **Manual today:** all of it.

## 7. A monthly review call with Basem

PLAN_MATRIX: "Review calls: Monthly"; "Written action list: Monthly".

- **Client provides:** a time.
- **Steps:**
  1. Send the monthly report before the call: work done, the visibility check and next month's plan.
  2. On the call, agree next month's items. Write them down and send them after.
- **Tools:** Cal.com for booking. Manual.
- **How often:** monthly.
- **Done when:** the call is held and the written plan is sent.
- **Measured by:** not measured.
- **Manual today:** all of it.

## Background (each month, outside the work list)

### Background: one local service or suburb page a month, written for search and AI answers

PLAN_MATRIX: "New local pages for search and AI answers: 1 a month".

- **Client provides:** website user access, and facts for the page (suburbs served, real jobs, licences).
- **Steps:**
  1. Pick the page from the client's priority suburbs and services, and from questions customers ask.
  2. Draft it. Use only facts the client gave or approved, with no claims the client can't back up. Add a short answer near the top and the business details.
  3. Run the draft against `src/lib/claims.ts` rules. Get written OK.
  4. Publish it on the client's site, link to it from a related page, and submit it in the client's Search Console if they gave access.
- **Tools:** the client's website editor. `findBannedClaims` in `src/lib/claims.ts` for the wording check. The page writing is manual.
- **How often:** one a month.
- **Done when:** the approved page is live, linked and logged with its URL and date.
- **Measured by:** the page's search impressions and clicks in the client's Search Console, if they shared it. Tag any links we add elsewhere to the page with `?utm_source=growvera&utm_medium=…&utm_campaign=…` so the client's analytics can tell those visits apart. `src/lib/attribution.ts` only records GrowVera's own forms.
- **Manual today:** all of it.

### Background: a monthly search and AI visibility check across the core region

PLAN_MATRIX: "AI assistant answers checked: Monthly"; "Tracking in Google and AI answers: Core region".

- **Client provides:** the core region and main services, agreed in the scope.
- **Steps:**
  1. Run the AI check: `npm run aeo -- --name "…" --suburb "…" --trade "…" --website … --tier mini`. It needs approved engines (`PUBLIC_ENGINES`). With none approved, the check is held and this step is manual: record the answers by hand from each assistant, with the date.
  2. Record Google positions for the agreed searches in the core region. Client tracking in SerpBear is designed in `ops/vps/serpbear/client-tracking.md` but not built yet. Until it is, record them by hand from a clean browser and note the location.
  3. Add the AI clicks figures from section 5 of `ops/delivery/monthly-report.md`, with their date. If the rows are empty, write "No AI clicks recorded".
  4. Compare with last month and write three plain lines on what moved.
- **Tools:** `npm run aeo`, `pipeline/aeo/technical.ts` checks, SerpBear once client tracking is built (`ops/vps/serpbear/client-tracking.md`), and the Search Console figures in the monthly report.
- **How often:** monthly.
- **Done when:** the check is saved, dated, and in the monthly report.
- **Measured by:** the saved check itself. Show only what the records show.
- **Manual today:** the Google positions until SerpBear runs, and the AI answers whenever no engine is approved.

### Background: enquiry path checked each month

PLAN_MATRIX: "Enquiry path checked" (ticked for every plan).

- **Client provides:** nothing new; website access is already in place.
- **Steps:**
  1. Re-run the site check: `npm run aeo -- --name "…" --suburb "…" --trade "…" --website … --tier mini` (`checkSite` in `pipeline/aeo/technical.ts`).
  2. On a phone, test tap-to-call and the quote form on the core pages. Ask the client to confirm the test enquiry arrived.
  3. Log the result with its date. Anything broken goes into next month's plan, or is fixed now with the client's written OK.
- **Tools:** `npm run aeo` (site check). The phone test is manual.
- **How often:** monthly.
- **Done when:** the check and the phone test are logged and dated.
- **Measured by:** the dated log.
- **Manual today:** the phone test and the fixes.

### Background: business details and services tagged so Google can read them

PLAN_MATRIX: "Business details tagged for Google" (ticked for this plan and Multi-Crew).

- **Client provides:** website user access, and any change to services, hours or areas served.
- **Steps:**
  1. If the client didn't buy the Enquiry Fix, do the first set-up as in `enquiry-fix.md` item 5.
  2. Each month, re-run Google's Rich Results Test and the Schema Markup Validator on the core pages.
  3. When services, hours or areas change, update the markup and the Google profile to match. Get written OK on the facts.
- **Tools:** `npm run aeo` (site check), and Google's free testing tools.
- **How often:** set up once, then checked monthly and updated on change.
- **Done when:** both validators pass and the facts match the profile, logged with the date.
- **Measured by:** validator results saved with the date.
- **Manual today:** writing and updating the markup.

## Model routing for client drafts

Every client-facing draft (review reply, Business Profile post, local page, quote follow-up message, monthly report text) follows `docs/ops/model-routing.md`. Sonnet 5.5 checks each draft against the client's facts, Terms clause 3 and `findBannedClaims` before the client sees it. The client approves the exact wording before anything is published. Nothing publishes automatically.

No promised enquiries, rankings, reviews or revenue.
