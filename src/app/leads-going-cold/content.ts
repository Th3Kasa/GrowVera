import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * No statistics on response times or conversion: none found that are
 * independent and Australian (docs/research/2026-12-ws5-installer-questions.md).
 */
export const CONTENT: GuideContent = {
  path: "/leads-going-cold",
  eyebrow: "Guide for installers",
  h1: "Why solar and HVAC quotes go quiet, and a follow-up that stays within the rules",
  lead: "Many quotes go quiet rather than get a clear no. Here is a simple follow-up rhythm for solar, battery and air conditioning quotes, with message templates and the Spam Act points that apply to texts and emails.",
  description: "A follow-up plan for solar, battery and HVAC quotes that go quiet: timing, call and text templates, and the Spam Act rules for follow-up messages.",
  answer:
    "Quotes go quiet because the homeowner is comparing, waiting on a partner or unsure about the rebate. Follow up on a fixed rhythm: a call the same day, a text on day 2, an email on day 7 and a final note on day 21. Keep every message about their quote and include an opt-out.",
  sections: [
    {
      id: "why",
      title: "Why do quotes go quiet?",
      paragraphs: [
        "A homeowner who asked for a quote is rarely saying no when they go quiet. Common reasons are simpler: they are waiting for two more quotes, their partner hasn't looked yet, or they don't understand how the discount on their quote works.",
        "For batteries in 2027 there is a fixed-date reason too. The federal discount depends on the installation date and steps down on 1 January, 1 March and 1 April 2027, so a quote that sits for a month can change. See [the 2027 battery rebate changes](/battery-rebate-2027-installers).",
      ],
    },
    {
      id: "rhythm",
      title: "What follow-up rhythm should you use?",
      paragraphs: ["Write it down and run it the same way for every quote, so nothing depends on who remembers. It fits [solar and battery](/solar-and-battery) and [ducted air conditioning](/hvac) quotes alike."],
      table: {
        caption: "Follow-up rhythm after a quote is sent",
        head: ["When", "How", "What it does"],
        rows: [
          ["Same day", "Call", "Checks the quote arrived and answers the first question while it's fresh"],
          ["Day 2", "Text", "A short nudge with one useful fact, such as the date their discount depends on"],
          ["Day 7", "Email", "Answers the common questions in writing, so a partner can read it too"],
          ["Day 21", "Text or email", "A plain final note that leaves the door open"],
        ],
      },
      note: "After the final note, stop. A homeowner who comes back later knows where to find you.",
    },
    {
      id: "templates",
      title: "What should the messages say?",
      paragraphs: ["Edit them into your own words. Keep each one about their quote."],
      list: [
        "Day 2 text: \"Hi [name], [your name] from [business] here. Just checking the battery quote came through OK. The discount on it is set by the install date, so happy to talk timing whenever suits. Reply STOP to opt out.\"",
        "Day 7 email subject: \"Your [system] quote: the questions most people ask\". Body: three short answers (price, install date and discount, warranty), your name, business name, ABN, phone, and an unsubscribe line.",
        "Day 21 text: \"Hi [name], [your name] from [business]. I won't keep chasing. If you'd like to go ahead or change anything on the quote, just reply here. Reply STOP to opt out.\"",
      ],
    },
    {
      id: "spam-act",
      title: "What does the Spam Act require for follow-up texts and emails?",
      paragraphs: [
        "Under the Spam Act, a commercial text or email needs consent, must identify the sender, and must include a working way to unsubscribe. A message is commercial if it has any promotional content, or a link to it, even when most of it is factual.",
        "A homeowner who asked you for a quote has a relationship with you about that quote, which is why follow-ups should stay about it. Keep a record of how the enquiry came in. The ACMA's guidance covers consent, identification and unsubscribing in plain terms.",
      ],
      list: [
        "Name your business in every message, with contact details that stay accurate for at least 30 days.",
        "Include an unsubscribe in every commercial message. For texts, the ACMA's sample wording is \"Reply STOP\".",
        "Honour an opt-out quickly: the Act allows up to 5 working days.",
        "Don't move someone from a quote follow-up onto a general promotions list without their consent.",
      ],
      note: "This is general information, not legal advice. Check the ACMA's guidance for your own situation.",
    },
    {
      id: "track",
      title: "How do you track which follow-up works?",
      paragraphs: [
        "A spreadsheet is enough: quote date, source, each follow-up date, outcome. After a couple of months you can see which step brings people back and which source goes quiet most often. That last number feeds straight into [cost per job won by lead source](/shared-vs-exclusive-solar-leads). The [free Scorecard](/audit#check) checks the path a homeowner uses to ask for a quote from your website.",
      ],
    },
  ],
  sources: [
    { label: "ACMA: Avoid sending spam", url: "https://www.acma.gov.au/avoid-sending-spam", date: "checked 12 December 2026" },
    { label: "ACMA: Fact sheet, email and SMS unsubscribe rules", url: "https://www.acma.gov.au/sites/default/files/2024-05/Fact%20sheet%20-%20email%20and%20SMS%20unsubscribe%20rules.pdf", date: "May 2024" },
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026" },
  ],
  related: [
    { href: "/shared-vs-exclusive-solar-leads", label: "Shared or exclusive solar leads" },
    { href: "/missed-calls", label: "Missed-call text-back: own it or rent it" },
    { href: "/hvac", label: "Marketing for ducted air conditioning and HVAC installers" },
  ],
  closing: {
    heading: "Is replying easy for a homeowner?",
    body: "A follow-up rhythm only helps if the enquiry arrives. The free Scorecard checks whether your site makes it easy to call or send a form from a phone. Basem looks it over himself before emailing it to you.",
  },
};
