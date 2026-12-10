# Google Search Console

Owner: Basem. Property: `growvera.com.au` (domain property).

A domain property covers `growvera.com.au`, `www.growvera.com.au` and every subdomain, over both http and https. Use it instead of a URL-prefix property.

No code change is needed. Verification is one DNS TXT record.

## 1. Add the property

1. Go to Search Console and choose **Add property**.
2. Choose **Domain** (not URL prefix). Enter `growvera.com.au`. Do not include `https://` or `www`.
3. Google shows a TXT verification record. It looks like `google-site-verification=...`. Keep this page open.

## 2. Add the TXT record in Cloudflare

GrowVera's DNS moves to Cloudflare at the cutover (`docs/hosting/cloudflare-cutover.md`, on the Cloudflare branch). Do this step **after the cutover**, in the Cloudflare zone for `growvera.com.au`. If you verify before the cutover, the record must also be copied into Cloudflare, or the property drops when the nameservers change.

**Option A: you add it (about two minutes)**

1. Cloudflare dashboard → the `growvera.com.au` zone → **DNS** → **Records** → **Add record**.
2. Fill in:
   - Type: `TXT`
   - Name: `@`
   - Content: the full `google-site-verification=...` string, copied exactly from Search Console. No quotes.
   - TTL: Auto.
3. Choose **Save**.

**Option B: a Claude session adds it**

The TXT value is not a secret. Paste it to a Claude session that has the Cloudflare connector (its token has DNS Edit). Ask it to add one TXT record named `@` with that value in the `growvera.com.au` zone, and to touch nothing else. The same Cloudflare account also holds unrelated zones (`thesurvivalbudget.com` and `.com.au`), which must not be changed.

Either way: do not change or delete any other record.

## 3. Verify

1. Wait for DNS. It is often quick but can take a few hours. Check with a DNS lookup tool if you like.
2. Back in Search Console, choose **Verify**.
3. If it fails, wait and try again. Check that the record is on `@` and that the value matches exactly.

Do not remove this TXT record later. Google checks it from time to time. Removing it can drop the property.

## 4. Submit the sitemap

1. Go to **Sitemaps**.
2. Enter `https://growvera.com.au/sitemap.xml` and choose **Submit**.
3. The site redirects the bare domain to `www`. The sitemap lists `www` URLs. That is correct. The property covers both hosts, so the sitemap is accepted.
4. The status should show **Success** and a count of discovered URLs. It may take a day to fill in.

## 5. Request indexing for key pages

Use **URL inspection** on each page. Enter the full URL, for example `https://www.growvera.com.au/`. Then choose **Request indexing**. Do this for:

- `https://www.growvera.com.au/`
- `https://www.growvera.com.au/audit`
- `https://www.growvera.com.au/pricing`
- `https://www.growvera.com.au/solar-and-battery`
- `https://www.growvera.com.au/hvac`

Request indexing is a request, not a promise. Do not request the same URL again within a few days. Do not use it as a traffic trick.

## 6. Weekly checks

Once a week, look at these reports:

- **Pages** (indexing). Note the count of indexed pages and any new "Not indexed" reasons. Pages that are excluded on purpose, such as `/admin` or noindex pages, are expected.
- **Core Web Vitals**. Note any URLs marked Poor or Needs improvement. Do not change the site for one bad reading. Look for a pattern across pages.
- **Manual actions**. This should say "No issues detected". If it shows an issue, stop and tell the developer before doing anything else.
- **Security issues**. This should say "No issues detected".

Write the results in a dated note. Keep it short.

## Done when

- [ ] Domain property for `growvera.com.au` shows as verified.
- [ ] The TXT record is still in DNS, with no other records changed.
- [ ] `https://growvera.com.au/sitemap.xml` is submitted and shows Success.
- [ ] Request indexing was sent for the five URLs in step 5.
- [ ] The first weekly check is written down, with the date.
- [ ] Manual actions and Security issues both say "No issues detected".
