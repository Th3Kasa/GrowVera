# WS6 research: OpenGMB and Google Business Profile API access

Date: 12 Dec 2026. Window: 12 Nov to 12 Dec 2026. Method: last30days v4.10.0 (Reddit, Hacker News, YouTube, Digg, News RSS; GitHub lane rate-limited), web search, and a read-only shallow clone of `synectus/OpenGMB` at commit `fb5ef2f` (nothing from it was run).

## Summary

- **OpenGMB is real, active and fits the brief.** MIT, Docker Compose, Postgres 16, a web app, a worker and an MCP server, with required TOTP sign-in and an approval queue for replies, posts and profile edits. Last commit 5 Dec 2026.
- **There is no published image.** The self-host compose builds `opengmb-selfhost:local` from source. We pin by git commit, not by image digest (see Build facts).
- **GBP API access is the long pole.** Google's FAQ says requests are reviewed within 14 days. Developer reports from Jul to Oct 2026 show 10+ business days, and some months, at 0 QPM with no reply. Basem should apply now and not resubmit.
- **Community evidence this window was thin.** The engine found 46 items, but nothing cleared the relevance floor, so this note rests on first-party docs, the repo and developer-forum posts. Reddit had no recent thread worth citing on approval times.

## OpenGMB: current state

From the repo (`README.md`, `SETUP.md`, `deploy/selfhost/`):

- **Licence:** MIT, "Copyright (c) 2026 Synectus Private Limited" (`LICENSE`). Community edition; a paid hosted edition exists ([opengmb.synectus.com](https://opengmb.synectus.com)).
- **Last commits:** `fb5ef2f` on 2026-12-05 ("test(core): give a slow geogrid test a 30 second timeout"), after a run of feature commits the same day (multi-location actions, per-location reply restrictions). No git tags or GitHub releases. The GitHub API was blocked from this session, so star count and open issues were not checked.
- **What it does:** a reviews inbox, review replies, posts, profile edits, performance, reports, geo-grid rank tracking (DataForSEO, our own key), review-request links, an approvals inbox, a REST API, webhooks and an MCP server. Every action is also an MCP tool. Third-party listings put the tool count at about 250 ([MCP Market](https://mcpmarket.com/server/opengmb), [SourceForge](https://sourceforge.net/software/product/OpenGMB/), [AlternativeTo](https://alternativeto.net/software/opengmb/about/)).
- **Approval rules:** posts and profile edits always need a person. Replies to 1-3 star reviews always need a person. 4-5 star replies need a person unless the owner turns on auto-approve per client. Guardrails (links, phones, offers, banned words) run again just before the Google call. A "human-in-the-loop" MCP token can draft and submit but cannot approve or publish. This matches our rule that the client approves before anything is published.
- **Sign-in:** one owner login from `OWNER_EMAIL` and `OWNER_PASSWORD` on first start. There is no sign-up page. TOTP is enrolled at first sign-in and asked on every sign-in; trusted-device cookies are refused in code (`packages/core/src/no-trusted-device.ts`). Note: one UI string in `apps/web/messages/en.ts` still calls two-factor "optional", which contradicts `SETUP.md` and the code. Check this at first sign-in.
- **Google scopes:** `business.manage`, plus `userinfo.email` for Google sign-in. Calls go only to Google's Business Profile APIs (Account Management, Business Information, Performance, Verifications, Notifications, legacy `mybusiness.googleapis.com/v4` for reviews and media).
- **Outbound calls:** Google APIs, and only when their keys are set: DataForSEO, Anthropic, OpenAI, Pixabay, Resend and FCM push. No telemetry or analytics was found in the source. Error tracking (GlitchTip/Sentry) is off unless a DSN is set, and the Docker build downloads nothing extra without one.
- **Mock mode:** `GOOGLE_BUSINESS_API_MODE=mock` by default, with a built-in sample account. Live mode also has a write gate, `GOOGLE_BUSINESS_WRITES` (unset means read-only go-live). That gives us a safe order: mock, then live read-only, then live writes.
- **OAuth Testing mode:** while the OAuth consent screen is unverified ("Testing"), Google expires refresh tokens after 7 days, so connections must be redone weekly until the app is published and verified.

## Google Business Profile API access: process now

From [Google's prerequisites page](https://developers.google.com/my-business/content/prereqs), [FAQ](https://developers.google.com/my-business/content/faq) and [limits page](https://developers.google.com/my-business/content/limits):

1. You need a Business Profile that has been **verified and active for 60+ days**: your own or a client's. Google says it should be complete and current, including the website. GrowVera has no profile of its own (`ops/delivery/growvera-playbook.md`), so the application must use a client's profile on which Basem is an owner or manager. Until the first founding client has added him and that profile is 60+ days verified, there is nothing to apply with.
2. Create a Google Cloud project and note its **project number**.
3. Submit the GBP API contact form, choosing **"Application for Basic API Access"**, from an email that is owner or manager on that profile.
4. Check status in Cloud Console quotas: **0 QPM means pending, 300 QPM means approved.** Do not file a quota-increase request while at 0.
5. After approval, enable Account Management, Business Information, Performance, Notifications and the legacy My Business API (reviews, media), then the OAuth consent screen (scope `business.manage`, test users) and a Web OAuth client with the redirect URIs `<WEB_URL>/api/google/callback` and `<WEB_URL>/api/auth/callback/google`.

**Approval times:** Google says within 14 days. In practice:

- A developer applied on 1 Jul 2026, resubmitted on 12 Aug and was still at 0 QPM with no reply ([Google Developer forums](https://discuss.google.dev/t/gbp-api-access-request-no-response-quota-still-0-qpm-after-resubmission/380564)).
- Another thread reports Basic Access still pending after 10+ business days. One approved user there still got a permission error on the v4 reviews endpoint, which suggests reviews may be gated separately (single report, unconfirmed by Google) ([Google Developer forums](https://discuss.google.dev/t/business-profile-api-reviews-endpoint-mybusiness-googleapis-com-cant-be-enabled-basic-access-pending-10-business-days/389462)).
- [Search Engine Roundtable](https://www.seroundtable.com/google-business-profile-api-application-delays-42085.html) reports that Google cannot give a timeframe for pending applications and advises against resubmitting (article date not confirmed).

No December 2026 update from Google was found. Plan for 2 to 6+ weeks and do client work by hand in the Business Profile manager until the quota shows 300.

## What changed since the 13 Dec 2026 report

| Brief assumed | Finding |
|---|---|
| OpenGMB, MIT, Docker + Postgres, MCP server | Confirmed. Three app services (web, mcp, worker) plus a one-shot migrate job, all from one image. |
| Pin image digests | **No published image.** Pin the git commit and build locally; pin `postgres:16` and the `node:22-slim` base by digest. |
| 2FA sign-in | Built in and required (TOTP every sign-in). One stale UI string says "optional". |
| Needs GBP API approval; "Basem applies now" | Confirmed, but the application **needs a profile verified 60+ days on which Basem is owner/manager**. GrowVera has none of its own, so the earliest application is with a founding client's profile. Approval is 14 days officially, often longer. |
| (not in brief) | OAuth app in Testing: refresh tokens expire every 7 days until the app is verified. |
| (not in brief) | The v4 reviews endpoint may need more than Basic Access (one report). |
| (not in brief) | HTTPS needed for web and worker (OAuth, Pub/Sub push, DataForSEO pingbacks). The stack does no TLS itself; put Caddy in front. |

## Build facts

| Item | Value |
|---|---|
| Source | `https://github.com/synectus/OpenGMB`, commit `fb5ef2ff9ab686ac8f336387907b0b4082b1dc72` (2026-12-05) |
| Licence | MIT |
| Image | None published (ghcr anonymous pull denied, no tags). Build `deploy/selfhost/Dockerfile` from the pinned commit. Base `node:22-slim@sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070`, pnpm 10.15.0. Build needs about 4 GB RAM and 2 GB disk. |
| Database | `postgres:16@sha256:ce81150802644ddfac1db4da9e63be6f2a3818aa6ee98a7a28838aeea65dc37a` (digests read from Docker Hub on 12 Dec 2026). Not published to the host. |
| Services and ports | web 3000 (host `WEB_HOST_PORT`, default 8080), mcp 3100 (8081), worker 3200 (8082). Bind them to 127.0.0.1 behind Caddy. The MCP is also served at `<WEB_URL>/mcp` through the web app, so only web and worker need public hostnames. |
| Env vars (selfhost `.env.example`) | `POSTGRES_PASSWORD WEB_URL BETTER_AUTH_SECRET ENCRYPTION_KEY AUDIT_CHECKPOINT_KEY OWNER_EMAIL OWNER_PASSWORD OWNER_ORG_NAME WORKER_PUBLIC_URL WEB_HOST_PORT MCP_HOST_PORT WORKER_HOST_PORT GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET GOOGLE_BUSINESS_API_MODE GOOGLE_MAPS_BROWSER_KEY PUBSUB_TOPIC PUBSUB_AUDIENCE PUBSUB_SERVICE_ACCOUNT_EMAIL RESEND_API_KEY EMAIL_FROM ANTHROPIC_API_KEY DATAFORSEO_LOGIN DATAFORSEO_PASSWORD PIXABAY_API_KEY OPENAI_API_KEY VAPID_PUBLIC_KEY VAPID_PRIVATE_KEY VAPID_SUBJECT`, plus `GOOGLE_BUSINESS_WRITES`, `MCP_PUBLIC_URL`, `ALERT_EMAIL`, `AUTH_LOCKOUT_*`, `WEB_PROXY_HOPS` from the root `.env.example` |
| Volumes | One named volume, `opengmb_pgdata`. All state, including the job queue and OAuth signing keys, is in Postgres. |
| Health checks | web `GET /sign-in` (in compose); public `GET /api/health` returns `"ok":true` (used by `uptime-check.sh`); mcp and worker `GET /healthz` |
| Backup | `pg_dump --format=custom` through `docker compose exec -T postgres`; restore with `pg_restore --clean --if-exists`. Back up `.env` separately: `ENCRYPTION_KEY` (encrypts Google refresh tokens and DataForSEO keys) and `AUDIT_CHECKPOINT_KEY` are needed to use a dump. |
| Upgrade | Fetch the new commit, `docker compose up -d --build`; migrations run forward only. Roll back by restoring the dump and checking out the old commit. |
| Uptime | `deploy/selfhost/uptime-check.sh` sends one email through Resend when `/api/health` fails and one when it is back. Run it from another machine. |

**Deploy gotchas**

- `docker compose restart` does not apply `.env` changes. Use `docker compose up -d`.
- `WEB_URL` must be the exact public https URL, or sign-in redirects break and OAuth fails (`redirect_uri_mismatch`).
- Keep `GOOGLE_BUSINESS_API_MODE=mock` until the quota shows 300 QPM, then go live with `GOOGLE_BUSINESS_WRITES` unset (read-only) first.
- Leave `ANTHROPIC_API_KEY` empty at first. AI drafts would bypass our model-routing ladder (`docs/ops/model-routing.md`); draft through our own pipeline and paste into the approval queue. This is a routing choice for WS6, not a limit of the tool.
- Save the TOTP backup codes at first sign-in: they are the only way back in.
- The compose file publishes ports on all interfaces by default. Change them to `127.0.0.1:` in our compose file.

## Sources

The engine footer and supplement appendix are in the raw file (`~/Documents/Last30Days/opengmb-and-google-business-profile-api-access-approval-raw-v3.md`, local to the research session, not in this repo).
