# Keyword map, 15 Dec 2026

Source: teardown section 3 and section 10 item 7, and `docs/research/claude-seo/strategy.md`.

## Read this first

- **Every keyword below is unverified.** There is no Australian volume data. Search Console is not set up, Keyword Planner has not been run, and the site runs no analytics (strategy section 0, P1, P4). The terms come from installer search language, the seed list in `ops/vps/serpbear/keywords.csv`, and the guide clusters in the WS5 notes. No volume, difficulty or ranking is claimed or implied.
- Intent labels are reasoned, not measured: **hire** (an installer looking for help), **problem** (an installer with a question), **navigational** (looking for GrowVera or its terms).
- Titles: the "full title" is what appears in a result, including the ` | GrowVera` suffix. Limit 60 characters. Descriptions: limit 155 characters.
- Rules that bind every change: no H1 change over about 50% of its words; no named competitor and no comparison page (strategy section 5); no suburb or city pages (section 6); every string passes `src/lib/claims.ts`. A title or description change is a drift WARNING (strategy section 8), so record it in the PR and re-baseline after deploy.
- No H1 changes are recommended in this document.
- Where a rewrite was applied in this branch it says **Applied**. Where the file belongs to another agent or to a registry file outside this task, it says **For the page owner**.

## Money pages

### `/` Home
- Current title: Solar & HVAC Installer Marketing: Free Scorecard | GrowVera (59)
- Current description: `SITE.description`, 139 characters: "Free Scorecard for Australian Solar & Battery and HVAC installers: your enquiry path, Google reviews and AI answers as homeowners see them." (with the paid audit price added only while it is on sale)
- Current H1: Solar & HVAC installers: stop paying for leads that never call back
- Primary (unverified): solar installer marketing
- Secondary (unverified): HVAC installer marketing; solar installer leads; website enquiry check for installers
- Intent: hire
- Recommended title: keep. It carries the primary and the offer, at 59.
- Recommended description: keep. `SITE.description` is a protected value and is already inside 155.
- Status: no change.

### `/audit`
- Current title: Free Website Check for Solar & HVAC Installers | GrowVera (57)
- Current description: Request a free website check for solar, battery and HVAC installers: your enquiry path, Google reviews next to nearby installers and AI assistant answers. (154)
- Current H1: Get your free Scorecard
- Primary (unverified): free website check for solar installers
- Secondary (unverified): installer website audit; Google reviews check for installers; AI visibility check for installers
- Intent: hire, ready to act
- Recommended title: keep.
- Recommended description: keep (inside the limit; a shorter form "…and AI answers." is 144 if the owner wants headroom).
- Status: no change. For the page owner: nothing needed.

### `/pricing`
- Current title: Pricing for Solar & HVAC Installer Marketing | GrowVera (55)
- Current description: Solar and HVAC installer marketing prices in Australian dollars: free Scorecard, one-off Enquiry Fix and two monthly plans. No lock-in after month 3. (149)
- Current H1: Leads going quiet? See what it costs to fix.
- Primary (unverified): solar installer marketing pricing
- Secondary (unverified): installer marketing cost Australia; HVAC installer marketing agency cost; solar lead generation pricing
- Intent: hire, comparing cost
- Recommended title: keep.
- Recommended description: "Solar and HVAC installer marketing prices in AUD, no GST added: free Scorecard, one-off Enquiry Fix and two monthly plans. No lock-in after month 3." (148). The GST point is what a buyer checks first, and the page already states it.
- Status: **Applied** (description only, `src/app/pricing/page.tsx`). Prices stay in the visible page and in `plans.ts`; none is hard-coded in the description.

### `/solar-and-battery`
- Current title: Solar Installer Leads and Battery Quotes | GrowVera (51)
- Current description: Solar installer leads in Australia: a free Enquiry & Visibility Scorecard checks your quote path, Google reviews and AI answers about batteries. (144)
- Current H1: Solar installer leads: three quotes, and the clearest reply often wins
- Primary (unverified): solar installer marketing
- Secondary (unverified): solar installer leads; solar lead generation; battery quote follow-up
- Intent: hire
- Recommended title: Solar & Battery Installer Marketing, Australia | GrowVera (57). It moves the hire-intent term that the strategy ranks first into the title. The H1 keeps "solar installer leads".
- Recommended description: Solar installer marketing in Australia: a free Scorecard checks your quote path, Google reviews and what AI assistants say about home batteries. (144)
- Status: **For the page owner** (`src/lib/landing/industries.ts`). Check `landing-check` similarity against `/hvac` after the edit.

### `/hvac`
- Current title: Ducted Air Conditioning Leads for HVAC Installers | GrowVera (60)
- Current description: Ducted air conditioning leads for HVAC installers in Australia. A free Enquiry & Visibility Scorecard checks your enquiry path, reviews and AI answers. (149)
- Current H1: Ducted air conditioning leads: the first clear quote back often wins
- Primary (unverified): ducted air conditioning leads
- Secondary (unverified): ducted air-con installer marketing; HVAC installer marketing; ducted air conditioning enquiries
- Intent: hire
- Recommended title: keep (60, at the limit).
- Recommended description: keep. Optional shorter form: Ducted air conditioning leads for HVAC installers in Australia. A free Scorecard checks your enquiry path, Google reviews and AI answers. (137)
- Status: no change needed.

## Trust pages

### `/how-we-check`
- Current title: What the Installer Scorecard Checks | GrowVera (46)
- Current description: Exactly what the free installer Scorecard checks on your enquiry path, Google reviews and AI answers, how each check is done, and what it leaves out. (149)
- Current H1: What the installer Scorecard checks, and what it does not
- Primary (unverified): installer website audit
- Secondary (unverified): what an installer Scorecard checks; Google review check for installers; AI answer check for installers
- Intent: problem, evaluating the method
- Recommendation: keep both. They state the page's job plainly.

### `/about`
- Current title: About Basem, Founder | GrowVera (31)
- Current description: Meet Basem, the Sydney founder of GrowVera. Why he checks what homeowners see when they look up a solar, battery or HVAC installer, and how he works. (149)
- Current H1: Meet Basem, the founder behind GrowVera
- Primary (unverified): GrowVera (brand and founder lookups)
- Secondary (unverified): GrowVera founder; Basem GrowVera; solar installer marketing Sydney
- Intent: navigational, trust check
- Recommendation: keep both. Description is 153, inside the limit.

### `/privacy`, `/terms`, `/disclaimer`
- Titles: Privacy Policy | GrowVera; Terms of Service | GrowVera; Disclaimer | GrowVera.
- Descriptions: as in the files (all under 155).
- H1: Privacy Policy; Terms of Service; Disclaimer.
- Keywords: none. Navigational and legal. Do not target keywords.
- Recommendation: keep.

## Guides

Titles and descriptions for these five pages live in `src/app/research/_guide/registry.ts` (title) and each `src/app/<guide>/content.ts` (description and H1). Neither is a file this task owns, so every recommendation below is **For the page owner**.

### `/battery-rebate-2027-installers`
- Current title: Battery Rebate Changes 2027 for Installers | GrowVera (53)
- Current description: The 2027 Cheaper Home Batteries step-downs for installers: the 1 January, 1 March and 1 April changes, the dates that count, and worked STC examples. (149)
- Current H1: Battery rebate changes in 2027: what installers need to know
- Primary (unverified): battery rebate 2027 installers
- Secondary (unverified): Cheaper Home Batteries step-down 2027; battery STC changes 1 January 2027; battery rebate quotes in the pipeline
- Intent: problem, dated information
- Recommendation: keep both. They already lead with the primary.

### `/missed-calls`
- Current title: Missed-Call Text-Back for Installers | GrowVera (47)
- Current description: Missed-call text-back for solar, battery and HVAC installers: how it works, DIY set-ups, own versus rent compared, what to ask before renting, and the Spam Act points. (167, over the limit)
- Current H1: Missed-call text-back for installers: own it or rent it
- Primary (unverified): missed-call text-back for tradies
- Secondary (unverified): missed call text back Australia; missed call text back Spam Act; text-back for HVAC installers
- Intent: problem, with some hire intent
- Recommended title: Missed-Call Text-Back for Tradies and Installers | GrowVera (59)
- Recommended description: Missed-call text-back for solar, battery and HVAC installers: how it works, own or rent, what to ask first, and the Spam Act points. (145)
- Note: keep the hyphenated "missed-call". The plural noun phrase trips the claims gate.

### `/leads-going-cold`
- Current title: Why Solar and HVAC Leads Go Cold | GrowVera (43)
- Current description: A follow-up plan for solar, battery and HVAC quotes that go quiet: timing, call and text templates, a tracker sheet, and the Spam Act rules for follow-up messages. (163, over the limit)
- Current H1: Why solar and HVAC leads go cold, and a follow-up that stays within the rules
- Primary (unverified): solar quote follow up
- Secondary (unverified): how to follow up a solar quote; HVAC quote follow up; solar leads going cold
- Intent: problem
- Recommended title: Solar Quote Follow-Up: Why Leads Go Cold | GrowVera (51)
- Recommended description: How to follow up a solar or HVAC quote that goes quiet: timing, call and text templates, a tracker sheet and the Spam Act rules for follow-up. (142)

### `/google-reviews-for-installers`
- Current title: Google Reviews for Installers: How to Ask | GrowVera (52)
- Current description: How solar, battery and HVAC installers can ask every customer for a Google review: when to ask, text templates, replies, and Google's rules on incentives. (154)
- Current H1: Google reviews for installers: how to ask, within the rules
- Primary (unverified): Google reviews for solar installers
- Secondary (unverified): how to ask for Google reviews; Google review request text; Google review rules incentives
- Intent: problem
- Recommendation: keep both.

### `/shared-vs-exclusive-solar-leads`
- Current title: Shared vs Exclusive Solar Leads for Installers | GrowVera (57)
- Current description: Shared vs exclusive solar leads for Australian installers: compare by cost per job won, track every source, and know what to ask a lead seller. (143)
- Current H1: Shared or exclusive solar leads: work it out by cost per job won
- Primary (unverified): shared vs exclusive solar leads
- Secondary (unverified): buy solar leads Australia; exclusive solar leads; cost per job won solar
- Intent: problem, evaluating a lead source
- Recommendation: keep both. Category level only; name no provider (strategy section 5).

### `/seo-vs-ai-search`
- Current title: SEO vs AI Search for Solar and HVAC Installers | GrowVera (57)
- Current description: How homeowners choose a solar or HVAC installer: search results, Google reviews and AI answers, and what each needs from your business. (139)
- Current H1: SEO vs AI search: how homeowners now find an installer
- Primary (unverified): SEO vs AI search for installers
- Secondary (unverified): how homeowners find a solar installer; AI search for solar installers; Google AI answers installers
- Intent: problem
- Recommendation: keep both.

## Not indexed

`/book` (noindex), `/report/*`, `/demo/*`, `/buy/*`, `/admin*`, `/unsubscribe`, `/audit/received`, `/research/[slug]` (noindex until a real study is approved). No keywords are assigned.

## Next step

Run the demand pass (strategy P4) before spending more effort on any row. Until then, the rewrites above are low-risk wording choices, not demand-led bets.
