import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Approved by Basem 13 Dec 2026 (GUIDE_ROUTES, src/lib/site.ts).
 * Google policy points re-read 13 Dec 2026 against the two Google help pages cited in sources.
 * The ACCC page returned 403 to the fetcher again on 13 Dec 2026, so no ACCC detail is
 * summarised here: the guide only links it for the reader to check.
 */
export const CONTENT: GuideContent = {
  path: "/google-reviews-for-installers",
  eyebrow: "Guide for installers",
  h1: "Google reviews for installers: how to ask, within the rules",
  lead: "Homeowners comparing installers often read the reviews before they read your website. Here is when to ask, request and reply templates you can reuse, a table of what Google does and does not allow, and where Australian consumer law fits.",
  description: "How solar, battery and HVAC installers can ask every customer for a Google review: when to ask, text templates, replies, and Google's rules on incentives.",
  answer:
    "Ask every customer, not only the happy ones, once the job is finished, with a direct link to your review form. Google allows you to ask for genuine reviews. It does not allow incentives such as discounts or gifts, or asking only customers you expect to be positive. Reply to every review calmly.",
  sections: [
    {
      id: "when",
      title: "When should an installer ask for a Google review?",
      paragraphs: [
        "Ask when the job is finished and working: after the system is commissioned and you have shown the homeowner the app or the controller. Ask in person, then send the link the same day so it is on their phone.",
        "Make it a step in the job, the same as the handover checklist, so it happens on every job rather than when someone remembers.",
      ],
      table: {
        caption: "When to ask: a suggested routine (our opinion, not a Google rule)",
        head: ["Moment", "What to do", "Why"],
        rows: [
          ["At handover", "Mention that you will send a link, and ask in person", "The job is fresh and the system is working"],
          ["Same day", "Send the template below with your review link", "The link is on their phone while they remember you"],
          ["A few days later", "Send one polite reminder to anyone who has not replied, then stop", "Gentle, and not pressure"],
          ["After a fix or return visit", "Ask again only if it is a new job", "Keeps each review about one real experience"],
        ],
      },
    },
    {
      id: "template",
      title: "What should the request say?",
      paragraphs: ["Keep it short, honest and the same for everyone. Get your review link from your Google Business Profile, then send something like this:"],
      list: [
        "\"Hi [name], thanks for having us out to install your [system]. If you have a moment, an honest Google review helps other homeowners decide. Here's the link: [review link]. Thanks, [your name], [business].\"",
      ],
      note: "Send it to every customer. Keep it the same whether you think they will be pleased or not. Do not suggest what the review should say.",
    },
    {
      id: "link-qr",
      title: "How do customers find your review form?",
      paragraphs: [
        "Give them a direct link or a QR code. Google's Business Profile help says you can remind customers to leave reviews by asking them to visit a Google link or scan a QR code, and it explains how to create one.",
        "Put the link in your handover message and the QR code on the invoice or the job-completion sheet. Test it on your own phone first so you know it opens your review form.",
      ],
    },
    {
      id: "rules",
      title: "What does Google not allow?",
      paragraphs: [
        "Google's policy for Maps contributions says merchants may ask customers to post content that represents a genuine experience. It also lists what merchants must not do, summarised below.",
      ],
      table: {
        caption: "Allowed and not allowed, from Google's contributed content policy",
        head: ["Allowed", "Not allowed"],
        rows: [
          ["Asking customers to post an honest review of a real experience", "Offering payment, discounts, free goods or free services for a review, a changed review or a removed review"],
          ["Reminding customers with a link or a QR code", "Discouraging or prohibiting negative reviews, or selectively asking only customers you expect to be positive"],
          ["Asking every customer the same way", "Asking staff to collect a set number of reviews, or requiring specific content such as naming a staff member"],
          ["Replying publicly, politely and briefly", "Posting reviews from several accounts at one person's request, or reviews on a competitor's listing to damage it"],
          ["Flagging a review you believe breaks Google's policies", "Reviews written by people with a conflict of interest, such as current or former staff"],
        ],
      },
      note: "Reviews that break these rules can be removed, and Google treats content posted because of a business incentive as a violation. This guide summarises two Google help pages, linked in the sources. Read them before you change how you ask.",
    },
    {
      id: "discount",
      title: "Can you offer a discount or a free service for a review?",
      paragraphs: [
        "No. Google's Business Profile help says offering free or discounted goods or services for posting, changing or removing reviews is considered fake and misleading content and is strictly prohibited.",
        "That covers a prize draw, a voucher or a thank-you gift tied to the review, as well as money. A genuine thank-you for the job is fine. Tying anything to the review is not.",
      ],
    },
    {
      id: "only-happy",
      title: "Is it ok to ask only the customers you know are happy?",
      paragraphs: [
        "No. Google's policy prohibits merchants from selectively soliciting positive reviews, and from discouraging or prohibiting negative ones. The safe habit is one message sent to every customer after every job.",
        "If you send the request only to people who thanked you on the day, you are selecting. Build it into the job closeout so it goes to everyone.",
      ],
    },
    {
      id: "acl",
      title: "What does Australian Consumer Law say about reviews?",
      paragraphs: [
        "The ACCC has a page on managing online reviews, linked in the sources, which is the place to check before you change how you collect or show reviews. Our fetcher could not load it on 13 December 2026, so this guide does not summarise it and we cannot vouch for its wording.",
        "In practice, Google's own rules on incentives and selective asking are the stricter test for a Google profile, so the simple approach is no incentives at all and the same request to every customer. If you are unsure about a specific practice, read the ACCC page or ask a lawyer.",
      ],
    },
    {
      id: "replying",
      title: "How should you reply to reviews?",
      paragraphs: [
        "Reply to every review, publicly, in a professional and brief way. Google's Business Profile help says replies are public and should avoid promotions. For a bad one, stay calm and stick to the facts.",
        "Never offer a customer anything in exchange for changing or removing a review. Google's help also says to protect the reviewer's privacy, so do not repeat their address, quote details or other job specifics in a public reply.",
      ],
      table: {
        caption: "Reply templates you can adapt (our wording, not Google's)",
        head: ["Review", "Reply"],
        rows: [
          ["Positive", "\"Thanks [name], we enjoyed the [system] install and are glad it is working well. [Your name], [business].\""],
          ["Negative about an issue you can fix", "\"Sorry about this, [name]. We want to put it right. Please call [number] or email [email] so we can look at it with you.\""],
          ["Negative you believe is not genuine", "Reply politely that you cannot find a matching job and ask them to get in touch. Then flag it if you believe it breaks Google's policies."],
          ["Short rating, no text", "\"Thanks for the rating, [name]. If there is anything we can improve, please call [number].\""],
        ],
      },
    },
    {
      id: "who-asks",
      title: "Who in the business should send the request?",
      paragraphs: [
        "Whoever hands over the job should own it, whether that is the installer, the team lead or the office. One named person with a checklist step is more reliable than a general intention to ask.",
        "Google's policy bars asking staff to collect a set number of reviews, so do not set a target per person. Measure the habit instead: did every finished job get the request? That keeps the ask the same for every customer and keeps the pressure off your team.",
      ],
    },
    {
      id: "low-rating",
      title: "What if a customer leaves a low rating?",
      paragraphs: [
        "Reply calmly and look into what went wrong. A low rating from a real customer is information about your job, and a fair reply shows other homeowners how you deal with problems. This is our opinion on practice, not a Google rule.",
        "Do not ask the customer to remove it, and do not offer anything for a changed review. If you fix the problem and they choose to update their review themselves, that is their decision. Never nudge it.",
      ],
    },
    {
      id: "how-many",
      title: "How many reviews do you need?",
      paragraphs: [
        "There is no number that works for every installer, and anyone quoting one is guessing. The useful comparison is with the installers a homeowner is likely to be weighing you against: look at their rating and count, and aim to be easy to trust beside them.",
        "A steady stream of recent, specific reviews tells a homeowner more than a big total from years ago. Asking after every job is how that stream builds.",
      ],
    },
    {
      id: "where-it-fits",
      title: "Why do reviews matter to homeowners?",
      paragraphs: [
        "Reviews appear next to your name in Google's local results, and homeowners often read them before choosing (our opinion). This applies to [ducted air conditioning](/hvac) installers as much as solar and battery. See [how homeowners find an installer](/seo-vs-ai-search). The [free Scorecard](/audit#check) checks your Google reviews next to nearby installers.",
        "If you also buy leads, reviews help there too, because a homeowner comparing quotes will often look you up. See [shared or exclusive leads](/installer-marketing-cost-australia#shared-vs-exclusive-leads).",
      ],
    },
  ],
  questions: [
    {
      q: "Can I ask past customers for a review?",
      a: "Yes, if they had a real job with you and you ask in the same neutral way you ask everyone. Google's policy is about genuine experiences, not how recent they are. Keep the message honest, send the direct link, and do not offer anything in return.",
    },
    {
      q: "Can staff or family leave a review for us?",
      a: "Do not do it. Google's policy prohibits reviews written under a conflict of interest, including current or former employment and family relationships. Reviews like these can be removed, and they undermine the genuine ones. Ask real customers and let the reviews build slowly.",
    },
    {
      q: "What can I do about a review I think is fake?",
      a: "Flag it. Google's Business Profile help says that if you believe a review breaks its content policies, you can flag it. Reply politely and factually in the meantime, saying you cannot find a matching job. Do not argue, and do not offer the writer anything to remove it.",
    },
    {
      q: "Does a one-star review with no text count?",
      a: "It is still a rating a homeowner can see beside your name, so treat it as one. Our opinion: reply briefly, thank them and leave a phone number in case there is something to fix. Do not ask them to add text, change the rating or remove it, and do not offer anything for doing so.",
    },
    {
      q: "Should I send the request by text or email?",
      a: "Either works, so use whichever you already use with that customer. Send a short, plain message with your name, your business and the direct link, and make the request the same for everyone. A promotional text or email also falls under the Spam Act; see the ACMA's guidance on consent, identifying yourself and unsubscribing.",
    },
    {
      q: "What if a customer says they would rather not leave a review?",
      a: "Accept it, thank them for the job and leave it there. Our opinion: one polite request is enough, and pressing a reluctant customer risks a worse review than none. Do not offer a discount or gift to change their mind, because Google prohibits anything tied to a review.",
    },
  ],
  sources: [
    { label: "Google Maps user contributed content policy: Prohibited and restricted content", url: "https://support.google.com/contributionpolicy/answer/7400114", date: "checked 13 December 2026" },
    { label: "Google Business Profile Help: Tips to get more reviews", url: "https://support.google.com/business/answer/3474122", date: "checked 13 December 2026" },
    { label: "ACMA: Avoid sending spam", url: "https://www.acma.gov.au/avoid-sending-spam", date: "checked 12 December 2026" },
    { label: "ACCC: Managing online reviews (linked for you to read; our fetcher was blocked from this page on 13 December 2026, so it is not summarised here)", url: "https://www.accc.gov.au/business/advertising-promoting-your-business/managing-online-reviews", date: "not retrieved by us, 13 December 2026" },
  ],
  related: [
    { href: "/seo-vs-ai-search", label: "How homeowners find an installer" },
    { href: "/leads-going-cold", label: "Quote follow-up and missed-call text-back" },
    { href: "/installer-marketing-cost-australia", label: "What installer marketing costs" },
    { href: "/solar-and-battery", label: "Marketing for solar and battery installers" },
  ],
  closing: {
    heading: "Your rating beside nearby installers",
    body: "The free Scorecard shows your Google rating and review count next to nearby installers, plus how your site handles an enquiry on a phone. Basem checks each one by hand before it lands in your inbox.",
  },
};
