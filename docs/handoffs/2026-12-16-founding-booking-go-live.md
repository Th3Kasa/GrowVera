# Go-live runbook: Founding booking (PR #112)

Date: 16 Dec 2026. Owner of every step: Basem. Claude and the bots do none of it.

PR #112 adds the Meta lead webhook, the instant reply email, the "booked" event back to Meta and the lead-to-showed funnel on the count page. Every send path is off until its flag is set to 1. Nothing here has been done.

Rules for the whole runbook:

- Never paste a secret, token, webhook secret or homeowner detail into chat, a commit, an issue or a PR comment. The repo is public.
- Run each GitHub Actions workflow from the Actions tab: Actions, pick the workflow, Run workflow, choose the branch and fill the inputs.
- Preview first, then production, for every migration and import.
- If a check fails, stop and use that step's rollback. Do not carry on to the next step.
- "Unverified" means it could not be confirmed from the repo. Check it in the vendor's own screen before relying on it.

## What the PR needs

| Item | Detail |
|---|---|
| Migrations | `0001_crm.sql`, `0002_contact_evidence.sql`, `0003_outreach_store.sql`, `0013_scorecard_v2.sql`, `0014_founding_visits.sql`, `0015_founding_booking.sql` (the whole `migrations/` folder) |
| Worker secrets (site-runtime, per `src/lib/envSpec.ts`) | `CRM_BACKEND`, `META_APP_SECRET`, `META_VERIFY_TOKEN`, `META_SYSTEM_USER_TOKEN`, `META_CAPI_TOKEN` (only for CAPI), and the four flags `FOUNDING_INSTANT_REPLY`, `FOUNDING_SMS`, `FOUNDING_CAPI`, `FOUNDING_CAPI_DRY_RUN`. `META_GRAPH_VERSION` is optional (default v21.0) |
| GitHub Actions variable | `CRM_BACKEND` (also listed as a repo variable in envSpec) |
| Existing, already set | `CLOUDFLARE_ACCOUNT_ID` (variable), `CLOUDFLARE_API_TOKEN` (secret), `D1_DATABASE_ID`, `D1_PREVIEW_DATABASE_ID` (variables), `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID` (secrets), `AGENT_TOKEN_CEO` on the Worker. Whether each is set today is unverified: the workflows stop with a clear error if one is missing |

## Step 1. Merge PR #112

- Who: Basem.
- Do: GitHub, Pull requests, #112, confirm CI is green, then Merge. The migrate, import and production deploy workflows only run from `main` or need the code to be there (d1-plan section 7: "The workflow can be started once this PR is on `main`").
- Check: `main` shows the merge commit; `migrations/0015_founding_booking.sql` and `src/app/api/founding-meta/route.ts` exist on `main`.
- Rollback: before anything else runs, revert the merge commit with GitHub's Revert button on the merged PR. Nothing is live yet, so a revert is safe.

## Step 2. Back up

- Who: Basem.
- Airtable export:
  1. Open the GrowVera base in Airtable. For each table (Leads, Messages, AgentLog, Settings, Suppression, StripeEvents, Outreach, Experiments, and the outreach tables if they hold rows): open the table, the view menu, Download CSV.
  2. Save the files in a private folder on your own machine, not in the repo and not in a shared drive. They hold real people's details.
  3. Airtable's own base snapshot (base menu, Snapshots) is an extra option. Whether your plan includes it is unverified.
- D1 state:
  1. D1 Time Travel restores the database to any minute in the last 30 days (d1-plan section 6, "Workers Paid"; whether the account is on Workers Paid is unverified). Cloudflare dashboard, Workers & Pages, D1, `growvera-crm`, Time Travel. Write down the current bookmark or the exact time (Sydney time) before step 3.
  2. Do the same for the preview database `growvera-crm-preview`.
  3. For a file copy of D1 rows, d1-plan section 4 documents `npm run d1:import -- --dump ~/gv-backup` (Airtable to JSON, outside the repo; it refuses a path inside the repo). That is a copy of Airtable, not of D1.
- Check: the CSV files open and the row counts look right; Time Travel shows a restore point for today.
- Rollback: not applicable. This step changes nothing.

## Step 3. Run the D1 migrations, preview first, then production

How `d1-migrate.yml` works (read from `.github/workflows/d1-migrate.yml` and `scripts/d1-migrate.ts`):

- It creates a `d1_migrations` table in the target database if needed, lists the file names already recorded there, and applies only the files not recorded, in file-name order, each once. Each applied file is then recorded with its time.
- Step "Status (changes nothing)" always runs first and prints `applied <file>` or `pending <file>` for every file.
- Step "Apply" runs only when the confirm box reads exactly `migrate <target>`.
- A later `ALTER TABLE ... ADD COLUMN` for a column that already exists is logged as "already exists, skipped", not an error. This matters because 0001 is regenerated in this PR and already contains the 0014 and 0015 tables and columns.
- Logs show file names only, no CRM data.

Files it applies, from the `migrations/` folder, whichever are not yet recorded: 0001, 0002, 0003, 0013, 0014, 0015. Which of these production already has is unverified. d1-plan section 7 says 0001 was applied on 10 Dec 2026; the status step tells you the rest.

Preview:

1. Actions, "D1 migrate", Run workflow, branch `main`, target `preview`, confirm empty. Read the status output.
2. Run again with target `preview`, confirm `migrate preview`.
3. Check: the run is green; the log shows `APPLIED` for each pending file and ends without error. Run once more with confirm empty: every file reads `applied`, none `pending`.

Production (only after preview is clean):

1. Run workflow, target `production`, confirm empty. Read which files are pending.
2. Run again, target `production`, confirm `migrate production`.
3. Check: the same as preview. Then in the Cloudflare D1 console for `growvera-crm` run `SELECT name FROM d1_migrations ORDER BY name;` and expect all six names. Also run `SELECT COUNT(*) FROM FoundingLeads;` and expect `0` (the table exists).

Rollback: the migrations are additive (new tables, new columns, no drops), so the running site is not affected by leaving them in place. To undo anyway, use D1 Time Travel to restore to the time you wrote down in step 2 (Cloudflare dashboard, D1, the database, Time Travel). Restoring production also removes any rows written since, so do it only before step 5.

## Step 4. Import from Airtable, preview first, then production

Documented process (`docs/hosting/d1-plan.md`):

Section 4: "`scripts/d1-import.ts`, run on the owner's machine, never in CI" with `npx tsx scripts/d1-import.ts --dry-run` ("counts per table, no writes") and `npx tsx scripts/d1-import.ts` ("copies every table"). "Idempotent: rows keep their Airtable ids and are upserted, so a second run after more leads arrive just catches up. Run it once to test, then again right before flipping the flag." "Ends with a per-table count comparison (Airtable vs D1) and exits 1 on any mismatch."

Section 7, step 2: "Run the import (section 4) and check the counts. From GitHub instead of your machine: Actions, 'D1 import (Airtable to D1)', Run workflow. Choose preview or production; dry run is the default. A real production import needs the confirm box to read `import to production`. Logs show counts only."

Note the two sections differ ("never in CI" against the workflow); the workflow header in `.github/workflows/d1-import.yml` is current and states it never prints rows. Use the workflow.

The import copies the Airtable-backed CRM tables. The three Founding tables are D1 only (`pipeline/research/SETUP.md`), so there is nothing to import for them.

Preview:

1. Actions, "D1 import (Airtable to D1)", target `preview`, dry run ticked (default). Check: log shows a count per table and "Dry run done."
2. Run again with target `preview`, dry run unticked, confirm empty. Check: "All tables match." and the job is green. A count mismatch exits 1: re-run once; if it persists, stop.

Production:

1. Target `production`, dry run ticked. Check: counts per table, "Dry run done."
2. Target `production`, dry run unticked, confirm exactly `import to production`. Check: "All tables match." The workflow refuses a real production run without that text.
3. Do not switch `CRM_BACKEND` if any table mismatched.

Rollback: the import only upserts into D1 and never changes Airtable. While `CRM_BACKEND` is unset the site still uses Airtable, so a bad import does no harm. To clear it, restore D1 with Time Travel to the step 2 time.

## Step 5. Set CRM_BACKEND=d1 and deploy

How `CRM_BACKEND` reaches each place (`src/lib/envSpec.ts` line for `CRM_BACKEND`: places site-runtime, gh-variable, local; `cloudflare.config.ts`; `docs/hosting/cloudflare-cutover.md` section 4):

- The Worker: a runtime Worker secret. In production `cloudflare.config.ts` leaves `CRM_BACKEND` out ("CRM_BACKEND chosen by the owner, a Worker secret"), and every deploy keeps secrets but wipes plain-text variables, so it must be a secret. The preview Worker has `CRM_BACKEND=d1` already declared in config.
- GitHub Actions: a repository variable. `deliver.yml`, `optimize.yml`, `outreach.yml` and `lead-engine.yml` read `vars.CRM_BACKEND`. `deploy-worker.yml` does not pass it, so the deploy does not set it.

Steps:

1. GitHub, Settings, Secrets and variables, Actions, Variables, New repository variable: `CRM_BACKEND` = `d1`.
2. Cloudflare dashboard, Workers & Pages, `growvera`, Settings, Variables and Secrets, Add, type Secret: `CRM_BACKEND` = `d1`. Or from a terminal: `npx cf workers secrets update CRM_BACKEND --worker growvera --type secret_text` (same pattern as cutover section 4).
3. Deploy only through the workflow: Actions, "Deploy Worker", Run workflow, branch `main`, confirm `deploy-production`. The workflow refuses any other branch or text. Optional first: confirm `deploy-preview` (any branch) deploys the test site `growvera-preview`, which already runs on D1.
4. Check:
   - Actions shows the production job green, including "Verify www.growvera.com.au".
   - `npx cf workers secrets list --worker growvera` lists `CRM_BACKEND` (names only; cutover section 4).
   - Open `https://www.growvera.com.au/`: the site loads. Submit a Scorecard test lead, then in the D1 console run `SELECT COUNT(*) FROM Leads;` and expect one more row than before (d1-plan section 7, step 4: "Submit a test lead, an unsubscribe with a test token and a Stripe test-mode webhook; check each row in the D1 console").
5. Run the import once more (step 4, production, real) to catch rows written to Airtable since (d1-plan section 7, step 5).

Rollback: delete the Worker secret `CRM_BACKEND` (or set it to `airtable`), set the GitHub variable back or delete it, and redeploy with `deploy-worker.yml`. The site returns to Airtable. Rows written to D1 in between are not copied back (d1-plan section 7, step 6), so copy them by hand and keep the window short. Keep Airtable read-only for 2 weeks as the rollback.

## Step 6. Set the Worker secrets

- Who: Basem. Where: Cloudflare dashboard, Workers & Pages, `growvera` (production Worker only), Settings, Variables and Secrets, Add, type Secret. Per envSpec all four are `site-runtime`, so they live on the Worker only. None is a GitHub secret or variable.

| Name | What it is | Where the value comes from |
|---|---|---|
| `META_VERIFY_TOKEN` | Handshake token for the webhook subscription | You choose a long random string (`openssl rand -base64 32`). You type the same string into the Meta webhook form in step 7 |
| `META_APP_SECRET` | Verifies `X-Hub-Signature-256` on each lead event | Meta App Dashboard, App settings, Basic, App secret, Show. Set it after step 7 creates the app |
| `META_SYSTEM_USER_TOKEN` | Fetches a lead's contact from the Graph API at send time | Meta Business Settings, System users, generate a token with lead retrieval permission (exact permission names unverified). Needed for the instant reply only |
| `META_CAPI_TOKEN` | Conversions API token for the client's dataset | Meta Events Manager, the client's dataset, Settings, Conversions API. Needed only when `FOUNDING_CAPI=1` |

Order note: steps 6 and 7 interleave. Create the app first (step 7, parts a and b), set `META_APP_SECRET` and `META_VERIFY_TOKEN`, then subscribe the webhook.

- Check: `npx cf workers secrets list --worker growvera` shows the four names (it shows names, never values). Behaviour check: with `META_VERIFY_TOKEN` set, `curl -s -o /dev/null -w "%{http_code}\n" "https://www.growvera.com.au/api/founding-meta?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=1"` prints `403`. With the right token (typed by you in your own shell, not shared) it prints `200` and the body `1`.
- Rollback: delete the secret in the dashboard. Without `META_APP_SECRET` the route answers 503; without `META_VERIFY_TOKEN` the handshake answers 403. Both are safe states.

## Step 7. Meta

- Who: Basem. All of this is unverified against Meta's current screens; Meta changes them often. Whether Meta app review is required for lead retrieval is also unverified (founding-offer-system.md section 9, item 6a).
- a. Create the app: developers.facebook.com, My Apps, Create App, use case for lead ads or "Other", app type Business, linked to GrowVera's Business Portfolio. The Portfolio must exist and be verified enough for partner requests (section 9, item 9, unverified).
- b. Add the Webhooks product: App Dashboard, Add product, Webhooks.
- c. Subscribe: Webhooks, choose object `Page`, Subscribe to this object. Callback URL `https://www.growvera.com.au/api/founding-meta`. Verify token: the `META_VERIFY_TOKEN` value. Meta sends the GET handshake; it only saves if the Worker answers (needs step 6 done and the Worker deployed). Then subscribe to the `leadgen` field.
- d. Per client Page: subscribe the app to that Page's `leadgen` events (the Page must grant GrowVera access first; section 9, item 6c). Meta allows one callback URL per app, which is why one route serves every client.
- e. Leads Access: the user or system user must have Leads Access (Page, Settings, Leads Access in Meta Business Suite or Business Settings, Integrations, Leads Access). Whether the CRM needs to be added there is unverified.
- f. Partner access: the client adds GrowVera's Business as a partner on their Page and ad account (minimum: manage ads, manage Page content and messages). Use partner access, not a personal login (Terms 20(j)).
- Check: Meta shows the webhook as verified with the `leadgen` field subscribed; the Page lists the app. A real check comes in step 10.
- Rollback: Webhooks, unsubscribe the field or remove the callback; remove GrowVera's partner access in the client's Business Settings. Nothing in the Worker needs undoing.

## Step 8. Create the founding client

- Who: Basem (the `founding.create` tool is role `ceo` only, `src/lib/agentTools.ts`; daily cap 10). It needs `AGENT_TOKEN_CEO` from the Worker's secrets. Keep it in your shell, never in chat.
- Arguments (from `src/lib/agentTools.ts`):
  - Required: `business` (text, max 120), `trade` (max 80), `areas` (array of suburbs or 4-digit postcodes).
  - Optional: `startDate` (ISO date-time), `leadId` (the CRM Leads id, becomes `clientId`), `target` (number), `repeatHashing` (true only after Privacy wording is approved; leave out), `requireAdSource` (false to skip the ad marker rule), `pageId` (the client's Facebook Page id, digits only, one client per Page; needed for Meta leads), `bookingUrl` (their Cal.com link, must start `https://`; needed for the instant reply), `senderName` (installer's brand), `replyTo` (installer's email), `datasetId` (Meta dataset id, digits 5 to 32; only if CAPI will be used).
- Command (replace the placeholders; the token comes from your shell variable):

```sh
curl -s -X POST https://www.growvera.com.au/api/agent/founding.create \
  -H "Authorization: Bearer $AGENT_TOKEN_CEO" \
  -H "Content-Type: application/json" \
  -d '{"business":"<client business>","trade":"<solar | battery | ducted HVAC>","areas":["<suburb or postcode>"],"pageId":"<facebook page id>","bookingUrl":"https://cal.com/<handle>/<event-slug>","senderName":"<installer brand>","replyTo":"<installer email>","datasetId":"<meta dataset id, only if CAPI>"}'
```

- Check: the reply is JSON with `id`, `webhookPath` (`/api/founding-webhook/<id>`), `viewPath` (`/count/<token>`) and `secret: "stored in D1 FoundingClients.WebhookSecret; not returned"`. Open `https://www.growvera.com.au/count/<token>` and expect a count page showing 0 of the target. `founding.list` (same API, role ceo or delivery) lists the client.
- Errors you may see: 503 "founding store needs CRM_BACKEND=d1 and the 0014 migration" (steps 3 to 5 not done); 409 "another founding client already has this pageId".
- Rollback: `founding.pause` stops the clock; there is no delete tool. To remove the client, delete its row in the D1 console (`DELETE FROM FoundingClients WHERE id='<id>';`, then its FoundingVisits and FoundingLeads rows by `ClientId` if any; column names unverified, check with `PRAGMA table_info(FoundingVisits);` first), or restore with Time Travel.

## Step 9. Cal.com, in the client's account

- Who: Basem, with the client (their account, or a screen session; Cal.com Free has one user, so a second admin needs a paid seat at the client's cost; the access path is an open decision, section 9 item 6f). Never store the client's password.
- a. Event type: one event "On-site quote visit". Location: attendee's address. Minimum notice for example 24 hours. Availability and buffers are the client's.
- b. Booking questions, using the exact slugs from `CAL_SLUGS` in `src/lib/founding.ts`:
  - `suburb` required
  - `postcode` required, 4 digits
  - `address` optional
  - `service` optional
  - `lead` hidden. Filled from `?lead=` in the booking link the instant reply sends
  - `utm_source`, `utm_medium`, `utm_campaign` hidden, filled from the ad link. `utm_source` must be facebook, fb, instagram, ig or meta for a visit to count
- c. Webhook: Cal.com Settings, Developer, Webhooks, New. Subscriber URL `https://www.growvera.com.au/api/founding-webhook/<id>` (the id from step 8). Triggers: BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED. Payload version: default. Attach it to the account, not a single event type, so all bookings are counted (verify in the UI).
- d. Webhook secret: read it from D1, in the Cloudflare D1 console for `growvera-crm`: `SELECT WebhookSecret FROM FoundingClients WHERE id='<id>';`. Paste it straight into the Cal.com Secret box. Do not send it by email, chat or screenshot. Cal.com signs with HMAC-SHA256 in the `X-Cal-Signature-256` header.
- e. Workflows (Automation, Workflows): an email to the attendee 24 hours before the event, and another 2 hours before. SMS workflows only if the client agreed in writing and bought credits. Reminders come from Cal.com, not the Worker (the Worker reminder was dropped).
- Check: in Cal.com, the webhook "Test" or a real test booking in step 11 returns 200 at the Worker. Whether the hidden `lead` and `utm_*` fields store a value from the link is unverified and gating: open the booking link with `?lead=123&utm_source=facebook`, and confirm the answers appear on the booking. Also unverified: that Free plans include workflows and webhooks (Cal.com's pages disagree; test on the client's actual plan).
- Rollback: delete or disable the webhook in Cal.com. The Worker simply gets no bookings. To rotate the secret, update `FoundingClients.WebhookSecret` in D1 and Cal.com together.

## Step 10. Test lead with Meta's Lead Ads Testing Tool

- Who: Basem. Flags are all still off at this point; keep them off.
- Do: developers.facebook.com/tools/lead-ads-testing, choose the client's Page and form, Create lead, and confirm the lead is sent to the webhook (a "Track status" shows the delivery). Check that the form's `field_data` names match what the code reads (unverified until this test).
- Check:
  1. D1 console: `SELECT LeadgenId, PageId, ReceivedAt, FirstReplyAt, BookedAt FROM FoundingLeads ORDER BY ReceivedAt DESC LIMIT 3;` shows one new row with ids and times, `FirstReplyAt` empty. No name, email, phone or address column exists.
  2. `https://www.growvera.com.au/count/<token>`: Leads shows 1; Answered in 5 min or less shows n/a or 0%; Booked 0; Showed 0.
  3. With `FOUNDING_INSTANT_REPLY` unset, no email is sent. Look at the test lead's inbox, and the Messages table in D1: `SELECT COUNT(*) FROM Messages WHERE Recipient LIKE 'lead:%';` expects 0 (column name unverified; use `PRAGMA table_info(Messages);`).
  4. Re-sending the same leadgen id does not add a second row (idempotent).
  5. Webhook timeout: Meta needs a fast 200. Unverified; watch the "Track status" result for retries.
- Rollback: delete the test row: `DELETE FROM FoundingLeads WHERE LeadgenId='<test id>';`.

## Step 11. Test booking with lead=

- Who: Basem, with a GrowVera-controlled email address and a clearly fake homeowner name, never a real homeowner.
- Do: open the client's booking link with the test lead's id and an ad marker: `https://cal.com/<handle>/<event-slug>?lead=<LeadgenId from step 10>&utm_source=facebook&utm_medium=paid&utm_campaign=test`. Book a slot with a suburb and postcode inside the client's areas.
- Check:
  1. `https://www.growvera.com.au/count/<token>` lists one booking (date, reference, suburb; no name or contact) and the Booked number is 1.
  2. D1: `SELECT BookedAt FROM FoundingLeads WHERE LeadgenId='<id>';` is now set, and the matching row in `FoundingVisits` has that `LeadgenId`.
  3. Replaying the same webhook adds no duplicate row.
  4. Also run the rest of the test script in `docs/delivery/founding-offer-system.md` section 6.5 (out-of-area, no `utm_source`, cancel, reschedule, bad signature).
- Rollback: delete the test bookings in Cal.com, then remove the test rows: `founding.exclude` (tool) with a reason, or delete them in the D1 console. The count page must show 0 before the client sees it. Then check no test email, name or phone remains in D1 or the Worker logs.

## Step 12. Flags, one at a time

Gate: do not set any flag until Basem has approved the Terms and Privacy lines listed in the PR #112 body, "Lines each flag depends on". No Terms or Privacy text was changed by PR #112; the approval is Basem's (and WS3's reading, below) before each flag goes on. The lines:

- `FOUNDING_INSTANT_REPLY`:
  - Terms 20(j): "Bookings and homeowner details stay in your systems."
  - Terms 20(k): "Leads and bookings from your ads are yours. We never buy, sell or share them."
  - Privacy, Founding Offer bullet ("The homeowner enquiries and bookings your ads bring in stay in your Meta account, calendar and booking tool, and we see them only through that access. We keep only a count list (booking date, booking reference and suburb, with no names or contact details) to show you the count.").
  - Privacy: "We don't copy your customers' details into our systems, and you can remove our access at any time."
  - Privacy, Meta processor line.
  - Privacy, Zoho line: "We never use it for first-contact emails." The instant reply is a first contact to a homeowner from that mailbox, so this flag is owner-gated on three counts: that Zoho line, Spam Act sender identification needing WS3's reading, and the sending reputation of growvera.com.au. An option, not built: send from the client's own mailbox or domain.
- `FOUNDING_CAPI`: Terms 20(k) and the Meta processor line.
- `FOUNDING_CAPI_DRY_RUN`: no lines; it only logs.
- Count numbers and `FoundingLeads` rows: the Privacy sentences "The Founding Offer count list in Terms clause 20(b) holds no names or contact details." and "We keep only a count list…".

Set each flag as a Worker secret on `growvera` with value `1`, then redeploy through `deploy-worker.yml` only if you also changed code; a secret takes effect without a deploy (unverified: Worker secrets normally apply on the next request; confirm with the check below).

12a. `FOUNDING_INSTANT_REPLY=1`
- Check: submit a new Meta test lead (step 10) using an email you control. Within a minute one email arrives from the installer's display name, from GrowVera's mailbox, with a booking link containing `lead=<id>`. In D1 `FirstReplyAt` is set. The Messages row holds `lead:<id>` and a fixed placeholder, with no address or text. Check the Worker logs show no email, phone or name.
- Rollback: delete the secret or set it to `0`. New leads are stored and not replied to.

12b. `FOUNDING_CAPI_DRY_RUN=1`, then `FOUNDING_CAPI=1`
- Check: book through the reply's link. The Worker log shows a CAPI payload line with the lead id only, and nothing is sent to Meta. Events Manager shows no new event. Needs the client's `datasetId` set in step 8.
- Rollback: delete `FOUNDING_CAPI`.

12c. CAPI live: remove `FOUNDING_CAPI_DRY_RUN` (keep `FOUNDING_CAPI=1`; needs `META_CAPI_TOKEN`).
- Check: after a test booking, Meta Events Manager, the client's dataset, Test events or Overview shows a `booked` CRM event (action source system generated). Whether the event shows against the lead in Meta's reporting is unverified. A CAPI failure never changes the webhook answer.
- Rollback: set `FOUNDING_CAPI_DRY_RUN=1` or delete `FOUNDING_CAPI`.

`FOUNDING_SMS` stays off. There is no SMS provider (only a dry-run `NullProvider`), no price, and no processor line in Privacy. No SMS goes to any homeowner until Basem approves. Do not create the secret.

## Step 13. Go / no-go for "first client live"

All must be yes. Any no means no-go.

- [ ] PR #112 merged; CI green on `main`.
- [ ] Backups taken (step 2) and Time Travel restore points noted.
- [ ] Production `d1_migrations` lists all six files; preview too.
- [ ] Production import ran with all tables matching; a second catch-up import done.
- [ ] `CRM_BACKEND=d1` set as the GitHub variable and the Worker secret; site works; a test Scorecard lead lands in D1.
- [ ] Four Meta secrets set; handshake check returns 403 for a wrong token and 200 for the right one.
- [ ] Meta app has Webhooks with `leadgen` subscribed; Leads Access and partner access in place; app review status known.
- [ ] Founding client created; count page loads; `pageId`, `bookingUrl`, `senderName`, `replyTo` set.
- [ ] Cal.com event, all booking questions (including `lead` and `utm_*`), webhook secret from D1, and 24h and 2h reminders in place; hidden-field behaviour confirmed.
- [ ] Meta test lead stored as an ids-and-times row; no email sent with flags off.
- [ ] Test booking with `lead=` counted and `BookedAt` set; section 6.5 test script passed; test data deleted; count page shows 0.
- [ ] Terms and Privacy lines approved by Basem for each flag being turned on; WS3 has read the Spam Act sender-identification point if the instant reply is on.
- [ ] Flags turned on in order, each checked; `FOUNDING_SMS` off.
- [ ] Go-live checklist in `docs/delivery/founding-offer-system.md` section 6.6 complete: scope and price agreed in writing, ads approved by Meta, the 60 days start when the first ad goes live, pause rule agreed.
- [ ] The client has received their count link and knows how to ask for a count to be reviewed.
