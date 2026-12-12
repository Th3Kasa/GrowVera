# WS4 sending stack: Instantly, InboxKit, Zapmail, PlusVibe

Checked: 12 Dec 2026

Research question 1 of WS4 (outbound cold email engine): current prices, API limits, integration options without n8n (REST API and webhooks called from a TypeScript job on GitHub Actions), and reports from the last 30 days of Google Workspace or Microsoft suspending resold inboxes.

## Method

- **last30days run 1** (engine v4.10.0, window 12 Nov to 12 Dec 2026), on Instantly, InboxKit and Workspace suspensions. Sources: Reddit (r/coldemail, r/sales, r/Emailmarketing, r/LeadGeneration, r/b2bmarketing), YouTube, TikTok, Hacker News, Digg and GitHub. Result: 41 items. Reddit coverage was partial because the archive backend kept returning HTTP 429. Nothing on Reddit or HN named the vendors. One relevant YouTube video was found (see "Ban sweeps").
- **last30days run 2** (same window), on Zapmail, PlusVibe and the December suspensions. Result: "Nothing solid this window". It found no community evidence on Zapmail or PlusVibe pricing. Two videos came back: a PlusVibe tutorial dated 21 Nov 2026, and the same suspension video as run 1.
- **Web and docs.** Vendor pricing pages, fetched 12 Dec 2026. Instantly's developer docs and its OpenAPI spec (`https://api.instantly.ai/openapi/api_v2.json`), read directly for endpoint paths and field names. Instantly's help centre. Privacy policies. Google's Workspace data-region page. Vendor and deliverability blogs about the December suspensions.
- **Caveat.** Community evidence (Reddit and similar) on all four vendors is thin this month. Almost everything below comes from first-party vendor pages, or from vendors that sell competing infrastructure. Those vendors gain if readers fear a Google crackdown.

## Claims from the 13 Dec 2026 growth report

| Claim | Status | Evidence |
|---|---|---|
| Instantly Growth US$47/mo, 5,000 emails/mo, 1,000 uploaded contacts | **CONFIRMED** | Pricing page: Growth $47/monthly ($37.60/mo billed yearly), 5,000 emails monthly, 1,000 uploaded contacts. [instantly.ai/pricing](https://instantly.ai/pricing) |
| Instantly Hypergrowth US$97 | **CHANGED** | The pricing page now shows Hypergrowth at **$107/monthly** ($85.58/mo billed yearly), with 125,000 emails and 25,000 uploaded contacts. $97 is the old price: Instantly's own blog still says "$97/mo or $77.60/mo annually". (The "$358/mo Hypergrowth" card on the same page belongs to a bundle with credits, not to the outreach plan.) [pricing](https://instantly.ai/pricing), [blog](https://instantly.ai/blog/how-to-integrate-email-api-webhooks-for-real-time-reply-tracking/) |
| Deleting finished contacts in Instantly frees space under the contact cap | **CONFIRMED (with a condition)** | The help centre says the cap counts "any contact you have uploaded to campaigns", including duplicates and leads in draft or paused campaigns. It is a fixed total that never resets monthly. Deleting leads *from campaigns* frees space, and the limit takes 5 to 10 minutes to update. "Deleting leads from Lists will not reduce your uploaded contacts limit." Deleted leads cannot be recovered. [Uploaded contacts limits](https://help.instantly.ai/en/articles/7918680-uploaded-contacts-limits), [bulk delete](https://help.instantly.ai/en/articles/6996491-how-to-bulk-delete-leads) |
| InboxKit Google inboxes US$3 each | **CONFIRMED** | $3.00/mailbox/month, or $2.70 quarterly and $2.50 annual. Google and Microsoft cost the same. "No plans, no base fee and no minimum." Pre-warmed mailboxes cost $6, $7 or $9 a month, by warm-up age. [inboxkit.com/pricing](https://inboxkit.com/pricing) |
| InboxKit: max 3 inboxes per domain recommended | **UNVERIFIED** | InboxKit's pricing page and API docs give no per-domain figure. Smartlead's article on InboxKit mailboxes says "Each domain supports 1–5 mailboxes". Third-party guidance says 2 to 3. Keeping to 3 is a sensible house rule, but it is not InboxKit's stated rule. [Smartlead help](https://helpcenter.smartlead.ai/en/articles/419-google-and-outlook-mailboxes-by-inboxkit-full-admin-access-to-google-and-outlook) |
| InboxKit warm-up 2-3 weeks | **UNVERIFIED (roughly consistent)** | Not on InboxKit's own pages. Its pre-warmed tiers start at "Domain warmed 2-4 weeks". A third-party review quotes InboxKit as saying about 14 to 16 days for Google. Instantly's blog says at least 2 weeks, and 4 weeks for brand-new domains. Zapmail says "3 to 4 weeks". [litemail review](https://litemail.ai/blog/inboxkit-review), [zapmail pricing](https://zapmail.ai/pricing) |
| PlusVibe Business US$77 with API + webhooks | **CONFIRMED** | Business is $77/month ($64.20/mo billed yearly), with 150,000 emails/mo, 100,000 active leads, and API access, webhooks and advanced integrations. Note that **Personal at $37/month** also lists "API, Webhooks & MCP for AI Agents" (25,000 emails/mo, 30,000 active leads). [plusvibe.ai/pricing](https://www.plusvibe.ai/pricing) |
| Zapmail US$39 for 10 inboxes | **CONFIRMED** | Starter is $39/month for 10 Google Workspace inboxes, plus $3.50 per extra inbox ($32.50/mo billed yearly). **API is only on Pro** ($299/mo for 100 inboxes), although the same page also says API and webhooks need "no add-on to unlock". The page shows no Microsoft option. [zapmail.ai/pricing](https://zapmail.ai/pricing) |
| Resold Google tenants get ban-swept; keep 2 spare warmed inboxes | **CONFIRMED that sweeps happened; the 2-spare rule is our policy, not evidence** | A wave began on 4 Dec 2026 and hit reseller and paid accounts, not only education-licence panels. See "Ban sweeps" below. Two spares is a reasonable minimum. The reports point to also spreading sending across providers and domain extensions. |

## Ban sweeps (last 30 days)

**What is reported (vendor sources only; Google has published nothing):**

- **4 to 6 Dec 2026 wave.** The video "Google Workspace Suspended Cold Email Inboxes. Even Paid Ones (Dec 2026)" ([YouTube, Adam Pierce, 11 Dec 2026](https://www.youtube.com/watch?v=b-F0EpL3d1Q)) reports these points:
  - Suspensions started on the evening of Friday 4 Dec, a second wave followed on Saturday, and "thousands" of mailboxes were gone by Sunday.
  - Normal paid accounts from official Google resellers were hit, not only cheap education/non-profit "panels".
  - The claimed common factor is the **.co** domain extension. One large seller reportedly said almost all its bans were on .co, and one agency reportedly lost about 9 in 10 of its Google mailboxes, with its .com mailboxes untouched.
  - Mailboxes that sent no cold email also went down, which suggests Google grouped them by shared warm-up pool or by look-alike domains.
  - Outlook and SMTP mailboxes in the same sending tools kept working.
  - "A month before, Microsoft blocked whole company accounts". This is unverified, and no other source was found.

  The channel sells SMTP mailboxes. That is a conflict of interest.
- **Mission Inbox, 10 Dec 2026** ([blog](https://www.missioninbox.com/blog/google-workspace-suspensions-cold-email)), another vendor, reports these points:
  - Suspensions have come in batches "since early December 2026".
  - "Education (EDU) panels are hit hardest, but paid and reseller accounts are caught too."
  - The suspected cause is low-quality shared warm-up pools, which it calls "likely", not confirmed.
  - It does not mention .co domains or Microsoft.
  - It says "Google hasn't published an announcement about this wave."
- **Older background.** Earlier 2026 posts describe bulk suspensions and partial reinstatements, for example [puzzleinbox](https://puzzleinbox.com/community/my-inboxes-got-suspended-in-bulk-here-is-the-investigation/) on 20 of 80 inboxes suspended in one day. Google's policy is that accounts that send spam "might be permanently restricted" ([Google](https://support.google.com/a/answer/3424304)).

**How strong the evidence is.** The wave itself is corroborated by two independent vendors with dates. The .co pattern and the Microsoft claim each rest on a single interested source. Reddit was rate-limited during both runs, so community confirmation is missing, not negative.

**What this means for WS4:**
- Buy sending domains on .com or .com.au, not .co.
- Do not put every inbox in one provider's shared warm-up pool.
- Keep the 2 spare warmed inboxes, and consider a Microsoft or SMTP share.
- An inbox suspended for "Terms of Service" is likely gone for good. One suspended for "Potential spam abuse" may be restorable (per the video).
- The adapter should handle `account_error` webhooks and route around paused accounts.

## Instantly API v2: facts for the adapter

Sources: [Developer docs](https://developer.instantly.ai/), [OpenAPI spec](https://api.instantly.ai/openapi/api_v2.json), [Authorization](https://developer.instantly.ai/getting-started/authorization), [Rate limit](https://developer.instantly.ai/getting-started/rate-limit), [Webhook events](https://developer.instantly.ai/guides/webhook-events).

**Base, auth and limits**

- **Base URL:** `https://api.instantly.ai/api/v2`
- **Auth:** header `Authorization: Bearer <API_KEY>`. You create keys under Settings > Integrations > API Keys. They are shown once only. Each key is scoped, for example `leads:create`, `leads:delete`, `campaigns:update`, `accounts:read`, or `all:all`. V2 keys do not work with V1.
- **Rate limit:** shared across V1 and V2 for the whole workspace: no more than **100 requests/second** and no more than **6,000 requests/minute**.
- **Stricter per-endpoint limits:**
  - `GET /emails` allows 20 requests per minute.
  - Bulk reads of lead rows are capped at 15,000/hour and 50,000/day on new keys.
  - A 429 response comes with `Retry-After`.
- **Workspaces without a paid plan** get 402 on most endpoints.
- **Plan gating:** the pricing page lists "API, webhooks, and integrations" as a feature row. Instantly's blog says webhooks are on **Hypergrowth and above**, and that Growth gets API access but no webhooks. Hookdeck's guide says the same. So a Growth-plan adapter has to **poll**, not receive webhooks. Confirm with Instantly before buying.
- **Official TypeScript SDK and CLI:** both exist ([SDK](https://developer.instantly.ai/sdk/introduction)). Plain `fetch` also works.

**Endpoints (method and path, all under `https://api.instantly.ai`)**

| Purpose | Endpoint | Key payload fields |
|---|---|---|
| Add leads to a campaign | `POST /api/v2/leads/add` | `campaign_id` or `list_id` (one, not both). `leads[]` holds up to **1,000** per call. Each lead has `email` (required when sending to a campaign), `first_name`, `last_name`, `company_name`, `job_title`, `phone`, `website`, `personalization`, `custom_variables`. Other fields: `skip_if_in_workspace`, `skip_if_in_campaign`, `skip_if_in_list`, `verify_leads_on_import`, `idempotency_key` (makes retries safe). It is always checked against the workspace blocklist. |
| Create a single lead | `POST /api/v2/leads` | |
| List leads | `POST /api/v2/leads/list` (a POST, by design) | `campaign`, `list_id`, `contacts[]` (emails), `ids[]`, `limit`, `starting_after` (cursor: the response returns `next_starting_after`) |
| Get, patch or delete one lead | `GET`, `PATCH`, `DELETE /api/v2/leads/{id}` | scope `leads:delete` to delete |
| Bulk delete leads | `DELETE /api/v2/leads` (JSON body) | `campaign_id` or `list_id` (one is required), optional `status` (1, 2, 3, -1, -2, -3), `ids[]`, `limit`. Deleting from a **campaign** frees uploaded-contact space. |
| Move leads | `POST /api/v2/leads/move` | |
| Set interest status | `POST /api/v2/leads/update-interest-status` | |
| Create a campaign | `POST /api/v2/campaigns` | Required: `name`, `campaign_schedule`. Also: `sequences` (only the first element is used), `email_list` (sending accounts), `daily_limit`, `email_gap`, `stop_on_reply`, `stop_on_auto_reply`, `stop_for_company`, `open_tracking`, `link_tracking`, `text_only`, `first_email_text_only`, `insert_unsubscribe_header`, `daily_max_leads`, `match_lead_esp`, `allow_risky_contacts`, `disable_bounce_protect` |
| Activate or resume a campaign | `POST /api/v2/campaigns/{id}/activate` | scope `campaigns:update` |
| Pause a campaign | `POST /api/v2/campaigns/{id}/pause` | |
| List, get or patch campaigns | `GET /api/v2/campaigns`, `GET` or `PATCH /api/v2/campaigns/{id}` | |
| Campaign sending status | `GET /api/v2/campaigns/{id}/sending-status` | |
| Campaign analytics | `GET /api/v2/campaigns/analytics`, `/analytics/daily`, `/analytics/steps` | |
| Sending accounts | `GET /api/v2/accounts`, `GET /api/v2/accounts/{email}`, `POST /api/v2/accounts/{email}/pause`, `/resume`, `POST /api/v2/accounts/warmup/enable` | scope `accounts:read` |
| Blocklist (suppression) | `POST /api/v2/block-lists-entries`, `POST /api/v2/block-lists-entries/bulk-create` | |
| Webhooks | `POST /api/v2/webhooks`, then `GET`, `PATCH` or `DELETE /api/v2/webhooks/{id}`. Also `GET /api/v2/webhooks/event-types`, `POST /api/v2/webhooks/{id}/test`, `POST /api/v2/webhooks/{id}/resume` | Required: `target_hook_url`. Optional: `event_type` (or `all_events`), `campaign` (null means all campaigns), `name`, `headers` (custom headers on delivery, which can carry a shared secret) |

**Webhook event names.** These are the `event_type` enum values in the API spec:

- Sending: `email_sent`, `email_opened`, `email_link_clicked`, `reply_received`, `email_bounced`, `lead_unsubscribed`, `campaign_completed`, `account_error`
- Lead status: `lead_neutral`, `lead_interested`, `lead_not_interested`, `lead_meeting_booked`, `lead_meeting_completed`, `lead_closed`, `lead_out_of_office`, `lead_wrong_person`, `lead_no_show`
- Other: `supersearch_enrichment_completed`, `reply_agent_needs_action`, `all_events`

The guide page also lists `auto_reply_received`, and it calls the click event `link_clicked`, where the create-webhook enum says `email_link_clicked`. Handle both spellings. Custom labels arrive as their label name.

**Webhook payload fields:**

- Always present: `timestamp`, `event_type`, `workspace`, `campaign_id`, `campaign_name`
- Lead and send context: `lead_email`, `email_account`, `step`, `variant`, `is_first`
- Email content: `email_id`, `email_subject`, `email_text`, `email_html`
- Replies: `reply_text`, `reply_html`, `reply_subject`, `reply_text_snippet`, `unibox_url`
- Bounces: `bounce_type` (`hard`, `soft` or `unknown`) and `bounce_reason`

The docs describe no signature scheme. Use the `headers` field to send a shared secret, and check that our endpoint receives it.

**Specific questions:**

- **Turn off open and click tracking per campaign:** yes. The campaign has `open_tracking` and `link_tracking` booleans.
- **Plain-text sending:** yes. Set `text_only: true`, or `first_email_text_only: true` to make only the first email plain text.
- **Unsubscribe header:** there is a per-campaign `insert_unsubscribe_header` boolean. The docs do not say whether you can set a custom List-Unsubscribe URL or mailto, so that remains unknown. A Spam Act unsubscribe line in the body is still needed.
- **Reaching our endpoint from GitHub Actions:** a GitHub Actions job cannot receive webhooks. A webhook needs a public HTTPS endpoint, such as the existing Worker agent API. A GitHub Actions job can poll instead: `POST /leads/list` plus campaign analytics. On the Growth plan, polling is the only option.

## Data-processing locations (for the privacy policy)

| Vendor | Entity | Where data is processed | Transfer basis stated | Source |
|---|---|---|---|---|
| Instantly | Foo Monk, LLC dba Instantly.ai (Sheridan, Wyoming, US) | "We generally store the Information used in our Services in the United States." | EU SCCs and the EU-US Data Privacy Framework / UK Data Bridge are listed as mechanisms. DPF certification is not confirmed. EU and UK representative: EDPO. Trust centre at trust.instantly.ai. | [instantly.ai/privacy](https://instantly.ai/privacy) |
| InboxKit | Enrich Labs L.L.C-FZ (Dubai, UAE) | "may be stored and processed in any country where we or our service providers maintain facilities", naming the US, EU and UAE. Names Google Cloud Platform as a provider. | EU Standard Contractual Clauses | [inboxkit.com/privacy-policy](https://inboxkit.com/privacy-policy) |
| Google Workspace (the mailboxes InboxKit and Zapmail sell) | Google | Google's global data centres. The data-region choice (US, Europe or no preference) only covers Business Standard/Plus, Enterprise and some other editions. **Business Starter is not covered**, and **there is no Australia region**. | Google's own terms | [Google: data regions](https://knowledge.workspace.google.com/admin/compliance/choose-a-geographic-location-for-your-data) |
| Zapmail | Outbox Labs Inc. dba Zapmail (Delaware, US) | "may process personal data in the United States, India, and other jurisdictions" | "contractual safeguards ... and other recognized transfer mechanisms" (none named) | [zapmail.ai/Privacy-Policy](https://zapmail.ai/Privacy-Policy) |
| PlusVibe | Pipl Software Inc. (Delaware, US) | "may be viewed and hosted anywhere in the world". No countries or hosts named. | User consent only. A DPA is linked but was not read. | [plusvibe.ai/privacy-policy](https://www.plusvibe.ai/privacy-policy) |

For the privacy policy: recipient data goes at least to the **United States** (Instantly, and Google if Google mailboxes are used). If InboxKit is used, also the **UAE and EU**. If Zapmail is used, also **India**. None of these vendors offers Australian data residency.

## Other API facts

- **InboxKit API:** base `https://api.inboxkit.com/v1`, with an API key from Settings > API & Integrations (the docs do not say which header). Limits are 5,000 requests/min per IP as standard, 10/min for bulk mailbox provisioning, and 50/min plus 1,000/hour for domain search. Webhooks are signed. The pricing page says "Full API" comes with every mailbox. [docs.inboxkit.com](https://docs.inboxkit.com/)
- **Zapmail API:** Pro plan only ($299/mo and up), per the pricing table. Endpoints were not checked.
- **PlusVibe API and webhooks:** included from Personal ($37) upward. Endpoints and rate limits were not checked.

## What changed since the 13 Dec 2026 report

1. Instantly Hypergrowth is **$107/mo** (or $85.58/mo billed yearly), not $97.
2. Instantly webhooks appear to need Hypergrowth, so on Growth the adapter must poll the API.
3. Deleting leads frees uploaded-contact space only when they are deleted from campaigns, not from Lists. The cap never resets monthly.
4. PlusVibe has API and webhooks on the $37 Personal plan as well, not only on Business.
5. Zapmail's $39 Starter has no API. API starts at Pro ($299).
6. A suspension wave from 4 Dec 2026 hit paid and reseller Google accounts, not only education-licence panels. The .co extension is reported (from one source) as the common factor.
7. InboxKit publishes no per-domain inbox cap. Smartlead's InboxKit article says 1 to 5 per domain.

## Open questions

- Does Instantly's Growth plan really exclude webhooks? The pricing page's feature-row checkmarks did not render as text. Ask Instantly support.
- Does `insert_unsubscribe_header` let us set our own List-Unsubscribe URL or mailto? Does Instantly support one-click (RFC 8058) unsubscribe?
- Instantly does not document webhook signatures. Is the custom `headers` secret enough for the Worker to verify a request is genuine?
- Are InboxKit Google mailboxes in a tenant InboxKit controls (reseller) or in our own? This decides whether a sweep of InboxKit's tenant would take ours with it. Smartlead's article says "independent Google Workspace" per domain, but does not say who owns the tenant.
- Is the .co pattern real? It rests on one vendor video. Recheck r/coldemail when Reddit is reachable (it was rate-limited this run).
- Was a Microsoft tenant block in November 2026 reported anywhere besides that one video? Nothing was found.
- What are Zapmail's and PlusVibe's API rate limits and webhook event names? Not checked.
