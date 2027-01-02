# Working on SHINDAI

Read [Quest and frozen-time design](docs/quest-standard.md) before changing stories, events, or character history. The file records player decisions and release checks. Keep the approved design separate from the record of what has shipped.

**The player's rules for working together:** always give your honest opinion, also when it isn't what they hoped for. After every release send the link, a short summary and what comes next. No filler: fewer things, and each of them with an idea of its own. Show pictures before they're used for something big.

When a system decision affects future work, update its short design note under docs/ and link it here in the same change. Record what the player should experience, which state owns it, the exceptions and a playable acceptance case. Label proposals clearly. Never treat a planning request as permission to ship a change.

Edit source, rebuild the published game, and test the resulting page and fetched story packs. Preserve saved lives and prior choices.

For legendary parents, birth dates and family-specific crisis routes, read [Legendary families and frozen time](docs/legendary-families.md).

For all Mangekyō powers, Kagutsuchi and Gunbai effects, Eternal eye patterns, Bloodline replays, animation mappings, adaptive playback and Cinematics III squad and promotion triggers, read [Threads of Fate](docs/animation-rules.md).

For the connected books, sibling dialogue and succession rules, read [The Uchiha Legacy](docs/uchiha-legacy.md).

For the founding books and Year 1 valley, see the last section of [Legendary families and frozen time](docs/legendary-families.md).

For world-wide NPC progression, training and abilities and the Year 62 battle, read [Living Shinobi Progression and the Nine-Tails attack](docs/progression-and-nine-tails.md).

For the two Senju ambushes, Naori’s character book and the brothers’ techniques, see [The Second Knot](docs/naori.md).

For the four connected books, childhood clues, Mito’s routes and family playthrough, read [Four lives at the founding](docs/brothers-of-the-founding.md).

For visits, family encounters, promises, career identity and old saves, read [Living families and world consistency](docs/living-families.md).

For the Leadership hub, real vacancies and weighted ballots, read [Village Leadership](docs/village-leadership-plan.md). For player Senju releases see [The Second Knot](docs/naori.md). See the [quest standard](docs/quest-standard.md) for the inn and Mangekyō triggers.

For inherited combat paths, emotional awakenings and injury recovery, read [Bloodlines & Scars](docs/bloodlines-and-scars.md).

For squad battles, village intelligence, private advice, The Loyal Crow and joint candidacies, read [The Living World](docs/living-world.md).

For appearance preferences, the squad technique picker and visual review, read [Switchable designs](docs/designs.md).

For the Life report groups and rules for interrupting play, read [Interruptions and This Year](docs/notifications.md).

For the GitHub handoff to Claude Code and optional paid tasks, read [Claude tasks](docs/claude-tasks.md).

For the approved three-release expansion and Claude’s implementation checklist, read [The Living Shinobi World](docs/living-shinobi-world.md).

For friendships across villages, private letters and NPC pairs in crises, see [The Living Shinobi World](docs/living-shinobi-world.md#friends-across-borders).

For the bot village (Kunai, Hayate, Kiri, Tetsu, Raijin and the judge Law), its ranks, votes and rotating jobs, use the skill in [.claude/skills/village](.claude/skills/village/SKILL.md); `tools/village.py` keeps the ledger.

For the plan of the clans of a village and their affairs, read [Clan politics](docs/clan-politics-plan.md). Notes for the next game, Blood Domain, are in [docs/next-game-jjk.md](docs/next-game-jjk.md): nothing of it is built before Shindai is done.

For who may play a chapter or an event (age, rank, village, acquaintance), read "Who may walk into a story" in the [quest standard](docs/quest-standard.md). A new book or event needs a row in `src/doors.js`.

For the spin at the start of a life, the chakra paper, the code and the hook for its animation, read [What you're born with](docs/spin.md).

**Before suggesting anything new** (an event, a story, a feature), check whether it exists: read [What is in the game](docs/what-is-in-the-game.md) and run `python3 tools/whats-in.py word`. The player has asked for this. Rewrite the list with `python3 tools/whats-in.py` in every release.

For the rework of the Ōtsutsuki, read [The Ōtsutsuki](docs/otsutsuki-plan.md) and [their eyes](docs/otsutsuki-eyes.md). The eyes, the foundling life and the Shūkon are built (src/godeyes.js); the last section says what, the rest is a proposal.

For what happens to a clan that is absorbed (a proposal, nothing built yet), read [Absorbed clans](docs/absorbed-clans-plan.md).
