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
| Liverpool | Liverpool NSW | Liverpool, Casula, Prestons, Moorebank, Hoxton Park |
| Cabramatta and Fairfield | Fairfield NSW | Fairfield, Cabramatta, Canley Vale, Bonnyrigg, Smithfield |
| Gosford and the Central Coast | Gosford NSW | Gosford, Erina, Terrigal, Wyong, Tuggerah |
| Wollongong and the Illawarra | Wollongong NSW | Wollongong, Shellharbour, Corrimal, Dapto, Thirroul |

The last four were added by the owner on 10 Dec 2026, with surrounding suburbs. For the lead system that is 2 trades × 8 corridors = 16 searches (`pipeline/leadgen/icp.ts`; `LEADGEN_AREAS` and `LEADGEN_TRADES` narrow a run). The cell runner's `pipeline/targets.json` still lists the first 4 corridors.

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

Each indicator is either **quotable** (a neutral fact we may state in a letter or email, with the date we saw it) or **scoring-only** (used to rank, never written in a letter).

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

First contact is one cold email (owner decision, 10 Dec 2026). It reverses the 11 Nov 2026 "no cold email" rule. The legal reading is in `docs/growth/law-check.md`; the plan is in `docs/growth/PLAN.md`, last section. Commands are from `pipeline/leadgen/cli.ts`.

1. **Discover and grade.** `npm run leads -- discover --trade solar --corridor penrith` (official Places API). Each lead is checked against its own website and graded.
2. **Owner copies the address, by hand.** The owner opens the lead's own website, finds the business email on the contact page, checks there is no "no unsolicited messages" (or similar) statement next to it, and records it:
   `npm run leads -- contact add LEAD_ID --email ADDRESS --page URL --basis owner|role --no-refusal-statement --by Basem`
   - `--basis owner`: a sole trader's or owner's own address.
   - `--basis role`: the business's enquiries or sales address.
   - The system checks that the page is on the lead's own site, that the address is shown there, and that no refusal phrase is on the page. It refuses the record otherwise.
   - Or the collector finds it (owner decision 10 Dec 2026, later): `npm run leads -- collect` reads at most 4 pages of the lead's own site and accepts only a role address on its own domain or the only address published there, skipping any site with a refusal statement. It is address-harvesting software under Spam Act s4, lawful only under s22(2) because every email it feeds has inferred consent; `docs/growth/law-check.md` rows 3–5 and 12.
   - Never: a named staff member when a role address exists, a directory, social media, a guessed address, or a bought list or one scraped from anywhere but the installer's own site.
3. **Queue.** `npm run leads -- emails --by Basem` queues one first email for each graded lead that has an evidenced address. Items marked HELD wait for the owner's decision (for example, no usable name or postal address on the installer's own site).
4. **Approve, one at a time.** At `/admin/queue` (`LEADGEN_ADMIN=1 npm run dev`), or `npm run leads -- queue approve KEY --confirmed --by Basem`. Before approving, the owner opens the installer's site on a phone and checks the finding is still true. There is no approve-all.
5. **Send from the owner's own mailbox.** `npm run leads -- send KEY` prints the email and a mailto link. It sends nothing. It refuses to print until: the live Privacy Policy has the "If we contact your business first" section, `UNSUBSCRIBE_SECRET` is set, and the address is not suppressed. The owner sends the email, then runs `npm run leads -- queue posted KEY --by Basem`.
6. **Follow-ups.** `npm run leads -- followups --by Basem` queues day +3 and day +8, and only those. Each is approved and sent the same way. No more after day +8.
7. **Replies and opt-outs.** A STOP reply, or any other opt-out, means `npm run leads -- suppress LEAD_ID --reason "..." --by Basem`. Suppression is applied within 2 business days (the law allows 5). A bounce is suppressed with `--reason "bounced"`, and that address is never used again.
8. **Limits.** At most 20 first contacts a week (letters posted plus first emails sent in the last 7 days; enforced in code). One email, then at most two follow-ups.
9. **Optional, not in the main flow.** A posted letter (`npm run leads -- letters --by Basem`) and a permission call (a number washed against the Do Not Call Register within the last 30 days) are optional. The code for both remains.

Each email says where the address came from and when it was seen, carries the sender block, and has the STOP line and the signed unsubscribe link (see `docs/growth/law-check.md`, rows 8, 9 and 14). No claim is made that the recipient asked for it.

Cold email is allowed only as above (owner decision, 10 Dec 2026). The 11 Nov 2026 rule is superseded.
