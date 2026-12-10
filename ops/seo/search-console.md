# Google Search Console

Owner: Basem. Property: `growvera.com.au` (domain property).

A domain property covers `growvera.com.au`, `www.growvera.com.au` and every subdomain, over both http and https. Use it instead of a URL-prefix property.

No code change is needed. Verification is one DNS TXT record.

## 1. Add the property

1. Go to Search Console and choose **Add property**.
2. Choose **Domain** (not URL prefix). Enter `growvera.com.au`. Do not include `https://` or `www`.
3. Google shows a TXT verification record. It looks like `google-site-verification=...`. Keep this page open.

## 2. Add the TXT record at the DNS host

1. Find where DNS for growvera.com.au is hosted. Check the domain registrar first. If the nameservers point to Vercel, use Vercel → Project or Team → **Domains** → growvera.com.au → **DNS Records**.
2. Add a record:
   - Type: `TXT`
   - Host or name: `@` (or leave blank if the host field does not accept `@`)
   - Value: the full `google-site-verification=...` string, copied exactly from Search Console. No quotes unless the DNS host adds them itself.
   - TTL: the default is fine.
3. Save.

Do not change or delete any other record. Do not paste the value anywhere else.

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
