# GrowVera setup runbook (AEO business, Grokbot-run)

Everything the self-running business needs. Most of it is config. The bot setup
itself is in `ops/README.md`.

## 1. Airtable schema (one base)

Field names must match exactly (case-sensitive). Single-line text unless noted.
`typecast` is on, so single-select options are created on first write. **Fields
must exist before the first write**, so add them all now.

The tables and fields below are defined once in `src/lib/schema.ts`. Run
`npm run preflight` (section 7) to compare a live base with it: it lists
missing tables, missing fields and type mismatches, read-only. Fields marked
*outbound* are used only by the lead engine and are not required for the
free-check and paid-audit path.

### `Leads` (the CRM; inbound, outbound and clients all live here)
- Identity: `LeadId`, `Business`, `Name`, `Category` (trade), `Region` (suburb), `Phone`, `Email`, `Website`; *outbound*: `Address`
- Pipeline: `Status` (single select, see lifecycle below), `Source` (single select), `Notes` (long text), `UpdatedAt` (date/time, ISO); *outbound*: `Score` (number), `Signal` (long text), `Touches` (number)
- Outreach (*outbound*): `Pitch` (long text), `OfferUrl`, `Channel` (single select), `Variant`, `SentAt`, `RepliedAt`. Required: `LastEmailAt` (date/time)
- Prospect demo sites (*outbound*): `DemoUrl`, `DemoSlug`, `DemoHtml` (long text), `Rating` (number), `ReviewsCount` (number)
- Audit: `AuditData` (long text, gzip JSON), `ReportKey`, `ReportUrl`, `AuditTier`, `AuditAt` (date/time), `AuditCostUsd` (number), `AeoScore` (number), `ShareOfAnswer` (number), `CurrentShare` (number), `LastMeasuredAt` (date/time)
- Baseline: `PromptSet` (long text), `BaselineShare` (number)
- Attribution (free-check form, first touch; all single-line text unless noted): `Code` (the per-prospect code from `?c=`, upper-case, max 16), `UtmSource`, `UtmMedium`, `UtmCampaign`, `UtmTerm`, `UtmContent` (max 100 each), `Referrer` (origin + path, max 300), `LandingPath` (max 200), `FirstSeenAt` (date/time, ISO)
- Consent (Scorecard form, `consent-v3`): `ConsentResult` (always true on consent-v3 rows: submitting the form is the request for the Scorecard by email; there is no box), `ConsentMarketing` (checkbox, optional second box), `ConsentAt` (date/time, ISO, set by the server), `ConsentText` (single-line text: the wording version id, e.g. `consent-v3`; the exact labels for each id are in `src/lib/consent.ts` and must never be edited in place, add a new id). No IP address is stored.
- Qualification (optional questions after the first request, posted to `/api/lead/qualify`, `src/lib/qualify.ts`; all single select, the app writes with typecast so options are created on first use): `TeamSize` (Just me / 2–5 / 6–15 / 16+), `JobValueBand` (Under A$500 / A$500–2,000 / A$2,000–10,000 / Over A$10,000), `CapacityBand` (new jobs a month they could take on: Under 5 / 5–15 / 15–40 / 40+), `FindsCustomersVia` (Google search / Referrals / Directories like hipages or Oneflare / Social media / Other), `Interest` (Just the free Scorecard / The Scorecard, then a call about my leads and quotes; older rows may hold the earlier labels Just the free check / The check, then a call about getting recommended more often), `FitScore` (A / B / C). FitScore: **A** = asked for a call, or (typical job A$2,000+ or team of 6+) and room for 5+ new jobs a month; **C** = works alone, typical job under A$500 and room for under 5 new jobs a month; **B** = everyone else. A request with no answers is stored without them, with the founder alert prefixed `[?]`. If these fields are missing, `/api/lead/qualify` (or `/api/lead`) stores the contact details without them and the founder alert says so (the answers are in the alert). Create them before deploying.
- Scorecard v2 (optional step-2 numbers and the response test, `src/lib/qualify.ts`, written by `/api/lead/qualify`; `ScorecardName` by `/api/lead`): `ScorecardAnswers` (long text, JSON of the numbers the visitor gave: avgJobValue, leadsPerMonth, leadSpendPerMonth, jobsWonPerMonth, openBatteryQuotes), `ScorecardName` (single-line text, the Scorecard name the visitor saw, for the A/B test), `ResponseTestConsent` (checkbox, ticked only when the visitor ticked the response-test box), `ResponseTestConsentAt` (date/time, ISO), `ResponseTestConsentText` (single-line text, the exact tick-box wording), `ResponseTestAt` (date/time, when the labelled test enquiry is due, 1 to 7 days after consent), `ResponseTestMinutes` (number, reply time recorded by Basem after the test). If these fields are missing, `/api/lead/qualify` stores the answers without them and the founder alert carries the data.
- Payments: `AuditPaymentIntent`, `AuditPaid` (number), `StripeCustomer`
- Calls with Basem (*required*, written by the Cal.com booking webhook): `BookedAt` (date/time, cleared on cancel), `CallAt` (date/time, the call's start; moves on reschedule). The webhook never changes `Status`.

**`Source`** on a free-check row is set from attribution: `Letter` or `Call` when there is a prospect code and `utm_medium` is `letter`/`mail`/`post` or `call`/`phone`; otherwise `utm_source`; otherwise the referrer's host (own site ignored); otherwise `Direct`. The code is always kept in `Code`. Put `utm_medium=letter` (or `call`) on the URL printed in the letter, e.g. `growvera.com.au/?c=K7Q2&utm_medium=letter`, so the channel is known; a bare `?c=K7Q2` is stored with the code but its Source falls back to the referrer or `Direct`.

**Founder alerts** (to `NOTIFY_TO`): one email for every accepted Scorecard request (subject prefixed `[A]`, `[B]` or `[C]` by FitScore, or `[?]` when the request has no answers yet; fit and answers first, then submitted fields, attribution, consent), and one `[A]/[B]/[C] Answers for <business>` email when the optional questions are sent, and one for every CRM store failure with the full payload (the form shows an error, HTTP 502). With Airtable unset the failure email is still attempted. The honeypot sends nothing. A repeat request within 7 days (or while one is queued) returns `{queued:false, reason:"recent_request"}`, stores nothing and sends no alert.

**Lifecycle (`Status`).** Outbound: found → gathered → built → ready → pitched → replied / lapsed / suppressed.
Clients: `New` → `mini_requested` → `mini_review` (Scorecard saved, waiting for Basem's read; nothing is emailed) → `mini_approved` (set by Basem; the next sweep sends it) → `mini_sent` → `audit_paid` → `audit_delivered`, or `refunded`. `mini_unsent` / `audit_unsent` mean the report is stored but its email has not gone out; the delivery runner resends it on each sweep and only then sets `mini_sent` / `audit_delivered`. (`retainer`/`churned`, and the old `sprint_*` values, are legacy.)
`audit_paid` is set **only** by the Stripe webhook (or by the founding-free-audit tool). Bots can't set it.
`paid_unmatched` is set **only** by the Stripe webhook, for money no offer claims: a payment with no or an unknown `metadata.offer` (for example a payment link), any subscription checkout, or a Full Audit paid while `PAID_AUDIT_ENABLED` is off. The founder gets an email with the session id, amount, currency and customer email, and resolves it by hand (deliver, or refund in Stripe). Bots can't set or clear it.

### `Messages` (every email to a client or prospect)
`To`, `LeadId`, `Subject`, `Body` (long text), `Kind` (single select: transactional, reply, marketing), `Sender`, `SentAt` (date/time, ISO)

### `AgentLog` (every agent API call)
`At` (date/time, ISO), `Role`, `Tool`, `Args` (long text), `Status` (number), `Ok` (checkbox), `Result` (long text)

### `StripeEvents` (webhook idempotency)
`EventId`, `Type`, `ObjectId`, `ReceivedAt` (date/time, ISO). One row per processed Stripe event, so a replayed event does nothing. If the table is missing or Airtable is down, the webhook logs it and still records the payment and alerts the founder. Override the name with `AIRTABLE_STRIPE_EVENTS_TABLE`.

### `Settings` (runtime kill switches and counters)
`Key`, `Value`. Keys used: `outreach_enabled`, `agents_enabled`, `target_index`, `founding_free_audits_used`, `last_alert_*`.

### `Suppression` (do-not-contact list)
`Email`. Checked before every send: a suppressed address gets no marketing and no agent-written email, only automated mail it asked for (the requested check result, a payment receipt). `/api/unsubscribe` adds a row (once per address) when someone uses the signed link in a marketing email, and alerts the founder.

### `Outreach` (optional until outreach is switched on)
`LeadId`, `Business`, `Channel` (single select), `Variant`, `Email`, `SentAt` (date/time, ISO). One row per outbound message.

### `Experiments` (optional; written by the weekly optimizer)
`Key`, `Channel` (single select), `Variant`, `Sent` (number), `Replied` (number), `Booked` (number), `ReplyRate` (number), `BookingRate` (number), `Active` (checkbox), `UpdatedAt` (date/time, ISO).

### `ContactEvidence` (optional until automatic outreach is switched on)
The lead collector's record of why each address may be emailed (Spam Act s16(5)). One row per accepted address, written before the address is used; append-only, never edited or deleted. Without this table the collector accepts nothing. Create it with these fields (all single line text unless noted):
`LeadId`, `Email`, `Basis` (single select: `role`, `owner`, `sole`), `Rule`, `PageUrl`, `FetchedAt` (date/time, ISO, include time), `Snippet` (long text), `PageSha256`, `PagesScanned` (long text: JSON), `RefusalScan`, `Collector`, `CreatedBy`. On Cloudflare D1 the table comes from `migrations/0002_contact_evidence.sql` (Actions → D1 migrate).

**Outreach store tables** (optional; only when outreach runs on GitHub Actions).
The lead system's own store, kept in the CRM so scheduled jobs can run it (pipeline/leadgen/crmStore.ts). No email address is stored in `ProspectLeads` or `OutreachEvents`; `OutreachQueue` holds the email drafts.

### `ProspectLeads`
`LeadId`, `Data` (long text: JSON), `UpdatedAt` (date/time, ISO).

### `OutreachQueue`
`Key`, `LeadId`, `Status`, `Data` (long text: JSON), `UpdatedAt` (date/time, ISO).

### `OutreachEvents`
`LeadId`, `Type`, `At` (date/time, ISO), `Data` (long text: JSON). Append-only.

On Cloudflare D1 these come from `migrations/0003_outreach_store.sql` (Actions → D1 migrate).

### `FoundingClients`
`ClientId`, `Business`, `Trade`, `Areas` (long text: JSON), `StartDate`, `EndDate` (date/time), `PausedDays`, `Target` (number), `Status` (select), `ViewToken`, `WebhookSecret`, `Salt`, `RepeatHashing` (checkbox, off by default), `Options` (long text: JSON; includes `datasetId` for the Meta CRM event), `Notes` (long text), `PageId` (the client's Facebook Page id), `BookingUrl` (the client's Cal.com link), `SenderName` (the installer's brand), `ReplyTo` (the installer's email). Founding Offer clients; created only through the `founding.create` agent tool.

### `FoundingVisits`
`FoundingClientId`, `BookingRef`, `BookedAt`, `VisitAt` (date/time), `Suburb`, `Source`, `PersonHash`, `PhoneHash`, `PropertyHash` (written only when the client's `RepeatHashing` is on), `Status`, `ExcludeReason` (select), `Note` (long text), `CreatedAt` (date/time). Never names, emails, phones, addresses or postcodes.
`LeadgenId` (the Meta lead a booking came from, set only when it matched a `FoundingLeads` row) and `ShowedAt` (date/time, set by `founding.showed`) were added by migration 0015.

### `FoundingLeads`
`FoundingClientId`, `LeadgenId`, `PageId`, `ReceivedAt` (date/time), `FirstReplyAt` (date/time, when the instant reply went out), `BookedAt` (date/time, when a booking carrying the lead id arrived), `Note` (long text). Meta leads as ids and timestamps only: never a name, email, phone or address (the contact is fetched from Meta at send time and dropped). Written by `/api/founding-meta`.

### `FoundingStages`
`FoundingClientId`, `Stage` (select: F0 to F6), `DueAt` (date/time), `DoneAt` (date/time), `Hours` (number), `Blocker` (long text), `EvidenceUrl` (text: a link only, never personal data), `Note` (long text), `UpdatedBy` (text: the agent role), `UpdatedAt` (date/time). The Founding Offer trial stages, 7 rows per client, seeded by `founding.create` or the first `founding.stages` call and changed with `founding.stage_update`. Internal delivery tracking; blocker, note and link reject email addresses and phone numbers. It replaces the private run sheet once D1 is live.

All four Founding tables are D1 only (no Airtable path, no name override): they come from `migrations/0014_founding_visits.sql`, `migrations/0015_founding_booking.sql` and `migrations/0016_founding_stages.sql` (Actions → D1 migrate). See `docs/delivery/founding-offer-system.md`.

### `Clients`
`ClientId`, `LeadId`, `Business`, `ABN`, `ContactName`, `ContactEmail`, `ContactPhone`, `Trade` (select), `Areas` (long text), `Website`, `Source`, `Status` (select), `Owner`, `NextAction`, `NextActionAt` (date/time), `MonthlyValue`, `LifetimeValue` (number), `Notes` (long text), `CreatedAt`, `UpdatedAt` (date/time). Paying clients in the client CRM (`src/lib/clientCrm.ts`, `/admin/clients`).

### `Engagements`
`ClientId`, `Service` (select), `Billing` (select), `Price` (number), `StartDate`, `TargetDate` (date/time), `Status` (select), `Notes` (long text). One row per service delivered to a client.

### `EngagementStages`
`EngagementId`, `Stage`, `DueAt`, `DoneAt` (date/time), `Hours` (number), `Blocker` (long text), `EvidenceUrl` (text: a link only), `Note` (long text), `UpdatedBy`, `UpdatedAt` (date/time). The delivery checklist for each engagement; the client portal shows it read-only.

### `ClientActivity`
`ClientId`, `EngagementId`, `At` (date/time), `Type` (select), `Summary` (long text), `By`. The client's activity trail. Never holds a portal password.

### `PortalUsers`
`ClientId`, `Username` (the client's email), `PasswordHash`, `MustChange` (number), `TempExpiresAt`, `TempUsedAt` (date/time), `TotpSecret` (encrypted with `PORTAL_SECRET`), `TotpEnabled`, `TotpLastStep` (number), `RecoveryHashes` (long text: hashes only), `Status` (select), `CreatedAt`, `LastLoginAt`, `UpdatedAt` (date/time). One client portal login per client.

### `PortalCredentials`
`UserId`, `CredentialId`, `PublicKey` (long text), `Counter` (number), `Transports`, `Label`, `CreatedAt`, `LastUsedAt` (date/time). Passkeys.

### `PortalSessions`
`UserId`, `TokenHash`, `Stage` (select), `Method`, `ExpiresAt`, `CreatedAt` (date/time). Portal sign-in sessions, stored as hashes.

### `PortalAttempts`
`Key`, `At` (date/time). Sign-in rate limiting.

### `PortalChallenges`
`Ref`, `Kind` (select), `Challenge`, `ExpiresAt` (date/time). Short-lived passkey challenges.

### `SupportMessages`
`ClientId`, `ParentId`, `Author` (select), `Kind` (select), `Body` (long text), `At`, `ClientReadAt`, `AdminReadAt` (date/time). One private support thread per client (`/portal/support`, `/admin/support`).

These ten tables are D1 only (no Airtable path, no name override): `Clients`, `Engagements`, `EngagementStages` and `ClientActivity` come from `migrations/0017_clients.sql`, the five `Portal` tables from `migrations/0018_client_portal.sql`, and `SupportMessages` from `migrations/0019_support_chat.sql` (Actions → D1 migrate). All three migrations only add tables and indexes.

Table names can be overridden with `AIRTABLE_LEADS_TABLE`, `AIRTABLE_MESSAGES_TABLE`, `AIRTABLE_AGENTLOG_TABLE`, `AIRTABLE_SETTINGS_TABLE`, `AIRTABLE_SUPPRESSION_TABLE`, `AIRTABLE_STRIPE_EVENTS_TABLE`, `AIRTABLE_OUTREACH_TABLE`, `AIRTABLE_EXPERIMENTS_TABLE`, `AIRTABLE_CONTACT_EVIDENCE_TABLE`, `AIRTABLE_PROSPECT_LEADS_TABLE`, `AIRTABLE_OUTREACH_QUEUE_TABLE` and `AIRTABLE_OUTREACH_EVENTS_TABLE`; preflight follows the overrides.

**Token scopes** (personal access token, with the base added): `data.records:read`, `data.records:write` and `schema.bases:read` (preflight needs the last one).

## 2. Stripe

1. Set `STRIPE_SECRET_KEY` (site secret + GitHub secret, for refunds; site secrets are Worker secrets on `growvera`). Prices are built inline from `src/lib/tiers.ts`.
2. Webhook → `https://www.growvera.com.au/api/stripe-webhook`, events: `checkout.session.completed`, `charge.refunded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`. Put the signing secret in `STRIPE_WEBHOOK_SECRET`. Without it the endpoint answers 503 and Stripe keeps retrying; a bad signature gets 400.
3. The Full Audit is sold only while `PAID_AUDIT_ENABLED` is `1` or `true` (site build env, then redeploy: the Cloudflare build env; and a GitHub Actions variable). Payments that still arrive while it is off are recorded as `paid_unmatched` and alerted, never dropped.
4. Founding offer: create a 100%-off coupon + promotion code limited to 10 redemptions (e.g. `FIRST10`). The Acquisition bot posts it.

## 3. Answer engines

For each engine you want: an API key (GitHub **secret**) and a model id that
supports web search (GitHub **variable**, so it can change without code):
`OPENAI_API_KEY`/`OPENAI_SEARCH_MODEL`, `XAI_API_KEY`/`XAI_SEARCH_MODEL`,
`PERPLEXITY_API_KEY`/`PERPLEXITY_MODEL`, `GEMINI_API_KEY`/`GEMINI_MODEL`.
Free checks and full audits call only **approved** engines: those with both a key
and a model **and** listed in `PUBLIC_ENGINES` (the engines that have passed QA and
may be named publicly; GitHub Actions **variable**, and the same value in the site build env).
A key on its own is not enough. Free (mini) checks use up to 3 approved engines
(in the order ChatGPT, Grok, Perplexity, Gemini); full audits use every approved
engine. The cell runner applies the same rule (`approvedEngines` in
`pipeline/aeo/engines.ts`).

If no engine is approved (for example `PUBLIC_ENGINES` is unset), the delivery
runner does not run queued audits: each waiting lead gets one note ("No approved
answer engine configured; set PUBLIC_ENGINES") and stays queued, and the founder
gets one alert when a lead is first held. They run on the first sweep after
`PUBLIC_ENGINES` is set. `npm run preflight` fails in this state. Audits never
email a simulated result.

First live test (local, nothing stored or sent):

```bash
npm run aeo -- --name "Some Real Plumber" --suburb "Cronulla NSW" --trade Plumber --website example.com.au --tier mini
```

Check `pipeline/output/reports/*.html`. If an engine errors, its API shape has
changed. Fix the adapter in `pipeline/aeo/engines.ts`.

## 4. Env vars

See `.env.example` for the full list. The curated list with where each one must be set (and whether it is required) is `src/lib/envSpec.ts`; `npm run preflight` checks it and `npm run env:check` fails CI if the code reads a variable that is not listed. Where each one goes:
- **Site runtime** (Worker secrets on `growvera`): Airtable, Stripe, Zoho, `ADMIN_PASSWORD`, `GITHUB_DISPATCH_TOKEN`, `GITHUB_REPO`, `AGENT_TOKEN_*`, `AGENTS_ENABLED`, `NEXT_PUBLIC_SITE_URL`, `UNSUBSCRIBE_SECRET` (needed before any marketing email: `openssl rand -base64 32`; never rotate it away, see `src/lib/unsubscribe.ts`).
- **GitHub Actions secrets**: Airtable, `OPENROUTER_API_KEY`, `GOOGLE_PLACES_API_KEY`, engine keys, `STRIPE_SECRET_KEY`, `ZOHO_SMTP_PASS`, `NOTIFY_TO`, `OUTREACH_ENABLED`, `DAILY_OUTREACH_CAP`.
- **GitHub Actions variables**: engine `*_MODEL` ids, `AEO_DAILY_BUDGET_USD`, `AGENT_PERSONA_NAME`.

## 5. The self-running schedule (all GitHub Actions)

| Workflow | When | Does |
|---|---|---|
| `deliver.yml` | at once when the site dispatches it (`workflow_dispatch` with the `lead` input, needs `GITHUB_DISPATCH_TOKEN` with Actions: write only), plus every 3 hours at minute 17 (`17 */3 * * *`) as a safety net | runs queued free checks and paid audits, emails reports |
| `lead-engine.yml` | by hand or agent API only (no timer) | prospects a suburb × trade, mini-audits each, drafts pitches; its cold-email step is **frozen** |
| `optimizer.yml` | by hand only (no timer) | pauses losing outreach variants (there is no outreach data while the engine is frozen) |
| `ci.yml` | every PR | typecheck + AEO smoke, payments and lead tests + build; required before the owner merges |

## 6. Safety

- Marketing consent (Spam Act 2003; owner decision 11 Nov 2026: no cold email): `sendClientEmail` (the only sender) refuses every `kind: "marketing"` email unless the recipient's Leads row has `ConsentMarketing` = true (default deny; no row or a failed lookup also blocks). The form's optional second box sets it. Consent given on a call or in a reply is recorded by the founder: tick `ConsentMarketing`, set `ConsentAt`, and put the date, channel and the person's words in `ConsentText` (e.g. `phone 2026-11-20: "yes, email me the result and follow-ups"`). `ConsentResult` (true on every consent-v3 request) covers only the requested result email. Any new marketing send must go through `sendClientEmail` so the guard applies; agents cannot send marketing (`email.send` allows only reply/transactional).
- **The legacy cold-email engine is frozen** (owner decision 11 Nov 2026: no cold email to tradies). `pipeline/outreach.ts` sends nothing unless `OUTREACH_ENGINE_V2=1`, which no workflow passes, and `lead-engine.yml` and `optimize.yml` have no schedule. First contact is a posted letter or a Do-Not-Call-washed permission call; email follows only express consent. Drafts are written to the templates in `ops/drafts/README.md` and must pass `npm run outreach:lint -- <batch> --crm` before they go out.
- Every marketing email carries a signed unsubscribe link and `List-Unsubscribe` + `List-Unsubscribe-Post` (one-click) headers, added by `sendClientEmail`. Without `UNSUBSCRIBE_SECRET` every marketing send is refused. The link opens `/unsubscribe`, a confirmation page; only its button (or a mail client's one-click POST) unsubscribes, so link scanners cannot. Replies saying STOP are handled by hand: add the address to `Suppression` within 2 business days.
- One guarded sender (`src/lib/clientMail.ts`) for every client email: suppression check, 30-minute throttle (marketing and agent-written mail; the automated payment welcome and report email skip it), 6 per recipient per day, logged to `Messages`.
- Audit spend is capped at `AEO_DAILY_BUDGET_USD` per rolling 24 h.
- Kill switches: `outreach_enabled` and `agents_enabled` in Settings (dashboard + CEO bot), or the env fallbacks.

## 7. Preflight (read-only readiness check)

Run it before the first deploy and after any Airtable, site-host or GitHub settings change:

```bash
# Load the site variables into this shell. Cloudflare cannot read secrets back, so
# export them from wherever you keep them (password manager) into
# .env.preflight.local (a git-ignored file; delete it when done).
set -a; . ./.env.preflight.local; set +a
npm run preflight                      # checklist, exit 0 only if every required item passes
npm run preflight -- --json            # machine output
npm run preflight -- --only site       # skip GitHub-Actions-only variables (secrets cannot be read back from GitHub)
```

It checks the Airtable schema above (tables, fields, types) through the metadata endpoint, the variables in `src/lib/envSpec.ts` by name only, which answer engines have a key and a model compared with `PUBLIC_ENGINES`, that `deliver.yml` is on `origin/main`, and the payment safety rules (`PAID_AUDIT_ENABLED` on needs `STRIPE_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY` and `NOTIFY_TO`). It makes only read requests, never prints a value, and `✗` items make it exit non-zero; `!` items are warnings. `npm run preflight:test` covers it offline in CI.
