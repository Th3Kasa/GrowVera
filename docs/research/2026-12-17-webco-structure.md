# Webco site structure (webco.au), read 17 Dec 2026

Why: the owner wants GrowVera's services and site built the way Webco's are, without prices on show. This note records what Webco's site actually does, so the rebuild copies the structure and leaves out the parts we can't use.

Method: the sitemap was fetched with curl (46 pages, 48 posts, 6 categories). Six Haiku researchers then read the core pages, the solution (service) pages, the industry pages, the location pages, the offers and terms, and the blog. They worked from WebFetch, which returns summaries, so every price figure below was re-checked with curl against the live HTML on 17 Dec 2026. The "no price" rows for the SEO and industry pages rest on the researchers' reports only. We skipped the case-study pages because GrowVera has no clients yet.

## 1. Where prices appear

| Where | Price shown? | Checked with curl |
|---|---|---|
| Home page, nav, header | No. The home page's schema markup carries `priceRange "$2000 - $25000"`, but none of it is visible | Yes |
| A pricing page | There isn't one | Sitemap |
| Job booking system page (their one productised offer) | Yes: $499 a month incl. GST, a $495 setup fee (waived for the first 10), a 3-month minimum, then month to month | Yes |
| Website design service page | Yes, as ranges: $4,500–$25,000; $6,500–$9,000 for a single-suburb HVAC site | Yes |
| Google Ads service page | Yes: management fee tiers from $800 to $10,000+ a month, plus ad spend | Yes |
| Air conditioning advertising page | Yes: management fees of $2,800–$4,500 a month for multi-van operators, and a cost per booked job of $40–95 for a service and $120–280 for an install | Yes |
| SEO, HVAC SEO and industry pages | No. Free audit or call only | Researcher reports |

So "Webco doesn't show prices" is only partly true. The home page, the nav and the main menu have no prices and there's no pricing page. Many service pages do show ranges, and the FAQs answer "how much does it cost". One productised offer has a fixed price.

## 2. Navigation

- Services: Lead Generation System, Google & Meta Ads, AI Follow-up & CRM, SEO & AI Search, Website & Landing Pages, Job Booking System
- Who We Help: AC & Heating, Plumbing & Gas, Electrical
- Case Studies; Company (About, Contact); Resources (blog)
- One header button: "Book a Growth Call", which opens a popup form

## 3. Page templates

Webco reuses four templates and changes the copy inside each one.

| Template | Section order |
|---|---|
| Home | Hero, stats band, partner badges, 3 service cards, case studies, Why Choose Us (6 points), reviews, 4-step process, blog, CTA band |
| Service page | Hero with 4 stats, problem, what's included, 4-step process, case study, comparison against "a typical agency", FAQ (8 to 15 questions), final CTA |
| Industry page | Hero (no form), proof strip, the trade's pain points, service cards, review badge, a "Still have questions?" call block, FAQ, closing CTA, popup form |
| Location page | Hero, why this city, a 10-suburb demand table, paid-ads playbook, local SEO, case study, process, FAQ, CTA. Researchers judged only 20 to 30% of each page unique, and every city page shows the same Southbank VIC office |
| Blog post | Meta line, table of contents, a "quick answer" box, H2 and H3 sections, one or two tables, a mid-article CTA, a 4 or 5 question FAQ, closing CTA. No author, no updated date, no related posts, no FAQ schema |

The service pages all share one skeleton. Three of them (SEO, social ads, website) are almost identical boilerplate that reuses one case study. The specific, useful pages are AI follow-up, Google Ads, HVAC SEO and HVAC lead generation.

## 4. What their best pages do well

- They name concrete deliverables with numbers. Examples: a 72-point account audit producing a ranked fix list, a maintained list of 800–1,400 negative keywords, quote follow-ups on days 1, 3, 7 and 14, one suburb page per active suburb.
- They report on cost per booked job, not cost per lead.
- They use the weather for HVAC: bids go up when the Bureau of Meteorology forecasts heat.
- They answer the buyer's real questions in the FAQ, including cost and time to results.
- Their trade pages list real job types, such as emergency repair against a planned install.
- One plumbing page tells the client they keep their own domain, website, Google Business Profile and ad accounts.

## 5. What we must not copy

| Webco practice | Why not |
|---|---|
| Guarantees: "30-day money-back", "no performance, no payment" | Blocked by `src/lib/claims.ts`. The guarantees also don't appear in Webco's own terms |
| Unsourced stats: 400+ vs 550+ projects, $25M+, 76%/53%/46%/87% as an unnamed "industry benchmark", "100% customer satisfaction" | No source, and the numbers contradict each other across pages. AGENTS.md bans invented numbers |
| Outcome promises: "30–40% more high-value jobs", "books jobs within 60 seconds", "live in 14 days" | Blocked by the claims gate (results and time promises) |
| Consent text allowing automated calls and texts "even if your number is on a Do Not Call list" | Conflicts with our outreach rules and the open Do Not Call question in service-pipelines §7 |
| Terms: non-refundable setup fees, 6 or 12-month fixed terms that renew automatically, early exit charged at the full remaining value | Our month to month terms with no setup fee are stronger. Keep them |
| City pages that are mostly duplicates, with one office shown on every page | Thin content, and it implies a local presence we don't have |
| Stat counters that render "0", "Learn More" links to "#", empty testimonial blocks | Unfinished pages |
| A blog with no author, no updated date, and duplicate titles on different URLs | Weak for search and AI answers |

## 6. Sources

- Sitemap and price checks: curl of webco.au, 17 Dec 2026 (copies saved in the session scratchpad, not in the repo)
- Researcher reports: six Haiku agents, 17 Dec 2026, working from WebFetch summaries
- Earlier competitor work: `docs/research/2026-12-competitor-packages.md`
