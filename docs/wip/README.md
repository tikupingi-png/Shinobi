# Paused work (22 December 2026)

- **Released on `main`:** v0.5.190.
- **Stage 6 (v0.5.191), on this branch, not released:** `smoke-heir-history` failed twice with "no death-in-office succession logged". `smoke-warfront`, `smoke-warstory`, `smoke-founding`, `smoke-sengoku` and `smoke-bijuu` failed at least once. Warfront and bijuu are known to be random. Compare the others with v0.5.190 before release.
- **Stages 7 and 8:** built and tested by their agents, not reviewed or merged.
- **Stage 5 and test repairs:** stopped in the middle, not reviewed.
- **Canon fixes:** not started. See the appendix of `docs/naruto-canon-timeline.md`. First: the duel in `src/warstory.js` (`wyDuelDue`, `wyDuel`) must need an earlier meeting or real fame.

Each bundle holds one branch: `git fetch docs/wip/stage7.bundle 'refs/heads/*:refs/remotes/wip/*'`. Delete this folder once everything is merged.
