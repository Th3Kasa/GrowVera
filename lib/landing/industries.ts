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
 *   - Mock data (shift) uses made-up names that start with "Sample" or "Example",
 *     .example URLs and generic directory labels. No real brands.
 *   - 6 to 8 FAQs with answers written for the industry. No promise of being
 *     named, no promised timeframe, no outcome stories, no counts.
 *   - Health pages (HEALTH_SLUGS) also pass lib/clinicRules.ts: no prescription
 *     medicine names or euphemisms, no patient quotes, no before-and-after.
 *   - Regulated industries carry RULES_SENTENCE, which Terms clause 3 makes true
 *     (nothing is published without the client's written approval).
 *   - The industry-specific text of any two pages is less than 0.4 similar
 *     (Jaccard on word 3-shingles).
 *   - Engine names are never used: the pages say "AI assistants".
 */
import type { ChatSample, SearchSample } from "@/lib/samplePreview";

export type IndustryGroup = "trades" | "professional" | "health-beauty";

export const GROUP_LABELS: Record<IndustryGroup, string> = {
  trades: "Trades",
  professional: "Professional services",
  "health-beauty": "Health and beauty",
};

export const GROUP_ORDER: readonly IndustryGroup[] = ["trades"];

/** Phosphor icon names (components/landing/IndustryIcon.tsx maps them). */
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
  | "Sparkle"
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
  faqs: readonly IndustryFaq[];
  rules?: IndustryRules;
  related: readonly string[];
}

/** Terms clause 3: nothing is published without the client's written approval. */
export const RULES_SENTENCE = "Your industry has advertising rules. Nothing is published for your business until you approve it in writing, and we check those rules with you first.";

/** Registered health practitioners: these pages also pass lib/clinicRules.ts. None in scope. */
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
    { q: `What does AI visibility mean for ${article(noun)} ${noun}?`, a: f.means },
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
    title: "HVAC and Ducted Air Conditioning Marketing | GrowVera",
    metaDescription: "Free Enquiry & Visibility Scorecard for HVAC and ducted air conditioning installers in Australia. Checks your enquiry path, Google reviews and AI answers.",
    h1: "Turn more HVAC enquiries into installs",
    photo: { src: "/visuals/hvac-condenser-side-path.jpg", alt: "An air conditioning outdoor unit on a concrete pad beside a brick house, late afternoon" },
    answer: {
      q: "What does marketing for an HVAC installer cover?",
      a: "Marketing for an HVAC or ducted air conditioning installer covers how a homeowner finds you and asks for a quote: a website where an enquiry is easy from a phone, a Google Business Profile with recent reviews, and clear public facts about your systems and suburbs that AI assistants can quote. The free Scorecard checks all three first.",
    },
    sub: "The free Scorecard checks the enquiry path on your website, your Google reviews beside nearby installers, and, as a bonus, what AI assistants say about ducted systems in your suburbs.",
    checks: [
      { title: "Website enquiry path", text: "We check whether a household in Brisbane's south-east can tap to call, send an enquiry and ask for a quote for a ducted system from a phone without hunting for the link." },
      { title: "Google reviews next to nearby installers", text: "We line up your Google rating and review count against up to three HVAC installers near Melbourne's outer east, and note the gap." },
      { title: "Bonus: AI assistant answers", text: "We ask an AI assistant who services ducted units in Brisbane, then note whether your business is named and who is named in its place." },
    ],
    shift: {
      search: {
        query: "zoned ducted air conditioning mernda",
        results: [
          { title: "Sample Ducted Comfort | Zoned ducted installs", url: "sampleducted.example", snippet: "New ducted systems and zoning for two-storey homes." },
          { title: "Example Climate Control", url: "exampleclimate.example", snippet: "Ducted installs and servicing. ARC licensed." },
          { title: "Ducted air conditioning near you | Local trades directory", url: "localtradesdirectory.example", snippet: "Compare installers by suburb, licence and reviews." },
          { title: "Sample Duct Cleaners | Ducted servicing", url: "sampleduct.example", snippet: "Duct cleaning and ducted system servicing." },
        ],
      },
      answer: {
        question: "Who installs zoned ducted air conditioning near Mernda?",
        intro: "Some HVAC businesses that come up for that area:",
        names: [
          { name: "Sample Ducted Comfort", note: "zoned ducted installs" },
          { name: "Example Climate Control", note: "ducted installs and servicing" },
          { name: "Sample Duct Cleaners", note: "duct cleaning and servicing" },
        ],
      },
    },
    faqs: faqs("HVAC businesses", "HVAC business", {
      means: "It's whether AI assistants name your business when someone asks who can install, zone or service a ducted system in their area, and whether the brands, licences and suburbs they mention for you are right.",
      tested: "Questions for the work you want: new ducted installs, zoned systems, retrofits to older homes, servicing and duct cleaning. Each is set in a suburb you cover.",
      agency: "Partly. SEO aims at your pages in a results list. We look at what an assistant says when a Brisbane household asks about a ducted install, and which dealer lists or directories that answer leans on.",
      seo: "A little. A page for each ducted service and suburb you cover helps ordinary search too. We don't promise any search position.",
      promise: "No. Assistants change their answers from one run to the next, so nobody can promise a named place. The Scorecard shows where your business stands and what to look at first.",
      timing: "No fixed timeframe is promised. A listing fix can be made today, while a directory may take longer to refresh. We can repeat the same questions later so you can compare.",
      extra: [
        { q: "Should I list the brands I install?", a: "If you install or service particular brands, saying so plainly helps a customer who asks about them. We check whether your brand and system details are clear and consistent, using only what you tell us is true, and we never claim a dealer status you don't hold." },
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
    h1: "Turn more Solar & Battery leads into installs",
    photo: { src: "/visuals/solar-battery-home.jpg", alt: "Solar panels on the tiled roof of a brick house, with a home battery on the side wall, late afternoon" },
    answer: {
      q: "What does marketing for a Solar & Battery installer cover?",
      a: "Marketing for a Solar & Battery installer covers how a homeowner finds you and asks for a quote: a website where a quote request is easy from a phone, a Google Business Profile with recent reviews, and clear public facts about your batteries and service areas that AI assistants can quote. The free Scorecard checks all three first.",
    },
    sub: "The free Scorecard checks your enquiry path, your Google reviews beside nearby installers, and, as a bonus, whether AI assistants name your business for Solar & Battery questions.",
    checks: [
      { title: "Website enquiry path", text: "We check whether a homeowner in Penrith or Parramatta can tap to call, send an enquiry and ask for a battery quote from a phone in a few taps." },
      { title: "Google reviews next to nearby installers", text: "On a Google map, the rating and review count of up to three nearby solar installers in Western Sydney sit side by side. We record where your numbers fall." },
      { title: "Bonus: AI assistant answers", text: "An AI assistant is asked who adds batteries to existing solar in Parramatta. We record whether your name appears, and which businesses it names in its place." },
    ],
    shift: {
      search: {
        query: "battery installers kellyville",
        results: [
          { title: "Sample Solar Co | Panels and battery installs", url: "samplesolar.example", snippet: "Solar panels and home batteries. Written quotes." },
          { title: "Example Power Systems", url: "examplepower.example", snippet: "Battery-ready systems and switchboard upgrades." },
          { title: "Solar installers near you | Local energy directory", url: "localenergydirectory.example", snippet: "Installers listed by suburb, licence and reviews." },
          { title: "Sample Battery Works", url: "samplebattery.example", snippet: "Battery retrofits for existing solar." },
        ],
      },
      answer: {
        question: "Who can add a battery to existing solar in Kellyville?",
        intro: "A few businesses that come up for battery installs in that area:",
        names: [
          { name: "Sample Solar Co", note: "panels and battery installs" },
          { name: "Example Power Systems", note: "switchboard upgrades" },
          { name: "Sample Battery Works", note: "battery retrofits" },
        ],
      },
    },
    faqs: faqs("Solar & Battery installers", "Solar & Battery installation business", {
      means: "It's whether AI assistants name your business when someone asks who can install solar panels or a home battery in their area, and whether the systems, licences and suburbs they mention for you are right.",
      tested: "Questions for the work you want: new solar systems, batteries added to existing solar, inverter compatibility, switchboard upgrades and quotes. Each is set in a suburb you cover.",
      agency: "Partly. SEO aims at your pages in a results list. We look at what an assistant says when a Penrith homeowner asks about a battery install, and which sources that answer leans on.",
      seo: "A little. Separate pages for battery retrofits and each suburb you cover help ordinary search too. We don't promise any search position.",
      promise: "No. Battery and solar questions get different answers on different days, so nobody can promise a place. The Scorecard shows where you stand and which fix to look at first.",
      timing: "No fixed timeframe is promised. A website fix can be made straight away, while a review site or directory may take longer to update. We can repeat the same questions later so you can compare.",
      extra: [
        { q: "Do you write about savings or system payback?", a: "No. We don't write savings, payback or generation claims. Every piece of wording goes to you for written approval before anything is published, so you can check each figure against your own quote." },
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
  return [industry.sub, ...industry.checks.flatMap((c) => [c.title, c.text]), ...industry.faqs.map((f) => f.a)].join("\n");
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
    ...industry.faqs.flatMap((f) => [f.q, f.a]),
    industry.rules?.lead ?? "",
    industry.rules?.detail ?? "",
  ].join("\n");
}
