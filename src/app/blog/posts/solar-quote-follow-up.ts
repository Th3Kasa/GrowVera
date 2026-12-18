import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Blog post, drafted 19 Dec 2026. approved: false until Basem signs it off (noindex, off the index, out of the sitemap).
 * Sources read 19 Dec 2026: ACMA (page dated 29 Nov 2024), the Do Not Call Register industry standards page (undated),
 * the CER batteries page (dated 18 Dec 2026) and the NETCC approved sellers page (undated). Where we could not confirm
 * a point the copy says so. No timing statistics, no prices, no results. Follow-up rhythm and templates stay in /leads-going-cold.
 */
export const POST: GuideContent = {
  path: "/blog/solar-quote-follow-up",
  eyebrow: "Guide for installers",
  h1: "Solar quote follow-up: what to put in the quote, and the rules for each channel",
  lead: "Most follow-up advice is about timing. This post looks at the quote itself, at what you can send through each channel, and at the records that keep a follow-up on solid ground.",
  description: "What a solar or battery quote needs so it can be followed up, plus the rules for texts, emails and calls from ACMA and the Do Not Call Register, with dated sources.",
  answer:
    "A quote is easier to follow up when the homeowner can understand it without you in the room: plain facts, exclusions in view, the next step in writing and a record of how they agreed to be contacted. The NETCC program asks for clear quotes with no hidden costs and no pressure-selling. Texts and emails need consent under the Spam Act, and telemarketing calls have set hours. We could not confirm whether a call about a quote you already sent counts as telemarketing.",
  keyPoints: [
    "Put exclusions and the next step in the quote, so a quiet homeowner has something to reply to.",
    "ACMA says you need consent before sending marketing messages, and it is up to you to prove it.",
    "The Do Not Call Register standard lists calling hours for telemarketing. We could not confirm that it covers a quote follow-up call.",
    "For a battery discount, date the quote and check the Clean Energy Regulator page on the day you send it.",
    "Log every contact and the reason a follow-up stopped.",
  ],
  sections: [
    {
      id: "scope",
      title: "What this adds to the existing guides",
      paragraphs: [
        "Timing, rhythm and message templates for a quote that has gone quiet are already in [why solar and HVAC leads go cold](/leads-going-cold), and the text-back for a call you could not answer is in [missed-call text-back for installers](/missed-calls). This post does not repeat them.",
        "It covers three things they leave out: what the quote itself should contain, what each channel allows, and what to record. Each rule below comes from a page we read on 19 December 2026 and list under Sources. Where a page does not answer a question, we say so.",
      ],
    },
    {
      id: "quote",
      title: "What the quote needs so it works without you",
      paragraphs: [
        "The New Energy Tech Consumer Code program (NETCC) lists what it expects of approved sellers on its website. Two lines matter here: honest, accurate, clear and fair sales practices with no pressure-selling, and clear, comprehensive quotes and contracts that meet customer needs, with no hidden costs. That is a sales standard, and a quote that meets it is also easier to follow up, because the homeowner has nothing to wonder about.",
        "Our view, offered as a process and with no rule behind it: a homeowner who goes quiet often has no obvious next step, so write one into the quote. A good quote for a solar or battery job can be read in a few seconds and lists:",
      ],
      list: [
        "What is included, in plain words, and what is excluded or priced separately.",
        "The total price and what it depends on.",
        "Any rebate or discount line, with its date and where the rule comes from.",
        "The next step, such as a site visit or a signed acceptance, and who does it.",
        "How long the quote stands, only where the date is real and written down.",
        "Your accreditation and licence details, and how the homeowner can reach you.",
      ],
    },
    {
      id: "battery",
      title: "The battery discount line",
      paragraphs: [
        "The Clean Energy Regulator says that if you want to install a solar battery at your home or business, your retailer may offer a discount on the purchase price of your system. It also says registered agents can help you get an upfront discount on the purchase price if you assign your right to claim small-scale technology certificates to them. The same page says that on 11 December 2026 the Australian Government announced adjustments to the Cheaper Home Batteries Program, subject to regulations being made.",
        "What that means for a quote is our reading: a discount line can be out of date within days. Date the quote, say what the line assumes, and check the regulator's page on the day you send it. The step-down dates we have read are set out in [battery rebate changes for installers in 2027](/battery-rebate-2027-installers).",
      ],
    },
    {
      id: "pressure",
      title: "Following up without pressure",
      paragraphs: [
        "The NETCC line above includes no pressure-selling. We read that as a reason to keep follow-up messages factual: the quote reference, the one question the homeowner may still have and how to reach you. Our view is that a message which says a price will end soon should say so only when the date is real, is written in the quote and has a source.",
        "You decide where your own limit sits. This is not a legal test, and we have not read how the NETCC program judges a follow-up message.",
      ],
    },
    {
      id: "channels",
      title: "What each channel allows",
      paragraphs: [
        "The table sets out what the pages we read say, and the questions they leave open.",
      ],
      table: {
        caption: "Follow-up channels: what the source says and what we could not confirm",
        head: ["Channel", "What the source says", "What we could not confirm"],
        rows: [
          [
            "Text and email",
            "ACMA says you must have consent from the person before sending marketing messages. After that, the message must identify the sender, include your contact details and make it easy to unsubscribe. ACMA gives 5 working days as the limit for honouring an unsubscribe request.",
            "Whether a message about a quote the homeowner asked for counts as marketing. The page does not say. Our view is to treat it as marketing.",
          ],
          [
            "Phone call",
            "The Do Not Call Register standard lists telemarketing hours: weekdays 9:00am to 8:00pm and Saturday 9:00am to 5:00pm. It says no calls are allowed on a Sunday or a national public holiday unless the person has consented to being called at that time.",
            "Whether a call about a quote you already sent counts as telemarketing. The page says the standard covers voice calls that offer, advertise or promote goods or services, and it does not mention quote follow-up. It also says the current standard expires on 1 April 2027 unless it is remade, so check the current hours.",
          ],
        ],
      },
    },
    {
      id: "consent",
      title: "Keep the consent record",
      paragraphs: [
        "ACMA says that under the Spam Act it is up to you to prove that a person gave consent. It says inferred consent is not as reliable as express consent, and that you cannot send an electronic message to ask for consent, because that is itself a marketing message. It says to keep a record of express consent: who gave it, when and how.",
        "ACMA lists filling in a form and ticking a box on a website as ways to give express consent. It describes express consent as the person knowing and accepting that they will receive marketing emails or messages from you.",
        "Our view, as a practice: put a tick box on your quote request form that names texts and emails, so the person can see what they are agreeing to. Store the tick, the date and time and the wording shown with each contact, in your own CRM or a spreadsheet. We have not seen ACMA say how much wording a form needs, so we keep it on the form.",
      ],
    },
    {
      id: "log",
      title: "What to log after each contact",
      paragraphs: ["Our view: five fields are enough, and they let a second person take over without asking you."],
      list: [
        "Date and channel (call, text, email).",
        "What was said or sent, in one line.",
        "The next step and its date.",
        "Whether the person has agreed to texts and emails, and when.",
        "Why the follow-up stopped: accepted, declined, unsubscribed or finished.",
      ],
    },
    {
      id: "stop",
      title: "When to stop",
      paragraphs: [
        "Stop when the homeowner accepts, says no, or has asked you to stop, and stop the texts and emails at once when they unsubscribe. ACMA allows up to 5 working days, but there is no reason to take that long. Write the reason in the log, so nobody restarts the sequence by mistake.",
      ],
    },
  ],
  midCta: {
    afterSection: "channels",
    heading: "See what your enquiry path records",
    body: "The free Scorecard checks the route a homeowner takes to reach you, including your enquiry form. If you tick the box and agree, it also times one test enquiry. It checks your Google reviews too and, as a bonus, what AI assistants say about you.",
  },
  questions: [
    {
      q: "Does a quote follow-up call count as telemarketing?",
      a: "We could not confirm it. The Do Not Call Register page we read says its standard covers voice calls that offer, advertise or promote goods or services. It does not say whether a call about a quote you already sent is one. Ask the ACMA or a lawyer if you need a firm answer. Until then, keeping to the stated hours is the safer choice.",
    },
    {
      q: "Can I text a homeowner who filled in my quote form?",
      a: "ACMA says you need consent before sending marketing messages and that it is up to you to prove it. ACMA lists filling in a form and ticking a box on a website as ways to give express consent, and says the person must know and accept that they will receive marketing from you. A tick box that names texts and emails, stored with the time and the wording shown, is the record we would keep.",
    },
    {
      q: "Should the battery discount be in the quote?",
      a: "The Clean Energy Regulator says a retailer may offer a discount on the purchase price. It also says the Australian Government announced adjustments to the program on 11 December 2026, subject to regulations being made. If you include the line, date it and say what it assumes.",
    },
  ],
  sources: [
    { label: "ACMA: Avoid sending spam", url: "https://www.acma.gov.au/avoid-sending-spam", date: "page last updated 29 November 2024, read 19 December 2026" },
    { label: "Do Not Call Register: Industry standards", url: "https://www.donotcall.gov.au/industry/industry-overview/industry-standards", date: "read 19 December 2026, page undated" },
    { label: "Clean Energy Regulator: Solar batteries", url: "https://www.cer.gov.au/batteries", date: "page last updated 18 December 2026, read 19 December 2026" },
    { label: "NETCC: Approved sellers", url: "https://www.newenergytech.org.au/approved-sellers", date: "read 19 December 2026, page undated" },
  ],
  related: [
    { href: "/leads-going-cold", label: "Why solar and HVAC leads go cold" },
    { href: "/missed-calls", label: "Missed-call text-back for installers" },
    { href: "/battery-rebate-2027-installers", label: "Battery rebate changes 2027 for installers" },
    { href: "/services/ai-follow-up-crm", label: "AI follow-up and CRM" },
  ],
  closing: {
    heading: "Start with what a homeowner sees",
    body: "The Scorecard shows how your enquiry path, Google reviews and AI answers look from outside. It is free, and it shows what we found and where.",
  },
  hero: {
    src: "/images/blog/solar-quote-follow-up.webp",
    alt: "An installer in a hi-vis shirt on a phone call in a parked work vehicle, with papers on a green clipboard beside the door.",
  },
  post: {
    slug: "solar-quote-follow-up",
    title: "Solar Quote Follow-Up: What to Put in the Quote and the Rules",
    topic: "Follow-up",
    published: "2026-12-19",
    updated: "2026-12-19",
    approved: false,
  },
};
