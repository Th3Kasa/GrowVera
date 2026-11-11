# Skill: Acquisition playbook (owner: @acquisition)

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something: a tool that checks whether AI assistants actually name local businesses when customers ask. Most tradies I've tested aren't named at all. Doing the first 10 full audits free. Reply "audit", or run the quick free check yourself at growvera.com.au.
   Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM: it collects the details, creates the lead, and asks @delivery to queue a founding full audit (`audit.queue tier: full`, capped at 10 in code). The Stripe code FIRST10 works at checkout only while the paid audit is on sale (`PAID_AUDIT_ENABLED`).
2. When the 10 founding codes are used, follow up the next day by pushing the free check instead: "The free full audits went fast. The quick check is still free: request one and see whether AI assistants name you." Link to `/audit`. Public posts never mention prices. Prices appear only in the client's private report and at checkout.
3. Turn on outbound: ask @ceo to set `outreach_enabled=true`. The lead engine then runs every 6 h on `targets.json`.

## Daily X post (11:00)
- Name an assistant only if it is in the `PUBLIC_ENGINES` repository variable; otherwise say "AI assistants". Never promise a turnaround or a result.
- Built only from real audit data that week, anonymised: "We asked 4 AI assistants for an emergency plumber in 12 Sutherland Shire suburbs. 3 businesses got 61% of all mentions. Here's what they have in common: …"
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade + suburb and I'll tell you who AI names").
- Use Virlo to check which formats are working for AEO/AI-search content that week. Copy the structure, never the content.

## Outbound (lead engine)
- Choose targets by high-ticket trade × dense suburb, avoiding suburbs we contacted in the last 30 days.
- The pitch is generated from the prospect's real mini-audit. Improve `PITCH_SYSTEM` in `pipeline/pitcher.ts` only via a PR with the optimizer data as evidence.
- Compliance is built in (business addresses only, sender ID, opt-out, suppression, daily cap). Don't try to raise the cap: it's env-only on purpose.

## Never
Fake scarcity, invented stats, naming a real business negatively in public, or DMing people who haven't engaged.
