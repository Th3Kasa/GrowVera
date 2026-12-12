# WS6 research: job software integrations (ServiceM8, Tradify, Simpro, AroFlo)

- **Date checked:** 12 Dec 2026 (window 12 Nov to 12 Dec 2026).
- **Method:** last30days engine (Reddit, YouTube, TikTok, Hacker News, GitHub; Instagram and News RSS returned nothing), then web checks of each vendor's developer and help docs.
- **Confidence:** community evidence is thin. The engine found 21 items, and almost none were tradies discussing these tools' APIs or prices. The facts below come mostly from vendor docs and third-party API catalogues. Prices from review sites are marked **unverified**: check the vendor's own AU pricing page before quoting one to a client.

## What changed since the 13 Dec 2026 report

The brief assumed that "job-software triggers" can be set up the same way in all four tools the client owns. That holds only for ServiceM8 and Simpro.

1. **Tradify has no public API and no webhooks.** It integrates only through its own first-party connectors: Xero, QuickBooks Online, MYOB, Stripe and Google Calendar ([apis.io](https://apis.io/providers/tradify/), [Supergood](https://supergood.ai/api-report-card/tradify)). Tradify triggers are limited to its native features. Its quote reminders are fixed at 7 and 14 days after sending, plus 3 days before expiry, and can't be changed ([Tradify help](https://help.tradifyhq.com/hc/en-us/articles/11404322301849-Automated-Text-Reminders-for-Quotes-in-Tradify)). So our 14/30/60-day sequence can't run inside Tradify. For Tradify clients, either accept its fixed schedule or run the later steps as manual tasks.
2. **AroFlo has an API but no webhooks.** Access has to be requested from AroFlo support, and then a key is generated under Site Administration › Settings › General › AroFlo API ([AroFlo help](https://help.aroflo.com/en_AU/aroflo-api-v30-documentation), [Supergood](https://supergood.ai/api-report-card/aroflo)). Any trigger has to poll. Simpro Group has owned AroFlo since November 2021, and AroFlo runs independently ([PYMNTS](https://pymnts.com/news/investment-tracker/2021/field-service-management-software-platform-simpro-snags-350-million-dollars-acquires-clockshark-aroflo)).
3. **ServiceM8 has native automations that cover two of our triggers without any integration:** quote follow-up by email or SMS ([support](https://support.servicem8.com/help-center/servicem8-add-ons/automation/quote-follow-up-automation.md)) and customer feedback requests ([support](https://support.servicem8.com/help-center/servicem8-add-ons/automation/customer-feedback-automation)). It also now runs an **official hosted MCP server** at `api.servicem8.com/mcp` with OAuth sign-in ([support](https://support.servicem8.com/help-center/tips-trick-more/more/how-to-connect-servicem8-to-chatgpt-with-mcp.md), [developer docs](https://developer.servicem8.com/docs/mcp-server)). A YouTube demo from 12 Nov 2026 shows the AI add-on builder being used to make a private add-on ([David List](https://www.youtube.com/watch?v=cwk6SQ-TGuc)).
4. **No vendor documents a native "lead source" field we could confirm.** That includes ServiceM8, Tradify, Simpro and AroFlo. The report's headline, "cost per job won by lead source", needs a convention we set up in the client's tool. See the trigger map.

## Vendor table

| | ServiceM8 | Tradify | Simpro | AroFlo |
|---|---|---|---|---|
| API | REST. OAuth 2 for public apps (authorize/token at `go.servicem8.com/oauth`, token lasts 3600 s, scopes such as `read_jobs` and `manage_jobs`). API keys for private use ([auth](https://developer.servicem8.com/docs/authentication)). | None public ([apis.io](https://apis.io/providers/tradify/)). | REST v1.0 on a per-customer host (`{build}.simprosuite.com/api/v1.0`). OAuth 2 grant types or API keys ([Developer Center](https://developer.simprogroup.com/apidoc/)). | REST API v3.0. Docs at `apidocs.aroflo.com` with Postman examples ([help](https://help.aroflo.com/en_AU/aroflo-api-v30-documentation)). |
| Webhooks | Yes, through the `webhook_subscriptions` endpoint. Payload has `changed_fields` and `resource_url`. Retries for up to 72 h. Timestamps in UTC. Public OAuth apps must pass a challenge. A forum report says API keys can't manage event subscriptions ([webhooks](https://developer.servicem8.com/docs/webhooks-overview)). | No. | Yes. Webhook subscriptions are under System › Setup › API › Webhook Subscriptions, with a signing secret ([Hookdeck](https://hookdeck.com/webhooks/platforms/guide-to-simpro-webhooks-features-and-best-practices)). | No ([Supergood](https://supergood.ai/api-report-card/aroflo)). Poll instead. |
| "Job completed" event | No dedicated event. Watch for a job event with `status` in `changed_fields`, then read the job. | n/a | Job and quote change events (payload not confirmed from the official docs). | n/a. Poll. |
| Access gating | Any account can create a private app. A public app needs OAuth registration. | n/a | One source says the API comes with the Premium subscription ([apis.io](https://apis.io/apis/simpro/simpro-webhooks-api/)). A partner app needs Simpro's API team ([Supergood](https://supergood.ai/api-report-card/simpro)). **Unverified.** | Turned on by a support request, under AroFlo's API terms of use. |
| Rate limits | Not found. | n/a | Documented under "API Call Limits" (figure not retrieved). | 3.5 MB per response (official). One source claims 2,000 calls a day (**unverified**). |
| Native quote follow-up | Yes. Email and/or SMS, timing set by us. Sends only while the job is still a Quote and the client hasn't replied. Can also mark old quotes Unsuccessful automatically ([update](https://www.servicem8.com/updates/auto-unsuccessful-revival-of-quotes)). | Yes, but fixed: texts at 7 and 14 days after send and 3 days before expiry, plus quote reminder emails. | Not confirmed. | Not confirmed. |
| Native review request | Customer Feedback automation by email or SMS. | None found. | Not confirmed. | Not confirmed. |
| Price (per month) | Starter 29, Growing 79, Premium 149, Premium Plus 349 (per account, not per user). Phone add-on 19. New Office Agent Pro add-on 39 (late Oct 2026). No list-price rise found in 2026 ([PricingSaaS](https://pricingsaas.com/companies/servicem8/diffs/2026W45)). Currency not stated on the tracker; Capterra lists the same numbers in A$. **Unverified.** | Lite from A$48 per user, incl. GST (checked Mar 2026). USD list: Lite 47, Pro 51, Plus 61. On 25 Oct 2026 the price page changed "/mo" to "/user/mo", which reads as a relabel ([Capterra AU](https://www.capterra.com.au/software/152413/tradify), [softwares.com](https://www.softwares.com/software/tradify/pricing)). **Unverified.** | Quote only. | AroFloGo A$39 and AroFlo A$55 per user. Premium A$1,299 (not per user) ([Capterra](https://www.capterra.com/p/166811/AroFlo/pricing/)). **Unverified.** Reported 3-user minimum. |

## Trigger map

| Trigger the checklist needs | ServiceM8 | Tradify | Simpro | AroFlo |
|---|---|---|---|---|
| (a) Job completed → review request from the client's own tool | Native Customer Feedback automation. No integration. | Not native. Manual task on job completion, or the client's separate review or SMS tool. | Webhook on a job status change → the client's review tool, or native if their build has it (check). | Poll completed jobs daily through the API, or a manual task. |
| (b) Quote sent → follow-up at 14/30/60 days | Native quote follow-up with custom timing, so set 14/30/60. | Fixed 7/14 days and 3 days before expiry. Days 30 and 60 are manual tasks. | Webhook on quote sent → the client's tool. Or tasks. | Poll open quotes. Or tasks. |
| (c) New enquiry → response-time measurement | Job created (webhook) vs first activity or note timestamp. Webhooks are UTC but most ServiceM8 times are local, so convert. | Manual: read the enquiry log monthly. | Webhook on lead or job creation. | Poll. |
| (d) Lead source for "cost per job won by lead source" | No native field found. Convention: a job **category** or **badge** per source (e.g. `src:solarquotes`). Read it through the API or a job export. | No field found. Convention: a tag or prefix in the job description. Count manually. | No field confirmed. Many Simpro shops keep the pipeline in a CRM (HubSpot, Salesforce) synced to Simpro ([Simpro partners](https://partners.simprogroup.com/partners/crm-integrations-for-simpro)). Use the CRM's source field, or a Simpro custom field. | No field found. Use a custom field or a task-type convention. |

Rule for all four: we work inside the client's account with access they can remove, and we copy only **totals** into the report (Terms clause 10). Any integration we build (webhook receiver or poller) reads job metadata (status, dates, source tag), never customer names or phone numbers. The client owns the account and the automation.

## Recommendations for the delivery checklists

1. **ServiceM8:** use the native automations first, with no integration. The official MCP server lets a Claude session read jobs with the client's OAuth consent. It's the cleanest route to monthly totals, but it gives the model live access to customer data, so keep it owner-gated and read-only.
2. **Tradify:** don't promise 30/60-day automation. Document the fixed schedule and add manual tasks.
3. **Simpro:** check the client's plan includes API access before quoting any integration. Webhooks are the trigger route.
4. **AroFlo:** ask the client to request API access from AroFlo support. If they don't, the work is manual.
5. **Lead source:** set up a per-source tag convention at onboarding for every client. Without it, "cost per job won by lead source" can't be measured from any of these tools.

## Gaps (not verified)

- Simpro: the webhook event list and payload, its rate limit, and which plan includes the API.
- Whether ServiceM8 job categories or badges show up cleanly in an export for source reporting. Test this on the first client.
- A ServiceM8 forum report that badge add/remove events don't fire. Test before relying on badges as a trigger.
- No AUD price was taken from a vendor's own pricing page.
