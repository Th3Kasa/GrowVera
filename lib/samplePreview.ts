/**
 * Made-up data for the mock visuals (components/visuals/*). One file, so every
 * fictional name and number is in one place.
 *
 * Nothing here is a result, a client, a recorded AI answer or a real business.
 * Every name starts with "Sample" or "Example" so it reads as fictional. Every
 * mock that uses this data shows SAMPLE_CAPTION once, below the card. No engine
 * is named and no outcome is described: the "fixes" are neutral sample actions,
 * with no claim about what they changed.
 *
 * The Scorecard sample follows the free Scorecard's own shape: 5 AI questions
 * and three sections in a fixed order.
 */

export const SAMPLE_CAPTION = "Illustrative example using fictional businesses.";

/** Solar & Battery and HVAC installers, all fictional. */
export const SAMPLE_BUSINESSES = {
  solar: "Sample Solar & Battery Co",
  solar2: "Example Sun Electrical",
  solar3: "Sample Rooftop Energy",
  hvac: "Example Air & Climate",
  hvac2: "Sample Ducted Air",
  hvac3: "Example Cooling Co",
} as const;

export interface ChatSample {
  question: string;
  intro: string;
  names: { name: string; note: string }[];
}

/** An AI-assistant style answer, for the bonus AI check. */
export const CHAT_SAMPLES: Record<"solar" | "hvac", ChatSample> = {
  solar: {
    question: "Who installs home batteries near Penrith?",
    intro: "Here are a few local installers homeowners commonly consider around Penrith:",
    names: [
      { name: SAMPLE_BUSINESSES.solar2, note: "solar and battery installs for homes" },
      { name: SAMPLE_BUSINESSES.solar3, note: "batteries added to existing solar" },
      { name: "Sample Home Power", note: "solar, batteries and EV chargers" },
    ],
  },
  hvac: {
    question: "Who installs ducted air conditioning in Blacktown?",
    intro: "Some local businesses that come up for ducted air:",
    names: [
      { name: SAMPLE_BUSINESSES.hvac2, note: "ducted installs and zoning" },
      { name: SAMPLE_BUSINESSES.hvac3, note: "split and ducted systems" },
      { name: "Sample Climate Services", note: "servicing and repairs" },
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
      title: "Sample Solar & Battery Co | Solar and batteries",
      url: "samplesolar.example",
      snippet: "Home solar and battery installs. Request a quote online.",
      site: SAMPLE_BUSINESSES.solar,
      rating: { score: 4.6, count: 41 },
    },
    {
      title: "Example Sun Electrical",
      url: "examplesun.example",
      snippet: "Family electrical business. Solar, batteries and switchboards.",
      rating: { score: 4.8, count: 212 },
    },
    {
      title: "Compare 3 solar installers: Sample Quotes Directory",
      url: "samplequotes.example",
      snippet: "Get up to three quotes from local installers.",
    },
    {
      title: "Sample Rooftop Energy",
      url: "samplerooftop.example",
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
    { label: "Tap-to-call link on the home page", status: "missing", note: "The phone number is shown as text only" },
    { label: "Enquiry form", status: "ok", note: "Found on the contact page" },
    { label: "A clear way to ask for a quote", status: "fix", note: "The quote link sits below three screens of text on mobile" },
    { label: "Business details in structured data", status: "missing", note: "No LocalBusiness markup found" },
  ],
  google: [
    { name: SAMPLE_BUSINESSES.solar2, rating: 4.8, reviews: 212 },
    { name: SAMPLE_BUSINESSES.solar3, rating: 4.7, reviews: 158 },
    { name: SAMPLE_BUSINESSES.solar, rating: 4.6, reviews: 41, isSubject: true },
    { name: "Sample Home Power", rating: 4.9, reviews: 96 },
  ],
  ai: { questions: 5, named: 1, namedInstead: [SAMPLE_BUSINESSES.solar2, SAMPLE_BUSINESSES.solar3] },
  fixes: [
    "Make the phone number a tap-to-call link",
    "Put a 'Get a quote' button at the top of the home page on mobile",
    "Ask recent customers for a Google review",
    "Add LocalBusiness structured data with your service area",
  ],
};
