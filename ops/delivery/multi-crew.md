# Multi-Crew Pipeline: delivery checklist

Plan id `pipeline`. Monthly, with the minimum term in `src/lib/plans.ts` (`MIN_TERM_LINE`). The plan name, price and deliverables live in `src/lib/plans.ts` (`PUBLIC_PLANS`, `PLAN_MATRIX`). If this file and `src/lib/plans.ts` disagree, `src/lib/plans.ts` wins: fix this file.

**Everything in `local-growth.md` applies here too.** Run all eight items from that file, with these changes:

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

**Customer data (Terms clause 10):** the onboarding PDF asks pipeline clients for user access to their CRM or quoting tool, not for exports. We work inside the client's systems and copy nothing out. Don't accept customer CSV files, spreadsheets or exports, even if a client offers them.

## 1. Enquiry capture and routing across every lead source

PLAN_MATRIX: "Routing across SolarQuotes, Hipages, ads, web forms and phone".

- **Client provides:** access to each source and the rule for who gets which enquiry (crew, area, system type).
- **Steps:**
  1. List each source, where its enquiries land now, and how fast someone replies.
  2. Design one inbox or pipeline inside the client's CRM where every source lands. Use each source's own forwarding, email parsing or integration where it offers one.
  3. Set the routing rules in the client's tool. Get written OK on the rules and on any auto-reply wording.
  4. Send a test enquiry through each source the client can safely test, then check it landed and routed.
  5. Each month, count enquiries by source from the client's tool.
- **Tools:** the client's CRM and each lead source's settings. No GrowVera tool. Manual.
- **How often:** set up once, then checked monthly and fixed when a source changes.
- **Done when:** every source lands in one place with the agreed routing, tested and approved.
- **Measured by:** monthly enquiry counts by source, read from the client's tool (totals only, dated). For web forms and ads, tag each link with `utm_source` and `utm_medium` (for example `?utm_source=google&utm_medium=cpc`) so the client's tool can record the source. `src/lib/attribution.ts` does this for GrowVera's own site only.
- **Manual today:** all of it.

## 2. Follow-up on stalled and old quotes at 14, 30 and 60 days

PLAN_MATRIX: "Stalled and old quotes followed up at 14, 30 and 60 days".

- **Client provides:** CRM or quoting-tool access, and when a quote counts as "won" or "lost".
- **Steps:**
  1. Draft three follow-up messages, one each for day 14, day 30 and day 60 after the quote. Get written OK.
  2. Set them up as automations or tasks in the client's tool. Follow-up stops when a quote is marked won or lost.
  3. Each month, count from the client's tool how many quotes reached each step and how many changed status after.
- **Tools:** the client's CRM or quoting tool. Manual.
- **How often:** set up once; the counts are read monthly.
- **Done when:** all three steps are live in the client's tool and approved.
- **Measured by:** counts by step, dated, totals only.
- **Manual today:** all of it.

## 3. Three to four new pages a month for suburbs, system brands and comparisons

PLAN_MATRIX: "New local pages for search and AI answers: 3 to 4 a month"; "Common questions answered on new pages".

- **Steps:** as item 4 in `local-growth.md`, three or four times a month. Each page also answers the common questions for its topic, in short plain answers that use the client's own facts.
- **Tools:** `findBannedClaims` (`src/lib/claims.ts`) for the wording check; the client's website editor. Manual.
- **How often:** three to four a month.
- **Done when:** the approved pages are live, linked and logged.
- **Measured by:** each page's impressions and clicks in the client's Search Console, if they shared it.
- **Manual today:** all of it.

## 4. The same name, address and phone on every directory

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

## 5. Tracking where you show in Google and AI answers, suburb by suburb

PLAN_MATRIX: "Tracking in Google and AI answers: Every suburb you cover"; "AI assistant answers checked: Monthly, across suburbs".

- **Steps:** as item 5 in `local-growth.md`, for each suburb in the scope.
  - Google positions per suburb come from SerpBear once client tracking is built (design: `ops/vps/serpbear/client-tracking.md`, one domain per client, keywords are service × suburb). Until then they are recorded by hand.
  - AI answers come from `npm run aeo` per suburb when engines are approved, otherwise by hand.
- **How often:** monthly.
- **Done when:** a dated table with one row per suburb is in the report.
- **Measured by:** the table itself.
- **Manual today:** see `local-growth.md` item 5.

## 6. Ongoing improvements to quote pages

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

## 7. Fortnightly review calls and priority access to Basem

PLAN_MATRIX: "Review calls: Fortnightly, priority access".

- **Steps:** as item 6 in `local-growth.md`, every two weeks. Priority access means this client's emails are answered first in the queue. It's not a response-time promise.
- **Tools:** Cal.com. Manual.
- **How often:** every two weeks.
- **Done when:** the call is held and the notes are sent.

## 8. Tap-to-call and a quote button above the fold on core pages

PLAN_MATRIX: "Tap-to-call and quote button fixed on core pages" (ticked for this plan; Local Growth shows "Add the Enquiry Fix").

- **Steps:** as item 1 in `enquiry-fix.md`. It's included in this plan, not an add-on. If the client already bought the Enquiry Fix, check it still works and log the result instead.
- **How often:** once, then kept working through the monthly enquiry-path check (`local-growth.md` item 7).
- **Done when:** as in `enquiry-fix.md` item 1.
- **Manual today:** all of it except the re-run site check.
