# WS5 research: battery rebate and NSW air conditioner incentives

- Checked: 12 December 2026 (AEST), by the WS5 session.
- Method: last30days engine (Reddit, YouTube, TikTok, Instagram, News RSS; window 12 Nov to 12 Dec 2026; News RSS partly rate-limited) plus primary-source fetches (Clean Energy Regulator, energy.nsw.gov.au). DCCEEW's program page returned HTTP 403 to the fetcher and was not read.
- Raw engine output: kept locally by the session, not committed.

## What changed since the 13 Dec 2026 report

The report's "1 Jan, 1 Mar, 1 Apr 2027 step-downs" hold. The detail is now primary-sourced:

| Date (installation) | Change | Source | Status |
|---|---|---|---|
| until 31 Dec 2026 | STC factor 6.8 per usable kWh; tiers 0-14 kWh 100%, 14-28 kWh 60%, 28-50 kWh 15% | CER solar-batteries page (updated 11 Dec 2026); CER news 13 Dec 2025 (tiers from 1 May 2026) | In force |
| 1 Jan 2027 | Factor 5.7 (about 16% fewer STCs on the same battery) | CER schedule "STC factors per kWh by year" | Published schedule |
| 1-31 Mar 2027 | 14-28 kWh tier applied at 30% (was 60%) | CER news "Changes announced to the Cheaper Home Batteries Program", 11 Dec 2026 | Subject to regulations being made |
| from 1 Apr 2027 | Only the first 25 kWh earns STCs; 14-25 kWh at 30%; factor "will reduce quarterly" | same | Subject to regulations; quarterly values not published on 12 Dec |
| 31 Dec 2029 | Program ends, 12 months earlier than planned | same | Announced |

- Reason given: "these program adjustments are responding to declining prices for batteries" (CER release, 11 Dec 2026).
- The old half-yearly schedule (5.2 from 1 Jul 2027, down to 2.1 in Jul-Dec 2030) is still on the CER pages with a note that it "has not been updated to reflect changes announced on 11 December 2026". Do not quote 5.2 or later values as current.
- CER: "An STC calculator reflecting the changes will be available in mid-December."
- Which date counts: CER ties the certificate count to the installation date. The Dec 2026 release says "All other existing aspects of program eligibility will remain the same."
- Solar PV (SRES): the deeming period is 5 years for 2026 installs and 4 years for 2027 installs (CER calculate-entitlements page, updated 11 Dec 2026), so PV certificates fall about 20% on 1 Jan 2027.
- Context (not used on the page, secondary sources only): MYEFO (budget update, around 10-11 Dec 2026) books a $3.2 billion saving from the changes (The Canberra Files video, r/InSnipNews thread). Minister Bowen's TikTok (10 Dec 2026) says more than 650,000 batteries installed under the program.

## NSW air conditioners

- Standard Energy Savings Scheme discount ("Upgrade your air conditioner", updated 6 Feb 2026): "up to $550 if you install a new 6kW air conditioner system", "up to $560 if you replace an old air conditioner with a 6kW split system". Applied upfront on the quote through an Accredited Certificate Provider (ACP).
- Safeguard Acceleration Program (program page updated 8 Dec 2026): contracted ACPs pay a higher certificate price in targeted regions "until June 2027 or until funding is exhausted. After June 2027, installers can continue to access Energy Security Safeguard incentives at the standard market value." Air-conditioner ACPs listed: Ecovantage, EC Focus, National Carbon Bank of Australia, Freewatts, Demand Manager, Electric Future.
- /aircon-discount (updated 3 Dec 2026): "Complete your installation by 30 June 2027"; nomination form signed before payment or work; eligible postcodes 2259, 2262, 2264, 2265, 2267, 2278, 2280-2287, 2289-2300, 2302-2308, 2311, 2318, 2320-2327, 2330, 2333-2337, 2421, 2500, 2502, 2505, 2506, 2525-2530 (Central Coast north, Lake Macquarie, Newcastle, Hunter, Illawarra: our reading, the page names no regions). No dollar figure for the higher discount is published.
- The report's "Safeguard incentive to June 2027" holds.
- Unverified: Energy Matters (11 Dec 2026) reports a factor of 5.0 from 1 April 2027. CER had not published quarterly values on 12 Dec, so the page shows none.

## Installer and homeowner reaction (last 30 days)

- Community evidence is thin and mostly political. Two Reddit posts on 12 Dec (r/Powerwall, r/TeslaAustralia) break down the 1 Jan, 1 Mar and 1 Apr dates; r/Aus_RenewableEnergy (3 Dec) asked whether the program would survive 2027.
- Installer TikToks (6-7 Dec) push "confirm the install date in writing before Christmas" and "about 16% less off the same battery in January". Our page states the date rule without urgency language (`src/lib/claims.ts` bans it).
- Precedent: before the 1 May 2026 change SolarQuotes reported reputable installers booked out until May. Used on the page as a sourced example, not a forecast.

## Sources

- https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program (11 Dec 2026)
- https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries (updated 11 Dec 2026)
- https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-technology-certificates/calculate-small-scale-technology-certificate-entitlements (updated 11 Dec 2026)
- https://cer.gov.au/news-and-media/news/2025/december/changes-to-cheaper-home-batteries-program (13 Dec 2025)
- https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/upgrade-your-air-conditioner (updated 6 Feb 2026)
- https://www.energy.nsw.gov.au/safeguard-acceleration-program (updated 8 Dec 2026)
- https://www.energy.nsw.gov.au/aircon-discount (updated 3 Dec 2026)
- https://www.energymatters.com.au/renewable-news/federal-battery-rebate-cuts-2027/ (11 Dec 2026)
- https://www.solarquotes.com.au/blog/battery-rebate-scramble-installers-booked-out-may/
- https://www.reddit.com/r/Powerwall/comments/1yiya96/breakdown_of_the_2027_australian_cheaper_home/ (12 Dec 2026)
- https://www.reddit.com/r/Aus_RenewableEnergy/comments/1ybn14s/home_battery_rebate/ (3 Dec 2026)
- https://www.youtube.com/watch?v=UmYKU-VbUkU (11 Dec 2026)
- https://www.tiktok.com/@backontools.com.au/video/7716125697810451713 (6 Dec 2026)

## Re-check

Re-run on 2 Jan, 2 Mar and 2 Apr 2027, and when the regulations are made or the quarterly factors are published. Update `src/app/battery-rebate-2027-installers/content.ts` and `updated` in `src/app/research/_guide/registry.ts` plus `ROUTE_LASTMOD` in `src/lib/site.ts`.
