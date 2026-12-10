# Studies

Each `*.json` file here is one aggregate study of installer websites, built by
`pipeline/leadgen/study.ts` from the lead store. The site renders a page at
`/research/<slug>` from it.

## Rules

- **One study per real dataset.** Never copy a study and swap the suburb or trade. A new area or trade needs its own real sample, checked on its own dates.
- **Anonymised.** No business names, domains, prospect codes, Places ids or lead ids. `assertAnonymous` in `study.ts` refuses a study that holds any of them. Do not hand-edit a study to add one.
- **Dated and with a real N.** Each study records `checkedFrom`, `checkedTo` (Sydney dates) and `n` (own sites). Counts under 5 are suppressed and shown as "fewer than 5". Studies under 30 sites are not built.
- **Counts only.** A study states what the sites showed, not what it cost anyone. A tag means tracking is installed, not that advertising was bought.
- **Not indexed until approved.** Until `approved` is `true`, the page is served with `noindex, nofollow` and the route is not in `lib/site.ts` `INDEXABLE_ROUTES` or `app/sitemap.ts`.
- **Snapshots.** Sites change. Every page says so.

## Build a study

```sh
npx tsx pipeline/leadgen/study.ts --slug solar-western-sydney-2026 \
  --title "Solar installer websites in Western Sydney" --trade solar --area "Western Sydney"
```

This reads the lead store and writes `content/studies/<slug>.json` with
`approved: false`. It refuses to overwrite a study that is already approved.

## Approve a study (owner only)

1. Read the JSON. Check the counts, the dates, the method and the limits.
2. Set these by hand:
   ```json
   "approved": true,
   "approvedBy": "<owner's name>",
   "approvedAt": "<YYYY-MM-DD>"
   ```
3. Run `npx tsx -e "require('./pipeline/leadgen/tests/study.ts').run()"` and `npm run build`.
4. Only after approval, add the route to `INDEXABLE_ROUTES` in `lib/site.ts`:
   ```ts
   { path: "/research/<slug>", changeFrequency: "yearly", priority: 0.4 },
   ```
   The sitemap then picks it up. Nothing else needs to change.

Until step 4 the page is live for anyone with the link, but it is not indexed and
not in the sitemap.
