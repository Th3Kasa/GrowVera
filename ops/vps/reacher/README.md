# Reacher on its own VPS (email address checks)

Reacher checks whether an email address can receive mail. The GrowVera pipeline calls it before it stores or uses a contact. It runs in Docker on a second small VPS, with its own IP. It is reachable over HTTPS only at `verify.growvera.com.au`.

This folder holds the deployment files. It has no secrets. Real values live in `/opt/reacher/.env` on the VPS.

> **Disabled. Owner + lawyer decision pending (legal pack Q1).** SMTP address verification contradicts the live privacy promise ("we don't guess addresses or test whether they work") and the law check ("no SMTP verification"). This folder is kept only as a disabled, undeployed option: the compose file is named `docker-compose.disabled.yml` so `docker compose up` does nothing here, the deploy workflow cannot target it, and no code calls it. Do not rename it, deploy it, or build anything that depends on it until Basem and the lawyer approve and the privacy policy is changed.

## Purpose

- Check addresses one at a time, against the receiving mail server.
- Keep the SMTP probes off the main VPS, so the main VPS IP stays clean.
- Store nothing. Reacher keeps no data. The pipeline keeps only the result.

## Facts

- Software: `reacherhq/backend`, version v0.11.11, released 30 Oct 2026.
- Licence: MIT. Reacher moved to MIT in v0.11.9 (9 Oct 2026). Earlier versions were AGPL with a commercial licence.
- Upstream: GitHub, repo `reacherhq/check-if-email-exists`.
- Last commit checked: `906dc8a9b120` (20 Nov 2026).
- Image: `reacherhq/backend`, amd64 only. Pinned by digest.
- Caddy: `caddy:2.11.9-alpine`, pinned by digest. Same pin as the main VPS.

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.disabled.yml` | Reacher and Caddy. Disabled (see the note at the top); renamed to `docker-compose.yml` only after approval. Images pinned by digest. Only Caddy publishes ports. |
| `Caddyfile` | Serves `verify.growvera.com.au`. Two routes are public. Everything else gets a 404. |
| `.env.example` | Settings template. Copy to `.env` on the VPS and fill in. |
| `.gitignore` | Keeps `.env`, `data/`, `config/` and `test-addresses.txt` out of git. |
| `healthcheck.sh` | Checks both containers, the HTTPS route, the secret, and five known addresses. |
| `test-addresses.example.txt` | Template for the five known addresses. Copy to `test-addresses.txt` on the VPS. |

## Prerequisites

- An Ubuntu or Debian VPS with its own public IPv4 address. It must be separate from the main VPS.
- Docker and the Compose plugin installed (`docker compose version` should print a version).
- Ports 80 and 443 open to the internet. Nothing else is needed.
- Outbound TCP port 25, or a SOCKS5 proxy that can send mail for you. See "Before you deploy".

## Before you deploy

Do these first. Reacher will not work without them.

1. Rent the VPS. Use a different provider or a different IP from the main VPS.
2. Check that outbound port 25 works. Use a mail server you know, for example:

   ```bash
   nc -vz -w 5 <mx-host> 25
   ```

   If the connection times out, port 25 is blocked. Ask the provider to open it, or set a SOCKS5 proxy in `.env`.
3. Check the IP on a blocklist lookup (for example, Spamhaus) before you use it. Check again every month. A listed IP gives "unknown" for every address.
4. Set the reverse DNS (PTR) of the IP to `verify.growvera.com.au` in the provider's panel. It must match `RCH__HELLO_NAME`.

## DNS

Basem adds these records. Set them to DNS only, with no proxy.

| Record | Name | Value |
| --- | --- | --- |
| A | `verify.growvera.com.au` | the Reacher VPS public IP |
| PTR | the IP | `verify.growvera.com.au` |

Check the reverse DNS once it is set:

```bash
dig -x <vps-ip> +short
```

The answer must be `verify.growvera.com.au.`

## Deploy

Run these on the VPS as a user who can run Docker.

```bash
sudo mkdir -p /opt/reacher
sudo chown "$USER": /opt/reacher
cd /opt/reacher

# Copy these files in: docker-compose.yml, Caddyfile, .env.example, .gitignore,
# healthcheck.sh, test-addresses.example.txt, README.md
# (scp, or copy from the repo at ops/vps/reacher/)

cp .env.example .env
chmod 600 .env
```

Edit `.env`:

1. Set `ACME_EMAIL` to the role address for certificate notices.
2. Generate the secret and paste it into `RCH__HEADER_SECRET`:

   ```bash
   openssl rand -hex 32
   ```

3. Check that `RCH__HELLO_NAME` is `verify.growvera.com.au`.
4. Set `RCH__FROM_EMAIL` to a role address on the domain.
5. If the VPS cannot send port 25, fill in the `RCH__PROXY__` lines.

Start the stack:

```bash
docker compose up -d
docker compose ps
```

Both containers should show `running`. Caddy gets its certificate on the first request. That can take a minute.

## Health

Run the check on the VPS:

```bash
cd /opt/reacher
./healthcheck.sh
```

It checks, in order:

1. Both containers run.
2. `https://verify.growvera.com.au/version` answers 200.
3. A check without the secret header is refused with 401 or 403.
4. Each address in `test-addresses.txt` gets a result.

It prints `OK reacher ...` when it passes. It prints `FAIL reacher <reason>` when it fails.

The check fails if every address comes back `unknown`. That usually means port 25 is blocked, or the IP is on a blocklist.

## Backups

Nothing to back up. Reacher keeps no data. Keep a secure copy of `.env` outside the VPS, because it holds the secret. The `data/` and `config/` folders only hold Caddy's certificates. Caddy gets new ones if they are lost.

## Restore

1. Install Docker and the Compose plugin on a new VPS, and set up the IP and DNS again.
2. Copy the files in, as in Deploy.
3. Put back the saved `.env` and check it has the same `RCH__HEADER_SECRET`. The pipeline needs that value.
4. Run `docker compose up -d`, then `./healthcheck.sh`.

## Updates and rollback

Read the upstream release notes before each update. Then:

1. Pull the new image and get its digest:

   ```bash
   docker pull reacherhq/backend:<new-tag>
   docker inspect --format '{{index .RepoDigests 0}}' reacherhq/backend:<new-tag>
   ```

2. In `docker-compose.yml`, update the tag and the `@sha256:` value. The header comment has the same steps.
3. Run `docker compose up -d`, then `./healthcheck.sh`.

To roll back, put the old tag and digest back in `docker-compose.yml`. Then run `docker compose up -d`.

## Data rule

- Reacher keeps nothing. Do not add a log or a database of addresses.
- The pipeline stores one result per address, with the date checked. Follow the evidence rules in WS4.
- Do not upload bulk lists to this service. Check addresses one at a time, as the pipeline needs them.

## Rate

- One check at a time. Do not run checks in parallel.
- Keep the volume to a few hundred a day at most. Heavy use can get the IP listed.

## How the pipeline calls it

```
POST https://verify.growvera.com.au/v0/check_email
Header: x-reacher-secret: <secret>
Body:   {"to_email": "<address>"}
```

The reply includes `is_reachable`. Its values are `safe`, `invalid`, `risky` and `unknown`.

Cloud runs get the secret from the network proxy credential form, for this host only. The pipeline code is owned by WS4. This folder does not hold it.

## Test on known addresses

1. Copy `test-addresses.example.txt` to `test-addresses.txt`.
2. Replace the five placeholder lines with real addresses whose status you know:
   - two mailboxes you own (expect `safe`)
   - one made-up name on a domain you own (expect `invalid`)
   - one address on a catch-all domain (expect `risky`)
   - one address at a large mailbox provider that you own (expect `safe`)
3. Run `./healthcheck.sh` and compare the results with what you expect.

Do not commit `test-addresses.txt`. It is gitignored.

## Done when

- [ ] The VPS IP is not on a blocklist.
- [ ] Outbound port 25 works, or the SOCKS5 proxy is set in `.env`.
- [ ] `dig -x <vps-ip> +short` returns `verify.growvera.com.au.`
- [ ] `docker compose ps` shows both containers running, and no Reacher port on the host.
- [ ] `./healthcheck.sh` prints `OK reacher`.
- [ ] The five test addresses return the results you expect.
- [ ] `.env` is stored securely outside the VPS.
