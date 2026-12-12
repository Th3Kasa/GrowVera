# WS4 build steps: outbound lead engine

Brief: `plans/2027-launch/ws4-outbound.md`. Research: `docs/research/2026-12-ws4-*.md`. Branch `claude/ws4-outbound`.

Rules for every builder:
- Touch only the files the step names. Never edit `pipeline/leadgen/test.ts`, `pipeline/leadgen/types.ts` or `package.json`: the Opus session wires tests and types.
- Each step's tests live in its own file under `pipeline/leadgen/tests/` and export `async function run(): Promise<void>`, like `pipeline/leadgen/tests/auto.ts`. They are offline: no network, no real keys, injected fakes only. Run them with `npx tsx -e 'import("./pipeline/leadgen/tests/<name>.ts").then(m=>m.run()).then(()=>console.log("ok"))'`.
- `npx tsc --noEmit -p .` must pass.
- Nothing sends email, calls a paid API or reads a real secret. Every new env var is read at call time (not at import).
- No email address, prospect name or page text in logs (`pipeline/leadgen/log.ts`).

Step 0 (Opus, done): `pipeline/leadgen/types.ts` gains `Lead.abn/suburb/tier`, `ReplyKind`, and the events `answered`, `model`, `incident`, plus `kind`/`needsCheck` on `reply`.

## Step 1: model routing ladder

Files: `pipeline/llmRoute.ts` (new), `pipeline/leadgen/tests/route.ts` (new).

Build:
- `export type Rung = "freellmapi" | "haiku" | "sonnet" | "opus" | "fable"` and `export const LADDER: Rung[]` in that order.
- `export const CLAUDE_MODELS = { haiku: "claude-haiku-5-5", sonnet: "claude-sonnet-5-5", opus: "claude-opus-5-5", fable: "claude-fable-5-2" }`.
- `export function freellmapiConfig(env = process.env)` returns `{ baseUrl, key, model, fallbackModel }` from `FREELLMAPI_BASE_URL`, `FREELLMAPI_KEY`, `FREELLMAPI_MODEL` (default `"gemini-3.8-flash"`), `FREELLMAPI_FALLBACK_MODEL` (default empty = no fallback). It throws if `model` or `fallbackModel` matches `/(^|\/)(auto|free|router)(\b|$)/i` ("never the free auto-router").
- `export interface Transport { call(rung: Rung, model: string, req: { system: string; prompt: string; maxTokens: number }): Promise<{ text: string; inputTokens: number; outputTokens: number }> }`.
- `export function realTransport(): Transport`: `freellmapi` rung POSTs `${baseUrl.replace(/\/$/, "")}/chat/completions` (OpenAI shape: `model`, `max_tokens`, `messages` system+user) with `Authorization: Bearer ${key}` and a 60 s `AbortSignal.timeout`; non-2xx throws an Error whose message starts with the status (e.g. `"429 ..."`). Claude rungs use `@anthropic-ai/sdk` `messages.create` with the system prompt as a cached block (`cache_control: { type: "ephemeral" }`). Not called by tests.
- `export interface SpendLedger { spent(model: string, day: string): number; add(model: string, day: string, usd: number): void }` and `export function fileLedger(dir: string): SpendLedger` (JSON file `spend.json` in `dir`) and `export function memoryLedger(): SpendLedger`.
- `export function dailyCapUsd(rung: Rung, env = process.env): number`: env `LLM_CAP_USD_HAIKU` (default 3), `LLM_CAP_USD_SONNET` (5), `LLM_CAP_USD_OPUS` (10), `LLM_CAP_USD_FABLE` (20); freellmapi has no cap (Infinity).
- `export const RUNG_RATES` USD per million tokens `{ in, out }` for each Claude model (values given by Opus in the step prompt); freellmapi 0.
- `export async function route(o: RouteOpts): Promise<RouteResult>` where
  `RouteOpts = { task: string; promptVersion: string; system: string; prompt: string; maxTokens?: number; startAt?: Rung; stopAt?: Rung; check: (text: string) => string | null; transport: Transport; ledger: SpendLedger; now: Date; alert?: (subject: string, text: string) => Promise<unknown>; env?: NodeJS.ProcessEnv }`
  and `RouteResult = { ok: true; text: string; rung: Rung; model: string; attempts: Attempt[] } | { ok: false; reason: string; attempts: Attempt[] }`,
  `Attempt = { rung: Rung; model: string; ok: boolean; error?: string; usd: number }`.
  - Walk `LADDER` from `startAt` (default freellmapi) to `stopAt` (default `"sonnet"`). Fable is reached only when `stopAt === "fable"`.
  - 2 tries per rung, 1 for fable. On freellmapi, try 1 uses `model`, try 2 uses `fallbackModel` if set, else `model` again. Skip the freellmapi rung entirely (one attempt recorded with error "not configured") if `baseUrl` or `key` is empty.
  - A try fails on a thrown error (timeout, 429, 5xx, network) or when `check(text)` returns a reason.
  - Before a Claude try, if `ledger.spent(model, day) >= dailyCapUsd(rung)` skip the rung (attempt error "daily cap reached") and call `alert` once per call to route. `day` = Sydney date of `now` (use `sydneyYmd` from `pipeline/leadgen/schedule.ts`). After a try, add its cost (`RUNG_RATES`) to the ledger.
  - When a try on opus or fable is about to run, call `alert` with subject `Model escalation: <task> reached <rung>` (Basem is told from Opus up).
  - Fail closed: if every rung fails, return `{ ok: false, reason }`.

Done when: `tests/route.ts` (fake transport, memory ledger, no network) proves: freellmapi success returns rung freellmapi; a 429 then a format failure moves to haiku; the fallback model is used on freellmapi try 2; Fable is never reached unless `stopAt: "fable"`; a reached cap skips the rung and alerts; reaching opus alerts; everything failing returns ok:false; `freellmapiConfig` rejects `"auto"` and `"openrouter/free"`. `npx tsc --noEmit -p .` passes.

## Step 2: send gates (approval, finding matches data, suppression everywhere)

Files: `pipeline/leadgen/gates.ts` (new), `pipeline/leadgen/tests/gates.ts` (new).

Build:
- `export const OWNER_FIRST_APPROVALS = 3`.
- `export function ownerApprovals(store: LeadStore): string[]`: keys of queue items with `step === "email"` whose `history` has a move `to: "approved"` with `by` not starting with `"outreach"`. Sorted by that time.
- `export function autoApprovalAllowed(store: LeadStore): boolean` = `ownerApprovals(store).length >= OWNER_FIRST_APPROVALS`.
- `export function allowedFacts(lead: Lead, extra: string[] = []): Set<string>`: lowercased tokens a draft may contain: the lead's site domain (`domainOf` in `letters.ts`) and `www.` form, the long date and ISO date of every quotable signal's `fetchedAt` (`longDate`, `sydneyDay` from `letters.ts`), `lead.code`, the phone numbers in `lead.site.identity.phones` (digits), `lead.abn`, plus `extra`.
- `export function findingMatchesData(draft: string, lead: Lead, extra: string[] = []): { ok: boolean; reasons: string[] }`:
  - front matter `leadId` equals `lead.id`; `findingDate` equals the Sydney day of a quotable signal in `lead.site.signals`;
  - every domain-like token (`/\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\b/i`, skipping `growvera.com.au` and anything after `Unsubscribe:`), every date (reuse the date regex idea in `src/lib/outreachLint.ts` HAS_DATE), every number with 2+ digits or a `%` and every `$` amount in the body (front matter excluded; the sender block lines `ABN:`/`Phone:` excluded) must be in `allowedFacts`, else a reason naming the token.
- `export interface SuppressTargets { crm(emails: string[], reason: string): Promise<string[]>; provider?: { blocklist(email: string): Promise<void> } }`.
- `export async function suppressEverywhere(store: LeadStore, leadId: string, reason: string, now: Date, by: string, t: SuppressTargets): Promise<string[]>`: appends one `suppress` event (unless one exists), cancels the lead's open queue items (statuses other than posted/rejected/cancelled, via `transition` from `queue.ts`), calls `t.crm` with the lead's contact emails, then `t.provider.blocklist` for each email. A provider failure adds a line starting `"could NOT block"` and also appends an `incident` event `{ scope: "all", open: true, leadId, detail }` so sending pauses. Returns log lines. Never throws.
- `export function openIncidents(store: LeadStore): { scope: string; detail: string; at: string }[]`: latest `incident` event per scope where `open` is true.

Done when: `tests/gates.ts` proves: 0-2 owner approvals = auto not allowed, 3 = allowed, `outreach-auto` approvals don't count; a draft quoting a date, domain, number or dollar amount not in stored data is refused with that token named; the real `buildColdEmail` draft for a fixture lead passes; `suppressEverywhere` writes one suppress event, cancels open items, calls CRM and provider once per address, and a provider error opens an incident that `openIncidents` returns. `npx tsc --noEmit -p .` passes.

## Step 3: reply classification and reply SLA

Files: `pipeline/leadgen/replies.ts` (new), `pipeline/leadgen/tests/replies.ts` (new).

Build:
- `export function classifyReply(ownText: string, subject = ""): { kind: ReplyKind; needsCheck: boolean }` (input is the person's own words, quoted history removed). Order:
  1. empty → `unclear`;
  2. only `3` (optionally with `.`, `)`, spaces, or the word "three") → `unsubscribe` (numbered breakup in email 3);
  3. opt-out words (`OPT_OUT` from `outcomes.ts`, plus `/^\s*no\b/i`, "no thanks", "not interested", "remove", "unsubscribe") → `unsubscribe` (footer says reply "no" to stop);
  4. auto-reply / out of office (`/out of (the )?office|auto(matic)?[- ]?reply|on (annual )?leave|away until|limited access to email/i`, or subject starting "Automatic reply"/"Out of Office") → `ooo`;
  5. only `1` → `yes`; only `2` → `not_now`;
  6. yes words (`/\b(yes|yep|sure|keen|interested|send (it|me|the)|go ahead|sounds good|happy to|call me|let'?s (talk|chat))\b/i`) → `yes`;
  7. not-now words (`/\b(not (right )?now|maybe later|next (month|year|quarter)|after (christmas|the new year|january)|busy)\b/i`) → `not_now`;
  8. else `unclear`.
  `needsCheck` is true for `yes` and `unclear`.
- `export function treatAsOptOut(kind: ReplyKind): boolean`: true for `unsubscribe`, `no`, `unclear` ("any doubt = unsubscribe").
- `export function businessHoursBetween(from: Date, to: Date): number`: hours inside Mon-Fri 09:00-17:00 Australia/Sydney, skipping `NATIONAL_PUBLIC_HOLIDAYS_2026_2027` (from `schedule.ts`), computed in 15-minute steps; 0 if `to <= from`.
- `export const REPLY_SLA_HOURS = 4`.
- `export function replySla(store: LeadStore, now: Date): { leadId: string; repliedAt: string; answeredAt?: string; hours: number; breached: boolean }[]`: one row per `reply` event with `kind` yes, not_now or unclear (not bounces); answered = first `answered` event for that lead after the reply; hours = business hours from reply to answer (or to `now`); breached = hours > 4.

Done when: `tests/replies.ts` proves each rule above with at least two examples each (incl. "3", "3.", "three", "No thanks", "Out of office until 6 Jan", "1", "yes send it", "after christmas", "who is this?"), that unclear needs a check and counts as opt-out, that a reply at Fri 16:00 Sydney answered Mon 10:00 is 2 business hours, that 26 Jan 2027 counts 0 hours, and that `replySla` flags a 5-hour unanswered reply. `npx tsc --noEmit -p .` passes.

## Step 4: weekly CRM CSV export and weekly summary

Files: `pipeline/leadgen/export.ts` (new), `pipeline/leadgen/tests/export.ts` (new).

Build:
- `export const EXPORT_COLUMNS` = `["business","abn","suburb","trade","place_id","website","email","source_url","date_found","snapshot_sha256","finding","finding_date","tier","grade","stage","unsubscribed_at","last_model","last_prompt_version","last_verdict","open_incidents"]`.
- `export function stageOf(store, leadId): string`: `suppressed` > `paid` > `booked` > `scorecard` > `replied` > `sent` > `queued` > `address_found` > `found`, from events and queue.
- `export function exportRows(store: LeadStore): Record<string, string>[]` and `export function toCsv(rows): string` (RFC 4180 quoting; a cell starting with `= + - @` gets a leading `'` so spreadsheets don't run it).
- Email comes only from `store.contacts(leadId).at(-1)`; the rest from the lead, events and queue.
- `export function weeklySummary(store: LeadStore, now: Date): string`: last 7 days: first emails sent, follow-ups sent, bounces and bounce %, opt-outs, complaints (opt-out replies with `kind` "unsubscribe" containing "spam"/"report" are counted as complaints, plus any `incident` with scope `complaint`), positive replies (`kind: yes`) and % of first emails by tier, scorecards, bookings, paid; reply SLA breaches (`replySla` from `replies.ts`, if Step 3 has landed, else import it anyway: Step 3 runs first); targets line comparing to bounce < 2%, complaints < 0.1% (stop at 0.3%), Tier B positive ≥ 4%, Tier A ≥ 10%. Lead codes only, never names or addresses.
- `export function spotCheckSample(store: LeadStore, now: Date, n = 5, random = Math.random): string[]`: up to `n` queue keys of emails posted in the last 7 days, chosen at random, for the owner's weekly spot check.

Done when: `tests/export.ts` builds a store with 3 leads (one suppressed, one with a reply, one with a model event) and proves columns, stage, quoting and formula-escaping, that the summary contains no "@" and has the target line, and the sample size and window. `npx tsc --noEmit -p .` passes.

## Step 5: Instantly API v2 client and offline fake

Files: `pipeline/leadgen/instantly.ts` (new), `pipeline/leadgen/fixtures/instantly.ts` (new), `pipeline/leadgen/tests/instantly.ts` (new).
Facts: `docs/research/2026-12-ws4-sending-stack.md` (endpoints, rate limits). Growth plan has no webhooks: everything is polled.

Build in `instantly.ts`:
- `export const INSTANTLY_BASE = "https://api.instantly.ai/api/v2"`.
- Types `InstantlyLead { id: string; email: string; status: number; lt_interest_status?: number; email_reply_count?: number; timestamp_last_reply?: string | null; payload?: Record<string, unknown> | null }` and `InstantlyEmail { id: string; lead: string | null; campaign_id: string | null; ue_type: number | null; step: string | null; subject: string; timestamp_created: string; is_auto_reply: number | null; body?: { text?: string } ; content_preview?: string | null; eaccount: string }`. Lead status: 1 active, 2 paused, 3 completed, -1 bounced, -2 unsubscribed, -3 skipped (`LEAD_STATUS` const).
- `export interface InstantlyClient`:
  - `addLeads(campaignId: string, leads: { email: string; company_name?: string; website?: string; custom_variables: Record<string, string> }[], idempotencyKey: string): Promise<{ uploaded: number; skipped: number }>` → `POST /leads/add` with `{ campaign_id, leads, skip_if_in_workspace: true, idempotency_key }`; max 1000 per call (throw above).
  - `listLeads(campaignId: string, cursor?: string): Promise<{ items: InstantlyLead[]; next?: string }>` → `POST /leads/list` `{ campaign: campaignId, limit: 100, starting_after }`.
  - `deleteLeads(campaignId: string, status: number): Promise<void>` → `DELETE /leads` JSON body `{ campaign_id, status, limit: 1000 }`.
  - `listEmails(o: { campaignId: string; type: "received" | "sent"; since?: string; cursor?: string }): Promise<{ items: InstantlyEmail[]; next?: string }>` → `GET /emails?campaign_id=&email_type=&min_timestamp_created=&sort_order=asc&limit=100&starting_after=`.
  - `block(value: string): Promise<void>` → `POST /block-lists-entries` `{ bl_value }`; a 409 or a "already exists" error counts as done.
  - `getCampaign(id: string): Promise<Record<string, unknown>>` → `GET /campaigns/{id}`; `pauseCampaign(id)` → `POST /campaigns/{id}/pause`; `activateCampaign(id)` → `POST /campaigns/{id}/activate`.
  - `createCampaign(body: Record<string, unknown>): Promise<{ id: string }>` → `POST /campaigns`.
- `export function instantlyClient(o: { apiKey: string; baseUrl?: string; fetchImpl?: typeof fetch; sleep?: (ms: number) => Promise<void> }): InstantlyClient`: `Authorization: Bearer`, JSON; on 429 waits `Retry-After` seconds (default 5, max 3 retries) then throws; other non-2xx throw `Error("instantly <METHOD> <path> <status>: <first 200 chars of body with any email address replaced by [address]>")`. The API key never appears in an error.
- `export function campaignBody(o: { name: string; accounts: string[]; dailyLimit: number; startDate: string }): Record<string, unknown>`: the campaign GrowVera uses. `text_only: true`, `first_email_text_only: true`, `open_tracking: false`, `link_tracking: false`, `stop_on_reply: true`, `stop_on_auto_reply: false`, `stop_for_company: true`, `insert_unsubscribe_header: true`, `match_lead_esp: false`, `allow_risky_contacts: false`, `disable_bounce_protect: false`, `daily_limit`, `email_gap: 6`, `random_wait_max: 9`, `email_list: accounts`, `campaign_schedule: { start_date, schedules: [{ name: "AU business hours", timing: { from: "09:00", to: "17:00" }, days: { "1": true, "2": true, "3": true, "4": true, "5": true, "0": false, "6": false }, timezone: "Australia/Melbourne" }] }` (Instantly's list has no Australia/Sydney; Melbourne keeps the same time), `sequences: [{ steps: [ step(1, 3), step(2, 5), step(3, 0) ] }]` where step(n, delayDays) = `{ type: "email", delay: delayDays, delay_unit: "days", variants: [{ subject: "{{s<n>_subject}}", body: "{{s<n>_body}}" }] }`.
- `export function campaignProblems(c: Record<string, unknown>): string[]`: every setting above that differs (tracking on, not text-only, stop_on_reply off, no unsubscribe header, a step body that is not exactly `{{sN_body}}`), one line each. Empty = safe to send.

Build in `fixtures/instantly.ts`: `export function fakeInstantly(): InstantlyClient & { leads: Map<string, InstantlyLead & { campaign: string; custom_variables: Record<string, string> }>; emails: InstantlyEmail[]; blocked: Set<string>; paused: Set<string>; campaigns: Map<string, Record<string, unknown>>; calls: string[] }`: in-memory, honours idempotency keys (same key = no second upload), `skip_if_in_workspace`, blocklist (a blocked address is skipped on upload), status filter on delete, cursor paging of 100.

Done when: `tests/instantly.ts` proves with a fake `fetchImpl` (no network): the exact method, path, headers and JSON of each call; 429 then success retries once after Retry-After; a 500 error message has no address and no key; `campaignBody` passes `campaignProblems` with no problems and each unsafe change is reported; and the fake honours idempotency, blocklist and delete-by-status. `npx tsc --noEmit -p .` passes.

## Step 6: cold sequence v2 builder with model rewording and the code gate

Files: `pipeline/leadgen/sequence.ts` (new), `pipeline/leadgen/tests/sequence.ts` (new), `pipeline/leadgen/letters.ts` (only: export the existing `senderBlock` function and `TRADE_WORDS`; no other change).
Copy: `ops/drafts/sequence-v2.md` (exact wording). Gate: `findingMatchesData` in `gates.ts`. Ladder: `route` in `pipeline/llmRoute.ts`. Lint: `lintBatch` in `src/lib/outreachLint.ts`.

Build:
- `export const SEQUENCE_TEMPLATE = "site-cold.v2"`, `export const PROMPT_VERSION = "seq-v2.1"`.
- `export const REBATE_LINES: { trade: Trade; until: string; text: string; source: string }[]` (empty for now; Opus fills it from research). `rebateLine(trade, now)` returns the first line whose `until` (YYYY-MM-DD) is after `now`'s Sydney day, else "".
- `export interface AiFinding { assistant: string; prompt: string; date: string; namedCount: number }` (optional input; never invented).
- `export function buildSequence(lead: Lead, o: { sender: Sender; businessName: string; contact: { email: string; pageUrl: string; seenAt: string }; tier: "A" | "B"; ai?: AiFinding; now: Date; reworded?: string }): string[]`: three drafts in the lint format (front matter `kind: cold`, `findingType: site`, `template: site-cold.v2`, `to`, `leadId`, `findingDate` = Sydney day of the finding, `subject`, `step: 0|1|2`), body exactly as `ops/drafts/sequence-v2.md` (finding chosen with the same `bestFinding` logic `buildColdEmail` uses; second site finding or bump for email 2; Tier A last paragraph; rebate line for solar only), then the footer: source line, blank line, the sender block (`senderBlock(sender, false)`), and `Reply "no" and I'll stop emailing you, or unsubscribe: {{unsubscribe_url}}`. `reworded`, when given, replaces the "(model may reword)" sentence of email 1.
- `export async function draftSequence(lead, o (as above minus reworded), deps: { route?: (o: RouteOpts) => Promise<RouteResult>; transport?: Transport; ledger?: SpendLedger }): Promise<{ drafts: string[]; drafting: { model: string; promptVersion: string; verdict: "pass" | "held"; reasons: string[] } }>`:
  - If `deps.route` is given: ask for one replacement sentence for the "(model may reword)" line (system prompt: plain Australian English, peer to a trade owner, one sentence, max 25 words, no numbers, no dates, no names, no links, no claims about their results; user prompt: only the trade, the finding id and the template sentence; no business name, domain or address: free-tier models get only the facts the task needs). `check` rejects output with a digit, a dot-domain, "!", more than 25 words, more than one sentence, or any `findBannedClaims` hit. On failure keep the template sentence (model "template").
  - Build the drafts, then run `findingMatchesData` on each (extra = the long date the address was seen, the first-email date for steps 1-2, rebate dates, "90") and `lintBatch` on each with path under `.leadgen/dry-run/` only when `o.sender` is `DRY_RUN_SENDER`, else a neutral path. Any failure → verdict "held" with every reason. Never throws for a gate failure.

Done when: `tests/sequence.ts` (fixture leads from `pipeline/leadgen/fixtures`, `DRY_RUN_SENDER`, a fake route) proves: 3 drafts per lead, each passes `lintBatch` (dry-run path) and `findingMatchesData`; subjects are 2-4 lowercase words; email 3 has the numbered lines and "3 - stop emailing me"; Tier A has the walk-through line and no link; a model sentence with a number or "!" is rejected and the template sentence kept; a good model sentence is used and `drafting.model` names the model; tampering a draft's date makes the verdict "held". `npx tsc --noEmit -p .` passes.

## Step 8: ABN Lookup client

Files: `pipeline/leadgen/abn.ts` (new), `pipeline/leadgen/tests/abn.ts` (new). Facts: `docs/research/2026-12-ws4-places-abn.md` (JSON endpoint, fields, errors in `Message` with HTTP 200).

Build:
- `export function validAbn(abn: string): boolean`: 11 digits after removing spaces, ATO checksum (subtract 1 from the first digit, weights 10,1,3,5,7,9,11,13,15,17,19, sum divisible by 89).
- `export interface AbnDetails { abn: string; active: boolean; entityName: string; businessNames: string[]; state: string; postcode: string; gst: boolean; entityType: string }`.
- `export async function abnDetails(abn: string, o: { guid: string; fetchImpl?: typeof fetch }): Promise<AbnDetails | null>`: refuses (throws) an invalid ABN or an empty GUID; GET `https://abr.business.gov.au/json/AbnDetails.aspx?abn=<digits>&callback=cb&guid=<guid>`; strips the `cb(` ... `)` wrapper; a non-empty `Message` → `null` when it says the ABN was not found, else throws `Error("ABN Lookup: <Message>")` (never including the GUID); `active` = `AbnStatus === "Active"`; `gst` = `Gst` is a non-empty date string.
- `export function abnQualifies(d: AbnDetails | null): { ok: boolean; reason: string }`: not found → not ok; cancelled → not ok; else ok with reason naming the entity type.
- `export async function throttled<T>(fn: () => Promise<T>, last: { at: number }, minGapMs = 1000, sleep?): Promise<T>`: waits so calls are at least `minGapMs` apart.
- The GUID comes from `ABN_LOOKUP_GUID` at call time (CLI passes it in); nothing logs it.

Done when: `tests/abn.ts` (fake fetch, no network) proves the checksum on known-valid (51 824 753 556, 50 329 139 726) and invalid numbers, JSONP parsing of an active and a cancelled record, "not found" → null, a GUID error → throws without the GUID in the message, and the throttle gap. `npx tsc --noEmit -p .` passes.

## Step 7b: sending-path review fixes (review of 12 Dec 2026)

Files: `pipeline/leadgen/provider.ts`, `pipeline/leadgen/instantly.ts` (one method), `pipeline/leadgen/fixtures/instantly.ts` (same method), `pipeline/leadgen/autosend.ts`, `pipeline/leadgen/cli.ts` (`suppress`, `outcome`, `outreach loop` only), `pipeline/leadgen/tests/provider.ts`, `pipeline/leadgen/tests/auto.ts`.

Fix each, with a test:
1. **Web unsubscribe must reach Instantly.** The signed link (`src/app/api/unsubscribe`) writes only the CRM Suppression table. In `syncFromProvider`, read the whole Suppression list once per tick through an injected `deps.listSuppressed(): Promise<string[]>` (cli.ts: `crm.listRecordsStrict(crm.TABLES.suppression())` mapped to lowercased `Email`; a read failure throws, which opens the sync incident and pauses). For every contact of a lead that has a `send_attempt` and no local `suppress` event, if its address is on the list: `suppressEverywhere(..., "unsubscribed (link or Suppression list)")`.
2. **Suppression must also remove the lead from Instantly's campaigns.** Add `deleteLeadByEmail(campaignId, email)` to `InstantlyClient` (list with `contacts: [email]` via `POST /leads/list`, then `DELETE /leads/{id}` for each match) and to the fake. The provider target used by `syncFromProvider` blocks the address AND deletes it from every configured campaign.
3. **Manual suppression reaches Instantly.** In `cli.ts`, `suppress` and `outcome --result do_not_contact` call `suppressEverywhere` with the CRM target and, when `INSTANTLY_API_KEY` is set, the Instantly target (block + delete from campaigns), instead of only `syncSuppression`.
4. **SMTP auto mode needs Basem's 3 approvals and respects incidents.** In `autosend.ts` `tick`: auto-approval only when `autoApprovalAllowed(store)` (gates.ts) is also true; any `openIncidents(store)` returns `paused: open incident ...` before sending.
5. **`outreach loop` with `INSTANTLY_API_KEY` set refuses** ("run outreach tick on a schedule; the Instantly path has no loop").
6. **A reply is never lost.** In `syncFromProvider`, remember an email id and advance the cursor only AFTER its event (and any suppression) has been recorded.
7. **Redact addresses** (same regex as gates.ts `redact`) in every error text that reaches a status, a log line or an incident in provider.ts (sync failure, holdReason failure, pause/activate failure).
8. **Campaign A is paused when campaign B is unset** (and in every other hold case): when `INSTANTLY_CAMPAIGN_B` is empty but A is set, pause A and return "not configured".
9. **Upload incidents close themselves** after the next tick in which an upload succeeds (append `incident` with `open: false` for scope `upload`).

Done when: `npm run leads:test` passes with tests for each item (fakes only), and `npx tsc --noEmit -p .` passes.

## Step 10: data class in model routing (Basem's decision, 12 Dec 2026)

Basem: Claude Haiku 5.5 is the first rung for anything that touches prospect or client data or the sending path; freellmapi (Gemini free tier, which trains on prompts) only for work with no personal or business details. Enforced in code.

Files: `pipeline/llmRoute.ts`, `pipeline/llm.ts`, `pipeline/leadgen/sequence.ts` (pass the flag only), `pipeline/leadgen/tests/route.ts`. (cli.ts's wrapper spreads the caller's options, so the flag flows through without a cli change.)

Build:
- `llmRoute.ts`: `export type DataClass = "prospect_data" | "public"`; `RouteOpts.dataClass: DataClass` (required). For `prospect_data` the freellmapi rung is never tried, whatever `startAt` says: the walk starts at `haiku`, and no transport call is ever made with rung `freellmapi` (record one attempt with error "prospect_data never goes to freellmapi" if `startAt` was freellmapi). `public` keeps today's ladder.
- `llm.ts`: `CompleteOpts.dataClass?: DataClass`; `export function providerFor(o: { dataClass?: DataClass }, env = process.env): "anthropic" | "openrouter"` returns "anthropic" for `prospect_data` (throws `Error("prospect_data needs ANTHROPIC_API_KEY; not sending it to OpenRouter")` when the key is unset), else today's `PROVIDER` logic. `complete()` uses it; for `prospect_data` with a non-Claude model id it uses `claude-haiku-5-5`.
- `sequence.ts`: the reword call passes `dataClass: "prospect_data"`.

Done when: `tests/route.ts` proves a `prospect_data` route with `startAt: "freellmapi"` and freellmapi configured never calls the transport with rung freellmapi and answers from haiku; `public` still starts at freellmapi; `providerFor` returns anthropic for prospect_data with a key, throws without one, and openrouter for public when OPENROUTER_API_KEY is set. `npx tsc --noEmit -p .` and `npm run leads:test` pass.

## Step 11: d1-migrate treats a duplicate ADD COLUMN as already applied (for WS2's 0013)

0001 is regenerated from `src/lib/schema.ts`, so on a fresh database a later `ALTER TABLE ... ADD COLUMN` for a column 0001 already has fails with "duplicate column name".

Files: `scripts/d1-migrate.ts`, `scripts/d1-test.ts`.

Build:
- `migrate(db, opts)` gains an optional `dir` (default the existing `migrations/` folder).
- While applying a statement, if it matches `/^ALTER\s+TABLE\s+\S+\s+ADD\s+(?:COLUMN\s+)?/i` and the error message matches `/duplicate column name/i`, log `"<file>: <column> already exists, skipped"` and continue; any other error still stops the run as today. The file is then recorded as applied.

Done when: `scripts/d1-test.ts` (in the existing migrate section, with the in-memory SQLite `sqliteD1`) builds a temp migrations dir: `0001_x.sql` creates `T(a TEXT, b TEXT)`, `0002_y.sql` is `ALTER TABLE "T" ADD COLUMN "b" TEXT;` plus `ALTER TABLE "T" ADD COLUMN "c" TEXT;` — migrate applies both files, column c exists, the skip is logged; a `0003_z.sql` with a bad statement still throws. `npm run d1:test` passes (Node 22).

## Step 12: mini-check rows for WS5's study

Files: `pipeline/leadgen/types.ts` (one new `LeadEvent` member only), `pipeline/leadgen/minicheck.ts` (new), `pipeline/leadgen/tests/minicheck.ts` (new).

Build:
- `types.ts`: add `| { type: "minicheck"; leadId: string; at: string; checkedAt: string; aiAnswersChecked?: number; aiAnswersNamingAnyInstaller?: number; by: string }`.
- `minicheck.ts`: `export interface MiniCheckRow { leadId: string; checkedAt: string; aiAnswersChecked?: number; aiAnswersNamingAnyInstaller?: number }`; `export function recordMiniCheck(store: LeadStore, row: MiniCheckRow, by: string, now = new Date()): void` refuses (throws) an unknown lead, a non-ISO `checkedAt`, negative or non-integer counts, naming > checked, and ANY other key on the row — with a specific message for `reviewCount`: "review counts come from Google Places and may not be stored (Maps terms 3.2.3); compare them in memory only". Appends one `minicheck` event (works with the file store and the CRM store, which keeps events in OutreachEvents). `export function latestMiniCheck(store, leadId)` returns the newest row or undefined.

Done when: `tests/minicheck.ts` proves the accepted row round-trips, each refusal above (including reviewCount), and latest-wins. `npx tsc --noEmit -p .` passes.

## Later steps

7. Sender integration (Opus, line by line): provider mode in `autosend.ts`; upload approved sequences with the per-lead unsubscribe link; poll replies, bounces, unsubscribes and sends; suppress everywhere; pause the campaign on no-send days, open incidents or `LEADGEN_AUTOSEND=off`; weekly cleanup of finished leads; tier caps.
8. ABN Lookup client (`pipeline/leadgen/abn.ts`).
9. CLI, workflow, env spec, docs and playbooks.
