/**
 * Industry landing pages (/ai-visibility/for/{slug}), one record per industry.
 * Spec: growvera-kit/docs/seo/industry-keywords.md (19 Nov 2026).
 *
 * Rules for this file (checked by scripts/landing-check.ts, run from npm run seo:check):
 *   - Title ≤ 60 characters (warn above 60, fail above 70); meta description ≤ 160
 *     and names the industry, the free check and "improve your chances".
 *   - Exactly 5 customer prompts, each a conversational question set in a real
 *     Australian suburb. Written fresh for GrowVera, not copied from anyone.
 *   - "What we check" lists only what a GrowVera check really looks at: whether the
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

export const GROUP_ORDER: readonly IndustryGroup[] = ["trades", "professional", "health-beauty"];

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

/** Registered health practitioners: these pages also pass lib/clinicRules.ts. */
export const HEALTH_SLUGS: readonly string[] = ["dentists", "physiotherapists", "chiropractors", "med-spas"];

/** Industries with a rules block (financial, credit, legal, health, veterinary). */
export const REGULATED_SLUGS: readonly string[] = ["financial-advisers", "mortgage-brokers", "law-firms", "dentists", "physiotherapists", "chiropractors", "med-spas", "vets"];

const H1_WORDS = ["AI assistants", "AI search tools", "AI answers"] as const;

const AHPRA_DETAIL = "Registered health practitioners advertise under the Health Practitioner Regulation National Law and Ahpra's advertising guidelines. We don't write claims about treatment results, and we don't quote patients. This is a starting point, not legal advice.";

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
    slug: "accountants",
    name: "Accountants",
    audience: "accountants",
    noun: "accounting firm",
    topic: "tax and accounting",
    trade: "Accountant",
    group: "professional",
    icon: "Calculator",
    title: "AI Visibility for Accountants | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian accountants and tax agents. See whether AI assistants name your firm, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for help with tax, BAS or a first return as a sole trader, is your firm in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "I've just gone out on my own as a sole trader in Parramatta. Which accountant can help me set up and do my first tax return?",
      "I own two rental units in Chermside and my records are a mess. Is there an accountant nearby who specialises in property investors?",
      "My café in Fitzroy is growing and I'm drowning in BAS paperwork. Who could take over the bookkeeping and lodgements?",
      "I work Monday to Friday. Is there a tax agent around Penrith who sees clients on a Saturday morning?",
      "I'm a tiler in Joondalup and my current accountant never calls back. Who do local tradies use for their quarterly BAS?",
    ],
    checks: [
      { title: "Named for the questions owners ask", text: "We ask the questions a sole trader, landlord or small business owner would ask about tax, BAS and bookkeeping in your area, and record whether your firm is named." },
      { title: "Who is named instead", text: "Where another firm is named, we note which one, and which public pages and listings the answer seems to draw on." },
      { title: "Registration and services are clear", text: "We check whether your registered tax agent or BAS agent details, your services and the suburbs you serve are easy to find on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers point to, such as accounting body member directories, local business directories and review sites, and whether your firm appears there." },
    ],
    shift: {
      search: {
        query: "accountant for sole traders parramatta",
        results: [
          { title: "Example Accounting Co | Tax and BAS for small business", url: "exampleaccounting.example", snippet: "Tax returns, BAS and bookkeeping. Book an appointment online." },
          { title: "Sample Tax Partners", url: "sampletaxpartners.example", snippet: "Individual and business tax returns. Office near the station." },
          { title: "Find an accountant near you — Local business directory", url: "localbusinessdirectory.example", snippet: "Compare accountants by service, hours and reviews." },
          { title: "Sample Ledger Group | Sole trader accounting", url: "sampleledger.example", snippet: "ABN set-up, quarterly BAS and year-end returns." },
        ],
      },
      answer: {
        question: "I've just become a sole trader in Parramatta. Which accountant should I talk to?",
        intro: "A few local firms that come up for sole traders:",
        names: [
          { name: "Example Accounting Co", note: "ABN set-up and first-year tax" },
          { name: "Sample Ledger Group", note: "quarterly BAS for sole traders" },
          { name: "Sample Tax Partners", note: "Saturday appointments" },
        ],
      },
    },
    faqs: faqs("accountants", "accounting firm", {
      means: "It means looking at whether AI assistants name your firm when someone asks for an accountant, a tax agent or BAS help in your area, and what they say about you when they do. Many of these questions are about fit: sole traders, landlords, tradies or growing companies.",
      tested: "Questions a client would really type: a tax agent for a first return as a sole trader, accounting for property investors, BAS and bookkeeping help, weekend appointments, and comparisons between local firms. Each is tied to a real suburb you serve.",
      agency: "Usually, yes. An SEO agency works on where your pages sit in a list of search results. We look at the short answers AI assistants give, which firms they name, and which sources they lean on, such as directories and review sites. The two overlap, and we can work alongside your agency.",
      seo: "Some of it can. Clear service pages, consistent firm details across listings and plain answers to common tax questions are useful for ordinary search as well. We don't promise any search position.",
      promise: "No. We cannot guarantee that any AI assistant will name your firm, and nobody honestly can: answers change from one run to the next. What we can do is show you where you stand today and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There is no set timeframe. Assistants refresh what they know at different times, and some fixes, like updating directory profiles, depend on other sites. We re-ask the same questions so you can compare like with like.",
      extra: [
        { q: "Do you mention tax outcomes in anything you write for us?", a: "No. We don't write promises about tax savings or what a client will get back. Your registered agent details are shown exactly as registered, and nothing is published until you approve the wording in writing." },
      ],
    }),
    related: ["financial-advisers", "mortgage-brokers", "law-firms", "real-estate-agents", "plumbers", "electricians", "dentists", "hair-salons"],
  },
  {
    slug: "builders",
    name: "Builders",
    audience: "builders",
    noun: "building business",
    topic: "building and renovations",
    trade: "Builder",
    group: "trades",
    icon: "HardHat",
    title: "AI Visibility for Builders | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian builders. See whether AI assistants name your building business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner asks an AI assistant for a builder for an extension or a new home, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "We want to add a second storey to our weatherboard in Castle Hill. Which licensed builders take on that kind of extension?",
      "I'm looking for a granny flat builder in Liverpool who handles the council approval as well. Who should I call?",
      "Our bathroom and laundry in Brunswick need a full renovation. Is there a builder who manages all the trades from start to finish?",
      "We bought a block in Ipswich and want a custom home, not a display-village design. Which local builders do one-off custom builds?",
      "I need a builder in Glenelg who is happy to quote a small deck and pergola, not just big projects. Any ideas?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions homeowners ask about extensions, renovations, granny flats and custom homes in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your builder's licence number, the work it covers and the areas you build in are easy to find on your website and listings, where you have given them to us." },
      { title: "Your review profile", text: "We look at where your reviews sit, such as your map listing and trade review sites, how recent they are, and whether they mention the work you want more of." },
      { title: "Who is named instead", text: "Where other builders are named, we note who they are and which sources the answers seem to rely on." },
    ],
    shift: {
      search: {
        query: "granny flat builder liverpool",
        results: [
          { title: "Sample Build Group | Granny flats and extensions", url: "samplebuildgroup.example", snippet: "Design, approval and build. Request a site visit." },
          { title: "Example Homes & Renovations", url: "examplehomes.example", snippet: "Renovations and second-storey additions." },
          { title: "Compare builders near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Builders listed by suburb, licence and reviews." },
          { title: "Sample Granny Flats Co", url: "samplegrannyflats.example", snippet: "Granny flat packages with council approval." },
        ],
      },
      answer: {
        question: "Who builds granny flats in Liverpool and handles the approvals?",
        intro: "Some builders that come up for granny flats in that area:",
        names: [
          { name: "Sample Build Group", note: "design, approval and build" },
          { name: "Sample Granny Flats Co", note: "granny flat packages" },
          { name: "Example Homes & Renovations", note: "extensions and renovations" },
        ],
      },
    },
    faqs: faqs("builders", "building business", {
      means: "It is whether AI assistants name your building business when a homeowner asks who to trust with an extension, a renovation or a new build in your area. Building jobs are big decisions, so people often ask several follow-up questions before they call anyone.",
      tested: "Questions about the work you want: second-storey additions, granny flats with approvals, bathroom renovations, custom homes and smaller jobs like decks. We set them in the suburbs you build in.",
      agency: "An SEO agency mostly works on your position in search results. We look at the answers AI assistants write, which builders they name and what they say about licences, reviews and the kind of work each one does. You can keep your agency; the work fits alongside.",
      seo: "Often, yes. Project pages that name the suburb and the type of build, and listings that match your website, help ordinary search too. We still don't promise a position on any results page.",
      promise: "No. We cannot guarantee that an AI assistant will name your building business. Answers vary between runs and between assistants. The free check shows where you stand and which fixes may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Some changes are on your own website, and others rely on directories or review sites updating. We repeat the same questions later so you can see what has moved, if anything.",
      extra: [
        { q: "Should my builder's licence number be on my website?", a: "Where your state requires it in advertising, yes, and it helps in any case: a licence number is a clear, checkable fact. We check whether it appears on your site and listings, using only the details you give us." },
      ],
    }),
    related: ["electricians", "plumbers", "roofers", "painters", "landscapers", "hvac", "cleaners", "mechanics"],
  },
  {
    slug: "chiropractors",
    name: "Chiropractors",
    audience: "chiropractors",
    noun: "chiropractic clinic",
    topic: "chiropractic care",
    trade: "Chiropractor",
    group: "health-beauty",
    icon: "PersonArmsSpread",
    title: "AI Visibility for Chiropractors | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for chiropractic clinics in Australia. See whether AI assistants name your clinic, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for a chiropractor near them for back or neck pain, is your clinic in the answer? The free check records whether you are named, who is named instead, and what to fix first, within your profession's advertising rules.",
    prompts: [
      "I sit at a desk all day in North Sydney and my lower back aches by Friday. Is there a chiropractor nearby I could see after work?",
      "Which chiropractic clinics around Chermside are open on Saturday mornings?",
      "I've never seen a chiropractor before and I'm a bit nervous. Is there a clinic in Norwood that explains everything at the first visit?",
      "Does any chiropractor in Werribee let me claim my health fund rebate at the desk?",
      "I'm pregnant and looking for a chiropractor in Fremantle who regularly sees pregnant patients. Who should I look at?",
    ],
    checks: [
      { title: "Named for patient questions", text: "We ask the questions people ask before booking a chiropractor in your area, such as weekend hours, first visits and health fund claims, and record whether your clinic is named." },
      { title: "Registration and details are clear", text: "We check whether your practitioners' names and registration, your services, hours and the suburbs you serve are clear and consistent on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers point to, such as health directories, booking platforms and your map listing, and whether your clinic is in them." },
      { title: "Who is named instead", text: "Where another clinic is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "chiropractor saturday chermside",
        results: [
          { title: "Sample Spine & Posture Clinic", url: "samplespine.example", snippet: "Chiropractic care. Saturday appointments. Book online." },
          { title: "Example Chiropractic Rooms", url: "examplechiro.example", snippet: "Family chiropractic clinic. Health fund claims at the desk." },
          { title: "Find a chiropractor — Local health directory", url: "localhealthdirectory.example", snippet: "Clinics listed by suburb, hours and services." },
          { title: "Sample Wellness Chiropractic", url: "samplewellnesschiro.example", snippet: "New patient appointments on weekdays and Saturdays." },
        ],
      },
      answer: {
        question: "Which chiropractors near Chermside are open on Saturday?",
        intro: "A few clinics that list Saturday hours nearby:",
        names: [
          { name: "Sample Spine & Posture Clinic", note: "Saturday mornings, books online" },
          { name: "Example Chiropractic Rooms", note: "health fund claims at the desk" },
          { name: "Sample Wellness Chiropractic", note: "new patient appointments" },
        ],
      },
    },
    faqs: faqs("chiropractors", "chiropractic clinic", {
      means: "It is whether AI assistants name your clinic when someone asks for a chiropractor nearby, and whether what they say about your hours, services and practitioners is accurate. For a health service, accuracy matters as much as being named.",
      tested: "Questions a new patient might ask: finding a clinic near work, Saturday hours, what happens at a first visit, health fund claims, and seeing a chiropractor during pregnancy. Each is set in the suburbs you serve.",
      agency: "An SEO agency works on where your pages appear in search results. We look at the short answers AI assistants give, which clinics they name, and the health directories and booking sites those answers cite. Both can run side by side.",
      seo: "Some of it. Clear pages for each service and location, and matching details on your listings, are useful for search as well. We don't promise any position in search results.",
      promise: "No, we cannot guarantee that. Assistants give different answers on different days. We show you where your clinic stands, and what may improve your chances of being recommended, within your advertising rules. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. Some fixes are on your own site; others depend on directories and listings updating on their own schedule. We repeat the same questions to compare.",
      extra: [
        { q: "Will anything you write make claims about treatment results?", a: "No. We don't write claims about what treatment will achieve, and we don't quote patients. We check your profession's advertising rules with you, and nothing goes live until you approve it in writing." },
      ],
    }),
    rules: { lead: RULES_SENTENCE, detail: AHPRA_DETAIL },
    related: ["physiotherapists", "dentists", "med-spas", "hair-salons", "vets", "accountants", "cleaners", "law-firms"],
  },
  {
    slug: "cleaners",
    name: "Cleaners",
    audience: "cleaning businesses",
    noun: "cleaning business",
    topic: "cleaning",
    trade: "Cleaner",
    group: "trades",
    icon: "Broom",
    title: "AI Visibility for Cleaning Businesses | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian cleaning businesses. See if AI assistants name you for local cleaning jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a tenant or an office manager asks an AI assistant for an end-of-lease or regular commercial clean, is your cleaning business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "My lease in Bondi ends soon and the agent wants a professional end of lease clean. Who does it properly so I get my bond back?",
      "We run a small office in Southbank and need cleaners three nights a week. Which companies look after offices this size?",
      "I'd like a regular fortnightly house cleaner in Hornsby who brings their own products. Any recommendations?",
      "Our carpets in Toowoomba have pet stains everywhere. Is there a carpet cleaner who does steam cleaning and stain treatment?",
      "Are there eco-friendly cleaners in Subiaco who use plant-based products? We have a toddler crawling around.",
    ],
    checks: [
      { title: "Named for each kind of clean", text: "We ask the questions people ask about end of lease, office, regular house and carpet cleaning in your area, and record whether your business is named for each." },
      { title: "Services and areas are clear", text: "We check whether each service you offer, and the suburbs you cover, are spelt out on your website and listings, so an answer has something specific to go on." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and on the sites people use to book cleaners, and whether they mention the services you want more of." },
      { title: "Directories your customers use", text: "We list the directories and booking sites the answers cite for cleaning, and whether you are on them with matching details." },
    ],
    shift: {
      search: {
        query: "end of lease cleaning bondi",
        results: [
          { title: "Sample Clean Co | End of lease cleaning", url: "samplecleanco.example", snippet: "Bond cleans, carpets and windows. Free quotes." },
          { title: "Example Sparkle Cleaning", url: "examplesparkle.example", snippet: "House and office cleaning across the eastern suburbs." },
          { title: "Compare cleaners near you — Local services directory", url: "localservicesdirectory.example", snippet: "Cleaners listed by service area and reviews." },
          { title: "Sample Bond Cleaners", url: "samplebondcleaners.example", snippet: "End of lease cleans worked to agents' checklists." },
        ],
      },
      answer: {
        question: "Who does a thorough end of lease clean in Bondi?",
        intro: "Some cleaning businesses that come up for end of lease cleans there:",
        names: [
          { name: "Sample Clean Co", note: "bond cleans with carpets and windows" },
          { name: "Sample Bond Cleaners", note: "works to agents' checklists" },
          { name: "Example Sparkle Cleaning", note: "houses and offices" },
        ],
      },
    },
    faqs: faqs("cleaning businesses", "cleaning business", {
      means: "It's whether AI assistants name your cleaning business when someone asks who to call for an end of lease clean, an office contract or a regular house clean, and whether they describe your services and areas correctly.",
      tested: "Questions for each kind of job you do: end of lease and bond cleans, office contracts, regular house cleaning, carpet and upholstery, and eco-friendly cleaning. They use the suburbs you actually cover.",
      agency: "Mostly. SEO work aims at your place in a list of search results. We look at the answers assistants write, which cleaners they name, and where those answers get their information, like directories and booking sites. Your agency can keep doing its part.",
      seo: "Some of it can help. A clear page for each service and area, and matching business details everywhere, also suit ordinary search. We don't promise a ranking.",
      promise: "No. We cannot guarantee that an AI assistant will name your business, and we would be wary of anyone who did. We show you how answers look now and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There is no set timeframe. Website changes can be quick to make, but assistants and directories update on their own schedules. We re-run the same questions later so you can compare.",
      extra: [
        { q: "Can you write that our bond cleans always pass inspection?", a: "No. Whether a bond comes back is up to the agent and the landlord, so we don't write that kind of promise. We can help you describe what your clean includes, clearly and accurately, and you approve the wording first." },
      ],
    }),
    related: ["plumbers", "painters", "landscapers", "electricians", "builders", "real-estate-agents", "roofers", "hvac"],
  },
  {
    slug: "dentists",
    name: "Dentists",
    audience: "dentists",
    noun: "dental practice",
    topic: "dental care",
    trade: "Dentist",
    group: "health-beauty",
    icon: "Tooth",
    title: "AI Visibility for Dentists | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for dental practices in Australia. See if AI assistants name your practice for local patients, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for a dentist near them for a check-up or a broken tooth, is your practice in the answer? The free check records whether you are named, who is named instead, and what to fix first, within your profession's advertising rules.",
    prompts: [
      "I cracked a tooth at dinner in Chatswood. Is there a dentist nearby who takes emergency appointments on a weekend?",
      "Which dentists in Box Hill accept my health fund and process the claim at the front desk?",
      "We just moved to Newcastle with two young kids. Is there a family dentist who is good with children?",
      "I've been putting off a check-up for years because I get anxious. Is there a dentist in Sandy Bay who takes nervous patients slowly?",
      "Roughly what does a dental implant cost around Southport, and which practices offer payment plans?",
    ],
    checks: [
      { title: "Named for patient questions", text: "We ask the questions patients ask about emergency appointments, health funds, children's dentistry and treatment costs in your area, and record whether your practice is named." },
      { title: "Practitioners and services are clear", text: "We check whether your dentists' names and registration details, your services, hours and health fund options are clear and consistent on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as health directories, booking platforms and your map listing, and whether your practice appears there with the same details." },
      { title: "Who is named instead", text: "Where another practice is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "emergency dentist chatswood weekend",
        results: [
          { title: "Example Dental Studio | Weekend appointments", url: "exampledental.example", snippet: "Weekend appointments for dental emergencies." },
          { title: "Sample Smile Dental", url: "samplesmile.example", snippet: "General and family dentistry. Health fund claims at the desk." },
          { title: "Find a dentist — Local health directory", url: "localhealthdirectory.example", snippet: "Dentists listed by suburb, hours and services." },
          { title: "Sample Family Dental Care", url: "samplefamilydental.example", snippet: "Children's check-ups and cleans." },
        ],
      },
      answer: {
        question: "Is there a dentist near Chatswood with weekend emergency appointments?",
        intro: "A few practices nearby list weekend appointments:",
        names: [
          { name: "Example Dental Studio", note: "weekend emergency appointments" },
          { name: "Sample Smile Dental", note: "health fund claims at the desk" },
          { name: "Sample Family Dental Care", note: "families and children" },
        ],
      },
    },
    faqs: faqs("dentists", "dental practice", {
      means: "It's whether AI assistants name your practice when someone asks for a dentist nearby, and whether what they say about your hours, health funds and services is right. A wrong detail, like old opening hours, is worth knowing about.",
      tested: "Questions a patient would ask: weekend emergency appointments, health fund claims, a family dentist for children, help for nervous patients, and treatment costs and payment plans. They are set in the suburbs you serve.",
      agency: "Yes, in focus. SEO work is about where your pages appear in search results. We look at the answers AI assistants give, which practices they name, and the directories and booking sites they cite. The two can work together.",
      seo: "Some of it overlaps. Clear treatment and location pages, and consistent details across listings, are useful for search as well. We don't promise any position on a results page.",
      promise: "No. We cannot guarantee that any assistant will name your practice; answers change between runs. The free check shows where you stand today, and what may improve your chances of being recommended, within the advertising rules for your profession. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Some fixes are changes to your own site; others wait on directories, booking platforms and the assistants themselves. We ask the same questions again later so you can compare.",
      extra: [
        { q: "Will you quote patients or show treatment photos?", a: "No. Anything we draft for a dental practice leaves out patient quotes and treatment photos, and makes no claims about results. We check the advertising rules with you, and nothing is published until you approve it in writing." },
      ],
    }),
    rules: { lead: RULES_SENTENCE, detail: AHPRA_DETAIL },
    related: ["physiotherapists", "chiropractors", "med-spas", "vets", "hair-salons", "accountants", "financial-advisers", "law-firms"],
  },
  {
    slug: "electricians",
    name: "Electricians",
    audience: "electricians",
    noun: "electrical business",
    topic: "electrical work",
    trade: "Electrician",
    group: "trades",
    icon: "Lightning",
    title: "AI Visibility for Electricians | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian electricians. See if AI assistants name your electrical business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner or landlord asks an AI assistant for an electrician for a switchboard upgrade or new power points, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "Half the power in our Cronulla house just went off and the safety switch won't reset. Who's an electrician that does after-hours call-outs?",
      "We're thinking about solar and a home battery in Frankston. Which local installers are accredited and do the whole job?",
      "Our switchboard in Belconnen still has old ceramic fuses. Roughly what does an upgrade cost, and who does them?",
      "I own a couple of rentals in Logan and need the smoke alarms brought up to the current rules. Which electricians handle landlord compliance?",
      "I want an EV charger put in my garage in Mosman. Is there a licensed electrician who installs home chargers?",
    ],
    checks: [
      { title: "Named for the jobs you do", text: "We ask the questions people ask about faults, solar and batteries, switchboards, smoke alarms and EV chargers in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your electrical contractor licence number and any accreditations are easy to find on your website and listings, where you have given them to us." },
      { title: "Service areas are clear", text: "We check whether the suburbs you cover, and whether you take after-hours work, are stated plainly and match across your site and listings." },
      { title: "Who is named instead", text: "Where other electricians are named, we note who they are and which directories or review sites the answers draw on." },
    ],
    shift: {
      search: {
        query: "after hours electrician cronulla",
        results: [
          { title: "Sample Sparks Electrical | After-hours call-outs", url: "samplesparks.example", snippet: "Power faults, safety switches and switchboards." },
          { title: "Example Volt & Wire", url: "examplevolt.example", snippet: "Solar, batteries and EV chargers. Licensed electricians." },
          { title: "Electricians near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare electricians by suburb, licence and reviews." },
          { title: "Sample Switchboard Specialists", url: "sampleswitchboard.example", snippet: "Switchboard upgrades and safety inspections." },
        ],
      },
      answer: {
        question: "Who's an electrician near Cronulla for an after-hours power fault?",
        intro: "Some electricians that come up for after-hours work in that area:",
        names: [
          { name: "Sample Sparks Electrical", note: "after-hours call-outs" },
          { name: "Sample Switchboard Specialists", note: "switchboards and safety switches" },
          { name: "Example Volt & Wire", note: "solar, batteries and EV chargers" },
        ],
      },
    },
    faqs: faqs("electricians", "electrical business", {
      means: "It's whether AI assistants name your business when someone asks for an electrician, a solar installer or a switchboard upgrade nearby, and whether the details they give about your licence, areas and hours are accurate.",
      tested: "Questions for the jobs you want: power faults out of hours, solar and batteries, switchboard upgrades, smoke alarm compliance for rentals, and EV chargers. Each uses a suburb you cover.",
      agency: "In focus, yes. SEO is mostly about where your pages show in search results. We look at the short answers AI assistants write, which electricians they name, and the directories and review sites they cite.",
      seo: "Often. Service pages that name the job and the suburb, and listings that match your website, help ordinary search as well. We don't promise any position.",
      promise: "No. We cannot guarantee any assistant will name your business, because answers change from one run to the next. We show where you stand, and which fixes may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Your own website can change straight away, but directories and assistants update on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Why does my licence number matter here?", a: "Customers often ask for a licensed electrician specifically, and a licence number is a clear, checkable fact. We check whether it appears on your site and listings, using only the details you give us. We never invent or guess one." },
      ],
    }),
    related: ["plumbers", "hvac", "builders", "roofers", "painters", "landscapers", "mechanics", "cleaners"],
  },
  {
    slug: "financial-advisers",
    name: "Financial advisers",
    audience: "financial advisers",
    noun: "financial advice practice",
    topic: "financial advice",
    trade: "Financial adviser",
    group: "professional",
    icon: "ChartLineUp",
    title: "AI Visibility for Financial Advisers | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for financial advisers in Australia. See whether AI assistants name your practice, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for a financial adviser to help with retirement planning or super, is your practice in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "I'm 58, living in Kew, and want to work out when I can afford to retire. Which financial advisers specialise in retirement planning?",
      "I'd rather pay a flat fee than commissions. Is there a fee-only financial planner around North Sydney?",
      "My super is spread across three funds and I've lost track. Is there an adviser in Mount Lawley who can help me make sense of it?",
      "I run a small engineering firm in Newstead. Which advisers work with business owners on super and succession?",
      "My partner and I in Wollongong just had our first baby. Who gives advice on insurance and saving for a family?",
    ],
    checks: [
      { title: "Named for client questions", text: "We ask the questions people ask about retirement, super, fees and advice for business owners in your area, and record whether your practice is named." },
      { title: "Licence details are clear", text: "We check whether your AFS licence or authorised representative details, and the advice you provide, are easy to find on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as adviser registers, professional body directories and review sites, and whether your practice is in them." },
      { title: "Who is named instead", text: "Where other advisers are named, we note who they are and what the answer says about them." },
    ],
    shift: {
      search: {
        query: "fee only financial planner north sydney",
        results: [
          { title: "Sample Wealth Partners | Fee-for-service advice", url: "samplewealth.example", snippet: "Retirement and super advice. Initial meeting at no cost." },
          { title: "Example Retirement Planning", url: "exampleretirement.example", snippet: "Advice for people approaching retirement." },
          { title: "Find a financial adviser — Local professional directory", url: "localprofessionaldirectory.example", snippet: "Advisers listed by location and specialty." },
          { title: "Sample Family Advice Co", url: "samplefamilyadvice.example", snippet: "Insurance and savings advice for young families." },
        ],
      },
      answer: {
        question: "Is there a fee-only financial planner near North Sydney?",
        intro: "A few practices that describe fee-for-service advice nearby:",
        names: [
          { name: "Sample Wealth Partners", note: "fee-for-service retirement advice" },
          { name: "Example Retirement Planning", note: "pre-retirement planning" },
          { name: "Sample Family Advice Co", note: "insurance and family savings" },
        ],
      },
    },
    faqs: faqs("financial advisers", "financial advice practice", {
      means: "It's whether AI assistants name your practice when someone asks for a financial adviser for retirement, super or a life change, and whether they describe your services and fee approach accurately.",
      tested: "Questions a prospective client would ask: retirement timing, fee-only advice, consolidating super, advice for business owners, and insurance for young families. They use suburbs you serve.",
      agency: "Mostly, yes. SEO aims at your position in search results. We look at the answers AI assistants write, which advisers they name, and the registers, directories and articles those answers cite.",
      seo: "Some of it. Clear pages about who you advise and how you charge, and consistent details across listings, help ordinary search too. We don't promise a ranking.",
      promise: "No. We cannot guarantee an assistant will name your practice; the answers shift between runs. We show where you stand and what may improve your chances of being recommended, and nothing is published without your written approval. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. Some changes are on your own website; others depend on directories and the assistants updating. We repeat the same questions later so you can compare.",
      extra: [
        { q: "Will you write about investment returns?", a: "No. We don't write return or performance claims. Your licence details are shown as you give them to us, and every piece of wording goes to you for written approval before anything is published, so you or your licensee can check it." },
      ],
    }),
    rules: {
      lead: RULES_SENTENCE,
      detail: "Financial advice is given under an Australian financial services (AFS) licence, and ASIC's Regulatory Guide 234 sets out good practice for advertising financial products and advice. We don't write claims about returns or performance. This is a starting point, not legal advice.",
    },
    related: ["accountants", "mortgage-brokers", "law-firms", "real-estate-agents", "dentists", "physiotherapists", "builders", "vets"],
  },
  {
    slug: "hair-salons",
    name: "Hair salons",
    audience: "hair salons",
    noun: "hair salon",
    topic: "hair",
    trade: "Hair salon",
    group: "health-beauty",
    icon: "Scissors",
    title: "AI Visibility for Hair Salons | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for hair salons in Australia. See if AI assistants name your salon for local clients, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a client asks an AI assistant where to get balayage or a curly cut, is your salon in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "I want a soft blonde balayage and I'm nervous about brassy tones. Which salons in Paddington are known for colour?",
      "My hair is very curly and most hairdressers just thin it out. Is there a curly hair specialist around Brunswick?",
      "I finish work at 6. Which hairdressers near Hurstville take appointments late on a Thursday?",
      "I'm after a barber in Northbridge who can also do colour for men. Any suggestions?",
      "I'm getting married in Hahndorf in spring. Which salons do bridal hair and will travel to the venue?",
    ],
    checks: [
      { title: "Named for the services you want", text: "We ask the questions clients ask about colour, curly cuts, late appointments, men's colour and bridal hair in your area, and record whether your salon is named." },
      { title: "Services and booking are clear", text: "We check whether your services, opening hours and how to book are spelt out on your website, map listing and booking page, and whether they match." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and booking platforms, and whether they mention the services you want more of." },
      { title: "Who is named instead", text: "Where other salons are named, we note which ones, and which booking sites or directories the answers draw on." },
    ],
    shift: {
      search: {
        query: "balayage paddington",
        results: [
          { title: "Sample Studio A | Colour and balayage", url: "samplestudioa.example", snippet: "Colour specialists. Book online." },
          { title: "Example Hair Lounge", url: "examplehairlounge.example", snippet: "Cuts, colour and blow-dries. Late nights Thursday." },
          { title: "Book a hair salon — Local beauty booking directory", url: "localbeautydirectory.example", snippet: "Salons listed by service, suburb and availability." },
          { title: "Sample Curl Collective", url: "samplecurl.example", snippet: "Curly cuts and colour." },
        ],
      },
      answer: {
        question: "Which salons near Paddington are good for balayage?",
        intro: "A few salons that come up for balayage nearby:",
        names: [
          { name: "Sample Studio A", note: "colour and balayage, books online" },
          { name: "Example Hair Lounge", note: "late nights on Thursday" },
          { name: "Sample Curl Collective", note: "curly cuts and colour" },
        ],
      },
    },
    faqs: faqs("hair salons", "hair salon", {
      means: "It's whether AI assistants name your salon when someone asks where to go for a service you offer, such as balayage or a curly cut, and whether your hours and booking details in those answers are right.",
      tested: "Questions about the services you want more of: colour and balayage, curly hair, late appointments, men's cuts and colour, and bridal hair. They're set in suburbs near your salon.",
      agency: "Usually. SEO focuses on where your pages show in search results. We look at the answers AI assistants give, which salons they name, and which booking sites, directories and reviews they lean on.",
      seo: "Partly. Clear service pages and matching details on your map listing and booking page help search too. We don't promise any position.",
      promise: "No. We cannot guarantee any assistant will name your salon, since answers change from run to run. We show you where you stand today and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Your own pages can change quickly; booking sites, directories and assistants update when they update. We re-ask the questions later so you can compare.",
      extra: [
        { q: "Most of my bookings come through Instagram. Does that count?", a: "We don't assume which sources an assistant reads. The check records which sources the answers actually cite, and checks whether your salon's name, services and booking link match across your website, map listing and social profiles." },
      ],
    }),
    related: ["med-spas", "physiotherapists", "dentists", "chiropractors", "vets", "accountants", "cleaners", "real-estate-agents"],
  },
  {
    slug: "hvac",
    name: "HVAC and air conditioning",
    audience: "HVAC and air conditioning businesses",
    noun: "air conditioning business",
    topic: "air conditioning",
    trade: "Air conditioning (HVAC)",
    group: "trades",
    icon: "Snowflake",
    title: "AI Visibility for HVAC Businesses | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian HVAC and air conditioning businesses. See if AI assistants name you, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a household asks an AI assistant who can install or service a split-system air conditioner, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "My split system in Blacktown is blowing warm air on a 38-degree day. Is it a regas or a new unit, and who can come out quickly?",
      "We want ducted air con in a two-storey house in Mernda. Which installers do zoned ducted systems?",
      "Our ducted system in Morningside hasn't been serviced in years and smells musty. Who services and cleans ducted units?",
      "Which air conditioning installer around Rouse Hill would give an honest view on which system suits a west-facing living room?",
      "I'm a landlord in Mandurah and need a split system put into a rental bedroom. Who does small installs at a fair price?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions households ask about repairs, ducted installs, servicing and choosing a system in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your refrigerant handling licence (ARC) and your electrical or trade licence details are easy to find on your website and listings, where you have given them to us." },
      { title: "Brands and services are clear", text: "We check whether the systems you install and service, the brands you work with and the suburbs you cover are spelt out and match across your site and listings." },
      { title: "Who is named instead", text: "Where other installers are named, we note who they are and which directories or review sites the answers rely on." },
    ],
    shift: {
      search: {
        query: "split system repair blacktown",
        results: [
          { title: "Sample Cool Air Services | Repairs and regas", url: "samplecoolair.example", snippet: "Split system repairs, regas and servicing." },
          { title: "Example Climate Control", url: "exampleclimate.example", snippet: "Ducted and split system installs. ARC licensed." },
          { title: "Air conditioning near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare installers by suburb, licence and reviews." },
          { title: "Sample Ducted Specialists", url: "sampleducted.example", snippet: "Zoned ducted systems for two-storey homes." },
        ],
      },
      answer: {
        question: "My split system is blowing warm air. Who can fix it near Blacktown?",
        intro: "Some air conditioning businesses that come up for repairs in that area:",
        names: [
          { name: "Sample Cool Air Services", note: "split system repairs and regas" },
          { name: "Example Climate Control", note: "ARC licensed, installs and servicing" },
          { name: "Sample Ducted Specialists", note: "zoned ducted systems" },
        ],
      },
    },
    faqs: faqs("HVAC and air conditioning businesses", "air conditioning business", {
      means: "It's whether AI assistants name your business when someone asks who can repair, service or install air conditioning in their area, and whether the brands, licences and areas they mention for you are right.",
      tested: "Questions for the work you want: urgent repairs and regas, ducted installs, servicing and duct cleaning, which system suits a room, and small installs for landlords. Each is set in a suburb you cover.",
      agency: "In focus, yes. SEO targets your position in search results. We look at the answers assistants write, which installers they name, and the sources those answers cite, which can include directories, review sites and brand dealer lists.",
      seo: "Some of it. Pages for each system type and suburb, and listings that match your site, are useful for ordinary search too. We don't promise any search position.",
      promise: "No. We cannot guarantee any assistant will name your business, since answers move from one run to the next. We show where you stand and which fixes may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Some changes are yours to make straight away; others wait on directories and assistants refreshing. We repeat the same questions later so you can compare.",
      extra: [
        { q: "Should I list the brands I install?", a: "If you install or service particular brands, saying so plainly helps a customer who asks about them. We check whether your brand and system details are clear and consistent, using only what you tell us is true, and we never claim a dealer status you don't hold." },
      ],
    }),
    related: ["electricians", "plumbers", "roofers", "builders", "painters", "cleaners", "landscapers", "mechanics"],
  },
  {
    slug: "landscapers",
    name: "Landscapers",
    audience: "landscapers",
    noun: "landscaping business",
    topic: "landscaping and gardens",
    trade: "Landscaper",
    group: "trades",
    icon: "Plant",
    title: "AI Visibility for Landscapers | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian landscapers. See if AI assistants name your landscaping business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner asks an AI assistant who can design a garden or build a retaining wall, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "Our backyard in Marrickville is tiny and mostly concrete. Which landscapers are good with small courtyard gardens?",
      "We need a garden designer in Doncaster who can draw up a plan before anything gets built. Who does design as well as construction?",
      "The slope behind our house in Kenmore needs a retaining wall. Which local landscapers build them, and do they sort out the engineering?",
      "I'm in Croydon and can't keep up with the lawn and hedges. Who does weekly or fortnightly garden maintenance?",
      "We'd like a native, low-water garden in Stirling. Is there a landscaper who specialises in Australian plants?",
    ],
    checks: [
      { title: "Named for the projects you want", text: "We ask the questions homeowners ask about small gardens, design, retaining walls, maintenance and native planting in your area, and record whether your business is named." },
      { title: "Project types and areas are clear", text: "We check whether your services, from design to construction and upkeep, and the suburbs you work in are clear and consistent on your site and listings." },
      { title: "Licence where it applies", text: "Where your state licenses structural landscaping work, we check whether your licence details are shown, using only the details you give us." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and trade sites, and whether they mention the kind of projects you want more of." },
    ],
    shift: {
      search: {
        query: "small garden landscaper marrickville",
        results: [
          { title: "Sample Green Spaces | Courtyard gardens", url: "samplegreenspaces.example", snippet: "Design and build for small backyards." },
          { title: "Example Garden Design Studio", url: "examplegardendesign.example", snippet: "Garden plans, planting and paving." },
          { title: "Landscapers near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare landscapers by suburb and reviews." },
          { title: "Sample Retaining Walls Co", url: "sampleretaining.example", snippet: "Block and sleeper retaining walls." },
        ],
      },
      answer: {
        question: "Which landscapers near Marrickville are good with small gardens?",
        intro: "A few landscapers that come up for small gardens nearby:",
        names: [
          { name: "Sample Green Spaces", note: "courtyards and small backyards" },
          { name: "Example Garden Design Studio", note: "design plans and planting" },
          { name: "Sample Retaining Walls Co", note: "retaining walls and paving" },
        ],
      },
    },
    faqs: faqs("landscapers", "landscaping business", {
      means: "It's whether AI assistants name your business when someone asks who can design, build or look after a garden near them, and whether they describe what you do, such as design, construction or upkeep, correctly.",
      tested: "Questions for the work you want: small courtyard gardens, design before build, retaining walls, regular maintenance and native planting. Each one uses a suburb you work in.",
      agency: "Mostly. SEO looks at where your pages show in search results. We look at the answers AI assistants write, which landscapers they name, and the directories and review sites they cite.",
      seo: "Some of it can. Project and service pages that name the suburb, and matching listing details, help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee that an assistant will name your business. Answers change between runs and between assistants. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Website changes are up to you, while directories and assistants refresh on their own schedules. We ask the same questions again later so you can compare.",
      extra: [
        { q: "I do both design and maintenance. Should I describe them separately?", a: "Usually it helps to describe each one clearly, on its own page, with the areas you cover, so a question about garden design and a question about weekly upkeep each have something specific to match. We check how clearly each is described today." },
      ],
    }),
    related: ["builders", "painters", "roofers", "cleaners", "plumbers", "electricians", "hvac", "real-estate-agents"],
  },
  {
    slug: "law-firms",
    name: "Law firms",
    audience: "law firms",
    noun: "law firm",
    topic: "legal help",
    trade: "Lawyer",
    group: "professional",
    icon: "Scales",
    title: "AI Visibility for Law Firms | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian law firms. See whether AI assistants name your firm for local legal questions, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for a lawyer for a separation, a will or a house purchase, is your firm in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "My partner and I are separating and we have two kids. Which family lawyers in Parramatta offer a fixed-fee first meeting?",
      "We've just signed a contract on a unit in Carlton. Who's a conveyancer or property lawyer that can act for us?",
      "My dad in Toowong wants to update his will and set up a power of attorney. Which local firms do wills and estates?",
      "I think I was unfairly dismissed from my job in the Adelaide CBD. Is there an employment lawyer who'll talk it through first?",
      "I've been charged with a driving offence in Campbelltown and my court date is next month. Which criminal lawyers handle traffic matters?",
    ],
    checks: [
      { title: "Named for client questions", text: "We ask the questions people ask about family law, conveyancing, wills, employment and criminal matters in your area, and record whether your firm is named." },
      { title: "Practice areas are clear", text: "We check whether each practice area, who in the firm handles it, and the locations you serve are clear and consistent on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as law society directories, legal directories and review sites, and whether your firm appears there." },
      { title: "Who is named instead", text: "Where another firm is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "family lawyer parramatta fixed fee",
        results: [
          { title: "Sample Family Law Group | First meeting", url: "samplefamilylaw.example", snippet: "Separation, parenting and property matters." },
          { title: "Example Legal Partners", url: "examplelegal.example", snippet: "Family law, wills and conveyancing." },
          { title: "Find a lawyer — Local legal directory", url: "locallegaldirectory.example", snippet: "Lawyers listed by practice area and location." },
          { title: "Sample Estates & Wills", url: "sampleestates.example", snippet: "Wills, powers of attorney and estates." },
        ],
      },
      answer: {
        question: "Which family lawyers near Parramatta offer a fixed-fee first meeting?",
        intro: "A few firms that mention family law and fixed-fee first meetings nearby:",
        names: [
          { name: "Sample Family Law Group", note: "separation and parenting matters" },
          { name: "Example Legal Partners", note: "family law and property" },
          { name: "Sample Estates & Wills", note: "wills and estates" },
        ],
      },
    },
    faqs: faqs("law firms", "law firm", {
      means: "It's whether AI assistants name your firm when someone asks for a lawyer for their situation in their area, and whether what they say about your practice areas and locations is accurate.",
      tested: "Questions a client would really ask: a separation with children, buying a property, wills and powers of attorney, unfair dismissal, and a traffic charge. They use the suburbs you serve.",
      agency: "Usually, yes. SEO aims at your position in search results. We look at the answers AI assistants write, which firms they name, and the legal directories, law society listings and articles they cite.",
      seo: "Some of it. Clear pages for each practice area and office, and matching details across directories, help ordinary search too. We don't promise any ranking.",
      promise: "No. We cannot guarantee an assistant will name your firm, and answers vary between runs. We show where you stand and what may improve your chances of being recommended, within your profession's rules. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. Your own website can change when you approve the wording; directories and assistants update on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Can you write about our results in past cases?", a: "No. We don't write claims about case outcomes or success rates. We can help you describe your practice areas and how clients reach you, accurately, and you approve every word in writing before anything is published." },
      ],
    }),
    rules: {
      lead: RULES_SENTENCE,
      detail: "Lawyers' advertising is governed by the legal profession rules in each state and territory, and some states limit how personal injury services can be advertised, NSW among them. We don't write claims about case results. This is a starting point, not legal advice.",
    },
    related: ["accountants", "financial-advisers", "mortgage-brokers", "real-estate-agents", "dentists", "builders", "physiotherapists", "vets"],
  },
  {
    slug: "mechanics",
    name: "Mechanics",
    audience: "mechanics",
    noun: "car repair workshop",
    topic: "car servicing and repairs",
    trade: "Mechanic",
    group: "trades",
    icon: "Wrench",
    title: "AI Visibility for Mechanics | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian mechanics. See if AI assistants name your workshop for local car repairs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a driver asks an AI assistant for a mechanic for a logbook service or a warning light, is your workshop in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "A warning light came on in my car in Moorabbin and I don't want to be ripped off. Which mechanics nearby are known for being upfront?",
      "My car is due for its logbook service in Kogarah. Can an independent mechanic do it without affecting the new-car warranty?",
      "I drive an older German car in Bulimba. Is there a European car specialist who isn't a dealership?",
      "My car won't start in the driveway in Rockingham. Is there a mobile mechanic who comes to you?",
      "I need a pink slip for my rego renewal in Bankstown. Which workshops nearby do safety inspections?",
    ],
    checks: [
      { title: "Named for the jobs drivers ask about", text: "We ask the questions drivers ask about warning lights, logbook services, European cars, mobile call-outs and safety inspections in your area, and record whether your workshop is named." },
      { title: "Services and authorisations are clear", text: "We check whether your services, the makes you specialise in, and any inspection authorisation are clear on your website and listings, where you have given them to us." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and on car service booking sites, and whether they mention the work you want more of." },
      { title: "Who is named instead", text: "Where another workshop is named, we note which one and which sources the answers lean on." },
    ],
    shift: {
      search: {
        query: "logbook service kogarah",
        results: [
          { title: "Sample Auto Care | Logbook servicing", url: "sampleautocare.example", snippet: "Logbook services for all makes. Book online." },
          { title: "Example Motor Works", url: "examplemotorworks.example", snippet: "European car servicing and diagnostics." },
          { title: "Mechanics near you — Local car services directory", url: "localcarservices.example", snippet: "Compare workshops by suburb and reviews." },
          { title: "Sample Mobile Mechanics", url: "samplemobilemech.example", snippet: "We come to your home or work." },
        ],
      },
      answer: {
        question: "Can an independent mechanic near Kogarah do my logbook service?",
        intro: "Some workshops that come up for logbook servicing in that area:",
        names: [
          { name: "Sample Auto Care", note: "logbook services, all makes" },
          { name: "Example Motor Works", note: "European cars" },
          { name: "Sample Mobile Mechanics", note: "comes to your home or work" },
        ],
      },
    },
    faqs: faqs("mechanics", "car repair workshop", {
      means: "It's whether AI assistants name your workshop when a driver asks for a mechanic, a logbook service or an inspection nearby, and whether they describe your services, makes and hours correctly.",
      tested: "Questions for the work you want: warning lights, logbook servicing, European cars, mobile call-outs and safety inspections for rego. Each uses a suburb near your workshop.",
      agency: "Mostly, yes. SEO is about where your pages show in search results. We look at the answers AI assistants write, which workshops they name, and the booking sites, directories and reviews they cite.",
      seo: "Partly. A page per service, the makes you work on, and listings that match your website also help ordinary search. We don't promise any search position.",
      promise: "No. We cannot guarantee that an assistant will name your workshop. Answers change between runs. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Your own website can change quickly; booking sites and assistants update in their own time. We re-ask the same questions later so you can compare.",
      extra: [
        { q: "We do rego safety inspections. Should that be on our site?", a: "If you hold that authorisation, stating it plainly, with the inspections you do, gives a driver who asks about rego inspections a clear fact to find. We check whether it is shown and consistent, and only use details you confirm." },
      ],
    }),
    related: ["electricians", "plumbers", "hvac", "builders", "painters", "roofers", "cleaners", "landscapers"],
  },
  {
    slug: "med-spas",
    name: "Med spas",
    audience: "med spas and skin clinics",
    noun: "skin clinic",
    topic: "skin treatments",
    trade: "Skin clinic",
    group: "health-beauty",
    icon: "Sparkle",
    title: "AI Visibility for Med Spas | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for med spas and skin clinics in Australia. See if AI assistants name your clinic, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a client asks an AI assistant where to go for laser hair removal, pigmentation or a facial, is your clinic in the answer? The free check records whether you are named, who is named instead, and what to fix first, within your profession's advertising rules.",
    prompts: [
      "I'm tired of shaving every day. Which clinics around Bondi Junction do laser hair removal, and who does a patch test first?",
      "I've got pigmentation on my cheeks from years in the sun. Is there a skin clinic in South Yarra that treats it?",
      "Which skin clinics in Ascot have qualified nurses or dermal therapists doing the treatments?",
      "I have acne scarring and want to understand my options. Is there a clinic in Claremont that starts with a proper skin consultation?",
      "I'd like a monthly facial near Unley that suits sensitive skin. Which clinics would you look at?",
    ],
    checks: [
      { title: "Named for client questions", text: "We ask the questions clients ask about laser hair removal, pigmentation, acne scarring, facials and consultations in your area, and record whether your clinic is named." },
      { title: "Practitioners and services are clear", text: "We check whether who performs each treatment, their qualifications or registration, and your services and hours are clear and consistent on your website and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as booking platforms, beauty and health directories and your map listing, and whether your clinic appears there." },
      { title: "Who is named instead", text: "Where another clinic is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "laser hair removal bondi junction",
        results: [
          { title: "Sample Skin Studio | Laser hair removal", url: "sampleskinstudio.example", snippet: "Patch test before the first session. Book a consultation." },
          { title: "Example Skin & Laser Clinic", url: "exampleskinlaser.example", snippet: "Skin treatments for pigmentation. Nurse-led clinic." },
          { title: "Book a skin clinic — Local beauty booking directory", url: "localbeautydirectory.example", snippet: "Clinics listed by treatment and suburb." },
          { title: "Sample Facial Rooms", url: "samplefacialrooms.example", snippet: "Facials for sensitive skin." },
        ],
      },
      answer: {
        question: "Which clinics near Bondi Junction do laser hair removal with a patch test?",
        intro: "A few clinics that mention laser hair removal and patch tests nearby:",
        names: [
          { name: "Sample Skin Studio", note: "laser hair removal, patch test first" },
          { name: "Example Skin & Laser Clinic", note: "pigmentation treatments, nurse-led" },
          { name: "Sample Facial Rooms", note: "facials for sensitive skin" },
        ],
      },
    },
    faqs: faqs("med spas and skin clinics", "skin clinic", {
      means: "It's whether AI assistants name your clinic when someone asks where to go for a skin treatment you offer, and whether they describe your treatments, practitioners and booking details accurately.",
      tested: "Questions about treatments you offer: laser hair removal, pigmentation, acne scarring, skin consultations and facials for sensitive skin. Each is set in a suburb near your clinic.",
      agency: "In focus. SEO aims at where your pages show in search results. We look at the answers AI assistants write, which clinics they name, and the booking platforms and directories those answers cite.",
      seo: "Some of it. Clear treatment pages and consistent details across listings help ordinary search too. We don't promise any position on a results page.",
      promise: "No. We cannot guarantee an assistant will name your clinic; answers change between runs. We show where you stand and what may improve your chances of being recommended, within your advertising rules. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. Some fixes are on your own website; booking platforms, directories and assistants update on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Which treatments will you write about?", a: "Only treatments you offer that may be advertised, described plainly, such as laser hair removal, skin treatments for pigmentation and facials. We don't name prescription medicines, quote clients or use treatment photos, and you approve every word in writing first." },
      ],
    }),
    rules: {
      lead: RULES_SENTENCE,
      detail: "Skin clinics can be covered by Ahpra's advertising rules for registered practitioners and by the TGA's rules on advertising therapeutic goods, which restrict how prescription medicines may be mentioned. We don't name prescription medicines in anything we write for you. This is a starting point, not legal advice.",
    },
    related: ["hair-salons", "dentists", "physiotherapists", "chiropractors", "vets", "accountants", "cleaners", "real-estate-agents"],
  },
  {
    slug: "mortgage-brokers",
    name: "Mortgage brokers",
    audience: "mortgage brokers",
    noun: "mortgage broking business",
    topic: "home loans",
    trade: "Mortgage broker",
    group: "professional",
    icon: "Key",
    title: "AI Visibility for Mortgage Brokers | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for mortgage brokers in Australia. See if AI assistants name your broking business, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a home buyer asks an AI assistant for a mortgage broker for a first home or a refinance, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "We're first home buyers looking around Werrington with a small deposit. Which brokers help with the first home buyer schemes?",
      "I'm self-employed with two years of tax returns. Is there a broker in Maroochydore who works with self-employed borrowers?",
      "Our fixed rate ends later this year in Hamilton and we want to refinance. Who's a local broker we could talk to?",
      "Is there a mortgage broker in Bentleigh who compares a wide panel of lenders, not just the big banks?",
      "We live in Scarborough and want to buy an investment property in regional WA. Which brokers know investment loans well?",
    ],
    checks: [
      { title: "Named for borrower questions", text: "We ask the questions borrowers ask about first homes, self-employed loans, refinancing, lender panels and investment loans in your area, and record whether your business is named." },
      { title: "Licence details are clear", text: "We check whether your Australian credit licence or credit representative number is easy to find on your website and listings, where you have given it to us." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as broker directories, industry association member lists and review sites, and whether you appear there." },
      { title: "Who is named instead", text: "Where another broker is named, we note who and what the answer says about them." },
    ],
    shift: {
      search: {
        query: "first home buyer broker werrington",
        results: [
          { title: "Sample Home Loans | First home buyers", url: "samplehomeloans.example", snippet: "Help with deposits, schemes and pre-approval." },
          { title: "Example Finance Brokers", url: "examplefinance.example", snippet: "Refinancing and investment loans." },
          { title: "Find a mortgage broker — Local professional directory", url: "localprofessionaldirectory.example", snippet: "Brokers listed by location and specialty." },
          { title: "Sample Self-Employed Lending", url: "sampleselfemployed.example", snippet: "Loans for self-employed borrowers." },
        ],
      },
      answer: {
        question: "Which mortgage brokers near Werrington help first home buyers?",
        intro: "Some brokers that mention first home buyers in that area:",
        names: [
          { name: "Sample Home Loans", note: "first home buyers and schemes" },
          { name: "Example Finance Brokers", note: "refinancing and investment loans" },
          { name: "Sample Self-Employed Lending", note: "self-employed borrowers" },
        ],
      },
    },
    faqs: faqs("mortgage brokers", "mortgage broking business", {
      means: "It's whether AI assistants name your business when someone asks for a mortgage broker for their situation, such as a first home or a refinance, and whether they describe your services and lender panel accurately.",
      tested: "Questions a borrower would ask: first home buyer help, self-employed loans, refinancing at the end of a fixed rate, lender choice, and investment loans. They use suburbs you serve.",
      agency: "Largely. SEO aims at your position in search results. We look at the answers assistants write, which brokers they name, and the directories, association lists and reviews those answers cite.",
      seo: "Partly. Clear pages for who you help, and consistent details across listings, help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee an assistant will name your business, since answers change from run to run. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Your own pages can change once you approve the wording; directories and assistants refresh on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Will you mention interest rates or approval odds?", a: "No. We don't write rate, saving or approval claims. Your credit licence or representative details are shown exactly as you give them, and nothing is published until you approve the wording in writing." },
      ],
    }),
    rules: {
      lead: RULES_SENTENCE,
      detail: "Credit assistance is given under an Australian credit licence or as an authorised credit representative, and ASIC's Regulatory Guide 234 also covers advertising credit. We don't write claims about rates or loan approval. This is a starting point, not legal advice.",
    },
    related: ["financial-advisers", "accountants", "real-estate-agents", "law-firms", "builders", "painters", "dentists", "plumbers"],
  },
  {
    slug: "painters",
    name: "Painters",
    audience: "painters",
    noun: "painting business",
    topic: "painting",
    trade: "Painter",
    group: "trades",
    icon: "PaintRoller",
    title: "AI Visibility for Painters | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian painters. See if AI assistants name your painting business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner or property manager asks an AI assistant for a painter for interior walls or an exterior repaint, is your painting business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "The weatherboards on our place in Sandgate are peeling. Which exterior painters do the prep properly before they paint?",
      "We're selling our apartment in Randwick and want the inside freshened up before it goes on the market. Who paints a two-bedroom unit?",
      "Our café in Northcote needs repainting and we can only close on Mondays. Are there commercial painters who work around trading hours?",
      "I look after rentals around Elizabeth and need a reliable painter for touch-ups between tenants. Who do property managers use?",
      "Our tiled roof in Kellyville looks tired. Is roof painting and restoration worth it, and who does it nearby?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions people ask about exterior repaints, interiors before a sale, commercial work, rental touch-ups and roof painting in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "Where your state licenses painting work, we check whether your licence number is shown on your site and listings, using only the details you give us." },
      { title: "Services and areas are clear", text: "We check whether residential, commercial and strata work, and the suburbs you cover, are clearly described and match across your site and listings." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and trade review sites, and whether they mention the work you want more of." },
    ],
    shift: {
      search: {
        query: "exterior house painter sandgate",
        results: [
          { title: "Sample Coat Painting | Exterior repaints", url: "samplecoat.example", snippet: "Weatherboard and brick. Full prep and clean-up." },
          { title: "Example Brush & Roller", url: "examplebrush.example", snippet: "Interior and exterior painting. Licensed painters." },
          { title: "Painters near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare painters by suburb, licence and reviews." },
          { title: "Sample Roof Restorations", url: "sampleroofresto.example", snippet: "Roof painting and restoration." },
        ],
      },
      answer: {
        question: "Which painters near Sandgate are good with weatherboard houses?",
        intro: "A few painters that come up for exterior work there:",
        names: [
          { name: "Sample Coat Painting", note: "weatherboard repaints with full prep" },
          { name: "Example Brush & Roller", note: "interiors and exteriors" },
          { name: "Sample Roof Restorations", note: "roof painting" },
        ],
      },
    },
    faqs: faqs("painters", "painting business", {
      means: "It's whether AI assistants name your business when someone asks for a house painter, a commercial painter or a roof repaint nearby, and whether they describe the work you do and the areas you cover correctly.",
      tested: "Questions for the jobs you want: exterior repaints, interiors before a sale, commercial jobs around trading hours, rental touch-ups and roof painting. Each uses a suburb you cover.",
      agency: "Mostly. SEO targets where your pages show in search results. We look at the short answers AI assistants write, which painters they name, and the directories and review sites they cite.",
      seo: "Some of it. Pages for each type of job and area, and listings that match your website, help ordinary search too. We don't promise a ranking.",
      promise: "No. We cannot guarantee any assistant will name your business, as answers change between runs. We show where you stand and which fixes may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Your website can change when you like; directories and assistants update in their own time. We ask the same questions again later so you can compare.",
      extra: [
        { q: "I do mostly strata and commercial work. Is this still for me?", a: "Yes. We set the check questions around the work you want, such as strata repaints or shop fit-outs, rather than generic house painting, and use the areas you actually work in." },
      ],
    }),
    related: ["builders", "roofers", "cleaners", "landscapers", "electricians", "plumbers", "real-estate-agents", "hvac"],
  },
  {
    slug: "physiotherapists",
    name: "Physiotherapists",
    audience: "physiotherapists",
    noun: "physio clinic",
    topic: "physio",
    trade: "Physiotherapist",
    group: "health-beauty",
    icon: "PersonSimpleWalk",
    title: "AI Visibility for Physiotherapists | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for physiotherapy clinics in Australia. See if AI assistants name your clinic, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When someone asks an AI assistant for a physio for a sore knee or a sports injury, is your clinic in the answer? The free check records whether you are named, who is named instead, and what to fix first, within your profession's advertising rules.",
    prompts: [
      "My knee has been sore since I started running along the coast at Coogee. Is there a physio nearby who sees a lot of runners?",
      "I play netball on weekends in Mitcham and rolled my ankle. Which sports physios can see me on a Saturday?",
      "My mum in Toowoomba is recovering from a hip replacement. Is there a physio clinic with a hydrotherapy pool?",
      "I work shifts in Joondalup. Which physio clinics are open on Sundays or late in the evening?",
      "Does any physio in Dee Why offer dry needling as part of treatment for neck tension?",
    ],
    checks: [
      { title: "Named for patient questions", text: "We ask the questions patients ask about running and sports injuries, weekend hours, rehab after surgery, hydrotherapy and dry needling in your area, and record whether your clinic is named." },
      { title: "Practitioners and services are clear", text: "We check whether your physiotherapists' names and registration, your services, hours and health fund options are clear and consistent on your site and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as health directories, booking platforms and your map listing, and whether your clinic appears there." },
      { title: "Who is named instead", text: "Where another clinic is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "sports physio saturday mitcham",
        results: [
          { title: "Sample Motion Physio | Sports physiotherapy", url: "samplemotion.example", snippet: "Saturday appointments. Book online." },
          { title: "Example Physio & Rehab", url: "examplephysiorehab.example", snippet: "Rehab after surgery. Hydrotherapy pool on site." },
          { title: "Find a physio — Local health directory", url: "localhealthdirectory.example", snippet: "Clinics listed by suburb, hours and services." },
          { title: "Sample Running Clinic", url: "samplerunning.example", snippet: "Physio for runners." },
        ],
      },
      answer: {
        question: "Which sports physios near Mitcham are open on Saturday?",
        intro: "A few clinics that list Saturday sports physio nearby:",
        names: [
          { name: "Sample Motion Physio", note: "Saturday sports appointments" },
          { name: "Example Physio & Rehab", note: "rehab and hydrotherapy" },
          { name: "Sample Running Clinic", note: "physio for runners" },
        ],
      },
    },
    faqs: faqs("physiotherapists", "physio clinic", {
      means: "It's whether AI assistants name your clinic when someone asks for a physio for their problem nearby, and whether the hours, services and practitioners they mention for you are right.",
      tested: "Questions a patient would ask: physio for runners, weekend sports appointments, rehab after surgery with hydrotherapy, evening and Sunday hours, and dry needling. Each uses a suburb you serve.",
      agency: "In focus, yes. SEO aims at your position in search results. We look at the answers AI assistants write, which clinics they name, and the health directories and booking sites they cite.",
      seo: "Some of it. Clear service and location pages, and matching details across listings, help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee an assistant will name your clinic, as answers vary between runs. We show where you stand and what may improve your chances of being recommended, within your advertising rules. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Some fixes are on your own site; directories, booking platforms and assistants refresh on their own schedules. We repeat the same questions later to compare.",
      extra: [
        { q: "Do you write about how quickly patients recover?", a: "No. We don't write recovery or results claims, and we don't quote patients. We describe your services, hours and practitioners plainly, check your profession's advertising rules with you, and publish nothing without your written approval." },
      ],
    }),
    rules: { lead: RULES_SENTENCE, detail: AHPRA_DETAIL },
    related: ["chiropractors", "dentists", "med-spas", "hair-salons", "vets", "accountants", "financial-advisers", "cleaners"],
  },
  {
    slug: "plumbers",
    name: "Plumbers",
    audience: "plumbers",
    noun: "plumbing business",
    topic: "plumbing",
    trade: "Plumber",
    group: "trades",
    icon: "Drop",
    title: "AI Visibility for Plumbers | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian plumbers. See if AI assistants name your plumbing business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner asks an AI assistant for a plumber for a burst pipe or a failed hot water system, is your business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "Water is coming through the ceiling of our place in Cronulla. Which plumbers nearby do emergency call-outs at night?",
      "The kitchen drain in our Strathfield house keeps blocking. Is there a plumber with a drain camera who can find the cause?",
      "Our hot water system in Mitchelton just died. Should we go gas, electric or heat pump, and who installs them locally?",
      "We're putting in a gas cooktop in Essendon. Which licensed gas fitters can connect it and give us a compliance certificate?",
      "I hate surprise bills. Is there a plumber around Morphett Vale who gives a fixed price before starting the job?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions households ask about burst pipes, blocked drains, hot water, gas fitting and upfront pricing in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your plumbing and gas fitting licence numbers are easy to find on your website and listings, where you have given them to us." },
      { title: "Service areas and hours are clear", text: "We check whether the suburbs you cover, and whether you take after-hours call-outs, are stated plainly and match across your site and listings." },
      { title: "Directories your customers use", text: "We list the trade directories and review sites the answers cite for plumbing, and whether you are on them with matching details." },
    ],
    shift: {
      search: {
        query: "blocked drain plumber strathfield",
        results: [
          { title: "Sample Plumbing Co | Blocked drains", url: "sampleplumbing.example", snippet: "Drain cameras and jetting. Upfront quotes." },
          { title: "Example Pipe & Drain", url: "examplepipe.example", snippet: "Family plumbing business. Hot water and gas." },
          { title: "Plumbers near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare plumbers by suburb, licence and reviews." },
          { title: "Sample Hot Water Services", url: "samplehotwater.example", snippet: "Hot water repairs and installs." },
        ],
      },
      answer: {
        question: "Is there a plumber near Strathfield who can find why my drain keeps blocking?",
        intro: "Some plumbers that come up for blocked drains in that area:",
        names: [
          { name: "Sample Plumbing Co", note: "drain cameras and jetting" },
          { name: "Example Pipe & Drain", note: "hot water and gas" },
          { name: "Sample Hot Water Services", note: "hot water systems" },
        ],
      },
    },
    faqs: faqs("plumbers", "plumbing business", {
      means: "It's whether AI assistants name your business when someone asks for a plumber for a burst pipe, a blocked drain or a new hot water system nearby, and whether your licence, areas and hours come through accurately.",
      tested: "Questions for the work you want: night-time emergencies, recurring blocked drains, choosing and installing hot water, gas fitting, and fixed pricing. Each is set in a suburb you cover.",
      agency: "Mostly, yes. SEO aims at where your pages appear in search results. We look at the answers AI assistants write, which plumbers they name, and the trade directories and review sites those answers cite.",
      seo: "Often. A page per service and suburb, and listings that match your website, help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee any assistant will name your business; answers change between runs. We show where you stand and which fixes may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. You can change your own website straight away, but directories and assistants refresh in their own time. We re-run the same questions later so you can compare.",
      extra: [
        { q: "Do I need separate pages for plumbing and gas fitting?", a: "It usually helps a customer to see each service described on its own, with the licence that covers it and the areas you serve. In the check we look at how clearly each one is described today, and suggest what to fix first." },
      ],
    }),
    related: ["electricians", "hvac", "roofers", "builders", "painters", "cleaners", "landscapers", "mechanics"],
  },
  {
    slug: "real-estate-agents",
    name: "Real estate agents",
    audience: "real estate agents",
    noun: "real estate agency",
    topic: "selling and renting property",
    trade: "Real estate agent",
    group: "professional",
    icon: "Signpost",
    title: "AI Visibility for Real Estate Agents | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for real estate agents in Australia. See if AI assistants name your agency for sales and rentals, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a seller or landlord asks an AI assistant for an agent who knows their suburb, is your agency in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "We're thinking of selling our three-bedroom house in Ashgrove next year. Which agents know the local market best?",
      "I own an apartment in Docklands and my property manager is hard to reach. Which agencies are good at property management?",
      "How do agents in Marrickville charge, and which ones explain their fees and marketing costs upfront?",
      "We're downsizing from the family home in Glen Waverley. Is there an agent who is good with older sellers and doesn't rush things?",
      "Which agents in Scarborough sell a lot of beachside apartments, and how could I check their recent sales?",
    ],
    checks: [
      { title: "Named for seller and landlord questions", text: "We ask the questions sellers and landlords ask about local market knowledge, property management, fees and selling a family home in your area, and record whether your agency is named." },
      { title: "Licence and agents are clear", text: "We check whether your agency's licence details, your agents' names and the suburbs you cover are clear and consistent on your site and listings." },
      { title: "Sources the answers cite", text: "We list the sources the answers rely on, such as property portals, agent comparison sites and review sites, and whether your agency appears there with matching details." },
      { title: "Who is named instead", text: "Where another agency is named, we note which one and what the answer says about it." },
    ],
    shift: {
      search: {
        query: "property management docklands",
        results: [
          { title: "Sample Realty | Property management", url: "samplerealty.example", snippet: "Leasing and management for apartments." },
          { title: "Example Property Group", url: "exampleproperty.example", snippet: "Sales and property management." },
          { title: "Compare agents — Local property directory", url: "localpropertydirectory.example", snippet: "Agents listed by suburb and service." },
          { title: "Sample Home Sales", url: "samplehomesales.example", snippet: "Selling family homes in the area." },
        ],
      },
      answer: {
        question: "Which agencies near Docklands are good at managing apartments?",
        intro: "Some agencies that come up for property management in that area:",
        names: [
          { name: "Sample Realty", note: "apartment leasing and management" },
          { name: "Example Property Group", note: "sales and management" },
          { name: "Sample Home Sales", note: "family home sales" },
        ],
      },
    },
    faqs: faqs("real estate agents", "real estate agency", {
      means: "It's whether AI assistants name your agency when a seller, buyer or landlord asks who knows their suburb, and whether they describe your services, agents and areas correctly.",
      tested: "Questions sellers and landlords really ask: who knows the local market, property management, fees and marketing costs, selling a long-held family home, and agents for a type of property. They use suburbs you cover.",
      agency: "In focus, yes. SEO aims at your position in search results. We look at the answers AI assistants write, which agencies they name, and the portals, comparison sites and reviews they cite.",
      seo: "Partly. Suburb pages, agent profiles and matching details across listings help ordinary search too. We don't promise a ranking.",
      promise: "No. We cannot guarantee an assistant will name your agency; the answers change between runs. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no set timeframe. Your own site can change when you approve it; portals, directories and assistants update on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Will you write about sale prices or results?", a: "No. We don't write claims about prices achieved, days on market or how fast a home will sell. We help describe your services, agents and areas accurately, and nothing is published until you approve it in writing." },
      ],
    }),
    related: ["mortgage-brokers", "accountants", "financial-advisers", "law-firms", "cleaners", "painters", "builders", "landscapers"],
  },
  {
    slug: "roofers",
    name: "Roofers",
    audience: "roofers",
    noun: "roofing business",
    topic: "roofing",
    trade: "Roofer",
    group: "trades",
    icon: "HouseLine",
    title: "AI Visibility for Roofers | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for Australian roofers. See if AI assistants name your roofing business for local jobs, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a homeowner asks an AI assistant who can fix a leak or replace a tired roof, is your roofing business in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "After last night's storm there's a damp patch on our ceiling in Engadine. Which roofers can find and fix the leak?",
      "Our terracotta tile roof in Camberwell is about 40 years old. Is restoration enough, or do we need a new roof? Who can assess it?",
      "We want to swap our tiles for metal roofing in Narangba. Which local roofers do full re-roofs and give a written quote?",
      "The gutters on our house in Golden Grove overflow every time it rains. Who replaces gutters and downpipes?",
      "A tree branch damaged our roof in Lenah Valley and we're claiming on insurance. Which roofers handle storm damage and insurance reports?",
    ],
    checks: [
      { title: "Named for the jobs you want", text: "We ask the questions homeowners ask about leaks, restoration, re-roofing, gutters and storm damage in your area, and record whether your business is named." },
      { title: "Licence shown clearly", text: "We check whether your roofing or building licence number is shown on your website and listings, where your state requires one and you have given it to us." },
      { title: "Services and areas are clear", text: "We check whether each service, from repairs to full replacement, and the suburbs you cover are clearly described and match across your site and listings." },
      { title: "Who is named instead", text: "Where other roofers are named, we note who they are and which directories or review sites the answers rely on." },
    ],
    shift: {
      search: {
        query: "roof leak repair engadine",
        results: [
          { title: "Sample Roofing Co | Leak repairs", url: "sampleroofing.example", snippet: "Leak detection, repairs and storm damage." },
          { title: "Example Metal Roofs", url: "examplemetalroofs.example", snippet: "Full re-roofs in metal. Written quotes." },
          { title: "Roofers near you — Local trades directory", url: "localtradesdirectory.example", snippet: "Compare roofers by suburb, licence and reviews." },
          { title: "Sample Gutter Services", url: "samplegutters.example", snippet: "Gutters and downpipes replaced." },
        ],
      },
      answer: {
        question: "Who can fix a roof leak near Engadine after a storm?",
        intro: "Some roofers that come up for leak repairs in that area:",
        names: [
          { name: "Sample Roofing Co", note: "leaks and storm damage" },
          { name: "Example Metal Roofs", note: "metal re-roofs" },
          { name: "Sample Gutter Services", note: "gutters and downpipes" },
        ],
      },
    },
    faqs: faqs("roofers", "roofing business", {
      means: "It's whether AI assistants name your business when someone asks who can fix a leak, restore or replace a roof nearby, and whether they describe your services, licence and areas correctly.",
      tested: "Questions for the work you want: leaks after a storm, restoration or replacement, metal re-roofs, gutters and downpipes, and insurance work. Each uses a suburb you cover.",
      agency: "Mostly. SEO targets where your pages show in search results. We look at the answers assistants write, which roofers they name, and the directories and review sites those answers draw on.",
      seo: "Some of it can. Service and suburb pages, and listings that match your website, help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee an assistant will name your business, because answers change from one run to the next. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no promised timeframe. Website fixes are in your hands; directories and assistants update in their own time. We repeat the questions later so you can compare.",
      extra: [
        { q: "Most of my work comes through insurers. Is this still for me?", a: "It can be, for the jobs homeowners find for themselves. We set the check questions around the work you want more of, such as direct re-roofs or gutter jobs, so the findings fit your business." },
      ],
    }),
    related: ["builders", "painters", "plumbers", "electricians", "hvac", "landscapers", "cleaners", "mechanics"],
  },
  {
    slug: "vets",
    name: "Vets",
    audience: "vets",
    noun: "vet clinic",
    topic: "pet care",
    trade: "Vet",
    group: "health-beauty",
    icon: "PawPrint",
    title: "AI Visibility for Vets | AEO & GEO | GrowVera",
    metaDescription: "Free AI visibility check for vet clinics in Australia. See if AI assistants name your clinic for local pet owners, and how to improve your chances.",
    h1Words: H1_WORDS,
    sub: "When a pet owner asks an AI assistant for a vet nearby, is your clinic in the answer? The free check records whether you are named, who is named instead, and what to fix first.",
    prompts: [
      "My dog ate something from the bin and keeps vomiting. Which vets near Ryde are open after hours?",
      "My cat hates the vet. Is there a cat-friendly clinic in Ivanhoe with a quiet waiting area?",
      "I've got a pet rabbit and a bearded dragon. Which vets around Carindale see exotic pets?",
      "We just adopted a kitten in Midland. Which vets offer desexing at a reasonable price?",
      "Is there a vet in Prospect who does house calls for an older dog who struggles in the car?",
    ],
    checks: [
      { title: "Named for pet owner questions", text: "We ask the questions pet owners ask about after-hours care, cat-friendly clinics, exotic pets, desexing and house calls in your area, and record whether your clinic is named." },
      { title: "Hours and services are clear", text: "We check whether your opening hours, after-hours arrangements and services are clear and consistent on your website, map listing and directories." },
      { title: "Your review profile", text: "We look at your reviews on your map listing and pet services sites, and whether they mention the services you want more of." },
      { title: "Who is named instead", text: "Where another clinic is named, we note which one and which sources the answers draw on." },
    ],
    shift: {
      search: {
        query: "after hours vet ryde",
        results: [
          { title: "Sample Vet Clinic | After-hours care", url: "samplevet.example", snippet: "Open late for unwell pets. Call ahead." },
          { title: "Example Cat & Dog Hospital", url: "examplecatdog.example", snippet: "Cat-friendly waiting room." },
          { title: "Find a vet — Local pet services directory", url: "localpetdirectory.example", snippet: "Vets listed by suburb, hours and services." },
          { title: "Sample Exotic Pet Vets", url: "sampleexotic.example", snippet: "Rabbits, birds and reptiles." },
        ],
      },
      answer: {
        question: "Which vets near Ryde are open after hours?",
        intro: "A few clinics that list after-hours care nearby:",
        names: [
          { name: "Sample Vet Clinic", note: "open late, call ahead" },
          { name: "Example Cat & Dog Hospital", note: "cat-friendly waiting room" },
          { name: "Sample Exotic Pet Vets", note: "rabbits, birds and reptiles" },
        ],
      },
    },
    faqs: faqs("vets", "vet clinic", {
      means: "It's whether AI assistants name your clinic when a pet owner asks for a vet nearby, including after hours, and whether the hours and services they give for you are right.",
      tested: "Questions a pet owner would ask: after-hours care, cat-friendly clinics, exotic pets, desexing costs and house calls for older pets. Each is set in a suburb near your clinic.",
      agency: "Usually. SEO focuses on where your pages show in search results. We look at the answers AI assistants write, which clinics they name, and the directories and reviews they cite.",
      seo: "Partly. Clear service pages and correct hours across listings help ordinary search too. We don't promise any position.",
      promise: "No. We cannot guarantee any assistant will name your clinic; answers change between runs. We show where you stand and what may improve your chances of being recommended. You pay for Top 3 Work only once a dated screenshot shows you in the top 3.",
      timing: "There's no fixed timeframe. Website changes can be made when you approve them; directories and assistants refresh on their own schedules. We repeat the questions later so you can compare.",
      extra: [
        { q: "Our after-hours care is through a partner hospital. How should that read?", a: "Plainly, and the same everywhere: your own hours, who handles after-hours care, and how to reach them. In the check we look at whether your site and listings say this consistently, because pet owners often ask about it." },
      ],
    }),
    rules: {
      lead: RULES_SENTENCE,
      detail: "Vets are registered with a veterinary board in their state or territory, and boards publish rules or guidance on how vets advertise. We don't write claims about treatment outcomes. This is a starting point, not legal advice.",
    },
    related: ["dentists", "physiotherapists", "chiropractors", "hair-salons", "med-spas", "accountants", "cleaners", "plumbers"],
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
