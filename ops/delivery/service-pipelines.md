# Service pipelines: the process each service follows

> **16 Dec 2026, business change:** the owner is dropping the leak-fix plans and moving to booked quote visits with three monthly packages (`docs/plans/2026-12-lead-offer-pivot.md`). Sections 2, 3, 6 and 7 still apply. Sections 4 and 5 are retired once WS6 rewrites them for the new packages.

Written 16 Dec 2026. This is the map. The step-by-step checklists it points to stay where they are:

| Service | Checklist (how to do each item) | Plan id |
|---|---|---|
| Sale: Scorecard to signed scope | `ops/onboarding/`, `docs/retainer-scope-template.md` | |
| Founding Offer (10 booked quote visits in 60 days) | `docs/delivery/founding-offer-system.md`, `ops/onboarding/founding-offer/` | |
| Stop the Leaks | `ops/delivery/enquiry-fix.md` | `overhaul` |
| Local Growth | `ops/delivery/local-growth.md` | `capture` |
| Full Pipeline | `ops/delivery/multi-crew.md` | `pipeline` |

If this file and `src/lib/plans.ts` or the Terms disagree, `plans.ts` and the Terms win: fix this file.

**Targets here are internal.** They are how we run the work. They are not promises to a client and never go on the site, in an ad or in an email. The only promises are the approved sentences in `src/lib/claims.ts`.

**This repository is public.** No client names, customer data or results go in it. Each client's run (stage dates, hours, numbers) lives in the private tracker (section 7).

## 1. How every pipeline is written

Each service is a list of stages. Each stage has:

- **Entry:** what must be true before it starts.
- **Work:** the checklist section that says how.
- **Done when:** a yes/no test.
- **Time box:** the internal target.
- **Record:** what gets written in the tracker.

A stage that misses its time box, or a "done when" that fails, is a **process issue**. It goes in the log (section 6). The fix goes into the checklist as a PR, so the next client gets the better version.

## 2. Sale: Scorecard to signed scope

| # | Stage | Entry | Done when | Time box | Record |
|---|---|---|---|---|---|
| S1 | Scorecard request | Form submitted or Instant Form lead | Request logged in the CRM with its source (organic, email, Meta, referral) | Same day | Source, date |
| S2 | Scorecard checked and sent | S1 | Basem has read it; emailed | 2 business days | Date sent, top 3 fixes found |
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
| F2 | First contact | The installer calls or texts every lead that **didn't** book from the completion screen | 15 minutes in business hours; first thing next morning otherwise | Installer (we check daily) |
| F3 | Booking | Cal.com booking made with the `utm_*` tags; Cal.com's own 24-hour and 2-hour reminder workflows on (email default; SMS only on credits the client buys) | 2 calls: day 0 and day 1. Third attempt day 3 | Installer |
| F4 | Counted | Worker classifies it (founding-offer-system §7) | Automatic; exclusions by hand within 2 days | System, Basem |
| F5 | Visit held (information only) | The installer tells us whether the visit happened | Visit date + 1 day | Installer |
| F6 | Day-60 close | founding-offer-system §6.7 done | Day 61 | Basem |

F5 is **not** a counting condition. Terms clause 20(b) counts a booking once it is made and not cancelled by the homeowner, and a no-show still counts (owner's choice: "booked"). F5 only tells us about lead quality.

F2 is the step the original flow lacked. Today only homeowners who press "Book your quote visit" reach Cal.com, and every other form lead depends on the installer phoning them. Agree who answers leads at the first meeting and write it in the scope.

**What is built for F1 to F4: PR #112 (WS6, draft, every flag off).** It adds:
- a signed Meta webhook at `/api/founding-meta`, which maps `page_id` to the client;
- an instant reply to the lead by email;
- a "booked" event sent back to Meta through the Conversions API;
- the funnel numbers on `/count/<token>`.

Its privacy design stores only `leadgen_id` and timestamps. Contact details are fetched from Meta when needed and then dropped. The flow is described in `docs/delivery/founding-offer-system.md`, with PR #113's corrections to §2, §3.3 and §3.7. Link to those; don't duplicate them here.

**Reminders:** Cal.com Free runs the timed 24-hour and 2-hour workflows. Email uses the default text; SMS uses credits the client buys. No Worker reminder is planned (PR #113).

**Proposed, owner-gated, not the plan:**
- SMS follow-ups to leads who haven't booked, at 1 hour, 24 hours and 72 hours.
- A daily ad-spend pull, so cost per booking shows on the count page.

Texting homeowners, or keeping their details, needs owner-approved Terms and Privacy changes first: Terms 20(j) and 20(k), the Founding Offer privacy bullet, the processor lines and the Zoho line.

Until then, F2 is done by the installer by hand, and we check it daily against Leads Center.

### 3.3 Daily numbers (5 minutes, from Ads Manager and `/count/<token>`)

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

## 4. Stop the Leaks (7 days from scope sign-off)

Promise: `ENQUIRY_FIX_GUARANTEE`. Item numbers are `ops/delivery/enquiry-fix.md` sections.

| # | Day | Stage | Done when | Record |
|---|---|---|---|---|
| L0 | 0 | Access in | Website, Google Business Profile, phone, job software invites accepted | Date each arrived. Missing access stops the clock only as the scope says |
| L1 | 1 | Baseline | Consented test enquiry (form and call) timed; last 90 days of E1 to E5 pulled where access allows | Reply time before; E1 to E5 counts |
| L2 | 1–2 | Text-back (item 1) | Live on the client's account; tested from a mobile, a landline and a withheld number | Tool, test results |
| L3 | 2–3 | Enquiry path (items 2–3) | Tap-to-call and quote button above the fold on core pages; form reaches a phone someone checks | Before and after screenshots |
| L4 | 3–4 | Google profile and markup (items 4–5) | Profile checklist complete; markup matches the profile | Checklist |
| L5 | 5 | Review link and follow-up script (items 6–7) | Both handed over and approved in writing | Approval date |
| L6 | 6–7 | 90-day list and second test (item 8) | Written list delivered; second test timed | Reply time after |
| L7 | 7 | Handover | Handover section done; Local Growth offered, credit line (`OVERHAUL_CREDIT_LINE`) stated | Hours spent; credit deadline date |

**Metrics:** on time (yes/no), hours, reply time before and after, Stop the Leaks → monthly plan conversion within 14 days.

## 5. Local Growth and Full Pipeline (monthly)

Promise: `MONTHLY_GUARANTEE` and `MONTHLY_DELIVERY_LINE`. Item numbers are `ops/delivery/local-growth.md` (LG) and `ops/delivery/multi-crew.md` (FP) sections.

### 5.1 Month 0: set-up (within 7 days of scope sign-off)

| Stage | Done when |
|---|---|
| Access | Job software, Google profile, website and text-back invites accepted |
| Baseline | 90 days of E1 to E5 by lead source, the strategy doc §3.0 funnel |
| Triggers | Quote follow-up and review requests wired (`ops/delivery/job-software-triggers.md`): ServiceM8 by webhook; Simpro and AroFlo by arrangement; Tradify by its own reminders |
| Consent | Consent for the monthly test enquiry in writing; past-customer list limited to express consent (`CONSENT_LINE`) |
| FP only | Every lead source mapped to one first reply and to E1 in the job software (FP §1) |

### 5.2 The monthly cycle

| Week | Local Growth | Full Pipeline adds |
|---|---|---|
| 1 | Pull E1 to E5; check text-back and triggers fired (LG §1–2); run the test enquiry (LG §3) | Routing check per lead source (FP §1); stalled-quote sweep at 14, 30 and 60 days (FP §2) |
| 2 | Four Google profile updates drafted and approved (LG §5); review replies drafted (LG §4); past-customer list and one message drafted for approval (LG §6a) | Rebate re-quote messages while the dated sprint runs (FP §3, `rebate-requote-sprint.md`); fortnightly call 1 (FP §6) |
| 3 | One local page drafted, approved, published (LG background); visibility check | 3 to 4 pages (FP §7); directory details (FP §8); suburb tracking (FP §9) |
| 4 | Report led by cost per job won (LG §6, `monthly-report.md`); review call (LG §7); next month's action list | Fortnightly call 2 or a video update (FP §5–6) |

**Done when, each month:** every scope line delivered or marked "client approval pending" with the date asked. The report is sent. Hours are logged.

**Metrics, by client, monthly:**
- E4→E5 rate and days quotes stay open, against the baseline.
- Reviews per install.
- Test-enquiry reply time.
- Cost per job won, by source.
- Hours spent against the estimate (strategy doc §6).
- For Full Pipeline also: E1→E3 share and days, and stalled quotes revived.

None of these is promised to the client (`NO_OUTCOME_LINE`).

## 6. Improving the process

**Weekly (30 minutes, Monday):**
1. For each live client, compare each stage's date against its time box.
2. Every miss, failed "done when" or client complaint becomes one line in the process log: date · service · stage · what happened · cause (missing input, tool, unclear step, our error, client delay) · fix · PR link.
3. Fix the cause in the checklist file, not just for this client. If the fix changes a public promise, a price or the Terms, it goes to the owner first.

**Monthly:**
- Hours per stage against the estimate. Update the estimates in the strategy doc §6 after two clients.
- Time boxes missed 2 months running get re-planned or re-priced, not quietly stretched.

**Process log:** keep it in the private tracker (it can name clients). Copy only anonymised lessons into this repo.

## 7. Where the runs are tracked

The production CRM is Cloudflare D1 (owner, Dec 2026). The switch is waiting on the owner's migrate, import and `CRM_BACKEND=d1` steps (`docs/hosting/d1-plan.md`). So:

- **Founding Offer:** counts and funnel numbers are already in D1 (`/count/<token>`, `founding.*` agent tools).
- **Other stages, until the switch:** a private markdown or spreadsheet run sheet per client, outside this public repo. One row per stage: stage id (S1…F6…L7), due date, done date, hours, blocker and a link to the evidence. Don't add a new Airtable table; that works against the D1 switch.
- **After the switch:** a D1 stage table with the same fields, read through the agent API. It needs a migration and an owner OK.

Tool options are compared in `docs/research/2026-12-delivery-tools.md`.
