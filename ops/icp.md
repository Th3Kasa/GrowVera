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

Each indicator is either **quotable** (a neutral fact we may state in an email, with the date we saw it) or **scoring-only** (used to rank, never written in an email).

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

## Contact rules

First contact is a three-email sequence sent through Instantly from the outreach domains (owner decisions 10-11 Dec 2026; launch plan `plans/2027-launch/ws4-outbound.md`). The legal reading is in `docs/growth/law-check.md`. Commands are from `pipeline/leadgen/cli.ts`; the run sheet is `docs/growth/first-batch.md`.

1. **Find and grade.** `npm run leads -- outreach discover` (official Places API, suburb by trade; only the `place_id` is stored). Each lead is checked against its own website and graded. Tier B is the weekly automatic batch; Tier A (15-20 a week from 27 Jan) is hand-picked.
2. **Collect the address, from their own site only.** `npm run leads -- collect` reads at most 4 pages of the lead's own site (home, contact, about, quote) and accepts only a role address on its own domain, or the only address published there. Any "no unsolicited messages" statement skips the site. The evidence (page URL, date, page hash, snippet, refusal scan) goes to the CRM first; without it the address is not used. It is address-harvesting software under Spam Act s4, lawful only under s22(2) because every email it feeds has inferred consent (`docs/growth/law-check.md` rows 3-5 and 12). An address the owner copies by hand uses `npm run leads -- contact add ...` with the same checks.
   - Never: a named staff member when a role address exists, a directory, Maps, social media, a guessed or enriched address, or a bought list.
3. **Draft.** Three short plain-text emails (`ops/drafts/sequence-v2.md`), filled from the stored check only. The worker model may reword one sentence; the code gate holds the sequence if any date, domain, number or amount is not in stored data, and `outreach:lint` must pass.
4. **Approve.** Basem approves the first 3 prospects one at a time (`/admin/queue` or `npm run leads -- queue approve KEY --confirmed --by Basem`) after opening their site on a phone. After that, `LEADGEN_AUTOSEND=auto` approves within the same gates. Held items always wait for Basem.
5. **Send.** The sender uploads an approved sequence to Instantly only when every check passes: the finding is still true on their live site, the address is not on the do-not-contact list, the live Privacy Policy describes first contact, the weekly caps allow it, no incident is open, the bounce rate is under 2%, every outreach domain passes SPF, DKIM and DMARC, and it is a Sydney business day (no public holidays; 26 January is a no-send day). Instantly sends Mon-Fri 09:00-17:00 Melbourne/Sydney time, about 20 a mailbox a day, plain text, no open or click tracking, stop on reply.
6. **Replies.** Pulled from Instantly every 30 minutes. "3", "no", "stop", "unsubscribe", a bounce, an Instantly unsubscribe and anything unclear suppress the lead the same day in the CRM and Instantly's blocklist. "1"/yes and "2"/not now go to Basem straight away; answer within 4 business hours, then `npm run leads -- answered LEAD_ID --by Basem`. A "not now" is never re-contacted automatically.
7. **Limits.** Launch week (from 12 Jan 2027): 50 Tier B a week. From 27 Jan: 150 Tier B + 15-20 Tier A. From March: about 310 Tier B a week if bounces stay under 2% and complaints under 0.1% (stop at 0.3%). Set with `LEADGEN_WEEKLY_CAP` and `LEADGEN_WEEKLY_CAP_A`.
8. **No letters, no calls.** Letter, call-card and Do Not Call code stays gated behind `LEADGEN_OPT_IN` and is not part of the flow.

Each email says where the address came from and when it was seen, carries the sender block with the ABN, and has `Reply "no" and I'll stop emailing you, or unsubscribe: <signed link>` (see `docs/growth/law-check.md`, rows 8, 9 and 14). No claim is made that the recipient asked for it. growvera.com.au (Zoho) never sends cold email.
