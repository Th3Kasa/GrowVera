# WS6 research: Evidence (client reports) and AI clicks from Search Console

Checked 12 Dec 2026 (AEST) for the WS6 brief (`plans/2027-launch/ws6-delivery-ops.md`, build items 1 and 5). Method: last30days engine run (Reddit, Hacker News, YouTube, dev.to, News RSS; GitHub lane was rate-limited, so the repos were read directly instead), three web searches, and a shallow clone of each repo (read only, nothing run).

Raw engine output: saved locally in the research session, not in this repo.

## Short version

1. **Evidence has been rebuilt.** The repo `evidence-dev/evidence` now holds "Evidence Core": a single-binary CLI (`evidence`) and a production server (`evidence serve`) that runs SQL live against a warehouse. The old SvelteKit static-site generator (DuckDB in the browser, `npm run build`) is now called "legacy". Its last npm release is `@evidence-dev/evidence` 40.1.8, 6 Feb 2026. The brief's picture ("static report, every number traces to a query") still holds for Core, but the build changes: no static build, a Postgres database instead of CSV/DuckDB files.
2. **AI clicks are in the Search Console API now.** On 9 Dec 2026 Google added an optional `scope` parameter to the Search Analytics API. `scope=generativeAi` returns clicks, impressions and CTR from AI Overviews and AI Mode (and Discover AI features). No queries, no average position, and AI Overviews and AI Mode are not split.
3. **mcp-gsc already supports it.** `AminForou/mcp-gsc` 0.6.0 (9 Dec 2026) added `get_ai_performance` and `scope="generative_ai"`. The brief's "once it supports it" is met.

## Evidence

### What it is now

| Fact | Value | Source |
|---|---|---|
| Licence | MIT ("Copyright (c) 2026 Evidence") | `LICENSE` in [evidence-dev/evidence](https://github.com/evidence-dev/evidence) |
| Last commit | `83375efa`, 12 Dec 2026, "Release (#2634)" | shallow clone |
| CLI version in the self-host image | 0.13.1 (`ARG EVIDENCE_VERSION=0.13.1` in `cli/Dockerfile`) | repo |
| Docker image | `evidencedev/serve:0.13.1@sha256:4bd653b721cf2888c91ebaa51bd71b9eeeffd7c9409beaf8dbc11965fb52244d` (pushed 11 Dec 2026; `latest` is the same digest) | Docker Hub registry API, 12 Dec 2026 |
| Previous image | `0.12.2@sha256:991833eabbb850157da38b78cce499a837b39d3851b0823542628181ea3989c8` (15 Nov 2026) | Docker Hub |
| Image contents | `debian:bookworm-slim`, the `evidence` binary, user `evidence` (uid 10001), port 3000, runs `evidence serve --host 0.0.0.0 --no-open` | `cli/Dockerfile` |
| Legacy package | `@evidence-dev/evidence` 40.1.8, 6 Feb 2026; dist-tag `legacy` = 23.0.4 | npm registry |
| Maintained? | Yes, near-daily changelog entries (latest 10 Dec 2026). Development effort is on Evidence Studio (hosted, paid) and Core; Studio-only features keep growing. | [changelog](https://docs.evidence.dev/changelog.md) |

Upstream builds the binary from source in `cli/`, but the image downloads it from a Vercel blob URL at build time. Pin the image by digest, not the tag.

### Self-hosting rules (from `docs/self-host/`)

- Self-hosting **must** use a direct connector in `connection.yaml`: Postgres, ClickHouse, MotherDuck, BigQuery, Snowflake, Databricks, Redshift, SQL Server, Athena, Fabric, Cube. No local CSV or DuckDB file connector in Core. (The ~150 "data sources" are sync connectors that run only in Studio.)
- Secrets in `connection.yaml` go in as `${VAR}` environment references.
- Auth is HTTP Basic only (`EVIDENCE_BASIC_USER`, `EVIDENCE_BASIC_PASSWORD`). The server refuses a non-loopback `--host` without them, unless `EVIDENCE_AUTH_DISABLED=true`.
- **Every signed-in viewer sees every report.** Page-level access and row-level security are Studio only. One shared instance cannot keep clients apart.
- Telemetry is on by default (startup event, a daily `serve_heartbeat`). Turn it off with `EVIDENCE_TELEMETRY_DISABLED=1` or `DO_NOT_TRACK=1`.
- Fly.io notes say 256 MB of memory is too little; give it at least 512 MB.
- Scheduled PDF emails are a Studio feature (`docs/features/scheduled-reports.mdx`). Self-hosted pages have print components (`page_break`, `only_in_print`), so a browser "Print to PDF" is the self-host route. Not tested here.

### Breaking changes (legacy to Core)

From the [migration guide](https://docs.evidence.dev/migration-guide):

- Component syntax moved from Svelte (`<LineChart … />`) to Markdoc (`{% line_chart … /%}`).
- SQL runs server-side in the warehouse's own dialect, not DuckDB in the browser. `sources/` build queries are gone: data must already be in the database.
- Templated pages (`[param].md`) are gone. Use one page with an input filter.
- No build step: queries re-run on page load.
- `evidence migrate` converts legacy projects (CLI 0.9.0 or later).

### Recommended deploy pattern for GrowVera's monthly client reports

1. **Data:** a small Postgres database on the VPS (`reports`), with one schema or `client_id` column per client. Rows are loaded monthly by a script from the client's own exports: Search Console API (including `generativeAi`), Business Profile counts, the client's job-software lead-source totals. Totals only, never customer names or contact details (Terms clause 10). Each table keeps `source` and `pulled_at` columns, so every number in a report traces to a query and a dated pull.
2. **Evidence:** `evidencedev/serve:0.13.1@sha256:4bd653b7…` with the project mounted read-only at `/project`, a read-only Postgres role (`GRANT SELECT` only), `EVIDENCE_TELEMETRY_DISABLED=1`, 512 MB or more of memory, bound to the Docker network only.
3. **Access:** Caddy in front, with HTTPS. Because Evidence cannot separate clients, keep the instance **internal** (Basem only, Basic Auth plus Tailscale or Caddy IP rules) and deliver each client a dated PDF printed from their page. Do not give clients logins to a shared instance. A per-client instance with its own read-only role is the alternative if a client wants a live link.
4. **Health check:** HTTP GET on port 3000 from inside the network, expecting 401 (auth on) or 200.
5. **Backup:** the Evidence project is code (back it up in a private repo or with the VPS files); the data is the Postgres `reports` database (nightly `pg_dump`, keep 14 days).

The legacy static build (`npm run build`, served by Caddy) still works with 40.1.8 but has had no release in ten months. Don't start new work on it.

## Search Console AI data

- **The API:** the Search Analytics API `searchanalytics.query` accepts `scope: "generativeAi"` from 9 Dec 2026. It returns clicks, impressions and CTR for generative AI features, for search types web, web multimodal and Discover. The default scope keeps old behaviour. Data starts 18 May 2026. No query dimension, no average position, and AI Overviews and AI Mode are counted together. ([Search Engine Roundtable](https://seroundtable.com/google-sc-ai-api-access-42726.html), [The Keyword](https://www.thekeyword.co/news/search-console-api-ai-overviews-data), [DEV Community how-to](https://dev.to/toffu_ai/how-to-pull-ai-overviews-and-ai-mode-data-from-the-search-console-api-new-december-2026-2edk).) Google's own blog post was not retrieved; these are secondary reports, consistent with each other and with mcp-gsc's code.
- **The UI reports** launched in June 2026 ([Search Central blog](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports)). Google's own training video walks through query groups and impression share, and notes some views need more than 100 impressions per query group ([Google Search Central on YouTube](https://www.youtube.com/watch?v=MRLTVCSz3sI)). Small installers may see thin or empty AI rows.
- **GA4** shows the Search Console generative AI metrics from 10 Dec 2026, still rolling out ([Search Engine Roundtable](https://www.seroundtable.com/google-analytics-search-console-generative-ai-metrics-42740.html)).
- **Community:** practitioners on [r/TechSEO](https://www.reddit.com/r/TechSEO/comments/1yi6p5b/search_console_api_now_exposes_ai_overviews_and/) suggest grouping AI landing pages by template and comparing each group with its regular web clicks for the same dates. Discussion is thin (a handful of threads); nothing Australian-specific.

## mcp-gsc

| Fact | Value |
|---|---|
| Repo | [AminForou/mcp-gsc](https://github.com/AminForou/mcp-gsc) (also on PyPI as `mcp-gsc`). Other projects share the name (`pijusz/mcp-gsc`, npm `mcp-gsc`); this is the one the brief means. |
| Licence | MIT (Copyright (c) 2025 Amin Foroutan) |
| Last commit | `c14acf58`, 9 Dec 2026, "Release 0.6.0: AI performance and creator profiles" |
| AI support | `get_ai_performance` (AI clicks and impressions next to overall totals, AI share, by page, country, device or date); `scope="generative_ai"` on `get_advanced_search_analytics` and `compare_search_periods`, with validation that rejects query grouping and other unsupported requests; `AI_DATA_START = "2026-05-18"` |
| Auth | OAuth (client secrets file or `GSC_OAUTH_CLIENT_SECRETS` JSON, token file saved user-only) first, then a service account (`service_account_credentials.json`; the service account must be added as a user on each Search Console property). `GSC_SKIP_OAUTH=true` forces the service account. |
| Scopes | `webmasters.readonly` by default; write scope only with `GSC_ALLOW_DESTRUCTIVE` |
| Runtime | Python 3.13 (`ghcr.io/astral-sh/uv:python3.13-bookworm-slim` Dockerfile), stdio by default, `MCP_TRANSPORT=sse` for network use |

For the monthly report, the loader can call the Search Analytics API directly with the same read-only service account. mcp-gsc is useful for ad-hoc questions in Claude, not as the report's data path.

## What changed since the 13 Dec 2026 report

| Brief assumed | Found 12 Dec 2026 |
|---|---|
| Evidence (MIT) builds the monthly reports; every number traces to a query | Still MIT and still query-backed, but the open-source product is now Evidence Core with `evidence serve`. It needs a live Postgres (or other warehouse) connection, has no CSV/DuckDB connector and no per-viewer access control. Plan a Postgres `reports` database and an internal-only instance; clients get PDFs. |
| mcp-gsc reports AI clicks "once it supports it" | Supported since 9 Dec 2026 (mcp-gsc 0.6.0, Search Console API `generativeAi` scope). AI clicks can go in the first client report, labelled "AI Overviews and AI Mode combined, by page, no queries". |
| (implied) AI clicks by query | Not available from Google: page, country, device and date only. |

## Strategy notes for Basem (not acted on)

- Evidence's direction is the paid hosted Studio. Self-hosted Core works but loses access control. If clients later want live dashboards, the choice is one instance per client or Studio; that is a cost decision.
- AI rows for small local sites may be empty for months. The report should say "no AI clicks recorded" plainly rather than hide the section.
