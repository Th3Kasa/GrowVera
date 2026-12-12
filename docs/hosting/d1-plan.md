# D1 as the CRM backend (behind a flag)

Plan for moving GrowVera's CRM from Airtable to Cloudflare D1 without a big
bang. **Default stays `CRM_BACKEND=airtable`.** Nothing changes for the site,
the pipeline or the owner until the owner imports the data and flips the flag.

## What D1 holds (and what it never holds)

Exactly what Airtable holds today: GrowVera's own leads, clients, messages,
the do-not-contact list, agent log, Stripe event ids, settings, outreach and
experiments. Terms clause 10 is unchanged: **a client's own customer data never
enters GrowVera systems**, in Airtable or in D1. No new table is added for it
and none may be.

## 1. Schema as SQL migrations

`src/lib/schema.ts` stays the single source of truth for both backends.
`scripts/d1-schema.ts` turns it into SQL; `migrations/0001_crm.sql` is the
generated output, committed, and `npm run d1:test` fails if the two drift.

One SQL table per Airtable table (`Leads`, `Messages`, `AgentLog`,
`StripeEvents`, `Settings`, `Suppression`, `Outreach`, `Experiments`). Every
table has:

| Column | Type | Why |
|---|---|---|
| `id` | `TEXT PRIMARY KEY` | Airtable-style record id. Imported rows keep their Airtable `rec…` id, so anything that stored one still resolves. New rows get `rec` + 14 random characters. |
| `createdTime` | `TEXT` | ISO time, like Airtable's `createdTime`. |
| one column per field in `src/lib/schema.ts` | see below | Same names as the Airtable fields (quoted identifiers), so code and the D1 console use the names the owner already knows. |
| `extra` | `TEXT` (JSON) | Any field a write names that the schema does not list. See "Never lose a write". |

Field types: `text`, `longText`, `select`, `dateTime` → `TEXT` (date-times are
ISO strings, as the code already writes them); `number` → `REAL`; `checkbox` →
`INTEGER` (0/1). Indexes on the columns the code filters by: `Leads(LeadId)`,
`Leads(lower(Email))`, `Leads(Status)`, `Leads(AuditPaymentIntent)`,
`Suppression(lower(Email))`, `Messages(lower("To"), SentAt)`,
`StripeEvents(EventId)`, `Settings(Key)`, `AgentLog(Role, Tool, At)`.

Later schema changes: add the field to `src/lib/schema.ts`, run
`npm run d1:schema` to regenerate, and commit a new numbered migration that
adds the column (`ALTER TABLE … ADD COLUMN`). Migrations are applied with
`npm run d1:migrate` (REST, see section 3) and are additive only.

## 2. One store API for both backends

Today 13 files call `listRecords` / `createRecords` / `updateRecords` from
`src/lib/airtable.ts` and build 24 Airtable `filterByFormula` strings by hand. A
formula string cannot run on SQL, so the change is:

- **`src/lib/store.ts`** exports the same three functions plus `isConfigured()`
  and the table names. It picks the backend from `CRM_BACKEND`: `d1` → D1;
  anything else (unset, `auto`, `airtable`) → Airtable, exactly as today.
- **Filters become data, not strings.** `where: [eq("LeadId", id)]` instead of
  `` filterByFormula: `{LeadId} = '${escapeFormulaValue(id)}'` ``. The whole
  vocabulary the 24 queries need is six operators: `eq`, `eqCi` (case-insensitive
  email match), `oneOf`, `isEmpty`, `notEmpty`, `withinHours`, ANDed together.
  `src/lib/storeWhere.ts` translates them to an Airtable formula (byte-for-byte
  the formulas the code sends today; a test pins each one) and to parameterised
  SQL (no string concatenation of values, so no injection).
- `sort`, `maxRecords` and `fields` keep their meaning on both backends.
- Reads return the same `{ id, createdTime, fields }` shape. As Airtable does,
  empty values and unticked checkboxes are left out of `fields`.
- `src/lib/airtable.ts` stays as the Airtable REST client underneath; nothing else
  imports it directly any more.

Call sites change their import and their filter, nothing else. The lead form,
Stripe webhook and unsubscribe keep their current fallbacks (founder alert when
a write fails), which now cover a D1 failure the same way.

### Never lose a write

- A write that names a field the schema does not list does **not** fail on D1
  (Airtable would reject it with a 422): the value goes into the row's `extra`
  JSON and `npm run preflight` lists such keys so the schema can catch up.
- A failed write returns the same "nothing created" result Airtable's wrapper
  returns, so the existing safety nets fire unchanged: `/api/lead` still emails
  the founder the full lead; `/api/unsubscribe` still emails "add this address
  to Suppression by hand" and answers 503 only if that also fails (Spam Act);
  the Stripe webhook still answers 500 so Stripe retries.
- `d1:test` runs the lead, unsubscribe and webhook paths against an in-memory
  SQLite D1 stand-in, including a forced failure.

## 3. How each runtime reaches D1

| Runtime | How | Credentials |
|---|---|---|
| Site on the Cloudflare Worker | the `CRM_DB` D1 **binding** (`cloudflare.config.ts`), read through `cloudflare:workers` | none: the binding is the permission |
| GitHub Actions pipeline (`deliver.yml`, `lead-engine.yml`, `optimize.yml`) | **D1 REST API** (`POST /accounts/{id}/d1/database/{db}/query`) | GH secret `CLOUDFLARE_D1_TOKEN` (D1 Edit only), GH variables `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID` |
| Owner scripts (import, migrate) | D1 REST API | same three, in the owner's shell |
| Site under plain `next start` (not the Worker) | not supported: keep `CRM_BACKEND=airtable` there | |

**Why REST for the pipeline, not the agent API.** The pipeline already calls
the store API directly (`pipeline/airtableCrm.ts`, `aeo/deliver.ts`,
`outreach.ts`, `optimizer.ts`). With REST it keeps doing exactly that: the D1
adapter swaps the binding for an HTTPS client with the same four methods
(about 40 lines). Going through `/api/agent` instead would mean a new
authenticated endpoint per query shape, a second permission model and the
Worker in the path of every pipeline write. REST is the smaller change. The
cost is one more scoped token as a GitHub secret, and the REST API's account
rate limit (1,200 requests per 5 minutes), which the pipeline's volume (tens of
writes per run) is far below.

## 4. One-off Airtable → D1 import (owner runs it)

`scripts/d1-import.ts`, run on the owner's machine, never in CI:

```sh
export AIRTABLE_API_KEY=… AIRTABLE_BASE_ID=…            # read-only is enough
export CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… D1_DATABASE_ID=…
npx tsx scripts/d1-import.ts --dry-run    # counts per table, no writes
npx tsx scripts/d1-import.ts              # copies every table
```

- Streams Airtable → D1 directly. It writes nothing to disk, so no export file
  can end up in the repo (the repo is public). `--dump <dir>` exists for a
  backup and refuses any path inside the repository.
- Idempotent: rows keep their Airtable ids and are upserted, so a second run
  after more leads arrive just catches up. Run it once to test, then again
  right before flipping the flag.
- Ends with a per-table count comparison (Airtable vs D1) and exits 1 on any
  mismatch.

## 5. Viewing and editing rows

**The Cloudflare dashboard's D1 console**: Storage & Databases → D1 →
`growvera-crm` → Explore data. It shows each table as a grid you can filter,
sort and edit, and runs SQL. It needs no new code. The existing `/admin` page
keeps working on either backend (it reads through the store API) for the daily
summary; building an editing UI into `/admin` would be new code for something
the console already does.

Day-to-day edits the owner makes in Airtable today (changing a lead's Status,
adding a Suppression row by hand) are a cell edit or one row in the console.
Saved SQL for the common ones is in the appendix.

## 6. Location

D1 supports a primary **location hint** `oc` (Oceania), and the database is
created with it (`primary_location_hint: "oc"`). It is a hint, not a guarantee,
and D1 has no Australian jurisdiction (jurisdictions are only `eu`, `fedramp`
and `us`). Read replication stays off. For the privacy page: Cloudflare is a
US company; data would be stored primarily in Cloudflare's Oceania region. The
lawyer reviews that wording before the flag is flipped (see section 8).

Backups: D1 Time Travel restores the database to any minute in the last 30
days (Workers Paid). The import script's `--dump` gives an extra point-in-time
copy before the switch.

## 6a. Airtable API budget: why the switch has a deadline

Airtable's Free plan allows **1,000 API calls per workspace per month**, reset
on the 1st ([Airtable: managing API call limits](https://support.airtable.com/docs/managing-api-call-limits-in-airtable)).
Airtable's own pages disagree on what happens past the cap: one says a 30-day
grace period and then blocked calls, an older one says throttling. Either way,
a blocked write means the lead form, unsubscribe and webhook fall back to
founder email (section 2).

Calls per action, measured by counting requests against a fake Airtable
(each list page and each write batch of up to 10 rows is one call):

| Action | Calls | What |
|---|---|---|
| `deliver.yml`, every 3 hours (`17 */3 * * *`), empty queue | 1 per run | list Leads by queue status |
| Same, per queued audit | about 4–6 more | spend check, status updates, Messages log |
| Lead form, new lead | 2 | find by email, create |
| Optional questions (`/api/lead/qualify`) | about 2 | find, update |
| Unsubscribe, new | 2 | check Suppression, create |
| Stripe webhook | 2+ | idempotency check and record, plus Leads lookups for payments |
| `/admin` summary | 3+ | Leads, Outreach, Settings (more pages past 100 rows each) |
| Agent API call | about 2+ | daily-cap check and AgentLog write, plus the tool |

**Monthly estimate:**
- **Idle:** `deliver.yml` alone is 8 × 30 = **240 calls**, about 24% of the cap, before a single lead (it was 720 while the sweep ran hourly).
- **Each lead:** about 2 (form) + 2 (questions) + about 5 (delivery) ≈ **9–10 calls**.
- **Admin:** about 5 views a week adds about 60–100.

That leaves room for roughly **70 leads a month** on the Free plan. Any
agent API use, Stripe traffic or tables past 100 rows (extra list pages) shrink
it further.

**What this means for timing:** with real inbound volume the cap is reached
within the month, so switch to D1 before the first real campaign (D1 has no
per-call cap of this kind; reads and writes are billed on Workers Paid). If the
switch has to wait: the stopgap is already in place. The owner moved
`deliver.yml` from hourly to every 3 hours on 10 Dec 2026 (`17 */3 * * *`,
240 calls a month). The site promises no delivery time, and with
`GITHUB_DISPATCH_TOKEN` on the Worker a lead is delivered at once; without it a
Scorecard can wait up to 3 hours.

## 7. Switching over (owner)

1. `growvera-crm` exists with the migrations applied: done in this PR. Database id
   `aedd7e0a-a887-4469-83fa-bde6df64f90d`, created 10 Dec 2026 with location hint
   `oc`; Cloudflare reports it running in region `OC`, read replication off,
   `0001_crm.sql` applied (8 tables, 10 indexes, empty). The Worker has the
   `CRM_DB` binding to it.
2. Run the import (section 4) and check the counts. From GitHub instead of your
   machine: Actions → "D1 import (Airtable → D1)" → Run workflow. Choose
   preview or production; dry run is the default. A real production import
   needs the confirm box to read `import to production`. Logs show counts only.
   It needs the repository variables `D1_DATABASE_ID` (production) and/or
   `D1_PREVIEW_DATABASE_ID`. The workflow can be started once this PR is on `main`.
3. Set `CRM_BACKEND=d1` on the Worker (a secret, like the others). In GitHub:
   variables `CRM_BACKEND=d1`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`, and the
   secret `CLOUDFLARE_D1_TOKEN` (D1 Edit only). `deliver.yml`, `lead-engine.yml`
   and `optimize.yml` already pass them through.
4. Submit a test lead, an unsubscribe with a test token and a Stripe test-mode
   webhook; check each row in the D1 console.
5. Run the import once more to catch anything that landed in Airtable in between.
6. Keep Airtable read-only for 2 weeks as the rollback (flip the flag back; run
   the import in reverse is not provided: rows written to D1 in that window
   would be copied by hand, so keep the window short).
7. Update the privacy page's Airtable line (section 8) in the same release.

## 8. Privacy page wording for the flip (for the lawyer)

Current: "**Airtable** (United States) stores enquiries, client records, the
do-not-contact list and email logs: your form details, answers, Scorecard and
payment references."

Proposed when `CRM_BACKEND=d1`: "**Cloudflare** (United States company; stored
in its Oceania region) stores enquiries, client records, the do-not-contact
list and email logs: your form details, answers, Scorecard and payment
references." The Cloudflare hosting line already exists after cutover, so the
two may be merged.

In the meantime (from #38) the Cloudflare host bullet already says D1 holds
enquiries and the do-not-contact list for the test site, and will hold the
Airtable records once they move. At the flip, replace that sentence and the
Airtable bullet with the wording above. Name the region only once both
databases are confirmed in it (both report `OC` today).

## Appendix: common edits in the D1 console

```sql
-- Mark a lead
UPDATE Leads SET Status = 'won', UpdatedAt = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE LeadId = 'L-…';
-- Add an address to the do-not-contact list
INSERT INTO Suppression (id, createdTime, Email) VALUES ('rec' || lower(hex(randomblob(7))), strftime('%Y-%m-%dT%H:%M:%fZ','now'), 'someone@example.com');
-- Today's leads
SELECT LeadId, Business, Email, Status FROM Leads WHERE createdTime >= date('now') ORDER BY createdTime DESC;
```
