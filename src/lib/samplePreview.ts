/**
 * Made-up data for the mock visuals (src/components/visuals/*). One file, so every
 * fictional name and number is in one place.
 *
 * Nothing here is a result, a client, a recorded AI answer or a real business.
 * Every business name and domain comes from FICTIONAL_BUSINESSES, a list of
 * coined names checked on checkedOn: no matching active name in ABN Lookup and
 * no exact match in a web search. The bare-word .com.au forms were also checked
 * as unregistered in the .au RDAP service. Domains use the reserved .example TLD
 * (RFC 2606 / RFC 6761), which can never be registered, so a domain can never
 * point at a real business. A clean check only covers that day.
 * scripts/pricing-check.ts and scripts/landing-check.ts fail if a mock uses a
 * name or URL that is not on this list.
 *
 * Every mock that uses this data shows SAMPLE_CAPTION once, below the card. No
 * engine is named and no outcome is described: the "fixes" are neutral sample
 * actions, with no claim about what they changed.
 *
 * The Scorecard sample follows the free Scorecard's own shape: 5 AI questions
 * and three sections in a fixed order.
 */

export const SAMPLE_CAPTION = "Illustrative example using fictional businesses.";

export interface FictionalBusiness {
  name: string;
  /** Shown as the result URL. Uses the reserved .example TLD (RFC 2606 / RFC 6761), so it can never be registered and never points at a real business. */
  domain: string;
  /** ISO date of the ABN Lookup and web search checks (and the .com.au RDAP check). */
  checkedOn: string;
}

/** The only names and domains a mock may show. Add to it only after running the same three checks. */
export const FICTIONAL_BUSINESSES = {
  corawatt: { name: "Corawatt Solar", domain: "corawattsolar.example", checkedOn: "2026-12-10" },
  ambergrid: { name: "Ambergrid Solar", domain: "ambergridsolar.example", checkedOn: "2026-12-10" },
  fernlux: { name: "Fernlux Solar", domain: "fernluxsolar.example", checkedOn: "2026-12-10" },
  solmoor: { name: "Solmoor Energy", domain: "solmoorenergy.example", checkedOn: "2026-12-10" },
  gridnook: { name: "Gridnook Batteries", domain: "gridnookbatteries.example", checkedOn: "2026-12-10" },
  airvane: { name: "Airvane Climate", domain: "airvaneclimate.example", checkedOn: "2026-12-10" },
  tidewind: { name: "Tidewind Air", domain: "tidewindair.example", checkedOn: "2026-12-10" },
  ductwell: { name: "Ductwell Air", domain: "ductwellair.example", checkedOn: "2026-12-10" },
  airloft: { name: "Airloft Comfort", domain: "airloftcomfort.example", checkedOn: "2026-12-10" },
  tradeshortlist: { name: "Tradeshortlist", domain: "tradeshortlist.example", checkedOn: "2026-12-10" },
} as const satisfies Record<string, FictionalBusiness>;

const F = FICTIONAL_BUSINESSES;

/** Solar & Battery and HVAC installers, all fictional. */
export const SAMPLE_BUSINESSES = {
  solar: F.corawatt.name,
  solar2: F.ambergrid.name,
  solar3: F.fernlux.name,
  hvac: F.airvane.name,
  hvac2: F.tidewind.name,
  hvac3: F.ductwell.name,
} as const;

export interface ChatSample {
  question: string;
  intro: string;
  names: { name: string; note: string }[];
}

/**
 * An AI-assistant style answer, for the bonus AI check. The solar answer sits beside the
 * sample Scorecard on the home page, so it names the Scorecard's business (the 1 of 5) and
 * the two businesses its "named instead" lists, and no one else.
 */
export const CHAT_SAMPLES: Record<"solar" | "hvac", ChatSample> = {
  solar: {
    question: "Who installs home batteries near Penrith?",
    intro: "Here are a few local installers homeowners commonly consider around Penrith:",
    names: [
      { name: SAMPLE_BUSINESSES.solar2, note: "solar and battery installs for homes" },
      { name: SAMPLE_BUSINESSES.solar3, note: "batteries added to existing solar" },
      { name: SAMPLE_BUSINESSES.solar, note: "solar, batteries and EV chargers" },
    ],
  },
  hvac: {
    question: "Who installs ducted air conditioning in Blacktown?",
    intro: "Some local businesses that come up for ducted air:",
    names: [
      { name: SAMPLE_BUSINESSES.hvac2, note: "ducted installs and zoning" },
      { name: SAMPLE_BUSINESSES.hvac3, note: "split and ducted systems" },
      { name: F.airloft.name, note: "servicing and repairs" },
    ],
  },
};

export interface SearchSampleResult {
  title: string;
  url: string;
  snippet: string;
  /** The site's name, shown before the URL. Defaults to the title before its first " | ". */
  site?: string;
  /** Shown as a star line when present. */
  rating?: { score: number; count: number };
  /** A small square photo (public/visuals/search/*.webp, MUAPI-generated, no people or brand marks). */
  photo?: string;
}

export interface SearchSample {
  query: string;
  results: SearchSampleResult[];
}

/** A generic list of search results (no search engine's branding). The mock shows the first three. */
export const SEARCH_SAMPLE: SearchSample = {
  query: "solar battery installer near me",
  results: [
    {
      title: `${F.corawatt.name} | Solar & Battery installs`,
      url: F.corawatt.domain,
      snippet: "Solar & Battery installs. Quotes online.",
      rating: { score: 4.6, count: 41 },
      photo: "/visuals/search/rooftop-colorbond.webp",
    },
    {
      title: F.ambergrid.name,
      url: F.ambergrid.domain,
      snippet: "Solar, batteries and switchboards.",
      rating: { score: 4.8, count: 212 },
      photo: "/visuals/search/battery-garage.webp",
    },
    {
      title: `Compare 3 solar installers | ${F.tradeshortlist.name}`,
      url: F.tradeshortlist.domain,
      site: F.tradeshortlist.name,
      snippet: "Three quotes from local installers.",
      photo: "/visuals/search/suburb-rooftops.webp",
    },
    {
      title: F.fernlux.name,
      url: F.fernlux.domain,
      snippet: "Battery add-ons for existing solar. Book a site visit.",
      rating: { score: 4.7, count: 158 },
    },
  ],
};

export type ScorecardStatus = "ok" | "fix" | "missing";

/**
 * A made-up Scorecard, in the order the real one uses: the website's enquiry
 * path, the Google profile next to nearby installers, then the bonus AI check.
 * scripts/pricing-check.ts asserts every name reads as made up.
 */
export interface ScorecardSampleData {
  business: string;
  enquiry: { label: string; status: ScorecardStatus; note: string }[];
  google: { name: string; rating: number; reviews: number; isSubject?: boolean }[];
  ai: { questions: number; named: number; namedInstead: string[] };
  /** Neutral sample actions. No result is claimed for any of them. */
  fixes: string[];
}

export const SCORECARD_SAMPLE: ScorecardSampleData = {
  business: SAMPLE_BUSINESSES.solar,
  enquiry: [
    { label: "Tap-to-call phone number", status: "missing", note: "Shown as plain text" },
    { label: "Enquiry form", status: "ok", note: "On the contact page" },
    { label: "Quote button", status: "fix", note: "Three screens down on a phone" },
  ],
  google: [
    { name: SAMPLE_BUSINESSES.solar2, rating: 4.8, reviews: 212 },
    { name: SAMPLE_BUSINESSES.solar3, rating: 4.7, reviews: 158 },
    { name: SAMPLE_BUSINESSES.solar, rating: 4.6, reviews: 41, isSubject: true },
  ],
  ai: { questions: 5, named: 1, namedInstead: [SAMPLE_BUSINESSES.solar2, SAMPLE_BUSINESSES.solar3] },
  fixes: [
    "Make the phone number tap-to-call",
    "Put a quote button at the top on phones",
    "Ask recent customers for a Google review",
  ],
};
