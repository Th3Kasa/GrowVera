import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * DRAFT (noindex until Basem approves in GUIDE_ROUTES, src/lib/site.ts).
 * Google policy quotes checked 12 Dec 2026. The ACCC pages returned 403 to the
 * fetcher, so the ACCC points are kept general and linked for the reader to check.
 */
export const CONTENT: GuideContent = {
  path: "/google-reviews-for-installers",
  eyebrow: "Guide for installers",
  h1: "Google reviews for installers: how to ask, within the rules",
  lead: "Homeowners comparing installers often read the reviews before they read your website. Here is when to ask, a request template you can send after every job, and what Google and Australian consumer law don't allow.",
  description: "How solar, battery and HVAC installers can ask every customer for a Google review: when to ask, a text template, and Google's rules on incentives.",
  answer:
    "Ask every customer, not only the happy ones, once the job is finished, with a direct link to your review form. Google allows you to ask for genuine reviews. It does not allow incentives such as discounts or gifts, or asking only customers you expect to be positive. Reply to every review calmly.",
  sections: [
    {
      id: "when",
      title: "When should an installer ask for a Google review?",
      paragraphs: [
        "The best time is when the job is finished and working: after the system is commissioned and you've shown them the app or the controller. Ask in person, then send the link the same day so it's on their phone.",
        "Make it a step in the job, the same as the handover checklist, so it happens on every job rather than when someone remembers.",
      ],
    },
    {
      id: "template",
      title: "A request you can send after every job",
      paragraphs: ["Get your review link from your Google Business Profile, then send something like this:"],
      list: [
        "\"Hi [name], thanks for having us out to install your [system]. If you have a moment, an honest Google review helps other homeowners decide. Here's the link: [review link]. Thanks, [your name], [business].\"",
      ],
      note: "Send it to every customer. Keep it the same whether you think they'll be pleased or not.",
    },
    {
      id: "rules",
      title: "What does Google not allow?",
      paragraphs: [
        "Google's policy for Maps contributions says merchants may ask customers to post content that represents a genuine experience. It also lists things merchants must not do:",
      ],
      list: [
        "Offer incentives for reviews, such as payment, discounts or free goods or services.",
        "Discourage or prohibit negative reviews, or selectively ask only happy customers for reviews. This is often called review gating.",
        "Require staff to collect a set number of reviews.",
        "Pressure customers to write a review on the spot.",
      ],
      note: "Reviews that break these rules can be removed, and Google treats incentivised reviews as fake engagement.",
    },
    {
      id: "acl",
      title: "What does Australian Consumer Law say about reviews?",
      paragraphs: [
        "The ACCC's guidance for businesses says you must not suppress or remove genuine negative reviews, or present a selection of reviews in a way that misleads. Its business pages on managing online reviews are the place to check before you change how you collect or show reviews.",
        "Google's own rules are stricter than the general law on incentives, so the simple approach for a Google profile is no incentives at all.",
      ],
    },
    {
      id: "replying",
      title: "How should you reply to reviews?",
      paragraphs: [
        "Reply to every review. For a good one, thank them and mention the job in a few words. For a bad one, stay calm, stick to the facts, and offer to sort it out offline with a phone number or email.",
        "Never offer a customer anything in exchange for changing or removing a review.",
      ],
    },
    {
      id: "where-it-fits",
      title: "Why do reviews matter to homeowners?",
      paragraphs: [
        "Reviews sit next to your name in Google's local results, so they shape whether a homeowner clicks your listing or the next one. They are also public information that AI assistants can draw on when someone asks who installs batteries or [ducted air conditioning](/hvac) near them. See [how homeowners find an installer](/seo-vs-ai-search). The [free Scorecard](/audit#check) checks your Google reviews next to nearby installers.",
      ],
    },
  ],
  sources: [
    { label: "Google Maps user contributed content policy: Prohibited and restricted content", url: "https://support.google.com/contributionpolicy/answer/7400114", date: "checked 12 December 2026" },
    { label: "Google Business Profile Help: Tips to get more reviews", url: "https://support.google.com/business/answer/3474122", date: "checked 12 December 2026" },
    { label: "ACCC: Managing online reviews", url: "https://www.accc.gov.au/business/advertising-promoting-your-business/managing-online-reviews", date: "checked 12 December 2026" },
  ],
  related: [
    { href: "/seo-vs-ai-search", label: "How homeowners find an installer" },
    { href: "/missed-calls", label: "Missed-call text-back: own it or rent it" },
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
  ],
  closing: {
    heading: "Your rating beside nearby installers",
    body: "The free Scorecard shows your Google rating and review count next to nearby installers, plus how your site handles an enquiry on a phone. Basem checks each one by hand before it lands in your inbox.",
  },
};
