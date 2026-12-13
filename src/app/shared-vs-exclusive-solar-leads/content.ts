import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * No market statistics: published lead prices and close rates come from lead
 * sellers and are not independent, so this guide teaches the sum, not a number.
 * No lead providers are named. Every dollar figure in a table is an invented example and says so.
 */
export const CONTENT: GuideContent = {
  path: "/shared-vs-exclusive-solar-leads",
  eyebrow: "Guide for installers",
  h1: "Shared or exclusive solar leads: work it out by cost per job won",
  lead: "Shared leads look cheap and exclusive leads look dear, until you divide by the jobs you actually sign. Here is the sum, a sheet for tracking every source, the questions to put to a lead seller, and where your own enquiries fit.",
  description: "Shared vs exclusive solar leads for Australian installers: compare by cost per job won, track every source, and know what to ask a lead seller.",
  answer:
    "A shared lead goes to two or more installers. An exclusive lead goes to one. The price per lead matters less than the cost per job won: what you paid for a month of leads, divided by the jobs you signed from them. Track each source for a few months before you decide which to keep.",
  sections: [
    {
      id: "difference",
      title: "What is the difference between shared and exclusive leads?",
      paragraphs: [
        "A shared lead is one homeowner's request, sold to more than one installer. An exclusive lead is sold to one installer only. Everything else about the two models follows from that.",
        "With a shared lead the homeowner usually gets competing quotes, so you are racing other installers to the first call and then to the best offer. With an exclusive lead you are not racing anyone, but you usually pay more for each one, and some sellers ask for a territory fee or a monthly commitment.",
        "Neither is good or bad on its own. What matters is what each one costs you per signed job, in your area, with your follow-up. For solar and battery installers, see [solar and battery installer marketing](/solar-and-battery).",
      ],
    },
    {
      id: "the-sum",
      title: "How do you work out cost per job won?",
      paragraphs: [
        "Divide what you paid a source in a month by the jobs you signed from that month's leads. Count everything you paid: lead fees, subscriptions, and any credits you did not get back. Count jobs that signed weeks later, as long as they came from that month's leads.",
        "Do the same for every source, including your own website, Google Business Profile and referrals. Your own sources still cost something: your time, the site, any ads.",
      ],
      table: {
        caption: "An invented example to show the sum (not market data)",
        head: ["Source", "Spent in the month", "Leads", "Jobs signed", "Cost per job won"],
        rows: [
          ["Example shared source", "$1,200", "30", "3", "$400"],
          ["Example exclusive source", "$1,500", "15", "4", "$375"],
        ],
      },
      note: "These numbers are invented to show the arithmetic. Your own figures are the only ones that count, and published close rates from lead sellers are their own marketing, not independent data.",
    },
    {
      id: "what-moves-it",
      title: "What moves your cost per job won?",
      paragraphs: [
        "Your own handling of the lead can move the result as much as the label on it. A shared lead you ring back quickly competes differently from one you ring the next day, and the same is true of an exclusive one. This is opinion from watching how enquiries are handled, not a measured figure.",
      ],
      list: [
        "How fast someone calls back, and how many times they try before giving up. See [why leads go cold](/leads-going-cold).",
        "Whether the homeowner can reach you when they call back: a ring-out to voicemail on a Saturday sends them to the next number on their list. See [missed-call text-back](/missed-calls).",
        "How well the quote explains the battery discount, which changes on fixed dates in 2027 (see the CER source). See [the 2027 battery rebate changes](/battery-rebate-2027-installers).",
        "Your Google reviews, because a homeowner comparing three quotes will often look you up before choosing. See [Google reviews for installers](/google-reviews-for-installers).",
      ],
    },
    {
      id: "ask-the-seller",
      title: "What should you ask a lead seller before you sign?",
      paragraphs: [
        "Ask for answers in writing before you pay anything, because the contract terms decide your real cost more than the headline price. If a seller will not answer a question, that is an answer too.",
      ],
      table: {
        caption: "A checklist to take to any lead seller",
        head: ["Question", "Why it matters", "Your note"],
        rows: [
          ["How many installers receive each lead, and is it the same every time?", "Tells you how many quotes the homeowner will compare", "Write the answer here"],
          ["Where do the leads come from: the seller's own site, paid ads, or bought from someone else?", "Shows how much the homeowner knows they asked for a quote", "Write the answer here"],
          ["What is the credit policy for wrong numbers, out-of-area and duplicate leads, and how long do you have to claim?", "Decides what a bad lead costs you", "Write the answer here"],
          ["Is there a minimum spend, a lock-in period or a territory fee?", "Sets the least you pay in a quiet month", "Write the answer here"],
          ["Can you pause, or cap your weekly spend?", "Lets you stop a source that is not working", "Write the answer here"],
          ["Can you see when each lead was created and when it was sent to you?", "Shows the delay before you can call", "Write the answer here"],
        ],
      },
    },
    {
      id: "track-sources",
      title: "How do you track where each lead came from?",
      paragraphs: [
        "Keep one row per enquiry and write the source down the moment the person first gets in touch. A plain spreadsheet is enough. The point is that the source is recorded when you still remember, not guessed at the end of the quarter.",
        "Ask every caller how they found you, and note it even when the answer is vague. Where a source gives you a lead reference, copy it into the sheet so you can claim a credit later.",
      ],
      table: {
        caption: "A lead-source tracking sheet you can copy (the rows are blank examples)",
        head: ["Date in", "Source", "Name or reference", "Called back (date, time)", "Quote sent", "Result", "Cost of the lead"],
        rows: [
          ["", "Shared source A", "", "", "Yes / No", "Won / Lost / Open", "$"],
          ["", "Exclusive source B", "", "", "Yes / No", "Won / Lost / Open", "$"],
          ["", "Own website", "", "", "Yes / No", "Won / Lost / Open", "$"],
          ["", "Google Business Profile", "", "", "Yes / No", "Won / Lost / Open", "$"],
          ["", "Referral", "", "", "Yes / No", "Won / Lost / Open", "$"],
        ],
      },
      note: "At the end of each month, add the cost column per source and divide by the jobs marked Won. That is your cost per job won for the month.",
    },
    {
      id: "comparison-sites",
      title: "Are quote comparison sites worth it?",
      paragraphs: [
        "That depends on your cost per job won from them, and nobody can answer it for you from outside your business. Comparison sites send a homeowner's request to a few installers, so they suit an installer who is quick to respond and can win on more than price.",
        "Read the seller's supplier terms the way you would read any supply contract, and treat the seller's own claims about close rates as marketing. Try one source for a few months with a weekly cap, record every lead in the sheet above, and keep it only if the sum works.",
      ],
    },
    {
      id: "how-much",
      title: "How much should you spend on leads?",
      paragraphs: [
        "Spend what a signed job is worth to you after costs, multiplied by how many you can realistically deliver. Work backwards from your capacity, not forwards from a lead package.",
        "A source whose cost per job won is well under the profit on a typical job is worth keeping. A source that is close to or above it is not, however busy it keeps the phone. Use a weekly cap while you learn, and raise it only once a few months of rows in your sheet support it.",
      ],
      table: {
        caption: "Reading the result (an invented example, not market data)",
        head: ["What the sheet shows", "What it suggests"],
        rows: [
          ["Cost per job won is well below your profit on a job", "Keep the source and consider a higher cap"],
          ["Cost per job won is close to your profit on a job", "Hold the spend and look at your follow-up"],
          ["Cost per job won is above your profit on a job", "Pause the source and ask for credits you are owed"],
          ["Too few leads to tell", "Keep recording; do not decide on a handful of rows"],
        ],
      },
    },
    {
      id: "own-enquiries",
      title: "Where do your own enquiries fit?",
      paragraphs: [
        "Enquiries that come straight to you through your website, your Google Business Profile or a referral are not shared with anyone when they arrive. They are also the ones you keep if you stop paying a seller.",
        "Many installers end up with a mix. The useful question is which source gives you the lowest cost per job won this quarter. Check your own path too: can a homeowner get from your site to a quote request on a phone? A contact page that does not work on a phone, or a number that rings out, stops them before they reach you. The [free Scorecard](/audit#check) checks that path, and [how the Scorecard is checked](/how-we-check) explains how.",
      ],
    },
    {
      id: "first-call",
      title: "What should you do on the first call to a shared lead?",
      paragraphs: [
        "Be useful before you sell. Confirm the details the homeowner submitted, ask what they want to achieve, and offer a clear next step such as a site visit or a quote by email. A homeowner who has asked several installers to quote will remember the one who made the next step easy.",
        "Write the call into your sheet straight away: the date, the time and what was agreed. If nobody answers, leave a short voicemail with your name, your business and a number that is answered, then try again on another day. That habit costs nothing and gives you the data to judge the source fairly.",
      ],
    },
    {
      id: "when-to-drop",
      title: "When should you drop a lead source?",
      paragraphs: [
        "Drop a source when several months of your own rows show its cost per job won is above what a job earns you, and the seller has not fixed what you raised. One bad month is not enough, because jobs can sign weeks after the lead arrives.",
        "Before you drop it, check your side: were calls returned, did the number answer, was the quote clear? If those are weak, a different source will give you the same result. Ask for any credits you are owed, in writing, before you end the arrangement.",
      ],
    },
  ],
  questions: [
    {
      q: "Is an exclusive lead always better than a shared one?",
      a: "No. An exclusive lead removes the race to the first call, but it usually costs more per lead and may carry a minimum spend. A shared lead can still pay off if you respond quickly and quote well. Compare cost per job won from your own records, not the label on the lead.",
    },
    {
      q: "How many leads do I need before I can judge a source?",
      a: "There is no fixed number, and anyone quoting one is guessing. Judge a source once you have several months of rows and enough signed jobs that one result does not swing the answer. A handful of leads in a single month tells you very little about cost per job won.",
    },
    {
      q: "What counts as a bad lead I should claim a credit for?",
      a: "That is set by the seller's own terms, so read them before you buy. Typical categories are wrong numbers, out-of-area requests and duplicates. Note the lead reference and the date when you find a bad one, and claim inside the window the seller gives you, in writing.",
    },
    {
      q: "What if the homeowner says they already have other quotes?",
      a: "Treat it as normal and do not push back. Our opinion: ask what matters most to them, such as the brand, the warranty or the install date, and make sure your quote answers it clearly. Offer to explain any difference you can see, and leave the decision with them rather than racing on price.",
    },
    {
      q: "Do I have to tell a homeowner my quote is competing with others?",
      a: "No, and you should not ask them to name rivals. Quote clearly, show what is included, and explain the discounts that apply and when they change. A homeowner comparing quotes decides on trust and clarity as much as on the lowest figure.",
    },
    {
      q: "What if a seller will not show me where their leads come from?",
      a: "Treat it as useful information. A seller who will not say how many installers get each lead, or how the homeowner asked for a quote, is asking you to pay without knowing what you are buying. Try one source on a weekly cap, or walk away.",
    },
  ],
  sources: [
    { label: "A lead seller's own blog post on exclusive vs shared solar leads (shown as an example of seller claims, not independent data)", url: "https://www.whysolar.com.au/blog/exclusive-vs-shared-solar-leads", date: "published 18 February 2026" },
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026" },
  ],
  related: [
    { href: "/leads-going-cold", label: "Why leads go cold, and how to follow up" },
    { href: "/missed-calls", label: "Missed-call text-back: own it or rent it" },
    { href: "/google-reviews-for-installers", label: "Google reviews for installers" },
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
  ],
  closing: {
    heading: "Check the enquiries you own",
    body: "Bought leads are only part of the picture. The free Scorecard checks the enquiries that reach you directly: tap-to-call and the enquiry form on your site, plus your Google rating and review count. Basem goes through it by hand, then sends it by email.",
  },
};
