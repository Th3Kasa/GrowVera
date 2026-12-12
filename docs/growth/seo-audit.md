# SEO technical audit

Date: 10 Dec 2026
Plan step: B2 (docs/growth/PLAN.md). Handover: section "B. SEO system", item 2.
Method: static checks in `scripts/seo-check.ts` (`npm run seo:check`). The site was not booted. No browser was run.

## What was checked

1. **Sitemap coverage** (in `npm run seo:check`). Every static `app/**/page.tsx` is either in `INDEXABLE_ROUTES` (src/lib/site.ts) or in `PRIVATE_ROUTES` (scripts/seo-check.ts). Every dynamic page route is in `DYNAMIC_ROUTES` with a reason, sets `index: false` and is not in the sitemap. Every indexable route has a page file.
2. **Private pages.** Each private route with a page file is missing from the sitemap and sets `robots: index: false`, in its page or a layout above it.
3. **Canonicals.** Every indexable page calls `pageMetadata()`, which sets the canonical.
4. **Structured data.** The JSON-LD from `structuredData()` and the industry pages parses as JSON and uses `https://schema.org`.
5. **robots.txt.** The disallow list covers `/admin` and `/api/`.
6. **public/llms.txt.** The file exists. It has no banned claims. Every `https://www.growvera.com.au/...` link points to an indexable route.
7. **Internal links.** A one-off grep on 10 Dec 2026, not part of `seo:check`: every `href="/..."` in `app/` and `components/` pointed to an indexable route. The rendered link check is `scripts/link-check.mjs` in CI.
8. **LCP is never a video.** A one-off grep on 10 Dec 2026 for `<video` and `LoopVideo`, not part of `seo:check`, plus the LCP table measured in the design session (`handover.md` at the repo root). Not re-measured here: no browser run in this session.

## What passed

- 18 page files: 11 indexable, 6 private (`/admin`, `/admin/login`, `/admin/queue`, `/audit/received`, `/buy/success`, `/unsubscribe`), 1 dynamic (`/research/[slug]`, no pages built until a study is approved).
- Private pages: `/admin`, `/admin/login`, `/audit/received`, `/buy/success`, `/unsubscribe`. None is in the sitemap. Each is `noindex`.
- Sitemap: 11 URLs, matching `INDEXABLE_ROUTES`.
- Canonicals: all 11 indexable pages call `pageMetadata()`.
- JSON-LD: the site and industry roots parse and declare `https://schema.org`.
- robots.txt: disallows `/admin` and `/api/`.
- llms.txt: 10 growvera.com.au links, all to indexable routes. No banned-claim hits.
- Internal links (one-off grep): all pointed to indexable routes.
- LCP: `LoopVideo` sets `preload="none"`, has no `priority` and no `autoplay`. Playback starts near the viewport. The LCP table in `handover.md` (design session) shows H1 on the home page at 1280 px, and P at 375 px. Industry pages show P at 1280 px. No video is the LCP element.

## Fixes made

| File | Change |
|---|---|
| `scripts/seo-check.ts` | Added page-file coverage in both directions, a `PRIVATE_ROUTES` list with a reason for each route, a noindex check for private routes, a canonical check, a JSON-LD `@context` check, a robots check for `/admin` and `/api/`, and a check that every llms.txt link is an indexable route. |

No site files changed. The audit found no public page missing from the sitemap, so no route was added and no noindex was needed.

## Not fixed, listed

| Issue | Impact | Suggested fix | Owner |
|---|---|---|---|
| Rendered HTML was not checked. `scripts/seo-html-check.mjs` needs a built app. | Canonical and meta tags in real HTML are unverified. | Run the rendered check after the next build on a preview deploy. | SEO agent, with a built app |
| JSON-LD in `src/lib/tiers.ts`, `src/lib/plans.ts`, and inline in `src/app/how-we-check/page.tsx` and `src/app/seo-vs-ai-search/page.tsx` has no assertion. | Malformed or wrong `@context` there would not fail the check. | Add `@context` and JSON parse checks for each block. | SEO agent |
| LCP was not re-measured. The table in `docs/handoffs/2026-12-10-design-loop.md` is from the design session. | A later layout change could move the LCP element. | Run `motioncheck.cjs` against the live site after each design change. | Design or QA agent |
| `/disclaimer` is in the sitemap but not in `public/llms.txt` "Key pages". | Minor: AI assistants see one fewer legal link. | Add a line for `/disclaimer` to `public/llms.txt`. | SEO agent |
| `src/lib/schema.ts` is the Airtable schema, not JSON-LD. | None. Noted so nobody checks the wrong file. | None. | None |

## Search Console

Search Console data is not available yet. The owner must verify the growvera.com.au domain first, using the DNS TXT record in `ops/seo/search-console.md`. Until then, this audit cannot report indexing status, impressions, clicks or rankings. Submit `https://www.growvera.com.au/sitemap.xml` after verification.
