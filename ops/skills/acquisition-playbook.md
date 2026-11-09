# Skill: Acquisition playbook (owner: @acquisition)

## Launch sequence (week 1)
1. **Founding post on X** (founder's account, voice edited by @writing). Casual and personal, framed as an experiment:
   > Been building something: a tool that checks whether ChatGPT, Grok and Perplexity actually recommend local businesses when customers ask. Most tradies I've tested aren't named at all. Doing the first 10 full audits free. Reply "audit" or grab one at growvera.com.au/audit with code FIRST10.
   Put the link in a reply if the platform suppresses link posts. @client_relations handles every reply and DM.
2. When the 10 founding codes are used, follow up the next day: "The free ones went fast. Still running them at A$149, full refund if it's not useful." Link to `/audit#buy`.
3. Turn on outbound: ask @ceo to set `outreach_enabled=true`. The lead engine then runs every 6 h on `targets.json`.

## Daily X post (11:00)
- Built only from real audit data that week, anonymised: "We asked 4 AI assistants for an emergency plumber in 12 Sutherland Shire suburbs. 3 businesses got 61% of all mentions. Here's what they have in common: …"
- One idea per post, a number in the first line, and a reason to reply ("Reply with your trade + suburb and I'll tell you who AI names").
- Use Virlo to check which formats are working for AEO/AI-search content that week. Copy the structure, never the content.

## Outbound (lead engine)
- Choose targets by high-ticket trade × dense suburb, avoiding suburbs we contacted in the last 30 days.
- The pitch is generated from the prospect's real mini-audit. Improve `PITCH_SYSTEM` in `pipeline/pitcher.ts` only via a PR with the optimizer data as evidence.
- Compliance is built in (business addresses only, sender ID, opt-out, suppression, daily cap). Don't try to raise the cap: it's env-only on purpose.

## Never
Fake scarcity, invented stats, naming a real business negatively in public, or DMing people who haven't engaged.
