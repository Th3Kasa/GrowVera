# GrowVera

Agents start at AGENTS.md.

Enquiry leaks for Australian solar, battery and ducted-HVAC installers. A free
Scorecard shows what a homeowner sees before they reply to a quote: the
website's enquiry path on a phone, Google reviews next to nearby installers,
and, as one bonus check, what AI assistants say. Paid plans fix what it finds.
No outcome is promised. The business is run by a team of Grokbot agents,
supervised by its founder.

| Where | What |
|---|---|
| `src/lib/tiers.ts` | Offers, prices, the paid-audit switch (single source of truth) |
| `pipeline/aeo/` | The audit engine: prompts → engines → analysis → score → fixes → report |
| `pipeline/run.ts` | Acquisition loop: prospect → mini-audit → pitch → guarded outreach |
| `src/app/api/stripe-webhook` | Payment → CRM stage → welcome email → delivery |
| `src/app/report/[id]` | Client report (link = password) |
| `src/app/api/agent/[tool]` + `src/lib/agentTools.ts` | Tool API the bots call, with guardrails in code |
| `ops/` | Operating manual: bot charters, skills, routines |
| `pipeline/research/SETUP.md` | Setup runbook (Airtable, Stripe, engines, secrets) |
| `docs/STACK.md` | Tools in use, held for later and excluded, plus the Payment Links setup |

```bash
npm run aeo:smoke                       # offline engine test (CI runs this)
npm run aeo -- --name "Biz" --suburb "Cronulla NSW" --trade Plumber --simulate
npm run aeo:deliver                     # deliver queued audits (deliver.yml)
npm run pipeline -- --region "Penrith NSW" --category Plumber --limit 3
```
