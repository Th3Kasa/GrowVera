# WS1 copy rewrite: sell the problem, say it once, keep it SEO-sound

Owner ask (13 Dec 2026): copy must sell the problem, not repeat itself across pages ("repeats tell clients we ran out of things to say"), stay SEO-supported. The ABN is shown once in the footer and on the legal pages only.

Inputs (read before writing):
- `docs/research/claude-seo/duplicate-copy.md` (the repeat list, with source files)
- `docs/research/claude-seo/schema-geo-local.md`, `technical.md`, `strategy.md`
- `/home/user/coreyhaines31/marketingskills/skills/copywriting/SKILL.md` and `copy-editing/SKILL.md`
- `ops/icp.md` (who reads this), `src/lib/claims.ts` (the gate)

## Rules for every page

1. Problem first. Each page opens on the reader's problem in their words (homeowner enquiries that go quiet, a quote that never gets a reply, a phone number buried on mobile, few or old Google reviews next to a rival's), then the cost of leaving it, then GrowVera as the fix, then one next step.
2. One angle per page. No two pages share a lead, H2 or paragraph. The table below sets each page's angle.
3. Shared lines, once. A reassurance line ("free, no logins", "Basem checks every Scorecard by hand", plan prices) appears at most once per page, and its wording differs between pages. Shared components that render the same copy on several pages take a per-page prop instead.
4. SEO-supported. Keep each page's primary keyword in the title, H1 (except home, whose H1 is an owner decision and stays), the first 100 words, and one H2. Keep answer-first blocks (40-60 words) under question H2s. Keep titles <= 60 chars, meta <= 160, FAQs 6-8 per landing page, page-to-page similarity < 0.4 (`scripts/landing-check.ts`). Change `ROUTE_LASTMOD` in `src/lib/site.ts` only for pages whose visible copy changed.
5. Hard limits: no invented numbers, testimonials, clients, guarantees, timing promises, engine names or causal loss claims (claims gate). No surname. No "we'll call you". Locked strings in `scripts/seo-html-check.mjs`, `link-check.mjs`, `pricing-check.ts`, `how-we-check-check.ts`, `landing-check.ts` stay unless the test changes in the same commit with a reason. Legal pages and `src/lib/consent.ts` are out of scope.

## Page angles

| Page | Primary keyword | Angle (the one problem it sells) |
|---|---|---|
| `/` | installer enquiries | Homeowners judge an installer before anyone replies: the site path, the reviews, the answer. Overview, links out to each angle. |
| `/solar-and-battery` | solar installer leads | 2027 battery rebate demand: homeowners collect three quotes and pick the one that answers clearly first. |
| `/hvac` | ducted air conditioning leads | Hot-day spikes: enquiries land when the team is on roofs, and the quote that comes back first wins. |
| `/how-we-check` | installer scorecard | Transparency: exactly what is checked, how, and what is not. No selling beyond one CTA. |
| `/audit` | free website check for installers | What you send, what comes back, what it looks like. Shortest page. |
| `/about` | founder | The story (keep the H2 and the 450 clients / 60-80 questions facts). |
| `/seo-vs-ai-search` | SEO vs AI search | Education: what changed in how homeowners search, what it means for installers. |
| `/pricing`, `/book` | WS2 | Plan copy said once, comparison table without repeated bullets. |
| Guides | WS5 | Guide shell CTA varied per guide. |

## Split

- WS1 (this branch, `claude/ws1-website`): home, industry pages (`IndustryView.tsx`, `src/lib/landing/industries.ts`), how-we-check, audit, about, seo-vs-ai-search, `src/lib/freeCheck.ts`, `FounderNote.tsx`, `Footer.tsx` (drop the brand-column ABN; the bottom bar stays, tests lock it), Organization and ProfessionalService JSON-LD (schema F-01, F-02, F-05).
- WS2 (own branch): `src/lib/plans.ts`, `tiers.ts`, `src/components/home/sections.tsx` StepsPricingSection (make its copy a prop or vary it so home, hvac and solar differ), `/pricing`, `/book`, pricing JSON-LD (F-04).
- WS5 (own branch): `src/app/research/_guide/*` (per-guide closing CTA instead of one block, Article `image`, dateModified matching lastmod), guide `content.ts`, `public/llms.txt` (battery-rebate line, F-13).
- WS6 (own branch): technical batch (HSTS held until Cloudflare "Always Use HTTPS" is live, apple-icon, sitemap, robots).

## Done when

- `duplicate-copy.md` items 1-12 are gone or reduced to one per page with varied wording (consent text excepted).
- ABN visible text: footer bottom bar on every page, plus legal pages. Nowhere else.
- Full check list passes (AGENTS.md checks plus seo:check, landing-check, next build + seo-html-check + link-check, vite build).
