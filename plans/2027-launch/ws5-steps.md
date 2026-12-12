# WS5 build steps: inbound content, data study, LinkedIn and partners

Written 12 Dec 2026 by the WS5 session after research (`docs/research/2026-12-ws5-*.md`). Each step goes to one Haiku `builder`; a fresh `checker` grades it against "Done when". Copy is written by the WS5 (Opus) session through `growvera-copy` and handed to builders as finished text in a `content.ts` file; builders do not write public copy.

## Shared rules for every step

- Touch only the files the step names.
- Every public sentence passes `src/lib/claims.ts` (`findBannedClaims`). No invented numbers, testimonials, client counts, results. Every figure on a page has a named source with a date in the page's Sources list.
- No suburb or city pages.
- Pages follow the design system already used by `src/app/seo-vs-ai-search/page.tsx` (tokens from `src/components/home/ui.tsx`, `gv-container`, `gv-section`, CSS variables only).
- Guide pages: visible author ("Basem, GrowVera") and "Updated <date>"; Article + BreadcrumbList JSON-LD; canonical via `pageMetadata()`; `robots: { index: false, follow: false }` unless the guide's `approved` flag in `GUIDE_ROUTES` is true.
- Shared guide code lives in `src/app/research/_guide/` (a private folder inside a WS5-owned route; Next does not route `_` folders).

## Steps

### S1. Guide registry and shared guide shell
- Files: `src/lib/site.ts` (append only), `src/app/research/_guide/Guide.tsx` (new), `src/app/research/_guide/meta.ts` (new)
- Do:
  - `site.ts`: append `export const GUIDE_ROUTES` (path, title, approved, published, updated) for the five WS5 guides, defined BEFORE `INDEXABLE_ROUTES`; append `...GUIDE_ROUTES.filter((g) => g.approved).map(...)` as the last entries of `INDEXABLE_ROUTES` (`changeFrequency: "monthly"`, `priority: 0.5`). No other change to `site.ts`.
  - `meta.ts`: `guideMetadata(path, description)` returns `pageMetadata(...)` with the registry title, and overrides robots to noindex/nofollow when not approved. `guideStructuredData(path, description)` returns `{ "@context", "@graph": [Article, BreadcrumbList] }`; Article has `headline`, `description`, `inLanguage: "en-AU"`, `datePublished`, `dateModified`, `mainEntityOfPage`, `author: { "@type": "Person", name: "Basem", worksFor: { "@id": org } }`, `publisher: { "@id": org }`. No ratings, reviews, FAQPage or address.
  - `Guide.tsx`: one server component rendering a guide from a `GuideContent` object (eyebrow, h1, lead, answer, sections [{id, title, paragraphs, list?, table?}], sources [{label, url, date}], related [{href, label}]) with: hero, byline + updated date, "On this page" list, "In short" answer block, sections, a dated Sources list (external links `rel="noopener"`), related links, and the same closing CTA box as `/seo-vs-ai-search` (`RunCheck` + `BookLink`). Emits the JSON-LD script.
- Done when: `npx tsc --noEmit -p .` passes; `GUIDE_ROUTES` has 5 entries; only approved entries appear in `INDEXABLE_ROUTES`; the diff to `site.ts` is additions only plus the one spread line inside `INDEXABLE_ROUTES`.

### S2. Battery rebate explainer page
- Files: `src/app/battery-rebate-2027-installers/page.tsx` (new), `src/app/battery-rebate-2027-installers/content.ts` (written by WS5 Opus)
- Do: page renders `content.ts` through `Guide`, metadata from `guideMetadata`, includes the dated STC factor table and the NSW air conditioner section.
- Done when: typecheck passes; `findBannedClaims` on the content text returns no hits; every number in `content.ts` appears in a source listed in its `sources`; the page renders in `next build`.

### S3. Data study: pending page, mini-check input, run-on-100 command
- Files: `pipeline/leadgen/study.ts`, `src/content/studies/index.ts`, `src/content/studies/planned.ts` (new), `src/content/studies/README.md`, `src/app/research/[slug]/page.tsx`, `src/content/studies/study-check.ts` (new)
- Do:
  - Fix `writeStudyIndex`: the generated import must be `../../../pipeline/leadgen/study` (it writes `./study`, which does not resolve).
  - Add optional mini-check input: `MiniCheckRow { leadId, checkedAt, aiAnswersChecked?, aiAnswersNamingAnyInstaller? }` read from a JSON file (`--mini-check <file>`). When given, the study adds `metrics`: the share of AI answers that named any installer (count, suppressed under 5). Without the file, output is identical to today (the existing tests stay green).
  - `--limit 100` takes the first N own sites by `fetchedAt`.
  - `planned.ts`: `PLANNED_STUDIES` with the Sydney study (slug `sydney-installers-on-a-phone`, title, what will be checked, planned window, method draft). `/research/[slug]` renders a planned study as "Data pending": the method, what will be measured, the planned dates, and no numbers; always noindex.
  - `study-check.ts`: offline fixture test for the new input (median, suppression, anonymity) runnable with `npx tsx src/content/studies/study-check.ts`.
- Done when: `npm run leads:test` passes; `npx tsx src/content/studies/study-check.ts` passes; typecheck passes; `/research/sydney-installers-on-a-phone` builds and shows "Data pending" with noindex.

### S4. Four draft guides (noindex)
- Files: `src/app/{shared-vs-exclusive-solar-leads,leads-going-cold,missed-calls,google-reviews-for-installers}/{page.tsx,content.ts}`
- Do: same as S2, one page each, `approved: false`. Max 3 builders in parallel, one guide each.
- Done when: typecheck passes; each page source sets noindex via `guideMetadata`; no banned claims; Jaccard similarity of any two guides' body text (word 3-shingles) under 0.4.

### S5. LinkedIn calendar, partners, playbooks, content calendar, Chrome tasks
- Files: `ops/linkedin/README.md`, `ops/linkedin/calendar-2027-q1.md`, `ops/partners/README.md`, `ops/partners/targets.md`, `ops/partners/outreach-drafts.md`, `ops/seo/facebook-groups.md`, `docs/growth/content-calendar.md`, `docs/handoffs/chrome-tasks.md` (append a "WS5" section)
- Do: written by WS5 Opus (copy) with a builder only for formatting/tables.
- Done when: 12 LinkedIn drafts (4 weeks x 3) with source per figure and no identifiable business; partner list with category, why, public contact route (no personal emails), and offer; drafts pass Spam Act checklist; Chrome tasks numbered.

### S6. Checks and PR
- Full CI list from `.github/workflows/ci.yml`; draft PR to `main` with "Basem to do", "Needs from WS1/WS4".

## Changes during the build (12 Dec 2026)

- WS1 landed the guide-route hook (commit 0932e7e, merged here): `GUIDE_ROUTES` in `src/lib/site.ts` is `{ path, approved }` only, approved guides need a `ROUTE_LASTMOD` entry, and draft pages must contain `index: false` in their own source. Titles and dates moved to `src/app/research/_guide/registry.ts`.
- Noindex pages carry no canonical (`alternates: undefined`): `scripts/robots-guard.mjs` treats any prerendered page with a canonical as public.
- The guide CTA points at `/audit#check` (WS1: one Scorecard target).
- S5 re-graded twice; the second FAIL (unsourced lines in LinkedIn drafts 4, 6, 8) was fixed by the WS5 lead: opinion lines are labelled, and the calendar says unsourced lines are opinion only.
- Review counts dropped from the study (WS4, 12 Dec 2026): Places review counts may not be stored, so the mini-check input has no reviewCount and the study publishes no review figure.
