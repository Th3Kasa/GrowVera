# WS3: Legal and compliance

**Goal:** by 23 Dec 2026 the privacy policy describes the real system, the terms carry none of the cancellation features the ACCC is targeting, and Basem has a one-hour legal-check pack. Owned files: see `PLAN.md`. Not legal advice; the pack goes to a lawyer before 12 Jan.

## Facts (report, 13 Dec 2026; re-check each)

- **Spam Act 2003.** Inferred consent only when a business conspicuously publishes a work address without a "no marketing" statement and the message relates to the recipient's work. s22(2): harvesting software is a breach only when connected to messages that break the consent rules. Sender must prove consent (store URL, date, snapshot). Every email: accurate sender (GrowVera, ABN 50 329 139 726, a contact address) and a working unsubscribe; withdrawal effective within 5 business days (GrowVera promises 2). No "may I email you?" openers. Past customers are not automatic consent (ACMA, SpinTel A$653,400, Nov 2026).
- **Calls:** none. ACMA began remaking the telemarketing standard on 9 Dec 2026 (AI-voice disclosure proposed); current standard expires 1 Apr 2027.
- **Privacy Act:** small-business exemption under A$3M turnover unless trading in personal info. Tranche 2 direct-marketing reforms (exposure draft 31 Aug 2026) not law.
- **ACCC 2026-27 priorities:** automatic renewals, early-termination fees, non-cancellation clauses. Unfair-terms penalties for small-business contracts since Nov 2023.
- **SMS sender ID register** live since 1 Jul 2026; IDs need an ABN, registered via each SMS provider.
- **Reviews:** never gate, incentivise or fake (Google policy, SolarQuotes rejects fake reviews).

## Current text (verified 12 Dec)

- Privacy (`src/app/privacy/page.tsx:118-142`) names Airtable (US), Zoho Mail (AU), Vercel and Cloudflare (US), GitHub, Google Places, "AI assistant providers", "OpenRouter (or Anthropic)" with possible processing in China, Cal.com, Stripe. Collection at :52, :99 (own site, home + up to 3 pages, evidence kept, 1 email + 2 follow-ups). Opt-outs within 2 business days (:110). Mentions "if you tell us by phone" (:110) though there's no public phone. PR #52 (in this base) added which decisions the software makes.
- Terms: no renewal reminder (3(b):49); one-sided change clause (cl.17); cl.16 lets either side end for breach but nothing waives the remaining minimum if GrowVera breaches.
- Disclaimer: refund wording could read as "no refunds at all".

## Changes

1. **Privacy rewrite to the real stack.** Take the final list from WS4's PR (expected: Cloudflare Workers + D1 (AU/region per their docs), Instantly (US), InboxKit/Google Workspace inboxes, Zoho Mail for growvera.com.au, Google Places API, ABN Lookup, freellmapi → Google Gemini (pinned model, where processed), Anthropic Claude (Haiku/Sonnet backup and checks), GitHub Actions, Cal.com, Stripe, ScrapeCreators/last30days only if prospect data touches them (it shouldn't)). Remove what's no longer used (Airtable once D1 is live, Vercel after cutover, OpenRouter). Add: retention period for outreach records, a prospects' rights line (businesses we email can ask what we hold and ask us to delete it, except the suppression record we must keep), the evidence we keep per address, the "no unsolicited messages" refusal check, the approval rule (first 3 emails approved by Basem, then automatic with weekly spot checks), the consented response test for Scorecard v2. Drop the phone line.
2. **Terms:** email 7 days before each renewal (build it: a scheduled job or Stripe webhook `invoice.upcoming` → `clientMail` reminder; tests); exit without penalty if terms change; remaining minimum waived if GrowVera breaches; cancellation takes effect at the end of the paid month; the on-time refund and month-1 exit from WS2's offer.
3. **Disclaimer:** refund rights for failed consumer guarantees unaffected.
4. **Legal-check pack** `docs/legal/2027-01-legal-check.md`: one page per question for the lawyer (inferred consent and the collector's rules, s22(2) exposure, sender block without a postal address (owner decision 11 Dec) vs "accurate contact info", the consented test enquiry, terms changes, privacy wording, SMS sender IDs for client work, reactivation campaigns). Each with the current wording and the exact clause.
5. Update `LegalDocument.tsx` "last updated" dates and `docs/growth/law-check.md`.

## Research questions (last30days, then web)

1. ACMA enforcement and spam actions in the last 30 days; any guidance on B2B cold email or AI-written email.
2. Telemarketing/research calls industry standard remake: consultation status and dates.
3. ACCC actions on auto-renewal and unfair contract terms in services (Nov-Dec 2026).
4. Privacy Act tranche 2: any bill introduced since Aug 2026?
5. Google Gemini API free-tier terms: does Google use free-tier inputs for training; data location. Instantly and InboxKit acceptable-use and data processing terms.
6. Google/Yahoo/Microsoft bulk-sender rule changes since Nov 2026 (the unconfirmed 1 Dec Google claim).

## Done when

- Privacy, terms and disclaimer match the actual system and the offer; dates updated; `seo:check` and `link-check` pass.
- Renewal reminder built with tests; no real email sent from a cloud session.
- Legal-check pack written. Basem to do: book the lawyer, bring the pack.
