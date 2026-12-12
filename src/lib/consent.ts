/**
 * Consent wording for the Scorecard form. The text lives here, not in
 * Airtable: a stored `ConsentText` of `consent-v3` means the visitor saw
 * exactly the CONSENT_V3 labels. Change a label and you must add a new version
 * id; never edit a published version in place.
 *
 * Spam Act 2003 (Cth): marketing email needs express consent, so the
 * marketing box is optional and starts unticked. The result is implied by
 * sending the form: the visitor asks for the Scorecard by submitting it, so
 * there is no separate required box (consent-v3).
 */
export const CONSENT_VERSION = "consent-v3";

/** Shown until 9 Dec 2026. Kept so stored `consent-v1` rows can be read. */
export const CONSENT_V1 = {
  result: "Email me the result of my free AI visibility check.",
  marketing: "Also send me occasional emails about improving my AI visibility. I can unsubscribe at any time.",
} as const;

/** Shown from 9 Dec 2026 until the single-step form (installer Scorecard, required result box). Kept for stored `consent-v2` rows. */
export const CONSENT_V2 = {
  result: "Email me the result of my free Scorecard.",
  marketing: "Also send me occasional emails from GrowVera about enquiries, quotes and Google reviews. I can unsubscribe at any time.",
} as const;

/** Shown from the single-step Scorecard form (src/components/ScorecardForm.tsx). */
export const CONSENT_V3 = {
  result: "By sending, you ask us to email your Scorecard.",
  marketing: "Also send me occasional emails about enquiries, quotes and Google reviews. I can unsubscribe at any time.",
} as const;

/** The labels the form shows now, matching CONSENT_VERSION. */
export const CONSENT_LABELS = CONSENT_V3;

export interface ConsentRecord {
  ConsentResult: boolean;
  ConsentMarketing: boolean;
  ConsentAt: string;
  ConsentText: string;
}

const yes = (v: unknown) => v === true || v === "true" || v === "on";

export type ConsentCheck = { ok: true; value: ConsentRecord } | { ok: false; error: string };

/**
 * Server-side check of the consent the browser sent. Time and wording id come
 * from the server. Only consent-v3 is accepted: older wording is rejected so a
 * stale page is reloaded rather than stored against the wrong text.
 */
export function validateConsent(body: Record<string, unknown>, now = new Date()): ConsentCheck {
  if (body.consentVersion !== CONSENT_VERSION) return { ok: false, error: "This form is out of date. Please reload the page and try again." };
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
