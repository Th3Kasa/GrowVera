# SEO runbooks

These guides are for Basem, the owner. Each one is a set of manual steps in a web console. None of them needs a code change.

| Runbook | What it covers | Time |
| --- | --- | --- |
| [search-console.md](./search-console.md) | Google Search Console: domain property, DNS verification, sitemap, indexing checks, weekly checks | Under an hour, plus the DNS wait |
| [bing-webmaster.md](./bing-webmaster.md) | Bing Webmaster Tools: import from Search Console, sitemap check | A short sitting |
| [google-business-profile.md](./google-business-profile.md) | A client installer's profile: manager access, service-area set-up, the one-time clean-up, monthly updates, review requests and measurement. GrowVera has no profile of its own (owner decision 11 Dec 2026). | Per client: the clean-up once, then monthly |

## Order

1. Search Console first. Its verification record is the one DNS change in this set.
2. Bing Webmaster Tools second. It imports from Search Console.
3. Google Business Profile last. Its verification is a postcard, phone call or video, and can take days.

## Rules that apply to all three

- Use the real business details only. GrowVera is online-only. It publishes no street address.
- Do not offer anything in return for a review. Do not write, buy or swap reviews.
- Do not put secrets in any doc, ticket or chat. Verification codes are shown once in the console. Paste them into DNS and nowhere else.
- Record the date you did each step in your own notes. These runbooks do not keep state.

## Related files

- Plan: `docs/growth/PLAN.md`, step B1.
- Rank tracking on the VPS: `ops/vps/serpbear/README.md`.
