# WS3 research: spam enforcement, B2B cold email, telemarketing standard, SMS sender IDs

Checked 12 Dec 2026 (AEDT) by the WS3 session. Method: last30days v4.10.0 (Reddit, YouTube, TikTok, Hacker News, Digg, News RSS; X not configured; window 12 Nov to 12 Dec 2026), then web search preferring acma.gov.au. Not legal advice.

**Limits.** acma.gov.au refuses automated page reads (HTTP 403 on 12 Dec), so ACMA pages below are known from search-engine extracts and news re-publication, not read in full. Community evidence for Australian spam law is thin: the cold-email subreddits are US-centred and none of the 32 items in the window discussed the Spam Act.

## Q1. ACMA spam enforcement in the last 30 days; guidance on B2B cold email or AI-written email

| Finding | Source | Confidence |
|---|---|---|
| SpinTel paid A$653,400 for more than 32,000 commercial emails to **former customers** without consent; 3-year court-enforceable undertaking (dated 8 Oct 2026), announced 4 Nov 2026. | [ACMA, Nov 2026](https://www.acma.gov.au/articles/2026-11/spintel-pays-653k-penalty-spamming-former-customers) (title and extract via search; page 403 to fetch), [PPC Land](https://ppc.land/australian-regulator-fines-spintel-653-400-for-spamming-former-customers/) | High (matches the report) |
| No new ACMA spam infringement notice found dated 13 Nov to 12 Dec 2026. The ACMA's own line: over A$11 million in spam penalties in the last 18 months. Earlier 2026: Latitude Finance A$3.96m (Apr 2026); Lululemon A$702,900 (date disputed between Dec 2025 and Mar 2026). | [ACMA investigations list](https://www.acma.gov.au/investigations-spam-and-telemarketing), [Hall & Wilcox](https://hallandwilcox.com.au/news/regulator-cracks-down-heavy-fines-for-spam-act-violations/) | Medium: a December notice may not be published yet |
| No ACMA guidance specific to B2B cold email or AI-written email was published in the window. The Spam Act has no AI-specific rule; an AI-written commercial email is treated like any other (consent, identification, unsubscribe). | Search of acma.gov.au and news, 12 Dec | Medium (absence of evidence) |
| Spam Act compilation: no amendment after the 2016 compilation found (unchanged from `docs/growth/law-check.md`). | legislation.gov.au via search | Medium |

## Q2. Telemarketing and research calls standard remake

| Finding | Source | Confidence |
|---|---|---|
| ACMA opened consultation on a draft remade standard on **8-9 Dec 2026**; submissions close **31 Jan 2027** (midnight AEDT). The 2017 standard expires **1 Apr 2027** unless remade; the ACMA must keep one in place (Telecommunications Act s125A(4)). | [ACMA, 8 Dec 2026](https://www.acma.gov.au/articles/2026-12/acma-invites-views-telemarketing-and-research-call-standards) (via News RSS), [Mirage News, 9 Dec](https://news.google.com/rss/articles/CBMiiwFBVV95cUxOZlYwYlFHN01NcDd4UmZlRTdGOUp3aGtpUUFEbFJXVi1LU2hETEdwLWZhYjl5dTAxSjVsbmFrbTU2V1dBUXJVLS1haGh0ZVh6SjExaTJrLVZycDNORUFtWEx1SmNHQTdMWnN4b3ZNdHJ5WGNZRVIyMTJpenREMzc4Rm1Ra09WYzdBV2ZZ?oc=5), [MediaNama](https://world.medianama.com/australia-proposes-disclosure-when-telemarketing-calls-use-ai-or-synthetic-voices/) | High |
| Draft adds an **opening disclosure** when any part of a call uses a recorded or synthetic voice or an AI system, and a duty to **keep compliance records**. Covers all telemarketing and research calls, including calls exempt from the Do Not Call Register Act. | Same | High |
| Solar, insurance and electricity were the most-complained-about industries in an ACMA telemarketing report (Aug 2026), per a marketer's TikTok. | [TikTok @revelloughlin, 21 Nov](https://www.tiktok.com/@revelloughlin/video/7710482336491605268) | Low (unverified secondary) |

**For GrowVera:** no calls, human or AI (PLAN.md). Relevant only to client work: a client using an AI receptionist or outbound AI caller would need the disclosure once the new standard starts. Inbound missed-call text-back is SMS, not a telemarketing call.

## SMS sender ID register (brief fact, re-checked)

From **1 Jul 2026**, alphanumeric sender IDs must be registered; unregistered IDs show as "Unverified". Telcos can only offer sender-ID services to organisations with an **ABN**, ABR details must be current, and a business using several providers authorises each one. | [ACMA: sending texts with your business name](https://www.acma.gov.au/sending-text-messages-your-business-or-organisation-name), [business.gov.au](https://business.gov.au/news/new-rules-for-businesses-sending-text-messages), [ACMA register user guide, Dec 2025](https://www.acma.gov.au/sites/default/files/2026-01/SMS%20Sender%20ID%20Register%20user%20guide%20for%20businesses%20and%20organisations_Dec%202025.pdf) | High

**For GrowVera:** missed-call text-back runs on a tool the client owns, so the **client** registers its own sender ID (its ABN) through that tool's provider. A text sent with the sender ID of another organisation needs that organisation registered and approved (ACMA "sending texts for another organisation").

## Changed since the 13 Dec 2026 report

- Nothing contradicts the report on spam or calls. Two details added: the consultation **closes 31 Jan 2027**; the draft also requires **compliance records**.
- No B2B- or AI-specific ACMA guidance appeared; the report's rules stand.
