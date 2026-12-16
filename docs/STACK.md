# Stack

What GrowVera runs on, what is held for later, and what is excluded. This page
is the decision record. The charters and routines live in `ops/`.

## Core, in use now

| Tool | Role |
|---|---|
| `th3kasa/growvera` | The site, gates, calculator, Stripe webhook and Scorecard engine (this repo) |
| `msitarzewski/agency-agents` | Local PC personas for the agent team |
| `blader/humanizer` | Editorial gate on all customer-facing copy |
| `tashfeenahmed/freellmapi` | Self-hosted on the OVH VPS (Sydney), pinned by digest; API at `llm.growvera.com.au` (`/v1` only), dashboard over Tailscale only (`ops/vps/freellmapi/`). Used only for tasks with no client or prospect data; anything touching such data starts at Claude Haiku 5.5 (Basem, 12 Dec 2026; `docs/ops/model-routing.md`). Free-tier terms are checked per provider before use |
| Airtable | CRM (the `Leads` table) |
| Zoho | Email |
| Cal.com | Scheduling |
| Stripe Payment Links | Billing |

## Router overlap

`pipeline/llm.ts` already routes through OpenRouter. Client work stays on paid keys.

## Phase 2, held

Each tool has its own condition. There is no global revenue trigger.

| Tool | Adopt when |
|---|---|
| Activepieces | GitHub Actions and Airtable both hit their limits |
| Postiz | GrowVera manages recurring client social posts and Google Business Profile posts |
| Chatwoot | The first Multi-Crew Pipeline client signs |
| Listmonk | The first quote-reactivation campaign is ready to send |
| Umami | Client ROI reports need conversion data |
| Twenty | Airtable is replaced |
| Documenso | Airtable or the written scope emails are replaced |

## Excluded

| Tool | Reason |
|---|---|
| gosom/google-maps-scraper | The 11 Nov and 18 Nov 2026 outreach decisions. Spam Act 2003 rules on address harvesting. Google's terms on Maps scraping |
| crawl4ai | As above: the outreach decisions, Spam Act 2003 and the scraping terms |
| Quickly | As above: the outreach decisions, Spam Act 2003 and the scraping terms |

## Payment Links setup (founder action)

1. Create three Payment Links in Stripe, one per package: Booked, Booked Plus and Booked Ultra.
2. Set the link metadata `plan` to `booked`, `booked_plus` or `booked_ultra`.
3. Also set `subscription_data.metadata` `plan` to the same value. Stripe copies link metadata only to the checkout session, so the subscription needs its own copy.
4. The webhook maps `booked`, `booked_plus` and `booked_ultra` to `retainer`. Anything else, including a link with no `plan`, is recorded as `paid_unmatched` and the founder is alerted.
5. Links made before 16 Dec 2026 still work: `overhaul` maps to `overhaul_paid`, and `capture` and `pipeline` map to `retainer`. Their old names are in `LEGACY_PLAN_NAMES` in `src/lib/plans.ts`, for renewal emails.
6. `overhaul_paid` stays an option on the Airtable `Status` field, for those old links.

## Scope of this change

This PR contains no infrastructure or Compose files. No Dockerfile, docker-compose, CI or workflow changes, and no new dependencies.
