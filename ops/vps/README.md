# VPS index and host set-up

Run these on the VPS as `ubuntu`. This page covers the whole host. Each service folder has its own runbook. Read this page first, then follow the runbook for each service.

Rules for this host:

- The host also runs another project. Change nothing that GrowVera does not own.
- Each service lives in `/opt/growvera/<service>`. Its containers are named `growvera-*`.
- Secrets live only in each service's `.env` file, with mode 600. Never put them in git or chat.

## What runs where

| Folder | Installed at | Public address | Tailscale only | Backup cron | Status |
| --- | --- | --- | --- | --- | --- |
| `caddy/` | `/opt/growvera/caddy` | Ports 80 and 443. Only Caddy publishes these. | none | none | Deploy first |
| `freellmapi/` | `/opt/growvera/freellmapi` | `llm.growvera.com.au`, `/v1/*` and `/v1beta/*` only | Dashboard on port 3031 | `27 4 * * *` | Deploy second |
| `evidence/` | `/opt/growvera/evidence` | None | Report site on port 3040 | `47 4 * * *` | Deploy third |
| `opengmb/` | `/opt/growvera/opengmb` | `gbp.growvera.com.au`. `gbp-worker` later. | MCP on port 3101 | `37 4 * * *` | Deploy after the GBP API is approved. Mock mode until then. |
| `serpbear/` | See the note below | None | App on port 3030 | `17 4 * * *` | Deploy last |
| `reacher/` | Not deployed | None | None | None | **Disabled** |

**SerpBear note.** The convention is `/opt/growvera/serpbear`. The SerpBear runbook (`ops/vps/serpbear/README.md`) still says `/opt/serpbear`, and its container is named `serpbear`, not `growvera-serpbear`. Fix that runbook before the first deploy. Until then, use the path its runbook gives.

**Reacher note.** Reacher is disabled. Owner and lawyer decision pending (legal pack Q1). Do not deploy it here. Its folder holds a disabled compose file, and the deploy workflow cannot target it.

## Host set-up (once)

Run each step as `ubuntu`. Do not change other projects on this host.

1. Check the host:

   ```bash
   lsb_release -ds
   whoami
   docker --version
   docker compose version
   tailscale version
   ```

   Expected: an Ubuntu 24.04 line, then `ubuntu`. Docker and Tailscale print a version. If one says `command not found`, install it in the next steps.

2. Install Docker Engine and the Compose plugin if they are missing. Follow Docker's official Ubuntu guide at `docs.docker.com/engine/install/ubuntu/`. Use Docker's apt repository.

   Expected: `docker compose version` prints a version.

3. Install Tailscale if it is missing. Follow `tailscale.com/download`, then sign in:

   ```bash
   sudo tailscale up
   tailscale ip -4
   ```

   Expected: `tailscale up` prints a sign-in link. Open it in Basem's browser and sign in there. `tailscale ip -4` prints one line that starts with `100.`. Keep that address out of the repo.

4. Install the small tools the runbooks use:

   ```bash
   sudo apt-get update
   sudo apt-get install -y sqlite3 xxd git curl
   ```

   Expected: the command ends with no errors. Install `rclone` only if Basem approves offsite backups.

5. Check the firewall. Do not change rules that belong to the other project:

   ```bash
   sudo ufw status verbose
   ```

   If ufw is active, add the GrowVera ports:

   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 443/udp
   sudo ufw status
   ```

   Expected: the last command lists the four rules. If ufw is inactive, turn it on only with Basem's OK, and only after `OpenSSH` is allowed. If SSH is Tailscale-only, Basem decides the SSH rule.

   Docker writes its own firewall rules for published ports, and they can bypass ufw. The bind address is the real control. Publish nothing on `0.0.0.0` except Caddy's ports 80 and 443.

6. Allow `ubuntu` to run Docker without `sudo`. Do this only with Basem's OK:

   ```bash
   sudo usermod -aG docker ubuntu
   ```

   Then log out, log back in, and run `docker ps`. Expected: a table header, with no permission error. Every runbook assumes this. Without it, each `docker` command needs `sudo`.

7. Check the time zone. Cron uses the server clock, and the plan does not set a zone:

   ```bash
   timedatectl | grep "Time zone"
   ```

   Expected: one line. Note the zone. The backup cron times below assume the server clock.

8. Create the folders. Each runbook does this too, so running it here once is fine:

   ```bash
   for s in caddy freellmapi evidence opengmb; do
     sudo mkdir -p /opt/growvera/$s && sudo chown ubuntu:ubuntu /opt/growvera/$s
   done
   ls -ld /opt/growvera/*
   ```

   Expected: four folders, each owned by `ubuntu`.

9. Create the shared Docker network. It does nothing if it already exists:

   ```bash
   docker network inspect growvera-edge >/dev/null 2>&1 || docker network create growvera-edge
   ```

   Expected: `growvera-edge` if it was created, or no output if it existed.

## Deploy order

1. Finish the host set-up above.
2. Check ports 80 and 443. Run the check in `caddy/README.md`, "Before you start". If another project owns either port, **stop and ask Basem.** Do not stop or change that proxy.
3. **Caddy:** follow `ops/vps/caddy/README.md`. Caddy's Caddyfile also has `gbp` blocks. Their DNS records do not exist yet, so Caddy may log certificate errors for those names. The `llm` route still works.
4. **freellmapi:** follow `ops/vps/freellmapi/README.md`. The public API returns 502 until freellmapi runs.
5. **Evidence:** follow `ops/vps/evidence/README.md`. It has no public address.
6. **OpenGMB:** follow `ops/vps/opengmb/README.md`. Keep `GOOGLE_BUSINESS_API_MODE=mock` until the Business Profile API quota shows 300. Add the `gbp` DNS record during its deploy, then reload Caddy.
7. **SerpBear:** follow `ops/vps/serpbear/README.md`, at the path its runbook gives (see the note above).
8. **Reacher:** skip. It is disabled.

## DNS records

Basem adds these records. Every record is DNS only. Turn off the Cloudflare proxy.

| Type | Name | Points to | When |
| --- | --- | --- | --- |
| A | `llm.growvera.com.au` | VPS public IP | Before Caddy starts. Its certificate needs this record. |
| A | `gbp.growvera.com.au` | VPS public IP | At the OpenGMB deploy |
| A | `gbp-worker.growvera.com.au` | VPS public IP | Later. Only when Pub/Sub review notifications or DataForSEO pingbacks are on. Leave it out until then. |

No DNS record for Evidence, SerpBear or any dashboard. They are Tailscale only. No `verify` record while Reacher is disabled.

## Health checks

Run each service's health check. Each one prints one line: `OK <service> ...` when healthy, or `FAIL <service> <reason>`. Some print `WARN`.

```bash
for s in caddy freellmapi evidence opengmb; do
  "/opt/growvera/$s/healthcheck.sh" || echo "FAIL $s (exit code $?)"
done
```

Expected: one `OK` line per service. The Caddy check fails until its DNS record exists, and that is expected at first.

SerpBear has no `healthcheck.sh`. Check it with `cd /opt/serpbear && docker compose ps` (or the path its runbook gives). Reacher is disabled, so it is not checked.

The plan does not set how often to run this loop. The freellmapi runbook gives an example of every 15 minutes. The coordinator runs it from its own cron.

## Backups

Run each `backup.sh` nightly. Add these lines with `crontab -e` as `ubuntu`:

```cron
17 4 * * * cd /opt/serpbear && ./backup.sh >> backups/backup.log 2>&1
27 4 * * * cd /opt/growvera/freellmapi && ./backup.sh >> backups/backup.log 2>&1
37 4 * * * cd /opt/growvera/opengmb && ./backup.sh >> backups/backup.log 2>&1
47 4 * * * cd /opt/growvera/evidence && ./backup.sh >> backups/backup.log 2>&1
```

Caddy and Reacher have no `backup.sh`. Check the cron lines with `crontab -l`.

Backups stay on the VPS. Setting `RCLONE_REMOTE` (an offsite copy) needs Basem's OK first. Then send a note to WS3, so the privacy policy can name where the copy goes.

## Deploy workflow

The manual workflow is `.github/workflows/deploy-vps.yml`. Run it from GitHub: Actions, then Deploy VPS, then Run workflow. Pick a service, and type `deploy-<service>` in confirm.

It covers `caddy`, `freellmapi`, `evidence` and `opengmb`. SerpBear is deployed by hand. Reacher cannot be deployed.

Repository secrets:

- `VPS_SSH_KEY`: private key for `ubuntu`.
- `VPS_HOST`: the VPS address.
- `VPS_KNOWN_HOSTS`: the host's line from `ssh-keyscan`. This pins the host key.

Repository variable (optional): `VPS_USER`, default `ubuntu`.

If a secret is missing, the job stops green with a notice. The workflow copies files only. It never copies or overwrites `.env`. Run the service's README deploy steps first, so `.env` exists.

SSH must be reachable from GitHub's runners. If SSH is Tailscale-only, Basem adds the Tailscale GitHub Action and an auth key. That is Basem's decision.

## Secrets

- Values live only in `/opt/growvera/<service>/.env`, with mode 600.
- Keep a copy of each `.env` in Basem's password manager.
- Never put secrets in git, this repo or chat.
- Cloud runs get keys through the network proxy credential form, for that host only.

## Data rules

- Reacher is not deployed until Basem approves it and the privacy policy covers address verification (WS3).
- Evidence holds totals only. Freellmapi gets public information only. See each runbook's data rule.

## Open items

- SerpBear: its runbook still uses `/opt/serpbear` and the container name `serpbear`. Fix it before the first deploy.
- The runbooks assume `ubuntu` is in the `docker` group. See host set-up, step 6.
- The cron time zone is not set in the plan. See host set-up, step 7.
- SSH from GitHub runners needs Basem's decision if SSH is Tailscale-only.

## Done when

- [ ] Host set-up steps 1 to 9 are done, with Basem's OK where marked.
- [ ] The `growvera-edge` network exists.
- [ ] Caddy, freellmapi, Evidence and OpenGMB each print `OK` from their health check.
- [ ] SerpBear runs at the path its runbook gives, and its runbook is fixed.
- [ ] The four backup cron lines are in `crontab -l`.
- [ ] The DNS records match the table above.
