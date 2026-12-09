/**
 * Industry landing pages (/ai-visibility/for/{slug}), one record per industry.
 * Scope: two pages, ducted air conditioning (hvac) and solar and battery (solar-battery).
 * Earlier 20-industry spec: growvera-kit/docs/seo/industry-keywords.md (19 Nov 2026).
 *
 * Rules for this file (checked by scripts/landing-check.ts, run from npm run seo:check):
 *   - Title ≤ 60 characters (warn above 60, fail above 70); meta description ≤ 160
 *     and names the industry, the free check and "improve your chances".
 *   - Exactly 5 customer prompts, each a conversational question set in a real
 *     Australian suburb. Written fresh for GrowVera, not copied from anyone.
 *   - "What we check" lists only what a GrowVera audit really looks at: whether the
 *     business is named for these questions, who is named instead, which sources
 *     the answers cite, whether licence or registration and service and suburb
 *     details are clear, the review profile, and the directories the industry's
 *     customers use. No claim about what AI assistants "do".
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
  /** "What customers ask AI about {topic}". */
  topic: string;
  /** Handed to the free-check form's Trade field, e.g. "Plumber". */
  trade: string;
  group: IndustryGroup;
  icon: IndustryIconName;
  title: string;
  metaDescription: string;
  /** Rotating H1 words. The first is the static text without JavaScript. */
  h1Words: readonly string[];
  sub: string;
  prompts: readonly string[];
  checks: readonly IndustryCheck[];
  /** "The shift": made-up search results and a made-up AI-style answer for this industry. */
  shift: { search: SearchSample; answer: ChatSample };
  faqs: readonly IndustryFaq[];
  rules?: IndustryRules;
  related: readonly string[];
}

export const INDUSTRIES_PATH = "/ai-visibility/industries";
export const industryPath = (slug: string) => `/ai-visibility/for/${slug}`;

/** Terms clause 3: nothing is published without the client's written approval. */
export const RULES_SENTENCE = "Your industry has advertising rules. Nothing is published for your business until you approve it in writing, and we check those rules with you first.";

/** Registered health practitioners: these pages also pass lib/clinicRules.ts. None in scope. */
export const HEALTH_SLUGS: readonly string[] = [];

/** Industries with a rules block (financial, credit, legal, health, veterinary). None in scope. */
export const REGULATED_SLUGS: readonly string[] = [];

const H1_WORDS = ["AI assistants", "AI search tools", "AI answers"] as const;

function article(word: string): string {
  return /^[aeiou]/i.test(word) ? "an" : "a";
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
    name: "Ducted air conditioning",
    audience: "ducted air conditioning businesses",
    noun: "ducted air conditioning business",
    topic: "ducted air conditioning",
    trade: "Air conditioning (HVAC)",
    group: "trades",
    icon: "Snowflake",
    title: "AI Visibility for Ducted Air Conditioning | GrowVera",
    metaDescription: "Free AI visibility check for ducted air conditioning businesses in Australia. See if AI assistants name you, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a household asks an AI assistant who can install or zone a ducted system, is your business in the answer? The free Scorecard's bonus section records whether you are named and who is named instead.",
    prompts: [
      "We're building a two-storey home in Mernda and want zoned ducted air con. Which installers do that kind of job?",
      "Our ducted system in Morningside hasn't been serviced in years and smells musty. Who services and cleans ducted units?",
      "Can a ducted system go into an older brick home in Ryde without pulling the ceilings apart? Who does that kind of retrofit?",
      "Which ducted air con installer around Rouse Hill would tell us honestly which zones a west-facing living room needs?",
      "Our ducted unit in Mandurah is blowing warm air on a hot day. Who can check the fault and tell us whether it needs a repair or a new system?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions households ask about new ducted installs, zoning, servicing and duct cleaning in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your refrigerant handling licence (ARC) and your electrical or trade licence details are easy to find on your website and listings, where you have given them to us." },
      { title: "Systems and zones are clear", text: "We check whether the ducted systems you install and service, the brands you work with, the zoning you offer and the suburbs you cover are spelt out and match across your site and listings." },
      { title: "Who is named instead", text: "Where other installers are named, we note who they are and which directories or review sites the answers rely on." },
    ],
    shift: {
      search: {
        query: "zoned ducted air conditioning mernda",
        results: [
          { title: "Sample Ducted Comfort | Zoned ducted installs", url: "sampleducted.example", snippet: "New ducted systems and zoning for two-storey homes." },
          { title: "Example Climate Control", url: "exampleclimate.example", snippet: "Ducted installs and servicing. ARC licensed." },
          { title: "Ducted air conditioning near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare installers by suburb, licence and reviews." },
          { title: "Sample Duct Cleaners | Ducted servicing", url: "sampleduct.example", snippet: "Duct cleaning and ducted system servicing." },
        ],
      },
      answer: {
        question: "Who installs zoned ducted air conditioning near Mernda?",
        intro: "Some ducted air conditioning businesses that come up for that area:",
        names: [
          { name: "Sample Ducted Comfort", note: "zoned ducted installs" },
          { name: "Example Climate Control", note: "ducted installs and servicing" },
          { name: "Sample Duct Cleaners", note: "duct cleaning and servicing" },
        ],
      },
    },
    faqs: faqs("ducted air conditioning businesses", "ducted air conditioning business", {
      means: "It's whether AI assistants name your business when someone asks who can install, zone or service a ducted system in their area, and whether the brands, licences and suburbs they mention for you are right.",
      tested: "Questions for the work you want: new ducted installs, zoned systems, retrofits to older homes, servicing and duct cleaning. Each is set in a suburb you cover.",
      agency: "In focus, yes. SEO targets your place in search results. We look at the answers assistants write, which installers they name, and the sources those answers cite, such as directories, review sites and brand dealer lists.",
      seo: "Some of it. Pages for each ducted service and suburb, and listings that match your site, help ordinary search too. We don't promise any search position.",
      promise: "No. We cannot guarantee any assistant will name your business, since answers change from one run to the next. We show where you stand and which fixes may improve your chances of being recommended.",
      timing: "There's no promised timeframe. Some changes are yours to make straight away; others wait on directories and assistants refreshing. We repeat the same questions later so you can compare.",
      extra: [
        { q: "Should I list the brands I install?", a: "If you install or service particular brands, saying so plainly helps a customer who asks about them. We check whether your brand and system details are clear and consistent, using only what you tell us is true, and we never claim a dealer status you don't hold." },
      ],
    }),
    related: ["solar-battery"],
  },
  {
    slug: "solar-battery",
    name: "Solar and battery",
    audience: "solar and battery installers",
    noun: "solar and battery installation business",
    topic: "solar and battery systems",
    trade: "Solar and battery installer",
    group: "trades",
    icon: "Lightning",
    title: "AI Visibility for Solar and Battery | GrowVera",
    metaDescription: "Free AI visibility check for solar and battery installers in Australia. See if AI assistants name your business, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner asks an AI assistant who can put panels or a home battery on their roof, is your business in the answer? The free Scorecard's bonus section records whether you are named and who is named instead.",
    prompts: [
      "We want solar panels on a north-facing roof in Hillarys. Which installers can show the system size and what it should produce before we sign?",
      "We're adding a battery to our existing solar in Kellyville. Who can check our inverter is compatible first?",
      "Which solar installer around Shepparton does battery-ready systems and can handle a switchboard upgrade?",
      "We live in a townhouse in Joondalup and need rooftop solar. Who installs on shared roofs and handles the strata paperwork?",
      "We have a home battery quote from Geelong and want a second opinion. Which local installers give a written breakdown of the equipment and labour?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions homeowners ask about new solar, batteries added to existing systems, inverter compatibility and switchboard work in your area, and record whether your business is named." },
      { title: "Licence and accreditation", text: "We check whether your electrical licence details and any installer accreditation you hold are easy to find on your website and listings, where you have given them to us." },
      { title: "Products and sizes are clear", text: "We check whether the panel and battery brands you install, the system sizes you offer and the suburbs you cover are spelt out and match across your site and listings." },
      { title: "Who is named instead", text: "Where other installers are named, we note who they are and which directories or review sites the answers rely on." },
    ],
    shift: {
      search: {
        query: "battery installers kellyville",
        results: [
          { title: "Sample Solar Co | Panels and battery installs", url: "samplesolar.example", snippet: "Solar panels and home batteries. Written quotes." },
          { title: "Example Power Systems", url: "examplepower.example", snippet: "Battery-ready systems and switchboard upgrades." },
          { title: "Solar installers near you — Local energy directory", url: "localenergydirectory.example", snippet: "Installers listed by suburb, licence and reviews." },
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
    faqs: faqs("solar and battery installers", "solar and battery installation business", {
      means: "It's whether AI assistants name your business when someone asks who can install solar panels or a home battery in their area, and whether the systems, licences and suburbs they mention for you are right.",
      tested: "Questions for the work you want: new solar systems, batteries added to existing solar, inverter compatibility, switchboard upgrades and quotes. Each is set in a suburb you cover.",
      agency: "In focus, yes. SEO targets your place in search results. We look at the answers assistants write, which installers they name, and the sources those answers cite, such as directories, review sites and installer lists.",
      seo: "Some of it. Pages for each system type and suburb, and listings that match your site, help ordinary search too. We don't promise any search position.",
      promise: "No. We cannot guarantee any assistant will name your business, since answers change from one run to the next. We show where you stand and which fixes may improve your chances of being recommended.",
      timing: "There's no promised timeframe. Some changes are yours to make straight away; others wait on directories and assistants refreshing. We repeat the same questions later so you can compare.",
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

export function industriesByGroup(group: IndustryGroup): Industry[] {
  return INDUSTRIES.filter((i) => i.group === group);
}

export function isHealthIndustry(industry: Industry): boolean {
  return HEALTH_SLUGS.includes(industry.slug);
}

/** The text that must differ between industry pages (scripts/landing-check.ts uniqueness). */
export function industrySpecificText(industry: Industry): string {
  return [industry.sub, ...industry.prompts, ...industry.checks.flatMap((c) => [c.title, c.text]), ...industry.faqs.map((f) => f.a)].join("\n");
}

/** All customer-facing copy in a record, for the claims guard. */
export function industryCopy(industry: Industry): string {
  const { search, answer } = industry.shift;
  return [
    industry.name,
    industry.audience,
    industry.noun,
    industry.topic,
    industry.title,
    industry.metaDescription,
    ...industry.h1Words,
    industry.sub,
    ...industry.prompts,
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
