# WS2 legal-adjacent proposals for /pricing (Phase B)

Date: 15 Dec 2026. Status: proposals only. Nothing here is built. Per the owner rule, each item is built only after the owner's yes. Reply "L1 yes", "L2 no" and so on, or send changed text.

Sources read on `origin/main` (8f0fa03): `src/lib/plans.ts`, `src/lib/claims.ts`, `src/components/PlanCards.tsx`, `src/app/pricing/page.tsx`, `src/app/terms/page.tsx` (clauses 6(d), 8 and the customer data clause), and `docs/design/transformation/bars/pricing-audit.md` (mechanisms 1 and 2).

Claims check: each AFTER string was run through `findBannedClaims` and `findNamedBannedPhrases` from `src/lib/claims.ts` with `npx tsx` (the repo's local `tsx`). Result is shown next to each string. Flesch is a rough in-house estimate on the string alone.

## Decision needed first (found while checking /terms)

`MIN_TERM_LINE` and `planTermLine` end with "There is no exit fee." Clause 6(d) of /terms says that if you cancel Never Miss a Job inside its 3-month minimum, the fees for the rest of the term stay payable (with three exceptions). Both can be true if "exit fee" means a separate charge, but a reader could take "no exit fee" to mean "I can walk away in month 1 and owe nothing more". This sits right next to the new term labels, so it needs the owner's call.

| Option | Text |
|---|---|
| Keep as is | "There is no exit fee." (no change, no risk added by WS2) |
| L4b (recommended) | Drop "There is no exit fee." from `MIN_TERM_LINE` on /pricing, and say it in the term line only for the plans where it is plainly true (see L4b below). Needs a lawyer or owner check against clause 6(d). |

I have not changed anything. WS2 will build L2 to L4 with the existing sentence unless the owner picks L4b.

---

## L1 Handover boundary, "You still own" side

| Field | Detail |
|---|---|
| Where | New block near the top of /pricing, after the hero strip and before the plan cards (`src/app/pricing/page.tsx`, new section). Two columns at desktop, stacked at 390. Left column "We do" is a separate WS2 content decision and is not a legal item. This proposal is the right column only. Bar mechanism 2: both sides visible inside the first 1,700px at 390, at least three items each. |
| BEFORE | None, new. The nearest existing wording is `TOOLS_LINE`, shown deep in "What you own and what it costs": "Tools in your name, paid by you to the provider: missed-call text-back is about A$40 to A$49 a month and works with your existing number, which stays yours. Your website, Business Profile, review links and tools stay yours." |
| AFTER heading | You still own |
| AFTER items | 1. Your website.<br>2. Your Google Business Profile.<br>3. Your review links.<br>4. The tools and accounts in your name, which you pay to the provider.<br>5. Your customer list and your phone number. |
| Why | Mechanism 2 (handover boundary). Every item restates a fact already on the site: item 1 to 4 are the last sentence of `TOOLS_LINE` and "Tools in your name, paid by you to the provider"; the phone number is "your existing number, which stays yours". |
| Risk | Claims gate: all items clean (see results). ACL and /terms: clause 8 says pages and content we publish for you "belong to you once paid for" but we do not assign third-party material (someone else's photo, directory copy). So the AFTER says "Your website", the same words `TOOLS_LINE` uses, and does not say "and everything on it". The customer list item matches the customer data clause ("You control the personal information of your customers"). Do not use the phrase "you own your site" or "no lock-in": both are broader than the Terms. Item 5 is the one to read closely: the Terms speak of customer personal information, not a "list" as an asset. If the owner prefers, swap item 5 for "Your phone number, which stays yours." |

Claims results:

| String | findBannedClaims | findNamedBannedPhrases |
|---|---|---|
| "Your website." | 0 hits | 0 hits |
| "Your Google Business Profile." | 0 hits | 0 hits |
| "Your review links." | 0 hits | 0 hits |
| "The tools and accounts in your name, which you pay to the provider." | 0 hits | 0 hits |
| "Your customer list and your phone number." | 0 hits | 0 hits |
| "You still own" | 0 hits | 0 hits |

Flesch of the five items together is about 78.

---

## L2 Minimum-term labels in the worked monthly table

| Field | Detail |
|---|---|
| Where | A "Term" row in the worked monthly table (WS2 builds the table; mechanism 1). One column per plan. The table's prices come from `plans.ts`/`tiers.ts` only. |
| BEFORE (exact, current) | Per-card line, `src/components/PlanCards.tsx` line 69: `{plan.price.minMonths > 0 ? `${plan.price.minMonths}-month minimum, then month to month` : "Month to month from the first payment"}`. Rendered: "3-month minimum, then month to month" and "Month to month from the first payment". Full sentence, `MIN_TERM_LINE` in `plans.ts`: "Never Miss a Job has a 3-month minimum, then runs month to month. Pipeline and Custom run month to month from the first payment. A cancellation takes effect at the end of the month you have paid for, once any minimum term is over. There is no exit fee." Stop the Leaks has no term label today (its card says "One-off"). |
| AFTER (labels) | Never Miss a Job: "3-month minimum, then month to month"<br>Pipeline: "Month to month from the first payment"<br>Custom: "Month to month from the first payment"<br>Stop the Leaks: "One-off payment. Not a monthly plan." |
| Why | Mechanism 1: "Month-to-month or 3-month-minimum shown against the right plan." Mechanism 5: every number carries a unit, including the minimum term. The first three are the strings the cards already show, so the table and cards cannot disagree. Build them from the same expression as the card line (`plan.price.minMonths`), not retyped. |
| Risk | Claims gate: clean. /terms: matches clause 6(d) and the pricing clause: Never Miss a Job 3 months, Pipeline and Custom no minimum. Custom has no `PublicPlan` price, so its label is a constant for the Custom band; its wording follows the pricing clause in /terms ("A Custom plan ... quoted in writing") and the Terms line "Pipeline and Custom plans have no minimum term". The Stop the Leaks label is new, but it states only the price kind (`one_off`). It avoids "no term" and "no commitment" on purpose, which would be new promises. |

Claims results:

| String | findBannedClaims | findNamedBannedPhrases |
|---|---|---|
| "3-month minimum, then month to month" | 0 hits | 0 hits |
| "Month to month from the first payment" | 0 hits | 0 hits |
| "One-off payment. Not a monthly plan." | 0 hits | 0 hits |

---

## L3 Worked-table disclaimer line

| Field | Detail |
|---|---|
| Where | Directly under the worked monthly table, one line, same size as table text (within one line of the table, as mechanism 1 requires). Replaces nothing; the existing `DOLLAR_EXAMPLE_LINE` stays where it is on the page unless WS2 moves it into the table. |
| BEFORE | None, new. Nearest existing wording, `DOLLAR_EXAMPLE_LINE`: "An example, not a promise: one extra A$15,000 battery job at an assumed 30% gross margin is A$4,500, about three months of Never Miss a Job." and `NO_OUTCOME_LINE`: "We do not guarantee more enquiries, more installs or a place in any search or AI answer." |
| AFTER (recommended) | An example with round numbers to show how the price works. It is not a forecast, and a quiet month still costs the plan price. |
| AFTER (shorter option) | An example with round numbers, not a promise. |
| Why | Mechanism 1: the table says "illustrative" or "example, not a promise" within one line, and the quiet month shows the plan price, not a result (bar rules: no invented client numbers). The recommended text also tells the reader the quiet column still has a cost, which is the fact the table exists to show. |
| Risk | Claims gate: both pass. Avoid "of results": my first draft ("An example with round numbers, not a forecast or a promise of results.") also passes the gate but is under Flesch 60 on its own (about 57) and says "promise of results", which reads as a guarantee topic. Avoid "guarantee" near the table; if the owner wants the no-guarantee sentence there too, reuse `NO_OUTCOME_LINE` exactly, which is already approved and on /pricing. Consistency: "not a promise" is the exact phrase `DOLLAR_EXAMPLE_LINE` already uses. |

Claims results:

| String | findBannedClaims | findNamedBannedPhrases |
|---|---|---|
| Recommended (above) | 0 hits | 0 hits |
| Shorter option (above) | 0 hits | 0 hits |
| Rejected draft: "An example with round numbers, not a forecast or a promise of results." | 0 hits | 0 hits (kept out for Flesch and tone) |

Flesch: recommended about 86, shorter about 61.

---

## L4 Where the cancellation and minimum-term lines sit, so they are said once

Today the term is said in four places on /pricing: the per-card line (PlanCards line 69), the full `MIN_TERM_LINE` in the "Every paid plan" block (PlanCards line 144, under the cards), `CANCEL_LINE` inside that same sentence, and again in the page metadata text (`ladderSummary()` and the FAQ). With the L2 table row there would be five. The short card labels are labels, not sentences, so they stay. The full sentence should appear once.

| Field | Detail |
|---|---|
| Where, BEFORE | `src/components/PlanCards.tsx` line 144, inside `data-shared-terms` on /pricing only (the /book page uses `compact` and does not show it): `<p ...>{MIN_TERM_LINE}</p>` |
| Where, AFTER | Remove that line from `PlanCards`. Show the full term sentence once, directly under the worked monthly table and under its L3 disclaimer, in `src/app/pricing/page.tsx`. The table's "Term" row (L2) holds the short labels, and the sentence below the table holds the cancellation rule beside the prices, where the reader is deciding. |
| BEFORE text | "Never Miss a Job has a 3-month minimum, then runs month to month. Pipeline and Custom run month to month from the first payment. A cancellation takes effect at the end of the month you have paid for, once any minimum term is over. There is no exit fee." |
| AFTER text (no wording change, placement only) | Same string, taken from `MIN_TERM_LINE`, unchanged. |
| Why | Mechanism 1 asks for the term against the right plan, and the bar puts disclaimers beside the numbers rather than in a footer. One full statement beside the table, plus the short labels, means no sentence is repeated on the page. |
| Risk | No new wording, so no new claim. Check that no test or script reads the sentence from the cards block (the plan file says `scripts/seo-html-check.mjs` and the home page require a first sentence in `plans.ts`; search for `data-shared-terms` and `MIN_TERM_LINE` in `scripts/` and `src/**/*.test.*` before building). Keep `MIN_TERM_LINE` in `pricingFaqs` and the JSON-LD text as they are: those are not visible repeats. See "Decision needed first" for the "no exit fee" tail. |

Claims results:

| String | findBannedClaims | findNamedBannedPhrases |
|---|---|---|
| MIN_TERM_LINE as it stands | 0 hits | 0 hits |

### L4b (optional, needs the owner or a lawyer): the "no exit fee" tail

| Field | Detail |
|---|---|
| Where | `MIN_TERM_LINE` in `src/lib/plans.ts`, the sentence shown under the table (and `planTermLine`, which the onboarding pack uses; that one is not on /pricing). Not in WS2's file list, so it needs a separate go from the owner and must be coordinated with the builder who owns `plans.ts`. |
| BEFORE | "Never Miss a Job has a 3-month minimum, then runs month to month. Pipeline and Custom run month to month from the first payment. A cancellation takes effect at the end of the month you have paid for, once any minimum term is over. There is no exit fee." |
| AFTER | "Never Miss a Job has a 3-month minimum, then runs month to month. Pipeline and Custom run month to month from the first payment. A cancellation takes effect at the end of the month you have paid for, once any minimum term is over. If you cancel Never Miss a Job inside its minimum term, the fees for the rest of that term are still payable." |
| Why | Makes the page match clause 6(d), so the table's "3-month minimum" label is not softened by a nearby "no exit fee". |
| Risk | Claims gate: 0 hits on both checks. It states a term more bluntly than the site does today, which may cost some clicks, but it removes a possible misleading-conduct point under the ACL. The three exceptions in clause 6(d) (month 1 delivery miss, our breach, a detrimental change to the Terms) are not repeated here; the line can end with "See the Terms for the exceptions." if the owner wants it, linking to /terms. |

---

## Not proposed

- No "no lock-in", "cancel anytime" or "you own your site" wording. The Terms do not support these in full (minimum term on Never Miss a Job, third-party material not assigned).
- No refund or guarantee wording beyond the three approved sentences in `claims.ts`.
- No consent or privacy wording. `CONSENT_LINE` stays as it is (express consent only, owner decision D5).
