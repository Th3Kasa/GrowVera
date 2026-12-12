# 2027 launch plan: how the nested sessions run

- `PLAN.md`: decisions, file ownership, order, rules. Read it first.
- `ws1-website.md` … `ws6-delivery-ops.md`: one brief per workstream.
- Each session writes `ws<n>-steps.md` (its build steps) and `docs/research/2026-12-ws<n>-*.md` (its research).

## Running last30days in a cloud session

The GrowVera environment's setup script installs yt-dlp, the Digg/arXiv/Techmeme/News RSS/Yahoo Finance/Trustpilot CLIs and writes `~/.config/last30days/.env` (setup complete, browser cookies off, ScrapeCreators on through the network proxy). The network is unrestricted.

1. Invoke the skill: `/last30days <question>` (Skill tool, `last30days:last30days`). Follow its own SKILL.md exactly: runtime preflight, planning (`--plan -`), synthesis rules.
2. You have web search, so export `LAST30DAYS_NATIVE_SEARCH=1` in the engine shell, as the skill says.
3. Sources that work here: Reddit, Hacker News, Polymarket, YouTube (yt-dlp), GitHub, Digg, Techmeme, News RSS, arXiv, Yahoo Finance, TikTok and Instagram (ScrapeCreators, about 900 credits: spend them on installer and competitor topics, not general ones). X is not configured.
4. If `doctor` shows the setup script did not run (first-run prompt appears), run `FROM_BROWSER=off <python> <skill>/scripts/last30days.py setup`, and install the optional CLIs with `env -u GITHUB_TOKEN -u GH_TOKEN npx -y @mvanhorn/printing-press-library@0.1.27 install <name> --cli-only` (the session's GitHub token makes that installer 404).
5. Australian installer topics are niche: add `site:` web searches (solarquotes.com.au, whirlpool.net.au, reneweconomy.com.au, acma.gov.au, accc.gov.au, energy.nsw.gov.au) as supplements, and say plainly when community evidence is thin.

## Builders

- `builder` (Haiku 5.5) does one step from your `ws<n>-steps.md`, touching only the files that step names.
- `checker` (Haiku 5.5, read-only) grades it against "Done when". A FAIL goes back to a new builder once with the reasons; a second FAIL comes to you (Opus) to fix or re-scope.
- You (Opus) write the plan, review every diff before commit, run the full CI list, and own the PR.
