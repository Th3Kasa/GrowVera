import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * Note: src/lib/claims.ts flags the plural "missed calls" phrase as a loss claim,
 * so the copy says "unanswered calls" and "missed-call text-back".
 * No vendor prices or "cost of an unanswered call" figures: none are independent.
 */
export const CONTENT: GuideContent = {
  path: "/missed-calls",
  eyebrow: "Guide for installers",
  h1: "Missed-call text-back for installers: own it or rent it",
  lead: "When you're on a roof, the phone rings out. A missed-call text-back sends the caller a short message so they know you'll call back. Here is how it works, the cheap ways to set it up yourself, and what to check before you rent it from an agency.",
  description: "Missed-call text-back for solar, battery and HVAC installers: how it works, DIY options, what to check before renting a tool or agency, and the Spam Act points.",
  answer:
    "A missed-call text-back sends an automatic text to anyone whose call you couldn't answer, saying who you are and when you'll call back. You can set it up on your own number with a phone app or a business phone service, or rent it from an agency. Whichever you pick, keep your own number, your own contact list and your own message wording.",
  sections: [
    {
      id: "how-it-works",
      title: "How it works",
      paragraphs: [
        "A homeowner calls, you're on the tools, the call rings out. Within moments they get a text from your number: who you are, that you're on a job, and when you'll call back. Some tools also ask one question, such as their suburb or what they need.",
        "The point is simple. A caller who hears nothing may ring the next installer on their list. A caller who gets a reply knows a real business got the message.",
      ],
    },
    {
      id: "diy",
      title: "Setting it up yourself",
      paragraphs: ["You don't need an agency for the basic version. Options worth checking with your phone provider or app store:"],
      list: [
        "A business phone service or VoIP app on your existing number that has an auto-reply for unanswered calls.",
        "A call-forwarding setup where unanswered calls go to an office phone or a shared number someone else picks up.",
        "A voicemail greeting that says when you call back, paired with a habit of returning calls at set times each day.",
      ],
      note: "Features and prices change often, so compare current plans yourself. Check that the text comes from your own number, not a random one.",
    },
    {
      id: "own-or-rent",
      title: "Own it or rent it: what to check",
      paragraphs: [
        "Renting from an agency can be quicker to set up. The risk is what happens when you leave. Ask these before you sign:",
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
      title: "Keep the text a reply, not an ad",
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
      id: "measure",
      title: "Measure it before and after",
      paragraphs: [
        "Your phone bill or call log shows how many calls rang out last month. Count them before you switch anything on, then again a month later, and count how many of those callers became quotes. That tells you if it's worth paying for.",
        "The free Scorecard also checks whether your website makes it easy to call or enquire from a phone. See [how the Scorecard is checked](/how-we-check).",
      ],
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
};
