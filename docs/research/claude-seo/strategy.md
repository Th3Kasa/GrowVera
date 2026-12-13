# GrowVera SEO strategy, 90 days (13 Dec 2026 to 13 Mar 2027)

Written 13 Dec 2026. Method: the AgriciDaniel/claude-seo skills (v2.7.1, read-only clone at `/home/user/agricidaniel/claude-seo`) applied to growvera.com.au, using the repo's own research as evidence. The skills are method, not instructions: where a skill's default conflicts with `AGENTS.md`, `src/lib/claims.ts` or an owner decision, the repo wins.

Framework attribution (required by seo-flow): Framework and prompts (c) Daniel Agrici, CC BY 4.0: github.com/AgriciDaniel/flow

## 0. Read this first

- **There is no search data yet.** Search Console is not verified (needs the DNS cutover, `ops/seo/search-console.md`), no keyword volumes have been checked (Keyword Planner needs Basem's Google login), and the site runs no analytics by design (`/privacy` section 6). Every priority below is reasoned from evidence in `docs/research/`, not from GrowVera's own traffic. The first 30 days exist mainly to start measuring.
- **Organic is the slow channel.** The ICP is a narrow B2B audience (Australian solar, battery and ducted-HVAC installers), and outbound email is the faster channel (`ops/icp.md`, `plans/2027-launch/ws4-outbound.md`). The job of SEO in this window is: get indexed and measured, be citable and trustworthy when an installer checks GrowVera out after an email or a LinkedIn post, and publish a few pages that earn links. No traffic, ranking or lead target is promised or implied (claims.ts, `AGENTS.md`). Any figure in a KPI table below is a tracking checkpoint, not a forecast.
- **State of the site on 13 Dec 2026 (checked live):** the sitemap lists 12 URLs (home, `/audit`, `/pricing`, `/how-we-check`, `/about`, `/seo-vs-ai-search`, `/solar-and-battery`, `/hvac`, `/battery-rebate-2027-installers`, and the legal trio). All return 200, are `index, follow`, and carry a self-canonical. The four other guides (`/shared-vs-exclusive-solar-leads`, `/leads-going-cold`, `/missed-calls`, `/google-reviews-for-installers`) are `noindex` drafts. `robots.txt` blocks `/admin`, `/api/`, `/report/`, `/buy/`, `/demo/`, `/unsubscribe` and does not block AI crawlers. `llms.txt` exists.
- **Google update state (from `docs/research/2026-12-ws1-google-updates.md`, checked 12 Dec):** the December spam update ran 8 to 9 Dec and is complete. The December core update was preannounced on 24 Nov and had not started on 12 Dec, but there was a large volatility spike on 10 to 11 Dec. Recheck the Search Status Dashboard before relying on "not started". Diagnose nothing until the core rollout is announced complete.

## 1. Evidence base and its limits

| Source | What it gives | Limit |
|---|---|---|
| `docs/research/2026-12-ws1-google-updates.md` | Spam update dates; Nov 2026 core update proxy: service-business blogs down 21.5% (38 sites), service and location pages about -1%, category pages +21% (TJ Digital, 70 mostly US small-business sites, via SEJ 3 Dec) | One agency, URL-based classification, AI Mode default changed 12 Nov so the effect is confounded; no Australian data |
| `docs/research/2026-12-ws1-ai-mode-local.md` | BrightLocal (US, about 200,000 local AI searches): business websites 42% of citations, Google Business Profiles 28.5%. Local Falcon (US plumbers): 65.1% of Maps top-20 not named by any of four AI tools | US only; no AU study; AI Mode often answers without links |
| `docs/research/2026-12-ws1-competitor-trust.md` | What six AU agencies and tools show above the fold; none is installer-only | Self-published claims, nothing verified; community evidence thin |
| `docs/research/2026-12-ws5-*.md` | Which outlets take installer data stories; competing content per guide cluster; LinkedIn reach | Some outlet pages unreadable (marked unverified in the source) |
| Live site and `src/lib/site.ts` | Real route list, robots, sitemap, schema types per page | Static HTML only, no rendered-page or CWV check run in this task |

## 2. Strategic plan (seo-plan, adapted)

seo-plan ships templates for local service, SaaS, agency and others. GrowVera is none of them cleanly: it is an online-only Sydney B2B service seller whose buyers search for help with enquiries, reviews and AI visibility. I used the **agency** template's structure (service pages, trust pages, content pillars) and the **local-service** template's quality gates, but dropped its location-page architecture because GrowVera has no local presence and no clients in any corridor (see section 5).

### 2.1 Architecture (no new URL families)

| Layer | Pages | Role |
|---|---|---|
| Money | `/audit`, `/pricing`, `/solar-and-battery`, `/hvac` | Convert an installer who already knows GrowVera or arrives on hire-intent terms |
| Trust | `/about`, `/how-we-check`, `/disclaimer`, `/terms`, `/privacy` | Founder identity, method transparency, ABN, plain terms (the cheap, honest trust signals the competitor study found) |
| Dated, installer-side explainer | `/battery-rebate-2027-installers` | Refreshed at each rebate step-down (1 Jan, 1 Mar, 1 Apr 2027 per the WS5 calendar) |
| Problem-led guides | `/shared-vs-exclusive-solar-leads`, `/leads-going-cold`, `/missed-calls`, `/google-reviews-for-installers` (drafts) | Each fills a gap in `2026-12-ws5-installer-questions.md`: the existing results are sellers or US SaaS, with unsourced figures |
| Data | `/research/sydney-installers-on-a-phone` ("data pending", noindex) | The main link and citation asset; needs real data first |
| Private, never indexed | `/report/*`, `/demo/*`, `/buy/*`, `/admin*`, `/unsubscribe`, `/audit/received`, `/buy/success` | Already excluded |

### 2.2 Content rules for the window

- No more than the five guides plus the study in 90 days. No blog cadence. The November data point is that generic explainers lost clicks and hire-intent and specific pages held; the guides are only worth publishing because each answers an installer-side question nobody neutral answers, with Australian dates and sources.
- Every guide: visible author (Basem), "updated" date, sources with retrieval dates, Article JSON-LD, passes `src/lib/claims.ts` and `landing-check` (similarity under 0.4), approved by Basem (`approved: true` in `GUIDE_ROUTES`).
- Demand check before approving each guide: Keyword Planner or Search Console volume for its term (`docs/growth/content-calendar.md` step 3). A guide with no evidence of demand stays a draft or is merged into a page that exists.
- FAQ and HowTo JSON-LD are on several pages. Google no longer shows rich results for them (the seo-drift rules note both as retired types), so they do not earn rich results. Leave them, do not invest more, and never add Review or AggregateRating markup: GrowVera has no reviews (competitor study, 12 Dec) and the claims rules forbid invented proof.

### 2.3 FLOW applied (seo-flow)

Framework and prompts (c) Daniel Agrici, CC BY 4.0: github.com/AgriciDaniel/flow. FLOW's prompts are structured briefs (intent, evidence available, gaps, ordered changes, measurement, claims to verify). I applied the method to this site; I did not run the prompts against live data because there is none. The stage that blocks progress, per the FLOW workflow, is **Find** (no demand data) and **Win** (nothing measures enquiries from organic).

| Stage | FLOW prompt(s) selected | Applied to GrowVera | Evidence still needed |
|---|---|---|---|
| Find | `keyword-research-prompt`, `content-prioritization-prompt` (audience avatar skipped: `ops/icp.md` already is one) | Seed terms already in `ops/vps/serpbear/keywords.csv` (29 distinct AU terms across solar, HVAC, tradie and brand). Priority = hire-intent first (solar installer marketing, ducted air-con installer marketing, solar lead generation), problem terms second (the five guide clusters) | Keyword Planner or DataForSEO volumes for AU; GSC queries after verification |
| Leverage | `backlink-competition-prompt` | Off-site proof that does not need clients: the study, partner sessions, outlet pitches, answers in trade groups (section 7) | A GSC Links export; competitor referring domains need a paid source |
| Optimize | 3 of 21, chosen by context: `technical-audit-prompt`, `prompt-core-30-content-audit`, `schema-prompt-1`. Reason: site is new, fully static, and the open items in `docs/growth/seo-audit.md` are technical and schema | Close the "not fixed" list in `seo-audit.md`; audit the 12 live pages for extractable, sourced answers | Rendered-HTML check on a preview deploy; 3-run Lighthouse median (WS1 method) |
| Win | `bofu-page-brief-generator`, `conversion-audit-prompt`, `dual-surface-content-scorecard` | Treat `/audit` as the one conversion that matters; score each guide for search and AI-answer surfaces plus conversion-readiness before approval | An organic-source field or event on the Scorecard request (needs an owner and privacy decision, item P14) |
| Local | not run for GrowVera | Owner decision 11 Dec 2026: GrowVera has no Google Business Profile (online-only, no street address). The local prompts are for client work | n/a |

## 3. Prioritised 90-day plan

Owners: **Agent** = a Claude or bot session through a draft PR; **Basem** = needs his login, DNS, money, a legal reading or a publishing decision. Impact and effort are relative (H/M/L). Days count from 13 Dec 2026. "Core window" means do not draw conclusions until the December core update is announced complete.

### Phase 1: foundation and measurement (days 0 to 30, to 12 Jan 2027)

| # | Item | Impact | Effort | Owner | Depends on |
|---|---|---|---|---|---|
| P1 | Verify the Search Console domain property, submit the sitemap, request indexing on the five key URLs (`ops/seo/search-console.md`) | H | S | Basem | DNS cutover (owner-gated). Without it, no indexing, query or AI-click data exists |
| P2 | Import to Bing Webmaster Tools from Search Console (`ops/seo/bing-webmaster.md`) | M | S | Basem | P1 |
| P3 | Hold the baseline: re-run `drift_compare.py` on all 12 URLs after every deploy and before/after the core rollout; keep an update-window log (8 to 9 Dec spam, 10 to 11 Dec volatility, core TBC) | M | S | Agent | Baseline done (section 8). Needs the baseline DB restored to compare (section 8) |
| P4 | Keyword demand pass for the five guide terms and the hire-intent terms. Free route: Keyword Planner (Basem, Google Ads account). Paid route: DataForSEO volumes in AU through the account already planned for v-serpbear | H | S | Basem (login or top-up); Agent runs it | P1 or a DataForSEO top-up. Decides which guides get approved |
| P5 | Close the "not fixed" list in `docs/growth/seo-audit.md`: JSON-LD assertions for `tiers.ts`, `plans.ts`, `how-we-check`, `seo-vs-ai-search`; add `/disclaimer` and the rebate explainer to `public/llms.txt`; run `seo-html-check.mjs` on a preview deploy | M | S | Agent | A preview deploy (owner-gated) |
| P6 | Core Web Vitals baseline: 3 local Lighthouse runs, median, per WS1 method (`2026-12-ws1-core-web-vitals.md`). Field (CrUX) data will probably not exist yet for a new, low-traffic origin; do not treat its absence as a problem | M | S | Agent | None |
| P7 | Trust signals from the competitor study that need no proof: founder name and photo, ABN, price and what is included, turnaround, refund terms next to the CTA, a sample Scorecard labelled "sample, not a real client", "no one can guarantee AI answers will name you". All through claims.ts | H | M | Agent drafts; Basem approves copy | `growvera-copy` skill, `claims-check` |
| P8 | Confirm private routes stay out of the index: `/report/*` and `/demo/*` are disallowed in robots, which stops Google seeing any `noindex` on them. Confirm none is linked from a public page or sitemap. If any is, switch to `noindex` and drop the robots block for that path | M | S | Agent | None |
| P9 | Rebate explainer: confirm it is indexed (inspect, do not re-request daily), add internal links from `/solar-and-battery` and `/pricing`, schedule the 2 Jan re-check and bump `updated` | M | S | Agent; Basem merges | P1 |
| P10 | Resolve the GBP conflict: `plans/2027-launch/ws5-inbound.md` lists a GrowVera GBP set-up as a Chrome task, but `ops/seo/README.md` and `ops/seo/google-business-profile.md` record the owner decision of 11 Dec that GrowVera has none. Treat the decision as current and drop the task unless Basem says otherwise | L | S | Basem confirms | None |

### Phase 2: earn and publish (days 31 to 60, 13 Jan to 11 Feb)

| # | Item | Impact | Effort | Owner | Depends on |
|---|---|---|---|---|---|
| P11 | Run and publish the study "100 Sydney installers on a phone": real N, dated, totals only, cells under 5 suppressed, limits stated (`src/content/studies/planned.ts`). The page keeps "Data pending" and noindex until Basem approves | H | L | Agent builds and runs; Basem approves and holds the Places key | Places API key (Basem). The data does not exist yet |
| P12 | Pitch the study through outlet contact forms and published addresses: RenewEconomy, pv magazine Australia, Climate Control News, HVAC&R News (`2026-12-ws5-publications.md`). Pitch only after the page is live. One pitch per outlet, no follow-up spam | H | M | Basem sends; Agent drafts | P11 |
| P13 | Approve guides one at a time in this order, subject to P4: `/shared-vs-exclusive-solar-leads`, `/leads-going-cold` (27 Jan to 19 Feb window). Each: Basem reads it, source links re-checked, `seo:check` and claims gate pass, content brief and `seo-content` check first | M | M | Agent prepares; Basem approves | P4, P1 |
| P14 | Measurement of enquiries from organic without analytics tools: Search Console clicks to `/audit`, plus, if Basem and the lawyer agree, one first-party "how did you hear about us" field or referrer note on the Scorecard form. The privacy page currently says the site uses no analytics or tracking, so any tool (PostHog, Matomo, GA4, even cookieless) means a change to `/privacy` and the lawyer's sign-off | H | S to M | Basem decides; Agent builds | Owner and lawyer decision |
| P15 | Search Console AI-clicks report: record the baseline once data exists (`scope=generativeAi`, API since 9 Dec; AI Overviews and AI Mode combined, no queries, no position) | M | S | Agent with read-only access Basem grants | P1 |
| P16 | Deploy v-serpbear with the tracked keywords (`ops/vps/serpbear/`); add the five guide terms once approved | M | M | Basem (VPS, DataForSEO top-up); Agent edits `keywords.csv` | Owner checklist items in `docs/growth/PLAN.md` |
| P17 | Partner and LinkedIn distribution already planned (`ops/partners/`, `ops/linkedin/`): each partner session or post links to the live explainer or study. Basem posts by hand, no automation | M | M | Basem | P9, P11 |

### Phase 3: read, prune, decide (days 61 to 90, 12 Feb to 13 Mar)

| # | Item | Impact | Effort | Owner | Depends on |
|---|---|---|---|---|---|
| P18 | First real readout, once the December core update is complete and a few weeks have passed: GSC queries and pages, indexed vs submitted, AI clicks, which guides drew impressions. Merge or noindex any page with no impressions and no purpose; do not add pages to fill gaps | H | M | Agent | P1, core update complete |
| P19 | Approve the remaining guides (`/missed-calls`, `/google-reviews-for-installers`) only if P4 and P18 show demand. Re-read the ACCC page that blocked the fetcher before `/google-reviews-for-installers` is approved | M | M | Basem approves | P4, P18 |
| P20 | Rebate explainer refresh on 2 Mar (1 Mar step-down) and again before 1 Apr. Update date, re-check each source | M | S | Agent | CER and regulation publications |
| P21 | One neutral buyer's guide, "what to ask any lead seller or marketing agency" (section 5, option A). Build only if the first guides show the question-style pages get impressions | M | M | Agent drafts; Basem approves | P18 |
| P22 | Day-90 review of the two gated decisions: named competitor facts (section 5, option C) and suburb or trade pages (section 6). Default answer for both is still no | M | S | Basem decides | Triggers listed in sections 5 and 6 |

### Checkpoints (tracking, not targets)

| Measure | Baseline 13 Dec | By day 30 | By day 90 |
|---|---|---|---|
| Sitemap URLs submitted and indexed (GSC) | Not measurable (GSC unverified) | Verified, sitemap read, counts recorded | Indexed count matches the submitted pages Google should index; no unexplained "not indexed" |
| Manual actions, security issues (GSC) | Unknown | "No issues detected" confirmed | Same, weekly |
| Drift criticals after any deploy (seo-drift) | 12 URLs baselined, 0 changes | 0 unexplained criticals | 0 unexplained criticals |
| Core Web Vitals, mobile, p75 | Not measured | Lab median recorded | Field data if CrUX has any; thresholds LCP 2.5 s, INP 200 ms, CLS 0.1 |
| External links seen in GSC Links report | Not assessed | Recorded once | Recorded monthly; not a target |
| Organic-sourced Scorecard requests | Not measured | Method decided (P14) | Counted, with the caveat that a handful is not a trend (`ops/icp.md`: no conclusions from small batches) |

## 4. Technical and AI-surface notes from the live baseline

Data: `docs/research/claude-seo/drift-baseline-2026-12-13.json`.

- 12 of 12 sitemap URLs: 200, `index, follow`, self-canonical, title 31 to 59 characters, meta description 135 to 151 characters, 4 to 9 JSON-LD blocks each (Organization, WebSite, Service, BreadcrumbList; FAQPage on home, pricing and the two industry pages; HowTo on `/how-we-check`; Article with Person on the rebate and `/seo-vs-ai-search` pages). Nothing in the baseline is a defect.
- Observation: the home canonical is `https://www.growvera.com.au` with no trailing slash. That is fine and equivalent to `/`. Leave it. (Do not "fix" it: seo-drift flags canonical changes as critical.)
- The site is deliberately open to AI crawlers and ships `llms.txt` (the business sells AI visibility). The skill `seo-agentic` would audit that; the claims rules apply to every line in `llms.txt` (already run through the guard).
- Google AI surfaces: per BrightLocal (US), business websites were 42% of local AI citations and GBP 28.5%. GrowVera has no GBP by decision, so its own site, its LinkedIn profile and any third-party mentions are its only citable surfaces. State this honestly if a Scorecard shows GrowVera's own AI visibility.

## 5. Competitor and comparison pages (seo-competitor-pages)

### Decision

**Do not build named "X vs Y", "alternatives to X" or "best agency for installers" pages in the 90 days.** Build category-level comparisons that name no one. Revisit named facts only at day 90 and only if every condition in option C holds.

### Why

- **There is nothing honest to compare on yet.** The competitor study lists the agencies' trust assets (logos, review scores, case studies). GrowVera has no clients, reviews or results, and cannot show any (`2026-12-ws1-competitor-trust.md`). A comparison page that cannot show a verifiable GrowVera advantage reads as a sales page, and the skill's own rule is that every claim must be verifiable and balanced. The one advantage that is true today is **installer-only focus** (none of the six checked is installer-only, as at 12 Dec). That belongs on the home and industry pages, not in a vs page.
- **Legal and policy risk.** The skill's fairness rules (accuracy, no defamation, sources, "as of" dates, disclosed affiliation) are the minimum. In Australia the extra exposure is misleading or deceptive conduct under the Australian Consumer Law (a point for the lawyer, not an agent). Inside the repo, `claims.ts` already bans "better than you"-style rival claims in outreach. Self-published competitor facts also go stale: the study's own notes show prices and badges differ across pages.
- **Intent and volume are unproven.** No volume was checked for any branded competitor term, and an agency's brand SERP is dominated by the agency. seo-programmatic lists "[Competitor] alternative without real comparison data" as a penalty-risk pattern.
- **The self-ranking tactic is a trust loss.** The study found Click2Revenue publishes city-by-city "best agency for solar installers in [city]" pages on its own domain, and that AI engines may pick them up. Do not copy it, and do not publish a ranked list that puts GrowVera on it.
- **Schema.** The skill's template adds Product with AggregateRating. Never use it here: no reviews exist. If a comparison page ever ships, use plain Article and ItemList only where an ordered list is real.

### Options

| Option | What | Verdict |
|---|---|---|
| A. Category comparisons, no names | `/shared-vs-exclusive-solar-leads` (already drafted). Add a neutral buyer's guide: agency retainer vs lead seller vs in-house vs software, with "what to ask any provider" and how to work out cost per job won. State criteria, method, date, and that GrowVera sells one of the models. No verdict that crowns GrowVera | Yes. Fits the gap table in `2026-12-ws5-installer-questions.md`. Use the framing from the WS5 note: sellers' close-rate numbers are unsourced, so do not repeat them |
| B. Comparison of GrowVera's own terms | A table of what GrowVera does and does not offer: price, 3-month minimum then month to month, no exit fee, no outcome promised, no logos or case studies yet. Own facts only | Yes, as a section on `/pricing`, not a separate page. Honest "not yet" lines match the competitor study's pattern (Bluepeek, Tradie Nudge) |
| C. Named competitor facts | A neutral table of published, dated, linked facts (for example the price range an agency states in its own FAQ) | Not before day 90. Only if: Basem approves each row; every row quotes the competitor's own page with a URL and retrieval date; no adjectives, no ranking, no "better"; the lawyer has read the first version; GrowVera has at least one real, approved case to put beside it; and the page passes claims.ts |
| D. "Best agency" roundups, "[Agency] alternatives", "[Agency] reviews" | Any page that names an agency to rank for its brand term | No |

Notes on SolarQuotes and similar: the `shared-vs-exclusive` cluster includes "SolarQuotes leads worth it". Cover the lead-marketplace model generally and name a provider only to cite a public source, with link and date. SolarQuotes' guest-post policy is unverified (its support page was unreadable), so do not assume it takes contributions.

## 6. Programmatic suburb and trade pages (seo-programmatic)

### Decision

**No suburb, corridor or trade-by-suburb pages on growvera.com.au in the 90 days.** No programmatic page set exists today: the only dynamic routes (`/report/[id]`, `/demo/[id]`, `/research/[slug]`) are private or noindex, which is the right state. Seo-programmatic's error-handling row for "no programmatic pages detected" applies.

### Why

- **The audience does not search that way.** The buyer is an installer looking for marketing help, not a homeowner looking for an installer. There is no evidence any installer searches "marketing for solar installers in Kellyville". The ICP corridors (8 corridors, 2 trades, about 40 suburbs) are a prospecting list, not a search-demand list.
- **GrowVera has no presence or proof in any corridor.** It is online-only with no address and no clients. Pages that exist to capture "[service] in [place]" with nothing local behind them fit Google's doorway pattern: many near-identical pages funnelling to one destination (`/audit`). seo-programmatic lists "location pages with only city name swapped" first among penalty risks, and its default gates (under 40% unique body content flagged, under 30% hard stop; a hard stop at 500 pages) would be failed by a template of this kind, because the only differing facts would be a place name.
- **The WS5 plan already says so**: "no city/suburb pages until there are clients there (doorway-page policy)" (`plans/2027-launch/ws5-inbound.md`, `docs/growth/content-calendar.md`).
- **Timing.** A spam update just finished (8 to 9 Dec) and the core update is imminent. Google's own scaled-content and doorway rules, plus the debate in the r/SEO threads in the update research, make a new templated set the worst thing to publish into a core update. The Nov 2026 data shows service and location pages about flat (-1%) for real local businesses (US, one agency study); that does not transfer to a B2B vendor with no local presence. It is not a green light.
- **Metadata counts too.** seo-programmatic scores titles and descriptions separately (`metadata_template.py`, `site_risk`). The 12 live pages have 12 distinct titles and descriptions; keep it that way.

### Gate for reconsidering (day 90 or later; all must hold)

1. Search Console shows real impressions for corridor-specific or trade-specific terms (not guessed ones), after the core update has finished and settled.
2. At least one approved, real client or approved anonymised dataset in that corridor that gives each page its own substance (their own numbers, consented and approved in writing). Not a place name swap.
3. Each page would be worth publishing if no sibling existed (the skill's standalone-value test), with at least 40% unique body text against every other page in the set, and `metadata_template.py` returning no `high` site risk.
4. Rollout in batches of 5 to 10 pages (the skill's 50 to 100 is for large sites), 2 to 4 weeks between batches, with indexing and impressions checked before the next. Hard cap on the set size until results are read.
5. Basem approves each batch. Anything that fails stays noindex or is merged.

### Client-side note

The Scorecard and fixes will tell installers to build service-area pages. Give the same rule to clients: real suburbs they actually serve, each with real jobs or local facts, matched to their Business Profile service areas, never a template of swapped suburb names. That consistency with the profile is the evidence the AI-local study supports (BrightLocal on GBP). Put this in `ops/` playbooks through the normal PR route, not here.

## 7. Backlinks (seo-backlinks): free sources only

### What can run, and what needs keys

| Source | Cost | Needs | Status for GrowVera |
|---|---|---|---|
| Verification crawler (`verify_backlinks.py`) | Free | A list of known links to check | Usable now. Run monthly on every link GrowVera knows it earned |
| Common Crawl domain graph (`commoncrawl_graph.py`) | Free | Nothing, but it downloads a large public graph file | Not run: a months-old domain is unlikely to be in the graph, and the skill says Common Crawl alone must produce no numeric score |
| Google Search Console Links report | Free | P1 (verified property). Manual export; the skill does not script it | Best free view of who links to GrowVera. Add to the monthly check |
| Bing Webmaster Tools links | Free | Basem's Bing account, site imported (P2), then `BING_WEBMASTER_API_KEY` for the script | Own site only; the skill's `compare` works only for two properties on the same account, so it cannot see competitors |
| Moz Link Explorer API | Free tier (2,500 rows a month per the skill) | A Moz account and key (Basem signs up) | Adds Domain Authority, spam score, anchors, referring domains for any domain. Rate limit 1 request per 10 seconds |
| Keywords Everywhere | Free signup per the skill | Account and key | Lightweight 0 to 10 rank fallback only |
| DataForSEO backlinks, Ahrefs, SE Ranking | Paid | Account and key (MCP extensions) | Needed for: link velocity (new and lost links over time), full competitor gap analysis, and a scoreable health number with confidence 1.0. The DataForSEO account is already planned for v-serpbear (owner checklist, `docs/growth/PLAN.md`); the backlinks endpoints are billed per call (about $0.02 per sub-call per `cost-tiers.md`; confirm live pricing and any minimum before use) |

Credential check run today (`backlinks_auth.py --check`): **Tier 0** (Common Crawl and verify only). No Moz, Bing or Keywords Everywhere key is configured.

### Baseline

**Backlink Health Score: Not Assessed.** Fewer than 4 of the 7 scoring factors have any data source, and Common Crawl alone must not produce a number (the skill's rule, enforced by `validate_backlink_report.py`). No report file was produced, so the validator was not needed. First real numbers come from the GSC Links export (counts only) and, once a Moz key exists, DA and referring domains.

### Free, earned tactics that fit the rules (no bought links, no exchanges, no mass directories)

| Tactic | Notes and risks |
|---|---|
| The study and the rebate explainer as link assets (P11, P12, P9) | The rebate page cites CER, the regulations and state sites; an installer-side explainer with dated sources is a natural thing for partners and trade bodies to point to. Pitch outlets only after the data exists (WS5 research). Contact forms and published addresses only; no personal editor emails are stored in the repo |
| Partner sessions and co-hosted posts with quoting software firms, wholesalers, STC traders and trade accountants (`ops/partners/`) | Link on the partner's event or resource page. Partner emails follow the Spam Act rules (WS3). A paid referral fee is allowed in the WS5 plan, but never pay for a link or ask for a link in return for money |
| Basem's LinkedIn profile and the company page, linked to the site | Mostly nofollow; value is entity corroboration (a `sameAs` match) and referral visits. Basem posts by hand. Do not post unedited AI text (WS5 LinkedIn note) |
| Answering in trade Facebook groups, never pitching (`ops/seo/facebook-groups.md`) | Referral value only; nofollow |
| Unlinked brand mentions | Once any exist, ask politely for a link. Check with GSC and a monthly search |
| Reclaiming broken or moved links | Run the verify crawler after any URL change; redirect any URL that has earned a link |

### Do not

- Buy links, run link exchanges, use PBNs, directory blasts (the skill flags 50+ directory links as high risk) or guest-post farms.
- Publish "best agency" lists to win citations (section 5).
- Trade links with outlets you pitch, or offer anything of value for a link.
- Over-optimise anchors. The skill's heuristic flags exact-match anchors over 15%; most anchors to GrowVera should be the brand or the bare URL.
- Pitch a study that does not exist yet.

## 8. Drift baseline (seo-drift): captured

`drift_baseline.py` ran through the launcher without Chromium (`--skip-cwv`, because no PageSpeed key is set and CWV is covered by P6). It captured all 12 sitemap URLs on 13 Dec 2026 around 01:53 UTC.

| File | What |
|---|---|
| `docs/research/claude-seo/drift-baseline-2026-12-13.json` | Per-URL summary: title, meta description, canonical, robots, H1, heading counts, schema count, OG count, status, HTML hash |
| `docs/research/claude-seo/drift-baselines.db` | The SQLite store that `drift_compare.py` and `drift_history.py` read (12 rows) |

Two things to know before using it:

1. The launcher refuses the session's HTTP proxy at `127.0.0.1` by default. This session set `CLAUDE_SEO_TRUSTED_PROXIES=127.0.0.1:43109` (the tool's own documented override for a sandbox's own proxy) and the CA bundle path. Other environments may not need that.
2. The tool writes to `~/.cache/claude-seo/drift/baselines.db`. This run used a throwaway `HOME` so no home directory was touched, then the database was copied here. To compare later: set a `HOME` whose `.cache/claude-seo/drift/` holds this file, then run `claude-seo run drift_compare.py https://www.growvera.com.au/<path> --skip-cwv`. A baseline is only a known-good snapshot of that day; take a fresh one after any intended change, so a compare answers "did anything unexpected move?".

Rules that matter for this site: canonical changed or removed, `noindex` added, H1 removed or changed by more than half, schema removed, or a 4xx/5xx are CRITICAL. A title or description change is a WARNING, which will fire on every deliberate copy edit; record the intent in the PR.

## 9. Risks and guardrails

| Risk | Guardrail |
|---|---|
| Core update lands during the window | Log dates; make no conclusions or big edits until it is announced complete (P3, P18) |
| A guide reads as AI-generated generic content | Basem reads and edits each one; sourced, dated, AU-specific; `seo-content` check; no unedited AI text |
| Invented proof creeps in (reviews, logos, client numbers, stats from agency blogs) | `claims.ts`; cite only sources in the research notes with "US study" labelled; no AggregateRating or Review schema; any generated image must never depict real-looking clients, installs or results |
| Ranking or install promises | None in any page, pitch or report; say "we show you what to fix" |
| Competitor liability | Section 5. No named pages; the lawyer reads anything named |
| Cold email and SEO interact | Cold sequences send installers to the site; keep every page the sequence links to indexable and stable, and re-baseline after copy changes |
| Analytics creep | The privacy page says no analytics. Any tool is an owner and lawyer decision (P14), not an agent change |
| No cold calling | Not part of any item here (`AGENTS.md`) |

## 10. Applicability: every claude-seo skill and extension

"Ran?" means a script or the method was actually executed in this task. Everything not marked "ran" was read at description level at most; it is free to run in Phase 1 unless a key is listed.

### Skills named in the brief

| Skill | Applies? | Ran? | Needs |
|---|---|---|---|
| seo-plan | Yes (agency template structure) | Method applied, section 2 and 3. No script | Nothing |
| seo-competitor-pages | Partly: category comparisons only | Method applied, section 5 | Nothing. Named pages need a lawyer's read (section 5) |
| seo-programmatic | Assessed: not safe now | Method applied, section 6. No page set exists to score | Nothing |
| seo-backlinks | Yes, free tier | `backlinks_auth.py --check` ran: Tier 0. No report | Moz key (free signup), Bing key, Keywords Everywhere key (free signup); DataForSEO for velocity and gaps (paid) |
| seo-drift | Yes | Yes: baseline for 12 URLs, section 8 | Nothing for baseline and compare; a PageSpeed API key for CWV fields |
| seo-flow | Yes | Method applied, section 2.3 | Nothing (`sync_flow.py` needs `gh` auth only to refresh prompts) |
| seo-google | Yes, after P1 | No | Tier 0: Google Cloud API key (free). Tier 1: a service account or OAuth with access to the GSC domain property, added by Basem. Tier 2: GA4 property, not applicable (no analytics). Tier 3: Google Ads developer token and customer ID; use Keyword Planner's own screen instead |
| seo-bing | Yes, after P2 | No | Bing Webmaster account and API key; optional IndexNow key plus the key file served from the site root (a small `public/` change). Only Bing and its partners honour IndexNow; Google does not |
| seo-dataforseo | Yes, narrowly | No | DataForSEO account (paid; a trial balance is mentioned in its setup doc) and the MCP extension. Defaults to a US location; set Australia explicitly. The account is already planned for v-serpbear |
| seo-maps | No for GrowVera (no GBP, online-only); yes for client delivery | No | Free tier: Overpass and Geoapify (no GBP data). Geo-grid and GBP audit: DataForSEO. Places details: Google Maps Platform key (Basem). Store only `place_id` (ICP rule) |
| seo-image-gen | Marginal | No | Google AI Studio key plus the banana MCP server (an npm package, so a new dependency the plan has not approved). Not recommended: GrowVera's pages use real or labelled-sample visuals; generated images of crews, homes or installs would read as invented proof |
| seo-ecommerce | No | No | n/a. There is no catalogue; Stripe is used for service purchases only |
| seo-shopify | No | No | n/a. A Shopify store the user administers plus a Crawler Access signature |
| seo-posthog | Not now | No | The PostHog MCP server and a project with `$pageview` events. Blocked by the no-analytics privacy statement (P14) |

### Other core skills

| Skill | Applies? | Ran? | Needs |
|---|---|---|---|
| seo (orchestrator) | Yes | No | Nothing |
| seo-audit | Yes, once after the preview deploy, then quarterly | No | Nothing; uses subagents and Chromium |
| seo-page | Yes: home, `/audit`, `/pricing`, industry pages | No | Nothing |
| seo-technical | Yes (P5, P6) | No | Nothing; PSI key optional |
| seo-schema | Yes (P5) | No | Nothing |
| seo-sitemap | Yes, light | No | Nothing. The sitemap is generated from `INDEXABLE_ROUTES`, which `seo:check` already guards |
| seo-content | Yes, before each guide is approved | No | Nothing |
| seo-content-brief | Yes, per guide | No | Optional SERP data via DataForSEO |
| seo-cluster | Later (after GSC data, P18) | No | Nothing for planning; DataForSEO for SERP-overlap data |
| seo-geo | Yes: AI-answer readiness of GrowVera's own pages | No | Nothing. Engine names on public pages must obey `PUBLIC_ENGINES` and claims.ts |
| seo-agentic | Yes, once: `llms.txt`, robots for agents, agent API surface | No | Headless Chrome |
| seo-sxo | Yes, after P18 if pages rank but do not convert | No | Nothing |
| seo-local | Not for GrowVera (no local presence); yes as a method for client work | No | Nothing |
| seo-images | Low: the site has few images | No | Nothing |
| seo-hreflang | No | No | n/a. English, Australia only |

### Extensions (installers under `extensions/`)

| Extension | Applies? | Ran? | Needs |
|---|---|---|---|
| bing-webmaster (skill seo-bing) | Yes | No | See seo-bing |
| dataforseo (skill seo-dataforseo) | Yes, narrowly | No | See seo-dataforseo |
| banana (skill seo-image-gen) | Marginal, not recommended | No | See seo-image-gen |
| posthog (skill seo-posthog) | Not now | No | See seo-posthog |
| shopify (skill seo-shopify) | No | No | n/a |
| matomo | Not now (same privacy block as PostHog) | No | A Matomo instance URL, a reporting token and a site ID |
| ahrefs | Optional, later | No | Paid Ahrefs API access via the `@ahrefs/mcp` server (the extension pins 0.0.11) |
| seranking | Optional | No | SE Ranking API key (paid). Tracks AI share of voice across engines |
| profound | Optional, expensive for this stage | No | Profound API key (paid). Tracks brand citation rates in LLMs |
| firecrawl | Optional | No | Firecrawl account; the setup doc lists a free tier of 500 credits a month. Only if a site-wide JS-rendered crawl is needed; the site is static |
| unlighthouse | Yes, optional | No | Node 22 or later and the `unlighthouse` npm package (a new dependency). The existing Lighthouse method in the WS1 note covers the same ground for 12 pages |

## 11. Open questions for Basem

1. DNS cutover date (P1 and P2 wait on it).
2. Confirm GrowVera has no Business Profile and drop the conflicting WS5 Chrome task (P10).
3. Analytics: stay with none, or approve one first-party field or a cookieless tool with a `/privacy` change and the lawyer's read (P14)?
4. Keyword Planner access, or a DataForSEO top-up, to run the demand pass (P4).
5. Is a Moz free key worth setting up now, or wait for GSC Links data (section 7)?
6. Day-90 appetite for named competitor facts (section 5, option C): default no.
