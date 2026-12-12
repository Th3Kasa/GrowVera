# UI, CRO, pricing and SEO/AEO audit (December 2026)

Branch `claude/zealous-wright-ekanjy`, stacked on PR #34. This file records what was measured, what was decided and what changed. Scores are reviewer judgements against the gates below, not analytics.

## 1. Locked references and tokens

### References (from the styles.refero.design popular list, ranked by fit)

| Role | Reference | Taken | Left out |
|---|---|---|---|
| Primary | **Notion** (refero #13) | Warm off-white canvas, document-like pacing, 12px-ish cards, 200ms hover, plain sentence-case labels | Mascot illustrations, springy motion |
| Secondary | **Steep** (#6) | Editorial display face over a quiet body face, negative headline tracking, shadows only on floating artifacts | Serif display (Barlow fits trades better), pill-only buttons |
| Secondary | **Dub** (#20) | Hairline borders in place of elevation, flat structured pricing tables, ~1200px container, 64px rhythm | Frosted glass, dashboard chrome |

The brand green `#0F5132` appears in none of the 20 systems. The accent ramp is built from it, not borrowed.

### Locked tokens (`src/app/globals.css`)

| Token | Value |
|---|---|
| Brand / hover | `--accent-brand #0F5132`, deep `#0B3D26`, light on dark `--accent-200 #BFF1D3` |
| Canvas | `--color-bg` paper-100, tinted sections paper-200 (never two tinted sections back to back) |
| Text | `#0A0A0A` text, ink-600 muted, ink-300 hairline |
| Type | Display **Barlow 600/700** (`--font-heading`), body **DM Sans 400–700**; scale `--step-1…7` (Minor Third, 1.25 from step 3) |
| Container | `.gv-container` max 72rem (1152px), padding 1 / 1.5 / 2rem at base / 640 / 1024 |
| Rhythm | `.gv-section` 4rem block padding, 6rem from md |
| Radius | 1rem cards, 0.75rem fields and inner elements |
| Elevation | One shadow (`--shadow-e2`), only on hover and floating elements; cards use 1px hairlines |
| Buttons | `gv-btn` 48px primary, 44px `--sm`; inline-flex, nowrap; explicit hover, active, focus-visible, disabled |
| Motion | `--dur-1 160ms`, `--dur-2 320ms`, `--dur-3 560ms`, `--ease-out cubic-bezier(0.22,1,0.36,1)` |

## 2. Refero top-20 scan and the pattern library

A Haiku subagent captured the 20 most popular systems on styles.refero.design (20/20 pages). The raw output is kept outside the repo. Refero pages are AI-written summaries of each site, so the values below are leads, checked against screenshots, not measurements.

Recurring patterns, and what GrowVera took:

| Pattern (count of 20) | Applied |
|---|---|
| 4px base unit (15) | Spacing tokens stay on a 4px grid |
| Card radius 12–24px (14) | 16px cards, 12px fields |
| No outer drop shadow on content cards (18) | Cards are hairline-only; the shadow appears on hover |
| Minor Third type scale (14) | `--step-*` kept |
| Negative headline tracking (9) | Barlow headings at -0.01 to -0.015em |
| ~1200px max width (9) | One 1152px container on every route |
| 64–80px section gap (9) | 64px, 96px from md |
| Hairline borders as edges (7) | Pricing table, FAQ, scorecard sample, timeline |
| Single chromatic accent (8) | Brand green only; status colours stay inside the Scorecard sample |
| Underline-only link hover (4) | `gv-link` |

Rejected as wrong for a sceptical installer audience: dark canvases, particle heroes, marquees, frosted glass, neon gradients, pill-everything.

Updated 10 December 2026: the first pass also rejected 3D. That is superseded by `docs/design-system.md`, which adds a small soft-3D cast built from trade objects (panel, battery, air-con unit, phone, review star) with short looping motion. The cast sits beside the copy and is never evidence, a client or a result. Particle heroes and marquees stay rejected.

Section blueprint per type: hero 7/5 split; stat cards plus a callout bar; calculator with results inside the card; explainer as a 6/6 split; numbered timeline for steps; compact founder block; pricing as cards plus a grouped table; FAQ as 4/8 with a sticky intro; a dark CTA band with centred items; a four-column footer.

### Motion spec

- `Reveal`: fade plus a 14px rise, 320–560ms, `--ease-out`, staggered at 80ms. It runs once per element through IntersectionObserver.
- Content is visible without JS. The `gv-motion` class is added by an inline script, and `beforeprint` shows everything.
- `CountUp` animates the stat figures. Screen readers get the final value from a sr-only span.
- The timeline progress line scales in when shown. Plan cards change border and shadow on hover, with no movement.
- On `/book?plan=` the matching plan card gets a ring.
- `prefers-reduced-motion` disables all of it, including the calendar skeleton pulse. Only transform and opacity animate, and the H1 never does.

### Display face

Five candidates were rendered as a specimen next to DM Sans: Archivo, Barlow, Bricolage Grotesque, Instrument Sans and Space Grotesk. They came from fontsinuse trade and civic-signage work and the reference specs.

**Barlow** was chosen because it:
- reads as practical and signage-like rather than tech-startup;
- has tabular-friendly figures for prices and stats;
- holds up at 375px.

The licence is SIL OFL 1.1 (`src/app/fonts/LICENSE-Barlow.txt`). The files are the Fontsource latin subsets for 600 and 700, self-hosted through `next/font/local`.

## 3. Pricing architecture

Ids are unchanged (`free | overhaul | capture | pipeline`; Stripe depends on them). Only the display names changed, all from `src/lib/plans.ts`.

| id | Name | Price |
|---|---|---|
| free | Enquiry & Visibility Scorecard | A$0 |
| overhaul | 7-Day Conversion Fix | A$990 one-off, no GST added |
| capture | Local Growth & Reviews | A$1,350 a month, no GST added, 3-month minimum |
| pipeline | Multi-Crew Pipeline | A$2,450 a month, no GST added, 3-month minimum |

`PLAN_MATRIX` has seven groups: Best for; Website and quote conversion; Lead follow-up and pipeline; Google reviews and local SEO; AI search and new content; Reporting and access to Basem; Commercial terms. Every plan has explicit "Not included" cells. CTAs:
- Off `/book`: plan-specific labels linking to `/book?plan=<id>`.
- On `/book`: "Pick a time for this plan ↑" scrolls to `#book-call`, with no self-link.

## 4. Route audits (dual persona)

Persona A is an installer owner: 1–5 crews, sceptical, reading on a phone between jobs. Persona B is a principal UI/CRO/SEO reviewer.

Gates: G1 above-the-fold clarity and no dead space; G2 grid alignment and column parity; G3 craft, meaning no card-in-card and safe motion; G4 type and contrast; G5 copy sharpness. Scores are out of 5 for each gate, before → after.

### `/`
- **A, before:** The hero right column ended early, leaving a white gap. The calculator CTA sat outside the results. "You deal directly with Basem, not an account manager" read as a contrast trick. Reassurance appeared twice (trust strip and risk grid).
- **B, before:** The scorecard sample was nested card-in-card. Section containers were mixed (4xl/6xl/7xl). The eyebrows were tracked capitals. The ChatGPT name appeared in copy while `PUBLIC_ENGINES` was empty.
- **After:**
  - The hero columns stretch level.
  - The stats sit over a callout bar.
  - The estimator has inline A$ and % adornments, tabular figures, equal-width inputs and the CTA inside the results panel.
  - The AI section is a 6/6 split, and the scorecard sample is flat with dividers.
  - How it works is a timeline.
  - The founder block reads "You talk to Basem from the first call to the monthly review."
  - Reassurance is one four-column risk list, and the final band is `items-center`.
- **Scores:** G1 2→4, G2 2→5, G3 2→4, G4 3→5, G5 3→4.

### `/solar-and-battery`, `/hvac`
- **A, before:** The dark CTA band interrupted the page halfway down. One related link sat alone in a four-column grid.
- **B, before:** The eyebrow was off-scale. There was no quotable answer. The title did not carry the "installer marketing" keyword.
- **After:**
  - The checks are numbered cards, and the CTA band sits after the FAQ.
  - Related links sit in a single row.
  - A 40–60 word answer block is added.
  - An editorial photo band with one caption is added.
  - FAQPage markup mirrors the visible FAQ.
  - `/hvac` metadata targets ducted air conditioning.
- **Scores:** G1 3→4, G2 2→5, G3 3→4, G4 3→5, G5 3→4.

### `/pricing`
- **A, before:** Every plan appeared twice on desktop, so it was unclear which list to trust. The tier names didn't say who each tier was for.
- **B, before:** An inline `display:grid` overrode `md:hidden`. The hero and banner were misaligned. There was no Offer markup.
- **After:**
  - Desktop shows only the grouped table, with a sticky header and a highlighted recommended column. Mobile shows only the stacked plans, with a collapsible "Everything in this plan" list.
  - Tiers are renamed and the CTAs are plan-specific.
  - Service and Offer markup is in AUD.
  - `seo:check` now guards against inline display on visibility-toggled elements.
- **Scores:** G1 2→4, G2 2→5, G3 2→4, G4 4→5, G5 3→5.

### `/how-we-check`
- **A, before:** The "Straight answers" block was lopsided. The banner buttons didn't match.
- **B, before:** Sections used different containers. There was no answer block and no HowTo markup.
- **After:**
  - One container throughout.
  - A quotable "What is the free Scorecard?" block.
  - A timeline for the four steps.
  - A three-column Straight answers row.
  - A balanced light and outline button pair.
  - WebPage, BreadcrumbList and HowTo markup.
- **Scores:** G1 3→4, G2 2→5, G3 3→4, G4 4→5, G5 4→4.

### `/book`
- **A, before:** The calendar clipped the last week (27–31) and scrolled inside itself. The pricing cards linked back to `/book`.
- **B, before:** "Open calendar in new tab →" wrapped. "Pick a time" showed on desktop. "On the call" sat too tight under the content above it. The footer didn't match the site footer.
- **After:**
  - The iframe is 52rem tall (46rem from lg) with no wrapper clamp.
  - The link is `inline-flex nowrap`, and "Pick a time" is `lg:hidden`.
  - "On the call" gets 2rem top margin.
  - `?plan=` shows "You're booking about: X" and goes into the Cal.com notes.
  - The cards scroll up to the calendar.
  - The footer matches the site footer.
  - Dates 27–31 still need confirming against the live Cal.com embed. cal.com is not on this sandbox's network allowlist, so the embed could not be loaded here.
- **Scores:** G1 3→4, G2 2→4, G3 2→4, G4 4→5, G5 4→4.

### `/seo-vs-ai-search`
- **Before:** Paragraphs had no spacing (`margin:0`), lines ran the full width, and there were no internal links.
- **After:**
  - An "In short" answer block.
  - Sticky contents, prose capped at 65ch.
  - Article and BreadcrumbList markup.
  - Descriptive links to `/how-we-check`, `/solar-and-battery` and `/hvac`.
- **Scores:** G1 3→4, G2 2→5, G3 3→4, G4 3→5, G5 4→4.

### Legal pages
- Changes are visual only: the shared container, a 48rem column, 68ch text and tokenised type.
- Terms clause (c) now uses the new plan names, so **Last updated moved to 10 December 2026**. Owner or lawyer review is flagged in the PR.

## 5. SEO/AEO

| Route | Title (chars) | Description (chars) |
|---|---|---|
| `/` | Solar & HVAC Installer Marketing: Free Scorecard \| GrowVera (59) | 139: kept under 140 so the paid-audit variant stays at 160 or less |
| `/solar-and-battery` | Solar & Battery Installer Marketing in Australia \| GrowVera (59) | 147 |
| `/hvac` | HVAC and Ducted Air Conditioning Marketing \| GrowVera (53) | 154 |
| `/pricing` | Pricing for Solar & HVAC Installer Marketing \| GrowVera (55) | 152 |
| `/how-we-check` | How the Free Scorecard for Installers Works \| GrowVera (54) | 152 |
| `/book` | Book a Free Call for Solar & HVAC Installers \| GrowVera (55) | 144 |
| `/seo-vs-ai-search` | SEO vs AI Search for Solar and HVAC Installers \| GrowVera (57) | 155 |
| `/audit` | Free Scorecard for Solar & HVAC Installers \| GrowVera (53) | 151 |

JSON-LD:
- **Site-wide:** Organization, Service and WebSite.
- **Home:** FAQPage.
- **Industry pages:** Organization, ProfessionalService, Service, BreadcrumbList and FAQPage.
- **`/pricing`:** WebPage, BreadcrumbList, Service and Offer per plan, and FAQPage.
- **`/how-we-check`:** WebPage, BreadcrumbList and HowTo. HowTo no longer earns a rich result; it is kept as structure.
- **`/seo-vs-ai-search`:** Article and BreadcrumbList.
- No ratings, reviews or street address anywhere.

Each page has one H1. Answer blocks of 40–60 words carry `data-answer-block` on `/how-we-check`, `/seo-vs-ai-search`, `/solar-and-battery` and `/hvac`.

## 6. Anti-slop and parity results

| Check | Before | After |
|---|---|---|
| unslop-anything `detect` (app, components) | 22 minor | 20 minor. The public-route ones were fixed; the rest are in admin, email and the OG image. |
| unslop-anything `record --check` | baseline recorded | All 11 fields, 23 handlers, 75 ids and 23 routes kept. Intentional removals: `PlanLink.tsx` (folded into `PlanCards`), and 2 `/pricing` links that became `/pricing#compare`. |
| unslop-mcp `audit .` (static) | Grade F, 120 errors, 449 warnings | Grade F, 137 errors, 385 warnings. |

The remaining unslop-mcp errors are per-element heuristics that were checked by hand:
- Focus comes from the global `:focus-visible` rule.
- Inputs are labelled with `htmlFor`.
- The "low-contrast" pairs measure 7.46–11.78:1.

Copy rules still hold: no "not X, but Y", no hype adjectives, no gendered pronouns for Basem, and no answer-engine names while `PUBLIC_ENGINES` is empty. `src/lib/claims.ts` passes.

Unchanged and still asserted:
- `consent-v3` (an optional, unticked marketing box), ABN 50 329 139 726, and "no GST added".
- One 11px caption per mock.
- The `/ducted-air-con` → `/hvac` 308 redirect.
- The no-JS POST to `/api/lead`, the qualify flow and trade pre-selection.

## 7. MUAPI log

| Step | Detail |
|---|---|
| Starting balance | US$19.9127 |
| Models listed | 103 image endpoints. Considered: flux-2-pro, flux-krea, seedream-v4.5, nano-banana-2, imagen4. Used: **flux-2-pro** (3:2, 2k). |
| Pilot | 2 images, US$0.045 each. Both passed the brand gate: people-free, Australian suburban, warm documentary light, no logos. |
| Clean-up | Fictional brand text on the battery and condenser was painted out locally. |
| Assets | `public/visuals/solar-battery-home.jpg`, `public/visuals/hvac-condenser-side-path.jpg`, served through `next/image` |
| Caption | "Illustrative AI-generated image, not a client job." (11px, once per image) |
| Ending balance | US$19.8227, so US$0.09 spent |
| Video | None made. Seedance 2.5 is not in the live model list; the closest is `seedance-2`. |

Spend stayed below the US$3–10 target on purpose. Two images covered the places where a photo helps. More would have been decoration.
