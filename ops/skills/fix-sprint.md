# Skill: Fix Sprint execution (owner: @delivery)

On payment, the webhook creates one `Tasks` row per fix in the client's audit, each with priority and a due date scaled to 60 days. If the client bought without a full audit, `remeasure.yml` runs the baseline the next morning. Then create the tasks yourself from that report.

## Order of work
1. **Day 0–2: access.** Ask @client_relations to request website edit access (or the web developer's contact) and optional Google Business Profile manager access. Mark tasks needing access `blocked` until it arrives.
2. **P1 first, by horizon.** Typical P1s and how to do them:

| Fix | Done means | Who |
|---|---|---|
| AI crawlers blocked | robots.txt allows GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended; verified by fetching it | @website |
| No LocalBusiness schema | JSON-LD with the specific type, services, areaServed (each suburb), phone, hours, aggregateRating if genuine; valid in a schema validator | @website |
| No website | Build from the prospect demo (DemoHtml) or fresh, on the client's domain; one page per service × main suburb | @website + @writing |
| Review gap | Review-request flow live: SMS/email after each job to genuine customers only, direct Google review link; target the competitor median | @delivery sets it up, client sends or approves the list |
| Not on cited directories | Complete profile on each cited domain (hipages, Yellow Pages, Oneflare, ProductReview, etc.) with identical name/address/phone | @delivery |
| No answer content | FAQ and service pages answering each frozen baseline question in plain language, with FAQPage schema | @writing drafts, @website ships |
| Trade/suburb unclear | Title, H1 and first paragraph state the trade and suburbs served | @website |

3. **Never:** fake reviews, review gating, keyword stuffing, invented credentials, or anything you wouldn't show the client. It breaches the ACL and platform rules, and it doesn't last.
4. **Weekly (Fri):** draft the client note (done / next / needed from you) and hand it to @client_relations.
5. **Mid-sprint check (day ~30):** the weekly re-measure (`remeasure.yml`) updates `CurrentShare`. If it's below 1.5× baseline, @mention @aeo_expert and @ceo with a plan to close the gap.

Mark each task `done` with a `note` saying what was published and where (URL).
