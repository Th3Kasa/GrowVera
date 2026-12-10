# GrowVera build brief for Claude Code

Version 1.0, 18 Nov 2026. Written for Claude Code. Owner: Basem (founder, approves everything marked "ask").

## How to use this file

1. Save it as `docs/BUILD_BRIEF.md` in both repos: the existing site `th3kasa/growvera` and the new private repo `growvera-kit`.
2. Run one phase per session, in order. Start each session with: "Read docs/BUILD_BRIEF.md. Do Phase N only. Stop at its 'Done when' checks and report what passed, what failed and what you need from me."
3. Phase 0 is the founder's. Phases 2, 4 and 5 can start straight away. Phase 3 waits for the founder's notes from the test audits.
4. The facts here come from the founder's facts file of 18 Nov 2026. Before editing, confirm every file, route and flag named here exists in the repo. If one differs, report it. Do not create a parallel file.

## 1. The business on one screen

GrowVera is a sole-trader business in Sydney that helps local businesses get named by AI assistants (ChatGPT, Gemini, Perplexity). Launch vertical: beauty and wellness clinics. Today it has no clients, no published results, no paid offer on sale, no Instagram account, and is not registered for GST.

Everything sold is one ladder. Each cheaper step exists to earn a conversation about Managed.

| Step | Price (AUD) | Its job | Where it happens |
|---|---|---|---|
| Free self-test | 0 | Shows the owner the problem on their own business; captures an email | `/ai-kit/test`, reached from an Instagram DM link |
| Kit: "Get Recommended by AI, by GrowVera" | 37 (+17 order bump) | Finds owners who will pay; covers ad cost | `/ai-kit`, Stripe Checkout |
| Full AI Visibility Audit | 149 | Proof on their own business | Existing `/buy/audit` flow, currently off |
| Results call | Included | Presents the audit; ends with the Managed offer | 20-minute video call |
| Managed | 790 a month (590 for the first 3 clients' first 3 months) | The profit | Written proposal after the call. No public checkout |

Targets: A$5,000 revenue, then Managed clients. Month-1 cash budget is A$200, so nothing here may add a paid tool without asking.

## 2. Rules for every session

1. **Claim only what GrowVera delivers today.** All public copy must pass `lib/claims.ts`, the pricing checks and `docs/deliverable-check.md`. Never edit or bypass a gate to make copy pass. If a gate blocks naming ChatGPT, Gemini or Perplexity, stop and ask.
2. **No outcome promises.** Never say an assistant will name a business. No ranking, booking, revenue or health claims. Use "improve your chances".
3. **No invented proof.** No testimonials, client counts, logos, case studies or result numbers unless they are in `content/proof.ts` with a consent date. Every statistic carries its source and date. If there is no proof yet, leave the proof block out.
4. **No fake urgency.** No resetting timers, no "only 3 left", no compare-at price that was never charged. A launch price needs a real end date.
5. **Refunds.** State a plain 30-day refund. Never write "no refunds".
6. **Prices** are in AUD with the site's existing "no GST" wording. Do not add GST.
7. **Instagram.** No cold DMs, scraping, browser bots or tools that ask for the password. One private reply per comment. Never use the Human Agent tag for automated messages. Every reel with an AI voice is flagged for the "AI info" label. Nothing is published unless it sits in `content/approved/`.
8. **Do not automate the ChatGPT, Gemini or Perplexity apps.** The founder asks the audit questions by hand and records the answers.
9. **Secrets** live in `.env`, Cloudflare Worker secrets (and the Vercel project env until the DNS cutover), never in git, never printed. `growvera-kit` gets a read-only restricted Stripe key. The site's server key is never copied out of the site's secret store.
10. **Site changes** go to `th3kasa/growvera` as a pull request with CI green. Do not merge, deploy to production, change hosting settings (Cloudflare or Vercel), or switch on `KIT_ENABLED` or `PAID_AUDIT_ENABLED`.
11. **No outside actions.** Do not create accounts, spend money, email real people or post anywhere. Draft it and ask.
12. **Email.** Marketing email goes only to people who gave their address on a GrowVera form or bought, and always carries an unsubscribe link and the sender's identity. The 389 legacy trade prospects are never emailed.
13. **Writing.** Plain Australian English, about a grade 8 reading level, no jargon.
14. **Library and API details** (Stripe, Next.js, Resend, Meta Graph API, Kokoro): check current documentation before coding. Do not rely on memory.

## 3. Who decides what

| Claude Code may do alone | Ask the founder first |
|---|---|
| Create files, branches, tests and draft PRs | Merge, deploy, or change any flag or environment variable |
| Draft copy, scripts, emails, reports | Publish, post, or send anything to a real person |
| Run Stripe in test mode | Anything in Stripe live mode, refunds, prices |
| Propose a tool, with its cost | Add any paid tool or new external service |
| Fix a failing test it caused | Skip or disable a test or a copy gate |
| Score an audit from the run sheet | Send a report to a client; add a case study |

## 4. Phase 0: the founder's list (not Claude Code)

- Hosting: the site moves to Cloudflare Workers Paid, already paid for. While Vercel still serves the site, its Hobby plan is for non-commercial use only: an owner risk until the DNS cutover.
- Create the empty private GitHub repo `growvera-kit`.
- Find the DNS login for growvera.com.au (name servers at nameserver.net.au). Sending email from the domain needs DNS records. If the site already sends email, Phase 5 reuses that sender.
- In Stripe, widen the product description to cover downloadable guides, and create a restricted read-only key for `growvera-kit`.
- Create the GrowVera Instagram Business account and Facebook Page. Post by hand for the first 1 to 2 weeks.
- Run 5 free audits on test clinics using the Phase 2 toolkit, time each one, get written consent, then write `product/source/playbook.md` from what you saw.
- Record 10 screen captures of AI answers a week into `content/raw/`.

## 5. Phases

### Phase 1: workspace and rules (`growvera-kit`)

Build:
- `CLAUDE.md`: section 1 to 3 of this brief, the avatar, the KPI table from Phase 7 and the approval matrix.
- `brand/`: `voice.md`, `avatar.md`, `banned-claims.md` (copied from the site's `lib/claims.ts` and `docs/deliverable-check.md`, with the source commit noted), `hook-bank.md`.
- `.claude/agents/`: `scriptwriter.md`, `producer.md`, `publisher.md`, `support.md`, `cro.md`, `analyst.md`, `qa.md`, `audit-assistant.md`. Each states role, what it knows, what it may do, what it must ask for, and rules 1 to 12.
- `.claude/commands/`: stubs for `/daily`, `/new-reel`, `/weekly-review`, `/new-audit`.
- Folders: `product/`, `audit/`, `managed/`, `content/{raw,scripts,queue,approved,published}/`, `scripts/`, `emails/`, `data/`, `docs/`. Add `.env.example` and a `.gitignore` that excludes `.env`.

Avatar for `brand/avatar.md`: the owner of a 1 to 6 chair salon or clinic who does the marketing at night on a phone, has heard a client say "ChatGPT recommended" a competitor, and wants a plan they can work themselves. Audit and Managed buyers are clinics where one new client is worth several hundred dollars: skin and cosmetic, dental, physio, multi-location.

Done when: the tree exists, every agent file carries the rules, and `banned-claims.md` matches the site's gates line for line.

### Phase 2: audit toolkit (`growvera-kit/audit/`)

Goal: let the founder deliver the A$149 audit by hand in under 3 hours, starting with the 5 free ones.

Build:
- `new_audit.py <client>`: creates `audit/clients/<client>/` with `intake.md` (name, address, suburbs, top 3 services, website, Google Business Profile link, 3 competitors), `questions.md` (10 questions from the intake: 4 discovery, 2 comparison, 2 trust, 2 logistics, suburb in every question), `runsheet.csv` and `screenshots/`.
- `runsheet.csv`: 90 pre-filled rows (10 questions × 3 assistants × 3 runs). Columns: datetime, assistant, question_id, question_type, run, named, position, competitors_named, sources_cited, facts_stated, facts_correct, screenshot_file.
- `score.py <client>`: appearance rate per assistant (discovery and comparison answers naming the business ÷ all such answers), accuracy rate (answers with all facts correct ÷ answers stating any facts), share of voice (top 5 competitors across discovery answers). Lists any unfilled rows instead of guessing.
- `report.py <client>`: fills the 8-part report and renders a dated PDF with Playwright. Parts: one-page summary, method and limits, results by assistant, what AI gets wrong, who gets named instead, source check, ranked fix list, appendix of raw answers. It quotes recorded answers only; an empty field prints "not recorded".
- `templates/`: `report.html`, `consent.md` (permission to publish dated before and after, no causal claim), `results-call.md` (20-minute agenda that ends with the Managed offer), `retest.md` (same questions at 90 days).
- A clearly labelled sample client with made-up data, used only by tests.

Limits printed in every report: answers vary run to run; this is a sample on one date, not a ranking; no one can guarantee a mention; the fixes are what visible businesses tend to have, not proven causes; the supporting studies are vendor studies of US businesses.

Also: read `lib/tiers.ts` in the site repo and report any gap between what the site says the Full Audit covers and this method.

Done when: the sample client runs from `new_audit.py` to a PDF, and unit tests prove the three scores against hand-worked numbers.

### Phase 3: the kit (`growvera-kit/product/`)

Needs `product/source/playbook.md` from the founder. If it is missing, stop.

Build:
- `STYLE.md`, then an outline, then one chapter per turn as Markdown. Target 38 to 50 pages.
- Contents: the 60-second self-test (5 prompts); a 7-day plan ordered by evidence (day 1 baseline, day 2 Google review requests, day 3 Google Business Profile, days 4 and 5 service-and-suburb pages, day 6 listings and matching facts, day 7 re-test and tracker); review-request scripts; page templates; a listings checklist for AU, US and UK; a "don't bother" page (schema, FAQ schema, page speed and llms.txt showed no meaningful link to AI visibility in Insites' 2026 study of 10,000 businesses).
- Every statement about how assistants choose businesses is marked "observed", with source and date, and says the studies show correlation, not cause.
- Variables `{vertical}`, `{services}`, `{example_suburb}`. Render the salon and skin clinic variants first.
- Order bump: a pack of 40 prompts that draft service pages, FAQ answers and Google Business Profile posts.
- `tracker.csv` and a Google Sheets version the founder uploads.
- `build.py`: Markdown to HTML to PDF with Playwright and one CSS file. Version 1.0 with a changelog.
- A lint that fails the build on banned phrases from `brand/banned-claims.md`.

Done when: both PDFs render, links resolve, the lint passes, and the founder has read chapter 1.

### Phase 4: site pages (`th3kasa/growvera`)

Build, on one branch, as a draft PR:
- `app/ai-kit/page.tsx`, sales page. Order: proof block (only consented, dated screenshots, otherwise omitted) → H1 "Check if ChatGPT recommends your [salon]. Then work a 7-day plan to improve your chances." → "A$37 one-time · instant download · 30-day refund · no GST" → button → 5 named pains, each answered → how it works in 3 steps → what's inside, day by day → who it's from → FAQ → final button → sticky bar. Refund policy, terms and a contact email on the page.
- `app/ai-kit/test/page.tsx`, the free self-test. The owner enters service and suburb, the page builds 5 prompts with copy buttons, the owner pastes them into the assistants and ticks named or not named, and the page shows the score. GrowVera queries nothing. Optional email capture with a consent line. Keep it separate from the existing Free AI Visibility Check form.
- `app/ai-kit/thanks/page.tsx`: download, what to do first, and an audit offer that renders only when `PAID_AUDIT_ENABLED` is on. Not indexed.
- Store leads wherever the existing check form stores them (confirm where), adding source, UTM values, score and consent time.
- Add the indexable routes to `INDEXABLE_ROUTES` in `lib/site.ts`. Add the kit and bump to `lib/plans.ts` and `/pricing` so the pricing checks pass.
- Capture UTM values and carry them into Checkout metadata.
- Mobile first: most visitors arrive in Instagram's in-app browser.
- Load an analytics pixel only if its environment variable is set, and update the privacy page in the same PR.

Done when: CI and all copy gates pass untouched, the pages work at phone width, and the PR is open with screenshots.

### Phase 5: checkout and delivery (`th3kasa/growvera`)

Build:
- Extend `/api/checkout` to sell the kit behind `KIT_ENABLED`, default off, following the pattern used for `PAID_AUDIT_ENABLED`. Off means no purchase is possible.
- Stripe Checkout for the A$37 kit with the A$17 bump as an optional item. Wallets on. Descriptor shows GrowVera.
- `app/api/stripe/webhook/`: verify the signature, handle `checkout.session.completed`, be idempotent, create a download link that expires after 7 days, and email it. Add a "send my link again" form.
- Email: reuse the site's existing sender if there is one. Otherwise propose Resend on the free tier and list the DNS records the founder must add.
- `emails/`: drafts of the delivery email and a 7-day buyer sequence that mirrors the kit, with the audit offer on day 7. Propose the cheapest way to send the sequence and wait for approval before building it.
- A test-mode script that buys the kit and checks the email and link. `docs/refunds.md` for the founder.
- Leave the audit flow untouched.

Done when, in test mode: a purchase delivers the email and a working link, an expired link is refused, a replayed webhook sends nothing, and with the flag off the route refuses. PR open, CI green.

### Phase 6: reel pipeline (`growvera-kit`)

Build:
- `scripts/render_reel.py`: input a screen recording, a script and a voice file; output a 1080×1920 MP4 under 45 seconds with burned-in captions, the brand frame and blur boxes over other businesses' names.
- Voice: Kokoro-82M run locally (Apache 2.0). Read its model card for install steps. Fallback: the founder's recorded voice.
- `/new-reel`: draft a script from `brand/hook-bank.md` in five beats (hook 0 to 2 s, proof 2 to 12 s, the reason 12 to 25 s, one fix 25 to 40 s, "Comment LIST" in the last 4 s), make the voice, render, and place the result in `content/queue/` with a review note. The script may say only what the recording shows.
- `docs/manychat-flow.md`: the exact messages for the LIST flow, for the founder to build by hand. Public reply (5 variants), private reply with a button, the link `https://www.growvera.com.au/ai-kit/test?utm_source=ig&utm_medium=dm&utm_campaign=reel_{id}`, one reminder at 23 hours, nothing after the window closes.

Done when: a sample recording becomes a reel that passes checks for size, length and captions, and the review note says the AI label is required.

### Phase 7: daily loop, checks and numbers (`growvera-kit`)

Build:
- `scripts/kpi_report.py` and `/daily`: read Stripe with the read-only key and the CSV exports the founder drops into `data/inbox/` (Instagram insights, ManyChat), append to `data/kpis.csv`, write a 10-line report to `data/daily/{date}.md` with one recommended test.
- `scripts/qa_check.py`: the DM link resolves, pages return 200, a test-mode checkout completes, the webhook fires, the email arrives, the download link works and expires. A failure is reported at the top of the daily report.
- `scripts/publish_ig.py`: posts only from `content/approved/`, dry-run by default. It needs a Meta app token the founder creates. Not used during the hand-posting weeks.
- `/weekly-review`: top 3 issues from `data/feedback.md`, one test for next week, logged in `data/tests.md`.

Keep and fix lines for the report: 3-second views ÷ impressions ≥ 30%; link click rate ≥ 1.0%; cost per landing page view ≤ A$1.00; test page to email ≥ 35%; sales page to checkout start ≥ 10%; checkout to purchase ≥ 50%; cost per first purchase ≤ A$40; average order ≥ A$41; refunds ≤ 5%. These are planning targets, not benchmarks.

Done when: `/daily` runs from `claude -p "/daily"` on sample data and the checks fail loudly when a link is broken.

### Phase 8: audit switch-on and the Managed pack

Starts only after the founder confirms 5 free audits are done and timed.

Build:
- Site PR: test the existing `/buy/audit` flow in test mode on a preview deployment. Propose copy that states delivery in 3 business days on a 20-minute results call, and reconcile it with `AUDIT_SLA_HOURS` and `lib/tiers.ts`. Add an intake form and a booking link the founder supplies. The founder switches the flag.
- `managed/scope.md`, a draft for the founder to edit: monthly re-test of 25 questions on 3 assistants, a review-request system run for the client, Google Business Profile kept current, 2 service-and-suburb pages a month, listing corrections, a one-page report and a 20-minute call. About 6 to 8 hours per client a month, so cap at 8 to 10 clients.
- `managed/proposal-template.md`, `managed/monthly-report.html`, and `managed/terms-draft.md` (month to month or a stated minimum, cancel in writing, no promise of a mention). The terms are a draft for the founder to have checked, not legal advice.
- `managed/retest.py`: reuses the Phase 2 scoring for the monthly 25-question re-test.
- Site PR, only after the founder approves the scope: Managed copy that matches the scope exactly and passes the gates. Managed stays by application. The founding price appears in proposals only.
- A case study is added to `content/proof.ts` only with a consent date, dated before and after, and no causal claim.

Done when: the audit can be bought in test mode on a preview, the Managed pack renders a sample proposal and report, and both PRs are open.

## 6. Stop and ask

Stop the session and ask the founder when: a copy gate fails, a file named here is missing, a step needs a paid tool, live keys or DNS, a client's data would leave `growvera-kit`, or two rules in this brief conflict.
