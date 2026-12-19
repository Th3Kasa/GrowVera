import type { GuideContent } from "@/app/research/_guide/Guide";
import { formatAud } from "@/lib/tiers";

// Invented example row: the fee is an invented round number, not a GrowVera package price.
const exampleSpend = 1500;
const exampleFee = 800;
const exampleTotal = exampleSpend + exampleFee;
const cents = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * Month-1 content batch, written 16 Dec 2026. Every figure below was read on a page
 * opened on 16 Dec 2026 (see `sources`). Lead-seller prices and Meta help-centre
 * pages that would not load that day are left out, not quoted from search snippets.
 * The worked example uses invented numbers and says so. No GrowVera price is typed here.
 * Legal wording lives only in /terms (clause 20); this page links to it.
 */
export const CONTENT: GuideContent = {
  path: "/cost-per-booked-quote-visit",
  eyebrow: "Guide for installers",
  h1: "What a booked quote visit costs: Meta ads vs lead sellers",
  lead: "A cheap lead is not a cheap quote visit. Here is how to work out what you pay for each booked quote visit from a lead seller, from Meta ads you run, and from Meta ads someone runs for you.",
  description: "How to work out cost per booked quote visit for solar, battery and ducted HVAC: lead sellers vs Meta ads, a formula, an example and questions to ask.",
  answer:
    "Judge each source by cost per booked quote visit, not cost per lead. Divide what you spent by the visits a homeowner actually booked. A cheap lead can cost more per visit if few answer or book. Work it out for each source over the same weeks.",
  sections: [
    {
      id: "formula",
      title: "How do you work out cost per booked quote visit?",
      paragraphs: [
        "Add up everything you paid for a source in a period. Divide it by the number of booked quote visits from that source in the same period.",
        "A booked quote visit is a homeowner who has agreed a time for you to visit their property and quote. An enquiry form, a missed call or a name on a list is a lead. It is not a visit yet.",
        "Counting visits keeps you honest. A source that sends many leads and few visits costs more per visit than its price per lead suggests.",
      ],
      list: [
        "Spend: lead fees, ad spend, any fee to someone who runs your ads, and any tool you pay for to run that source.",
        "Booked quote visits: visits in your calendar, from that source, in the same weeks as the spend.",
        "Cost per booked quote visit = spend divided by booked quote visits.",
        "Count a visit the same way for every source. Decide first whether a homeowner who cancels, or does not turn up, counts.",
      ],
      note: "Keep a second number beside it: cost per accepted quote. Visits are the part you can measure early. Accepted quotes take weeks.",
    },
    {
      id: "compare",
      title: "What do you pay for, and what do you get, from each source?",
      paragraphs: [
        "These are the three common ways to get a quote visit. The table says what you pay for and what you get. It does not rank them. Prices change, so read the current terms from each provider.",
      ],
      table: {
        caption: "Three sources of quote visits, compared on what you pay for",
        head: ["", "Lead seller", "Meta ads you run", "Meta ads someone runs for you"],
        rows: [
          ["You pay for", "Each lead, or a plan that includes lead credits. Check the seller's own price page.", "Ad spend, paid to Meta from your account. The daily budget is an average, so some days can spend more (Meta, About budgets).", "Ad spend to Meta, plus a fee to whoever runs the ads."],
          ["You get", "A homeowner's details after they asked a seller's site for quotes.", "Leads or messages from your own ads, in your own account.", "The same as running them yourself, with someone else doing the set-up and changes."],
          ["Shared with others?", "Often. SolarQuotes says it refers a customer to up to three installers (SolarQuotes home page).", "No. The enquiry is sent to you. Other installers may be advertising in the same suburbs.", "No, if the ads and accounts are yours."],
          ["Minimum spend", "Check the seller's terms.", "Meta says there is no minimum budget (Meta Ads page). It suggests running ads for at least 7 days.", "Ask. Any minimum comes from the provider, not from Meta."],
          ["Who follows up?", "You, and you are racing the other installers.", "You, or your own tool.", "Ask who replies to the enquiry and who books the visit."],
          ["Count visits by", "Your calendar, matched to the lead source.", "Your calendar, matched to the ad.", "A count you can see for yourself, not only a report."],
        ],
      },
      note: "Sources: SolarQuotes, home page, read 16 Dec 2026. Meta, Meta Ads page, read 16 Dec 2026. Meta Business Help Center, About budgets, read 16 Dec 2026. Links are in Sources below.",
    },
    {
      id: "example",
      title: "What does the sum look like with real numbers?",
      paragraphs: [
        "These numbers are invented to show the sum. They are not prices from any seller or Meta, and not a result anyone should expect. Use your own.",
      ],
      table: {
        caption: "An example with invented numbers for one month",
        head: ["Source", "Total spend", "Leads", "Booked visits", "Per lead", "Per booked visit"],
        rows: [
          ["Lead seller", "$600", "12", "3", "$50", "$200"],
          ["Meta ads you run", "$1,500", "40", "6", "$37.50", "$250"],
          [`Meta ads run for you (${formatAud(exampleSpend)} spend plus a ${formatAud(exampleFee)} fee)`, formatAud(exampleTotal), "45", "7", cents(exampleTotal / 45), cents(exampleTotal / 7)],
        ],
      },
      note: "In this example the cheapest lead is not the cheapest visit. That is why the visit is the number to count.",
    },
    {
      id: "factors",
      title: "What moves the cost per booked visit?",
      paragraphs: ["Six things change the number. Most of them are in your hands once the lead arrives."],
      list: [
        "Speed to reply. Our view, not a measured finding: a homeowner who gets a reply sooner has less reason to book someone else. Set a reply standard you can keep.",
        "How many installers share the lead. If three installers get the same homeowner, your chance of a visit falls. See [shared vs exclusive solar leads](/shared-vs-exclusive-solar-leads).",
        "Form or booking. A form asks the homeowner to wait for a call. A booking tool lets them pick a time. Fewer steps between the ad and the calendar means fewer enquiries that stall.",
        "Follow-up. Most quotes go quiet because nobody gives the homeowner a next step. See [why leads go cold](/leads-going-cold).",
        "Who counts as a lead. Tyre-kickers, wrong suburbs and the wrong trade all add to spend and subtract nothing from the visit count. Ask for a way to filter them out.",
        "Time of year and offer. A battery rebate date or a heatwave changes how many people ask. Compare months with care.",
      ],
    },
    {
      id: "questions-to-ask",
      title: "What should you ask any provider?",
      paragraphs: ["Put these to a lead seller, a freelancer or anyone who offers to run your ads. Write the answers down."],
      list: [
        "What exactly do I pay, in total, each month? Include set-up, fees, tools and ad spend.",
        "How many other installers get the same enquiry?",
        "What counts as a booked quote visit? Does a cancellation count? Does a no-show?",
        "Where can I see every counted visit, with its date?",
        "Who owns the ad account, the page, the leads and the booking tool if I stop?",
        "Is there a minimum term, and how do I leave?",
        "Who replies to the homeowner, and how quickly do you expect that to happen?",
      ],
      ordered: true,
    },
    {
      id: "founding-offer",
      title: "How does GrowVera's Founding Offer count booked visits?",
      paragraphs: [
        "GrowVera runs Facebook and Instagram ads for solar, battery and ducted-HVAC installers. The Founding Offer means no GrowVera fee until 10 booked quote visits from those ads in 60 days. Ad spend is yours and goes to Meta. There is no promise of any number of visits.",
        "The count is the same sum as above. A visit counts when a homeowner books a time to quote through the ads we run. You can see each counted booking. The exact rules are in [clause 20 of the terms](/terms#clause-20). The [home page](/#how-it-works) shows the steps. After the Founding Offer, the fee is priced in your written scope, and [services](/services) shows what we do.",
      ],
    },
  ],
  questions: [
    {
      q: "Is cost per lead a bad number?",
      a: "No. It is a useful first check. It just stops short of the question you care about: how much it costs to get a homeowner to agree a time for you to visit.",
    },
    {
      q: "Do I need a booking tool to count visits?",
      a: "No. A calendar and a note of where each enquiry came from will do. A booking tool makes the count easier and shortens the path from ad to visit.",
    },
  ],
  sources: [
    { label: "SolarQuotes, home page (says it refers a customer to up to three installers; the page showed a maintenance notice when opened)", url: "https://www.solarquotes.com.au/", date: "read 16 Dec 2026" },
    { label: "Meta, \"Meta Ads: Start Advertising on Facebook, Instagram, Messenger & WhatsApp\" (no minimum budget; run ads for at least 7 days)", url: "https://www.facebook.com/business/ads", date: "read 16 Dec 2026, page undated" },
    { label: "Meta Business Help Center, \"About budgets in Meta Ads Manager\" (a daily budget is an average; some days spend more, the week stays within 7 times the daily budget)", url: "https://www.facebook.com/business/help/214319341922580", date: "read 16 Dec 2026, page undated" },
  ],
  related: [
    { href: "/shared-vs-exclusive-solar-leads", label: "Shared vs exclusive solar leads" },
    { href: "/leads-going-cold", label: "Why leads go cold" },
    { href: "/services", label: "Services" },
  ],
  closing: {
    heading: "See where your enquiries stall first",
    body: "Before you compare sources, check what a homeowner sees when they try to book with you. The free Scorecard looks at your website enquiry path, your Google reviews and a bonus AI check.",
  },
};
