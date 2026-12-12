# Lead engine failures: diagnosis (A1)

Written 10 Dec 2026 from the handover (`docs/growth/handover.md`). Scope: the `lead-engine.yml` workflow and `pipeline/run.ts`.

**We cannot see the Airtable or GitHub logs from here.** The GitHub job logs have expired, and this session has no access to the Airtable workspace. Everything below about causes is an inference from the facts, not a confirmed finding.

## Facts

- The same commit passed at 13:18 on 25 Jul and failed at 19:02 the same day. The code did not change between those runs.
- Failures were intermittent from 20 Jul and happened every time from 25 Jul.
- Each failing run stopped in about 30 seconds.
- The first calls the engine makes are to Airtable: `getTargetIndex` (a read of the Settings table) and `crm.init`.
- The job logs have expired, so the exact error is unknown.
- `lead-engine.yml` now shows `disabled_manually` on GitHub. Only the owner can re-enable it.

## Analysis

**Why about 30 seconds fits a failure at the first Airtable call.** A run does little before its first Airtable call, and the scout and prospect steps come after `crm.init`. A refused or capped request answers in well under a second, so the time before failure is mostly the install, the start-up and the Places or AI work that is attempted before the error surfaces. So the timing points to an early failure, but it does not identify which call failed.

**A caveat on where the failure surfaced.** `src/lib/airtable.ts` does not throw on a refused request. `listRecords` logs the status and returns `[]`. `createRecords` and `updateRecords` log and continue, or return `false`. `readFlag` returns `null` when the list is empty, and `getTargetIndex` then returns `0`. So a refused `getTargetIndex` would not stop the run; it would quietly pick target 0 and carry on. The hard failure therefore probably came from a later step: an exception in a `create` or `update` path, a response that did not parse, or a step that expected a record that did not come back. **This is uncertain.** It is the reason `pipeline/run.ts` now probes Airtable explicitly, before any read.

**Likely causes, ranked**

1. **The Airtable Free plan monthly cap (1,000 API calls per workspace per month), as the handover records it.** The site's own reads and `deliver.yml` polling every 15 minutes also spend calls from the same workspace. Once the cap is reached, Airtable refuses with a 403 whose body contains `PUBLIC_API_BILLING_LIMIT_EXCEEDED` (or a 429). Fits: the failures started intermittently and became constant as usage grew. It would show as a 403 or 429 on the first call, with a body naming the billing limit. *Re-check the limit and the current plan terms on Airtable's pricing page; this session did not verify them.*
2. **A revoked or expired token.** The personal access token was revoked, expired, or rotated without updating the `AIRTABLE_API_KEY` GitHub secret. It would show as a 401 on the first call, every time, from the date it stopped working. A token that loses one scope (for example `schema.bases:read`) would show as a 403 without the billing text.
3. **A base or table rename.** If the base was moved or the Settings table was renamed, the call returns 404. Because `listRecords` swallows that, it would look like an empty table, not a crash, so this would show later and less clearly.

The intermittent start on 20 Jul and the constant failure from 25 Jul fit cause 1 best, because a monthly cap is crossed once and then stays crossed for the rest of the month. A revoked token would not come and go. Cause 1 is the one to check first, but it is still unconfirmed.

## What changed in the code (A1)

- `pipeline/airtableProbe.ts` makes one `GET` to the Settings table before `run.ts` reads anything from Airtable. It maps the response to a kind: `missing_keys`, `unauthorized` (401), `forbidden` (403 without the billing text), `rate_or_cap` (403 with `PUBLIC_API_BILLING_LIMIT_EXCEEDED`, or 429), `not_found` (404), `network` (the fetch threw), or `other`.
- `pipeline/run.ts` runs the probe first, when Airtable is configured or `CRM_BACKEND=airtable`. On failure it prints the message and the owner checklist to stderr and exits with status 1. The rest of the run is unchanged.
- `pipeline/tests/airtableProbe.ts` covers each case offline with a fake fetch. Run it with `npx tsx pipeline/tests/airtableProbe.ts`.

The failure is now loud and early. It does not prove which cause applies. The probe's message gives the owner the next step.

## Owner checklist

1. **Airtable → workspace → Billing.** Check the plan and the API call usage this month. If the Free plan's monthly cap is the problem, either wait for the cap to reset or choose a paid plan (see below).
2. **Airtable → Builder hub → Personal access tokens.** Check that the token exists, has `data.records:read` and `data.records:write`, and has `schema.bases:read` on this base. Check that it matches the `AIRTABLE_API_KEY` GitHub secret.
3. **Reduce Airtable calls, or move the plan.**
   - Reduce `deliver.yml` polling (currently every 15 minutes). Each poll that reads the queue spends calls even when there is nothing to deliver.
   - Or move to the Team plan: about US$20 a seat a month billed annually (about A$30), per the handover. **Re-check the price before quoting it.**
   - Note: the new lead system (`pipeline/leadgen/`) uses a local store and does not call Airtable. Lead generation therefore does not need the Airtable plan to change. The site and delivery still do.
4. **Fix, then re-enable the workflow.** GitHub → Actions → Lead Engine → Enable workflow. Only the owner can do this.

## Not verified

- Current Airtable plan limits and prices (this session did not check them).
- The exact error in the expired logs.
- Whether a 403 on the first call is the billing cap or a scope problem. The probe distinguishes the two by the response body, so the first live run of the probe will answer it.
