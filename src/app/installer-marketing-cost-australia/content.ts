import type { GuideContent } from "@/app/research/_guide/Guide";
import { CUSTOM_BAND, PAID_PLANS, planPriceFrom } from "@/lib/plans";
import { formatAud } from "@/lib/tiers";

/**
 * Cost guide (WS5 month-1 batch, written 16 Dec 2026). Source rule (owner, 16 Dec 2026):
 * lead sellers may be cited for their own published prices, but only from a page opened
 * the same day. The SolarQuotes and hipages pages returned errors or were blocked on
 * 16 Dec 2026, so no lead-seller figure is printed. No competing agency is named.
 * Shared vs exclusive leads is covered at /shared-vs-exclusive-solar-leads, not here.
 *
 * LEGAL GAPS: the passages below are NOT in this file. Proposed text is in
 * docs/design/transformation/legal-proposals/ws5.md (section for this page), by id:
 *   cost-ladder-gst         GST line for the ladder caption
 *   cost-provider-questions questions on minimum term, exit costs, price rises, GST, ownership of accounts
 *   cost-growvera-terms     GrowVera term, cancellation and no-outcome lines
 */

// ABS, Employee earnings, August 2025, released 12 December 2025, read 16 December 2026.
const ABS_PROFESSIONALS_WEEKLY = 1900;
const ABS_YEARLY = ABS_PROFESSIONALS_WEEKLY * 52;
const WEEKLY = formatAud(ABS_PROFESSIONALS_WEEKLY);
const YEARLY = formatAud(ABS_YEARLY);
const READ = "16 December 2026";

const growveraRows = [
  ...PAID_PLANS.map((plan) => [plan.name, planPriceFrom(plan), plan.fit]),
  [CUSTOM_BAND.name, CUSTOM_BAND.price, CUSTOM_BAND.fit],
];

export const CONTENT: GuideContent = {
  path: "/installer-marketing-cost-australia",
  eyebrow: "Buyer's guide for installers",
  h1: "What installer marketing costs in Australia",
  lead: "A plain look at what solar, battery and HVAC installers pay for marketing: in-house, ads, lead sellers and agencies. What each is made of, what moves the price and what to ask before you pay.",
  description: "What solar, battery and HVAC installers pay for marketing in Australia: in-house, Meta and Google ads, lead sellers and agencies, with dated sources.",
  answer: `Nobody publishes one price list for installer marketing, so this guide shows what each kind of spend is made of. The firm number is pay: the ABS reported median weekly earnings of ${WEEKLY} for Professionals in August 2025, about ${YEARLY} a year. Ads are set by your budget and an auction. Figures read ${READ}.`,
  keyPoints: [
    "Ad spend goes to Meta or Google. It is set by you and sits on top of any fee.",
    "Lead sellers and agencies set their own prices. Ask for the rate card in writing.",
    "Compare cost per job won, not cost per lead.",
    "GrowVera's own prices are in one labelled section.",
  ],
  sections: [
    {
      id: "price-ladder",
      title: "How much does each kind of marketing cost?",
      paragraphs: [
        "It depends on which kind you mean. For each one we looked for a price in a source we could open on the day. Where we could not, the table says so and prints no number.",
        "That is less tidy than a price list. It is more honest. Your own bank statements from the last twelve months will tell you more than any average.",
      ],
      table: {
        caption: `Cost by kind of marketing, sources read ${READ}. Wages are before tax and super.`,
        head: ["Kind of spend", "What it is made of", "Price", "Source and date"],
        rows: [
          ["In-house marketer", "Wages, super, leave, software and your time to manage them", `Median ${WEEKLY} a week for Professionals, about ${YEARLY} a year. Not marketing-specific`, `ABS, Employee earnings, August 2025, released 12 December 2025, read ${READ}`],
          ["Facebook and Instagram ads", "Ad spend paid to Meta, plus time to set up and watch the ads", "You set the budget. Meta publishes no price list. Meta says the campaign objective plays a large role in cost", `Meta, Facebook and Instagram Ads Pricing & Cost: An Overview, read ${READ}`],
          ["Google ads", "Ad spend paid to Google, plus time to set up and watch the ads", "You set the bid. Google says what you pay is often less than your bid", `Google Ads Help, How the Google Ads auction works, read ${READ}`],
          ["Lead seller", "A fee for each lead, shared or exclusive", "Set by each seller. No figure printed", `Seller price pages did not load on ${READ}`],
          ["Retained agency", "A monthly retainer for ongoing work", "Set by each agency. No figure printed", `No source found ${READ}`],
        ],
      },
      note: "The Professionals group covers many jobs, not only marketing. Read the wage row as a floor for the sum, not a quote for a hire. For lead sellers, see [shared vs exclusive solar leads](/shared-vs-exclusive-solar-leads).",
      // GAP cost-ladder-gst: the GST line for this caption is proposed in legal-proposals/ws5.md.
      cta: { note: "Free. No payment details." },
    },
    {
      id: "what-each-buys",
      title: "What does each kind of spend buy?",
      paragraphs: [
        "Each one buys a different thing. You are paying for work, not for a result.",
      ],
      list: [
        "In-house: one person's time on your site, your Google profile, your ads and your follow-up. You manage them and cover their leave.",
        "Ads: a place in front of people searching or scrolling now. You pay the platform whether or not anyone enquires.",
        "Lead seller: a homeowner's request passed to you. The homeowner may have sent it to others too.",
        "Retained agency: a team and a set list of monthly tasks. The list is what you buy, so read it line by line.",
      ],
    },
    {
      id: "ad-spend",
      title: "How do ad platforms set the cost?",
      paragraphs: [
        "Both platforms put you in an auction and let you set the budget. Meta says the objective of your campaign plays a large role in what your ads cost. Google says what you pay is often less than your bid, and that you can change the bid at any time (both read " + READ + ").",
        "Meta also says a daily budget is an average. It may spend up to 75% over the daily figure on one day, but the week stays within seven times the daily amount. Plan your cash around the weekly figure.",
        "So ad spend is a number you choose, then pay straight to the platform. A provider's fee is a separate line. Ask to see both.",
      ],
    },
    {
      id: "in-house",
      title: "What does an in-house marketer cost?",
      paragraphs: [
        `The best independent number we found is pay. The ABS reported median weekly earnings in the main job of ${WEEKLY} for Professionals in August 2025, released 12 December 2025. Over 52 weeks that is about ${YEARLY}. That is our arithmetic, not an ABS figure.`,
        "It is a median for a wide group, not a quote for a marketing hire. Add super, leave, a laptop, software and the hours you spend managing them. We found no independent source for those, so we print no number.",
        "An in-house hire suits you when you have enough steady work to keep one person busy. Before that, a one-off fix or a retainer may cost less than a wage.",
      ],
    },
    {
      id: "what-moves-price",
      title: "What makes the price go up or down?",
      paragraphs: ["Six things move what you pay. We give the direction, not the size, because we have no independent data on size."],
      list: [
        "More crews usually means a higher monthly fee, because there is more to book, follow up and report on.",
        "More service areas usually means a higher fee, because each area needs its own pages and Business Profile work.",
        "More trades, such as solar, battery and HVAC, usually means a higher fee, because each has its own questions and rules.",
        "A longer task list in the fee means a higher price. A shorter list means a lower one.",
        "A bigger ad budget means more to manage. The spend itself goes to the platform, not the provider.",
        "A one-off job usually costs less than a retainer over a year, because the work stops when the list is done.",
      ],
    },
    {
      id: "cost-per-job",
      title: "What number should you compare?",
      paragraphs: [
        "Cost per job won. Add up everything you paid a source in a month, including fees and ad spend, then divide by the jobs you signed from that month's enquiries. Count jobs that signed weeks later.",
        "Do the same sum for every source, including your own website, Google profile and referrals. Judge a source after several months, not one. How fast you call back moves the result too: see [why leads go cold](/leads-going-cold).",
      ],
    },
    {
      id: "ask-providers",
      title: "What should you ask any provider before you pay?",
      paragraphs: [
        "Put these to every provider in writing and keep the answers. If a provider will not answer, that is also an answer.",
      ],
      ordered: true,
      list: [
        "What is in the fee, task by task?",
        "Who pays the ad platform, and from which account?",
        "What will I see in months 1 to 3?",
        "Who does the work, and can I speak to them?",
        "How will you report, and will you show cost per job won by source?",
        "How do you count a lead or an enquiry?",
      ],
      // GAP cost-provider-questions: questions on minimum term, exit costs, price rises, GST and ownership are proposed in legal-proposals/ws5.md.
    },
    {
      id: "what-growvera-charges",
      title: "What GrowVera charges",
      paragraphs: [
        "GrowVera sells one of the models in this guide, so read this section as ours, not as a market range. Our core offer is Facebook and Instagram ads for solar and HVAC businesses, through the Founding Offer: no GrowVera fee until 10 booked quote visits in 60 days. You pay ad spend to Meta. See [how it works](/#how-it-works) and [who it suits](/#fit).",
        "Once you become a client, you pay one of the plans below. The price is agreed at the first meeting, before any ads run. The [pricing page](/pricing) has what each plan includes.",
      ],
      table: {
        caption: "GrowVera's own prices. Not a market range.",
        head: ["Plan", "Price", "Who it fits"],
        rows: growveraRows,
      },
      note: "[How the Scorecard is checked](/how-we-check) explains the free first step.",
      // GAP cost-growvera-terms: minimum terms, cancellation and no-outcome wording are proposed in legal-proposals/ws5.md.
    },
    {
      id: "how-we-got-these-numbers",
      title: "How did we get these numbers?",
      paragraphs: [
        `We did not run a survey. On ${READ} we opened the ABS earnings release, Meta's ads pricing page and Google's auction help page, and printed only what they say.`,
        `We also tried the price pages of two Australian lead sellers on ${READ}. They did not load, so we print none of their figures. When we can read them, we will add them with publisher and date.`,
        "We print no agency fee, no close rate and no figure from a page we did not open. GrowVera has no clients yet, so we have no results to quote.",
      ],
    },
  ],
  sources: [
    { label: "Australian Bureau of Statistics, Employee earnings, August 2025 (median weekly earnings in main job, Professionals, $1,900)", url: "https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/employee-earnings/aug-2025", date: "released 12 December 2025, read 16 December 2026" },
    { label: "Meta, Facebook and Instagram Ads Pricing & Cost: An Overview", url: "https://www.facebook.com/business/ads/pricing", date: "no page date shown, read 16 December 2026" },
    { label: "Google Ads Help, How the Google Ads auction works", url: "https://support.google.com/google-ads/answer/6366577", date: "no page date shown, read 16 December 2026" },
  ],
  related: [
    { href: "/pricing", label: "GrowVera pricing in full" },
    { href: "/shared-vs-exclusive-solar-leads", label: "Shared vs exclusive solar leads" },
    { href: "/leads-going-cold", label: "Why leads go cold, and how to follow up" },
    { href: "/google-reviews-for-installers", label: "Google reviews for installers" },
  ],
  closing: {
    heading: "Check your own enquiry path first",
    body: "Before you pay anyone, see how your own site and Google profile handle an enquiry. The free Scorecard checks tap-to-call, your enquiry form, and your Google rating and review count. Basem goes through it by hand, then sends it by email.",
    cta: "Get my free Scorecard",
  },
};
