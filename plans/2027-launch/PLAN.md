# Plan: GrowVera end-to-end system for the 12 January 2027 launch

Written 12 Dec 2026 by the coordinating session from Basem's growth report of 13 Dec 2026 (kept private, not in this public repo; each workstream brief carries the parts it needs). The report is the source of truth for strategy. This plan turns it into six workstreams, each run by one nested Opus 5.5 session that researches first (last30days skill), then builds with Haiku 5.5 `builder` agents (`.claude/agents/builder.md`) graded by fresh `checker` agents.

## Decisions (Basem, 12 Dec 2026, on top of the report's "Decisions already made")

| Topic | Decision | Replaces |
|---|---|---|
| Outbound engine | **Keep the TypeScript engine in `pipeline/leadgen/`** (collect, evidence, suppression, drafting, autosend). Swap only the sending layer to **Instantly Growth + 10 InboxKit Google inboxes on 4 lookalike domains** for warm-up and rotation. n8n only if a step can't live in the repo (reply routing is the likely one). | Report's n8n + Apify + Google Sheet rebuild |
| Address collection | `pipeline/leadgen/collect.ts` stays the collector. It already meets the report's Apify rules (own site only, home/contact/about/quote pages, refusal scan, URL + date + snapshot). Apify is not added unless the session finds a gap the collector can't close. | Apify actor |
| CRM | **Cloudflare D1** is the system of record (`CRM_BACKEND=d1`, `ContactEvidence` table exists). Add a weekly CSV export Basem can open as a Sheet. Flipping production to D1 stays owner-gated. | Google Sheet, then Twenty |
| VPS | The coordinating session connects over SSH with a dedicated key once Basem supplies host, user and port. Workstream 6 writes pinned compose files and runbooks in `ops/vps/`; the coordinator deploys them. | "owner deploys" |
| Scope | All six workstreams start now. | — |
| Build agents | Haiku 5.5 `builder` agents in Claude Code. freellmapi (Gemini 3.8 Flash pinned, Kimi fallback) is the **production drafting worker** inside the pipeline, not a build agent. | — |
| Merging | Every PR is a draft. Only Basem merges (`AGENTS.md`). | — |

## Conflicts the sessions must not reintroduce

- **Mail for growvera.com.au is Zoho** (help@, admin@). The report says "stays on its own Google Workspace"; read that as "stays on its own provider, never used for cold sends". Zoho's usage policy bans automated/marketing email, so cold sends never touch Zoho.
- **No cold calling, human or AI.** Letter, call-card and Do Not Call code stays gated behind `LEADGEN_OPT_IN` and is removed from public copy and playbooks.
- **`AGENTS.md` hard rule "the owner copies each address by hand ... the system never sends" is stale.** Automatic collection and sending were decided on 10-11 Dec 2026 (`docs/growth/PLAN.md`, last sections) and confirmed by the report. Workstream 4 rewrites that rule to match the report: automatic collection from the business's own site with evidence, automatic sending after Basem approves the first 3 emails, kill switch, fail closed.
- **Positioning.** `AGENTS.md`/README still say "AEO for local businesses". The offer is now enquiry leaks for solar, battery and HVAC installers, with the AI check as one line. Workstream 1 updates the README and AGENTS.md intro.
- **Report dates.** The report is dated 13 Dec 2026 (AEST). Facts in it are from 13 Nov to 13 Dec 2026. Each session re-checks the facts it builds on with last30days and records the check date.

## Workstreams and file ownership

A session edits only the files it owns. To change another session's file, write the change into its PR body under "Needs from WS<n>" and stop. Shared append-only files are marked.

| WS | Name | Owns |
|---|---|---|
| 1 | Website trust, SEO and defects | `src/app/{page.tsx,layout.tsx,sitemap.ts,robots.ts,not-found.tsx,how-we-check,seo-vs-ai-search,hvac,solar-and-battery,book}`, `src/components/{Footer,Navbar,FounderNote,StatFigure,ScrollReveal,HowWeHelp}.tsx`, `src/components/{home,landing,howWeCheck,visuals,proof,motion,book}/`, `src/lib/{site.ts,samplePreview.ts,landing/}`, `src/content/proof.ts`, `public/llms.txt`, `scripts/{seo-check.ts,landing-check.ts,seo-html-check.mjs,link-check.mjs,how-we-check-check.ts}`, `README.md`, the `AGENTS.md` intro paragraph |
| 2 | Offer, pricing and Scorecard v2 | `src/lib/{tiers.ts,plans.ts,qualify.ts,freeCheck.ts,sampleCheck.ts,stakes.ts,intake.ts,claims.ts}`, `src/components/{ScorecardForm,PlanCards,StakeEstimator}.tsx`, `src/app/{pricing,audit,buy}`, `src/app/api/{lead,checkout,cal-webhook}`, `pipeline/aeo/`, `scripts/{pricing-check.ts,claims-check.ts,lead-test.ts,stakes-test.ts,lead-form-check.mjs,payments-test.ts}` |
| 3 | Legal and compliance | `src/app/{privacy,terms,disclaimer,unsubscribe}`, `src/components/{LegalDocument,LegalIdentity}.tsx`, `src/lib/{legalParty.ts,consent.ts}`, `src/app/api/stripe-webhook` (renewal reminder only), `docs/legal/` (new), `docs/growth/law-check.md`, `docs/data-deletion.md` |
| 4 | Outbound lead engine | `pipeline/leadgen/` (except `study.ts`), `pipeline/*.ts`, `.github/workflows/{outreach.yml,lead-engine.yml}`, `src/lib/{outreachLint.ts,sender.ts,unsubscribe.ts,envSpec.ts}`, `src/app/admin/`, `src/app/api/{unsubscribe,admin}`, `ops/{icp.md,drafts/,agents/acquisition.md,skills/acquisition-playbook.md}`, `docs/growth/{first-batch.md,PLAN.md}`, `migrations/0004_*`–`0009_*`, `AGENTS.md` hard rules |
| 5 | Inbound content, data study, LinkedIn, partners | new routes `src/app/{leads-going-cold,shared-vs-exclusive-solar-leads,battery-rebate-2027-installers,google-reviews-for-installers,missed-calls,research}`, `src/content/studies/`, `pipeline/leadgen/study.ts`, `ops/{linkedin,partners,seo}/`, `docs/growth/content-calendar.md`. **Append-only:** new route entries in the sitemap list in `src/lib/site.ts` |
| 6 | Client delivery, VPS and model routing ops | `ops/{delivery,onboarding,vps,skills/delivery-design.md,skills/escalation.md}`, `docs/ops/` (new), `migrations/0010_*`–`0012_*` |

## Order and dependencies

```
WS3 privacy rewrite  <- needs WS4's final stack list (WS4 posts it in its PR by day 3)
WS1 page copy        <- uses WS2's plan names/work lists (WS2 posts them in its PR by day 3)
WS5 guides           <- link to WS1 pages; may start immediately
WS6 delivery packs   <- derive from the plan additions already decided in the report
```

Until a dependency lands, build against the report's decisions and leave a `TODO(WS<n>)` marker that the checker treats as a pass only if listed in the PR body.

## Rules for every workstream

1. **Research first, with last30days.** Run `/last30days` on each research question in your brief (local engine; the GrowVera environment has it set up, see `plans/2027-launch/README.md`). Write findings to `docs/research/2026-12-<ws>-<topic>.md` with the date, sources and what changed since the report. If a finding contradicts the report, the finding wins for facts; flag strategy changes for Basem in the PR body instead of acting on them.
2. **Plan, then build.** Write `plans/2027-launch/ws<n>-steps.md`: steps with Files and "Done when". Each step goes to one Haiku `builder` agent; a fresh `checker` grades it. Max 3 builders in parallel, never on the same file.
3. **Copy** for any page or email goes through the `growvera-copy` skill (cold-email or copywriting skill, then humanizer, then the Spam Act and proof checks), and every public sentence passes `src/lib/claims.ts`.
4. **No invented proof.** No testimonials, client logos, case studies, review counts or numbers that don't exist. Slots for founding-client proof stay hidden until real data is in `src/content/proof.ts`.
5. **CI stays green.** Before each push, run every script in `.github/workflows/ci.yml` (typecheck, the `*:test` scripts, `seo:check`, `env:check`, `next build`, `seo-html-check`, `link-check`, `npx vite build`, `lead-form-check`).
6. **Git.** Branch `claude/ws<n>-<slug>` from `claude/wizardly-hopper-r3x0xr`. Merge commits only, no rebase or force-push. Open a draft PR to `main`. Never merge, approve or add the `automerge` label.
7. **Owner-gated** (list in `AGENTS.md`): DNS, Worker secrets, real sends, deploys, the D1 switch, buying domains or inboxes, signing up to paid tools. Write the exact steps in the PR body under "Basem to do".
8. **Chrome tasks** (LinkedIn, Google Business Profile, Zoho admin) can't run from a cloud session. Write them as numbered steps in `docs/handoffs/chrome-tasks.md` (append-only; one section per WS) for a local Claude in Chrome session on Basem's Brave browser (his Google account for Business Profile and LinkedIn; admin@growvera.com.au for Zoho).
9. **Report back** when done: PR link, what shipped, what's left, every "Basem to do" item.

## Owner checklist (collected; each WS adds to its PR)

- Merge the five base PRs Th3Kasa/GrowVera#55, #52, #53, #51, #54 (conflicts with the `src/` move are fixed on this branch), then this plan PR.
- VPS: host, SSH user, port; add the coordinator's public key to that user's `~/.ssh/authorized_keys`.
- Buy 4 lookalike domains, 10 InboxKit inboxes, Instantly Growth; start warm-up by 23 Dec.
- Apply for Google Business Profile API access (for OpenGMB). Register the free ABN Lookup GUID. Supply `GOOGLE_PLACES_API_KEY`.
- Legal check: deferred until 7 monthly clients (owner decision 13 Dec 2026). Use WS3's pack in `docs/legal/` when the trigger is met.
- Line up 3-5 founding clients at A$495.
- Basem's photo, three-line bio and LinkedIn URL for the site.
