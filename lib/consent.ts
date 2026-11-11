/**
 * Consent wording for the free-check form. The text lives here, not in
 * Airtable: a stored `ConsentText` of `consent-v1` means the visitor saw
 * exactly these labels. Change a label and you must add a new version id;
 * never edit a published version in place.
 *
 * Spam Act 2003 (Cth): marketing email needs express consent, so the
 * marketing box is optional and starts unticked. The result box is required
 * because the free check is delivered by email.
 */
export const CONSENT_VERSION = "consent-v1";

export const CONSENT_V1 = {
  result: "Email me the result of my free AI visibility check.",
  marketing: "Also send me occasional emails about improving my AI visibility. I can unsubscribe at any time.",
} as const;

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
  if (!yes(body.consentResult)) return { ok: false, error: "Please tick the box to confirm you want the result emailed to you. We can't send the check without it." };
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
