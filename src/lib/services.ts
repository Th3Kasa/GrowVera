/**
 * The six services (plan: plans/2026-12-19-webco-nav-services-blog.md, owner decisions 17 to 19 Dec 2026).
 * One source for the nav, the /services hub, each service page, the home grid, the footer, the sitemap and the checks.
 *
 * Content rules for every string here:
 * - Deliverables come from src/lib/plans.ts only. No prices, no client numbers, no testimonials, no guarantees.
 * - Some deliverables are not in every scope. Each one says so plainly ("Available where your written scope includes it") and never names a package.
 * - Plain Australian English. scripts/claims-check.ts and scripts/pricing-check.ts run every string through src/lib/claims.ts.
 *
 * OPEN decisions (owner has not answered; plan defaults are used, so an answer is a data edit in this file only):
 * - OPEN 1: "AI Follow-up & CRM". Default: the follow-up we deliver today (instant email reply, reminders, review requests,
 *   lead-source tracking). It claims no AI voice, no AI SMS, no missed-call text-back and no CRM product. Edit the
 *   `ai-follow-up-crm` entry, or its label, when the owner decides.
 * - OPEN 2: "Website & Landing Pages". Default: landing pages only. Edit the `website-landing-pages` entry if full websites are added.
 */
import { AD_SPEND_LINE, MIN_TERM_LINE, NO_OUTCOME_LINE, PRICE_SCOPE_LINE } from "./plans";

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceDeliverable {
  title: string;
  text: string;
}

export interface ServiceStep {
  title: string;
  text: string;
}

export interface ServiceImage {
  /** Public path under /public/images/site/. WebP, 3:2. The file may not exist yet: the slot is a brand-tint box. */
  src: string;
  /** Honest scene description. Never implies a client or a GrowVera job. */
  alt: string;
}

export interface Service {
  slug: string;
  path: string;
  /** Nav, card and breadcrumb label. Exactly as in the plan. */
  label: string;
  /** One line for cards on the hub and the home page. */
  blurb: string;
  /** Page title (the site name is added by the layout). */
  title: string;
  /** Meta description. */
  description: string;
  h1: string;
  /** The outcome sentence under the h1. */
  outcome: string;
  problemTitle: string;
  problem: string;
  deliverables: readonly ServiceDeliverable[];
  /** Always four. */
  steps: readonly ServiceStep[];
  whoFor: readonly string[];
  notFor: readonly string[];
  faqs: readonly ServiceFaq[];
  closingTitle: string;
  closingText: string;
  image: ServiceImage;
}

/** Shown under the hub and service images: the screens in them are made-up examples, not client work. */
export const SERVICE_IMAGE_CAPTION = "Example screens with sample details.";

export const SERVICES_HUB = {
  path: "/services",
  label: "Services",
  title: "Services for Solar, Battery and HVAC Installers",
  description:
    "Six services for Australian solar, battery and HVAC installers: ads, instant replies, search and AI answers, landing pages, job booking. Scope in writing.",
  h1: "Six services that turn enquiries into booked jobs.",
  lead: "Pick one, or run them together as a lead generation system. Every service is agreed with Basem in writing before any work starts, and you keep your own accounts.",
  image: {
    src: "/images/site/services-hub.webp",
    alt: "A depot office with a monitor showing a solar installer's home page and a laptop showing a booking calendar, with the workshop visible through a window",
  },
} as const;

const shared = {
  closingTitle: "Talk it through with Basem",
  closingText: "A short call about your business and which of these fits. The scope is agreed in writing before any work starts, and nothing is published until you approve the exact wording.",
} as const;

export const SERVICES: readonly Service[] = [
  {
    slug: "lead-generation-system",
    path: "/services/lead-generation-system",
    label: "Lead Generation System",
    blurb: "Ads, an instant email reply, a booking link, reminders and a monthly report, run as one system.",
    title: "Lead Generation System for Solar and HVAC Installers",
    description:
      "Facebook and Instagram ads, an instant email reply, a booking link and visit reminders for Australian solar, battery and HVAC installers, in your own accounts.",
    h1: "A lead generation system that ends in a booked quote visit.",
    outcome: "Ads bring the enquiry. A reply goes out straight away with a link to your calendar. Reminders and a monthly report keep the numbers in view.",
    problemTitle: "Enquiries arrive in pieces, and the follow-up depends on who has time.",
    problem:
      "Most installers have some of this: an ad here, a form there, a calendar nobody sends. The pieces do not connect, so an enquiry waits for a reply and a quote visit slips. This service joins them into one path from ad to booked visit.",
    deliverables: [
      { title: "Facebook and Instagram ads", text: "Run in your own Meta ad account, for 1 trade in 1 service area as 1 campaign. How many campaigns and new ads you get each month is set in your written scope. See Google & Meta Ads." },
      { title: "An instant email reply", text: "Every enquiry gets a reply with your booking link, sent the moment it arrives." },
      { title: "A booking link", text: "A Cal.com calendar for quote visits, set up with your own questions." },
      { title: "Reminders before each visit", text: "Email reminders from the calendar, so fewer booked visits go unattended." },
      { title: "A monthly one-page report", text: "Spend, leads, booked visits and cost per booked visit, in one page." },
      { title: "A monthly test enquiry", text: "A test enquiry through your own enquiry path each month, to check the reply still works." },
    ],
    steps: [
      { title: "Talk to Basem", text: "A free call about your trades, your area and how many quote visits you can take on." },
      { title: "Agree the scope in writing", text: "What is covered, the price and the month-to-month terms are written down before the trial starts." },
      { title: "Set up your accounts", text: "Your own ad account, page, Instant Form and booking calendar. You approve the exact wording before anything is published." },
      { title: "Run and report", text: "Ads run, replies go out, and a monthly report shows what was spent and what was booked." },
    ],
    whoFor: [
      "Solar, battery and HVAC installers who want booked quote visits, not just form fills",
      "Owners who would rather agree one scope than manage several suppliers",
      "Teams that can take a quote visit when one is booked",
    ],
    notFor: ["National brands with their own call centre", "Anyone who wants a promise of more installs"],
    faqs: [
      { q: "Who pays for the ads?", a: `You do, straight to Meta, from your own ad account. Ad money never passes through us. ${AD_SPEND_LINE}` },
      { q: "Do I own the accounts?", a: "Yes. The ad account, page, Instant Form and booking calendar are yours, and that is written into the terms." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
      { q: "Is there a lock-in?", a: `There is no setup fee. ${MIN_TERM_LINE}` },
      { q: "Can you promise more installs?", a: NO_OUTCOME_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/lead-generation-system.webp",
      alt: "A solar business owner in a navy work shirt holding up a phone that shows a new enquiry page, at a depot roller door with two crew loading panels onto a ute behind",
    },
  },
  {
    slug: "google-meta-ads",
    path: "/services/google-meta-ads",
    label: "Google & Meta Ads",
    blurb: "Paid ads on Facebook, Instagram and Google that point at a booking link, in your own ad accounts.",
    title: "Google and Meta Ads for Solar and HVAC Installers",
    description:
      "Facebook, Instagram and Google ads for Australian solar, battery and HVAC installers, run in your own ad accounts and pointed at a booking link.",
    h1: "Ads that point at a booked quote visit, not a contact form.",
    outcome: "Meta ads run in your own ad account today. Google Ads can be added to the scope. Both send people to your booking link.",
    problemTitle: "An ad that sends people to a slow form wastes the click.",
    problem:
      "Ad clicks cost the same whether or not anyone replies. When the enquiry sits for a day, the homeowner has often called the next installer. These ads are built around the reply and the booking link, so the click has somewhere to go.",
    deliverables: [
      { title: "Meta ads on Facebook and Instagram", text: "Run in your own ad account, for 1 trade in 1 service area per campaign. Launched with 3 ads, then 2 new ads a month." },
      { title: "More campaigns and new ads, set in your scope", text: "How many campaigns and new ads you get each month is set in your written scope. A scope can cover up to 3 campaigns and 4 new ads a month, or every trade and area in it with 6 or more new ads a month." },
      { title: "Google Ads, scoped with you", text: "Google Ads is a service Basem has added. What it covers is agreed with you in writing before any work starts." },
      { title: "An instant reply and a booking link", text: "Every enquiry from an ad gets an email reply with your booking link." },
      { title: "A monthly one-page report", text: "Spend, leads, booked visits and cost per booked visit." },
    ],
    steps: [
      { title: "Talk to Basem", text: "A free call about the trade, the area and the jobs you want more of." },
      { title: "Agree the scope in writing", text: "Which channels, which trades and areas, and the price, written down first." },
      { title: "Launch in your accounts", text: "Your own ad accounts, with your approval of the exact ad wording before anything runs." },
      { title: "New ads and a monthly report", text: "New ads on a set rhythm, and a one-page report on spend and booked visits." },
    ],
    whoFor: [
      "Installers who want to run paid ads but do not have the time to build and refresh them",
      "Owners who want to keep their own ad accounts and see the spend",
      "Businesses with a booking calendar, or willing to use one",
    ],
    notFor: ["Anyone who wants a promise of a set number of leads", "Businesses that cannot take on more quote visits right now"],
    faqs: [
      { q: "Who pays for the ads?", a: `You do, straight to Meta or Google, from your own ad account. Ad money never passes through us. ${AD_SPEND_LINE}` },
      { q: "Is Google Ads available?", a: "Yes, as a service Basem has added. It is scoped with you on the call and written down before any work starts." },
      { q: "Who owns the ad accounts?", a: "You do. The ad account, page and Instant Form are yours, and that is written into the terms." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
      { q: "Can you promise a number of leads?", a: NO_OUTCOME_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/google-meta-ads.webp",
      alt: "An air conditioning installer in hi-vis beside an open ute tray of ducting, holding a phone that shows a finished sponsored ad for ducted air conditioning quotes",
    },
  },
  {
    slug: "ai-follow-up-crm",
    path: "/services/ai-follow-up-crm",
    label: "AI Follow-up & CRM",
    blurb: "An instant email reply, reminders, review requests and lead-source tracking for every enquiry.",
    title: "Follow-up for Solar and HVAC Enquiries",
    description:
      "An instant email reply with your booking link, visit reminders, review requests and lead-source tracking for Australian solar, battery and HVAC installers.",
    h1: "Every enquiry gets a reply, a reminder and a follow-up.",
    outcome: "An instant email reply goes out with your booking link. Reminders and review requests follow, and your numbers show which lead sources pay.",
    problemTitle: "The first reply decides who gets the quote visit.",
    problem:
      "A homeowner who sends a few enquiries usually books the installer who answers first. Replies and reminders get dropped when the team is on a roof or in a ceiling. This service sends them for you and keeps the numbers.",
    // OPEN 1: edit the entries below (or the label) when the owner decides what this service includes.
    deliverables: [
      { title: "An instant email reply", text: "Every enquiry gets an email with your booking link the moment it arrives." },
      { title: "Reminders before each visit", text: "Email reminders from the calendar before every booked visit." },
      { title: "A review request after each install", text: "Available where your written scope includes it. The request goes to your customer after their install." },
      { title: "Cost per job won, by lead source", text: "Available where your written scope includes it. It shows which lead sources lead to jobs, so you can see which ones pay." },
      { title: "A live count of booked visits", text: "A count page of the quote visits booked, so you do not wait for a report." },
      { title: "A monthly test enquiry", text: "A test enquiry each month through your enquiry path, to check the reply still works." },
    ],
    steps: [
      { title: "Talk to Basem", text: "A free call about how enquiries reach you today and where they go quiet." },
      { title: "Agree the wording in writing", text: "You approve the exact wording of the reply and the reminders before anything is sent." },
      { title: "Connect your calendar and enquiry path", text: "The reply carries your booking link, and reminders run from your Cal.com calendar." },
      { title: "Test it every month", text: "A monthly test enquiry checks that the reply, the link and the reminders still work." },
    ],
    whoFor: [
      "Installers who buy leads or run ads and want more of them followed through",
      "Teams that are on site during the day and cannot reply straight away",
      "Owners who want to know which lead sources lead to jobs",
    ],
    notFor: ["Anyone who wants AI voice calls or text messages", "Businesses that need a separate CRM software product"],
    faqs: [
      { q: "Is this a CRM?", a: "No. It is the reply, reminder and follow-up work, with a count of booked visits. We do not sell a CRM product." },
      { q: "Does it call or text my customers?", a: "No. Replies and reminders are sent by email." },
      { q: "Is every part of this in every scope?", a: "No. Review requests after each install and cost per job won by lead source are available where your written scope includes them. The scope is agreed with you in writing before any work starts." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
      { q: "Can you promise more booked jobs?", a: NO_OUTCOME_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/ai-follow-up-crm.webp",
      alt: "A staff member in a company polo in an air conditioning company office, with an enquiry timeline and a reply email on screen, and round metal ducting and two wall split units behind",
    },
  },
  {
    slug: "seo-aeo-geo",
    path: "/services/seo-aeo-geo",
    label: "SEO & AEO & GEO",
    blurb: "A check of how your business shows in Google and in AI answers, and a fix list in priority order.",
    title: "SEO, AEO and GEO for Solar and HVAC Installers",
    description:
      "A check of how your business shows in Google and AI answers, with a fix list, for Australian solar, battery and HVAC installers. No ranking promises.",
    h1: "Know how your business shows in Google and in AI answers.",
    outcome: "We check what a homeowner sees when they search for an installer or ask an AI assistant, then list the fixes in order.",
    problemTitle: "Homeowners ask an AI assistant or search, and you do not know what comes back.",
    problem:
      "A homeowner picking an installer may search Google, read the reviews or ask an AI assistant. Your website, your reviews and what the answers say about you decide whether you are named. Most installers have never looked.",
    // Built on pipeline/aeo (the Scorecard engine). Owner added this service on 18 Dec 2026.
    deliverables: [
      { title: "Your website's enquiry path", text: "Tap-to-call, an enquiry form and a clear way to ask for a quote, checked the way a homeowner would use them." },
      { title: "Your Google rating and reviews", text: "Your rating and review count, next to nearby installers." },
      { title: "A check of AI answers", text: "What AI assistants say when asked about installers in your area, and whether your business is named." },
      { title: "A fix list in priority order", text: "A short list of the top fixes, in the order to do them." },
      { title: "Fixes, scoped in writing", text: "Work on the fixes is agreed with Basem in writing before it starts, and nothing is published until you approve the exact wording." },
    ],
    steps: [
      { title: "Start with the free Scorecard", text: "Send your business name and suburb. Basem checks it and emails it to you." },
      { title: "Read the findings with Basem", text: "An optional call to go through what was found and what to fix first." },
      { title: "Agree the fixes in writing", text: "Which fixes you want done, written down before any work starts." },
      { title: "Check again", text: "The same check run again after the fixes, so you can see what changed." },
    ],
    whoFor: [
      "Installers who want to know how they show up before spending on ads",
      "Owners who think their website could turn more visits into enquiries",
      "Businesses with some Google reviews and a website to improve on",
    ],
    notFor: ["Anyone who wants a promise of a ranking or a place in an AI answer", "Fake reviews, paid links or link swaps"],
    faqs: [
      { q: "What do SEO, AEO and GEO mean?", a: "SEO is search in Google. AEO and GEO are about answers from AI assistants and how they describe your business." },
      { q: "Will this get me into AI answers?", a: NO_OUTCOME_LINE },
      { q: "Where do I start?", a: "With the free Scorecard. It checks your website's enquiry path, your Google reviews and what AI answers say about you." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/seo-aeo-geo.webp",
      alt: "An installer business owner in workwear at a depot desk, looking at a Scorecard report on screen with three sections and a first fix",
    },
  },
  {
    slug: "website-landing-pages",
    path: "/services/website-landing-pages",
    label: "Website & Landing Pages",
    blurb: "A landing page built for one trade and one area, tied to your booking link.",
    title: "Landing Pages for Solar and HVAC Installers",
    description:
      "A landing page for one trade and one area, tied to your booking link, for Australian solar, battery and HVAC installers.",
    h1: "A landing page that gives the enquiry somewhere to go.",
    outcome: "One page for one trade and one area, with a clear way to book a quote visit.",
    problemTitle: "Ads and searches that land on a busy home page lose the visitor.",
    problem:
      "A homeowner who clicks an ad for battery storage wants one page about battery storage, with a way to book. A general home page asks them to hunt. A landing page keeps the offer, the proof you can honestly show and the booking link on one screen.",
    // OPEN 2: landing pages only today. Edit this entry if the owner adds full websites.
    deliverables: [
      { title: "A landing page for one trade and one area", text: "Built around a single offer, with the booking link and the enquiry form in view." },
      { title: "A new landing page each month", text: "Available where your written scope includes it, at 1 a month. Where it does not, a page is arranged in the written scope." },
      { title: "Wording you approve", text: "Nothing is published until you approve the exact wording in writing." },
      { title: "Joined to your reply and booking link", text: "The page sends enquiries into the same instant reply and Cal.com calendar as the rest of the system." },
    ],
    steps: [
      { title: "Talk to Basem", text: "A free call about the trade and area the page is for." },
      { title: "Agree the page in writing", text: "The offer, the sections and the wording are written down first." },
      { title: "Review the draft", text: "You read the page and approve the exact wording before it is published." },
      { title: "Publish and test", text: "The page goes live and a test enquiry checks the reply and the booking link." },
    ],
    whoFor: [
      "Installers whose ads or searches land on a general home page",
      "Businesses that cover more than one trade or area and want a page for each",
      "Owners who want to approve every word that is published",
    ],
    notFor: ["Anyone who wants a promise of a set number of enquiries", "Businesses that need a large multi-page website built from scratch"],
    faqs: [
      { q: "Do you build full websites?", a: "Today this service is landing pages. Basem can tell you on a call what fits your business." },
      { q: "Do I get a new page every month?", a: "Only where your written scope includes it, at 1 landing page a month. Otherwise pages are arranged in the written scope." },
      { q: "Will you add testimonials or client logos?", a: "Only real ones that you give us and approve in writing. Nothing is invented." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
      { q: "Can you promise more enquiries?", a: NO_OUTCOME_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/website-landing-pages.webp",
      alt: "A laptop and a phone on a workshop desk showing desktop and mobile versions of a home battery landing page, with a hard hat and clamps beside them",
    },
  },
  {
    slug: "job-booking-system",
    path: "/services/job-booking-system",
    label: "Job Booking System",
    blurb: "A Cal.com calendar with your own booking questions, an instant reply and reminders before each visit.",
    title: "Job Booking System for Solar and HVAC Installers",
    description:
      "A Cal.com booking calendar with your own questions, an instant email reply and visit reminders for Australian solar, battery and HVAC installers.",
    h1: "Let homeowners book the quote visit themselves.",
    outcome: "A calendar that shows the times you can do, asks the questions you need and sends the reminders.",
    problemTitle: "Phone tag turns a keen homeowner into a cold one.",
    problem:
      "Booking a quote visit by phone and text takes several messages, and many are missed while you are on a job. A calendar lets the homeowner pick a time from your free slots, and you arrive with the details you need.",
    deliverables: [
      { title: "A Cal.com booking calendar", text: "Your free times, set up for quote visits in your service area." },
      { title: "Your own booking questions", text: "The questions you want answered before you visit, such as the address and the job." },
      { title: "An instant email reply", text: "Every enquiry gets a reply with your booking link the moment it arrives." },
      { title: "Reminders before each visit", text: "Email reminders from the calendar before every booked visit." },
      { title: "A monthly test enquiry", text: "A test enquiry each month through your enquiry path, to check the calendar and reply still work." },
    ],
    steps: [
      { title: "Talk to Basem", text: "A free call about how you take bookings today." },
      { title: "Agree the questions and times", text: "The booking questions and your available times are written down first." },
      { title: "Set up your calendar", text: "Your own Cal.com calendar, with the reply and reminders connected to it." },
      { title: "Test it", text: "A test enquiry goes through the whole path, and you see exactly what a homeowner sees." },
    ],
    whoFor: [
      "Installers whose quote visits depend on who picks up the phone",
      "Owners who want homeowners to pick a time without a phone call",
      "Teams that can keep their calendar up to date",
    ],
    notFor: ["Businesses that need a full job management or invoicing product", "Anyone who wants a promise of more booked visits"],
    faqs: [
      { q: "Is this a job management app?", a: "No. It is a booking calendar for quote visits with your own questions, a reply and reminders." },
      { q: "Whose calendar is it?", a: "Yours. The booking calendar is in your own Cal.com account, and that is written into the terms." },
      { q: "Do you send text messages?", a: "No. The reply and the reminders are sent by email." },
      { q: "What does it cost?", a: PRICE_SCOPE_LINE },
      { q: "Can you promise more booked visits?", a: NO_OUTCOME_LINE },
    ],
    ...shared,
    image: {
      src: "/images/site/job-booking-system.webp",
      alt: "An installer beside a white ute with roof racks, holding a tablet in both hands that shows a quote visit booking page with a calendar and times",
    },
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug);
}

/** The service for a slug. Each src/app/services/<slug>/page.tsx is a static page, so an unknown slug is a build error, not a 404. */
export function requireService(slug: string): Service {
  const service = getService(slug);
  if (!service) throw new Error(`Unknown service slug: ${slug}`);
  return service;
}

/** Every public path the services add: the hub, then each service page. For the sitemap and the checks. */
export const SERVICE_PATHS: readonly string[] = [SERVICES_HUB.path, ...SERVICES.map((service) => service.path)];

/** Service slug to label, for /book?service=<slug> (the note on the booking page and in the Cal.com booking). */
export const SERVICE_NAMES: Record<string, string> = Object.fromEntries(SERVICES.map((service) => [service.slug, service.label]));
