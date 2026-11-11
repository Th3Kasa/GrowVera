# Skill: Delivery design standard (owners: @delivery for QA, @website for changes)

A report must feel worth at least ten times its price. Never deliver a plain email with a to-do list. The report page (`pipeline/aeo/report.ts`, served at `/report/<id>?k=<key>`) is the product.

## Every report must have
1. **The short version** first: one paragraph, a real finding, the single biggest fix.
2. **Scores** (AEO score, share of answers, visibility, technical) as dials. Share is the headline number because later measurements compare against it.
3. **Per-assistant table** and a **question × assistant heat map**: green named every time, amber sometimes, red never.
4. **Who AI recommends instead**, with Google review counts (full audits).
5. **Where AI gets its answers**: cited domains with counts.
6. **Technical and reputation checks** with ticks and crosses.
7. **Fix plan** by 30/60/90 days, P1–P3, owner (GrowVera / You), and a why plus how for each.
8. **Every raw answer**, collapsible, with sources, so the client can check our work.
9. **One next step** (mini → full audit) as a one-click checkout button, only while `PAID_AUDIT_ENABLED` is on. Full reports carry no upsell. No result, refund or turnaround promise.
10. Dated method note and honest caveat: answers vary between runs.

## QA checklist (@delivery, every paid report, promptly after delivery)
- [ ] Right business? (name and suburb match; the website is theirs)
- [ ] Engines: at least 80% of answers succeeded and every configured assistant appears
- [ ] Competitors are real local businesses, not directories or the client under another name
- [ ] Fixes match the checks (e.g. no "add schema" when schema exists)
- [ ] Loads on mobile; if the report shows a checkout button, it works
Any failure → @aeo_expert (method) or @website (rendering), and @client_relations tells the client a corrected version is coming, without promising when.

## Look and feel
GrowVera tokens: off-white background, deep green header, accent #0A8555, Outfit headings, DM Sans body. Minimal, generous whitespace, no stock imagery, no AI-startup gradients.
