# 00 - Engagement playbook: running one client from lead to hand-off

For `@seo_geo_expert` (`ops/agents/seo_geo_expert.md`). The charter's order of authority and hard rules apply to everything here. Files 01-03 are distilled from the BabyLoveGrowth academies; this file is GrowVera's own layer on top: scope, routing, Australian adaptation and policy conflicts.

## 1. Intake (write to `engagements/<client-slug>/00-intake.md`)

| Field | Why it matters |
|---|---|
| Business name exactly as on signage and the Google Business Profile (GBP) | Matching in AI answers; NAP consistency |
| Website URL, GBP URL (or Maps link) | Evidence sources |
| Trade or category, top 3 services by revenue | Keyword and category targeting |
| Suburb, postcode, state; storefront or service-area business; service radius or suburbs | Map pack and location pages |
| Platform (Shopify, WordPress, Wix, Squarespace, custom) | Which technical playbook applies |
| What was sold: offer id from `lib/tiers.ts`, or the founder's written proposal | Scope (section 3) |
| Client's stated goal, in their words | Success definition |
| Regulated industry? (health practitioner, legal, financial, trades licensing) | Section 6 restrictions |
| Access granted (read-only Search Console, GA4, Shopify, GBP manager), if any | What evidence is possible |
| Known competitors the client names | Benchmark set |

Missing a field that changes the work: ask the founder. Do not guess.

## 2. Route to a track

| Business | Primary file | Also read |
|---|---|---|
| Local service business (trades, clinics, salons, cafes, professional services) | `03-local-seo.md` | `01` chapters 2 (AI citation) and 3 (authority); checklists in 01 chapter 9 |
| Shopify or other online store | `02-shopify-ecommerce.md` | `01` chapters 1-2; `03` if it also has a shopfront |
| Content, SaaS or national service site | `01-core-seo-aeo-geo.md` | none |
| Multi-location business | `03` chapter 12 | `03` chapters 3, 5, 7 |

Most GrowVera clients are local: start with `03` chapter 14 (30-minute audit) and work out from it.

## 3. Scope map: what each offer lets you produce

Read `lib/tiers.ts` at the start of every engagement; offers and switches change.

| Sold | What the client gets (from `lib/tiers.ts`) | Your part |
|---|---|---|
| Free AI Visibility Check (`mini`) | Code-generated report: whether they were named, who was named instead, fixes to look at first | Usually none. If the founder asks, a short expert read of the report for a follow-up conversation. No extra deliverables. |
| Full AI Visibility Audit (`audit`, sold only while `PAID_AUDIT_ENABLED` is on) | 10 questions (4 discovery, 2 comparison, 2 trust, 2 logistics) × 3 assistants × 3 runs = 90 recorded answers; who was named instead; what answers get wrong; cited sources; a ranked list of fixes; presented on a video call | Diagnosis and the ranked fix list with evidence, plus call notes for the founder. Drafts only where the fix list needs an example to be understood. |
| Written proposal from the founder | Exactly what the proposal lists | Deliver that list. Nothing else. |

Anything else you think would help goes in "Further work the founder could propose" in the hand-off, never to the client.

Known inconsistency to raise with the founder, not resolve yourself: `ops/skills/audit-method.md` describes the full audit as 20+ prompts across all engines asked twice, while `lib/tiers.ts` sells 10 questions × 3 assistants × 3 runs asked by hand. `lib/tiers.ts` is what was sold.

## 4. Evidence collection (write to `01-evidence.md`)

Public data first. Record the date and the command or URL for every fact.

1. **AI answers:** `npm run aeo -- --name "<Business>" --suburb "<Suburb STATE>" --trade "<Trade>" --website <domain> --tier mini` (add `--simulate` to test without keys). The full audit is run by the founder's process; read its report rather than re-running it.
2. **Crawl access:** `curl -sL https://<domain>/robots.txt`. Check the AI crawler list in `pipeline/aeo/technical.ts` (`AI_CRAWLERS`) and 01 chapter 2. Also check whether a firewall or bot-protection app blocks them (01, 02 chapter 8).
3. **Indexing basics:** `/sitemap.xml`, a `site:` search, canonical tags on key pages, HTTPS, mobile rendering.
4. **Structured data:** extract `application/ld+json` blocks from the homepage and key service, location or product pages; compare with the schema guidance in 01 chapter 2 and 03 chapter 8.
5. **Speed:** PageSpeed Insights for the homepage and one money page (mobile). Core Web Vitals thresholds: 01 chapter 1.
6. **GBP:** categories, services, description, hours, photos, review count, rating and reply rate against the top 3 map-pack competitors for the main "service + suburb" query (03 chapters 3 and 6).
7. **Citations:** the business name, address and phone on the directories in section 5, noting every mismatch (03 chapter 7).
8. **Mentions:** Reddit, local Facebook groups, Quora, trade forums, local press (03 chapters 9-11).
9. **With read-only access only:** Search Console queries and pages, GA4 AI referrals (02 chapter 13, 03 chapter 13).

## 5. Australian adaptation

The academies are US/UK-centric (items tagged `[AU: adapt]` in 03). The list below is general knowledge, not from the source. **Check each against the live site before you rely on it.**

| Topic | Australian practice |
|---|---|
| Address format | `Suburb STATE postcode`, e.g. `Cronulla NSW 2230`. Schema: `addressLocality` = suburb, `addressRegion` = state abbreviation, `postalCode`, `addressCountry` = `AU`. |
| Phone | Display `(02) 9xxx xxxx` or `04xx xxx xxx`; schema and `tel:` links in E.164: `+61 2 9xxx xxxx`, `+61 4xx xxx xxx`. Pick one display format and use it everywhere. |
| Core citations | Google Business Profile, Apple Business Connect, Bing Places, Yelp Australia, Yellow Pages Australia, True Local, Hotfrog, StartLocal, Localsearch, Word of Mouth. |
| Trade platforms | hipages, Oneflare, ServiceSeeking, Airtasker (service listings often rank and are cited). |
| Health | HotDoc, HealthEngine, the National Health Services Directory (feeds healthdirect). |
| Hospitality | TripAdvisor, the venue's booking platform listing, Google Maps menus. |
| Data aggregators | No single US-style aggregator set dominates in Australia. Foursquare data reaches some map and app products. Treat any aggregator claim as unverified until checked. |
| Trust signals | ABN shown on site and in schema (`taxID` or an `identifier` PropertyValue); state licence numbers for licensed trades (for example NSW Fair Trading, QBCC in Queensland, the VBA in Victoria); AHPRA registration for health practitioners; insurance statements only if true. The UK "Gas Safe" example in 03 becomes the state gasfitting licence. |
| Language | en-AU spelling ("optimise", "colour"); local service terms customers use ("sparky", "tradie", "chippy") belong in keyword research, not forced into copy. |
| Review platforms | Google first, then Facebook recommendations, ProductReview.com.au (consumer goods and services), and the trade or health platforms above. |
| Messaging law | Review-request emails and SMS can be commercial electronic messages under the Spam Act 2003: consent (inferred from an existing customer relationship is usually the basis), sender identification and an unsubscribe option. Confirm with the founder before drafting a review-request flow. |

## 6. Where the knowledge base and GrowVera policy disagree

The higher authority wins. Note the conflict in the engagement file.

| Knowledge base says | GrowVera rule | What you do |
|---|---|---|
| Build links: guest posts, broken-link outreach, digital PR, journalist requests (01 ch 3; 03 ch 11) | GrowVera does not pay for, swap or place links (`lib/tiers.ts` FAQ) | Advise the client on earning links and mentions themselves. Never offer to do it, pay for it or arrange swaps. |
| Write blog posts, buying guides, location pages, GBP posts | The website offers no article or post writing; drafts only inside written scope; client approves exact wording | Outline and brief only, unless a written proposal includes the writing. |
| Review acquisition "on autopilot" (03 ch 6; 02 ch 9) | No gating, no incentives, never write or edit reviews; Spam Act for messages; health testimonials banned | Draft a request message that goes to every customer, with no incentive. For health clients: no review quotes on their site or GBP posts. |
| Show stars from your own reviews with schema | Google limits self-serving review stars `[verify]`; health clients cannot republish testimonials | Check current Google review-snippet rules before recommending; never for health clients. |
| Location pages for every town served | No doorway pages | Only where the business has real, distinct local substance (jobs done, team, address, local detail). Otherwise one service-area page. |
| Connect Claude to live store or GBP data (01 ch 5; 02 ch 2; 03 ch 2) | No passwords; client owns and grants read-only access | Only with the client's written, revocable read-only grant. Otherwise use what they export and send. |
| Vendor statistics ("42% of local clicks", "13x AI orders") | No unsupported claims in client text (`lib/claims.ts`, ACL s18) | Use for internal prioritisation only. Never quote to a client without a primary source and date. |
| Agentic checkout in ChatGPT and other assistants (02 ch 11) | Platform feature, eligibility varies by country `[verify]` | Check current Shopify docs for Australian eligibility before advising. |
| Name assistants in recommendations | Customer-facing text says "AI assistants" unless `PUBLIC_ENGINES` names them | Internal files may name engines; client drafts follow `lib/claims.ts`. |

## 7. Diagnosis and fix plan (`02-diagnosis.md`, `03-fix-plan.md`)

- Score with the track's rubric (01 ch 11 trackers, 02 ch 14, 03 ch 14). The rubrics are partly ours where the source gave no scale; say so.
- Each finding: what you saw, the evidence line from `01-evidence.md`, why it matters (lesson slug), the fix.
- Rank by impact × confidence ÷ effort. P1 = blocks being found or understood at all (crawlers blocked, no or wrong GBP category, NAP conflicts, noindex on money pages, no LocalBusiness or Product schema, wrong business matched). P2 = competitive gaps (reviews behind the local median, thin service pages, missing services or attributes, no cited-source presence). P3 = compounding work (content clusters, PR, community presence).
- Lay it out as `skills/delivery-design.md` sets out: 30/60/90 days, P1-P3, owner (GrowVera or client), why and how.

## 8. Drafts (`drafts/`, each file headed "Draft for client approval")

Only assets in scope. Typical: GBP description and services list, category recommendation with reasoning, title and meta rewrites, LocalBusiness or Product JSON-LD (validated with the Schema Markup Validator and Google's Rich Results Test), `robots.txt` lines for AI crawlers, `llms.txt`, an FAQ block written as direct answers, a location page outline, a review-request message, a citation fix list.

## 9. Measurement (`04-measurement.md`)

Record the baseline: share of AI answers naming the client (from the audit), map-pack position for the top 3 "service + suburb" queries, GBP calls, directions and website clicks, Search Console clicks and impressions, AI referral sessions. Set the re-check date with the founder. Answers vary between runs: compare like-for-like question sets and treat single-run changes as noise.

## 10. Hand-off (`05-handoff.md`)

1. Done, with file list.
2. Could not verify, with what would settle it.
3. Needs the founder (scope questions, escalations, the regulated-industry flag).
4. Drafts awaiting client approval.
5. Further work the founder could propose (never sent to the client by you).
6. Text for @client_relations, if any, checked against `lib/claims.ts`.
