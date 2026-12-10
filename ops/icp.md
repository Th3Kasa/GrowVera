# Ideal customer profile: installers (owner decision, 10 Dec 2026)

Who we find, qualify and write to. The code in `pipeline/leadgen/icp.ts` holds the same lists. When this file changes, change that file in the same PR. Plan: `docs/growth/PLAN.md`. Build order: `docs/growth/handover.md`, section A.

## Target

Solar and battery installers, and ducted-HVAC (ducted air conditioning) installers. Trade queries used for discovery:

- "solar installer"
- "ducted air conditioning installer"

## Area

Sydney growth corridors. Each corridor is searched by its `searchArea`, and the suburbs are the places we expect the listing to name.

| Corridor | Search area | Example suburbs |
|---|---|---|
| Penrith | Penrith NSW | Penrith, Kingswood, Cranebrook, St Marys, Emu Plains |
| Blacktown | Blacktown NSW | Blacktown, Marsden Park, Rouse Hill, Schofields, Doonside |
| Campbelltown | Campbelltown NSW | Campbelltown, Ingleburn, Leumeah, Minto, Macquarie Fields |
| The Hills | Castle Hill NSW | Castle Hill, Baulkham Hills, Kellyville, Bella Vista, Norwest |

That is 2 trades × 4 corridors = 8 targets, listed in `pipeline/targets.json`.

## Fit

- Has its own website (a domain the installer controls, not a social page).
- Has between **15 and 120 Google reviews**. Review counts are used **in memory, for scoring only**. They are never stored and never quoted. Google Maps Platform Terms 3.2.3 bar copying or caching reviews and business details from Places; only the `place_id` may be kept.
- Trades in the target trade, from the website or the listing.

## Disqualifiers

Skip the business before scoring if any of these apply.

- **National brands and franchise networks.** The editable list is below and in `excludedBrands` in `pipeline/leadgen/icp.ts`. Matched as whole words, case-insensitive.
- **Existing clients** (anyone with a GrowVera order or an open client record).
- **On the suppression list** (see Do-not-contact below).
- **Fewer than 10 Google reviews.**
- **No own website**, or only a Facebook or Instagram page. Those count as "no site".

### Excluded brands (owner edits this list)

- Origin Energy
- AGL
- EnergyAustralia
- Harvey Norman
- Bunnings
- Jim's
- Tesla
- Solar Choice

## Pain indicators

Each indicator is either **quotable** (a neutral fact we may state in a letter, with the date we saw it) or **scoring-only** (used to rank, never written in a letter).

Quotable, as neutral facts:

- No tap-to-call (`tel:`) link on the phone view of the site.
- No enquiry form or online booking on the site.
- The listed website is missing, broken or shows a different business.

Scoring-only:

- Google Ads tag present (`googleadservices\.com|AW-\d{6,}|googleads\.g\.doubleclick\.net`).
- Meta pixel present (`connect\.facebook\.net/[^"']{0,300}fbevents\.js|fbq\(`).
- Google Tag Manager present (`googletagmanager\.com/gtm\.js|GTM-[A-Z0-9]+`).

A tag means tracking is installed. It does not prove spend. Static HTML misses tags that JavaScript injects. Every check records that limit.

## Won and lost patterns

- **Won:** none yet.
- **Lost:** none yet.

Record outcomes per signal as calls and consents come in. Do not draw conclusions from fewer than a batch's worth of outcomes.

## Do-not-contact

- Suppression events are kept in the local lead store (`pipeline/.leadgen/`, git-ignored) and in the Airtable `Suppression` table. A business on either is never written to, called or emailed again.
- Opt-out keywords are handled before any classifier. Suppression is applied within 2 business days.
- Do Not Call Register: every number is washed before a call, and the wash must be less than 30 days old.

## Contact rules

1. **Letter first.** A posted letter is the first contact. Nothing is emailed cold.
2. **Permission call.** On days 4 to 6 after posting, a call to a number washed against the Do Not Call Register within the last 30 days. The call asks permission to send more information. It does not sell.
3. **Email only after express consent.** Consent is one of: the marketing box on our form, a clear yes on a call, or a reply. The consent is recorded per channel, append-only, with its date and wording.
4. Follow-ups are at day +3 and day +8 after the first contact, then they stop.
5. No postal address (for example, a service-area business with no shop address): hold the lead in the queue. Do not call it first without the owner's decision.

No cold email, ever (owner decision, 11 Nov 2026).
