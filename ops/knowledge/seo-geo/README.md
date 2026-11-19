# SEO / AEO / GEO knowledge base

Reference knowledge for `@seo_geo_expert` (`ops/agents/seo_geo_expert.md`, run as the Claude Code agent `.claude/agents/seo-geo-expert.md`). Internal only: these files name AI assistants and quote vendor statistics, so text from them is never sent to a client as is.

| File | What it covers | Source |
|---|---|---|
| `00-engagement-playbook.md` | Intake, routing, scope per offer, evidence steps, Australian adaptation, policy conflicts, deliverable layout | GrowVera (written for this agent) |
| `01-core-seo-aeo-geo.md` | Ranking basics, E-E-A-T, getting cited by AI assistants, authority and links, measurement, glossary, how-to guides, comparisons, checklists, the 100-day plan, tools | BabyLoveGrowth SEO + AEO Academy, 107 lessons |
| `02-shopify-ecommerce.md` | Page-type intent, product and collection pages, Shopify technical traps, feeds and Shopping, agentic checkout, AI revenue tracking, store audit, 100-day plan | BabyLoveGrowth Shopify SEO/AEO Academy, 75 lessons |
| `03-local-seo.md` | Google Business Profile, map pack, local keywords, location and service pages, reviews, citations and NAP, local schema, local AI answers, community, local links, multi-location, local audit, 100-day plan | BabyLoveGrowth Local SEO + AEO Academy, 64 lessons |

Distilled on 2026-11-19 from `babylovegrowth.ai/en/academy`, `/en/shopify-academy` and `/en/local-seo-academy` (246 lessons plus the three index pages). Paraphrased, with vendor product pitches removed; each item cites its lesson slug in `[brackets]`. The lessons are short and high-level: they give principles and procedures, not code. Each file lists its gaps rather than filling them with guesses.

## Tags

- `[verify]`: time-sensitive, platform policy, vendor-measured statistic, or not independently checkable. Check a primary source before it reaches a client.
- `[AU: adapt]`: the source is US or UK-centric. Use `00-engagement-playbook.md` section 5.
- `Note (not from source):` the distilling agent's own clarification.

## Highest-value items to verify first

These drive real recommendations, so check them against primary sources before the first client engagement that relies on them.

| Claim | Where | Primary source to check |
|---|---|---|
| AI crawler user-agent names and what each controls (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended) | 01 ch 2, 02 ch 8, 03 ch 9 | Each vendor's crawler documentation |
| Which search index each assistant draws on (Bing for some, Google for others) | 01 ch 2, 02 ch 1 | Vendor docs; not settled |
| GBP description limit (750 characters) and content rules; services description limit; Q&A feature availability | 03 ch 3 | Google Business Profile help |
| Review rules: no gating, no incentives; self-serving review stars in schema | 03 ch 6, 02 ch 5 | Google review policy; Google review snippet docs; ACCC guidance |
| Core Web Vitals "good" thresholds | 01 ch 1 | web.dev |
| Shopify Agentic Storefronts: path, defaults, eligibility for Australian stores, fees | 02 ch 11 | Shopify Help Center |
| Merchant Center identifier and feed requirements (GTIN, MPN, brand) | 02 ch 10 | Google Merchant Center help |
| `llms.txt` effect (the source itself calls it early and unproven) | 01 ch 2 | None authoritative; treat as low priority |
| Every click-share and adoption statistic (map pack click share, AI answer frequency, AI order growth) | all | Original study with date; internal use only |

## Maintaining it

Improvements go by PR with the evidence in the body (`@aeo_expert` may propose changes to this folder through `repo.propose`). When a `[verify]` item is confirmed or corrected, edit it in place, drop the tag, and cite the primary source and date.
