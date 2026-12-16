# WS1 brief: pivot copy for the website (proposals only)

Date: 16 Dec 2026. Status: proposal. No site code was changed and nothing is committed.
Offer and terms wording (free until 10 are counted, month to month, cancellation, fees, guarantees, consent, ad-account ownership, the 5 places) lives only in `docs/design/transformation/legal-proposals/ws1.md`, quoted here by ID (for example W1-02) and, where it sits inside a sentence, repeated verbatim. Nothing in this brief changes a term.

## The model

"10 booked quote visits, free until they're counted, then month to month." Packages: {BOOKED.name} from {BOOKED.price} a month, {PLUS.name} from {PLUS.price}, {ULTRA.name} from {ULTRA.price} (from `plans.ts`). Removed as products: Stop the Leaks, Local Growth, Full Pipeline, "enquiry leak". The ad account is the installer's, and the installer pays Meta directly.

## Conventions

- Every line of proposed copy is a `>` blockquote line. Notes are not blockquoted. The claims run only reads blockquote lines.
- Tokens in braces are `plans.ts` constants (WS2 may rename them). Prices render as "$990", with no "A$" and no "+GST".
- Rules: Flesch above 60, you-led, no em dashes, "Get my free Scorecard" stays the only Scorecard CTA label.
- Voice: home, /about and /book use Basem's first person ("I"), as they do now. The industry pages are you-led and name GrowVera, because their bar needs at least 3 "you" to each "we".
- "Referenced, not rewritten": WS2 owns the calculator logic and numbers, `plans.ts` and `tiers.ts` data, the pricing and Scorecard copy, and JSON-LD Offer prices. WS6 owns the booking mechanics on /book (calendar embed, `?plan=`, tap-to-call) and the count page.

## 1. Site copy audit

Decisions: keep (copy stays), rewrite (copy changes), retire (page goes). No page is retired, so no 301 or noindex change is needed. Dropped sections (the Custom band, crew-size bands, the AI search-or-answer mock on industry pages) are not pages.

SEO drift column: filled where an H1 changes by more than half. Only the two industry pages cross that line.

| Surface | Owner | Decision | Why | SEO drift (old H1 to new H1) |
|---|---|---|---|---|
| / (home) | WS1 | rewrite | Offer, deal panel, steps, FAQ, packages teaser. Keeps one H1 phrase underlined. | none (H1 keeps "10 booked quote visits in 60 days") |
| /about | WS1 | rewrite | 3 places to 5, month to month, ad account, removes "so the customer turns up". | none |
| /solar-and-battery | WS1 | rewrite | Scorecard-led leak page becomes the booked-visit page. | "Solar installer leads: three quotes, and the clearest reply often wins" to "Solar installer leads, counted as booked quote visits". Keyword "solar installer leads" kept. |
| /hvac | WS1 | rewrite | Same. | "Ducted air conditioning leads: the first clear quote back often wins" to "Ducted air conditioning leads, counted as booked quote visits". Keyword kept. |
| /how-we-check | WS1 | rewrite (steps, limits). Scorecard check sections reference WS2's v3. | Step 3 is Stop the Leaks. | none (H1 unchanged) |
| /book | WS1 copy, WS6 mechanics | rewrite copy only | "3 places", first-meeting price, 3-month term. | none |
| /audit/received | WS1 | rewrite one line | "done-for-you work" is leak-fix language. Page stays noindex. | none |
| /pricing | owner: WS2 | rewrite | Three cards, trial strip, FAQ. Ideas in "Notes for WS2". | n/a (WS2) |
| /audit | owner: WS2 | rewrite | Scorecard v3. Ideas in "Notes for WS2". | n/a (WS2) |
| Header (Navbar.tsx) | WS1 (proposal, coordinator applies) | rewrite two links | "How it works" points at a Scorecard explainer. | none |
| Footer (Footer.tsx) | WS1 (proposal, coordinator applies) | rewrite one line, one link | "turn more enquiries into booked jobs" reads as an outcome. | none |
| ChromeGate.tsx | WS1 | keep | No customer copy. Only a code comment says "no leaks". | none |
| MobileActionBar.tsx | WS1 | keep | Label "Get my free Scorecard" stays. | none |
| src/lib/landing/industries.ts | WS1 | rewrite | Holds the industry copy (field table below). | see industry rows |
| public/llms.txt | owner: WS2 | rewrite | Lists the old ladder and old plan names. | n/a |
| Page metadata (each page.tsx, site.ts, opengraph-image.tsx, layout title) | WS1 for our pages | rewrite where listed in section 11 | Offer in descriptions, OG card text. | none |
| JSON-LD text (site.ts names and descriptions) | WS1 text, WS2 Offer data | rewrite text | Service name, serviceType, knowsAbout. | none |
| src/app/not-found.tsx (404) | WS1 | rewrite | Offers the Scorecard only. | none |
| /battery-rebate-2027-installers | WS5 | keep, re-point CTA | Sourced guide. Keep the rebate explainer (plan). | none |
| /google-reviews-for-installers | WS5 | keep, re-point CTA | Fits Booked Plus review requests. | none |
| /leads-going-cold | WS5 | keep, re-point CTA | Fits Booked Ultra old-quote follow-up. | none |
| /shared-vs-exclusive-solar-leads | WS5 | keep, re-point CTA | Supports "your own ads come only to you". | none |
| /missed-calls | WS5 | keep, decide CTA | Text-back tooling came with the dropped plans. Guide stays useful, no redirect. Do not add a text-back product line. | none |
| /seo-vs-ai-search | WS5 | keep, shrink footprint | The Scorecard has no AI check now (owner, 16 Dec 2026), so the guide stops pointing at one. WS5 owns the line. | none |
| /research/[slug] | WS5 | keep | Not touched by the pivot. | none |
| /terms, /privacy, /disclaimer | WS3 | keep (WS3 edits) | Legal documents. | none |
| /unsubscribe | WS1 | keep | Spam Act page. No offer wording. | none |
| /count/[token] | WS6 | keep | Client count page, noindex. Copy not reviewed here. | none |
| /buy/success | WS2 | keep, review | Payment confirmation. Plan names may appear. | none |
| /admin, /admin/login, /admin/queue | owner | keep | Not public. | none |

## 2. Home (/)

Section order: 1 Hero, 2 Why it matters, 3 Calculator (WS2), 4 How it works, 5 Packages (new), 6 Founder story, 7 Fit, 8 FAQ, 9 Scorecard, 10 Final band.

Bar check (bars/home.md): keep exactly one underlined H1 phrase ("free until 10 are counted"). The Deal panel stands in for the four ticked bullets, as it does now. The bar says to lead with the Scorecard, and the owner's offer page leads with the free trial application. I follow the owner and keep "Get my free Scorecard" as the second action. See open question A.

**1. Hero**

> Eyebrow: Installer enquiries for solar, battery and ducted HVAC businesses
>
> H1: 10 booked quote visits in 60 days, free until 10 are counted
>
> Answer-first paragraph (59 words): More installer enquiries only help if they become booked quote visits. I run Facebook and Instagram ads in your own ad account, set up an automatic reply and booking, and count each booked visit. You pay Meta directly. My work is free until 10 are counted. Then you pick a monthly package, month to month, with no setup fee.
>
> Limit line (W1-03): I can't promise any number of visits, jobs or revenue. You pay Meta for your ads whatever the result.
>
> Primary button (W1-05): Apply for one of the 5 places
>
> Second action: Get my free Scorecard
>
> Places line (W1-04): 5 places, for solar, battery and ducted HVAC businesses in Australia.

Deal panel rows are W1-06 to W1-10 (five rows plus the new no-fee row). The panel heading "The deal" stays. Founder note "Basem builds and runs every campaign himself." stays.

Remove from the hero: the bold line "More quote visits means more chances to win a job. More jobs means more money in the business." (the Why section carries it and the answer paragraph must sit directly under the H1).

**2. Why it matters.** Keep the eyebrow, the H2 "You can't win a job you never get to quote." and paragraph 1. Paragraph 2 is W1-11 (currency only). Card "Your ads, your leads" is W1-12. The SolarQuotes StatFigure stays (sourced and dated).

**3. Calculator, WS2's PR B.** It stays in its current slot (id `calculator`, linked from the header as "Calculator"), between Why it matters and How it works. WS2 owns the logic and numbers. Intro copy only:

> Eyebrow: Your numbers
>
> Heading: What would 10 booked quote visits take?
>
> Lead: Change any number. Nothing you type is sent anywhere. The result is a worked example from your numbers, not a forecast or a promise.
>
> Button under the calculator: Get my free Scorecard

**4. How it works**

> Heading: Four steps from first call to 10 booked visits.
>
> Lead: You approve the ads. You set the budget. You do the quoting. I do the rest.
>
> Step 1 title: We meet and agree what counts
>
> Step 2 title: I build and run your ads
>
> Step 3 title: I set up automatic replies and booking
>
> Step 4 title: We count to 10

Step texts are W1-13 to W1-16. The button under the steps repeats the primary label.

**5. Packages (new section)**

> Eyebrow: After your free 10
>
> Heading: Then pick a package, month to month.
>
> Lead (W1-17): After your free 10, you pick one of three monthly packages. Every package is month to month, with no setup fee and no fee per kW, lead or visit.
>
> Card 1: {BOOKED.name} from {BOOKED.price} a month. Meta ads for 1 trade in 1 service area, with an automatic reply, booking and reminders.
>
> Card 2: {PLUS.name} from {PLUS.price} a month. Up to 3 trades or areas, retargeting, a rebooking email after every no-show and review requests.
>
> Card 3: {ULTRA.name} from {ULTRA.price} a month. Every trade and area in your scope, plus Google search ads and old-quote follow-up.
>
> Link: See what is in each package

No crew-size wording, no "recommended" pill. Card lines should come from `plans.ts` `summary` fields (WS2's data), so they are referenced here, not final.

**6. Founder story**

> Heading: I'm putting my time on the line to prove it works.

Paragraphs: W1-19 to W1-23. Paragraph 2 keeps the owner's sentence exactly.

**7. Fit**

> Eyebrow: Is this for you?
>
> Heading (W1-24): 5 places. Here's who they suit.

Keep "A good fit if" and "Not a fit if" lists unchanged. The first fit line changes only in trade list: "You install solar, batteries or ducted air in Australia." stays as is.

**8. FAQ.** H2 "Questions before you apply" stays. Exactly six questions (the JSON-LD is built from them): W1-25, W1-26, W1-27, then questions 4, 5 and 6 as W1-28, W1-29, W1-30.

**9. Scorecard**

> Eyebrow: Not ready to apply?
>
> Heading: Start with a free Scorecard.
>
> Lead (W1-31): See how fast your business replies to an enquiry, which nearby installers are running ads, and what a homeowner sees when they look you up. Free, no logins. If you tick the box, one labelled test enquiry is sent to your business, and only then.

> Interim lead if WS2's v3 has not landed (W1-162): See what a homeowner sees when they look you up: your website enquiry path on a phone, and your Google reviews beside nearby installers. Free, no logins.

The Scorecard sections themselves are WS2's v3. The Scorecard form and its risk note are unchanged. Next-steps line beside the form (W1-164, all pages that carry the form): 

> Basem checks your website enquiry path on a phone, and your Google reviews beside nearby installers.

The hero preview card (`ScorecardPeek`) loses its "AI answers that named you" row (W1-163).

**10. Final band**

> Heading (W1-32): 5 places. 10 booked quote visits. My work is free until 10 are counted.
>
> Text (W1-33): Book a free call with Basem. We'll see if it's a fit and agree what counts as a booked visit before anything starts.
>
> Button: Apply for a place

Copy to remove from home: "The price we agreed at our first meeting" (deal row), "agree what you'll pay me" (step 1), "become a paying client at that price" (step 4, story, FAQ 3), "We meet and agree the price" (step 1 title), "so the customer turns up".

## 3. /about

H1 stays: "Meet Basem, the founder behind GrowVera". Eyebrow none. Section order stays: hero, story, what GrowVera does, before GrowVera, limit, what stays yours, next steps.

> Lead (W1-41): GrowVera is a Sydney business run by Basem. He is taking on 5 solar, battery and ducted HVAC businesses and aiming to get each one 10 booked quote visits in 60 days. His work is free until 10 are counted. Then they pick a monthly package, month to month.
>
> Story heading: In Basem's words
>
> What GrowVera does, line: More booked quote visits for your business. More quotes give you more chances to win jobs.
>
> Item 1 title: Your Facebook and Instagram ads
>
> Item 2 title: Automatic replies and booking, set up for you
>
> Item 3 title: A count you can see
>
> Limit heading: What can GrowVera not show you yet?
>
> Yours heading: What stays yours?
>
> Next heading (W1-48): Want one of the 5 places?
>
> Button (W1-49): Apply for one of the 5 places
>
> Link (W1-50): Get my free Scorecard

Story paragraphs and the other lines are W1-40 to W1-47. "Before GrowVera" (450 clients, a year with AI, written approval) stays unchanged. Remove: "pay him nothing until they hit 10", "We agree my price in our first meeting", "so the customer turns up", "Or get a free Scorecard".

## 4. /solar-and-battery

Industry bar (docs/design/transformation/bars/industry-pages.md): CTA in the first screen (the Scorecard step-1 form stays in the hero, label "Get my free Scorecard"), no naked figure, an illustrative worked example on booked visits, and no behaviour claim stated as fact. The bar says its first screen carries the Scorecard. I keep that and add the trial as a text link. See open question A.

Section order: 1 Hero, 2 Photo band, 3 The problem, 4 Worked example, 5 What is set up, 6 Dates to know, 7 After the enquiry, 8 How it works and pricing, 9 FAQ, 10 Closing band and related links.

**1. Hero**

> Audience line (unchanged): Built for Solar & Battery installers
>
> H1: Solar installer leads, counted as booked quote visits
>
> Answer-first paragraph (W1-60, 52 words): You install solar and batteries. Your Facebook and Instagram ads run in your own ad account, and you pay Meta directly. GrowVera sets up an automatic reply and booking, and counts each booked quote visit. GrowVera's work is free until 10 are counted. Then you pick a monthly package, month to month.
>
> Under the Scorecard button (existing risk line, unchanged): Free, no logins, no call needed. Basem checks your Scorecard before it is emailed to you.
>
> Limit line (W1-62): GrowVera can't promise any number of visits, jobs or revenue. Your ad spend is paid to Meta whatever the result.
>
> Text link under the form: Or apply for the free 10-visit trial

The right side of the hero (AI-answer mock) goes. In its place: a small card, heading "The deal", with the same rows as home (W1-06 to W1-10), except the voice is GrowVera, not "I". Photo band stays (captioned illustrative).

**3. The problem**

> H2: Picture a homeowner asking three installers about the 2027 rebate
>
> Paragraph 1: Picture a homeowner who reads that the battery discount is changing and asks three installers for a quote. The reply that explains the rebate dates plainly, and is easy to answer from a phone, may get the call. The others may get a polite no, or silence.
>
> Paragraph 2: Ads can bring the enquiry. What happens next is up to the reply. An automatic reply with a booking link lets a homeowner pick a visit time while you are still on site.

**4. Worked example (W1-65, W1-67)**

> Eyebrow: Worked example
>
> H2: What 10 booked quote visits could be worth
>
> Paragraph: Say your average solar and battery job is $15,000 and you win 1 in 4 quotes. Ten booked quote visits could then mean about 2 to 3 jobs, about $37,500 of job value. This is job value, before ad spend and your other costs.
>
> Label under the rows (existing, unchanged): An example, not a promise or a client result. Round numbers for illustration, not a forecast.

Rows are in W1-65. The SolarQuotes paragraph, source line and date stay (W1-67). Every figure sits in a block labelled illustrative or carries its source and checked date, so the unlabelled-figure count is zero.

**5. What is set up (replaces "What homeowners check" and the AI search-or-answer section)**

> Eyebrow: What you get
>
> H2: What is set up for your booked quote visits
>
> Card 1 title: Facebook and Instagram ads in your own ad account
>
> Card 1 text: You approve each ad before it goes live and pay Meta directly. The account, the page and the calendar stay yours.
>
> Card 2 title: An automatic reply and a booking link
>
> Card 2 text: Each enquiry gets a reply with a link to book a solar or battery quote visit in your calendar, plus a reminder before the visit.
>
> Card 3 title: A live count of booked visits
>
> Card 3 text: You see each booked visit as it is counted, on the way to 10.
>
> Note line (W1-172, two checks): The free Scorecard checks two things: your website enquiry path on a phone, and your Google reviews beside nearby installers. Get my free Scorecard.

Scripts to change with this (flag, not copy): `scripts/seo-html-check.mjs` requires the H2 to contain "What homeowners check before they call you back", and `scripts/landing-check.ts` expects exactly three Scorecard checks and a meta description that names the free Scorecard. The full list of assertions is in section 14a.

**6. Dates to know.** Unchanged. The three dated, sourced items and sources (checked 12 Dec 2026) already meet the bar.

**7. After the enquiry**

> Eyebrow: After the enquiry
>
> H2: Your open battery quotes need an answer before 1 March
>
> Paragraph 1 (unchanged): The dates above change what a battery quote is worth. Open quotes need a plain update, and so do past solar customers without a battery.
>
> Paragraph 2 (W1-69): On {ULTRA.name}, every open battery quote gets an update you approve first, before 1 March and 1 April 2027. Offers to past customers go only to people who have said yes to hearing from you.
>
> Steps heading: You see each step
>
> Steps note (W1-72): Every package reports spend, leads, booked visits and cost per booked visit each month. {ULTRA.name} adds cost per job won, by lead source.

Funnel steps stay: Bill in, Site visit booked, Quote sent, Quote accepted.

**8. How it works and pricing (shared section, sections.tsx)**

> Eyebrow: From rebate questions to a monthly package
>
> H2 (W1-84): Rebate questions need a clear answer. Start free, then pick a package.
>
> Lead (W1-84): The 2027 battery rebate dates may send homeowners to several installers. Every step after the free Scorecard is optional, and every package is month to month.
>
> Step 1: Free Scorecard, $0. Emailed to you by Basem.
>
> Step 2: Quick call, free and optional. Go through the Scorecard together, with the rebate questions your homeowners ask in mind.
>
> Step 3 (W1-85): 10 booked quote visits, $0 until 10 are counted.
>
> Step 4 (W1-86): Monthly package, from {BOOKED.price} a month.
>
> Links: Get my free Scorecard, then Compare the three packages (W1-87)

Remove: the "Stop the Leaks" step and the 14-day credit line.

**9. FAQ**

> H2: Solar & Battery questions, answered first
>
> Quotable answer beside the FAQ (50 words): Q: What is a booked quote visit for a solar installer? A: A booked quote visit is a homeowner from your ads who books a time for you to quote at their place. Your ads run in your own ad account, and GrowVera sets up the automatic reply and booking and counts each visit. The work is free until 10 are counted.

Eight FAQs, in order: how should my site talk about the battery rebate (unchanged), will the rebate changes affect my leads (unchanged), W1-73, W1-74, W1-75, W1-76, W1-77, and "Do you write about savings or system payback?" (unchanged). Removed: AI-assistant questions, SEO agency overlap, "battery pages help ordinary search", "how long before a fix shows up".

**10. Closing band and related.** Heading stays: "Get your free Scorecard for your Solar & Battery installation business". Closing line stays: "It costs nothing and needs no account. Basem reads your Scorecard before it is emailed." Related links stay. Meta title proposal: "Solar Installer Leads in Australia | GrowVera". Meta description is W1-63.

## 5. /hvac

Same structure and bar as solar, with different inputs and words so the two pages share no paragraph.

**1. Hero**

> Audience line (unchanged): Built for HVAC installers
>
> H1: Ducted air conditioning leads, counted as booked quote visits
>
> Answer-first paragraph (W1-61, 54 words): You install ducted air conditioning. Your Facebook and Instagram ads run in your own ad account, and you pay Meta directly. GrowVera sets up an automatic reply with a booking link, and counts each booked quote visit. Its work is free until 10 are counted. Then you pick a monthly package, no minimum term.
>
> Limit line (W1-62): same sentence as solar.
>
> Text link: Or apply for the free 10-visit trial

**3. The problem**

> H2: Enquiries can land on a hot day, while your team is on the roof
>
> Paragraph 1: On the first hot stretch of the season, the phone and the enquiry form can both light up. Your team may be in a roof space or on a ladder, and the form can sit unread until the van is back.
>
> Paragraph 2: If the reply waits until the van is back, the household may have booked someone else. An automatic reply with a booking link lets them pick a visit time straight away.

**4. Worked example (W1-66, W1-68)**

> H2: What 10 booked ducted visits could be worth
>
> Paragraph: Take a ducted job of $9,000, where you win 1 in 3 quotes. Ten booked quote visits could then mean about 3 jobs, about $30,000 of job value. This is job value, before ad spend and your other costs.

**5. What is set up**

> H2: What is set up before the first ducted enquiry arrives
>
> Card 1 title: Ads in your own ad account
>
> Card 1 text: Facebook and Instagram ads for ducted jobs. You approve each ad before it goes live and pay Meta directly.
>
> Card 2 title: A reply with a booking link
>
> Card 2 text: Each household gets an automatic reply and a link to pick a time for you to measure up and quote. A reminder goes out before the visit.
>
> Card 3 title: A count you can see
>
> Card 3 text: Each booked visit appears on a live count, so you know where you are on the way to 10.

**6. Dates to know.** Unchanged (NSW air conditioner discount, sources checked 12 Dec 2026).

**7. After the enquiry**

> H2: Ducted enquiries can arrive on the hottest days, when your crews are flat out
>
> Paragraph 1: Booked visits go into your calendar with a reminder before each one, so a busy day is easier to plan.
>
> Paragraph 2 (W1-70): On {ULTRA.name}, old ducted quotes are chased at 14, 30 and 60 days. Offers to past customers go only to people who have said yes to hearing from you.
>
> Hot-day line (W1-71): On {PLUS.name}, ready-made hot-day ads that you have approved in advance wait paused. They are switched on by hand when the Bureau of Meteorology forecasts a heatwave.
>
> Steps note (W1-72): Every package reports spend, leads, booked visits and cost per booked visit each month. {ULTRA.name} adds cost per job won, by lead source.

Funnel steps stay: Floor plan in, Measure-up booked, Quote sent, Quote accepted. Hot-day delivery is new work for WS6 (pivot plan 2.2), so this line stays unpublished until it exists.

**8. How it works and pricing**

> Eyebrow: From hot-day enquiries to a monthly package
>
> H2 (W1-84): Hot-day enquiries can come fast. Start free, then pick a package.
>
> Lead (W1-84): The Scorecard costs nothing, and every step after it is your call. Every package is month to month.
>
> Step 2 text: Go through the Scorecard together, with your busy-season enquiry path in front of you.

Steps 3 and 4 and the links are the same as solar.

**9. FAQ**

> H2: Ducted air conditioning questions from installers
>
> Quotable answer (44 words): Q: How does an HVAC installer get booked quote visits from Meta ads? A: Your Facebook and Instagram ads run in your own ad account. An automatic reply sends each household a link to book a time for you to measure up and quote. GrowVera counts each booked visit, and its work is free until 10 are counted.

Eight FAQs, in order: NSW discount (unchanged), W1-78, W1-79, W1-80, W1-81, W1-82, W1-83, "Should I list the brands I install?" (unchanged). Removed: AI-assistant questions, SEO agency, "ducted and suburb pages help ordinary search", "how long until a change shows".

Closing band, related links, title and meta: as solar. Title stays "Ducted Air Conditioning Leads for HVAC Installers | GrowVera". Description is W1-64.

## 6. /how-we-check

H1 stays: "What the installer Scorecard checks, and what it does not". Its job is now to explain the Scorecard, so the page is kept. The Scorecard is now two checks (owner decision, Basem, 16 Dec 2026): the website enquiry path on a phone, and Google reviews beside nearby installers. The AI section is gone from this page. Copy below is the two-check version. Anything about reply speed, ads or other v3 sections is still WS2's.

> Quotable definition (W1-166, 42 words): The free Scorecard is a one-page check of how an Australian solar, battery or ducted air conditioning (HVAC) installer looks to a homeowner. It looks at two things: the website enquiry path on a phone, and Google reviews next to nearby installers.
>
> Hero lead (W1-167): The free Scorecard is for Australian solar, battery and HVAC installers. It checks two public things. First, your website enquiry path on a phone. Second, your Google reviews beside nearby installers. It is free and needs no logins. Basem reads it before he emails it to you.
>
> Check cards (W1-168, two cards, was three): 1. Website enquiry path 2. Google reviews next to nearby installers
>
> "How is each check done?" list (W1-169): keep the website bullet and the Google bullet. Remove the AI bullet and the closing paragraph that links to /seo-vs-ai-search.
>
> Sample report (W1-165): two numbered panels (1. Website enquiry path, 2. Google reviews, next to nearby installers), then "Fixes to look at first (sample)". The "3. Bonus: AI assistant answers" panel is removed.
>
> Limits, not checked (W1-171): Anything private. It reads public pages and your public Google reviews.
>
> Limits, passwords (W1-171): No. The Scorecard reads public pages and your public Google reviews. The form asks for no password.
>
> Meta description (W1-170): Exactly what the free installer Scorecard checks on your website enquiry path and Google reviews, how each check is done, and what it leaves out.

> Steps heading: What happens after I ask for a Scorecard?
>
> Steps lead (W1-100): You only need the first step. Any package starts with a written scope you agree to.
>
> Step 1: Free Scorecard, $0. Ask for it with your trade and suburb. It arrives by email.
>
> Step 2: Quick call, optional. Want to talk it through? Book a short call with Basem.
>
> Step 3 title (W1-101): Free 10-visit trial, $0 until 10 are counted
>
> Step 3 text (W1-101): Your Facebook and Instagram ads run in your own ad account, and you pay Meta directly. GrowVera sets up the automatic reply and booking, and counts booked quote visits. Its work is free until 10 are counted.
>
> Step 4 (W1-102): Monthly package, optional. {BOOKED.name} is from {BOOKED.price} a month, {PLUS.name} from {PLUS.price} and {ULTRA.name} from {ULTRA.price}. Every package is month to month, with no setup fee. All prices are in Australian dollars.
>
> Closing band (unchanged): Run these checks on your business. Get your own Scorecard and hold it up against the list above.

Limits and objections: W1-103 and W1-104. Remove: the Stop the Leaks step, the credit line, "Each paid step starts with a written scope".

## 7. /book (copy only; WS6 owns the booking mechanics)

H1 stays: "Talk to Basem". The calendar embed, `?plan=` handling, tap-to-call buttons and the Cal.com note are not rewritten.

> Title (unchanged): Book a Free Call for Solar & HVAC Installers
>
> Hero paragraph (W1-121, 44 words): A free video call with Basem, the founder of GrowVera, about one of the 5 places: 10 booked quote visits in 60 days, with his work free until 10 are counted. You pick a monthly package only after the count. There is no obligation.
>
> Muted line (W1-133): Times on the calendar are Sydney time.
>
> "On the call" heading (unchanged): On the call
>
> List: Your area, the jobs you want more of and how many quotes you can take on. Then the ad budget (W1-122), what counts as a booked visit (W1-123), which package fits (W1-124), and your questions.
>
> Bubble (unchanged): Bring a recent quote request you'd like to go through.
>
> Built for: Australian solar, battery and ducted HVAC installers. Installers who can set an ad budget and pay Meta from their own account (W1-125). Anyone who would rather speak to a person before sending a form.
>
> Not for: Fake reviews, paid links or link swaps. Buying, selling or sharing leads (W1-126).
>
> Why section heading (unchanged): Why speed and follow-up matter
>
> Packages heading (W1-128): Packages and prices, once you've had 10 booked visits
>
> Packages intro (W1-127): Every package is month to month, with no setup fee. Pick the package closest to your business and the booking note names it. The free 10-visit trial runs at {BOOKED.name} service level whichever you pick. Prices are in Australian dollars.
>
> FAQ heading (unchanged): Before you book

FAQ answers are W1-129 to W1-132 and the unchanged "I only want the free Scorecard" answer. Package cards on /book are `PlanCards` in compact mode: WS2's data, no crew-size line. Remove: "agree the price on the call", "Monthly plans run three months", "how many leads you buy a month and where from".

## 8. /audit/received

> Title (noindex, was "Free check request"): Free Scorecard request
>
> State ok, H1 (unchanged): Request received.
>
> State ok, second paragraph (W1-140): Want to go through it together? Talk to Basem about your Scorecard and the free 10-visit trial.
>
> Button (unchanged): Pick a time with Basem

The "recent", "invalid", "error" and "none" states stay, apart from the same second-paragraph fix in "recent". Remove: "what done-for-you work could look like for your business".

## 9. Header, footer, mobile bar, ChromeGate (proposals; the coordinator applies them)

> Header link 1: How it works (goes to /#how-it-works, was /how-we-check)
>
> Header link 2: Pricing
>
> Header link 3: Calculator
>
> Header link 4: FAQ
>
> Header link 5: Talk to Basem
>
> Header button (unchanged): Get my free Scorecard
>
> Footer brand line (W1-150): Booked quote visits for Australian solar, battery and ducted HVAC installers.
>
> Footer Navigate: How it works (/#how-it-works), How the Scorecard works (/how-we-check), About, Pricing, Calculator, FAQ, Talk to Basem, SEO vs AI search
>
> Footer Industries (unchanged): the two industries from industries.ts

Footer legal column, copyright line and ABN stay. MobileActionBar: label "Get my free Scorecard" and the phone button stay. ChromeGate has no customer copy; only its code comment ("no leaks") could read "no distractions". /book stays the one focus page.

## 10. src/lib/landing/industries.ts (field by field)

| Field | Decision | New value or where it is written |
|---|---|---|
| title | solar: rewrite. hvac: keep | "Solar Installer Leads in Australia | GrowVera". HVAC unchanged. |
| metaDescription | rewrite | W1-63 and W1-64 |
| h1 | rewrite | Sections 4 and 5 |
| sub (answer-first) | rewrite | W1-60 and W1-61 |
| answer (quotable) | rewrite | Sections 4 and 5, item 9 |
| problem | rewrite | Hedged, no behaviour claim as fact (sections 4 and 5, item 3) |
| checksTitle, checksIntro, checks | retire | Replaced by "What is set up" cards. The free Scorecard is one note line (two checks, W1-172). Decided by Basem, 16 Dec 2026. |
| shiftTitle, shiftNote, shiftAside, shift (search and answer mock data) | retire | The AI-answer section is not the offer, and the Scorecard has no AI check. Decided by Basem, 16 Dec 2026 (W1-173). |
| dated | keep | Unchanged, sourced and dated |
| worked | rewrite | W1-65 to W1-68. `WORKED_EXAMPLES` constants change to include visits (10) and drop the "unanswered per week" fields. |
| followUp | rewrite | Items 7 in sections 4 and 5 |
| faqs | rewrite | Eight each, W1-73 to W1-83 |
| stepsCopy | rewrite | W1-84 |
| closingLine, relatedTitle, faqTitle, photo | keep | Unchanged |
| file header comment | rewrite | It says "Exactly 3 checks" and "no counts". Update with the new rules. |
| FIX_PRICE, PLAN_PRICE, MIN_MONTHS imports | remove | They read `PLAN_AMOUNTS.overhaul`, `capture` and `retainerMinMonths`, all dropped. |

## 11. Metadata, JSON-LD text and the 404

| Surface | BEFORE | AFTER |
|---|---|---|
| Site title (SITE.title) | 10 Booked Quote Visits for Solar & HVAC Installers | keep |
| Site description | W1-34 BEFORE | W1-34 AFTER |
| Home meta | uses SITE.description | keep (follows W1-34) |
| /about title | About Basem, Founder | keep |
| /about description | W1-40 BEFORE | W1-40 AFTER |
| /how-we-check title | What the Installer Scorecard Checks | keep |
| /how-we-check description | Exactly what the free installer Scorecard checks on your enquiry path, Google reviews and AI answers, how each check is done, and what it leaves out. | W1-170: Exactly what the free installer Scorecard checks on your website enquiry path and Google reviews, how each check is done, and what it leaves out. |
| /book title | Book a Free Call for Solar & HVAC Installers | keep |
| /book description | W1-120 BEFORE | W1-120 AFTER |
| /audit/received title | Free check request | Free Scorecard request |
| /solar-and-battery and /hvac | see section 10 | see section 10 |
| Open Graph image alt (opengraph-image.tsx) | GrowVera: a free Scorecard for Solar & Battery and HVAC installers. We email you a link to it. | GrowVera: 10 booked quote visits for solar, battery and HVAC installers, free until 10 are counted. |
| Open Graph image headline | How many of the leads you buy turn into installs? | 10 booked quote visits in 60 days, free until 10 are counted |
| Open Graph image subline | A free Scorecard for installers. We email you a link to it. | Facebook and Instagram ads in your own ad account. Month to month after your first 10. |
| Service JSON-LD name, serviceType, Organization knowsAbout | W1-151 BEFORE | W1-151 AFTER (WS2 changes serviceType in plans.ts at the same time) |
| 404 title | Page not found | keep |
| 404 description | The page you were looking for isn't here. Head back home or get your free Scorecard. | The page you were looking for isn't here. Head back home, or see how 10 booked quote visits works. |

404 body:

> Eyebrow: Page not found
>
> H1: We can't find that page.
>
> Text: It may have moved when we updated the site.
>
> Button: Get my free Scorecard
>
> Link: Back to home
>
> Second link: See how 10 booked quote visits works (goes to /#how-it-works)

## 12. Copy to remove, consolidated

- "Stop the Leaks", "Local Growth", "Full Pipeline" and "Enquiry Fix": every public mention. Hits today: sections.tsx step list, howWeCheck/MethodSteps.tsx, industries.ts (two followUp paragraphs, two `sub` strings), pricing page and `PlanCards.tsx`, `plans.ts`, `public/llms.txt`.
- "enquiry leak" and "where enquiries leak": industries.ts `sub` (both pages). Also "no leaks" in the ChromeGate comment.
- "A$990 one-off", "comes off month 1", "within 14 days": sections.tsx 43 to 44, MethodSteps.tsx 25, PlanCards.tsx 67.
- "3-month minimum", "Only Local Growth has a minimum", "We add no GST".
- "agree the price in our first meeting" and "the price we agreed" (home, /about, /book).
- "3 places" (home x4, /about x4, /book x1). All listed in legal-proposals/ws1.md as W1-04, W1-05, W1-20, W1-24, W1-32, W1-40, W1-41, W1-45, W1-48, W1-49, W1-121.
- "so the customer turns up".
- Sizing by crew ("1 to 2 crews", "3 or more crews"): `sizeBands()` and plan `fit` lines (WS2's data).
- Industry pages: the three Scorecard check cards, the AI search-or-answer mock, and the AI-assistant FAQs.

## 13. Notes for WS2 (not proposals for this branch)

- /pricing: H1 idea "Free until 10 booked visits. Then three simple packages." Answer paragraph: "Our work is free until 10 booked quote visits are counted. Then you pick {BOOKED.name} from {BOOKED.price}, {PLUS.name} from {PLUS.price} or {ULTRA.name} from {ULTRA.price} a month. Every package is month to month, with no setup fee and no fee per kW, lead or visit. You pay Meta for ads directly." Card taglines and highlights follow the package table (no crew sizes, no Recommended pill). Terms lines and FAQ ideas are in the "Notes for WS2" section of legal-proposals/ws1.md.
- /audit: H1 "Get your free Scorecard" stays. Answer paragraph idea (under 60 words): "The free Scorecard shows what a homeowner sees when they look up your solar, battery or HVAC business: how fast anyone replies to an enquiry, which nearby installers run ads, and how your website and Google reviews compare. It costs nothing and needs no logins. Basem emails it to you." Close, from the plan: "Want us to try for 10 booked quote visits, free until they're counted?" linking to /book.
- `PlanCards.tsx` line 67, `OVERHAUL_CREDIT_LINE`, `NOT_FOR`, `PLAN_AMOUNTS` (overhaul, capture, retainerMinMonths), `public/llms.txt`, `freeCheck.ts` line 19, `StakeEstimator` and `stakes.ts` "leak" wording, and the `serviceType` string: see the legal file's Notes for WS2.
- The "Calculator" link target `#calculator` is relied on by the header and `scripts/lead-form-check.mjs`. Keep the id.

## 14. Open questions for the owner

A. Primary action. Home leads with "Apply for one of the 5 places" and keeps the Scorecard as the second action. Industry pages keep the Scorecard form in the first screen (their bar) and add the trial as a text link. The pivot says the Scorecard leads to the trial without a hard sell. Is that the right order on each page?
B. DECIDED by Basem, 16 Dec 2026 (this was the owner's "question 8"): industry pages drop the AI search-or-answer section and the three Scorecard-check cards, and the free Scorecard goes out without the AI section anywhere. It is two checks: the website enquiry path on a phone, and Google reviews beside nearby installers. Rows W1-162 to W1-176 in legal-proposals/ws1.md carry the wording. WS2 no longer decides this.
C. Check scripts. `scripts/landing-check.ts`, `scripts/seo-html-check.mjs` and `scripts/how-we-check-check.ts` assert the old structure. They need updating at build time, with the copy, in the same change (list in section 14a). Who does it? Default: whoever builds WS1.
D. The legal questions 1 to 9 at the end of `legal-proposals/ws1.md` (offer name, the kept "I'll get you 10" sentence, the video, "instant", places timing, booked or attended).

## 14a. Scripts that assert the AI check (update at build time)

The Scorecard drops its AI section (Basem, 16 Dec 2026). These assertions fail until they are changed. Nothing here was edited.

| File and line | Asserts today | Change |
|---|---|---|
| `scripts/landing-check.ts` line 109 (also header comment lines 5 to 6) | `ind.checks.length !== 3` ("needs exactly 3") | Drop the check, or require 0 once W1-172 removes `checks`. Header comment says "exactly 3 checks". |
| `scripts/landing-check.ts` lines 123 to 128 | `ind.shift` has `answer.names` and every mock name is on the FICTIONAL_BUSINESSES list | Remove with W1-173 (the shift mock goes). |
| `scripts/landing-check.ts` lines 107 to 108 | `ind.answer.a` is 40 to 60 words | Keep. The new quotable answers (sections 4 and 5, item 9) must still land in 40 to 60. |
| `scripts/landing-check.ts` line 113 | each page has a "Can you promise ... recommended?" FAQ with an honest "No" | Conflicts with W1-76 and W1-81, which replace that FAQ. Update the regex with W1-76 and W1-81. Not new, but it fails at the same build. |
| `scripts/seo-html-check.mjs` line 278 | `/how-we-check` shows the headings "1. Website enquiry path", "2. Google reviews, next to nearby installers", "3. Bonus: AI assistant answers", "Fixes to look at first (sample)" | Delete the "3. Bonus..." entry (W1-165). |
| `scripts/seo-html-check.mjs` line 298 | `/how-we-check` includes the text "AI assistants" | Delete the assertion. Nothing on the page says it after W1-166 to W1-171. |
| `scripts/seo-html-check.mjs` line 448 | each industry page shows "What homeowners check before they call you back" | Replace with the new "What is set up" heading (W1-172). |
| `scripts/seo-html-check.mjs` line 449 | each industry page shows every `industry.checks` title | Delete (checks retired). |
| `scripts/seo-html-check.mjs` line 456 | each industry page shows the AI mock's business names (`industry.shift.answer.names`) | Delete (W1-173). |
| `scripts/how-we-check-check.ts` line 94 | same four headings as seo-html-check line 278 | Same change. |
| `scripts/how-we-check-check.ts` line 140 | rendered page includes "AI assistants" for every PUBLIC_ENGINES setting | Delete. The engine-name checks next to it (lines 137 to 138) can stay as a guard. |
| `scripts/how-we-check-check.ts` lines 61 to 73 | sample questions match `buildPrompts(..., "mini")`, `FREE_CHECK_METHOD.questions` equals the question count, assistant cap equals `maxAssistants` | The sample data (`rows`, `questions`) belongs to the AI check. Remove with W1-165 and the matching `sampleCheck.ts` fields, or leave the data and the test if the pipeline still uses it. Owner call. |
| `scripts/seo-check.ts` line 129 | Service `serviceType` is "AI visibility / answer engine optimisation for ${audience}" | Change to the W1-175 value. WS2 changes `plans.ts` at the same time. |
| `scripts/seo-check.ts` line 62 | a fixture offer titled "Free AI Visibility Check" | Check whether it is a fixture only. If it mirrors `tiers.ts`, WS2 renames it. |
| `scripts/pricing-check.ts` | bans "Full AI Visibility Audit" and other retired names; no AI-check assertion found | No change for this decision. |

## 15. Claims run

Run on 16 Dec 2026 with `findBannedClaims` (`src/lib/claims.ts`, engine rules off because no engine is named) through `tsx`. Constants were filled in as Booked, Booked Plus, Booked Ultra, $990, $1,650 and $2,950.

| Set | Strings | Hits |
|---|---|---|
| Every AFTER cell in legal-proposals/ws1.md (W1-01 to W1-161) | 100 | 0 |
| Every blockquote line in this brief (H1s, answer paragraphs, headings, body lines) | 149 | 0 |

Total: 249 strings, 0 hits. Added 16 Dec 2026 for the Scorecard AI removal: 12 new AFTER strings (W1-162 to W1-176, plus the two-check note line), 0 hits. The first run flagged one note cell (W1-152, the word "guarantee" inside an instruction, not copy). It was reworded and the rerun is clean.

H1s checked: home "10 booked quote visits in 60 days, free until 10 are counted"; solar "Solar installer leads, counted as booked quote visits"; HVAC "Ducted air conditioning leads, counted as booked quote visits". All pass.

Answer-first paragraphs (words, Flesch from a simple heuristic, not the repo's checker): home 59 words, about 74; solar 52, about 73; HVAC 54, about 72; /book 44, about 80. All are 60 words or fewer.

Not covered by the run: the repo's `seo:check`, `landing-check.ts` and `seo-html-check.mjs` (they need code changes first, see question C), and the BEFORE cells and notes. Short labels and the three H1s score under 60 on the heuristic because of trade words (HVAC, ducted) and the forced keyword. Every full sentence of body copy scores above 60. The industry you-to-we ratio was checked by eye: the industry paragraphs use "you" and "your" and name GrowVera instead of "we".
