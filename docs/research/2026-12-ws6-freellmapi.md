# freellmapi: deployment, auth and model pinning (WS6 research)

- **Date:** 12 Dec 2026.
- **Question:** WS6 research question 6. How do we deploy freellmapi in Docker, how does auth work, and how do we pin one model?
- **Method:**
  - A last30days run over Reddit, Hacker News, YouTube, dev.to, Digg and News RSS, for 12 Nov to 12 Dec 2026. The GitHub source was rate-limited during the run.
  - Web supplements.
  - A full read of the repository's Dockerfile, compose file, entrypoint, `.env.example`, docs, and the backup, crypto, routing and proxy code. Nothing from the repository was run.
- **Confidence:** the repository facts are high confidence. Community evidence is thin: about 22 Reddit threads, mostly beginner questions, and no reliability study.

## Repository facts (read from source, 12 Dec 2026)

| Item | Value |
|---|---|
| Repo | [tashfeenahmed/freellmapi](https://github.com/tashfeenahmed/freellmapi) |
| Licence | MIT (`LICENSE`, © 2026 Tashfeen Ahmed) |
| Latest release | `v0.16.72`, tagged 11 Dec 2026 |
| Last commit | `dc8228cd45f498ffe37f20920af480207cc3745e` (11 Dec 2026) |
| Release pace | About one release a day (`v0.16.68` to `v0.16.72` in the last few days). Pin the version and update on purpose. |
| Image | `ghcr.io/tashfeenahmed/freellmapi:v0.16.72@sha256:98bfe870c08b266a4494206738f872ea2662b3efd5331a42c8ebf56835e27c1c`. The digest was read from the ghcr.io registry. `latest` pointed to the same digest on 12 Dec. |
| Base | `node:24.22.2-alpine3.24`. `package.json` engines: Node `>=20.18.0 <25`. |
| Port | 3001 in the container |
| Health | `GET /api/ping`, no auth. The image has a built-in `HEALTHCHECK`. |
| Data | SQLite at `/app/server/data/freeapi.db`, plus `-wal` and `-shm` files and a `backups/` folder. The process runs as UID 1000. The entrypoint starts as root, chowns the data folder, then drops to UID 1000. |
| Encryption | `ENCRYPTION_KEY` (64 hex chars, AES-256-GCM for stored provider keys). Required when `NODE_ENV=production`, otherwise boot stops. If the key changes, stored provider keys can't be read again. |
| Upstream compose | Binds to `127.0.0.1` by default. It has an optional Watchtower `autoupdate` profile, which needs the Docker socket. Leave that profile off. |

### Auth

- **Dashboard.** Sign-in is email and password. While no account exists, creating the first account needs a one-time setup code from the logs (`First-run setup code: ...`), unless the browser is on the Docker host's loopback address. You can also create the first account with an `admin` entry in `FREEAPI_CONFIG_JSON` / `FREEAPI_CONFIG_PATH`.
- **2FA.** There is no TOTP 2FA. OIDC SSO is optional (`OIDC_*` variables) and needs an identity provider. Without one, the way to get 2FA is to keep the dashboard off the public internet: Tailscale only, where the tailnet's identity provider enforces 2FA.
- **API.** One unified key, `freellmapi-…`, stored in the `settings` table as `unified_api_key`. It is sent as `Authorization: Bearer`, or `x-api-key` on the Anthropic routes. Regenerate it from the Keys page if it leaks (`SECURITY.md`). Client-profile keys (`sk-cp-…`) also exist.
- **Proxy-related settings:**
  - `TRUST_PROXY=1` for one reverse proxy.
  - `ALLOWED_HOSTS` is a Host-header allowlist against DNS rebinding. It is off by default.
  - The proxy rate limit is `PROXY_RATE_LIMIT_RPM`, 120 by default.
- **Routes:** the API is under `/v1/*` (OpenAI and Anthropic `/v1/messages`) and `/v1beta/*` (Gemini). The dashboard and admin API are `/` and `/api/*`.

### Pinning a model (the "no auto-router" rule)

- **Explicit model id.** Send `"model": "gemini-3.8-flash"`, not `auto` and not `auto:*`. With `unify_models_enabled` on (the default), that request is a **strict pin**. It fails over only between providers of that same model, never to a different model. If the model is disabled or not in the catalog, the server returns `404 model_not_found`. If no key can serve it, the server returns `503 no_providers_configured`. Source: `server/src/routes/proxy.ts`.
- **Unify off.** If `unify_models_enabled` is turned off, the requested model is only moved to the front of the chain. Other models can then answer. **Keep unify on.**
- **Check every response.** Each response carries `X-Routed-Via: <platform>/<model>`. A failover adds `X-Fallback-Attempts` and `X-Fallback-Trail`. The pipeline should check `X-Routed-Via` on every call and treat a mismatch as a failure.
- **Catalog sync.** The model catalog syncs twice a day from `api.freellmapi.co`. The feed is signed with Ed25519, and free installs get a monthly snapshot. A sync could disable or rename a pinned id. The pin then fails closed with a 404, so Haiku takes over. `CATALOG_SYNC_DISABLED=1` freezes the catalog at the bundled baseline. `gemini-3.8-flash` is in the bundled baseline migration. `kimi-k2.6` appears in the code but not in a baseline migration, so it may depend on catalog sync.
- **Outbound calls to switch off:**
  - `FREELLMAPI_UPDATE_CHECK=off` (GitHub update checks).
  - `WRAPPED_ENABLED=false` (it sends nothing unless pressed, but turning it off removes the button).

### Backups and restore from the desktop app's `.sql` export

- **What a dump is.** The Backups page (Keys page, then Backups) writes `.sql` dumps into `<data dir>/backups/`. It can run on a schedule, and `AUTO_BACKUP_DUMP_RETENTION` (default 10) controls how many automatic dumps are kept. Each dump has a header with these fields: `format`, `schema` (migration count and latest migration), `key-fingerprint` (sha256 of `ENCRYPTION_KEY`, 16 hex chars) and `tables`.
- **Restore checks.** A restore (`POST /api/backups/:id/restore`) refuses the dump unless all three match the running server:
  1. The dump **format**.
  2. The **schema version**. In practice the server must run the same release as the app that made the dump.
  3. The **ENCRYPTION_KEY fingerprint**.
- **Excluded tables.** Dumps never include `users`, `sessions` or `url_tokens`. The dashboard account must be created again on the new server. The unified key lives in `settings`, so it carries over.
- **Undo.** A restore first writes a `pre-restore` dump, so one restore undoes another.
- **No upload route.** A restore works only on a dump listed in the `backups` table, with its file inside the data directory. To restore a dump the desktop app exported:
  1. Copy the file into `data/backups/`.
  2. Insert a row into `backups` (`filename, filepath, filesize, is_full, source, created_at, tables_json`) with `filepath` set to the in-container path.
  3. Restore it from the dashboard.
- **The desktop app's key.** The desktop app does not set `ENCRYPTION_KEY`. Its key is the file `<userData>/.encryption-key`, where `<userData>` is `<appData>/FreeLLMAPI`:
  - macOS: `~/Library/Application Support/FreeLLMAPI/`
  - Windows: `%APPDATA%\FreeLLMAPI\`

  The VPS `.env` `ENCRYPTION_KEY` must be that file's 64-hex contents, or the fingerprint check fails.
- **Built-in encrypted backup.** `FREEAPI_DB_BACKUP_PATH` / `_URL` / `_KEY` / `_INTERVAL_MS` push an encrypted copy every 5 minutes by default. On boot, the server restores it if the database file is missing.
- **Volume snapshot.** Upstream recommends a tar of the data folder taken with the container stopped (WAL mode).

## Community findings (last 30 days)

- **It is mainly a hobby tool for free coding agents.** The most-watched item is a [SolveBase video](https://www.youtube.com/watch?v=pxxFxDEAoUs) (21 Nov, about 141k views) on running Claude Code "for free". Its #2 comment reports that "the api keys didnt work for me (75% of them )". A [note.com Docker trial](https://note.com/tarokobayashi/n/n763007e5ab95?hl=en) (1 Dec) measured 15 keyless requests at 1.3 s to 14.8 s each.
- **Free models are slow and flaky.** In r/hermesagent, [a thread on free gateways](https://www.reddit.com/r/hermesagent/comments/1y975v6/which_free_ai_gateway_provider_to_use/) (30 Nov) has the top replies saying that "free models just aren't worth using anymore. Most of them are slow and practically unusable". In [r/nocode](https://www.reddit.com/r/nocode/comments/1y036da/does_anyone_here_use_freellmapi/) (19 Nov), a user reports replies that stop mid-task.
- **Paid Premium tier.** freellmapi.co now sells a Premium tier, a live catalog feed sold as a "lifetime service" ([r/ArtificialInteligence, 2 Dec](https://www.reddit.com/r/ArtificialInteligence/comments/1yaor4w/freellmapi/)). The router itself stays MIT.
- **Security.** No advisory or CVE was found for freellmapi in this window. The [SECURITY.md](https://raw.githubusercontent.com/tashfeenahmed/freellmapi/main/SECURITY.md) offers private reporting and does not backport fixes, so only the latest line gets fixes. The GitHub issues feed was rate-limited during the engine run, so recent issues were not reviewed.

## Upstream model terms (checked 12 Dec 2026)

### Gemini 3.8 Flash

- **Free-tier limits.** Developers on the [Google AI forum](https://discuss.ai.google.dev/t/gemini-3-8-flash-free-tier-20-rpd-is-too-limited-for-practical-evaluation/180609) report **20 requests a day**. An [Apidog guide](https://apidog.com/blog/gemini-api-free-tier/) reports 20 RPD and 5 RPM. Google's [rate-limits page](https://ai.google.dev/gemini-api/docs/rate-limits) shows per-project free limits only inside AI Studio. Read them there before relying on any number.
- **Free-tier data use.** The [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms), as fetched on 12 Dec 2026, say:
  - unpaid quota content is used to "provide, improve, and develop Google products";
  - "human reviewers may read, annotate, and process your API input and output";
  - "**Do not submit sensitive, confidential, or personal information to the Unpaid Services.**"

  Paid use, which needs a Cloud project with billing on, is not used for product improvement.

### Kimi

- **OpenRouter.** OpenRouter lists a free endpoint, [`moonshotai/kimi-k2.6:free`](https://openrouter.ai/moonshotai/kimi-k2.6:free). It is rate-limited, and the page publishes no exact number.
- **NVIDIA.** A [user on the NVIDIA forums](https://forums.developer.nvidia.com/t/kimi-k2-6-is-rate-limited-to-30-requests-per-hour/369211) reports that the NVIDIA-hosted K2.6 is limited to 30 requests an hour.

## What changed since the 13 Dec 2026 report

| Report / brief assumed | Found | Effect |
|---|---|---|
| freellmapi is the **production drafting worker** | The README says: "**This project is for personal experimentation and learning, not production.** … If you build something real on top of FreeLLMAPI, swap in a paid API before you ship." `docs/STACK.md` still says "internal prototyping only, never client-facing". | **Strategy item for Basem.** The build still deploys it as briefed, behind the WS4 fallback to Haiku. |
| Pinned to Gemini 3.8 Flash | The pin works: an explicit id is strict with unify on. But the free tier is about **20 requests a day** per project, per community reports. | Drafting volume above about 20 a day falls through to Kimi or Haiku. Adding more Google projects to multiply the quota may breach Google's terms. **Strategy item for Basem.** |
| Free tier is fine for drafting | Google's terms bar personal information in unpaid use, and allow human review. | **Strategy item for Basem.** Never send client customers' personal information (review text with names, enquiry details) through freellmapi's free providers. WS6 documents this rule in `docs/ops/model-routing.md`. Outbound drafts carry a business's public details. Whether a sole trader's name counts as personal information is a WS3/legal question. |
| Kimi fallback | Kimi K2.6 is free only through rate-limited aggregators (OpenRouter `:free`, NVIDIA). `kimi-k2.6` is not in freellmapi's bundled baseline. | Treat Kimi as best-effort. The real fallback is Haiku 5.5. |
| HTTPS on its own hostname with the unified key | Supported: `TRUST_PROXY=1`, `ALLOWED_HOSTS`. The dashboard has no 2FA. | Expose only `/v1/*` and `/v1beta/*` publicly through Caddy. Reach the dashboard and `/api/*` over Tailscale only. |
| Backup/restore from the desktop `.sql` export | Restore needs the **same release** as the desktop app and the **same encryption key**. There is no upload route. | The runbook pins the VPS image to the desktop app's version for the restore, copies the key file, and registers the dump row. |
| "Pin the version" | Releases come about daily. Watchtower and the update check are opt-in. | Pin by digest. Update monthly, or for security fixes. Keep autoupdate off. |
