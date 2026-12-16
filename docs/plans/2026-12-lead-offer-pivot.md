# Pivot: from leak fixing to booked quote visits

Owner decisions, 16 Dec 2026 (Basem, in session). This brief tells WS1 to WS6 what to change. Every rule in `AGENTS.md` still applies:
- no invented proof;
- no outcome, install or ranking guarantees;
- every copy change passes `src/lib/claims.ts`;
- PRs stay drafts, and Basem merges;
- owner-gated items stay owner-gated.

## 1. The decisions

| # | Decision |
|---|---|
| P1 | **The business is now lead generation by booked quote visits.** GrowVera runs Meta ads (Facebook and Instagram) in the installer's own ad account. The installer pays Meta directly, so ad money never passes through us. We set up the instant reply and the booking, and count booked quote visits. |
| P2 | **The entry offer:** 10 booked quote visits in 60 days, and nothing is paid for our work until 10 are counted (today's Founding Offer, Terms clause 20). After 10, the installer moves to one of three monthly packages, **month to month** with no minimum term. |
| P3 | **Three monthly packages:** a low tier with the basics, a middle tier with more detailed work, and Full Pipeline with the most. The proposed scope and prices are in section 2. Prices are owner-approved before they go live. |
| P4 | **Trades:** start with solar, battery and ducted HVAC together. After 3 to 5 clients, focus on whichever trade most of them are. For example, if 3 or 4 of 5 are HVAC, focus on HVAC. |
| P5 | **The leak-fix plans are dropped as products:** Stop the Leaks (A$990 one-off), Local Growth and the old Full Pipeline scope. The parts that make ads convert (fast reply, booking link, follow-up, reviews) live on inside the packages. |
| P6 | **The free Scorecard is redesigned** to give an installer real value and to lead, without a hard sell, to the free 10-visit trial and the packages (section 3). |
| P7 | **5 free-trial places, but only once the CRM and processes can manage 5** (section 4). |

## 2. The three packages (proposal for Basem to approve)

### 2.1 What the competitor research says

From `docs/research/2026-12-competitor-website-teardown.md` and its §11. Prices are each vendor's own published claim and weren't re-checked.

| Market band (A$ a month, management fee, ad spend separate) | Who | What they include |
|---|---|---|
| 300 to 1,000 | TradeAds (from 500 + GST), Veblen Systems (from 997), Zero Missed (297, answering only) | One ad channel, a lead form, call tracking, basic reporting |
| 990 to 2,500 | Webco (990 to 4,500 by business stage: solo, growing, multi-van, commercial), Uprise (from 2,000) | Google and/or Meta ads, landing pages, SMS follow-up (Webco), monthly reporting |
| 2,500 to 6,000+ | Solar BPO (2,500 to 3,500 + per-kW fees), StudioHawk (3,000 to 5,000), Veblen Group (from 5,990) | Multi-channel, speed-to-lead promises, outsourced sales staff, dedicated contact |

**What none of them does,** and we keep as our edge:
- counting **booked quote visits**, not leads;
- the ad account, page, booking tool and data all **stay the installer's**;
- **flat fee**, with no per-lead, per-kW or per-visit charge;
- **month to month**, with no auto-renewal, no setup fee and no exit fee;
- **free until 10 booked visits are counted**.

**What to avoid:**
- guarantees the terms disclaim (5 of the 14 agencies);
- "more leads in 90 days or we work free"-style outcome promises (TradeAds);
- agency-owned ad accounts (TradieMate).

### 2.2 The packages

Names are placeholders. WS2 proposes final names, and they go through the claims gate: no name that reads like a promise.

| | **Booked** (low) | **Booked Plus** (middle) | **Full Pipeline** (maximum) |
|---|---|---|---|
| Proposed price | **from A$990 a month** | **from A$1,650 a month** | **from A$2,450 a month** |
| Market position | Bottom of the agency band. A step up from cheap ads-only tools, because we count booked visits | Middle of the agency band | Bottom of the multi-channel band |
| Ad channels | Meta (Facebook + Instagram) | Meta, with retargeting | Meta + Google search ads |
| Trades and areas | 1 trade, 1 service area | Up to 3 trades or areas as separate campaigns | Every trade and area in the scope |
| New ads | 2 a month | 4 a month, tested weekly | 6 or more a month, tested weekly, plus one landing page a month |
| Lead reply and booking | Instant reply with the booking link; Cal.com reminders | Same, plus a call script and follow-up plan for leads who don't book | Same, plus every lead source (SolarQuotes, hipages, website, phone) gets the same first reply |
| Quotes and customers | | Review request after each install | Old quotes chased at 14, 30 and 60 days; battery re-quotes before rebate dates; consented past-customer offers |
| Numbers | Live count page; 1-page monthly report (spend, leads, booked visits, cost per booked visit) | Weekly numbers email; monthly call with Basem | Fortnightly calls; cost per job won, by lead source |
| Term | Month to month | Month to month | Month to month |

**Notes for WS2 and Basem:**
- **Prices reuse amounts the site checks already know** (990 and 2,450), plus one new one (1,650). The A$1,650 middle tier is a proposal. Revisit all three after 3 to 5 clients' measured hours.
- **Full Pipeline adds Google Ads management.** That's new work and new access (a Google Ads account in the client's name). Write it into the delivery process before selling it.
- **SMS to homeowners stays owner-gated** (Terms 20(j)/(k) and Privacy; PR #112 stores only `leadgen_id`). Until it's approved, "follow-up" means a call script and email.
- **Recommended minimum ad budget per tier,** set in each client's scope from the feasibility check in `ops/delivery/service-pipelines.md` §3.1, not a fixed figure on the site.
- **The free 10-visit trial runs at Booked-tier service level.**

## 3. The new Scorecard: real value, quiet upsell

Each section gives the installer something useful today, and each one maps to a package feature.

| Section | What the installer learns | Leads to |
|---|---|---|
| 1. Reply speed | One labelled test enquiry, with their consent: how fast did anyone reply? | Instant reply and booking (every tier) |
| 2. Who's advertising near you | From the public Meta Ad Library and Google Ads Transparency Center, checked by hand: which local installers run ads right now, how many, and what offer they lead with. No scraping; a person looks it up | Meta ads (every tier), Google search ads (Full Pipeline) |
| 3. Trust before the click | Google rating and review count against 3 nearby installers; whether their site has tap-to-call and a quote button on a phone | Review requests (Booked Plus and up) |
| 4. What 10 booked visits would take | The feasibility arithmetic with labelled assumptions: leads needed, ad budget range, daily budget | The free 10-visit trial |
| 5. Dated hooks | The battery rebate dates (1 Mar and 1 Apr 2027) and the HVAC season, with sources | Re-quotes (Full Pipeline) |
| Close | "Want us to try for 10 booked quote visits, free until they're counted?" | The trial. No hard sell, no urgency, no countdown |

The current AI-answers check can stay as a small bonus line or be dropped (WS2 to decide). It no longer leads.

## 4. Running 5 free trials at once: what has to exist first

| Gate | Needed for | Owner |
|---|---|---|
| D1 is the live CRM (migrate, import, `CRM_BACKEND=d1`) | Prospects and trial clients in one place | Basem |
| PR #112 merged and its flags on for each trial client (signed Meta webhook, instant reply, booked event, count page) | Every lead gets a reply; every booking counted | WS6, then Basem |
| A D1 stage table for trial clients (stages F0 to F6 in `ops/delivery/service-pipelines.md` §3), read through the agent API | Daily pace and checkpoints for 5 clients without a spreadsheet | WS6 (migration), Basem (approves) |
| Terms clause 20 updated: 5 places, all three trades, moving to a package, month to month | Legal basis | WS3, Basem |

**Rule:** open places 1 and 2 as soon as the Terms update is live. Open places 3 to 5 only when D1 is live and PR #112 runs for the first client.

## 5. What each workstream does

| WS | Task |
|---|---|
| **WS1 Website** | Rewrite home, `/solar-and-battery`, `/hvac`, `/pricing`, `/audit` and `/book` around "10 booked quote visits, free until they're counted, then month to month". Remove Stop the Leaks and the leak-fix plan copy. Update `NOT_FOR` (drop "Installers who want us to buy leads for them"). Keep: no guarantees, no invented proof, the claims gate, a light page |
| **WS2 Offer and pricing** | `src/lib/plans.ts` and `tiers.ts`: three packages, the free-trial entry and month-to-month terms. Plan ids and the Stripe payment-link `plan` metadata mapping (`docs/STACK.md`, the webhook) need a decision: reuse `capture`/`pipeline` or add new ids. Update `scripts/pricing-check.ts`, approved sentences in `claims.ts`, and Scorecard v3 (section 3) |
| **WS3 Legal** | Terms clause 20 (5 places, all trades, move to a package, month to month); remove the leak-fix plan clauses; check the Scorecard's ad-library section and test enquiry wording; privacy lines for the Meta lead flow. Lawyer sign-off stays deferred per the owner's 13 Dec decision |
| **WS4 Outbound** | Rewrite the email sequence to the new offer. Basem still approves the first 3 prospects; `LEADGEN_AUTOSEND` stays owner-gated |
| **WS5 Inbound** | Re-point guides and LinkedIn posts to booked visits and cost per booked visit. Keep the rebate explainer |
| **WS6 Delivery** | Delivery process per package (rewrite `ops/delivery/service-pipelines.md` §4 and §5; retire `enquiry-fix.md`, `local-growth.md` and `multi-crew.md`, or fold them in). Add Google Ads set-up for Full Pipeline. Take PR #112 to go-live. Build the D1 stage table |

## 6. Not changing

- Ad spend is paid by the client to Meta or Google, never through GrowVera.
- The client owns the ad account, page, booking tool and data.
- No guarantee of visits, jobs or revenue (Terms 20(h)). Every public number has a source.
- Outreach rules in `AGENTS.md`, including owner-gated sending.
