# Competitor content for installers: guides, blogs, backlinks, and why theirs outrank ours

- Written 13 Dec 2026, for Basem. Research only. Nothing here changes the site, and every recommendation still has to fit `docs/research/claude-seo/strategy.md` (no suburb or doorway pages, no named competitor comparison pages yet, earned links only, no more than the five guides plus the study before 13 Mar 2027).
- Method: the last30days engine (Reddit, YouTube, Hacker News, GitHub, Digg; News RSS failed with a feed error; 13 Nov to 13 Dec 2026; raw file `~/Documents/Last30Days/marketing-agencies-for-solar-and-hvac-installers-guides-blogs-lead-generation-content-and-backlinks-australia-focus-raw-v3.md`), plus web searches and a fetch of 22 competitor pages. Structure figures come from a parser run on each page's HTML: H2/H3 counts, tables, JSON-LD `@type` values, dates in the page source.
- Limits: the web search tool runs from the US, so result order is not a verified Google AU ranking. No keyword volumes (Keyword Planner and Search Console are still not connected). Word counts are page text including navigation and footer; the article body is usually 600 to 1,000 words less. Backlink evidence is free public evidence only (who links, cites, partners or hosts them). **This is not a backlink index**: referring-domain counts need a paid tool (strategy section 7).
- Community evidence was thin again: 38 items, mostly US home-services threads, nothing Australian on installer marketing. Treat the question list in section 3 as search-phrasing evidence, not demand data.

## 1. The competitors (12 publishers)

| # | Publisher | Type, market | Who it sells to | Why it matters to us |
|---|---|---|---|---|
| 1 | Why Solar | AU lead seller with a blog | Solar installers | Same audience, same topics (lead cost, shared vs exclusive), AU dates |
| 2 | Digital Nomads HQ | AU agency | Solar and other verticals | AU solar marketing "playbook" that shows up for solar marketing queries |
| 3 | Clickmatix | AU agency | Solar and other verticals | Long listicle ("33+ ideas") with downloads |
| 4 | StudioHawk | AU SEO agency | Solar brands | Long service page that ranks for "solar SEO" |
| 5 | First Page | AU SEO agency | HVAC companies | Long HVAC SEO service page with a big FAQ |
| 6 | Tradify | NZ/AU job software | Tradies incl. HVAC | AU/NZ voice, association partnerships |
| 7 | AroFlo | AU job software | Trades incl. HVAC | AU HVAC marketing post |
| 8 | WebFX | US agency | Solar, HVAC, home services | Appeared in most of our "solar lead generation" and "solar SEO" searches |
| 9 | Aurora Solar | US solar software | Solar installers | Old but still visible solar SEO guide |
| 10 | ServiceTitan | US job software | HVAC contractors | Biggest HVAC marketing publisher; original data reports |
| 11 | Jobber Academy | Canada/US job software | HVAC and trades | Deep HVAC topic cluster; a free audit tool like our Scorecard |
| 12 | Housecall Pro | US job software | HVAC and trades | Lead-gen guides with FAQs and named authors |

Also seen but not profiled: Hook Agency (US, https://hookagency.com/blog/hvac-blog-topics/), SolarReviews (US lead seller, https://www.solarreviews.com/pros/best-solar-leads), Simpro (AU; https://www.simprogroup.com/blog/hvac-marketing-strategies returned 403 to our fetcher), Local Digital (its solar page https://localdigital.com.au/verticals/solar now redirects to a generic industries page), Megaphone (403).

## 2. Their top installer-facing pages and how they are built

Structure columns: page text words (incl. nav), H2/H3 count, FAQ block, tables, schema types seen, author signal, dates in page source.

| Page (verbatim URL) | Words | H2/H3 | FAQ | Tables | Schema seen | Author | Dates |
|---|---|---|---|---|---|---|---|
| https://www.whysolar.com.au/blog/solar-lead-generation-australia | 3,325 | 12/21 | Yes | 1 | BlogPosting, FAQPage, BreadcrumbList, Person, SpeakableSpecification | Andy McMaster, "Solar Industry Analyst", author page | 2026-02-18, 2026-07-20 |
| https://www.whysolar.com.au/blog/exclusive-vs-shared-solar-leads | 2,412 | 9/17 | Yes | 0 | Same as above | Same | Same |
| https://www.whysolar.com.au/blog/solar-leads-cost-australia | 3,003 | 10/23 | Yes | 1 | Same as above | Same | Same |
| https://digitalnomadshq.com.au/blog/solar-digital-marketing/ | 2,501 | 9/44 | No | 0 | Organization, Person, EducationalOccupationalCredential | None visible | updated 2026-02-06 |
| https://www.clickmatix.com.au/solar-marketing-ideas/ | 4,653 | 9/41 | Yes | 5 | Organization, AggregateRating, Person | None visible | updated 2026-06-10 |
| https://studiohawk.com.au/industry/solar-seo/ | 5,812 | 12/2 | Yes | 0 | WebPage, Organization | None (service page) | 2021, 2024 |
| https://firstpage.com.au/industry/seo-for-heating-and-cooling-hvac-companies/ | 3,440 | 23/55 | Yes (9 question headings) | 0 | Service, BusinessAudience, BreadcrumbList | Team section | modified 2025-12-19 |
| https://www.tradifyhq.com/blog/how-to-market-your-hvac-business | 2,044 | 9/21 | No | 0 | BlogPosting, Person | "Team Tradify" | 2022, 2024 |
| https://www.tradifyhq.com/blog/how-to-get-good-reviews-for-your-business | 1,652 | 12/7 | No | 0 | BlogPosting | "Team Tradify" | 2021, 2024 |
| https://aroflo.com/blog/blog-hvac-marketing | 2,292 | 2/14 | No | 0 | BlogPosting, Person | Not named | 2023, 2024 |
| https://www.webfx.com/blog/home-services/solar-lead-generation-guide/ | 5,130 | 7/16 | Yes | 2 | BlogPosting, Article, FAQPage, Person | Lornah Ngugi | published 2026-02-19, modified 2026-10-15 |
| https://www.webfx.com/blog/home-services/solar-seo-guide/ | 4,010 | 6/15 | Yes | 0 | BlogPosting, VideoObject, Person | Lornah Ngugi | modified 2026-11-27 |
| https://aurorasolar.com/blog/seo-guide-for-modern-solar-businesses/ | 3,166 | 12/17 | Yes | 1 | Article, Person | Jon Franke | 2023, modified 2024-04-11 |
| https://www.servicetitan.com/blog/hvac-marketing | 6,381 | 17/7 | No | 0 | BlogPosting, Blog | Organization only | 2025-11-07, 2026-12-08 |
| https://getjobber.com/academy/hvac/how-to-get-more-hvac-leads/ | about 3,000 body | 12 H2 | No; key-takeaways box | 1 (lead companies, cost per lead) | not parsed (403 to curl) | Seth Richtsmeier, no bio | visible "updated 6 Aug 2025", schema 2026-07-23 |
| https://www.housecallpro.com/resources/hvac-lead-generation/ | 3,863 | 19/17 | FAQPage schema | 0 | BlogPosting, FAQPage, ItemList, Person | Marriah Plough | modified 2026-11-03 |

Patterns (each backed by the rows above):

- **Length.** Their installer guides run about 2,000 to 6,400 words of page text. Ours run 675 to 1,541 words of body copy (section 4).
- **Shape.** Most are numbered strategy lists ("16 HVAC Marketing Strategies", "12 Low-Cost Ideas", "33+ Solar Marketing Ideas") or a "Complete 2026 Guide" with a channel table up top. A year in the title is common (Why Solar, WebFX, Housecall Pro, Jobber).
- **FAQ near the end.** 9 of 16 pages have a visible FAQ heading; Why Solar and WebFX also mark it up as FAQPage, and Housecall Pro carries FAQPage markup too.
- **Named author with a role.** Why Solar gives a name, job title and author page in its JSON-LD; WebFX, Aurora and Housecall Pro name a person. ServiceTitan and Tradify do not, and still rank, so author markup alone is not what separates them.
- **Updated recently.** WebFX (27 Nov), Housecall Pro (3 Nov), Hook Agency (11 Nov, https://hookagency.com/blog/hvac-blog-topics/) and ServiceTitan (8 Dec) refreshed in the last six weeks. Aurora (2024) and Tradify (2024) are older and still visible, which points to domain strength (a guess, see section 4).
- **Lead magnets in the article.** Jobber links a free local SEO audit ("Get Noticed Score") from its leads guide, the same idea as our Scorecard. Housecall Pro links a templates and calculators hub; Tradify and Clickmatix offer downloads; Why Solar has a calculators section in its navigation.
- **Dense internal linking.** Jobber's leads guide links about 25 sibling HVAC pages (website examples, SEO tips, PPC, referral programs, review requests). Why Solar's pages carry about 166 internal links each, mostly commercial pages (lead marketplace, installer sign-up). Ours link 3 related pages plus a few in-text links.
- **CTAs everywhere.** Jobber has CTAs in the header, the opening, the takeaways box, inside most sections and at the end. Why Solar has 9 forms per page. We have one inline Scorecard link per guide and a closing CTA.
- **Practitioner voices.** Jobber quotes a consultant and a working HVAC owner by name. None of ours quotes an installer.
- **Weak spots we can beat.** Why Solar's close rates and lead prices are its own seller claims (see `docs/research/2026-12-ws5-installer-questions.md`); SurgePV and Webtonic cite statistics with no visible source (https://www.surgepv.com/blog/local-seo-solar-installers, https://www.webtonic.io/blog/solar-energy-local-seo-statistics). Almost none of them cite Australian rules (ACMA, ACCC, Google policy, CER).

### What seems to make them rank (evidence and guesses)

| Publisher | Topical cluster | Depth and data | Tools | Public link evidence (not an index) |
|---|---|---|---|---|
| ServiceTitan | Huge HVAC blog | Original reports picked up by trade press | ROI calculator, "state of the trades" toolbox | ACHR News covers its reports: https://www.achrnews.com/articles/165624-servicetitans-2025-ai-in-the-skilled-trades-report, https://www.achrnews.com/articles/165150-servicetitan-report-shows-revenue-gains-but-rising-costs-for-hvac-contractors |
| Jobber Academy | HVAC hub with dozens of sub-guides | Comparison tables, quoted contractors | Free local SEO audit | Partner integrations (Thumbtack, Google LSA) named in the guide; not checked further |
| Tradify | Trade-by-trade blog | Light, older posts | Downloads | Association member benefit: https://www.masterelectricians.com.au/members/resources/member-benefits/tradify/ ; manufacturer partnership press: https://www.australianmanufacturing.com.au/schneider-electric-tradify-partnership-to-provide-boost-for-electricians/ |
| Hook Agency | Category archive at least 10 pages deep (https://hookagency.com/blog/category/hvac/page/10/) | Topic lists, seasonal tables | None seen | Runs its own podcast: https://podcasts.apple.com/podcast/id1685291375 |
| Why Solar | Small blog (4 sibling posts linked), strong commercial pages | AU-specific, dated, long | Calculators section | Not found in free sources beyond its own social profiles (https://www.whysolar.com.au/links) |
| StudioHawk, Digital Nomads HQ | Industry service pages | Long, award and review badges | Free AI audit (Digital Nomads HQ H2) | Award badges and review counts on page (`docs/research/2026-12-ws1-competitor-trust.md`); Digital Nomads HQ shows "110+ Awards" on https://digitalnomadshq.com.au/blog/solar-digital-marketing/ |
| WebFX | Solar hub plus service pages (https://www.webfx.com/industries/home-repair/solar/) | Very long, updated often | Not checked | Not checked with free sources |

Associations: the Clean Energy Council says membership is not an endorsement and partners must be members (https://cleanenergycouncil.org.au/events/sponsorship). We found no agency content partnership with the CEC or AIRAH; Tradify only lists AIRAH in a blog post (https://www.tradifyhq.com/blog/best-trade-associations-for-aussie-tradies). Australian installer podcasts that could host a guest: Solar Sidekicks (https://podcasts.apple.com/au/podcast/id1758482055) and The Site Shed (https://feeds.buzzsprout.com/2198439/episodes/15698638-a-conversation-with-south-australia-s-leading-residential-solar-salesman).

## 3. Questions installers ask, by cluster

Sources: engine threads and videos, search-result phrasing, competitor headings. Phrasing is kept close to the source; volume unknown.

| Cluster | Question-style keywords | Where seen |
|---|---|---|
| Lead sources and cost | are solar quote comparison sites worth it; how much do solar leads cost in Australia; shared vs exclusive solar leads; how many installers get each lead; what is the lead rejection policy; buy leads or generate your own | https://www.whysolar.com.au/blog/solar-quote-comparison-sites-australia, https://www.solarquotes.com.au/supplier.html, https://www.webfx.com/blog/home-services/solar-lead-generation-guide/, https://www.reddit.com/r/Thumbtack/comments/1y22kqp/contractors_what_do_you_actually_want_from_a_lead/ |
| Measuring marketing | what is actually bringing calls; how to track where leads come from; is my marketing agency working; how much should I spend on marketing | https://www.reddit.com/r/smallbusiness/comments/1y4gli4/marketing_for_a_small_hvac_company_whats_actually/, https://www.youtube.com/watch?v=OOhL-Hor3nI, https://www.servicetitan.com/blog/hvac-marketing |
| Speed and follow-up | how fast should I call back a lead; why do quotes go quiet; how many times to follow up a quote; follow-up text template | https://www.housecallpro.com/resources/hvac-lead-generation/, `/leads-going-cold` research |
| Unanswered calls | missed call text back for tradies; answering service or auto-reply; do unanswered calls hurt Local Services Ads | https://www.achrnews.com/articles/166666-how-to-get-more-leads-from-google-local-services-ads |
| Reviews | how to get more Google reviews as a tradie; can I offer a discount for a review; how to reply to a bad review; review QR code; how many reviews do I need | https://squareup.com/au/en/the-bottom-line/operating-your-business/get-more-google-reviews, https://www.tradifyhq.com/blog/how-to-get-good-reviews-for-your-business |
| Google Business Profile | how to set up a GBP as a service-area business; best category for a solar installer; why was my profile suspended; which hours to list | https://www.achrnews.com/articles/166666-how-to-get-more-leads-from-google-local-services-ads, `docs/research/2026-12-ws6-gbp-suspensions.md` |
| Website and enquiry path | what should an installer website have; why does my website get no enquiries; online booking for HVAC; HVAC website checklist Australia | https://webcraftstudio.com.au/blog/hvac-website-checklist-australia, https://getjobber.com/academy/hvac/how-to-get-more-hvac-leads/ |
| SEO and AI search | how long does SEO take for a trade business; do I need suburb pages; how to show up in ChatGPT; is SEO worth it for solar installers | https://firstpage.com.au/industry/seo-for-heating-and-cooling-hvac-companies/, https://www.texta.ai/how-to-rank-business-on-ai/home-services/solar-installation |
| Rebates and quoting | battery rebate changes 2027; which date sets the STC discount; NSW air conditioner discount for installers; how to explain the rebate on a quote | `docs/research/2026-12-ws5-battery-rebate.md`, https://www.energy.nsw.gov.au/aircon-discount |

## 4. Gap analysis against our six guides

| Our guide | Body words (approx.) | Tables | FAQ block | Internal links | Status |
|---|---|---|---|---|---|
| /battery-rebate-2027-installers | 1,540 | 2 | No | 4 in text, 3 related | Indexed |
| /shared-vs-exclusive-solar-leads | 820 | 1 (made-up example) | No | 4, 3 related | noindex draft |
| /leads-going-cold | 790 | 1 | No | 5, 3 related | noindex draft |
| /missed-calls | 725 | 0 | No | 4, 3 related | noindex draft |
| /google-reviews-for-installers | 675 | 0 | No | 3, 3 related | noindex draft |
| /seo-vs-ai-search | 530 | 1 | No | 2 | Indexed, custom page, no sources section |

All six already use question H2s, an "In short" answer, Article and BreadcrumbList JSON-LD (`src/app/research/_guide/meta.ts`), a dated sources list (five of six) and the founder's first name with a link to /about.

### Why theirs likely outperform

1. **Domain age and links (guess, strongest factor).** WebFX, ServiceTitan, Jobber and Housecall Pro have years of links and brand searches. Aurora's 2024 guide still showing up suggests strength beats freshness. We cannot fix this with copy; only time and earned links do.
2. **Depth and coverage (evidence).** Their pages are 2 to 5 times longer and answer the follow-on questions on the same page (cost, channels, mistakes, FAQ). Ours answer one question well and stop.
3. **Clusters (evidence).** Jobber's guide links about 25 sibling HVAC pages and Hook's HVAC archive is at least 10 pages deep. We have six pages and no hub listing them.
4. **Visible FAQ (evidence of pattern, effect is a guess).** 9 of 16 competitor pages end with an FAQ that answers People Also Ask style questions in 40 to 60 words. Google shows no FAQ rich result any more (strategy 2.2), so any benefit would come from answer extraction, not rich results.
5. **Things to use (evidence).** Audits, calculators, templates and downloads give a reason to link and come back. Our Scorecard is the right kind of tool but the guides link it only once.
6. **Original data (evidence).** ServiceTitan's reports get trade-press coverage. We have nothing published yet; `/research/sydney-installers-on-a-phone` is still "data pending".
7. **Not a gap: being indexed.** Four of our six guides are noindex drafts, so they cannot rank at all yet. That is a deliberate gate, not a content fault.

### What to change in the existing guides

| Change | Why (evidence) | Which guides | Fits strategy? |
|---|---|---|---|
| Add a visible "Questions installers ask" block of 4 to 6 questions, 40 to 60 words each; no new FAQPage markup | Competitor pattern above; strategy 2.2 says do not invest in FAQ schema | All six | Yes |
| Grow each draft to about 1,300 to 1,800 words by adding the next questions in its cluster (section 3), not filler | Depth gap; quality over length | shared-vs-exclusive, leads-going-cold, missed-calls, reviews | Yes |
| Add one more table each: lead models compared (shared, exclusive, own enquiries); DIY vs rented text-back features; allowed vs not allowed under Google policy and the ACL; a reply template table for bad reviews | Why Solar, WebFX and Jobber lead with tables | Four drafts | Yes |
| A copyable cost-per-job-won sheet and a lead-source tracking sheet (plain table the reader copies, no download gate) | Jobber/Housecall Pro template hubs; the r/smallbusiness advice to log every caller's source | shared-vs-exclusive, leads-going-cold | Yes |
| Full author box: full name, photo, role, one line on how each guide is checked, LinkedIn link, "facts checked on" date | Why Solar's author with job title; strategy P7 already wants founder name and photo | Guide template | Yes, owner decides on full name |
| Move /seo-vs-ai-search onto the Guide template, add a dated sources section and grow it to about 1,200 words (how to check what an AI assistant says about you, what can and cannot be measured) | It is the thinnest page and the only one without a sources section | /seo-vs-ai-search | Yes |
| Split the NSW air conditioner section out of the battery guide into its own HVAC guide | Two audiences on one page; HVAC installers searching ESS land on a battery page (guess) | battery-rebate | After day 90 |
| A small STC certificate counter (kWh times factor times tier, no dollar value) on the battery guide | Calculators earn links (Why Solar nav, ServiceTitan toolbox) | battery-rebate | Yes, if it passes claims and stays certificate-only |
| Interlink every guide to 3 to 5 siblings and its hub, and add a guides list on an existing page (/research or the two industry pages) | Cluster gap; strategy forbids new URL families | All | Yes |
| Quote one or two installers by name, with permission, once real conversations exist | Jobber quotes practitioners; we have none and must not invent any | All, later | Yes, only with real people |
| A "what changed" line at the top when facts move (step-down dates, policy changes) | WebFX and Housecall Pro refresh often; our rebate page already has a refresh schedule | battery-rebate, then all | Yes |

Keep what already beats them: Australian sources with retrieval dates, worked examples, the Spam Act and Google policy points, and no unsourced statistics. Do not copy the year-in-title habit unless the page really is a year page (the battery guide is).

## 5. Recommended content plan

**Until 13 Mar 2027 (the strategy window):** no new guides. Upgrade the six pages as in section 4, get the four drafts approved one at a time after a demand check, and publish the Sydney study when real data exists. This is where most of the gain is.

**From the day-90 review, if Search Console shows demand:** about 12 new guides over 6 months, so about 18 pages in the library by Sept 2027. No suburb pages, no named-competitor pages, no "best agency" pages.

### Cluster map

| Cluster (hub) | Existing | New (from the 12 below) |
|---|---|---|
| Lead sources and measurement (/shared-vs-exclusive-solar-leads) | shared-vs-exclusive | 5, 6, 9 |
| Speed and follow-up (/leads-going-cold) | leads-going-cold, missed-calls | 12 |
| Website enquiry path (new hub, guide 1) | none, though it is our core product | 1, 11 |
| Reviews and Google Business Profile (/google-reviews-for-installers) | google-reviews | 2, 3, 4 |
| Search and AI answers (/seo-vs-ai-search) | seo-vs-ai-search | 7, 8 |
| Rebates and quoting (/battery-rebate-2027-installers) | battery-rebate | 10 |

### First 12 titles

| # | Working title | Target question | Intent |
|---|---|---|---|
| 1 | What a homeowner needs from your website on a phone before they enquire | what should a solar installer website have | Informational, close to commercial |
| 2 | Google Business Profile for installers: category, service area and hours | how to set up Google Business Profile as a service-area business | Informational |
| 3 | Google Business Profile suspended: what an installer can check and do | why was my Google Business Profile suspended | Problem-solving |
| 4 | How to reply to a bad Google review, with templates that stay within the rules | how to respond to a negative Google review as a tradie | Informational |
| 5 | Is your marketing agency working? Six numbers to ask for each month | how to tell if my SEO or marketing agency is working | Commercial investigation |
| 6 | Track where every enquiry comes from with one sheet | how to track lead sources in a trade business | Informational |
| 7 | What AI assistants say about local installers, and what you can check yourself | how to show up in ChatGPT for a local business | Informational |
| 8 | How long SEO takes for an installer, and what to do in the meantime | how long does SEO take to work | Informational |
| 9 | Quote comparison sites for installers: how the lead models work | are solar quote comparison sites worth it for installers | Commercial investigation |
| 10 | NSW air conditioner discount for installers: ESS, providers and the June 2027 cut-off | how do installers offer the NSW air conditioner discount | Informational, time-bound |
| 11 | Service-area pages that help, and the ones Google treats as doorways | should I make suburb pages for my business | Informational |
| 12 | How fast to call back a solar or HVAC enquiry | how quickly should I respond to a new lead | Informational |

Guide 9 names providers only to cite their public pages with dates (strategy section 5); guide 11 is the client-side rule from strategy section 6, written for installers, and is not a suburb page itself.

### Cadence and the AI-drafting question

- **Realistic cadence: 2 guides a month, at most 1 a week.** The limit is not drafting speed. It is Basem's review time, the source re-check, and Google's scaled-content and doorway rules right after the December spam and core updates.
- **Safe AI-drafted volume: no more than 1 AI-drafted guide a week, published one at a time,** and only if each one (a) passes `src/lib/claims.ts` and `landing-check` similarity under 0.4, (b) passes a source check with every fact linked and dated, (c) has one element a template cannot produce (a worked example, a real rule quoted, a table built from our own data or checks), (d) has a demand signal, and (e) is approved by Basem. If any of these slips, drop to 2 a month. Never publish a batch in one day, and never two guides that answer the same question.
- **Refresh beats new.** Budget one refresh a month (dates, rules, links), following WebFX and Housecall Pro, before adding more pages.

### Links: earned only, modelled on what works for them

| Tactic | Seen working for | Our version |
|---|---|---|
| Original data covered by trade press | ServiceTitan via ACHR News | The Sydney study, pitched to Australian trade outlets only when the data is real |
| Free tool people point to | Jobber's audit, Why Solar calculators | The Scorecard and an STC counter |
| Association and partner resource pages | Tradify on Master Electricians | Partner sessions in `ops/partners/`; any member-benefit deal is an owner decision and must not trade value for a link |
| Podcasts | Hook Agency runs one | Guest spots on Australian installer podcasts (Solar Sidekicks, The Site Shed) |

No bought links, link swaps, directory blasts or guest-post farms (strategy section 7).
