import type { ScorecardNumbers } from "../../src/lib/qualify";

export type AuditTier = "mini" | "full";

export interface AuditSubject {
  leadId: string;
  business: string;
  trade: string;
  suburb: string;
  website?: string | null;
  phone?: string;
  /**
   * Data the visitor gave for the requested Scorecard (v2). Absent on outreach
   * mini-checks, which use public data only (see outreachSubject in deliver.ts).
   */
  requested?: {
    numbers?: ScorecardNumbers;
    responseTest?: { consentAt: string; dueAt: string; minutes?: number };
  };
}

export interface AuditPrompt {
  id: string;
  text: string;
  intent: string;
}

export interface EngineAnswer {
  engine: string;
  promptId: string;
  prompt: string;
  run: number;
  /** Answer text (truncated for storage). */
  text: string;
  citations: string[];
  /** Businesses the answer recommends, in order. */
  recommended: string[];
  mentioned: boolean;
  /** 1-based position among recommended businesses, null if not listed. */
  position: number | null;
  error?: string;
  simulated?: boolean;
}

export interface GbpFacts {
  found: boolean;
  name?: string;
  rating?: number;
  reviews?: number;
  hasHours?: boolean;
  website?: string;
  phone?: string;
}

export interface SiteFacts {
  url?: string;
  reachable: boolean;
  https: boolean;
  title?: string;
  metaDescription?: string;
  schemaTypes: string[];
  hasLocalBusinessSchema: boolean;
  hasFaq: boolean;
  mentionsSuburb: boolean;
  mentionsTrade: boolean;
  phoneOnPage: boolean;
  llmsTxt: boolean;
  /** Crawler user agent → allowed to fetch "/"? */
  aiCrawlers: Record<string, boolean>;
  /** Optional so stored records made before these checks still load. */
  /** A tel: link in the HTML. */
  hasTapToCall?: boolean;
  /** A <form> that holds a phone or email input. */
  hasEnquiryForm?: boolean;
  /** A link whose text matches quote|enquir|contact|book, in the first third of the HTML. */
  quotePathOnHome?: boolean;
}

/** One nearby business from the Places lookup, for the Google profile comparison. */
export interface NearbyFacts {
  name: string;
  rating?: number;
  reviews?: number;
}

export interface CompetitorFacts {
  name: string;
  mentions: number;
  rating?: number;
  reviews?: number;
}

export interface Fix {
  priority: 1 | 2 | 3;
  horizon: 30 | 60 | 90;
  title: string;
  why: string;
  how: string;
  owner: "GrowVera" | "You";
  /** Who does it: the owner alone (diy), the one-off enquiry fix, or a monthly plan. */
  offer: "diy" | "enquiry-fix" | "monthly";
}

export interface AuditScore {
  overall: number; // 0–100
  visibility: number; // 0–100
  technical: number; // 0–100
  shareOfAnswer: number; // 0–1
  perEngine: Record<string, { share: number; visibility: number; answered: number }>;
}

export interface AuditResult {
  tier: AuditTier;
  subject: AuditSubject;
  createdAt: string;
  prompts: AuditPrompt[];
  engines: string[];
  answers: EngineAnswer[];
  gbp: GbpFacts;
  site: SiteFacts;
  /** Optional so stored records made before the nearby lookup still load. */
  nearby?: NearbyFacts[];
  competitors: CompetitorFacts[];
  citedDomains: { domain: string; count: number }[];
  score: AuditScore;
  fixes: Fix[];
  summary: string;
  /** Business Profile suspension-risk flags from public data. Optional so stored records still load. */
  gbpRisk?: { flag: string; detail: string }[];
  costUsd: number;
  simulated: boolean;
}
