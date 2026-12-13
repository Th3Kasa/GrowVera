import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Battery rebate explainer (WS5, priority 1). Every figure is from a source in
 * `sources` and was checked on 12 Dec 2026 (docs/research/2026-12-ws5-battery-rebate.md).
 * Update this file, `updated` in src/app/research/_guide/registry.ts and ROUTE_LASTMOD in src/lib/site.ts, at each step-down:
 * 1 Jan, 1 Mar and 1 Apr 2027, and when the regulations for the March and April
 * changes are made or the quarterly factors are published.
 */
export const CONTENT: GuideContent = {
  path: "/battery-rebate-2027-installers",
  eyebrow: "Guide for installers",
  h1: "Battery rebate changes in 2027: what installers need to know",
  lead: "The federal battery discount steps down on 1 January, 1 March and 1 April 2027. Here is what changes on each date, which date decides the discount, and what it means for quotes already in the pipeline.",
  description: "The 2027 Cheaper Home Batteries step-downs for installers: the 1 January, 1 March and 1 April changes, the dates that count, and worked STC examples.",
  answer:
    "Cheaper Home Batteries discounts are set by installation date. On 1 January 2027 the STC factor falls from 6.8 to 5.7 per usable kWh. Changes announced on 11 December 2026, subject to regulations, cut the 14 to 28 kWh tier from 60% to 30% on 1 March and cap eligible capacity at 25 kWh from 1 April.",
  sections: [
    {
      id: "dates",
      title: "What changes in the 2027 battery rebate, and when?",
      paragraphs: [
        "The discount on a battery is a number of STCs: usable capacity in kWh, times the STC factor for the period, times the tier percentage for each slice of capacity. The homeowner usually assigns the right to create those certificates to the installer or a registered agent, and their value comes off the price as a discount.",
        "The table below shows the dates that matter in 2027. The 1 January factor comes from the Clean Energy Regulator's published schedule. The March and April changes were announced by the Australian Government on 11 December 2026 and apply only once regulations are made.",
      ],
      table: {
        caption: "Cheaper Home Batteries: STC factor and tiers by installation date (checked 12 December 2026)",
        head: ["Installed", "STC factor per usable kWh", "Tiers", "Status"],
        rows: [
          ["Until 31 Dec 2026", "6.8", "0 to 14 kWh at 100%; 14 to 28 kWh at 60%; 28 to 50 kWh at 15%", "In force"],
          ["1 Jan to 28 Feb 2027", "5.7", "Same tiers as now", "Published CER schedule"],
          ["1 to 31 Mar 2027", "5.7", "14 to 28 kWh drops to 30%; other tiers unchanged", "Announced 11 Dec 2026, subject to regulations"],
          ["From 1 Apr 2027", "Reduces quarterly (values not yet published)", "Only the first 25 kWh earns STCs; 14 to 25 kWh at 30%", "Announced 11 Dec 2026, subject to regulations"],
          ["31 Dec 2029", "Program ends", "", "Announced 11 Dec 2026 (12 months earlier than planned)"],
        ],
      },
      note: "Before 11 December 2026 the schedule showed 5.2 from 1 July 2027. The announcement replaces half-yearly steps with quarterly ones from 1 April 2027, and the new quarterly factors had not been published when this page was checked. The Clean Energy Regulator said an STC calculator with the changes would be available in mid-December.",
    },
    {
      id: "which-date",
      title: "Which date decides the discount?",
      paragraphs: [
        "The Clean Energy Regulator ties the number of certificates to the installation date, not the date of the quote, the deposit or the signed contract. A battery quoted in December and installed on 2 January is calculated at 5.7, not 6.8.",
        "That matters most for jobs booked close to a step-down. If an install could slip past 31 December, 28 February or 31 March, the quote needs to say which factor it assumes and what happens to the price if the date moves.",
      ],
    },
    {
      id: "examples",
      title: "Worked examples in certificates",
      paragraphs: [
        "These examples count certificates, before rounding, using the factors and tiers above. They leave out the dollar value on purpose: the price your STC agent pays moves week to week, so multiply by the price on your own agent's sheet.",
      ],
      table: {
        caption: "STCs for three battery sizes, by installation date (before rounding)",
        head: ["Usable capacity", "Installed Dec 2026", "Installed Jan or Feb 2027", "Installed Mar 2027"],
        rows: [
          ["10 kWh", "68.0", "57.0", "57.0"],
          ["20 kWh", "119.7", "100.3", "90.1"],
          ["30 kWh", "154.4", "129.4", "105.5"],
        ],
      },
      list: [
        "10 kWh: 10 × 6.8 = 68.0 in December, 10 × 5.7 = 57.0 from January. Nothing in this size changes in March.",
        "20 kWh: 14 × 5.7 + 6 × 5.7 × 60% = 100.3 in January; the same battery in March is 14 × 5.7 + 6 × 5.7 × 30% = 90.1.",
        "30 kWh: from 1 April only the first 25 kWh counts, and the April factor is not yet published, so no April figure is shown.",
      ],
      note: "Each step-down cuts the certificates on the same battery: about 16% fewer on 1 January (5.7 against 6.8), and more again in March for anything over 14 kWh.",
    },
    {
      id: "pipeline",
      title: "What it means for quotes in your pipeline",
      paragraphs: [
        "Most of the work is in the quotes already out. Homeowners who got a price in November may get a different number in January for the same battery, and it reads like a price rise unless they hear why first.",
        "Before the 1 May 2026 change, SolarQuotes reported that many reputable battery installers were booked out until May. A similar squeeze before each 2027 date is possible, so a clear note on the quote about which date it assumes helps if the price changes. For a follow-up plan, see [how to follow up solar and HVAC quotes](/leads-going-cold).",
      ],
      list: [
        "Put the assumed installation date and STC factor on every battery quote, and say the discount is recalculated if the install date moves past a step-down.",
        "Go back through open quotes for batteries over 14 kWh. Those lose the most in March, and anything over 25 kWh loses more again in April.",
        "Tell homeowners in writing, plainly, which date their discount depends on. Most expect the quote date to count.",
        "Check your STC agent's updated calculator before you send a quote with an install date after 1 April 2027.",
        "Check how a homeowner asks for a quote from your website. The [free Scorecard](/audit#check) checks that path on a phone.",
        "Keep an eye on the regulations: the March and April changes are not law until they are made.",
      ],
    },
    {
      id: "solar",
      title: "Do solar panels change on 1 January too?",
      paragraphs: [
        "Rooftop solar under the Small-scale Renewable Energy Scheme earns certificates for a deeming period that shortens by one year each year until the scheme ends. Systems installed in 2026 are deemed over 5 years; systems installed in 2027 are deemed over 4 years.",
        "So the same solar system installed on 2 January 2027 earns 4/5 of the certificates it would have earned in December: about 20% fewer. Solar-plus-battery quotes take both cuts on the same day.",
      ],
    },
    {
      id: "nsw-air-conditioners",
      title: "For HVAC installers in NSW: air conditioner discounts",
      paragraphs: [
        "NSW households and small businesses can get a discount on an energy-efficient air conditioner through the NSW Government's Energy Savings Scheme. The discount comes through an Accredited Certificate Provider and appears as an upfront discount on the installer's quote, so it depends on the installer working with one. For HVAC installers, see [ducted air conditioning installer marketing](/hvac).",
        "The NSW Government's standard page lists the discount as up to $550 for a new 6 kW system and up to $560 for replacing an old air conditioner with a 6 kW split system. The amount on any one quote depends on the model and the certificate price.",
        "On top of that, the Safeguard Acceleration Program pays a higher certificate price in targeted postcodes until June 2027 or until funding runs out. Installers get it only by working with one of the Accredited Certificate Providers the program has contracted, and the homeowner's installation has to be complete by 30 June 2027. After that, the standard incentive continues at market value.",
      ],
      list: [
        "Eligible postcodes listed by the NSW Government on 3 December 2026: 2259, 2262, 2264, 2265, 2267, 2278, 2280 to 2287, 2289 to 2300, 2302 to 2308, 2311, 2318, 2320 to 2327, 2330, 2333 to 2337, 2421, 2500, 2502, 2505, 2506 and 2525 to 2530.",
        "Contracted providers for air conditioners named on the program page: Ecovantage, EC Focus, National Carbon Bank of Australia, Freewatts, Demand Manager and Electric Future.",
        "The homeowner signs a nomination form before payment or work starts, and the discount shows on the quote.",
      ],
      note: "No dollar figure for the higher Safeguard discount is published: it varies by model, location and the installer's own costs. Check the live postcode list before quoting it.",
    },
    {
      id: "homeowners-ask",
      title: "What to tell a homeowner who asks",
      paragraphs: [
        "The questions are predictable: is it worth waiting, will the price go up, and is the rebate ending. Short, true answers work better than a sales push.",
      ],
      list: [
        "The discount is set by the installation date. Waiting means a smaller discount on the same battery, not a larger one.",
        "Battery prices are falling, which is the reason the Government gave for the changes. The net price on a later date depends on both, so no one can promise which way it lands.",
        "The program runs until 31 December 2029 under the announced changes, with the discount reducing in steps until then.",
      ],
    },
  ],
  sources: [
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026" },
    { label: "Clean Energy Regulator: Solar batteries (STC factors per kWh by year, tiers)", url: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries", date: "updated 11 December 2026" },
    { label: "Clean Energy Regulator: Calculate small-scale technology certificate entitlements (deeming periods)", url: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-technology-certificates/calculate-small-scale-technology-certificate-entitlements", date: "updated 11 December 2026" },
    { label: "Clean Energy Regulator: Changes to the Cheaper Home Batteries Program (tiers from 1 May 2026)", url: "https://cer.gov.au/news-and-media/news/2025/december/changes-to-cheaper-home-batteries-program", date: "published 13 December 2025" },
    { label: "SolarQuotes: Battery rebate scramble, installers booked out until May", url: "https://www.solarquotes.com.au/blog/battery-rebate-scramble-installers-booked-out-may/", date: "2026" },
    { label: "NSW Climate and Energy Action: Upgrade your air conditioner", url: "https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/upgrade-your-air-conditioner", date: "updated 6 February 2026" },
    { label: "NSW Climate and Energy Action: Safeguard Acceleration Program", url: "https://www.energy.nsw.gov.au/safeguard-acceleration-program", date: "updated 8 December 2026" },
    { label: "NSW Climate and Energy Action: Air conditioner discount (eligible postcodes)", url: "https://www.energy.nsw.gov.au/aircon-discount", date: "updated 3 December 2026" },
  ],
  related: [
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
    { href: "/hvac", label: "Marketing for ducted air conditioning and HVAC installers" },
    { href: "/how-we-check", label: "How the free Scorecard is checked" },
  ],
  closing: {
    heading: "Will your quotes survive a step-down?",
    body: "The free Scorecard looks at what a homeowner comparing quotes sees online: your site's enquiry path on a phone, and your Google rating and review count beside nearby installers. Basem reviews each one by hand before he emails it.",
  },
};
