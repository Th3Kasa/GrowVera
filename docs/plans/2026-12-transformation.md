# GrowVera full transformation (from the competitor teardown)

Coordinator: the lead session. Workstreams: WS1 to WS6. Source: `docs/research/2026-12-competitor-website-teardown.md` (the teardown) and `docs/design/2026-12-brand-proposals/`.

## Owner decisions, 15 Dec 2026

| Decision | Answer |
|---|---|
| Scope | Copy and headlines, page structure, visual rebrand, trust assets, and high-quality SEO/AEO/GEO articles plus backlinks that bring clients naturally |
| Colour | Option B: keep the forest green, and add amber `#FFB020` with dark ink text for CTAs only. Never put white text on amber (1.83:1). |
| H1s | The owner waives the more-than-50% H1 drift rule for this transformation. Keep each page's main keyword in its H1. The coordinator updates the drift baseline after deploy and logs the change as intended. |
| Process | Swarm build plus design-loop critics: a builder and three fresh critics per piece, repeated until all three pass |

## Hard rules (unchanged; every PR is checked against them)

- `AGENTS.md`, `src/lib/claims.ts` (run `npm run seo:check`) and `docs/research/claude-seo/strategy.md`. Strategy still applies apart from the H1 waiver above.
- **No invented proof.** No testimonials, client counts, logos, ratings, toasts, timers, popups, scarcity, guarantees or ranking promises. GrowVera has no clients yet.
- **No named competitor on the site.** We borrow how the reference pages work, never their words, look, images or names. Screenshots of third-party sites stay out of the repo: keep them in your scratchpad.
- **Phone:** the only public number is `SITE.phone` (02 8776 6399). Never print a street address.
- **Prices:** never hard-code a price. Use the constants in `src/lib/plans.ts` and `src/lib/tiers.ts`.
  - Never Miss a Job: 3-month minimum.
  - Pipeline and Custom: month to month.
  - Past-customer messages go to express consent only.
- **No templated city or suburb pages.** No named comparison pages for 90 days.
- **Copy:** Australian English, Flesch over 60, you-led, no em dashes, no AI filler. Use "Get my free Scorecard" as the only Scorecard CTA label.
- **PRs:** every PR is a draft, branched from the latest `origin/main`, and touches only the files you own. Never push to `main`. Deploys only through `deploy-worker.yml`. Only the owner merges.
- **Outreach:** no outreach, LinkedIn post or email is sent by any workstream. Drafts only, and the owner approves the exact text.
- **Legal goes through the owner first (owner rule, 15 Dec 2026).** No workstream changes, or commits a change to, `/terms`, `/privacy`, `/disclaimer`, `LegalDocument.tsx`, `LegalIdentity.tsx`, or any wording about terms, refunds, guarantees, consent, privacy, data or liability, on any page, until the owner has approved the exact text. Instead:
  - write the proposed wording, as before-and-after text, to `docs/design/transformation/legal-proposals/<ws>.md`;
  - message the coordinator, who puts it in front of the owner;
  - build only after the owner's written yes.
  This also covers legal-adjacent copy on marketing pages (for example "cancel any time", "no lock-in", "you own your site", "no guarantee").

## Design-loop procedure (per piece)

1. **Preflight.** Open the bar page (read-only; respect robots.txt; never submit forms) and screenshot it at 390 and 1280 into your scratchpad. Confirm you can render ours: run `npx next dev --webpack -p <port>` and use Playwright, launched from a folder outside the repo. If either side can't be rendered, say which critic goes blind.
2. **Teardown.** Write 5 to 7 checkable mechanisms (not adjectives) to `docs/design/transformation/bars/<piece>.md`. For example: "H1 is at least 3x body size", "one accent colour, used at most twice per screen", "first CTA visible within 844px on iPhone 13", "every number carries a dated source line".
3. **STOP** and report the bar file to the coordinator. Do not build until the coordinator relays the owner's go.
4. **Loop** (after go). A builder makes the change. Then three critics with fresh context (separate subagents that never see the builder's reasoning) judge **rendered screenshots only, never code**:
   - **Brief critic:** does the page do its job for an AU solar, battery or HVAC installer who has never heard of us? Is every claim true and allowed?
   - **System critic:** does it follow `docs/design/transformation/design-system.md` (tokens, type scale, one accent, spacing)?
   - **Craft critic:** shown ours and the bar side by side with the labels stripped, which is better? It names the single biggest gap.

   Verdicts are binary pass or fail. All three must pass. Any fail goes back to the builder with the biggest gap named. There is no fixed round count. Report the round count with each update.
5. Run the checks (`npm run typecheck`, `npm run seo:check`, and anything else your files touch), then open a draft PR and subscribe to it.

## Phases

- **Phase 0 (coordinator, first):** write `design-system.md` (tokens, amber CTA, display type at 58 to 70px with negative tracking, 17 to 18px body), the logo through its own design loop (from the three concepts), and the global CTA and button styles. This lands first, because every page builds on it.
- **Phase A (all workstreams, now):** preflight and teardown for your pieces, then stop.
- **Phase B (after the owner's go):** the loops run in parallel, one draft PR per workstream. The coordinator integrates, runs the full suite and opens a final check.

## Workstream assignments (own only these files)

| WS | Pieces | Bar (proposed; the owner may swap) | Files you own |
|---|---|---|---|
| Coordinator | Phase 0 and the home page | Alviad solar-marketing page (call button beside booking in the hero, the case against shared leads, you-led) | `src/app/globals.css`, `src/components/Logo.tsx`, `src/components/home/*`, `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/MobileActionBar.tsx`, `docs/design/transformation/design-system.md` |
| WS1 (website trust and SEO) | /solar-and-battery and /hvac | Uprise Sydney SEO page (Flesch 72, measured facts, honest "no guarantee", real local facts) | `src/lib/landing/*`, `src/components/landing/*`, `src/app/solar-and-battery/*`, `src/app/hvac/*` |
| WS2 (offer and pricing) | /pricing and /audit | Solar BPO pricing page (full worked price example with a quiet month, handover boundary, very fast) | `src/app/pricing/*`, `src/components/PlanCards.tsx`, `src/app/audit/*`, `src/components/ScorecardForm.tsx`; `src/lib/plans.ts` for copy only, no price changes |
| WS3 (legal) | Legal pages as a terms hub (proposal first: the owner approves the exact text before any build), plus a claims and legal review of every other workstream's PR (findings go to the coordinator, who brings them to the owner) | TradieMate .au terms hub, for structure only. Do NOT copy its vendor-favourable terms. | `src/components/LegalDocument.tsx`, `src/components/LegalIdentity.tsx`, `src/app/privacy/*`, `src/app/terms/*`, `src/app/disclaimer/*`. No clause meaning changes: lawyer review stays deferred until 7 clients. |
| WS4 (outbound) | Backlink plan and linkable assets | StudioHawk's published entity and "summarise with AI" approach, plus Solar BPO's honest comparison pieces | `docs/growth/2026-12-backlink-plan.md` and `docs/growth/outreach-drafts/` (drafts only, never sent), plus `public/` assets only if they are linkable data. Earned links only: AU trade press, supplier and partner pages, journalist-request sites (SourceBottle, Qwoted). No bought links, link schemes or automation. |
| WS5 (inbound content) | 3 to 4 cornerstone articles that people close to buying search for (for example: what installer marketing costs in AU; the 2027 battery rebate step-down checklist for installers; HVAC enquiries by season). Fold or improve the weakest existing guides instead of adding volume. | StudioHawk's SEO pricing article (it earns "how much does X cost" searches) | `src/app/research/*`, the new article routes, the six existing guide folders, `src/app/sitemap.ts`, `public/llms.txt` |
| WS6 (client delivery) | /about, /how-we-check, /book, plus trust-asset slots (founder video and real job photos) and a shot list for the owner | TradieMate .au About page (real people, an upside and a downside) | `src/app/about/*`, `src/app/how-we-check/*`, `src/components/howWeCheck/*`, `src/app/book/*`, `src/components/book/*`, `src/components/FounderNote.tsx`, `docs/design/transformation/shot-list.md` |

Content cap: `strategy.md` allows five guides plus the study in 90 days, and the site already has six guides. WS5 delivers at most four new articles and consolidates the rest. The owner asked for articles, and quality wins over volume.

## Reporting

Each workstream messages the coordinator session when:
- Phase A is done, with the bar file path and anything blind;
- each PR opens;
- anything blocks.

Keep reports under 250 words.
