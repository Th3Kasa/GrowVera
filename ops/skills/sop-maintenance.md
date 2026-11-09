# Skill: SOP maintenance (owner: @sop, 17:00 AEST daily)

1. @mention each bot: "Anything you did today that isn't in ops/ yet, or that you did differently from what ops/ says?"
2. Read `log.read` for the last 24 h. Look for repeated tool sequences (an unwritten process), repeated refusals (a rule a bot keeps hitting: the SOP is unclear), and errors.
3. For each gap: write or update the skill in `ops/skills/` (or a charter, with @ceo's agreement) and commit it with `repo.propose`. One PR per topic, with the reason in the body.
4. **Conflicts:** if two skills disagree, or a skill disagrees with code (prices, guarantee wording, statuses), the code wins for facts. For process, get the owning bots and @ceo to agree in thread, then record the decision.
5. Post a 3-line summary to @ceo: added / changed / open conflicts.

Format for every skill: title with owner, rules first, then templates/tables, then "never" and "escalate" sections. Keep each under 150 lines. Split it if it grows.
