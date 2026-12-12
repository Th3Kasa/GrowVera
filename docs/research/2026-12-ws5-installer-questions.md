# WS5 research: installer questions and competing content (leads, follow-up, missed calls, reviews)

- Checked: 12 December 2026. Brief research questions 2 and 4.
- Method: last30days engine (Reddit, YouTube, TikTok, Instagram, HN, Digg, News RSS; 12 Nov to 12 Dec 2026) plus web search. The web search tool runs from the US and is not Google AU: "ranking" below is result order, not verified Australian positions.
- Keyword volumes: not checked. Keyword Planner and Search Console need Basem's Google login (see PR "Basem to do").

## What installers are asking (last 30 days)

Community evidence is thin. The engine found almost nothing Australian on shared vs exclusive leads, missed calls or review requests in the window; most hits were off-topic (UK solar, US sales coaching). We did not invent phrasing from it. H2s use plain trade words from the brief and the growvera-copy voice ("quotes going quiet", "on the tools", "cost per job won").

## Competing content by cluster

| Cluster | What ranks (result order) | Gap our guide fills |
|---|---|---|
| shared solar leads / SolarQuotes leads worth it / cost per solar lead | Lead sellers: whysolar.com.au (blog 18 Feb 2026, sells leads), solarquotes.com.au supplier pages, solarproof.com.au, whatsthedamage.com.au, solarcalculator.com.au | Every result sells leads; close rates (e.g. 8-15% shared vs 25-35% exclusive) are unsourced seller claims and internally inconsistent. Nobody shows the cost-per-job-won sum or a neutral question list. |
| solar leads going cold / tradie lead follow up | Mostly US SaaS (aurorasolar.com, energysage, solarpowerworldonline.com), AU agency/coach blogs with unsourced stats | No Australian context: rebate dates, Spam Act rules for follow-up texts. Few copyable templates. |
| missed call text back tradies | Vendor listings (Tradie Texts, missedcalls.com.au, vocphone.com, Rockmelon), pricing roughly $35-$299/month per vendor pages | No neutral guide: DIY options, own-vs-rent questions, Spam Act line between a reply and an ad. |
| get more google reviews tradie | SaaS (Birdeye, Tradify, Square), agency templates | Few cite Google's own no-gating/no-incentive rules or the ACCC. |
| battery rebate changes installers 2027 | Energy Matters (11 Dec 2026), RenewEconomy (11 Dec 2026), SolarQuotes, CHOICE, CER | All consumer-facing; none tells installers how the install-date rule affects open quotes. |
| air conditioner discount NSW 2027 | energy.nsw.gov.au pages, Solar Choice, Energy Matters, a council page | Government pages are written for households; none explains to installers the ACP partnering and the 30 June 2027 install cut-off. |

## Rules used in the guides

- Google Maps user contributed content policy (https://support.google.com/contributionpolicy/answer/7400114): merchants must not offer incentives, discourage negative reviews or "selectively solicit positive reviews", require staff to collect a number of reviews, or pressure customers on the premises. Asking for genuine reviews is allowed.
- Google Business Profile "Tips to get more reviews" (https://support.google.com/business/answer/3474122): incentives are "strictly prohibited".
- ACCC managing online reviews: the site returned 403; the guide keeps to the widely published points (don't suppress genuine negative reviews; don't mislead with a selection) and links the page for readers. Basem or WS3 should confirm against the live page before the guide is approved.
- ACMA (https://www.acma.gov.au/avoid-sending-spam and the May 2024 unsubscribe fact sheet): consent, sender identification accurate for 30 days, working unsubscribe honoured within 5 working days, "Reply STOP" sample wording, any promotional content or link makes the whole message commercial.

## Claims-gate finding

`src/lib/claims.ts` flags the plural phrase "missed calls" (and "lost leads") as a loss claim. The `/missed-calls` guide therefore says "unanswered calls" and "missed-call text-back". If Basem wants the phrase "missed calls" in copy, that is a WS2 change to `claims.ts` (flagged in the PR).

## Sources

- https://www.whysolar.com.au/blog/exclusive-vs-shared-solar-leads (18 Feb 2026, seller)
- https://www.whysolar.com.au/blog/solar-leads-cost-australia (seller)
- https://aurorasolar.com/dont-give-up-too-soon-on-solar-leads-or-referrals (US SaaS)
- https://www.producthunt.com/products/missedcalls-com-au (vendor)
- https://birdeye.com/au/resources/guides/get-more-google-reviews-a-no-nonsense-guide-for-australian-enterprises-and-multi-location-brands (SaaS)
- https://www.energymatters.com.au/renewable-news/federal-battery-rebate-cuts-2027/ (11 Dec 2026)
- https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/ (11 Dec 2026)
- https://www.energy.nsw.gov.au/aircon-discount (updated 3 Dec 2026)
