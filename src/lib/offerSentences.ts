/**
 * Offer sentences approved by WS2 for outreach and site use (16 Dec 2026, booked-visits pivot). Each must pass findBannedClaims unaided; see scripts/claims-check.ts. Change only with WS2.
 */
import { DEFAULT_TARGET, WINDOW_DAYS } from "./founding";

const TARGET = String(DEFAULT_TARGET);
const DAYS = String(WINDOW_DAYS);

export const OFFER_WHAT_WE_DO = "We help solar, battery and HVAC installers reply to homeowner enquiries fast and book quote visits.";

export const OFFER_FEASIBILITY_FRAGMENT = `the arithmetic for ${TARGET} booked quote visits (assumptions shown, not a forecast)`;

export const OFFER_TRIAL_FRAGMENT = `${TARGET} booked quote visits in ${DAYS} days, free until they're counted`;

export const OFFER_PLACES_LINE = `Places are limited; I'll tell you if one is open. The free trial is ${TARGET} booked quote visits in ${DAYS} days, free until they're counted. No guarantee.`;

export const OFFER_TRIAL_ASK = `tell me about the free ${TARGET}-visit trial`;

export const OFFER_HOW_IT_WORKS = "we run Meta ads in your own ad account, you pay Meta directly, and we set up the instant reply and booking";

export const OFFER_REBATE_LINE = "The government has announced the battery rebate steps down on 1 March 2027 and again on 1 April 2027, subject to regulations being made.";

export const OFFER_REBATE_SOURCE = "https://minister.dcceew.gov.au/bowen/media-releases/sustainable-changes-provide-ongoing-support-labors-successful-cheaper-home-batteries";

export const OFFER_TEST_ENQUIRY_FRAGMENT = "how fast you reply to a test enquiry (with your OK)";

/** Every offer text above, except the source URL. */
export const OFFER_SENTENCES: readonly string[] = [
  OFFER_WHAT_WE_DO,
  OFFER_FEASIBILITY_FRAGMENT,
  OFFER_TRIAL_FRAGMENT,
  OFFER_PLACES_LINE,
  OFFER_TRIAL_ASK,
  OFFER_HOW_IT_WORKS,
  OFFER_REBATE_LINE,
  OFFER_TEST_ENQUIRY_FRAGMENT,
];
