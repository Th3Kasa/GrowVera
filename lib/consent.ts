/**
 * Consent wording for the free-check form. The text lives here, not in
 * Airtable: a stored `ConsentText` of `consent-v2` means the visitor saw
 * exactly the CONSENT_V2 labels (`consent-v1`, CONSENT_V1, before 9 Dec 2026).
 * Change a label and you must add a new version id; never edit a published
 * version in place.
 *
 * Spam Act 2003 (Cth): marketing email needs express consent, so the
 * marketing box is optional and starts unticked. The result box is required
 * because the free check is delivered by email.
 */
export const CONSENT_VERSION = "consent-v2";

/** Shown until 9 Dec 2026. Kept so stored `consent-v1` rows can be read. */
export const CONSENT_V1 = {
  result: "Email me the result of my free AI visibility check.",
  marketing: "Also send me occasional emails about improving my AI visibility. I can unsubscribe at any time.",
} as const;

/** Shown from 9 Dec 2026 (installer Scorecard). */
export const CONSENT_V2 = {
  result: "Email me the result of my free Scorecard.",
  marketing: "Also send me occasional emails from GrowVera about enquiries, quotes and Google reviews. I can unsubscribe at any time.",
} as const;

/** The labels the form shows now, matching CONSENT_VERSION. */
export const CONSENT_LABELS = CONSENT_V2;

export interface ConsentRecord {
  ConsentResult: boolean;
  ConsentMarketing: boolean;
  ConsentAt: string;
  ConsentText: string;
}

const yes = (v: unknown) => v === true || v === "true" || v === "on";

export type ConsentCheck = { ok: true; value: ConsentRecord } | { ok: false; error: string };

/** Server-side check of the consent the browser sent. Time and wording id come from the server. */
export function validateConsent(body: Record<string, unknown>, now = new Date()): ConsentCheck {
  if (body.consentVersion !== CONSENT_VERSION) return { ok: false, error: "This form is out of date. Please reload the page and try again." };
  if (!yes(body.consentResult)) return { ok: false, error: "Please tick the box to confirm you want the result emailed to you. We can't send the Scorecard without it." };
  return {
    ok: true,
    value: {
      ConsentResult: true,
      ConsentMarketing: yes(body.consentMarketing),
      ConsentAt: now.toISOString(),
      ConsentText: CONSENT_VERSION,
    },
  };
}
