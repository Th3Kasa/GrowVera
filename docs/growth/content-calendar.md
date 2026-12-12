# Content calendar: inbound (WS5)

Owner: Basem. Written 12 Dec 2026 by WS5 from the launch brief (`plans/2027-launch/ws5-inbound.md`). Research: `docs/research/2026-12-ws5-*.md`.

All guides live on growvera.com.au (websites are a large share of what local AI answers cite, so we don't publish them elsewhere first). No suburb or city pages until there are clients there. A guide is indexed only after Basem sets `approved: true` in `GUIDE_ROUTES` (`src/lib/site.ts`).

| Page | Status (12 Dec 2026) | Publish | Re-check dates |
|---|---|---|---|
| `/battery-rebate-2027-installers` (with the NSW air conditioner section) | Built, `approved: true` (indexed once merged) | By 12 Jan 2027 | 2 Jan, 2 Mar, 2 Apr 2027; when the March/April regulations are made; when CER publishes quarterly factors |
| `/research/sydney-installers-on-a-phone` | "Data pending" page, noindex | Data by 11 Jan; publish 12-22 Jan after approval | On approval |
| `/shared-vs-exclusive-solar-leads` | Draft, noindex | 27 Jan-19 Feb | Before approval: Keyword Planner volume |
| `/leads-going-cold` | Draft, noindex | 27 Jan-19 Feb | Before approval |
| `/missed-calls` | Draft, noindex | Feb | Before approval |
| `/google-reviews-for-installers` | Draft, noindex | 22 Feb-2 Apr | Before approval: re-read the ACCC page (it blocked our fetcher) |

## Before approving a guide

1. Read it start to finish. Change anything that doesn't sound like you.
2. Check each source link still says what the page says it does; update the dates.
3. Check the search term in Keyword Planner or Search Console (not done by WS5: needs your Google login).
4. Set `approved: true` in `GUIDE_ROUTES` and add the path to `ROUTE_LASTMOD` (both `src/lib/site.ts`), bump `updated` in `src/app/research/_guide/registry.ts`, remove the `alternates`/`robots` overrides from the page's `page.tsx`, then run `npm run seo:check`.

## Distribution

- LinkedIn: `ops/linkedin/calendar-2027-q1.md` (3 a week, from 13 Jan).
- Study pitch: `docs/research/2026-12-ws5-publications.md` (after the data exists).
- Partners: `ops/partners/` (sessions on the rebate dates).
- Trade Facebook groups: `ops/seo/facebook-groups.md` (answer, never pitch).

## Later ideas (not scheduled)

- Quarterly STC factor table once CER publishes it (update the rebate page, not a new page).
- HVAC-only guide if the NSW air conditioner section draws enquiries.
