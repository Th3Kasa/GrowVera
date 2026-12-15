/**
 * Industry landing pages, one record per industry. Each record has its own static
 * route: /solar-and-battery (solar-battery) and /hvac (hvac).
 * Earlier 20-industry spec: growvera-kit/docs/seo/industry-keywords.md (19 Nov 2026).
 *
 * Rules for this file (checked by scripts/landing-check.ts, run from npm run seo:check):
 *   - Title ≤ 60 characters (warn above 60, fail above 70); meta description ≤ 160
 *     and names the industry and the free Scorecard.
 *   - Exactly 3 checks, in the Scorecard's order: website enquiry path, Google
 *     reviews next to nearby installers, and the bonus AI assistant answers.
 *   - Mock data (shift) takes every business name and URL from
 *     FICTIONAL_BUSINESSES in src/lib/samplePreview.ts (coined names, checked as
 *     unregistered on the date listed there). No real brands.
 *   - 6 to 8 FAQs with answers written for the industry. No promise of being
 *     named, no promised timeframe, no outcome stories, no counts.
 *   - Health pages (HEALTH_SLUGS) also pass src/lib/clinicRules.ts: no prescription
 *     medicine names or euphemisms, no patient quotes, no before-and-after.
 *   - Regulated industries carry RULES_SENTENCE, which Terms clause 3 makes true
 *     (nothing is published without the client's written approval).
 *   - The industry-specific text of any two pages is less than 0.4 similar
 *     (Jaccard on word 3-shingles).
 *   - Engine names are never used: the pages say "AI assistants".
 */
import { FICTIONAL_BUSINESSES as F, type ChatSample, type SearchSample } from "@/lib/samplePreview";
import type { StepsPricingCopy } from "@/components/home/sections";
import { getStat } from "@/lib/publicStats";
import { formatAud } from "@/lib/tiers";

export type IndustryGroup = "trades" | "professional" | "health-beauty";

export const GROUP_LABELS: Record<IndustryGroup, string> = {
  trades: "Trades",
  professional: "Professional services",
  "health-beauty": "Health and beauty",
};

export const GROUP_ORDER: readonly IndustryGroup[] = ["trades"];

/** Phosphor icon names (src/components/landing/IndustryIcon.tsx maps them). */
export type IndustryIconName =
  | "Calculator"
  | "HardHat"
  | "PersonArmsSpread"
  | "Broom"
  | "Tooth"
  | "Lightning"
  | "ChartLineUp"
  | "Scissors"
  | "Snowflake"
  | "Plant"
  | "Scales"
  | "Wrench"
  | "Key"
  | "PaintRoller"
  | "PersonSimpleWalk"
  | "Drop"
  | "Signpost"
  | "HouseLine"
  | "PawPrint";

export interface IndustryCheck {
  title: string;
  text: string;
}

export interface IndustryFaq {
  q: string;
  a: string;
}

/** One worked enquiry-value example: the text and the maths both read from these numbers. */
export interface WorkedExample {
  title: string;
  paras: readonly string[];
  /** Printed beside the numbers: an example, never a client result. */
  label: string;
  /** Badge at the top of the block, so every figure in it is labelled. */
  badge: string;
  rows: readonly { label: string; value: string }[];
  /** The shared, bought enquiries paragraph, with a sourced figure when the page has one. */
  shared: { text: string; source?: { label: string; href: string; date: string; checked: string; scope: string } };
}

export interface IndustryRules {
  /** Always RULES_SENTENCE. */
  lead: string;
  /** The rules that commonly apply, stated as a starting point, not legal advice. */
  detail: string;
}

export interface Industry {
  slug: string;
  /** Card and breadcrumb name, e.g. "Plumbers". */
  name: string;
  /** Who the page is for, lower case, e.g. "plumbers", "HVAC and air conditioning businesses". */
  audience: string;
  /** The business, e.g. "plumbing business" (H1 and second form). */
  noun: string;
  /** Handed to the free-check form's Trade field, e.g. "Plumber". */
  trade: string;
  group: IndustryGroup;
  icon: IndustryIconName;
  /** The static route, e.g. "/solar-and-battery". */
  path: string;
  title: string;
  metaDescription: string;
  h1: string;
  /** The answer-first paragraph under the H1: at most 60 words (who it is for, the problem, what the Scorecard shows). */
  sub: string;
  /** The existing honest-limit sentence, shown in the hero and reused in the "Can you promise" FAQ. */
  limit: string;
  /** Problem first, then the cost of leaving it: the H2 and paragraphs that open the body, one angle per page. */
  problem: { title: string; paras: readonly string[] };
  /** H2 of the three-checks section. Must contain "What homeowners check before they call you back" (scripts/seo-html-check.mjs). */
  checksTitle: string;
  checksIntro: string;
  /** The two short notes beside the search-list mock. */
  shiftNote: string;
  shiftAside: string;
  /** H2 above the FAQ. */
  faqTitle: string;
  /** H2 of the closing related-links row. */
  relatedTitle: string;
  /** Closing band: the free line (said once) and the hand-check line (one sentence per page). */
  closingLine: string;
  /** The quotable short answer (40 to 60 words) shown beside the FAQ: question, then a plain answer. */
  answer: { q: string; a: string };
  /** Editorial photo (MUAPI-generated, people-free, no brand marks). Never presented as a client job. */
  photo: { src: string; alt: string };
  /** The three Scorecard checks, in order. */
  checks: readonly IndustryCheck[];
  /** "The shift": made-up search results and a made-up AI-style answer for this industry. */
  shift: { search: SearchSample; answer: ChatSample };
  /** H2 of the "list or answer" section, specific to the trade. */
  shiftTitle: string;
  /** A dated hook (rebates, incentives), each fact from an official source with the date it was checked. */
  dated?: {
    title: string;
    intro: string;
    items: readonly { when: string; text: string }[];
    sources: readonly { label: string; href: string }[];
    /** ISO date the sources were checked. */
    checkedOn: string;
    /** Optional link to a fuller guide. */
    link?: { href: string; label: string };
  };
  /** Round-number example of what one enquiry is worth. Illustrative only. */
  worked: WorkedExample;
  /** The work after the enquiry (15 Dec 2026 restructure): what a monthly plan does, and the funnel steps reported each month. */
  followUp?: {
    eyebrow: string;
    title: string;
    paras: readonly string[];
    stepsTitle: string;
    /** The installer's own funnel steps, from enquiry to accepted quote. */
    steps: readonly string[];
    stepsNote: string;
  };
  faqs: readonly IndustryFaq[];
  rules?: IndustryRules;
  related: readonly string[];
  /** Copy for the shared StepsPricingSection on this page. Omit to use the default copy. */
  stepsCopy?: StepsPricingCopy;
}

/** Terms clause 3: nothing is published without the client's written approval. */
export const RULES_SENTENCE = "Your industry has advertising rules. Nothing is published for your business until you approve it in writing, and we check those rules with you first.";

/** Registered health practitioners: these pages also pass src/lib/clinicRules.ts. None in scope. */
export const HEALTH_SLUGS: readonly string[] = [];

/** Industries with a rules block (financial, credit, legal, health, veterinary). None in scope. */
export const REGULATED_SLUGS: readonly string[] = [];

/**
 * The numbers behind each page's worked example. Round and illustrative: not a client
 * result and not a forecast. Percentages are avoided on purpose (scripts/pricing-check.ts
 * wants a source for each), so the share is "1 in N quotes accepted". The two pages use
 * different inputs: solar spreads one enquiry a week over a year, HVAC takes one hot weekend.
 */
export const WORKED_EXAMPLES = {
  "solar-battery": { jobValue: 15000, quotesSent: 4, quotesAccepted: 1, enquiriesPerWeek: 1, weeksPerYear: 52 },
  hvac: { jobValue: 9000, quotesSent: 3, quotesAccepted: 1, hotWeekendEnquiries: 6 },
} as const;

export const WORKED_EXAMPLE_LABEL = "An example, not a promise or a client result. Round numbers for illustration, not a forecast.";
export const WORKED_EXAMPLE_BADGE = "Illustrative example";

/** One enquiry is worth the job value times the share of quotes accepted. */
function valuePerEnquiry(e: { jobValue: number; quotesSent: number; quotesAccepted: number }): number {
  return (e.jobValue * e.quotesAccepted) / e.quotesSent;
}

const solarEx = WORKED_EXAMPLES["solar-battery"];
const solarPerEnquiry = valuePerEnquiry(solarEx);
const solarEnquiriesAYear = solarEx.enquiriesPerWeek * solarEx.weeksPerYear;
const solarYearTotal = solarPerEnquiry * solarEnquiriesAYear;
const hvacEx = WORKED_EXAMPLES.hvac;
const hvacPerEnquiry = valuePerEnquiry(hvacEx);
const hvacWeekendTotal = hvacPerEnquiry * hvacEx.hotWeekendEnquiries;
const leadPrice = getStat("solarquotes-lead");
/** The lead-price stat's source was found by web search on 9 Dec 2026 (src/lib/publicStats.ts checkedVia). */
const LEAD_PRICE_CHECKED = "9 December 2026";

/** The existing honest-limit sentences (they were the "Can you promise" FAQ answers). Shown in the hero and in that FAQ. */
const HVAC_LIMIT = "Assistants change their answers from one run to the next, so nobody can promise a place.";
const SOLAR_LIMIT = "Battery questions get different answers on different days, so nobody can honestly promise a place.";

export const INDUSTRIES: readonly Industry[] = [
  {
    slug: "hvac",
    name: "HVAC",
    audience: "HVAC installers",
    noun: "HVAC business",
    trade: "Air conditioning (HVAC)",
    group: "trades",
    icon: "Snowflake",
    path: "/hvac",
    title: "Ducted Air Conditioning Leads for HVAC Installers | GrowVera",
    metaDescription: "Ducted air conditioning leads for HVAC installers in Australia. A free Enquiry & Visibility Scorecard checks your enquiry path, reviews and AI answers.",
    h1: "Ducted air conditioning leads: the first clear quote often wins",
    photo: { src: "/visuals/hvac-condenser-side-path.jpg", alt: "An air conditioning outdoor unit on a concrete pad beside a brick house, late afternoon" },
    answer: {
      q: "Which ducted air conditioning leads get answered first?",
      a: "Households asking several firms for a price tend to read the quote that arrives first and is easy to follow. The free Scorecard checks whether your enquiry form works on a phone, how your Google reviews compare with nearby installers, and who an AI assistant names for ducted systems.",
    },
    sub: "For ducted air conditioning installers. On the first hot days, households ask several firms for a price and often reply to whichever clear quote lands first. Your free Scorecard shows how your enquiry form works on a phone, where your Google rating sits next to nearby installers and, as a bonus, who AI assistants name for ducted systems.",
    limit: HVAC_LIMIT,
    problem: {
      title: "Enquiries land on a hot day, while your team is on the roof",
      paras: [
        "On the first hot stretch of the season the phone and the enquiry form both light up. Your team is in a roof space or on a ladder, and the form sits unread until the van is back.",
        "A household that has just lost its cooling wants a price, so it writes to several firms and reads whatever arrives first. If your reply comes after theirs, or the form was awkward on a phone, your quote may be read second. A buried phone number and a thin review count can show before you say a word.",
      ],
    },
    checksTitle: "What homeowners check before they call you back about a ducted quote",
    checksIntro: "A household that has asked for a ducted price opens your site, then your Google profile, then asks an assistant. The Scorecard follows that path, in that order.",
    shiftNote: "A search page lists ducted installers side by side. An assistant names only a few, and who it names can change from one ask to the next.",
    shiftAside: "A list leaves the comparing to the household. An answer skips ahead and names a few, sometimes a firm that sat low on the page.",
    faqTitle: "Ducted air conditioning questions from installers",
    relatedTitle: "If you also fit batteries",
    closingLine: "No fee and nothing to sign in to. Nothing is emailed until Basem has read it.",
    checks: [
      { title: "Website enquiry path", text: "Can a household in Castle Hill ask for a ducted quote from a phone without hunting for the link?" },
      { title: "Google reviews next to nearby installers", text: "Your rating and review count lined up against up to three HVAC installers in the Hills District." },
      { title: "Bonus: AI assistant answers", text: "Who an AI assistant names when asked who installs ducted air-con around Castle Hill, and whether you are one." },
    ],
    shift: {
      search: {
        query: "zoned ducted air conditioning castle hill",
        results: [
          { title: `${F.tidewind.name} | Zoned ducted installs`, url: F.tidewind.domain, snippet: "New ducted systems and zoning for two-storey homes.", photo: "/visuals/search/condenser.webp" },
          { title: F.ductwell.name, url: F.ductwell.domain, snippet: "Ducted installs and servicing. ARC licensed.", photo: "/visuals/search/ducted-vents.webp" },
          { title: `Ducted air conditioning near you | ${F.tradeshortlist.name}`, url: F.tradeshortlist.domain, site: F.tradeshortlist.name, snippet: "Compare installers by suburb, licence and reviews.", photo: "/visuals/search/suburb-rooftops.webp" },
          { title: `${F.airloft.name} | Ducted servicing`, url: F.airloft.domain, snippet: "Duct cleaning and ducted system servicing." },
        ],
      },
      answer: {
        question: "Who installs zoned ducted air conditioning near Castle Hill?",
        intro: "Some HVAC businesses that come up for that area:",
        names: [
          { name: F.tidewind.name, note: "zoned ducted installs" },
          { name: F.ductwell.name, note: "ducted installs and servicing" },
          { name: F.airloft.name, note: "duct cleaning and servicing" },
        ],
      },
    },
    shiftTitle: "Ask an AI assistant who installs ducted air conditioning, and it names a few businesses.",
    dated: {
      title: "Ducted air conditioning leads ask about NSW discounts to June 2027",
      intro: "Households comparing quotes ask whether an air conditioner discount applies to them. Your site can answer that before they ring someone else.",
      items: [
        { when: "Now to 30 June 2027", text: "In eligible NSW postcodes, a larger air conditioner discount runs until June 2027 or until funding runs out. Installs must be finished by 30 June 2027." },
        { when: "No set end date", text: "Outside those postcodes, the NSW Energy Savings Scheme discount on efficient air conditioners has no closing date as of December 2026." },
        { when: "How it is paid", text: "The discount comes off the installer's quote through an Accredited Certificate Provider. The household signs a nomination form before the install." },
      ],
      sources: [
        { label: "Energy NSW: air conditioner discount", href: "https://www.energy.nsw.gov.au/aircon-discount" },
        { label: "Energy NSW: air conditioner upgrade incentive", href: "https://www.energy.nsw.gov.au/households/grants-rebates/household-energy-saving-upgrades/air-conditioner-upgrade-incentive" },
      ],
      checkedOn: "2026-12-12",
    },
    worked: {
      title: "What one ducted enquiry is worth to you",
      paras: [
        `Take a ducted job of ${formatAud(hvacEx.jobValue)}, where ${hvacEx.quotesAccepted} in ${hvacEx.quotesSent} quotes is accepted. One enquiry is then worth about ${formatAud(hvacPerEnquiry)}. A hot weekend that brings ${hvacEx.hotWeekendEnquiries} enquiries puts about ${formatAud(hvacWeekendTotal)} of quotable work in your inbox before Monday.`,
      ],
      label: WORKED_EXAMPLE_LABEL,
      badge: WORKED_EXAMPLE_BADGE,
      rows: [
        { label: "Average ducted job", value: formatAud(hvacEx.jobValue) },
        { label: "Quotes accepted", value: `${hvacEx.quotesAccepted} in ${hvacEx.quotesSent}` },
        { label: "One enquiry is worth about", value: formatAud(hvacPerEnquiry) },
        { label: `${hvacEx.hotWeekendEnquiries} enquiries on one hot weekend, about`, value: `${formatAud(hvacWeekendTotal)} in all` },
      ],
      shared: { text: "If you buy shared enquiries, the same household may be asking several installers at once. You are then racing the others to the first clear quote. Enquiries from your own site don't have that crowd, as long as the form works on a phone." },
    },
    followUp: {
      eyebrow: "After the enquiry",
      title: "Ducted enquiries come on the hottest days, when your crews are flat out",
      paras: [
        "A text goes back to every call you can't take, from a text-back tool in your name that works with your own number.",
        "Each ducted quote is followed up from your job software, so a big decision does not go quiet. If you also sell solar or batteries, we list past customers who could use them and message only those who said yes to hearing from you.",
      ],
      stepsTitle: "You see each step, by lead source",
      steps: ["Floor plan in", "Measure-up booked", "Quote sent", "Quote accepted"],
      stepsNote: "Each month you see where buyers stall, by lead source, and your cost per job won.",
    },
    faqs: [
      { q: "Should my site mention the NSW air conditioner discount?", a: "Yes, if you install in NSW and the discount applies to your jobs: say so in plain words and give the end date. We write only what you confirm is true for your business." },
      { q: "What do you ask an AI assistant about ducted systems?", a: "New ducted installs, zoned systems, retrofits to older homes, servicing and duct cleaning, each asked for a suburb you cover." },
      { q: "What if enquiries peak when no one can answer?", a: "Then the enquiry path is the first thing to look at. The Scorecard checks whether a household can reach you from a phone in a few taps, and what they see after they send the form. We can't answer your phone, and we don't promise reply times." },
      { q: "Is this different from what my SEO agency does?", a: "Partly. SEO aims at search results. We check what an assistant tells a Castle Hill household about ducted installs, and which dealer lists it leans on." },
      { q: "Do ducted and suburb pages help ordinary search too?", a: "A little. A page for each ducted service and suburb helps ordinary search too. We don't promise a search position." },
      { q: "Can you promise my HVAC business will be recommended?", a: `No. ${HVAC_LIMIT} The Scorecard shows where you stand.` },
      { q: "How long until a change shows?", a: "There is no fixed timeframe. Some fixes show quickly, and directories can take weeks to refresh." },
      { q: "Should I list the brands I install?", a: "Yes, if you install them. It helps a household who asks about a brand. We only use what you tell us is true and never claim a dealer status you don't hold." },
    ],
    related: ["solar-battery"],
    stepsCopy: {
      eyebrow: "From quote check to monthly plan",
      heading: "Hot-day enquiries do not wait. Start free, then agree the work in writing.",
      lead: "The Scorecard costs nothing, and every step after it is your call.",
      showGst: false,
      stepText: {
        call: "Go through the Scorecard together, with your busy-season enquiry path in front of you.",
        fix: "A written work list for the enquiry form, phone number and Google profile, agreed before you pay.",
      },
    },
  },
  {
    slug: "solar-battery",
    name: "Solar & Battery",
    audience: "Solar & Battery installers",
    noun: "Solar & Battery installation business",
    trade: "Solar & Battery installer",
    group: "trades",
    icon: "Lightning",
    path: "/solar-and-battery",
    title: "Solar & Battery Installer Marketing, Australia | GrowVera",
    metaDescription: "Solar installer leads in Australia: a free Enquiry & Visibility Scorecard checks your quote path, Google reviews and AI answers about batteries.",
    h1: "Solar installer leads: the clearest reply often wins",
    photo: { src: "/visuals/solar-battery-home.jpg", alt: "Solar panels on the tiled roof of a brick house, with a home battery on the side wall, late afternoon" },
    answer: {
      q: "What decides which solar installer leads win after the rebate news?",
      a: "Homeowners comparing three battery quotes tend to reply to the installer whose answer is clear and easy to act on from a phone. The free Scorecard checks that path, your Google reviews beside nearby installers, and who an AI assistant names for batteries, so you know which fix comes first.",
    },
    sub: "Built for Australian solar and battery installers. Homeowners now ask several of you for a battery quote, and the clearest reply often wins the call. Your free Scorecard shows what they see: how easy a quote is to request, how your Google reviews compare with nearby installers and, as a bonus, which installers AI assistants name.",
    limit: SOLAR_LIMIT,
    problem: {
      title: "The 2027 rebate has homeowners asking three installers at once",
      paras: [
        "A homeowner reads that the battery discount is changing and asks for quotes. Three replies come back. The one that explains the dates plainly, and is easy to answer on a phone, tends to get the call. The others may get a polite no, or silence.",
        "You do the site visit and build the number, then the job goes to whoever was clearer sooner. A hidden quote button, a thin Google profile or a battery page silent on the dates can send a homeowner to the next name.",
      ],
    },
    checksTitle: "What homeowners check before they call you back on a battery quote",
    checksIntro: "Before they reply to your quote, a homeowner looks you up. The Scorecard walks the same three steps, in the same order.",
    shiftNote: "A search shows installers to compare. An assistant gives a short answer. Nobody can promise yours will be named.",
    shiftAside: "On a list, the homeowner chooses. In an answer, a short pick is made for them, and it can include an installer from further down the page.",
    faqTitle: "Solar & Battery questions, answered first",
    relatedTitle: "If you also install ducted systems",
    closingLine: "It costs nothing and needs no account. Basem reads your Scorecard before it is emailed.",
    checks: [
      { title: "Website enquiry path", text: "Can a homeowner in Penrith tap to call and ask for a battery quote from a phone in a few taps?" },
      { title: "Google reviews next to nearby installers", text: "Your rating and review count side by side with up to three solar installers in Western Sydney." },
      { title: "Bonus: AI assistant answers", text: "We ask an AI assistant who adds batteries to existing solar around Penrith and record who it names." },
    ],
    shift: {
      search: {
        query: "battery installers penrith",
        results: [
          { title: `${F.solmoor.name} | Panels and battery installs`, url: F.solmoor.domain, snippet: "Solar panels and home batteries. Written quotes.", photo: "/visuals/search/rooftop-brick.webp" },
          { title: F.fernlux.name, url: F.fernlux.domain, snippet: "Battery-ready systems and switchboard upgrades.", photo: "/visuals/search/switchboard.webp" },
          { title: `Solar installers near you | ${F.tradeshortlist.name}`, url: F.tradeshortlist.domain, site: F.tradeshortlist.name, snippet: "Installers listed by suburb, licence and reviews.", photo: "/visuals/search/suburb-rooftops.webp" },
          { title: F.gridnook.name, url: F.gridnook.domain, snippet: "Battery retrofits for existing solar." },
        ],
      },
      answer: {
        question: "Who can add a battery to existing solar near Penrith?",
        intro: "A few businesses that come up for battery installs in that area:",
        names: [
          { name: F.solmoor.name, note: "panels and battery installs" },
          { name: F.fernlux.name, note: "switchboard upgrades" },
          { name: F.gridnook.name, note: "battery retrofits" },
        ],
      },
    },
    shiftTitle: "Ask an AI assistant who adds a battery to existing solar, and it names a few installers.",
    dated: {
      title: "The 2027 battery rebate dates behind solar installer leads",
      intro: "Homeowners ask about these dates before they sign. The discount follows the installation date, not the day they sign or pay a deposit.",
      items: [
        { when: "1 January 2027", text: "The federal Cheaper Home Batteries discount drops. The certificate rate per usable kWh falls from 6.8 to 5.7." },
        { when: "1 March 2027", text: "Announced on 11 December 2026, subject to regulations being made: a lower discount on the part of a battery between 14 and 28 kWh." },
        { when: "1 April 2027", text: "Announced on 11 December 2026, subject to regulations being made: only the first 25 kWh of a battery earns the discount, and the rate starts stepping down each quarter." },
      ],
      sources: [
        { label: "Federal Register of Legislation: F2026L00093", href: "https://www.legislation.gov.au/F2026L00093/asmade/2026-02-09/es/original/pdf" },
        { label: "DCCEEW: Cheaper Home Batteries", href: "https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries" },
        { label: "Minister for Climate Change and Energy: media release", href: "https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries" },
      ],
      checkedOn: "2026-12-12",
      link: { href: "/battery-rebate-2027-installers", label: "Battery rebate changes in 2027: what installers need to know" },
    },
    worked: {
      title: "What one battery enquiry is worth to you",
      paras: [
        `Say your average solar and battery job is ${formatAud(solarEx.jobValue)} and you win ${solarEx.quotesAccepted} of every ${solarEx.quotesSent} quotes. That makes one enquiry worth about ${formatAud(solarPerEnquiry)}. One enquiry a week is ${solarEnquiriesAYear} enquiries a year, together worth about ${formatAud(solarYearTotal)} of quotable work.`,
      ],
      label: WORKED_EXAMPLE_LABEL,
      badge: WORKED_EXAMPLE_BADGE,
      rows: [
        { label: "Average solar and battery job", value: formatAud(solarEx.jobValue) },
        { label: "Quotes accepted", value: `${solarEx.quotesAccepted} in ${solarEx.quotesSent}` },
        { label: "One enquiry is worth about", value: formatAud(solarPerEnquiry) },
        { label: `One enquiry a week for ${solarEx.weeksPerYear} weeks, about`, value: `${formatAud(solarYearTotal)} in all` },
      ],
      shared: {
        text: `Bought enquiries change the sum. One marketplace charges installers ${leadPrice.figure} ex GST for a solar lead that is shared with up to three installers, so up to three of you can be chasing the same homeowner.`,
        source: { label: "Published marketplace lead pricing", href: leadPrice.url, date: leadPrice.date, checked: LEAD_PRICE_CHECKED, scope: leadPrice.scope },
      },
    },
    followUp: {
      eyebrow: "After the enquiry",
      title: "Your open battery quotes need an answer before 1 March",
      paras: [
        "The dates above change what a battery quote is worth. Open quotes need a plain update. So do past solar customers who have no battery.",
        "On Pipeline, every open battery quote gets an update you approve first. On Never Miss a Job, we list past customers who could add a battery and message only those who said yes to hearing from you.",
      ],
      stepsTitle: "You see each step, by lead source",
      steps: ["Bill in", "Site visit booked", "Quote sent", "Quote accepted"],
      stepsNote: "Each month you see how many buyers reach each step from each lead source, how long each quote has been open, and your cost per job won.",
    },
    faqs: [
      { q: "How should my site talk about the battery rebate?", a: "Keep to what you can confirm, treat the installation date as the deciding date, and link the official source instead of quoting figures you haven't checked. We draft only what you approve in writing." },
      { q: "Will the rebate changes affect my leads?", a: "We can't say how any one business will be affected. What we can check is whether your site and Google profile answer the questions homeowners are asking about the dates, so a quote request isn't lost to someone who did." },
      { q: "Which questions do you ask an AI assistant about my business?", a: "New solar systems, batteries for existing solar, inverter compatibility and switchboard upgrades, each set in a suburb you cover." },
      { q: "Does this overlap with my SEO agency?", a: "Partly. SEO aims at your pages in a results list. We look at what an assistant tells a Penrith homeowner about battery installs, and which sources it uses." },
      { q: "Do battery pages help ordinary search as well?", a: "A little. Separate pages for battery retrofits and each suburb help ordinary search too. No search position is promised." },
      { q: "Can you promise my Solar & Battery installation business will be recommended?", a: `No. ${SOLAR_LIMIT} You see where you stand and which fix comes first.` },
      { q: "How long before a fix shows up?", a: "There is no fixed timeframe. A website fix can show up quickly, while review sites update more slowly." },
      { q: "Do you write about savings or system payback?", a: "No. We don't write savings, payback or generation claims, and you approve every word in writing before anything is published." },
    ],
    related: ["hvac"],
    stepsCopy: {
      eyebrow: "From rebate questions to monthly plan",
      heading: "Rebate questions need a clear answer. Start free, then agree the work in writing.",
      lead: "The 2027 battery rebate sends homeowners to several installers. Each step after the free Scorecard is optional.",
      showGst: false,
      stepText: {
        call: "Go through the Scorecard together, with the rebate questions your homeowners ask in mind.",
        fix: "A written work list for the quote form, Google profile and battery page, agreed before you pay.",
      },
    },
  },
];

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}

/** The static route for an industry slug, used by every link and the sitemap. */
export function industryPath(slug: string): string {
  const industry = getIndustry(slug);
  if (!industry) throw new Error(`unknown industry ${slug}`);
  return industry.path;
}

export function industriesByGroup(group: IndustryGroup): Industry[] {
  return INDUSTRIES.filter((i) => i.group === group);
}

export function isHealthIndustry(industry: Industry): boolean {
  return HEALTH_SLUGS.includes(industry.slug);
}

/** Page strings from the shared steps section, if the record sets its own copy. */
function stepsCopyStrings(industry: Industry): string[] {
  const s = industry.stepsCopy;
  if (!s) return [];
  return [s.eyebrow ?? "", s.heading, s.lead ?? "", ...(["scorecard", "call", "fix", "monthly"] as const).map((k) => s.stepText?.[k] ?? "")];
}

/** The text that must differ between industry pages (scripts/landing-check.ts uniqueness). */
export function industrySpecificText(industry: Industry): string {
  return [industry.sub, industry.limit, industry.problem.title, ...industry.problem.paras, industry.shiftTitle, industry.worked.title, ...industry.worked.paras, industry.followUp?.title ?? "", ...(industry.followUp?.paras ?? []), ...industry.checks.flatMap((c) => [c.title, c.text]), ...industry.faqs.map((f) => f.a), ...stepsCopyStrings(industry)].join("\n");
}

/** All customer-facing copy in a record, for the claims guard. */
export function industryCopy(industry: Industry): string {
  const { search, answer } = industry.shift;
  return [
    industry.name,
    industry.audience,
    industry.noun,
    industry.title,
    industry.metaDescription,
    industry.h1,
    industry.sub,
    industry.limit,
    industry.problem.title,
    ...industry.problem.paras,
    industry.checksTitle,
    industry.checksIntro,
    industry.shiftNote,
    industry.shiftAside,
    industry.faqTitle,
    industry.relatedTitle,
    industry.closingLine,
    ...stepsCopyStrings(industry),
    industry.answer.q,
    industry.answer.a,
    ...industry.checks.flatMap((c) => [c.title, c.text]),
    search.query,
    ...search.results.flatMap((r) => [r.title, r.url, r.snippet]),
    answer.question,
    answer.intro,
    ...answer.names.flatMap((n) => [n.name, n.note]),
    industry.shiftTitle,
    industry.dated?.title ?? "",
    industry.dated?.intro ?? "",
    ...(industry.dated?.items.flatMap((i) => [i.when, i.text]) ?? []),
    industry.worked.title,
    ...industry.worked.paras,
    industry.worked.label,
    industry.worked.badge,
    ...industry.worked.rows.flatMap((r) => [r.label, r.value]),
    industry.worked.shared.text,
    industry.followUp?.eyebrow ?? "",
    industry.followUp?.title ?? "",
    ...(industry.followUp?.paras ?? []),
    industry.followUp?.stepsTitle ?? "",
    ...(industry.followUp?.steps ?? []),
    industry.followUp?.stepsNote ?? "",
    ...industry.faqs.flatMap((f) => [f.q, f.a]),
    industry.rules?.lead ?? "",
    industry.rules?.detail ?? "",
  ].join("\n");
}
