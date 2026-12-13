# WS1 SEO and copy sweep: brief for the builders

Date: 13 Dec 2026. Branch `claude/ws1-website`. Written for Haiku builders. Read the top sections once, then do only your step.

## 0. Method and limits

- Reviewed every in-scope page against the copywriting, copy-editing, ai-seo, schema and site-architecture skills (reference only), plus `ops/icp.md`, `plans/2027-launch/ws1-copy.md`, and `docs/research/2026-12-ws1-*.md`.
- Keyword work is judgement from the research files and two web searches (AU solar lead pages, Sydney ducted air-con quote pages). **I have no search-volume data.** Do not write "high volume" or "popular" anywhere. Check Search Console after launch and revise.
- The copy is already mostly clean: no em dashes, no exclamation marks, few AI tells. The `ws1-copy.md` pass was applied. So the job is targeted: fix what is wrong, leave what works (copywriting "leave-it-alone test": revert any change you cannot give a reason for).
- Voice: plain Australian English, a peer talking to a busy trade owner, short sentences, active voice, no hype. Spelling: enquiry, optimise, organisation, licence (noun), colour.
- ICP to keep in mind (`ops/icp.md`): solar, battery and ducted-HVAC installers, Sydney growth corridors (Penrith, Blacktown, Campbelltown, The Hills, Liverpool, Fairfield, Central Coast, Illawarra), own website, 15 to 120 Google reviews. Examples on pages use Penrith (solar) and Castle Hill (HVAC). Keep that.

## 1. Site-wide rules (every builder, every string)

1. Pass `src/lib/claims.ts`. Banned: any "minute(s)"; "within N hours/days/business days"; the word "guarantee" (except the approved sentences and "no guarantee" style negatives); refund or money-back wording (only the approved sentences and plan-matrix phrases); "doubl*"; "fix sprint"; "make it good"; engine names (ChatGPT, Gemini, Grok, Perplexity, Claude, Copilot etc.; say "AI assistants"); "Google's AI"; "every major assistant"; loss or causal lines ("you're losing jobs", "costing you", "missed calls" plural as a noun phrase for lost work, "going to your competitors", "wasting leads"); urgency ("act now", "limited time", "don't miss out", "last chance", "offer ends"); rival-named-as-better; the surname (first name "Basem" only).
2. No invented proof. No testimonials, client logos, client counts, install counts, revenue, review scores, rankings, case studies, "trusted by", "years of experience", `\b\d+\+`. Figures on `/`, `/audit`, `/book`, `/pricing` must come from `PUBLIC_STATS` (A$60 SolarQuotes figure with its source link and date), plan prices, or the calculator defaults (`scripts/pricing-check.ts` figure gate). Any new `A$` or `%` figure on those pages fails the check.
3. No outcome promise: never say Scorecard or fixes will get more enquiries, installs, rankings or an AI mention. Use "shows", "checks", "records", "what to fix first".
4. No timing promise. The only turnaround sentence is `SCORECARD_TURNAROUND_LINE`, and only through `scorecardTurnaroundLine()` once `SCORECARD_TURNAROUND_CONFIRMED` is true. Say "No fixed time" when asked.
5. Contact is `help@growvera.com.au` and the booking page `/book` (label "Talk to Basem"). No phone number. No street address. Sydney may be named as where GrowVera is based (llms.txt already does), not as an address.
6. Basem facts: only what is in `src/content/proof.ts`, `src/components/FounderNote.tsx` or text the owner supplied. Never add credentials ("licensed", "certified", "expert") that nobody supplied. Mark anything unverifiable `[CONFIRM WITH BASEM]` in your report, not in the page.
7. Never name a rival or compare GrowVera to a named agency. Never use Review, AggregateRating, reviewRating or ratingValue in schema. Never put a street address in schema.
8. Keep these gotchas out of every page (link-check purge list, case-sensitive): "Solar and battery" with a capital S (write "Solar & Battery"), "Solar + battery", "plumber", "clinic", "salon", "Sole trader", "Online only", "Example only", "made-up data", "AI Visibility Check", "no bots", "Full AI Visibility Audit", "A$537", "Contact us". On `/`, `/audit`, `/pricing` also avoid: WordPress, schema snippets, email support, listings clean-up, pieces a month, readiness scan, monthly call, implement the fixes, content plan, Q&A pack, available now, coming soon, "salary", "Managed", capitalised "Monitor" and "Build".
9. Style: no em dashes, no exclamation marks, no "not X, it's Y" contrast reveals, no "No X, no Y, no Z" negation lists (one honest "No logins" is fine), no "The result?" self-answers, no stock openers ("In today's...", "Whether you're...", "Unlock", "seamless", "robust"). One fragment and one three-item list per section at most. Avoid wisdom-shaped lines ("Trust is won or lost in the answer"). Jargon replacements: "structured data" becomes "details Google can read"; "above the fold" becomes "at the top of the page"; "enquiry path" is our own term and stays, but define it once per page ("how a homeowner gets from your site to a quote request").
10. Answer blocks (ai-seo): 40 to 60 words, self-contained, answer first, mention GrowVera, Sydney or the trade where natural. Question-shaped H2s where natural.
11. Do not change any string in a page's LOCKED list. Do not touch test scripts. If a rewrite needs a locked string changed, stop and report it.
12. After editing: run `npm run typecheck` and `npm run seo:check` (static, no server). If a server is available, also `npx tsx scripts/seo-html-check.mjs <base>` and `node scripts/link-check.mjs <base>`. Guide `content.ts` files are `.ts`, so `claims-check` does not scan them: run the one-liner in section 7 yourself.
13. Do not commit. Do not edit files outside your step. Report uncertainties.

## 2. Keyword map and cannibalisation (no volume data)

Wording notes (AU): "enquiries" not "inquiries"; "ducted air conditioning" or "ducted aircon" is how homeowners search, "HVAC" is how the trade and our ICP write it, so use both ("HVAC and ducted air conditioning installers"); "battery rebate" and "Cheaper Home Batteries" for the federal program; "quote follow-up" not "lead nurturing"; "Google reviews" not "reputation management"; "installer" not "provider".

| Page | Owns (primary) | Secondary (supporting, not owned) | Intent |
|---|---|---|---|
| `/` | marketing for solar and HVAC installers | installer leads that do not turn into jobs; free installer Scorecard (supporting, `/audit` owns it) | Commercial, installers |
| `/audit` | free installer Scorecard | free website check for solar installers; Google review check for installers; free Scorecard form | Transactional |
| `/how-we-check` | how the installer Scorecard works | what does the Scorecard check; installer website enquiry check; worked example | Informational (method) |
| `/about` | GrowVera founder Basem | who runs GrowVera; installer Scorecard Sydney | Navigational, trust |
| `/pricing` | installer marketing pricing Australia | how much does installer marketing cost; Enquiry Fix price; monthly plan minimum term | Commercial |
| `/solar-and-battery` | solar installer marketing | Solar & Battery installer marketing Australia; solar installer Google reviews; battery quote enquiries Penrith | Commercial |
| `/hvac` | ducted air conditioning installer marketing | HVAC installer marketing Australia; ducted aircon installer leads Castle Hill; HVAC installer Google reviews | Commercial |
| `/seo-vs-ai-search` | SEO vs AI search for installers | AEO for local businesses in Australia; how homeowners choose a solar installer; AI answers local installers | Informational |
| `/battery-rebate-2027-installers` | battery rebate changes 2027 for installers | Cheaper Home Batteries 1 January 2027; STC factor 5.7; battery discount installation date | Informational, fresh |
| `/google-reviews-for-installers` | how installers ask for Google reviews | Google review gating policy; review request text template; ACCC online reviews | Informational |
| `/leads-going-cold` | follow up solar and HVAC quotes | solar quote follow-up template; why quotes go quiet; Spam Act follow-up texts | Informational |
| `/missed-calls` | missed-call text-back for installers | missed call text back Australia; own vs rent a text-back tool; Spam Act text-back | Informational |
| `/shared-vs-exclusive-solar-leads` | shared vs exclusive solar leads | cost per job won; solar leads cost Australia; questions to ask a lead seller | Informational |
| `/book` | none (noindex) | none | Conversion only |

Cannibalisation fixes and boundaries:

1. **`/audit` vs `/how-we-check` titles are near-duplicates** today ("Free Scorecard for Solar & HVAC Installers" vs "Free Enquiry Scorecard for Solar & HVAC Installers", 61 chars). Fix: `/audit` keeps its title (it owns "free Scorecard"); `/how-we-check` becomes "How the Free Installer Scorecard Works".
2. **Home vs industry pages** both say "installer marketing". Home stays the umbrella ("Solar & HVAC"); industry pages stay trade-qualified. Do not add "Solar & HVAC" to an industry title.
3. **`/how-we-check` vs `/seo-vs-ai-search`**: the first explains our method and the sample; the second explains SEO, AEO and GEO as ideas. Each links to the other once, with the other's keyword as link text, and does not re-explain it.
4. **Industry dated sections vs `/battery-rebate-2027-installers`**: the industry page keeps its three-date summary and links to the guide. The guide owns the detail (STC numbers, worked examples). Do not copy guide numbers into the industry page.
5. **Industry H1 "leads going cold before you quote?" vs `/leads-going-cold`**: the H1 stays (it works, and lead-voice is right). Do not use "going cold" in industry titles, metas or H2s. The guide owns the phrase in title and meta.
6. **`/missed-calls`, `/google-reviews-for-installers`, `/shared-vs-exclusive-solar-leads`**: home, pricing and industry pages may mention these ideas as product or plan features only. Link to the guide for the explanation; do not explain it again.
7. **`/pricing` vs `/book`** repeat the plan cards. `/book` is noindex, so no conflict. Keep plan names identical on both.

## 3. Ordered work list (builder steps)

No two steps touch the same file. Steps A to H can run in parallel. Step I runs last, after `/about` has merged and after Basem decides on guide approval. Files not listed in any step are read-only for everyone: `src/components/home/ui.tsx` (CTA constants are locked), `ScorecardForm.tsx`, `StakeEstimator.tsx`, `src/components/visuals/*`, `src/lib/samplePreview.ts`, `src/lib/sampleCheck.ts`, `src/components/Navbar.tsx`, `src/components/Breadcrumbs.tsx`, `scripts/*`, `public/*` (except step I).

| Step | Pages | Files (only these) |
|---|---|---|
| A | `/` | `src/components/home/HomeView.tsx`, `src/components/home/sections.tsx` |
| B | `/how-we-check` | `src/app/how-we-check/page.tsx`, `src/components/howWeCheck/*.tsx`, `src/lib/freeCheck.ts` |
| C | `/audit` | `src/app/audit/page.tsx` |
| D | `/seo-vs-ai-search` | `src/app/seo-vs-ai-search/page.tsx` |
| E | `/hvac`, `/solar-and-battery` | `src/lib/landing/industries.ts`, `src/lib/landing/schema.ts`, `src/components/landing/IndustryView.tsx` (the two `page.tsx` files need no change) |
| F | `/pricing` | `src/app/pricing/page.tsx`, `src/lib/plans.ts`, `src/components/PlanCards.tsx` |
| G | `/book` | `src/app/book/page.tsx`, `src/components/book/*.tsx` |
| H1 | five guides, shared | `src/app/research/_guide/registry.ts`, `Guide.tsx`, `meta.ts` |
| H2 | five guides, content | `src/app/{battery-rebate-2027-installers,google-reviews-for-installers,leads-going-cold,missed-calls,shared-vs-exclusive-solar-leads}/content.ts` |
| H3 | `/about` | `src/app/about/page.tsx` (after the parallel build lands; if it has not landed, wait) |
| I (last) | site-wide | `src/lib/site.ts` (lastmod bumps and Organization properties only), `src/components/Footer.tsx`, `src/components/FounderNote.tsx`, `public/llms.txt` |

Step I details: bump `ROUTE_LASTMOD` to today's date (not a future date; `seo-check` fails on future) only for indexable routes whose visible copy changed; add the guide links to the footer only when Basem has approved the guides (see "Owner decisions" below); add a text link from `FounderNote` to `/about` (optional `href` prop, default none, so `/about` itself does not link to itself); update `llms.txt` page descriptions to match the new titles, and fix its Scorecard line to say that with consent one test enquiry is timed (it currently says the Scorecard does not time replies; see problem 4 below). Do not flip `approved: true` in `GUIDE_ROUTES`: that is Basem's decision.

Owner decisions that block or shape work (report, do not decide):
- Guide approval (`GUIDE_ROUTES`, four guides are noindex drafts). Until approved they should not be linked from the nav or footer; linking from body copy of indexable pages is fine for users but passes no index value.
- Home H1 wording ("never call back"); see page A.
- The /about and home-teaser personal facts (450 clients, 60 to 80 questions a week, Macquarie degree, automation work for a charity, Arabic): confirm Basem supplied each in writing.

## 4. Page sections

### A. `/` Home

1. **Source files:** `src/components/home/HomeView.tsx` (all copy and `HOME_FAQS`), `src/components/home/sections.tsx` (four steps, shared with industry pages), `src/lib/site.ts` (title default and `siteDescription()`; step I), `src/lib/publicStats.ts` (read-only).
2. **Keywords:** primary "marketing for solar and HVAC installers"; secondary "installer leads that do not turn into jobs", "free installer Scorecard" (supporting). Intent: commercial, a busy installer who buys leads.
3. **Title/meta:** title is the layout default "Solar & HVAC Installer Marketing: Free Scorecard | GrowVera" (59 chars). Fits. Meta (139 chars) fits. Leave both. H1 guidance: one H1, names the reader (solar and HVAC installers), names the problem in the reader's words, no promise. Current H1 is "Solar & HVAC installers: stop paying for leads that never call back".
4. **Copy problems:**
   - H1 "stop paying for leads that never call back": research (`ws1-installer-voice.md`) found no installer using "never call back"; "ready to install", "leads that never turn into jobs" and "cost per job won" are the real phrases. Also ambiguous: the installer calls the lead, not the reverse. The owner chose this H1, so **keep it unless Basem overrides**, and list the two research alternatives in your report. Do not change it yourself.
   - Line under H1: "Paying for leads that never call you back?" repeats the H1 almost word for word. Replace with a different, specific line, e.g. "Homeowners compare three installers and reply to one. Find out what they see when they look you up." (no number claim).
   - Founder teaser (new, from the parallel build): "Basem learned what a clear answer is worth." is a wisdom-shaped line. "looked after 450 clients ... answered 60 to 80 of their questions a week" is a client count and a weekly figure with no source in the repo. Shorten the teaser to one plain paragraph with no numbers, e.g. "Basem runs GrowVera and reads every Scorecard before it is emailed. Before this he spent years answering client questions at a Sydney financial advice practice." Keep the "Read Basem's story" link. Facts stay on `/about` (and only if confirmed).
   - FAQ answers are terse to the point of being unquotable by an answer engine: "No.", "Basem does.", "That is for the call." Questions are locked; answers are not. Make each a self-contained sentence. See rewrites below.
   - **Contradiction:** FAQ "Does the Scorecard check how fast I reply to leads?" answers "No. That is for the call." but `FREE_CHECK_METHOD` and the pricing notes say that with consent the Scorecard times one test enquiry. Rewrite: "Not by default. If you tick the box on the form, we send one test enquiry and note how long the reply takes. Otherwise it is a topic for the call." (no banned words; "how long ... takes" is not a timing promise).
   - FAQ 1 ok but mode-dependent; keep both branches.
   - Section H2s "Questions" and "Why leads go quiet" eyebrow: change H2 "Questions" to "Questions installers ask before requesting a Scorecard".
   - "What do cold leads cost you?" (calculator H2): passes the claims regex ("cost you" not "costing you") but reads as a loss claim. Reword to "What do cold leads cost, on your numbers?" The intro "Nothing you type is sent anywhere" stays.
   - Closing band "See what homeowners see when they look you up." ("see ... see") is fine; leave.
5. **AI-SEO:** add a quotable answer block (40 to 60 words) under the hero or in "What homeowners check" section, visible text, e.g. H2 "What is the free Scorecard?" + "GrowVera is a Sydney-based service for solar, battery and ducted air conditioning installers. The free Scorecard checks what a homeowner sees when they look you up: your website enquiry path on a phone, your Google reviews next to nearby installers, and whether AI assistants name you. Basem reads every Scorecard before it is emailed." (about 56 words; check the count). Make "What homeowners check" and the FAQ H2 question-shaped. Entity clarity: first mention of GrowVera should say Sydney and the three trades.
6. **Internal links to add:** from the answer block to `/how-we-check` (already linked in the steps section, keep that link where it is: the test needs it between `id="how-it-works"` and `id="faq"`); from the FAQ about timing to `/pricing`? No. Add: "Solar & Battery installers" and "HVAC installers" links to `/solar-and-battery` and `/hvac` in the "What homeowners check" section (footer-only today); a "Read the guides" link only after guide approval (step I). Founder teaser links to `/about` (exists). **Schema:** none to add. Home must keep exactly two JSON-LD blocks (the layout graph, then the FAQPage) and the layout graph types must stay Organization, Service, WebSite. Organization improvements go in step I (`sameAs`, `founder`).
7. **LOCKED (home):**
   - The six FAQ questions, exactly and in this order: "How long does the free Scorecard take?", "Does the Scorecard check how fast I reply to leads?", "Do I need to give you website or Google logins?", "Can you promise more installs or a #1 ranking?", "Who actually does the work?", "Is there a long-term lock-in?" (FAQPage JSON-LD is built from `HOME_FAQS`; keep that wiring).
   - `id="check"` form, `id="hero"`, `id="how-it-works"` (with `href="/how-we-check"` inside it), `id="faq"`, `id="calculator"`; `href="/book"` present; exactly one `<h1>`; one `<main>`.
   - "Prices are in Australian dollars with no GST added." (from `GST_LINE` in the steps section) and the prices A$990, A$1,350, A$2,450 on the page.
   - The A$60 stat with its source link, date and the `PUBLIC_STATS_NOTE`-style attribution via `StatFigure`; four sample captions (`data-sample-label`, `SAMPLE_CAPTION` once per mock). No "Example only".
   - No "refund" anywhere on home (even in approved sentences). No A$ or % figure that is not sourced.
   - Nav button text "Get my free Scorecard"; `CTA.hero` stays "Get my free Scorecard".
   - Footer strings are not yours, but never remove the `/how-we-check` and `/pricing` links.

   FAQ answer rewrites (direction, adapt to mode): logins: "No. The Scorecard uses public information: your website, your Google listing and what AI assistants say about your area." Promise: "No. Nobody can honestly promise a position or more installs. The Scorecard shows what homeowners see today and what to fix first." Who: "Basem does. He reads every Scorecard before it is emailed, and he takes the call if you book one." Lock-in: keep as is (already complete).

### B. `/how-we-check`

1. **Source files:** `src/app/how-we-check/page.tsx` (metadata, JSON-LD), `src/components/howWeCheck/{MethodHero,ThreeChecks,MethodSteps,SampleReport,Limits,CheckCta}.tsx`, `src/lib/freeCheck.ts` (`FREE_CHECK_METHOD`, shared with `/audit`).
2. **Keywords:** primary "how the installer Scorecard works"; secondary "what does the Scorecard check", "installer website enquiry check", "Scorecard worked example". Intent: informational, evaluating before submitting.
3. **Title/meta:** current title "Free Enquiry Scorecard for Solar & HVAC Installers | GrowVera" is 61 chars (over) and near-duplicates `/audit`. **Change** to "How the Free Installer Scorecard Works" (49 with brand). Current meta (148 chars) fits and matches; leave. H1 "How the free installer Scorecard works" fits, leave (it matches the new title).
4. **Copy problems:**
   - `FREE_CHECK_METHOD[0]`: "business details in structured data" is jargon. Rewrite: "... and your business details in a form Google can read." (Also shown on `/audit`; same constant, one edit.) Keep the facts: tap-to-call link, enquiry form, clear way to ask for a quote.
   - `FREE_CHECK_METHOD[3]`: "each marked as do-it-yourself, in the Enquiry Fix or in a monthly plan" is clunky; keep the facts, shorten: "Fixes to look at first. Each is marked as one you can do yourself, one the Enquiry Fix covers, or one for a monthly plan. With your consent, we also time one test enquiry."
   - H2 "Four steps, in order." and "Two checks plus a bonus AI check" are fine but not question-shaped. Change to "What happens after I ask for a Scorecard?" and "What does the Scorecard check?". Neither is asserted by tests. (The "What is the free Scorecard?" answer block already exists; keep.)
   - MethodHero lead repeats the answer block's content nearly verbatim. Trim the lead to one sentence on what the reader gets, and leave the definition to the answer block.
   - Step 4 text "Both have a 3-month minimum, then run month to month. All prices have no GST added." good, leave.
5. **AI-SEO:** answer block exists and is 61 words, **over 60**: cut a clause, e.g. drop "of how a solar, battery or HVAC installer looks to a homeowner" to "of how your business looks to a homeowner". Entity: name Sydney and "ducted air conditioning" once in the answer or lead. Keep "AI assistants" wording (test requires the phrase).
6. **Links/schema:** add one link to `/seo-vs-ai-search` (in the "AI assistant answers" check text or limits area: "How AI answers differ from search results") and links to `/solar-and-battery` and `/hvac` in the closing band area as text links. Link to `/about` via FounderNote in step I. Schema: keep WebPage, BreadcrumbList, HowTo (HowTo gives no rich result now; harmless). Do not add FAQPage (no visible FAQ). Fix the breadcrumb: visible says "How it works" and JSON-LD says "How it works"; the page is "How we check". Make the visible breadcrumb and JSON-LD say "How the Scorecard works" (same string in both).
7. **LOCKED:** one `<h1>` and one `<main>`; `<div data-sample-check>` containing exactly one caption "Illustrative example using fictional businesses."; sample headings in order: "1. Website enquiry path", "2. Google reviews, next to nearby installers", "3. Bonus: AI assistant answers", "Fixes to look at first (sample)"; `href="/audit#check"`; no `cal.com` link on the page; the H2 "Straight answers before you request one"; bullets "Checked by Basem before it's sent", "No logins needed", "Honest scope, no guarantee of rankings or installs" (in `Limits.tsx`, do not edit that file's strings); closing CTAs text "Get my free Scorecard" and "Talk to Basem"; the phrase "AI assistants" present; no engine names; none of "stores a request", "does not produce a result", "promised turnaround", "Made-up example"; no "data-sample-ribbon". Nav and footer must still link here. Home's steps section links here (not your file).

### C. `/audit`

1. **Source files:** `src/app/audit/page.tsx`; `freeCheck.ts` strings are step B's (read-only here); form copy is `ScorecardForm.tsx` (locked, read-only).
2. **Keywords:** primary "free installer Scorecard"; secondary "free website check for solar installers", "Google review check for installers". Intent: transactional.
3. **Title/meta:** title "Free Scorecard for Solar & HVAC Installers | GrowVera" (53) fits. Meta (151) fits. Leave both. H1 is locked: "Get your free Scorecard".
4. **Copy problems:**
   - No answer block and no explanation of what the reader needs to send. Add a short block under the H1 area: "What do I need to send?" with: business name, trade, suburb, your name and email; no logins; website asked after the request. (Facts from the form labels.)
   - Lead sentence "Homeowners look you up before they call back." is good; keep.
   - "What happens next" step 1 "Your Scorecard arrives by email." conflicts slightly with "no fixed time"; fine, but add "No fixed time." only if the turnaround line is absent. Leave unless trivial.
   - Page has no link to `/how-we-check`, `/solar-and-battery` or `/hvac`. Add them (see links).
5. **AI-SEO:** add the answer block (40 to 60 words, about 43 as drafted): "The free Scorecard is a one-page check of how a solar, battery or HVAC installer looks to a homeowner: the website enquiry path on a phone, Google reviews next to nearby installers, and whether AI assistants name the business. It needs no logins." Add a question-shaped H2 for it ("What is the free Scorecard?"). Keep it distinct from `/how-we-check`'s wording: change one clause so the two blocks are not identical strings.
6. **Links/schema:** add "See how the Scorecard is checked" to `/how-we-check` near the method list; text links to `/solar-and-battery` and `/hvac` ("Scorecard for Solar & Battery installers"). Schema: keep BreadcrumbList; optional WebPage node is not needed. No FAQPage.
7. **LOCKED:** H1 exactly `Get your free Scorecard`; `freeCheckBandLine()` output; every `freeCheckMethod()` item (rendered from the constant, so edit only in step B); "We use your details only to prepare your Scorecard and reply to you. See our " followed by an `<a href="/privacy">Privacy Policy</a>.`; "Paid work only starts after a written scope you agree to."; a link `href="/pricing"` whose text begins "See pricing"; `href="/book"`; `id="check"` form with honeypot `company_url`; no "refund" anywhere, no "Talk to Basem first", no "ACL rights apply", no "Prices have no GST", no planned-only words (section 1 rule 8); one `<h1>`; no sourced-figure failures (do not add any A$ or % figure).

### D. `/seo-vs-ai-search`

1. **Source files:** `src/app/seo-vs-ai-search/page.tsx` (title, meta, `ANSWER`, `SECTIONS`, JSON-LD).
2. **Keywords:** primary "SEO vs AI search for installers"; secondary "AEO for local businesses Australia", "how homeowners choose a solar installer", "AI answers for local installers". Intent: informational.
3. **Title/meta:** current "Get Named in AI Answers: SEO vs AI Search for Installers | GrowVera" is 67 chars (over 60) and "Get Named" reads as an outcome promise that the page itself says nobody can make. **Change** to "SEO vs AI Search for Solar and HVAC Installers" (57 with brand). Meta now 139 chars and says "latest local AI citation data" (jargon). Change to: "How homeowners choose a solar or HVAC installer: search results, Google reviews and AI answers, and what each needs from your business." (135). H1 "How homeowners find an installer: search, reviews and AI answers" does not contain the keyword. Keep the H1 (it reads well) but make the first sentence of the lead say "SEO vs AI search" plainly, e.g. "SEO and AI search are two ways a homeowner finds you, and Google reviews sit between them."
4. **Copy problems:**
   - "Brisbane's south-east" in the AI answers section: wrong city for a Sydney business. Replace with "around Castle Hill".
   - Lead: "If homeowners can't find you in search results, reviews or AI answers, they can call someone they did find." Not banned, but it is the closest thing on the page to a loss claim and it has no source. Replace with a neutral line: "A homeowner may look at search results, then reviews, then ask an AI assistant. Here is what each one needs from you."
   - `ANSWER` (56 words) defines three acronyms in one block; a quote lifted out reads dense. Rewrite as two plain sentences answering "What is the difference between SEO and AI search?" (42 to 56 words).
   - Section titles are labels, not questions: change "Google search results" to "How do homeowners use Google search?", "AI assistant answers" to "What do AI assistants say about local installers?", keep the other three. Update `SECTIONS` titles in step with the headings (same strings; the contents nav reuses them).
   - BrightLocal paragraph: good (labelled US, no industry breakdown). Keep wording; do not turn 42% or 28.5% into an Australian claim.
5. **AI-SEO:** answer block exists (keep, fix as above). Add a small comparison table (3 rows: SEO, AEO, GEO: what it aims at, what it needs from you) in the "How the three fit together" section: tables are extractable. Facts only, no result promises.
6. **Links/schema:** links exist to `/how-we-check`, `/solar-and-battery`, `/hvac`. Add `/audit#check` mention in body (CTA exists at the end), and a link to `/google-reviews-for-installers` in the reviews section once approved (use it now only if you keep the link inside body text; link-check needs HTTP 200, which a noindex guide returns). Schema: Article is correct. Add `author` `@id` so the entity is the same Person as on `/about`: `author: { "@type": "Person", "@id": "https://www.growvera.com.au/about#basem", name: "Basem", jobTitle: "Founder", worksFor: {...} }`. Keep BreadcrumbList. No FAQPage unless a visible FAQ is added.
7. **LOCKED:** nothing is asserted line by line, but: no retired words (`/A\$537\b/`, "Full AI Visibility Audit", "clinic", "salon", "plumb", "sole trader", "not registered for GST"); no engine names; no purge strings (rule 8); the "BrightLocal" sentence's "published 13 November 2026" fact; one `<h1>`; the page must stay in `INDEXABLE_ROUTES`; breadcrumb names "Home" then the page name consistently between visible and JSON-LD; `href="/audit#check"` CTA. Keep the date line "Updated 12 December 2026" in sync with `dateModified` (change both if you change facts, to today's date, 2026-12-13).

### E. `/hvac` and `/solar-and-battery` (one step, one data file)

1. **Source files:** `src/lib/landing/industries.ts` (every string for both pages), `src/lib/landing/schema.ts` (JSON-LD), `src/components/landing/IndustryView.tsx` (shared headings and microcopy). Both `page.tsx` files only call `pageMetadata`; leave them.
2. **Keywords:** `/solar-and-battery`: primary "solar installer marketing"; secondary "Solar & Battery installer marketing Australia", "solar installer Google reviews", "battery quote enquiries Penrith". `/hvac`: primary "ducted air conditioning installer marketing"; secondary "HVAC installer marketing Australia", "ducted aircon installer leads Castle Hill", "HVAC installer Google reviews". Intent: commercial.
3. **Title/meta:** `/solar-and-battery` title "Solar & Battery Installer Marketing in Australia | GrowVera" (59), meta 147: fits, leave. `/hvac` title "HVAC & Ducted Air-Con Installer Marketing | GrowVera" (52), meta 145: fits, leave. (Homeowners write "ducted air conditioning" and "ducted aircon", the trade writes "HVAC", so put "ducted air conditioning" in `sub`, the answer block and one H2 rather than in the locked-length title.) H1s stay: "Solar & Battery leads going cold before you quote?" and "Ducted air-con enquiries going cold before you quote?" (both asserted from the data, and they use the reader's problem).
4. **Copy problems:**
   - Schema `Service.name` is "AI visibility for HVAC installers" / "... Solar & Battery installers". That mismatches the page (the Scorecard checks the enquiry path, reviews and a bonus AI check). Rename `name` to "Free Scorecard for HVAC installers" (use `industry.audience`). **Do not change `serviceType`**: `seo-check` asserts the exact string `AI visibility / answer engine optimisation for ${audience}` and the HTML check needs `serviceType` to include the audience. Also `ProfessionalService.knowsAbout` lists AI terms only; add "Google review checks" and "website enquiry paths".
   - `IndustryView` eyebrow "List or answer" is label-speak; change to "Search list or AI answer" (not asserted). Paragraph "A search shows a list to compare. An AI assistant may name only a few. Nobody can promise yours will be one." is good; keep.
   - HVAC `sub` and Solar `sub` are good (reader-first). Add the word "Sydney" once in each `sub` or first check (e.g. "in Sydney's west"): Sydney is absent from every title and body line except the examples. Keep the existing Penrith and Castle Hill examples.
   - FAQ answers mostly good. The HVAC timing answer "A listing fix can go live the same day." is a timing statement; keep the required "There is no fixed timeframe." and drop the same-day clause: "There is no fixed timeframe. Some fixes show quickly, and directories can take weeks to refresh." Same pattern in the solar timing answer ("straight away"): soften.
   - "Is this different to what my SEO agency does? Partly." answers are fine; keep.
   - The AI `answer.a` blocks (HVAC 52 words, solar 52) are in range. Keep.
   - Add one question-shaped line: the H2 "Questions from {audience}" is fine; rename the checks H2 only if the locked string allows (it does not: see LOCKED).
5. **AI-SEO:** answer blocks present. Entity: ensure the first paragraph (`sub`) says "GrowVera" or is followed by one sentence naming GrowVera and Sydney; the page never says who GrowVera is except the eyebrow and footer. Add to `sub` or answer: "GrowVera is a Sydney service that checks ...".
6. **Links/schema:** both pages already link to each other, `/how-we-check`, `/seo-vs-ai-search`; solar links to `/battery-rebate-2027-installers`. Add: HVAC dated section link to `/battery-rebate-2027-installers`? No (it is a solar topic) but the guide has an NSW air conditioner section: add `dated.link` on HVAC pointing to it with label "NSW air conditioner discounts and the 2027 battery changes: the installer guide" only once that guide is approved; until then leave it off. Add a link from both pages to `/leads-going-cold` (solar: "why quotes go quiet and how to follow up") and `/google-reviews-for-installers` once approved. Schema types must stay exactly `Organization, ProfessionalService, Service, BreadcrumbList, FAQPage` in that order; FAQPage must mirror the visible FAQ word for word; breadcrumb names exactly "Home" and `industry.name`.
7. **LOCKED (data asserted by tests, so edits must stay consistent):** `title` ends "| GrowVera", 60 chars target (warn above 60, fail above 70), `metaDescription` at most 160 (target 155) and contains "free Enquiry & Visibility Scorecard" (case-insensitive) and an industry word; exactly 3 checks; 6 to 8 FAQs with unique answers, including "Can you promise my {noun} will be recommended?" with an answer starting "No" and the "How long does it take to see a change?" FAQ whose answer contains "no fixed/set/promised timeframe"; `answer.a` 40 to 60 words; render strings `Built for {audience}`, "Get your free Scorecard for your {noun}", "What homeowners check before they call you back" (in `IndustryView`), the three check titles, every FAQ question, the mock business names from `FICTIONAL_BUSINESSES` only (no new names, no real brands); 3 sample captions per page; `related` slugs each link once (`data-related-industry`); footer must link both pages; hero form `id="hero-check"` posting to `/api/lead`; `id="check"`. Similarity: the industry-specific text (`sub`, `shiftTitle`, checks, FAQ answers) of the two pages must stay under 0.4 Jaccard; do not paste shared phrasing into both. Banned retired words apply: "clinic", "salon", "plumb", "sole trader". No claim of popularity, testimonials, counts or "years of experience" in the data.

### F. `/pricing`

1. **Source files:** `src/app/pricing/page.tsx` (hero lead, section headings), `src/lib/plans.ts` (`PRICING_TITLE`, `PRICING_DESCRIPTION`, plan text, `PRICING_FAQS`, lines), `src/components/PlanCards.tsx` (`TRUST_BAR`). `/book` and the home steps read the same constants, so edit only what is listed below.
2. **Keywords:** primary "installer marketing pricing Australia"; secondary "how much does installer marketing cost", "Enquiry Fix price", "monthly plan minimum term". Intent: commercial.
3. **Title/meta:** title "Pricing for Solar & HVAC Installer Marketing | GrowVera" (55) fits; meta (149) fits. Leave both. H1 locked: "Leads going quiet? See what it costs to fix."
4. **Copy problems:**
   - **Plan names collide.** Each paid plan has two names: "Stop the Leaks" and "Enquiry Fix" (`short`), "Never Miss a Job" and "Local Growth", "Pipeline" and "Multi-Crew". FAQs say "Enquiry Fix" while cards say "Stop the Leaks". A reader and an AI answer will treat them as different products. Decision for Basem: pick one name per plan. Until then, in prose always write "Stop the Leaks (the Enquiry Fix)" on first mention in a section, and never use "Local Growth" or "Multi-Crew" outside the table header. Do not rename in data; a rename touches `PLAN_NAMES`, `/book`, Stripe-facing text and tests.
   - FAQ "How do I cancel a monthly plan?" has the identical answer to "Is there a minimum term?" (both `MIN_TERM_LINE`). Make the cancel answer specific: "Email help@growvera.com.au. After the minimum term, cancellation takes effect at the end of the month you have paid for." (use `CANCEL_LINE` plus the address; no timing words).
   - Add one FAQ for answer engines, first in the list: "How much does installer marketing cost?" a: "The Scorecard is A$0. The Enquiry Fix is A$990 one-off. Monthly plans are A$1,350 (Never Miss a Job) and A$2,450 (Pipeline), each with a 3-month minimum. Prices are in Australian dollars with no GST added." Build it from `planPriceLong` so prices cannot drift. The page FAQPage JSON-LD is built from `PRICING_FAQS`, so it mirrors automatically.
   - Plan deliverables use jargon: "above the fold", "suspension-risk check", "reinstatement playbook", "tagged so Google can read them". These strings are asserted verbatim by `pricing-check`, so **do not change `deliverables` or `background` entries**. Instead, add a one-line plain gloss in the card's `who` or `summary` where space allows ("above the fold" means visible without scrolling). If no room, leave.
   - Hero lead is good. Keep.
5. **AI-SEO:** the new cost FAQ is the answer block. Entity: a sentence near the top "GrowVera is a Sydney service for Australian solar, battery and HVAC installers." can sit in the hero muted text, no figures.
6. **Links/schema:** add text links to `/how-we-check` ("what the Scorecard checks") and to `/missed-calls` ("how missed-call text-back works") from the fine-print area, the second only after guide approval. Schema: `pricingStructuredData()` already has Offers in AUD with monthly unit codes and FAQPage; keep; never add ratings. The Offer `name`s must match the plan names above.
7. **LOCKED:** H1 text; `PRICING_TITLE`; `GST_LINE` (the first sentence "Prices are in Australian dollars with no GST added." must be on the page); `MIN_TERM_LINE`, `CANCEL_LINE`, `TOOLS_LINE`, `DOLLAR_EXAMPLE_LINE`, `OVERHAUL_CREDIT_LINE`; "Credited to your first month if you start a monthly plan within 14 days." (Enquiry Fix card); "Recommended first step"; "Compare the plans"; "What you own and what it costs"; "Talk to Basem" link text exactly `>Talk to Basem</a>`; link `href="/audit#check"` with "Get my free Scorecard"; `href="/book?plan=..."` for each paid plan; four `data-stacked-plan` cards; no "Swipe"; every price followed by "no GST added" within 80 characters in the same element; every `deliverables` and `background` string, each plan `name`, `onTime` and `delivery` sentences, `TRUST_BAR` items, `PLAN_MATRIX` row labels (`<th scope="row">`), at least 4 `<th scope="col">`; no checkout control or "Buy now"; JSON-LD prices 990, 1350, 2450 and no retired prices; no 495 founding price anywhere; no "refund" except the approved sentences, `PLAN_MATRIX` values and `TRUST_BAR` ("On-time delivery, or we refund the late part"). Keep `PRICING_DESCRIPTION` at most 160 chars.

### G. `/book` (noindex, copy still matters)

1. **Source files:** `src/app/book/page.tsx` (all copy), `src/components/book/{BookPlan,CalendarEmbed,PickTimeLink}.tsx` (mostly mechanical; "Open calendar in new tab" lives in `CalendarEmbed`).
2. **Keywords:** none (noindex, no canonical, not in sitemap). Do not add SEO copy. Intent: conversion of people who clicked "Talk to Basem".
3. **Title/meta:** "Book a Free Call for Solar & HVAC Installers" and its meta (144) are fine and irrelevant to ranking. Leave. H1 is locked "Talk to Basem".
4. **Copy problems:**
   - `BUILT_FOR[0]` "roughly 5 to 50 staff" is an unsourced ICP figure (the ICP file uses 15 to 120 Google reviews, not staff). Remove the staff range: "Australian Solar & Battery and HVAC installers".
   - "free, short video call" in the lead and "A short video call." in the muted line repeat each other. Delete the second; keep "Times on the calendar are Sydney time." (locked).
   - "Quotes going quiet and no time to work out why?" is good. "Anyone who wants a promise of more installs. Nobody can honestly give one" is good.
   - FAQ answer "No. Send the free request instead and we follow up by email." should say "Basem emails it" to match the rest of the site (who does it matters to trust).
   - "Why speed and follow-up matter": "A quick answer and a follow-up on the quote keep you in that comparison." is a mild outcome implication. Reword: "A quick answer and a follow-up on the quote give you a fair chance in that comparison."
5. **AI-SEO:** not relevant (noindex). Skip.
6. **Links/schema:** none. Keep it a single-purpose page. Do not add nav links. No schema.
7. **LOCKED:** one `<h1>` exactly `>Talk to Basem</h1>`; `href="#book-call"` and `id="book-call"`; "Open calendar in new tab"; "Back to GrowVera" link; `<meta name="robots" content="noindex, follow">` and no canonical (leave the `metadata` export alone); "Times on the calendar are Sydney time."; the loading skeleton `data-calendar-skeleton` in `CalendarEmbed.tsx`; plan names via `bookPlanNames()`; `href="/book"` is in the nav, not here; no "refund" (stripped approved wording only), no A$ figure unless it is a plan price or the A$60 stat; no CountUp twin text (a figure repeated back to back); no "salary" or "appointment setter" words; the `/book?plan=` note behaviour in `BookPlan`.

### H. Guides

Shared facts: all five guides render through `src/app/research/_guide/Guide.tsx`, with titles and dates in `registry.ts` and metadata in `meta.ts`. Four are drafts: `noindex, nofollow`, not in the sitemap (`GUIDE_ROUTES approved: false`); only `/battery-rebate-2027-installers` is approved and indexed. Nothing the HTML check asserts about them except the sitemap count. `content.ts` is not scanned by `claims-check` (it only reads `.tsx`), so run the section 7 one-liner. The existing text passes the claims guard today (the one hit is a code comment in `missed-calls/content.ts`; it is not rendered).

**H1 step (shared template, files `registry.ts`, `Guide.tsx`, `meta.ts`):**
- New titles (all with brand at most 60): `/battery-rebate-2027-installers` "Battery Rebate Changes 2027 for Installers" (53; current 68 over); `/shared-vs-exclusive-solar-leads` "Shared vs Exclusive Solar Leads for Installers" (57; current 64); `/leads-going-cold` "How to Follow Up Solar and HVAC Quotes" (49; current 65); `/missed-calls` "Missed-Call Text-Back for Installers" (47; current 66); `/google-reviews-for-installers` "Google Reviews for Installers: How to Ask" (52; current 70, over the 70 fail line the industry check uses). The H1s on the pages keep the longer, richer wording (keep "own it or rent it" and "within the rules" there).
- `Guide.tsx`: add the visible `Breadcrumbs` (Home > guide name) matching the JSON-LD breadcrumb names (today the guide has JSON-LD breadcrumbs only, with the H1 as the crumb name; use the short title for both). Make "By Basem, GrowVera" link "Basem" to `/about`.
- `meta.ts` schema: set `author` to `{ "@type": "Person", "@id": "https://www.growvera.com.au/about#basem", name: "Basem", jobTitle: "Founder", worksFor: {"@id": orgId} }` so every article points at the same Person as `/about`. No ratings, no FAQPage.
- "See where your business stands" closing box: its second sentence says "It is not instant: Basem checks it and emails it to you." Keep; it is the honest wording.
- Add a "More guides" related list only to approved routes (the `related` arrays already exist; no change needed).

**H2 step (the five `content.ts` files).** Common problems: answer blocks run 60 to 65 words (target 40 to 60); metas 146 to 167 chars (cap 155); each guide links the free Scorecard only through the shared CTA, not in body copy; no guide links to `/pricing` or `/about`. Rewrites below. Keep every source citation and the dated facts exactly. Do not add statistics.

| Guide | Primary keyword | New meta (≤155) | New answer block (40 to 60 words) direction |
|---|---|---|---|
| `/battery-rebate-2027-installers` | battery rebate changes 2027 for installers | keep (149) | Trim to 57 words: "Cheaper Home Batteries discounts are set by installation date. On 1 January 2027 the STC factor falls from 6.8 to 5.7 per usable kWh. Changes announced on 11 December 2026, subject to regulations, cut the 14 to 28 kWh tier from 60% to 30% on 1 March and cap eligible capacity at 25 kWh from 1 April." Keep the 2029 end date in the body. |
| `/shared-vs-exclusive-solar-leads` | shared vs exclusive solar leads | "Shared vs exclusive solar leads for Australian installers: compare by cost per job won, what to ask a lead seller, and where your own enquiries fit." (148) | "A shared lead goes to two or more installers. An exclusive lead goes to one. The price per lead matters less than the cost per job won: what you paid for a month of leads, divided by the jobs you signed from them. Track each source for a few months before you decide which to keep." (56) |
| `/leads-going-cold` | follow up solar and HVAC quotes | keep (146) | "Quotes go quiet because the homeowner is comparing, waiting on a partner or unsure about the rebate. Follow up on a fixed rhythm: a call the same day, a text on day 2, an email on day 7 and a final note on day 21. Keep every message about their quote and include an opt-out." (about 55) |
| `/missed-calls` | missed-call text-back for installers | "Missed-call text-back for solar, battery and HVAC installers: how it works, DIY set-ups, what to ask before renting a tool, and the Spam Act points." (148) | "A missed-call text-back sends an automatic text to a caller you could not answer, saying who you are and that you will call back. Set it up on your own number with a phone app or business phone service, or rent it from an agency. Keep your own number, contact list and wording." (53) |
| `/google-reviews-for-installers` | how installers ask for Google reviews | "How solar, battery and HVAC installers can ask every customer for a Google review: when to ask, a text template, and Google's rules on incentives." (about 147; current 167 is over) | "Ask every customer, not only the happy ones, once the job is finished, with a direct link to your review form. Google allows you to ask for genuine reviews. It does not allow incentives such as discounts or gifts, or asking only customers you expect to be positive. Reply to every review calmly." (53) |

Guide-specific problems:
- `/battery-rebate-2027-installers`: H1 fine. Add question-shaped H2s: "What changes, and when" becomes "What changes in the 2027 battery rebate, and when?"; "What it means for quotes in your pipeline" is good. The postcode list and provider names are dated facts; keep date "3 December 2026". Add an internal link to `/hvac` from the NSW air-con section ("for HVAC installers, see /hvac") and to `/leads-going-cold` in the pipeline section. The sentence "Before the 1 May 2026 change, SolarQuotes reported..." must keep its source in the sources list; if it has none, flag it.
- `/shared-vs-exclusive-solar-leads`: good. The A$60 SolarQuotes figure (already on home) is not repeated here; if you cite it, link the same source. Add a link to `/pricing`? No. Add a link to `/leads-going-cold` in the speed section (exists in `related`) and to `/how-we-check` in "Where your own enquiries fit" (Scorecard checks the phone enquiry path). Do not name any lead seller as better or worse.
- `/leads-going-cold`: the templates quote texts; they contain "STOP". Keep. "Honour an opt-out quickly: the Act allows up to 5 working days." good. Add a sentence on `/missed-calls` where the same-day call is discussed.
- `/missed-calls`: the phrase "Within moments they get a text" is fine. Remove the file's header comment line that quotes the banned plural ("missed calls") so any future scan of `.ts` files does not flag it: reword the comment to "the plural noun phrase".
- `/google-reviews-for-installers`: add question-shaped H2s ("When should an installer ask for a Google review?", "What does Google not allow?"). Keep both rules sections (Google policy, ACL) exactly as sourced.
- Each guide: add one inline link to `/audit#check` in body copy where the Scorecard is mentioned ("the free Scorecard checks this"), and one to `/solar-and-battery` or `/hvac`.

**Schema (guides):** Article + BreadcrumbList only. Do not add FAQPage, HowTo or Review. `dateModified` must change when facts change; edit `registry.ts` `updated` to 2026-12-13 for any guide whose copy you change, and (step I) the matching `ROUTE_LASTMOD` for approved guides.

**LOCKED (guides):** `CONTENT.path` values; the `GUIDE_ROUTES` approved flags (never flip); `GuideContent` interface shape; every dated source and its URL; draft pages keep `robots: { index: false, follow: false }` and no canonical (`seo-check` fails an unapproved guide whose page lacks `index: false`); the approved guide must keep `pageMetadata` canonical; sitemap count = 9 + industries + approved guides (now 9 + 2 + 1).

### H3. `/about` (build after the parallel work lands)

1. **Source file:** `src/app/about/page.tsx` (new, built in parallel; apply this after it lands). Founder facts come from `src/content/proof.ts` and owner input only.
2. **Keywords:** primary "GrowVera founder Basem"; secondary "who runs GrowVera", "installer Scorecard Sydney". Intent: navigational and trust check (installers check the ABN and the person, per `ws1-installer-voice.md`: homeowners and installers cross-check claims against the ABN).
3. **Title/meta:** current "About Basem and GrowVera" renders as "About Basem and GrowVera | GrowVera" (the brand twice; `seo-html-check` fails any indexable page containing "GrowVera | GrowVera"). **Change** to "About Basem: Who Checks Your Installer Scorecard" (59 with brand). Meta (141) fits but names "450 clients"; change to "Meet Basem, the Sydney founder of GrowVera. Why he checks what homeowners see when they look up a solar, battery or HVAC installer, and how he works." (149). H1 "Meet Basem, the founder behind GrowVera" fits; keep.
4. **Copy problems:**
   - H2 "Trust is won or lost in the answer": wisdom-shaped; replace with "Why GrowVera starts with what the homeowner sees".
   - "In seconds they have decided who looks trustworthy and easy to reach." is an unsourced absolute. Use "Homeowners often decide quickly who looks trustworthy and easy to reach."
   - "A homeowner sends you a quote request that cost them nothing, and sends two more to your competitors" invents a scenario with a number (two more) and a loss framing. Replace with: "A homeowner asks several installers for a quote. Before anyone replies, they open each website on their phone and look at the reviews."
   - "answered 60 to 80 client questions a week, each by the next business day": a client count and a timing line on a site that bans timing promises. Remove the numbers and the timing; keep one plain sentence about the job. Same for "450 clients". Keep only if Basem confirms; either way the numbers must not appear on the home teaser.
   - "Since January 2026 Basem has built automation for small businesses, a children's charity and community groups" and "Bachelor of Commerce (Finance) at Macquarie University" and "He speaks English and Arabic": unverifiable from the repo. Keep only what Basem supplied in writing; report each as `[CONFIRM WITH BASEM]`. The ws1 research says installers will check the ABN start date, so if the business is new, say so plainly ("GrowVera is new; Basem started it in 2026") rather than implying a track record.
   - "Plain-English handover" and "Installers only" are fine. "Your written approval first" is accurate (terms clause 3).
5. **AI-SEO:** add an answer block under the H1 (40 to 60 words), e.g. "GrowVera is run by Basem, a Sydney founder who checks what homeowners see when they look up a solar, battery or ducted air conditioning installer. He reads every free Scorecard before it is emailed. Paid work is optional and is agreed in writing first." (44 words). Entity clarity: state GrowVera, Sydney, the three trades, ABN 50 329 139 726 (already in the footer; repeat once in the body as "GrowVera, ABN 50 329 139 726"). Question-shaped H2s: "What does GrowVera do?" and "How does Basem work with installers?".
6. **Links/schema:** add links to `/how-we-check`, `/audit#check` (exists), `/pricing`, `/solar-and-battery`, `/hvac`. Schema is good (AboutPage, Person with `@id` `/about#basem`, BreadcrumbList). Add `knowsAbout: ["Google review checks","website enquiry paths","solar and battery installers","ducted air conditioning installers"]` to the Person, only facts. Do not add `alumniOf`, `hasCredential` or employer names unless Basem confirms. Never Review or rating. No `address`.
7. **LOCKED:** the surname must not appear (including in schema); LinkedIn URL only as in `FOUNDER_PROFILE_URLS`; `PROOF` slots (photo, social links) render only what `proof.ts` holds; contact is `help@growvera.com.au` plus `/book`; one `<h1>`; `/about` stays in `INDEXABLE_ROUTES`, `ROUTE_LASTMOD` and `link-check` fixed pages (already added); no purge strings; no timing words ("next business day" would not match the banned regex but breaks rule 4 in spirit).

## 5. Cross-page problems the builders should know

1. The word "enquiry path" is used everywhere but defined nowhere in plain words. Define once on `/how-we-check` and `/audit`: "how a homeowner gets from your site to a quote request".
2. Two plan-name sets (Stop the Leaks vs Enquiry Fix, Never Miss a Job vs Local Growth, Pipeline vs Multi-Crew). See page F.
3. `/audit` says it is free and needs "no logins"; home FAQ and pricing notes disagree on whether a reply test is timed (page A).
4. `llms.txt` says the Scorecard "does not time how fast a business replies"; the method says one test enquiry is timed with consent (step I fixes it).
5. No page uses "Sydney" in a title or H1. That is acceptable (the ICP is Sydney corridors but the service is for Australian installers; `ops/icp.md` covers the Sydney corridors only). Mention Sydney in body and answer blocks, never as a promise of service area.

## 6. Schema summary (what to add, what is fixed)

| Where | Action |
|---|---|
| Layout graph (`site.ts structuredData`, step I) | Keep types Organization, Service, WebSite. Add to Organization: `sameAs` (the `PROOF.socialLinks` hrefs), `founder: { "@id": ".../about#basem" }`, `description`. Change `Service.serviceType` from "Answer engine optimisation" to "Website enquiry and Google review check for installers" only if `seo-check` allows (it asserts only `@type` set and prices; confirm by running it). |
| Home | No new blocks (test needs exactly 2). |
| `/about` | Keep AboutPage + Person + BreadcrumbList; add `knowsAbout`. |
| `/how-we-check` | Keep WebPage + BreadcrumbList + HowTo; sync breadcrumb name with visible. |
| `/seo-vs-ai-search`, guides | Article author `@id` to `/about#basem`. |
| Industry pages | Rename `Service.name`; keep type list and `serviceType`. |
| `/pricing` | Keep Offers + FAQPage; new FAQ flows through. |
| Everywhere | Never Review, AggregateRating, reviewRating, ratingValue, streetAddress. |

## 7. Checks to run

- Always: `npm run typecheck`, `npm run seo:check`.
- With a server: `npx tsx scripts/seo-html-check.mjs <base>`, `node scripts/link-check.mjs <base>`, `node scripts/lead-form-check.mjs` (only if the form was touched; it should not be).
- Guide and `.ts` copy (no scanner covers it), from the repo root:
  `npx tsx -e 'import {findBannedClaims,findNamedBannedPhrases} from "./src/lib/claims"; import {readFileSync} from "fs"; for (const f of process.argv.slice(1)) { const t=readFileSync(f,"utf8"); console.log(f, [...findBannedClaims(t,{publicEnginesRaw:""}),...findNamedBannedPhrases(t)].map(h=>h.rule+": "+h.match)); }' src/app/*/content.ts`
- Word counts for every new answer block (40 to 60) and character counts for every title (at most 60 with " | GrowVera") and meta (at most 155).
- Read the finished page aloud once. If a line could sit on a competitor's site unchanged, rewrite it from the facts or flag `[NEED: ...]`.

## 8. Report format for each builder

Return the table "Saved", the "Commands run" table and "Uncertainties", plus one line per `[CONFIRM WITH BASEM]` item and any LOCKED string you could not keep.
