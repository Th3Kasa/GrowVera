import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Battery rebate step-down checklist (WS5 rebuild, 15 Dec 2026). Every figure is from a source in
 * `sources` and was checked on 15 Dec 2026 (docs/research/2026-12-ws5-battery-rebate.md, plus a fresh
 * read of the CER, NSW, RenewEconomy and Finder pages). No lead seller, quote site, agency or vendor is named.
 *
 * Legal wording is NOT here. Proposed text lives in docs/design/transformation/legal-proposals/ws5-rebate.md:
 *   LP-REBATE-1 quote wording about the install date and price movement (checklist step 3)
 *   LP-REBATE-2 deposit and variation advice (checklist step 3)
 *   LP-REBATE-3 re-quote message to the homeowner (checklist step 7)
 *   LP-REBATE-4 replies to a homeowner who asks (homeowners-ask section)
 *   LP-REBATE-5 NSW nomination form and consent line (nsw-air-conditioners section)
 *
 * Update this file, `updated` in src/app/research/_guide/registry.ts and ROUTE_LASTMOD in src/lib/site.ts at each step-down:
 * 1 Jan, 1 Mar and 1 Apr 2027, and when the regulations for the March and April changes are made
 * or CER publishes the quarterly factors. Do not print quarterly factors until CER publishes them.
 */
export const CONTENT: GuideContent = {
  path: "/battery-rebate-2027-installers",
  eyebrow: "Checklist for installers",
  h1: "Battery rebate step-downs in 2027: a checklist for installers",
  lead: "The federal battery discount steps down on 1 January, 1 March and 1 April 2027. Use the dated table, then run the checklist against your open quotes at each step.",
  description: "The 1 January, 1 March and 1 April 2027 battery rebate changes as a checklist for installers: the dates that count, worked STC examples and open-quote checks.",
  answer:
    "The discount follows the installation date. On 1 January 2027 the STC factor falls from 6.8 to 5.7 per usable kWh. Announced on 11 December 2026, subject to regulations: from 1 March the 14 to 28 kWh tier drops from 60% to 30%, and from 1 April only the first 25 kWh counts. Figures checked 15 December 2026.",
  sections: [
    {
      id: "dates",
      title: "What changes in the 2027 battery rebate, and when?",
      paragraphs: [
        "The discount on a battery is a number of STCs: usable capacity in kWh, times the STC factor for the period, times the tier percentage for each slice of capacity. The homeowner usually assigns the right to create those certificates to the installer or a registered agent, and their value comes off the price as a discount.",
        "The 1 January factor is on the Clean Energy Regulator's published schedule. The March and April changes were announced on 11 December 2026 and apply only once regulations are made. As at 15 December 2026 the Regulator has not published the quarterly factors that start on 1 April, so none is shown here.",
      ],
      table: {
        caption: "Cheaper Home Batteries: STC factor and tiers by installation date (checked 15 December 2026)",
        head: ["Installed", "STC factor per usable kWh", "Tiers", "Status and source"],
        rows: [
          ["Until 31 Dec 2026", "6.8", "0 to 14 kWh at 100%; 14 to 28 kWh at 60%; 28 to 50 kWh at 15%", "In force. Clean Energy Regulator, solar batteries page, updated 15 Dec 2026"],
          ["1 Jan to 28 Feb 2027", "5.7", "Same tiers as now", "Published schedule. Clean Energy Regulator, solar batteries page, updated 15 Dec 2026"],
          ["1 to 31 Mar 2027", "5.7", "14 to 28 kWh falls from 60% to 30%; other eligibility unchanged", "Announced, subject to regulations. Clean Energy Regulator, 11 Dec 2026"],
          ["From 1 Apr 2027", "Reduces quarterly (values not published)", "Only the first 25 kWh earns STCs; 14 to 25 kWh at 30%", "Announced, subject to regulations. Clean Energy Regulator, 11 Dec 2026"],
          ["31 Dec 2029", "Program finishes", "", "Clean Energy Regulator, 11 Dec 2026: finishes 12 months earlier, on 31 Dec 2029. RenewEconomy and Finder, both 11 Dec 2026, say it ends or is wound up from 1 Jan 2030"],
        ],
      },
      note: "The Regulator's schedule still lists 5.2 from 1 July 2027 and half-yearly steps after it, and says its page has not been updated for the 11 December announcement. Do not quote those later values as current. The Regulator links a solar battery STC calculator that it says covers future adjustments: check it against your own STC agent's sheet.",
    },
    {
      id: "which-date",
      title: "Which date decides the discount?",
      paragraphs: [
        "The Clean Energy Regulator ties the number of certificates to the installation date, not the date of the quote, the deposit or the signed contract. A battery quoted in December and installed on 2 January is calculated at 5.7, not 6.8.",
        "That matters most for jobs booked close to a step-down. Any install that could cross 31 December, 28 February or 31 March needs a closer look.",
      ],
    },
    {
      id: "checklist",
      title: "What should you check on open quotes at each step-down?",
      paragraphs: [
        "Run this list once before each date: 1 January, 1 March and 1 April 2027. Work from your quote sheet, sorted by expected install date.",
      ],
      list: [
        "Which open battery quotes could install after 31 December, 28 February or 31 March? Sort them by expected install date, not by quote date.",
        "Which of those are over 14 kWh? They lose a further share in March. Which are over 25 kWh? They lose more again in April.",
        "Does each quote show the install date and the STC factor it was priced on? (Wording for quotes and deposits is with the owner for approval.)",
        "Has each homeowner confirmed the install date with you, by phone or message, since the 11 December announcement?",
        "Do your crew days and stock arrivals match those dates? Could any job slip across a step-down?",
        "Does your STC agent's price sheet and calculator include the 11 December changes? Are the March and April rules still marked as announced?",
        "Which quotes need a fresh price, who contacts each homeowner, and by when? (The message wording is with the owner for approval.)",
        "Is every decision logged against the quote: date confirmed, date moved, re-quoted or no change?",
        "How many installs can your crews finish before each date? Count crew days, then compare with the quotes that depend on that date.",
      ],
      ordered: true,
      note: "Not sure how a homeowner finds and contacts you while they compare battery quotes? [Get my free Scorecard](/audit#check) checks your site's enquiry path on a phone.",
    },
    {
      id: "factors",
      title: "What moves the certificate count on a quote?",
      paragraphs: [
        "Five things change the number of certificates on the same battery. Each pushes it in one direction.",
      ],
      list: [
        "Installation date: a later date means a lower factor or a smaller tier, because the schedule only steps down.",
        "Usable capacity: more kWh means more certificates, but each kWh above 14 earns a smaller share (60% now, 30% from March).",
        "Capacity cap: from 1 April anything above 25 kWh earns nothing, so a bigger battery stops adding certificates.",
        "STC factor: it falls on 1 January and then every quarter from 1 April, so each later quarter means fewer certificates.",
        "Your agent's price per certificate: a higher price means a larger dollar discount for the same count. It moves weekly, so read it from your agent's sheet on the day.",
      ],
    },
    {
      id: "examples",
      title: "Worked examples in certificates",
      paragraphs: [
        "These examples count certificates, before rounding, using the factors and tiers in the dated table. They leave out the dollar value on purpose, because the price your STC agent pays moves week to week.",
      ],
      table: {
        caption: "An example, not a promise: STCs by battery size and installation date, before rounding (arithmetic from Clean Energy Regulator factors and tiers, checked 15 December 2026)",
        head: ["Usable capacity", "Installed Dec 2026", "Installed Jan or Feb 2027", "Installed Mar 2027", "From Apr 2027 (times the April factor)"],
        rows: [
          ["10 kWh", "68.0", "57.0", "57.0", "10.0"],
          ["20 kWh", "119.7", "100.3", "90.1", "15.8"],
          ["30 kWh", "154.4", "129.4", "105.5", "17.3"],
        ],
      },
      list: [
        "10 kWh: 10 × 6.8 = 68.0 in December, 10 × 5.7 = 57.0 from January. Nothing in this size changes in March.",
        "20 kWh: 14 × 5.7 + 6 × 5.7 × 60% = 100.3 in January. The same battery in March is 14 × 5.7 + 6 × 5.7 × 30% = 90.1.",
        "30 kWh: 14 × 5.7 + 14 × 5.7 × 60% + 2 × 5.7 × 15% = 129.4 in January. In March the middle slice drops to 30%, which gives 105.5.",
        "From April only the first 25 kWh counts, and the April factor is not published, so the last column is a multiplier. For 30 kWh it is 14 + 11 × 30% = 17.3, so the certificates are 17.3 times the April factor.",
      ],
      note: "The 1 January step cuts the certificates on the same battery by about 16% (5.7 against 6.8). March and April cut it further for anything over 14 kWh.",
    },
    {
      id: "solar",
      title: "Do solar panels change on 1 January too?",
      paragraphs: [
        "Rooftop solar under the Small-scale Renewable Energy Scheme earns certificates for a deeming period. Per the Clean Energy Regulator (updated 15 December 2026), systems installed in 2026 are deemed over 5 years and systems installed in 2027 over 4 years.",
        "So the same solar system installed in 2027 earns 4/5 of the certificates it would have earned in 2026: about 20% fewer. Solar-plus-battery quotes take both changes on 1 January.",
      ],
    },
    {
      id: "nsw-air-conditioners",
      title: "For HVAC installers in NSW: air conditioner discounts",
      paragraphs: [
        "NSW households and small businesses can get a discount on an energy-efficient air conditioner through the NSW Government's Energy Savings Scheme. It comes through an Accredited Certificate Provider and appears as an upfront discount on the installer's quote, so it depends on the installer working with one. For HVAC installers, see [ducted air conditioning installer marketing](/hvac).",
        "The NSW Government's standard page (read 15 December 2026) lists the discount as up to $550 for a new 6 kW system and up to $560 for replacing an old air conditioner with a 6 kW split system. It calls these amounts indicative: the figure on any one quote depends on the model and the certificate price.",
        "In eligible postcodes a larger discount is on offer for a set period. The NSW air conditioner discount page (read 15 December 2026) says it ends June 2027 or when funding is exhausted, and installations must be complete by 30 June 2027. The installer gets it by working with a business contracted to the NSW Government. After June 2027 the standard discount continues at market value.",
      ],
      list: [
        "Eligible postcodes on the NSW page read 15 December 2026: 2259, 2262, 2264, 2265, 2267, 2278, 2280 to 2287, 2289 to 2300, 2302 to 2308, 2311, 2318, 2320 to 2327, 2330, 2333 to 2337, 2421, 2500, 2502, 2505, 2506 and 2525 to 2530.",
        "Ducted systems: the NSW pages read do not say whether they are covered. Confirm model by model with the certificate provider.",
        "The NSW pages publish no dollar figure for the larger discount. Check the live postcode list before you quote it.",
      ],
      // LP-REBATE-5: the nomination form explanation and any consent or data line are in the legal proposal, not here.
      note: "This section stays here because no demand data supports a separate NSW article yet.",
    },
    {
      id: "homeowners-ask",
      title: "What do homeowners ask, and what do the rules say?",
      paragraphs: [
        "The questions are predictable: is it worth waiting, will the price go up, and is the rebate ending. These are the facts you can point to. Suggested reply wording is with the owner for approval.",
      ],
      list: [
        "The discount is set by the installation date (Clean Energy Regulator). A later install means a lower factor or a smaller tier on the same battery.",
        "The Regulator says the changes respond to declining battery prices (11 December 2026). The net price on a later date depends on both, so the outcome cannot be forecast.",
        "The Regulator says the program finishes on 31 December 2029 under the announced changes, with the discount stepping down until then.",
      ],
      // LP-REBATE-4: suggested replies to a homeowner who asks are in the legal proposal.
    },
    {
      id: "how-checked",
      title: "How were these figures checked, and when are they re-checked?",
      paragraphs: [
        "Every figure comes from a source below. The Clean Energy Regulator, NSW Government, RenewEconomy and Finder pages were read on 15 December 2026. Two news sites are used only to confirm what was announced on 11 December 2026. If a figure is not on a primary page, it is not printed.",
        "We will re-check on 2 January, 2 March and 2 April 2027, and when regulations are made or the quarterly factors are published.",
      ],
    },
  ],
  sources: [
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026, read 15 December 2026" },
    { label: "Clean Energy Regulator: Solar batteries (STC factors per kWh by period, tiers)", url: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-renewable-energy-systems/solar-batteries", date: "updated 15 December 2026" },
    { label: "Clean Energy Regulator: Calculate small-scale technology certificate entitlements (deeming periods)", url: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme/small-scale-technology-certificates/calculate-small-scale-technology-certificate-entitlements", date: "updated 15 December 2026" },
    { label: "RenewEconomy, Sophie Vorrath: Home battery rebate slashed by $3.2 billion as Labor returns focus to smaller systems", url: "https://reneweconomy.com.au/home-battery-rebate-slashed-by-3-2-billion-as-labor-returns-focus-to-smaller-systems/", date: "published 11 December 2026" },
    { label: "Finder, Mariam Gabaji: The home battery rebate is being cut", url: "https://finder.com.au/news/federal-home-battery-rebate-cut-budget-update", date: "published 11 December 2026" },
    { label: "NSW Climate and Energy Action: Upgrade your air conditioner (standard discount amounts)", url: "https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/upgrade-your-air-conditioner", date: "read 15 December 2026" },
    { label: "NSW Climate and Energy Action: Air conditioner discount (larger discount, eligible postcodes)", url: "https://www.energy.nsw.gov.au/aircon-discount", date: "read 15 December 2026" },
    { label: "NSW Climate and Energy Action: Safeguard Acceleration Program", url: "https://www.energy.nsw.gov.au/safeguard-acceleration-program", date: "read 15 December 2026" },
  ],
  related: [
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
    { href: "/hvac", label: "Marketing for ducted air conditioning and HVAC installers" },
    { href: "/leads-going-cold", label: "How to follow up solar and HVAC quotes" },
    { href: "/how-we-check", label: "How the free Scorecard is checked" },
  ],
  closing: {
    heading: "Will your quotes survive a step-down?",
    body: "The free Scorecard looks at what a homeowner comparing quotes sees online: your site's enquiry path on a phone, and your Google rating and review count beside nearby installers. Basem reviews each one by hand before he emails it.",
    cta: "Get my free Scorecard",
  },
};
