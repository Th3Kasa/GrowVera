# Delivery tools: hitting the Founding Offer goal, tracking each service, rank tracking and text-back

Checked 16 Dec 2026. Research only: nothing here was signed up for or bought. US$ are converted at A$1 = US$0.65, and prices exclude GST. **UNVERIFIED** means the claim comes from a third party or couldn't be confirmed. The process these tools serve is `ops/delivery/service-pipelines.md`.

## Summary: what to adopt

| Need | Recommendation | Cost | Status |
|---|---|---|---|
| Founding Offer: instant reply to every Meta lead | **Already built in PR #112** (WS6, flags off): signed `/api/founding-meta` webhook, instant email reply, booked event to Meta, funnel numbers on `/count`. It stores only `leadgen_id` and timestamps | A$0 | Use #112; don't build a second one |
| Founding Offer: SMS follow-ups to leads who don't book (1 hour, 24 hours, 72 hours) | An extension of #112 | about A$0.02 to 0.08 an SMS | **Proposed, owner-gated.** Texting homeowners or storing their details needs Terms 20(j) and 20(k) and Privacy changes first. Booking reminders stay on Cal.com's own workflows (PR #113) |
| Founding Offer: daily spend, cost per lead and cost per booking | A Worker cron reads Marketing API insights into D1; cost per booking = spend ÷ counted bookings | A$0 | **Proposed** |
| Telling Meta which leads booked | #112 sends the booked event. Later stages (E2 to E5) could follow with `lead_id` | A$0 (no fee stated, UNVERIFIED) | Booked: built in #112. Later stages: proposed. Steer by hand either way: see the finding below |
| A pipeline per service | A markdown process per service in `ops/` (`ops/delivery/service-pipelines.md`). Stage tracking goes in D1 after the CRM switch; until then, a private run sheet | A$0 | **Adopt now**. No new Airtable tables: D1 is the production CRM |
| Rank tracking without DataForSEO | SerpBear with serper.dev as the scraper | about A$1.54 per 1,000 queries | Owner choice |
| Map-pack (local grid) checks | Local Falcon pay-as-you-go credits | about A$1.92 per 5×5 scan | Owner decision on the Maps exclusion first |
| Google Business Profile numbers | GBP Performance API (calls, clicks, directions, search keywords) | Free | **Apply now**; access form needed |
| Missed-call text-back | Twilio account in the client's name plus our Worker | about A$15 to 20/mo against A$49 for packaged tools | **Proposed.** Test carrier diverts first |

## A. Hitting 10 booked quote visits in 60 days

| Tool | Licence | A$/mo | Verdict |
|---|---|---|---|
| Our Worker on Meta's `leadgen` webhook, plus a Graph API fetch by `leadgen_id`, into D1 | Our code | 0 | **Use**. 1 to 2 days to build, runs on the stack we have |
| n8n self-hosted (Facebook Lead Ads Trigger) | Sustainable Use License: fair-code, not OSI. Its FAQ allows automations for clients if they never get access | 0 | Fallback only |
| Activepieces (Facebook Leads piece) | MIT | 0 | Keep on hold: forum reports say the piece is unreliable |
| Windmill (AGPLv3), Node-RED (Apache 2.0) | Open source | 0 | Not needed; the Worker does this |
| Meta Conversions API for CRM ("Conversion Leads") | Meta API | 0 (UNVERIFIED) | Send the events, but don't rely on Meta optimising on them |
| Meta CAPI Gateway | Meta, on AWS | about 60 (Meta's US$39 estimate) | No: that's for website pixels |
| Stape | SaaS | 0 to 31 | No: not needed for Instant Forms |
| Marketing API insights via a Worker cron | Meta API | 0 | **Use** |
| Airbyte OSS (Facebook Marketing source) | Core ELv2, source-available | 0 | No: needs at least 2 CPU and 8 GB RAM |
| Metabase, Grafana (AGPL), Superset (Apache 2.0), Evidence (MIT) | Open source | 0 on the VPS | Later if ever: a D1 query page or an Airtable view is enough |

**Findings:**
- **Webhook set-up.**
  - Subscribe the installer's Page to `leadgen` through `subscribed_apps`, using a token from someone with the ADVERTISE task on that Page.
  - Reading leads needs `leads_retrieval`, `pages_manage_ads`, `pages_show_list`, `pages_read_engagement` and `ads_management`.
  - The Page's Leads Access Manager must not block GrowVera's user.
- **App access.** A Business-type app gets Standard Access only for users with a role on the app. Whether that covers a Page owned by the client's business and shared to GrowVera's portfolio is **UNVERIFIED**. Test with the first client. If it fails, the app needs Business Verification and App Review.
- **One webhook URL per app.** Switching between test and production overwrites it (n8n's docs). Keep one production endpoint.
- **Conversion Leads won't optimise at our volume.**
  - Meta's checklist asks for at least 200 leads a month.
  - The optimised stage must happen within 28 days of the lead, at a 1 to 40% rate.
  - Uploads must be daily, and events can be at most 7 days old.
  - One installer chasing 10 bookings won't get near 200 leads a month. So send the events, and steer the campaign by hand with the checkpoints in `service-pipelines.md` §3.4.
- **Make's "21% lower cost per quality lead"** for Conversion Leads is a vendor claim.

**Benchmarks are weak.** None are audited, and none come from Meta for Australian solar or HVAC:

| Source | Figure | Caveat |
|---|---|---|
| WhySolar (Feb 2026) | Facebook/Instagram solar leads cost $20 to $60 and "convert at 5 to 15%" | Sells solar leads; "convert" is undefined |
| Webtonic | Solar CPL $30 to 100; HVAC install $115 to 117 | Looks US-based; currency unclear |
| AU electrician case study | A$28.20 CPL | Agency claim |
| "Contacted within 5 minutes is 9x more likely" | | Traces to an MIT study no one cites as a primary source: UNVERIFIED |

**Planning range used in `service-pipelines.md` §3.1.** This is an assumption, not a benchmark:
- A 10 to 25% lead-to-booking rate means 40 to 100 leads.
- At A$30 to 60 a lead, that's about A$1,200 to 6,000 of the installer's ad spend over 60 days.

**Daily steering numbers:** leads per day, median minutes from lead to first SMS, share of leads booked within 48 hours, and cost per booking.

## B. A pipeline per service

| Tool | Licence | A$/mo | Verdict |
|---|---|---|---|
| **Airtable plus markdown processes in `ops/`** | SaaS | 0 on Free; Team is about 31 to 37 a seat | **Keep** |
| Baserow | Core MIT; Premium is proprietary | 0 self-hosted | Best exit if Airtable's free tier runs out |
| NocoDB | Sustainable Use License since 9 Jan 2026 (no longer OSI) | 0 | Second choice |
| Twenty CRM | AGPLv3 plus commercial files | 0 | Keep on hold (`docs/STACK.md`): adds Postgres and Redis |
| EspoCRM (AGPLv3), Odoo Community (LGPLv3, not re-checked) | Open source | 0 | More than we need |
| Plane (AGPL), Huly (EPL-2.0), Taiga (MPL-2.0) | Open source | 0 | No: built for software teams |
| Kestra (Apache 2.0), Windmill (AGPLv3) | Open source | 0 | No: workflow engines, not stage trackers |
| Cal.com routing forms | SaaS | needs Teams, about 18.50 a user | Only if Instant Form questions aren't enough |

**Airtable Free limits** (official page): 1,000 records per base, 100 automation runs, and **1,000 API calls per workspace a month**.

The owner has confirmed Cloudflare D1 as the production CRM (switch pending, `docs/hosting/d1-plan.md`). So the general research answer, "Airtable plus markdown", becomes "D1 plus markdown" here:
- D1 is the system of record for events and, after the switch, for stage tracking.
- Airtable only matters until the switch.
- Baserow stays the open-source option if a spreadsheet-style view over the data is ever wanted.

## C. Alternatives to DataForSEO

| Tool | Cost | What it does | Verdict |
|---|---|---|---|
| SerpBear + **serper.dev** | US$1 per 1,000 queries (about A$1.54). Smallest pack US$50 (A$77), and credits last 6 months. 2,500 free queries (third-party sources) | Organic ranks | **Default scraper** if DataForSEO is dropped |
| SerpBear + ValueSERP | US$2.50 per 1,000, pay as you go | Organic ranks | Backup |
| SerpBear + SearchApi / HasData | From US$40 / US$29 a month | Organic, plus AI Overviews on SearchApi | Only if AI Overview data is needed |
| SerpBear + ScrapingRobot, ScrapingAnt, SpaceSerp | Free | | SerpBear's README marks these "Doesn't work Anymore" |
| Local Falcon | Starter US$24.99 (A$38) for 7,500 credits, about 300 5×5 scans. Pay as you go US$0.05 a credit, so a 5×5 scan is about A$1.92, and credits never expire | Map-pack geo-grid | Best value for map-pack scans |
| BrightLocal Track | US$41 per location a month (A$63); prices rose 1 Jul 2026 | Ranks, grid, citations | Too dear per client for now |
| **GBP Performance API** | Free | Daily impressions, calls, website clicks and directions; monthly search keywords | **Apply now.** Needs a profile verified for 60+ days, a website and the access form. Quota is 0 until approved |
| SerpTrail (SerpApi) | SerpApi from US$50/mo; licence not stated | Ranks plus AI Overviews, no map grid | Not worth it |

**Example:** 10 clients × 3 keywords × one monthly 5×5 grid is 30 scans. That's about A$58 pay-as-you-go, or A$38 on Starter.

**Owner decision needed.** Geo-grid tools, and serper's `/maps` endpoint, query Google Maps results. `docs/STACK.md` excludes Maps scrapers because of address harvesting. Decide whether that exclusion also covers rank checks of a client's own listing.

## D. Missed-call text-back and speed-to-lead

| Option | Cost | Notes | Verdict |
|---|---|---|---|
| **Twilio in the client's name, plus our Worker** | AU mobile number US$8.25/mo (A$12.70); SMS out US$0.0515 a segment (A$0.08); inbound voice US$0.01 to 0.05 a minute. The pricing page shows "$" without naming the currency | Needs a regulatory bundle: an AU address (no PO box), ABN or registry extract, and a website. Review takes up to 3 business days. The installer diverts calls on no answer, busy or unreachable to the number; the Worker texts the Cal.com link and alerts the installer | **Build.** About A$15 to 20/mo for ~30 missed calls |
| Mobile Message (AU) | A$0.02 an SMS. First number free; extra numbers A$100 a year | SMS only, so it can't detect missed calls | Good for the Meta-lead SMS follow-ups |
| Telnyx | AU numbers from US$2/mo; AU SMS rate UNVERIFIED | Less AU documentation | Maybe later |
| ClickSend / Cellcast | Rates not confirmed; Cellcast A$0.03 per a third party | SMS | No clear advantage |
| Sinch MessageMedia | About A$45 to 49/mo entry (third-party listings) | Packaged | No |
| Tradie Texts | A$49/mo | Can't text withheld numbers or landlines | The price to beat |

**Compliance:** ACMA's SMS Sender ID Register is live. Unregistered alphanumeric sender IDs show "Unverified". Sending from the client's own virtual mobile number avoids that.

**Test before selling:**
- Whether the caller's number survives the carrier divert.
- Whether the installer's mobile plan charges for diverts.

**Effect on the site if adopted:** `TEXT_BACK_MONTHLY_AUD` (A$40 to 49) in `src/lib/plans.ts` would change. That is a public price line, so the owner decides.

## Sources (all checked 16 Dec 2026)

- n8n licence FAQ: https://docs.n8n.io/n8n-community-license/community-license/license-faq ; Facebook Lead Ads node: https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.facebookleadadstrigger/
- Activepieces piece: https://www.activepieces.com/pieces/facebook-leads ; forum: https://community.activepieces.com/t/cant-connect-facebook-leads/3183
- Windmill licence: https://raw.githubusercontent.com/windmill-labs/windmill/HEAD/LICENSE ; Node-RED: https://nodered.org/about/license/
- Meta lead webhooks: https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lead-ads/quickstart/webhooks-integration ; retrieving leads: https://developers.facebook.com/docs/marketing-api/guides/lead-ads/retrieving ; access levels: https://developers.facebook.com/docs/graph-api/overview/access-levels/ ; access verification: https://developers.facebook.com/docs/development/release/access-verification/
- Conversions API for CRM: https://developers.facebook.com/documentation/ads-commerce/conversions-api/conversion-leads-integration ; payload: https://developers.facebook.com/documentation/ads-commerce/conversions-api/conversion-leads-integration/payload-specification ; Make claim: https://www.make.com/blog/meta-make-conversions-api-for-crm
- CAPI Gateway cost: https://developers.facebook.com/documentation/ads-commerce/gateway-products/gateway-aws-ecs-express/architecture ; Stape: https://stape.io/price
- Marketing API rate limits: https://developers.facebook.com/docs/marketing-api/overview/rate-limiting
- Airbyte: https://docs.airbyte.com/integrations/sources/facebook-marketing ; https://discuss.airbyte.io/t/updating-cpu-limitation-in-abctl/7847
- BI licences (third party): https://posthog.com/blog/best-open-source-business-intelligence-tools
- Benchmarks: https://www.whysolar.com.au/blog/solar-lead-generation-australia ; https://www.webtonic.io/blog/solar-energy-facebook-ads-statistics ; https://www.webtonic.io/blog/hvac-facebook-ads-statistics ; https://www.superads.ai/facebook-ads-costs/cost-per-lead/energy-and-mining/australia ; https://golden-marketing.pages.dev/blog/facebook-ads-for-electricians ; https://leadsync.me/blog/speed-to-lead/
- Airtable plans: https://support.airtable.com/docs/airtable-plans ; NocoDB: https://nocodb.com/docs/self-hosting/license ; Baserow: https://baserow.io/blog/baserow-business-model ; Twenty: https://isitreallyfoss.com/projects/twenty ; Plane: https://plane.so/open-source ; Taiga: https://community.taiga.io/t/whats-taigas-open-source-license/138 ; Huly: https://openapps.pro/apps/huly ; Cal.com: https://cal.com/pricing
- SerpBear: https://github.com/towfiqi/serpbear ; Serper: https://apiserpent.com/blog/serper-pricing-credits-explained ; SearchApi: https://hackceleration.com/labs/pricing-index/serp-api-pricing ; Local Falcon: https://www.localfalcon.com/pricing ; BrightLocal: https://www.brightlocal.com/pricing/ ; GBP API: https://developers.google.com/my-business/reference/performance/rest , https://developers.google.com/my-business/content/prereqs ; SerpTrail: https://dev.to/serpapi/introducing-serptrail-a-self-hosted-seo-and-geo-rank-tracker-for-your-business-3hl6
- Twilio AU SMS: https://www.twilio.com/en-us/sms/pricing/au ; voice: https://www.twilio.com/en-us/voice/pricing/au ; regulatory: https://www.twilio.com/en-us/guidelines/au/regulatory ; Telnyx: https://telnyx.com/phone-numbers/australia.md ; Mobile Message: https://www.mobilemessage.com.au/pricing ; Tradie Texts: https://www.capterra.com.au/software/1107672/Tradie-Texts ; ACMA: https://www.acma.gov.au/articles/2026-06/sms-sender-id-register-goes-live-help-protect-australians-scams
