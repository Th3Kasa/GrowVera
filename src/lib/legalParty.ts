/**
 * The legal party to the Terms (owner decision, 18 Nov 2026, after the legal-risk audit).
 *
 * GrowVera is a trading name, not a legal person, so the Terms must name the
 * sole trader who holds ABN 50 329 139 726. Everywhere else the public identity
 * stays the trading name and ABN only (owner decision on PR #23).
 *
 * The copy gate (src/lib/claims.ts) still bans the surname on every page. It lets
 * this exact line through only when a caller passes { allowLegalParty: true },
 * and only the /terms render does that.
 *
 * LEGAL_PARTY_NAME matches the ABN Lookup entity name "MORKOS, BASEM EZZAT"
 * (confirmed by the owner from ABN Lookup, record extracted 18 Nov 2026).
 */
export const LEGAL_PARTY_NAME = "Basem Ezzat Morkos";
export const LEGAL_PARTY_LINE = `${LEGAL_PARTY_NAME}, trading as GrowVera`;
