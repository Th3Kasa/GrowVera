# Bar: /pricing and /audit (WS2, Phase A teardown)

Date: 15 Dec 2026. Status: Phase A only. Nothing is built. Waiting on the owner's go.

## Header

| Item | Result |
|---|---|
| Bar page | Solar BPO pricing page, `https://solarbpo.com.au/pricing` (linked from its home page nav) |
| robots.txt | `https://solarbpo.com.au/robots.txt` reads `User-agent: *`, `Allow: /`, plus a sitemap line. `www.` redirects (301) to the bare domain. /pricing is allowed, so it was loaded. Read-only: no forms or buttons used. |
| Bar rendered | Yes, at 390 and 1280. Page height 7,778px at 390, 4,097px at 1280. No horizontal scroll at 390. |
| Ours rendered | Yes: `/pricing` and `/audit`, at 390 and 1280, from `npx next dev --webpack -p 3470`. `/pricing` is 9,565px tall at 390. `/audit` is 4,897px. |
| Blind critics | None. Brief, system and craft can all see both sides. (Note: the system critic will judge against `design-system.md`, which Phase 0 has not landed yet. Amber is not on our pages today.) |

Screenshots and visible text are in the scratchpad only (never copy the third-party ones into the repo), folder `/tmp/claude-0/s/428250214990/scratchpad/preflight/`:

- Bar: `bar-390.png`, `bar-1280.png`, `bar.txt`
- Ours: `ours-pricing-390.png`, `ours-pricing-1280.png`, `ours-pricing.txt`, `ours-audit-390.png`, `ours-audit-1280.png`, `ours-audit.txt`

## What the bar does that ours doesn't

- **A worked price in rows with numbers.** One example job is broken into three labelled lines and a total (kW x rate, kWh x rate, fee per job, six jobs). A second table then shows each arrangement in a "six-job month" column and a "quiet month" column, with the sum written out in every cell. It starts 2,512px down at 390 wide and has 16 distinct dollar figures, every one with a label. Ours has one sentence of arithmetic at 6,312px and 8 distinct prices, with no quiet month.
- **A quiet month shown next to a busy one.** The reader sees what they still pay when volume drops. Ours never says what a slow month costs the client.
- **A "Not included in any price" list** (what the vendor does not do, plus "no guaranteed volumes") sits as a block of its own at 4,492px. Ours has "Not included" only inside each plan card, and no single statement of where our work stops and the installer's starts.
- **One CTA phrase, repeated after the proof.** "Book a discovery call" is the only action. There is no button in the first screen. The in-flow button comes after the price tables, at 5,601px at 390, with a "useful to have ready" list beside it. The header is fixed. Ours puts a green CTA at 630px, which is earlier but sits before the reader has seen any number.
- **Short hero, then facts.** The H1 ends at 239px at 390 (ours 281px). The H1 is 1.8x body at 390 and 2.8x at 1280 (30 and 48px over 17px). Ours is 2.0x and 3.2x (34 and 55.7px over 17 and 17.4px), so ours is already ahead here.
- **Plain disclaimers sit beside the numbers** ("illustrations of the fee rules, not forecasts"), not in a footer.

## Checkable mechanisms for ours

Test each on a rendered screenshot. "At 390" means a 390px wide viewport, 844px tall first screen.

| # | Mechanism (one line) | Pass test | Ours today |
|---|---|---|---|
| 1 | A worked monthly example as a table, labelled illustrative, built only from `plans.ts`/`tiers.ts` prices, with a typical month and a quiet month (fewer enquiries) and what the client still pays. | A table (not a sentence) starts within 2,600px at 390. It has a typical column and a quiet column. Every cell shows its sum. It says "illustrative" or "example, not a promise" within one line of the table. No price appears that is not in the plan files. Month-to-month or 3-month-minimum shown against the right plan. | FAIL. One sentence (an extra A$15,000 battery job, about three months of Never Miss a Job) at 6,312px. No table, no quiet month. |
| 2 | A handover boundary near the top: what GrowVera does, and what the installer still owns. | A two-part block ("We do" / "You still own") is visible within the first 1,700px at 390 (two screens). Each side has at least three items. | FAIL. Only per-card "Not included" lists (one is at 7,475px at 390) and a tools line deep in the page. No single boundary. |
| 3 | The first "Get my free Scorecard" button is in the first screen on both pages. | Button top is at or under 844px at 390, with the exact label "Get my free Scorecard". | `/pricing` PASS (630px). `/audit` FAIL by 9px: the form's submit button tops out at 853px. A fixed mobile bar with the same label is present, so a critic should judge the in-flow button first and note the bar. |
| 4 | Headline scale: the H1 is clearly the biggest thing on the screen. | H1 font size is at least 3x body at 1280 and at least 2x at 390. | PASS today: 3.2x at 1280, 2.0x at 390 (34px over 17px). Must still pass after the rebrand. |
| 5 | Every number carries a label, and prices carry GST wording; third-party figures carry a date. | No bare number on screen: each price has a unit (one-off, a month, minimum term) and "no GST added". Any outside figure (for example the text-back tool cost) shows "checked <date>" on screen. | PARTIAL. Prices are labelled. The A$40 to A$49 text-back figure shows no date on screen (the date, 12 Dec 2026, is only in a code comment). |
| 6 | "Who this is probably not for": three disqualifiers, each with a one-line reason, placed before the final CTA. | Heading contains "not for" (or "probably not right for"). Exactly three items, each followed by a reason clause. | PARTIAL. Block exists with the three items at 6,435px but no reasons, and it sits low (the CTA is not repeated after it). |
| 7 | `/audit` shows what you send, what comes back and a sample inside the first two screens. | At 390, within 1,700px: the send list, the "what comes back" list and the sample Scorecard (labelled illustrative, fictional business) are all visible. | FAIL. Send (546px) and comes-back (706px) pass. The sample Scorecard (fictional "Corawatt Solar") starts at 3,027px, so it is about 3.6 screens down. |

Measured with Playwright at 390 and 1280. Item numbers in the "Ours today" column are from `preflight/` on 15 Dec 2026.

## Rules this bar must not import

- No named competitor on the site: not Solar BPO, and not the third party it works with. We borrow how the page works only.
- No copied wording or look: no navy and orange, no layout copied block for block, no phrases from the page.
- No per-kW, per-kWh, per-lead or per-job fees. Ours is flat (`FLAT_PRICE_LINE`). The bar's fee-on-installs model does not carry over.
- No invented client numbers: no job counts, closing rates or "typical client" results. A worked example uses round, labelled, illustrative figures only, and the quiet month must show the plan price, not a result.
- No guarantees beyond the approved on-time sentences in `src/lib/claims.ts` (`ENQUIRY_FIX_GUARANTEE`, `MONTHLY_GUARANTEE`, `SCORECARD_TURNAROUND_LINE`). The bar's "we do not promise" lines are fine as a pattern, but ours must keep `NO_OUTCOME_LINE`.
- Prices only from `src/lib/plans.ts` and `src/lib/tiers.ts` (`PLAN_AMOUNTS`). Never hard-code one in a page or component. Never Miss a Job has a 3-month minimum. Pipeline and Custom are month to month. Past-customer messages go to express consent only.
- No testimonials, logos, ratings, toasts, timers, popups or scarcity. No em dashes. "Get my free Scorecard" is the only Scorecard CTA label. No street address, and `SITE.phone` is the only public number.
