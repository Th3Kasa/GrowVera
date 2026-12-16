# GrowVera differentiation strategy: three working services for solar, battery and ducted-HVAC installers

Written 15 Dec 2026. A proposal for Basem to review. Nothing on the site changes until he says yes. Copy changes go in a separate draft PR.

## Status, 16 Dec 2026 (read this first)

Plan names in this doc now match `src/lib/plans.ts`: "Never Miss a Job" was renamed **Local Growth**, and "Pipeline" is **Full Pipeline** (owner, 16 Dec 2026, because "Never Miss a Job" read like a promise). The rest of the body is the 15 Dec proposal as written. Sections 6 to 8 are new.

| Item | Outcome | Where it lives now |
|---|---|---|
| D1 minimum term | Adopted as recommended: Local Growth keeps the 3-month minimum; Full Pipeline and Custom are month to month from the first payment | `PLAN_AMOUNTS.retainerMinMonths = 3`, `pipelineMinMonths = 0` in `src/lib/tiers.ts`; `MIN_TERM_LINE` |
| D2 cross-sell list and rebate-date message in the A$1,350 plan | Adopted | Local Growth deliverables in `src/lib/plans.ts`; `ops/delivery/local-growth.md` §6a |
| D3 quote follow-up script in Stop the Leaks | Adopted | Stop the Leaks deliverables; `ops/delivery/enquiry-fix.md` §7 |
| D4 Custom band, "from" prices, size bands | Custom band and "from" prices adopted. **Crew-size steering was then removed by the owner (#105, 16 Dec):** the cards show no "Best for" or crew line, so plans aren't filtered by size, and Full Pipeline is recommended for everyone | `CUSTOM_BAND` in `src/lib/plans.ts`; the Custom strip on `/pricing` |
| D5 inferred consent | Still deferred to 7 paying clients; express consent only | `CONSENT_LINE` |
| Full Pipeline recommended | Owner decision, 16 Dec 2026 | `RECOMMENDED_PLAN_ID` in `src/components/PlanCards.tsx` |
| Pricing cards simplified to 3 bullets each | Draft PR #115, **owner to approve the wording**. The full work list stays behind "Everything included". No crew line (#105) | `highlights` in `src/lib/plans.ts` |
| Test H1 on the home page | Not run | Section 4.1 |
| Section 1 hypotheses checked in the first 10 Scorecard calls | Not started (no calls yet) | Section 1 |

Inputs:
- `docs/research/2026-12-competitor-website-teardown.md` (14 agency sites, PR #88)
- a last30days run on 15 Dec 2026, plus web supplements; the raw file is in Basem's local research folder, not in this repo
- `src/lib/plans.ts`, `src/lib/tiers.ts`, `src/lib/claims.ts`, `/terms`, `docs/research/claude-seo/strategy.md` and `AGENTS.md`

Rules this doc obeys:
- No invented proof, client counts or result promises.
- Every service below is built only from deliverables GrowVera can run today (`plans.ts`, `docs/deliverable-check.md`), or from a change marked **Proposed**, with what it needs.
- Copy blocks in section 4 were run through `findBannedClaims` and an approximate Flesch score (results there).

## Corrections to the brief's baseline (from the teardown itself)

The brief's three teardown findings mostly hold. Three details need fixing before they reach public copy:

1. **"Nobody sells post-enquiry work" is too strong.**
   - Webco sells AI SMS follow-up (GoHighLevel) and uses "not more leads, more booked jobs" as its line.
   - Solar BPO sells outsourced salespeople who work the enquiry, priced per kWp and per kWh.
   - **What survives:** nobody fixes follow-up *inside the installer's own phone, website and job software*, measures it, charges a flat price and leaves every asset with the installer. Nobody does this for solar, battery and ducted HVAC together.
2. **"Webco and DM Tradies keep ownership of websites and ad accounts" is not proven.**
   - The teardown found Webco's terms *silent* on ownership.
   - DM Tradies publishes no ownership wording, except "you own your site" in its llms.txt.
   - Only TradieMate .au's terms give the agency templates and some ad accounts.
   - Say "silent or vendor-owned", and name no one on the site (strategy rule: no named comparisons for 90 days).
3. **GrowVera's monthly plans are not month to month today.**
   - `PLAN_AMOUNTS.retainerMinMonths = 3`, and the site says "3-month minimum, then month to month, no exit fee".
   - `MONTHLY_GUARANTEE` already lets a client leave after month 1 if we miss the agreed scope.
   - The brief's "month-to-month" promise for Service 3 is an **owner decision** (section 3.4). Every copy block below uses the true current wording, with the month-to-month variant beside it.

## 1. Last-30-days installer pain log

**How this was gathered (read this first).**
- **The research run:** the last30days engine, run 15 Dec 2026 on the window 15 Nov to 15 Dec 2026, with four sub-queries:
  - cross-trade bundling;
  - what happens after the enquiry;
  - lead and agency backlash;
  - the battery rebate step-down.
- **Subreddits searched:** r/AusRenovation, r/solar, r/AusElectricians, r/AusSolar, r/hvacadvice, r/AusFinance, r/AusPropertyChat and r/sweatystartup.
- **Coverage gaps:**
  - YouTube, TikTok and Instagram were unavailable (out of credits), and news feeds errored.
  - The engine cannot reach Whirlpool or Facebook groups.
  - The engine's relevance ranking passed **no** clusters for the full topic. We read its 12 Reddit candidates directly. They are real and recent but low-engagement (most under 10 votes), so treat them as directional.
- **Web supplements:** searches on 15 Dec 2026. The three key pages were opened and checked: RenewEconomy, Finder and Dynamic Business.

**What the research did NOT find.** In this window there were no installer posts complaining about:
- calls they couldn't take on a roof;
- dead quotes in ServiceM8, Simpro or Tradify;
- per-kW agency fees.

Those pains match vendor material and the teardown, but recent installer voices do not confirm them. Treat them as hypotheses. Check them in the first 10 Scorecard calls with three questions:
1. Who answers the phone when the whole crew is on a roof?
2. How many quotes sent in the last 90 days are still open?
3. Which lead source cost the most per signed job?

**Findings, strongest first.**

1. **Battery discounts step down three times in 4 months. Every open battery quote and every past solar customer needs a dated answer.** Verified, high confidence.
   - **1 Jan 2027:** an already-scheduled cut of about 16% per unit of storage, roughly A$240 to A$1,120 less depending on size ([Finder, 11 Dec 2026](https://www.finder.com.au/news/federal-home-battery-rebate-cut-budget-update)).
   - **1 Mar 2027:** the discount for 14 to 28 kWh falls from 60% to 30% ([RenewEconomy, 11 Dec 2026](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/)).
   - **1 Apr 2027:** only the first 25 kWh earns a discount, and the rate steps down every quarter. Batteries up to 100 kWh stay eligible.
   - **1 Jan 2030:** the programme ends.
   - The MYEFO saving is A$3.2bn. Neither article gives advice on quotes already signed.
   - **Service link:** the rebate re-quote (Full Pipeline) and the proposed rebate-date message to consented past customers (Local Growth).
2. **Homeowners judge battery quotes in public, line by line.** Directional, low engagement.
   - Between 1 and 12 Dec 2026, r/AusSolar carried several "is this a reasonable quote" threads, with replies comparing brands and totals. Examples:
     - [Solar Quote advice, 3 Dec](https://www.reddit.com/r/AusSolar/comments/1ybrv83/solar_quote_advice/)
     - [Is this a reasonable quote for battery in Melbourne?, 10 Dec](https://www.reddit.com/r/AusSolar/comments/1yhb34j/is_this_a_reasonable_quote_for_battery_in/)
     - [Is this a reasonable quote?, 12 Dec](https://www.reddit.com/r/AusSolar/comments/1yit7g6/is_this_a_reasonable_quote/)
   - In [Solar in Adelaide (5 Dec)](https://www.reddit.com/r/AusSolar/comments/1ydbsz1/solar_in_adelaide/), two installers replied in the thread offering cheaper prices on the same setup.
   - **Read:** the quote is compared on its line items, and a rival can undercut it in public. A plain re-quote and steady follow-up are the parts an installer controls. More leads do not fix this.
3. **Ducted air triggers solar and battery quotes.** Directional, one homeowner post plus undated vendor pages.
   - The same Adelaide homeowner had just installed ducted air-con and was quoting solar plus a 27 kWh battery. They noted their usage figures did not yet include the new ducted load.
   - Installer sites sell solar, battery and reverse-cycle air as one upgrade, sizing solar and battery around the air-con load:
     - [Greentastic](https://greentastic.com.au/save-big-by-bundling-solar-hvac/)
     - [Sun Connect Solar](https://www.sunconnectsolar.com.au/air-conditioning-solar-battery-guide-calculator-northern-rivers)
     - [Ausgreen](http://ausgreensolarsolutions.com.au/air-conditioning)
     - [Evitech](https://evitech.com.au/)
   - Victorian Energy Upgrades adds discounts when reverse-cycle replaces gas ([All Electric Homes](https://www.allelectrichomes.com.au/servicesheatingandcooling/), undated).
   - **Service link:** the cross-sell list (Local Growth). None of the 14 agencies in the teardown works across trades.
4. **Slow replies cost work, says one large but thinly documented survey.** Medium confidence, outside the 30-day window.
   - 45% of construction respondents said they had lost potential work because of slow response times.
   - The survey was commissioned by OpenAI, covered "more than 1,000" Australian SMBs, and named no pollster or construction sample size ([Dynamic Business, 6 Sep 2026](https://dynamicbusiness.com/article/commbank-and-openai-are-betting-ai-can-fix-the-tradie-admin-problem)).
   - Vendor blog figures for "missed-call cost" (A$50k to A$342k a year) are illustrative assumptions and are not used.
   - **Service link:** text-back plus the consented response test (all paid plans).
5. **Shared leads go to several installers by design.** Pricing verified; complaints anecdotal.
   - SolarQuotes charges A$60 ex GST for a residential solar lead shared with up to three installers (`src/lib/publicStats.ts`, June 2026).
   - hipages reviews on Trustpilot (2025 to 2026) complain of fake or low-quality leads, billing during disputes and fixed 6-month terms. These are unverified anecdotes ([Trustpilot](https://ca.trustpilot.com/review/hipages.com.au)).
   - The ACCC accepted hipages' commitment to fix subscription-trap issues ([ACCC](https://www.accc.gov.au/media-release/tradie-platform-hipages-rectifies-subscription-trap-issues); the release predates this window).
   - Lead-gen vendors themselves say shared leads are the top installer complaint and push "cost per signed job" over cost per lead ([whysolar](https://www.whysolar.com.au/blog/solar-leads-cost-australia), vendor claim, undated).
   - **Service link:** the monthly report leads with cost per job won, by source.
6. **Agency fatigue: no 30-day evidence. The background is old but consistent.**
   - The small business ombudsman (ASBFEO) reported rising complaints about digital marketing suppliers ([ASBFEO report](https://www.asbfeo.gov.au/sites/default/files/2024-01/ASBFEO%20FINAL%20REPORT.pdf), Jan 2024 file).
   - SmartCompany, citing ASBFEO, reports that about 70% of small businesses drop their provider within 12 months and half report being upsold ([SmartCompany](https://www.smartcompany.com.au/marketing/online-marketing/surging-disputes-smes-digital-marketing-consultants-action-ombudsman/), date not shown).
   - The teardown adds the contract evidence: Webco's 6 to 12 month auto-renewal, TradieMate .au's 2%/mo interest and agency-owned accounts, and 5 of 14 sites whose guarantees their own terms contradict.
   - **Service link:** flat price, client-owned assets and the D1 minimum-term decision.
7. **Homeowners and electricians distrust poor battery installs.** Directional.
   - [r/AusElectricians, 22 Nov 2026](https://www.reddit.com/r/AusElectricians/comments/1y2bnwj/solarbattery_installers/): an electrician found 96 V AC on a battery earth during a 3-phase upgrade. The top reply blames careless solar and battery installers.
   - **Copy link:** installer pages should show licence and accreditation details and real job photos. This is a fix GrowVera recommends to clients, not a service.
8. **The bottleneck in a rebate rush is installer time, not demand.** Undated; context only.
   - SolarQuotes and EcoGeneration reported battery installers booked out for months ahead of an earlier rebate change:
     - [SolarQuotes](https://www.solarquotes.com.au/blog/battery-rebate-scramble-installers-booked-out-may/)
     - [EcoGeneration](https://www.ecogeneration.com.au/battery-demand-outpaces-installer-capacity/)
   - The publication dates were not checked.
   - **Read:** before 1 Mar and 1 Apr 2027, a busy installer gains more from answering and following up the leads they have than from buying more.

## 2. Competitor gap vs GrowVera's working services

Facts from the teardown (checked 14 to 15 Dec 2026). "Not stated" means the public site and terms do not say.

| | Solar BPO | Webco | Uprise Digital | TradieMate .au | **GrowVera (today)** |
|---|---|---|---|---|---|
| Trades served | Solar only | HVAC only (no solar page) | Solar lead vertical; no HVAC page | 34 template trade pages, solar and aircon among them | Solar, battery **and** ducted HVAC, one ICP (`ops/icp.md`) |
| What they sell | Outsourced salespeople who quote and sell for you | Google/Meta ads, SEO, AI SMS follow-up | SEO and ads | Websites and marketing | Enquiry-leak fix, then follow-up, reviews and local visibility run inside your own tools |
| Price model | $2,500/mo; $3,500 or $2,500 monthly minimums; from $9,500; **plus $50/kWp + $50/kWh** | Management about $990 to $4,500/mo, **ad spend separate** | From $2,000/mo plus GST | Hidden | A$990 once; A$1,350/mo; A$2,450/mo. Flat. No per-kW, per-kWh or per-lead fee |
| Contract | No minimum term stated | 6 to 12 month auto-renewing; setup non-refundable; 4-week cancellation fees | "No lock-in" in copy; no terms page | 30 days' notice after a minimum term; 2%/mo interest; site suspension on missed instalments | 3-month minimum, then month to month, no exit fee (owner decision on removing it: 3.4) |
| Who owns the assets | Not stated | Not stated in terms | Not stated | Agency owns templates and some ad accounts | Yours: website changes, Business Profile, review links, tools and content stay yours once paid for (`/terms`, `TOOLS_LINE`) |
| Work after the enquiry arrives | Yes, as outsourced staff | SMS follow-up (one case shown) | None shown | None shown | Text-back on your number, quote follow-up from your job software, stalled-quote and rebate re-quote messages |
| Measures response speed | No | No | No | No | Yes: a labelled, consented test enquiry each month |
| Reports cost per job won by source | No | No | Cost-per-sale maths in articles | No | Yes, the lead line of the monthly report |
| Proof on the trade page | None | Unrelated cases repeated | 14 testimonials, none from solar | Template proof | None, and none shown until real permitted results exist |
| Guarantee wording vs terms | No-guarantee clause, ACL carve-out (consistent) | "No performance, no payment" and 30-day money-back vs non-refundable terms (contradicts) | Honest "no guarantee" | Copy says guarantees; terms disclaim | Delivery promise only (`ENQUIRY_FIX_GUARANTEE`, `MONTHLY_GUARANTEE`); outcomes never promised; a code gate blocks the rest |

**What none of the four offers, and GrowVera can deliver this week:** a measured fix of the path between a homeowner's enquiry and a signed deposit, run in the installer's own systems, at a flat price, for a business that sells all three of solar, batteries and ducted air.

## 3. The three working services

### 3.0 The funnel events every service measures

Each service reports on the same four installer events. Each is read from the installer's job software where it can be, and logged by hand where not.

| Event | Solar and battery | Ducted HVAC | Where we read it |
|---|---|---|---|
| E1 Enquiry received | Form, call, SolarQuotes/hipages lead, ad form | Same | Website form log, text-back tool log, lead emails |
| E2 Qualified (bill or details in) | Power bill uploaded or emailed | Floor plan, photos of the existing unit, or house size given | Job software notes or attachment |
| E3 Site assessment booked | Site visit or remote design booked | Measure-up or home visit booked | Job software booking |
| E4 Quote sent | Quote issued | Quote issued | Job software quote status |
| E5 Quote accepted | Accepted or deposit paid | Accepted or deposit paid | Job software status or invoice |

What we report each month, by lead source:
- the count at each event;
- the share moving from one event to the next;
- the days each quote has sat open;
- a reply time from the consented test enquiry;
- cost per job won (the client's lead and ad spend ÷ E5).

The baseline is the 90 days before work starts, taken in week 1.

We report change against that baseline and never promise a figure. The `NO_OUTCOME_LINE` sentence stays on every report.

Data access:
- ServiceM8: automatic, using webhooks.
- Simpro and AroFlo: by arrangement (per-account API set-up).
- Tradify: no public API, so a monthly export or manual count is used, and its own quote reminders and review link are switched on (`JOB_SOFTWARE_LINE`).
- We work only inside systems the client owns, using access they can remove (`/terms` §privacy).

### 3.1 Service 1, the wedge: Stop the Leaks (A$990 one-off, 7 days)

**Promise:** fix the path from "homeowner finds you" to "homeowner reaches a person". Do this before any more money goes on leads or ads.

**Inputs from the installer (day 0, the scope call):**
- the free Scorecard;
- admin access to the website and Google Business Profile;
- the main business number;
- which job software they use;
- their lead sources and monthly spend per source;
- one person to approve wording.

**What we build in 7 days.** Each item below is an existing `overhaul` deliverable unless marked **Proposed**.

| Day | Work |
|---|---|
| 1 | Baseline: run the consented test enquiry (form and call) and record reply time. Pull the last 90 days of E1 to E5 from the job software where access allows. |
| 1 to 2 | Missed-call text-back set up on a tool in the installer's name, about A$40 to A$49 a month paid to the provider (`TOOLS_LINE`). The message names the trades they sell and offers a time to call back. |
| 2 to 3 | Tap-to-call and a quote button above the fold on core pages. The form tested end to end, so each enquiry reaches a phone someone checks. |
| 3 to 4 | Google Business Profile clean-up and suspension-risk check, with a reinstatement playbook. Services listed per trade: solar, battery, ducted. Business details and services tagged so Google can read them. |
| 5 | A review link in the installer's name. **Proposed:** a one-page quote follow-up script (call/SMS at day 2, 7 and 14 after E4) that the team can paste into its job software reminders. Writing it costs about an hour, and it hands over the follow-up the monthly plans then run. |
| 6 to 7 | The written 90-day action list. Second test enquiry. A before-and-after page with the measured reply times and every change. |

**Success measures.**
- Day 7: reply time on the test enquiry, before vs after.
- The form reaches a checked phone (yes/no).
- Text-back is live (yes/no).
- The profile is complete (checklist).
- Nothing about bookings or sales is promised.

**On-time sentence:** `ENQUIRY_FIX_GUARANTEE`, unchanged. The A$990 comes off the first month if a monthly plan starts within 14 days (`OVERHAUL_CREDIT_LINE`).

**Effort estimate (Basem alone, not measured yet):** 8 to 12 hours. At A$990 that is about A$80 to A$125 an hour before tools, which the client pays directly.

### 3.2 Service 2, the cross-trade engine: Local Growth (A$1,350/mo, 1 to 2 crews)

**Promise:**
- Each quote is followed up from your job software.
- Each finished install is turned into a review request for that suburb.
- Customers who said yes to hearing from you are offered the next trade at the right time.

**Why cross-trade matters (from section 1 and supplements):**
- Installers now sell solar, battery and reverse-cycle air as one upgrade. Ducted air sizes the solar and battery.
- Battery discounts step down on 1 Jan, 1 Mar and 1 Apr 2027 (RenewEconomy, 11 Dec 2026; Finder, 11 Dec 2026).
- Last year's solar customer is the obvious battery buyer before those dates, and a ducted customer is a solar prospect.
- No competitor in the teardown builds anything that spans trades.

**Monthly work.** Existing `capture` deliverables, with two **Proposed** additions:

| Work | Status |
|---|---|
| Text-back kept running on the tool in your name | Existing |
| Quote follow-up and review requests from your job software (ServiceM8 automatic; Simpro/AroFlo by arrangement; Tradify through its own reminders) | Existing |
| Consented monthly response test: one labelled test enquiry, timed | Existing |
| Google review requests after each install, with reply drafts. **Proposed refinement:** the request names the suburb and the trade, so reviews read "battery install in Kellyville", which helps local search honestly | Existing + wording |
| Four Business Profile updates a month, rotated across solar, battery and ducted, using real jobs the client approves | Existing + rotation |
| **Proposed: the cross-sell list.** Each month, from the job software, list past customers by what they bought and what they lack: solar without battery, battery without solar, ducted without solar. Show which have agreed to hear from you. One approved message a month goes only to those who agreed. | **Proposed** (today past-customer reactivation is in Full Pipeline only) |
| **Proposed: the rebate-date message.** Before 1 Mar and 1 Apr 2027, one approved message to consented past solar customers explains the battery discount dates in plain words, with a link to the installer's own quote page | **Proposed** (today the rebate re-quote is in Full Pipeline, for open quotes only) |
| Monthly report led by cost per job won by source, plus E1 to E5 | Existing (E1 to E5 framing new) |
| Monthly review call with Basem | Existing |
| Background: one local page a month (a real suburb with real jobs, never swapped names); a monthly search and AI visibility check | Existing |

**Compliance:**
- Every cross-sell or rebate message is a commercial message under the Spam Act.
- It goes only to people who gave consent (express, or inferred from a current customer relationship where the lawyer agrees), and carries the sender's name and an unsubscribe.
- Nothing is sent until the client approves the exact wording (`APPROVAL_LINE`).
- No rebate figures are quoted without a dated government or regulator source.

**Success measures:**
- E4→E5 rate and days-open on quotes, vs baseline.
- Reviews received per install.
- Cross-sell list size and replies.
- Cost per job won by source.
- No targets are promised.

**Effort estimate (not measured):** 8 to 10 hours a month. The cross-sell list adds about 1 to 2 hours once the job-software export is set up.

**Margin note:** the two proposed additions use data and access the plan already needs. They cost hours, not tools.

### 3.3 Service 3, the multi-crew pipeline: Full Pipeline (A$2,450/mo) and Custom multi-region

**Promise:** every lead source, one follow-up system, from enquiry to a booked site assessment and on to a signed quote. Flat monthly price. Your assets stay yours.

**Monthly work** (existing `pipeline` deliverables, plus everything in Service 2):
- Enquiry capture and routing across every lead source: SolarQuotes, hipages, Google and Meta ads, web forms, phone. Every lead gets the same first reply and lands in the job software as E1.
- **Proposed refinement:** a speed-to-site-assessment target the client sets (for example, booked within 2 days of E2). It is reported each month as a share of leads that hit it. It is the client's target, not a GrowVera promise.
- Stalled and old quotes followed up at 14, 30 and 60 days.
- A rebate re-quote message for every open battery quote before the 1 Mar and 1 Apr 2027 changes:
  - 1 Mar: the discount for 14 to 28 kWh falls from 60% to 30%;
  - 1 Apr: only the first 25 kWh earns a discount (RenewEconomy, 11 Dec 2026).
- Past-customer reactivation, only to customers who agreed.
- Fortnightly calls, short video updates, priority access.
- Background: 3 to 4 real pages a month, consistent business details on directories, suburb-by-suburb tracking.

**Price model:**
- Flat A$2,450 a month: no fee per kWp, kWh, lead or booked job.
- Ad spend, if any, is paid by the client straight to Google or Meta, never through GrowVera.
- Tools are in the client's name.

**Custom multi-region (Proposed new band):**
- For installers with several regions, brands or more than one job-software account.
- "From A$2,450 a month, quoted after a call."
- What raises the quote:
  - the number of regions or Business Profiles;
  - the number of lead sources;
  - job software needing API set-up per account.
- Needs: `plans.ts` gains a custom band (no fixed price, so no Offer price in JSON-LD); `scripts/pricing-check.ts` is updated.

**Success measures:**
- E1→E3 share and days, by source.
- E4→E5 rate.
- Revived stalled quotes counted.
- Cost per job won by source.
- No targets promised.

**Effort estimate (not measured):** 16 to 20 hours a month. Capacity check: Basem alone at about 120 delivery hours a month fits roughly 3 Full Pipeline clients plus 6 Local Growth clients. That is an estimate to revisit after the first client.

### 3.4 Owner decisions this proposal needs

| # | Decision | Recommendation | Why |
|---|---|---|---|
| D1 | Drop the 3-month minimum (month to month from day 1, cancel at the end of the paid month)? | **Yes for Full Pipeline and Custom; keep 3 months on Local Growth** for now. Or drop both if cash flow allows | The brief wants month-to-month as a differentiator. Webco and TradieMate .au lock clients in. A minimum on the A$1,350 plan protects week-1 set-up time. Changes `tiers.ts`, `MIN_TERM_LINE`, `/terms` and the scope template. |
| D2 | Move the cross-sell list and rebate-date message into Local Growth? | **Yes** | It is the only cross-trade deliverable, and it uses access the plan already has. |
| D3 | Add a quote follow-up script to Stop the Leaks? | **Yes** | It is about an hour of work and makes the one-off fix close the loop. |
| D4 | Add a Custom multi-region band with "from" pricing? | **Yes** | Matches the "From + custom" pricing choice (15 Dec). |
| D5 | Lawyer view on inferred consent for past-customer messages | Ask when the lawyer is engaged (deferred to 7 clients); until then send to express consent only | Spam Act risk sits with the client and with us. |

## 4. Homepage and offer copy blocks (for review, not live)

Rules applied:
- Every block passes `findBannedClaims`, so it avoids "missed calls" as a noun phrase, any time promise, "guarantee" outside the approved sentences, and loss claims.
- Flesch reading ease above 60, approximate (vowel-group syllable count).
- More "you" than "we".
- Every line under 20 words.
- Trade words in the first 8 words of each H1.
- No competitor named.

Check results (15 Dec 2026), one row per page block:

| Page | Flesch (approx) | you:we | Lines of 20+ words | Claims hits |
|---|---|---|---|---|
| Home | 88 | 13:3 | 0 | 0 |
| Solar and battery | 81 | 9:2 | 0 | 0 |
| HVAC | 91 | 9:1 | 0 | 0 |
| Pricing | 95 | 7:1 | 0 | 0 |

Two caveats:
- The Flesch score uses a vowel-group syllable count, not a dictionary, so treat it as a guide.
- `findBannedClaims` was run on the copy text alone. The site PR must still pass `npm run seo:check`, `scripts/seo-html-check.mjs` and `scripts/pricing-check.ts`. The "from A$X" prices and the Custom band need `pricing-check.ts` and the JSON-LD Offer prices updated.

### 4.1 Home (`/`)

Keep the current H1 ("Solar & HVAC installers: stop paying for leads that never call back"). Changing more than half of it is a critical drift event under the SEO strategy, so treat any new H1 as a separate, recorded test. The test option below passes the claims check.

**Test H1 (option):** Solar, battery and ducted air installers: fix what happens after the enquiry

**Hero sub-lines (new):**
You already pay for leads. The work is in what happens next.
A call you can't take on a roof. A quote nobody chases. A review nobody asks for.
GrowVera fixes those three inside your own phone, website and job software.

**Under the Scorecard button:**
Free. Basem checks it before it is sent. No call needed.

**Why GrowVera (new section, after "What does a homeowner see"):**
## Most installer marketing stops at the lead. Your work starts there.
You sell solar, batteries or ducted air. Many of your customers will want two of them.
We work on the gap between their enquiry and your deposit.
That means the reply, the quote, the follow-up and the review.
You pay one flat monthly price. No fee per kW, per kWh or per lead.
Your website, Google profile, review links and tools stay yours.
We do not guarantee more installs. Each month you see where enquiries stall and what we fixed.

**Plan strip (replaces the current strip):**
Stop the Leaks, A$990 once.
In 7 days: text-back on your number, a quote button, a tested form, a clean Google profile.
Local Growth, from A$1,350 a month, for 1 to 2 crews.
Each quote followed up from your job software. Each install turned into a review request.
Full Pipeline, from A$2,450 a month, for 3 or more crews.
Every lead source in one follow-up system. Old quotes chased at 14, 30 and 60 days.
Custom, for several regions or brands.
Quoted after a call, with the scope in writing first.

### 4.2 Solar and battery (`/solar-and-battery`)

Keep the H1. Add after the rebate-dates section:

## Your open battery quotes change on 1 March and 1 April 2027
From 1 March, the discount on 14 to 28 kWh batteries halves.
From 1 April, only the first 25 kWh of a battery earns a discount.
Your open quotes need a clear answer before then. So do past solar customers without a battery.
We send each open quote a plain update you approve first.
We also list past customers who agreed to hear from you.
Source: RenewEconomy and Finder, 11 December 2026. Check the Clean Energy Regulator before you quote.

## You see each step, by lead source
Bill in. Site visit booked. Quote sent. Quote accepted.
Each month you see how many buyers reach each step, from each lead source.
You also see how long each quote has been open, and your cost per job won.

### 4.3 HVAC (`/hvac`)

Keep the H1. Add after the hot-day section:

## Ducted enquiries come on the hottest days, when your crews are flat out
A text goes back to every call you can't take, from a tool in your name.
Each ducted quote is followed up from your job software, so a big decision does not go quiet.
If you also sell solar or batteries, we list past customers who agreed to hear from you.

## You see each step, by lead source
Floor plan in. Measure-up booked. Quote sent. Quote accepted.
Each month you see where buyers stall, and your cost per job won.

### 4.4 Pricing (`/pricing`)

**Size bands (above the plan cards):**
## Pick the plan that fits your crews
1 to 2 crews: Local Growth, from A$1,350 a month.
3 or more crews: Full Pipeline, from A$2,450 a month.
Several regions or brands: Custom, quoted after a call.
What changes the price is written in your scope before you pay.

**Terms block (current, true today):**
Monthly plans have a 3-month minimum, then run month to month. There is no exit fee.

**Terms block (only if Basem approves D1):**
Full Pipeline runs month to month from the first day. It ends with the month you have paid for.

**Shared lines:**
One flat monthly price. No fee per kW, per kWh, per lead or per booked job.
Ad spend, if any, goes straight from you to Google or Meta.
Your website, Business Profile, review links and tools stay yours.

**Who this is not for:**
National brands with their own call centre.
Installers who want us to buy leads for them.
Anyone who wants a promise of more installs.

## 5. What happens next

1. Basem answers D1 to D5 (section 3.4).
2. A draft site PR then:
   - updates `plans.ts` (deliverables, the Custom band, "from" labels, terms lines);
   - updates `tiers.ts` if D1 changes the minimum;
   - updates the home, solar, HVAC and pricing copy above;
   - updates `/terms` and `docs/retainer-scope-template.md` if the minimum term changes.
3. Before any of that copy goes live, the first 10 Scorecard calls test the three hypotheses in section 1 (who answers the phone, how many quotes are still open, cost per signed job by source).


## 6. Running costs and unit economics (added 16 Dec 2026)

Source of truth: the ledger in `src/lib/costs.ts`. Run `npm run costs` (active), `npm run costs -- --planned` or `npm run costs -- --all`. FX is the ledger's US$1 = A$1.51 (checked 11 Dec 2026).

**What GrowVera pays each month (16 Dec 2026 run):**

| Line | Status | A$/month |
|---|---|---|
| Cloudflare Workers Paid (shared with the owner's other Workers) | active | 7.55 |
| Airtable Free, Cal.com Free, GitHub, Places API (inside the free 1,000) | active | 0 |
| Stripe | active | 1.7% + A$0.30 per payment |
| Zoho Mail, growvera.com.au domain, Claude plan, OVH VPS | active | **unconfirmed: owner to add to the ledger** |
| Instantly Growth + 10 InboxKit inboxes (owner-gated, not bought) | planned | 70.97 + 45.30 |
| One Google Workspace outreach mailbox (the earlier, smaller plan) | planned | 11.80 |
| DataForSEO (SerpBear, GrowVera's 30 keywords) | planned | 2.75 |
| **Known total, active only** | | **about A$8** |
| **Known total, active + planned** | | **about A$138** |

The month-1 cash budget is A$200 (`docs/BUILD_BRIEF.md`). The planned outreach stack uses about two thirds of it before any ad spend.

**What each client costs:**
- **Paid by the client to the provider:** text-back about A$40 to 49 a month (`TEXT_BACK_MONTHLY_AUD`), their job software, Meta ad spend for the Founding Offer, optional Cal.com SMS (about A$0.42 a booking).
- **Paid by GrowVera:** Stripe fees, and about A$3.70 a month of DataForSEO per 40-keyword Full Pipeline client. LLM drafting is cents.
- **The real cost is hours.**

| Plan | Price | Stripe fee | Hours (estimate, section 3, not measured) | A$ an hour after fees |
|---|---|---|---|---|
| Stop the Leaks | A$990 once | A$17.13 | 8 to 12 | 81 to 122 |
| Local Growth | A$1,350 a month | A$23.25 | 8 to 12 | 111 to 166 |
| Full Pipeline | A$2,450 a month | A$41.95 | 16 to 20 | 120 to 150 |

At about 120 delivery hours a month, 3 Full Pipeline plus 6 Local Growth clients is about A$15,450 a month. Log real hours per client from week 1 (`ops/delivery/service-pipelines.md`) and replace these estimates after the first two clients.

**Two pricing flags for Basem:**
1. **GST.** Registration is required once turnover reaches A$75,000 a year (about A$6,250 a month, or 5 Local Growth clients). If prices stay as they are, 1/11 of each becomes GST, so A$1,350 nets A$1,227. Installers are GST-registered and claim GST back, so "+GST" pricing costs them almost nothing. `GST_LINE` ("the price shown is what you pay") will need to change. Decide before the fifth client. This is general information, not tax advice.
2. **Full Pipeline sits below the benchmark.** The teardown (§9) put a multi-crew plan at A$3,000 to 4,000 a month. Solar BPO is A$2,500 plus per-kW fees, StudioHawk A$3,000 to 5,000, Marketing Eye A$3,500. Full Pipeline is A$2,450 and costs the most hours of the three. Revisit it after the first Full Pipeline client's measured hours.

## 7. Getting clients without cold email: Meta ads (added 16 Dec 2026, a proposal)

Nothing here is bought or switched on. Spend over A$200 that isn't budgeted needs the owner (`ops/skills/escalation.md`). Every ad line passes `src/lib/claims.ts`, the same as site copy.

**Offer:** the free Scorecard. The strongest true hook is dated: "Battery quotes still open before 1 March? Free check."

**Destination: Meta Instant Form, not the website.**
- Use the Higher Intent form type, asking for business name, suburb, trades sold and number of crews. That matches the Scorecard intake.
- Meta optimises on form leads without a pixel. The site has no Meta pixel today. Adding one means a privacy policy change and a consent banner, which is an owner and legal item.
- At low volume, download leads from Leads Center each day (A$0). Automate later (`ops/delivery/service-pipelines.md`, tools section).

**Targeting:**
- Meta's B2B targeting is weak: solar interests mostly reach homeowners.
- Let the creative self-select: broad Australian delivery, with "Solar and battery installers:" in the first three words.
- Test one ad set of installer-only interests, such as job software and inverter brands. Whether those interests exist in AU Ads Manager is **unverified**.
- A Custom Audience built from the outreach CRM would reach exactly the right businesses. Those addresses were collected for outreach under the evidence rules, so do not upload them until the lawyer has looked at it (`docs/legal/`).

**Creative:**
- Basem to camera, 30 to 45 seconds: the call-yourself test.
- A screen recording of an anonymised Scorecard.
- A rebate-date carousel with a dated source line.
- Founding Offer case-study video, but only with video consent (`ops/onboarding/founding-offer/video-consent.md`).

**Money, as illustrative arithmetic (no Australian B2B benchmark is in this repo):**
- Cost per client = cost per lead ÷ (Scorecard-to-call rate × call-to-paid rate).
- At A$60, 25% and 25%: about A$960. At A$120, 20% and 20%: about A$3,000.
- Local Growth's first 3 months are A$4,050, so up to about A$1,500 per client is workable.
- **Test:** A$30 a day for 14 days (about A$420).
- **Kill rule:** stop if cost per lead is over A$150, or if no lead is a real installer business.
- **Order:** this doesn't fit the A$200 month-1 budget. Fund it from the first Stop the Leaks payment.

**Meta vs email:**
- Cold email reaches the exact installer for about A$116 a month fixed, with almost no cost per extra send.
- With Meta you pay for every impression, homeowners included.
- Best mix: email and LinkedIn for reach; Meta for retargeting, the rebate hook and case-study proof once it exists.

## 8. The Founding Offer and positioning (added 16 Dec 2026)

The Founding Offer (`docs/delivery/founding-offer-system.md`, Terms clause 20) runs Meta ads in the installer's own account: "10 booked quote visits in 60 days", and nothing is paid for GrowVera's work until 10 are counted. Three points for Basem:

1. **Positioning conflict.** `/pricing` lists "Installers who want us to buy leads for them" under who it's not for. The Founding Offer doesn't buy leads (the client pays Meta), but it reads as lead generation, while the rest of the site says "we fix what happens after the enquiry". Decide whether it's a capped acquisition offer (3 places, per the Founding Offer doc) or a product.
2. **Unpaid-work risk.** If 10 isn't reached, up to 60 days of ad management goes unpaid. The day-14, 30 and 45 checkpoints in `ops/delivery/service-pipelines.md` exist to catch that early.
3. **Gap in the flow: form leads who don't book.** Today only homeowners who click "Book your quote visit" reach Cal.com. Every Instant Form lead who doesn't book needs a call or SMS from the installer within minutes. That step now has an owner and a target in the pipeline doc.
