# WS6: Client delivery, VPS and model-routing ops

**Goal:** when the first founding client pays, delivery runs from checklists and self-hosted tools: Business Profile management, monthly reports where every number traces to a query, text-back and job-software set-ups the client owns, and the rebate re-quote sprint. Owned files: see `PLAN.md`. You write the VPS stack; the coordinating session deploys it over SSH (it holds the key). Never put secrets in the repo (public).

## Build

1. **VPS stack in `ops/vps/`** (pinned image digests, `.env.example` only, HTTPS via Caddy or Traefik, 2FA sign-in, nightly backups with retention, health checks, a runbook per service):
   - **OpenGMB** (synectus/OpenGMB, MIT; Docker + Postgres; MCP server) for Business Profile reviews, posts and an approval queue. Needs Google Business Profile API approval (Basem applies now).
   - **Evidence** (evidence-dev/evidence, MIT) for monthly client reports; every number traces to a query.
   - **freellmapi** behind HTTPS on its own hostname with its unified key (Basem's), so cloud runs and the pipeline can reach it. Pin the version; no auto-router.
   - **Reacher** (check-if-email-exists, MIT) on a separate IP for address verification (Spamhaus: valid HELO + forward-confirmed rDNS).
   - Existing **v-serpbear** in `ops/vps/serpbear/` stays.
   - Optional: n8n only if WS4 asks for reply routing.
   - Read every repo's scripts before pinning; test on 5 known sites; record licence and last commit.
2. **Delivery checklists** `ops/delivery/` (update `enquiry-fix.md`, `local-growth.md`, `multi-crew.md`, `growvera-playbook.md`) for WS2's in-tier additions: missed-call text-back on a client-owned A$35-49/mo tool (registered SMS sender ID with the client's ABN via their provider); job-software triggers (ServiceM8, Tradify, Simpro, AroFlo); Business Profile suspension-risk check + reinstatement playbook; rebate re-quote sprint (every open battery quote before 1 Mar and 1 Apr 2027); past-customer reactivation only after a consent check; monthly consented response test; cost per job won by lead source as the report headline; AI clicks from the Search Console API AI scope (mcp-gsc once it supports it).
3. **Onboarding** `ops/onboarding/`: match the new plan names and the client-owned tools list (PR #55's required access items stay).
4. **Model routing ops** `docs/ops/model-routing.md` and `ops/skills/escalation.md`: the ladder (freellmapi → Haiku 5.5 → Sonnet 5.5 → Opus 5.5 → Fable 5.2), what counts as stuck, caps, alerts, incident log, monthly review. WS4 implements it in code for outbound; you document it for client work (review replies, posts, local pages, reports: Sonnet checks every client-facing item; client approves before publishing).
5. **Client report template** in Evidence: cost per job won by source, response minutes, review count/velocity, Business Profile actions, AI clicks; dated; sources listed.

## Research questions (last30days, then web)

1. OpenGMB current state, Google Business Profile API access process and approval times in the last 30 days.
2. Evidence.dev latest release and any breaking changes; mcp-gsc support for the Search Console AI scope.
3. Missed-call text-back tools in Australia with an API or webhooks, and SMS sender-ID handling by provider.
4. ServiceM8, Tradify, Simpro, AroFlo integration options (webhooks, Zapier-free APIs), recent price changes.
5. Google Business Profile suspension waves for tradies in the last 30 days and current reinstatement guidance.
6. freellmapi: Docker deployment, auth, pinning a model.

## Done when

- `ops/vps/<service>/` for each service: compose, `.env.example`, backup, runbook, health check; a top-level `ops/vps/README.md` with the deploy order and the DNS records Basem must add.
- Delivery and onboarding packs match WS2's final plan names (or are marked TODO(WS2) and listed).
- Model-routing doc and escalation skill written. CI green.
- Basem to do: GBP API application, DNS records for each service hostname, the freellmapi key into the credential form when the coordinator asks.
