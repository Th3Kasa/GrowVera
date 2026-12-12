# Caddy on the VPS (shared reverse proxy)

## Purpose

Caddy is the one public entry point for the VPS. It gets and renews HTTPS certificates. It sends each public hostname to the right service.

Right now it serves one hostname: `llm.growvera.com.au`. It sends only `/v1/*` and `/v1beta/*` to freellmapi. Every other path gets a 404.

Later services (steps S4 and S5) add their own site blocks to the Caddyfile.

One shared Caddy serves all services on this VPS. Only one process can own ports 80 and 443. One place holds the certificates, HSTS and the public route list. Each service joins the external `edge` network and publishes no public port. Adding a service means one site block and a reload.

No app's dashboard or admin UI ever goes through Caddy. Dashboards (freellmapi, OpenGMB's MCP port, Evidence, SerpBear) are published on the Tailscale address only. Caddy serves only the public routes that each Caddyfile block names.

The Reacher host is a separate machine. It runs its own Caddy.

## Facts

- Software: Caddy 2.11.9, alpine image. Licence: Apache-2.0.
- Upstream: github.com/caddyserver/caddy.
- Image: `caddy:2.11.9-alpine`, pinned by digest. The digest was checked on 12 Dec 2026.
- Ports: 80 (HTTP), 443 (HTTPS) and 443 over UDP (HTTP/3).
- Network: `edge`, an external Docker network.

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.yml` | The service. Image pinned by digest. Publishes ports 80 and 443. |
| `Caddyfile` | The site rules. One block per hostname. |
| `.env.example` | Settings template. Holds `ACME_EMAIL`. |
| `.gitignore` | Keeps `.env`, `data/`, `config/` and `backups/` out of git. |
| `healthcheck.sh` | Checks the container and the public routes. |
| `README.md` | This runbook. |

## Prerequisites

- An Ubuntu or Debian VPS with Docker and the Compose plugin (`docker compose version` should print a version).
- A DNS record for `llm.growvera.com.au` that points to the VPS public IP. See the DNS section.
- Ports 80 and 443 open on the public interface.
- `curl` on the host, for `healthcheck.sh`.

Create the shared network once:

```bash
docker network create edge
```

Caddy starts without the freellmapi container. Until freellmapi runs, the API routes return 502.

## Deploy

Run these on the VPS as a user who can run Docker.

```bash
sudo mkdir -p /opt/caddy
sudo chown "$USER": /opt/caddy
cd /opt/caddy

# Copy these files in: docker-compose.yml, Caddyfile, .env.example, .gitignore, healthcheck.sh, README.md
# (scp, or copy from the repo at ops/vps/caddy/)

cp .env.example .env
chmod 600 .env
```

Edit `.env`. Set `ACME_EMAIL` to a role address on the domain. Let's Encrypt sends expiry notices there.

Create the folders Caddy writes to, then start it:

```bash
mkdir -p data config
docker compose up -d
docker compose logs -f --tail=50   # Ctrl+C to stop following
```

The first start asks Let's Encrypt for a certificate. The log says `certificate obtained` when it works. If it fails, check the DNS record and port 80 first.

## DNS

Create an `A` record for `llm.growvera.com.au` that points to the VPS public IP.

Set it to **DNS only**. In Cloudflare, turn off the orange proxy cloud. Two reasons:

- The certificate check (HTTP-01) must reach this VPS directly.
- Cloudflare cuts long responses at about 100 seconds. Streamed chat answers can run longer.

## Health

Run this on the VPS:

```bash
cd /opt/caddy
./healthcheck.sh
```

It prints `OK caddy ...` when the container runs, `/v1/models` answers 401 without a key, and `/` answers 404. It prints `FAIL caddy <reason>` otherwise.

Check the container status too:

```bash
docker compose ps
```

The status should show `healthy` after about 30 seconds.

## Backups

This folder has no backup script. Caddy keeps its certificates in `./data`. If `./data` is lost, Caddy asks Let's Encrypt for new certificates on the next start. Let's Encrypt limits how often it issues them, so keep a copy of `./data` if you can.

## Restore

1. Stop Caddy: `docker compose stop`
2. Put the copy of `./data` back into `/opt/caddy/data`.
3. Start Caddy: `docker compose up -d`
4. Run `./healthcheck.sh`.

## Updates and rollback

1. Read the Caddy release notes at github.com/caddyserver/caddy/releases.
2. Copy `./data` to a safe place.
3. Pull the new image and get its digest:

   ```bash
   docker pull caddy:<new-tag>-alpine
   docker inspect --format '{{index .RepoDigests 0}}' caddy:<new-tag>-alpine
   ```

4. In `docker-compose.yml`, update the tag and the `@sha256:` value.
5. Run `docker compose up -d`, then `./healthcheck.sh`.

To roll back, put the old tag and digest back in `docker-compose.yml`. Then run `docker compose up -d`.

### Changing the Caddyfile

Edit `Caddyfile`, then reload Caddy without a restart:

```bash
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

If the reload fails, Caddy keeps the old rules. Check the error in the output, then fix the file.

### Firewall

Allow the three ports Caddy uses:

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
```

Docker writes its own firewall rules for published ports. Those rules can bypass ufw. Only Caddy publishes ports 80 and 443. No other service may publish a public port.

## Done when

- [ ] `docker network create edge` has run once.
- [ ] `.env` has a real `ACME_EMAIL`, and the file mode is 600.
- [ ] The DNS record for `llm.growvera.com.au` is DNS only, and points to the VPS.
- [ ] `docker compose ps` shows Caddy as `healthy`.
- [ ] `./healthcheck.sh` prints `OK caddy`.
- [ ] A browser request to `https://llm.growvera.com.au/` shows a 404 with a valid certificate.
- [ ] A copy of `./data` is stored outside the VPS.
