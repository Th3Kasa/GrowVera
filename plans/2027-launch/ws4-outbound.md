# WS4: Outbound lead engine

**Goal:** a legal, mostly automated engine that soft-launches on **12 Jan 2027** (50 Tier B prospects a week), scales to 150 Tier B + 15-20 Tier A a week from 27 Jan, and about 310 Tier B a week (about 4,300 emails a month) from March if bounces stay under 2% and complaints under 0.1%. Sydney first, then Melbourne and Brisbane. Australia Day (26 Jan) is a no-send day. Owned files: see `PLAN.md`. Post the final provider list in your PR body by day 3 (WS3 writes the privacy policy from it).

## Decided

- **Keep the TS engine** (`pipeline/leadgen/`: collect, evidence, queue, schedule, draft, autosend, send, cli; `npm run leads`; `outreach.yml` gated by `LEADGEN_AUTOSEND=off|batch|auto`). PR #54 (in this base) added the bounce brake, the instant reply alert and Google Workspace SMTP/IMAP hosts. PR #53 added the AUD cost ledger.
- **Sending layer → Instantly Growth (US$47/mo, 5,000 emails, 1,000 uploaded contacts) + 10 InboxKit Google inboxes (US$3 each) on 4 lookalike domains, max 3 per domain**, warmed 2-3 weeks in Instantly with SPF/DKIM/DMARC. A weekly job moves finished contacts out of Instantly to free the contact cap (test that deleting frees space; else Hypergrowth US$97). Fallbacks: PlusVibe Business (US$77, API + webhooks); Zapmail (US$39 for 10 inboxes); keep 2 spare warmed inboxes (resold tenants get ban-swept). growvera.com.au (Zoho) never sends cold email.
- **CRM: D1** (`CRM_BACKEND=d1`). Columns the report needs: business, ABN, suburb, trade, place ID, website, email, source URL, date found, snapshot link, finding, tier, stage, unsubscribe date, model + prompt version + checker verdict per item, incident log. Add a weekly CSV export. Migrations `0004`-`0009` are yours.
- **Collector = `collect.ts`** (own site only: home/contact/about/quote pages; refusal scan; URL + date + snapshot per address; under 30 days old at send). No directories, Maps, social, guessed/enriched/bought addresses. Apify only if a real gap appears.
- **Approval:** Basem approves the **first 3 emails only**; then automatic. Drafts are held when their finding doesn't match stored check data. 5 sent emails a week spot-checked (build the weekly sample list).
- **No cold calling.** Keep letters/call-card/DNC code gated; remove "letter" wording from `/admin/queue` (`page.tsx:102`) and playbooks.
- **No open/click tracking.** Plain text, one link at most. Measure replies.

## Pipeline stages (code first; models only where judgment is needed)

| Stage | Build |
|---|---|
| 1 Find | Google Places API by suburb × trade, dedupe on place ID; only place_id stored (Maps terms 3.2.3) |
| 2 Qualify | ABN Lookup (free GUID, Basem registers), owner-run 2-25 staff, site + Business Profile, review gap vs top two nearby (in memory), skip national brands; prioritise advertisers/marketplace listers |
| 3 Mini-check | Playwright phone-view: tap-to-call, quote button position, schema; screenshots saved; Lighthouse median of 3 (lab) |
| 4 Collect | `collect.ts` + evidence; record the absence of a "no unsolicited messages" notice |
| 5 Verify | Address verification (Reacher self-hosted on a separate IP, via WS6/VPS) + one suppression list across every domain/mailbox/sender |
| 6 Draft | Worker model drafts 3 emails from stored check data only; code gate on every email (fields, banned words, footer, every claim matches stored data); Sonnet 5.5 checks the first 50 then a 5% sample + every flagged draft |
| 7 Send | Instantly sequences across 10 inboxes, ~20/mailbox/day (25 max), business hours, random gaps; sender block with ABN; unsubscribe; numbered breakup in email 3 ("3" = unsubscribe, suppressed same day) |
| 8 Replies | Pull replies (Instantly webhook/API or IMAP), classify (yes / not now / no / unsubscribe / OOO); any doubt = unsubscribe; Sonnet checks every "yes" and unclear one; instant alert to Basem; track time-to-answer (target under 4 business hours) |
| 9 Scorecard + booking | Requested Scorecard drafted from check data (WS2 owns the Scorecard format), Basem's final read, booking link |
| 10 Nurture | Opted-in contacts only (express consent recorded) |

## Model routing (implement in `pipeline/llm.ts`)

- Worker: **freellmapi** (OpenAI-compatible), pinned to Gemini 3.8 Flash; Kimi fallback; never the "free" auto-router. Base URL and key from env (`FREELLMAPI_BASE_URL`, `FREELLMAPI_KEY`); in cloud runs the key is injected by the network proxy for the freellmapi host once Basem moves it to the VPS behind HTTPS.
- Backup: Claude Haiku 5.5 (`claude-haiku-5-5`) when freellmapi times out, rate-limits, is down >1 h, or fails its format check twice.
- Checker: Claude Sonnet 5.5 (`claude-sonnet-5-5`) with a fixed rubric, Batch for non-urgent, cached rubric.
- Escalation ladder: freellmapi → Haiku → Sonnet → Opus 5.5 → Fable 5.2 (emergencies only). 2 tries per rung (1 for Fable then Basem). Fail closed: sending pauses for the affected mailbox/step while a sending-path issue is open. Daily spend caps (e.g. US$10 Opus, US$20 Fable) with alerts; Basem alerted from Opus up. Log model, prompt version and verdict per item; lessons from Opus/Fable incidents appended to prompts/rubrics. Monthly blind retest: 20 items, move a task to Haiku if pass rate < 90%.
- Send free-tier models only the business facts a task needs.

## Email sequence (all through `growvera-copy`; Basem approves the first 3)

Three short plain-text emails over ~10 days from Basem, one checkable finding each. Subjects 2-4 words, lowercase, internal-sounding ("{business} on a phone", "quote button"). Test the ask (interest question / piece of the work / numbered menu), one variable at a time, 100+ sends per variant. Email 2: AI-assistant finding (only if true that day and stored). Email 3: numbered breakup + rebate step-downs (1 Mar, 1 Apr 2027). HVAC variant: reverse-cycle/heat-pump wording with NSW/VIC upgrade discounts. Tier A: email 1 offers a 90-second walk-through, link only on reply. Name a competitor only when true on the day with a stored screenshot; else "the top-rated installer near you". Footer: GrowVera, ABN 50 329 139 726, contact details per the owner's decision (postal address optional), "reply 'no' or {unsubscribe}".

## Targets to instrument (weekly summary)

Bounce < 2%; complaints < 0.1% (stop at 0.3%); Tier B positive reply ≥ 4% (if < 1% after 300 sends, fix line one and targeting before scaling); Tier A ≥ 10%; Scorecard → call 40%; call → Enquiry Fix 30%; Enquiry Fix → monthly 50%; Scorecards sent within 2 business days 100%; reply SLA < 4 business hours.

## Research questions (last30days, then web)

1. Instantly, InboxKit, Zapmail, PlusVibe: current prices, API limits, n8n-free integration options, and reports of resold-inbox ban sweeps in the last 30 days.
2. Cold email deliverability changes since November 2026: Google/Yahoo/Microsoft sender rules, Spamhaus HELO/FCrDNS, Postmaster Tools v2.
3. freellmapi: current repo state, terms, reliability; Gemini 3.8 Flash free-tier limits and data use.
4. Cold email to Australian tradies/installers: what replies, what gets marked spam (Reddit r/coldemail, r/sales, YouTube).
5. Google Places API pricing/free allowances now; ABN Lookup web services limits.

## Done when

- `leads:test` covers the Instantly adapter (offline fakes), suppression across senders, the approval gate (first 3), the finding-matches-data gate, the breakup "3" handling, reply SLA tracking, model routing fallbacks and spend caps.
- `AGENTS.md` hard rules and `ops/` playbooks match the decided system. Stale docs fixed (`ops/README.md:21` "never sends").
- A dry run produces 20 drafts from fixtures with evidence and passes the code gate. Nothing is sent from a cloud session; `LEADGEN_AUTOSEND` stays `off` until Basem flips it.
- Basem to do (in PR): buy domains/inboxes/Instantly, DNS records per domain, warm-up start date, `GOOGLE_PLACES_API_KEY`, ABN GUID, Instantly API key as a GitHub secret.
