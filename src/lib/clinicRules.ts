/**
 * Clinic advertising patterns for registered health practitioners (legal audit
 * C3, 18 Nov 2026). Not legal advice.
 *
 * Source: growvera-kit/brand/clinic-rules.json (the private workspace repo),
 * copied here word for word on 19 Nov 2026 so this repo never reads the other
 * one. If that file changes, copy the new patterns here.
 *
 * Used by scripts/landing-check.ts (industry data for the health pages) and
 * scripts/seo-html-check.mjs (the rendered dentists page).
 */
export interface ClinicRule {
  id: string;
  pattern: RegExp;
  why: string;
}

export const CLINIC_RULES: readonly ClinicRule[] = [
  {
    id: "prescription medicine: brand or generic",
    pattern: /\b(?:botox|dysport|xeomin|botulinum|toxin|juvederm|restylane|dermal\s+fillers?|lip\s+fillers?|fillers?)\b/i,
    why: "Prescription-only medicines cannot be advertised to the public (Therapeutic Goods Act s42DL).",
  },
  {
    id: "prescription medicine: euphemism",
    pattern: /\b(?:anti[\s-]*wrinkle(?:\s+injections?)?|wrinkle\s+relaxers?|muscle\s+relaxing\s+injections?|cosmetic\s+injectables?|injectables?|tox)\b/i,
    why: "TGA treats euphemisms for prescription medicines as advertising them.",
  },
  {
    id: "testimonial or review quote",
    pattern: /\b(?:testimonials?|what\s+(?:our|my)\s+(?:clients|patients)\s+say|5[\s-]*star\s+reviews?|★★★★★|rated\s+\d(?:\.\d)?\s*(?:\/|out\s+of)\s*5)\b/i,
    why: "Advertising a regulated health service may not use testimonials (National Law s133).",
  },
  {
    id: "before and after",
    pattern: /\bbefore[\s-]*(?:and|&|\/)[\s-]*after\b/i,
    why: "Before-and-after framing is restricted for health and cosmetic services (AHPRA guidelines).",
  },
  {
    id: "outcome or safety claim",
    pattern: /\b(?:painless|pain[\s-]*free|risk[\s-]*free|no\s+side[\s-]*effects|100%\s+safe|completely\s+safe|permanent\s+results?|instant\s+results?|cure[sd]?)\b/i,
    why: "Outcome and safety claims are misleading for health services (National Law s133, ACL s18).",
  },
];

export interface ClinicHit {
  rule: string;
  match: string;
}

export function findClinicIssues(text: string): ClinicHit[] {
  const hits: ClinicHit[] = [];
  for (const rule of CLINIC_RULES) {
    for (const m of text.matchAll(new RegExp(rule.pattern.source, `${rule.pattern.flags.replace("g", "")}g`))) hits.push({ rule: rule.id, match: m[0] });
  }
  return hits;
}
