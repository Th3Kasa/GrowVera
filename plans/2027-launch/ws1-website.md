# WS1: Website trust, SEO and defects

**Goal:** by 11 Jan 2027 every page a cold email lands on earns trust in 10 seconds, names its topic, and has no defects. Owned files: see `PLAN.md`.

## Report facts this brief relies on (13 Dec 2026)

- Home H1 decided: **"Solar & HVAC installers: stop paying for leads that never call back"**, with today's question ("Paying for leads that never call you back?") as the line under it.
- No public phone number (decided). Contact = help@growvera.com.au (mailto, one tap on a phone) + "Talk to Basem" booking link in the header.
- Trust gaps: no named clients, no results, nothing about Basem. Founding-client proof slots exist (`src/components/proof/slots.tsx`, `src/content/proof.ts`) and stay hidden until real data exists.
- Scorecard turnaround shown next to every form: "Emailed within 2 business days" (confirm the exact promise with WS2, which owns the Scorecard; the site must not promise what delivery can't meet).
- Google: AI Mode leans on Business Profiles and reviews; BrightLocal (200,085 local AI searches): business websites are 42% of citations. Search Console AI reports (clicks/CTR) since 1 Dec; API since 9 Dec. December spam update 8 Dec; December core update pre-announced, not started by 11 Dec.

## Defects verified in code on 12 Dec 2026 (file:line from the repo scan)

| # | Defect | Where | Fix |
|---|---|---|---|
| 1 | Footer labels "Navigate", "Industries", "Legal & contact" are `<h2>` | `src/components/Footer.tsx:56,60,64` | Plain text (`<p>` with the same style) |
| 2 | Scorecard targets differ: `/#check` (Navbar:19, seo-vs-ai-search:124), `/audit#check` (pricing, book, not-found, CheckCta, plans.ts:210), `#check` on home/industry pages (industry `#check` goes to the bottom form, not `hero-check`) | as listed | One target: `/audit#check` everywhere off-page; same-page anchors go to the nearest form. JSON-LD and `llms.txt` use `/audit`. Coordinate with WS2 (owns `/audit`, plans.ts) |
| 3 | "A$60A$60" in extracted text (sr-only + aria-hidden twin) | `CountUp.tsx:40-41` via `StatFigure:16` on home and /book | Keep one accessible text node (e.g. render the final value once, animate a visual-only clone with `aria-hidden` that scrapers skip via `data-nosnippet`), verify with a text-extract test |
| 4 | Trade radio labels have no whitespace, so scrapers read "Solar & BatteryHVAC" | `ScorecardForm.tsx` (WS2 owns) | Hand to WS2 under "Needs from WS2" |
| 5 | Fictional `.com.au` names may belong to real businesses (corawattsolar, solmoorenergy, fernluxsolar, tradeshortlist) | `src/lib/samplePreview.ts:32-43`, `src/lib/landing/industries.ts:170-229` | Switch to clearly fictional `.example.com.au`-style domains; update `FICTIONAL_BUSINESSES` and the pricing/landing checks that lock it (pricing-check is WS2's: list it under Needs) |
| 6 | Sample AI answer names Ambergrid, Fernlux, Solmoor; sample Scorecard's "named instead" omits Solmoor | `samplePreview.ts:64-72` vs `:164` | Make them agree. Say the A$990 credit applies to "either monthly plan" |
| 7 | /book: "Pick a time" anchor exists (book:75→87) but no call length/time zone; Cal.com slug `book-audit` (site.ts:57); /book is indexed | `src/app/book`, `src/lib/site.ts` | "15-minute video call, Sydney time"; privacy line by the calendar; `noindex` + remove from sitemap; slug rename is a Cal.com change: Basem to do, then update site.ts |
| 8 | Sitemap has no lastmod and `scripts/seo-check.ts:93` asserts it stays that way | `src/app/sitemap.ts`, seo-check | Add real lastmod per route from a single dated map; change the check to require it |
| 9 | Founder: first name + monogram on /book only, no photo/bio | `FounderNote.tsx:28-35` | Full name, three lines, LinkedIn link, photo slot (asset from Basem; until then no photo, never a placeholder face). Show on home and /how-we-check |
| 10 | Structured data exists (Org/WebSite/Service/FAQ/Breadcrumb) | layout.tsx:66 etc. | Add ABN to Organization; Article JSON-LD with author + dateModified on /seo-vs-ai-search; visible breadcrumbs sitewide with BreadcrumbList |

## Page changes (from the report's audit)

| Page | Change |
|---|---|
| Home | New H1 (above). Founder bio. Turnaround by the form. Fix sample consistency |
| /solar-and-battery | Solar-specific AI H2; FAQs worded as installers search; dated battery-rebate section (1 Jan, 1 Mar, 1 Apr 2027 step-downs) linking to WS5's `/battery-rebate-2027-installers`; one Sydney region for examples; drop the duplicated AI block |
| /hvac | Title "HVAC & Ducted Air-Con Installer Marketing \| GrowVera"; "ducted air-con" in H1; HVAC-specific AI H2; Sydney examples (not Mernda); NSW installer incentives to June 2027 as the dated hook; fix the "fewer names" contradiction |
| /how-we-check | Title "Free Enquiry Scorecard for Solar & HVAC Installers \| GrowVera"; H1 "How the free installer Scorecard works"; "two checks plus a bonus AI check"; nav label stays "How it works" |
| /seo-vs-ai-search | Title "Get Named in AI Answers: SEO vs AI Search for Installers"; Basem byline + updated date; cite BrightLocal and the Search Console AI data; merge the repeated sections; section on the new AI reports |
| README.md, AGENTS.md intro | Positioning: enquiry leaks for solar, battery and HVAC installers; the AI check is one line |

## Research questions (last30days, then web)

1. Google December 2026 core update: has it started/finished, what did it hit (local service sites, thin pages)?
2. Google AI Mode / AI Overviews for local trades in Australia: what gets cited, any new Search Console AI report changes since 9 Dec.
3. What do Australian solar and HVAC installers say about marketing agencies, trust and websites (Reddit r/AusSolar, r/sydney trades, Whirlpool, Facebook-group spillover)? Phrases to mirror in copy.
4. Competitor installer-marketing sites (StudioHawk, Safari Digital, Local Digital, Click2Revenue, Tradie Nudge, Bluepeek, Upgraded): trust elements they show above the fold.
5. Core Web Vitals thresholds and INP changes in the last 30 days.

## Done when

- Every defect row above is fixed or listed as "Basem to do" with exact steps.
- `npm run seo:check`, `seo-html-check`, `link-check`, `lead-form-check`, `next build`, `vite build` pass. Mobile PageSpeed (lab, median of 3) recorded for each page in the PR; anything outside LCP 2.5 s / INP 200 ms / CLS 0.1 is fixed or explained.
- All copy went through `growvera-copy`; no invented proof; claims gate passes.
- Chrome tasks appended to `docs/handoffs/chrome-tasks.md`: update the GrowVera company page on LinkedIn and Basem's profile (headline, about, link to growvera.com.au).
