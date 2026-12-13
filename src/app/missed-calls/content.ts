import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * Note: src/lib/claims.ts flags the plural noun phrase for a missed call as a loss claim,
 * so the copy says "unanswered calls" and "missed-call text-back".
 * No vendor prices or "cost of an unanswered call" figures: none are independent.
 * Spam Act points are limited to what the two ACMA sources below say.
 */
export const CONTENT: GuideContent = {
  path: "/missed-calls",
  eyebrow: "Guide for installers",
  h1: "Missed-call text-back for installers: own it or rent it",
  lead: "When you're on a roof, the phone rings out. A missed-call text-back sends the caller a short message so they know you'll call back. Here is how it works, the cheap ways to set it up yourself, a comparison of owning it against renting it, and what to check before you sign.",
  description: "Missed-call text-back for solar, battery and HVAC installers: how it works, DIY set-ups, own versus rent compared, what to ask before renting, and the Spam Act points.",
  answer:
    "A missed-call text-back sends an automatic text to a caller you could not answer, saying who you are and that you will call back. Set it up on your own number with a phone app or business phone service, or rent it from an agency. Keep your own number, contact list and wording.",
  sections: [
    {
      id: "how-it-works",
      title: "How does a text-back work?",
      paragraphs: [
        "When a call goes unanswered, the tool sends the caller a text from a number they can reply to. A homeowner calls, you're on the tools, the call rings out, and they get a text: who you are, that you're on a job, and when you'll call back. Some tools also ask one question, such as their suburb or what they need. A text-back suits [solar and battery](/solar-and-battery) and [ducted air conditioning](/hvac) installers who are on a job when the phone rings.",
        "The point is simple. A caller who hears nothing may ring the next installer on their list. A caller who gets a reply knows a real business got the message. That is our reading of how callers behave, not a measured result.",
      ],
    },
    {
      id: "what-to-say",
      title: "What should the text say?",
      paragraphs: [
        "Say who you are, that you missed the call, when you will ring back, and ask one easy question. Keep it factual, with no offers and no links to a sales page.",
        "Asking for the suburb and the type of job helps you prioritise the call-back list when you finish the roof. It also gives the caller something to answer, which turns a one-way message into a conversation.",
      ],
      list: [
        "Daytime: \"Hi, it's [your name] from [business]. Sorry I missed you, I'm on a job. I'll call you back by [time]. If it's urgent, reply with your suburb and what you need.\"",
        "After hours: \"Hi, it's [your name] from [business]. We're closed for the day. I'll call you back at [time] tomorrow. If you reply with your suburb and what you need, I'll have it in front of me when I ring.\"",
        "Busy season: \"Hi, it's [your name] from [business]. I'm flat out on installs this week. I'll call you back on [day]. Reply with your suburb and what you need so I can ring you with the right information.\"",
      ],
    },
    {
      id: "diy",
      title: "Can you set it up yourself?",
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
      id: "limits",
      title: "What can a text-back not do?",
      paragraphs: [
        "It can't text a caller whose number is withheld, and a landline can't receive an ordinary text. Those callers still need a phone call back, so keep your call-back habit.",
        "Diverting unanswered calls to another number can also change where your voicemail goes. Test it by calling yourself from another phone and leaving the call unanswered, so you know where a message ends up.",
        "The text is the easy part. What decides whether it works is what happens next: who calls back, and how soon you can realistically do it. Set a call-back habit before you set up the text. See [how to follow up a quote](/leads-going-cold) for what comes after the first conversation.",
      ],
    },
    {
      id: "own-vs-rent",
      title: "Own it or rent it: how do the two compare?",
      paragraphs: [
        "Owning is usually the safer choice for a small installer, because you keep the number, the contacts and the wording. Renting can be quicker to start, and the trade-off is what you can take with you when you leave. This is a comparison of set-ups, not a recommendation of any product.",
      ],
      table: {
        caption: "Own it or rent it, by criterion",
        head: ["Criterion", "Own it (your account, your number)", "Rent it (agency runs it)"],
        rows: [
          ["Sender number", "Your own business number, or a number in your name", "Often the agency's number; check"],
          ["Contacts and message history", "Stay in your account", "Ask for export in a normal file, any time"],
          ["Message wording", "You edit it whenever you like", "May need a request to the agency"],
          ["Contract", "Usually a plan you can cancel yourself", "Check for a lock-in term and exit cost"],
          ["Set-up effort", "More work up front", "Done for you, to a point"],
          ["When it breaks", "You fix it or ask your provider", "The agency fixes it, if they respond"],
          ["If you leave", "Nothing changes for your callers", "Your callers may lose the number they replied to"],
        ],
      },
      note: "Whichever you pick, sign up in your own name where you can, so the account is yours.",
    },
    {
      id: "own-or-rent",
      title: "What should you check before renting one?",
      paragraphs: [
        "Ask these before you sign, and get the answers in writing:",
      ],
      list: [
        "Whose number do the texts come from? If it's the agency's, homeowners reply to them, not you.",
        "Can you export your contacts and message history, in a normal file, whenever you want?",
        "Is there a lock-in contract, and what does it cost to leave?",
        "Can you edit the message wording yourself?",
        "Does the tool add marketing to the text, such as offers or links? That changes the Spam Act position.",
      ],
    },
    {
      id: "spam-act",
      title: "What keeps the text a reply rather than an ad?",
      paragraphs: [
        "A short reply about the call someone just made is the safest version. Once a message includes promotional content, or a link to it, the ACMA treats the whole message as commercial, and it then needs consent, sender identification and a working unsubscribe.",
        "Name your business in the text. Don't add the caller to a promotions list without their consent.",
      ],
      list: [
        "Example reply: \"Hi, it's [your name] from [business]. Sorry I missed you, I'm on a job. I'll call you back by [time]. If it's urgent, reply with your suburb and what you need.\"",
      ],
      note: "General information, not legal advice. See the ACMA's guidance for your own case.",
    },
    {
      id: "after",
      title: "What happens after the text goes out?",
      paragraphs: [
        "You call back when you said you would. The text sets an expectation, and ringing back on time is what keeps it. Block out set call-back times each day, such as the start of lunch and the end of the day, and keep to them.",
        "If a caller replies with a job you don't do, or outside your area, reply politely and say so. If they reply with an urgent problem, ring them first. Log each reply in the same sheet you use for quotes, with the source marked as phone.",
      ],
    },
    {
      id: "measure",
      title: "How do you know it is worth paying for?",
      paragraphs: [
        "Your phone bill or call log shows how many calls rang out last month. Count them before you switch anything on, then again a month later, and count how many of those callers became quotes. That tells you if it's worth paying for.",
        "Judge it on your own numbers, not on a vendor's calculator. The [free Scorecard](/audit#check) also checks whether your website makes it easy to call or enquire from a phone. See [how the Scorecard is checked](/how-we-check).",
      ],
    },
  ],
  questions: [
    {
      q: "Will a text-back reach callers with a withheld number or a landline?",
      a: "No. A text can't be sent to a withheld number, and an ordinary landline can't receive one. Those callers get your voicemail, so make sure the greeting names your business and says when you call back, and keep a habit of ringing back anyone who left a message.",
    },
    {
      q: "Should the text come from my own mobile or a separate number?",
      a: "Our preference is a number the caller can reply to and that you control, because replies then reach you. Whether that is your own mobile or a separate business number depends on how you work. If a separate number, check that it is registered in your name and what happens to it if you cancel.",
    },
    {
      q: "I already use an answering service. Do I still need a text-back?",
      a: "Maybe not. If a person answers every call, takes a message and passes it on, the caller already has a reply. A text-back helps when calls go to voicemail. If your service only takes messages, a text from you that confirms the call back can still help the caller feel heard.",
    },
    {
      q: "Can I switch it on only after hours or on busy days?",
      a: "Often, yes, but it depends on the tool and your phone set-up. Some services let you set hours, and carrier call forwarding can be turned on and off when you need it. Check how easy it is to switch on a busy day, because a setting you avoid changing won't get used.",
    },
    {
      q: "Can an agency set it up on my account so that I own it?",
      a: "Ask for it. A reasonable arrangement is that you sign up in your own name and card, the agency helps with the set-up, and you keep the login. If an agency won't do it that way, ask why, and ask what you would be left with if you ended the arrangement.",
    },
    {
      q: "How many unanswered calls make it worth setting up?",
      a: "There is no standard threshold. Count the calls that rang out last month from your call log, and how many callers you spoke to later. If it's only a few, a good voicemail greeting and a call-back habit may be enough. If it's many, a text-back is worth a trial on a plan you can cancel.",
    },
  ],
  sources: [
    { label: "ACMA: Avoid sending spam", url: "https://www.acma.gov.au/avoid-sending-spam", date: "checked 12 December 2026" },
    { label: "ACMA: Fact sheet, email and SMS unsubscribe rules", url: "https://www.acma.gov.au/sites/default/files/2024-05/Fact%20sheet%20-%20email%20and%20SMS%20unsubscribe%20rules.pdf", date: "May 2024" },
  ],
  related: [
    { href: "/leads-going-cold", label: "Why quotes go quiet, and how to follow up" },
    { href: "/google-reviews-for-installers", label: "Google reviews for installers" },
    { href: "/hvac", label: "Marketing for ducted air conditioning and HVAC installers" },
  ],
  closing: {
    heading: "When you can't answer, what happens?",
    body: "Tap-to-call and the enquiry form decide what a homeowner can do while you are on a roof. The free Scorecard tests both on a phone. Basem reviews it by hand and emails it to you.",
  },
};
