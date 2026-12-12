# WS1: Google AI Mode and AI Overviews for local trades, and the Search Console AI reports

Checked: 12 Dec 2026

## Method

- last30days engine (v4.10.0), window 12 Nov to 12 Dec 2026, host-written plan. Sources that returned items: Reddit (r/localseo, r/SEO, r/GoogleMyBusiness, r/TechSEO), YouTube, Hacker News, GitHub, Digg, Techmeme, News RSS. Podcasts and Polymarket returned nothing. X was not configured. TikTok and Instagram were left out on purpose.
- Web checks: pages fetched and dated on brightlocal.com, seroundtable.com, support.google.com and contractormag.com. A searchengineland.com fetch returned 403, so nothing below rests on it.
- Evidence limits: every citation-share study here is US-based. I found no Australian study of what AI Mode or AI Overviews cite for trades. Community discussion in the window was thin (top local thread: 18 upvotes).

## Findings: what gets cited for local businesses

- **BrightLocal, published 13 Nov 2026, US.** [What 200k local AI searches tell us about what businesses get recommended, and why your website matters](https://www.brightlocal.com/research/local-ai-visibility-study/), by Mike Hawkes. It covers ChatGPT, Google AI Mode and Google AI Overviews combined, with 1,967,762 citations.
  - Business websites are 93% of the unique cited domains and 42% of all citations.
  - Google Business Profile (GBP) is 28.5% of all citations. The data table gives 28.63%, the text 28.5%.
  - Yelp 9.53%, Facebook 2.23%, BBB 0.33%, Angi 0.24%.
  - Quote: GBP "was, by far, the most important source of information, especially on AI Mode and AIO", and it is "hardly used by ChatGPT".
  - AI Mode and AI Overviews share only 29.3% of the businesses they name.
  - The page gives no per-platform citation split, no results by industry, and no Australian data.
  - The sample size is stated two ways: "200,085 localized searches" in the intro and "200,875 non-branded prompts" in the methodology.
- **Local Falcon, via Contractor Magazine, published 8 Dec 2026, US plumbers.** [Study: 65% of Top-Ranking Local Plumbers Are Invisible in AI Search](https://www.contractormag.com/technology/news/55423759/study-65-of-top-ranking-local-plumbers-are-invisible-in-ai-search).
  - About 90,000 "near me" searches in 100 cities.
  - 65.1% of small plumbers in the Google Maps top 20 were not named by any of ChatGPT, Gemini, AI Overviews or AI Mode.
  - 16.4% of plumbers ranked #1 on Maps were named by none of them.
  - Among top-3 Maps plumbers, 81.8% of those with 250+ Google reviews were named by at least one AI tool, against 55.2% of those with fewer than 50.
  - AI Mode cited sources in only 3 of the 100 cities. For these queries it mostly answers without link citations.
  - This is the closest data we have to trades: one trade, and a correlation, not a causal finding.
- **What the community says (thin).** These are opinions, not data.
  - In r/GoogleMyBusiness, a commenter with 41 years in the trades said "the Google profile gets you found, the website gets you believed" and that you need both, profile first ([thread](https://www.reddit.com/r/GoogleMyBusiness/comments/1y1smi1/is_a_google_business_profile_enough_for_my_local/)).
  - r/localseo agrees that informational traffic ("what is a backflow test") is being lost to AI answers while hire-intent searches still convert ([thread](https://www.reddit.com/r/localseo/comments/1yggvmm/is_seo_still_worth_it_now_that_google_shows_ai/)).
- **Australia.** I found no study. Agency blogs (firstpage.com.au, searcht.au) give unsourced figures. Do not cite them.

## Findings: Search Console and the AI reports

- **1 Dec 2026: clicks and CTR start rolling out.** Clicks and CTR were added to the Search generative AI report, reported by [Search Engine Roundtable](https://www.seroundtable.com/google-search-console-generative-ai-data-42650.html) and explained in a Google Search Central [video](https://www.youtube.com/watch?v=MRLTVCSz3sI) the same day.
  - Query groups are shown instead of individual queries, for privacy, and roll out "over the coming weeks".
  - AI impression share is shown as a five-band range (0-20% up to 80-100%), only for query groups with more than 100 impressions.
  - A new `googsrc=ai-uk` URL parameter marks clicks from UK users only.
  - Early data is "all over the place", per SER's update.
- **The report predates December.** The [Help page](https://support.google.com/webmasters/answer/16984139?hl=en) says insights reached all properties worldwide by 31 Aug 2026. Before 1 Dec the report showed impressions only.
- **The report's limits:**
  - It covers AI Overviews and AI Mode together. I found no official split between the two.
  - It excludes Search Labs and the Gemini app.
  - It has no average position and no query-level rows.
  - The Pages, Countries, Devices and Dates dimensions all exist, so an AU installer can filter to Australia.
- **9 Dec 2026: the API.** [SER](https://seroundtable.com/google-sc-ai-api-access-42726.html) reports that the Search Analytics API gained an optional `scope=generativeAi` parameter.
  - It returns clicks, impressions and CTR for web text, web multimodal and Discover.
  - It has no position and no queries.
  - Data goes back to 18 May 2026.
  - The same release adds API support for platform properties (YouTube, Instagram, TikTok, X).
  - I did not fetch Google's own API changelog. This rests on SER and matching coverage ([PPC Land](https://ppc.land/google-puts-its-ai-search-clicks-on-tap-back-to-may-18/)).
- **About 10 Dec 2026: GA4.** GA4 now shows Search Console generative AI metrics, according to News RSS headlines from SER, PPC Land and SEJ, dated 10 to 12 Dec. I did not open these articles, so treat the details as unverified.

## What changed since the 13 Dec 2026 report

- **"AI Mode leans on Business Profiles and reviews": mostly confirmed, with one caveat.**
  - GBP: confirmed. BrightLocal names GBP the most important source "especially on AI Mode and AIO".
  - Reviews: supported only indirectly. Local Falcon links review count to being named, but it measured all four AI tools, not AI Mode alone. BrightLocal gives no figure for a reviews category.
  - Caveat: for "near me" plumber queries, AI Mode showed source citations in only 3 of 100 cities, so it often answers from Google's own local data without linking out.
- **"BrightLocal (200,085 local AI searches): business websites are 42% of citations": confirmed with corrections.**
  - The study is [What 200k local AI searches tell us...](https://www.brightlocal.com/research/local-ai-visibility-study/), 13 Nov 2026.
  - The 42% is across ChatGPT, AI Mode and AI Overviews combined, not AI Mode alone.
  - The sample is US-only.
  - The methodology gives 200,875 prompts, so say "about 200,000 local searches".
  - Pair the 42% with the 93%-of-domains figure only if you label which is which.
- **"Search Console AI reports (clicks/CTR) since 1 Dec": confirmed, with one correction.**
  - The report itself existed before (impressions, live for all by 31 Aug 2026). Clicks and CTR began rolling out on 1 Dec.
  - AI Overviews and AI Mode are combined in the report.
- **"API since 9 Dec": confirmed** by SER on 9 Dec 2026 (`scope=generativeAi`, data from 18 May 2026). There is no position and no query data.

## Implications for growvera.com.au copy

- **What installers' sites need, based on the evidence:**
  - A complete GBP whose services and service areas match the website (BrightLocal on GBP).
  - Steady Google review volume. Local Falcon found 250+ reviews linked to being named more often.
  - Crawlable service and suburb pages that state plain facts (what they install, where, licences, warranties), because the business's own site is the largest cited domain type (42%).
  - Directories matter less for Google's AIs. For AU trades the relevant directories (hipages, Oneflare, Yellow Pages, SolarQuotes) are my hypothesis, not measured.
- **What GrowVera can truthfully say:**
  - Google now reports clicks from AI Overviews and AI Mode in Search Console (since 1 Dec 2026) and in the API (since 9 Dec 2026).
  - We can read an installer's own AI clicks, CTR and AI impression-share bands. We cannot see individual AI queries, and we cannot separate AI Mode from AI Overviews.
  - We must not promise inclusion, rankings or a citation share. Every line must pass `src/lib/claims.ts`.
- **Figures we can cite:**
  - "In a US study of about 200,000 local AI searches across ChatGPT, Google AI Mode and AI Overviews, business websites were 42% of all citations and Google Business Profiles 28.5%" ([BrightLocal, Nov 2026](https://www.brightlocal.com/research/local-ai-visibility-study/)).
  - "In a US study of plumbers, 65.1% of businesses in Google Maps' top 20 were not named by any of four AI tools" ([Local Falcon via Contractor Magazine, Dec 2026](https://www.contractormag.com/technology/news/55423759/study-65-of-top-ranking-local-plumbers-are-invisible-in-ai-search)).
  - Always say "US study". No Australian equivalent exists yet.
- **What not to say:**
  - That AI Mode "cites your website" for "near me" queries. The plumber data says it mostly does not link out.
  - Any Australian percentage from agency blogs.
