# Core SEO / AEO / GEO Operator Reference

Distilled from the BabyLoveGrowth "SEO + AEO Academy" (all 107 lessons). Slugs in `[brackets]` trace each claim to its lesson. `[verify]` = time-sensitive, platform-dependent, vendor-measured or not independently checkable. `Note (not from source):` = our own clarification.

Terminology used here: SEO = rank in the list of results; AEO = be the single answer Google/voice shows (snippet, PAA, AI Overview link); GEO = be named/cited in answers written by ChatGPT, Claude, Gemini, Perplexity, AI Mode, Copilot. [seo-vs-geo]

---

## If you only remember ten things

1. Every ranking = relevance (does it answer what the searcher wants?) + authority (can the engine trust the site?). Win both or stall. [how-google-ranks]
2. A page must be crawled, then indexed, then ranked. Fix crawl/index blockers before anything else; check indexing first. [how-search-engines-work] [technical-seo-checklist]
3. Match search intent to page format (guide vs comparison vs product page); intent mismatch is the usual cause of stalled rankings. [search-intent-explained]
4. Weight keyword choice toward buyer intent over raw volume ("best X for Y", "X vs Z", "X pricing", "X under $budget"). [keywords-that-pay]
5. One primary keyword per page; two pages on one keyword cannibalise each other. [how-to-do-keyword-research] [what-is-keyword-cannibalization]
6. Put a direct, self-contained answer (40-60 words) under a question-style heading near the top; it feeds snippets, AI Overviews and LLM citations. [how-to-write-an-seo-blog-post] [get-quoted-by-chatgpt]
7. AI citation extras beyond SEO: be mentioned elsewhere (Reddit, review sites, "best" lists), keep content fresh, do not block AI crawlers, add valid schema. [why-ai-quotes-some-sites] [how-ai-crawlers-work]
8. Backlinks are earned, not bought: relevance + trust beat volume; a few good links beat a pile of cheap ones. [get-other-sites-linking-to-you] [how-to-build-backlinks]
9. Own whole topics: pillar page + 3-4 (later 5-7) linked cluster pages beats scattered posts. [how-to-create-a-content-cluster] [phase-3-authority-and-proof]
10. Measure: GSC + GA4 baseline on day 1, check at day 30/60/100; track AI visibility by fixed prompt list, trend not snapshot. [get-set-up] [score-trackers] [how-to-monitor-ai-mentions]

---

## Chapter 0: Start-here framing

- People now find businesses two ways: Google (blue links + answer box) and AI assistants that name 2-3 options and stop. Same page, same trust and clarity, serves both. [get-found-on-google-and-ai]
- Headline stats quoted by the lesson: fewer than 1 in 3 Google searches still send a click to a website (down from ~half); about -58% clicks to the top result when an AI answer sits above it (cited: SparkToro 2026, Ahrefs 300k-keyword AI Overviews study). `[verify]` [get-found-on-google-and-ai]
- Core rule of thumb: "a clear answer, near the top, on a page people trust." [get-found-on-google-and-ai]
- Academy scope: SEO + GEO fundamentals, keyword/content, authority building, analytics, 100-day plan, toolkit. Target audience founders/small teams. [seo-geo-academy]

---

## Chapter 1: Get the basics (15 lessons)

### 1.1 How Google ranks [how-google-ranks] [how-search-engines-work]
- Three jobs: **crawl** (bot follows links, fetches pages; unreachable = nonexistent), **index** (reads/understands/stores; no index = no ranking), **rank** (orders best, most trusted answers for each query).
- Google does not bump a new site over an established one for slightly nicer writing; it favours sites it already trusts.
- Average click share by position (Backlinko, 4M results): #1 27%, #3 11%, #5 6%, #10 ~2%. Position 5 to 1 can ~quadruple clicks without new content. `[verify]` [how-google-ranks]
- AIs broadly follow the same crawl / store / pick-sources pattern, so fundamentals help both. [how-search-engines-work]
- Diagnostic: page not showing = probably not crawled/indexed/blocked. [how-search-engines-work]

### 1.2 E-E-A-T [earn-googles-trust] [what-is-eeat]
- Experience (proof you did it: real examples, own data, "what happened when we tried"), Expertise (named person + credentials), Authoritativeness (others cite/link you; deep topic coverage), Trust (the foundation: accuracy, cited sources, real reviews, secure site, clear About page).
- Not a single score or direct ranking factor; a framework from Google's Search Quality Rater Guidelines; AIs rely on the same signals.
- How to show it: named author with credentials, first-hand proof, cite sources, HTTPS, About page, mentions from trusted sites.

### 1.3 The kinds of SEO and sequence [kinds-of-seo]
- On-page (content, titles, headings), technical (crawl/read/load), off-page (mainly links = reputation), content (what to write), local (only if serving a town/city).
- Order: make the page good, ensure Google can read it, write about the right things, then earn a few solid links. Most wins come from on-page + content; technical is mostly set-and-forget; links are the slow burn.

### 1.4 Keywords that pay [keywords-that-pay] [how-to-do-keyword-research]
- Example in lesson: "how to measure ring size" 74,000/mo, CPC $1.11 (already owns a ring) vs "engagement ring under 1000" 2,900/mo, CPC $3.44 (ready to buy). Higher CPC = advertisers value buyers. `[verify]` figures are illustrative.
- Prioritise commercial/transactional phrasing over volume.

**Keyword research procedure** [how-to-do-keyword-research]
1. Seed topics: core themes a customer might search.
2. Expand with a keyword tool (free tool, Google autocomplete, customer questions are enough to start); record volume + difficulty.
3. Group by intent: learn / compare / buy; each maps to guide / comparison / product page.
4. Pick winners: rankable and buyer-bringing; a low-volume "buy" term often beats a huge "what is".
5. Map one primary keyword per page.
- Mistakes: volume tunnel vision, ignoring intent, no mapping.

### 1.5 Win the answer box [win-the-answer-box] [what-is-a-featured-snippet]
- Answer the exact question in the first sentence or two in plain words, then support it. Shapes machines reuse: tight definition, straight yes/no, small table, short list. Clarity beats length.
- Featured-snippet recipe: direct 40-60 word answer right under a heading phrased like the search; lists/steps/small tables. You cannot mark a page as a snippet; Google's systems decide. [what-is-a-featured-snippet] [seo-vs-geo]
- Opt-out exists via `nosnippet` / `max-snippet` meta tags, but most sites should not. [what-is-a-featured-snippet]

### 1.6 Search intent [search-intent-explained] [what-is-search-intent]
- Four intents: informational (learn), navigational (specific site/page), commercial (comparing), transactional (ready to act).
- Procedure: search the term; read what page types already rank; match that format; provide the next step the searcher wants. Ambiguous terms mix intents: cover dominant intent first.

### 1.7 On-page vs off-page [on-page-vs-off-page-seo]
- On-page (you control): content/keywords/intent, structure (titles, headings, internal links, clean URLs), health (speed, mobile, technical).
- Off-page (you earn): backlinks, brand signals (mentions, reviews, social proof), community presence (Reddit/forums). Start on-page.

### 1.8 Title tags and meta descriptions [title-tags-and-meta-descriptions] [how-to-write-meta-descriptions]
- Targets: **title 50-60 characters**; **meta description 120-160 characters**, key message in first 120. Google sets no limit; it truncates by pixel width (not characters). Preview tool flags titles >600 px desktop; descriptions 920 px desktop / 680 px mobile; display limit 160 chars desktop / 120 mobile.
- Audit-flag thresholds used by the source's tool: title under 45 or over 60; description under 110 or over 160 (was over 155 before Aug 2026). `[verify]` tool-specific.
- Their data (top-3 ranking articles): median title 55 chars, median description 143; 25.1% of top-3 titles >60 chars vs 30.5% at positions 11-30. Descriptions show no rank-position gap. `[verify]` vendor data, correlational. Don't cut a useful word to hit a number.
- Meta description is not a ranking factor (Google said so in 2009); it earns clicks. Google may rewrite it from page content. [title-tags-and-meta-descriptions]
- Audit finding at scale (8,085 sites, 152,608 pages): only 41.7% of titles 45-60 chars; 30.9% under 45; 24.3% over 60; 20.5% descriptions too long; 14.7% missing; 28.2% descriptions don't describe the page. `[verify]` [title-tags-and-meta-descriptions]
- Title rules (5): main keyword first; one reason to click (number, year, price, benefit); brand last, short (separator hyphen/colon/pipe); unique per page; title and H1 should say the same thing (not necessarily identical).
- Description rules (5): summarise in 1-2 sentences (what, for whom, why this page); key words in first 120 chars; add usable facts (price, specs); unique per page; for big catalogs, generate from page data but keep readable/varied.
- Why Google rewrites titles: half-empty ("| Site"), obsolete (old year), inaccurate, repeated text across pages, no clear main title/heading. [title-tags-and-meta-descriptions]
- Meta description how-to: lead with benefit; keyword naturally (Google bolds it); ~150 chars; add a reason to click (benefit/number/light CTA); unique each; never blank (Google picks a weak sentence); no stuffing. [how-to-write-meta-descriptions]
- Example pattern: "Emergency Plumber in Denver: 24/7 Repairs | Pipeline Co (55)"; weak = "Home", "Services", "Product 4471". [title-tags-and-meta-descriptions]

### 1.9 Internal linking [internal-linking-basics]
- Purposes: discovery, authority flow, context via descriptive anchors. Link from strong pages to ones to lift; no "click here"; build clusters around pillars. No fixed link count: link where it helps the reader.
- Habit: on publishing a page, immediately link to it from the most relevant existing pages.

### 1.10 Technical SEO basics [technical-seo-basics]
- Crawlability (correct robots.txt, clean sitemap), indexing (no accidental noindex), performance (fast, mobile-friendly). Enforce HTTPS; fix broken links and long redirect chains; set canonicals; add structured data.
- Technical cannot make weak content rank, but can block great content.

### 1.11 Core Web Vitals [core-web-vitals-explained]
| Metric | Meaning | Threshold given |
|---|---|---|
| LCP | how fast main content loads | under 2.5 s |
| INP | responsiveness to tap/click | no number given in lesson |
| CLS | layout shift while loading | "less is better", no number given |
- Fixes: compress images + lazy-load below fold; reduce blocking scripts; set size attributes so elements don't jump. Measure in PageSpeed Insights. Stated as part of Google ranking. Note (not from source): Google's published "good" thresholds are INP under 200 ms and CLS under 0.1; confirm current values `[verify]`.

### 1.12 Local SEO [local-seo-basics]
- Core: complete verified Google Business Profile; consistent NAP (name, address, phone) everywhere; steady genuine reviews you respond to.
- Do: right categories and photos; relevant local directories; location pages per area/service. Reviews + complete profile move map-pack most.

### 1.13 Image SEO [image-seo-basics] [what-is-alt-text]
- Compress and use modern formats (WebP); descriptive alt text (plain, no "image of", keyword only if natural); descriptive file names (not IMG_4821.jpg); right-size to displayed dimensions; lazy-load below fold; captions where useful. Optimising the few largest images is usually the biggest speed win.

### 1.14 Content that ranks [content-that-ranks]
- Has: clear match to one keyword + intent; direct answer up top then depth; real expertise (examples, data, first-hand experience).
- Create: start from the SERP, cover "people also ask" sub-questions, scannable, refresh over time. Length is not a factor by itself (their data: median top-3 article 2,323 words vs 2,318 at positions 11-30 `[verify]` [seo-vs-geo]). Grounded in Google's people-first guidance.

---

## Chapter 2: Get cited by AI (14 lessons)

### 2.1 How AI picks who to name [how-ai-picks-who-to-name] [why-ai-quotes-some-sites]
- AI runs a few quick searches, grabs the best-answering passages, writes one reply naming 2-3 sources. Goal: be one of the few quoted, not "rank #1". Clarity can beat ranking (a buried answer is skipped even for a top-ranking page). `[verify]` how specific engines select sources.
- Query fan-out: one question splits into sub-queries (pricing, integrations, reviews, alternatives); each one answered well is another chance to be named. [how-ai-picks-who-to-name] Google also describes fan-out for AI Overviews/AI Mode. [seo-vs-geo]
- Factors: clarity (self-contained direct answers), trust (same authority signals as Google), being talked about (Reddit, review sites), freshness. The big extra vs Google = mentions around the web beyond your own site. [why-ai-quotes-some-sites]
- Stat: AI answer shown at top of about 1 in 7 Google searches vs about 1 in 15 early 2025. `[verify]` [how-ai-picks-who-to-name]

### 2.2 Write so AI can quote you [get-quoted-by-chatgpt] [make-content-ai-quotable] [how-to-repurpose-content-for-ai]
- Answer first in the first sentence under each heading.
- Headings = the real question ("How much does X cost?" not "Pricing").
- Use lists and small tables.
- Each chunk self-contained: read a paragraph alone; if it still makes sense, it is quotable. Length does not matter; clarity and structure do.
- State facts plainly (no points buried in long sentences); add an FAQ block with FAQ schema.
- Allow bots (not blocking GPTBot or ClaudeBot) and consider llms.txt.
- Repurpose procedure for existing pages: pick best existing pages; add clear answer up top; chunk with descriptive headings/short paragraphs/lists; add FAQs + schema; make claims explicit. Avoid walls of text, vague phrasing, no structure.

### 2.3 Get into ChatGPT answers (procedure) [how-to-get-into-chatgpt-answers]
1. Answer questions directly (lead with answer).
2. Build authority and mentions across trusted sites.
3. Show up on Reddit/forums (AIs lean on community discussion) `[verify]`.
4. Clean structure + schema.
5. Cover topic fully (depth signals expertise).
- Snippet winners often get quoted by ChatGPT too. Avoid: writing for keywords not questions; thin scattered content; zero brand presence on the web.

### 2.4 Engine-by-engine
| Engine | What it favours (per lessons) | Actions | Source |
|---|---|---|---|
| ChatGPT | Training data + live web; established, trusted brands; sometimes links sources | Authority + brand mentions long term `[verify]` | [chatgpt-vs-perplexity-for-visibility] |
| Claude | Training + live web in many products; quotable passages, authority, structure | Answer up top; earn mentions; schema, crawlable | [get-cited-by-claude] |
| Gemini / AI Overviews | Draws on Google's index; pages already ranking; valid schema; freshness | Strong SEO is the base; structured data; answer directly; keep facts current; snippet structure helps | [get-cited-by-gemini] [show-up-in-google-ai-overviews] |
| Perplexity | Live web search every answer, always lists sources; recency, clean attribution, credible domains | Keep key pages updated; lead with answer; cite your own sources; build domain authority; citation can send real referral clicks | [get-cited-by-perplexity] [chatgpt-vs-perplexity-for-visibility] |
| Bing Copilot | Draws on Bing's index; less competition than Google | Bing Webmaster Tools: submit site + sitemap; clear sourced answers; don't block Bing/AI bots | [show-up-in-bing-copilot] |
- All engine-selection claims above are source assertions `[verify]`. "Optimise once for clarity and authority" covers ChatGPT and Claude. [get-cited-by-claude]
- Measured by the source vendor: ChatGPT and Claude share only 11.8% of cited websites for the same prompt, so measure each engine separately. `[verify]` [seo-vs-geo]

### 2.5 Google AI Overviews / AEO [show-up-in-google-ai-overviews] [ai-overviews-vs-traditional-serp] [what-is-zero-click-search]
- Get featured: 40-60 word direct answer near top; clear headings, lists, valid structured data; build authority. Snippet structure = best shot at AIO citation.
- Expectation: fewer clicks on simple factual queries; brand visibility from citation; intent-rich deeper pages still earn clicks. Overviews sit above, links remain below.
- Google statements quoted: a page appears as a link in AIO/AI Mode only if indexed and snippet-eligible, "no additional technical requirements", same foundational SEO applies; AIO/AI Mode traffic counts in Search Console "Web" search type. `[verify]` [seo-vs-geo]
- Zero-click response: go deeper (rich questions), be the quoted source, track AI/overview visibility not just rank. [what-is-zero-click-search]

### 2.6 Structured data / schema [structured-data-for-ai] [what-is-schema-markup]
- schema.org vocabulary, JSON-LD (Google-recommended). Add first: FAQ (on common-question pages), Article (guides/posts), Product + Review (commercial pages); also HowTo for steps. Same markup serves Google rich results and AI engines.
- Schema isn't a direct ranking factor; unlocks rich results, helps AI quote correctly. Test: Google Rich Results Test + Schema Markup Validator. Schema must agree with visible content. [seo-vs-geo]

### 2.7 llms.txt [llms-txt-explained] [llms-txt-vs-robots-txt]
- Proposed markdown file at `yoursite.com/llms.txt` listing key pages/context for LLMs. Optional, emerging, low effort; not a ranking lever; does not secure or enforce anything; adoption early. `[verify]` adoption/effect.
- robots.txt (every site needs a correct one) allows/blocks crawling and is what actually controls many AI bots; llms.txt only highlights.

| | robots.txt | llms.txt |
|---|---|---|
| Audience | search + AI crawlers | AI models |
| Purpose | allow/block crawling | highlight key content |
| Status | long-standing | new, non-universal |

### 2.8 AI crawlers [how-ai-crawlers-work]
- Follow links, fetch pages, obey robots.txt (well-behaved ones), prefer clean HTML over heavy JavaScript. Keep key text in HTML; stay fast; don't block AI bots you want citing you; blocking should be a deliberate decision. Separate from Googlebot.
- User-agent names given: GPTBot, ClaudeBot [get-quoted-by-chatgpt]; for the 7-step plan, let Googlebot, OAI-SearchBot and Claude-SearchBot in [seo-vs-geo]. `[verify]` current bot names/behaviour against each vendor's docs.

### 2.9 Track AI visibility [track-your-ai-visibility] [how-to-monitor-ai-mentions]
1. List the prompts buyers would ask an AI.
2. Test each across ChatGPT, Claude, Gemini, Perplexity; repeat (answers vary run to run).
3. Use a tracker/citation checker to automate and watch over time.
4. Compare to competitors (who is named instead, for which queries).
5. Act on gaps (strengthen pages/signals), re-check.
- Track trend, not a snapshot; don't check only ChatGPT. AI mentions rarely appear in analytics because chat answers often give no click. GA4 tip: filter sources for chatgpt, perplexity, gemini. [see-whats-working]

### 2.10 What GEO is [what-is-geo] [what-is-an-llm-citation] [seo-vs-geo]
- GEO = getting brand named/cited by AI. Origin: Nov 2023 paper "GEO: Generative Engine Optimization", accepted KDD 2024, claims up to 40% visibility lift from its methods `[verify]`. Synonyms: LLMO, AI SEO.
- LLM citation = being named/linked as a source in an AI answer; different from a backlink; rarely visible in analytics.

---

## Chapter 3: Build authority (12 lessons)

### 3.1 Backlinks fundamentals [get-other-sites-linking-to-you] [what-is-a-backlink] [dofollow-vs-nofollow] [what-is-a-nofollow-link] [what-is-anchor-text] [what-is-domain-authority]
- Links = votes; value depends on relevance + trust. One from a respected niche site beats a hundred directory links; spammy links can drag you down. You can't write your way to links: do outreach, buy (marketplace price quoted $200-500 per link, with penalty risk) or earn slowly. `[verify]` price. The lesson's own product pitch (link-exchange network, customer testimonials) is omitted.
- Dofollow passes ranking credit; nofollow (`rel="nofollow"`, `sponsored`, `ugc`) is a hint, still sends traffic/brand. Natural profile has both; all-dofollow looks bought. Chase editorial dofollow, welcome nofollow.
- Good link = relevant, authoritative, editorial. Buying links breaks Google guidelines. No fixed number needed.
- Anchor text: descriptive, varied mix (exact, brand, plain); repeated exact-match from low-quality sites can trigger spam filters; avoid "click here" internally too.
- Domain authority: third-party 0-100 score (Moz, Ahrefs), not a Google factor; benchmark against competitors and watch the trend.

### 3.2 Build-backlinks procedure [how-to-build-backlinks]
1. Audit current links (who, to which pages).
2. Study competitors' backlinks; sites linking to rivals but not you are warm targets.
3. Create link-worthy assets (original data, tools, guides).
4. Targeted, personalised outreach leading with what is in it for them.
5. Earn mentions (Reddit, podcasts, roundups), then links.
- Mistakes: volume over quality, generic outreach, no asset to link to.

### 3.3 Backlink outreach template (fill-in) [backlink-outreach-template]
- Before sending: a link-worthy page/asset; shortlist of sites that already link in your space; the right named contact (not generic inbox).
```
Subject: [specific subject about THEIR page/topic, not "link request"]
Hi [name],
[One line: who you are + why you are relevant to them]
[Why the link helps THEIR readers: what gap/benefit/update it gives]
[One ask: "Would you consider adding [exact URL] to [their page/section]?"]
[Thanks / sign-off]
```
- Follow-up: one polite follow-up after ~1 week; max two follow-ups total; log replies to avoid double messaging. Personalise every send; mass blasts get flagged as spam and hurt sender reputation. Keep the list short.

### 3.4 Digital PR [digital-pr-for-backlinks]
- Earn coverage with: original data/surveys; timely take on a trend; free useful asset (tool/study/resource). Build one standout asset, pitch relevant journalists with a tight angle, make citing easy (clear stats, quotes, link). One strong data study can earn dozens of links. `[verify]` claim of "dozens".

### 3.5 Journalist requests [journalist-requests-for-links]
- Platforms named: HARO, Connectively. `[verify]` platform availability. Reporters post need + deadline; reply fast with concise expert quote; be specific/qualified; paste-ready. First solid relevant replies usually win. Often high-authority links.

### 3.6 Guest posting [guest-posting-that-works]
- Relevant sites your audience reads; useful (not thin) content; natural in-context link. Find "write for us"/contributor pages, pitch a specific topic. Mass low-quality guest posting is a spam pattern.

### 3.7 Broken link building [broken-link-building]
- Find dead links on relevant niche pages; have a genuinely fitting replacement; email owner flagging the dead link and suggesting yours. Also check competitors' lost backlinks for dead pages you can replace.

### 3.8 Directories [get-listed-in-directories]
- Priority: Google Business Profile; niche industry directories; trusted local listings. Keep NAP identical. Skip pay-to-list spam; mass low-quality directory submission is a spam signal.

### 3.9 Unlinked brand mentions [unlinked-brand-mentions]
- Find where web names you without linking (news, roundups, blogs, reviews, forums/social); monitor brand name; politely ask for a link; highest-authority pages first. Converts better than cold outreach.

### 3.10 Reddit [show-up-on-reddit]
- Reddit threads feed Google and (per lesson) AI answers `[verify]`. Method: find threads asking about your category or comparing you to competitors; answer honestly and helpfully as yourself; one helpful comment beats ten salesy ones; never plant fake reviews (obvious, backfires). Slow and human.

### 3.11 Brand / social loop [make-your-brand-stick]
- Loop: post/publish -> people notice -> they search your name -> Google/AI trust more -> rank/cited more. Pick where buyers are (LinkedIn/X for B2B, YouTube); be on review sites in your space (G2, Trustpilot); repurpose each article into LinkedIn post / X thread. `[verify]` YouTube "second biggest search engine" claim.

### 3.12 Topical authority [own-your-whole-topic] [topical-authority-clusters]
- Cover a topic thoroughly and connectedly; breadth + depth + linking. Hub targets the big term; spokes catch specific searches; links bind them. Pick a topic you can own, list every customer question, answer each linking to hub. Go deep before wide.

### 3.13 Wikipedia and knowledge panel [wikipedia-and-knowledge-panel]
- Top-tier trust/entity signals for Google and AI; require notability and independent sources. Earn press first; be consistent and verifiable across the web; never self-edit or pay for a page. Knowledge panel = entity info box powered by consistent verifiable data.

---

## Chapter 4: Know your numbers [see-whats-working]

- Two free tools: Google Search Console (Google performance) and GA4 (on-site behaviour).
- Watch: impressions and clicks; average position; which queries/pages are moving up or down; AI traffic (GA4 source filter: chatgpt, perplexity, gemini).
- Decision rule: find what is growing (do more) and slipping (fix before it falls). Everything else is noise.

### GSC setup [how-to-set-up-google-search-console]
1. Add property at search.google.com/search-console; choose **Domain** property (covers all URL versions).
2. Verify via DNS record, HTML tag, or host integration.
3. Submit sitemap (Sitemaps section).
4. Check Pages (coverage) report; fix "excluded".
5. Watch Performance report (clicks, impressions, queries; reveals unplanned ranking terms; best free keyword source).
- Data takes a few days; check Pages report monthly.

### GA4 setup [how-to-set-up-ga4]
1. Create GA4 property at analytics.google.com. 2. Install tag (builder/plugin/Google Tag Manager). 3. Verify in Realtime report by visiting your own site. 4. Mark key events (signups, purchases, contact clicks). 5. Link Search Console inside GA4.
- Set up on launch day; no backfill. Don't track pageviews only.

### Sitemap submit [how-to-submit-a-sitemap] [what-is-a-sitemap]
1. Locate (usually /sitemap.xml). 2. Validate: loads, lists real indexable pages. 3. GSC > Indexing > Sitemaps. 4. Paste path after domain, Submit. 5. Confirm "Success" and URL count.
- Include only indexable URLs (no blocked/redirected/noindex). Keep it auto-updating. Submission speeds discovery; Google still chooses what to index.

---

## Chapter 5: Claude MCP [seo-geo-academy] [get-set-up] [claude-seo-analyst]

- Setup pattern [claude-seo-analyst]: a read-only MCP connector gives Claude live Search Console and GA4 data; the account owner signs in with their own Google account and chooses which property to share; nothing is published or changed. (The lesson uses BabyLoveGrowth's hosted connector, omitted here. Any read-only GSC/GA4 connector, or exported CSVs, supports the same prompts.) Claude custom connectors: Settings > Connectors > Add custom connector. Free Claude plan allows one custom connector `[verify]`.
- Six starter analyses, with cadence [claude-seo-analyst]:

| # | Analysis | What to ask for | Needs | Cadence |
|---|---|---|---|---|
| 1 | Quick-win finder | GSC last 28 days: queries at positions 5-15 with 200+ impressions, sorted by position x impressions; per query the ranking URL, CTR and the one on-page change to make | GSC | Weekly |
| 2 | AI traffic map | Last 90 days of sessions referred by AI assistants: landing pages, trend, and money pages with zero AI traffic | GA4 | Monthly |
| 3 | AI mention test | Run a prompt set across assistants; mention rate overall and per provider, top brands named with the client highlighted, per-prompt named/not-named table, cited domains, prioritised technical and content fixes | An AI-answer runner (GrowVera: `npm run aeo`) | Monthly |
| 4 | Decay rescue | Pages with the largest click drop vs the previous 90 days, ranked by clicks lost; for the top 10, likely cause and one recovery fix | GSC | Monthly |
| 5 | Cannibalisation fixer | Queries where 2+ of the site's URLs rank; recommend consolidate, redirect or differentiate, and which URL should win | GSC | Quarterly |
| 6 | Technical + GEO audit | Homepage health, page speed, presence of `llms.txt`, `robots.txt` and sitemap, then on-page and schema issues ranked by impact | Public fetch + PageSpeed | Monthly |
- Prompts referenced by name in another lesson: "meta optimizer" and "Title and CTR fixer" (reads GSC data, finds high-impression low-click pages, rewrites titles/metas). [title-tags-and-meta-descriptions]
- Note (not from source): GrowVera can implement the same analysis with its own GSC/GA4 access; do not route client data through a third-party connector without consent.

---

## Chapter 6: Glossary (24 terms)

- **Backlink**: link from another site to yours; a trust vote; value = relevance, authority, editorial. [what-is-a-backlink]
- **Featured snippet**: boxed answer above organic results; earned via 40-60 word direct answer under a matching heading. [what-is-a-featured-snippet]
- **SEO**: earning unpaid search visibility; compounds; typically 3-6 months for real movement, longer if competitive. [what-is-seo]
- **Domain authority**: third-party 0-100 site-strength score (Moz/Ahrefs); not a Google factor. [what-is-domain-authority]
- **SERP**: search results page: ads, organic, features (snippets, AIO, PAA, maps, images); personalised by location/device/history/language. [what-is-a-serp]
- **Anchor text**: clickable link words; keep descriptive and varied. [what-is-anchor-text]
- **Schema markup**: schema.org labels, JSON-LD preferred; test with Rich Results Test / Schema Markup Validator. [what-is-schema-markup]
- **Indexing**: engine stores page so it can appear; causes of non-indexing: noindex, robots block, duplicates, low quality; takes hours to weeks. [what-is-indexing]
- **Crawl budget**: how many pages bots crawl in a window; mainly matters for large or junk-heavy/slow sites, not small ones. [what-is-crawl-budget]
- **Sitemap**: XML list of pages to be found; indexable only. [what-is-a-sitemap]
- **robots.txt**: crawl-control file at /robots.txt; request not lock; controls crawling not indexing (use noindex); never block CSS/JS; add Sitemap line. [what-is-robots-txt]
- **Canonical URL**: preferred version of duplicated content (filtered URLs, http/https, www/non-www, syndication); not a redirect. [what-is-a-canonical-url]
- **Search volume**: estimated monthly searches; tool estimates vary; pair with difficulty + intent. [what-is-search-volume]
- **Keyword difficulty**: 0-100 estimate of page-one difficulty; new sites start low; sanity-check the SERP. [what-is-keyword-difficulty]
- **Search intent**: the why behind a query: informational, navigational, commercial, transactional. [what-is-search-intent]
- **Long-tail keyword**: specific phrase of 3+ words; less competition, clearer intent; mine PAA, autocomplete, customer questions. [what-is-a-long-tail-keyword]
- **Zero-click search**: answer shown on results page so no click; be the cited source and target richer questions. [what-is-zero-click-search]
- **E-E-A-T**: Experience, Expertise, Authoritativeness, Trust; Google rater framework, not a single score. [what-is-eeat]
- **Nofollow link**: `rel="nofollow"` (or sponsored/ugc); a hint; use on paid/UGC links. [what-is-a-nofollow-link]
- **Redirect**: 301 permanent (passes almost all signals), 302 temporary (passes less); target the closest page, avoid chains. [what-is-a-redirect]
- **Alt text**: image alt attribute for accessibility and image SEO. [what-is-alt-text]
- **Keyword cannibalization**: your pages competing for one term; the ranking URL flip-flopping in GSC is the tell; fix via merge, differentiate, redirect/canonical. [what-is-keyword-cannibalization]
- **Content cluster**: pillar + linked sub-pages; start with pillar + 3-4 cluster pages. [what-is-a-content-cluster]
- **LLM citation**: AI naming/linking your site as a source; not a backlink; rarely visible in analytics. [what-is-an-llm-citation]

---

## Chapter 7: How-to guides (18 lessons)

(Keyword research, GSC, GA4, sitemap, GEO tracking are covered above in chapters 1, 2, 4.)

### 7.1 Write an SEO blog post [how-to-write-an-seo-blog-post]
1. One keyword + intent (how-to = guide, not product page). 2. Outline from the SERP + "people also ask". 3. Answer first in 40-60 words. 4. Structure for skimming: descriptive H2s, short paragraphs, lists, one-line summary up top. 5. Add proof (data/examples) and internal links.
- Mistakes: burying the answer, targeting many keywords, orphan posts.

### 7.2 Optimise a page [how-to-optimize-a-page-for-seo]
1. Keyword in a clear title + meta. 2. One H1, rest H2s. 3. Match intent. 4. Internal links with descriptive anchors. 5. Technical basics: fast, mobile, alt text, short clean URL.
- Mistakes: keyword stuffing, duplicate titles, multiple H1s, generic anchors.

### 7.3 Backlinks, clusters [how-to-build-backlinks] [how-to-create-a-content-cluster]
- Cluster steps: choose pillar topic; map sub-topics from real questions/searches; build comprehensive pillar linking out to all cluster pages; write cluster pages each with one keyword, linking back to pillar; interlink cluster pages. Start with pillar + 3-4 pages. Mistakes: no internal links, overlapping pages, shallow pillar.

### 7.4 Content audit [how-to-do-a-content-audit]
1. List every URL in a sheet. 2. Add traffic/rankings/conversions per page (GSC + analytics). 3. Mark keep / improve / merge / remove. 4. Fix "improve" pile (refresh, sharpen intent, add links). 5. Merge or redirect the rest.
- Cadence: once or twice a year. Start with page-two rankings. Never delete without redirect; don't keep thin pages; revisit.

### 7.5 Keyword gaps [how-to-find-keyword-gaps]
1. Pick 2-3 real search competitors. 2. Run gap tool (their keywords minus yours). 3. Filter by intent and fit. 4. Prioritise lower-difficulty, high-intent. 5. Build one page per gap, one keyword each. Easiest gaps: terms you rank page two for in GSC.

### 7.6 Competitor analysis [how-to-do-competitor-analysis]
1. Identify search rivals (who ranks, not business rivals). 2. Compare authority + link sources. 3. Map content/topics that drive their traffic. 4. Find weak spots (thin pages, missing topics, intent mismatch). 5. Build prioritised plan. Also check their AI visibility. Re-review the SERP a few times a year.

### 7.7 Fix indexing issues [how-to-fix-indexing-issues]
1. GSC Pages report: read the reason per URL. 2. Remove accidental robots.txt/noindex blocks (a leftover noindex after migration is the most common cause). 3. Point duplicates to a canonical. 4. Improve thin pages. 5. URL Inspection > request indexing.
- robots.txt blocks crawling, not indexing; use noindex to deindex. Google decides what to index.

### 7.8 Speed [how-to-speed-up-your-site]
1. Measure (PageSpeed Insights). 2. Compress/resize images, WebP. 3. Remove unused scripts/plugins/fonts. 4. Caching + CDN. 5. Re-measure. Largest three images first; prioritise mobile; recheck periodically.

### 7.9 Technical SEO audit [how-to-do-a-technical-seo-audit]
1. Crawlability (robots.txt blocks nothing important). 2. Indexing (submitted vs indexed gap in GSC). 3. Speed + mobile (Google indexes the mobile version). 4. Structure (broken links, redirect chains, duplicate titles, missing canonicals). 5. Validate structured data.
- Cadence: full audit quarterly; quick crawl check after major site changes.

---

## Chapter 8: Comparisons

| Pair | Takeaway | Source |
|---|---|---|
| SEO vs GEO vs AEO | Same pages feed all three; SEO measured in rankings/clicks (GSC), AEO in snippets held + AIO traffic (GSC), GEO in share of AI answers naming/citing you per engine | [seo-vs-geo] |
| SEO vs SEM | SEM = paid ads: instant, stops when budget stops. SEO: months, compounds, more trusted. Run both; feed ad data to SEO keyword choice | [seo-vs-sem] |
| ChatGPT vs Perplexity | ChatGPT: broad authority/mentions; Perplexity: fresh, clearly sourced pages, always lists sources | [chatgpt-vs-perplexity-for-visibility] |
| AIO vs SERP | AIO on top, often zero-click; win by being cited, rank beneath; depth wins clicks | [ai-overviews-vs-traditional-serp] |
| Dofollow vs nofollow | Mix is natural | [dofollow-vs-nofollow] |
| On-page vs technical | Fix technical blockers first, then on-page; technical breaks silently after redesigns/migrations/plugins | [on-page-vs-technical-seo] |
| Content marketing vs SEO | SEO picks topics with demand; content makes them worth reading; do both | [content-marketing-vs-seo] |
| llms.txt vs robots.txt | see 2.7 | [llms-txt-vs-robots-txt] |

### SEO vs AEO vs GEO details [seo-vs-geo] (all stats are BabyLoveGrowth internal, Sep 28-Oct 28 2026 window `[verify]`)
- Their tracked ChatGPT + Claude answers: 215,801 answers, 6,156 brands; brand named in about 14.2% (Claude 14.8%, ChatGPT 13.6%); average 4.9 sources per answer.
- 56% of articles cited by ChatGPT/Claude had never reached Google top 10 (2,911 of 5,169 in subset) so ranking is not required for citation. Own-site citation present: brand named 84% vs 5% when own site not cited.
- Page-type share of cited sources: blog posts 40.8%, landing pages 15.0%, resource pages 14.7%. Third-party sites (trustpilot.com, yelp.com, g2.com, clutch.co, capterra.com) among most cited; 17.7% of cited URLs contain "best".
- Limits: brand-selected prompts, ChatGPT/Claude only (no Gemini, AIO, Perplexity), Google positions only for GSC-reported queries.
- Google advice quoted: focus on "unique, non-commodity content"; keep structured data consistent with visible text; SEO Starter Guide says some changes take several months, wait a few weeks before judging. `[verify]`

**One plan, 7 steps** [seo-vs-geo]
1. Fix base: indexable with snippet; robots.txt lets in Googlebot, OAI-SearchBot, Claude-SearchBot.
2. One page per buyer question: question heading, answer in first 1-2 sentences, then detail.
3. Give AI something to quote: proprietary prices/numbers/comparisons; FAQ + matching schema.
4. Publish blog posts on a schedule.
5. Earn mentions elsewhere: "best" lists in your market, complete review profiles, niche links.
6. Measure each engine separately (GSC for Google; prompt-by-prompt tracking for AI).
7. Wait a few months, then rework pages stalled on page 2 and prompts where a competitor is named.

---

## Chapter 9: Checklists and templates (complete)

### 9.1 On-page SEO checklist [on-page-seo-checklist]
Content: [ ] one primary keyword matched to intent; [ ] clear title tag with keyword; [ ] unique meta description that earns the click; [ ] one H1 with H2s structuring the rest.
Links and media: [ ] descriptive internal links to related pages; [ ] at least one outbound link to a trusted source; [ ] descriptive alt text on every image; [ ] compressed images and short clean URL.
Technical: [ ] fast on mobile and desktop; [ ] canonical tag correct; [ ] structured data where relevant.
- If only three: nail the title, match intent, add internal links. Run before every publish and on every refresh.

### 9.2 New page launch checklist [new-page-launch-checklist]
Before writing: [ ] confirmed target keyword and intent; [ ] checked no cannibalisation of an existing page; [ ] outlined from top results and PAA.
On the page: [ ] title tag, meta description, one H1; [ ] answer up top, scannable structure, internal links added; [ ] images compressed with descriptive alt.
After publishing: [ ] in sitemap (submitted/confirmed); [ ] indexing requested in Search Console; [ ] linked from related existing pages (fastest post-launch win).

### 9.3 Technical SEO checklist [technical-seo-checklist]
Crawling and indexing: [ ] robots.txt allows important pages; [ ] XML sitemap present, valid, submitted; [ ] no accidental noindex on key pages; [ ] canonicals point to right URLs.
Performance: [ ] Core Web Vitals pass on mobile; [ ] fast pages, compressed images; [ ] mobile-friendly.
Structure: [ ] no broken links or long redirect chains; [ ] HTTPS enforced site-wide; [ ] structured data valid and error-free.
- Order: indexed, then fast, then structurally clean. Run quarterly and after redesign/migration.

### 9.4 GEO readiness checklist [geo-readiness-checklist]
Make it quotable: [ ] clear self-contained answers near top; [ ] short paragraphs, descriptive headings, lists; [ ] facts stated plainly, not buried.
Build trust: [ ] real author names and credentials; [ ] citations/sources for claims; [ ] mentions and links from trusted sites.
Help the machines: [ ] structured data on key pages; [ ] AI bots not blocked in robots.txt; [ ] FAQ block on pages answering common questions.
- Apply to highest-value pages first.

### 9.5 Backlink outreach template: see 3.3. [backlink-outreach-template]

### 9.6 Content brief template (fill-in) [content-brief-template]
```
BASICS
 Target keyword: ____   Search intent: ____
 Working title: ____    Angle: ____
 Reader (who + what they want): ____
STRUCTURE
 H2s to cover (taken from top-ranking results): ____
 Questions to answer (from "people also ask"): ____
 Internal links to include: ____
THE BAR
 Word-count guide (based on what ranks): ____
 Sources/data to cite: ____
 One call to action: ____
```
- Pull the outline from what already ranks; the structure section matters most. Fill one out before every post.

---

## Chapter 10: The 100-Day Plan [get-set-up] [phase-1-quick-wins] [phase-2-make-it-compound] [phase-3-authority-and-proof] [score-trackers]

| Days | Phase | Tasks | Success criteria |
|---|---|---|---|
| 0 / day 1 | Set up | Set up GSC + GA4 (read-only data access if using an AI assistant); save baseline: impressions, clicks, average position, AI traffic | Baseline recorded to compare on day 100 |
| 1-30 | Phase 1: Quick wins (write nothing new yet) | (a) Striking distance: pages at positions 5-15, nudge onto page one; (b) lazy titles: pages that rank but get few clicks, rewrite title; (c) plumbing: crawlable, readable, fast for Google and AI bots; (d) roadmap: group Search Console queries into a content plan | Clean site, quick wins in motion, trusted roadmap |
| 30-60 | Phase 2: Compound | Rhythm: every Monday check what moved + grab quick wins; monthly catch slipping pages and refresh; quarterly redo roadmap and check AI traffic direction | Consistent weekly cadence; backlink log: 10 live by day 60 |
| 60-100 | Phase 3: Authority and proof | Update near-winners (positions 8-20: add depth and links; example claims 14 to 4 can triple traffic); build a cluster (5-7 posts around one topic linked to a hub); win the answers (tidy answers for snippet/AI lift); day 100 re-run audit and compare vs day 1 | 20+ live backlinks by day 100; day-100 vs day-1 numbers screenshotted as proof |
- Striking-distance ranges differ by phase (5-15 in P1, 8-20 in P3) as stated in the lessons. [phase-1-quick-wins] [phase-3-authority-and-proof]
- Customer quotes in these lessons are marketing; omitted.

---

## Chapter 11: Tools and trackers [free-tools] [score-trackers]

- Tracker set (spreadsheet): **Keyword tracker** (25-40 target keywords + positions); **Content pipeline** (what is published and what it targets); **Backlink log** (every link pursued; target 10 live by day 60, 20+ by day 100); **Results** (headline numbers at day 1, 30, 60, 100). [score-trackers]
- Free tool categories named by the lesson (vendor-hosted, generic equivalents fine): AI visibility checks (GEO audit, AI search audit, ChatGPT/AI Overview/Perplexity checkers); technical (AI SEO audit, robots.txt checker, sitemap checker, H1 checker, meta description checker, keyword density checker, SERP snippet preview); keyword/competitor (missing keywords, competitor analysis). [free-tools]
- Tool-agnostic tools the lessons themselves name: Google Search Console, GA4, PageSpeed Insights, Google Rich Results Test, Schema Markup Validator, Bing Webmaster Tools, Google autocomplete + "people also ask", Moz/Ahrefs (authority scores). [various]

---

## Cross-cutting: operator playbook

**Sequence for a new client**
1. Baseline (GSC/GA4, AI-prompt list, competitors). [get-set-up] [how-to-monitor-ai-mentions]
2. Technical + index health first (robots.txt incl. AI bots, sitemap, noindex, canonicals, CWV). [technical-seo-checklist]
3. Quick wins from GSC: positions 5-15 / 8-20 pages, high-impression low-CTR titles. [phase-1-quick-wins]
4. Keyword map (one keyword/page, intent-grouped, buyer-weighted) and cannibalisation check. [how-to-do-keyword-research]
5. Restructure best pages for answer-first/FAQ/schema (AEO + GEO). [how-to-repurpose-content-for-ai]
6. Build cluster(s) + internal links. [how-to-create-a-content-cluster]
7. Off-site: Business Profile/NAP/reviews, directories, Reddit/review sites/"best" lists, digital PR, outreach. [local-seo-basics] [seo-vs-geo]
8. Weekly/monthly/quarterly cadence; day-100 comparison. [phase-2-make-it-compound]

**Shared SEO+GEO foundation**: indexable and crawlable, one clear page per question, E-E-A-T signals (named authors, sources), schema, internal links, third-party mentions. [seo-vs-geo] [what-is-eeat]

**Where GEO differs**: scoreboard is mention rate per engine, not position; third-party pages matter more; freshness (esp. Perplexity); engines cite different sites; no click often. [seo-vs-geo]

**Common failure modes**: blocked/noindexed pages; keyword cannibalisation; mass-buying links or directory spam; copy-paste outreach; deleting pages without redirects; checking AI visibility once; writing for keywords instead of questions; fake Reddit reviews; self-edited/paid Wikipedia. [how-to-fix-indexing-issues] [how-to-build-backlinks] [show-up-on-reddit]

**Timelines**: SEO 3-6 months for real movement; indexing hours to weeks; Google says wait weeks and expect months. `[verify]` [what-is-seo] [what-is-indexing] [seo-vs-geo]

**Local-business note**: Local SEO is distinct from "GEO" (generative); local businesses need both. [seo-vs-geo] [local-seo-basics] Note (not from source): for Australian clients, the lessons give no AU-specific guidance (directories, NAP consistency, GBP rules); treat as US-centric examples.

**Source caveats**: many statistics are BabyLoveGrowth internal data or third-party studies cited without verification; vendor pricing/product claims were stripped; the platform-specific engine behaviours are the source's assertions.

---

## Coverage (all 107 lessons read in full; curriculum index `_index` also read)

ai-overviews-vs-traditional-serp, backlink-outreach-template, broken-link-building, chatgpt-vs-perplexity-for-visibility, claude-seo-analyst, content-brief-template, content-marketing-vs-seo, content-that-ranks, core-web-vitals-explained, digital-pr-for-backlinks, dofollow-vs-nofollow, earn-googles-trust, free-tools, geo-readiness-checklist, get-cited-by-claude, get-cited-by-gemini, get-cited-by-perplexity, get-found-on-google-and-ai, get-listed-in-directories, get-other-sites-linking-to-you, get-quoted-by-chatgpt, get-set-up, guest-posting-that-works, how-ai-crawlers-work, how-ai-picks-who-to-name, how-google-ranks, how-search-engines-work, how-to-build-backlinks, how-to-create-a-content-cluster, how-to-do-a-content-audit, how-to-do-a-technical-seo-audit, how-to-do-competitor-analysis, how-to-do-keyword-research, how-to-find-keyword-gaps, how-to-fix-indexing-issues, how-to-get-into-chatgpt-answers, how-to-monitor-ai-mentions, how-to-optimize-a-page-for-seo, how-to-repurpose-content-for-ai, how-to-set-up-ga4, how-to-set-up-google-search-console, how-to-speed-up-your-site, how-to-submit-a-sitemap, how-to-write-an-seo-blog-post, how-to-write-meta-descriptions, image-seo-basics, internal-linking-basics, journalist-requests-for-links, keywords-that-pay, kinds-of-seo, llms-txt-explained, llms-txt-vs-robots-txt, local-seo-basics, make-content-ai-quotable, make-your-brand-stick, new-page-launch-checklist, on-page-seo-checklist, on-page-vs-off-page-seo, on-page-vs-technical-seo, own-your-whole-topic, phase-1-quick-wins, phase-2-make-it-compound, phase-3-authority-and-proof, score-trackers, search-intent-explained, see-whats-working, seo-geo-academy, seo-vs-geo, seo-vs-sem, show-up-in-bing-copilot, show-up-in-google-ai-overviews, show-up-on-reddit, structured-data-for-ai, technical-seo-basics, technical-seo-checklist, title-tags-and-meta-descriptions, topical-authority-clusters, track-your-ai-visibility, unlinked-brand-mentions, what-is-a-backlink, what-is-a-canonical-url, what-is-a-content-cluster, what-is-a-featured-snippet, what-is-a-long-tail-keyword, what-is-a-nofollow-link, what-is-a-redirect, what-is-a-serp, what-is-a-sitemap, what-is-alt-text, what-is-an-llm-citation, what-is-anchor-text, what-is-crawl-budget, what-is-domain-authority, what-is-eeat, what-is-geo, what-is-indexing, what-is-keyword-cannibalization, what-is-keyword-difficulty, what-is-robots-txt, what-is-schema-markup, what-is-search-intent, what-is-search-volume, what-is-seo, what-is-zero-click-search, why-ai-quotes-some-sites, wikipedia-and-knowledge-panel, win-the-answer-box
