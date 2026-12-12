# OpenGMB on the VPS (Business Profile reviews, posts and approvals)

Run these on the VPS as `ubuntu`. They touch only `/opt/growvera/opengmb` and containers named `growvera-*`.

## Purpose

OpenGMB runs the client Business Profile work on the VPS. It holds the reviews inbox, reply drafts, posts, profile edits and the approval queue, and it has an MCP server for our own tools.

Nothing goes live on a client's profile without a person approving it. Posts, profile edits and replies to 1 to 3 star reviews always need a person. The client approves before anything is published (Terms clause 3).

OpenGMB is not public as a dashboard. Its web app is public at `gbp.growvera.com.au` (sign-in and the public MCP route). Its MCP port is on Tailscale only.

## Facts

- Software: OpenGMB, community edition, by Synectus.
- Licence: MIT.
- Upstream: https://github.com/synectus/OpenGMB
- Version: commit `fb5ef2ff9ab686ac8f336387907b0b4082b1dc72`, dated 5 Dec 2026. The upstream repo has no tags and no releases.
- Last upstream commit checked: `fb5ef2f`, on 12 Dec 2026.
- Image: none published upstream. Built on the VPS as `opengmb-selfhost:fb5ef2f`.
- Base images, pinned by digest:
  - `node:22-slim@sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070` (in the Dockerfile, set by `fetch-source.sh`)
  - `postgres:16@sha256:ce81150802644ddfac1db4da9e63be6f2a3818aa6ee98a7a28838aeea65dc37a`
- Services: `web` (port 3000 on network `growvera-edge`), `worker` (port 3200 on `growvera-edge`), `mcp` (port 3100, Tailscale `:3101`), `postgres` (no public port), `migrate` (runs once).
- Data: one named volume, `opengmb_pgdata`. All state is in Postgres, including the job queue and OAuth signing keys.
- Build needs about 4 GB of free RAM and 2 GB of disk.

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.yml` | The stack. Adapted from upstream `deploy/selfhost/docker-compose.yml`. |
| `.env.example` | Every variable the stack reads, with placeholders. Copy to `.env`. |
| `.gitignore` | Keeps `.env`, `data/`, `backups/` and the upstream clone `src/` out of git. |
| `fetch-source.sh` | Clones `./src` at the pinned commit and pins the Dockerfile's base image. |
| `backup.sh` | Dumps the database to `./backups`. |
| `healthcheck.sh` | Checks the containers and the public health route. |
| `README.md` | This runbook. |

## Prerequisites

- Docker Engine 24 or later, and Compose v2.24 or later (the `env_file` form with `required:` needs it).
- Git on the VPS (for `fetch-source.sh`).
- Tailscale running on the VPS, and `TAILSCALE_IP` known.
- The external Docker network `growvera-edge`: `docker network create growvera-edge` (once).
- The shared Caddy from `ops/vps/caddy/` running, with its reload working.
- Outbound HTTPS to GitHub, Docker Hub and the npm registry during the build.
- Build memory: about 4 GB free. If the VPS has less, add swap first or build on a bigger machine and copy the image.

## Deploy

This is Basem's checklist, in order. Steps 1 to 8 run as `ubuntu` on the VPS, one step at a time. Step 2 runs on your laptop. Step 10 happens in a browser. Each step shows the output to expect.

1. Create the folder and give it to `ubuntu`:

   ```bash
   sudo mkdir -p /opt/growvera/opengmb && sudo chown ubuntu:ubuntu /opt/growvera/opengmb
   ```

   Expected: no output.

2. Copy the files in. Run this on your laptop, from the repo root. Replace `<vps-address>` with the VPS address:

   ```bash
   scp ops/vps/opengmb/.env.example ops/vps/opengmb/.gitignore ops/vps/opengmb/docker-compose.yml ops/vps/opengmb/fetch-source.sh ops/vps/opengmb/backup.sh ops/vps/opengmb/healthcheck.sh ops/vps/opengmb/README.md ubuntu@<vps-address>:/opt/growvera/opengmb/
   ```

   Expected: one line per file, each ending at 100%.

3. Fetch the pinned source:

   ```bash
   cd /opt/growvera/opengmb
   chmod +x fetch-source.sh backup.sh healthcheck.sh
   ./fetch-source.sh
   ```

   Expected: `OK fetch-source fb5ef2ff9ab686ac8f336387907b0b4082b1dc72 (3 base image lines pinned)`, with the full commit.

4. Make the settings file and the backup folder:

   ```bash
   cp .env.example .env
   chmod 600 .env
   mkdir -p backups
   ```

   Expected: no output.

5. Fill in `.env`:

   ```bash
   nano .env
   ```

   - Set `TAILSCALE_IP` to the output of `tailscale ip -4`. Set `WEB_URL` if it is different from the default.
   - Make secrets with `openssl rand -hex 24` (`POSTGRES_PASSWORD`) or `openssl rand -base64 32` (the others). Use two different values for `ENCRYPTION_KEY` and `AUDIT_CHECKPOINT_KEY`. Replace every `change-me`.
   - Leave the AI keys empty. Leave `GOOGLE_BUSINESS_API_MODE=mock` until the API is approved.

   Save with Ctrl+O, Enter, then Ctrl+X. Check the placeholders are gone:

   ```bash
   ! grep -q 'change-me\|^TAILSCALE_IP=127\.0\.0\.1' .env && echo "OK: placeholders replaced"
   ```

   Expected: `OK: placeholders replaced`.

6. Create the shared network. This does nothing if it already exists:

   ```bash
   docker network inspect growvera-edge >/dev/null 2>&1 || docker network create growvera-edge
   ```

   Expected: `growvera-edge` if it was created, or no output if it already existed.

7. Build and start. The first build takes a while:

   ```bash
   docker compose config -q
   docker compose up -d --build
   ```

   Expected: `config -q` prints nothing. The build ends, and the containers named `growvera-opengmb-*` start.

8. Check the stack:

   ```bash
   docker compose ps
   docker compose logs migrate | tail -n 5
   ```

   Expected: `postgres`, `web`, `mcp` and `worker` show `healthy`. `migrate` shows `Exited (0)`. The log ends with "migrations applied".

9. Add the DNS record for `gbp` (see DNS), then reload Caddy and run the health check:

   ```bash
   cd /opt/growvera/caddy && docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
   cd /opt/growvera/opengmb && ./healthcheck.sh
   ```

   Expected: the reload ends with no error. The health check prints `OK opengmb postgres, web, mcp, worker healthy; https://gbp.growvera.com.au/api/health ok`.

10. First sign-in, in a browser. Open `https://gbp.growvera.com.au/sign-in`. Sign in with `OWNER_EMAIL` and `OWNER_PASSWORD`. Then:
    - Change the owner password in the app. The value in `.env` is used on the first start only.
    - Turn on two-step sign-in (TOTP) and save the backup codes in Basem's password manager. The backup codes are the only way back in if the authenticator is lost.
    - Check that TOTP is asked on the next sign-in. One upstream UI string calls two-factor "optional". The code and `SETUP.md` require it.

11. Create the MCP token later, in the web app at `/settings/tokens`. Store it in the password manager.

## DNS

Basem adds these records. Both are DNS only, with no Cloudflare proxy.

| Record | Points to | When |
| --- | --- | --- |
| `gbp.growvera.com.au` | VPS public IP (A record) | At deploy. Serves the web app and the public MCP route. |
| `gbp-worker.growvera.com.au` | VPS public IP (A record) | Later, only when Pub/Sub review notifications or DataForSEO pingbacks are switched on. Until then, leave it out. |

The Caddy blocks for both names are in `ops/vps/caddy/Caddyfile`. Reload after any change:
`cd /opt/growvera/caddy && docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile`.

## Go-live order

1. Mock mode. `GOOGLE_BUSINESS_API_MODE=mock`, with the built-in sample account. Use it while the API access is pending.
2. Live, read-only. Set `GOOGLE_BUSINESS_API_MODE=live` only when the Business Profile API quota shows 300 queries per minute. Keep `GOOGLE_BUSINESS_WRITES` empty. Run it for at least one week.
3. Writes. Set `GOOGLE_BUSINESS_WRITES=live` only after the read-only week and Basem's written go-ahead.

After each change: `docker compose up -d`. Do not use `docker compose restart`, because it does not reload `.env`.

## Google set-up

Do this after the Business Profile API access is approved (the Chrome tasks list has the steps).

1. Enable the five APIs in the Google Cloud project: Account Management, Business Information, Performance, Notifications, and the legacy My Business API (reviews and media).
2. Set up the OAuth consent screen with the scope `business.manage` and the test users.
3. Create a Web OAuth client with these two redirect URIs:
   - `https://gbp.growvera.com.au/api/google/callback`
   - `https://gbp.growvera.com.au/api/auth/callback/google`
4. Put the client ID and secret in `.env`, then `docker compose up -d`.

While the consent screen is in "Testing", Google expires connections every 7 days. Put a weekly calendar task on the coordinator's list to reconnect each client profile. Stop when the app is verified.

## MCP

- The public MCP route is `https://gbp.growvera.com.au/mcp`. Web passes it to the MCP service.
- Create a human-in-the-loop token only. A bot may draft and submit. It may never approve or publish.
- Admin access to the MCP port is `http://<tailscale-ip>:3101`, over Tailscale only.

## Health

Run `./healthcheck.sh`. It prints one `OK` or `FAIL` line.

## Uptime

The coordinator runs `./healthcheck.sh` from its cron, as in `ops/vps/README.md`, and alerts Basem on a `FAIL`. Upstream's `uptime-check.sh` needs a Resend account, so we do not use it. Remember: `docker compose restart` does not reload `.env`; after an `.env` change run `docker compose up -d`.

## Backups

- `./backup.sh` writes `backups/opengmb-YYYY-MM-DD.dump` and keeps 14 days.
- Cron: `37 4 * * * cd /opt/growvera/opengmb && ./backup.sh >> backups/backup.log 2>&1`.
- Offsite: set `RCLONE_REMOTE` in `.env` (for example `b2:growvera-opengmb`). rclone must be installed.
- Back up `.env` separately, in the password manager. A dump cannot be used without `ENCRYPTION_KEY` and `AUDIT_CHECKPOINT_KEY`.

## Restore

Restore into the same release. Use the same `.env`.

1. Stop the apps, keep the database up:
   `docker compose stop web mcp worker` then `docker compose up -d postgres`.
2. Restore the dump:
   `docker compose exec -T postgres pg_restore -U syngmb -d syngmb --clean --if-exists < backups/opengmb-YYYY-MM-DD.dump`.
3. Start everything: `docker compose up -d`.
4. Run `./healthcheck.sh`.

A dump from a newer commit will not restore into an older one, because migrations only move forward.

## Updates and rollback

1. Read the upstream commit log between the old and new commits on GitHub. Check the changes to the Google, auth and approval code.
2. Back up first: `./backup.sh`, and copy `.env`.
3. In `fetch-source.sh`, change `COMMIT`. In `docker-compose.yml`, change the image tag (`opengmb-selfhost:<short commit>`) and the `SOURCE_COMMIT` build arg to match.
4. Run `./fetch-source.sh`, then `docker compose up -d --build`.
5. Run `./healthcheck.sh`.

Rollback: put the old commit and tag back, run `./fetch-source.sh`, then `docker compose up -d --build`. If migrations ran, restore the pre-update dump as well, because migrations run forward only.

To update a base image digest: pull the new tag, read its digest, and change the line here (postgres) or in `fetch-source.sh` (node). Then run `docker compose up -d --build`.

## Security notes

- Never add a public port to `web`, `worker`, `postgres` or `migrate`. Public traffic goes through Caddy only.
- Keep `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` empty. Drafts come from the routing ladder in `docs/ops/model-routing.md`.
- Keep `.env` at mode 600. Never commit it or paste it into chat.
- Client data stays with the client. Do not copy reviews or customer names into this repo.

## Done when

- [ ] `fetch-source.sh` prints `OK` and the three base image lines are pinned.
- [ ] `docker compose ps` shows postgres, web, mcp and worker healthy, and migrate `Exited (0)`.
- [ ] `./healthcheck.sh` prints `OK opengmb`.
- [ ] The owner password is changed, TOTP is on, and the backup codes are in the password manager.
- [ ] The `gbp` DNS record exists, and `https://gbp.growvera.com.au/sign-in` answers over HTTPS.
- [ ] The MCP port answers only on the Tailscale address.
- [ ] `backup.sh` prints `OK`, and the cron line is set.
- [ ] A test restore from the newest dump has been run on a spare stack.
- [ ] `GOOGLE_BUSINESS_API_MODE` is `mock` until the API quota shows 300 queries per minute.
