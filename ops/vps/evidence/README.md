# Evidence: monthly client reports (internal)

Run these on the VPS as `ubuntu`. They touch only `/opt/growvera/evidence` and containers named `growvera-*`.

## Purpose

Builds the monthly report for each client from totals that we pull ourselves. The report is one page with a client picker and a month picker. We print it to a dated PDF and send that PDF to the client. Clients never log in here.

Runs on the main GrowVera VPS, at `/opt/growvera/evidence`. Reached over Tailscale only.

## Facts

| Item | Value |
|---|---|
| Evidence | Evidence Core, `evidence serve`. Upstream: https://github.com/evidence-dev/evidence (docs: https://docs.evidence.dev) |
| Version | `evidencedev/serve:0.13.1`, pushed 11 Dec 2026 |
| Licence | MIT |
| Last commit checked | `83375efa`, 12 Dec 2026 |
| Image | `evidencedev/serve`, pinned by digest in `docker-compose.yml` |
| Database | `postgres:17.12-alpine`, pinned by digest |
| Port | 3040 on the Tailscale address (container port 3000) |

## Files

| File | What it is |
|---|---|
| `docker-compose.yml` | Two services: `reports-db` (Postgres) and `evidence` (the report site). |
| `.env.example` | Settings and placeholder passwords. Copy to `.env`. |
| `.gitignore` | Keeps `.env`, `data/` and `backups/` out of git. |
| `sql/001_reports_schema.sql` | The `reports` schema, the tables and the read-only `evidence_reader` role. |
| `project/` | The Evidence project. `connection.yaml` reads the database. `pages/monthly-report.md` is the report. |
| `load-csv.sh` | Loads one monthly CSV into one table. |
| `backup.sh` | Dumps the reports database. Run nightly. |
| `healthcheck.sh` | Checks both services and that sign-in is required. |

The data holds totals only. Never load a customer name, phone number, address or message. See Terms clause 10.

## Prerequisites

- Docker with the Compose plugin on the VPS.
- Tailscale running on the VPS, and `tailscale ip -4` giving its address.
- `curl` on the VPS (used by `healthcheck.sh`).
- `rclone` only if you set `RCLONE_REMOTE`.
- Port 3040 is not open on the public interface. Do not open it.

## Deploy

Run these as `ubuntu` on the VPS, one step at a time. Each step shows the output to expect. Step 3 runs on your laptop.

1. Get the VPS Tailscale address. You need it for `.env`:

   ```bash
   tailscale ip -4
   ```

   Expected: one line that starts with `100.`. In the steps below, `<tailscale-ip>` means that address.

2. Create the folder and give it to `ubuntu`:

   ```bash
   sudo mkdir -p /opt/growvera/evidence && sudo chown ubuntu:ubuntu /opt/growvera/evidence
   ```

   Expected: no output.

3. Copy the files in. Run this on your laptop, from the repo root. Replace `<vps-address>` with the VPS address:

   ```bash
   scp -r ops/vps/evidence/project ops/vps/evidence/sql ops/vps/evidence/.env.example ops/vps/evidence/.gitignore ops/vps/evidence/docker-compose.yml ops/vps/evidence/backup.sh ops/vps/evidence/healthcheck.sh ops/vps/evidence/load-csv.sh ops/vps/evidence/README.md ubuntu@<vps-address>:/opt/growvera/evidence/
   ```

   Expected: one line per file, each ending at 100%.

4. Make the settings file and set the file modes. The `project/` folder must be readable by the container:

   ```bash
   cd /opt/growvera/evidence
   cp .env.example .env
   chmod 600 .env
   chmod -R a+rX project
   chmod +x backup.sh healthcheck.sh load-csv.sh
   mkdir -p backups
   ```

   Expected: no output. `ls -l .env` shows `-rw-------`.

5. Fill in `.env`:

   ```bash
   nano .env
   ```

   - Set `TAILSCALE_IP` to the address from step 1. Never use `0.0.0.0`.
   - Set `POSTGRES_PASSWORD`, `EVIDENCE_READER_PASSWORD` and `EVIDENCE_BASIC_PASSWORD`. Make each one with `openssl rand -hex 32`. Use a different value for each.
   - Keep a secure copy of `.env` off the VPS.

   Save with Ctrl+O, Enter, then Ctrl+X. Check the placeholders are gone:

   ```bash
   ! grep -q 'change-me\|^TAILSCALE_IP=127\.0\.0\.1' .env && echo "OK: placeholders replaced"
   ```

   Expected: `OK: placeholders replaced`.

6. Check the file:

   ```bash
   docker compose config -q
   ```

   Expected: no output.

7. Start the stack:

   ```bash
   docker compose up -d
   ```

   Expected: the containers `growvera-reports-db` and `growvera-evidence` start. The first start runs `sql/001_reports_schema.sql` once, on an empty volume.

8. Set the reader password. Evidence signs in as `evidence_reader`. The role has no password when it is created, so it cannot log in yet. Set it once, using the same value as `EVIDENCE_READER_PASSWORD` in `.env`:

   ```bash
   docker compose exec reports-db psql -U reports_admin -d reports
   ```

   At the `psql` prompt, run these two lines, then quit:

   ```
   \password evidence_reader
   \q
   ```

   Expected: `psql` asks for the password twice. The password is not kept in git or in the shell history.

9. Run the health check:

   ```bash
   ./healthcheck.sh
   ```

   Expected: `OK evidence reports-db healthy, evidence running, sign-in required`.

## DNS

None. This service has no public hostname. Do not add a DNS record or a Caddy site block for it. Open it from a Tailscale device at `http://<tailscale-ip>:3040/monthly-report`.

## Health

`./healthcheck.sh` prints `OK evidence ...` and exits 0 when:

- `reports-db` is healthy and `evidence` is running, and
- the report site answers 401 without credentials.

It prints `FAIL evidence <reason>` and exits 1 otherwise. A 200 means sign-in is off. Stop and fix `.env` at once.

## Backups

`backup.sh` writes `backups/reports-YYYY-MM-DD.dump` and keeps 14 days. It prints one `OK` or `ERROR` line. If `RCLONE_REMOTE` is set, it also copies the dumps offsite.

Cron line (add with `crontab -e` as the user that owns `/opt/growvera/evidence`):

```
47 4 * * * cd /opt/growvera/evidence && ./backup.sh >> backups/backup.log 2>&1
```

Back up `.env` separately. Without it, the dump cannot be restored into the same setup.

## Restore

```
cd /opt/growvera/evidence
docker compose up -d reports-db
docker compose exec -T reports-db pg_restore -U reports_admin -d reports --clean --if-exists < backups/reports-YYYY-MM-DD.dump
```

Then `docker compose up -d` and `./healthcheck.sh`.

## Updates and rollback

1. Read the upstream changelog first.
2. `docker pull evidencedev/serve:<new-tag>` (or `postgres:<new-tag>`).
3. `docker inspect --format '{{index .RepoDigests 0}}' evidencedev/serve:<new-tag>`
4. Put the new digest and tag into `docker-compose.yml`.
5. Run `./backup.sh`.
6. `docker compose up -d`, then `./healthcheck.sh`.
7. To roll back, put the old tag and digest back, then `docker compose up -d`.

## Monthly report

Do this once a month, after the month closes, for each client.

1. Pull each source for the month and save it as CSV. The header row uses lower-case column names from the schema, and it includes `source` and `pulled_at`. `pulled_at` is the date and time you pulled the number, with the time zone, for example `2027-02-03T09:00:00+11:00`.
   - Search Console (AI clicks): the Search Analytics API with `scope=generativeAi`, or mcp-gsc 0.6.0 `get_ai_performance`. Use the read-only service account that the client has added to their property.
   - Business Profile: the performance counts for calls, website clicks and direction requests, and the review count and rating.
   - Job software: the client's own export (for example ServiceM8), counted by lead source tag. Totals only.
2. Load each file: `./load-csv.sh <table> <file.csv>`. Output says how many rows loaded.
3. Open `http://<tailscale-ip>:3040/monthly-report` from a Tailscale device and sign in.
4. Pick the client and the report month in the two dropdowns.
5. Print to PDF from the browser (Save as PDF). Turn on background graphics.
6. Check the PDF wording against `src/lib/claims.ts`. No promises of enquiries, rankings or revenue.
7. Send the PDF to the client.

### Re-loading a month

A second load of the same month fails on the primary key. To replace a month, delete its rows first, then load again. Example for one client and one table:

```
docker compose exec reports-db psql -U reports_admin -d reports \
  -c "delete from reports.lead_source_month where client_id = 'client-id' and month = '2027-01-01';"
```

### Where AI clicks come from

Google added `scope=generativeAi` to the Search Analytics API on 9 Dec 2026. It returns clicks and impressions for AI Overviews and AI Mode, combined. It has no query breakdown and no average position. The data starts on 18 May 2026. If a client has no AI rows, the report says "No data for this month". Do not hide the section.

## Why internal only

Evidence Core shows every report to every signed-in viewer. It has no per-client access control. So one shared instance cannot keep clients apart. Clients get a PDF, and only the owner signs in. Evidence Studio (paid, hosted) has per-viewer access. Moving to it is the owner's decision.

## Data rule

Totals only. Each table keeps `source` and `pulled_at`, and the report prints both under each section. No customer names, phone numbers, addresses or messages, ever (Terms clause 10). Passwords and the Tailscale address stay in `.env` only.

## Done when

- [ ] `docker compose -f docker-compose.yml --env-file .env.example config -q` passes.
- [ ] Every `.sh` file passes `bash -n`.
- [ ] `reports-db` is healthy and `evidence` is running on the VPS.
- [ ] The reader password is set, and Evidence connects to `reports`.
- [ ] `./healthcheck.sh` prints `OK evidence`.
- [ ] Port 3040 answers 401 without credentials, and not on the public address.
- [ ] One test month loads with `load-csv.sh`, and the PDF shows each source and pulled date.
- [ ] `backup.sh` runs and the cron line is in place.
