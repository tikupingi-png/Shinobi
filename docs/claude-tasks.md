# Claude tasks for SHINDAI

## GitHub handoff (default)

Update AI-HANDOFF/CLAUDE-TASK.txt on main with the current assignment, scope and checks. Keep it free of private information. CLAUDE.md imports the file for Claude Code. Open a new Claude Code session connected to this repository on latest main and ask it to follow the handoff. In an existing session, ask it to read the latest file from GitHub again. A commit alone does not start Claude. This handoff needs no GitHub API secret for Anthropic and uses the reader's existing Claude access.

To check the connection, ask Claude to report the current assignment and the latest main commit ID. Compare both against GitHub. Do not use .github/claude-task.md for this path.

## Optional paid automation

This is a development tool. It never reads a player's saved life. A maintainer adds an Anthropic API key as the GitHub Actions repository secret ANTHROPIC_API_KEY. Never commit a key. Billing is separate from Claude chat. Claude Code uses a USD 1 budget per task, which may be exceeded by the final request. Set account spending limits with Anthropic too.

Open Actions → SHINDAI Claude → Run workflow on main. Leave the input empty to check secret presence without calling the API. For a first paid test, enter “Read AGENTS.md and summarize the three most important release checks. Edit nothing.” Open the finished run and download claude-review. Check summary.txt, base.txt and changes.patch. A read-only task should have an empty patch.

To delegate from a coding assistant, explicitly authorize a paid task and have it change .github/claude-task.md in one commit on main. This file is public. Use plain task text without secrets or private information. A changed, nonempty file starts a task. Deletion, rerunning an old job and ordinary game commits do not. For multi-commit pushes use the manual input instead. GitHub Actions must be enabled.

The workflow has read-only repository access. Claude can inspect and edit the temporary checkout with file tools. Only changes under src, tools, docs, quests, AI-HANDOFF and AGENTS.md go into the patch. It expires after seven days. Review changes and check the base revision before applying them in a clean branch. Rebuild, test the page and story packs and obtain release approval separately.
