# WS2 research: job-software APIs for quote follow-up and review triggers

**Date checked:** 12 Dec 2026
**Question (WS2 Q5):** Can ServiceM8, Tradify, Simpro and AroFlo each drive our monthly-plan quote follow-ups and Google review requests from the client's own job software? For each, we checked API access and plan tier, webhooks, auth model, native features, AUD pricing and recent price changes, and Zapier/Make.
**Feeds:** `plans/2027-launch/ws2-offer-scorecard.md` (row "Follow-up and review triggers from the client's job software") and `plans/2027-launch/ws6-delivery-ops.md` item 4.

## Method

1. Ran the `last30days` engine (v4.10.0, local, planned run, window 12 Nov to 12 Dec 2026) across Reddit, YouTube, TikTok, HN and GitHub. Reddit site search was blocked from this network, so coverage was partial. Community evidence was thin and mostly off-topic. The only relevant items were a merged open-source ServiceM8 API plugin ([corsairdev/corsair#2318](https://github.com/corsairdev/corsair/pull/2318), 15 Nov 2026), which follows the public ServiceM8 API reference, and a YouTube video about building ServiceM8 add-ons with an AI connector ([David List, 12 Nov 2026](https://www.youtube.com/watch?v=cwk6SQ-TGuc)). No installer threads about price changes turned up for any of the four vendors.
2. Read the vendor developer docs, help centres and pricing pages directly. We fetched ServiceM8 and Tradify pages and AroFlo's pricing page. Simpro's developer site, API forum and pricing page returned HTTP 403 to automated fetches, so Simpro facts come from search snippets of its own domains plus labelled third-party sources.
3. Checked Zapier app pages directly on 12 Dec 2026: `zapier.com/apps/tradify` and `zapier.com/apps/aroflo` return 404, and `zapier.com/apps/servicem8`, `zapier.com/apps/simpro` and `zapier.com/apps/aroflo-hmac` return 200. Make.com blocked direct fetches (403), so Make availability comes from search results.
4. Third-party claims are marked "(3rd party)". Anything we could not confirm is marked **unknown**.

## Comparison table

| | ServiceM8 | Tradify | Simpro | AroFlo |
|---|---|---|---|---|
| **(a) Public REST API** | Yes. Included on Starter (A$29/mo) and up, not on the Free plan | **No.** No public API or self-service keys "as of September 2026" | Yes (REST v1.0, per client build). Plan tier: **unknown** (forum says tokens on Premium) | Yes (apidocs.aroflo.com). Enabled per account. Plan tier: **unknown** (3rd party: enabled via support request) |
| **(b) Webhooks** | Yes, event webhooks: `job.quote_sent`, `job.quote_accepted`, `job.completed`, `job.invoice_sent`, `job.invoice_paid`, `job.review_received`, `proposal.viewed` and more. **No quote-declined event** | **None** documented for third parties | Yes, webhook subscriptions (set up in System Setup or by API). Official event list **unverified**. 3rd party reports quote, job, invoice and `payment.created` events, HMAC-signed | Yes, as "Event Messages" of type webhook: quote approved, task completed, invoice status changes. Quote sent, quote declined and invoice paid: **unknown** |
| **(c) Auth** | API key (`X-API-Key`, no developer account needed) or OAuth 2 public app (Development Partner registration; Add-on Store listing optional) | n/a | API application created in the client's build: API key or OAuth 2 (client credentials). Partner approval: **unknown** | HMAC-SHA512 signed requests with a secret generated in Site Administration. Subject to AroFlo API licence terms and fees |
| **(d) Native quote follow-up** | Yes, all plans ("Follow up issued quotes with automated emails & texts") | Yes, "Quote & Invoice Reminders" on Pro and up | Not confirmed as native. Marketplace apps (Podium, LANA, Zoho/SyncEzy) | Yes, Quote Reminder event-message template (Apr 2025) |
| **(d) Native review request** | Yes, Customer Feedback automation, can link straight to Google Reviews, sends after the invoice is paid | **No** native feature. Help centre workaround: Google link in the invoice email template | Not confirmed as native. Marketplace apps (Podium, LANA, GiveMe5.ai) | Marketing claims a "one-click Google review request". Details **unknown**. Podium partner |
| **(e) AUD price** | Starter A$29, Growing A$79, Premium A$149, Premium Plus A$349 /mo incl GST, unlimited users, job-capped | Lite A$48, Pro A$52, Plus A$62 per user/mo ex GST | Not published (quote only) | From A$80 per user/mo, minimum 3 users, sliding scale. GST: **unknown** |
| **(e) Price change, last ~60 days** | None found (tracker: packaging change only, early Nov 2026) | None found (trackers stable through 23 Nov 2026) | None found in window. Lightning uplift (15%/25%) dates from May 2026 | None found in window |
| **(f) Zapier** | Yes: Job Completed, Job Queued, New Job, New Client, New Form Response. No quote triggers | **No app** (404) | Yes: New or Updated Quote / Job / Customer / Schedule / Site | Yes, "AroFlo (HMAC)": New or Updated Tasks / Invoices / Clients, Timesheets. No quote trigger |
| **(f) Make** | Listed | None found | Community app (Maxmel Tech) | Community app (Maxmel Tech) |

## Per-vendor notes

### ServiceM8

- **API and tier.** The AU pricing page shows "Prices are in AUD and include GST". API access is ticked on Starter, Growing, Premium and Premium Plus, and not on Free. https://www.servicem8.com/au/pricing
- **Auth.** There are two paths. A private API key is sent in the `X-API-Key` header and needs no developer account. A public OAuth 2 app needs Development Partner registration, an App ID and App Secret, and 3600-second access tokens; it can stay unlisted in the Add-on Store. https://developer.servicem8.com/docs/authentication
  - Some endpoints need OAuth: the Messaging API (`/platform_service_email`) is reported as public-app only (community). https://community.servicem8.com/t/where-to-get-my-api-and-api-secret-key/1038
- **Webhooks.** `POST https://api.servicem8.com/webhook_subscriptions/event` supports 25 events. The ones that matter to us:
  - `job.quote_sent`, `job.quote_accepted`, `job.completed`
  - `job.invoice_sent`, `job.invoice_paid`, `job.review_received`
  - `job.badge_added`, `proposal.sent`, `proposal.viewed`

  The list has **no quote-declined or quote-expired event**. Callbacks must return 2xx within 10 seconds, or the subscription can be deactivated. https://developer.servicem8.com/reference/post_event_webhook_subscription
  - Object webhooks (Job, Job Payment, Company and others) also exist. Public OAuth apps must complete a challenge request; API-key subscriptions do not. https://developer.servicem8.com/docs/webhooks-overview
  - Payloads only identify the changed record, so the full record has to be fetched. https://developer.servicem8.com/docs/sample-event-data
  - Community caveat: a user reported that listing subscriptions with an API key did not return event webhooks, while OAuth did. Test both before choosing the auth path. https://community.servicem8.com/t/new-webhook-events-api-key-vs-oauth/24
- **Native features (do not rebuild).**
  - Quote follow-up automation and Customer Feedback automation are listed on all plans. https://www.servicem8.com/au/pricing
  - Feedback requests go by email or SMS after the invoice is paid. With the Customer Feedback add-on and a Google Reviews link entered, the link goes straight to Google. https://support.servicem8.com/hc/en-us/articles/360002067236-Customer-Feedback-Automation
  - Badge follow-up automation also exists. http://support.servicem8.com/help-center/servicem8-add-ons/automation/badge-follow-up-automation
- **Pricing change.** We found no list-price change. A third-party tracker recorded only a packaging change (an add-on and an AI image feature) for the week of 26 Oct to 2 Nov 2026 (3rd party). https://pricingsaas.com/companies/servicem8/diffs/2026W45 The AU page lists Office Agent Pro at A$49/mo as an add-on.
- **Zapier / Make.** Zapier has 5 triggers (Job Completed, Job Queued, New Client, New Form Response, New Job) and 2 actions. https://zapier.com/apps/servicem8/integrations ServiceM8 is also listed on Make. https://www.make.com/en/help/app/servicem8

### Tradify

- **API.** Tradify's own page says it "does not currently offer a public API or self-service API keys (as of September 2026)". It also says there is "no public developer portal" and no "documented webhooks available to third parties", and that Tradify "hasn't made a public commitment to releasing a developer API". The page is an interest-registration form. https://www.tradifyhq.com/integrations/api
- **Auth.** Not applicable.
- **Native features.**
  - Pro and up include "Quote & Invoice Reminders", which chase quotes for approval. https://www.tradifyhq.com/au/pricing
  - There is no native Google review request. Tradify's help centre suggests putting the review link in the invoice email template. https://help.tradifyhq.com/hc/en-us/articles/49975013818009-Your-Questions-Answered-Fast-Track-To-Smarter-Invoicing-Session
- **Pricing.** Lite A$48, Pro A$52 and Plus A$62 per user/mo, ex GST, month to month. SMS reminders cost A$0.20 each. https://www.tradifyhq.com/au/pricing (The US page shows USD 47/51/61: https://www.tradifyhq.com/pricing)
  - We found no price change. One tracker shows no changes as of 23 Nov 2026 (3rd party). https://pricingsaas.com/companies/tradify
- **Zapier / Make.** `https://zapier.com/apps/tradify/integrations` returns 404, and we found no Make listing. Native integrations are accounting (Xero, MYOB, QuickBooks, Sage), Stripe and Google Calendar. https://www.tradifyhq.com/integrations/api

### Simpro

- **API.** Simpro has a REST API at the client's build domain (`/api/v1.0/`), with OpenAPI docs in-instance at `/api/v1.0/docs` (forum). The docs hub is https://developer.simprogroup.com/ (blocked our fetch; code examples at https://developer.simprogroup.com/code-examples/).
  - Access comes from an API application created in System Setup → API → Applications, with a chosen auth method (forum, simPRO admin). https://apiforum.simprogroup.com/viewtopic.php?t=1780 , https://apiforum.simprogroup.com/viewtopic.php?t=2937
  - A forum reply says API tokens are provided on Premium and are unscoped (full access). The forum also has an "API and Licensing" thread. https://apiforum.simprogroup.com/viewtopic.php?t=2240 (403 to us)
  - Which plan tiers include the API: **unknown**. Whether partner approval is needed for a multi-client app: **unknown**. Simpro runs a partner program and app marketplace. https://partners.simprogroup.com/partners/hello-people , https://marketplace.simprogroup.com/apps/podium
- **Webhooks.** Webhook subscriptions are configured in the build or by API. https://apiforum.simprogroup.com/viewtopic.php?t=2211 , https://apiforum.simprogroup.com/viewtopic.php?t=436
  - Older forum replies said coverage was mainly customer payments and invoices. https://apiforum.simprogroup.com/viewtopic.php?t=2270
  - A third-party guide reports 109 `resource.action` events (`invoice.status`, `payment.created`, `quote.schedule.updated` and others), with an HMAC-SHA1 `X-Response-Signature` header (3rd party). https://hookdeck.com/webhooks/platforms/guide-to-simpro-webhooks-features-and-best-practices
  - Exact events for quote sent, accepted, declined and job completed: **unknown** until checked against the official reference.
- **Native features.** We found no confirmed native quote reminder or review request. Simpro's marketplace carries apps that do both:
  - Podium: https://marketplace.simprogroup.com/apps/podium
  - LANA: https://marketplace.simprogroup.com/apps/lana-software
  - GiveMe5.ai: https://marketplace.simprogroup.com/apps/grab-your-reviews
- **Pricing.** Simpro publishes no prices (quote only). Third-party estimates range from about US$30 to $300 per user/mo (3rd party). https://feeguides.com/software-pricing/simpro-pricing/
  - The last group-wide price move was the Lightning launch on 13 May 2026: a 15% contract uplift until 31 May, then 25%, plus a "Price Lock Guarantee" of CPI+3% (3rd party, citing Simpro's release). https://webblend.au/blog/simpro-price-increase/
  - We found nothing new between Oct and Dec 2026.
- **Zapier / Make.**
  - Zapier has triggers for New or Updated Quote / Job / Company Customer / Individual Customer / Schedule / Site, and 21 actions. These are polling triggers, not instant. https://zapier.com/apps/simpro/integrations
  - Make has a community app maintained by Maxmel Tech that needs an API key. https://apps.make.com/simpro-c92s90-ueasqt

### AroFlo

- **API.** The docs are at https://apidocs.aroflo.com/ (JS-rendered; v3.0 notes at https://help.aroflo.com/en_AU/aroflo-api/aroflo-api-v30-documentation).
  - Requests are signed with HMAC-SHA512. The secret is generated in Site Administration → Settings → General → AroFlo API and is shown only once.
  - Access requires an account with API enabled. Third parties report enablement by support request and a daily call cap of about 2,000 (3rd party, unverified).
  - The API Licence Agreement (published 22 May 2026) makes access "subject to payment of the fees as advertised". https://2591358.fs1.hubspotusercontent-na1.net/hubfs/2591358/AroFlo/AroFlo%20Legal/AroFlo-API-Licence-Agreement-05-25.pdf
  - Plan tier and fee amount: **unknown**.
- **Webhooks.** Webhooks are a type of Event Message (alongside email and SMS), with a URL field and a delivery history. https://help.aroflo.com/en_AU/general-settings/admin-event-messages
  - Documented triggers include quote approvals, task completion, checklist items and schedule updates. The docs include a sample quote-approved payload.
  - Invoice events cover status changes (Pending Approval, Approved, In Progress). https://help.aroflo.com/en_AU/online-invoices/office-set-up-online-invoices
  - Quote sent, quote declined and invoice paid events: **unknown**.
  - Payload signing: **unknown** (none documented).
- **Native features.**
  - Quote Reminder event-message template added in the April 2025 update. https://aroflo.com/blog/aropost-april-2025-updates
  - "One-click Google review request" is claimed on a marketing page; the mechanism is **unknown**. https://aroflo.com/features/scheduling
  - Podium is a strategic partner for review invites. https://aroflo.com/integrations/podium
- **Pricing.** From A$80 per user/mo with a minimum of 3 users, on a sliding scale. https://aroflo.com/pricing We found no change in the last 60 days. The AroFlo site carries Simpro Group's "Lightning" AI tier, so the May 2026 Lightning uplift may apply to AroFlo contracts (3rd party). https://webblend.au/blog/aroflo-pricing/
- **Zapier / Make.**
  - Zapier "AroFlo (HMAC)" has triggers for New or Updated Clients / Invoices / Tasks and Timesheets, and 18 actions. It has no quote trigger. https://zapier.com/apps/aroflo-hmac/integrations , https://help.aroflo.com/en_AU/zapier/aroflo-zapier-app
  - Make has a community app (Maxmel Tech). https://apps.make.com/aro-flo-tc0ggp-ubi0uy

## What changed since the 13 Dec 2026 report

The report assumed all four tools can drive follow-up and review triggers. This check does not support that.

1. **Tradify cannot drive triggers today.** It has no public API, no webhooks and no Zapier app. Any "Tradify supported" claim would be false. The only routes are Tradify's own Quote Reminders (Pro+) and a review link in the invoice email template, which the client configures. Both are Tradify features, not GrowVera triggers.
2. **No vendor gives a clean "quote declined" signal that we could confirm.**
   - ServiceM8 has `job.quote_sent` and `job.quote_accepted` but no declined event.
   - AroFlo documents quote approved only.
   - Follow-up logic has to be "sent and not accepted after N days", which needs polling or a scheduled check, not a single webhook.
3. **ServiceM8 is the only clean fit, and it needs a paid plan.**
   - It has documented events for quote sent and accepted, job completed, invoice paid and review received, on any paid plan (not Free), with self-serve API keys.
   - It already ships native quote follow-up and Google-linked feedback requests, so our work there is configuring and measuring, not rebuilding.
4. **Simpro and AroFlo need per-client setup and possibly fees.**
   - Simpro: API apps are created inside each client's build; tier rules and the official event list are unverified.
   - AroFlo: the API is enabled per account under a licence that allows fees, and webhook events are configured per site.
   - Both are doable but not self-serve.
5. **Zapier fallback is weaker than assumed.**
   - ServiceM8 and AroFlo Zapier apps have no quote triggers.
   - Simpro's Zapier quote trigger is polling.
   - Tradify has no Zapier app at all.
6. **Prices.**
   - We found no price changes in the last ~60 days for any of the four.
   - Simpro Group's Lightning uplift (May 2026, 15% then 25%, CPI+3% cap) is the most recent known move and affects Simpro and possibly AroFlo clients.

## Implications for WS2

**What we can honestly list on the pricing page now:**

> Follow-up and review triggers: **ServiceM8** (automatic, via ServiceM8 webhooks, on any paid ServiceM8 plan). **Simpro and AroFlo** by arrangement, set up with your account's API access. **Tradify**: we set up Tradify's built-in quote reminders and review link for you (Tradify has no public API).

Shorter plan-card form: "Works with ServiceM8. Simpro and AroFlo by arrangement. Tradify via its built-in reminders."

**Do not say:**
- "integrates with Tradify"
- "automatic triggers for all four"
- anything that implies a quote-declined trigger

These would fail the claims gate (`src/lib/claims.ts`) as unsupported capability claims.

**Delivery notes for WS6 (`ops/delivery/`):**
- ServiceM8: subscribe to `job.quote_sent`, `job.quote_accepted`, `job.completed`, `job.invoice_paid` and `job.review_received` with a client-created API key. Test the API-key vs OAuth listing caveat first.
- Check whether the client already runs ServiceM8's native quote follow-up or Customer Feedback, so we don't send duplicate review requests.
- Simpro and AroFlo: add a pre-sale check that the client's plan has API access and what it costs. Confirm the event list in the client's own build (Simpro `/api/v1.0/docs`, AroFlo Event Messages) before promising a go-live date.
- Tradify: treat it as "configure native reminders and review link". Re-check https://www.tradifyhq.com/integrations/api each quarter.

**Open unknowns to close before launch:**
- Simpro: plan tiers with API access, partner approval rules, and the official webhook event names.
- AroFlo: API fee and tier, quote-sent and invoice-paid events, webhook signing, and whether the AU$80 price includes GST.
- AroFlo: how its "one-click Google review request" works.
