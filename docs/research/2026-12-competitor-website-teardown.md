# Competitor website teardown: 14 agency sites, page by page

- Written 15 Dec 2026, for Basem. Research only. Nothing here changes the site. Every idea below still has to pass `src/lib/claims.ts`, `docs/research/claude-seo/strategy.md` and the owner rules in `AGENTS.md` before it ships.
- Method: one auditor per competitor, each following the same brief. Each loaded up to 15 pages in headless Chromium at desktop 1440x900 and iPhone 13. Each captured typography and colour (computed styles), every CTA and phone number with position, nav, forms, trackers in network requests, LCP/CLS, sitemap structure, schema and legal pages. A second pass triggered popups: 30 s idle, scroll at 25/50/75/100%, exit intent, tab hide/show, revisit, 404. Copy was scored with Flesch reading ease and a you/we word ratio. Method references were the AgriciDaniel/claude-seo skills (seo-page, seo-sxo, seo-geo, seo-local, seo-competitor-pages, seo-schema, seo-content), used as method only. Nothing was typed into, submitted, booked or chatted with. robots.txt was respected, including LeadsNow's closed paths.
- Limits:
  - Ranking spot-checks used a web search tool that runs outside Australia. They are **not** Google AU rankings, and none is reported as one.
  - Speed numbers come from shared, unthrottled cloud hosts and are relative only.
  - Prices, case-study numbers, ratings and client counts are each competitor's own published claims and were not verified.
  - Legal notes describe what the pages say; they are not legal advice.
  - Raw per-competitor reports, screenshots and scripts are kept out of the repo (scratchpad). Screenshots of third-party sites are not committed.
- Correction to earlier research: the "growwithba: Sydney solar from $3,500/month up to $12,000+" figure came from search summaries and is wrong. The live site is an India and Delaware agency showing USD $1,500 / $4,500 / $12,000 tiers, and its solar page is a template. Drop it from the pricing benchmark.

## Status, 16 Dec 2026 (what shipped from section 10)

| Section 10 item | Status | Where |
|---|---|---|
| 1. Tap-to-call in the mobile header, number in the desktop header | Shipped | `src/components/Navbar.tsx` |
| 2. Sticky mobile bar with Scorecard button and call icon | Shipped | `src/components/MobileActionBar.tsx` |
| 3. "What happens next" under the Scorecard button | Shipped | `src/components/ScorecardForm.tsx`, `HowWeHelp.tsx` |
| 3. Risk microcopy under every CTA | Partly done: Scorecard form only | |
| 4. Installer-funnel words and a worked enquiry-value example on `/solar-and-battery` and `/hvac` | Not checked in this update | |
| 5. "Who this is not for" and the worked dollar example on `/pricing` | Shipped (`NOT_FOR`, `DOLLAR_EXAMPLE_LINE`) | `src/app/pricing/page.tsx` |
| 5. Solar BPO-style "quiet month" example | Not done | |
| 6. Size bands and "from" anchors | "From" prices and the Custom band shipped. **Size bands and crew-size steering were removed by the owner (#105, 16 Dec)** so plans aren't filtered by size; Full Pipeline is recommended for everyone | `src/lib/plans.ts`, `PlanCards.tsx` |
| 7. FAQPage and Service schema, answer-first paragraphs | Not checked in this update | |
| 8. Founder photo near the CTA, designed 404 | Not checked in this update | |

Plan names have changed since this teardown: the A$1,350 plan is **Local Growth** and the A$2,450 plan is **Full Pipeline** (`src/lib/plans.ts`). Section 11 is new.

## 1. Who they are (and who actually competes with us)

| Competitor | What it is | Sells to solar / HVAC? | Price shown | CMS |
|---|---|---|---|---|
| Solar BPO (solarbpo.com.au) | Outsourced sales for subcontract-heavy solar installers | **Solar only**, the closest model | Full price list: $2,500/mo; $3,500 or $2,500 monthly minimum; from $9,500; plus $50/kWp + $50/kWh | Custom, prerendered, Cloudflare |
| Uprise Digital (Melbourne) | SEO/ads agency, solar is the lead vertical | Solar yes, no HVAC page | "From $2,000 a month plus GST", month to month | WordPress, Elementor |
| Webco (Melbourne) | Agency focused on air conditioning and heating | **HVAC yes**, no solar page | Only on the AC ads page: management about $990 to $4,500/mo, ad spend separate | WordPress, Elementor, GoHighLevel |
| Alviad (Sydney) | B2B performance ads agency, 80 templated industry pages | Solar and HVAC pages, no solar case study (they say so) | Hidden | Webflow |
| StudioHawk (Melbourne/Sydney) | Large SEO and AI-search agency | Solar SEO page, no HVAC page, no solar case study | Pricing article: mostly $3,000 to $5,000/mo ex GST | HubSpot CMS |
| Marketing Eye | General outsourced marketing / fractional CMO | Generic energy page | $3,500/mo, 18 hours, 12-month term (other pages differ) | Joomla (inferred) |
| JBE Digital (Melbourne) | Generalist agency, 8 industry pages | HVAC and trades, no solar | Only tradie website packages: $1,999 / $2,599 / $3,499 + GST | WordPress |
| TradieMate .au (QLD) | Done-for-you web and marketing for tradies | Solar and aircon are 2 of 34 template pages | Hidden | WordPress, Elementor |
| tradiemate.ai | Tradie agency, apparent rebrand of Tradie Digital; no link found to tradiemate.au | Generic trades | Hidden; "$3,000 Lead Increase Guarantee" | WordPress (Avada), VWO |
| DM Tradies (Melbourne) | Trades division of Digital Movement, about 17 trades | Solar and HVAC template pages, no client proof | Hidden | WordPress |
| LeadsNow.ai (Melbourne) | Pay-per-result AI lead gen for coaches, brokers, SaaS | Only about 36 blog posts on solar/HVAC | Model only: 5-25% revenue share or per appointment | WordPress + Tailwind CDN |
| Maximize Marketing | General agency, childcare is its only vertical | No | Hidden | Wix + GoHighLevel |
| Solara Marketing (QLD) | Branding, print, web and social agency (not solar) | No | Growth $3,000/mo + GST, 3-month minimum | WordPress, Elementor |
| growwithba | Bridging Associates, Nagpur, India and Dover, Delaware | Template solar page (pizzeria example) | USD from $1,500 | React SSR |

What this means: only **Solar BPO** (solar) and **Webco** (HVAC) are focused on our ICP. Nobody owns "solar, battery **and** ducted HVAC installers" as one audience, and nobody sells a measured enquiry-leak check. Every solar or HVAC page on these sites has the same gap: no installer client proof. That includes StudioHawk, Alviad, DM Tradies and TradieMate.

## 2. Copywriting: how they write, and the rules worth learning

### Voice, readability, who the copy is about

| Site | Flesch, home / main service | you : we on sales pages | Voice |
|---|---|---|---|
| Solar BPO | fairly difficult (long nouns), short sentences | about 5:1 to 7:1 you-led | Plain, calm, disclaimers everywhere, no urgency |
| Uprise | 54 home+solar, 72 Sydney | home 0.8 (we-led), /solar/ 1.8 (you-led) | Pain-first, measured facts, honest "no guarantee" |
| Alviad | 51 home, 63 solar | you-led on vertical pages | Argues against shared leads, buyer-role aware, seasonal |
| JBE | 63 home, 60 HVAC | HVAC 1:6.6, trades 1:5 (we-heavy) | Coined jargon ("trust tax"), number-first proof |
| Webco | 42 to 46 | home 1:7 we-heavy | Trade-in-H1, "not more leads, more booked jobs" |
| TradieMate .au | 55 home, 41 solar, 58 aircon | mixed | Premium, contrarian ("stop competing on price") |
| Marketing Eye | about 31 home, 10.5 energy | 1:3.7 we-heavy | Corporate, brand-first |
| Maximize | 33 to 39 service pages; 53 to 73 offer page | 0.6 to 1.2 | Keyword prose; one sharp offer page |
| GrowVera (for reference) | to measure in the follow-up | to measure | Plain, installer-first |

The pattern: the best-reading pages are the narrow offer and vertical pages (Uprise Sydney 72, Maximize renovators 53 to 73, Alviad solar 63). The worst are templated keyword pages and corporate home pages. You-led copy shows up where the page names one buyer.

### Headline and structure formulas seen (paraphrased, not copied)

1. **"No X, just Y"**: negate the buyer's biggest distrust in the H1 (StudioHawk).
2. **Trade plus qualifier in the H1**: keyword, then who it is for, so the page self-selects (Alviad, Webco). Webco's rule: the trade appears in the first 8 words.
3. **Reject the stated goal**: open by disagreeing with "more leads" and naming the real constraint earlier in the funnel (TradieMate .au, Webco). This is GrowVera's enquiry-leak argument, and two competitors already use the frame.
4. **Risk reversal in the H1**: offer plus guarantee name (tradiemate.ai). We cannot copy the guarantee (claims rule). The structure works with a true, non-result promise such as a stated turnaround or refund on the audit.
5. **"You have X but Y" pain cards**: five cards in the buyer's own sentence, one line of consequence each (Solar BPO).
6. **Three-fragment niche headline**: e.g. missed calls / quotes going cold / enquiries leaking, then one line of mechanism (Maximize).
7. **Handover boundary up front**: say what we do and what the installer still owns in the H1 sub-line (Solar BPO).
8. **Objections as H2s**: the sceptic's sentence verbatim as the heading, a two-line answer under it (TradieMate .au, Maximize, tradiemate.ai).

### Copy rules worth adopting (each one checkable)

1. Name the installer's own funnel events, not "leads": bill upload, site assessment, quote sent, quote accepted (DM Tradies, Alviad). Report against them.
2. One worked arithmetic example per money page with round, labelled, illustrative numbers. For example: job value x close rate = value of one enquiry, so one lost enquiry a week costs $X. Uprise, Alviad and LeadsNow all do the maths, and it never pretends to be a client result.
3. A dated source line under every number (Uprise tables, DM Tradies stat strip). This matches our claims gate.
4. Show the bad month: Solar BPO's worked pricing has a "quiet month" row. It reads honest and costs nothing.
5. "Who we are probably not right for": three disqualifiers (Solar BPO, tradiemate.ai). It raises trust for everyone else.
6. Publish one limitation: TradieMate .au's About page has an "Upside / Downside" pair. Alviad says outright it has no solar case study.
7. Name the deliverable in the CTA: "free solar SEO audit", not "Contact us" (Uprise). Keep one CTA phrase across the site (StudioHawk, tradiemate.ai, DM Tradies).
8. Risk microcopy sits under the button, not in the FAQ: "free, no obligation, month to month", only where true (Alviad, StudioHawk, Maximize, Uprise).
9. A "what happens next" three-step list under the booking or Scorecard button (Alviad).
10. Seasonal framing: HVAC by month, battery and solar by rebate step and season (Alviad, JBE). Our 1 Mar and 1 Apr 2027 rebate dates are a stronger, dated version.
11. Answer-first paragraph under each H1 and question heading: what it is, for whom, terms, first deliverable. It doubles as the quotable AI-answer passage (Webco, growwithba, LeadsNow).
12. Name the incumbent channel's economics: shared or bought leads where several installers chase one homeowner. Make the argument without naming a competitor (Alviad, TradieMate .au, Uprise).

### Copy to avoid (seen repeatedly)

- Noun-swapped templates: TradieMate .au (34 pages), DM Tradies (138 pages in about 4 hours), LeadsNow /trades/ (still says "coaching business"), Marketing Eye energy ("patient mapping"), growwithba solar (pizzeria, India subsidy).
- Proof from other industries on a solar page: Uprise (14 non-solar testimonials), StudioHawk (building supplies on solar), Webco and JBE (repeated unrelated cases).
- Guarantees the contract disclaims: DM Tradies ("guaranteed results" headline vs terms), Webco ("no performance, no payment" and 30-day money-back vs non-refundable 6 to 12 month terms), tradiemate.ai ($3,000 vs $300, asterisk without a footnote), TradieMate .au, Maximize.
- Numbers that change between pages: StudioHawk rating 4.8 (311) vs 4.9 (272) and 500+ vs 1,000+ clients; Marketing Eye three different retainer prices; tradiemate.ai guarantee amount.
- Illustrative UI shown as if live: LeadsNow's banking-style dashboard hero, rotating worldwide "just booked" toasts and a dated "2 positions" bar; Webco's floating stat cards over the hero photo. Our claims rule bans all of this.

## 3. SEO and keyword targeting

| Site | Pages in sitemap | Location pages | Schema seen | llms.txt / AI crawlers | Inferred money keywords |
|---|---|---|---|---|---|
| Uprise | 183 pages + 166 posts | about 101 templated city pages | FAQ in schema on offers | llms.txt yes | solar SEO, SEO for solar companies, AI SEO, SEO Sydney |
| StudioHawk | large | Sydney office page | no FAQPage | llms.txt, entity map, "summarise with AI" buttons | solar SEO, tradie SEO, local SEO, SEO pricing |
| Marketing Eye | 2,766 (77% blog, stale) | 12 office pages | basic | none | solar marketing agency Australia (it appeared first in the non-AU check) |
| DM Tradies | 148 (138 templated) | keyword-by-trade | FAQPage | llms.txt, explicit AI allows | solar marketing, HVAC marketing, tradie marketing |
| Alviad | 80 industry pages | none | Service, FAQPage, BreadcrumbList | none | solar / HVAC / electrician marketing |
| Webco | bulk-stamped dates | Sydney market page with local facts | FAQPage, definition-first answers | AI allowed | HVAC SEO, aircon advertising, 72-point HVAC SEO audit |
| LeadsNow | about 2,490 posts | none | FAQ | about 30 named bots allowed; llms.txt carries instructions aimed at assistants | "best agencies for solar/HVAC" listicles ranking itself #1 |
| Solar BPO | 27, all one lastmod | none | Service, Article, Person; no FAQPage | llms.txt 404 | solar sales outsourcing, solar sales pricing |
| growwithba | many | Sydney page claims a local business it does not have | FAQPage, LocalBusiness | allow list for 17+ AI bots | SEO services Sydney |
| Solara | small, 9 lorem-ipsum posts indexed | none | thin | Cloudflare default blocks AI training bots, not search bots | none relevant |

Findings:
- **Nobody verified in a ranking check**: in the non-AU spot-checks almost none of the 14 domains surfaced for generic solar or HVAC agency queries. Marketing Eye was the one exception, for "solar marketing agency australia". Treat that as a hint, not a result. A real AU check needs Search Console (ours) and an AU rank source later (strategy section 7).
- **Volume is their strategy**: city pages, trade-by-service matrices and blog floods. It is cheap to copy and against our strategy (no doorway or suburb pages, no more than five guides plus the study in 90 days). Webco's one Sydney page with real local facts (humidity, split vs ducted mix, travel time) is the only location page worth learning from: one genuine local fact per section.
- **Free wins most of them skip**: FAQPage schema on money pages (StudioHawk, Solar BPO and tradiemate.ai skip it), Service and Organization schema with sameAs, a clean llms.txt with no instructions aimed at assistants, explicit AI search-bot allows. We already have llms.txt and open robots.txt (checked live 15 Dec), so we are ahead of most.
- **Owned evaluation content**: StudioHawk's pricing article and Uprise's "what SEO costs" pages target "how much does X cost" searches. Solar BPO and tradiemate.ai publish honest comparison and "why nobody can promise page one" pieces. These fit our guide cluster better than city pages.

## 4. Phone number placement

| Site | Number type | Desktop header | Mobile header | Hero / body | Sticky mobile bar | Footer | Call tracking |
|---|---|---|---|---|---|---|---|
| Alviad | 02 landline | pill button | 42px call icon | "Call 02..." button next to booking in every hero | booking bar on one page | yes | **CallRail** |
| StudioHawk | 1800 | text link by CTA | 58px yellow call icon | contact page only | fixed bottom CTA bar (not a call) | x2 offices | none |
| JBE Digital | 03 landline | number as text, bold 20px | 45px call icon | "Or Call Us Today" button after most sections (number not printed) | none | yes | none |
| DM Tradies | 04 mobile | "Click To Call Now" link, digits never shown | call icon | label links | "FREE QUOTE" bar | yes | none |
| Uprise | 04 mobile | icon + number | **hidden** | none | none | yes | none |
| Maximize | 02 landline | yes | **hidden** | none | none | yes | none |
| Marketing Eye | 1300 | none | none | none | none | yes | none |
| Webco | | none | none | none | none | yes | none |
| tradiemate.ai | 08 / 02 | none | none | none | none | yes | none |
| Solara | 04 mobile | none | none | none | none | yes | none |
| LeadsNow | +61 3 | none | none | none | none | home footer, plain text | none |
| Solar BPO | 08 | none | none | none | none | legal pages only | none |
| TradieMate .au | none shown | none | none | none | none | none | Clixtell (click-fraud tool, not calls) |
| growwithba | US / India | none | none | none | none | US number | none |
| **GrowVera today** | 02 8776 6399 | none | none | none | none | **footer only, about 7,640px down** | none |

Read: the four sites with the most deliberate conversion design (Alviad, StudioHawk, JBE, DM Tradies) all put a tap-to-call icon in the mobile header. Alviad also pairs a call button with booking in every hero. Ten of fourteen, and GrowVera, keep the number in the footer. For installers, who live on the phone, the header icon plus printed digits is the cheapest trust fix on the list. Only Alviad tracks calls (CallRail).

## 5. UI/UX

### Typography (desktop / mobile H1, body)

| Site | Heading font | H1 desktop / mobile | Body font, size |
|---|---|---|---|
| Alviad | General Sans 600 | 60 / 34px, -2.1px tracking | General Sans 17px, grey #5F6274 |
| Solar BPO | Plus Jakarta Sans 800 | 60 / 36px | Source Sans 3, 17 to 18px |
| TradieMate .au | Poppins 700, uppercase | 60 / 32px | Poppins 18px |
| DM Tradies | Outfit 800 | 66 / 35px | Plus Jakarta Sans 15 to 18px |
| growwithba | Plus Jakarta Sans 800 | 70 / 40px, tight | Plus Jakarta Sans |
| Webco | Avenir Next Rounded 700 | 64 / 32px | same, 18px |
| StudioHawk | Degular 700 (Adobe) | 58 / 40px | Archivo 300, 16px |
| Uprise | Clash Grotesk 600 | 48 / 36px | Poppins 18px |
| LeadsNow | Inter 600 | 48 / 28px | Inter |
| tradiemate.ai | DM Sans 700 | 45 / 28px | DM Sans, 24px hero sub |
| Marketing Eye | nimbus-sans 600 | 36 / 30px | 15 to 16px |
| Solara | Playfair 800 (serif) | 55 / 47px | Helvetica Light 17px |
| JBE | heavy rounded sans | | 20px body, 500 weight |
| **GrowVera** | custom display font 700 | 56 / 34px | 15.2px |

Patterns: heavy geometric grotesks at 58 to 70px with negative tracking are the norm for confident agency sites. Body copy at 17 to 18px is the norm, and our body text sits smaller. Two-font pairings (display plus readable sans) beat one font everywhere. Our 56/34 H1 is in range. Body size is the one to test upward.

### Nav and CTA setup
- **Nav**: 4 to 6 items plus one filled CTA at the right is the standard (Solar BPO, Uprise, StudioHawk, JBE). Mega menus only on the big catalogues (Alviad, DM Tradies). Sticky headers are common; Webco and Marketing Eye shrink on scroll; DM Tradies uses a translucent sticky header.
- **One CTA phrase everywhere** on the best sites. StudioHawk repeats "Masterplan" on every page. tradiemate.ai has one label to one booking page every one to two screens. Solar BPO has a single booking CTA with a "have ready" checklist.
- **CTA position**: Marketing Eye never puts a CTA above the fold. Most others put it in the hero and header. On iPhone 13, **GrowVera's first in-page CTA sits at about 1,200px, below the 844px fold**. On desktop it is above the fold.
- **Booking embeds**: Alviad puts an inline Calendly in the hero of almost every page. tradiemate.ai uses inline Calendly on a booking page, Solar BPO a GoHighLevel/DaveCRM widget, growwithba cal.com plus GoHighLevel.
- **Forms**: from 6 fields (Marketing Eye, DM Tradies) to 9 fields with a budget dropdown (StudioHawk HubSpot). StudioHawk's budget field doubles as qualification. For the Scorecard, URL plus email stays the right ask.
- **Contrast and tap targets**: DM Tradies white-on-amber gradient buttons (about 1.9:1); Alviad sub-44px mobile tap targets and CLS around 0.5; Solara outline-only buttons that blend in.

### Speed (indicative only)
Solar BPO is the outlier: 95 KB, 8 requests, LCP 1.8s desktop / 1.1s mobile. Uprise pages run up to 20 MB, LeadsNow about 8 MB, TradieMate .au 3.3 MB with about 10s LCP. Most WordPress/Elementor sites sit at 4 to 13s LCP in these runs. A light, prerendered site is a real edge on installer phones, and ours is in that class.

## 6. Micro-features and popups

| Feature | Who has it | Notes |
|---|---|---|
| Timed, scroll or exit-intent popups | **Nobody** (14 of 14 none) | Uprise has a hidden e-book popup that opens only on click |
| Cookie / consent banner | growwithba only (and its trackers still fired before a choice) | 13 of 14 load analytics/ad trackers with no banner |
| Chat / AI widget | Webco (GoHighLevel bubble covers the mobile hero CTA); LeadsNow (zian.ai chat + voice over the mobile hero CTA) | Both cover the main button on phones |
| WhatsApp / book-call float | growwithba | with a mobile sticky "Get a free audit" bar |
| Sticky mobile bottom bar | StudioHawk (CTA), DM Tradies ("FREE QUOTE"), growwithba, Alviad (one page) | none is a call bar |
| Mobile header tap-to-call icon | Alviad, StudioHawk, JBE, DM Tradies | see section 4 |
| Social-proof toasts ("X just booked") | LeadsNow only | rotating worldwide names; reads as invented |
| Floating Google rating badge | JBE (every page) | StudioHawk shows a rating in content |
| Urgency bars / scarcity | LeadsNow (date-stamped bar); Maximize (5 spots a month, in copy, no timer) | no countdown timers anywhere |
| Calculators / tools | Solar BPO (two calculators); Maximize (ROI calculator link); TradieMate .au ("Free Calculators" tab) | none is an instant audit like our Scorecard |
| A/B testing | tradiemate.ai (VWO, hides page up to 2s) | |
| Back-to-top | Marketing Eye, DM Tradies | |
| Motion | Marketing Eye parallax and auto slider; LeadsNow animated leaking bucket and ticking balance; StudioHawk hand-drawn arrows; Alviad pill UI | |
| Tab-title tricks, push prompts, location personalisation | nobody | |
| 404 page | Solar BPO designed with links + CTA; others bare; Marketing Eye returns HTTP 200 (soft 404); Solara shows placeholder testimonials | |
| ABN in footer | **nobody** among the 14 (JBE no; Webco shows ACN only) | |
| Visitor-identification tracking | Marketing Eye (Snitcher), Alviad (Apollo) | B2B de-anonymisation, no banner |

Read: the category is quiet, with no popups, timers or toasts except LeadsNow. A popup would make GrowVera noisier than every peer, so do not add one. The only micro-features that clearly earn their place are the mobile header call icon, a sticky mobile bar, risk microcopy under buttons and a designed 404.

## 7. Colour, branding and logos

| Site | Palette (role) | Imagery | Logo |
|---|---|---|---|
| Solar BPO | navy #043A67, sun orange #FF941A, cream #FAF8F5 | none, abstract sun ring | lowercase wordmark, "solar" orange, "bpo" navy, small sun from the "o" |
| Uprise | near-black #000019, lavender #A998FF, lilac off-whites | founder video, studio portraits | white geometric wordmark, rising "U" |
| StudioHawk | black dot-grid, cyan #01FFFF, yellow #FECF40 call button | cut-out hawk, hand-drawn arrows, real headshots | line-art hawk + wide caps wordmark; hawk only on mobile |
| Alviad | navy #0D0B30, lime #D6F25E, electric blue #1C44D6, beige | hand-drawn line icons, founder video, pill UI | light geometric wordmark with a starburst |
| Webco | navy #051723, orange #FA9E2F | stock tradie + heat pump, floating stat cards | rounded wordmark, final "o" as an orange chain link |
| TradieMate .au | yellow #FEDA15 + black | real tradies in hi-vis on site | yellow/black stacked "tradie / mate" sticker |
| DM Tradies | night-mode #0B0A0D, amber-orange-coral gradient | stock lifestyle, mock browsers | gradient outlined "DM" monogram |
| JBE | black, yellow #FFED0E, periwinkle #5C75FB | flat tilted cards, founder video | "jbe digital." inside a blue ring |
| tradiemate.ai | teal #1D5459, aqua gradient | one founder portrait, client videos | rounded T + lowercase wordmark |
| LeadsNow | blue-violet gradient, red urgency bar | illustrative dashboard, third-party logo strip | "leadsnow" + boxed "ai" |
| Marketing Eye | white, red #AB0812 CTA, teal band | stock wind turbines, 2016-era theme | grey + blue wordmark with leaf "eye", 200x78 non-retina |
| Maximize | lime #CCFC09 + black | warm stock | lime "M" arrow symbol in header only |
| Solara | forest green #2E4C3D, sand #D8CAB4 | green duotone stock | serif wordmark, sunburst "o" |
| growwithba | cream, yellow #FFD93D, neo-brutalist outlines | CSS mockups, stickers, no photos | "GROWWITH" + teal "BA" pill |
| **GrowVera** | forest green #0F5132 / #056741, off-white #FAFAF7 | | |

Patterns:
- **Dark plus one loud accent** (StudioHawk, JBE, DM Tradies, Uprise) signals "tech agency". **Navy plus a warm trade accent** (Solar BPO, Webco) signals "trade-professional", and that reads closest to installers.
- **Real people beat stock**: TradieMate .au (real tradies in hi-vis), Uprise and JBE (founder video), tradiemate.ai (client videos in their own premises). Solar BPO's no-photo site is its own noted weakness.
- **Logos**: simple wordmarks with one trade cue (Solar BPO's sun on the "o", Webco's link "o", Solara's sunburst "o") are the common move. Nobody uses a panel or condenser icon. Our green fits neither the dark-tech nor the navy-orange cluster. That is distinct, not a problem. A founder photo near the CTA is the bigger gap.

## 8. Legal pages: how they protect themselves (and where they don't)

| Site | Pages | Notable clauses | Gaps |
|---|---|---|---|
| TradieMate .au | Terms with 4 linked documents (MSA etc.) | Results explicitly disclaimed; liability capped at the greater of 3 months' fees or $5,000; 7-day payment; 2% monthly interest; site suspension on missed instalments; agency owns templates and some ad accounts; 30 days' notice after a minimum term | Marketing says "guarantees", contract disclaims; vendor-heavy ownership |
| Webco | Terms, privacy | 6 to 12 month auto-renewing terms; setup and services non-refundable; 4-week cancellation fees; $175 + GST/hr overage | Contradicts "no performance, no payment" and 30-day money-back; no liability cap, governing law, IP/account ownership, indemnity; ACN not ABN; two entity names |
| Solara | Terms (print-design template), privacy, US-style earnings disclaimer | 25% termination fee; 13% interest on overdue accounts | No liability cap, governing law, ad-spend or account ownership; no APPs or Spam Act |
| Solar BPO | Terms, privacy | No-guarantee clause with an ACL carve-out; disclaimers in copy | No liability cap, indemnity, governing law, refunds, minimum term; privacy names Google Fonts the site does not load |
| DM Tradies | Privacy, Terms (13 Oct 2026) | Terms disclaim guarantees | No term, refund, liability cap or ownership wording public (claims "no lock-in, you own your site" only in llms.txt) |
| growwithba | Privacy, cookies, terms | Cookie policy promises consent-first | Governing law India/Delaware; no Australian Privacy Act, Spam Act or ACL; trackers fire before consent; policy dated in 2027 |
| JBE | Thin privacy | Month to month, 30 days' notice, client owns ad accounts and website (in copy) | No terms, refund, liability or governing law |
| StudioHawk | Thin privacy | Month to month, 60 days' notice, no setup fee (pricing article) | No terms page; no APPs, retention or Spam Act |
| Uprise | One privacy policy | "no lock-in" in copy | Different entity on the policy and in the footer; no terms, refund, cookie page, ABN |
| Marketing Eye | Thin privacy | | No terms, refund, guarantee page or ABN; trackers not disclosed |
| Maximize | Policies, footer "no guaranteed results" | | No terms, cancellation, liability or ABN, under money-back offer pages |
| tradiemate.ai | Terms page **blank**, privacy with template text | | Guarantee terms unpublished |
| LeadsNow | Default WordPress privacy template | | No terms, ABN or refund wording |
| Alviad | **none** | | No privacy, terms or ABN while 5 trackers set cookies |

Read:
- The category is legally thin. 13 of 14 run analytics or ad trackers without consent. Most have no terms page, and none shows an ABN.
- GrowVera already has privacy, terms and an ABN. We also run a no-guarantee rule enforced in code, and the claims gate stops marketing from contradicting the contract, which is the most common failure above.
- Worth learning from TradieMate .au's structure (a terms hub linking separate documents) and its explicit liability cap. Do not copy its vendor-favourable terms: interest, suspension, agency-owned accounts.
- The client-owns-everything, month-to-month line (JBE, StudioHawk, Uprise) is a selling point if our written scope and `/terms` say the same thing.
- Lawyer sign-off stays deferred per the owner decision of 13 Dec 2026 (`docs/legal/`).

## 9. Pricing display (feeds the pricing decision)

- **Full price list**: Solar BPO, including a worked example with a quiet month.
- **Floor price everywhere**: Uprise ("from $2,000 a month plus GST, month to month"), growwithba (USD).
- **Price article**: StudioHawk ($3,000 to $5,000 typical; market tiers; it says the market median of listed prices is about $1,600 a month across 47 agencies, their survey).
- **Prices on one page only**: Webco (AC ads table by business stage: solo, growing, multi-van, commercial custom), Solara (Growth $3,000/mo, Scale quoted), JBE (website packages only), Marketing Eye (energy page cards, inconsistent elsewhere).
- **Hidden**: Alviad, TradieMate .au, tradiemate.ai, DM Tradies, Maximize, LeadsNow (model only).

This supports the earlier recommendation: keep public "from" anchors and add a custom tier for multi-crew installers. Webco's stage table (solo / growing / multi-van / commercial-custom) and TradieMate .au's headcount bands (solo / 2-8 / 10+) are the two presentations closest to how installers think about size. The verified A$ benchmarks are now Uprise ($2,000+), Solar BPO ($2,500 to $3,500 plus per-kW fees), StudioHawk ($3,000 to $5,000), Solara Growth ($3,000) and Marketing Eye ($3,500 for 18 hours). A$3,000 to 4,000/mo for a multi-crew installer sits inside that range.

## 10. For GrowVera: shortlist (all subject to the claims gate and owner approval)

Adopt (highest value first):
1. **Mobile header tap-to-call icon plus the number printed in the desktop header.** Four of the best-built peers do it. Ours sits only in the footer, about 7,640px down.
2. **Move the first Scorecard CTA above the mobile fold**, and test a sticky mobile bottom bar ("Get my free Scorecard" plus a call icon) that appears after a short scroll. It must not cover content or the main button, which is Webco's and LeadsNow's mistake.
3. **Risk microcopy under every CTA**: free, what you get, when, month to month, worded only as `/terms` and the written scope allow. Add a three-step "what happens next" under the Scorecard button.
4. **Installer-funnel vocabulary and one worked enquiry-value example** on `/solar-and-battery` and `/hvac`, with labelled illustrative numbers and a dated source line under any figure.
5. **"Who this is not for" and one honest limitation** on `/pricing` or `/audit`, plus the Solar BPO-style quiet-month example once our pricing decision is made.
6. **Size bands on pricing** (solo / 2-8 crews / multi-region custom) with "from" anchors, which ties into the pending pricing PR.
7. **FAQPage plus Service schema on money pages and an answer-first paragraph under each H1.** Most peers skip at least one of these.
8. **Founder photo next to the CTA** ("Talk to Basem" already exists as a nav item) and a designed 404 with the Scorecard CTA.

Avoid:
1. Popups, toasts, timers, illustrative dashboards: none of the serious peers use them, and our claims rule bans the invented-proof versions.
2. Templated city or trade pages and blog floods (strategy rules; DM Tradies and TradieMate .au show the cost).
3. Any guarantee wording the terms do not back. Five of 14 contradict themselves here.
4. Proof from outside solar, battery or HVAC on an installer page. Show none until real, permitted installer results exist.
5. Vendor-favourable contract terms (interest, suspension, agency-owned accounts). Client-owned and month to month is the differentiator.

Already ahead of most peers: published prices, a light prerendered site, privacy and terms with an ABN, open AI-search crawling with llms.txt, and a measured free Scorecard no one else offers.

## Next step options (not done; need Basem's yes)
- A draft PR for items 1 to 3: mobile call icon and header number, mobile CTA above the fold, CTA microcopy. These are small changes in `src/components/` and the home page, checked with the claims gate, seo:check and Playwright at iPhone 13.
- Fold items 5 and 6 into the "from" pricing PR.
- Measure GrowVera's own Flesch and you:we ratio on home, `/audit`, `/pricing`, `/solar-and-battery` and `/hvac` against the table in section 2.

## 11. Added 16 Dec 2026: the cheaper and speed-to-lead competitors, and where our prices sit

The 14 sites above are agencies. A second group sells the same post-enquiry fix as a tool or a cheap retainer. Prices are each vendor's own published claim, from `docs/research/2026-12-ws2-textback-speed-to-lead.md` (checked 12 Dec 2026), and were not re-checked for this update.

| Vendor | What it sells | Price shown | Term | Outcome promise |
|---|---|---|---|---|
| Zero Missed | AI answering, free "2-minute audit" and lost-revenue calculator | A$297/mo | 30-day trial, "walk away and pay nothing" | None formal |
| TradeAds | Ads, sites, call tracking, free "Marketing Health Check" | From A$500/mo + GST | 90 days, then month to month (its FAQ also says "no lock-in") | "More leads in 90 days, or we work for free until they increase" |
| Veblen Group (Gold Coast) | Speed-to-lead: "responds to every enquiry in under 60 seconds" | From A$5,990/mo + ad spend; smaller "Veblen Systems" from A$997 | 3-month minimum | None |
| Solvr (NZ) | Self-serve 2-minute "lead leak" scorecard | NZ$197/mo | 30 days' notice | None ("zero risk", 14 days free) |
| Text-back tools (Tradie Texts, MissedCalls.com.au) | The text-back alone | About A$35 to 49/mo | Monthly | None |

**What this means:**
- **The free "lead leak" check is not unique.** Zero Missed, TradeAds and Solvr each run one. The Scorecard's edge is that a person checks it, and it covers the website, Google reviews and AI answers for one trade group. Say that plainly. Don't say "nobody else checks".
- **The text-back alone is a commodity** at A$35 to 49 a month. That is why it sits in the client's name inside Stop the Leaks, and isn't sold as a product.
- **Two of these make outcome promises** (TradeAds in its terms, Veblen with a time promise). We can't and won't; the claims gate blocks both.

**Where GrowVera's prices sit (A$ a month, published starting prices):**

| Band | Who | Price |
|---|---|---|
| Tools | Text-back tools, Solvr, Zero Missed | 35 to 300 |
| Cheap retainers | TradeAds, Veblen Systems | 500 to 1,000 |
| **GrowVera Local Growth** | | **1,350, flat** |
| Agencies, management fee only | Webco (990 to 4,500 + ad spend), Uprise (2,000+) | 990 to 4,500 |
| **GrowVera Full Pipeline** | | **2,450, flat** |
| Multi-crew and outsourced sales | Solar BPO (2,500 to 3,500 + per-kW fees), StudioHawk (3,000 to 5,000), Marketing Eye (3,500), Veblen (5,990+) | 2,500 to 6,000+ |

Local Growth sits between the tools and the agencies, and is defensible only because it runs inside the client's own job software and reports cost per job won. Full Pipeline sits at the bottom of the multi-crew band (see the strategy doc §6, flag 2).
