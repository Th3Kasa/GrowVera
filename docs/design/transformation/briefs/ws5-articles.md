# WS5 briefs: cornerstone articles (Phase A)

Written 15 Dec 2026. Internal planning, not site copy. Nothing here is built. Keyword volumes are unverified everywhere (no Search Console, no Keyword Planner yet; `docs/research/2026-12-keyword-map.md`). Bar and mechanisms: `docs/design/transformation/bars/articles.md` (M1 to M7 below).

## Legal passages (owner rule, 15 Dec 2026)

Any wording about terms, cancellation, refunds, guarantees, consent, privacy, data or liability, including Spam Act, ACL or consent guidance to installers, is not drafted into article copy. Each such passage is marked **legal: goes to docs/design/transformation/legal-proposals/ws5.md for owner approval first**. The file is not created in Phase A. Planned legal passages:

| Page | Legal passage |
|---|---|
| Cost article (new) | "What GrowVera charges" terms lines (3-month minimum, month to month, cancellation, no outcome promised, GST line); the provider-questions about minimum term, exit costs and price rises; any mention of the ACCC or unfair contract terms |
| Rebate checklist (rebuild) | Suggested quote wording about the install date and what happens to the price if it moves; deposit and variation advice |
| NSW air conditioner article (new, gated) | The nomination form explanation (the homeowner signs before work; consent and data passed to the certificate provider); anything on privacy of homeowner details |
| `/leads-going-cold` (existing, merged) | The whole "What does the Spam Act require for follow-up texts and emails?" section and the consent lines in the templates |
| `/missed-calls` section (merged into leads-going-cold) | "What keeps the text a reply rather than an ad?" (Spam Act line), "What should you check before renting one?" (contract, data, number ownership) |
| `/google-reviews-for-installers` (existing) | "What does Google not allow?" and "What does Australian Consumer Law say about reviews?" (Google policy and ACCC points; the ACCC page also needs a live re-read, it blocked our fetcher); the incentive and gating answers |
| `/shared-vs-exclusive-solar-leads` (folded into the cost article) | The "What should you ask a lead seller before you sign?" table (supplier terms, credits, caps) and "ask for credits in writing" |
| Every article | Footer or near-CTA lines about data use on the Scorecard form (owned by WS2/WS3, linked not rewritten) |

## Plan within the cap

**Which six count.** `GUIDE_ROUTES` (`src/lib/site.ts`) holds five: `/battery-rebate-2027-installers`, `/shared-vs-exclusive-solar-leads`, `/leads-going-cold`, `/missed-calls`, `/google-reviews-for-installers` (all `approved: true` today). The sixth is `/seo-vs-ai-search`: it is a page in `INDEXABLE_ROUTES`, not in the guide registry, and the strategy's five-guide architecture table does not list it. The cap in `strategy.md` 2.2 is "five guides plus the study". I count by the registry (five) and show both counts below.

**Proposed new or rebuilt (3):**

| # | Article | Action |
|---|---|---|
| 1 | What installer marketing costs in Australia | New URL `/installer-marketing-cost-australia`. This is the neutral buyer's guide the strategy already allows (section 5, option A: agency vs lead seller vs in-house vs software, category level, no names) |
| 2 | 2027 battery rebate step-down checklist | Rebuild in place at `/battery-rebate-2027-installers`. No new URL (reasons in its brief) |
| 3 | NSW air conditioner discount for installers | New URL `/nsw-air-conditioner-discount-installers`, **gated** on the demand check (strategy 2.2). The seasonal HVAC article is not proposed: no citable data (brief 3) |

**Fold and improve:**

| Existing | Action | Exact target | Reason |
|---|---|---|---|
| `/shared-vs-exclusive-solar-leads` | Fold into article 1 as the H2 "Lead sellers: cost per lead is the wrong number" (keep the cost-per-job-won sum, the tracking sheet and the ask-the-seller table, subject to the legal rule) | 308 from `/shared-vs-exclusive-solar-leads` to `/installer-marketing-cost-australia#shared-vs-exclusive-leads` | No demand evidence yet (content calendar step 3 unmet); its "cost per lead" query is a cost query and is better answered inside the cornerstone. The strategy says an unproven guide is merged into a page that exists |
| `/missed-calls` | Merge as an H2 into `/leads-going-cold` ("Missed-call text-back: own it or rent it") | 308 from `/missed-calls` to `/leads-going-cold#missed-call-text-back` | Same job (an enquiry nobody answered), same Spam Act section, both drafts per the content calendar. One page with a stronger answer beats two thin ones |
| `/leads-going-cold` | Improve: absorb the above, retitle around "solar quote follow-up" per the keyword map | keeps its URL | Keyword map already recommends the title; it becomes the enquiry-response cornerstone |
| `/battery-rebate-2027-installers` | Rebuild as the checklist; move the NSW air conditioner section to article 3 once approved | keeps its URL | See brief 2 |
| `/google-reviews-for-installers` | Keep, no new work beyond the ACCC re-read | none | Distinct query, matches a Scorecard check, and cites Google's own rules (the legal rule applies) |
| `/seo-vs-ai-search` | Keep untouched in Phase B; day-90 review against Search Console. If it has no impressions, fold into article 1's "AI search" paragraph | none now | It is a general explainer, the kind the November data says lost clicks. Not mine to remove without data |

**Net count.** Today: 5 in the registry, 6 by the lead's count. After: registry holds rebate, cost, leads-going-cold, google-reviews, plus NSW if gated through = 5 (4 if NSW fails its demand check and stays a section of the rebate page). By the lead's count with `/seo-vs-ai-search`: 6, or 5 without NSW. Both are inside or at the cap. Two guides are removed (shared-vs-exclusive, missed-calls) for two added (cost, NSW).

**Needs the lead, not WS5 (files I do not own):**
- The two 308 redirects go in `next.config.ts` `redirects()`.
- `src/components/landing/IndustryView.tsx` and the other guides' "More guides" lists link to `/missed-calls` and `/shared-vs-exclusive-solar-leads`. Inside guide folders I can retarget; the IndustryView links need WS1 or the lead.
- `/pricing` lists "installer marketing cost Australia" as a secondary keyword; once article 1 exists that secondary should move off `/pricing` to avoid two pages chasing one term (keyword map owner).
- Drift baseline: title and H1 changes are intended (owner waiver, 15 Dec 2026).

**Rules respected:** no named comparison pages, no city or suburb pages, no named competitor, GUIDE_ROUTES stays append-only until Basem sets `approved: true`.

**Research that did not hold up:** a seasonal HVAC article. Real, dated data found: RACV, "Victorians urged to test cooling systems before summer heat arrives", 4 Dec 2026: 1,950 split-system callouts attended from Oct 2024 to Sep 2026, 64% in December to February, January 2026 the busiest month at 330 callouts (58% above January 2025). These are Victorian emergency repair callouts by one provider, not enquiries, and not ducted. A Finder page (aircon usage statistics 2024 to 2025) has annual ownership figures only, no source for them. An Oneflare "January peak, +140% on December" line surfaced in search, undated, so it is excluded. No ABS, AEMO or industry-body monthly series was found. Verdict: not enough to carry an article. One sentence from RACV could be a dated aside in article 3, nothing more.

---

## Brief 1: What installer marketing costs in Australia

| Field | Plan |
|---|---|
| Primary query | installer marketing cost Australia (keyword map: secondary of `/pricing`; see note above) |
| Secondaries | solar lead generation pricing; HVAC installer marketing agency cost; solar installer marketing pricing (all unverified volume; the third is `/pricing`'s primary, so only mention it, do not target it) |
| Intent | Commercial investigation: an installer owner comparing agency, lead seller, in-house and software before buying |
| URL | `/installer-marketing-cost-australia` |
| Title (full, with suffix) | Installer Marketing Costs in Australia (2026) \| GrowVera |
| Meta | What solar, battery and HVAC installers pay for marketing in Australia: agency fees, lead sellers, in-house and software, with dated sources. |
| H1 | How much does installer marketing cost in Australia? |

**Answer-first paragraph (M1), 40 to 60 words, in the first 120 words.** Sentence 1: the direct answer as a range for an agency retainer in A$ a month, ex or inc GST stated, from our own read of published price pages on a stated date and with a stated n. Sentence 2: lead sellers charge per lead and share each lead, so the number to compare is cost per job won, not cost per lead. Sentence 3: in-house costs a salary plus tools. Close with the read date. Provisional inputs: five Australian agencies that publish prices showed starting points between about A$2,000 and A$3,500 a month when read on 12 to 15 Dec 2026 (teardown section 9); these must be re-read and logged with URLs in a private research note before any figure is printed. Do not print them until then.

**H2 outline (question form, M4 and M5 inside):**
1. How much does installer marketing cost in Australia? (answer block, then a 3-row price ladder table: agency retainer, lead marketplace or seller, in-house hire; each row: typical range, what it covers, source and date)
2. What does each budget level buy? (retainer tiers as published; what a small and a larger installer typically get; no outcome claims)
3. Lead sellers: cost per lead is the wrong number (folded from shared-vs-exclusive; the cost-per-job-won sum; keep the worked example labelled as an example). **legal: the ask-the-seller table goes to legal-proposals/ws5.md first**
4. What does an in-house marketer cost? (only with a dated salary source, see sources)
5. What makes the price go up or down? (4 to 7 factors: number of crews, number of service areas, trades covered, what is bundled, contract length, who owns the accounts; each says which way it moves the price)
6. What should you ask any provider before you pay? (5 to 7 questions). **legal: minimum term, exit, price rise and GST questions go to legal-proposals/ws5.md first**
7. What GrowVera charges (after the market ranges; built from the plan constants). **legal: all terms wording goes to legal-proposals/ws5.md first**
8. How we got these numbers (method, n, read dates, what was excluded)
9. Sources

**Sources (publisher, title, URL, date).** What I found and checked:
- Teardown benchmarks for agency starting points: our own read of five agencies' public price pages, 12 to 15 Dec 2026, `docs/research/2026-12-competitor-website-teardown.md` section 9. Printed unnamed as "our read of published price pages". URLs are in that note, not on the site.
- A national solar quote marketplace's supplier price page, snippet only in `docs/research/2026-12-ws2-lead-costs-rebate.md` (A$55 battery, A$60 solar, ex GST, shared by up to 3 installers). **Snippet only; re-read before use.**
- A tradie lead platform's plan range "from $139 to $649 a month plus GST", from a vendor article (updated 17 Jul 2026) in the same note. Third party and vendor; label or drop.
- A solar lead seller's cost-per-job benchmarks (A$300 to A$500 "good"), same note. Seller claim; the existing guide already tells readers to treat these as marketing. Do not print as fact.
- Not found: an Australian salary source for a marketing coordinator or manager (need SEEK or Jobs and Skills Australia, to be fetched in Phase B); an Australian Google Ads cost-per-click source (none found, do not print any cost-per-click number).

**Figures allowed:** ranges from our own dated read of price pages, with n and date; any per-lead price re-read from the seller's own page with date; GrowVera plan amounts only from `PLAN_AMOUNTS` via `formatAud` (Enquiry Fix A$990 one-off, Never Miss a Job A$1,350 a month with the 3-month minimum from `retainerMinMonths`, Pipeline A$2,450 a month month to month); the existing worked cost-per-job-won example, labelled "an example, not a promise".
**Figures not allowed:** any close rate (8 to 15%, 25 to 35%) or CPA benchmark from sellers presented as fact; any "typical installer spends" or "average cost per lead" we cannot source; any result, ROI or "you will get X leads"; the US-dollar tool prices; named agency or marketplace prices tied to a name.

**Schema:** Article plus BreadcrumbList via `guideStructuredData`. No FAQPage, Review, AggregateRating or Product/Offer.
**Links:** CTA 1 "Get my free Scorecard" to `/audit#check` after the answer block and price ladder; CTA 2 at the end. Text links: `/pricing` (our own prices, in full), `/leads-going-cold`, `/google-reviews-for-installers`, `/how-we-check`, `/seo-vs-ai-search`.
**AEO and GEO hooks:** the 40 to 60 word answer; a one-sentence definition of "cost per job won" in bold; a dated price-ladder table (caption states date and n); the question-form H2s; a "How we got these numbers" block an assistant can quote; "Updated" date in the byline.

---

## Brief 2: 2027 battery rebate step-down checklist (rebuild in place)

**Decision: rebuild `/battery-rebate-2027-installers`, no new URL.** Reasons: it is already approved and listed in `GUIDE_ROUTES`, `llms.txt` and the sitemap; the strategy names it the dated explainer refreshed at each step-down; a second URL would split links and the "Updated" history just as three dated changes land (1 Jan, 1 Mar, 1 Apr 2027); and the query ("battery rebate 2027 installers") is the same. What changes is the shape: from explainer to a checklist an installer can run against open quotes, with the same dated table.

| Field | Plan |
|---|---|
| Primary query | battery rebate 2027 installers |
| Secondaries | Cheaper Home Batteries step-down 2027; battery STC changes 1 January 2027; battery rebate quotes in the pipeline (keyword map; unverified) |
| Intent | Problem plus dated information: an installer with open battery quotes |
| URL | keep `/battery-rebate-2027-installers` |
| Title (full) | Battery Rebate Step-Down Checklist for Installers \| GrowVera |
| Meta | The 1 January, 1 March and 1 April 2027 battery rebate changes as a checklist for installers: the dates that count, worked STC examples and open-quote checks. |
| H1 | Battery rebate step-downs in 2027: a checklist for installers |

**Answer-first paragraph (M1), 40 to 60 words.** The discount is set by installation date. 1 Jan 2027: factor 6.8 to 5.7 per usable kWh (about 16% fewer certificates on the same battery, from the CER schedule). Announced 11 Dec 2026, subject to regulations: from 1 Mar the 14 to 28 kWh tier falls from 60% to 30%; from 1 Apr only the first 25 kWh earns certificates. Say "announced" and "subject to regulations" in the paragraph. Keep the existing "In short" if it already does this, but move it above the contents list.

**H2 outline:**
1. What changes, and when? (the dated table: keep, add a "date checked" caption; add a row for 1 Jan 2030 end per RenewEconomy and Finder, 31 Dec 2029 per CER, say which is which)
2. Which date decides the discount? (installation date; keep)
3. Checklist: what to do with open quotes (7 to 9 boxes: list quotes by expected install date; flag any install that could cross 31 Dec, 28 Feb or 31 Mar; check each quote states the assumed factor; confirm install dates with the homeowner; confirm crew and stock dates; check the agent's certificate price sheet; plan a re-quote message; log decisions). **legal: quote wording, deposit and "what happens if the date moves" lines go to legal-proposals/ws5.md first**
4. Worked examples in certificates (keep; arithmetic only, no dollar values)
5. Do solar panels change on 1 January too? (keep: PV deeming period 5 years to 4 years, CER, about 20% fewer certificates)
6. NSW air conditioners: one short paragraph linking to article 3 if it is approved; otherwise keep the current section
7. What to tell a homeowner who asks (keep; **legal: review wording**)
8. Sources, with a re-check schedule (2 Jan, 2 Mar, 2 Apr 2027)

**Sources checked.** Publisher, title, URL, date:
- Clean Energy Regulator, "Changes announced to the Cheaper Home Batteries Program", https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program, 11 Dec 2026 (read in the 12 Dec WS5 note; the URL also came up in my 15 Dec search).
- CER, Solar batteries page (factors and tiers), https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries, updated 11 Dec 2026 (WS5 note).
- CER, Calculate STC entitlements (PV deeming), updated 11 Dec 2026 (WS5 note).
- **RenewEconomy**, "Home battery rebate slashed by $3.2 billion as Labor returns focus to smaller systems", Sophie Vorrath, https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/, **11 Dec 2026. Verified: fetched 15 Dec 2026.** It gives 1 Mar (14 to 28 kWh from 60% to 30%), 1 Apr (first 25 kWh only, quarterly step-downs) and the program wound up from 1 Jan 2030.
- **Finder**, "The home battery rebate is being cut. Here's what you need to know", Mariam Gabaji, https://finder.com.au/news/federal-home-battery-rebate-cut-budget-update, **posted 11 Dec 2026, 12:41 pm. Verified: fetched 15 Dec 2026.** It gives about 16% less on 1 Jan, 1 Mar and 1 Apr as above, and 1 Jan 2030 end.
- pv magazine Australia, "MYEFO shaves $3.2 billion from Cheaper Home Batteries Program", http://www.pv-magazine-australia.com/2026/12/11/myefo-shaves-3-2-billion-from-cheaper-home-batteries-program/, 11 Dec 2026 (URL date and WS2 note; not fetched by me today).
- Not verified: the proposed quarterly factors (5.0, 4.4, 3.9) in the WS1 note come from search extracts of DCCEEW pages that returned 403; Energy Matters' 5.0 for April is the same figure from a retailer's site. The 12 Dec WS5 note says CER had not published quarterly values. Treat as unpublished until CER lists them.

**Figures allowed:** 6.8, 5.7, the tiers and percentages, the 25 kWh cap, 11 Dec 2026, program end dates with their publisher, PV deeming 5 to 4 years, certificate counts computed from those inputs and labelled as arithmetic.
**Figures not allowed:** any dollar value of an STC or a discount (the agent's price moves weekly; third-party "$666 less on a 10 kWh battery" and the video channel's "$1,200 to $1,500" are estimates with undisclosed assumptions); quarterly factors until CER publishes them; installer "booked out" forecasts (the SolarQuotes 2026 precedent stays a labelled past example); the "more than 650,000 batteries" figure unless re-sourced to a fetched page; the MYEFO $3.2 billion (context only, secondary).
**Language rules:** no urgency wording (claims gate bans it); say "announced, subject to regulations" for March and April.

**Schema:** Article plus BreadcrumbList. No FAQ.
**Links:** CTA "Get my free Scorecard" to `/audit#check` after the table and checklist, and at the end ("Will your quotes survive a step-down?" block already exists; relabel the button only if it differs). Text links: `/leads-going-cold` (quote follow-up), `/installer-marketing-cost-australia`, `/solar-and-battery`, article 3.
**AEO and GEO hooks:** dated factor and tier table with a "checked" date in the caption; one quotable sentence per date ("On 1 March 2027 the 14 to 28 kWh tier falls from 60% to 30%, subject to regulations"); the answer block.

---

## Brief 3: NSW air conditioner discount for installers (gated)

**Why this and not seasonal enquiries.** No citable Australian seasonal ducted-enquiry data exists (see "Research that did not hold up"). The nearest real, near-purchase, installer-side question is the NSW discount: the WS5 research table says government pages are written for households and none explains the certificate-provider partnership or the 30 June 2027 cut-off to installers. **Gate:** build only after the demand check (strategy 2.2). The keyword map has no row for it; the term comes from `docs/research/2026-12-ws5-installer-questions.md`. If the check fails, the section stays in the rebate page and the count drops to four.

| Field | Plan |
|---|---|
| Primary query | NSW air conditioner discount installers (not in the keyword map; add it before Phase B) |
| Secondaries | air conditioner discount NSW 2027 (WS5 table); ducted air conditioning enquiries (map, HVAC money page); HVAC installer marketing (map). Volumes unverified |
| Intent | Problem: an HVAC installer asking how to offer the NSW discount on a quote |
| URL | `/nsw-air-conditioner-discount-installers` |
| Title (full) | NSW Air Conditioner Discount for Installers \| GrowVera |
| Meta | How the NSW air conditioner discount works for installers: eligible postcodes, the certificate provider, the nomination form and the 30 June 2027 install date. |
| H1 | NSW air conditioner discount for installers: the 30 June 2027 cut-off |

**Answer-first paragraph (M1), 40 to 60 words.** In eligible NSW postcodes a larger air conditioner discount runs to June 2027 or until funding runs out, and installs must be finished by 30 June 2027; elsewhere the standard Energy Savings Scheme discount has no closing date as at 15 Dec 2026. The discount is applied upfront on the quote through an Accredited Certificate Provider. Ducted eligibility is not stated on the pages read: say so.

**H2 outline:**
1. What is the NSW air conditioner discount, and who gets it? (the two schemes: standard ESS and the postcode-limited higher offer; dated table)
2. Which postcodes are eligible? (list as on the page, with the date; do not name regions, the page does not)
3. What does the installer do? (partner with a certificate provider, quote the discount upfront, installation by 30 June 2027). **legal: the nomination form and consent steps go to legal-proposals/ws5.md first**
4. Does it cover ducted systems? (the pages do not say; model by model, confirmed by the provider)
5. What does it mean for quotes you have open? (dates, not forecasts)
6. What to check before you partner with a provider (questions only). **legal: terms, data sharing and payment questions go to legal-proposals/ws5.md first**
7. Sources and re-check dates

**Sources (all NSW Government, from the 12 Dec WS5 and WS1 notes; re-fetch in Phase B).**
- Climate and Energy Action NSW, "Save on your power bills with a discounted energy efficient air conditioner", https://www.energy.nsw.gov.au/aircon-discount, updated 3 Dec 2026 per the WS5 note. My 15 Dec fetch confirmed the text "Ends June 2027, or when funding is exhausted", the postcodes starting 2259, and no mention of ducted; it showed no updated date and only the first 100,000 of about 154,000 characters were read.
- Upgrade your air conditioner, https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/upgrade-your-air-conditioner, updated 6 Feb 2026 (up to A$550 for a new 6 kW system, up to A$560 when replacing, WS5 note).
- Safeguard Acceleration Program, https://www.energy.nsw.gov.au/safeguard-acceleration-program, updated 8 Dec 2026.
- Optional dated aside: RACV, "Victorians urged to test cooling systems before summer heat arrives", 4 Dec 2026 (fetched 15 Dec). Off-topic (Victoria, repair callouts); skip unless a clear job for it appears.

**Figures allowed:** A$550 and A$560 as "up to" amounts with the page date; 30 June 2027; the postcode list as published; certificate-provider names are NOT needed (do not list them: naming businesses invites a partner-page problem).
**Figures not allowed:** the dollar value of the higher postcode discount (the page publishes none); any ducted eligibility claim; funding-remaining estimates; installer demand claims.

**Schema:** Article plus BreadcrumbList. No FAQ.
**Links:** CTA "Get my free Scorecard" to `/audit#check`; text links to `/hvac`, `/battery-rebate-2027-installers`, `/leads-going-cold`.
**AEO and GEO hooks:** the answer block; a dated two-row table (standard vs postcode offer: closing date, who claims, what the homeowner signs); the "does it cover ducted" one-sentence answer, stated as "not stated on the NSW pages (checked 15 Dec 2026)".

---

## Not verified or still open

- All keyword volumes (no data).
- Dollar figures for lead sellers and agencies are from snippets or earlier notes; each needs a fresh read with date before it is printed.
- RenewEconomy and Finder: verified by fetch on 15 Dec 2026 (URL, author, date above). pv magazine not fetched today.
- ACCC online-reviews page: blocked our fetcher on 12 Dec; still unread.
- Salary source for the in-house row: not yet found.
- Whether to name a lead seller or agency as a citation on the site: I assumed no (strategy section 5 and the "no named competitor on the site" rule). Decision for the lead if you want publisher names in source lines.
