import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Approved by Basem 13 Dec 2026 (GUIDE_ROUTES, src/lib/site.ts).
 * No statistics on response times or conversion: none found that are
 * independent and Australian (docs/research/2026-12-ws5-installer-questions.md).
 * Spam Act points are limited to what the two ACMA sources below say; the extra
 * sections here are opinion or process, written as such.
 */
export const CONTENT: GuideContent = {
  path: "/leads-going-cold",
  eyebrow: "Guide for installers",
  h1: "Solar and HVAC quote follow-up, and a text-back for unanswered calls",
  lead: "Many enquiries go quiet rather than get a clear no, and some never reach you because the phone rang out on a roof. This guide covers a simple follow-up rhythm for solar, battery and air conditioning quotes, a missed-call text-back for calls you could not answer, message templates, a tracker sheet and the Spam Act points for texts and emails.",
  description: "How to follow up a solar, battery or HVAC quote that goes quiet, and set up a missed-call text-back for unanswered calls: templates, a tracker sheet and the Spam Act rules.",
  answer:
    "Quotes go quiet because the homeowner is comparing, waiting on a partner or unsure about the rebate. Follow up on a fixed rhythm: a call the same day, a text on day 2, an email on day 7 and a final note on day 21. For calls you could not answer, a missed-call text-back tells the caller you will ring back. Keep every message about their quote or call and include an opt-out.",
  sections: [
    {
      id: "why",
      title: "Why do quotes go quiet?",
      paragraphs: [
        "A homeowner who asked for a quote is rarely saying no when they go quiet. Common reasons are simpler: they are waiting for two more quotes, their partner hasn't looked yet, or they don't understand how the discount on their quote works.",
        "For batteries in 2027 there is a fixed-date reason too. The federal discount depends on the installation date and steps down on 1 January, 1 March and 1 April 2027, so a quote that sits for a month can change. See [the 2027 battery rebate changes](/battery-rebate-2027-installers).",
        "Our view, not a measured finding: most quiet quotes are a missing next step, not a missing price. The homeowner has nothing to reply to, so nothing happens. A short, specific follow-up gives them something to answer.",
      ],
    },
    {
      id: "how-fast",
      title: "How fast should you reply to a new enquiry?",
      paragraphs: [
        "As soon as you can, and on the same business day. We have not found an independent Australian study that puts a number on response time for solar or HVAC, so this guide does not quote one.",
        "Pick a standard you can keep and write it down, for example \"every new enquiry gets a call or text before the end of the business day\". A standard you meet every time beats a faster one you meet when you remember. If you are usually on a roof, set up a way to acknowledge the call while you are busy. The missed-call text-back section below shows how.",
      ],
    },
    {
      id: "rhythm",
      title: "What follow-up rhythm should you use?",
      paragraphs: [
        "Four touches over three weeks: call, text, email, final note. Write it down and run it the same way for every quote, so nothing depends on who remembers. It fits [solar and battery](/solar-and-battery) and [ducted air conditioning](/hvac) quotes alike.",
      ],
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
      id: "how-many",
      title: "How many times should you follow up a quote?",
      paragraphs: [
        "Four times is a reasonable ceiling for a residential quote: one call, one text, one email and one final note. There is no rule that sets this number. It is a judgement about being helpful without becoming a nuisance.",
        "If the homeowner replies at any point, the rhythm stops and the conversation takes over. If they say no, thank them, record the reason and close the quote. If they ask you to stop, stop straight away.",
      ],
    },
    {
      id: "templates",
      title: "What should the messages say?",
      paragraphs: [
        "Short, about their quote, and easy to answer. Edit these into your own words and keep each one about their quote.",
      ],
      list: [
        "Same-day voicemail: \"Hi [name], it's [your name] from [business]. I sent your [system] quote this morning and wanted to check it arrived. I'm on [number] if you have questions, and I'll try you again on [day].\"",
        "Day 2 text: \"Hi [name], [your name] from [business] here. Just checking the battery quote came through OK. The discount on it is set by the install date, so happy to talk timing whenever suits. Reply STOP to opt out.\"",
        "Day 7 email subject: \"Your [system] quote: the questions most people ask\". Body: three short answers (price, install date and discount, warranty), your name, business name, ABN, phone, and an unsubscribe line.",
        "Day 21 text: \"Hi [name], [your name] from [business]. I won't keep chasing. If you'd like to go ahead or change anything on the quote, just reply here. Reply STOP to opt out.\"",
      ],
    },
    {
      id: "comparing",
      title: "What do you say when they are comparing quotes?",
      paragraphs: [
        "Say that comparing is sensible, and offer to help them compare like with like. Don't criticise the other installer or pressure them for a decision.",
        "Useful things to offer: a plain list of what your quote includes (panel and inverter brands, battery size, warranty terms, who does the install), and the date their discount depends on. If another quote looks cheaper, the gap is often a difference in what is included, and a side-by-side list lets the homeowner see that for themselves. Offer that list; don't argue it.",
      ],
    },
    {
      id: "partner",
      title: "What if a partner or family member hasn't seen the quote?",
      paragraphs: [
        "Ask who else is part of the decision, and write the day 7 email so that person can read it without you in the room. A decision made by two people often waits on the one you haven't spoken to.",
        "A good question on the same-day call is: \"Is there anyone else who'll want to look at this, and would it help if I sent a one-page summary?\" Then send that summary, with the questions most people ask answered in plain words.",
      ],
    },
    {
      id: "missed-call-text-back",
      title: "How does a missed-call text-back work?",
      paragraphs: [
        "When a call goes unanswered, the tool sends the caller a text from a number they can reply to. A homeowner calls, you are on the tools, the call rings out, and they get a text: who you are, that you are on a job, and when you will call back. Some tools also ask one question, such as their suburb or what they need.",
        "The point is simple. A caller who hears nothing may ring the next installer on their list. A caller who gets a reply knows a real business got the message. That is our reading of how callers behave, not a measured result.",
      ],
    },
    {
      id: "text-back-wording",
      title: "What should the text-back say?",
      paragraphs: [
        "Say who you are, that you missed the call, when you will ring back, and ask one easy question. Keep it factual, with no offers and no links to a sales page.",
        "Asking for the suburb and the type of job helps you order the call-back list when you finish the roof. It also gives the caller something to answer, which turns a one-way message into a conversation.",
      ],
      list: [
        "Daytime: \"Hi, it's [your name] from [business]. Sorry I missed you, I'm on a job. I'll call you back by [time]. If it can't wait, reply with your suburb and what you need.\"",
        "After hours: \"Hi, it's [your name] from [business]. We're closed for the day. I'll call you back at [time] tomorrow. If you reply with your suburb and what you need, I'll have it in front of me when I ring.\"",
        "Busy season: \"Hi, it's [your name] from [business]. I'm flat out on installs this week. I'll call you back on [day]. Reply with your suburb and what you need so I can ring you with the right information.\"",
      ],
    },
    {
      id: "text-back-diy",
      title: "Can you set up a text-back yourself?",
      paragraphs: [
        "Yes, the basic version doesn't need an agency. Options worth checking with your phone provider or app store:",
      ],
      list: [
        "A business phone service or VoIP app on your existing number that has an auto-reply for unanswered calls.",
        "Your carrier's call forwarding for no answer, busy and unreachable, pointed at a number that sends the text. The dialling codes differ by carrier, so use your carrier's own help page.",
        "A call-forwarding setup where unanswered calls go to an office phone or a shared number someone else picks up.",
        "A voicemail greeting that says when you call back, paired with a habit of returning calls at set times each day.",
      ],
      note: "Features and prices change often, so compare current plans yourself. Check that the text comes from your own number, not a random one.",
    },
    {
      id: "text-back-limits",
      title: "What can a text-back not do, and what happens next?",
      paragraphs: [
        "It can't text a caller whose number is withheld, and a landline can't receive an ordinary text. Those callers still need a phone call back. Diverting unanswered calls to another number can also change where your voicemail goes, so call yourself from another phone, leave the call unanswered and see where a message ends up.",
        "The text is the easy part. What decides whether it works is the call-back. Block out set times each day, such as the start of lunch and the end of the day, and keep to them. If a caller replies with a job you don't do, or outside your area, say so politely. Log each reply in the same sheet you use for quotes, with the source marked as phone.",
      ],
    },
    {
      id: "own-or-rent",
      title: "Own it or rent it: how do the two compare?",
      paragraphs: [
        "Owning is usually the simpler choice for a small installer, because you control the wording and the set-up. Renting can be quicker to start. This is a comparison of set-ups, not a recommendation of any product.",
      ],
      table: {
        caption: "Own it or rent it, on set-up and day-to-day use",
        head: ["Criterion", "Own it (your account)", "Rent it (agency runs it)"],
        rows: [
          ["Message wording", "You edit it whenever you like", "May need a request to the agency"],
          ["Set-up effort", "More work up front", "Done for you, to a point"],
          ["When it breaks", "You fix it or ask your provider", "The agency fixes it, if they respond"],
          ["Who sees replies", "You, on your own phone or inbox", "Check where replies land and how fast you see them"],
        ],
      },
      note: "Before renting, ask whether you can edit the wording yourself and who answers a caller's reply.",
    },
    {
      id: "measure",
      title: "How do you know a text-back is worth paying for?",
      paragraphs: [
        "Your phone bill or call log shows how many calls rang out last month. Count them before you switch anything on, then again a month later, and count how many of those callers became quotes. That tells you if it is worth paying for.",
        "Judge it on your own numbers, not on a vendor's calculator. The [free Scorecard](/audit#check) also checks whether your website makes it easy to call or enquire from a phone. See [how the Scorecard is checked](/how-we-check).",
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
        "A spreadsheet is enough: one row per quote, with the columns below. After a couple of months you can see which step brings people back, which source goes quiet most often and which reasons for a no come up again and again. That last number feeds straight into [cost per job won by lead source](/installer-marketing-cost-australia#shared-vs-exclusive-leads).",
        "Copy the columns into any spreadsheet. Fill in the follow-up columns as you do each step, and always record a reason when a quote closes, even if the reason is \"no reply\".",
      ],
      table: {
        caption: "Quote follow-up tracker: columns to copy into a sheet",
        head: ["Column", "What to enter", "Why it is there"],
        rows: [
          ["Date quoted", "The day the quote was sent", "Sets the day 2, 7 and 21 dates"],
          ["Customer and suburb", "First name and suburb", "Lets you find the quote fast without a long record"],
          ["Lead source", "Website form, phone, referral, comparison site, other", "Shows which source goes quiet most often"],
          ["System and value", "Solar, battery, ducted air conditioning, and the quote total", "Shows which jobs stall, and what is at stake"],
          ["Follow-ups done", "Date against call, text, email and final note", "Shows whether the rhythm is being run"],
          ["Opt-out", "Yes, with the date they asked", "Stops any further message to them"],
          ["Outcome", "Won, lost or no reply", "Gives you the numbers for cost per job won"],
          ["Reason", "Price, timing, went elsewhere, rebate, no reply", "Shows what to fix first"],
        ],
      },
      note: "Keep only what you need to run the quote. The more personal detail in a sheet, the more there is to protect.",
    },
  ],
  questions: [
    {
      q: "Should I follow up a quote by phone or by text?",
      a: "Use both, in that order. A call on the same day lets the homeowner ask something while the quote is fresh. A text on day 2 is easy to answer when they are busy. Which they prefer is their choice, so ask on the first call and note it in your tracker.",
    },
    {
      q: "What should I do when a homeowner replies STOP?",
      a: "Stop the follow-up texts, record the date in your tracker and don't add them to any other list. The Spam Act allows up to 5 working days to act on an opt-out, but there is little reason to wait. If they only replied to the text, a short thank-you call is a judgement call; when in doubt, leave them be.",
    },
    {
      q: "When should I close a quote as lost?",
      a: "After the day 21 note, if there is no reply, mark it as no reply and move on. Keep the row in your sheet, because some homeowners return months later. Close it sooner if they tell you they have gone elsewhere, and record the reason they gave.",
    },
    {
      q: "Should I offer a discount to get a quiet quote moving?",
      a: "Our opinion is no, not as a default step. A discount offered to everyone who goes quiet teaches homeowners to wait, and it comes out of your margin. A better first move is to find the actual hold-up, which is usually timing, a partner or the rebate, and answer that.",
    },
    {
      q: "How do I explain a rebate date on a quote that has been sitting?",
      a: "State the date their discount depends on and link to the official page, rather than quoting figures from memory. The federal battery discount depends on the installation date, and the Clean Energy Regulator publishes the current steps. Check that page on the day you send the message, because dates and amounts can change.",
    },
    {
      q: "Can I follow up a quote someone asked for through a comparison site?",
      a: "Treat it the same way, and keep the message about their quote. Check your agreement with the site for any rules on how you contact its leads. Record the source in your tracker, because quotes from different sources often go quiet at different rates, and that is worth knowing.",
    },
    {
      q: "What should my voicemail greeting say?",
      a: "Our opinion: keep it short. Say your business name, that you are on a job, when you return calls, and ask for a name, suburb and number. That covers callers a text cannot reach, and it gives you what you need to ring back the right person first.",
    },
    {
      q: "I already use an answering service. Do I still need a text-back?",
      a: "Maybe not. If a person answers every call, takes a message and passes it on, the caller already has a reply. A text-back helps when calls go to voicemail. If your service only takes messages, a text from you that confirms the call-back can still help the caller feel heard.",
    },
    {
      q: "How many unanswered calls make a text-back worth setting up?",
      a: "There is no standard threshold. Count the calls that rang out last month from your call log, and how many callers you spoke to later. If it is only a few, a good voicemail greeting and a call-back habit may be enough. If it is many, a text-back is worth a trial on a plan you can cancel.",
    },
  ],
  sources: [
    { label: "ACMA: Avoid sending spam", url: "https://www.acma.gov.au/avoid-sending-spam", date: "checked 12 December 2026" },
    { label: "ACMA: Fact sheet, email and SMS unsubscribe rules", url: "https://www.acma.gov.au/sites/default/files/2024-05/Fact%20sheet%20-%20email%20and%20SMS%20unsubscribe%20rules.pdf", date: "May 2024" },
    { label: "Clean Energy Regulator: Changes announced to the Cheaper Home Batteries Program", url: "https://cer.gov.au/news-and-media/news/2026/december/changes-announced-to-cheaper-home-batteries-program", date: "published 11 December 2026" },
  ],
  related: [
    { href: "/installer-marketing-cost-australia", label: "What installer marketing costs" },
    { href: "/hvac", label: "Marketing for ducted air conditioning and HVAC installers" },
  ],
  closing: {
    heading: "Is replying easy for a homeowner?",
    body: "A follow-up rhythm and a text-back only help if the enquiry arrives. The free Scorecard checks whether your site makes it easy to call or send a form from a phone. Basem looks it over himself before emailing it to you.",
    cta: "Get my free Scorecard",
  },
};
