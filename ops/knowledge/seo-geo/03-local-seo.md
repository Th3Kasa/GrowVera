# 03 - Local SEO + AEO/GEO Operator Manual

Distilled from the BabyLoveGrowth "Local SEO + AEO Academy" (64 lessons, 15 chapters). Paraphrased; vendor-product pitches removed. Lesson slugs in `[brackets]` for traceability.

Conventions:
- `[verify]` = time-sensitive, platform-policy-dependent, or a vendor-quoted stat not independently checked. Confirm before telling a client.
- `[AU: adapt]` = source is US/UK-centric; localise for Australia (equivalents are NOT supplied here).
- `Note (not from source):` = our own clarification, kept rare.
- All stats below are as quoted by the source ("2026 local search data", BrightLocal, Google); treat as `[verify]` unless stated.

---

## If you only remember ten things

1. Local ranking = proximity (cannot change) + relevance + prominence; spend effort on the last two. [the-three-local-ranking-factors]
2. The map pack is 3 slots; the source says it takes ~42% of local clicks `[verify]`. [win-the-map-pack]
3. Claimed + verified GBP is the precondition for everything; fix duplicates and hijacked profiles first. [claim-and-verify-your-profile]
4. Primary category is the single most important GBP field: choose the most specific one that matches the money search; copy what the top-3 competitors use. [pick-the-right-categories]
5. Reviews do two jobs (rank + convert): ask on every job via a direct link, reply to every review within a day or two, never gate or pay. [get-reviews-on-autopilot] [reply-to-every-review]
6. One canonical NAP everywhere (GBP, site, schema, citations); fix at source/aggregator level. [fix-contradicting-listings]
7. Real location/service pages only: unique, locally proven content; thin near-identical town pages get merged, enriched or noindexed/removed. [kill-thin-city-pages]
8. LocalBusiness schema + local title formula + click-to-call + embedded map + fast mobile page. [localbusiness-schema] [local-titles-and-meta]
9. AI names 2-3 businesses by retrieving from search indexes/Maps/review sites; same inputs as map pack, judged more strictly; do not block GPTBot/PerplexityBot/ClaudeBot/Google-Extended. [how-ai-picks-local] [let-ai-crawlers-reach-local]
10. Measure: GBP calls/directions/clicks, review count/rating, rankings, AI referrals, plus "how did you hear about us?"; run the 30-min audit, score 1-5 on six areas, fix the lowest-scoring high-impact area first, follow the 100-day plan. [local-dashboard] [score-your-local-presence]

---

## Chapter 1 - Win the customer searching near you

### Core principles
- Local pack = map + 3 listings. Source stats: ~42% of local-search clicks go to the pack; pack businesses pull ~126% more traffic than those just below `[verify]` (BrightLocal, as quoted). [why-the-shop-down-the-road-ranks] [win-the-map-pack]
- Google's underlying questions: does the business match the query (relevance) and can it be trusted as real, close, good (trust/prominence). Profile, reviews, citations are evidence for those two. [why-the-shop-down-the-road-ranks]
- Three factors: [the-three-local-ranking-factors] [win-the-map-pack]

| Factor | Meaning | Controllable? | Levers |
|---|---|---|---|
| Proximity | Distance to searcher; often strongest for "near me" | No | Widen radius via strong pages, reviews, prominence |
| Relevance | Match to the query | Yes | Primary/secondary categories, services, description, site content (e.g. "emergency plumber" profile beats generic "plumber") |
| Prominence | Known/trusted | Yes | Reviews, mentions, links, consistent info; usually the tiebreaker; compounds |

- Weight figures quoted elsewhere in the academy `[verify]`: GBP signals ~32% of pack ranking [claim-and-verify-your-profile]; review signals ~16% [why-reviews-win-locally]; link signals ~15% [why-local-links-win]; citations "small but real" [why-wrong-info-costs-rankings]. Note: these come from different lessons citing "2026 local ranking factors"; do not present as a precise model.
- Competitors usually half-fill profiles; that gap is the opening. If two are equally close/relevant, reviews + consistent info decide. [win-the-map-pack]
- AI: ~45% of consumers use ChatGPT or another AI tool for local recs; AI Overviews on up to 68% of local searches `[verify]`. AI names 2-3 businesses, no page two; almost no local business optimises for it yet (claim is source's; `[verify]`). [show-up-when-locals-ask-ai]
- One presence, both channels: same GBP/reviews/NAP/pages/citations/links serve Google ranking and AI recommendation. Do not build two strategies. [win-google-and-ai-local]

### Procedures
1. Incognito search "[main service] [town]"; screenshot the 3 pack businesses = your benchmark. [why-the-shop-down-the-road-ranks]
2. Ask ChatGPT "best [service] in [town]"; record who is named and whether you are. That is live AI visibility. [show-up-when-locals-ask-ai]
3. Self-score 1-5 on relevance and prominence; the lower is where to start. [the-three-local-ranking-factors]

---

## Chapter 2 - Replace your SEO agency with Claude (prompt templates)

Method: connect Claude to live read-only Search Console + GA4 via an MCP connector (source uses BabyLoveGrowth's own MCP server; tool-agnostic alternative: any Search Console/GA4 connector, or paste exports). Run each prompt in a fresh chat, one job per chat; replace bracketed placeholders. Claude reads data only, changes nothing. [claude-local-seo-analyst] [audit-local-presence-one-prompt]

Setup (generic): add a custom connector in Claude Settings > Connectors, paste the MCP URL, sign in with Google granting read-only Search Console + Analytics, choose the property. [claude-local-seo-analyst]

Data connections key: **GSC** = Search Console, **GA4** = Google Analytics 4, **GBP** = GBP Performance (manual export/screenshots; source does not say the MCP covers GBP), **Web** = no connection; Claude must be given the data or live browsing.

| # | Template (our wording) | Needs | Slug |
|---|---|---|---|
| T1 Brand brief (paste first) | "Act as local SEO copilot for [domain]. Context: services/towns served [..]; money pages [homepage, top service + location pages]; main services [..]; brand voice [..]; local competitors [..]. Always read live data first, cite specific queries/pages, finish with concrete actions. Confirm in one line, then wait." | GSC + GA4 | claude-local-seo-analyst |
| T2 Quick-win finder | "From Search Console, last 28 days, list local queries ranking positions 4-10 with real impressions. Sort by opportunity; give the single change for each." | GSC | audit-local-presence-one-prompt |
| T3 Presence audit | "Audit my local SEO: thin/missing service and location pages, mismatches between my categories/content and what people search, top fixes by impact." | GSC (+ site crawl/URLs) | audit-local-presence-one-prompt |
| T4 Competitor gap | "Compare me with my main local competitors on the queries that matter locally; show where they beat me and how to close each gap." | GSC + competitor list; competitor data needs a third-party tool or manual input | audit-local-presence-one-prompt |
| T5 AI visibility check | "Show traffic from ChatGPT, Perplexity, Gemini, Copilot for the last 90 days, landing pages, and whether they mention my business for local searches." | GA4 (referral source); "mentions" needs manual AI querying | track-local-ai-visibility |
| T6 Decaying-page rescue | "Find local pages losing traffic vs the previous 90 days, ranked by clicks lost, with likely cause and one fix each." | GSC + GA4 | track-local-ai-visibility |
| T7 Monthly report | "Write a short client-ready monthly local SEO report from live data: clicks/impressions vs last month, top movers, new AI traffic, three actions for this month." Can be scheduled. | GSC + GA4 | claude-monthly-local-report |

Further "Do this now" prompts appear in later chapters; they are consolidated in the **Prompt library** at the bottom.

---

## Chapter 3 - Google Business Profile (GBP)

### 3.1 Claim and verify [claim-and-verify-your-profile]
1. Search the exact business name (incognito). If a profile exists, "Claim this business"; if none, create at google.com/business.
2. Verify. Video is described as now the most common method (short clip of premises, signage, equipment); also postcard, phone, email `[verify]`. Have storefront and a utility bill ready `[AU: adapt]` (document types).
3. Duplicates: find old/auto-generated listings for the same business and request a merge (they split reviews).
4. Hijacked profile (past agency, ex-employee, competitor): request access; if no response in a few days Google lets you take over `[verify]`.
5. Unverified profile cannot rank, be edited, or defend itself. Stats quoted: GBP ~32% of pack weight; verified/complete profiles ~70% more location visits `[verify]`.
6. Suspended profile (e.g. after name stuffing): appeal; fake storefronts are a fast route to suspension. [fill-the-fields-that-rank] [run-multiple-locations]

### 3.2 Fields that move ranking, in order [fill-the-fields-that-rank]
| Field | Rule |
|---|---|
| Primary category | Biggest single field; most specific match to core service; far outweighs secondaries |
| Secondary categories | One per genuine part of the business (plumber + heating = "Heating contractor"); not one per service |
| Services | Fill all, each with short description |
| Description | 750-char limit; real content, no keyword stuffing |
| Business name | Real name only; stuffing (e.g. "Name | Emergency Drain and Boiler Repair") works short-term but violates guidelines and gets suspensions `[verify]` |
| Features/attributes, service area, hours | Accurate; feed "open now" and filters |

### 3.3 Categories [pick-the-right-categories]
- Primary must match the money search, not loosely describe you. Example: med spa wanting "botox" -> primary "Medical spa", not "Skin care clinic".
- Reverse-engineer: primary category shows under the business name on Maps; record the top-3 pack competitors' primaries for your main search; copy the pattern.
- Secondaries: only true services; each extra slightly dilutes the primary; ten random categories look unfocused.
- Source tool suggests "up to two additional" categories from Google's list (vendor behaviour, not a Google limit; check current GBP category cap `[verify]`).

### 3.4 Services [list-every-service-you-offer]
- Start from services Google suggests for your categories, then add your own. Omit anything you do not do.
- Name services in customer search words ("Emergency boiler repair", not "Heating system maintenance package"); mine website, best reviews, phone-call questions.
- Custom service description: up to 300 characters. Factual: what is included, who for, where. No prices likely to change, no links, no "best in town".
- Target six or more services fitting your categories.

### 3.5 Features/attributes and hours [fill-in-your-features]
- Available features depend on category and country. Answer only what you can verify (wrong "wheelchair accessible" = bad reviews).
- Priority: accessibility, payment methods, service options (delivery, on-site, online appointments). Add booking link if you take bookings.
- Update the same week something changes (new terminal, ramp, no more home visits). Customers can suggest edits to some features; re-check periodically.
- Hours: keep right incl. holidays, or state appointment-only.

### 3.6 Description [write-a-description-that-sells]
- 750-char max; only the first lines show before "More". Order: what you do, where, who for; then differentiators (years, certifications, guarantee, brands). Aim 400+ characters.
- Prohibited: links, phone numbers, promotions/prices, hashtags, ALL CAPS. Can be rejected `[verify]`.
- Source position: description does not directly boost ranking (Google does not list it as a ranking tip) but wins the click. Note: chapter 3.2 text implies relevance value; treat ranking effect as unproven `[verify]`.
- Fill-in template: "[Family-run/…] [trade] serving [town] and surrounding [areas] since [year]. We handle [service 1], [service 2], [service 3] for [customer types]. [Credential/accreditation]; every job comes with [guarantee]." (Source example cites UK Gas Safe `[AU: adapt]` for credential.)

### 3.7 Photos and posts [posts-photos-that-convert]
- Real photos only (storefront, team, work, before/after, interior); keep adding; no stock. Source references a photo-size cheat sheet (not in corpus): check current specs `[verify]`.
- Google Posts (offers, updates, events): every week or two; freshness described as a ranking signal `[verify]`.
- Add booking link, menu/services, clear CTAs; the profile is often the whole transaction.

### 3.8 Q&A [answer-questions-on-your-profile]
- Public can ask and answer (including competitors). Monitor, answer every real question quickly, report false answers.
- Seed your own Q&A: emergency callouts? card payments? do you serve [town]? what guarantee? Keywords help relevance. Availability of the Q&A feature is `[verify]` (Google policy changes).

### 3.9 Freshness cadence [keep-your-profile-fresh]
| Cadence | Action |
|---|---|
| Weekly | One post; check Q&A |
| Per review | Reply as it lands |
| Monthly | Photo refresh |
| Before each holiday | Update hours |
| Whenever info changes | Update features/hours same week |
Rationale: activity signals (photos, posts, reviews, answered questions) tell Google the business is live; source claims this beats ~90% of competitors who do none `[verify]`.

---

## Chapter 4 - Target the searches that bring customers

### Procedures
1. **Near-me / implicit-local research** [find-near-me-searches]: ~46% of searches have local intent; 76% of local mobile searchers visit within 24h `[verify]`. Users rarely type "near me"; Google infers local (implicit intent). List every service in customer words (job language, not trade jargon: "fix a leaking tap" not "tap re-washering"), then add modifiers: urgent, cheap, best, same-day, weekend, symptom phrases ("blocked drain", "boiler won't turn on", "24 hour plumber"). Group by service.
2. **Service + city** [target-service-city-searches]: format "dentist Brighton" etc. Qualify each town on (a) real search demand (check keyword tool), (b) realistic ranking chance (proximity: based in/next to it vs no address/no reviews an hour away). Prioritise by customer value, not just volume. Never build pages for towns nobody searches.
3. **Buying intent** [find-local-buying-intent]: ready-to-buy modifiers: emergency, open now, near me, best, [service] cost, book, same day, brand/product, 24 hour. Learning terms (how, what, why, DIY, guide) come later. Tag each keyword ready-to-buy / comparing / just learning; rank ready-to-buy by value; target first.
4. **Map search to page** [point-search-to-right-page]:

| Search type | Best landing |
|---|---|
| Raw "[service] [your town]" | GBP + homepage together |
| Specific service ("boiler repair") | Dedicated service page |
| "[service] [nearby town]" | Location page for that town |
| Urgent/"emergency" | A fast page, not a slow generic homepage |
One page per intent; if two pages target the same search, pick an owner and link the other to it (avoid self-competition).

---

## Chapter 5 - Pages that rank in every town you serve

### 5.1 Real location page [location-pages-that-rank]
Required: unique copy about that town (not template with name swapped), local proof (jobs done there, local reviews, photos), embedded map, NAP. Target one town; link to supporting service pages and to the GBP for that area if one exists. Build only where you can write something real and show work: five strong pages beat fifty empty ones.

### 5.2 Service page [service-pages-that-convert]
- One page per service, going deep: what is covered, cost (even a range), speed, differentiators, proof (reviews, photos, guarantees).
- Customer wording ("fix a leaking radiator"); service and, where natural, area in headings/copy.
- CTA (call/book/quote) high and at bottom; phone number always visible.

### 5.3 Real location page vs doorway spam [kill-thin-city-pages]
| Signal | Real page | Doorway/thin |
|---|---|---|
| Copy | Written for the town | Same copy, place name swapped |
| Coverage | Towns you genuinely serve | Towns across a 40-mile radius you do not serve |
| Depth | Local proof, map, NAP | Near-empty |
Google "actively demotes" doorway pages `[verify]` (policy). Triage each thin page: **enrich** (if town worth it), **merge** several weak into a regional page, or **noindex and remove** towns you cannot serve.

### 5.4 Internal linking [link-your-local-pages]
Every service/location page within 1-2 clicks of home via menu or services/areas hub; no orphans. Descriptive anchors ("boiler repair" not "click here"). Link service pages to the location pages they support, and back.

---

## Chapter 6 - Reviews

### 6.1 Why [why-reviews-win-locally]
Stats quoted `[verify]`: review signals ~16% of pack ranking; 97% of consumers read reviews; 78% will not consider businesses below 4 stars. Google reads count, average rating, recency, and review text. Need steady, recent flow, not a one-off burst.

### 6.2 Acquisition [get-reviews-on-autopilot]
1. Ask at peak satisfaction (job done); same-day text/email with direct link to the review form.
2. Get the link: in GBP use "Ask for reviews" (short link opening the review form). Put it in follow-up texts, email signature, invoices; make a QR code for counter, van, leave-behind card.
3. Automate: trigger a message after each completed job/invoice (tools such as Birdeye mentioned `[AU: adapt]` for tooling/pricing; any CRM/SMS automation works).
4. Rules `[verify]`: do not gate (only asking happy customers) or pay for reviews; Google can remove them and penalise. Ask everyone. A few honest negatives read as trustworthy.
Ask templates (our wording): SMS: "Thanks for choosing us today, [first name]. If you were happy with the job, a quick Google review would really help a small local business: [link]". In person: "If you have a minute later, a Google review helps us a lot."

### 6.3 Replies [reply-to-every-review]
Rules: reply to all (88% of consumers more likely to use a business that responds `[verify]`); within a day or two; use first name; mention the service; write each one individually (pasted repeats look absent); never argue, never reveal customer details, never offer anything for changed reviews; report non-customer/false reviews to Google. Source treats replies as a ranking and trust signal `[verify]` (ranking effect unconfirmed).

| Situation | Fill-in template |
|---|---|
| Positive | "Thanks, [first name]! Glad we could [outcome of service]. If you need us again, we're a call away." |
| Negative (real customer) | "Hi [first name], sorry about [specific issue]; that's not our standard. Please message us your job details at [channel] and I'll look into it personally." |
| Not a customer | "We can't find a job under this name. If we've missed something, please contact us at [channel]." then report to Google |

### 6.4 Show stars on your site [show-your-stars]
Add Review + AggregateRating schema so Google can show stars in results; show real reviews on homepage and service pages next to CTAs, not only on a testimonials page. Schema rules: markup must reflect real reviews (rich-result eligibility for self-served local-business reviews is policy-dependent `[verify]`). Source gives no further property detail; use `AggregateRating` (`ratingValue`, `reviewCount`) and `Review` as standard schema.org fields (Note (not from source)).

---

## Chapter 7 - Citations and NAP

### 7.1 Why [why-wrong-info-costs-rankings]
NAP = name, address, phone. Every mention is a citation (a vote that you are real). Mismatches ("Suite 4" vs "Unit 4", old phone) muddy the signal; citations are a small but real slice of the algorithm and wrong data sends customers to dead numbers/closed doors.

### 7.2 Cleanup procedure [fix-contradicting-listings]
1. Set one canonical NAP, exact down to punctuation and "St" vs "Street".
2. Search business name + phone; list every hit.
3. Claim/correct listings you can; delete or merge duplicates (they split reviews).
4. Paid cleanup tools (Yext named) vs cheaper alternatives `[AU: adapt]`.

### 7.3 Directories [directories-that-count]
Non-negotiables: Google Business Profile, Bing Places, Apple Maps, major review platforms for your area `[AU: adapt]`. Then niche/local authority: chamber of commerce, trade associations, regional listings `[AU: adapt]`. Quality over quantity; ignore spammy "free business listing" sites. Missing from Apple Maps = invisible to iPhone/Siri "near me".

### 7.4 Data aggregators [feed-the-data-aggregators]
Aggregators push data to directories/maps/apps; correct at source so it propagates. Paid services (Yext) do this per location per year. AI also leans on structured business data. Which aggregators to use is `[AU: adapt]` (source names none).

---

## Chapter 8 - Technical local signals

### 8.1 LocalBusiness schema [localbusiness-schema]
Use `LocalBusiness` or the specific subtype (e.g. `Plumber`, `Dentist`). Properties named: name, address, geo-coordinates (`geo`), phone (`telephone`), opening hours, price range (`priceRange`), `sameAs` (social + listing profiles; ties site to GBP and wider presence). Also add Review and FAQ schema where relevant. Must exactly match GBP and citations (NAP, hours). Validate (Google rich-result/schema validators). Standard property names `address`, `openingHoursSpecification`, `telephone` are Note (not from source).

### 8.2 Titles and meta [local-titles-and-meta]
- Title formula: [Service] in [Town] | [differentiator], e.g. "Emergency Plumber in Brighton | 24/7 Callouts". Per page: homepage = main service + town; service pages = service; location pages = town. No "Home"/"Welcome".
- Meta description (not a ranking factor, but the ad copy): what you do, where, why call (fast callouts, free quotes, years in trade). Source gives no character limits.

### 8.3 Map, hours, phone [map-hours-phone]
Click-to-call phone number in header; address with embedded Google map; on-page NAP identical to GBP/citations; opening hours visible and in schema; keep special hours updated ("open now" is a filter/ranking cue `[verify]`).

### 8.4 Mobile speed [speed-for-mobile-local]
Mobile-first ranking `[verify]`. Fix: compress images, remove bloated theme/plugins/scripts, check Core Web Vitals (a 5-second load = lost customer, per source). Phone number + CTA above fold. Source gives no numeric thresholds.

---

## Chapter 9 - Getting named by AI

### 9.1 How AI picks [how-ai-picks-local]
Retrieval then recommendation: AI pulls live data from search indexes, Maps and review sites, then names the strongest. It leans on reviews, consistent listings, what other sites say. How specific engines source local results `[verify]` (source is generic; no engine-specific mechanics).

### 9.2 Be the answer [be-the-best-near-me-answer]
- Be in the sources: strong recent reviews; consistent directory/map listings; mentions in local "best [service] in [town]" blog posts, local news, community pages.
- Own site: state plainly what you do, towns served, why good, in liftable wording; "best of"/comparison content in your niche gets quoted; avoid vague salesy copy.

### 9.3 Reviews + mentions = trust [reviews-mentions-ai-trust]
Volume, rating, recency of reviews; third-party mentions (blogs, news, associations, roundups) make you a recognised entity corroborated across the web.

### 9.4 Google AI answers [google-ai-answers-local]
AI Overviews pull from the same local foundations (GBP, reviews, Maps, trusted local sources) `[verify]`. Make content clear and structured; keep info consistent. No separate trick.

### 9.5 Crawler access [let-ai-crawlers-reach-local]
| Bot | Feeds |
|---|---|
| GPTBot | ChatGPT |
| PerplexityBot | Perplexity |
| ClaudeBot | Claude |
| Google-Extended | Gemini |
Check: robots.txt rules, security/bot-protection plugins, firewalls, host defaults (often block "bots" including AI crawlers by default). Bot-to-product mapping is as stated by the source `[verify]` (e.g. Google-Extended is a control token, not a crawler; Note (not from source)). Source also mentions an llms.txt generator as a vendor tool; whether engines use llms.txt is `[verify]`.

---

## Chapter 10 - Community recommendations

Principle: neighbours' "who should I hire?" threads are read by AI and rank on Google. Be helpful, not promotional; earned beats bought. [win-local-facebook-groups] [get-recommended-on-reddit] [get-named-on-quora-local]

| Channel | Procedure | Rule |
|---|---|---|
| Local Facebook groups + Nextdoor `[AU: adapt]` (Nextdoor availability) | Join the groups your customers use; be a helpful regular; make it easy for happy customers to tag you | No cold plugs, no fake accounts; one pushy pitch = removal |
| Reddit | Find city/region subreddit (plus hobby subs); answer questions in your expertise; let the business come up | Marketing gets buried; platform self-promotion rules `[verify]` |
| Quora + trade forums | Answer "best [service] in [town]" style questions; become a known voice in industry forums | Help first, mention business where it fits; pitches get binned |
Source claims Reddit is a frequent ChatGPT source for local recs `[verify]`.

---

## Chapter 11 - Local links

- Links ~15% of pack weight `[verify]`. A relevant local link (chamber, regional paper, known local business) outweighs many generic ones; same links make you safer for AI to name. [why-local-links-win]
- Tactics [press-sponsors-partners]: (1) sponsor local team/event/school fair/charity (usually yields a site link + referrals); (2) local press/blogs: new hire, milestone, community initiative, expert comment for journalists; (3) suppliers, partners, trade bodies with "where to find us"/partner pages: ask to be listed.
- Roundups/orgs [local-blogs-and-orgs]: find existing "best [service] in [town]" roundups and ask to be added (strong reviews + local presence help); get listed on chamber, association, council/community sites.
- Smart approach [local-backlinks-smart-way]: earn relevant links slowly; do not buy from link farms; a handful of strong local links beats hundreds of junk; test: would it make sense to a human? Source also pitches a done-for-you link service (omitted).
- Procedure: compare your backlinks with local competitors' and list the local relevant links they have that you lack. [why-local-links-win]

---

## Chapter 12 - Multi-location

### Procedures [run-multiple-locations]
1. One GBP per real, visitable location (own address, phone, hours, reviews). Do not cover several towns from one profile.
2. Service-area businesses (go to customer): one profile with service area set, not a profile per town; never fake storefronts.
3. Scale: bulk tools, business groups/location groups, per-person access `[verify]` (GBP feature names).

### Location pages [location-pages-at-scale]
Each location: own page with address + map, hours, local reviews, specific content (local staff, nearby jobs, real branch photos, directions, parking). A "locations" hub links to every branch; each branch links back. Same doorway rules as ch. 5.

### Brand consistency [consistent-brand-across-locations]
NAP consistent per location across profile, page, citations, and distinct from other branches. Avoid cannibalisation where service areas overlap: distinct pages, per-location targeting, sensible service areas. Handle reviews per location; unified site structure.

---

## Chapter 13 - Measurement and revenue

| What | Where / how | Slug |
|---|---|---|
| GBP actions | GBP performance tab: calls, direction requests, website clicks, bookings (actions rose ~41% YoY `[verify]`). Impressions high + actions low = persuasion problem (profile/reviews); low impressions = ranking problem | track-calls-directions-clicks |
| AI referrals | GA4: referrals from chatgpt.com, perplexity.ai and other assistants; group into one AI segment; check landing pages and trend; small but "warm" `[verify]` | find-customers-ai-sends |
| Revenue attribution | Track calls from site, form submissions, booking clicks, direction requests tied to source (local search, GBP, AI). Add "how did you hear about us?" at booking, logged consistently | prove-searches-into-customers |
| Dashboard (monthly) | Four groups: rankings for main searches, profile actions, review count and rating, AI referral traffic; or ask Claude via MCP | local-dashboard |

Note: source gives no call-tracking number setup or GBP UTM method; do not invent. Call-tracking tooling is `[verify]`.

---

## Chapter 14 - 30-minute audit and scoring

### 14.1 Checklist (run in order) [local-audit-30-min]
1. GBP claimed, verified, complete, right primary category?
2. Reviews recent, plentiful, above 4 stars?
3. NAP consistent across major directories?
4. Real service + location pages; LocalBusiness schema?
5. Named when asking ChatGPT for a local rec?
Each "no" = a fix. Repeat monthly.

### 14.2 Scoring rubric [score-your-local-presence]
Score each area 1-5 (source defines no per-score criteria or banding; use the questions below as prompts; any thresholds you add are ours).

| Area | Prompts (from checklist/lessons) | Score 1-5 |
|---|---|---|
| Google Business Profile | Claimed, verified, primary category, services, description, photos, posts, hours | |
| Reviews | Count, rating >4, recency, replies, ask system | |
| Citations & NAP | Consistent across Google/Bing/Apple/review sites/directories; duplicates removed | |
| On-page & pages | Local titles/meta, service + location pages, schema, speed | |
| Links | Local relevant links vs competitors | |
| AI visibility | Named by ChatGPT/Gemini/Perplexity/AIO; crawlers allowed | |
Lowest score = biggest opportunity; the algorithm rewards balance across areas.

### 14.3 Action plan [local-action-plan]
Convert findings to concrete tasks with owners ("add these three services", "set up post-job review text"); order by impact vs effort. **Quick wins** (minutes to hours, high effect) first; **projects** (days to weeks: pages, links) next. Priority heuristic from source: fix primary category and review flow before meta description tweaks.

---

## Chapter 15 - 100-day plan

Success criteria below are derived: the source gives tasks and purposes but no numeric targets. Criteria are Note (not from source) unless quoted.

| Days | Tasks | Success criteria | Slug |
|---|---|---|---|
| 1-10 | Claim + verify GBP with correct primary category; set up Search Console + GA4 (+ Claude connector); capture baseline (main-search rankings, review count/rating, profile actions) | One verified profile, no duplicates; tracking live; baseline recorded | local-days-1-10 |
| 11-40 | Complete/optimise GBP (all fields, categories, photos, first posts); start post-job review flow; lock NAP and fix worst citation inconsistencies | Every GBP field filled; review ask running on every job; canonical NAP consistent on major directories | local-days-11-40 |
| 41-80 | Build service + location pages (deep, local, not thin); keep reviews automatic and reply to all; earn first local links (sponsorship, press mention, roundup listing) | Pages live and linked in a hub; steady review volume with replies; first local links secured | local-days-41-80 |
| 81-100 | Build local authority (mentions on local sites/orgs; keep reviews/profile fresh); lock AI visibility (named in AI recs; crawlers allowed); compare to day-1 baseline; set next 100 days | Named in AI answers for main service+town; improvement vs baseline in rankings, actions, reviews, AI traffic | local-days-81-100 |

[local-days-1-10] [local-days-11-40] [local-days-41-80] [local-days-81-100]

---

## Prompt library (reusable "Do this now" templates)

Each is a one-job prompt for a fresh chat. Connection key as in ch. 2.

| ID | Prompt (our wording) | Needs | Slug |
|---|---|---|---|
| P1 AI rec check | "For [service] in [town]: do AI tools name my business? Who do they name instead and what do those competitors have that I lack?" | Manual AI queries (no connector) | how-ai-picks-local, show-up-when-locals-ask-ai |
| P2 Factor self-score | "Score my relevance and prominence 1-5 and say which to fix first." | GBP info + site | the-three-local-ranking-factors |
| P3 GBP Q&A | "Check my profile Q&A for wrong/missing answers; draft five Q&As to post covering pre-purchase questions." | GBP access/manual | answer-questions-on-your-profile |
| P4 Near-me list | "From my services, list real local searches incl. implicit-local and urgent variants, grouped by service." | Keyword tool/GSC | find-near-me-searches |
| P5 Service+city | "List service+city searches with real demand near [location], flag winnable ones, rank by business value." | Keyword tool | target-service-city-searches |
| P6 Intent tagging | "Tag keywords ready-to-buy / comparing / learning; rank ready-to-buy by value." | Keyword list | find-local-buying-intent |
| P7 Page mapping | "For my top local searches, which page should rank (GBP/home/service/location) and which does today?" | GSC | point-search-to-right-page |
| P8 Location pages | "Which towns deserve location pages by demand and catchment, and what local proof does each need?" | GSC + keyword tool | location-pages-that-rank |
| P9 Service-page review | "Which service pages are too thin or lack pricing/proof/CTA; rank fixes by traffic potential." | Site crawl/GSC | service-pages-that-convert |
| P10 Thin-page triage | "Find thin/near-duplicate location pages; per page: enrich, merge or remove, with reason." | Site crawl/GSC | kill-thin-city-pages |
| P11 Internal links | "Map internal links, find orphaned/buried service/location pages, suggest sources and anchors." | Site crawl | link-your-local-pages |
| P12 Review benchmark | "Compare my review count, rating, recency vs top-3 pack competitors." | Manual/competitor data | why-reviews-win-locally |
| P13 Review schema | "Do my pages have review schema and show recent reviews near CTAs? Which pages first?" | Site crawl | show-your-stars |
| P14 NAP check | "Check my NAP across major directories; flag every mismatch with GBP." | Web/citation tool | why-wrong-info-costs-rankings |
| P15 Duplicate listings | "Find duplicate/outdated listings; prioritised correct/merge/remove list." | Web/citation tool | fix-contradicting-listings |
| P16 Directory list | "List directories worth being on for my industry/location, ranked, flag missing." | Web `[AU: adapt]` | directories-that-count |
| P17 Aggregators | "Which data aggregators likely hold my info, is it consistent, how to correct at source?" | Web `[AU: adapt]` | feed-the-data-aggregators |
| P18 Schema check | "Check LocalBusiness schema for accurate NAP, hours, geo; flag gaps vs profile." | Site crawl | localbusiness-schema |
| P19 Titles/meta | "Review titles/meta, flag generic/missing, draft local versions for homepage and top service pages." | Site crawl/GSC | local-titles-and-meta |
| P20 Speed | "Run mobile speed/Core Web Vitals on key pages; rank fixes (images, theme, scripts) by load-time impact." | PageSpeed data | speed-for-mobile-local |
| P21 AI sources | "Which local sources would AI pull for my category/town and where am I missing?" | Web | be-the-best-near-me-answer |
| P22 Trust signals | "Compare my reviews and third-party mentions vs top local competitors; which to build first." | Web | reviews-mentions-ai-trust |
| P23 AIO check | "Do Google AI answers surface me for key local searches? Who instead? What to strengthen?" | Manual search | google-ai-answers-local |
| P24 Crawler access | "Check robots.txt and security/bot tools for blocks on GPTBot, PerplexityBot, ClaudeBot, Google-Extended." | Site/robots.txt access | let-ai-crawlers-reach-local |
| P25 Community groups | "Find local Facebook groups/Nextdoor where people ask for [trade] recommendations; how to become a trusted regular." | Web `[AU: adapt]` | win-local-facebook-groups |
| P26 Reddit | "Find subreddits and threads for [category] recommendations in [area]." | Web | get-recommended-on-reddit |
| P27 Quora/forums | "List Quora questions and trade forums where a helpful answer naming me could rank/be cited." | Web | get-named-on-quora-local |
| P28 Link gap | "Analyse my backlinks vs top local competitors; which local relevant links am I missing?" | Backlink tool | why-local-links-win |
| P29 Link ideas | "Suggest realistic local sponsorship, press, partner link opportunities for [business/town] and how to approach each." | Web | press-sponsors-partners |
| P30 Roundups/orgs | "Find roundups, blogs, community/industry orgs where a listing earns a link and AI citations." | Web | local-blogs-and-orgs |
| P31 Link risk | "Review my backlinks for spammy risk; shortlist quality local alternatives." | Backlink tool | local-backlinks-smart-way |
| P32 Location inventory | "List my locations: own GBP vs service area; flag missing/duplicate/unverified." | GBP data | run-multiple-locations |
| P33 Location page audit | "Audit location pages for thin/duplicate content; local details each needs." | Site crawl | location-pages-at-scale |
| P34 Brand consistency | "Check locations for inconsistent info and cannibalisation; how to keep each distinct." | Site + GBP + GSC | consistent-brand-across-locations |
| P35 GBP performance | "Summarise GBP calls, directions, clicks, trends and top driving searches." | GBP performance export | track-calls-directions-clicks |
| P36 Conversion tracking | "Help set up tracking for calls, forms, bookings tied to local search sources." | GA4 | prove-searches-into-customers |
| P37 Monthly dashboard | "Monthly dashboard: rankings, profile actions, reviews, AI referrals, changes vs last month." | GSC + GA4 + GBP | local-dashboard |
| P38 30-min audit | "Fast audit: profile completeness, reviews, NAP, pages, schema, AI visibility, prioritised fix list." | Mixed | local-audit-30-min |
| P39 Action plan | "Turn findings into ranked tasks: quick wins vs projects, startable this week." | Prior audit output | local-action-plan |
| P40 Day-1 baseline | "Snapshot local presence now: rankings, profile completeness, reviews, gaps." | GSC + GBP | local-days-1-10 |
| P41 Quick wins | "List fastest wins: profile gaps, missing reviews, citation fixes by impact." | Mixed | local-days-11-40 |
| P42 Pages + links | "Suggest service/location pages and first local links for this month." | GSC + site | local-days-41-80 |
| P43 Progress review | "Compare now vs baseline across rankings, actions, reviews, AI visibility; propose next 100 days." | GSC + GA4 + GBP | local-days-81-100 |

---

## Source inconsistencies to be aware of
- GBP "32%" and "16% reviews" and "15% links" come from different lessons; not a verified model `[verify]`.
- Description: "does not rank you" [write-a-description-that-sells] vs "Every field you fill is another reason for Google to match you" [fill-the-fields-that-rank].
- GBP statements: category limits, Q&A availability, video verification, takeover timelines are platform-policy and change `[verify]`.

---

## Coverage (64 lessons read in full + index)

_index

Ch1: win-the-map-pack, show-up-when-locals-ask-ai, the-three-local-ranking-factors, win-google-and-ai-local, why-the-shop-down-the-road-ranks
Ch2: claude-local-seo-analyst, audit-local-presence-one-prompt, track-local-ai-visibility, claude-monthly-local-report
Ch3: claim-and-verify-your-profile, fill-the-fields-that-rank, pick-the-right-categories, list-every-service-you-offer, fill-in-your-features, write-a-description-that-sells, posts-photos-that-convert, answer-questions-on-your-profile, keep-your-profile-fresh
Ch4: find-near-me-searches, target-service-city-searches, find-local-buying-intent, point-search-to-right-page
Ch5: location-pages-that-rank, service-pages-that-convert, kill-thin-city-pages, link-your-local-pages
Ch6: why-reviews-win-locally, get-reviews-on-autopilot, reply-to-every-review, show-your-stars
Ch7: why-wrong-info-costs-rankings, fix-contradicting-listings, directories-that-count, feed-the-data-aggregators
Ch8: localbusiness-schema, local-titles-and-meta, map-hours-phone, speed-for-mobile-local
Ch9: how-ai-picks-local, be-the-best-near-me-answer, reviews-mentions-ai-trust, google-ai-answers-local, let-ai-crawlers-reach-local
Ch10: win-local-facebook-groups, get-recommended-on-reddit, get-named-on-quora-local
Ch11: why-local-links-win, press-sponsors-partners, local-blogs-and-orgs, local-backlinks-smart-way
Ch12: run-multiple-locations, location-pages-at-scale, consistent-brand-across-locations
Ch13: track-calls-directions-clicks, find-customers-ai-sends, prove-searches-into-customers, local-dashboard
Ch14: local-audit-30-min, score-your-local-presence, local-action-plan
Ch15: local-days-1-10, local-days-11-40, local-days-41-80, local-days-81-100

Total: 64 lesson slugs (plus _index.txt = 65 files). Note: the index lists the chapter-1 lesson "why-the-shop-down-the-road-ranks" as the intro; all 65 files are accounted for.
