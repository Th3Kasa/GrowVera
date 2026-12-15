# Bar: cost-article mechanisms (WS5 articles)

Written 15 Dec 2026, Phase A. Internal design notes, not site copy. Nothing from the bar page is copied into the repo: no text beyond short phrases, no screenshots.

## Preflight

| Item | Result |
|---|---|
| Bar | StudioHawk, "SEO Pricing Australia 2026: How Much Does SEO Cost?", https://studiohawk.com.au/blog/seo-pricing/ (dated 13 Dec 2026 on the page) |
| robots.txt | Fetched with curl 15 Dec 2026. `User-agent: *` disallows only `/_hcms/preview/`, `/hs/manage-preferences/`, `/hs/preferences-center/` and two preview query strings. `/blog/seo-pricing/` is not disallowed. Page returned 200 |
| Bar screenshots (full page, DSF 1) | `/tmp/claude-0/s/453277995167/scratchpad/bar/hawk-390.png` (390 x 26880) and `/tmp/claude-0/s/453277995167/scratchpad/bar/hawk-1280.png` |
| Bar visible text | `/tmp/claude-0/s/453277995167/scratchpad/bar/hawk-text.txt` |
| Ours | `npx next dev --webpack -p 3517`, page `/battery-rebate-2027-installers` returned 200 and rendered. Screenshots: `/tmp/claude-0/s/453277995167/scratchpad/ours/ours-390.png` (390 x 11077), `/tmp/claude-0/s/453277995167/scratchpad/ours/ours-1280.png`; text in `.../ours/ours-text.txt`. Dev server stopped afterwards |
| Blind critics | None. Both sides rendered at both sizes. Playwright's bundled browser build was missing, so the scripts (in `/tmp/claude-0/s/453277995167/scratchpad/ws5pw/`) use the installed `chrome-headless-shell` build 1243 via `executablePath`. The bar page never reached `networkidle` (third-party scripts), so the screenshot was taken after a 2.5 s wait on `load`; content was complete |
| Side effect to know | `next dev` rewrites `AGENTS.md` ("Generated AGENTS.md for AI agents"). I restored it with `git checkout AGENTS.md`. Builders and critics who run dev should do the same before committing |

## What the bar is (measured)

Measured with Playwright at 390 and 1280, plus a text pass. Flesch is my own approximation (sentence and vowel-group count), good for comparing, not for quoting.

| Measure | Bar | Ours today (`/battery-rebate-2027-installers`, nearest existing article) |
|---|---|---|
| H1 size, mobile / desktop | 40 / 58 px (line height 48 / 68) | 34 / 55.7 px |
| Body size, line height | 16 px, 28 px | 17 to 17.4 px, 28 px |
| First price on screen (y from top) | 1,203 px mobile, 988 px desktop (first TL;DR bullet) | No price (not a cost page); first figure inside "In short" at about 1,040 px mobile |
| Answer block | 4-bullet TL;DR, then a 28-word answer paragraph under the first H2 about 190 words after the TL;DR heading | "In short" box of about 60 words, below a 8-link contents list |
| H2s in article | 12 question-form H2s of 16 | 8 of 11, question-form mostly |
| Tables | 0 (tiers are lists) | 2 real tables |
| Length | about 3,500 words from TL;DR to end | about 1,350 words |
| Flesch (approx.) | about 71 | about 48 |
| CTA elements | 5 (header button; mid-page link about 2,600 px down on mobile; one more mid; two at the very end), one named deliverable repeated | 0 in the article body |
| External figures with a dated source | 6 entries in a Sources block (publisher, dataset, read date), plus inline dated attributions | 8 sources with dates, one table caption date |

## The 7 mechanisms

Each is checkable. "Bar" is what StudioHawk does. "Ours" is the rule our articles must meet, adapted to the hard rules (no invented proof, no competitor named on the site, prices only from `src/lib/plans.ts` and `src/lib/tiers.ts`, Australian English, Flesch over 60, no em or en dashes, "Get my free Scorecard" as the only Scorecard CTA label).

1. **Answer block first.**
   - Bar: the first price (a median) sits in a 4-bullet TL;DR within 988 px (desktop) and 1,203 px (mobile), then a 28-word paragraph answers the H1 query directly.
   - Ours: a 40 to 60 word paragraph that answers the H1 query sits within the first 120 words of body text and the first 900 px on mobile. It carries the headline range, the unit (A$ a month or per job) and the date of the figures. A short "key points" list of 3 to 4 bullets may follow it.
   - Check: word count of the first paragraph after the H1 deck; y position at 390 px; the paragraph contains a number and a date.
2. **A price ladder with scope on every row.**
   - Bar: 4 budget tiers (under A$2,000, A$2,000 to 5,000, A$5,000 to 10,000, A$10,000 up), each with what that money buys; plus one-off ranges (audit, migration) and hourly rates; always "excluding GST".
   - Ours: a real HTML table with at least 3 rows (a range, what it usually covers, who it suits) and a source or "our survey, read on [date], n = X" column. State GST treatment in the caption. No row without a source.
   - Check: `<table>` with 3 or more body rows; every row has a source cell; caption holds a date.
3. **Every external figure carries publisher and date, and the method is shown.**
   - Bar: a Sources block with 6 lines (publisher, dataset, read date), the byline and article date above the fold on mobile (about 600 px), the sample stated (47 agencies, 124 tiers, read Oct 2026), and a note that names are kept private.
   - Ours: byline (Basem) and "Updated" date above the fold; every figure has publisher and date in the same sentence, caption or table cell; a "How we got these numbers" block states sample size, read date and what was left out; any figure we cannot source is not printed. Names of agencies or lead sellers are not printed (strategy rule 5), so the survey is described, not named.
   - Check: regex over the rendered text for A$ figures, each within one sentence or cell of a four-digit year or month name; Sources block present; no brand name from the competitor list in `docs/research/2026-12-competitor-website-teardown.md`.
4. **An "it depends" factor list, each factor with its effect on the number.**
   - Bar: 4 named factors (competition, site size and health, locations, services bundled), one sentence each saying which way the price moves, plus 6 "why it costs this much" drivers each backed by a cited number.
   - Ours: 4 to 7 factors as a list or table, each with a direction ("more crews usually means a higher monthly fee because...") and no invented size of effect.
   - Check: list of 4 to 7 items; each item contains a verb of direction (more, fewer, higher, lower) and a reason.
5. **A buyer's checklist of questions to put to any provider.**
   - Bar: four hidden-cost questions (setup fee, minimum term and exit cost, price rises, GST included?), a 7-point "good price" check, and a pointer to the ACCC on unfair contract terms.
   - Ours: 5 to 7 questions (what is in the monthly fee, minimum term, who owns the accounts and website, what you get in months 1 to 3, how it is reported, GST). Any sentence about contract terms or consumer law is legal: goes to `docs/design/transformation/legal-proposals/ws5.md` for owner approval first.
   - Check: numbered list of 5 to 7 questions; each is a question mark sentence a reader can ask aloud.
6. **The seller's own terms, stated plainly and in the right place.**
   - Bar: a "what do we charge" H2 after the market ranges (typical range, month to month, 60 days' notice, no setup fee, GST treatment), plus a "is it worth it" section that leans on awards and counts.
   - Ours: one H2 "What GrowVera charges", placed after the market ranges, built from `PLAN_AMOUNTS` and `formatAud` (never typed numbers), naming the plans as `plans.ts` does, with minimum terms from the constants, "no outcome is promised", and an honest line that GrowVera sells one of the models compared. No awards, counts, logos or "worth it" proof. Terms wording is legal and needs owner approval (see above).
   - Check: no `$` followed by digits in the source of that section; imports from `@/lib/plans` or `@/lib/tiers`; the claims gate returns no hits.
7. **Few CTAs, one named deliverable, placed after value.**
   - Bar: 5 CTA elements over about 17,000 px on desktop; the first body CTA arrives at 2,138 px (desktop) and 2,614 px (mobile), after the pricing content, and always names the same offer.
   - Ours: at most 2 in the article body: the first after the answer block and ladder (not before), the second at the end; label "Get my free Scorecard" (nothing else), pointing to `/audit#check`; one line of plain risk microcopy under it only where true ("free, no payment details"). No pop-ups, timers or "summarise with AI" widgets.
   - Check: count of anchors with `/audit#check` in the body is 1 or 2; label text is exact; first one is below the answer block.

Checks that apply to every article: Flesch over 60 on the body (same script on bar and ours), body text 17 px or more at 390 px, no em or en dashes, `findBannedClaims` clean, `npm run seo:check`, Article plus BreadcrumbList JSON-LD only.

## How ours will be checked in Phase B

1. A Playwright script (outside the repo) loads the page at 390 and 1280, writes full-page PNGs to the scratchpad, and prints the measures in the table above (first paragraph word count, y of first price, table rows, CTA count and label, H1 px).
2. The three critics judge the screenshots only, per `tplan.md`. The craft critic sees ours and the bar with labels stripped, so the bar screenshots must stay in the scratchpad.
3. The lead runs `npm run typecheck` and `npm run seo:check`, and the claims gate over the article source.
