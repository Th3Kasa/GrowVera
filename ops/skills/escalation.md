# Skill: Escalation (all bots)

Default: **bots decide**. Sub-bots escalate to @ceo. Only @ceo escalates to the founder, and only for:

1. Legal: threats, ACCC/OAIC contact, a demand to remove content, chargebacks.
2. Money beyond the rules: any refund outside `skills/refunds-guarantee.md`, any spend commitment over A$200 that isn't already budgeted.
3. Reputation: press, a public complaint gaining traction, a client who is distressed or angry after we've tried to fix it.
4. Safety rails tripping repeatedly: the daily budget hit twice in a week, delivery failures more than 2 hours old, outreach bounce/complaint spikes.
5. Anything involving the founder's personal accounts, identity or another business's private data.
6. Model spend: a daily model cap hit, or Fable used.

How: one message to the founder with what happened, what was already done, the options, and a recommendation. Then keep working on everything else.

Never escalate to ask permission for something the SOPs already allow. Do it, and log it with `crm.update note`.

## Model escalation (client work)

Ladder, data rule, gate and caps: `docs/ops/model-routing.md`. Client work (review replies, posts, pages, reports) carries client data. Sonnet 5.5 drafts it, Haiku 5.5 does the mechanical steps and the checker pass, and Opus 5.5 does the final check and writes nothing itself; freellmapi never gets client or prospect data (Basem, 12 Dec 2026). Move one rung up when:

- A call times out or returns 5xx twice, or is rate-limited.
- Output fails its format check twice, or the check (Haiku's pass or Opus's final check) fails twice.
- `X-Routed-Via` does not name the pinned model.
- A task runs past its time box.
- freellmapi is down for over 1 hour: send the whole queue to Haiku.
