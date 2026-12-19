/**
 * Curated list of every environment variable the app and pipeline read, and
 * where each one has to be set. `npm run preflight` checks presence (names
 * only, never values) and `npm run env:check` fails CI if code reads a name
 * that is not listed here, or a workflow passes one that is missing or filed
 * under the wrong place.
 *
 * Places:
 *   site-runtime    read by the running site (all environments): a Cloudflare Worker
 *                   secret (docs/hosting/cloudflare-cutover.md)
 *   site-build      must be present at BUILD time too: public pages are prerendered
 *                   during the build, so a change needs a rebuild and redeploy
 *                   (the Cloudflare build environment)
 *   gh-secret       GitHub Actions repository secret
 *   gh-variable     GitHub Actions repository variable
 *   local           only read when running a pipeline command by hand
 *   system          set by the platform
 */
import { ROLES } from "./agentAuth";

export type EnvPlace = "site-runtime" | "site-build" | "gh-secret" | "gh-variable" | "local" | "system";

export interface EnvSpec {
  name: string;
  places: EnvPlace[];
  /** true = the site or delivery pipeline does not work without it. */
  required: boolean;
  note: string;
  /** Built at runtime (for example per agent role), so the source scan cannot see the literal name. */
  dynamic?: boolean;
}

const V = "site-runtime" as const;
const B = "site-build" as const;
const S = "gh-secret" as const;
const G = "gh-variable" as const;
const L = "local" as const;

const e = (name: string, places: EnvPlace[], required: boolean, note: string, dynamic = false): EnvSpec => ({ name, places, required, note, dynamic });

export const ENV_SPEC: EnvSpec[] = [
  // --- Airtable
  e("AIRTABLE_API_KEY", [V, S], true, "personal access token; scopes data.records:read/write and schema.bases:read"),
  e("AIRTABLE_BASE_ID", [V, S], true, "the base id (app...)"),
  e("AIRTABLE_LEADS_TABLE", [V], false, "table name override (default Leads)"),
  e("AIRTABLE_MESSAGES_TABLE", [V], false, "table name override (default Messages)"),
  e("AIRTABLE_AGENTLOG_TABLE", [V], false, "table name override (default AgentLog)"),
  e("AIRTABLE_SETTINGS_TABLE", [V], false, "table name override (default Settings)"),
  e("AIRTABLE_SUPPRESSION_TABLE", [V], false, "table name override (default Suppression)"),
  e("AIRTABLE_CONTACT_EVIDENCE_TABLE", [L], false, "table name override (default ContactEvidence); the lead collector's evidence records"),
  e("AIRTABLE_PROSPECT_LEADS_TABLE", [L], false, "table name override (default ProspectLeads)"),
  e("AIRTABLE_OUTREACH_QUEUE_TABLE", [L], false, "table name override (default OutreachQueue)"),
  e("AIRTABLE_OUTREACH_EVENTS_TABLE", [L], false, "table name override (default OutreachEvents)"),
  e("AIRTABLE_STRIPE_EVENTS_TABLE", [V], false, "table name override (default StripeEvents)"),
  e("AIRTABLE_OUTREACH_TABLE", [V], false, "table name override (default Outreach)"),
  e("AIRTABLE_EXPERIMENTS_TABLE", [V], false, "table name override (default Experiments)"),
  e("CRM_BACKEND", [V, G, L], false, "CRM store: unset/auto/airtable = Airtable (default), d1 = Cloudflare D1 (docs/hosting/d1-plan.md), json = local file (pipeline only)"),
  e("D1_DATABASE_ID", [G, L], false, "growvera-crm D1 database id, for the pipeline and owner scripts (D1 REST API); the Worker uses its CRM_DB binding instead"),
  e("D1_PREVIEW_DATABASE_ID", [G], false, "growvera-crm-preview D1 database id, for d1-import.yml when target=preview"),
  e("CLOUDFLARE_D1_TOKEN", [S, L], false, "Cloudflare API token with D1 Edit only, for the pipeline and owner scripts when CRM_BACKEND=d1"),

  // --- Site
  e("NEXT_PUBLIC_SITE_URL", [B, V], false, "canonical origin; defaults to https://www.growvera.com.au"),
  e("ADMIN_PASSWORD", [V], true, "/admin password gate"),
  e("PUBLIC_ENGINES", [B, G], false, "answer engines that passed QA: public copy may name them and free checks and audits call only these (with a key and model); empty names none: free Scorecards run without the AI section and paid audits are held. Needs a rebuild of the site"),
  e("PAID_AUDIT_ENABLED", [B, V, G], false, "1 or true sells the Full Audit; off by default. Needs a rebuild of the site"),
  e("FREE_CHECK_LIVE", [B, G], false, "1 or true: the site says the free check emails a report (src/lib/freeCheck.ts). Turn on only once an engine key, model and PUBLIC_ENGINES are set in GitHub Actions. Needs a rebuild of the site"),
  e("DEPLOY_ENV", [B, V], false, "production or preview; preview pages are noindex. Set on the Cloudflare Worker AND at build time (prerendered pages)"),

  // --- Email and alerts
  e("ZOHO_SMTP_PASS", [V, S], true, "SMTP password; every client email and founder alert"),
  e("ZOHO_SMTP_USER", [V], false, "SMTP user / sender address"),
  e("ZOHO_SMTP_HOST", [V], false, "SMTP host override"),
  e("ZOHO_SMTP_PORT", [V], false, "SMTP port override"),
  e("NOTIFY_FROM", [V], false, "sender fallback when ZOHO_SMTP_USER is unset"),
  e("NOTIFY_TO", [V, S], true, "founder inbox for lead and payment alerts"),
  e(
    "UNSUBSCRIBE_SECRET",
    [V, S, L],
    false,
    "required for marketing email: signs unsubscribe links (src/lib/unsubscribe.ts). Unset = every marketing send is refused and /api/unsubscribe answers 503. Comma-separate to rotate (first signs, all verify; keep old ones). Also a GitHub Actions secret for outreach.yml (automatic outreach) and in the local .env for the lead CLI; the same value everywhere",
  ),

  // --- Client portal and support chat (src/lib/portalAuth.ts, portalCrypto.ts, portalInvite.ts, support/agent.ts)
  e("PORTAL_SECRET", [V], false, "Worker secret, 32+ characters: encrypts portal two-step secrets and signs sessions. Unset = the portal and portal invites are off"),
  e("PORTAL_ORIGIN", [V], false, "passkey origin override for a preview host or localhost; defaults to NEXT_PUBLIC_SITE_URL"),
  e("PORTAL_RP_ID", [V], false, "passkey relying-party id override; defaults to the site host without www."),
  e("PORTAL_INVITE_SEND", [V], false, "exactly on = portal invitations and reissues are emailed to clients. Anything else (unset, empty, misspelt) = off, and invite and reissue change nothing. Owner switches it on after approving the wording"),
  e("SUPPORT_AGENT_ENABLED", [V], false, "exactly true lets the support chat assistant call a model (also needs ANTHROPIC_API_KEY and SUPPORT_AGENT_MODEL). Off by default: every message gets the hand-off reply"),
  e("SUPPORT_AGENT_MODEL", [V], false, "Anthropic model id for the support chat assistant; no default, so nothing is called until it is set"),

  // --- Stripe
  e("STRIPE_SECRET_KEY", [V], false, "checkout and refunds; needed to sell the Full Audit"),
  e("STRIPE_WEBHOOK_SECRET", [V], false, "signing secret for /api/stripe-webhook; without it the endpoint answers 503"),
  e("STRIPE_PUBLISHABLE_KEY", [V], false, "public pk_ key for the card form on /pay-invoice/full; must be from the same Stripe account and mode as STRIPE_SECRET_KEY"),
  e("PAY_INVOICE_ENABLED", [B, V, G], false, "1 or true opens the /pay-invoice pages and adds the footer link; off by default. Needs a rebuild of the site"),
  e("STRIPE_PRICE_ID_AUDIT", [V], false, "optional dashboard price instead of the inline price"),

  // --- GitHub dispatch and agents
  e("GITHUB_DISPATCH_TOKEN", [V], false, "lets the site start deliver.yml at once; without it the 3-hourly sweep (00:17, 03:17 … UTC) delivers, up to 3 hours later"),
  e("GITHUB_REPO", [V], false, "owner/repo for dispatch (default th3kasa/growvera)"),
  e("AGENTS_ENABLED", [V], false, "env fallback for the agents kill switch (unset = on, but nothing runs without an AGENT_TOKEN_*). Before setting it or any AGENT_TOKEN_*, add the agent platform to /privacy section 5 as a processor: email.send reads client records and sends email for it"),
  ...ROLES.map((role) => e(`AGENT_TOKEN_${role.toUpperCase()}`, [V], false, `bearer token for the ${role} bot (before setting one, add the agent platform to /privacy section 5 as a processor)`, true)),
  e("CAL_WEBHOOK_SECRET", [V], true, "Cal.com booking webhook signing secret (unset = bookings are refused)"),

  // --- Founding Offer Meta lead layer (src/app/api/founding-meta, src/lib/metaLeads.ts). Every send path is off unless its flag is 1
  e("FOUNDING_INSTANT_REPLY", [V], false, "1 = a new Meta lead gets one instant reply email (the installer's booking link with ?lead=). Off by default; owner turns it on after the privacy wording is approved"),
  e("FOUNDING_SMS", [V], false, "1 = the instant reply also goes through the SMS provider. No real provider exists yet: the NullProvider only logs a dry run. Off by default"),
  e("FOUNDING_CAPI", [V], false, "1 = a matched booking sends a CRM 'booked' event to Meta's Conversions API. Off by default (the payload is only logged)"),
  e("FOUNDING_CAPI_DRY_RUN", [V], false, "1 = with FOUNDING_CAPI on, still only log the payload (lead id only) and send nothing"),
  e("META_GRAPH_VERSION", [V], false, "Meta Graph API version for the lead fetch and the Conversions API (default v21.0)"),
  e("META_VERIFY_TOKEN", [V], false, "Worker secret: the token Meta sends on the webhook subscription handshake (GET /api/founding-meta). Unset = the handshake is refused"),
  e("META_APP_SECRET", [V], false, "Worker secret: the Meta app secret; verifies X-Hub-Signature-256 on POST /api/founding-meta. Unset = the endpoint answers 503"),
  e("META_SYSTEM_USER_TOKEN", [V], false, "Worker secret: system user token with partner access, used to fetch a lead's contact from the Graph API at send time (never stored or logged)"),
  e("META_CAPI_TOKEN", [V], false, "Worker secret: Conversions API access token for the client's dataset (needed only when FOUNDING_CAPI=1)"),

  // --- Answer engines (delivery runs in GitHub Actions)
  e("OPENAI_API_KEY", [S], false, "ChatGPT engine key"),
  e("OPENAI_SEARCH_MODEL", [G], false, "ChatGPT model id with web search"),
  e("XAI_API_KEY", [S], false, "Grok engine key"),
  e("XAI_SEARCH_MODEL", [G], false, "Grok model id with web search"),
  e("PERPLEXITY_API_KEY", [S], false, "Perplexity engine key"),
  e("PERPLEXITY_MODEL", [G], false, "Perplexity model id"),
  e("GEMINI_API_KEY", [S], false, "Gemini engine key"),
  e("GEMINI_MODEL", [G], false, "Gemini model id"),
  e("AEO_DAILY_BUDGET_USD", [G], false, "rolling 24 h audit spend cap"),
  e("AEO_COST_OPENAI", [G], false, "cost per query override for budgeting"),
  e("AEO_COST_XAI", [G], false, "cost per query override for budgeting"),
  e("AEO_COST_PERPLEXITY", [G], false, "cost per query override for budgeting"),
  e("AEO_COST_GEMINI", [G], false, "cost per query override for budgeting"),
  e("CELL_MAX_COST_USD", [L], false, "cell runner: refuse a run whose estimated spend is over this many USD (default 2)"),
  e("LEADGEN_DIR", [L], false, "installer lead system: local store folder (default pipeline/.leadgen); tests point it at a temp folder"),
  e("LEADGEN_OPT_IN", [L], false, "lead system: comma list (letters, calls) to switch posted letters or calls back on; both are off by owner decision 10 Dec 2026"),
  e("LEADGEN_ADMIN", [L], false, "1 turns on /admin/queue under next dev on the founder's computer; never set on the hosted site"),
  e("LEADGEN_STORE", [L], false, "crm = keep the lead system's store in the CRM (outreach.yml sets it); unset = local files in LEADGEN_DIR"),
  e("LEADGEN_AUTOSEND", [L, G], false, "automatic outreach kill switch: off (default, nothing sent; the Instantly campaigns are paused), batch (owner approves each day's batch) or auto (with Instantly: automatic after Basem approves the first 3 prospects; SMTP: after LEADGEN_BATCH_DAYS sending days)"),
  e("LEADGEN_BATCH_DAYS", [L, G], false, "auto mode: sending days of batch approval before sending is automatic (default 10)"),
  e("LEADGEN_DAILY_CAP", [L, G], false, "automatic outreach: emails per day, the ramp (default 10)"),
  e("LEADGEN_WEEKLY_CAP", [L, G], false, "first contacts per 7 days (default 20); raise it with the daily ramp"),
  e("LEADGEN_GAP_MIN", [L], false, "automatic outreach: shortest random gap between sends, minutes (default 4)"),
  e("LEADGEN_GAP_MAX", [L], false, "automatic outreach: longest random gap between sends, minutes (default 11)"),
  e("LEADGEN_BOUNCE_MAX", [L, G], false, "automatic outreach: bounce share of the last 14 days' sends that pauses sending (default 0.02)"),
  e("LEADGEN_AREAS", [L, G], false, "outreach discover: comma list of corridors (default all in pipeline/leadgen/icp.ts)"),
  e("LEADGEN_TRADES", [L, G], false, "outreach discover: comma list of trades (default solar,hvac)"),
  e("OUTREACH_SMTP_USER", [L, S], false, "the outreach mailbox address (a Google Workspace mailbox on the outreach domain; Zoho Mail's usage policy bans automated and marketing email); also its IMAP login, read for replies and bounces"),
  e("OUTREACH_SMTP_PASS", [L, S], false, "the outreach mailbox's app password; local .env or the GitHub secret"),
  e("SENDER_PHONE", [L, S], false, "automatic outreach: the sender's phone for each email's sender block; never in the repo, logs or website (masked in Actions logs)"),
  e("SENDER_POSTAL_ADDRESS", [L, S], false, "automatic outreach, optional: the sender's postal address with state and postcode, printed in the sender block only when set; never in the repo, logs or website (masked in Actions logs)"),
  e("OUTREACH_SMTP_HOST", [L, G], false, "smtp.gmail.com for a Google Workspace mailbox (default smtp.zoho.com.au)"),
  e("OUTREACH_SMTP_PORT", [L], false, "default 465"),
  e("OUTREACH_IMAP_HOST", [L, G], false, "imap.gmail.com for a Google Workspace mailbox (default imap.zoho.com.au)"),
  e("OUTREACH_IMAP_PORT", [L], false, "default 993"),
  e("OUTREACH_DOMAIN", [L, G], false, "the sending domain checked for SPF, DKIM and DMARC before sending (default: the mailbox's domain)"),
  e("INSTANTLY_API_KEY", [L, S], false, "outreach through Instantly (pipeline/leadgen/provider.ts): API v2 key with leads, campaigns, emails and block-list scopes; set means `outreach tick` sends through Instantly, not SMTP"),
  e("INSTANTLY_CAMPAIGN_B", [L, G], false, "Instantly campaign id for Tier B (created with `npm run leads -- outreach setup-campaign`); unset = nothing synced or sent"),
  e("INSTANTLY_CAMPAIGN_A", [L, G], false, "Instantly campaign id for Tier A (optional; Tier A is not uploaded without it)"),
  e("LEADGEN_WEEKLY_CAP_A", [L, G], false, "Tier A first contacts per 7 days through Instantly (default 0 = none)"),
  e("OUTREACH_DOMAINS", [L, G], false, "comma list of every outreach sending domain, each checked daily for SPF, DKIM and DMARC before sending through Instantly"),
  e("FREELLMAPI_BASE_URL", [L, S], false, "freellmapi worker (OpenAI-compatible) on the VPS, behind HTTPS; first rung of pipeline/llmRoute.ts; gets no prospect data"),
  e("FREELLMAPI_KEY", [L, S], false, "freellmapi worker key (in cloud sessions the network proxy injects it)"),
  e("FREELLMAPI_MODEL", [L, G], false, "freellmapi model to pin (default gemini-3.8-flash); never an auto or free router"),
  e("FREELLMAPI_FALLBACK_MODEL", [L, G], false, "freellmapi second-try model (default none; Kimi is off by default for data-location reasons)"),
  e("LLM_CAP_USD_HAIKU", [L, G], false, "daily spend cap in USD for the Haiku rung (default 3)"),
  e("LLM_CAP_USD_SONNET", [L, G], false, "daily spend cap in USD for the Sonnet rung (default 5)"),
  e("LLM_CAP_USD_OPUS", [L, G], false, "daily spend cap in USD for the Opus rung (default 10)"),
  e("LLM_CAP_USD_FABLE", [L, G], false, "daily spend cap in USD for the Fable rung (default 20)"),
  e("ABN_LOOKUP_GUID", [L, S], false, "ABR web services GUID (free; registration suspended on 12 Dec 2026, retry); pipeline/leadgen/abn.ts"),
  e("OUTREACH_DKIM_SELECTOR", [L, G], false, "DKIM selector of the sending domain (Google Admin: Apps, Gmail, Authenticate email; usually google); sending refuses without it"),
  e("NODE_ENV", ["system"], false, "set by Next.js; /admin/queue runs only in development"),
  e("AEO_ALLOW_SIMULATED", [L], false, "1 lets simulated audits be emailed; leave unset in production"),
  e("AGENT_PERSONA_NAME", [G], false, "name used in agent-written email"),

  // --- Lead engine and optimizer (GitHub Actions)
  e("OPENROUTER_API_KEY", [S], false, "LLM key for the lead engine and optimizer"),
  e("GOOGLE_PLACES_API_KEY", [S], false, "prospect search for the lead engine"),
  e("OUTREACH_ENABLED", [S], false, "env fallback for the outreach kill switch (off unless true)"),
  e("OUTREACH_ENGINE_V2", [L], false, "legacy cold-email engine freeze: pipeline/outreach.ts sends nothing unless this is exactly 1. No workflow passes it, on purpose; unfreezing is an owner decision"),
  e("DAILY_OUTREACH_CAP", [S], false, "max outbound emails per day"),
  e("REGION", [L], false, "lead engine run input"),
  e("CATEGORY", [L], false, "lead engine run input"),
  e("LIMIT", [L], false, "lead engine run input"),
  e("DEPLOY_TARGET", [L], false, "pipeline demo-site deploy target (default local)"),
  e("CHROMIUM_PATH", [L], false, "browser path for the form check script and the lead system PDFs"),
  e("CLOUDFLARE_API_TOKEN", [S], false, "deploy-worker.yml: Cloudflare API token (Workers Scripts Edit, D1 Edit, Account Settings Read on the one account). Without it the deploy job skips"),
  e("CLOUDFLARE_ACCOUNT_ID", [G, L], false, "Cloudflare account id: deploy-worker.yml, and the D1 REST API for the pipeline and owner scripts"),
  e("DEPLOY_ON_PUSH", [G], false, "true = every push to main deploys the production Worker (deploy-worker.yml). Set only at cutover step 6, after a manual production run worked"),
  e("HEALTHCHECK_URL", [G], false, "base URL for the daily site-check.yml run (e.g. https://www.growvera.com.au after cutover). Unset = the daily run does nothing"),
  e("ZOHO_DKIM_SELECTOR", [G], false, "Zoho DKIM selector for site-check.yml's DNS check (Zoho Mail admin → Email Authentication → DKIM)"),
  e("VPS_SSH_KEY", [S], false, "deploy-vps.yml: private SSH key of the VPS deploy user (ubuntu). Without it the deploy job skips"),
  e("VPS_HOST", [S], false, "deploy-vps.yml: VPS address (never committed). Without it the deploy job skips"),
  e("VPS_KNOWN_HOSTS", [S], false, "deploy-vps.yml: the VPS host-key line from ssh-keyscan, so the host key is pinned"),
  e("VPS_USER", [G], false, "deploy-vps.yml: SSH user on the VPS (default ubuntu)"),
  e("EXPECT_ROBOTS", [L], false, "scripts/hosting-check.mjs: noindex when the candidate is a preview deploy (default index)"),
  e("VINEXT_LOCAL_SECRETS", [L], false, "1 = cloudflare.config.ts declares each name in .dev.vars as a secret, so `vite preview` can test a local Worker build with fake values. Never for a deploy"),
  e("SHOTS_DIR", [L], false, "form check script: also save desktop and iPhone screenshots of the form and estimator to this folder"),
  e("USE_FRONTIER", [L], false, "pipeline model routing"),
  e("ANTHROPIC_API_KEY", [L, S], false, "pipeline model routing (OpenRouter is the default); outreach drafting backup and checker (pipeline/llmRoute.ts: Haiku, Sonnet, Opus, Fable rungs)"),
  e("OPENROUTER_MODEL_BUILD", [L], false, "model override"),
  e("OPENROUTER_MODEL_CHEAP", [L, G], false, "model override; in deliver.yml, the model that reads each answer for the businesses named"),
  e("OPENROUTER_MODEL_REVIEW", [L], false, "model override"),
  e("OPTIMIZER_MIN_SAMPLE", [L], false, "optimizer threshold"),
  e("OPTIMIZER_MIN_BOOKING_RATE", [L], false, "optimizer threshold"),
  e("LINK_CHECK_EXTRA_PURGE", [L], false, "scripts/link-check.mjs self-test only: extra strings that must fail the purge check, separated by |; leave unset"),
];

export const ENV_BY_NAME = new Map(ENV_SPEC.map((s) => [s.name, s]));

export const PLACE_LABELS: Record<EnvPlace, string> = {
  "site-runtime": "Site runtime (Worker secret)",
  "site-build": "Site build (Cloudflare build env)",
  "gh-secret": "GitHub Actions secret",
  "gh-variable": "GitHub Actions variable",
  local: "Local / manual runs",
  system: "Set by the platform",
};
