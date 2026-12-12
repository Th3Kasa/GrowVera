# WS2 build steps: Offer, pricing and Scorecard v2

Written 12 Dec 2026 by the WS2 session. Brief: `ws2-offer-scorecard.md`. Each step is one Haiku `builder`; a fresh `checker` grades it against "Done when". Never two builders on one file at once.

Copy below went through the `growvera-copy` overlay (its base `copywriting` and `humanizer` skills are not installed in this environment, so the overlay's voice, proof and claims rules were applied directly). Builders paste the strings exactly. Any string marked `[R]` depends on research (`docs/research/2026-12-ws2-*.md`) and lives in one constant so it can be corrected in one place.

## Approved copy (exact strings)

Plan names (ids never change; `slug` is the public `?plan=` value):

| id | name | short | slug | price |
|---|---|---|---|---|
| free | Enquiry & Visibility Scorecard (from `SCORECARD_NAME`) | Scorecard | — | A$0 |
| overhaul | Stop the Leaks | Enquiry Fix | stop-the-leaks | A$990 one-off |
| capture | Never Miss a Job | Local Growth | never-miss-a-job | A$1,350 a month, 3-month minimum |
| pipeline | Pipeline | Multi-Crew | pipeline | A$2,450 a month, 3-month minimum |

Sentences (claims allowlist, full sentences only):

- `ENQUIRY_FIX_GUARANTEE`: "Delivery guarantee: the agreed work list is delivered within 7 days of scope sign-off, on time or we refund the late part."
- `MONTHLY_GUARANTEE`: "Delivery guarantee: if we miss the agreed scope in month 1, you can leave at the end of that month, with no minimum term and no exit fee."
- `SCORECARD_TURNAROUND_LINE`: "Your Scorecard is emailed within 2 business days: one page, a short screen recording and a link to book a call."
- `NO_OUTCOME_LINE` (unchanged, already allowed).

Other lines:

- `GST_LINE`: "GrowVera isn't registered for GST, so the price shown is what you pay."
- `CANCEL_LINE`: "After the minimum term, a cancellation takes effect at the end of the month you have paid for."
- `TOOLS_LINE` [R]: "Tools in your name, paid by you to the provider: missed-call text-back is about A$49 a month. Your website, Business Profile, review links and tools stay yours."
- `DOLLAR_EXAMPLE_LINE`: "An example, not a promise: one extra A$15,000 battery job at an assumed 30% gross margin is A$4,500, about three months of Never Miss a Job."
- `BACKGROUND_LINE`: "Included in the background: local pages, Business Profile posts and search and AI visibility checks."

Work lists:

Stop the Leaks (A$990):
1. "Missed-call text-back set up on a tool in your name" [R]
2. "Tap-to-call and a quote button above the fold on your core pages"
3. "Your enquiry form tested end to end, so every enquiry reaches a phone you check"
4. "Google Business Profile clean-up and a suspension-risk check, with a reinstatement playbook"
5. "Your business details and services tagged so Google can read them"
6. "A review link in your name, ready to send after each install"
7. "A written 90-day priority action list"

Never Miss a Job (A$1,350 a month):
1. "Missed-call text-back kept running on a tool in your name"
2. "Quote follow-up and review requests triggered from your job software" [R: software list]
3. "A monthly response test, with your consent: one labelled test enquiry and how fast it was answered"
4. "Google review requests after each install, with reply drafts"
5. "Four Google Business Profile updates a month"
6. "A monthly report that leads with cost per job won, by lead source"
7. `A monthly review call with Basem`
Background: "One local service or suburb page a month", "A monthly search and AI visibility check across your core region".

Pipeline (A$2,450 a month):
1. "Everything in Never Miss a Job"
2. "Enquiry capture and routing across every lead source: SolarQuotes, hipages, Google and Meta ads, web forms and phone"
3. "Follow-up on stalled and old quotes at 14, 30 and 60 days"
4. "A rebate re-quote message for every open battery quote before the 1 March and 1 April 2027 changes" [R]
5. "Past-customer reactivation, only to customers who have agreed to hear from you"
6. "Short video updates in place of some fortnightly calls"
7. `Fortnightly review calls and priority access to Basem`
Background: "Three to four new pages a month for suburbs, system brands and comparisons", "The same name, address and phone on every directory", "Tracking where you show in Google and AI answers, suburb by suburb".

Scorecard v2 form (step 2):
- Group legend "Your numbers (optional)"; help "Used only to price what your Scorecard finds. Leave any blank."
- Fields: "Average job value (A$)", "New leads a month", "Spend on bought leads a month (A$)", "Jobs won a month from bought leads", solar only: "Open battery quotes due to install after 1 March 2027".
- Tick-box label `RESPONSE_TEST_LABEL`: "Test how fast we reply. GrowVera may send one test enquiry through our website form, clearly labelled as a test, at a random time in the next 7 days, and record how long a reply takes. You will never get a call. By ticking, you confirm you are authorised to agree to this for the business."
- `RESPONSE_TEST_MESSAGE` (sent by Basem): "This is the GrowVera response test you asked for on {date}. It is not a real job. Please reply as you would to a customer, so we can add your reply time to your Scorecard."
- /audit privacy line: "We use your details only to prepare your Scorecard and reply to you. See our Privacy Policy."

## Steps

### S1. Claims allowlist for approved sentences
- Files: `src/lib/claims.ts`, `scripts/claims-check.ts`
- Do: export `APPROVED_SENTENCES` (the three sentences above, as named exported constants) in `claims.ts`; in `findBannedClaims` strip each exact sentence (escaped, whitespace-tolerant) before the banned rules run. No regex loosening. In `claims-check.ts` add tests: each approved sentence passes; each with one word changed ("within 5 days", "we refund in full", "guarantee more enquiries", "within 2 business days" alone) still fails.
- Done when: `npm run seo:check` passes; `grep -n "APPROVED_SENTENCES" src/lib/claims.ts` shows the list; the negative tests exist and pass.

### S2. Ladder data: names, slugs, work lists, guarantees, founding flag
- Files: `src/lib/plans.ts`, `src/lib/tiers.ts`
- Do: add `slug`, `background`, `guarantee`, `delivery` to `PublicPlan`; names/short/slugs/work lists from the table; `GST_LINE`, `CANCEL_LINE`, `TOOLS_LINE`, `DOLLAR_EXAMPLE_LINE`, `BACKGROUND_LINE` exported; guarantees import from `claims.ts`. `planCta` emits `/book?plan=<slug>`. `planFromParam` accepts slug or legacy id → same plan. New `bookPlanNames()` returns `{slug: name, id: name}` for every paid plan. `PLAN_MATRIX` gains rows: text-back, job-software triggers, response test, cost per job won report, rebate re-quote, reactivation, delivery guarantee, cancellation; "Price" row reads "no GST". `PRICING_FAQS` add "What is the delivery guarantee?", "How do I cancel?". In `tiers.ts` add `FOUNDING_OFFER = { overhaulAmount: 495, maxClients: 5 }` and `foundingOfferEnabled(raw = process.env.FOUNDING_OFFER)` (only "1"/"true"), never rendered publicly; `OFFERS[0].name` = `SCORECARD_NAME` from `freeCheck.ts`.
- Done when: `npm run typecheck` passes; `planFromParam("stop-the-leaks")?.id === "overhaul"` and `planFromParam("overhaul")?.id === "overhaul"`; no "495" in any public page render.

### S3. Pricing page and plan cards
- Files: `src/app/pricing/page.tsx`, `src/components/PlanCards.tsx`, `scripts/pricing-check.ts`
- Do: cards show work list, background line, delivery window, guarantee sentence; `data-plan-card={plan.slug}`; "no GST added" → "no GST". Pricing page shows `GST_LINE`, `TOOLS_LINE`, `DOLLAR_EXAMPLE_LINE` (labelled example), `CANCEL_LINE`. pricing-check: CTA hrefs use slugs; JSON-LD offer prices equal visible prices; plan names/prices/guarantees identical across /pricing render, `publicLadderText()` and JSON-LD; figure gate allows the example figures; "495" absent.
- Done when: `npm run seo:check` passes.

### S4. Scorecard v2 model and stakes maths
- Files: `src/lib/qualify.ts`, `src/lib/stakes.ts`, `src/lib/freeCheck.ts`, `scripts/stakes-test.ts`
- Do: `qualify.ts`: `ScorecardNumbers` (avgJobValue, leadsPerMonth, leadSpendPerMonth, jobsWonPerMonth, openBatteryQuotes, all optional whole numbers in limits), `validateScorecardNumbers(body)`, `RESPONSE_TEST_LABEL`, `RESPONSE_TEST_MESSAGE(date)`, `responseTestConsent(body, now)` → `{ResponseTestConsent, ResponseTestConsentAt, ResponseTestConsentText, ResponseTestAt}` with `ResponseTestAt` a random time 1-7 days ahead (injectable rng), `scorecardFields()` (JSON in `ScorecardAnswers`). `stakes.ts`: `costPerJobWon(spend, jobs)` (null for 0 jobs), `scorecardLeak(numbers)` reusing `estimateStakes`. `freeCheck.ts`: `SCORECARD_NAME`, `SCORECARD_NAME_VARIANTS`, `SCORECARD_TURNAROUND_CONFIRMED = false`, `scorecardTurnaroundLine()` ("" until confirmed), wording true in both modes (Basem reads every Scorecard before it is emailed). Tests in stakes-test.
- Done when: `npm run stakes:test` and `npm run typecheck` pass.

### S5. Scorecard form v2 and the lead API
- Files: `src/components/ScorecardForm.tsx`, `src/app/api/lead/qualify/route.ts`, `src/app/api/lead/route.ts`, `scripts/lead-test.ts`, `scripts/lead-form-check.mjs`, `src/lib/clients.ts` (append fields only), `src/lib/schema.ts` (append columns only), `migrations/0013_scorecard_v2.sql`
- Do: step 2 adds the numbers group and the response-test tick-box (unticked by default); trade radios separated so extracted text reads "Solar & Battery HVAC"; qualify route validates numbers and consent, stores them (retry without the new columns if the store rejects them, alert says so), founder alert lists the numbers, the leak estimate and the scheduled test time. Lead-test cases: consent stored with timestamp and exact label text; unticked → no consent fields; bad numbers → 400; store rejects new columns → contact details still stored. Form check: tick-box present and unticked.
- Done when: `npm run lead:test`, `npm run typecheck` pass; `node scripts/lead-form-check.mjs` passes against `vite preview`.

### S6. Audit engine: priced findings, v2 sections, review queue
- Files: `pipeline/aeo/types.ts`, `pipeline/aeo/fixes.ts`, `pipeline/aeo/report.ts`, `pipeline/aeo/emails.ts`, `pipeline/aeo/deliver.ts`, `pipeline/aeo/smoke.ts`, `pipeline/aeo/CONTEXT.md`
- Do: `Fix.offer: "diy" | "enquiry-fix" | "monthly"`, set on every fix; report shows the tag on every finding, the leak-in-dollars and cost-per-job-won sections when numbers exist, the rebate-quote check when `openBatteryQuotes` is set, a Business Profile suspension-risk block (keyword-stuffed name, visible street address, from public data), and the AI check as one line under the findings. `AuditSubject.requested?` carries v2 data; `outreachSubject()` strips it (outreach mini-check = public data only). `deliver.ts`: a mini report is saved, then set to `mini_review` and Basem is alerted with the link; only `mini_approved` sends. Emails use plan names from `plans.ts`. Smoke covers all of it. CONTEXT.md documents the two versions and the review queue.
- Done when: `npm run aeo:smoke` and `npm run typecheck` pass; `grep -n "mini_review\|mini_approved" pipeline/aeo/deliver.ts` shows both.

### S7. /audit page
- Files: `src/app/audit/page.tsx`
- Do: what's checked (from `freeCheckMethod()`), `scorecardTurnaroundLine()` when non-empty, privacy line, the fictional sample captioned (reuse `SAMPLE_CAPTION`), heading uses `SCORECARD_NAME`.
- Done when: `npm run seo:check` passes and the rendered page contains the privacy line.

## Order

S1 ∥ S4 → S2 → S3 ∥ S5 → S6 ∥ S7. Full CI list before each push.
