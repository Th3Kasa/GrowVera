import type { GuideContent } from "@/app/research/_guide/Guide";
import { CUSTOM_BAND, PAID_PLANS, planPriceFrom } from "@/lib/plans";
import { formatAud } from "@/lib/tiers";

/**
 * Cornerstone cost guide (WS5, written 15 Dec 2026). Folds in the useful half of
 * the former /shared-vs-exclusive-solar-leads guide (section id "shared-vs-exclusive-leads"; the old URL redirects here).
 *
 * Sourcing rule: no lead seller, quote site, agency or vendor is named or cited, and a
 * figure that only a seller publishes is not printed. That leaves one independent
 * price input (ABS earnings), so the ladder is built from cost structure and says so.
 *
 * LEGAL GAPS (owner rule, 15 Dec 2026): the passages below are NOT in this file. Their
 * proposed text is in docs/design/transformation/legal-proposals/ws5-cost.md, by id:
 *   cost-provider-questions   questions on minimum term, exit costs, price rises, GST, ownership of accounts and website
 *   cost-ladder-gst           GST treatment line for the ladder caption
 *   cost-seller-questions     the ask-the-seller table (supplier terms, credits, caps, lock-ins)
 *   cost-growvera-terms       GrowVera terms lines (minimum terms, cancellation, no outcome promised, GST)
 */

// Input: ABS, Employee earnings, August 2025 (released 12 Dec 2025). Professionals, median weekly earnings in main job.
const ABS_PROFESSIONALS_WEEKLY = 1900;
const ABS_PROFESSIONALS_YEARLY = ABS_PROFESSIONALS_WEEKLY * 52;
const WEEKLY = formatAud(ABS_PROFESSIONALS_WEEKLY);
const YEARLY = formatAud(ABS_PROFESSIONALS_YEARLY);

const growveraRows = [
  ...PAID_PLANS.map((plan) => [plan.name, planPriceFrom(plan), plan.fit]),
  [CUSTOM_BAND.name, CUSTOM_BAND.price, CUSTOM_BAND.fit],
];

export const CONTENT: GuideContent = {
  path: "/installer-marketing-cost-australia",
  eyebrow: "Buyer's guide for installers",
  h1: "How much does installer marketing cost in Australia?",
  lead: "A plain look at what solar, battery and HVAC installers pay for marketing: in-house, paid ads, lead sellers, agencies and a one-off fix. What each is made of, what moves the price, and the questions to ask before you pay.",
  description: "What solar, battery and HVAC installers pay for marketing in Australia: in-house, ads, lead sellers and agencies, with dated sources and questions to ask.",
  answer: `No independent Australian price list for installer marketing exists as at 15 December 2026, so this guide shows what each kind of spend is made of. The one firm number is pay. The ABS reported median weekly earnings of ${WEEKLY} for Professionals in August 2025, about ${YEARLY} a year before super and tools.`,
  keyPoints: [
    "Lead sellers charge per lead. Compare cost per job won, not cost per lead.",
    "An agency charges a monthly retainer. An in-house hire costs wages plus tools.",
    "Ad spend is paid to the platform and is set by you, on top of any fee.",
    "GrowVera's own prices are in one section, labelled as ours.",
  ],
  sections: [
    {
      id: "how-much",
      title: "How much does installer marketing cost in Australia?",
      paragraphs: [
        "It depends on which kind of spend you mean. We looked for an independent Australian source for each one. For most, there is none. The businesses that sell these services publish their own prices, and we do not use them as a source. So the table below prints a range only where an independent source exists, and says so where one does not.",
        "That is less tidy than a price list. It is also more honest. Your own numbers from the last twelve months will tell you more than any average.",
      ],
      table: {
        caption: "Cost ladder by kind of spend, read on 15 December 2026. Wages are before tax and super.",
        head: ["Kind of spend", "What it is made of", "Who it suits", "Price", "Source"],
        rows: [
          ["In-house marketer", "Wages, super, leave, software, and your time to manage them", "Installers with several crews and steady work to hand over", `Median ${WEEKLY} a week for Professionals (about ${YEARLY} a year). Not marketing-specific`, "ABS, Employee earnings, August 2025"],
          ["Paid ads (Google, Meta)", "Ad spend paid to the platform, plus time to set up and watch the ads", "Installers who can answer every enquiry quickly", "You set the budget. No range printed", "No independent Australian series found, 15 December 2026"],
          ["Lead seller", "A fee for each lead, shared or exclusive", "Installers who want enquiries without running ads", "Set by each seller. No range printed", "No independent source found, 15 December 2026"],
          ["Retained agency", "A monthly retainer for ongoing work", "Installers who want one team to run it", "Set by each agency. No range printed", "No independent source found, 15 December 2026"],
          ["One-off website fix", "A fixed price for a set list of fixes", "Installers whose site is the weak point", "Set per job. No range printed", "No independent source found, 15 December 2026"],
        ],
      },
      note: "The Professionals group covers many jobs, not only marketing. Read the wage row as a floor for the sum, not a quote for a hire.",
      // GAP cost-ladder-gst: the GST line for this caption is proposed in legal-proposals/ws5-cost.md.
      cta: { note: "Free. No payment details." },
    },
    {
      id: "what-each-buys",
      title: "What does each kind of spend buy?",
      paragraphs: [
        "Each one buys a different thing. None of them promises you a job. What you are paying for is work, not a result.",
      ],
      list: [
        "In-house: one person's time on your site, your Google profile, your ads and your follow-up. You manage them, and you cover their leave.",
        "Paid ads: a place in front of people searching now. You pay the platform for each click or view, whether or not anyone enquires.",
        "Lead seller: a homeowner's request passed to you. You pay for the request, and the homeowner may have sent it to others.",
        "Retained agency: a team and a set list of monthly tasks. The list is what you are buying, so read it line by line.",
        "One-off fix: a set of repairs to the path from your site or Google profile to your phone, then it stops.",
      ],
    },
    {
      id: "shared-vs-exclusive-leads",
      title: "Lead sellers: is cost per lead the wrong number?",
      paragraphs: [
        "For lead sellers, yes. A shared lead goes to two or more installers. An exclusive lead goes to one. Shared leads look cheap and exclusive leads look dear, until you divide by the jobs you sign.",
        "Cost per job won is what you paid a source in a month, divided by the jobs you signed from that month's leads. Count everything you paid, including fees and subscriptions. Count jobs that signed weeks later, as long as they came from that month's leads.",
        "Do the same sum for every source, including your own website, Google Business Profile and referrals. Your own sources still cost something: your time, the site and any ads.",
      ],
      table: {
        caption: "An example, not market data and not a promise. The numbers are invented to show the sum.",
        head: ["Source", "Spent in the month", "Leads", "Jobs signed", "Cost per job won"],
        rows: [
          ["Example shared source", "A$1,200", "30", "3", "A$400"],
          ["Example exclusive source", "A$1,500", "15", "4", "A$375"],
        ],
      },
      note: "Your own figures are the only ones that count. Published close rates from sellers are their own marketing, so we do not print them.",
      // GAP cost-seller-questions: the ask-the-seller table (supplier terms, credits, caps) is proposed in legal-proposals/ws5-cost.md.
    },
    {
      id: "what-moves-cost-per-job",
      title: "What moves your cost per job won?",
      paragraphs: [
        "How you handle the lead can move the result as much as the label on it. This is opinion from watching how enquiries are handled, not a measured figure.",
      ],
      list: [
        "How fast someone calls back, and how many times they try. See [why leads go cold](/leads-going-cold).",
        "Whether the homeowner can reach you when they ring back. A call that rings out on a Saturday sends them to the next number.",
        "How clearly the quote explains the battery discount. See [the 2027 battery rebate changes](/battery-rebate-2027-installers).",
        "Your Google reviews, because a homeowner comparing quotes often looks you up first. See [Google reviews for installers](/google-reviews-for-installers).",
      ],
    },
    {
      id: "track-sources",
      title: "How do you track where each lead came from?",
      paragraphs: [
        "Keep one row per enquiry in a plain spreadsheet. Write the source down the moment the person gets in touch, while you still remember it.",
        "Use seven columns: date in, source, name or reference, when you called back, whether a quote was sent, the result (won, not won or open) and the cost of the lead. At the end of the month, add the cost per source and divide by the jobs marked won.",
        "Ask every caller how they found you, and note the answer even when it is vague. Judge a source after several months of rows, not one month. Jobs can sign weeks after the lead arrives.",
      ],
    },
    {
      id: "in-house",
      title: "What does an in-house marketer cost?",
      paragraphs: [
        `The best independent number we found is pay. The ABS reported median employee earnings in a main job of ${WEEKLY} a week for Professionals in August 2025, released 12 December 2025. Over 52 weeks that is about ${YEARLY}. That is our arithmetic, not an ABS figure.`,
        "It is a median for a wide group, so it is not a quote for a marketing hire. Add super, leave, a laptop, software and the hours you spend managing them. We have not found an independent source for those, so we print no number for them.",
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
        "More ad spend means more to manage. The spend itself goes to the platform, not the provider.",
        "A one-off job usually costs less than a retainer over a year, because the work stops when the list is done.",
      ],
    },
    {
      id: "ask-providers",
      title: "What should you ask any provider before you pay?",
      paragraphs: [
        "Put these to every provider, in writing, and keep the answers next to your tracking sheet. If a provider will not answer, that is also an answer.",
      ],
      ordered: true,
      list: [
        "What is in the monthly fee, task by task?",
        "What will I see in months 1 to 3?",
        "Who does the work, and can I speak to them?",
        "How will you report, and will you show cost per job won by source?",
        "How do you count a lead or an enquiry?",
        "What do you need from me each month?",
      ],
      // GAP cost-provider-questions: questions on minimum term, exit, price rises, GST and ownership are proposed in legal-proposals/ws5-cost.md.
    },
    {
      id: "what-growvera-charges",
      title: "What GrowVera charges",
      paragraphs: [
        "GrowVera sells one of the models in this guide: a service you pay for each month, plus a one-off fix. These are our prices only, set out so you can compare them. They are not a market range.",
        "Prices are set out in full on the [pricing page](/pricing), with what each plan includes and the terms.",
      ],
      table: {
        caption: "GrowVera's own prices. Not a market range.",
        head: ["Plan", "Price", "Who it fits"],
        rows: growveraRows,
      },
      note: "Ad spend, if any, is separate. [How the Scorecard is checked](/how-we-check) explains the free first step.",
      // GAP cost-growvera-terms: minimum terms, cancellation, no outcome promised and GST wording are proposed in legal-proposals/ws5-cost.md.
    },
    {
      id: "how-we-got-these-numbers",
      title: "How did we get these numbers?",
      paragraphs: [
        "We did not run a survey. We searched on 15 December 2026 for independent Australian sources on what installers pay for each kind of marketing. Independent means government, an industry body or a trade or news publication.",
        "We found one usable price input: the ABS earnings figure above. We read it on the ABS page on 15 December 2026.",
        "We left out every price that appears only on the pages of businesses that sell the service, including per-lead prices, close rates and agency fees. They are selling, so they are not independent. We name none of them.",
        "When a source for a range turns up, we will add it with its publisher and date.",
      ],
    },
  ],
  sources: [
    { label: "Australian Bureau of Statistics, Employee earnings, August 2025 (median employee earnings in main job, Professionals, A$1,900 a week; all employees A$1,425 a week)", url: "https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/employee-earnings/aug-2025", date: "released 12 December 2025, read 15 December 2026" },
  ],
  related: [
    { href: "/pricing", label: "GrowVera pricing in full" },
    { href: "/leads-going-cold", label: "Why leads go cold, and how to follow up" },
    { href: "/google-reviews-for-installers", label: "Google reviews for installers" },
    { href: "/how-we-check", label: "How the Scorecard is checked" },
    { href: "/seo-vs-ai-search", label: "SEO vs AI search for installers" },
  ],
  closing: {
    heading: "Check your own enquiry path first",
    body: "Before you pay anyone, see how your own site and Google profile handle an enquiry. The free Scorecard checks tap-to-call, your enquiry form, and your Google rating and review count. Basem goes through it by hand, then sends it by email.",
    cta: "Get my free Scorecard",
  },
};
