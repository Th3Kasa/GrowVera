# pipeline/leadgen - installer acquisition

One job: turn one installer prospect into a checked, evidenced three-email sequence that the sending provider sends only when every gate passes.

## Inputs
- Working (this run): Places results by suburb and trade (in memory; only `place_id` is stored), the installer's own website, and the address the collector finds there with its evidence.
- Reference (every run): `pipeline/targets.json`, `ops/icp.md` (the same lists as `icp.ts`: change both in one PR), `ops/drafts/sequence-v3.md` (the copy).

## Process
find (Places), qualify (own site, ABN), site check and signals, score, collect (`collect.ts`, evidence to the CRM first), draft (`sequence.ts` template sentences, no model call in v3, then the code gate in `gates.ts`: every date, domain and number must be in stored data), approve (Basem approves the first 3 prospects; then automatic), send (sending provider, `LEADGEN_AUTOSEND`, default off), sync replies, bounces and unsubscribes (`replies.ts`: "3", "no" and anything unclear stop and suppress everywhere), weekly export and summary (`export.ts`).

## Outputs
- The lead store: local files (`pipeline/.leadgen/`, gitignored) or the CRM (`LEADGEN_STORE=crm`, D1 or Airtable). Addresses live only in the evidence record, never in leads or events.

## Check
`npm run leads:test` (offline fakes for the provider, models and CRM) and `npm run outreach:lint`. Nothing is sent from a cloud session or CI.
