import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Month-1 content batch, written 16 Dec 2026. Every Meta statement below was read on
 * a Meta page opened on 16 Dec 2026 (see `sources`); Meta's pages carry no date, so
 * each source says "read 16 December 2026". Nothing from a search snippet is used.
 * No cost-per-lead figure, result or client number appears: GrowVera has no clients.
 * No GrowVera price is typed here (see /pricing). Consent, privacy, lead data handling
 * and agreement terms are not on this page: they are proposals in
 * docs/design/transformation/legal-proposals/ws5.md.
 */
export const CONTENT: GuideContent = {
  path: "/facebook-ads-for-solar-installers",
  eyebrow: "Guide for installers",
  h1: "Facebook and Instagram ads for solar, battery and HVAC installers: how they work and what to track",
  lead: "What to know before you run Meta ads, or pay someone to run them. How lead ads and booking pages differ, what Meta says about budgets and costs, how to target your area, and why a booked quote visit is the number to watch.",
  description: "Facebook and Instagram ads for solar, battery and HVAC installers: lead forms vs a booking page, Meta's budget and auction rules, area targeting and what to track.",
  answer:
    "A Meta lead ad collects a name and number in a form inside Facebook or Instagram. A booking page asks the homeowner to pick a time. Meta says there is no minimum budget, and costs come from an auction. Track booked quote visits, not form fills. Reply fast, and keep the ad account in your name.",
  keyPoints: [
    "Meta's instant forms come in three types. The default is built for volume. A higher intent type adds a review step.",
    "Meta says there is no minimum budget and that ads should run for at least 7 days.",
    "A form fill is not a booked quote visit. Count the visits. See [what a booked quote visit costs](/cost-per-booked-quote-visit).",
    "Before you hand over an ad account, ask who owns the account, the Page and the leads. The checklist is at the end.",
  ],
  sections: [
    {
      id: "lead-ads",
      title: "How do Meta lead ads and instant forms work?",
      paragraphs: [
        "A lead ad is an ad that collects details from a homeowner without sending them to your website. Meta's Help Centre says lead ads come in three kinds: lead ads with calling, lead ads with an instant form, and lead ads that click to message. The instant form is the best known.",
        "You pick Leads as the campaign objective, then choose instant forms as the place the lead is collected. The homeowner taps the ad and a form opens inside Facebook or Instagram. Meta says contact details such as name, email and phone number may be prefilled if the person has already given them to Meta.",
        "That is why instant forms are easy to fill in. It also means a person can submit in a second, without much thought. A form fill shows interest. It does not show that someone wants a visit.",
      ],
      note: "Source: Meta Business Help Centre, \"About lead ads\" and \"About lead ads with instant form\", read 16 December 2026.",
    },
    {
      id: "form-types",
      title: "What are the instant form types, and which suits an installer?",
      paragraphs: [
        "Meta describes three form types. Here they are in Meta's words, with our view of each for a solar, battery or HVAC quote. The view is opinion, not a Meta finding.",
      ],
      table: {
        caption: "Meta's three instant form types (Meta Business Help Centre, read 16 December 2026) and our view",
        head: ["Form type", "What Meta says", "Our view for an installer"],
        rows: [
          ["More volume (the default)", "Designed to generate a larger number of leads, with a quick submit on a phone.", "More submissions, and more to sort. Needs a quick first reply."],
          ["Higher intent", "Adds a review screen and context under the contact fields. Meta says it helps you receive more intentional submissions. It shows only in mobile feeds.", "A better match when you want a call that goes somewhere, and can only follow up so many."],
          ["Rich creative", "A more flexible, personalised form, with the colour scheme and images you choose.", "Looks better. Does not change who is ready to book."],
        ],
      },
      note: "Meta's own tips for forms: keep them short, add an intro, and use multiple choice questions, such as purchase timeline, to qualify leads.",
    },
    {
      id: "form-or-page",
      title: "Should the ad open a form, or send people to a booking page?",
      paragraphs: [
        "Both work. They suit different goals. A form gives you a name and number to chase. A booking page lets the homeowner choose a time, so the first thing you get is a time to visit, not a number to call.",
        "Our view, not a measured finding: for quotes that need a site visit, a booking page asks for a little more effort and filters out casual taps. A form asks for almost none, so more people submit and fewer of them are ready. Many installers use a form with a question such as \"When would suit a visit?\" to get some of both.",
        "Whichever you choose, the ad is only the first step. How fast you reply matters just as much, and the section on replying covers it.",
      ],
      list: [
        "Instant form: fewer steps for the homeowner, more leads, more sorting for you.",
        "Booking page: more effort for the homeowner, fewer leads, and each one already has a time.",
        "Form with a time question: a middle path. You still need a quick reply to turn it into a visit.",
      ],
    },
    {
      id: "budget",
      title: "What does Meta say about budgets and how ad costs are set?",
      paragraphs: [
        "Meta's Ads page says there are recommended daily budgets for each ad objective, but there is no minimum budget. It also says an ad should run for at least 7 days, so the system has time to learn from its performance.",
        "One catch. Meta's \"Budget is too low\" help page says each ad set needs a minimum budget to deliver consistently. Ads Manager shows a warning, with the amount, if your budget is under it. So there is no fixed spend to get started, but a very small budget may not deliver.",
        "Costs come from an auction. Meta says each time an ad could be shown, its system picks the best ads to run based on their bids and how they are expected to perform, and that the winning bid can be lower than the maximum you set. Meta's pricing page says cost depends on factors such as ad quality, bidding strategy, performance goal, budget type and objective.",
        "A daily budget is an average, not a hard cap. Meta says it may spend up to 75% over your daily budget on some days and less on others, and will not spend more than 7 times the daily budget in a week. A lifetime budget is a hard cap. You pay Meta directly for the spend.",
      ],
      note: "Meta says it is introducing the 75% flexibility gradually, so your account may differ. Sources: Meta Ads page, Meta pricing page and Meta Business Help Centre budget pages, all read 16 December 2026.",
    },
    {
      id: "area",
      title: "Can you target ads to your service area?",
      paragraphs: [
        "Yes. Meta's help page says you can select locations in Ads Manager to reach people in specific areas, including countries, regions, cities and postal codes. You can choose people who live in, have recently spent time in or often visit a place.",
        "Meta also says its location signals are not always exact. You may see some impressions, messages or leads from outside your selected area. Check the suburbs on each lead before you drive anywhere.",
        "Our view: a tight service area can make the audience small. Meta's Ads page says most ads see the best performance with an audience of 2 to 10 million, though it adds that your ideal size may be smaller or larger. Ask whoever sets up your ads how big the audience is, and whether they widened it or kept it tight.",
      ],
      note: "Sources: Meta Business Help Centre, \"About location selection in Meta Ads Manager\", and Meta Ads page, read 16 December 2026.",
    },
    {
      id: "special-category",
      title: "Does a special ad category apply to solar, battery or HVAC ads?",
      paragraphs: [
        "Meta asks every advertiser to say whether a campaign is in a Special Ad Category. Meta's page names these: housing, employment, financial products and services, and social issues, elections or politics. It says this is not a complete list of examples and not legal advice.",
        "The page does not name solar, batteries, energy or air conditioning. Its limits on audience tools (age, gender, postal code, exclusions and lookalike audiences) are described for advertisers based in or reaching the US, and for those reaching Canada and certain European countries. Australia is not named on the page we read.",
        "That is all we can say from Meta's page. If an ad mentions finance or a payment plan, read the financial products wording in Ads Manager when you set up the campaign, and pick the category it asks for. Meta says ads may be rejected if the wrong category is chosen.",
      ],
      note: "Source: Meta Business Help Centre, \"How to choose a special ad category\" and \"About audiences for housing, employment and financial ads\", read 16 December 2026. We have not found a Meta page that names solar or battery ads.",
    },
    {
      id: "booked-visit",
      title: "What is a booked quote visit, and why count it instead of form fills?",
      paragraphs: [
        "A booked quote visit is a homeowner who has agreed a time for you to visit their property and quote. A form fill, a click or a phone number is a lead. It is not a visit yet.",
        "Counting form fills rewards the wrong thing. A form built for volume gives you plenty of fills, and some will not answer. A higher intent form gives you fewer, and they may book more often. If you only count fills, the first looks better. If you count visits, you see which actually fills your calendar.",
        "Pick one rule and keep it. For example: a visit counts when there is a time in your calendar, with the homeowner's agreement. Decide in advance what you do with a cancellation. The method, with a worked sum, is in [what a booked quote visit costs](/cost-per-booked-quote-visit).",
      ],
      cta: { note: "Free. The Scorecard checks the path a homeowner takes from your ad or site to booking." },
    },
    {
      id: "reply",
      title: "How fast should you reply to an ad lead?",
      paragraphs: [
        "As soon as you can. Meta's Help Centre says minimising the time it takes to follow up can improve lead quality, and that downloading leads by hand slows you down. It suggests a CRM or Meta's Leads Center instead.",
        "Meta gives two more tips. Run lead ads during hours your team can respond, and ask on the form when and how the person wants to be contacted. It also warns that a flood of leads can overwhelm a sales team, and suggests ad scheduling so you are ready.",
        "Meta gives no number for \"fast\", and we have not found an independent Australian study that does, so we won't quote one. Pick a standard you can keep, such as a call or text the same business day. Our guide to [leads that go cold](/leads-going-cold) has a follow-up rhythm you can copy.",
      ],
      note: "Source: Meta Business Help Centre, \"Best practices to respond to leads\" and \"Best practices to create lead ads\", read 16 December 2026.",
    },
    {
      id: "handover",
      title: "What should you check before handing your ad account to anyone?",
      paragraphs: [
        "Ask these before you agree to anything. They are questions, not legal advice. For a service you sign up to, read the written terms too.",
      ],
      ordered: true,
      list: [
        "Who owns the ad account? Meta says a business portfolio holds assets such as Pages and ad accounts, and that people with full control of the portfolio can share assets with partners such as an agency.",
        "Is the ad account in your business portfolio, with you as a person with full control? Meta says a partner with full control of an asset cannot share it with another business. Only the owning organisation can.",
        "Does the person running your ads have partner access, rather than your login details?",
        "Who owns the Facebook Page and the Instagram account the ads run from?",
        "Who can see the leads, and where do they go? Meta says that by default all Page admins can download leads, and that people with full control of the portfolio can customise it.",
        "Who pays Meta? Ad spend should go from your payment method to Meta.",
        "What do you get to see each week? Ask for booked quote visits, not only leads and clicks.",
        "What happens to the account if you stop? You should still have the account, the Page and the leads.",
      ],
      note: "Sources: Meta Business Help Centre, \"How to create a business portfolio in Meta Business Suite\", \"Give a partner access to business assets in your business portfolio\" and \"Enable leads access in Meta Business Suite\", read 16 December 2026.",
    },
    {
      id: "growvera",
      title: "How does GrowVera run Facebook and Instagram ads?",
      paragraphs: [
        "GrowVera runs Facebook and Instagram ads for Australian solar, battery and HVAC installers. The Founding Offer: no GrowVera fee until 10 booked quote visits from those ads in 60 days. Ad spend is yours and goes to Meta. We do not guarantee any number of visits. See the [Founding Offer on the home page](/#how-it-works), the [rules in the terms](/terms#clause-20) and the plans on [pricing](/pricing).",
        "GrowVera is one option, and this page is written to help you judge any provider, including us. Use the questions above on us too.",
      ],
    },
  ],
  questions: [
    {
      q: "Do I need a big budget to start Meta ads?",
      a: "Meta says there is no minimum budget, and that an ad should run for at least 7 days. It also says each ad set needs a minimum to deliver consistently, and Ads Manager shows that amount. Start with what you can leave running for a full week.",
    },
    {
      q: "Is a lead ad better than sending people to my website?",
      a: "Neither is better for every installer. A lead ad is quicker for the homeowner. A booking page asks for more effort and gives you a time to visit. Judge them by booked quote visits over the same weeks.",
    },
    {
      q: "Will Meta show my ads only in my suburbs?",
      a: "Mostly. Meta says its location signals are not always exact, so some leads may come from outside the area you chose. Check each lead's suburb.",
    },
    {
      q: "Does a solar ad need a special ad category?",
      a: "Meta's page lists housing, employment, financial products and services, and social issues, elections or politics. It does not name solar or batteries. Choose the category Ads Manager asks for, and read it carefully if your ad mentions finance.",
    },
    {
      q: "What should I track each week?",
      a: "Spend, leads, booked quote visits and the cost of each visit, all for the same weeks. Add the suburb of each lead, so you can see whether the area is right.",
    },
  ],
  sources: [
    { label: "Meta for Business, \"Meta Ads: Start Advertising on Facebook, Instagram, Messenger & WhatsApp\" (no minimum budget; run at least 7 days; audience size 2 to 10 million)", url: "https://www.facebook.com/business/ads", date: "read 16 December 2026, page undated" },
    { label: "Meta for Business, \"Facebook and Instagram Ads Pricing & Cost: An Overview\" (cost factors)", url: "https://www.facebook.com/business/ads/pricing", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About lead ads\"", url: "https://www.facebook.com/business/help/leads", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About lead ads with instant form\"", url: "https://www.facebook.com/business/help/761812391313386", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About Instant Form Types\"", url: "https://www.facebook.com/business/help/252352181957512", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Best Practices to Create Lead Ads\"", url: "https://www.facebook.com/business/help/435270316658768", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Best Practices to Respond to Leads\"", url: "https://www.facebook.com/business/help/2246428158756947", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About budgets in Meta Ads Manager\" and \"About Daily Budgets\"", url: "https://www.facebook.com/business/help/214319341922580", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Budget Is Too Low\" (each ad set needs a minimum budget)", url: "https://www.facebook.com/business/help/1870791083202806", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Ad auction\" (the winning bid can be lower than your maximum)", url: "https://www.facebook.com/business/help/163066663757985", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About location selection in Meta Ads Manager\"", url: "https://www.facebook.com/business/help/202297959811696", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"How to Choose a Special Ad Category\"", url: "https://www.facebook.com/business/help/298000447747885", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"About audiences for housing, employment and financial ads\"", url: "https://www.facebook.com/business/help/2220749868045706", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"How to create a business portfolio in Meta Business Suite\"", url: "https://www.facebook.com/business/help/1710077379203657", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Give a Partner Access to Business Assets in Your Business Portfolio\"", url: "https://www.facebook.com/business/help/1717412048538897", date: "read 16 December 2026, page undated" },
    { label: "Meta Business Help Center, \"Enable Leads Access in Meta Business Suite\"", url: "https://www.facebook.com/business/help/618808448980683", date: "read 16 December 2026, page undated" },
  ],
  related: [
    { href: "/cost-per-booked-quote-visit", label: "What a booked quote visit costs" },
    { href: "/leads-going-cold", label: "Why leads go cold" },
    { href: "/shared-vs-exclusive-solar-leads", label: "Shared or exclusive solar leads" },
    { href: "/pricing", label: "Pricing" },
  ],
  closing: {
    heading: "Is the path from ad to booking easy?",
    body: "An ad only helps if the homeowner can book without a fuss. The free Scorecard looks at your website enquiry path, your Google reviews and a bonus AI check. Basem looks it over himself before emailing it to you.",
  },
};
