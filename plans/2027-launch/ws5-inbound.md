# WS5: Inbound content, data study, LinkedIn and partners

**Goal:** inbound demand that doesn't depend on cold email: one data study, five problem-led guides with deadlines, a LinkedIn cadence and a partner list, all on GrowVera's own domain. Owned files: see `PLAN.md`. Append-only in `src/lib/site.ts` (new sitemap entries).

## Content to ship (from the report's keyword strategy and channel ranking)

| Page | Cluster / why | Priority | When |
|---|---|---|---|
| `/battery-rebate-2027-installers` | "battery rebate changes installers 2027". Dated explainer of the 1 Jan, 1 Mar, 1 Apr 2027 step-downs from the installer's side; updated at each step-down; linked from /solar-and-battery | 1 (dated) | Publish by 12 Jan |
| `/research/<slug>` data study: "100 Sydney installers on a phone" | Mini-check 100 Sydney installers: share with no tap-to-call, median reviews, how often AI named anyone. Aggregates only; cells under 5 suppressed; methodology + real N + date. Pitch to SolarQuotes, EcoGeneration, RenewEconomy | 1 | Data by 11 Jan, publish 12-22 Jan |
| `/shared-vs-exclusive-solar-leads` | "shared solar leads", "SolarQuotes leads worth it", "cost per solar lead" | 1 | 27 Jan-19 Feb |
| `/leads-going-cold` | "solar leads going cold", "tradie lead follow up" | 1 | 27 Jan-19 Feb |
| `/missed-calls` | "missed call text back tradies": owning the tool vs renting an agency | 2 | Feb |
| `/google-reviews-for-installers` | "get more Google reviews tradie", review request template (no gating/incentives) | 2 | 22 Feb-2 Apr |
| HVAC hook (section or page) | "air conditioner discount NSW 2027", Safeguard incentive to June 2027 | 2 | Jan |

Rules: no city/suburb pages until there are clients there (doorway-page policy). Visible author (Basem) and updated date on every guide; Article JSON-LD. Check each term's volume in Keyword Planner or Search Console before writing (note in PR if unavailable). Websites are 42% of local AI citations (BrightLocal), so guides stay on growvera.com.au. No invented stats; every figure sourced and dated. Build pages to WS1's design system; drafts can ship `noindex` until Basem approves (flag per page).

## Data study pipeline

`pipeline/leadgen/study.ts` and `src/app/research/[slug]` exist (noindex until `approved: true`). Feed it from WS4's mini-check output (coordinate the JSON shape in your PR). The study run itself needs the Places key (Basem): build it fixture-first, then a "run on 100" command.

## LinkedIn and partners

- `ops/linkedin/`: a 4-week calendar of 3 posts a week from anonymised Scorecard findings and the study (drafts through `growvera-copy`; Sonnet-style check for anything identifiable). Basem picks and posts by hand; no automation tools (LinkedIn terms).
- `ops/partners/`: target list and outreach drafts for quoting/CRM software firms, wholesalers, STC traders, trade accountants; offer a co-hosted "winning jobs as the rebate steps down" session or a referral fee. Partner emails follow the Spam Act rules (WS3).
- Trade Facebook groups: answer, never pitch (playbook only).
- Chrome tasks → `docs/handoffs/chrome-tasks.md`: GrowVera Google Business Profile setup (service-area business, no home address shown, no keyword-stuffed name; follow `ops/seo/google-business-profile.md`), LinkedIn company page posts.

## Research questions (last30days, then web)

1. Battery rebate and NSW HVAC incentive status right now: any change since 11 Dec; installer and homeowner reactions (Reddit r/AusSolar, Whirlpool, YouTube, TikTok).
2. What installers ask about shared vs exclusive leads, missed calls and reviews in the last 30 days (exact phrasing for H2s/FAQs).
3. Which installer-facing publications/newsletters take data stories now (SolarQuotes blog, EcoGeneration, RenewEconomy, One Step Off The Grid) and recent examples.
4. Competing content already ranking for each cluster; gaps to beat.
5. LinkedIn organic reach changes for small B2B accounts in the last 30 days.

## Done when

- The rebate explainer and study page ship (study shows "data pending" until the real run), with sources, dates, JSON-LD, sitemap entries; other guides drafted (noindex until approved).
- `seo:check`, `landing-check` (similarity < 0.4 across pages), `link-check`, build pass. Copy through `growvera-copy`.
- LinkedIn calendar, partner list and Chrome tasks written.
