# Client suburb-level tracking: design

Status: design only. Nothing here is built or live.

## Why

`lib/plans.ts` promises: "Tracking where you show in Google and AI answers, suburb by suburb". This document sets out how the VPS SerpBear can deliver the Google part for each client, and where the AI answers part comes from.

## Model

- **One SerpBear domain per client.** The domain is the client's own website, for example `example-solar.com.au`. Each client has its own list of keywords. Nothing is shared between clients.
- **Keywords = service terms × suburbs served.** For a solar installer that serves Penrith and Blacktown, the terms are "solar installer", "solar battery installer", and so on. Each term is crossed with each suburb: "solar installer penrith", and so on.
- **Location per keyword.** Use DataForSEO's city-level location, for example `Penrith,New South Wales,Australia`. Use the same format as `keywords.csv`.
- **Tags.** Tag each keyword with its suburb and its service, for example `penrith,solar`. The tags make the monthly report easy to group.
- **Map pack.** Record map-pack position where the provider returns it. Do not store Google Business Profile data beyond what the provider returns for the search.

## Scrape frequency

- **Default: weekly.** Search positions move slowly for most local terms. Weekly is enough for a monthly report.
- **Daily only if the plan pays for it.** Daily is a plan-tier question for the owner. See the open questions.

## Cost model

DataForSEO's standard queue is about **US$0.0006 per 10-result page, per keyword, per scrape**. This is an estimate from DataForSEO's published price. Re-check the price before quoting it to a client.

- 40 keywords, weekly: 40 × 4.3 scrapes a month × US$0.0006 ≈ **US$0.10 a month** per client.
- 40 keywords, daily: 40 × 30 × US$0.0006 ≈ **US$0.72 a month** per client.

Both are far below the price of a plan. The minimum top-up of US$50 is the main cost, and it is shared across all clients.

## AI answers

The AI answers part does not come from SerpBear. SerpBear tracks Google results only.

AI answer checks come from the existing cell runner in `pipeline/cells`. Results there follow that runner's rules and its QA step. Do not copy AI answer results into SerpBear.

## Client report

- A monthly export of positions, pulled over the REST API, goes into the client's report.
- The client receives the report. Clients do not log in to SerpBear.
- The report shows the suburb, the service, the position and the change since last month. It states the date of each check.

## Data rule

- SerpBear holds only **public search positions** for the client's **own domain** and **their keywords**.
- It holds **no homeowner or customer data**. No names, phone numbers, addresses, enquiries or booking records go into SerpBear. This follows Terms clause 10 and the Privacy Policy: client customer data stays in the client's own systems.
- Do not add a field to SerpBear for anything beyond the keyword, the domain, the location and the tags.

## Access

- Access stays on Tailscale. The VPS port is bound to the Tailscale address only (see `docker-compose.yml`).
- Only Basem's devices are on the tailnet for SerpBear. Clients get no logins.
- Each client's domain uses the same single SerpBear instance and the same API key. Keep `APIKEY` in `.env` and out of reports.

## Onboarding a client

1. Add the client's domain in SerpBear.
2. Set the scrape frequency for that domain (weekly by default).
3. Add the keywords as a list of service terms × suburbs, with tags.
4. Run one scrape by hand and check the results look right.
5. Note the start date in the client's record.

## Removing a client

- Delete the domain in SerpBear. This removes its keywords and history.
- Keep the monthly report files the client has already received, in the client's own folder. Delete them if the client asks, under the privacy terms.
- Confirm the removal in a short note with the date.

## Open questions for the owner

1. **Daily or weekly, per plan tier?** Weekly is the default in this design. Does the plan tier that promises suburb-level tracking include daily checks?
2. **Client read access to SerpBear?** This design recommends **no**. Send monthly reports instead. Read access would give clients a live view of other clients' domains, unless each client had its own instance. Confirm this recommendation.
