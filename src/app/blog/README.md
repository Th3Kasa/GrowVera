# Adding a blog post

A post is one typed content file plus two small edits in `src/lib/blog.ts` (one import, one list entry). Nothing is scheduled and nothing runs by itself. A person adds each post and a person approves it.

## Steps

1. Copy an existing file in `src/app/blog/posts/` to `src/app/blog/posts/<slug>.ts`. The slug is lower case words joined by hyphens, and it becomes the URL `/blog/<slug>`.
2. Fill in the `GuideContent` fields (the type is in `src/app/research/_guide/Guide.tsx`). A post needs:
   - `path` set to `/blog/<slug>`, `h1`, `lead`, `description`, `answer` (the short answer box), `keyPoints`, `sections`, `questions`, `sources`, `related` and `closing`.
   - A `post` block: `slug`, `title` (the tab and card title), `topic` (one word such as Ads, Follow-up, HVAC), `published` and `updated` as `YYYY-MM-DD`, and `approved`.
   - Optional `hero`: `{ src: "/images/blog/<slug>.webp", alt }`. The alt text describes the scene in plain words. It is shown in a 16:9 box that falls back to a plain brand-tint panel if the file is missing, so a post is safe before its image exists.
   - Optional `midCta`: `{ afterSection: "<section id>", heading, body }`, a box shown after that section.
3. In `src/lib/blog.ts`, add `import { POST as <name> } from "@/app/blog/posts/<slug>";` and add `<name>` to the `POSTS` list.
4. Run the checks below.

Reading time and the date shown on the card are computed from the file. Newest `published` date comes first.

## Approval

`approved: false` keeps a post off the blog index, out of the sitemap and out of search (noindex). The direct URL still opens. Basem approves a post by changing it to `true`. The site's sitemap and route lists also need to know about the post. See `docs/handoffs/` for the current step, because that wiring lives outside this folder.

## Sourcing rules

- Every figure, rule, date or rebate detail needs a source that someone opened and read. List it under `sources` with the URL and a date: `page last updated <date>, read <date>`, or `read <date>, page undated`.
- Prefer primary Australian sources: ACMA, ACCC, the Clean Energy Regulator, DCCEEW, ABS, and the platform's own help page.
- If a figure cannot be sourced, leave it out. Say plainly when we could not confirm something.
- Mark opinion as opinion in the sentence ("our view").
- Do not restate what the existing guides already cover. Link to them instead.

## Copy rules

- Plain Australian English. No em dashes or en dashes. No "not X but Y" pairings. No decorative bold.
- No prices for GrowVera services, no guarantees, no client counts, no testimonials, no invented case studies, no ranking or install promises.
- GST wording belongs on the legal pages only.
- The author is Basem, as on the existing guides. Do not invent experience or results.
- Links inside paragraphs use `[label](/path)` and nothing else.
- Services links use the plan's `/services/...` URLs.
- Copy must pass `src/lib/claims.ts`. The `seo:check` script scans `.tsx` files, so it does not read `.ts` content files. Scan a new post by hand with `findBannedClaims` and `findNamedBannedPhrases` before opening a pull request.

## Checks

```
npm run typecheck
npm run seo:check
npm run build
```
