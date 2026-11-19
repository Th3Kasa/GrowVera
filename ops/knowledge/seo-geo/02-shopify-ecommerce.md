# 02 - Shopify Ecommerce SEO / AEO / GEO: Operator Reference

Source: distilled from the BabyLoveGrowth "Shopify SEO/AEO Academy 2026" (75 lessons, 15 chapters). Lesson slugs are cited in [brackets].

Scope warning: the source lessons are short and high-level. They do NOT contain Liquid snippets, robots.txt.liquid code, JSON-LD code, UTM schemes, GA4 click-paths, or Merchant Center field-by-field specs. Where this manual lacks those, it says so rather than inventing them. Anything marked `Note (not from source):` is general knowledge and should be verified. `[verify]` = time-sensitive, platform-policy-dependent, vendor-stated stat, or not independently verifiable.

## If you only remember ten things

1. Match page type to intent: product page = one specific item (bottom funnel), collection page = category browse with buying intent (where most traffic should come from), blog = research stage that then links to a collection. [point-every-search-at-the-page-that-sells]
2. Google runs three steps per page: find, understand, rank. Rank = relevance + authority. [why-some-stores-rank]
3. AI assistants retrieve from search indexes first: ChatGPT and Copilot lean on Bing, Gemini and AI Overviews on Google and the Shopping Graph. Optimise for Bing and Google indexes, not "four AIs". [get-cited-by-chatgpt-claude-gemini-perplexity] [verify]
4. Same work feeds both Google and AI: crawlable structure, original content and reviews, structured data. No separate "AI store". [win-on-google-and-ai]
5. Shopify defaults leak rankings: products reachable at /products/x and /collections/y/products/x, ?variant= parameters, filter URLs. Verify canonicals and what is actually indexed. [duplicate-url-trap] [handle-variants-without-splitting-rankings]
6. AI crawlers (GPTBot, PerplexityBot, ClaudeBot, Google-Extended) are often blocked by bot-protection apps, firewalls, Cloudflare settings or robots.txt rules. Check this first. [let-ai-crawlers-in]
7. Product data is the AI shopping surface: price, stock, GTIN/MPN/brand, images, reviews. Missing identifiers = shown less or not at all. [feed-products-to-ai-shopping] [gtin-mpn-attributes] [win-the-agentic-sale]
8. Agentic Storefronts: Admin > Settings > Sales Channels > Agentic Storefronts. ChatGPT reportedly on by default for eligible US stores; Google AI Mode, Copilot, Perplexity need manual toggles. [turn-on-agentic-storefronts] [verify]
9. Measure AI separately: GA4 referral sources chatgpt.com, perplexity.ai, gemini, copilot grouped into one segment; compare conversion, AOV, new vs returning. [find-chatgpt-perplexity-traffic] [ai-visitors-vs-everyone-else]
10. Audit in 30 minutes, score by area, rank fixes by impact over effort, then run the 100-day plan (setup 1-10, quick wins 11-40, compounding 41-80, authority and AI proof 81-100). [run-store-audit-30-minutes] [score-your-store] [audit-into-action-plan]

---

## Chapter 1 - Make Google and AI send you buyers

### Core principles
- Google pipeline: it finds you (bot follows links; unlinked or deeply buried pages are never reached), understands you (vague titles and copied descriptions confuse it), ranks you (relevance + authority; a new store will not leapfrog an established one on nicer copy alone). [why-some-stores-rank]
- Page-type-to-intent map [point-every-search-at-the-page-that-sells]:

| Search example | Intent stage | Page type | Notes |
|---|---|---|---|
| "nike pegasus 41 size 10" | Decided, bottom funnel | Product page | Low volume, high conversion |
| "running shoes for men" | Browsing with buying intent | Collection page | High volume; most traffic should land here |
| "how to choose running shoes for flat feet" | Researching | Blog post | Catch early, then link to the right collection |

- Common mistake: polishing product pages while leaving collections empty. A product page aimed at a broad category query loses to collections; a collection aimed at a hyper-specific product query looks thin. [point-every-search-at-the-page-that-sells]
- Buyer journey stages [meet-buyers-at-every-step]:
  - Learning (informational), e.g. "how to choose running shoes for flat feet" -> blog.
  - Comparing (commercial), e.g. "best running shoes for flat feet", "brooks vs hoka" -> buying guides, comparisons, collections.
  - Buying (transactional), e.g. "buy brooks ghost 16", "brooks ghost on sale" -> product and collection pages.
  - Showing up early is cheaper and gives warmer buyers.
- How AI chooses what to name: it retrieves live pages from a search index, then writes one answer quoting trusted sources. Favours clear, structured content (plain answers, specs, headings, reviews, schema). Trusts what the web already trusts (brands mentioned and reviewed across many sites). [why-chatgpt-names-some-stores] [verify: index dependency claims]
- AI search sends less traffic than Google but warmer visitors. [win-on-google-and-ai]
- Vendor-cited Shopify stats (Q1 2026): AI-referred orders about 13x YoY, convert nearly 50% better on product pages, 14% higher AOV than organic search. [why-some-stores-rank] [what-is-agentic-checkout] [verify: vendor-reported, unverified]

### Procedure: quick win finder on live data
1. Pull Search Console, last 28 days. [why-some-stores-rank]
2. Find pages at position 5-15 with real impressions ("Google already half-trusts"). [why-some-stores-rank]
3. Make one on-page change per page. See prompt templates in Chapter 2.

### "Do this now" (Ch.1)
- Position 5-15 finder: see Template A in Chapter 2. [why-some-stores-rank]

---

## Chapter 2 - Replace your SEO agency with Claude (read-only data connection + prompt templates)

### Core principles
- Idea: give Claude one read-only connection (MCP, Model Context Protocol) to Search Console and GA4 instead of exporting CSVs. It reads data; it does not publish or change anything. [claude-as-seo-analyst]
- Source's connector is BabyLoveGrowth's own MCP (https://api.babylovegrowth.ai/api/mcp, Google sign-in, read-only Search Console + GA4). Tool-agnostic alternative per the lesson: where no connector exists, the Search Console prompts still work from a pasted CSV export. Any equivalent read-only GSC + GA4 connector serves the same role. [claude-as-seo-analyst]
- Custom connectors reportedly work on any Claude plan, including free (one custom connector on free). [claude-as-seo-analyst] [verify]
- Connection steps (generic): in Claude Desktop or claude.ai, Settings > Connectors > Add custom connector; paste the MCP URL; sign in with Google; grant read-only Search Console and Analytics; pick the property. [claude-as-seo-analyst]
- Run each prompt in a fresh chat, one job per conversation; replace bracketed placeholders with real URLs and keywords. [reporting-while-you-sleep]

### Prompt templates (our wording)
Data connection legend: GSC = Search Console, GA4 = Analytics, Shopify = store/catalog access, Feed = Merchant Center or product export, None = works on pasted data.

**Template 0 - Brand brief (paste first, once per chat)** [claude-as-seo-analyst] Needs: GSC + GA4 (or CSV).
```
Act as my SEO copilot for [store.com]. Hold this context throughout:
- What we sell and to whom: [one line]
- Money pages: [top collections and products]
- Main categories/clusters: [list]
- Brand voice: [e.g. plain, expert, no fluff]
- Competitors: [domains]
My live Search Console and GA4 data is connected read-only. For every task: read real data first, cite specific URLs and queries, finish with concrete actions, never generic advice. Reply "ready" in one line, then wait.
```

**Template A - Quick-win finder (page-2 queries)** [audit-products-collections-one-prompt] [why-some-stores-rank] Needs: GSC.
```
From Search Console, last 28 days: list queries ranking position 5-15 with at least 200 impressions, sorted by position x impressions. For each give the ranking URL, current CTR, and the single on-page change most likely to lift it.
```

**Template B - Collection and product audit** [audit-products-collections-one-prompt] Needs: GSC + Shopify/crawl access (otherwise a URL list pasted in).
```
Audit my collection and product pages. Flag thin or empty collections, missing product schema, duplicate titles and orphan products. Rank fixes by likely impact, highest first.
```

**Template C - Cannibalization fixer** [audit-products-collections-one-prompt] Needs: GSC.
```
Find queries where two or more of my URLs compete. For each, say which page should win and whether to consolidate, redirect or differentiate.
```

**Template D - AI visibility from analytics** [track-ai-visibility-from-claude] Needs: GA4 (+GSC).
```
Show traffic from ChatGPT, Perplexity, Gemini and Claude over the last 90 days: landing pages they send visitors to, trend, and which money pages get zero AI traffic.
```

**Template E - Decaying-page rescue** [track-ai-visibility-from-claude] Needs: GSC (+GA4).
```
Find decaying pages and the biggest traffic drops versus the previous 90 days. Rank by clicks lost. For the top 10, give the likely cause and one fix to recover each.
```

**Template F - Weekly report** [reporting-while-you-sleep] Needs: GSC + GA4.
```
Write a short weekly SEO report from live data: clicks and impressions vs last week, top movers up and down, any new AI traffic, and the three actions for this week. Client-ready tone.
```

**Template G - Am I already selling in AI?** [what-is-agentic-checkout] Needs: GA4 (+Shopify orders).
```
Which AI channels currently send traffic to my store, how much of it converts, and how does that compare with organic search?
```
Further reusable templates by chapter are in the relevant sections below (anchors, indexation, titles, collections, GTIN, crawlers, ChatGPT checkout, Copilot/Perplexity, AI revenue, 100-day plan).

---

## Chapter 3 - Target the keywords that turn into sales

### Core principles
- Store keyword research = "what do people type when they want to buy it", not "what do I sell". [find-the-keywords-buyers-type]
- Intent beats volume: a 50-search term with clear buying intent beats a 5,000-search term that never converts. [find-the-keywords-buyers-type] [spot-searches-with-money]
- Buying words: best, buy, for sale, cheap, discount, near me, [brand]+[product], review. Learning words: how, what, why, guide, ideas, vs. (Note: "review" and "vs" appear in lists with different classification across lessons; "vs" is the only one listed as a learning word but is treated as comparison-stage elsewhere. [spot-searches-with-money] [meet-buyers-at-every-step])
- One collection per intent: "womens running shoes" and "running shoes for women" are one page. [which-collections-to-create]
- Demand first: do not create a collection with no real search demand; empty/near-empty collections waste crawl budget. [which-collections-to-create]
- Long-tail: add attributes (use case, material, size, audience, occasion); ignore terms dominated by giant brands and marketplaces; cluster long-tail terms to the collection/product they belong to. Example: "waterproof trail running shoes for wide feet". [long-tail-terms-to-rank-fast]

### Procedure: build a keyword map
1. List categories and bestsellers in plain words (seed terms). [find-the-keywords-buyers-type]
2. Split terms by page type: product (specific item), category (whole collection), question (blog). [find-the-keywords-buyers-type]
3. Rank terms by closeness to checkout and by volume/intent/difficulty. [spot-searches-with-money] [build-a-keyword-map]
4. Cluster terms one page can satisfy; one cluster = one page, never two competing. [build-a-keyword-map]
5. Tag each cluster product / collection / blog. [build-a-keyword-map]
6. Prioritise high-value, low-effort clusters first; this becomes the content calendar. [build-a-keyword-map]

### Prompt template: validate collections before building [which-collections-to-create]
Needs: GSC or any keyword-volume source.
```
Here is a list of collections I am considering: [list]. For each, say whether there is real search demand and which keyword it should target. Flag any with none, and merge any that share an intent.
```
Keyword-tool note: the lessons reference BabyLoveGrowth's free tools for keyword finding/gap/competitor checks; use any equivalent. [find-the-keywords-buyers-type] [build-a-keyword-map]

---

## Chapter 4 - Turn every page into a traffic and sales machine (structure and internal links)

### Core principles
- Structure: Home -> collections -> products, shallow and logical ("silo"). Every product within 3 clicks of the home page. [store-structure-google-can-crawl]
- Automated collections keep themselves populated as the catalogue grows; use for changing categories. [store-structure-google-can-crawl]
- Crawl depth: more clicks from home = less authority. Pull money pages up. [stop-burying-your-best-pages]
- Orphan pages: products with no internal links barely get found or ranked; every product needs a way in. [stop-burying-your-best-pages]
- Nav and breadcrumbs spread authority to what you link; feature best collections there deliberately. [stop-burying-your-best-pages]
- Internal link patterns: collection <-> its products (both directions); products link to siblings and complements (also lifts AOV); sub-collections link up to parent collections. [link-juice-to-money-pages]
- Anchors: describe the destination ("men's trail running shoes", not "this collection"); natural and varied, not exact-match everywhere; rewrite "read more"/"here"/"click here"/"shop now". [anchors-that-help-you-rank]
- Blog -> commerce: every guide links to the collection it covers, contextually in the body (more weight and clicks than a bottom "related products" box), with a descriptive anchor; pass blog authority down to money pages. [blog-posts-into-links-that-sell]

### Prompt template: anchor audit [anchors-that-help-you-rank] (Needs: crawl or page list; GSC optional)
```
List my internal links that use generic anchors ("click here", "shop now", "read more") and propose a descriptive, keyword-aware anchor for each, varying wording across links to the same target.
```

---

## Chapter 5 - Turn product pages into your best salesperson

### Product titles [product-titles-that-rank]
- Format: Brand + product + key attribute. Example from source: "Brooks Ghost 16 Men's Running Shoes, Wide" beats "Ghost 16".
- Front-load the searched keywords (first few words get scanned).
- One unique title per product page; duplicate titles across variants confuse Google.
- Procedure: (1) pull product list with SEO title; (2) rewrite per format; (3) check uniqueness; (4) apply. Tool-agnostic: Shopify admin product > Search engine listing (SEO title/meta). Note (not from source): that is the standard admin location.

### Descriptions [ditch-the-supplier-description]
- Manufacturer copy is shared by every competitor and will not rank; original text is "the price of entry".
- Lead with benefits, back with specs, answer pre-purchase questions; work in keyword-map terms naturally, not stuffed; cover words searched around the product.
- Include details buyers and AI still need (sizes, materials). [ditch-the-supplier-description]
- Content AI will quote [product-content-ai-wants-to-quote]: state facts directly (what it is, who for, why good); structure with headings, short paragraphs, lists; give specifics (materials, sizes, use cases, comparisons). Technique: write the sentence you want ChatGPT to say about the product and put it on the page.
- FAQ on product pages built from real buyer questions (support inbox). [answer-questions-before-they-buy]

### Schema and rich results [product-schema-rich-results]
- Types: Product, Offer, AggregateRating (price, availability, rating in the result).
- Most Shopify themes already output product schema; the job is checking completeness and that real reviews feed it. If the theme has gaps, a Shopify SEO app can add missing Product, Offer and review markup (generic option; no specific app mandated).
- Only mark up reviews actually displayed; invented ratings risk manual actions.
- Review and AggregateRating on product pages produce star snippets; display reviews on page (fresh keyword-rich content). [reviews-into-sales-and-stars] [show-reviews-google-and-ai-read]
- No JSON-LD sample or theme file paths are given in the source.

Prompt template [product-schema-rich-results] (Needs: crawl/Shopify access; Google Rich Results Test is the independent check, Note (not from source)):
```
Audit my product pages for structured data. Which lack Product, Offer or AggregateRating markup, and where are price or rating fields incomplete? Prioritise by traffic.
```

### Images [product-images-for-seo-and-ai]
- Descriptive filenames ("brooks-ghost-16-blue.jpg" not "IMG_2831.jpg") plus alt text.
- Compress; serve modern formats such as WebP (an image-compression app does this).
- Both a clean packshot (helps Google understand the product) and lifestyle shots (use/fit, picked up in AI answers).

### Variants [handle-variants-without-splitting-rankings]
- Keep variants on one product page so authority pools in one URL.
- Shopify adds ?variant= parameters; canonicals should point to the main product URL so near-duplicates are not indexed.
- Do not delete temporarily out-of-stock products; keep the page, show status, retain rankings.
- Prompt template (Needs: GSC index data / crawl): "Find products where variants or parameters create duplicate or competing URLs in my index and say which should canonicalise to the main product page."

### Reviews on product pages [reviews-into-sales-and-stars]
- Reviews lift rankings, CTR and conversion; they are UGC in buyers' own search words.
- Prompt template (Needs: Shopify orders/traffic + review app data): "Which bestsellers have few or no reviews, or reviews not marked up for rich results? Rank by traffic."

---

## Chapter 6 - Turn empty collections into your #1 traffic source

### Core principles
- Collections are the biggest traffic opportunity and most are only a title and a grid. [fill-collections-with-copy]

### Procedures
1. Collection copy [fill-collections-with-copy]: add 100 to 150 words at top or bottom: what is inside, who it is for, how to choose; answer common category questions; do not write an essay or keyword-pad. Prioritise collections by search demand. Prompt (Needs: GSC + Shopify): "List collection pages with little or no descriptive text, ranked by search demand, so I fill the highest-value ones first."
2. Collection title and meta [collection-titles-and-meta]: title tag uses words people type ("Men's Running Shoes", not an internal category name or default "Home page"); meta description is one line of ad copy (what is inside, why buy from you); exactly one descriptive H1 matching the target keyword. Prompt (Needs: crawl/Shopify): "Find collections with missing, duplicated or default title tags and meta descriptions; draft an optimised version for each from its target keyword."
3. Filters / faceted navigation [tame-filters-faceted-navigation]: each filter combination (colour, size, price, brand) can create a URL -> index bloat and wasted crawl budget. Index only filter pages that match real searches (a colour or brand people look for); canonicalise or noindex the rest. Prompt (Needs: GSC indexing report/crawl): "Check indexed URLs for filter or parameter pages creating duplicate or thin content; for each pattern say index, canonicalise or noindex." Exact Shopify mechanism (theme Liquid noindex/canonical edits) is not specified in source.
4. Thin collections [kill-thin-collections]: spot (few products, little text, near-identical to another); then merge overlapping, noindex those with no demand, enrich the few worth ranking; one intent per collection (Google will not rank both). Prompt (Needs: GSC + Shopify): "Identify thin or near-duplicate collections and recommend merge, noindex or expand for each with the reason."
5. Pagination [fix-collection-pagination]: paginated URLs must be crawlable; each page canonical to itself (never page 2 -> page 1); infinite scroll needs real crawlable links to every product. Prompt (Needs: GSC/crawl): "For my largest collections, check whether products beyond page 1 are indexed and flag pagination or infinite-scroll setups hiding them."

---

## Chapter 7 - Make your blog bring buyers, not just readers

### Core principles
- Each article has a job: educate someone who will buy and link them to the collection that sells it. Choose intent topics ("How to choose X" beats "The history of X"). Map posts to top (teach), middle (compare), bottom (convert). [write-for-buyers-not-browsers]
- Buying guides: "Best [product] for [use case]" (high commercial intent; what AI quotes) and "X vs Y" with a clear comparison table (pulled into AI answers). Always link to recommended collections/products. [buying-guides-and-comparisons]
- Question content: how-to, sizing, care, compatibility, returns; support inbox = content plan; remove objections; Q&A format is what ChatGPT and Perplexity pull from. [answer-questions-before-they-buy]
- Blog -> revenue: in-context collection links (not just footer), clear next-step CTA at end, topic clusters interlinked around a category; most Shopify blog apps can embed products. [blog-readers-into-collection-traffic]

---

## Chapter 8 - Reclaim the traffic Shopify is costing you (technical)

### Shopify URL structure [shopify-urls-explained]
- Fixed folders /products/ and /collections/ plus a handle; you can change the handle, not the folder. You cannot remove /collections/ or nest folders freely.
- Handle = your editable slug: clean, keyword-aware, stable; changing it later requires a redirect.
- Prompt (Needs: Shopify catalog): "Review product and collection handles; flag unclear, keyword-poor or overly long ones; suggest cleaner versions and the redirects each needs."

### Duplicate URL trap [duplicate-url-trap]
- Products resolve at /products/x and /collections/y/products/x. The theme normally canonicalises to the clean /products/ URL, "usually", so verify.
- Check which URL Google actually indexes; if collection-path versions are indexed, links and authority are split.
- Procedure: (1) in Search Console URL inspection / indexed pages, search for "/collections/" + "/products/" paths; (2) view source of a collection-path product page and confirm `<link rel="canonical">` points to /products/x; (3) if not, fix theme canonical logic. Steps 1-3 are the lesson's check expressed procedurally; the fix mechanics are not in the source.

### Indexation control (sitemap, canonicals, robots) [canonicals-sitemap-robots]
- Shopify auto-generates sitemap.xml, canonicals and robots.txt. Goal: the sitemap contains the pages you want ranked and not junk.
- Canonicals: verify on products, variants, filtered collections.
- robots.txt: Shopify restricts what you can change; where robots cannot help, use canonicals and noindex. (The source defers to separate BabyLoveGrowth guides for the robots.txt.liquid code; none is included here. Do not assume specific edits without checking current Shopify docs. [verify])
- Prompt (Needs: GSC): "Review what Google has indexed for my store and flag filtered URLs, duplicates, tag pages or thin collections that should not be there."

### Letting AI crawlers in [let-ai-crawlers-in]

| Bot | Feeds |
|---|---|
| GPTBot | ChatGPT |
| PerplexityBot | Perplexity |
| ClaudeBot | Claude |
| Google-Extended | Gemini |

- Blocked = cannot be cited. Culprits: bot-protection apps, firewalls, some Cloudflare settings (block "bots" by default, AI crawlers included), and apps that quietly add robots.txt rules banning agents. Store looks fine to shoppers, empty to AI.
- Procedure: (1) open /robots.txt and look for Disallow rules for these user agents or a blanket block; (2) check any firewall/bot-protection app and Cloudflare bot settings; (3) open the door to the crawlers you want, shut only those you do not.
- Prompt (Needs: site fetch/robots access): "Check whether my site allows GPTBot, PerplexityBot, ClaudeBot and Google-Extended in robots.txt and via bot-protection/firewall apps; flag anything blocking them."
- Note (not from source): Bing indexation (Bingbot) matters for ChatGPT/Copilot per the source's retrieval claims; the lesson itself only lists the four bots above.

### Speed [speed-up-your-store]
- Trim theme (bloated themes, leftover code); audit apps (each adds scripts; remove unused; keep one SEO app that covers gaps); fix Core Web Vitals (large images, layout shifts, slow interactivity). Mobile is most traffic.
- No numeric thresholds given in source.
- Prompt (Needs: PageSpeed/CrUX or equivalent): "Run a speed and Core Web Vitals check on key pages and rank fixes (theme, apps, images) by likely impact on load time."

### International: Shopify Markets [sell-in-every-country-shopify-markets]
- Markets manages languages and currencies and generates hreflang tags automatically. Automatic is not necessarily correct: confirm each language/region version points to the right counterpart; avoid duplicate or mixed-language pages. Clean translations help AI cite the right language version.
- Prompt (Needs: crawl/GSC international targeting): "If I use Shopify Markets, check hreflang and language versions for errors and flag duplicate or mixed-language pages."

### Redirects [redirect-old-urls]
- Always 301 changed URLs to the closest new page. Deleted/discontinued products: redirect to parent collection or close alternative, never leave a 404. Rankings and backlinks attach to URLs.
- Admin path for redirects is referenced but not given; Note (not from source): Shopify Admin > Content > Menus > URL Redirects. [verify]
- Prompt (Needs: GSC coverage/404s): "Find URLs on my store returning 404 or that lost traffic after a change, and suggest the best 301 target for each."

### llms.txt [llms-txt-for-your-store] (listed in Chapter 12)

---

## Chapter 9 - Become the brand AI names to buyers

### Core principles
- AI recommends brands it recognises: be a consistent entity across site, socials, Google Business and directories; same name and details everywhere; earn third-party mentions (reviews, press, roundups, listings). [make-ai-trust-your-brand]
- Backlinks remain a trust signal for Google and AI; earn them (guest posts, digital PR, product roundups, being the cited source); avoid spammy links; slow but compounding. [earn-backlinks-that-lift-you]
- Reddit: AIs quote it heavily as crowd opinion; participate in your buyers' subreddits, be useful, let the product come up; target "best X for Y" threads; promotion gets you banned. [show-up-on-reddit]
- Quora and niche forums: answer "best [product] for [use case]" questions genuinely; help first, sell second. [get-named-on-quora]

### Reviews
- Collect at scale [collect-reviews-at-scale]: automated post-purchase email flow asks every buyer; a review app sends it; aim for real volume kept fresh; ask for photo/video reviews. Prompt (Needs: Shopify orders + review data): "Which products have too few reviews relative to sales or traffic, so I know where to focus requests?"
- Make them readable [show-reviews-google-and-ai-read]: Review and AggregateRating schema; show reviews on product and collection pages, not a separate page. Prompt (Needs: crawl): "Which product pages display reviews but lack AggregateRating markup, so they earn no star snippets?"
- UGC and Q&A [ugc-and-qa-trust-signals]: customer photos and Q&A add fresh credible content, keyword-rich, quotable by AI. Prompt (Needs: GSC/GA4 + support or review data): "Which product pages would benefit most from Q&A or customer photos, based on traffic and number of pre-purchase questions?"

---

## Chapter 10 - Get your products picked on Shopping and AI

### Core principles
- Feed = ranking in Shopping: two stores with the same product, the better feed data wins. [optimize-feed-fields]
- Google's Shopping Graph feeds Gemini and AI Overviews; AI shopping recommendations lean on structured data (price, availability, identifiers, reviews); the same feed that wins Google Shopping surfaces you in AI buying answers. [feed-products-to-ai-shopping] [verify]

### Procedures
1. Free listings [products-into-google-shopping-free]: set up Google Merchant Center; connect/sync Shopify catalogue so products, prices, stock stay current; get approved via accurate titles, images, prices and required fields (sloppy data = rejection). Specific Shopify channel/app names and required-field lists are not given. Prompt (Needs: Feed/Shopify): "Review product data for fields Merchant Center needs and flag products likely rejected or under-shown due to missing or weak data."
2. Feed fields [optimize-feed-fields]:
   - Title and Google product category are the biggest levers; match search terms and Google's taxonomy.
   - Clean images; accurate current prices (wrong prices can get you suspended).
   - Accurate availability; out-of-stock items listed as available get penalised.
   - Prompt (Needs: Feed): "Review my Shopping feed titles and product categories; suggest improvements matching search terms and Google's taxonomy."
3. Identifiers [gtin-mpn-attributes]: GTIN (barcode number), MPN, brand identify the product across the web; missing identifiers = shown less or not at all in Shopping and AI. Prompt (Needs: Feed): "Check my feed for missing GTIN, MPN or brand and list products most likely held back because of it."
4. AI shopping readiness [feed-products-to-ai-shopping]: clean Merchant Center feed + complete structured product data; vague product pages get skipped.

---

## Chapter 11 - Get the sale inside AI (agentic commerce) [all lessons in this chapter: verify, dated 2026, platform policy]

### Core principles
- Claim: since late March 2026 Shopify pushes catalogues into AI channels (ChatGPT, Google AI Mode, Copilot, Perplexity) automatically; discovery and sometimes checkout happen in the chat. [what-is-agentic-checkout] [verify]
- Vendor stats (Shopify Q1 2026): ~13x AI orders YoY, +50% conversion vs organic, +14% AOV. [what-is-agentic-checkout] [verify]

### Procedure: Agentic Storefronts [turn-on-agentic-storefronts] [verify]
1. Shopify Admin > Settings > Sales Channels > Agentic Storefronts.
2. Confirm ChatGPT is on (eligible US stores ship by default; check nobody opted you out).
3. Manually toggle Google AI Mode, Copilot, Perplexity if wanted. "On by default" only covers ChatGPT.
- Australian note: eligibility is stated for "eligible US stores"; non-US availability is not covered by the source. Check per client. [verify]

### Procedure: control the Catalog [control-shopify-catalog-syndication] [verify]
1. The Shopify Catalog is the feed; whatever data sits there is what AIs read and show.
2. Exclude restricted, made-to-order and thin-margin products (they rarely survive agentic checkout).
3. Setting "Allow Shopify to manage for me": on = Shopify optimises syndication; off = merchant controls.
- Prompt (Needs: Shopify catalog + margin data): "Review my catalogue and flag products that should not syndicate to AI shopping channels: restricted, made-to-order, or margin too low after fees."

### ChatGPT: in-chat vs your store [chatgpt-instant-checkout-vs-buy-on-store] [verify]
- Instant Checkout (rare, a handful of merchants): sale completes in ChatGPT; OpenAI takes 4% of each order.
- Discover in ChatGPT, buy on your store (almost everyone): buyer goes to your checkout via in-app browser or new tab; no fee; you keep email, upsell and data.
- Prompt (Needs: Shopify orders/channel settings + GA4): "Tell me whether my store completes ChatGPT purchases in-chat or on my storefront, and what a 4% Instant Checkout fee would cost at my current AI order volume."

### Google AI Mode, Copilot, Perplexity [google-copilot-perplexity-checkout] [verify]
- Google AI Mode: carts and catalogues shipped early 2026; source claims 75 million-plus buyers a day.
- Microsoft Copilot Checkout: launched early 2026 with Shopify built in.
- Perplexity: "Buy with Pro", thousands of merchants; positions itself as unbiased/ad-free.
- All wired via the Agentic Storefronts toggles; no separate protocol work.
- Prompt (Needs: GA4 + Shopify): "Check my visibility and checkout status across Google AI Mode, Copilot and Perplexity, and which top products are eligible in each."

### When an agent is the shopper [win-the-agentic-sale]
- Agents compare data, not hero images: price, stock, GTIN, images, specs. Gaps mean they choose the competitor who filled theirs.
- Ratings and review count break ties.
- Be the easy yes: clear title, honest specs, in stock, well reviewed.

---

## Chapter 12 - Make ChatGPT your #1 source of customers (GEO)

- How AI picks products: retrieves from index -> trusts consensus -> quotes the clear. [how-ai-decides-which-products]
- Source map: ChatGPT and Copilot lean on Bing's index; Gemini and AI Overviews on Google's index and Shopping Graph; Perplexity pulls fresh from multiple sources and cites openly. [get-cited-by-chatgpt-claude-gemini-perplexity] [verify]
- Content to quote: see Chapter 5 "Descriptions". [product-content-ai-wants-to-quote]
- Structured data [structured-data-ai-reads]: Product, FAQ, Review schema; comparison tables and clean lists for specs; validate that schema parses. Prompt (Needs: crawl): "Audit my structured data for Product, FAQ and Review schema, flag what is missing or broken, and say which pages to fix first."
- Comparison and brand pages [comparison-and-brand-pages]: X vs Y and "best" pages with clear tables; a brand page stating who you are, what you sell and why. If you do not publish them, AI cites a competitor or review site.
- llms.txt [llms-txt-for-your-store]: plain-text file listing key pages and what the store is about; include top collections, key products, brand summary, policies. Adoption is early, not a ranking switch: low cost, add it, expect little. [verify]

---

## Chapter 13 - See how much money AI traffic makes you

### Procedures
1. Find AI traffic [find-chatgpt-perplexity-traffic]: in GA4, referrals arrive from chatgpt.com, perplexity.ai, gemini and copilot. Group them into one AI-traffic segment so it reads as a channel rather than lost inside "referral". Check landing pages to see what AI quotes you for and which money pages it ignores. The source gives domain names only partially (gemini and copilot without full domains); exact referrer lists, UTM tagging and GA4 click paths are not in the source. Note (not from source): add other known referrer hostnames after checking real session data. [verify]
2. Tie to revenue [prove-which-ai-answers-sold]: break down revenue by referral source in GA4 and Shopify; count assisted conversions (AI often starts the journey); use Shopify order/referrer data to link a sale to the AI visit.
3. Compare quality [ai-visitors-vs-everyone-else]: conversion rate, average order value, new vs returning vs other channels. Expect smaller but warmer traffic and more new customers.
4. Dashboard [ai-revenue-dashboard]: track four metrics: AI sessions, conversion rate, revenue, top landing pages. Automate via GA4 or Looker Studio refreshed monthly, or ask Claude on demand.

### Prompt templates
- AI traffic report (monthly) [ai-revenue-dashboard] Needs: GA4:
```
Build a monthly AI-traffic report: sessions, conversion rate, revenue and top landing pages from ChatGPT, Perplexity, Gemini and Copilot, with trend vs last month.
```
- Quality comparison [ai-visitors-vs-everyone-else] Needs: GA4 + Shopify orders:
```
Compare conversion rate, average order value and new-vs-returning for AI-referred visitors against my other channels.
```

---

## Chapter 14 - Find every quick win in 30 minutes

### 30-minute audit [run-store-audit-30-minutes]
Three blocks:
| Block | Check |
|---|---|
| Crawl and index | Products and collections indexed? Duplicates or junk URLs in the index? |
| Pages and content | Empty collections, copied product descriptions, missing titles, missing schema |
| Speed and technical | Load time, Core Web Vitals, duplicate URL trap, broken redirects |

The source references a 25-check Shopify SEO checklist (separate page, not included here).

### Scoring rubric [score-your-store]
The source gives areas but no numeric scale. Areas: Structure, On-page, Technical, Reviews, GEO. Method: rate each, weakest area = biggest opportunity; separate ten-minute fixes from multi-week rebuilds; rank fixes by impact over effort.

| Area | What to inspect (from the lessons) | Score (0-10, our scale) | Weakest = priority |
|---|---|---|---|
| Structure | Depth (3 clicks), orphans, collection hierarchy, internal links | _ | |
| On-page | Titles, metas, H1, collection/product copy, images/alt | _ | |
| Technical | Indexing, canonicals, duplicate URLs, speed, redirects, crawler access, hreflang | _ | |
| Reviews | Volume, freshness, markup | _ | |
| GEO | Schema, quotable content, brand pages, llms.txt, AI crawler access, feed identifiers | _ | |

Note (not from source): the 0-10 scale is ours; the source gives none.

### Action plan [audit-into-action-plan]
- Rewrite findings as concrete tasks ("add copy to these five collections" not "collections are thin"); use product-page and collection-page checklists as templates; assign owner and status.
- Prompt (Needs: audit output in chat context):
```
Turn my audit findings into a ranked action plan with concrete tasks, grouped into quick wins and bigger projects, each assignable this week.
```

---

## Chapter 15 - 100-day plan

| Days | Tasks | Success criteria (from lessons; thresholds are not numeric in source) |
|---|---|---|
| 1-10 Foundation [days-1-10-get-set-up] | Connect Search Console, GA4, Merchant Center and the Claude data connection; fix structure (collections and navigation crawlable); capture baseline: traffic, rankings, revenue | Tools connected; whole store crawlable; baseline recorded |
| 11-40 Quick wins [days-11-40-quick-wins] | Fill top collections with copy and fix titles on highest-demand collections; clear worst technical issues (duplicate URLs, missing schema, slow pages); improve pages ranking 5-15 | Top collections have copy and titles; audit leaks closed; page-2 terms moving up |
| 41-80 Compound [days-41-80-compound] | Build content clusters (buying guides around key categories, interlinked); keep funnelling internal links to money pages; tighten Merchant Center feed; start earning first backlinks | Clusters live and interlinked; feed clean; first real backlinks |
| 81-100 Authority and AI proof [days-81-100-authority-ai-proof] | Push review volume and brand presence (entities); publish comparison and brand pages; earn a few real mentions (digital PR); measure vs day-one baseline | Baseline comparison done; what moved and what to repeat identified |

---

## Gaps in the source (do not fabricate; fill from current official docs)
- No robots.txt.liquid code, noindex Liquid, canonical Liquid, JSON-LD examples, GA4 segment click-path, UTM convention, Merchant Center required-field list, hreflang fix steps, numeric Core Web Vitals targets, numeric audit scores.
- Many lessons defer details to BabyLoveGrowth blog guides not in this corpus (robots.txt guide, sitemap guide, redirect guide, title/meta guide, 25-check checklist, product description template, link-building playbook).

## Coverage (all 75 lesson slugs read)
ai-revenue-dashboard; ai-visitors-vs-everyone-else; anchors-that-help-you-rank; answer-questions-before-they-buy; audit-into-action-plan; audit-products-collections-one-prompt; blog-posts-into-links-that-sell; blog-readers-into-collection-traffic; build-a-keyword-map; buying-guides-and-comparisons; canonicals-sitemap-robots; chatgpt-instant-checkout-vs-buy-on-store; claude-as-seo-analyst; collect-reviews-at-scale; collection-titles-and-meta; comparison-and-brand-pages; control-shopify-catalog-syndication; days-1-10-get-set-up; days-11-40-quick-wins; days-41-80-compound; days-81-100-authority-ai-proof; ditch-the-supplier-description; duplicate-url-trap; earn-backlinks-that-lift-you; feed-products-to-ai-shopping; fill-collections-with-copy; find-chatgpt-perplexity-traffic; find-the-keywords-buyers-type; fix-collection-pagination; get-cited-by-chatgpt-claude-gemini-perplexity; get-named-on-quora; google-copilot-perplexity-checkout; gtin-mpn-attributes; handle-variants-without-splitting-rankings; how-ai-decides-which-products; kill-thin-collections; let-ai-crawlers-in; link-juice-to-money-pages; llms-txt-for-your-store; long-tail-terms-to-rank-fast; make-ai-trust-your-brand; meet-buyers-at-every-step; optimize-feed-fields; point-every-search-at-the-page-that-sells; product-content-ai-wants-to-quote; product-images-for-seo-and-ai; product-schema-rich-results; product-titles-that-rank; products-into-google-shopping-free; prove-which-ai-answers-sold; redirect-old-urls; reporting-while-you-sleep; reviews-into-sales-and-stars; run-store-audit-30-minutes; score-your-store; sell-in-every-country-shopify-markets; shopify-urls-explained; show-reviews-google-and-ai-read; show-up-on-reddit; speed-up-your-store; spot-searches-with-money; stop-burying-your-best-pages; store-structure-google-can-crawl; structured-data-ai-reads; tame-filters-faceted-navigation; track-ai-visibility-from-claude; turn-on-agentic-storefronts; ugc-and-qa-trust-signals; what-is-agentic-checkout; which-collections-to-create; why-chatgpt-names-some-stores; why-some-stores-rank; win-on-google-and-ai; win-the-agentic-sale; write-for-buyers-not-browsers
