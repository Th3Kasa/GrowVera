/**
 * The six GrowVera service pages (/services and /services/<slug>).
 *
 * Copy source: reports/service-pages-legal-review.md (DANIEL), applied on PR #129 over the
 * earlier draft, with the Commander's changes:
 *  - the reply page is /services/reply-and-follow-up and its entry offer is named
 *    "Automatic Reply and Booking Setup" (DANIEL renamed it; the word "Instant" is not used);
 *  - no price figure on any service page: the entry offer is described as a one-off setup fee;
 *  - every sentence CHLOE listed under "Flags for DANIEL" is left out until DANIEL clears it
 *    (ad-approval wording, ad-spend and Australian Consumer Law assurances, delivery-time wording,
 *    consent and opt-out statements, review and licence statements, speed wording).
 * No case studies, results, stats, reviews, logos, speed claims or tax wording belong here.
 */

export interface ServiceFaq { q: string; a: string }

export interface Service {
  slug: string;
  path: string;
  /** Dropdown and footer label. */
  label: string;
  /** One line on the /services hub and as the page's promise under the H1. */
  blurb: string;
  /** Page title (the layout adds " | GrowVera"). */
  title: string;
  description: string;
  h1: string;
  problemTitle: string;
  problem: string;
  whoFor: readonly string[];
  setUp: readonly string[];
  steps: readonly string[];
  get: readonly string[];
  faqs: readonly ServiceFaq[];
  /** Optional named entry offer block (the reply page only). */
  entryOffer?: { name: string; paras: readonly string[] };
}

export const SERVICES_HUB = {
  path: "/services",
  title: "Services for Solar, Battery & HVAC Installers",
  description: "GrowVera helps Australian solar, battery and HVAC installers handle enquiries, ads, follow-up and quote bookings. Talk to Basem.",
  h1: "What GrowVera does for installers",
  lead: "Six services for Australian solar, battery and HVAC installers, run by Basem from Sydney. Pick the one that fits, or talk it through on a Growth Call.",
} as const;

export const SERVICES: readonly Service[] = [
  {
    slug: "enquiry-engine",
    path: "/services/enquiry-engine",
    label: "Enquiry Engine",
    blurb: "A set-up that brings homeowner enquiries into one place so you can see and follow up each one.",
    title: "Enquiry Engine for Installers",
    description: "A simple system that collects homeowner enquiries for your solar, battery or HVAC business and routes them to one place. Talk to Basem.",
    h1: "Get your enquiries into one place",
    problemTitle: "Enquiries come in from many places",
    problem: "Enquiries arrive from your website, ads, calls and messages. It is easy to lose track of one. The Enquiry Engine pulls them into a single pipeline so you can see who asked, what they asked for and what happens next.",
    whoFor: [
      "Solar, battery and HVAC installers who get enquiries from more than one source.",
      "Owners who track leads in their head, a notebook or an inbox.",
    ],
    setUp: [
      "One enquiry form and tracking set-up for your website and ads.",
      "A shared pipeline showing each enquiry and its stage.",
      "Notifications to you or your team when a new enquiry arrives.",
      "Basic enquiry details captured: name, suburb, job type, contact preference.",
    ],
    steps: [
      "We talk on a video call or by phone about where your enquiries come from today.",
      "GrowVera maps those sources and sets up one pipeline.",
      "We test it end to end before it is switched on.",
      "You get a walkthrough, and we adjust anything that does not fit how you work.",
    ],
    get: [
      "One pipeline that shows who asked, what they asked for and what happens next.",
      "A short handover call on how to use it.",
      "Adjustments after the walkthrough where something does not fit how you work.",
    ],
    faqs: [
      { q: "Do I need new software?", a: "Basem will explain which tools are used before anything is set up. You will not be signed up to anything without your say-so." },
      { q: "Does this include ads?", a: "No. Ads are a separate service. This one organises the enquiries you already get." },
      { q: "What happens to homeowner details?", a: "Our privacy policy explains how details are collected, used and stored." },
      { q: "Can it work with what I already use?", a: "It depends on the tools. Tell us what you use and we will say plainly if it will not fit." },
    ],
  },
  {
    slug: "google-meta-ads",
    path: "/services/google-meta-ads",
    label: "Google & Meta Ads",
    blurb: "Ads aimed at homeowners in your service area, built and managed for you.",
    title: "Google & Meta Ads for Installers",
    description: "Google and Meta ads for Australian solar, battery and HVAC installers, set up and managed by GrowVera. Talk to Basem.",
    h1: "Ads aimed at homeowners in your service area",
    problemTitle: "Good ads reach the right suburbs",
    problem: "Good ads reach the right suburbs, say something clear and send people to a page that is easy to act on. GrowVera builds and manages Google and Meta campaigns for installers and keeps the message plain.",
    whoFor: [
      "Installers ready to run paid ads and wanting someone to handle the set-up and day-to-day management.",
      "Businesses with a defined service area and a clear offer for homeowners.",
    ],
    setUp: [
      "Campaign set-up on Google, Meta or both, depending on your business.",
      "Ad copy and creative written for your trade and area.",
      "Targeting by service area and job type.",
      "Conversion tracking so enquiries can be counted.",
    ],
    steps: [
      "A video call to cover your services, area and what jobs you want more of.",
      "GrowVera drafts the campaign and ad copy.",
      "Campaigns are monitored and adjusted, with plain-language updates.",
    ],
    get: [
      "Campaigns managed day to day by GrowVera, supervised by Basem.",
      "Regular check-ins and adjustments.",
      "Plain-language updates.",
    ],
    faqs: [
      { q: "Google, Meta or both?", a: "It depends on your business. Basem will say which fits once you have talked through your services and area." },
      { q: "Can you promise a number of leads?", a: "No. Nobody can honestly promise that, and we do not." },
      { q: "Who owns the ad accounts?", a: "This is discussed and written into your scope before work starts." },
    ],
  },
  {
    slug: "reply-and-follow-up",
    path: "/services/reply-and-follow-up",
    label: "Reply & Follow-up",
    blurb: "Automatic text and email replies and follow-up messages for new enquiries.",
    title: "Reply & Follow-up for Installers",
    description: "Automatic replies and follow-up messages for new homeowner enquiries, set up for solar, battery and HVAC installers.",
    h1: "Reply to new enquiries, even when you are on a roof",
    problemTitle: "You cannot answer the phone on a roof",
    problem: "When you are on site you cannot answer your phone. A homeowner who does not hear back may contact another installer. This service sets up an automatic first reply and follow-up messages on the channels named in your written scope.",
    whoFor: [
      "Installers who miss enquiries because they are on jobs.",
      "Teams with no one dedicated to answering new leads.",
    ],
    entryOffer: {
      name: "Automatic Reply and Booking Setup",
      paras: [
        "Automatic Reply and Booking Setup is the entry point. It sets up an automatic reply to new enquiries, with a link for the homeowner to choose a time in your calendar. It works on the channels named in your written scope. We do not guarantee any number of enquiries, booked visits or jobs.",
        "It is a one-off setup fee. Scope and terms are agreed in writing before work starts. Book a Growth Call and Basem will go through what is covered.",
      ],
    },
    setUp: [
      "Automatic first reply by email or SMS to people who have enquired with you.",
      "Follow-up messages timed to the stage of the enquiry.",
      "A simple customer list showing who is waiting on what.",
    ],
    steps: [
      "A video call to agree what the reply should say and where enquiries arrive.",
      "GrowVera builds the reply and follow-up, using your wording.",
      "We test it with test enquiries on each channel in your written scope.",
      "It goes live and we review it with you after the first couple of weeks.",
    ],
    get: [
      "Reply wording in plain Australian English, approved by you before anything is sent.",
      "Follow-up messages that continue until the enquiry is booked or closed, on the channels in your written scope.",
      "A review with Basem after the first couple of weeks.",
    ],
    faqs: [
      { q: "Will it sound robotic?", a: "You approve the wording first. It is plain and short." },
      { q: "What does Automatic Reply and Booking Setup cost?", a: "It is a one-off setup fee. Book a Growth Call and Basem will explain what is covered." },
    ],
  },
  {
    slug: "local-search",
    path: "/services/local-search",
    label: "Local Search Visibility",
    blurb: "Make your business easier to find when locals search for solar, battery or HVAC.",
    title: "Local Search Visibility for Installers",
    description: "Help homeowners find your solar, battery or HVAC business in local search. Honest, with no ranking promises. Talk to Basem.",
    h1: "Be easier to find when locals search",
    problemTitle: "Homeowners can search before they call",
    problem: "Homeowners can search on Google or ask AI tools who to call. This service works on making your business information clear, consistent and easy for search tools to read. Rankings are never promised.",
    whoFor: [
      "Installers whose website or Google Business Profile is thin, out of date or missing.",
      "Businesses that want to be easier to find in search, alongside or instead of paid ads.",
    ],
    setUp: [
      "Review of your Google Business Profile and website basics.",
      "Service and suburb pages written for your area.",
      "Titles, descriptions and structured data cleaned up.",
      "Business details made consistent across main directories.",
    ],
    steps: [
      "GrowVera reviews how you currently appear in search.",
      "You receive a short list of fixes in order of priority.",
      "Agreed fixes are done, with content written for your trade and area.",
      "We revisit it after search tools have had time to pick up the changes.",
    ],
    get: [
      "A short list of fixes in order of priority.",
      "Plain-language notes on what was changed and why.",
      "A follow-up look once search tools have had time to pick up the changes.",
    ],
    faqs: [
      { q: "Will I rank first on Google?", a: "No one can promise that. We improve the groundwork and report what we see." },
      { q: "How long does search take?", a: "It varies and can take months. We will not give a fixed date." },
      { q: "Does AI search matter?", a: "Some people now ask AI tools who to call. Clear, accurate business information can help tools read your business, but outcomes are not guaranteed." },
    ],
  },
  {
    slug: "websites-landing-pages",
    path: "/services/websites-landing-pages",
    label: "Websites & Landing Pages",
    blurb: "Clear pages that explain what you do and make it easy to enquire.",
    title: "Websites & Landing Pages for Installers",
    description: "Clear websites and landing pages for Australian solar, battery and HVAC installers that make it easy for homeowners to enquire. Talk to Basem.",
    h1: "A page that makes enquiring easy",
    problemTitle: "Homeowners have a few questions",
    problem: "Homeowners usually have a few questions: do you cover my area, what do you install, what happens next. Your page should answer them clearly and give one obvious way to get in touch.",
    whoFor: [
      "Installers with no website, an old one, or ads sending people to a page that does not fit.",
      "Owners who want something simple that is easy to keep accurate.",
    ],
    setUp: [
      "A website or landing page set up for your services and service area.",
      "Clear copy about what you install, written with you.",
      "A contact or booking form.",
      "Pages that load properly on phones.",
      "Basic search settings: titles, descriptions and a sitemap.",
    ],
    steps: [
      "A video call to cover your services, area and what makes you straightforward to deal with.",
      "GrowVera drafts the page copy and layout for your review.",
      "You give feedback and we revise.",
      "The page goes live after your approval.",
    ],
    get: [
      "Page copy and layout drafted for your review.",
      "Revisions based on your feedback.",
      "A page that goes live only after you approve it.",
    ],
    faqs: [
      { q: "Do I own the site?", a: "Ownership and hosting are set out in your written scope." },
      { q: "Can ads send people here?", a: "Yes. Landing pages can be built to match a specific ad." },
      { q: "Can I edit it later?", a: "We will agree up front how changes are handled." },
    ],
  },
  {
    slug: "quote-visit-booking",
    path: "/services/quote-visit-booking",
    label: "Quote Visit Booking",
    blurb: "Let homeowners pick a time for a quote visit straight from your calendar.",
    title: "Quote Visit Booking for Installers",
    description: "Let homeowners book a quote visit with your solar, battery or HVAC business online, with confirmation and reminder messages.",
    h1: "Let homeowners book the quote visit themselves",
    problemTitle: "Phone tag takes time on both sides",
    problem: "Phone tag wastes time on both sides. A booking page shows when you are free, collects the details you need and sends reminders, so the quote visit lands in your calendar.",
    whoFor: [
      "Installers who book quote visits by phone and text.",
      "Teams who spend time arranging visit times back and forth.",
    ],
    setUp: [
      "A booking page linked to your calendar.",
      "Questions asked before booking: address, job type, best contact method.",
      "Confirmation and reminder messages to the homeowner.",
      "Booking notifications to you or your team.",
      "Links from your website, ads and automatic replies.",
    ],
    steps: [
      "We agree which days, times and areas you can take visits.",
      "GrowVera connects the booking page to your calendar.",
      "We test a booking from the homeowner's side and yours.",
      "It goes live, and we adjust the details as you find what suits you.",
    ],
    get: [
      "Quote visits that land in your calendar.",
      "Reminders sent to the homeowner.",
      "Adjustments to the details as you find what suits you.",
    ],
    faqs: [
      { q: "Can I block out days?", a: "Yes. Your calendar rules decide what can be booked." },
      { q: "Will every booking be a good job?", a: "Not every one. The questions before booking collect details for you, but they cannot guarantee that a booking becomes a job." },
      { q: "Does it need Automatic Reply and Booking Setup?", a: "No. They can be used together." },
      { q: "How are homeowner details handled?", a: "Our privacy policy explains how details are collected, used and stored." },
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
