import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * No market statistics: published lead prices and close rates come from lead
 * sellers and are not independent, so this guide teaches the sum, not a number.
 */
export const CONTENT: GuideContent = {
  path: "/shared-vs-exclusive-solar-leads",
  eyebrow: "Guide for installers",
  h1: "Shared or exclusive solar leads: work it out by cost per job won",
  lead: "Shared leads look cheap and exclusive leads look dear, until you divide by the jobs you actually sign. Here is the sum, the questions to ask a lead seller, and what changes when you own your own enquiries.",
  description: "Shared vs exclusive solar leads for Australian installers: compare by cost per job won, what to ask a lead seller, and where your own enquiries fit.",
  answer:
    "A shared lead goes to two or more installers. An exclusive lead goes to one. The price per lead matters less than the cost per job won: what you paid for a month of leads, divided by the jobs you signed from them. Track each source for a few months before you decide which to keep.",
  sections: [
    {
      id: "difference",
      title: "What is the difference between shared and exclusive leads?",
      paragraphs: [
        "A shared lead is one homeowner's request, sold to several installers at once. Quote comparison sites in Australia typically send each request to a small number of installers, so the homeowner gets competing prices.",
        "An exclusive lead is sold to one installer. You are not racing anyone to the first call, but you usually pay more for each one, and some sellers ask for a territory or a monthly commitment.",
        "Neither is good or bad on its own. What matters is what each one costs you per signed job, in your area, with your follow-up. For solar and battery installers, see [solar and battery installer marketing](/solar-and-battery).",
      ],
    },
    {
      id: "the-sum",
      title: "How do you work out cost per job won?",
      paragraphs: [
        "Take one lead source and one month. Add up everything you paid it: lead fees, subscriptions, credits you did not get back. Divide by the jobs you signed from that month's leads, even if they signed weeks later.",
        "Do the same for every source, including your own website, Google Business Profile and referrals. Your own sources still cost something: your time, the site, any ads.",
      ],
      table: {
        caption: "A made-up example to show the sum (not market data)",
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
        "Speed and follow-up can change the result more than the label on the lead. A shared lead you call back the same hour competes differently from one you call the next day.",
      ],
      list: [
        "How fast someone calls back, and how many times they try before giving up.",
        "Whether the homeowner can reach you when they call back: a ring-out to voicemail on a Saturday sends them to the next number on their list.",
        "How well the quote explains the battery and solar discounts, which change on fixed dates in 2027. See [the 2027 battery rebate changes](/battery-rebate-2027-installers).",
        "Your Google reviews, because a homeowner comparing three quotes will often look you up before choosing.",
      ],
    },
    {
      id: "ask-the-seller",
      title: "What should you ask a lead seller before you sign?",
      paragraphs: ["Get the answers in writing. If a seller won't answer one, that is an answer too."],
      list: [
        "How many installers receive each lead, and is that number the same every time?",
        "Where do the leads come from: their own site, paid ads, or bought from someone else?",
        "What is the credit policy for wrong numbers, out-of-area or duplicate leads, and how long do you have to claim?",
        "Is there a minimum spend, a lock-in period or a territory fee?",
        "Can you pause in a quiet month, or cap your weekly spend?",
      ],
    },
    {
      id: "own-enquiries",
      title: "Where do your own enquiries fit?",
      paragraphs: [
        "Enquiries that come straight to you, through your website, your Google Business Profile or a referral, are not shared with anyone at the moment they arrive. They are also the ones you keep if you stop paying a seller.",
        "Many installers end up with a mix. The useful question is which source gives you the lowest cost per job won this quarter. Check your own path too: can a homeowner get from your site to a quote request on a phone? A contact page that doesn't work on a phone, or a number that rings out, stops them before they reach you. The [free Scorecard](/audit#check) checks that path, and [how the Scorecard is checked](/how-we-check) explains how.",
      ],
    },
  ],
  sources: [
    { label: "WhySolar: Exclusive vs shared solar leads (a lead seller's own page, shown as an example of seller claims)", url: "https://www.whysolar.com.au/blog/exclusive-vs-shared-solar-leads", date: "published 18 February 2026" },
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026" },
  ],
  related: [
    { href: "/leads-going-cold", label: "Why leads go cold, and how to follow up" },
    { href: "/missed-calls", label: "Missed-call text-back: own it or rent it" },
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
  ],
  closing: {
    heading: "Check the enquiries you own",
    body: "Bought leads are only part of the picture. The free Scorecard checks the enquiries that reach you directly: tap-to-call and the enquiry form on your site, plus your Google rating and review count. Basem goes through it by hand, then sends it by email.",
  },
};
