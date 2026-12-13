# Duplicate copy audit: growvera.com.au

Date: 2026-12-13. Scope: 14 live pages (home, about, how-we-check, audit, pricing, hvac, solar-and-battery, seo-vs-ai-search, book, battery-rebate-2027-installers, google-reviews-for-installers, leads-going-cold, missed-calls, shared-vs-exclusive-solar-leads).

## Method

- Fetched server HTML with curl, one request at a time, 1 second apart. Every page returned 200.
- Stripped script, style, svg, head and title. Nav, footer and the header bar were extracted separately and are not counted (see "Shared chrome" at the end).
- Split each text block into sentences. Normalised to lower case with punctuation removed.
- (a) Cross-page near-duplicates: 4-word shingle Jaccard >= 0.6, or exact match, for sentences of 5+ words.
- (b) Within-page repeats: exact match of 4+ word sentences, plus near-duplicates at Jaccard >= 0.6.
- (c) Recurring phrases: 6-word n-grams on 3+ pages, merged into maximal runs.
- (d) Headings (h1/h2/h3) shared across pages.
- Source tracing: grep of `src/` for distinctive strings.

Limits: the fetch is static HTML, so client-rendered widgets (calculator outputs, tabs, toggles) are only partly captured. Feature-flag ternaries (`freeCheckLive()`) mean the live branch is the one reported here. Counts in (a) are occurrences, so one page can contribute several.

## Saved

| Path | Change |
| --- | --- |
| /home/user/GrowVera/docs/research/claude-seo/duplicate-copy.md | Created this report. No other repo file touched, nothing committed. |
| /tmp/claude-0/s/453301396814/scratchpad/fetch.sh | Helper: sequential curl fetch (scratch only). |
| /tmp/claude-0/s/453301396814/scratchpad/extract.py | Helper: visible-text extractor (scratch only). |
| /tmp/claude-0/s/453301396814/scratchpad/analyze.py, analyze2.py | Helpers: sentence, phrase and heading analysis (scratch only). |
| /tmp/claude-0/s/453301396814/scratchpad/analysis.txt | Raw analysis output (scratch only). |
| /tmp/claude-0/s/453301396814/scratchpad/blocks.json, results.json | Extracted blocks and results (scratch only). |

## Commands run

| Command | Result |
| --- | --- |
| `bash fetch.sh` (14 curl GETs, sequential, 1 s apart) | All 14 returned HTTP 200, 65 KB to 472 KB each |
| `python3 extract.py pages/*.html` | Extracted 28 to 158 main blocks per page; nav/footer captured separately |
| `python3 analyze.py > analysis.txt` | 155 cross-page sentence groups, within-page repeats, 436 raw 6-grams |
| `python3 analyze2.py` | 27 maximal recurring phrases on 3+ pages; heading overlap table |
| `grep -rIl -F <phrase> src` (about 30 phrases) | Source files located for each repeat |
| `ls graphify-out` | Not present, so Grep/Read used for source tracing |
| `git status --short` | Repo state checked before writing; nothing committed |

## (a) Sentences repeated across pages (2+ pages)

Ranked by impact (CTA and lead text first, then H2/H3, body, FAQ). "Pages" lists every page where the sentence appears in the main content.

| # | Sentence (normalised form shown as written on page) | Pages | Where in page | Impact |
| --- | --- | --- | --- | --- |
| A1 | "Get my free Scorecard" + "Talk to Basem first" (CTA pair) | 11: about, battery-rebate, google-reviews, how-we-check, hvac, leads-going-cold, missed-calls, pricing, seo-vs-ai-search, shared-vs-exclusive, solar-and-battery (home also has it, 4x) | CTA under hero or closing block | High, lead |
| A2 | "It is free and needs no logins." | 10: audit, battery-rebate, google-reviews, how-we-check, hvac, leads-going-cold, missed-calls, seo-vs-ai-search, shared-vs-exclusive, solar-and-battery | Lead/CTA paragraph | High, lead |
| A3 | "Basem checks it by hand and emails it." / "It is not instant: Basem checks it and emails it to you." | 6 to 7: audit, book, home, how-we-check, hvac, solar-and-battery; and battery-rebate, google-reviews, leads-going-cold, missed-calls, seo-vs-ai-search, shared-vs-exclusive | Lead/CTA paragraph and H2 block | High, lead |
| A4 | H2 "See where your business stands" + "Send your business name, trade and suburb. It is free and needs no logins. It is not instant: Basem checks it and emails it to you." | 6: battery-rebate, google-reviews, leads-going-cold, missed-calls, seo-vs-ai-search, shared-vs-exclusive | Closing CTA section (H2) | High, H2 |
| A5 | "Basem checks every Scorecard by hand before it is emailed." | 5: audit, home, hvac, seo-vs-ai-search, solar-and-battery (home 2x, hvac 2x) | FAQ answer "Who actually does the work?" and hero bubble | High, FAQ |
| A6 | "Start free. Pay only after a written scope." (H2) | 3: home, hvac, solar-and-battery (pricing has it too as H2, 4 pages total) | H2 of the pricing/steps section | High, H2 |
| A7 | Steps block: "Step 1: Free Scorecard" / "Step 2: Quick call" / "Step 3: Stop the Leaks" / "Step 4: Monthly plan" with the same A$0, A$990, A$1,350/A$2,450 prices | 3: home, hvac, solar-and-battery | Body, steps block | High, body |
| A8 | "Prices are in Australian dollars with no GST added. GrowVera isn't registered for GST, so the price shown is what you pay." | 4: home, hvac, pricing, solar-and-battery | Lead paragraph under pricing H2 | Medium, body |
| A9 | "Illustrative example using fictional businesses." | 5: audit, home, how-we-check, hvac, solar-and-battery (3 to 4 per page on home, hvac) | figcaption under sample | Low, caption |
| A10 | "Works only with Australian Solar & Battery and HVAC installers · ABN 50 329 139 726" | 4: about, book, home, how-we-check | Founder byline line | Low, byline |
| A11 | "Google reviews, next to nearby installers" (H3) and "Your Google reviews: Your rating and review count next to nearby installers." | 5: audit, home, how-we-check, hvac, solar-and-battery | H3 in Scorecard sample; card text | Medium, H3 |
| A12 | "Basem learned what a clear answer is worth." / "See what homeowners see when they look you up." (H2) | 2 each: home (H2), about (H2) | Section H2 | Medium, H2 |
| A13 | "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program, published 11 December 2026" | 3: battery-rebate, leads-going-cold, shared-vs-exclusive | Sources list | Low, FAQ/sources |
| A14 | "By Basem, GrowVera · Updated 12 December 2026" (byline) | 5: battery-rebate, google-reviews, leads-going-cold, missed-calls, shared-vs-exclusive | Byline under H1 | Low, byline |
| A15 | "Ask a follow-up question" | 3: home, hvac, solar-and-battery | Chat mock | Low |
| A16 | "Related pages" (H2) | 2: hvac, solar-and-battery | Footer-style link block (in body) | Low, H2 |

Pricing plan copy repeated between /pricing and /book (2 pages, body and list items): "Written scope before you pay", "3-month minimum, then month to month.", "Work starts within 7 days of scope sign-off, then runs each month.", "Delivery guarantee: if we miss the agreed scope in month 1, you can leave at the end of that month, with no minimum term and no exit fee.", "Credited to your first month if you start a monthly plan within 14 days.", and every plan feature bullet (for example "A review link in your name, ready to send after each install", "A written 90-day priority action list"). Both pages are generated from the same plan data. Impact: High, lead/pricing.

## (b) Repeated within the same page

| Page | Repeat | Count | Impact |
| --- | --- | --- | --- |
| pricing | "Written scope before you pay" | 6 | High, plan cards and comparison table |
| pricing | "Fix the leaks once" | 4 | High, plan name tagline |
| pricing | "Review requests after each install, with reply drafts", "Business details tagged for Google", "Website and quote conversion", "Lead follow-up and pipeline", "Google reviews and local SEO", "AI search and new content" (feature rows) | 5 each | High, comparison table repeats each card's feature list |
| pricing | "A$990 one-off · no GST added" | 3 | Medium, price line |
| pricing | "A$1,350 a month · no GST added" | 3 | Medium, price line |
| pricing | "A$2,450 a month · no GST added" | 3 | Medium, price line |
| pricing | "Book a Stop the Leaks call", "Book a Never Miss a Job call", "Book a Pipeline call" | 2 each | Medium, CTA |
| pricing | "Get my free Scorecard" | 2 | Medium, CTA |
| pricing | NEAR duplicates: "1 to 2 crews, one main lead channel, one core region" vs "1 to 2 crews, one main lead channel" (same line with and without the region) | 2 to 3 | Low |
| home | "Get my free Scorecard" | 4 | Medium, CTA |
| home | "Illustrative example using fictional businesses." | 4 | Low, caption |
| home | "Basem checks every Scorecard by hand before it is emailed." | 2 (FAQ + hero bubble) | High |
| home | "corawattsolar.example, checked on a phone", "Google reviews, next to nearby installers" | 2 each | Medium, sample |
| hvac | "Illustrative example using fictional businesses." | 3 | Low |
| hvac, solar-and-battery | "Also send me occasional emails about enquiries, quotes and Google reviews." / "I can unsubscribe at any time." / "By sending, you ask us to email your Scorecard." / "Free · No logins needed · Checked by Basem" / "Get my free Scorecard" | 2 each (form block appears twice per page, once in the hero and once at the close) | High, form consent copy |
| book | "Pick a time for this plan" | 3 | Medium, CTA |
| book | Plan-copy lines (Written scope before you pay; 3-month minimum; Delivery guarantee) | 2 each | Medium |
| how-we-check, audit, home | "Fixes to look at first (sample)" / "Make the phone number tap-to-call" / "Put a quote button at the top on phones" / "Ask recent customers for a Google review" | 3 pages each | Medium, sample |

## (c) Recurring phrases of 6+ words on 3+ pages (maximal runs)

| Pages | Phrase | Notes |
| --- | --- | --- |
| 11 | "get my free scorecard talk to basem" | CTA pair, see A1 |
| 10 | "it is free and needs no logins" | see A2 |
| 5 | "basem checks every scorecard by hand before it is emailed" | see A5 |
| 5 | "by basem growvera updated 12 december 2026" | see A14 |
| 4 | "trade solar battery hvac business name suburb your name email also send me occasional emails about enquiries quotes and google reviews i can unsubscribe at any time" | Form block, 60 words. Home, hvac, solar-and-battery, audit |
| 4 | "see where your business stands send your business name trade and suburb it is free and needs no logins it is not instant basem checks it and emails it to you get my free scorecard" | 38-word closing block, see A4 |
| 4 | "basem founder of growvera works only with australian solar battery and hvac installers abn 50 329 139 726" | see A10 |
| 3 | "how it works and pricing start free pay only after a written scope prices are in australian dollars with no gst added growvera isn't registered for gst so the price shown" | 133-word run, home, hvac, solar-and-battery; see A6 and A8 |
| 3 | "corawatt solar corawattsolar example checked on a phone 1 website enquiry path tap to call phone number shown as plain text missing enquiry form on the contact page found" | 121-word sample Scorecard block, audit, home, how-we-check |
| 3 | "clean energy regulator changes announced to the cheaper home batteries program published 11 december 2026" | see A13 |
| 3 | "credited to your first month if you start a monthly plan within 14 days" | book, how-we-check, pricing |
| 3 | "enquiry path how a homeowner gets from your site to a quote request" | audit, how-we-check, seo-vs-ai-search |
| 3 | "growvera is a sydney based service for australian solar battery" | home, pricing, solar-and-battery (in the H1 description and lead) |
| 3 | "ask a follow up question illustrative example using fictional businesses" | home, hvac, solar-and-battery |
| 3 | "cost per job won by lead source" | book, leads-going-cold, pricing |
| 3 | "missed call text back own it or rent it marketing for" | google-reviews, leads-going-cold, shared-vs-exclusive (sources and "in short" text) |

## (d) Repeated section patterns

| Pattern | Pages | Notes |
| --- | --- | --- |
| "In short" H2 opening block | 6: battery-rebate, google-reviews, leads-going-cold, missed-calls, seo-vs-ai-search, shared-vs-exclusive | Same template. The research guide pages use one component. |
| "See where your business stands" H2 closing CTA | 6: same six pages | Identical H2 and body text. See A4. |
| "Sources" H2 | 5: battery-rebate, google-reviews, leads-going-cold, missed-calls, shared-vs-exclusive | Same template. |
| "Start free. Pay only after a written scope." H2 plus steps 1 to 4 | 3: home, hvac, solar-and-battery (and pricing as "Start free") | Same steps component on all three. See A6, A7. |
| "What homeowners check before they call you back" H2 plus Scorecard sample (website enquiry path, Google reviews, bonus AI answers) | 3: home, hvac, solar-and-battery | Sample cards repeat the same three H3 titles on audit, home, how-we-check: "1. Website enquiry path", "2. Google reviews, next to nearby installers", "3. Bonus: AI assistant answers", "Fixes to look at first (sample)". |
| "Questions ... before requesting a Scorecard" FAQ | home (FAQ), hvac and solar-and-battery ("Questions from ... installers") | Same FAQ template with different questions. FAQ answers "Who actually does the work?" and "How long does the free Scorecard take?" are near-identical across pages. |
| "See what homeowners see when they look you up" H2 | about, home (H2 "See what homeowners see when they look you up."), with the closing CTA | Same heading, different punctuation. |
| "Related pages" H2 | hvac, solar-and-battery | Same block. |

## Source tracing: shared component vs copy-paste

| Repeat | Source file(s) | Type |
| --- | --- | --- |
| A1 CTA "Get my free Scorecard" / "Talk to Basem" | `src/components/home/ui.tsx` (Talk to Basem first, line 81), `src/components/howWeCheck/CheckCta.tsx` (line 21), `src/app/pricing/page.tsx` (lines 102, 104, 202), `src/app/about/page.tsx` (line 129), `src/components/ScorecardForm.tsx`, `src/components/Navbar.tsx` (header, excluded) | Shared component, but used across pages. Several call sites write the same label by hand (about, pricing) instead of using the component. |
| A2 / A3 "It is free and needs no logins." and "Basem checks it by hand and emails it to you." | `src/lib/freeCheck.ts` (line 49, shared helper), `src/lib/tiers.ts` (line 135), `src/app/book/page.tsx` (line 103), `src/app/audit/page.tsx` (line 33) | Shared helper, with copies in page files. |
| A4 closing block "See where your business stands" + "Send your business name..." | `src/app/research/_guide/Guide.tsx` (lines 152 to 153, used by battery-rebate, google-reviews, leads-going-cold, missed-calls, shared-vs-exclusive) and `src/app/seo-vs-ai-search/page.tsx` (lines 158 to 159) | Shared component for five pages. seo-vs-ai-search has a copy-pasted copy of the same block, which does not use Guide. |
| A4 "In short" H2 and "Sources" H2 | `src/app/research/_guide/Guide.tsx` (line 80, line 128); `src/app/seo-vs-ai-search/page.tsx` (line 91) | Shared component, and one copy-paste. |
| A5 "Basem checks every Scorecard by hand before it is emailed." | `src/components/home/HomeView.tsx` (lines 32, 142), `src/components/landing/IndustryView.tsx`, `src/app/audit/page.tsx` (line 33), `src/app/seo-vs-ai-search/page.tsx` | Same string, one feature-flag ternary repeated in several files. Copy-pasted, not a single source. |
| A6, A7, A8 steps block and "Start free. Pay only after a written scope." | `src/components/home/sections.tsx` (lines 33 to 34, `StepsPricingSection`), used by `src/components/home/HomeView.tsx` and `src/components/landing/IndustryView.tsx` (hvac and solar-and-battery). Price copy: `src/lib/plans.ts`. | Shared component. Prices come from one data file. |
| A9 "Illustrative example using fictional businesses." | `src/lib/samplePreview.ts` (line 23, `SAMPLE_CAPTION`) | Shared constant. Repeated by design. |
| Sample Scorecard block ("corawattsolar.example... Tap-to-call phone number... Missing / Found / Needs fix", "Ambergrid Solar 4.8 · 212 reviews" and the H3 titles) | `src/lib/samplePreview.ts`, `src/components/visuals/ScorecardSample.tsx`, `src/components/visuals/ScorecardPeek.tsx`, `src/components/howWeCheck/SampleReport.tsx`, `src/components/howWeCheck/ThreeChecks.tsx` (titles), `src/components/home/HomeView.tsx` | Shared sample data, copied into several components. |
| A10 "Works only with ... ABN ..." byline | `src/components/FounderNote.tsx` (line 80) | Shared component. |
| A11 "Google reviews, next to nearby installers" / "Your Google reviews ... next to nearby installers" | `src/components/HowWeHelp.tsx` (line 13), `src/components/home/HomeView.tsx` (lines 39, 101), `src/components/howWeCheck/MethodHero.tsx` (line 10), `src/components/howWeCheck/ThreeChecks.tsx` (line 6), `src/components/visuals/ScorecardPeek.tsx` (line 46), `src/app/audit/page.tsx` (line 52) | Copy-pasted text across several components. No single source. |
| A13 Clean Energy Regulator source line | `src/app/battery-rebate-2027-installers/content.ts`, `src/app/leads-going-cold/content.ts`, `src/app/shared-vs-exclusive-solar-leads/content.ts` | Copy-pasted into three content files. |
| A14 "By Basem, GrowVera · Updated 12 December 2026" | `src/app/research/_guide/Guide.tsx` (line 59; date from route metadata) | Shared component. |
| A15 "Ask a follow-up question" | `src/components/visuals/ChatAnswerMock.tsx` | Shared component. |
| A16 "Related pages" | `src/components/landing/IndustryView.tsx` (line 212) | Shared component. |
| Plan copy on /pricing and /book | `src/lib/plans.ts`, `src/components/PlanCards.tsx`, `src/app/book/page.tsx` (has "Written scope before you pay") | Shared data, with one hand-written copy on book. |
| "Pricing questions" and "Questions installers ask" FAQ answers | `src/components/home/HomeView.tsx` (lines 28, 32), `src/lib/tiers.ts` (line 135) | Shared data for some answers; others are copy-pasted. |

Shared-component repeats are one fix in one file. Copy-pasted repeats need a find-and-replace or a component pass on each file.

## Ranking by impact

1. Lead and CTA copy: A1, A2, A3, A4 (about 11 pages). Fixing `Guide.tsx`, `freeCheck.ts` and the CTA component removes most of the sitewide repetition.
2. H2 and H3 repeats: "Start free. Pay only after a written scope." (3 pages), "See where your business stands" (6 pages), "In short" (6 pages), the Scorecard sample H3s (3 pages).
3. Body and FAQ repeats: "Basem checks every Scorecard by hand..." (5 pages), the steps and prices block (3 pages), the pricing/book plan copy (2 pages, about 30 lines).
4. Captions, byline and source lines: A9, A10, A13, A14. Low impact, mostly by design.

## Shared chrome (reported, not counted)

- Header nav: "How it works, Pricing, Calculator, FAQ, Talk to Basem, Get my free Scorecard" (every page). Source: `src/components/Navbar.tsx`.
- Footer: GrowVera byline, ABN, "Navigate" and "Industries" link lists, legal links, "help@growvera.com.au", copyright line (every page). Source: the site footer component under `src/components/`. Not traced in this pass.

## Uncertainties

- The fetch is static HTML only. Client-rendered parts (calculator result strings, FAQ open state, chat mock) may be partly missing or may differ in the browser.
- Feature-flag ternaries (`freeCheckLive()`) mean the copy depends on which branch the live site runs. Only the live branch text was counted.
- The "Talk to Basem first" CTA is matched to `src/components/home/ui.tsx` by name only. I did not confirm which component renders it on each page.
- Footer source was not traced.
- Counts in (a) and (b) are occurrences, not unique sentences, so a single repeated block can appear several times on one page.
