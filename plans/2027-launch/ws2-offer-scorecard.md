# WS2: Offer, pricing and Scorecard v2

**Goal:** the plans answer installers' real pains, the pricing page is legally clean, and the Scorecard measures and prices the leaks so every finding points at a line item in the Enquiry Fix. Owned files: see `PLAN.md`. Post the final plan names and work lists in your PR body by day 3 (WS1, WS5 and WS6 build on them).

## Decided (do not reopen)

- Ladder stays: free Scorecard, **A$990** Enquiry Fix (one-off), **A$1,350/mo** Local Growth & Reviews, **A$2,450/mo** Multi-Crew Pipeline. 3-month minimum on both monthly plans, softened by the A$990 credit against month 1 and a delivery guarantee. Three paid tiers, no lighter plan.
- Plan ids `free | overhaul | capture | pipeline` never change internally (`src/lib/plans.ts`). Public names may change.
- Founding price: Enquiry Fix **A$495** for the first 3-5 clients, in return for before-and-after numbers and a named testimonial. Build it as a coupon/flag, off by default, not a public price on the page.
- No outcome guarantees (rankings, enquiries). Delivery-on-time guarantees instead.
- Everything stays in the client's name: website, Business Profile, review links, tools.

## Installer pain order (report's pain map)

1 missed calls on the tools; 2 paying for shared leads (SolarQuotes about A$60/lead shared with up to 3; hipages A$139-649/mo + credits; lead spend per won job A$150-400); 3 rebate whiplash; 4 quoting at 9pm; 5 can't find sparkies/fridgies; 6 reviews; 7 quotes going quiet; 8 paperwork; 9 Business Profile suspensions; 10 job-software friction.

## Changes

**Inside the tiers**

| Addition | Tier |
|---|---|
| Missed-call text-back on a A$35-49/mo tool the client owns | Enquiry Fix + both monthly |
| Follow-up and review triggers from the client's job software (ServiceM8, Tradify, Simpro, AroFlo) | Both monthly |
| Business Profile suspension-risk check + reinstatement playbook | Enquiry Fix |
| Rebate re-quote message for every open battery quote before 1 Mar and 1 Apr 2027 | Multi-Crew, or a one-off sprint |
| Report on cost per job won by lead source (headline of every report) | Both monthly |
| Past-customer reactivation after a consent check (SpinTel A$653,400 fine: prior relationship is not consent) | Multi-Crew |
| Monthly consented response test; report response minutes | Local Growth |
| Video updates instead of some fortnightly calls | Multi-Crew |

**Packaging:** names by problem: **Stop the Leaks** (Enquiry Fix), **Never Miss a Job** (Local Growth), **Pipeline** (Multi-Crew). Publish the full A$990 work list with "delivered within 7 days of scope sign-off" and "on time or we refund the late part". Monthly: "leave in month 1 if we miss the agreed scope". List the tools the client will own and their monthly cost (e.g. text-back about A$49). Present posts and local pages as included background work, not the headline. Dollar case: one extra A$15,000 battery job at an assumed 30% gross margin is A$4,500, about three months of Local Growth (label as an example, not a promise).

**Pricing page defects (verified 12 Dec):** GST line (`plans.ts:21`) → "GrowVera isn't registered for GST, so the price shown is what you pay." Plan query params `?plan=overhaul|capture|pipeline` (`plans.ts:208`) → readable names, mapped server-side to the same ids. State the delivery window. Cancellation takes effect at the end of the paid month. On-time refund. Offer JSON-LD must match visible prices exactly.

**Claims gate:** `src/lib/claims.ts` bans "guarantee" and refund wording today. Allow exactly the approved delivery-guarantee and on-time-refund sentences (an allowlist of full sentences, not a loosened regex), and add a test.

**Scorecard v2** (`ScorecardForm.tsx`, `qualify.ts`, `freeCheck.ts`, `pipeline/aeo/`)

| Add | How |
|---|---|
| Response-time test, with permission | Tick-box "Test how fast we reply". One clearly labelled test enquiry through their website form at a random time within 7 days; record minutes to reply. Never a call. Store the consent with timestamp |
| Leak in dollars | Average job value, leads a month, cost per lead → reuse the stakes calculator (`stakes.ts`) |
| Shared-lead cost per job won | Lead spend ÷ jobs won, by source if known |
| Rebate-quote check | How many open battery quotes install after 1 Mar or 1 Apr 2027? |
| Business Profile suspension risk | Flag wide service area, keyword-stuffed name, visible home address |
| Every finding priced | "DIY", "in the A$990 Enquiry Fix" or "in a monthly plan" |
| Turnaround and format | Within 2 business days: one page + a 3-minute screen recording + booking link. Confirm the delivery pipeline can meet it before WS1 prints it |
| AI check | One line under the findings |

Keep two versions apart: the **outreach mini-check** (public data only, no consent, used by WS4) and the **requested Scorecard v2** (adds the consented test and their numbers). Fix the trade radio whitespace defect (labels concatenate as "Solar & BatteryHVAC" in extracted text). Rename test: "Lost-Job Scorecard" vs current name; make the name a single constant so it can be A/B tested on the first 20 requests. /audit: add a real anonymised sample (only once a real one exists with permission; until then the clearly fictional one, captioned), "emailed within 2 business days", what's checked, one-line privacy note.

PR #51 (merged into this base) made Scorecard wording switch on `FREE_CHECK_LIVE`. The report has Basem doing a final 5-10 minute read of every requested Scorecard, so keep the "Basem checks it" wording true: the live mode must queue for his read, not send unread.

## Research questions (last30days, then web)

1. Missed-call text-back and AI receptionist pricing in Australia now (Tradie Texts, MissedCalls, Tradesly, others), trials, lock-ins.
2. Speed-to-lead agencies and free "leak audits" aimed at AU tradies: offers, guarantees, prices.
3. What installers say in the last 30 days about SolarQuotes/hipages lead costs, shared leads, and the rebate cut (Reddit, Whirlpool, YouTube, TikTok).
4. Battery rebate (Cheaper Home Batteries) step-downs: confirm 1 Jan 2027 (6.8→5.7 certificates/kWh), 1 Mar (14-28 kWh tier 60%→30%), 1 Apr (first 25 kWh only, quarterly step-downs), program ends end-2029. Any change since 11 Dec.
5. ServiceM8, Tradify, Simpro, AroFlo: API/webhook support for follow-up and review triggers, and price changes.

## Done when

- Plans, prices, names, work lists and guarantees render identically on /pricing, plan cards, JSON-LD and `llms.txt`; `pricing-check` and `claims-check` updated and passing.
- Scorecard v2 form ships with consent capture tests (`lead:test`), the stakes math tested (`stakes:test`), and the mini-check vs requested split documented in `pipeline/aeo/CONTEXT.md`.
- Copy through `growvera-copy`. All CI green.
