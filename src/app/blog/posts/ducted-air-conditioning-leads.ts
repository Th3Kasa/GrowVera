import type { GuideContent } from "@/app/research/_guide/Guide";

/**
 * Blog post, drafted 19 Dec 2026. approved: false until Basem signs it off (noindex, off the index, out of the sitemap).
 * Sources read 19 Dec 2026, none showing a date: the ARC licence check, the ARC FAQ and the Google Business Profile Help page.
 * The Google Ads lines repeat the pages cited in /blog/google-ads-for-solar-installers. No rebate, sizing or price figures:
 * we could not verify any. Process points are marked as our view.
 */
export const POST: GuideContent = {
  path: "/blog/ducted-air-conditioning-leads",
  eyebrow: "Guide for installers",
  h1: "Ducted air conditioning leads: how to get enquiries you can quote",
  lead: "A ducted system is a job someone has to see before they can price it. This post is about getting enquiries that lead to a site visit: the form, the searches, the Google profile and the licence a homeowner can check.",
  description: "How a ducted air conditioning installer can get enquiries worth a site visit: form questions, search and keyword choices, a service-area Google profile and a checkable ARC licence.",
  answer:
    "Aim the page, the form and the ads at a booked site visit. Ask a few questions about the house on the form, use tight keyword match types with negative keywords, set up the Google Business Profile as a service-area business if that is what you are, and show an ARC licence number a homeowner can check. We give no price or rebate figures because we could not verify any for this post.",
  keyPoints: [
    "A ducted job is quoted after someone sees the house, so the goal of the enquiry is a site visit.",
    "A few questions on the form save a wasted visit. Ask only what you will use.",
    "Google says service-area businesses do not show a public address, and you can hide yours.",
    "ARC says anyone who handles refrigerant must hold a refrigerant handling licence, and homeowners can check one online.",
    "We could not verify a current rebate source, so none is listed.",
  ],
  sections: [
    {
      id: "kind",
      title: "What a ducted enquiry is for",
      paragraphs: [
        "A split system can often be priced from a few facts. A ducted system runs through a roof space or floor and serves several rooms, so our view is that a figure given before anyone has seen the house is easy to get wrong. That makes the aim of the enquiry a booked site visit.",
        "That is our view of the job. We have no measurements behind it. If you want to put numbers on it, [cost per booked quote visit](/cost-per-booked-quote-visit) shows how to count what a booked visit costs you.",
      ],
    },
    {
      id: "form",
      title: "What to ask on the form",
      paragraphs: [
        "Every question on a form is a reason for a homeowner to stop, so ask only what you will use before the visit. Our suggestion, drawn from how the job works and without any survey behind it:",
      ],
      list: [
        "Suburb, so you know it is inside your area.",
        "One storey or more, and whether the roof space can be reached.",
        "Whether the house already has ducts or it is a new system.",
        "Roughly how many rooms or zones they want covered.",
        "The best time to call, and a phone number.",
        "A tick box for texts and emails, if you plan to use them. The consent rules are in [solar quote follow-up](/blog/solar-quote-follow-up).",
      ],
    },
    {
      id: "searches",
      title: "How people search, and what to show them",
      paragraphs: [
        "People type different things depending on how far along they are. The table is our own reading of the search types, with no data from Google behind it, so check it against the searches that actually reach you.",
        "In Google Ads, a negative keyword excludes search terms from your campaign, and Google says negatives do not match close variants. Keyword match types run from broad, the default, to phrase and exact. The settings are set out in [Google Ads for solar installers](/blog/google-ads-for-solar-installers), and they work the same way for air conditioning.",
      ],
      table: {
        caption: "Search types for ducted air conditioning, our reading",
        head: ["Type of search", "What the person may want", "What the page should show"],
        rows: [
          ["Ducted air conditioning and a suburb", "A local installer to visit", "Your service area, licence and a short form"],
          ["Ducted compared with split systems", "To understand the options", "A plain comparison and a link to book a visit"],
          ["Replace or repair a ducted system", "Help with an existing system", "Whether you do replacements, and how to book"],
          ["Do it yourself or a course", "Not a customer", "Add as negative keywords so ads do not show"],
        ],
      },
    },
    {
      id: "profile",
      title: "Your Google Business Profile",
      paragraphs: [
        "Google says service-area businesses do not show a public address. It says that if you hide your business address, your Business Profile will only show your service area, and that you should hide the address only if you are a service-area business.",
        "Our view: an installer who visits homes and does not have a shopfront is likely to be in that group. Check the setting against Google's page, and keep the service area on your profile in line with your website. Reviews on the profile are covered in [Google reviews for installers](/google-reviews-for-installers). We make no claim about where a profile will rank.",
      ],
    },
    {
      id: "licence",
      title: "Show a licence a homeowner can check",
      paragraphs: [
        "ARC says any person who handles refrigerant or works on refrigeration and air conditioning equipment must hold a refrigerant handling licence. Its FAQ says handling fluorocarbon refrigerant without an ARC licence is a strict-liability offence.",
        "The Look for the Tick site lets a homeowner search for a technician by licence number, or by first name and surname. It says the search shows whether the licence is current and what type is held.",
        "Our view: put your licence number on the page, and check every technician you send the same way. We have not read the state rules for electrical or other licences that may also apply to a ducted job, so this post does not cover them. Check yours with your state regulator.",
      ],
    },
    {
      id: "book",
      title: "Turning the enquiry into a visit",
      paragraphs: [
        "The enquiry only counts once it is a visit in the diary. Our view is that a booking link or a clear phone number on the page shortens the steps between a homeowner's question and a diary slot. See [the job booking system service](/services/job-booking-system), and for what happens when a homeowner goes quiet, [why solar and HVAC leads go cold](/leads-going-cold).",
        "Give ducted enquiries their own landing page to carry all of this. See [website and landing pages](/services/website-landing-pages).",
      ],
    },
  ],
  midCta: {
    afterSection: "searches",
    heading: "Check the page your ducted enquiries land on",
    body: "The free Scorecard checks the page and form a homeowner meets. If you tick the box and agree, it also times one test enquiry. It checks your Google reviews too and, as a bonus, what AI assistants say about you.",
  },
  questions: [
    {
      q: "Should I give a price for ducted air conditioning over the phone?",
      a: "That is your call. Our view is that a figure given before anyone has seen the house is easy to get wrong, which is why this post aims at a booked site visit. We give no price here.",
    },
    {
      q: "Are there rebates I should mention on the page?",
      a: "Rebates for air conditioning vary by state and change. We have not verified a current state scheme source for this post, so we list none. If you mention one, link to the scheme's own page and date what you say.",
    },
    {
      q: "Do I have to show my business address?",
      a: "Google says a service-area business does not show a public address and can hide it, so that its Business Profile only shows the service area. Check your own situation against Google's page.",
    },
  ],
  sources: [
    { label: "ARC: Licence check, Look for the Tick", url: "https://www.lookforthetick.com.au/licence-check/", date: "read 19 December 2026, page undated" },
    { label: "ARC: Frequently asked questions", url: "https://arctick.org/information/faqs/", date: "read 19 December 2026, page undated" },
    { label: "Google Business Profile Help: Manage your business address", url: "https://support.google.com/business/answer/2853879", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About negative keywords", url: "https://support.google.com/google-ads/answer/2453972", date: "read 19 December 2026, page undated" },
    { label: "Google Ads Help: About keyword matching options", url: "https://support.google.com/google-ads/answer/7478529", date: "read 19 December 2026, page undated" },
  ],
  related: [
    { href: "/hvac", label: "Ducted and split HVAC installers" },
    { href: "/blog/google-ads-for-solar-installers", label: "Google Ads for solar installers" },
    { href: "/google-reviews-for-installers", label: "Google reviews for installers" },
    { href: "/services/website-landing-pages", label: "Website and landing pages" },
  ],
  closing: {
    heading: "See what a homeowner sees",
    body: "The Scorecard checks your enquiry path, your Google reviews and an AI answer. It is free, and it shows what we found and where.",
  },
  hero: {
    src: "/images/blog/ducted-air-conditioning-leads.webp",
    alt: "A technician on a stepladder in a lounge room, reaching up to a ceiling vent.",
  },
  post: {
    slug: "ducted-air-conditioning-leads",
    title: "Ducted Air Conditioning Leads: Getting Enquiries You Can Quote",
    topic: "HVAC",
    published: "2026-12-19",
    updated: "2026-12-19",
    approved: false,
  },
};
