# SerpBear on the VPS (rank tracking)

SerpBear tracks where GrowVera appears in Google for a list of keywords. It runs on the owner's OVH VPS, in Docker. It is reachable over Tailscale only.

This folder holds the deployment files. It has no secrets. Real values live in `/opt/serpbear/.env` on the VPS.

- Software: `vontainment/v-serpbear`, version 6.0.0 (MIT). Upstream: github.com/djav1985/v-serpbear.
- Data provider: DataForSEO, city-level location (Sydney).
- Schedule: Sydney time.

Client suburb-level tracking is a separate design. See [client-tracking.md](./client-tracking.md).

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.yml` | The service. Image pinned by digest. Port bound to the Tailscale IP. |
| `.env.example` | Settings template. Copy to `.env` on the VPS and fill in. |
| `.gitignore` | Keeps `.env`, `data/` and `backups/` out of git. |
| `backup.sh` | Nightly database and settings backup, 14-day retention. |
| `keywords.csv` | 30 GrowVera search terms (28 desktop, 2 mobile) for DataForSEO, Sydney. Reference list for the add step. |
| `client-tracking.md` | Design for per-client suburb tracking. Not built yet. |

## Prerequisites

- An Ubuntu or Debian VPS with Docker and the Compose plugin installed (`docker compose version` should print a version).
- Tailscale installed and logged in on the VPS, and on the owner's laptop. Both must be in the same tailnet.
- `sqlite3` on the host is optional. `backup.sh` uses it when present. Otherwise it stops the container briefly for a cold copy.
- `rclone` is optional. Only needed for offsite backups.

Find the VPS Tailscale address:

```bash
tailscale ip -4
```

It starts with `100.`. Use it for `TAILSCALE_IP`.

## Deploy

Run these on the VPS as a user who can run Docker.

```bash
sudo mkdir -p /opt/serpbear
sudo chown "$USER": /opt/serpbear
cd /opt/serpbear

# Copy these files in: docker-compose.yml, .env.example, .gitignore, backup.sh, keywords.csv, README.md
# (scp, or copy from the repo at ops/vps/serpbear/)

cp .env.example .env
chmod 600 .env
```

Edit `.env`:

1. Set `TAILSCALE_IP` to the address from `tailscale ip -4`.
2. Generate each secret and paste it in. Run this once per secret:

   ```bash
   openssl rand -hex 32
   ```

   Fill in `PASSWORD`, `SECRET`, `APIKEY`. Fill in `MCP_APIKEY` only if you turn on MCP.
3. Set `NEXT_PUBLIC_APP_URL` to `http://<tailscale-ip>:3030`, or the MagicDNS name if you use one.
4. Leave `MCP_ENABLED=false` unless you need MCP.

Create the data and backup folders. The image runs as user ID 1001, so the data folder must belong to that ID:

```bash
mkdir -p data backups
sudo chown 1001:1001 data
```

Start it:

```bash
docker compose up -d
docker compose logs -f --tail=50   # Ctrl+C to stop following
```

Open `http://<tailscale-ip>:3030` from the laptop, with Tailscale on. Sign in with `USER_NAME` and `PASSWORD`.

If the container exits at start with a message about `TAILSCALE_IP`, the `.env` file is missing that value. If it exits with a bind error, the Tailscale interface is not up yet. Start Tailscale, then run `docker compose up -d` again.

After a reboot Docker can start before Tailscale, and the bind then fails. Make Docker wait for Tailscale once:

```
sudo systemctl edit docker
# add these lines, save, then:
[Unit]
After=tailscaled.service
Wants=tailscaled.service
sudo systemctl daemon-reload
```

Then reboot once and check `docker compose ps` shows the container healthy. The health check calls `/api/app/settings`, which upstream documents as a public route that answers without a login.

## Firewall and exposure

The port binds to the Tailscale address only, so it does not listen on the public interface. Check this after deploy:

```bash
ss -ltnp | grep 3030
```

The output should show the `100.x` address only, for example `100.64.0.1:3030`. It should not show `0.0.0.0:3030` or `*:3030`.

From a machine that is not on Tailscale, the port should not answer. Test from your phone on mobile data, with Tailscale off:

```bash
curl -m 5 http://<public-ip>:3030/ || echo "blocked, as expected"
```

The bind address is the real control. Do not rely on ufw for this port. Docker writes its own iptables rules for published ports, and those can bypass ufw rules. Keep the bind to `TAILSCALE_IP` and leave the port closed on the public interface. If you add ufw rules for other reasons, check the result with the test above.

Do not open 3030 on the public interface.

## First-time setup in the app

0. **DataForSEO account and top-up (owner, before step 1).**
   1. Sign up at dataforseo.com with the business email.
   2. In the dashboard, add funds: the minimum is US$50 (about A$76; check the current price before paying). Pay by card; keep the invoice for tax.
   3. Open **API Access**. Copy the API login and password. Use them only in SerpBear's settings, never in chat, git or this repo.
   4. Expected spend for GrowVera's 30 keywords scraped daily: about US$1.82 a month (about A$2.77). v-serpbear 6.0.0 calls DataForSEO's **live** endpoint (`/v3/serp/google/organic/live/advanced`, in `scrapers/services/dataforseo.ts`), at about US$0.002 per 10-result page, not the cheaper standard queue: 30 × about 30.4 days ≈ 912 requests a month. The US$50 lasts about 2 years at that rate. The price comes from search snippets, not the pricing page itself (medium confidence): re-check DataForSEO's pricing page before topping up. Set a low-balance email alert in the dashboard if one is offered.
1. **Scraper (DataForSEO).** Go to Settings → Scraper. Choose DataForSEO. In the API key field, enter `login:password` from the DataForSEO dashboard. The login and password are on the API access page.
   - DataForSEO is pay-as-you-go with a **US$50 minimum top-up**. This is an owner decision. Do not top up without Basem's go-ahead.
   - Check the balance on the domain card after the first scrape.
   - Keep the domain's scrape strategy on **Basic** (the first page of results). A deeper Custom strategy may bill each extra 10 results as another page (not verified); check the price before enabling it.
   - Positions come from DataForSEO's `rank_absolute`, so ads and SERP features (map pack, People also ask) count as positions. Expect lower numbers than tools that use the organic-only rank, and say so if a client compares.
2. **Domain.** Add the domain `growvera.com.au`. Use the bare domain. Keep the `www` out.
3. **Schedule.** In Settings, set the scrape interval to **daily**. In v6.0.0 the interval is one global setting (`scrape_interval` in `SettingsType`), not per domain, so every domain on this instance is scraped daily. See `client-tracking.md` for what that means for clients.
4. **Keywords.** Add all 30 rows from `keywords.csv` (28 desktop, 2 mobile).
   - The app has a CSV export. We did not find a CSV import in v6.0.0. So either paste the keywords into the add dialog one at a time, or use the REST API below.
   - Each row needs: keyword, the device from the CSV (`desktop` or `mobile`), country `AU`, location `Sydney,New South Wales,Australia`, and tags.
   - Tags are comma-separated text. Use the same tags as the CSV.
   - Scripted option (optional): the source has `POST /api/serp/keywords` with body `{ "keywords": [ { "keyword", "domain", "device", "country", "location", "tags", "sticky" } ] }`, up to 100 per call, with header `Authorization: Bearer <APIKEY>`. This route is in the source but not in the upstream API doc table. Test it with one keyword first, then delete the test row in the UI. Do not script a bulk run until one call works.

## Backups

`backup.sh` writes two files into `backups/` each night:

- `serpbear-YYYY-MM-DD.sqlite`: the keyword database.
- `serpbear-config-YYYY-MM-DD.tgz`: `settings.json` and other JSON files in `data/`.

Files older than 14 days are deleted.

Test it once by hand:

```bash
cd /opt/serpbear
chmod +x backup.sh
./backup.sh
ls -l backups/
```

Add the cron job (`crontab -e` as the same user):

```cron
17 4 * * * cd /opt/serpbear && ./backup.sh >> backups/backup.log 2>&1
```

Offsite copy (optional). Set up an rclone remote first with `rclone config`. Then add this to `.env`, or export it in the cron line:

```bash
RCLONE_REMOTE=<remote>:<bucket-or-folder>
```

Keep a secure copy of `.env` outside the VPS. The config backup is useless without `SECRET`, because `settings.json` is encrypted with it.

## Restore

1. Stop the app: `docker compose stop`
2. Put the database back:

   ```bash
   cp backups/serpbear-YYYY-MM-DD.sqlite data/database.sqlite
   sudo chown 1001:1001 data/database.sqlite
   ```

3. Put the settings back:

   ```bash
   tar -xzf backups/serpbear-config-YYYY-MM-DD.tgz -C data
   sudo chown 1001:1001 data/*.json
   ```

4. Make sure `.env` has the same `SECRET` as before. A different `SECRET` cannot read the restored settings.
5. Start the app: `docker compose up -d`. Check the logs.

## Updates

Read the upstream CHANGELOG before each update. Then:

1. Run `./backup.sh` and confirm the new files exist.
2. Pull the new image and get its digest:

   ```bash
   docker pull vontainment/v-serpbear:<new-tag>
   docker inspect --format '{{index .RepoDigests 0}}' vontainment/v-serpbear:<new-tag>
   ```

3. In `docker-compose.yml`, update the tag and the `@sha256:` value. The header comment in that file has the same steps.
4. Run `docker compose up -d`. Migrations run on start.
5. Check the health status: `docker compose ps` should show `healthy` after about 30 seconds.

To roll back, put the old tag and digest back in `docker-compose.yml`, then `docker compose up -d`. If migrations ran, restore the database backup from before the update.

## Done when

- [ ] `ss -ltnp | grep 3030` shows the Tailscale address only.
- [ ] The app opens from the laptop over Tailscale and refuses from outside.
- [ ] DataForSEO is set up, and the balance is shown on the domain card.
- [ ] `growvera.com.au` is added with daily scraping.
- [ ] The keywords from `keywords.csv` are added and the first scrape has run.
- [ ] `./backup.sh` has run once by hand, and the cron job is in place.
- [ ] A restore has been rehearsed on a copy, not on the live data.
