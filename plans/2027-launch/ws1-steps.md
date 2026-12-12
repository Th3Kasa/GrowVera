# WS1 build steps

Written 12 Dec 2026 by the WS1 session from `ws1-website.md`. Each step is one Haiku `builder`, graded by a fresh `checker`. Max 3 in parallel, never two on one file. Copy strings come from the WS1 session after the `growvera-copy` pass; builders place them verbatim.

Every step's "Done when" includes: `npx tsc --noEmit -p .` passes, `npm run seo:check` passes, and only the listed files changed (`git diff --stat`).

## Batch A (parallel)

### S1. Footer column labels are not headings (defect 1)
- Files: `src/components/Footer.tsx`
- Do: the three column labels "Navigate", "Industries", "Legal & contact" become `<p>` with the same classes and style. Nothing else changes.
- Done when: `grep -c "<h2" src/components/Footer.tsx` is 0; the three labels still render with `text-sm font-semibold mb-4` and white colour.

### S3. One text node for animated figures (defect 3)
- Files: `src/components/motion/CountUp.tsx`, `scripts/seo-html-check.mjs`
- Do: CountUp renders the figure once: a single `<span ref className="tnum">{shown}</span>` whose server HTML is the final text. Remove the `sr-only` twin and the `aria-hidden` clone. Add an assertion to seo-html-check: the visible text of `/` and `/book` (strip tags) never contains a figure doubled back to back (e.g. `A$60A$60`), using a regex like `/(A\$[\d,.]+)\s*\1/`.
- Done when: `grep -c sr-only src/components/motion/CountUp.tsx` is 0; the new assertion exists; the check would fail on the old markup (state the regex and show it matching `A$60A$60` with `node -e`).

### S5. Sitemap lastmod from one dated map, /book out of the sitemap (defects 7, 8)
- Files: `src/lib/site.ts`, `src/app/sitemap.ts`, `scripts/seo-check.ts`
- Do: in `site.ts` add `export const ROUTE_LASTMOD: Record<string, string>` (ISO `YYYY-MM-DD`), one entry per path in `INDEXABLE_ROUTES`, all `"2026-12-12"` for now. Remove `/book` from `INDEXABLE_ROUTES`. `sitemap.ts` adds `lastModified: ROUTE_LASTMOD[route.path]` to each entry. In `seo-check.ts`: replace the line asserting `lastModified === undefined` with an assertion that every sitemap entry has `lastModified` matching `/^\d{4}-\d{2}-\d{2}$/` and not after today; replace "sitemap lists /book" with "sitemap does not list /book"; change the count `9 + INDUSTRIES.length` to `8 + INDUSTRIES.length` and its comment. Add a comment above `ROUTE_LASTMOD`: "Bump a page's date when its visible content changes. A route in INDEXABLE_ROUTES without an entry fails seo:check."
- Done when: `npm run seo:check` passes; `ROUTE_LASTMOD` has exactly the `INDEXABLE_ROUTES` paths.

## Batch B (parallel, after A)

### S2. One Scorecard target (defect 2)
- Files: `src/components/Navbar.tsx`, `src/components/landing/IndustryView.tsx`
- Do: Navbar `CHECK_HREF` becomes `"/audit#check"`. In IndustryView, the RunCheck in section 2 ("The three checks") points to `#hero-check` (the nearer form, above it); `StepsPricingSection` keeps `#check` (the closing form, below it). Rename `FORM_ANCHOR` usage accordingly with two named constants and a one-line comment each.
- Done when: `grep -rn '"/#check"' src/components` returns nothing; IndustryView has both `#hero-check` and `#check` targets, and `id="hero-check"` and `id="check"` forms still exist.

### S4. Sample consistency and the credit line (defect 6)
- Files: `src/lib/samplePreview.ts`, `src/components/home/sections.tsx`
- Do: `SCORECARD_SAMPLE.ai.namedInstead` lists the same three names the solar chat sample names: `[SAMPLE_BUSINESSES.solar2, SAMPLE_BUSINESSES.solar3, F.solmoor.name]`. In sections.tsx the monthly step text becomes: `` `3-month minimum, then month to month. Start either monthly plan within 14 days and the ${planPriceLabel(overhaulPlan)} comes off month 1.` ``
- Done when: every name in `CHAT_SAMPLES.solar.names` is in `SCORECARD_SAMPLE.ai.namedInstead` (show with a `npx tsx -e` one-liner); the sections.tsx string matches.

### S7. Founder block reads the proof slots (defect 9)
- Files: `src/components/FounderNote.tsx`, `src/content/proof.ts`
- Do: FounderNote shows `PROOF.founderPhoto` (Next `<Image>` 64px, rounded, alt from data) when set, else the existing monogram (never a stock or placeholder face). Below the name line it shows `PROOF.founderBio` when set (max three lines, plain text), else the current line. When `PROOF.socialLinks` has an entry labelled `LinkedIn`, render "LinkedIn" as a link (`rel="me noopener"`, new tab, sr-only "(opens in a new tab)"). In proof.ts add `founderName: null as string | null` with the comment "Full name as Basem wants it shown. Blocked by the legal-name rule in src/lib/claims.ts until Basem decides (WS1 PR)."; FounderNote uses `PROOF.founderName ?? SITE.founderFirstName`. All fields stay null/empty.
- Done when: with the data empty, `/book` HTML is unchanged apart from nothing (check with `npx next build` not needed; render check is in the checker's grep of the component logic); typecheck passes.

## Batch C (after B; copy strings from the WS1 session)

### S6. /book: call length, time zone, privacy line, noindex (defect 7)
- Files: `src/app/book/page.tsx`, `scripts/seo-html-check.mjs`
- Do: metadata keeps title and description but `robots: { index: false, follow: true }` and no `alternates.canonical` (so `scripts/robots-guard.mjs` skips it). Under the lead add the copy line given in the step prompt. Under the calendar add the privacy line given in the step prompt, linking `/privacy`. In seo-html-check assert `/book` has `noindex` in its robots meta.
- Done when: seo-html-check contains the new assertion; the two lines are in the page verbatim.

### S8. Breadcrumbs and Article data (defect 10)
- Files: new `src/components/Breadcrumbs.tsx`, `src/components/landing/IndustryView.tsx` (use the shared component), `src/app/how-we-check/page.tsx`
- Do: a server component `Breadcrumbs({ items: {name, href?}[] })` rendering the existing IndustryView markup (nav aria-label="Breadcrumb", ol, last item aria-current="page"). IndustryView uses it. /how-we-check renders it at the top of the page (Home › How it works) above MethodHero's content (pass via a wrapper, not by editing MethodHero). JSON-LD BreadcrumbList already exists on both.
- Done when: both pages import the component; `grep -c 'aria-label="Breadcrumb"'` in the build output of /how-we-check and an industry page is 1 (checker may grep source instead).

### S9 to S12. Page copy (home H1 and founder, industry pages, /how-we-check, /seo-vs-ai-search)
Written in full by the WS1 session after the research and the growvera-copy pass; each is its own step below once written.

### S13. README and AGENTS.md intro
- Files: `README.md`, `AGENTS.md` (intro paragraph only)
- Do: positioning line from the WS1 session.

### S14. Chrome tasks
- Files: `docs/handoffs/chrome-tasks.md` (append a "WS1" section)

## Not built here (owned elsewhere or blocked)
- Defect 4 (ScorecardForm whitespace): WS2.
- Defect 5 (sample domains): all ten `.com.au` sample domains returned 404 from the .au RDAP service on 12 Dec 2026 (endpoint verified with a registered domain), so they are unregistered today. Switching to the reserved `.example` TLD needs WS2 to relax `scripts/pricing-check.ts:238`. Listed under "Needs from WS2".
- Turnaround line ("Emailed within 2 business days") and "15-minute" call length: both match banned patterns in `src/lib/claims.ts` (WS2). Needs from WS2.
- Founder full name: blocked by the `legal name` rule in `src/lib/claims.ts` (owner decision, PR #23). Basem to decide.
