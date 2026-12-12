# Handover: GrowVera growth systems (from the parent session, 10 Dec 2026)

## Branches and sessions
- **Your branch:** `claude/growth-systems`, cut from `claude/zealous-wright-ekanjy`. Open a **draft** PR with base `claude/zealous-wright-ekanjy` (stacked on Th3Kasa/GrowVera PR 35).
  - Never approve, merge or add the `automerge` label: `.github/workflows/auto-merge.yml` merges labelled non-draft PRs.
- **Other active work. Don't push to these branches:**
  - Design work on `claude/zealous-wright-ekanjy` (PR 35, draft).
  - The onboarding PDF on `claude/onboarding-welcome-pdf` (PR 36).
- **Superseded:** the session "lead engine v2" was archived before it built anything. Its findings are below.
- **Agents:** use the repo's `.claude/agents/builder.md` (Haiku) for each build step and a fresh `checker` agent to grade each one.
- **CI must stay green:** typecheck, aeo:smoke, payments, lead, stakes, outreach, cell, seo:check, env, preflight, `next build`, seo-html-check, link-check, lead-form-check. Run them all locally before each push.

## Decisions already made (don't reopen)
1. **No cold email** (owner, 11 Nov 2026).
   - First contact is a posted letter, then a permission call to a number checked against the Do Not Call Register within the last 30 days.
   - Email only after express consent: the form's box, a recorded yes on a call, or a reply.
   - Enforced by `src/lib/consent.ts`, `src/lib/clientMail.ts`, `src/lib/outreachLint.ts` and `npm run outreach:lint`.
2. **No Google Maps scraping.** Discovery uses the official Places API (`pipeline/prospector.ts`).
3. **No email harvesting, guessing or SMTP verification** (Spam Act Part 3). The cell runner already rejects any prospect CSV with an email column; keep that as an assertion on every new store.
4. **No auto-sending, LinkedIn automation or shared data pools.**
5. **SEO: no private blog networks, doorway or thin suburb pages, traffic or click bots, fake reviews, or bought links.** The owner floated 100 home-hosted sites and an IP-rotating traffic bot. Both were declined: they break Google's spam policies, and possibly the Australian Consumer Law s18, and the bot would poison our own analytics.
6. **Terms clause 10 and the new Privacy Policy** say our clients' customer data stays in the client's own systems. Nothing we build copies homeowners' data into GrowVera systems or the VPS.
7. **Copy rules:**
   - Every public sentence passes `src/lib/claims.ts`: no loss or causal claims, no invented numbers.
   - Don't name answer engines while `PUBLIC_ENGINES` is empty.
   - Plan ids `free | overhaul | capture | pipeline` never change. Names and prices come from `src/lib/plans.ts`.
   - ABN 50 329 139 726.

## A. Lead generation system: the design
**The system does:** discover, qualify, detect signals, score with a reason per lead, build a dated finding page (`/audit?c=CODE`), render print-ready letters and call cards as PDFs (Playwright), run a one-at-a-time approval queue, schedule touches, log outcomes and report the funnel.

**The founder does:** approve each letter (edit, approve or reject), print and post, check numbers against the Do Not Call Register, call, and record outcomes and consent. The system never posts, calls or emails anyone.

**Current state:**
- `pipeline/README.md`: the cold-email step is frozen.
- `pipeline/targets.json` still targets gardeners, mechanics and handymen: the old "AEO for every local business" positioning.
- `ops/README.md`, `ops/agents/acquisition.md` and `ops/skills/acquisition-playbook.md` pitch the old offer. Retarget them all to installers.
- `lead-engine.yml` shows `disabled_manually` on GitHub (only the owner can re-enable it), and its last runs failed. From the archived session's analysis:
  - It was not a code change: the same commit passed at 13:18 on 25 Jul and failed at 19:02.
  - It failed on and off from 20 Jul and every time from 25 Jul, in about 30 seconds.
  - The first calls it makes are to Airtable (`getTargetIndex`, `crm.init`). The job logs have expired.
  - Likely cause: Airtable's **Free plan cap of 1,000 API calls per workspace per month**. `deliver.yml` polling also spends calls. Or a revoked key.
  - Write a diagnosis and an owner checklist (check the Airtable plan and key, then re-enable the workflow). Make the engine fail loudly with a clear message when Airtable refuses.

**Pipeline to build** (ideas borrowed from five public repos the parent session read; re-implement, don't copy):

| Repo | Licence |
|---|---|
| openoutreach | Apache-2.0 |
| opengtm | MIT |
| google-maps-scraper-kit | AGPL |
| sellbird | AGPL |
| signal-prospecting-kit | No licence |

1. **ICP file `ops/icp.md`:**
   - **Target:** solar & battery and ducted-HVAC installers in Sydney growth corridors (Penrith, Blacktown, Campbelltown, the Hills).
   - **Fit:** their own website, 15–120 Google reviews.
   - **Disqualifiers:** national brands and franchises, existing clients, the suppression list, fewer than 10 reviews, no own site.
   - **Also record:** pain indicators, won and lost patterns (empty for now) and do-not-contact.
2. **Own-site check.**
   - The site must show the listing's phone number (last 7 digits) or a trade word.
   - A Facebook or Instagram page counts as no site.
   - Retry http/https and www variants.
   - SSRF guards: public hosts and public redirects only.
3. **Signals.** Label each one *quotable* or *scoring-only*, and give each a `fetchedAt` date.
   - **Quotable**, as neutral facts:
     - no `tel:` link on a phone;
     - no enquiry form or booking;
     - wrong or missing site.
   - **Scoring-only:**
     - Google Ads tag: `googleadservices\.com|AW-\d{6,}|googleads\.g\.doubleclick\.net`;
     - Meta pixel: `connect\.facebook\.net/[^"']{0,300}fbevents\.js|fbq\(`;
     - GTM: `googletagmanager\.com/gtm\.js|GTM-[A-Z0-9]+`.
     - A tag means tracking is installed, not proven spend. Static HTML misses tags injected by JavaScript; note that limit.
   - **AI answers** (the cell runner): quotable only once `PUBLIC_ENGINES` is set.
4. **Google terms.** The archived session read the Google Maps Platform terms (§3.2.3) as banning caching of names, addresses and reviews; only `place_id` may be stored. Verify this yourself. Default design:
   - Store `place_id` plus our own website findings.
   - Refetch Places data when a letter is generated, and don't keep it afterwards.
   - **Review counts are scoring-only:** used in memory, never stored, never quoted.
   - Get the postal address from the installer's own website or the ABN record where possible.
5. **Scoring.**
   - Rules with a reason for each lead and a breakdown (opengtm-style).
   - Tier caps: a critical failure caps the grade.
   - Freshness: the existing 14-day finding rule.
   - Anti-signals, as listed above.
   - No learned model yet; record the outcome per signal for later.
6. **Finding page.** Today letter findings and `?c=` pages come only from the cell runner's AI answers.
   - Add a *site finding* type under the same rules: dated, QA'd, 14-day freshness.
   - Make `outreach:lint` accept it.
   - **QA owner: Basem.** Replace "Michael" in the playbook, the cells README and the `--by` default. If "Michael" turns out to be the writing persona, note that QA must be done by a real person.
7. **Letters and call cards.**
   - One best finding per letter, stated as fact with its date. It must fail the "remove the company name" test, i.e. read as written for that installer.
   - A QR code to `/audit?c=CODE`.
   - The full sender block with the ABN, and the opt-out line.
   - Templates in `ops/drafts/`. Run every batch through `outreach:lint`.
8. **Approval queue in `/admin`** (sellbird outbox pattern).
   - Status ladder: `pending_review → approved → printed → posted`, and `rejected / cancelled`.
   - A unique key on (lead, step).
   - Edit before approving; one at a time; no approve-all.
9. **Schedule.**
   - Day 0: the letter is posted.
   - Days 4–6: a permission call, only to a number checked against the Do Not Call Register within 30 days.
   - After a recorded yes: a consented email with the Scorecard, then the existing follow-ups at day +3 and +8, then stop.
   - Cap: 20 letters a week.
   - **No postal address** (service-area businesses): hold them in the queue and measure what share they are in the first pull. Don't call them first without the owner's decision.
10. **Outcomes.**
    - Call results: yes, not now, no, wrong number, do not contact.
    - Opt-out keywords are handled before any classifier. Suppression within 2 business days.
    - Consent stored per channel, append-only.
11. **Funnel report:** letters, then QR visits (`src/lib/attribution.ts`), then Scorecard requests, then calls booked, then paid. Report per signal and per template version.
12. **First deliverable:** a dry-run batch of 20 from **fixtures** (no key needed): letters, call cards and the queue, for the owner to review.
    - A live Places pull needs `GOOGLE_PLACES_API_KEY`: ask the owner first, and never commit it.
    - Live tests use the local `.crm.json`, never the live Airtable.

## B. SEO system
1. **Owner runbooks** in `ops/seo/`. The owner does these steps; you write them.
   - **Google Search Console:** a domain property for growvera.com.au, verified by a DNS TXT record (no code change). Submit `https://growvera.com.au/sitemap.xml`.
   - **Bing Webmaster Tools:** import from Search Console.
   - **A Google Business Profile for GrowVera** as a service-area business. No fake reviews; ask real clients only.
2. **Technical audit of growvera.com.au,** extending `scripts/seo-check.ts` where useful:
   - `src/app/sitemap.ts` covers every public route;
   - internal links, canonicals and structured data;
   - `public/llms.txt`;
   - LCP is never a video.
   - Fix what is cheap. List the rest.
3. **Rank tracking on the owner's OVH VPS** with **v-serpbear** (djav1985/v-serpbear: MIT, updated Nov 2026, DataForSEO support, REST API and MCP). Clone it read-only and check the details before writing config. Deliver `ops/vps/serpbear/`:
   - a `docker-compose.yml` pinned to a version or digest, reachable over Tailscale only (not public), with an `.env.example` and no secrets;
   - backups;
   - `keywords.csv` with about 25–30 GrowVera terms, one location;
   - a design for client suburb-level tracking, which delivers the plan promise "Tracking where you show in Google and AI answers, suburb by suburb" (`src/lib/plans.ts`).

   The owner deploys it. You have no VPS access.
4. **Data-led content.** One page per real study, built from the lead engine's *aggregate* site checks. For example: "Of N solar installer websites in Western Sydney checked on <date>, X had no tap-to-call button on a phone."
   - Anonymised, dated, with a methodology section and the real N.
   - Build the template and pipeline, but publish nothing until a real batch exists and the owner approves. `noindex` until then.
   - One study page per real dataset. Never suburb-swapped copies.

## Costs (AUD, checked 10 Dec 2026, at about 1.52 AUD per USD)
| Item | Cost |
|---|---|
| Postage | A$1.85 a small letter (from 1 Sep 2026). 20 a week is about A$161 a month. |
| Printing and envelopes | An estimate: about A$0.30–0.50 a letter. |
| Places API Text Search, Enterprise fields | 1,000 free a month, then US$35 per 1,000 (about A$0.05 each). Expected use is about A$0. |
| Do Not Call Register | Subscription Type A is free for 500 numbers a year. Paid tiers above that: price not confirmed. |
| Airtable Team, if on Free | US$20 a seat a month billed annually (about A$30), or US$24 monthly (about A$36.50). |
| Cloudflare Workers Paid | US$5 a month (about A$7.60), already paid and shared with the owner's other Workers. Until the DNS cutover, Vercel still serves the site, and Vercel Hobby is non-commercial only: an owner risk until cutover. |
| DataForSEO | US$50 minimum top-up (about A$76). v-serpbear uses the live endpoint, about US$0.002 per 10-result page (re-check the pricing page). GrowVera's 30 keywords daily: about US$1.82 (A$2.77) a month, so the top-up lasts about 2 years. Each 40-keyword client, daily: about US$2.40 (A$3.70) a month. |
| Search Console, Bing, v-serpbear software, the existing VPS | A$0 |

Re-check these prices before quoting them anywhere public.

> Note, 10 Dec 2026 (later): the hosting row above was updated after the owner moved hosting to Cloudflare. The DataForSEO row was corrected the same day: v-serpbear 6.0.0 calls the live endpoint, not the standard queue. The rest of this handover is as received.

> Note, 10 Dec 2026 (latest): the owner reversed "no email harvesting" and "no auto-sending" for first contact with installers: addresses are collected automatically from the installer's own website and sending is automated after a batch-approval period, under Spam Act s22(2). See `docs/growth/PLAN.md` (last section) and `docs/growth/law-check.md` (row 12). The rules above are otherwise as received.
