# Bing Webmaster Tools

Owner: Basem.

Bing Webmaster Tools can import the site from Google Search Console. This is the quickest route. Do the Search Console runbook first.

No code change is needed.

## 1. Sign in

1. Go to Bing Webmaster Tools and sign in with a Microsoft account. Use an account you control, and keep its recovery details up to date.
2. Choose **Add a site** or **Import from Google Search Console**.

## 2. Import from Search Console

1. Choose **Import from Google Search Console**.
2. Sign in with the Google account that owns the Search Console property. Allow the access it asks for. It is read-only for Bing's purposes.
3. Select the `growvera.com.au` property.
4. Confirm the import. Bing will add the site and its sitemap.

If the property does not appear, check that you signed in with the right Google account. The account must be an owner of the Search Console property.

## 3. Check the sitemap

1. Go to **Sitemaps** in the site's dashboard.
2. Confirm `https://www.growvera.com.au/sitemap.xml` is listed (`www` is the main address; the bare domain redirects to it). If it is missing, add it by hand and choose **Submit**.
3. Wait for it to process. The status should not show errors.

## 4. IndexNow (optional)

IndexNow lets a site tell search engines about changed pages. Bing supports it. You can enable it in Bing Webmaster Tools without any code change.

We have not added an IndexNow key file to the site. Do not create one by hand unless the developer is involved. If you enable IndexNow later, tell the developer first, because it needs a key file at the site root.

For now, skip this step.

## 5. Weekly check

Once a week, look at the dashboard for:

- Crawl errors (should be few or none)
- Index count changes
- Any security or malware notice (this should be empty)

## Done when

- [ ] growvera.com.au appears in Bing Webmaster Tools, imported from Search Console.
- [ ] The sitemap is listed with a status that shows no errors.
- [ ] IndexNow is either skipped or enabled with the developer's knowledge.
- [ ] The first weekly check is written down, with the date.

## If the import is not offered

Bing can also verify the domain with its own DNS record. Bing shows a CNAME or TXT value; add it in the Cloudflare `growvera.com.au` zone the same way as in `search-console.md` step 2 (by hand, or by pasting the value to a Claude session with the Cloudflare connector). Do this after the Cloudflare cutover.
