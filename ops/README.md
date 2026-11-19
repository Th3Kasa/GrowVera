# GrowVera operating manual: the Grokbot team

GrowVera sells **AI search visibility (AEO)** to Australian local businesses
(see `lib/tiers.ts` for the offer ladder) and is run by a team of Grokbot bots
supervised by the founder. This folder is the single source of truth for how
the bots work. Everything in it is versioned. A bot changes it only through
`repo.propose` (a PR that merges only if CI passes).

> Grokbot features used below (bots, @mentions, connectors, routines, skills,
> head bots with sub-bots, cloud agents) are as described in Grokbot's own demo
> videos. If a feature works differently in your build, keep the intent and
> adapt the mechanics.

## The split: judgment in Grokbot, reliability in code

| Must happen every time (code: never forgotten, never skipped) | Judgment (Grokbot bots) |
|---|---|
| Payment → CRM stage → welcome email → delivery, and a founder alert for any payment it cannot match (`/api/stripe-webhook`) | Replying to clients, handling objections |
| Running and emailing every queued audit (`deliver.yml`, every 15 min) | Reviewing report quality, improving the audit SOP |
| Prospect → mini-audit → draft (`lead-engine.yml`, by hand or agent API; its cold-email step is frozen). Every letter, call card and consented email passes `npm run outreach:lint` (`ops/drafts/README.md`); marketing email gets a signed unsubscribe link (`lib/clientMail.ts`) | Pricing and offer experiments (PRs to `lib/tiers.ts`), which suburbs/trades to target, what to post on X |
| Email throttle, suppression, refund ceiling, kill switch (`lib/agentTools.ts`) | Content and research |

**Hard rule for every bot:** anything that touches a client, money, or
production goes through the GrowVera agent API (`/api/agent/<tool>`). Never
email a client from a native Gmail/Zoho connector, never refund from a native
Stripe connector, never push to `main`. The API is where the guardrails live.
Native connectors are for *reading and research*.

## Org chart

```
                 Founder (you): talks to CEO, approves nothing by default
                         │
                    @ceo (head bot)
   ┌───────┬───────────┬─┴──────────┬──────────┬─────────┬──────┬────────┐
@aeo_expert @acquisition @client_relations @delivery @website @sop @writing

Outside Grokbot: @seo_geo_expert (a Claude Code agent the founder opens per client)
```

The CEO is the single point of contact, as in the "engineering head with eight
sub-bots" pattern. You talk to `@ceo`. It delegates by @mentioning the sub-bot
that owns the work. Sub-bots talk to each other directly for handoffs, and
escalate to `@ceo` (never straight to the founder) unless a rule in
`skills/escalation.md` says otherwise.

| Bot | Charter | Owns | Agent API tools |
|---|---|---|---|
| `@ceo` | `agents/ceo.md` | strategy, pricing, conflicts, daily brief | everything read-only, `settings.*`, `audit.queue`, `refund.issue`, `leadengine.run`, `repo.propose` (ops/, tiers) |
| `@aeo_expert` | `agents/aeo_expert.md` | audit method, prompt sets, report quality | read, `audit.queue`, `repo.propose` (ops/skills, ops/knowledge, prompts.ts) |
| `@acquisition` | `agents/acquisition.md` | X posts, targets, outreach variants | read, `leadengine.run`, `repo.propose` (targets, pitcher, research) |
| `@client_relations` | `agents/client_relations.md` | **the only bot that emails clients**; CRM stages | read, `email.send`, `crm.update`, `audit.queue` (mini), `refund.issue` |
| `@delivery` | `agents/delivery.md` | paid-audit QA | read, `audit.queue`, `crm.update` |
| `@website` | `agents/website.md` | growvera.com.au | read, `repo.propose` (app/, components/, public/) + cloud coding agents |
| `@sop` | `agents/sop.md` | this folder | read, `log.read`, `repo.propose` (ops/) |
| `@writing` | `agents/writing.md` | founder voice on all public copy | read, `repo.propose` (ops/skills/writing) |
| `@seo_geo_expert` | `agents/seo_geo_expert.md` | client SEO/AEO/GEO diagnosis, fix plans and in-scope drafts; knowledge base in `knowledge/seo-geo/` | none (runs in Claude Code, not Grokbot; hands client text to `@client_relations`) |

## Setup, in order (about 2 hours)

1. **Deploy the code side first.** Follow `pipeline/research/SETUP.md` (Airtable tables, Stripe webhook, engine keys, GitHub secrets). Then run one live mini-audit locally and look at the report.
2. **Create agent tokens.** One per bot: `openssl rand -base64 32`. Put them in Vercel as `AGENT_TOKEN_<ROLE>`.
3. **Create the bots** in Grokbot, in this order: `ceo`, `client_relations`, `delivery`, `aeo_expert`, `acquisition`, `sop`, `writing`, `website`. For each one:
   - name it exactly as above, and pin `ceo`, `client_relations` and `delivery`
   - paste the **Boot prompt** from its charter as the first message
   - add its **Connectors** (charter lists them)
   - add the GrowVera agent API as a custom tool: import `https://growvera.com.au/agent-openapi.json` with header `Authorization: Bearer <that bot's token>`. If your Grokbot build has no OpenAPI import, give the bot the spec URL and token and tell it to call the endpoints over HTTP.
   - create its **Skills** by pasting each linked file from `skills/` and saying "create a skill from this".
   - create its **Routines** (charter lists them with schedules).
4. **Writing skill from your own email.** Tell `@writing`: "Go through my last 120 sent emails and create a skill to write like me. Save it, then send me the summary." Then commit it via `repo.propose` to `ops/skills/writing/founder-voice.md`.
5. **Special APIs** (optional, both used in the demo): give `@aeo_expert` and `@acquisition` DataForSEO (SEO/AEO data) and Virlo (viral-content research) as connectors or API tools.
6. **Cloud coding agents.** `@website` delegates code to a cloud coding agent (for example a Cursor cloud agent running a strong coding model). The agent opens a PR; `ci.yml` must pass before `auto-merge.yml` merges it.
7. **Smoke test with real tools.** Ask `@ceo`: "Run a free check on <a business you know> and walk me through what each bot did." Then check the `AgentLog` and `Messages` tables.
8. **Go live.** Have `@acquisition` post the founding-offer X post (`skills/acquisition-playbook.md`). Outbound is letters and permission calls drafted to `ops/drafts/README.md`, not the frozen cold-email engine: `outreach_enabled` alone sends nothing.

## The SEO/AEO/GEO expert (Claude Code)

When a lead or client needs expert work, open Claude Code in this repo and ask it to use the `seo-geo-expert` agent, for example: "Use the seo-geo-expert agent: full audit client Acme Plumbing, Cronulla NSW, acmeplumbing.com.au, Shopify no." The agent runs on Opus, reads its charter (`agents/seo_geo_expert.md`) and the knowledge base (`knowledge/seo-geo/`), and writes its working files to `engagements/<client-slug>/`, which git ignores. It drafts; it never contacts clients.

## Routines at a glance

| Bot | Routine | Schedule (AEST) |
|---|---|---|
| ceo | Morning brief to founder (`skills/ceo-daily-brief.md`) | daily 07:30 |
| ceo | Weekly review: pricing, funnel, conflicts | Mon 08:00 |
| client_relations | Inbox + X DMs/replies: answer, update CRM | every 5 min, 06:00–22:00 |
| client_relations | Follow up `audit_delivered`: answer questions about the report (no upsell) | daily 10:00 |
| delivery | Paid-audit QA: open each new full report, flag issues | hourly |
| aeo_expert | Method review: failed answers, engine changes, SOP updates | Wed 09:00 |
| acquisition | X content: 1 post/day from real audit insights | daily 11:00 |
| acquisition | Target planning: next suburbs × trades | Sun 18:00 |
| sop | Sweep every bot for uncaptured processes | daily 17:00 |

## Templates

Grokbot can share bot templates. Once the team works, export each bot as a
template and commit its link next to its charter, so the whole company can be
recreated from this folder.
