# Monthly client report: how it is built

How the monthly client report is built in Evidence, and what each section says.

**Which package uses it (16 Dec 2026).** Booked sends the 1-page report in `service-pipelines.md` §4.3: spend, leads, booked visits and cost per booked visit. Booked Plus adds a weekly numbers email. Booked Ultra uses the six sections below, led by cost per job won by lead source. Business Profile updates aren't part of the Booked packages, so section 4 shows what the client's own profile screen reports, or is left out if they have no profile.

**Rules for every item**

- Totals only. No customer names, phone numbers or addresses in a report (Terms clause 10).
- Every number has a source and a date. Each table keeps `source` and `pulled_at` columns, so each number traces to a query and a dated pull.
- The client gets a dated PDF. Clients never get a login to the shared Evidence instance, because Evidence Core cannot keep viewers apart.
- Run the claims check before a report is sent.
- No promised enquiries, rankings, reviews or revenue.

## How it is built

- Evidence Core runs on the VPS, using `ops/vps/evidence/`. It is internal only, with Basic Auth, and is reached over Tailscale or Caddy rules.
- The data sits in a Postgres `reports` database. A script loads it each month from the client's exports. The database role that Evidence uses can only read.
- Print each report from the browser to PDF. Print to PDF has not been tested on this setup yet.

## The six sections, in order

1. **Cost per job won by lead source (the headline).** Source: the client's job software, through the lead-source tags in `job-software-triggers.md`, and the paid-source spend from their invoices. Totals per source. If the tag convention is not in place yet, say so in the report.
2. **Response time.** The time from enquiry to first reply, from the timestamps in the client's job software. Show the number of jobs used.
3. **Reviews.** New reviews this month, and the total, from the Business Profile. Counts only. Read by hand from the profile until the OpenGMB API is approved, with the date.
4. **Business Profile actions.** Updates posted this month, with dates and links. Profile views, calls and website clicks from the profile's performance screen, noted with their date. Shown, never promised.
5. **AI clicks.** From the Search Console API, with `scope=generativeAi`. Clicks and impressions for AI Overviews and AI Mode combined, by page. The data starts on 18 May 2026. Google gives no query breakdown. The monthly loader calls the Search Analytics API directly, using the client's read access, and saves the rows with `source` and `pulled_at` (research note: `docs/research/2026-12-ws6-evidence-mcp-gsc.md`). mcp-gsc 0.6.0 (`get_ai_performance`) is for quick ad-hoc questions, not the report's data path. If the rows are empty, say "No AI clicks recorded" plainly. Do not hide the section.
6. **Work done.** Pages, updates, checks and calls, with dates and links.

## Each month

1. Pull each source into the `reports` database, with `source` and `pulled_at` set.
2. Check each number against its source.
3. Write the work done and next month's plan.
4. Run the claims check on the report text: `findBannedClaims` in `src/lib/claims.ts`. Fix any hit by rewording.
5. Print to PDF. Date the file.
6. Send the PDF only after the claims check passes.

## Not verified

- Print to PDF from the Evidence pages has not been tested.
- The AI clicks figures come from secondary reports of Google's API change. Google's own post was not retrieved.
- Evidence Core is the current version. Its paid hosted version, Studio, has access control that Core lacks.
