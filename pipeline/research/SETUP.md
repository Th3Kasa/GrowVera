# GrowVera setup runbook (AEO business, Grokbot-run)

Everything the self-running business needs. Most of it is config. The bot setup
itself is in `ops/README.md`.

## 1. Airtable schema (one base)

Field names must match exactly (case-sensitive). Single-line text unless noted.
`typecast` is on, so single-select options are created on first write. **Fields
must exist before the first write**, so add them all now.

### `Leads` (the CRM; inbound, outbound and clients all live here)
- Identity: `LeadId`, `Business`, `Name`, `Category` (trade), `Region` (suburb), `Address`, `Phone`, `Email`, `Website`
- Pipeline: `Status` (single select, see lifecycle below), `Source` (single select), `Score` (number), `Signal` (long text), `Notes` (long text), `UpdatedAt`, `Touches` (number)
- Outreach: `Pitch` (long text), `OfferUrl`, `Channel` (single select), `Variant`, `SentAt`, `RepliedAt`, `BookedAt`, `LastEmailAt`
- Prospect demo sites: `DemoUrl`, `DemoSlug`, `DemoHtml` (long text), `Rating` (number), `ReviewsCount` (number)
- Audit: `AuditData` (long text, gzip JSON), `ReportKey`, `ReportUrl`, `AuditTier`, `AuditAt`, `AuditCostUsd` (number), `AeoScore` (number), `ShareOfAnswer` (number), `CurrentShare` (number), `LastMeasuredAt`
- Guarantee: `PromptSet` (long text), `BaselineShare` (number), `SprintStartedAt`, `GuaranteeDueAt`, `GuaranteeOutcome`
- Payments: `AuditPaymentIntent`, `AuditPaid` (number), `SprintPaymentIntent`, `SprintPaid` (number), `RetainerSubscription`, `StripeCustomer`

**Lifecycle (`Status`).** Outbound: found → gathered → built → ready → pitched → replied / lapsed / suppressed.
Clients: `New` → `mini_requested` → `mini_sent` → `audit_paid` → `audit_delivered` → `sprint_proposed` → `sprint_active` → `sprint_complete` → `retainer`, or `refunded` / `churned`.
`audit_paid`, `sprint_active` and `retainer` are set **only** by the Stripe webhook (or by the founding-free-audit tool). Bots can't set them.

### `Messages` (every email to a client or prospect)
`To`, `LeadId`, `Subject`, `Body` (long text), `Kind` (single select: transactional, reply, marketing), `Sender`, `SentAt` (date/time, ISO)

### `AgentLog` (every agent API call)
`At` (date/time, ISO), `Role`, `Tool`, `Args` (long text), `Status` (number), `Ok` (checkbox), `Result` (long text)

### `Tasks` (Fix Sprint checklists, created on purchase)
`LeadId`, `Business`, `Title`, `Detail` (long text), `Priority` (single select P1–P3), `Owner`, `Status` (single select: todo, doing, done, blocked), `DueAt`, `Log` (long text)

### Existing tables (unchanged)
`Outreach`, `Experiments`, `Suppression` (`Email`), `Settings` (`Key`, `Value`).
Settings keys used: `outreach_enabled`, `agents_enabled`, `target_index`, `founding_free_audits_used`, `last_alert_*`.

## 2. Stripe

1. Set `STRIPE_SECRET_KEY` (Vercel + GitHub secret, for refunds). Prices are built inline from `lib/tiers.ts`.
2. Webhook → `https://growvera.com.au/api/stripe-webhook`, events: `checkout.session.completed`, `charge.refunded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Founding offer: create a 100%-off coupon + promotion code limited to 10 redemptions (e.g. `FIRST10`). The Acquisition bot posts it.
4. Enable the customer portal (used by `/api/billing-portal` for retainer cancellation).

## 3. Answer engines

For each engine you want: an API key (GitHub **secret**) and a model id that
supports web search (GitHub **variable**, so it can change without code):
`OPENAI_API_KEY`/`OPENAI_SEARCH_MODEL`, `XAI_API_KEY`/`XAI_SEARCH_MODEL`,
`PERPLEXITY_API_KEY`/`PERPLEXITY_MODEL`, `GEMINI_API_KEY`/`GEMINI_MODEL`.
Mini checks use up to 2 engines; full audits use all configured. With none set,
audits run on a simulated engine and are **never** emailed or pitched.

First live test (local, nothing stored or sent):

```bash
npm run aeo -- --name "Some Real Plumber" --suburb "Cronulla NSW" --trade Plumber --website example.com.au --tier mini
```

Check `pipeline/output/reports/*.html`. If an engine errors, its API shape has
changed. Fix the adapter in `pipeline/aeo/engines.ts`.

## 4. Env vars

See `.env.example` for the full list. Where each one goes:
- **Vercel**: Airtable, Stripe, Zoho, `ADMIN_PASSWORD`, `GITHUB_DISPATCH_TOKEN`, `GITHUB_REPO`, `AGENT_TOKEN_*`, `AGENTS_ENABLED`, `NEXT_PUBLIC_SITE_URL`.
- **GitHub Actions secrets**: Airtable, `OPENROUTER_API_KEY`, `GOOGLE_PLACES_API_KEY`, engine keys, `STRIPE_SECRET_KEY`, `ZOHO_SMTP_PASS`, `NOTIFY_TO`, `OUTREACH_ENABLED`, `DAILY_OUTREACH_CAP`.
- **GitHub Actions variables**: engine `*_MODEL` ids, `AEO_DAILY_BUDGET_USD`, `GUARANTEE_AUTO_REFUND`, `AGENT_PERSONA_NAME`.

## 5. The self-running schedule (all GitHub Actions)

| Workflow | When | Does |
|---|---|---|
| `deliver.yml` | on dispatch + every 15 min | runs queued free checks and paid audits, emails reports |
| `lead-engine.yml` | every 6 h | prospects a suburb × trade, mini-audits each, drafts pitches, guarded outreach |
| `remeasure.yml` | daily 07:17 AEST | re-measures sprint/retainer clients, settles the guarantee |
| `optimizer.yml` | weekly | pauses losing outreach variants |
| `ci.yml` | every PR | typecheck + AEO smoke test + build; auto-merge requires it |

## 6. Safety

- Outreach is OFF until `outreach_enabled` is true. It goes only to real business emails, includes a compliance footer and opt-out, skips the `Suppression` list, and stays under the daily cap (Spam Act 2003).
- One guarded sender (`lib/clientMail.ts`) for every client email: suppression check, 30-minute throttle, 6 per recipient per day, logged to `Messages`.
- Audit spend is capped at `AEO_DAILY_BUDGET_USD` per rolling 24 h.
- Kill switches: `outreach_enabled` and `agents_enabled` in Settings (dashboard + CEO bot), or the env fallbacks.
