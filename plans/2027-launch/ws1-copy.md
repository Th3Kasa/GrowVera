# WS1 page copy (growvera-copy pass, 12 Dec 2026)

Base skills `copywriting`, `cro` and `humanizer` are not installed in this environment; the growvera-copy rules (facts, voice, proof gate) were applied directly. Every string below was run through `findBannedClaims` in `src/lib/claims.ts`. No engine names (PUBLIC_ENGINES is empty), no "Google's AI", no timing promise, no outcome promise.

Sources for every fact: `docs/research/2026-12-ws1-*.md`.

## Home (`src/components/home/HomeView.tsx`)

- H1 (decided in the report): **Solar & HVAC installers: stop paying for leads that <mark>never call back</mark>**
  - Alternatives for Basem to test later (research found no installer using "never call back"; nearest real phrase is "leads that never turn into jobs"): "Solar & HVAC installers: stop paying for leads that never turn into jobs"; "Solar & HVAC installers: find out why bought leads go quiet".
- Line under the H1 (today's question, demoted from H1): **Paying for leads that never call you back?**
- Lead (unchanged): "Before they reply, homeowners look you up. Your free Scorecard shows what they find, and what to fix first."
- Turnaround by the form: `scorecardTurnaroundLine()` from WS2 once merged (`TODO(WS2)`); until then nothing new is shown, and the FAQ keeps "No fixed time".
- Founder block: `<FounderNote />` under "Ask Basem anything else on a call." in the FAQ column (answers "Who actually does the work?").
- CTA options (unchanged primary): "Get my free Scorecard"; secondary "Talk to Basem".
- Meta title/description: unchanged (`SITE.title`, `siteDescription()`).

## /solar-and-battery (`src/lib/landing/industries.ts`, `IndustryView.tsx`)

One Sydney region for every example: **Western Sydney, Penrith**.

- Title (unchanged): "Solar & Battery Installer Marketing in Australia | GrowVera"
- H1 (unchanged): "Solar & Battery leads going cold before you quote?"
- Checks text: "Penrith" in check 1 (unchanged); check 2 "Western Sydney" (unchanged); check 3 becomes: "We ask an AI assistant who adds batteries to existing solar around Penrith and record who it names."
- Shift mock: search query "battery installers penrith"; answer question "Who can add a battery to existing solar near Penrith?"; intro unchanged.
- AI section H2 (new field `shiftTitle`): **Ask an AI assistant who adds a battery to existing solar, and it names a few installers.**
- Shift side note (both pages, in IndustryView, replaces the "fewer names" line): "A list leaves the choice to the homeowner. An AI-style answer makes a short pick, and it can name a business that sat lower on the list."
- Dated section (new field `dated`), title **Battery rebate changes in 2027**, intro: "Homeowners ask about these dates before they sign. The discount is set by the installation date, not the day the customer signs or pays a deposit."
  - 1 January 2027: "The federal Cheaper Home Batteries discount drops. The certificate rate per usable kWh falls from 6.8 to 5.7."
  - 1 March 2027: "Announced on 11 December 2026, subject to regulations being made: a lower discount on the part of a battery between 14 and 28 kWh."
  - 1 April 2027: "Announced on 11 December 2026, subject to regulations being made: only the first 25 kWh of a battery earns the discount, and the rate starts stepping down each quarter."
  - Footnote: "Checked 12 December 2026. Sources:" Federal Register of Legislation (https://www.legislation.gov.au/F2026L00093/asmade/2026-02-09/es/original/pdf), DCCEEW Cheaper Home Batteries (https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries), Minister's release (https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries).
  - Link to WS5's guide `/battery-rebate-2027-installers`: `TODO(WS5)` until the route exists (link-check fails on a missing route).
- FAQ wording as installers search: existing generator questions stay (landing-check locks 6 to 8 FAQs); add one: **"Will the 2027 battery rebate changes affect my leads?"** a: "We can't say how any one business will be affected. What we can check is whether your site and Google profile answer the questions homeowners are asking about the dates, so a quote request isn't lost to someone who did."
- Duplicated AI block: on review the AI answer renders once per breakpoint (hero on desktop, shift section on phones), so nothing to drop. Noted in the PR.

## /hvac

One Sydney region for every example: **the Hills District, Castle Hill** (replaces Mernda and Melbourne's north).

- Title: **HVAC & Ducted Air-Con Installer Marketing | GrowVera** (51 chars)
- Meta description: "Free Enquiry & Visibility Scorecard for HVAC and ducted air-con installers in Australia. Checks your enquiry path, Google reviews and AI answers." (under 160)
- H1: **Ducted air-con enquiries going cold before you quote?**
- Checks: 1 "Can a household in Castle Hill ask for a ducted quote from a phone without hunting for the link?"; 2 "Your rating and review count lined up against up to three HVAC installers in the Hills District."; 3 "Who an AI assistant names when asked who installs ducted air-con around Castle Hill, and whether you are one."
- Shift mock: query "zoned ducted air conditioning castle hill"; answer question "Who installs zoned ducted air conditioning near Castle Hill?"
- FAQ "agency": "Partly. SEO aims at search results. We check what an assistant tells a Castle Hill household about ducted installs, and which dealer lists it leans on."
- AI section H2 (`shiftTitle`): **Ask an AI assistant who installs ducted air-con, and it names a few businesses.**
- "Fewer names" contradiction: fixed by the shared side note above (the old line said "the same fictional businesses, fewer names", but the answer names as many as the visible list and one the list didn't show).
- Dated section title **NSW air conditioner discounts to June 2027**, intro: "Households comparing ducted quotes ask whether a discount applies to them. Your site can answer that before they ring someone else."
  - Now to 30 June 2027: "In eligible NSW postcodes, a larger air conditioner discount runs until June 2027 or until funding runs out. Installs must be finished by 30 June 2027."
  - No set end date: "Outside those postcodes, the NSW Energy Savings Scheme discount on efficient air conditioners has no closing date as of December 2026."
  - How it is paid: "The discount comes off the installer's quote through an Accredited Certificate Provider. The household signs a nomination form before the install."
  - Footnote: "Checked 12 December 2026. Sources:" Energy NSW air conditioner discount (https://www.energy.nsw.gov.au/aircon-discount), Energy NSW air conditioner upgrade incentive (https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/air-conditioner-upgrade-incentive).
  - Not claimed: that ducted systems qualify (no official page confirms it).
- Extra FAQ: **"Should my site mention the NSW air-con discount?"** a: "If you install in NSW and use an Accredited Certificate Provider, yes, in plain words with the end date. We only write what you confirm is true for your business."

## /how-we-check

- Title: **Free Enquiry Scorecard for Solar & HVAC Installers** (layout template adds "| GrowVera")
- Meta description: "How the free installer Scorecard works: two checks plus a bonus AI check on your enquiry path, Google reviews and AI answers, with a worked example."
- H1: **How the free installer Scorecard works**
- Lead first sentence: "Two checks plus a bonus AI check: your website's enquiry path on a phone, your Google reviews next to nearby installers, and whether AI assistants name you." Then the existing who-does-it sentence and "Paid work is optional..." unchanged.
- "The three checks" H2 becomes **Two checks plus a bonus AI check**.
- Founder: `<FounderNote />` at the end of MethodHero's left column.
- Nav label stays "How it works"; breadcrumb "How it works".

## /seo-vs-ai-search

- Title: **Get Named in AI Answers: SEO vs AI Search for Installers** (title is a topic label; no promise. Flagged for Basem.)
- Meta description: "How homeowners pick a solar or HVAC installer across search results, Google reviews and AI answers, with the latest local AI citation data."
- H1 unchanged.
- Byline under the lead: "By Basem, founder of GrowVera · Updated 12 December 2026"
- Article JSON-LD: author Person (name "Basem", jobTitle "Founder", worksFor the Organization @id), datePublished "2026-12-12", dateModified "2026-12-12".
- Section "AI assistant answers", add: "A BrightLocal study of about 200,000 local AI searches in the US, published 13 November 2026, found business websites made up 42% of the sources AI assistants cited, and Google Business Profiles about 28.5%. It is a US study with no industry breakdown, so read it as a direction, not an Australian number." Link: https://www.brightlocal.com/research/local-ai-visibility-study/
- New section id `search-console-ai`, title **Search Console now shows AI clicks**: "If you use Google Search Console, its generative AI report has shown clicks and click-through rate since 1 December 2026, not only impressions. Since 9 December the same numbers are in the Search Console API. AI Overviews and AI Mode are counted together, and there is no position or query data yet." Source: Search Engine Roundtable (from `docs/research/2026-12-ws1-ai-mode-local.md`).
- Merge: "SEO, AEO and GEO in plain words" and "How they work together" become one section, **How the three fit together**: "SEO helps your pages rank in a list of results. AEO and GEO aim at the short answers AI assistants write. They rest on the same public facts: your website, your Google Business Profile and your reviews. Search gives the list, reviews help a homeowner choose from it, and AI answers add a short summary on top. No single switch controls any of them." Then the existing Scorecard sentence and the trade links.
- CTA: RunCheck href `/audit#check`.
- Visible breadcrumbs: Home › SEO vs AI search.

## README.md and AGENTS.md intro

- AGENTS.md line 3: "Enquiry leaks for Australian solar, battery and ducted-HVAC installers: a free Scorecard of what homeowners see (website enquiry path, Google reviews, and a bonus AI check), then paid fixes. The site is growvera.com.au. ICP: `ops/icp.md`. A Grokbot bot team runs the business, with charters in `ops/`."
- README: same positioning as its first paragraph.

## Checklist

- Facts ✓ (prices untouched; dates from official sources, "subject to regulations" where not yet law)
- Proof ✓ (no testimonials, counts or results; BrightLocal labelled US; fictional examples captioned)
- Spam Act: n/a (no email copy in WS1)
- Humanized ✓ (by hand; humanizer skill not installed)
- Claims gate ✓ (run per string in S9 to S12 "Done when")
