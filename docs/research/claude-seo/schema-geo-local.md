# GrowVera: schema, GEO, agentic and local audit

Target: https://www.growvera.com.au (live, fetched 2026-12-13). Method: AgriciDaniel/claude-seo skills `seo-schema`, `seo-geo`, `seo-agentic`, `seo-local` (method only). Source repo `/home/user/GrowVera`, branch `claude/ws1-website` (commit e3efb23 adds the business phone, not yet live). Nothing was changed outside this file.

Honest limits up front:
- Lighthouse Agentic Browsing was not run: PageSpeed Insights returned HTTP 429 (shared anonymous quota used up) and Chromium is not installed, so the local Lighthouse path and `agent_ux_check.py` scoring were unavailable. The Agentic fraction is therefore "not measured".
- `agentic_check.py` first failed because the sandbox HTTPS proxy is 127.0.0.1 and `url_safety` refuses it. I re-ran it for that one command with `CLAUDE_SEO_TRUSTED_PROXIES=127.0.0.1:43109` (the tool's own documented switch). No other setting was touched.
- The visibility check is a "Search & Entity Grounding Check (WebSearch Proxy)", not a live assistant snapshot. No numeric platform scores are given for ChatGPT, Perplexity or Google.
- Pages were fetched as raw HTML. JSON-LD is server-rendered (in the initial HTML), so no JS rendering was needed.

## 1. Per-page schema inventory

All 12 sitemap URLs return 200, are indexable and have a self-canonical. Every JSON-LD block parsed as valid JSON, has `@context` (https://schema.org) and every `@graph` entry has a `@type`. No placeholder text, no relative URLs, no Microdata or RDFa, no Review/AggregateRating/Rating markup anywhere. Dates are ISO 8601.

Global block (emitted by `src/app/layout.tsx` via `structuredData()` in `src/lib/site.ts` on every page): `Organization` `/#organization`, `WebSite` `/#website`, `Service` `/#service` (free Scorecard, Offer price 0 AUD). Listed once here, not repeated per row.

| URL | Page-level JSON-LD types and @ids | Errors | Warnings |
|---|---|---|---|
| `/` | `FAQPage` (no @id, 6 Q&A, matches visible FAQ) | none | FAQPage gives no Google rich result since 2026-05-07 (Info, F-08) |
| `/audit` | `BreadcrumbList` | none | no `WebPage` node (Info) |
| `/pricing` | `WebPage` `/pricing#webpage`; 4x `Service` (no @id: Scorecard, Stop the Leaks, Never Miss a Job, Pipeline) each with `Offer`; `FAQPage` (no @id, 10 Q&A) | none | duplicate Scorecard Service vs `/#service` (F-04); Services lack @id; FAQPage info |
| `/how-we-check` | `WebPage` `/how-we-check#webpage`; `BreadcrumbList`; `HowTo` `/how-we-check#steps` (4 steps) | none | `HowTo` deprecated, no rich result since Sept 2023 (F-01) |
| `/about` | `AboutPage` `/about#webpage`; `Person` `/about#basem` (name Basem, jobTitle, worksFor, image, sameAs LinkedIn + GitHub); `BreadcrumbList` | none | Person has no `url` (F-07) |
| `/seo-vs-ai-search` | `Article` `/seo-vs-ai-search#article` (author Person inline, publisher ref, datePublished 2026-12-12, dateModified 2026-12-13); `BreadcrumbList` | none | no `image` on Article; inline Person is thinner than `/about#basem` (F-07) |
| `/privacy`, `/terms`, `/disclaimer` | none beyond global block | none | none (legal pages need no more) |
| `/hvac` | stub `Organization` `/#organization` (name, url only); `ProfessionalService` `/#professional-service`; `Service` `/hvac#service`; `BreadcrumbList`; `FAQPage` `/hvac#faq` (8 Q&A) | none | duplicate Organization node on the same page; ProfessionalService is a LocalBusiness subtype with no address and is not tied to the Organization (F-05) |
| `/solar-and-battery` | same shape as `/hvac`: `ProfessionalService`, `Service` `/solar-and-battery#service`, `BreadcrumbList`, `FAQPage` `/solar-and-battery#faq` (8 Q&A) | none | same as `/hvac` (F-05) |
| `/battery-rebate-2027-installers` | `Article` `/battery-rebate-2027-installers#article` (dateModified 2026-12-12); `BreadcrumbList` | none | no `image`; JSON-LD dateModified 12 Dec vs sitemap lastmod 13 Dec (F-07) |
| `/book` (noindex, follow) | global block only | none | n/a |
| `/google-reviews-for-installers`, `/leads-going-cold`, `/missed-calls`, `/shared-vs-exclusive-solar-leads` (all noindex, nofollow, not in sitemap, WS5 not yet approved) | global block + `Article` + `BreadcrumbList` | none | correctly kept out of the index; re-check when approved |

Cross-page checks:
- `@id` references resolve within the site. `Organization.founder` points at `/about#basem`, but that node is only defined on `/about` (and inline on the two Articles). On the other 9 pages the reference dangles inside the document (F-06).
- Live Organization has no `telephone` (expected, the phone change is unmerged). Branch `claude/ws1-website` adds `telephone: "+61287766399"` to `structuredData()` (line 204), which matches `SITE.phoneHref` and the footer. Valid E.164.
- Organization `url` is `https://www.growvera.com.au` (no slash) while `WebSite.url` and sitemap use `https://www.growvera.com.au/`, and the home canonical and `og:url` have no slash (F-09).

## 2. Findings

Severity scale: High (blocks eligibility or misleads machines), Medium (worth fixing this cycle), Low (tidy), Info (no action needed or optional).
All proposed text was checked against the rules in `src/lib/claims.ts` (no engine names, no guarantee or timing language, first name "Basem" only). No ratings, no street address.

| ID | Sev | URL | Evidence | Source file | Proposed fix |
|---|---|---|---|---|---|
| F-01 | Medium | `/how-we-check` | `HowTo` `/how-we-check#steps` in JSON-LD. HowTo rich results were removed Sept 2023; the seo-schema skill says never recommend it. The code comment already admits "no rich result now". | `src/app/how-we-check/page.tsx` (ld(), HowTo node near line 31) | Delete the `HowTo` node and the `buildSteps()` mapping into JSON-LD. Keep `WebPage` and `BreadcrumbList`. The visible 4 steps stay as the human-readable and AI-quotable content. |
| F-02 | Medium | all pages | Live Organization has no phone. Branch commit e3efb23 adds `telephone` but it is hard-coded and there is no `contactPoint`. | `src/lib/site.ts` `structuredData()` | After merge, replace the literal with the single source of truth and add a contactPoint (email and phone already public; no hours invented, no address): `telephone: SITE.phoneHref.replace("tel:", "")` and `contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: "+61287766399", email: "help@growvera.com.au", areaServed: "AU", availableLanguage: "en-AU" }`. Then verify the live HTML after deploy. |
| F-03 | Medium | all pages | Organization has no `sameAs`; only the Person carries LinkedIn and GitHub. Search for the brand returned nothing about GrowVera (section 4), so there is no off-site entity to link yet. | `src/lib/site.ts` `structuredData()` | Add `sameAs` only for company profiles the owner has actually created and that name GrowVera and link back to the site (for example a company LinkedIn page). Do not add the ABN Lookup page: it would expose the registered entity name, which is an owner decision not to publish. Needs owner input; nothing to ship today. |
| F-04 | Medium | `/pricing`, `/`, all pages | The global graph defines `Service` `/#service` "Enquiry & Visibility Scorecard" (price 0). `/pricing` defines a second Service with the same name, price 0 and no @id, plus three more Services without @id. `serviceType` strings differ: "Answer engine optimisation" (global), "Lead conversion and local search marketing for solar, battery and HVAC installers" (pricing), "AI visibility / answer engine optimisation for ..." (industry pages). | `src/app/pricing/page.tsx` (jsonLd, lines ~40-74); `src/lib/site.ts` | Give each pricing Service an `@id` (`/pricing#service-scorecard`, `#service-stop-the-leaks`, `#service-never-miss-a-job`, `#service-pipeline`) and for the Scorecard drop the duplicate node and reuse `{ "@id": "https://www.growvera.com.au/#service" }`. Pick one `serviceType` string for the whole site. Keep Offers; do not add ratings. |
| F-05 | Medium | `/hvac`, `/solar-and-battery` | `ProfessionalService` `/#professional-service` named "GrowVera" is a LocalBusiness subtype with no `address` or `telephone`, and is not linked to `/#organization`: two competing entities with one name, and an unfinished local-business type for a business with no published address. A stub `Organization` (name, url) is also repeated on the same page as the full one. | `src/lib/landing/schema.ts` `industryStructuredData()` | Remove the stub Organization and the ProfessionalService node. Move `knowsAbout: ["AI visibility","Answer engine optimisation","Generative engine optimisation","Google review checks","website enquiry paths"]` onto the Organization in `structuredData()`. Keep the per-industry `Service`, `BreadcrumbList` and `FAQPage`. This is the correct model for a service-area business with no street address. |
| F-06 | Low | 9 pages without `/about` | `Organization.founder` -> `/about#basem` is not defined on those pages (dangling reference). | `src/lib/site.ts`, `src/app/about/page.tsx` | Add the same `Person` node (`@id` `/about#basem`, name "Basem", jobTitle "Founder", worksFor, `url` `/about`, image, sameAs) to the global graph and let `/about` reference it, so every page resolves the founder. |
| F-07 | Low | `/seo-vs-ai-search`, `/battery-rebate-2027-installers`, `/about` | Articles have no `image`. Inline author Person lacks `sameAs` and image that the `/about` Person has. Battery Article `dateModified` 2026-12-12 but sitemap lastmod 2026-12-13 (visible "Updated 12 December 2026"). `/about` Person has no `url`. | `src/app/seo-vs-ai-search/page.tsx` (line ~44), battery guide page, `src/lib/site.ts` `ROUTE_LASTMOD` | Add `image: ["https://www.growvera.com.au/opengraph-image"]` to each Article (the 1200x630 image already in og:image). Use `author: { "@id": "https://www.growvera.com.au/about#basem" }` once F-06 is done. Add `url: "https://www.growvera.com.au/about"` to the Person. Make `dateModified`, visible "Updated" date and `ROUTE_LASTMOD` agree (change only after a real content edit). |
| F-08 | Info | `/`, `/pricing`, `/hvac`, `/solar-and-battery` | `FAQPage` JSON-LD. Google retired FAQ rich results for all sites on 2026-05-07. The Q&A matches visible text word for word, so it is harmless. | `src/components/home/HomeView.tsx`, `src/app/pricing/page.tsx`, `src/lib/landing/schema.ts` | No change needed. Keep because the content is visible and honest; do not expect a SERP feature and do not add FAQPage elsewhere for rich results. |
| F-09 | Info | `/` and global | Organization `url` and home canonical/og:url have no trailing slash; `WebSite.url`, sitemap and ProfessionalService use a slash. Equivalent for crawlers but inconsistent. | `src/lib/site.ts` (`url: SITE_URL` in Organization, `pageMetadata` for "/") | Use `absoluteUrl("/")` for the Organization url so all home references match. |
| F-10 | Info | `/about` | Person `sameAs` LinkedIn URL contains the legal surname. This is deliberately allowed by `FOUNDER_PROFILE_URLS` in `claims.ts`, and the visible name stays "Basem". | `src/lib/claims.ts`, `src/content/proof.ts` | No change. Only revisit if the owner wants a vanity LinkedIn URL without the surname. The LinkedIn and GitHub profiles were not fetched (login walls), so their bios and links back to the site were not checked. |
| F-11 | Low | Organization logo | `logo` is `/icon.svg`. Google Images accepts SVG, but Google's logo guidance favours a raster image of at least 112x112 for knowledge-panel use. | `src/lib/site.ts` | Optional. If a PNG or WebP logo exists or is made, point `logo` at it as an `ImageObject`. Do not invent an asset URL. |
| F-12 | Medium | `/agent-openapi.json` | Publicly served (200) file in `public/` describing the internal agent API: title "GrowVera agent API", "Tools for GrowVera's Grokbot team", endpoint names such as `/api/agent/crm.list`, server `https://growvera.com.au` (apex). Not linked or in the sitemap, but crawlable by AI fetchers. Information disclosure about internal tooling, and a vendor name that does not belong in public copy. | `public/agent-openapi.json`, `src/app/robots.ts` | Move the spec out of `public/` (serve it only behind the agent bearer check, or keep it in the repo docs). Do not rely on robots.txt for secrecy. Confirm no consumer references the public URL first. |
| F-13 | Low | `/llms.txt` | Present, 200, `text/plain`, 3,786 bytes, passes the Lighthouse llms.txt rule. The Key pages list omits `/battery-rebate-2027-installers`, the only approved guide, and has no phone line until e3efb23 merges. `/llms-full.txt` is 404 (optional). Google states llms.txt is not used for Search; weight 0 in the GEO score. | `public/llms.txt` | Add one line under Key pages: `- [Battery rebate changes 2027 for installers](https://www.growvera.com.au/battery-rebate-2027-installers): the 1 January, 1 March and 1 April changes, the dates that count, and worked STC examples`. Keep the claims rules: no guarantee, no timing. Update the line again when each WS5 guide is approved. |
| F-14 | Info | `/robots.txt` | One group `User-Agent: *`, `Allow: /`; Disallow `/admin`, `/api/`, `/report/`, `/buy/`, `/demo/`, `/unsubscribe`; sitemap declared. `Host:` is a legacy Yandex-only directive that other crawlers ignore. No named AI groups and no Content-Signal. | `src/app/robots.ts` | No change needed. All AI search and training bots are allowed by default (see section 3). Optionally remove `host`. Do not add Content-Signal until the owner decides a training policy (the skill says ask first). |
| F-15 | Info | all | No Markdown alternate (`Accept: text/markdown` returns HTML, `/index.md` is 404), no WebMCP, the one form (`check`) has no WebMCP annotation, no ai-catalog, no agent card. Per the skill these are opportunities, not defects. 404s are real (probe returned 404). | n/a | None required. Optional later: a `rel="alternate" type="text/markdown"` copy of the guides. |
| F-16 | Medium | off-site | Brand-name searches return nothing about GrowVera (section 4); no third-party entity, directory or press signal found. This limits AI and local visibility more than any markup. | off-site | Owner actions, not code: Google Search Console and Bing Webmaster Tools verified with the sitemap submitted, company LinkedIn page, Apple and Bing business listings only if a service-area listing is possible without publishing an address, and real mentions in installer-trade communities. No invented facts or reviews. |
| F-17 | Low | `/audit`, `/hvac`, `/solar-and-battery` | No `WebPage` node, so these pages are less explicit than `/pricing`, `/how-we-check`, `/about`. | `src/app/audit/page.tsx`, `src/lib/landing/schema.ts` | Optional: add `{ "@type": "WebPage", "@id": "<url>#webpage", url, name, inLanguage: "en-AU", isPartOf: { "@id": ".../#website" } }` for consistency. |

### Optional (owner decision) proposal, locality without an address
llms.txt and visible copy already say "based in Sydney, New South Wales", but the JSON-LD says only `areaServed: Australia`. If the owner agrees that city-level locality is not a street address, the Organization could carry:

```json
"address": { "@type": "PostalAddress", "addressLocality": "Sydney", "addressRegion": "NSW", "addressCountry": "AU" }
```

No `streetAddress`, no `postalCode`, no `geo`. Do not ship without the owner's yes.

### Proposed global Organization after F-02, F-03 (when real), F-05, F-06
```json
{
  "@type": "Organization",
  "@id": "https://www.growvera.com.au/#organization",
  "name": "GrowVera",
  "url": "https://www.growvera.com.au/",
  "logo": "https://www.growvera.com.au/icon.svg",
  "email": "help@growvera.com.au",
  "telephone": "+61287766399",
  "contactPoint": { "@type": "ContactPoint", "contactType": "customer service", "telephone": "+61287766399", "email": "help@growvera.com.au", "areaServed": "AU", "availableLanguage": "en-AU" },
  "identifier": { "@type": "PropertyValue", "name": "ABN", "value": "50 329 139 726" },
  "areaServed": { "@type": "Country", "name": "Australia" },
  "knowsAbout": ["AI visibility", "Answer engine optimisation", "Generative engine optimisation", "Google review checks", "website enquiry paths"],
  "founder": { "@id": "https://www.growvera.com.au/about#basem" }
}
```
(`sameAs` omitted until real company profiles exist.)

## 3. GEO and agentic readiness

### GEO readiness: 68/100 (heuristic checklist, not a predicted citation rate)

| Dimension (weight) | Score | Basis |
|---|---|---|
| Citability (25) | 17 | Pages open with a direct answer: `/seo-vs-ai-search` "In short" 51 words, `/battery-rebate-2027-installers` "In short" 57 words with specific figures. Self-contained, dated, sourced. Shorter than the 130-170 word third-party heuristic (not a Google rule), which is fine. Money pages (`/`, `/audit`) are conversion-led, with few quotable definition passages. |
| Structural readability (20) | 16 | Clean H1 > H2 > H3, many question-style H2s (including "How do homeowners use Google search?"), tables on the rebate page, FAQs visible and matching schema. |
| Multi-modal (15) | 6 | Founder photo and a generated OG image; no video, charts or diagrams on the guides. |
| Authority and brand (20) | 11 | Byline "By Basem", visible dates, 8 named official sources on the rebate guide, ABN shown. No third-party entity presence found, no company sameAs, and (by design) no reviews. |
| Technical accessibility (20) | 18 | Server-rendered (1,300 words without JS), all crawlers allowed, sitemap valid, llms.txt present (weight 0), real 404s. |

Platform readiness (qualitative only, not measured by a paid tool): Google AI Overviews / AI Mode: indexable and structured, but a brand-new domain with no off-site entity. ChatGPT, Perplexity, Bing Copilot: crawlable and readable; no evidence of any citation yet.

### AI crawler access (each reported separately)
Source: live `/robots.txt`. All bots fall under `User-agent: *` with `Allow: /`; no AI bot is blocked.

| Capability | Bot | Status |
|---|---|---|
| ChatGPT Search citability | OAI-SearchBot | Allowed |
| OpenAI training | GPTBot | Allowed |
| Claude search citability | Claude-SearchBot | Allowed |
| Anthropic training | ClaudeBot | Allowed |
| Perplexity search | PerplexityBot | Allowed |
| Google Search and AI Overviews / AI Mode | Googlebot | Allowed |
| Gemini/Vertex training and grounding | Google-Extended | Allowed |
| Apple Intelligence training / Siri-Spotlight discoverability | Applebot-Extended / Applebot | Allowed / Allowed |
| Common Crawl, Bytespider, cohere-ai | CCBot etc. | Allowed |
| User-triggered (ChatGPT-User, Claude-User, Perplexity-User, Google-Agent) | n/a | Not blocked; some ignore robots.txt by design |

Training allowed is a licensing choice for the owner; it does not affect search visibility.

### Agentic readiness (`agentic_check.py`, run 2026-12-13)
| Priority | Check | Result |
|---|---|---|
| P0 | Server-rendered content | pass (1,300 words, no JS shell) |
| P0 | robots.txt reachable | pass (200, 1 group) |
| P0 | robots AI groups | info (none named; deliberate groups are optional) |
| P1 | Private paths and user agents | pass (nothing blocked at root) |
| P1 | llms.txt | pass (200, text/plain) |
| P1 | Unknown URLs give 404 | pass |
| P1 | Content-Signal | info (absent; owner policy needed) |
| P1 | Markdown delivery | info (absent) |
| P2/P3 | WebMCP, API catalog, OAuth, ai-catalog, agent card, UCP | not applicable or absent (no such services) |

P0 failures: 0. Lighthouse Agentic Browsing X/N: not measured (PSI 429; Chromium absent). Agent-UX 0-100 heuristic: unavailable (no Chromium). WAF `--ua-matrix` not run (not authorised). Standards note: Content-Signal, WebMCP and ai-catalog are drafts or proposals, facts last verified 2026-09-23 in the tool.

### Local SEO (service-area business, Home Services / professional-service adjacent)
Detected type: online service business serving Australian installers nationwide, Sydney-based; no street address (by owner decision), no map embed. Not a map-pack candidate by design. Skill dimensions, with what could and could not be assessed:

| Dimension (weight) | Assessment |
|---|---|
| GBP signals (25) | Not assessable: no GBP access and no GBP embed or link on the site. |
| Reviews (20) | Not applicable by decision: no reviews exist, so no rating markup. |
| Local on-page (20) | Partial: "Sydney" appears on `/`, `/about`, `/solar-and-battery`, `/hvac`; title and H1 are national, not city-led, which suits a national service. Dedicated pages exist for the two verticals. Phone is not on the live site yet (branch adds it; confirm a `tel:` link). |
| NAP and citations (15) | Partial: name "GrowVera", ABN and email are consistent between page and JSON-LD; no street address (intentional); phone pending the merge. No citations found in search. |
| Local schema (10) | Partial: no LocalBusiness (correct without an address); ProfessionalService is half-formed (F-05). |
| Links and authority (10) | No local or industry links, press or directory mentions found (F-16). |
Measurable portion only: roughly 28 of 55 available points; a full 0-100 local score is not meaningful without GBP and reviews data and would mislead.

## 4. Search & Entity Grounding Check (WebSearch Proxy)
Point in time: 2026-12-13. LLM and search answers vary by model, session and location (the search tool here is US-only), so this is directional evidence, not a ranking. Recheck date: 2027-01-12. Re-run these exact queries after shipping fixes.

| Query | Type | Appeared | Domain cited | Sources cited | Factual errors |
|---|---|---|---|---|---|
| GrowVera growvera.com.au | Brand | No | No | unrelated agri-sites (growag.com, greenharvest.com.au, etc.) | None observed (no result at all) |
| "GrowVera" installers Basem | Brand | No | No | unrelated (growdirector.com, growa-web.pages.dev, LinkedIn namesakes) | None; namesakes only |
| free scorecard for solar installers Australia AI assistants Google reviews enquiry path | Category | No | No | canstarblue.com.au, solarquotes.com.au, choice.com.au, solarscorecard.com | None |
| how do AI assistants recommend HVAC installers Australia marketing | Category | No | No | achrnews.com, contractingbusiness.com, kiaoradigital.com.au, etc. | None |
| SEO vs AI search for solar and HVAC installers how homeowners find an installer | Use-case | No | No | birdeye.com, achrnews.com, contractormag.com, pmmag.com | None |
| battery rebate changes 2027 installers STC factor 1 January 2027 Cheaper Home Batteries | Use-case | No | No | cer.gov.au, dcceew.gov.au, solarquotes.com.au, choice.com.au, solarchoice.net.au | None. The search surfaced a 2027 H1 factor of 5.7 consistent with the guide's 1 January figure; it could not confirm the 11 Dec 2026 announcements, so those stay labelled "subject to regulations" |

Off-site entity matrix: LinkedIn (founder) and GitHub (`Th3Kasa`) are declared in Person `sameAs`; both need a login or were not fetched, so `links_to_site`, `name_match` and `facts_status` are "unverified". No company profile, directory listing or knowledge-base entry found. Contradictions found: none (nothing to contradict).

## 5. Top fixes in order
1. F-12 remove the public agent API spec (disclosure).
2. F-01 delete the HowTo node.
3. F-05 and F-04 collapse the duplicate entities (ProfessionalService, stub Organization, duplicate Scorecard Service).
4. F-02 ship the phone change and add contactPoint, then verify live.
5. F-06 and F-07 define the founder once globally, add Article images, align dates.
6. F-13 add the approved guide to llms.txt.
7. F-16 off-site entity work (owner).

## 6. Not applicable / needs credentials
- Google Business Profile API and Maps / map-pack and geo-grid tracking (seo-maps): no GBP access; the business has no public address.
- Google Search Console and Bing Webmaster data (indexing state, AI Overview/AI Mode clicks, rich-result reports): needs the owner's property access.
- PageSpeed Insights / Lighthouse Agentic Browsing and the Agent-UX tree score: PSI anonymous quota exhausted (429) and Chromium not installed; needs a Google API key or a Chromium install.
- Live assistant visibility (DataForSEO, SE Ranking, Profound) and numeric per-platform scores: no paid tool data supplied.
- Review, citation and directory audits (Yelp, BBB, aggregators): no reviews exist by design; directory presence not found via search.
- LinkedIn and GitHub profile consistency: login walls.
- Backlink and authority metrics: no backlink tool credentials.
- WAF user-agent matrix (`--ua-matrix`): requires explicit authorisation from the site owner.
- Rich Results Test and Schema Markup Validator (Google web tools): not scriptable here; validation was done by parsing and rule checks only.
