# freellmapi on the VPS (unified LLM key and model router)

Run these on the VPS as `ubuntu`. They touch only `/opt/growvera/freellmapi` and containers named `growvera-*`.

## Purpose

freellmapi gives GrowVera one OpenAI-compatible API and one key in front of free model providers. Basem's decision (12 Dec 2026): it is used only for work with no prospect or client data, and never for sending. Anything touching prospect or client data starts at Claude Haiku 5.5 (`docs/ops/model-routing.md`; WS4 applies the same rule to outbound).

The pipeline pins every request to `gemini-3.8-flash`. Kimi is the fallback that WS4 chose. Never send `model: "auto"`.

This folder holds the deployment files. It has no secrets. Real values live in `/opt/growvera/freellmapi/.env` on the VPS.

Capacity and data, checked 12 Dec 2026 (`docs/research/2026-12-ws6-freellmapi.md`):

- The Gemini 3.8 Flash free tier allows about 20 requests a day per Google project (community reports; Google shows the live limit only in AI Studio). Expect most volume above that to fall to the next rung. Do not create extra Google projects to get more quota.
- `kimi-k2.6` is not in this release's bundled catalogue and its free endpoints are rate-limited. Treat Claude Haiku 5.5 as the real fallback (`docs/ops/model-routing.md`).
- Google's terms for unpaid Gemini use let Google use and human-review the content, and say not to send personal information. So freellmapi gets public information only: never a client's customer names, phone numbers, addresses or messages.

## Facts

- Software: freellmapi, version v0.16.72, tagged 11 Dec 2026. Licence: MIT.
- Upstream: GitHub, repository `tashfeenahmed/freellmapi`. Last commit checked: `dc8228cd45f4` (11 Dec 2026). The project releases almost daily.
- Image: `ghcr.io/tashfeenahmed/freellmapi:v0.16.72`, pinned by digest in `docker-compose.yml`. No auto-update.
- Ports: the app listens on 3001 inside the container. The dashboard is published on the Tailscale address at port 3031. The public API goes through Caddy (see DNS).
- Data: `/app/server/data` in the container, `./data` on the host. The database is `freeapi.db` (SQLite). Dumps go to `data/backups/`.
- The app runs as user ID 1000. Its entrypoint fixes the ownership of the data folder.
- Health route: `/api/ping`. It needs no login.
- `ENCRYPTION_KEY` is 64 hex characters. It is required in production. It must never change, or the stored secrets cannot be read.
- Dashboard sign-in: email and password. The first account needs a one-time setup code, which the logs print when the app is not on loopback. OIDC is optional. The app has no built-in TOTP.
- The unified key (`freellmapi-...`) lives in the `settings` table. It survives a dump restore.
- `users`, `sessions` and `url_tokens` are never in dumps.

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.yml` | The service. Image pinned by digest. Dashboard port bound to the Tailscale address. Joins the external `growvera-edge` network. |
| `.env.example` | Settings template. Copy to `.env` on the VPS and fill in. |
| `.gitignore` | Keeps `.env`, `data/` and `backups/` out of git. |
| `backup.sh` | Nightly database and dump backup, 14-day retention. |
| `import-desktop-dump.sh` | Imports a `.sql` export from the desktop app. Has a `--check-only` mode. |
| `healthcheck.sh` | Checks the container, the public API and the model pin. |
| `README.md` | This runbook. |

## Prerequisites

- An Ubuntu or Debian VPS with Docker and the Compose plugin (`docker compose version` should print a version).
- Tailscale installed and logged in on the VPS and on the owner's laptop. Both must be in the same tailnet.
- Caddy from `ops/vps/caddy/` running. It must be on the `growvera-edge` network.
- The external Docker network `growvera-edge`. Create it once, if it does not exist yet:

  ```bash
  docker network create growvera-edge
  ```

- `sqlite3` on the host: `sudo apt install sqlite3`. Needed for the desktop import. `backup.sh` uses it when present.
- `openssl` (for generating keys) and `xxd` (for the key check in the import script). Both are usually installed. `sudo apt install xxd` if not.
- `rclone` is optional. Only needed for offsite backups.

Find the VPS Tailscale address:

```bash
tailscale ip -4
```

It starts with `100.`. Use it for `TAILSCALE_IP`.

## Deploy

Run these as `ubuntu` on the VPS, one step at a time. Each step shows the output to expect. Step 3 runs on your laptop.

1. Get the VPS Tailscale address. You need it for `.env`:

   ```bash
   tailscale ip -4
   ```

   Expected: one line that starts with `100.`. In the steps below, `<tailscale-ip>` means that address.

2. Create the folder and give it to `ubuntu`:

   ```bash
   sudo mkdir -p /opt/growvera/freellmapi && sudo chown ubuntu:ubuntu /opt/growvera/freellmapi
   ```

   Expected: no output.

3. Copy the files in. Run this on your laptop, from the repo root. Replace `<vps-address>` with the VPS address:

   ```bash
   scp ops/vps/freellmapi/.env.example ops/vps/freellmapi/.gitignore ops/vps/freellmapi/docker-compose.yml ops/vps/freellmapi/backup.sh ops/vps/freellmapi/import-desktop-dump.sh ops/vps/freellmapi/healthcheck.sh ops/vps/freellmapi/README.md ubuntu@<vps-address>:/opt/growvera/freellmapi/
   ```

   Expected: one line per file, each ending at 100%.

4. Make the settings file and the folders:

   ```bash
   cd /opt/growvera/freellmapi
   cp .env.example .env
   chmod 600 .env
   mkdir -p data backups
   chmod +x backup.sh import-desktop-dump.sh healthcheck.sh
   ```

   Expected: no output. `ls -l .env` shows `-rw-------`.

5. Edit `.env`:

   ```bash
   nano .env
   ```

   - Set `TAILSCALE_IP` to the address from step 1.
   - Set `ALLOWED_HOSTS` to `llm.growvera.com.au,<tailscale-ip>`, with the same address.
   - Set `ENCRYPTION_KEY`. On a new server, make a new key with `openssl rand -hex 32` and paste the output in. Save a copy in Basem's password manager before step 7. For a restore from the desktop app, use the desktop key instead (see "Restore from the desktop app's .sql export"). Set it before the first start.
   - Leave `FREELLMAPI_KEY` empty for now. Check that `PIN_MODEL` is `gemini-3.8-flash`.

   Save with Ctrl+O, Enter, then Ctrl+X. Check the placeholders are gone:

   ```bash
   ! grep -q '<tailscale-ip>\|change-me' .env && echo "OK: placeholders replaced"
   ```

   Expected: `OK: placeholders replaced`.

6. Create the shared network. This does nothing if it already exists:

   ```bash
   docker network inspect growvera-edge >/dev/null 2>&1 || docker network create growvera-edge
   ```

   Expected: `growvera-edge` if it was created, or no output if it already existed.

7. Check the file, start the app, and read the one-time setup code:

   ```bash
   docker compose config -q
   docker compose up -d
   docker compose logs freellmapi | grep -i setup
   ```

   Expected: `config -q` prints nothing. `up -d` starts the container `growvera-freellmapi`. The `grep` prints the setup code line from the logs.

   If the container exits with a message about `TAILSCALE_IP`, `.env` is missing that value. If it exits with a bind error, Tailscale is not up yet. Start Tailscale, then run `docker compose up -d` again.

8. Create the dashboard account. From your laptop, with Tailscale on, open `http://<tailscale-ip>:3031`. Use the setup code from step 7. Choose a long, unique password and store it in Basem's password manager.

9. Copy the unified key. On the dashboard, open the Keys page and copy the key (`freellmapi-...`). On the VPS:

   ```bash
   nano .env
   docker compose up -d
   ```

   Put the key in `FREELLMAPI_KEY`, then save. The `up -d` reloads `.env`. Expected: the container `growvera-freellmapi` is started again.

10. Run the checks:

    ```bash
    ./healthcheck.sh
    ss -ltnp | grep 3031
    ```

    Expected: `OK freellmapi healthy; /v1/models 200; chat on gemini-3.8-flash 200; routed via gemini-3.8-flash`. The `ss` line shows the `100.` address only, not `0.0.0.0` or `*`. If the check fails on `/v1/models`, Caddy or the `llm` DNS record is not ready yet. See the DNS section.

## DNS

Basem adds this record:

- `llm.growvera.com.au`: an A record to the VPS public IP address, **DNS only** (no Cloudflare proxy). Caddy then gets its certificate over HTTP-01, and long streamed responses are not cut at 100 seconds.

Only Caddy serves this host. It sends `/v1/*` and `/v1beta/*` to freellmapi, and answers every other path with 404. The dashboard never goes through Caddy.

## Restore from the desktop app's .sql export

Use this to move the desktop app's keys and settings to the VPS.

Before you start:

1. The desktop app and the VPS must run the same release (v0.16.72 now). A dump restores only at the same schema. To see the desktop's release, open its dashboard menu (**⋯ → Check for updates**). If it differs, update the desktop app to v0.16.72 first, or pin the VPS to the desktop's release tag and digest instead.
2. `ENCRYPTION_KEY` on the VPS must equal the desktop's `.encryption-key` file. The file is in the app's data folder:
   - macOS: `~/Library/Application Support/FreeLLMAPI/`
   - Windows: `%APPDATA%\FreeLLMAPI\`

   Basem copies the key to the VPS through a password manager. Never send it in chat or commit it to git.

Steps:

1. On the desktop, go to **Keys → Backups**. Press **Back up now** (full). Download the `.sql` file.
2. Copy the file to the VPS:

   ```bash
   scp freellmapi-backup.sql <user>@<tailscale-ip>:~/
   ```

3. On the VPS, set `ENCRYPTION_KEY` in `.env` to the desktop key (best before the first start). Keep the file mode at 600. If the app was already started with another key, run `docker compose up -d` now so the container picks up the new key (`docker compose start` and `restart` do not reload `.env`). The fresh install has no provider keys yet, so nothing is lost.
4. Check the dump. This reads the header and the key fingerprint, and changes nothing:

   ```bash
   cd /opt/growvera/freellmapi
   ./import-desktop-dump.sh --check-only ~/freellmapi-backup.sql
   ```

   If it prints `ERROR: key fingerprint mismatch`, the key in `.env` is not the desktop key. Fix `.env` and run again.

5. Import the dump. This stops the app, copies the file into `data/backups/`, adds it to the app's backup list, and starts the app again:

   ```bash
   sudo ./import-desktop-dump.sh ~/freellmapi-backup.sql
   ```

6. In the dashboard, go to **Keys → Backups** and press **Restore** on the file. The app checks the format, schema and key. It makes a pre-restore snapshot first.
7. On the **Keys** page, check the unified key matches the desktop's.
8. Delete the copy in your home folder: `rm ~/freellmapi-backup.sql`.

The script refuses file names with characters outside `A-Z a-z 0-9 . _ -`. It also refuses to overwrite a file already in `data/backups/`.

## Pin the model

- Send `"model": "gemini-3.8-flash"` in every request. Never send `auto`.
- An explicit model id is a strict pin while the setting "unify models" stays on (the default). The router then fails over only between providers of that same model.
- A disabled model returns 404. The pipeline treats 404 as "down" and falls back to Haiku 5.5.
- Check the `X-Routed-Via` response header on a test call. It should name `gemini-3.8-flash`.

Test call (put the key in an environment variable first, and do not paste it in chat):

```bash
curl -sS -D - https://llm.growvera.com.au/v1/chat/completions \
  -H "Authorization: Bearer $FREELLMAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"gemini-3.8-flash","messages":[{"role":"user","content":"Reply with OK"}],"max_tokens":5}'
```

## Cloud access

- Cloud sessions call `https://llm.growvera.com.au/v1`.
- The pipeline reads `FREELLMAPI_BASE_URL` (set to `https://llm.growvera.com.au/v1`) and `FREELLMAPI_KEY`.
- Basem saves the unified key in the credential form for that host. The network proxy then adds it to requests from cloud sessions. The key never goes in git or chat.
- After a key rotation, update the credential form and `FREELLMAPI_KEY` in `.env`.

## Health

- `docker compose ps` shows `healthy`.
- `./healthcheck.sh` prints one line:
  - `OK freellmapi ...` means healthy.
  - `FAIL freellmapi <reason>` means a check failed. Exit code is 1.
  - `WARN freellmapi ...` means `FREELLMAPI_KEY` is empty, so the API checks were skipped.

The script checks three things, in order:

1. The container reports healthy.
2. `https://llm.growvera.com.au/v1/models` answers 200 with the unified key.
3. A short chat completion on `PIN_MODEL` answers 200, and `X-Routed-Via` names `PIN_MODEL`.

Optional cron, every 15 minutes:

```cron
*/15 * * * * cd /opt/growvera/freellmapi && ./healthcheck.sh >> backups/health.log 2>&1
```

## Backups

`backup.sh` writes these files into `backups/` each night:

- `freellmapi-YYYY-MM-DD.sqlite`: the database.
- `freellmapi-dump-YYYY-MM-DD.sql`: the newest `.sql` dump in `data/backups/`, if the app wrote one.

Files older than 14 days are deleted.

Turn on the dashboard's **daily dump schedule** (on the Backups page). Without it, there is no `.sql` file for the script to copy.

Test it once by hand:

```bash
cd /opt/growvera/freellmapi
./backup.sh
ls -l backups/
```

Add the cron job (`crontab -e` as the same user):

```cron
27 4 * * * cd /opt/growvera/freellmapi && ./backup.sh >> backups/backup.log 2>&1
```

Offsite copy (optional). Set up an rclone remote with `rclone config`. Then add this to `.env`:

```bash
RCLONE_REMOTE=<remote>:<bucket-or-folder>
```

Keep a secure copy of `.env` outside the VPS. The database is encrypted with `ENCRYPTION_KEY`. Without it, the backups cannot be read.

## Restore from the VPS's own backup

1. Stop the app: `docker compose stop freellmapi`
2. Put the database back and remove the old WAL files:

   ```bash
   cp backups/freellmapi-YYYY-MM-DD.sqlite data/freeapi.db
   rm -f data/freeapi.db-wal data/freeapi.db-shm
   sudo chown 1000:1000 data/freeapi.db
   ```

3. Check `.env` has the same `ENCRYPTION_KEY` as when the backup was made.
4. Start the app: `docker compose start freellmapi`
5. Run `./healthcheck.sh`.

Rehearse this on a copy of the data first, not on the live data.

## Updates and rollback

Read the upstream CHANGELOG before each update. Then:

1. If dumps must move between the desktop and the VPS, update the desktop app to the same release first.
2. Run `./backup.sh` and confirm the new files exist.
3. Pull the new image and get its digest:

   ```bash
   docker pull ghcr.io/tashfeenahmed/freellmapi:<new-tag>
   docker inspect --format '{{index .RepoDigests 0}}' ghcr.io/tashfeenahmed/freellmapi:<new-tag>
   ```

4. In `docker-compose.yml`, update the tag and the `@sha256:` value on the image line. Update the header comment too.
5. Run `docker compose up -d`. Migrations run on start.
6. Run `./healthcheck.sh`.

To roll back, put the old tag and digest back in `docker-compose.yml`, then `docker compose up -d`. Migrations run on start, so the old release may not read the new database. If you rolled back, restore the backup taken before the update (see "Restore from the VPS's own backup"). Use only that pre-update backup.

## Security notes

- The dashboard is never public. Its port is bound to the Tailscale address only.
- Caddy exposes only `/v1/*` and `/v1beta/*` on the `llm` host. Every other path returns 404.
- Dashboard sign-in is email and password, reached only over Tailscale. The app has no built-in TOTP. OIDC is optional and not set up in this runbook. If someone turns it on, add the steps here.
- Rotate the unified key from the dashboard if it leaks. Then update the credential form (see "Cloud access") and `FREELLMAPI_KEY` in `.env`.
- The upstream project describes itself as for personal experimentation and learning, not production. See the research note `docs/research/2026-12-ws6-freellmapi.md` for the risks and why GrowVera accepts them.
- Data rule: public information only goes through freellmapi (see Purpose). Drafts that touch a client's customer data start at Claude Haiku 5.5.
- Never commit `.env`, `data/` or `backups/`. Never paste keys into chat.

## Done when

- [ ] `docker compose ps` shows `healthy`.
- [ ] `ss -ltnp | grep 3031` shows the Tailscale address only.
- [ ] The dashboard opens over Tailscale and refuses from outside.
- [ ] `https://llm.growvera.com.au/v1/models` answers 401 without a key.
- [ ] `./healthcheck.sh` prints `OK`.
- [ ] A test call with `gemini-3.8-flash` shows `X-Routed-Via` naming that model.
- [ ] `./backup.sh` has run once by hand, the cron line is in place, and the daily dump is on.
- [ ] A restore has been rehearsed on a copy, not on the live data.
- [ ] If a desktop dump was used: the import ran, the restore is done, and the unified key matches the desktop's.
