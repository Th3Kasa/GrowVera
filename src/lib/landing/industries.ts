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
  sub: string;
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
  faqs: readonly IndustryFaq[];
  rules?: IndustryRules;
  related: readonly string[];
}

/** Terms clause 3: nothing is published without the client's written approval. */
export const RULES_SENTENCE = "Your industry has advertising rules. Nothing is published for your business until you approve it in writing, and we check those rules with you first.";

/** Registered health practitioners: these pages also pass src/lib/clinicRules.ts. None in scope. */
export const HEALTH_SLUGS: readonly string[] = [];

/** Industries with a rules block (financial, credit, legal, health, veterinary). None in scope. */
export const REGULATED_SLUGS: readonly string[] = [];

function article(word: string): string {
  return /^(?:[aeiou]|hvac\b)/i.test(word) ? "an" : "a";
}

interface FaqParts {
  means: string;
  tested: string;
  agency: string;
  seo: string;
  promise: string;
  timing: string;
  extra: readonly IndustryFaq[];
}

/** The standard questions, with answers written for each industry, then the industry's own. */
function faqs(audience: string, noun: string, f: FaqParts): IndustryFaq[] {
  return [
    { q: `What do AI answers mean for ${article(noun)} ${noun}?`, a: f.means },
    { q: `Which questions do you test for ${audience}?`, a: f.tested },
    { q: "Is this different to what my SEO agency does?", a: f.agency },
    { q: "Will it help my SEO too?", a: f.seo },
    { q: `Can you promise my ${noun} will be recommended?`, a: f.promise },
    { q: "How long does it take to see a change?", a: f.timing },
    ...f.extra,
  ];
}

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
    title: "HVAC & Ducted Air-Con Installer Marketing | GrowVera",
    metaDescription: "Free Enquiry & Visibility Scorecard for HVAC and ducted air-con installers in Australia. Checks your enquiry path, Google reviews and AI answers.",
    h1: "Ducted air-con enquiries going cold before you quote?",
    photo: { src: "/visuals/hvac-condenser-side-path.jpg", alt: "An air conditioning outdoor unit on a concrete pad beside a brick house, late afternoon" },
    answer: {
      q: "What does marketing for an HVAC installer cover?",
      a: "Marketing for an HVAC or ducted air conditioning installer covers how a homeowner finds you and asks for a quote: a website where an enquiry is easy from a phone, a Google Business Profile with recent reviews, and clear public facts about your systems and suburbs that AI assistants can quote. The free Scorecard checks all three first.",
    },
    sub: "GrowVera is a Sydney-based service for Australian HVAC and ducted air conditioning installers. Before a household books a measure and quote, they look you up. The free Scorecard shows what they find: your enquiry form on a phone, your Google reviews against nearby HVAC businesses, and what AI assistants say about ducted air conditioning. Then you know what to fix first.",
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
      title: "NSW air conditioner discounts to June 2027",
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
    faqs: faqs("HVAC businesses", "HVAC business", {
      means: "Whether AI assistants name you when someone asks who can install or service a ducted system nearby, and whether the brands and suburbs they give for you are right.",
      tested: "New ducted installs, zoned systems, retrofits to older homes, servicing and duct cleaning, each asked for a suburb you cover.",
      agency: "Partly. SEO aims at search results. We check what an assistant tells a Castle Hill household about ducted installs, and which dealer lists it leans on.",
      seo: "A little. A page for each ducted service and suburb helps ordinary search too. We don't promise a search position.",
      promise: "No. Assistants change their answers from one run to the next, so nobody can promise a place. The Scorecard shows where you stand.",
      timing: "There is no fixed timeframe. Some fixes show quickly, and directories can take weeks to refresh.",
      extra: [
        { q: "Should I list the brands I install?", a: "Yes, if you install them. It helps a household who asks about a brand. We only use what you tell us is true and never claim a dealer status you don't hold." },
        { q: "Should my site mention the NSW air-con discount?", a: "If you install in NSW and use an Accredited Certificate Provider, yes, in plain words with the end date. We only write what you confirm is true for your business." },
      ],
    }),
    related: ["solar-battery"],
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
    title: "Solar & Battery Installer Marketing in Australia | GrowVera",
    metaDescription: "Free Enquiry & Visibility Scorecard for Solar & Battery installers in Australia. Checks your enquiry path, Google reviews and AI assistant answers.",
    h1: "Solar & Battery leads going cold before you quote?",
    photo: { src: "/visuals/solar-battery-home.jpg", alt: "Solar panels on the tiled roof of a brick house, with a home battery on the side wall, late afternoon" },
    answer: {
      q: "What does marketing for a Solar & Battery installer cover?",
      a: "Marketing for a Solar & Battery installer covers how a homeowner finds you and asks for a quote: a website where a quote request is easy from a phone, a Google Business Profile with recent reviews, and clear public facts about your batteries and service areas that AI assistants can quote. The free Scorecard checks all three first.",
    },
    sub: "GrowVera is a Sydney-based service for Australian Solar & Battery installers. Homeowners compare installers before they reply to a quote. The free Scorecard shows what they see: your quote path on a phone, your Google reviews beside nearby solar installers, and whether AI assistants name you for batteries. You get the first fixes to make.",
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
      title: "Battery rebate changes in 2027",
      intro: "Homeowners ask about these dates before they sign. The discount is set by the installation date, not the day the customer signs or pays a deposit.",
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
    faqs: faqs("Solar & Battery installers", "Solar & Battery installation business", {
      means: "Whether AI assistants name you when someone asks who installs solar panels or a home battery nearby, and whether what they say about you is right.",
      tested: "New solar systems, batteries for existing solar, inverter compatibility and switchboard upgrades, each set in a suburb you cover.",
      agency: "Partly. SEO aims at your pages in a results list. We look at what an assistant tells a Penrith homeowner about battery installs, and which sources it uses.",
      seo: "A little. Separate pages for battery retrofits and each suburb help ordinary search too. No search position is promised.",
      promise: "No. Battery questions get different answers on different days, so nobody can honestly promise a place. You see where you stand and which fix comes first.",
      timing: "There is no fixed timeframe. A website fix can show up quickly, while review sites update more slowly.",
      extra: [
        { q: "Do you write about savings or system payback?", a: "No. We don't write savings, payback or generation claims, and you approve every word in writing before anything is published." },
        { q: "Will the 2027 battery rebate changes affect my leads?", a: "We can't say how any one business will be affected. What we can check is whether your site and Google profile answer the questions homeowners are asking about the dates, so a quote request isn't lost to someone who did." },
      ],
    }),
    related: ["hvac"],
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

/** The text that must differ between industry pages (scripts/landing-check.ts uniqueness). */
export function industrySpecificText(industry: Industry): string {
  return [industry.sub, industry.shiftTitle, ...industry.checks.flatMap((c) => [c.title, c.text]), ...industry.faqs.map((f) => f.a)].join("\n");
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
    ...industry.faqs.flatMap((f) => [f.q, f.a]),
    industry.rules?.lead ?? "",
    industry.rules?.detail ?? "",
  ].join("\n");
}
