# Service pipelines: the process each service follows

> **16 Dec 2026, business change (owner decision):** GrowVera sells booked quote visits. The leak-fix plans (Stop the Leaks, Local Growth, Full Pipeline) are dropped. Sections 4 to 6 are the three monthly packages: Booked, Booked Plus and Booked Ultra (`docs/plans/2026-12-lead-offer-pivot.md`).

Written 16 Dec 2026. This is the map. The step-by-step checklists it points to stay where they are:

| Service | Checklist (how to do each item) | Plan id |
|---|---|---|
| Sale: Scorecard to signed scope | `ops/onboarding/`, `docs/retainer-scope-template.md` | |
| Founding Offer (10 booked quote visits in 60 days) | `docs/delivery/founding-offer-system.md`, `ops/onboarding/founding-offer/` | |
| Booked | Section 4 of this file | To be set by WS2 |
| Booked Plus | Section 5, then `hot-day-hvac-ads.md`, `no-show-rebooking.md`, `non-booker-call-list.md` | To be set by WS2 |
| Booked Ultra | Section 6, then `google-ads-setup.md`, `video-ad.md`, `old-quote-chase.md`, `rebate-requote-sprint.md` | To be set by WS2 |

Retired 16 Dec 2026: Stop the Leaks, Local Growth and Full Pipeline. Their checklist files are now stubs that point here.

If this file and `src/lib/plans.ts` or the Terms disagree, `plans.ts` and the Terms win: fix this file. The one exception is package scope until WS2 updates `plans.ts`: the pivot brief (`docs/plans/2026-12-lead-offer-pivot.md` §2.2) wins. Prices are never written here. They are in `src/lib/plans.ts` and the signed scope.

**Targets here are internal.** They are how we run the work. They are not promises to a client and never go on the site, in an ad or in an email. The only promises are the approved sentences in `src/lib/claims.ts`.

**This repository is public.** No client names, customer data or results go in it. Each client's run (stage dates, hours, numbers) lives in the private tracker (section 9).

## 1. How every pipeline is written

Each service is a list of stages. Each stage has:

- **Entry:** what must be true before it starts.
- **Work:** the checklist section that says how.
- **Done when:** a yes/no test.
- **Time box:** the internal target.
- **Record:** what gets written in the tracker.

A stage that misses its time box, or a "done when" that fails, is a **process issue**. It goes in the log (section 8). The fix goes into the checklist as a PR, so the next client gets the better version.

## 2. Sale: Scorecard to signed scope

| # | Stage | Entry | Done when | Time box | Record |
|---|---|---|---|---|---|
| S1 | Scorecard request | Form submitted or Instant Form lead | Request logged in the CRM with its source (organic, email, Meta, referral) | Same day | Source, date |
| S2 | Scorecard checked and sent | S1 | Basem has read it; emailed | 2 business days | Date sent, main findings |
| S3 | First call | Prospect books | Call held; the 3 questions from the strategy doc §1 asked (who answers the phone on a roof, open quotes in 90 days, costliest source per signed job) | Within 7 days of S2, or close the loop by email | Answers, as counts only |
| S4 | Scope | Prospect wants a plan | Written scope sent from `docs/retainer-scope-template.md` (or the Founding Offer scope template) | 2 business days after S3 | Plan, price |
| S5 | Paid and onboarded | Scope signed | Payment link paid; onboarding PDF sent; access invites requested | 1 business day after payment | Paid date (starts the delivery clock) |

**Metrics, monthly:** Scorecards sent, S2→S3 rate, S3→S5 rate, days from S1 to S5, by source. These feed the cost per client in `docs/research/2026-12-growvera-differentiation-strategy.md` §7.

## 3. Founding Offer: 10 booked quote visits in 60 days

The rules (what counts, pauses, day 60) are Terms clause 20 and `docs/delivery/founding-offer-system.md` §6 to §7. This section adds what was missing between go-live and day 60: a pace plan, checkpoints and the lead follow-up step.

### 3.1 Before go-live: a budget feasibility check (at the first meeting)

Work backwards from 10, using the client's own numbers where they have them and stated assumptions where they don't:

```
leads needed  = 10 ÷ (lead-to-booking rate × share of bookings that count)
ad budget     = leads needed × cost per lead
daily budget  = ad budget ÷ 60
```

Worked example. Every input is an assumption to replace, not a benchmark or a promise. Published figures are thin and mostly vendor claims (`docs/research/2026-12-delivery-tools.md` §A):
- **Good case:** 25% of leads book and 80% count, so 10 ÷ 0.20 = **50 leads**. At A$30 a lead that is **A$1,500** (A$25 a day).
- **Weak case:** 10% book and 80% count, so 10 ÷ 0.08 = **125 leads**. At A$60 a lead that is **A$7,500** (A$125 a day).
- The spread is the reason for the day-7 and day-14 checkpoints.

**Gate:** if the client's agreed budget is under half of the plan's figure, say so before any ad runs, and write it in the scope. Running a budget that can't reach 10 is 60 days of unpaid work for us and wasted spend for them.

### 3.2 The pipeline

| # | Stage | Done when | Time box | Owner |
|---|---|---|---|---|
| F0 | Go-live | Every box in founding-offer-system §6.6 ticked; day 1 written down | Before any ad runs | Basem |
| F1 | Lead arrives | Instant Form lead or DM received; instant reply sent; the installer is notified | Instant | System (PR #112 when its flags are on) |
| F2 | First contact | The installer calls or texts every lead that **didn't** book from the completion screen | Same business day in business hours; first thing next morning otherwise | Installer (we check daily) |
| F3 | Booking | Cal.com booking made with the `utm_*` tags; Cal.com's own 24-hour and 2-hour reminder workflows on (email only; SMS stays off until Basem approves SMS to homeowners) | 2 calls: day 0 and day 1. Third attempt day 3 | Installer |
| F4 | Counted | Worker classifies it (founding-offer-system §7) | Automatic; exclusions by hand within 2 days | System, Basem |
| F5 | Visit held (information only) | The installer tells us whether the visit happened | Visit date + 1 day | Installer |
| F6 | Day-60 close | founding-offer-system §6.7 done; if 10 or more are counted, the client moves to the package agreed under Terms 20(e) (sections 4 to 6) | Day 61 | Basem |

F5 is **not** a counting condition. Terms clause 20(b) counts a booking once it is made and not cancelled by the homeowner, and a no-show still counts (owner's choice: "booked"). F5 only tells us about lead quality.

F2 is the step the original flow lacked. At present only homeowners who press "Book your quote visit" reach Cal.com, and every other form lead depends on the installer phoning them. Agree who answers leads at the first meeting and write it in the scope.

**What is built for F1 to F4: PR #112 (WS6, draft, every flag off).** It adds:
- a signed Meta webhook at `/api/founding-meta`, which maps `page_id` to the client;
- an instant reply to the lead by email;
- a "booked" event sent back to Meta through the Conversions API;
- the funnel numbers on `/count/<token>`.

Its privacy design stores only `leadgen_id` and timestamps. Contact details are fetched from Meta when needed and then dropped. The flow is described in `docs/delivery/founding-offer-system.md`, with PR #113's corrections to §2, §3.3 and §3.7. Link to those; don't duplicate them here.

**Reminders:** Cal.com Free runs the timed 24-hour and 2-hour workflows. Email uses the default text. SMS to homeowners stays off until Basem approves it (it would use credits the client buys). No Worker reminder is planned (PR #113).

**Proposed, owner-gated, not the plan:**
- SMS follow-ups to leads who haven't booked, at 1 hour, 24 hours and 72 hours.
- A daily ad-spend pull, so cost per booking shows on the count page.

Texting homeowners, or keeping their details, needs owner-approved Terms and Privacy changes first: Terms 20(j) and 20(k), the Founding Offer privacy bullet, the processor lines and the Zoho line.

Until then, F2 is done by the installer by hand, and we check it daily against Leads Center.

### 3.3 Daily numbers (a short check, from Ads Manager and `/count/<token>`)

Spend to date · leads · cost per lead · leads not contacted within the time box · bookings · counted · days left.

**Pace line:** counted should be at least `10 × days elapsed ÷ 60`, rounded down, from day 14 on.

### 3.4 Checkpoints and what to change

| Day | On pace looks like | If behind, change this first (one change at a time, then 3 to 4 days of data) |
|---|---|---|
| 3 | Ads delivering; at least 1 lead; the installer got the notification; a test lead booked end to end | Fix delivery: Meta approval, payment method, form, notification email |
| 7 | Cost per lead within 1.5× of the 3.1 plan | Creative first (new hook, new video), then audience, then the form (Higher Intent on or off) |
| 14 | 2 or more counted, or 15% or more of leads booking | The booking step: completion-screen wording, F2 speed, Cal.com page (fewer questions, more times) |
| 30 | 5 counted | Talk to the client in writing: budget, service area or offer. Any change to the scope is agreed in writing (Terms 20(a)) |
| 45 | 7 or 8 counted | Re-contact every non-booked lead from the 60 days (installer), and consider moving budget to the best ad |
| 60 | 10 | Close (F6) |

Record every change and its date in the tracker, so the next Founding Offer client starts from what worked.

## 4. Booked (monthly, month to month)

Scope, price and wording come from `src/lib/plans.ts` and the signed scope, never from this file. Where this file and the pivot brief (`docs/plans/2026-12-lead-offer-pivot.md` §2.2) differ on what a package includes, the brief wins until `plans.ts` is updated. The free 10-visit trial runs at this service level, so a client arrives here from F6 with the set-up already built.

### 4.1 What is included

- Meta ads (Facebook and Instagram) for 1 trade and 1 service area, in the client's own ad account. The client pays Meta directly.
- 2 new ads a month.
- The client's own Meta page, Instant Form and booking calendar, written into the terms as the client's.
- An instant email reply with a booking link.
- Cal.com reminders before each visit. Email only, until Basem approves SMS to homeowners.
- A live count page of booked visits.
- A monthly 1-page report: spend, leads, booked visits, cost per booked visit.
- Month to month, with no setup fee and no fee per kW, lead or visit. Basem directly.

Not in Booked: retargeting, review requests, no-show rebooking, the daily call list, Google Ads, video, old-quote follow-up and past-customer offers. Those start at Booked Plus or Booked Ultra.

### 4.2 What the client provides

| Input | Why | Where it is recorded |
|---|---|---|
| Signed scope naming the package, the agreed price, the trade, the service area and the monthly ad budget | Terms clause 20(a), 20(e); a budget under the 3.1 figure is said so in writing | Scope |
| Who answers leads that don't book, and their phone number for the notification | F2 | Scope |
| Partner or user access to their Meta Business account, ad account, page, Instagram account, calendar and booking tool, by invitation | Terms 20(j). They can remove it at any time | Onboarding checklist |
| Written approval of each new ad's wording and image before it runs | Terms clause 3 | Job notes |
| Written consent to one labelled test lead a month | The monthly test below | Job notes |
| The answer to "did the visit happen" for each booking | F5. Lead quality only | Count page notes |

### 4.3 The pipeline

| # | Stage | Entry | Done when | Time box | Owner | Record |
|---|---|---|---|---|---|---|
| B0 | Move to the package | F6 done: the 10th visit counted and the count emailed | Written scope shows the package, the agreed price and the budget; first payment arranged as Terms 20(f) says | Before the first payment is due | Basem | Package, date |
| B1 | Baseline month | B0 | The trial's final numbers are saved as the baseline: spend, leads, booked visits, cost per booked visit | Day 61 | Basem | The four numbers |
| B2 | Monthly cycle | B1 | Every line of 4.4 done or marked "client approval pending" with the date asked | Each calendar month | Basem; installer for F2, F3, F5 | Stage dates, hours |
| B3 | Monthly report | End of month | 1-page report sent after the claims check passes | 3rd business day of the next month | Basem | Date sent |
| B4 | Cancel | Client emails to cancel | Effective at the end of the month paid for (Terms clause 6, WS3 to update for these packages); our access removed; ad account, page, calendar and data stay the client's | End of the paid month | Basem | Date, access removed |

### 4.4 The monthly cycle

| Week | Work |
|---|---|
| Daily | The F2 check and the 3.3 numbers, from Ads Manager and `/count/<token>`. Counts only: no homeowner details are copied out. |
| 1 | Reconcile leads (Leads Center count), bookings (Cal.com) and the count page. Run the enquiry path check below. Send last month's report. |
| 2 | Draft 2 new ads. The client approves each in writing. Load them in the client's account. |
| 3 | Review ad results against the 3.4 checkpoints. One change at a time, then 3 to 4 days of data. Any change to budget, area or trade is agreed in writing first (Terms 20(a)). |
| 4 | Pull the four report numbers, draft the report, run `findBannedClaims`, collect the F5 answers as counts. |

**Enquiry path check (monthly, on a phone).** Folded in from the retired Stop the Leaks and Local Growth checklists.
1. Submit one labelled test lead through the Instant Form (write "TEST" in the name field). With the client's written consent on file, as in 4.2.
2. Confirm the instant reply arrived, the booking link opens and books, the reminder is scheduled, and the client's notification email arrived. Log the time of each against the lead time.
3. On the pages the ads or replies link to, check that tap-to-call dials and the quote or booking button shows without scrolling. If it doesn't, draft the fix and get the client's written OK before changing their site.
4. Delete the test booking. Write the result and date in the tracker.

### 4.5 Checks

- The count page matches Cal.com for the month, or the difference is explained.
- No test data left in the count.
- Every number in the report has a source and a date. Spend is read from the client's own ad account.
- `findBannedClaims` returns 0 hits on the report text and on each new ad.
- No SMS went to a homeowner from us.

### 4.6 What is manual

All of the monthly cycle is manual today. The repo and Worker do the instant reply, the booked event and the count page once PR #112's flags are on for the client. Ads Manager, Leads Center and Cal.com work is done by hand, inside the client's accounts.

### 4.7 Owner gates

- PR #112 flags on for the client (WS6, then Basem).
- Terms clause 20 and the package terms updated and live (WS3, Basem).
- Any SMS to homeowners, including Cal.com SMS reminders.
- Any change to the package's scope or price.
- The first 5 clients: D1 live and the stage table built (pivot §4).

**Metrics, by client, monthly:** spend, leads, cost per lead, booked visits, cost per booked visit, share of leads contacted in time, hours against the estimate. None is promised to the client.

## 5. Booked Plus (monthly, month to month)

Everything in Booked (section 4), plus the items below. This is the package that carries the "Recommended" badge on the site.

### 5.1 What is included beyond Booked

- Retargeting of people who opened the form or visited the client's site.
- Up to 3 trades or areas, each as its own campaign.
- 4 new ads a month, tested weekly. For HVAC, ready-made hot-day ads, switched on by hand when a hot day is forecast (`hot-day-hvac-ads.md`).
- Every no-show gets a rebooking email (`no-show-rebooking.md`).
- Leads who don't book go on a daily call list, with a script, for the installer to phone (`non-booker-call-list.md`).
- A review request after each install.
- A weekly numbers email and a monthly call.

### 5.2 What the client provides beyond Booked

| Input | Why |
|---|---|
| The extra trades or areas, each named in the scope with its own budget | One campaign each |
| For HVAC: the hot-day threshold, the season dates, the budget cap and capacity, in writing | `hot-day-hvac-ads.md` |
| Written approval of the rebooking email wording, and a way to send it from their own system | `no-show-rebooking.md` |
| Who phones the non-bookers, and a saved view or filter in their own Leads Center or CRM | `non-booker-call-list.md` |
| User access to the tool that sends review requests, and the review link | Review requests |
| Meta pixel on their site if retargeting site visitors is wanted; they approve the site change | Retargeting |

### 5.3 The pipeline

Stages B0 to B4 run as in section 4, with the Plus work added to the monthly cycle.

| # | Stage | Entry | Done when | Time box | Owner | Record |
|---|---|---|---|---|---|---|
| P0 | Upgrade or start | B0 for Plus, or a Booked client asks to move up | Written scope lists the extra trades and areas, budgets and every item in 5.2 | Before the work starts | Basem | Scope date |
| P1 | Retargeting live | P0 | Audiences built inside Meta from form opens, and from site visits if the pixel is on; one retargeting ad approved in writing and running | 5 business days from P0 | Basem | Audience names (no people), date |
| P2 | Extra campaigns | P0 | One campaign per extra trade or area, each with a lead path tested end to end (4.4 test lead) | 5 business days from P0 | Basem | Campaign list |
| P3 | No-show rebooking live | P0 | Process and approved wording in place (`no-show-rebooking.md` stages N0 to N3) | Before the first booked visit under the package | Basem, installer | Approval date |
| P4 | Call list live | P0 | Saved view in the client's tool, script approved, first daily check done (`non-booker-call-list.md` C0 to C3) | Before the first lead under the package | Basem, installer | Approval date |
| P5 | Review requests live | P0 | Request message approved in writing and set up in the client's tool to go after each finished install, from the client | 5 business days from P0 | Basem | Approval date |
| P6 | Hot-day ads ready (HVAC only) | P0, trade is HVAC | `hot-day-hvac-ads.md` stages H0 to H3 done; the ad set is paused | Before the agreed season starts | Basem | Approval date, cap |
| P7 | Monthly cycle | P1 to P5 | Every line of 5.4 done | Each calendar month | Basem; installer for calls and visits | Stage dates, hours |

### 5.4 The monthly cycle, added to Booked's

| When | Added work |
|---|---|
| Weekly (Monday) | Weekly numbers email: spend, leads, booked visits, cost per booked visit for the week, from the client's own account and the count page. Totals only. Review the week's ad test and set the next test. |
| Daily | The call list check (`non-booker-call-list.md`) and, in the agreed season, the hot-day forecast check (`hot-day-hvac-ads.md`). |
| Week 2 | 4 new ads in place of 2, and the no-show list check: every no-show from last week has had its rebooking email. |
| Week 4 | Monthly call with Basem. Review requests: count sent against finished installs, read from the client's tool. |

**Review requests (folded in from the retired Local Growth checklist, item 4).** Every finished job gets one, from the client's system, in the client's name. No incentive and no gating. Use the client's job software where it has a native review request: ServiceM8's Customer Feedback can send by email or SMS, so set it to email. Other tools are in `job-software-triggers.md`. Review replies and Google Business Profile updates are not part of this package.

### 5.5 Checks

Booked's checks, plus:
- Every no-show has a rebooking email in the client's sent items, or a logged reason.
- The call list was checked each business day, with the counts logged.
- Every hot-day switch-on and switch-off is in the log with the forecast it was based on, and spend stayed under the cap.
- Review requests sent equal finished installs, or the gap is logged.
- `findBannedClaims` returns 0 hits on every new ad, email and script.

### 5.6 What is manual

Everything above. The one thing a tool might later do is the hot-day forecast check; it stays a person's check until Basem approves any automation.

### 5.7 Owner gates

Booked's, plus:
- The wording list under "Owner and WS3 to approve" in section 7.
- Each client's hot-day budget cap, in writing from the client.
- Any SMS to homeowners, including for no-shows and the call list.
- Selling hot-day ads, the rebooking email and the call list only once their process files here are approved by Basem.

**Metrics, by client, monthly:** Booked's, plus no-shows and rebooking emails sent, rebookings made, leads on the call list and leads reached, review requests sent, hot-day days switched on and spend on them. None is promised.

## 6. Booked Ultra (monthly, month to month)

Everything in Booked Plus (section 5), plus the items below. The pivot brief estimates 20 to 28 hours a month for this package. That is not yet measured: log real hours from the first client.

### 6.1 What is included beyond Booked Plus

- Google search ads, in the client's own Google Ads account (`google-ads-setup.md`).
- Every trade and area in the scope.
- 6 or more new ads a month.
- 1 short video ad a month, cut from the client's own job footage (`video-ad.md`).
- 1 landing page a month.
- Old quotes chased at 14, 30 and 60 days (`old-quote-chase.md`).
- Battery re-quotes before 1 March and 1 April 2027 (`rebate-requote-sprint.md`; dates unconfirmed).
- Offers to past customers who agreed to hear from the client.
- Every lead source (SolarQuotes, hipages, website, phone) gets the same first reply.
- Cost per job won, by lead source.
- Fortnightly calls with Basem.

### 6.2 What the client provides beyond Booked Plus

| Input | Why |
|---|---|
| A Google Ads account in their own name and on their own card, with access by invitation | `google-ads-setup.md` |
| Footage, and written consent from everyone shown | `video-ad.md` |
| User access to their job software or CRM, with a lead-source tag on every new job from a fixed list | `old-quote-chase.md`, lead sources, cost per job won |
| When a quote counts as won or lost | Follow-up stops on either |
| Access to each lead source they want covered, as each allows | One first reply per source |
| Their invoices for paid lead sources | Cost per job won |
| A consent field or tag on each customer who agreed to hear from them | Past-customer offers |
| The facts for each landing page: suburbs, real jobs, licences | The monthly page |

### 6.3 The pipeline

Stages B0 to B4 and P0 to P7 run as in sections 4 and 5, with the Ultra work added.

| # | Stage | Entry | Done when | Time box | Owner | Record |
|---|---|---|---|---|---|---|
| U0 | Upgrade or start | B0 for Ultra, or a Plus client asks to move up | Written scope lists every trade, area, lead source and item in 6.2 | Before the work starts | Basem | Scope date |
| U1 | Lead sources mapped | U0 | Each source lists where its enquiries land and who replies; each gets one first reply, by email, approved in writing; tags set as in `job-software-triggers.md`; a labelled test through each source the client can safely test | 7 days from U0 | Basem | Source list, test results |
| U2 | Google Ads live | U0 | `google-ads-setup.md` stages G0 to G4 done | 10 business days from U0, longer if Google verification or billing holds it | Basem, client | Dates, held items |
| U3 | Old quotes chase live | U1 | `old-quote-chase.md` stages Q0 to Q3 done | 10 business days from U1 | Basem | Approval date |
| U4 | Past-customer offers | U1 | Consent-only list inside the client's system; one approved message a month; sent by the client's system, email only | Each month, after approval | Basem; client sends | Counts |
| U5 | Battery re-quotes | Dates confirmed (see `rebate-requote-sprint.md`) | Each open battery quote flagged, with an approved message or a logged decision | Before each confirmed date | Basem; client sends | Counts |
| U6 | Monthly video and landing page | U0 | `video-ad.md` V0 to V4 for the month; the landing page approved and live | Each calendar month | Basem; client supplies footage | Dates, URLs |
| U7 | Monthly cycle | U1 to U3 | Every line of 6.4 done | Each calendar month | Basem | Stage dates, hours |

### 6.4 The monthly cycle, added to Plus's

| When | Added work |
|---|---|
| Weekly | Google Ads check (`google-ads-setup.md` weekly check). Stalled-quote sweep for the 14, 30 and 60 day steps (`old-quote-chase.md`). |
| Week 1 | Routing check per lead source: each source landed, tagged and got its first reply. Directory check below. |
| Week 2 | 6 or more new ads. The month's video ad cut and sent for approval. Past-customer message drafted for approval. |
| Week 3 | The month's landing page drafted, approved, live. Quote-page check below. |
| Week 4 | Report led by cost per job won, by lead source (`monthly-report.md`, section 1). Fortnightly calls in weeks 2 and 4. |

**Directory check (folded in from the retired Full Pipeline checklist, item 8).** Where leads come from a directory the client is on (SolarQuotes, hipages and others), check each listing shows the same business name, phone and website as the client's own site. Fix mismatches the client can edit by sending exact steps; log the rest as waiting.

**Quote-page check (folded in from the retired Full Pipeline checklist, item 10).** On the month's landing page and the client's main quote page: one change a month (form length, button text, trust details or page speed), approved in writing, logged with the date, and a before and after count of form submissions from the client's own records. Say plainly when the numbers are too small to tell.

### 6.5 Checks

Plus's checks, plus:
- Every lead source got the same first reply, tested this month.
- Google Ads conversions match booked visits in the count page, or the difference is explained.
- Every old quote at day 14, 30 or 60 got its step, or a logged reason.
- Past-customer messages went only to people with express consent on file (owner decision D5, 15 Dec 2026).
- The video has consent on file for everyone shown, and written approval from the client before it ran.
- `findBannedClaims` returns 0 hits on every ad, video caption, landing page and message.

### 6.6 What is manual

Everything, including Google Ads set-up and the weekly check (marked Manual in `google-ads-setup.md`), the video cut, the landing page and the follow-up.

### 6.7 Owner gates

Plus's, plus:
- Google Ads: Terms and Privacy wording that covers Google, before it is sold (WS3).
- The video ad and its consent form (WS3 and Basem).
- Battery re-quote dates confirmed on the DCCEEW or Clean Energy Regulator site. Until then no message is drafted and the item is not sold as dated.
- Past-customer offers: the consent rule stays express consent only.
- Any SMS to homeowners.
- The package price and the hours estimate, revisited after 3 to 5 clients' measured hours.

**Metrics, by client, monthly:** Plus's, plus Google spend and booked visits from Google, cost per job won by lead source, quotes reaching each follow-up step and quotes whose status changed after, days quotes stay open against the baseline, hours against the estimate. None is promised.

## 7. Owner and WS3 to approve

Nothing below is sold, drafted for a client or switched on until the owner (Basem) or WS3 has cleared it. Detail is in each process file.

| Item | Who | Where |
|---|---|---|
| Terms clause 20 and the package terms: 5 places, all trades, move to a package, month to month | WS3, Basem | pivot §4 |
| Terms and Privacy wording for Google Ads, ads made from client footage, retargeting audiences and the Meta pixel (clause 20 names Meta ads only) | WS3 | `google-ads-setup.md`, `video-ad.md`, §5.2 |
| Whether a no-show rebooking email is a commercial electronic message under the Spam Act, what it needs, and the draft wording | WS3, Basem | `no-show-rebooking.md` |
| Reading of Terms 20(b) for no-show rebookings (a repeat booking isn't counted again) | WS3 | `no-show-rebooking.md` |
| Phoning a lead who submitted a form: Do Not Call Register position, the consent line on the form, the call script | WS3, Basem | `non-booker-call-list.md` |
| Reading counts on screen in a client's Leads Center, with no export, against Terms 20(j) and Privacy | WS3 | `non-booker-call-list.md` |
| The consent basis for old-quote follow-up and the standard three messages | WS3, Basem | `old-quote-chase.md` |
| The consent form for people shown in video footage | WS3, Basem | `video-ad.md` |
| The hot-day ad template, the threshold and cap agreement and the switch-on email wording | Basem, WS3 | `hot-day-hvac-ads.md` |
| Google conversion import by click ID or hashed details: allowed or not | Basem, WS3 | `google-ads-setup.md` |
| Battery re-quote dates confirmed on the DCCEEW or Clean Energy Regulator site, and the consent basis | Basem, WS3 | `rebate-requote-sprint.md` |
| SMS to homeowners, including Cal.com SMS reminders | Basem | pivot §2.2 notes |
| Direct sign-up to a package without the 10-visit trial: not covered by the pivot brief | Basem | §4 |
| Prices, and the hours estimates, after 3 to 5 clients' measured hours | Basem | pivot §2.2 notes |

## 8. Improving the process

**Weekly (about half an hour, Monday):**
1. For each live client, compare each stage's date against its time box.
2. Every miss, failed "done when" or client complaint becomes one line in the process log: date · service · stage · what happened · cause (missing input, tool, unclear step, our error, client delay) · fix · PR link.
3. Fix the cause in the checklist file, not just for this client. If the fix changes a public promise, a price or the Terms, it goes to the owner first.

**Monthly:**
- Hours per stage against the estimate. Update the estimates in the strategy doc §6 after two clients.
- Time boxes missed 2 months running get re-planned or re-priced, not quietly stretched.

**Process log:** keep it in the private tracker (it can name clients). Copy only anonymised lessons into this repo.

## 9. Where the runs are tracked

The production CRM is Cloudflare D1 (owner, Dec 2026). The switch is waiting on the owner's migrate, import and `CRM_BACKEND=d1` steps (`docs/hosting/d1-plan.md`). So:

- **Founding Offer:** counts and funnel numbers are already in D1 (`/count/<token>`, `founding.*` agent tools).
- **Other stages, until the switch:** a private markdown or spreadsheet run sheet per client, outside this public repo. One row per stage: stage id (S1…F6, B0…B4, P0…P7, U0…U7), due date, done date, hours, blocker and a link to the evidence. Don't add a new Airtable table; that works against the D1 switch.
- **After the switch:** a D1 stage table with the same fields, read through the agent API. It needs a migration and an owner OK.

Tool options are compared in `docs/research/2026-12-delivery-tools.md`.
