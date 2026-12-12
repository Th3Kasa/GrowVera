# Local Growth & Reviews: delivery checklist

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

- User access to the CRM, quoting tool or shared inbox where enquiries and quotes live.
- The tool the client sends texts or emails from.

## 1. Follow-up on quotes and missed enquiries from the main lead source

PLAN_MATRIX: "Follow-up on quotes and missed enquiries: Main lead channel".

- **Client provides:** access to the system where the main lead source lands, and their rules (who calls back, and when follow-up should stop).
- **Steps:**
  1. Map the path: where enquiries arrive, who answers them, and where sent quotes are recorded.
  2. Draft a follow-up sequence: a missed-enquiry reply, a quote check-in, and a last message. Get written OK on every message.
  3. Set it up inside the client's tool as templates or automations. If the tool can't automate it, set it up as a task list for the client's team.
  4. Each month, read the client's records in their tool. Count the enquiries that had no reply and the quotes that had no follow-up.
- **Tools:** the client's CRM or quoting tool. No GrowVera tool. Manual.
- **How often:** set up once, then checked monthly.
- **Done when:** the sequence is live in the client's tool and approved, and the monthly count is in the report.
- **Measured by:** counts read from the client's tool each month, dated. No customer details are copied into the report, only totals.
- **Manual today:** all of it.

## 2. Google review requests after each install, with reply drafts

PLAN_MATRIX: "Review requests after each install, with reply drafts".

- **Client provides:** the profile's review link and the tool their messages go from. They say when an install is finished.
- **Steps:**
  1. Draft the review-request message (text and email versions) with the short review link. Get written OK.
  2. Set it up in the client's tool so it goes after each finished install, from the client.
  3. Each week, read new Google reviews. Draft a reply for each and send the drafts to the client. Post a reply only when the client has approved it.
- **Tools:** the client's messaging tool and the profile manager. Manual.
- **How often:** requests after each install. Reply drafts weekly.
- **Done when:** the request message is live and approved, and every new review has an approved reply or a note from the client.
- **Measured by:** review count and average rating from the profile, dated each month. Never promise a number of reviews.
- **Manual today:** all of it.

## 3. Four Google Business Profile updates a month

PLAN_MATRIX: "Google Business Profile: 4 updates a month".

- **Client provides:** Manager access, and job photos with customer details out of shot.
- **Steps:**
  1. Plan four updates for the month: posts, photo sets, offers or service list updates.
  2. Draft each one and get written OK.
  3. Publish them, spread across the month.
  4. Log each one with its date and a link.
- **Tools:** the profile manager. Manual.
- **How often:** four a month.
- **Done when:** four approved updates are live and logged.
- **Measured by:** the log. Profile views, calls and website clicks from the profile's performance screen can be noted with their date, but they aren't promised.
- **Manual today:** all of it.

## 4. One local service or suburb page a month, written for search and AI answers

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

## 5. A monthly search and AI visibility check

PLAN_MATRIX: "AI assistant answers checked: Monthly"; "Tracking in Google and AI answers: Core region".

- **Client provides:** the core region and main services, agreed in the scope.
- **Steps:**
  1. Run the AI check: `npm run aeo -- --name "…" --suburb "…" --trade "…" --website … --tier mini`. It needs approved engines (`PUBLIC_ENGINES`). With none approved, the check is held and this step is manual: record the answers by hand from each assistant, with the date.
  2. Record Google positions for the agreed searches in the core region. Client tracking in SerpBear is designed in `ops/vps/serpbear/client-tracking.md` but not built yet. Until it is, record them by hand from a clean browser and note the location.
  3. Compare with last month and write three plain lines on what moved.
- **Tools:** `npm run aeo`, `pipeline/aeo/technical.ts` checks, SerpBear once client tracking is built (`ops/vps/serpbear/client-tracking.md`).
- **How often:** monthly.
- **Done when:** the check is saved, dated, and in the monthly report.
- **Measured by:** the saved check itself. Show only what the records show.
- **Manual today:** the Google positions until SerpBear runs, and the AI answers whenever no engine is approved.

## 6. A monthly review call with Basem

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

## 7. The enquiry path checked each month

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

## 8. Business details and services tagged so Google can read them

PLAN_MATRIX: "Business details tagged for Google" (ticked for this plan and Multi-Crew).

- **Client provides:** website user access, and any change to services, hours or areas served.
- **Steps:**
  1. If the client didn't buy the Enquiry Fix, do the first set-up as in `enquiry-fix.md` item 3.
  2. Each month, re-run Google's Rich Results Test and the Schema Markup Validator on the core pages.
  3. When services, hours or areas change, update the markup and the Google profile to match. Get written OK on the facts.
- **Tools:** `npm run aeo` (site check), and Google's free testing tools.
- **How often:** set up once, then checked monthly and updated on change.
- **Done when:** both validators pass and the facts match the profile, logged with the date.
- **Measured by:** validator results saved with the date.
- **Manual today:** writing and updating the markup.

## Monthly report outline

Use the same outline every month:

1. Work done, with dates and links.
2. Numbers from the records, each with its source and date.
3. What we noticed.
4. Next month's plan.

No promised enquiries, rankings or revenue.
