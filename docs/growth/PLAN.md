# Plan: GrowVera growth systems

Written 10 Dec 2026 from `docs/growth/handover.md`. Branch `claude/growth-systems`, draft PR stacked on PR 35.
Every step below is built by a `builder` agent and graded by a fresh `checker` agent against its "Done when" list.

## Verified before planning

- **Google Maps Platform Terms, 3.2.3** (read 10 Dec 2026, page "Last modified August 26, 2026"):
  - (a) No Scraping: "Customer will not export, extract, or otherwise scrape Google Maps Content for use outside the Services ... (i) pre-fetch, index, store, reshare, or rehost Google Maps Content outside the services; ... (iii) copy and save business names, addresses, or user reviews".
  - (b) No Caching: "Customer will not cache Google Maps Content except as expressly permitted under the Maps Service Specific Terms."
  - Service Specific Terms 15.1: Places content may be used without a Google map. 15.3: only latitude and longitude may be cached, for up to 30 days.
  - **Not verified here:** the place ID exemption. Neither terms page mentions place IDs; Google states the exemption on the Places API policies page (developers.google.com), which this session's network blocks. The design keeps `place_id` as the only stored Places field and flags this for the owner to confirm (owner checklist).
- **Consequence for the design:** name, address, phone, rating and review count from Places are used **in memory only** and never written to disk. The name, phone and postal address on a letter come from the installer's **own website** (our own finding), so the store and the letters hold no Places content.
- **v-serpbear:** v6.0.0 (8 Nov 2026), MIT. Image `vontainment/v-serpbear:6.0.0`, digest `sha256:06599cad9e167d86c735bed8118f69153454e4710e887cbbfabe06030ef2dd52`. SQLite at `/app/data/database.sqlite` plus `settings.json` (secrets encrypted with `SECRET`). DataForSEO is supported (city-level location, `login:password` as the key). REST API with `APIKEY`; MCP with a separate `MCP_APIKEY`. Health: `GET /api/app/settings`.

## Architecture decisions (defaults, reversible)

1. **Lead store is local, not Airtable.** `pipeline/leadgen/` writes JSON under `pipeline/.leadgen/` (git-ignored). Reasons: Airtable's free-plan call cap is the likely cause of the `lead-engine.yml` failures; the founder approves, prints and calls from their own machine; and prospect data stays off shared services. An Airtable backend can be added behind the same interface later.
2. **Every store write passes `assertNoEmail`:** any key named like email or any value that looks like an email address throws. This is the Spam Act Part 3 rule from the handover, enforced in code.
3. **The approval queue** is both a CLI (`npm run leads -- queue ...`) and a page at `/admin/queue`. The page reads the local store, so it works under `next dev` on the founder's machine. On the hosted site it shows "the queue runs locally" and nothing else. Writes go through the same `queue.ts` transition functions as the CLI. There is no approve-all.
4. **The finding page.** The QR code and URL go to `/audit?c=CODE` (the existing Scorecard page; `src/lib/attribution.ts` already records the code). The dated finding itself is the printed A4 enclosure. No prospect's finding is published on the web.
5. **QR codes:** one new dev dependency, `qrcode` (MIT), used only by the pipeline. It renders a data-URI SVG into the letter HTML, which Playwright prints to PDF.
6. **Site findings in `outreach:lint`:** a new front-matter key, `findingType: site` (the default is `ai`). A site letter needs a dated headline and the caveat "a snapshot of that day" (sites change), instead of "not a ranking", which is only for AI answers.

## Steps

### A. Lead generation

| # | Step | Files | Done when |
|---|---|---|---|
| A1 | Airtable diagnosis and a loud failure | `docs/growth/lead-engine-diagnosis.md`, `pipeline/airtableProbe.ts`, `pipeline/run.ts` | The probe runs first in `run.ts`. 401/403 → "key revoked or lacks scope"; 429 or `PUBLIC_API_BILLING_LIMIT_EXCEEDED` → "monthly API call cap reached". The run exits non-zero with the owner's checklist. Covered offline in `leads:test`. |
| A2 | ICP and retarget | `ops/icp.md`, `pipeline/leadgen/icp.ts`, `pipeline/targets.json`, `ops/README.md`, `ops/agents/acquisition.md`, `ops/skills/acquisition-playbook.md` | The installers × 4 corridors are in place. No gardener, mechanic or handyman targets remain. The playbooks describe letter → permission call → consented email. |
| A3 | Own-site check with SSRF guards | `pipeline/leadgen/fetchSafe.ts`, `siteCheck.ts` | DNS-resolved private, loopback, link-local or metadata IPs are refused on every redirect hop; at most 5 hops; http/https and www variants are tried; a social page = no site; phone-last-7 or trade-word match. Tests use a stub resolver and fetch. |
| A4 | Signals | `pipeline/leadgen/signals.ts` | Quotable: no `tel:` link, no form or booking, wrong or missing site. Scoring-only: Ads, Meta pixel and GTM (the handover's regexes). Each signal has `fetchedAt` and a label, and the static-HTML limit is noted. |
| A5 | Scoring | `pipeline/leadgen/score.ts` | Rules with a reason each, a breakdown, tier caps, the 14-day freshness rule and anti-signals. The review count is a function argument and is never returned in stored output. |
| A6 | Store, queue, schedule, outcomes, funnel | `pipeline/leadgen/{store,queue,schedule,outcomes,funnel}.ts` | Status ladder with a unique (lead, step) key; transitions are rejected out of order; one at a time. The call is due on days 4–6 after posting, only with a DNC wash ≤ 30 days old. 20 letters a week. No postal address = held. Opt-out keywords are checked before anything else; suppression is due in 2 business days; consent is append-only per channel. Funnel per signal and per template. |
| A7 | Letters, call cards, PDFs | `pipeline/leadgen/letters.ts`, `ops/drafts/templates/site-letter.v1.md`, `site-callcard.v1.md`, `src/lib/outreachLint.ts` (`findingType`) | One finding, dated; QR to `/audit?c=CODE`; sender block with ABN; opt-out line. Every batch passes `outreach:lint` (sample sender values are allowed only in a dry run, which writes into a lint-exempt folder and marks every page DRY RUN). |
| A8 | Fixtures and dry-run batch of 20 | `pipeline/leadgen/fixtures/`, `pipeline/leadgen/cli.ts`, `npm run leads`, `npm run leads:test` | `npm run leads -- dry-run` → 20 letters + call cards (MD + PDF) + a queue, offline. `leads:test` runs in CI. |
| A9 | `/admin/queue` page | `src/app/admin/queue/page.tsx`, actions | Edit, approve, reject and cancel one at a time; no approve-all; admin guard; noindex. |
| A10 | QA owner | `pipeline/cells/{README.md,qa.ts}`, playbook | "Michael" is replaced by Basem. The `--by` default requires a real person. |

### B. SEO

| # | Step | Files | Done when |
|---|---|---|---|
| B1 | Owner runbooks | `ops/seo/search-console.md`, `bing.md`, `google-business-profile.md` | Step-by-step guides, with no code change needed. |
| B2 | Technical audit | `scripts/seo-check.ts`, `docs/growth/seo-audit.md` | The check fails if a public `page.tsx` is neither in `INDEXABLE_ROUTES` nor on the private list, and runs `llms.txt` through the claims guard. The audit lists fixes made and fixes left. |
| B3 | v-serpbear | `ops/vps/serpbear/{docker-compose.yml,.env.example,backup.sh,keywords.csv,README.md,client-tracking.md}` | The image is pinned by digest, bound to the Tailscale IP only, has no secrets, uses DataForSEO and Sydney time. Nightly SQLite backup with 14-day retention. |
| B4 | Data-led study pipeline | `pipeline/leadgen/study.ts`, `src/app/research/[slug]/page.tsx`, `src/content/studies/README.md` | Aggregates only (no names, domains or codes; cells under 5 suppressed). The page is `noindex` and out of the sitemap until `approved: true` and the owner says so. No study ships in this PR. |

## Out of scope / needs the owner

See the owner checklist in the PR body: the Airtable plan and key, re-enabling `lead-engine.yml`, `GOOGLE_PLACES_API_KEY`, confirming the place ID exemption, the DNC Register Type A subscription, Search Console DNS, Google Business Profile, deploying v-serpbear, the DataForSEO top-up, and the sender's phone as the `SENDER_PHONE` secret (a postal address in `SENDER_POSTAL_ADDRESS` is optional since 11 Dec 2026).

## Changes after the advisor review (10 Dec 2026)

A Fable advisor reviewed the design and the first build. Applied:

| Finding | Change |
|---|---|
| Our own sender email made every letter fail the email-free store | `assertNoEmail` allows `@growvera.com.au` only. Email steps are no longer queued locally: consented email goes through the Leads table and `src/lib/clientMail.ts`; the store records `email_sent` events. |
| "Site did not load" could be a firewall or a bad hour; "wrong site" may be someone else's | `site_unreachable` and `site_mismatch` are scoring-only, never quoted. A listed site that redirects to Facebook counts as no own site. |
| Letters claimed it was viewed "on a phone" after one static GET | The wording now states only what was checked (home page, code). Approval of a letter needs `--confirmed`: Basem opened the site on a phone and the finding is still true. That is also the QA record for site findings. The letter quotes the number shown on their page. |
| Places content persisted | `inputUrl` (the Places `websiteUri`) is no longer stored; only `finalUrl` of their own site. Disqualifier wording no longer carries review thresholds. Places business status is refetched at letter time and not kept. |
| Lint was not a gate on approval | `gatedTransition` lints the current draft as a real batch (non-exempt path) before approve, print and post, and records the result on the item. `transition` refuses those statuses without a passing lint on the current draft. |
| The 20-a-week cap counted approvals | It counts letters posted in the last 7 days and is enforced at "posted". |
| Call window, DNC, holidays | Days 4–6 are business days after posting. A missed window is reported, not dropped. The holiday list throws after 2027. `callcard` warns outside calling hours. A `suppress` command records opt-outs that arrive by post. |
| SSRF | The default fetcher checks the address it actually connects to (no DNS rebinding). IPv6 allows only global unicast, minus 6to4, Teredo and documentation ranges. |
| Store races between the CLI and `next dev` | Every write re-reads the files under a lock file. |
| QR visits not attributed | The QR target carries `utm_source=letter&utm_medium=letter`, so `src/lib/attribution.ts` records "Letter". |
| Generic page titles ("Home") as names | Held for the owner. |

Not changed, for the owner to decide:
- **Finding page.** The handover named a dated finding page at `/audit?c=CODE`. This build keeps the finding in the letter and sends the QR code to the existing Scorecard page with the code recorded. Publishing a per-prospect finding page on the web would put prospect data online; say if you want it.
- **Consent and suppression in Airtable as the system of record.** The local event log is append-only but lives on one computer: back up `pipeline/.leadgen/events.jsonl`. The email path already reads consent from the Leads row.
- **ABN Lookup** for the business name needs a free ABR web services GUID (owner registration). Not built.
- **QR visits** without a form submission are not recorded anywhere (no analytics on `?c=`). The funnel counts Scorecard requests that carry the code.

## Owner decision, 10 Dec 2026: first contact by cold email

The owner (Basem) reversed the 11 Nov "no cold email" decision and dropped posted letters ("a waste of time").

- First contact becomes one email to an address **a person copies by hand** from the installer's own website. It relies on inferred consent from conspicuous publication (Spam Act 2003, Schedule 2).
- The system never collects addresses itself. Software that searches for and collects addresses would be address-harvesting software (Spam Act Part 3).
- For every address, the system keeps the evidence: the page URL, the date seen, and a record that no "no unsolicited messages" statement was next to it.
- The approval queue stays: one email at a time, the owner presses send, and nothing is sent automatically.
- What changes in the code is being specified against the current law text (research in `docs/growth/law-check.md`), not from memory.

## Owner decision, 10 Dec 2026 (later): no letters, no cold calls

Confirmed in this session and via the coordinating session: no posted letters, and "I will not cold call". Cold email to hand-copied addresses stays (above).

- `letters`, `render`, `wash` (Do Not Call Register) and `callcard` refuse to run unless `LEADGEN_OPT_IN=letters` and/or `calls` is set. The code stays so the decision can be reversed. Nothing in CI produces a letter or a call list.
- The Do Not Call Register subscription and the printing and postage costs are parked.
- The Google Places API stays: `discover` uses it to find installers for the email flow (`GOOGLE_PLACES_API_KEY`, owner to supply when ready).
- The sender details (`src/lib/sender.ts SENDER`; phone from a secret) stay required: every email identifies the sender and how to contact them (Spam Act s17). A postal address is optional (owner decision, 11 Dec 2026) and printed only when `SENDER_POSTAL_ADDRESS` is set.

## Owner decision, 10 Dec 2026 (latest): automatic collection and sending

The owner asked for "the least amount of human interaction while still staying safe and legal", decided to collect published business addresses before a full legal review, at the owner's risk (owner decision, 11 Dec 2026; no legal okay is claimed, and a review is planned once there are paying clients), and confirmed in this session: "Build it as described". This reverses two 11 Nov rules (no email harvesting, no auto-sending) for first contact with installers. Built on `claude/outreach-auto`, a separate draft PR stacked on #37.

| Piece | Where | Rule it meets |
|---|---|---|
| Collector: own site only, at most 4 pages, every hop refused off-host; role address or the only published address; refusal scan of every page; ICP trade words; fails closed | `pipeline/leadgen/collect.ts` | Spam Act s22(2), Sch 2 cl 4(2)(a)–(g) |
| Evidence record to the CRM `ContactEvidence` table first, never the repo | `pipeline/leadgen/evidence.ts` | s16(5) |
| No collection until the live Privacy Policy describes it | `assertCollectionPolicyLive` in `send.ts` | APP 5, ACL s18 |
| Sender: kill switch `LEADGEN_AUTOSEND` off/batch/auto (default off); batch approval for the first `LEADGEN_BATCH_DAYS` sending days (default 10; owner's choice 2, 11 Dec 2026); business hours; daily cap and random gaps; SPF/DKIM/DMARC; finding re-check; strict suppression; RFC 8058 one-click unsubscribe; inbox read first (reply stops, opt-out or bounce suppresses); daily summary | `pipeline/leadgen/autosend.ts` | s17, s18, Sch 2 cl 6, ACL s18/s29 |
| CLI: `collect`, `outreach status / discover / approve-batch / tick / loop` | `pipeline/leadgen/cli.ts` | — |

Before switching it on (owner): Owner's decision (11 Dec 2026): proceed before a full legal review of these points, at the owner's risk; a review is planned once there are paying clients. Then: the Privacy wording in `law-check.md` merged and live; the CRM `ContactEvidence` table (Cloudflare session, #38); an outreach mailbox with SPF, DKIM and DMARC; and the Zoho acceptable-use policy and sending limits checked (not reachable from the build session).

## Launch plan, 12 Dec 2026: sending through Instantly (WS4)

Decided by Basem on top of the 13 Dec 2026 growth report (`plans/2027-launch/PLAN.md`, `ws4-outbound.md`). Built on branch `claude/ws4-outbound`.

| Piece | Where |
|---|---|
| Sending layer: Instantly Growth + 10 InboxKit Google inboxes on 4 lookalike domains; the lead system keeps every gate | `pipeline/leadgen/provider.ts`, `instantly.ts` |
| Basem approves the first 3 prospects; then automatic behind `LEADGEN_AUTOSEND`; held drafts wait for him | `gates.ts` |
| Three-email sequence v2, drafted from stored check data; the model rewords one sentence; any date, domain, number or amount not in stored data holds the draft | `sequence.ts`, `ops/drafts/sequence-v2.md` |
| Replies polled (Growth has no webhooks): "3", "no" and anything unclear suppress everywhere the same day; yes and not-now alert Basem; reply SLA 4 business hours | `replies.ts` |
| Model ladder freellmapi → Haiku 5.5 → Sonnet 5.5 → Opus 5.5 → Fable 5.2, daily caps, alerts from Opus up; free tiers get no prospect data | `pipeline/llmRoute.ts` |
| CRM in D1 through the existing JSON columns (no new migration); weekly CSV and summary to Basem | `export.ts` |
| ABN Lookup client (GUID registration suspended on 12 Dec 2026) | `abn.ts` |

Run sheet: `docs/growth/first-batch.md`, "Sending through Instantly". Research: `docs/research/2026-12-ws4-*.md`.
