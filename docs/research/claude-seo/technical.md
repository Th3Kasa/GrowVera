# Technical SEO audit: www.growvera.com.au

Audited 2026-12-13 (live site) with AgriciDaniel/claude-seo 2.7.1: `seo-technical`, `seo-sitemap`, `seo-images`, `seo-hreflang` and the technical part of `seo-audit`. Source reviewed in `/home/user/GrowVera`, branch `claude/ws1-website` (includes the unmerged phone-number commit `e3efb23`, not yet live: live `llms.txt` and Organization JSON-LD carry no phone).

Method notes:
- Crawl: `crawl_site.py --max-pages 60`. 20 URLs found, all HTTP 200, crawl complete, no redirect chains, no broken internal links, robots status `ok`.
- The sandbox proxy is on loopback, so the tools refused to run until `CLAUDE_SEO_TRUSTED_PROXIES=127.0.0.1:43109` was set for those commands (the documented sandbox route in `seo-technical`). The first crawl without it returned `crawl_blocked_reason: ... unreachable_disallow_all`, which is a sandbox artefact, not a site fault.
- Requests were sequential with 1 s gaps. HTML for 11 pages was saved and run through `page_checks.py --file`.
- Not measured: Core Web Vitals (see the last section), rendered-DOM checks (no Chromium) and TLS certificate details (`transport_check.py` reports `tls: skipped: proxy configured`).

## 1. Summary scores

Scores follow the `seo-technical` output format: the share of checks passed, adjusted for severity. A category that could not be measured has no number.

| Category | Status | Score | Checks behind the score |
|---|---|---|---|
| Crawlability | pass | 90/100 | robots.txt 200, valid, sitemap declared and validated; AI crawlers fall through to `*` (allowed, deliberate); non-standard `Host:` line, deprecated sitemap tags (T-07, T-08) |
| Indexability | pass | 88/100 | 12 indexable pages carry a self-canonical, `index, follow`; drafts and `/book` are `noindex` by design; no canonical conflicts; drafts are linked from indexable pages (T-03) |
| Security | warn | 55/100 | HTTPS works; `www` over HTTP not redirected (T-01); no HSTS (T-02); no CSP (T-09); XFO, nosniff, Referrer-Policy and Permissions-Policy present |
| URL structure | pass | 95/100 | clean lowercase hyphenated paths, no query URLs in the sitemap, `/about/` to `/about` is one 308 hop, apex to `www` is one 301 hop |
| Mobile (HTML only) | pass (partial) | 80/100 | viewport meta present on every page; no mixed content; touch targets, font size and overflow need a render (not run) |
| Core Web Vitals | not measured | n/a | PSI rate-limited, CrUX and `lcp_subparts.py` need a key (T-04) |
| Structured data (detection) | pass | 85/100 | JSON-LD parses on every page, 0 invalid; Organization, WebSite, Service, FAQPage, BreadcrumbList, Person, AboutPage; full validation belongs to `seo-schema` (not run) |
| JS rendering (raw HTML only) | pass (partial) | 90/100 | `agentic_check.py`: `words_without_js: 1300`, `js_shell_marker: false`; 1,216 words in raw HTML on `/`; rendered vs served not compared (no Chromium) |
| IndexNow | not implemented | n/a | No key file. Deliberate and documented in `ops/seo/bing-webmaster.md` (T-18) |

**Technical score: 83/100**, over the 7 measured categories (unweighted mean). It is partial: Core Web Vitals and rendered checks are missing, so it is not a full `seo-audit` health score. Content, on-page and AI-readiness categories are outside this brief.

Other skills:

| Skill | Result |
|---|---|
| `seo-sitemap` | 92/100. One valid `urlset`, 12 URLs, 12 unique, all 200. Every drafted or `noindex` page is correctly absent. Findings: T-07. |
| `seo-images` | 88/100. 0 images missing alt on any page; AVIF or WebP is served via `Vary: Accept`; `next/image` with srcset; native lazy loading. Findings: T-05, T-13, T-15. |
| `seo-hreflang` | Not needed (details in section 4). |

## 2. Findings

Severity follows the skills' definitions: critical blocks indexing or causes penalties, high significantly affects rankings or trust, medium is an optimisation, low is backlog. There are no critical findings. `Surface` says where the change is made.

| ID | Severity | URL(s) | Evidence (exact output) | Source file in /home/user/GrowVera | Proposed fix |
|---|---|---|---|---|---|
| T-01 | high | `http://www.growvera.com.au/` | `transport_check.py`: `"id": "http-no-https-redirect"`, `"message": "The http:// address does not redirect to https://."`, `first_hop_status: null`, `final_url: "http://www.growvera.com.au/"`. Confirmed with curl through the proxy: `http://www.growvera.com.au/` returns `HTTP/1.1 200 OK` with `cache-control: s-maxage=31536000`. The apex does redirect: `http://growvera.com.au/` returns `HTTP/1.1 301 Moved Permanently`, `location: https://www.growvera.com.au/`. Caveat: tested through the sandbox proxy, so recheck once with a direct `curl -I http://www.growvera.com.au/` from a normal network. | None in the repo. `cloudflare.config.ts` declares no domains; the custom domain is attached in the Cloudflare dashboard. Surface: Hosting/DNS. | In the Cloudflare zone for growvera.com.au turn on SSL/TLS > Edge Certificates > "Always Use HTTPS", or add a Redirect Rule `http` to `https` (301/308) for `www`. Nothing in the app needs to change. |
| T-02 | medium | all pages | `transport_check.py`: `"id": "hsts-missing"`, `"Strict-Transport-Security was not sent."`. Live headers: `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `permissions-policy: camera=(), microphone=(), geolocation=()`, and no `strict-transport-security`. | `next.config.ts` `headers()` (the same block that already sets the four headers above). | Fix T-01 first. Then add `{ key: "Strict-Transport-Security", value: "max-age=31536000" }`. Do not add `includeSubDomains` or `preload` until every subdomain used for mail or other services is confirmed HTTPS-only. `scripts/hosting-check.mjs` `SECURITY` (lines 35-40) only asserts the four existing headers, so it will not fail. Add HSTS to that map to lock it. Alternative: set it at the edge in Cloudflare (SSL/TLS > Edge Certificates > HSTS). Security headers are a trust matter, not a confirmed ranking signal. |
| T-03 | medium | `/hvac`, `/solar-and-battery`, `/battery-rebate-2027-installers`, `/seo-vs-ai-search`, plus the drafts themselves | Indexable pages link to unapproved drafts that are `noindex`. `/leads-going-cold`: 1 inlink each from `/hvac`, `/solar-and-battery` and `/battery-rebate-2027-installers`. `/google-reviews-for-installers` is linked from `/seo-vs-ai-search`. Draft metadata (`/missed-calls`, `/shared-vs-exclusive-solar-leads`): `robots: noindex, nofollow`, no canonical (`page_checks.py` ids `noindex`, `missing-canonical`, `nofollow`). `GUIDE_ROUTES` has all four with `approved: false`. The crawl confirms they are live and public (HTTP 200). | Links: `src/components/landing/IndustryView.tsx:224`; `src/app/seo-vs-ai-search/page.tsx:104`; `src/app/battery-rebate-2027-installers/content.ts:74`; `src/app/missed-calls/content.ts:77-78`; `src/app/shared-vs-exclusive-solar-leads/content.ts:82`. Approval switch: `src/lib/site.ts` `GUIDE_ROUTES` (line 122). | Owner decision needed, not a code decision. Either (a) approve the guides, which means flipping `approved: true` in `GUIDE_ROUTES`, adding a `ROUTE_LASTMOD` entry and dropping the `alternates`/`robots` overrides in each `page.tsx` as the comment in `src/app/missed-calls/page.tsx` describes; or (b) remove the four inbound links until approval so visitors and crawlers are not sent to pages deliberately kept out of search. The `noindex` is correct while they remain drafts, so do not change it. |
| T-04 | medium (unmeasured) | `/` | `pagespeed_check.py`: `"error": "PSI rate limit exceeded. No API key was used, so this request shared Google's public keyless quota."` for mobile and desktop. `lcp_subparts.py`: `Error: Google API key not configured.` `preload_check.py` score 50: no speculation rules, `fetchpriority_high: 0`, `preload_lcp_candidate: false`. Indicators only: home HTML 175,940 bytes (limit 2 MB), pricing 472,414 bytes, about 195 KB compressed JS and 8 KB CSS across 16 first-load assets, 639 DOM nodes. | n/a | Run PSI and CrUX with a Google API key (needs credentials, listed below) before treating CWV as pass or fail. The home hero has no image, so the LCP element is probably the H1 text and the `fetchpriority` hint from `preload_check.py` would not apply. Confirm in PSI. |
| T-05 | low | `/hvac`, `/solar-and-battery` (also `/`, `/about`, `/book`, `/pricing`) | `page_checks.py`: `first-image-lazy-loaded` (Medium) on 7 pages, plus `images-missing-dimensions`, e.g. `loading="lazy" on /_next/image?url=%2Fvisuals%2Fsolar-battery-home.jpg&w=3840&q=75`. Review: probably a false positive. The photo is the editorial band after the hero section (`IndustryView.tsx:64-70`), uses `fill` inside a 21:9 `aspect-ratio` box so there is no layout shift, and on `/`, `/about`, `/book` and `/pricing` the "first image" is a 48-96 px thumbnail or avatar. | `src/components/landing/IndustryView.tsx:67` | No change needed. If PSI later shows the photo band as the LCP element on desktop, add `priority` to that `<Image>`. Do not add it speculatively. |
| T-06 | low | all pages | Six font files are preloaded on every page (`Link: </_next/static/media/dm-sans-latin-400-normal...woff2>; rel=preload; as=font` x4 DM Sans weights, 2 Barlow weights), including `noindex` pages and the 404. | `src/app/layout.tsx` (`localFont` blocks, lines 15-34) | Optional. On hosts where the weights 500 and 600 are barely used, set `preload: false` on those `localFont` entries so only the weights in the first viewport compete with the LCP element. Check in PSI first. |
| T-07 | low | `/sitemap.xml` | `sitemap_discovery.py --expand`: `lastmod_count: 12`, `lastmod_identical_share: 0.75`, `lastmod_most_common: "2026-12-13"`, `lastmod_oldest: "2026-12-12"`. `<changefreq>` and `<priority>` present on all 12 URLs (ignored by Google). | `src/lib/site.ts` `ROUTE_LASTMOD` (line 102) and `INDEXABLE_ROUTES`; `src/app/sitemap.ts` | `ROUTE_LASTMOD` is hand-set, which is correct as long as a date is bumped only on a real content change. 9 of 12 pages sharing today's date suggests a blanket bump. Keep real dates per page. Optionally drop `changeFrequency` and `priority` from `src/app/sitemap.ts`. Nothing in `scripts/seo-check.ts` asserts them (grep found no match). |
| T-08 | low | `/robots.txt` | Body ends with `Host: www.growvera.com.au` after the `Sitemap:` line. `Host:` is a legacy Yandex-only directive, not part of RFC 9309 and ignored by Google and Bing. Rules are otherwise valid: `Allow: /`, `Disallow: /admin`, `/api/`, `/report/`, `/buy/`, `/demo/`, `/unsubscribe`; `Sitemap: https://www.growvera.com.au/sitemap.xml`. | `src/app/robots.ts` (`host: CANONICAL_HOST`) | Optional: remove `host`. Harmless; `agentic_check.py` raised no `nonstandard_user_agent_lines` issue. |
| T-09 | low | all pages | `transport_check.py`: `"id": "csp-missing"`, `"No Content-Security-Policy header is sent."` The site uses inline JSON-LD and inline scripts, so a CSP needs hashes or nonces. | `next.config.ts` `headers()` (CSP for `/demo` is checked separately by `scripts/demo-csp-check.ts`) | Backlog. If wanted, start with `Content-Security-Policy-Report-Only` and a conservative policy before enforcing. A trust matter only, not a ranking signal. |
| T-10 | low | `/apple-touch-icon.png`, `/manifest.webmanifest` | Both return `HTTP/2 404`. Present: `/favicon.ico` (200, `image/vnd.microsoft.icon`), `/icon` (200, PNG 32x32), `/icon.svg`. | `src/app/icon.tsx` exists; no `apple-icon` route | Optional: add `src/app/apple-icon.tsx` (180x180) so iOS home-screen and link previews do not 404. No manifest needed. |
| T-11 | info | `/hvac`, `/solar-and-battery` | The industry JSON-LD graph repeats a stub `Organization` with the same `@id` as the site-wide node (`"@id": "https://www.growvera.com.au/#organization"`, `name`, `url` only) next to the full one from the layout. A `ProfessionalService` node is also added with no address, which fits the owner decision (no street address). `FAQPage` is mirrored from visible FAQs on `/`, `/pricing`, `/hvac`, `/solar-and-battery`; Google limits FAQ rich results to a few site types, so expect no rich result. | `src/lib/landing/schema.ts` (lines 20-30) | No change needed. Same `@id` merges cleanly. Keep FAQ text identical to the visible text, as the file comment already says. |
| T-12 | info | `/book` and `/book?plan=never-miss-a-job`, `?plan=pipeline`, `?plan=stop-the-leaks` | `crawl_site.py` `duplicate_titles`, `duplicate_descriptions` and `duplicate_h1s` each list these 4 URLs (title `Book a Free Call for Solar & HVAC Installers \| GrowVera`, H1 `Talk to Basem`). All carry `robots: noindex, follow`; none has a canonical. | `src/app/book/page.tsx:32` (`alternates: undefined`) | No change. `noindex` already keeps them out, and the `alternates: undefined` choice is deliberate so `scripts/robots-guard.mjs` (any page with a canonical is treated as public) passes. |
| T-13 | low | `/`, `/hvac`, `/solar-and-battery` | `crawl_site.py`: home `images_total: 10`, `images_missing_alt: 3`. `parse_html.py`: 3 search-mock thumbnails (64x64, `rooftop-colorbond.webp`, `battery-garage.webp`, `suburb-rooftops.webp`) have `alt: ""` and `decorative: false`. The 7 motion chips are `decorative: true`. | `src/components/visuals/SearchResultsMock.tsx:57` | The mock is decorative, so `alt=""` is right. To stop tools counting them, add `aria-hidden="true"` or `role="presentation"` on those `<Image>` elements (or the mock wrapper). Do not invent descriptive alt text for them. |
| T-14 | info | `/receptionist`, `/ai-visibility/for/hvac`, `/services` and other retired paths | Permanent redirects are `HTTP/2 308` (e.g. `/receptionist` to `/audit`, `/ai-visibility/for/hvac` to `/hvac`, `/services` to `/`), single hop. | `next.config.ts` `redirects()` | None. 308 is a permanent redirect Google treats like 301. |
| T-15 | low | `/hvac`, `/solar-and-battery` | The `src` fallback on `next/image` is the widest size: `/_next/image?url=%2Fvisuals%2Fsolar-battery-home.jpg&w=3840&q=75` is a 519,318-byte WebP, but a browser uses `srcset` (the 1200w variant is 183,773 bytes AVIF). Source masters: `public/visuals/solar-battery-home.jpg` 656,011 bytes; `hvac-condenser-side-path.jpg` 502,839 bytes. Even the 64 px thumbnails carry `src=...&w=3840` (4,073 bytes, small). | `src/components/landing/IndustryView.tsx:67`; `public/visuals/*.jpg` | Low risk because browsers and Googlebot use `srcset`. If a non-srcset client matters, re-export the two photo masters at about 2400 px wide so the largest variant is smaller. Do not rename or reshoot. |
| T-16 | low | `/privacy`, `/terms`, `/disclaimer` | `page_checks.py` on `/privacy`: `title-too-short`, `25 characters: Privacy Policy \| GrowVera`. Crawl title lengths: `/disclaimer` 21, `/privacy` 25, `/terms` 27 (limit 30). | `src/app/privacy/page.tsx:7`, `src/app/terms/page.tsx:9`, `src/app/disclaimer/page.tsx:8` | Legal pages are lawyer-gated. Report only: no wording change proposed. Short titles on legal pages carry no SEO cost. |
| T-17 | low | `/sitemap.xml`, `/llms.txt` | Not a defect. Live `llms.txt` has no phone line and live Organization JSON-LD has no `telephone`; the unmerged branch adds `phone: "02 8776 6399"` and `telephone: "+61287766399"` in `src/lib/site.ts`. | `src/lib/site.ts` (diff vs `origin/main`) | After merge and deploy, verify: the home `Organization` node shows `telephone: +61287766399` (the number comes from the business line, not a personal mobile), `llms.txt` carries the number, and it matches the footer. Re-run `page_checks.py` on `/` afterwards. |
| T-18 | low | site root | No IndexNow key file; `ops/seo/bing-webmaster.md` says: "We have not added an IndexNow key file to the site." Only Bing, Yandex and Naver use it. | `ops/seo/bing-webmaster.md` | Keep skipped unless the owner wants it. It would need a key file at the site root and the developer's involvement, as that file already states. |

Observed and fine (no action): `/nonexistent-xyz` returns a true `404` with `<meta name="robots" content="noindex">`; `/about/` returns `308 /about`; apex `https://growvera.com.au/` returns `301 https://www.growvera.com.au/`; `<html lang="en-AU">`; Open Graph and Twitter tags complete with a 1200x630 image and alt text; canonical host consistent; `sitemap.xml` and `robots.txt` return 200 with correct types; `x-robots-tag` absent (no header-level noindex); server stack is a Cloudflare Worker, with no PHP signal and no `X-Powered-By`, so the PHP RCE advisory in `references/stack-cve-exposure.md` does not apply. The deployed build id is exposed in `x-vinext-build-id`, which is not sensitive. Prerendered HTML is edge-cached with `s-maxage=31536000` and `x-vinext-cache: HIT`; the sitemap's current `lastmod` and the fresh content show deploys do refresh it.

## 3. Sitemap detail (`seo-sitemap`)

| Check | Result |
|---|---|
| Discovery | `found`: `https://www.growvera.com.au/sitemap.xml` (declared in robots.txt, `kind: urlset`, valid). Common fallbacks `sitemap_index.xml`, `sitemap-index.xml`, `wp-sitemap.xml` return 404, which is expected (no index needed at 12 URLs). |
| Size and limits | 1,913 bytes, 12 URLs, 0 duplicates, 0 invalid `loc`, 0 cross-host, 0 redacted URLs. Far below the 50,000 URL and 50 MB limits. |
| URL status | All 12 sample URLs returned 200 in the crawl, with no redirects. |
| Coverage | Crawl found 20 URLs; 8 are not in the sitemap and all are intentionally excluded: `/book` plus 3 `?plan=` variants (`noindex, follow`) and the 4 unapproved guides (`noindex, nofollow`). No noindexed URL is in the sitemap and no indexable page is missing. |
| lastmod | Valid W3C dates; see T-07. |
| Deprecated tags | `changefreq` and `priority` present; see T-07. |
| Image, video, news extensions | None used, none needed. |
| Location-page quality gates | Not applicable: there are no location pages. |

## 4. Hreflang (`seo-hreflang`): not needed

- The site is one language and one market: `<html lang="en-AU">`, `inLanguage: en-AU` in the WebSite JSON-LD, `areaServed: Australia`. `parse_html.py` reports `hreflang: {count: 0}` on every page checked.
- There is one host: the apex 301s to `www`, so there is no regional or alternate domain, no `/fr/` style paths and no machine translation.
- Adding a self-referencing `en-AU` hreflang or `x-default` would not change indexing. If a self-referencing hreflang were ever added, it would have to match the canonical exactly. Note the canonical on `/` is `https://www.growvera.com.au` with no trailing slash while the served URL has one; `page_checks.py` treats that as self-referencing.
- Revisit only if a second language or country (for example NZ) is added. The `references/*` files (cultural profiles, locale formats, parity, machine-translation QA) did not apply.

## 5. Images detail (`seo-images`)

| Metric | Status | Count (pages: `/`, `/hvac`, `/solar-and-battery`, `/about`, `/book`, `/pricing`; 37 images) |
|---|---|---|
| Total images | - | 10, 9, 9, 1, 5, 3 |
| Missing alt attribute | pass | 0 on every page |
| Empty alt, not marked decorative | low | 3 per home or industry page (search-mock thumbnails, T-13) |
| Oversized | pass | Largest served at a real layout width: 183,773 bytes (1200w AVIF hero band), under the 200 KB hero target. Fallback `src` 3840w 519,318 bytes (T-15). |
| Wrong format | pass | `served_format` is `avif` for all raster thumbnails and avatars and `webp` for the two photos. `Vary: Accept` negotiation is on. No `.jpg` URL needs conversion. |
| No dimensions | pass | 2 `fill`-mode photos have no width and height by design; their container has `aspect-ratio: 21 / 9`, so there is no layout shift. |
| Lazy loading | pass | Native `loading="lazy"` with `decoding="async"`. No `fetchpriority="high"` anywhere; not needed unless an image turns out to be the LCP element (T-05). |
| File names | pass | Descriptive and hyphenated: `solar-battery-home.jpg`, `hvac-condenser-side-path.jpg`, `rooftop-colorbond.webp`. |
| CDN | pass | Served by Cloudflare through `/_next/image`. |

Alt text reads as description, not keywords (e.g. "Solar panels on the tiled roof of a brick house, with a home battery on the side wall, late afternoon"). The pages also caption the photos as "Illustrative AI-generated image, not a client job.", which is the on-page disclosure. The IPTC `DigitalSourceType` embedding in `seo-images` is a Merchant Center requirement and does not apply (no product feed). `iptc_ai_label.py`/`exiftool` was not run.

## 6. Constraints respected

- No fix above changes copy in `src/lib/claims.ts`-governed text, adds a guarantee, timing promise, engine name or loss claim, or touches strings asserted by `scripts/*check*`. The only locked-test interaction is `scripts/hosting-check.mjs` `SECURITY` (adding HSTS there is additive).
- No GrowVera client numbers or names are proposed; the founder is referred to by first name only, as the site does.
- Legal pages (`/privacy`, `/terms`, `/disclaimer`) are reported (T-16) with no wording change.

## 7. Not applicable / needs credentials

| Skill or tool | What was not run | What it needs |
|---|---|---|
| `pagespeed_check.py` (PSI mobile and desktop) | Returned `PSI rate limit exceeded` for both strategies (keyless quota) | A Google API key (`GOOGLE_API_KEY`, or `--api-key-stdin`) |
| `lcp_subparts.py` | `Error: Google API key not configured.` | Google API key with CrUX API enabled; the site may also lack enough traffic for CrUX field data |
| `crux_history.py`, `gsc_inspect.py`, `seo-google` | Not run | Google API credentials and a verified Search Console property for www.growvera.com.au |
| `render_page.py` rendered DOM, `js_gap`, `capture_screenshot.py`, `analyze_visual.py`, `seo-visual`, touch-target and above-the-fold checks | `content: null`, no rendered comparison, `js_gap` unavailable | Chromium (Playwright). The raw-HTML substitute `agentic_check.py` passed (1,300 words without JavaScript) |
| `transport_check.py` TLS section (certificate validity, expiry, `www` coverage, HSTS preload) | Output `"tls": {"skipped": "proxy configured"}`; the HTTP to HTTPS result (T-01) came through the proxy and should be rechecked directly | A network path without the sandbox proxy |
| Back-button hijacking check | Needs a rendered browser to see `history.pushState` behaviour; the home HTML has 6 inline `<script>` tags and 3 async module scripts, none inspected for `pushState` | Chromium |
| `seo-schema` validation, `seo-agentic` (Lighthouse Agentic Browsing), `seo-geo`, `seo-local`, `seo-backlinks`, `seo-cluster`, `seo-sxo`, `seo-content` | Outside this brief (technical only); structured data was only detected, not validated against Google's rich-result rules | Not credentials: a separate run |
| `seo-images` image SERP analysis; `iptc_ai_label.py` and `exiftool`/`cwebp` optimisation | Not run | DataForSEO MCP; local image tools; no assets were modified |
| DataForSEO (`on_page_lighthouse`, technologies) | Not available in this session | DataForSEO MCP account |
| Full-site `seo-audit` orchestration (scored health report, `audit-data.json`, PDF) | Not produced; the brief asks for one markdown file | n/a |
