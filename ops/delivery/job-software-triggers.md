# Job software triggers: delivery reference

Reference for setting up triggers in the job software a client already owns: ServiceM8, Tradify, Simpro and AroFlo. Use it with the client's written scope.

**Rules for every item**

- Work only from the written scope.
- We work inside the client's account, with access they can remove. The client owns the account and any automation.
- Copy only totals into reports (Terms clause 10).
- Any integration reads job metadata only: status, dates and the source tag. It never reads customer names or phone numbers.
- Nothing is sent to the client's customers until the client approves the exact wording in writing (Terms clause 3).

## What each tool supports

| | ServiceM8 | Tradify | Simpro | AroFlo |
|---|---|---|---|---|
| API | REST. OAuth 2 for public apps. API keys for private use. | No public API. | REST v1.0 on a per-customer host. OAuth 2 or API keys. | REST API v3.0. Access needs a support request to AroFlo. |
| Webhooks | Yes, through webhook subscriptions. Retries for up to 72 hours. Times are UTC. | No. | Yes, under System > Setup > API > Webhook Subscriptions. Signing secret. | No. Poll instead. |
| Native quote follow-up | Yes. Timing can be set to 14, 30 and 60 days. Sends only while the job is still a quote and the client has not replied. | Yes, but fixed: 7 and 14 days after sending, and 3 days before expiry. Cannot be changed. | Not confirmed. | Not confirmed. |
| Native review request | Customer Feedback automation, by email or SMS. | None found. | Not confirmed. | Not confirmed. |
| Access notes | Any account can create a private app. A public app needs OAuth registration. | Integrates only with its own connectors (Xero, QuickBooks Online, MYOB, Stripe, Google Calendar). | API access may depend on the plan. Unverified. Check before quoting any integration. | Turned on by AroFlo support, under its API terms. Any trigger must poll. |

**ServiceM8 MCP server:** ServiceM8 runs an official hosted MCP server with OAuth sign-in. It stays off unless Basem approves it. If approved, it is read-only and owner-gated, because it gives the model live access to customer data.

## Trigger map

Each cell gives the method: native, webhook, poll or manual task.

| Trigger | ServiceM8 | Tradify | Simpro | AroFlo |
|---|---|---|---|---|
| Job completed: review request from the client's own tool | Native (Customer Feedback). | Manual task at job completion, or the client's own review or SMS tool. | Webhook on a job status change, to the client's review tool. Check whether their build has this natively. | Poll completed jobs daily, or a manual task. |
| Quote sent: follow-up at 14, 30 and 60 days | Native, with 14, 30 and 60 days set. | Native at 7 and 14 days. Days 30 and 60 are manual tasks. | Webhook on quote sent, or tasks. | Poll open quotes, or tasks. |
| New enquiry: response time | Webhook on job creation, compared with the first activity or note. Convert UTC to local time. | Manual. Read the enquiry log each month. | Webhook on lead or job creation. | Poll. |
| Lead source: cost per job won by source | Category or badge per source. Read through the API or a job export. | Tag or prefix in the job description. Count by hand. | CRM source field, or a Simpro custom field. | Custom field, or a task-type convention. |

## Lead source convention (all four tools)

No vendor documents a native lead-source field that we could confirm. The report's headline needs one set up in the client's tool.

- Agree a fixed list of sources with the client at onboarding. Example tags from the plan: `src:solarquotes`, `src:hipages`, `src:google-ads`, `src:meta-ads`, `src:website`, `src:phone`, `src:referral`, `src:repeat`.
- Every new job gets one source tag from that list when it is created.
- Each month, count jobs won by source. Add the spend per paid source from the client's invoices. Report the totals only.
- Test on the first client. One ServiceM8 forum report says badge changes do not fire events. Do not use badges as a trigger until tested. Also check that categories or badges show cleanly in an export.

## Gaps

- Simpro: the webhook event list and payload, its rate limit, and which plan includes the API.
- AroFlo: rate limits. The official figure is 3.5 MB per response. One source claims 2,000 calls a day. Unverified.
- No AUD price was taken from a vendor's own pricing page. This file does not quote prices. Check each vendor's pricing page at sign-up.
- Any integration we build is a separate item with its own written scope.
