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

## Later steps (written after research lands)

5. Instantly adapter with offline fake (`pipeline/leadgen/instantly.ts`).
6. Email sequence v2 (copy via growvera-copy, Opus) and model drafting with the code gate (`pipeline/leadgen/sequence.ts`).
7. Sender integration: provider mode in `autosend.ts`, sync of replies/bounces/unsubscribes, weekly cleanup, no-send days, tier caps (Opus, line by line).
8. ABN Lookup client (`pipeline/leadgen/abn.ts`).
9. CLI, workflow, env spec, docs and playbooks.
