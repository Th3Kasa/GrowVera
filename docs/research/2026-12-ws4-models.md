# WS4 research: worker models (freellmapi, Gemini 3.8 Flash, Kimi, Claude)

Checked: 12 Dec 2026

Answers WS4 question 3 in `plans/2027-launch/ws4-outbound.md`.

## Method

- Ran `/last30days` (v4.10.0, local engine, agent-written `--plan`, `LAST30DAYS_NATIVE_SEARCH=1`). Sources were limited to Reddit, Hacker News, GitHub and YouTube. TikTok, Instagram and YouTube comments were excluded, and ScrapeCreators backfill was set to empty-only, so no ScrapeCreators credits were spent on Reddit. YouTube's keyless path was bot-blocked, so the engine fell back to ScrapeCreators for 2 YouTube searches and 2 transcripts, about 4 credits. The engine found **nothing solid in the last 30 days**: no evidence cluster passed its relevance floor, and GitHub was rate-limited (HTTP 403). Raw file: `~/Documents/Last30Days/freellmapi-gateway-gemini-3-8-flash-free-tier-limits-and-data-use-kimi-moonshot-api-data-location-raw-v3.md`.
- So the findings below come from primary sources: the freellmapi README, docs and LICENSE (raw.githubusercontent.com), the freellmapi.co catalog, Google AI Studio pricing, rate-limits and terms pages, the Kimi platform agreements, and the Anthropic pricing and data-residency docs. The `claude-api` skill (model table cached 2026-11-03) was cross-checked against the live pricing page.
- `gh api` could not reach the repo: the session has no GitHub access to it, and the engine got a 403. Star and fork counts come from the GitHub web page.

## Findings

### freellmapi

- **It exists.** The repo is [tashfeenahmed/freellmapi](https://github.com/tashfeenahmed/freellmapi). The GitHub page shows 64.8k stars, 9.7k forks, 1,331 commits on main, and 26 open issues and 26 open PRs. Several look-alike repos exist (`vi70x4/freellmapi`, `S40014/freellmapi`, `Ahmed-M-Abdelkader/freellmapi`, Gitee mirrors), so clone only the `tashfeenahmed` one.
- **Licence:** MIT, "Copyright (c) 2026 Tashfeen Ahmed" ([LICENSE](https://raw.githubusercontent.com/tashfeenahmed/freellmapi/HEAD/LICENSE)). The router stays MIT. A paid "Premium" live catalog feed (`fla_` key) exists. Free installs get a monthly catalog snapshot, and a model joins that snapshot 30 days after it lands in the live feed ([README](https://raw.githubusercontent.com/tashfeenahmed/freellmapi/HEAD/README.md)).
- **What it is:** a **self-hosted** Node router with a dashboard (Docker, desktop app or source). It is not a hosted API. It stores provider keys encrypted (AES-256-GCM in SQLite) and exposes one OpenAI-compatible `/v1`. Default port: `http://localhost:3001/v1`. It is single-user by design ("Per-user billing / multi-tenant auth" is not supported) ([architecture doc](https://raw.githubusercontent.com/tashfeenahmed/freellmapi/HEAD/docs/en/architecture/00-high-level-index.md)).
- **Own disclaimer:** "This project is for personal experimentation and learning, not production ... If you build something real on top of FreeLLMAPI, swap in a paid API before you ship." Provider terms still apply to proxied traffic.
- **Reliability (the docs' own description):** "no frontier models, variable latency, no SLA". Effective intelligence "dips late in the day as top models hit their daily caps". Failover makes up to 20 attempts within a wall-clock budget. Google daily caps reset at midnight Pacific; other per-model caps slide over 24 hours.
- **Terms review by the maintainer (May 2026):** Google Gemini is "⚠️ Caution": the March 2026 Gemini ToS narrows use to "professional or business purposes". NVIDIA NIM is "evaluation only, not production". **Moonshot was dropped from the catalog ("moved to paid only").**
- **Catalog** ([freellmapi.co/models](https://freellmapi.co/models.html)): `gemini-3.8-flash` (Google AI Studio, 1.0M context) is listed. The only Kimi entry is `kimi-k3-nvidia-direct` (Kimi K3 via NVIDIA). The page shows no RPM or RPD numbers.

### Gemini 3.8 Flash (Google AI Studio / Gemini API)

- **Model ID:** `gemini-3.8-flash` ([AI Studio pricing](https://aistudio.google.com/docs/pricing); the same ID appears in the [Vertex docs](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/gemini/3-8-flash)).
- **Free tier:** input, output and context caching are "Free of charge". **"Used to improve our products": Yes on Free, No on Paid.**
- **Paid prices per 1M tokens (USD):** input $0.75 and output $3.75 through 31 Dec 2026, **rising to $1.50 / $7.50 on 1 Jan 2027**. Batch is $0.375 / $1.875, rising to $0.75 / $3.75 on the same date.
- **Free-tier RPM/RPD: not published.** The [rate-limits page](https://aistudio.google.com/docs/rate-limits) lists Gemini 3.8 Flash only in the Batch-token tables and says limits "can be viewed in Google AI Studio". Limits apply per project, not per key, and RPD resets at midnight Pacific. The only number found is a user report of **20 RPD** ([Google AI forum, 3 Sep 2026](https://discuss.ai.google.dev/t/gemini-3-8-flash-free-tier-20-rpd-is-too-limited-for-practical-evaluation/180609)), with no Google reply. No RPM figure was found. Treat it as unverified until Basem reads the project's limits in AI Studio.
- **Data use** ([Gemini API terms](https://aistudio.google.com/docs/terms), effective 23 Mar 2026): for Unpaid Services, Google uses content to "provide, improve, and develop Google products and services and machine learning technologies", and human reviewers may "read, annotate, and process your API input and output". Paid Services: prompts are not used for product improvement, but they are logged for a limited time for abuse detection. Users must be 18+, and use must be for "professional or business purposes". Serving EEA users requires paid services, which does not matter for AU.
- **Where processed:** the terms give no location for unpaid processing. For paid logs: "may be stored transiently or cached in any country in which Google or its agents maintain facilities". For the privacy policy, say **"Google LLC (USA), processed in any country where Google has facilities"**.

### Kimi (Moonshot) as fallback

- **Direct API:** contracting entity **Moonshot AI PTE. LTD.**, governed by Singapore law ([API terms, updated 30 Jul 2026](https://platform.kimi.ai/docs/agreement/modeluse.md)). Section 4 says "We may use Content to provide, maintain, develop, support, and improve the Services". Training restrictions need a separate written agreement. Output must not be used for decisions with legal or material impact on a person.
- **Location:** a third-party summary of Moonshot's own policies says data is stored on Singapore servers, the inference location is not disclosed, there is no region pinning and no zero data retention ([Standard Compute, verified 2 Sep 2026](https://standardcompute.com/providers/moonshotai)). The current [platform.kimi.ai privacy page](https://platform.kimi.ai/docs/agreement/userprivacy.md) (last updated 25 Nov 2026) is issued by NOVASCENT PRIVATE LIMITED for kimi.ai and **excludes Kimi Open Platform**. It says only "servers located outside of your country of residence". The [Kimi API data-security help page](https://www.kimi.com/en-cn/help/kimi-api/api-data-security) says API data "will not be used to train or improve Kimi models", which contradicts the API terms. The mainland platform (`api.moonshot.cn`) is a separate service. For the privacy policy, say **"Moonshot AI Pte. Ltd., Singapore; may be processed outside Singapore"**.
- **Endpoint (third-party sources, not confirmed in the official docs):** base URL `https://api.moonshot.ai/v1`, model `kimi-k3`.
- **Through freellmapi:** only `kimi-k3-nvidia-direct` (NVIDIA free trial, "evaluation only, not production") is available. So the planned "Kimi fallback" through freellmapi is a NVIDIA-hosted, evaluation-only route, not Moonshot.

### Anthropic (from the `claude-api` skill and the [live pricing page](https://platform.claude.com/docs/en/about-claude/pricing.md))

Prices are in USD per million tokens.

| Model | ID | Input | Output | Cache read | 5m cache write | Batch in / out |
|---|---|---|---|---|---|---|
| Claude Haiku 5.5 (prompt ≤100K tokens) | `claude-haiku-5-5` | $0.10 | $0.50 | $0.01 | $0.125 | $0.05 / $0.25 |
| Claude Haiku 5.5 (prompt >100K tokens) | `claude-haiku-5-5` | $0.50 | $2.50 | $0.05 | $0.625 | $0.25 / $1.25 |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 | $10 | $0.10 | $2.50 | $1 / $5 |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 | $20 | $0.20 | $5 | $2 / $10 |
| Claude Fable 5.2 | `claude-fable-5-2` | $8 | $40 | $0.20 | $10 | $4 / $20 |

- **Batch discount is 50% on input and output, and it stacks with caching.** 1h cache writes cost 2x base input. Fast mode cannot be used with Batch.
- **Minimum cacheable prefix is 512 tokens** on these four models. A shorter rubric silently won't cache (`cache_creation_input_tokens: 0`). Cache hits inside a batch are best-effort.
- **API changes that affect the build:**
  - Forced `tool_choice` `any`/`tool` returns a 400 on Sonnet 5.5, Opus 5.5 and Fable 5.2, in Batches too. Use `auto` with `strict: true`, or structured outputs `output_config.format`, for the checker's verdict JSON.
  - Assistant prefill returns a 400.
  - `temperature`/`top_p`/`top_k` return a 400 on API version `2026-10-21`.
  - Thinking cannot be disabled on Opus 5.5 or Sonnet 5.5. On Sonnet 5.5 use `{type:"between_tools"}` or low effort.
  - Effort default is `medium` on Haiku 5.5 and Opus 5.5, and `high` on Sonnet 5.5.
  - Haiku 5.5 has no server-side refusal fallback.
  - The Batches API rejects the `fallbacks` parameter.
- **Where processed:** Anthropic PBC (USA). By default `inference_geo: "global"` means inference "may run in any available geography". `"us"` costs 1.1x. **Workspace geo (data at rest) is `"us"` only.** No AU option exists ([data residency](https://platform.claude.com/docs/en/manage-claude/data-residency.md)).

## Exact facts for the TypeScript build

- freellmapi: `POST ${FREELLMAPI_BASE_URL}/chat/completions` with `Authorization: Bearer <unified key>` (key prefix `freellmapi-`), OpenAI body `{model, messages, max_tokens, stream?}`. Response headers:
  - `X-Routed-Via: <platform>/<model>`
  - `X-Fallback-Attempts: N`
  - `X-Fallback-Trail: groq/llama-3.3-70b key1=rate_limited; ...`
  - `X-Fallback-Detail`
  - Header values with non-ASCII characters are percent-encoded, so decode them with `decodeURIComponent`.
- **Pinning:** send the catalog ID verbatim (`"model": "gemini-3.8-flash"`). `auto`, `auto:fast|smart|cheap|reliable|balanced` and `auto:<profile>` are router entries. An unknown profile returns 400. "Unified models" fail over only between providers that serve the *same* model ("strict in-group failover"). On the native `/v1beta` Gemini surface, Gemini names go through a family map and "route to Auto or whichever catalog model each family is pinned to". **Use `/v1/chat/completions` with the catalog ID, not `/v1beta`.** The docs do not state outright that a pinned OpenAI-surface request never crosses to a different model. The code should check `X-Routed-Via` and treat any model other than the pinned one as a format failure. Health check: `GET /v1/models?execution_status=ready`. Cache control: `X-FreeLLM-Cache: off`.
- The existing guard regex `/(^|\/)(auto|free|router)(\b|$)/i` in `ws4-steps.md` does reject `auto`, `auto:fast` and `openrouter/free`. Pinned IDs to allow: `gemini-3.8-flash`, `kimi-k3-nvidia-direct`.
- Claude: `@anthropic-ai/sdk` `messages.create`, with IDs as in the table above. Batches: `client.messages.batches.create({requests:[{custom_id, params}]})`, poll `processing_status === "ended"`, then `.results(id)`, keyed by `custom_id`. Cache the rubric with `cache_control: {type:"ephemeral"}` on a system block of at least 512 tokens.
- `RUNG_RATES` (USD per million tokens, input/output): haiku 0.10/0.50 (0.50/2.50 above 100K-token prompts), sonnet 2/10, opus 4/20, fable 8/40. freellmapi is 0.

## Where each provider processes data (for the privacy policy)

| Provider | Entity / country | Processing location |
|---|---|---|
| freellmapi | Self-hosted on GrowVera's OVH VPS | VPS location, then whichever upstream provider served the request (see `X-Routed-Via`) |
| Google Gemini API (free) | Google LLC, USA | Not stated; Google facilities in any country. **Prompts may be used for training and human review.** |
| Moonshot Kimi API | Moonshot AI Pte. Ltd., Singapore | Singapore storage (third-party summary); inference location not disclosed; content may be used to improve the service |
| NVIDIA NIM (`kimi-k3-nvidia-direct`) | NVIDIA, USA | Not checked; trial terms are "evaluation only" |
| Anthropic API | Anthropic PBC, USA | Inference in any geography (`global`) or US (`us`); at-rest workspace geo US |

## What changed since the 13 Dec 2026 report

The 13 Dec 2026 report assumed: freellmapi pinned to Gemini 3.8 Flash with a Kimi fallback, never the free auto-router; Haiku 5.5 as backup; Sonnet 5.5 as checker with Batch and a cached rubric.

1. **The worker's free tier trains on our prompts.** Gemini free tier is "used to improve our products: Yes", with human review. The prompts hold installer business data and draft emails. Paid Gemini does not train.
2. **Haiku 5.5 is cheaper than paid Gemini and costs almost nothing.** It is $0.10 / $0.50 per million tokens ($0.05 / $0.25 in Batch). Paid Gemini 3.8 Flash is $0.75 / $3.75, doubling on 1 Jan 2027. Example: 1,000 drafts at about 3k input and 1k output tokens cost about US$0.80 on Haiku, US$0.40 in Batch. The free tier saves cents a month and adds training exposure, an unpublished quota (reportedly 20 RPD), and a self-hosted router whose author says not to use it in production. **Recommendation: make Haiku 5.5 the first rung for anything that touches lead data. Keep freellmapi for internal, non-lead prototyping only, which matches `docs/STACK.md`.**
3. **"Kimi fallback" through freellmapi is not Moonshot.** freellmapi dropped Moonshot ("moved to paid only"). The only Kimi route is `kimi-k3-nvidia-direct` on NVIDIA's evaluation-only trial. A direct Moonshot fallback would be paid, Singapore-based, and allowed by default to use our content.
4. **Gemini 3.8 Flash paid price doubles on 1 Jan 2027.**
5. **The Sonnet 5.5 checker needs adjustments:**
   - Cache reads are $0.10, a 0.05x multiplier.
   - The rubric must be at least 512 tokens to cache.
   - Forced `tool_choice` is a 400, so use structured outputs for verdicts.
   - Batch cannot carry `fallbacks`.
   - Sampling params are a 400 on API `2026-10-21`.
6. Fable 5.2 is $8 / $40, not the earlier Fable 5 / 5.1 rate of $10 / $50.

## Open questions

- What are the real free-tier RPM and RPD for `gemini-3.8-flash` on GrowVera's project? Basem would read this in AI Studio (Rate limits page).
- Does a pinned `gemini-3.8-flash` request on `/v1/chat/completions` ever fall over to a different model? Test on the VPS and check `X-Routed-Via` and `X-Fallback-Trail`.
- Do Google's and NVIDIA's terms allow proxying a business's production traffic through a personal router? The maintainer rates Google "Caution" and NVIDIA "evaluation only".
- Moonshot's API terms (training allowed) and its help page (no training) conflict. Get written confirmation before any lead data goes to Kimi.
- Does sending Google Places content (names, ratings) to a provider that trains on it conflict with Maps ToS 3.2.3(a) "for use outside the Services" and (c)(vii) "train, test, validate or fine-tune"? See `2026-12-ws4-places-abn.md`.
- Should the privacy policy name Anthropic's `global` inference geography, or should the workspace pin `us` (+10%)? No AU option exists.
