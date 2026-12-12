# Chrome tasks for a local Claude in Chrome session

Cloud sessions cannot drive a browser. Each workstream appends numbered steps here, one section per workstream, for Basem to run locally with Claude in Chrome on his Brave browser. Never put passwords or codes in this file (the repo is public).

## WS6

Run these in Basem's Brave browser with Claude in Chrome. Use his Google account. Never paste a password, code or key into chat or into this file.

Before step 1, check the profile:

0. Find a client's Google Business Profile that Basem can manage. It must be verified and at least 60 days old. The client must agree in writing. Keep the written OK in Basem's files, not in this repo.

### Step 1: Business Profile API access (apply once, then check weekly)

1. Open the Google Cloud console and create a new project. Name it "GrowVera Business Profile".
2. In the project, find the project number. Save it in the password manager.
3. Open the Business Profile API prerequisites page at `developers.google.com/my-business/content/prereqs`. Find the contact form "Application for Basic API Access". Sign in as Basem. Use the email that manages the client profile from step 0. Enter the project number, then submit once.
4. Do not submit again. Do not ask for a quota increase while the quota is 0.
5. Check the quota every week until it is approved. In the Cloud console, open APIs and Services, then Quotas. Filter for the Business Profile API. Write down the queries-per-minute value and the date.
   - 0 means pending. Check again next week.
   - 300 means approved. Go to step 2.

### Step 2: after approval (OpenGMB Google set-up)

1. In the same project, enable these APIs: Account Management, Business Information, Business Profile Performance, Business Profile Notifications, and the legacy My Business API (reviews and media).
2. Set up the OAuth consent screen. Add the scope `https://www.googleapis.com/auth/business.manage`. Add Basem's account and the client's account as test users. Keep the status at "Testing". While it is in Testing, Google ends each connection after 7 days, so reconnect each client weekly.
3. Create credentials, then an OAuth client ID of type "Web application". Add these two redirect URIs:
   - `https://gbp.growvera.com.au/api/google/callback`
   - `https://gbp.growvera.com.au/api/auth/callback/google`
4. Save the client ID and client secret in the password manager. Basem then enters them in the VPS `.env` file. See `ops/vps/opengmb/README.md`, "Google set-up".

### Step 3: Search Console access for AI clicks (read only)

1. In the same project, enable the Google Search Console API.
2. Open IAM and Admin, then Service Accounts. Create a service account named "growvera-gsc-readonly". Do not give it any project role.
3. Create a key only if the loader needs a key file. Save the file in the password manager. Do not paste it into chat or put it in this repo.
4. For each client property, ask the client to add the service account's email in Search Console, under Settings, then Users and permissions. Choose the "Restricted" permission, which is read only. Do this only with the client's OK.
5. Check that each property lists the service account as a Restricted user.
