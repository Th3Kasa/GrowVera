/**
 * Proof slots for the redesign. Every array is empty on purpose.
 *
 * A slot renders nothing unless the fields below are filled with real,
 * consented material. Do not add sample company names, stock photos,
 * lorem ipsum, invented counts, ratings or logos.
 *
 * Slots: ClientLogos, CaseStudies, Testimonials, Reviews, Counters, Video,
 * LeadMagnet, PartnerBlock, FounderPhoto, FounderBio, SocialLinks.
 */

export interface ClientLogo {
  name: string;
  src: string;
  /** ISO date (YYYY-MM-DD) written permission was given. */
  permissionDate: string;
}

export interface DatedAnswer {
  question: string;
  answer: string;
  /** ISO date the answer was recorded. */
  recordedOn: string;
}

export interface CaseStudy {
  clientName: string;
  consentDate: string;
  questions: readonly string[];
  before: readonly DatedAnswer[];
  after: readonly DatedAnswer[];
  /** A causal claim is never rendered. */
  causalClaim: false;
}

export interface Testimonial {
  exactWords: string;
  name: string;
  date: string;
  consentDate: string;
}

export interface Review {
  text: string;
  author: string;
  date: string;
  sourceUrl: string;
  incentivised: false;
  gated: false;
}

export interface LiveCounters {
  source: "live-store";
  checksCompleted: number;
}

export interface WalkthroughVideo {
  src: string;
  captions: string;
  title: string;
}

export interface LeadMagnetAsset {
  title: string;
  file: string;
  privacyNote: string;
}

export interface FounderPhoto {
  src: string;
  alt: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

const isoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export const PROOF = {
  clientLogos: [] as readonly ClientLogo[],
  caseStudies: [] as readonly CaseStudy[],
  testimonials: [] as readonly Testimonial[],
  reviews: [] as readonly Review[],
  /** Null until a live store computes the number. Never type a count here. */
  counters: null as LiveCounters | null,
  video: null as WalkthroughVideo | null,
  leadMagnet: null as LeadMagnetAsset | null,
  /** Phase C partner terms are not approved. */
  partnerApproved: false,
  founderPhoto: { src: "/founder/basem-2026-12-v2.webp", alt: "Basem, founder of GrowVera" } as FounderPhoto | null,
  /** Owner-supplied bio. Hidden until then. */
  founderBio: null as string | null,
  /** Full name as Basem wants it shown. Blocked by the legal-name rule in src/lib/claims.ts until Basem decides (WS1 PR). */
  founderName: null as string | null,
  socialLinks: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/basem-morkos/" },
    { label: "GitHub", href: "https://github.com/Th3Kasa" },
  ] as readonly SocialLink[],
};

export function readyLogos(logos: readonly ClientLogo[]): ClientLogo[] {
  const ready = logos.filter((logo) => logo.name.trim() && logo.src.trim() && isoDate(logo.permissionDate));
  return ready.length >= 3 ? ready : [];
}

export function readyCases(cases: readonly CaseStudy[]): CaseStudy[] {
  return cases.filter(
    (item) =>
      item.causalClaim === false &&
      item.clientName.trim() &&
      isoDate(item.consentDate) &&
      item.questions.length > 0 &&
      item.before.length > 0 &&
      item.after.length > 0 &&
      [...item.before, ...item.after].every((row) => row.question.trim() && row.answer.trim() && isoDate(row.recordedOn)),
  );
}

export function readyTestimonials(items: readonly Testimonial[]): Testimonial[] {
  return items.filter((item) => item.exactWords.trim() && item.name.trim() && isoDate(item.date) && isoDate(item.consentDate));
}

export function readyReviews(items: readonly Review[]): Review[] {
  return items.filter(
    (item) => item.incentivised === false && item.gated === false && item.text.trim() && item.author.trim() && item.sourceUrl.trim() && isoDate(item.date),
  );
}

export function readyCounters(counters: LiveCounters | null): LiveCounters | null {
  if (!counters || counters.source !== "live-store" || !Number.isFinite(counters.checksCompleted)) return null;
  return counters;
}
