# WS2 research: installer lead costs and the battery rebate step-downs

**Date checked:** 12 Dec 2026
**Questions:** WS2 Q3 (what AU solar, battery and ducted-HVAC installers say in the last 30 days about SolarQuotes and hipages lead costs, shared leads, lead spend per won job, and the battery rebate cut) and WS2 Q4 (Cheaper Home Batteries Program step-downs in 2027).
**Feeds:** Scorecard v2 question "how many open battery quotes install after 1 Mar or 1 Apr 2027" and the rebate re-quote message.

## Method

1. **last30days engine run 1 (Q3).** v4.10.0, local, planned run, window 12 Nov to 12 Dec 2026. Topic "SolarQuotes hipages installer lead costs and battery rebate cut". Subreddits r/solar, r/AusSolar, r/AusFinance, r/sparkies, r/AusRenovation, r/AusElectricians. TikTok hashtags #solarinstaller, #homebattery, #batteryrebate. Four subqueries: SolarQuotes leads, hipages lead cost, lead cost per sale, rebate cut. Returned 14 Reddit threads, 2 YouTube videos, 20 TikToks and 5 news items. **None of them was an installer talking about SolarQuotes or hipages lead prices, shared leads or cost per won job.** The Reddit threads were homeowner quote questions. The TikToks were mostly overseas installer promos. Raw file: `~/Documents/Last30Days/solarquotes-hipages-installer-lead-costs-and-battery-rebate-cut-raw-v3.md`.
2. **last30days engine run 2 (Q4).** Same window. Topic "Cheaper Home Batteries Program rebate step-downs 2027". Subreddits r/AusSolar, r/Aus_RenewableEnergy, r/AusFinance, r/sparkies, r/AusElectricians, r/australia. Returned 16 Reddit threads, 6 YouTube videos, 4 TikToks, 2 Instagram reels, 12 HN stories (off-topic) and 4 news items. This was mostly household and political reaction, not installers. Raw file: `~/Documents/Last30Days/cheaper-home-batteries-program-rebate-step-downs-2027-raw-v3.md`.
3. **Sources not used.** X was not configured. Browser cookies were off. Reddit could not be searched through WebSearch (the domain is blocked for this agent), so Reddit evidence comes only from the engine. Whirlpool `site:` searches returned no whirlpool.net.au pages.
4. **WebSearch and WebFetch.** Searched and fetched official pages on cer.gov.au, dcceew.gov.au, minister.dcceew.gov.au and energy.gov.au. Also searched reneweconomy.com.au, pv-magazine-australia.com, solarquotes.com.au, pricingsaas.com, made4tradies.com.au and whysolar.com.au.
5. **Blocked pages.** These returned 403 or 503 to automated fetches, so their facts come from search-result snippets of their own pages:
   - dcceew.gov.au and minister.dcceew.gov.au (403)
   - solarquotes.com.au and support.solarquotes.com.au (503 and 403)

   Those facts are marked "(snippet)".
6. **Labels.** Third-party and vendor figures are labelled. Anything we could not confirm is marked **unverified**.

**The installer community evidence is thin.** In the last 30 days we found no installer post, comment or video, on any platform searched, that states what a SolarQuotes or hipages lead costs them, or what they spend per won job. Everything below on prices comes from the vendors' own pages or from lead-selling and marketing firms.

## Q3: Lead costs, shared leads and cost per won job

| Fact | Finding | Source |
|---|---|---|
| SolarQuotes battery lead price | Base price A$55 ex GST. Add A$5 ex GST for each extra product requested | SolarQuotes "Join Our Network" (snippet): https://www.solarquotes.com.au/join-our-network/ |
| SolarQuotes solar lead price | A$60 ex GST, from the page's worked example: solar plus EV charger = A$65 ex GST (A$60 solar plus A$5 add-on). Older SolarQuotes pages say "$60 + GST for most solar, or $65 + GST for solar and battery" | Same page (snippet). Older page: https://www.solarquotes.com.au/about-us-old-20231212.html |
| SolarQuotes heat pump lead (HVAC-adjacent) | A$35 ex GST. A$60 ex GST if the lead also includes solar or battery | https://www.solarquotes.com.au/lp/hot-water-heat-pump-lead-generation/ (snippet) |
| SolarQuotes sharing | The customer is matched with "up to 3" installers ("Get Up To 3 Solar Quotes From Trusted Installers") | https://www.solarquotes.com.au/ (snippet) |
| SolarQuotes billing | Charged when the lead is delivered. The installer can reject a lead within 7 days and not be invoiced | https://www.solarquotes.com.au/join-our-network/ (snippet) |
| hipages subscription | "from $139 to $649 a month plus GST", depending on postcode and plan tier. Each plan includes monthly credits (vendor article, last updated 17 Jul 2026) | https://made4tradies.com.au/blog/is-hipages-worth-it-for-solar-installers |
| hipages plan range | A tracker also lists an Essentials tier and a "Pro" custom plan anchored at A$2,049 + GST/mo. Core plan prices rose about 8% in the week of 29 Jun 2026, with more credits. Platinum stayed at A$649 + GST and its credits rose from 810 to 850/mo (Aug 2026). Credits per month: Starter 155, Advanced 310, Premium 595, Platinum 850 | https://pricingsaas.com/companies/hipagesgroup (3rd party) |
| hipages credits per lead | Not published in dollars. Credit cost per lead is set dynamically and "can move daily, weekly or monthly depending on demand". Credits are spent when the tradie accepts a lead | https://made4tradies.com.au/blog/is-hipages-worth-it-for-solar-installers (vendor) |
| hipages sharing | Up to 3 tradies can accept the same job | Same (vendor) |
| hipages all-in monthly spend | 3rd-party estimates range from about A$600 to A$1,200/mo for an active electrician, and about A$900/mo on the Advanced plan with top-ups. **Unverified**, and not from installers | https://whatsthedamage.com.au/tradies/hipages-cost/ and https://tradiescaler.pages.dev/lead-generation/is-hipages-worth-it-electricians/ (3rd party, via search) |
| Cost per won job (CPA) | Vendor benchmark: a "good residential CPA" is A$300 to A$500 per signed job, under A$300 is top performers, and over A$600 is a problem. Rule of thumb: CPA should be no more than 15 to 20% of gross profit per job | https://www.whysolar.com.au/blog/solar-leads-cost-australia (Why Solar sells leads) |
| Shared vs exclusive leads | Vendor claim: shared leads cost A$50 to A$100 each, close at 8 to 15%, and give an effective CPA of A$500 to A$1,000+. Exclusive leads close at 25 to 35% for a CPA of A$150 to A$300. **Unverified**, from a seller of exclusive leads | https://www.whysolar.com.au/blog/exclusive-vs-shared-solar-leads (snippet) |
| Installer complaints about shared leads | Reported only second-hand: a vendor blog says shared leads are "the most common complaint" from installers on Reddit and Whirlpool. We found no first-hand installer thread in the window | https://www.whysolar.com.au/blog/solar-quote-comparison-sites-australia |

### What installers and the industry said in the last 30 days (rebate cut)

We found no installer quotes on lead costs. These are the closest industry voices on the rebate cut, all from 11 Dec 2026:

- Robbie Campbell, CEO of Plico Energy: "What's changed today is the pace". He is concerned that sales could fall sharply around March or April 2027. ([RenewEconomy](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/), [pv magazine](http://www.pv-magazine-australia.com/2026/12/11/myefo-shaves-3-2-billion-from-cheaper-home-batteries-program/))
- David McElrea, CEO of the Smart Energy Council: "We don't want a battery coaster." ([RenewEconomy](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/))
- Jackie Trad, CEO of the Clean Energy Council, called the cut a "natural tapering". ([RenewEconomy](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/))
- The Your Energy Answers channel on YouTube (11 Dec 2026), in its auto-transcript: "it's also very hard for the installers to align their quotes with what's happening in the rebate program." It also says the typical battery (~28 kWh) faces "$1,200 to $1,500 less rebate if you wait past April". That figure is the channel's own estimate. ([YouTube](https://www.youtube.com/watch?v=S-4PsEVD0tQ))
- Buyers are hesitating. In r/australia, u/cruzah wrote: "Do I jump and get solar and a battery now? Or wait and try pickup cheaper prices when the demand contacts." ([comment](https://reddit.com/r/australia/comments/1yexvtt/comment/19tr85rf5osxw/))
- The AussieSolar channel on YouTube (12 Nov 2026) says: "The rebate is based on the installation date, not the date you sign." ([YouTube](https://www.youtube.com/watch?v=XtrdWGCYCWA))

## Q4: Cheaper Home Batteries Program step-downs

All 2027 changes after 1 January were **announced on 11 Dec 2026 in MYEFO, "subject to regulations being made"**. They are not yet law. The CER says its STC calculation page "has not been updated to reflect changes announced on 11 December 2026."

| Item | Finding | Status | Source |
|---|---|---|---|
| STC factor today | 6.8 certificates per kWh for installs May to Dec 2026 | In force | CER (fetched, page last updated 11 Dec 2026): https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries |
| 1 Jan 2027 | Factor drops to 5.7 per kWh (current regulations: Jan to Jun 2027). The proposed new schedule keeps Jan to Mar 2027 at 5.7 "(Unchanged)" | In force | CER (fetched), same URL. DCCEEW STC page (snippet): https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries/small-scale-technology-certificates |
| Current tiers | 0 to 14 kWh at 100%. Over 14 up to 28 kWh at 60%. Over 28 up to 50 kWh at 15%. Nothing above 50 kWh | In force since 1 May 2026 | CER (fetched), same URL |
| 1 Mar 2027 | The 14 to 28 kWh band falls from 60% to 30%. DCCEEW wording: "From 1 March to 31 March 2027, the STC Factor will be applied at 30% for battery capacity between 14 and 28 kWh (inclusive)" | Announced, subject to regulations | DCCEEW (snippet): https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries. Minister (snippet): https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries |
| 1 Apr 2027 cap | "only the first 25 kWh" of capacity earns the discount, down from 50 kWh. Batteries up to 100 kWh stay eligible. **Exact cap: 25 kWh** | Announced, subject to regulations | Same DCCEEW and minister pages (snippet). Also [RenewEconomy](https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/) |
| Tier rate for 14 to 25 kWh from 1 Apr 2027 | Not stated in what we could read. DCCEEW frames the 30% rate as running 1 to 31 March. **Unverified** whether 30% continues for 14 to 25 kWh after 1 April | Unclear | DCCEEW (snippet), as above |
| Quarterly step-downs | "step down each quarter, rather than each 6 months, starting with battery installations from 1 April 2027" | Announced, subject to regulations | Minister and DCCEEW (snippet), as above |
| Proposed factors (per kWh) | Apr to Jun 2027: 5.0. Jul to Sep: 4.4. Oct to Dec: 3.9. Jan to Mar 2028: 3.4. 2028 falls to 2.0 (Oct to Dec). 2029 runs from 1.7 (Jan to Mar) to 1.0 (Oct to Dec). Current schedule for comparison: 5.7 to Jun 2027, then 5.2, 4.6 and so on to 2.1 in late 2030 | Proposed, subject to regulations | DCCEEW STC page and minister release (snippet only, pages returned 403). **Check against the final regulations** |
| Basis | Factor is applied by **installation date**, not signing date | Current rule | DCCEEW STC page (snippet), and the AussieSolar transcript above |
| Program end | Program concludes 31 Dec 2029 ("ceasing the Program from 1 January 2030"). The current schedule ran to Dec 2030 | Announced, subject to regulations | Minister and DCCEEW (snippet). Also [pv magazine](http://www.pv-magazine-australia.com/2026/12/11/myefo-shaves-3-2-billion-from-cheaper-home-batteries-program/) |
| Budget | Saves A$3.2b over five years from 2027-28. Total program estimate is now A$7.6b | Announced | [pv magazine](http://www.pv-magazine-australia.com/2026/12/11/myefo-shaves-3-2-billion-from-cheaper-home-batteries-program/) |

**Changes since 11 Dec 2026:** None found as of 12 Dec 2026. No regulations have been made yet, and no further announcement was found. The CER page still shows the pre-MYEFO schedule.

## What changed since the 13 Dec 2026 report

| Assumption | Verdict |
|---|---|
| SolarQuotes about A$60 per lead, shared with up to 3 installers | **Confirmed, with a correction.** Solar is A$60 **ex GST** and battery is A$55 ex GST, plus A$5 per extra product, so solar plus battery is A$65 ex GST. Up to 3 installers per customer. 7-day rejection window. (From snippets of SolarQuotes pages; a direct fetch was blocked.) |
| hipages A$139 to 649/mo plus credits | **Confirmed for the core plans** (+GST, varies by postcode). Add: an Essentials tier and a Pro plan at about A$2,049/mo also exist. Prices rose about 8% in mid-2026. The credit price per lead is dynamic and not published in dollars. Up to 3 tradies per job |
| Lead spend per won job A$150 to 400 | **Unverified.** No installer gave a number in the window. The only benchmarks come from a lead seller: A$300 to 500 is "good", under A$300 is top performers, and shared leads give an effective A$500 to 1,000+. Do not publish A$150 to 400 as fact |
| From 1 Jan 2027 certificates per kWh drop from 6.8 to 5.7 | **Confirmed.** This is in force now, not just proposed |
| From 1 Mar 2027 the 14 to 28 kWh tier drops from 60% to 30% | **Confirmed as announced.** Subject to regulations |
| From 1 Apr 2027 only the first 25 kWh earns certificates | **Confirmed: the cap is 25 kWh** (down from 50). Batteries up to 100 kWh stay eligible. Subject to regulations |
| Quarterly step-downs after 1 Apr 2027 | **Confirmed as announced.** The proposed first step is 5.7 to 5.0 per kWh |
| Program ends end-2029 | **Confirmed as announced:** last day 31 Dec 2029, a year earlier than the current schedule |
| Any change since 11 Dec 2026 | **None found** as of 12 Dec 2026 |

## Implications for WS2

- **The dates are right to use: 1 Mar 2027 and 1 Apr 2027.** Public copy should call them "announced changes, subject to regulations being made", not settled law. Link to DCCEEW.
- **The rebate follows the installation date, not the signing date.** So the Scorecard question "how many open battery quotes install after 1 Mar or 1 Apr 2027" asks the right thing. Each date affects a different set of quotes:
  - 1 Mar 2027 hits quotes over 14 kWh.
  - 1 Apr 2027 hits quotes over 25 kWh, and through the first quarterly step it hits every size.
- **1 Jan 2027 (6.8 to 5.7) is already law** and lands before either date. A re-quote message for quotes installing after 1 Jan is the safest claim we can make today.
- **Re-quote message wording.** State the change and point to DCCEEW or CER. Do not quote dollar losses per battery: the per-size dollar figures in circulation are channel or vendor estimates, and STC prices move. Re-check the proposed factors (5.0 and onwards) once the regulations are made.
- **Lead-cost claims.** It is safe to say that SolarQuotes and hipages leads are shared with up to 3 installers or tradies, and to cite their published per-lead and plan prices with "ex GST" or "+GST". Do not put any cost-per-won-job figure in public copy. We have no installer-sourced number, so it would fail the claims gate (`src/lib/claims.ts`).
