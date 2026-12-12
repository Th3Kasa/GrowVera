# GrowVera Pipeline

> **The legacy automated cold-email step stays frozen** (it would email
> prospects automatically, which is still not allowed). First contact by hand-approved cold email
> to addresses copied by hand (or found by the collector on the installer's own site, with
> automatic sending behind `LEADGEN_AUTOSEND`, off by default) is the 10 Dec 2026 owner decision and lives in
> `pipeline/leadgen/` (below). History: owner decision 11 Nov 2026: no cold email
> to tradies. Emailing public-listing prospects who never asked to hear from
> us does not meet the express-consent standard we hold ourselves to under the
> Spam Act 2003. `outreach.ts` returns without reading the CRM or sending
> anything unless `OUTREACH_ENGINE_V2=1`, which no
> workflow sets, and `lead-engine.yml` / `optimize.yml` no longer run on a
> timer (start them by hand if needed). Even with the flag, `src/lib/clientMail.ts`
> refuses marketing without `ConsentMarketing` and without `UNSUBSCRIBE_SECRET`.
> On 11 Nov, first contact became a posted letter or a Do-Not-Call-washed permission
> call, written to `ops/drafts/README.md` and checked with
> `npm run outreach:lint`. The description below is the legacy design.
>
> **The installer lead system** that replaces it lives in `pipeline/leadgen/`
> (`npm run leads`, `npm run leads:test`). See `docs/growth/PLAN.md` (last
> section, 10 Dec 2026) and `ops/icp.md`. It discovers through the official
> Places API, checks and grades each installer's own website, and prepares one
> first cold email per evidenced address. The owner copies each address by hand
> from the installer's own website and records it with `npm run leads -- contact
> add`; the system never collects addresses. The owner approves each email one
> at a time and sends it from the owner's mailbox; the system never sends.
> Posted letters and calls are optional.

The autonomous acquisition engine for the AEO business. Each run finds local
businesses in a suburb × trade, runs a real **mini-audit** of how AI assistants
answer their customers' questions (`aeo/`), stores a private report, drafts a
pitch from those findings, and sends capped, compliant outreach. Businesses with
no website also get a demo site (the original builder below), because a site is
part of their fix.

```
Prospect ─▶ (Build demo if no site) ─▶ Mini-audit ─▶ Report ─▶ Pitch ─▶ Outreach ─▶ CRM
 (Places)        (GLM + vision QA)       (aeo/)     (/report)  (cheap)   (guarded)
```

Simulated audits (no engine keys) are never pitched. The audit engine itself is
documented in `ops/skills/audit-method.md`.

Cheapest-first: all model work defaults to **open models via OpenRouter**
(~35× cheaper than frontier Claude and off the metered Claude pool). Frontier
Claude is opt-in.

## Run it

```bash
npm install            # installs tsx + deps
npm run pipeline       # offline demo: sample businesses + template builder

# real engine (set keys first):
npm run pipeline -- --region "Cronulla NSW" --category Plumber --limit 3
```

Built sites land in `pipeline/output/<slug>/index.html`; lead state in
`pipeline/.crm.json` (both gitignored).

## Engine modes (cheapest-first)

| Key set | Behaviour |
|---|---|
| _none_ | Fully offline: bundled sample prospects + high-quality **template** builder. Review/pitch use templates. Always produces real sites. |
| `OPENROUTER_API_KEY` | **Default.** Open-model build (GLM-4.6) + **vision QA** (Qwen-VL) + cheap-model pitch (DeepSeek). One key, ~35× cheaper, off the metered Claude pool. Model ids overridable via `OPENROUTER_MODEL_*`. |
| `ANTHROPIC_API_KEY` (no OpenRouter, or `USE_FRONTIER=1`) | **Frontier opt-in.** Claude build (Sonnet 4.6) + vision QA (Opus 4.8). For the rare high-stakes run. |
| `GOOGLE_PLACES_API_KEY` | Live **prospecting** — real businesses with no `websiteUri` in your region. |

Provider selection lives in `config.ts` (`PROVIDER`): OpenRouter wins by default
when its key is present; Anthropic is used only as the frontier fallback/opt-in.

## Cost controls (built in)

- **Cheapest-first routing** (`config.ts`): open models via OpenRouter by default;
  frontier Claude never fires unless you opt in. Per-task tiering within a run —
  cheap model for extraction/pitch, design model for the build, vision model only
  for QA.
- **Prompt caching** (frontier path): the design-system prompt and review rubric
  are sent as a cached system prefix, billing repeat builds at ~0.1× input.
- Every run prints a **live cost report** (USD + AUD), with an unknown-model
  `FALLBACK_RATE` so env overrides still report indicative cost.

## Files

| File | Role |
|---|---|
| `run.ts` | Orchestrator CLI + cost report |
| `prospector.ts` | Find no-website businesses (Google Places v1 / sample) + scoring |
| `gatherer.ts` | Normalise photos/details |
| `builder.ts` | Bespoke site via the build model (cached design system) or template |
| `deployer.ts` | Write site locally; seam for a live demo deploy (hosted mode serves demos from the site's `/demo/[id]` route) |
| `reviewer.ts` | Playwright desktop+mobile screenshots → vision-model QA |
| `pitcher.ts` | Personalised outreach email |
| `crm.ts` | Local-JSON CRM with dedupe + lapsed-lead detection |
| `config.ts` | Provider routing (OpenRouter-first), model ids, rates |
| `llm.ts` | OpenRouter + Anthropic wrapper: routing, caching, usage/cost tracking |

## Next steps to productionise

- Swap `deployer.ts` for a real per-demo deploy (e.g. Cloudflare Workers static assets) if hosted `/demo/[id]` stops being enough.
- Shared store: `CRM_BACKEND=d1` already points the pipeline at Cloudflare D1 through `src/lib/store.ts` (docs/hosting/d1-plan.md).
- (Frozen) Cold pitches by email and the scheduled 5-touch sequence are
  retired. Consented email follows the templates in `ops/drafts/README.md`:
  one email, then at most two follow-ups (day +3, day +8).
- Gate runs behind an active subscription (the `subscriptions` entitlement store).
