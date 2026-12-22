# Tasks for Codex

You are the second builder of this game. Claude is the lead: it reviews, tests, merges and releases your work.
Do the first task whose status is **open** and whose start condition is met. When it is finished, go on to the next one. Stop when none is left.

## The project

A Naruto life-sim in plain JavaScript, without a framework. Year 0 is the founding of Konoha.
- `src/*.js` and `src/*.css` are the source. `tools/bundle.py` puts them into one `index.html`.
- Build: `bash tools/build.sh`. Never edit `index.html` by hand.
- One test: `node -r ./tools/smoke-shim.js tools/<name>.js`. Some tests want the page as an argument: add `index.html`.
- About 40 old tests already fail, and some fail at random. If a test fails, run it on the untouched branch before you blame your change.
- Read first: `src/world-ledger.js` (who is alive, captive or missing, and relationships) and `docs/development-roadmap.md`.

## Rules

1. Start from the newest `claude/epic-faraday-eeyokp`, not from `main`. Work on a new branch `codex/<task-name>` and push only that one. Never push to `main` or to any `claude/` branch.
2. Change only the files your task lists. Claude's agents are working in the others.
3. Do not commit `index.html`. Do not change `CHANGELOG.md`, the version in `src/qol.js` or the roadmap. Claude does that at release.
4. Never skip, weaken or delete a test to make it pass.
5. Use the systems that exist: `WLEDGER` for people and relationships, `CRISIS` for big events, the quest code for stories. Do not build a second version of any of them.
6. Dead, captive, missing or unborn people never appear. Strangers do not act as if they know the player. A famous enemy does not call out a genin they have never met.
7. Text is short, plain and original. No filler, no copied manga lines, nothing from Boruto.
8. Every mission plays differently. Do not reuse one scheme.
9. Old saves do not matter. New saves must survive a reload without double rewards or rerolled results.
10. Check on a phone width of 390 px: no sideways scrolling, buttons at least 40 px high, all five themes readable.
11. If a fact about Naruto is uncertain, write it in your report. Do not guess.

## Task 1: Tsunade's story

- **Status:** open. **Start:** now. **Branch:** `codex/tsunade-story`
- **Script:** `docs/tsunade-story.md`. It is on `main`: `git show origin/main:docs/tsunade-story.md`
- **Files:** `quests/story-tsunade_senju.json` (new), `src/quests.js`, `src/quests.css`, `tools/check-tsunade-story.cjs` (new). Change the lists in existing quest tests only where a new, eleventh story makes them wrong.
- **Example:** `quests/story-kitsuchi.json`, and `actorBooks`, `characterPacks`, `chronicleChapters` and `normalizePack` in `src/quests.js`.

Build all 10 chapters with their real scene structure. Do not press them into the usual two scenes with two choices, and do not add the generic opening and closing scenes. Extend the quest code where it cannot do something the script needs, and leave the other ten stories as they are.

Decisions already made:
- No romance in this story. Leave out the "Mutual adult partner" column and every partner variant.
- She stays only with at least four marked chapters. Leave out the three-mark shortcut.
- Leave out the cases where Tsunade is already Hokage or already away before year 52. If she is not available, the chapter is closed and says why.
- Dan and Nawaki are saved, or not, in the existing quests `SCD-W2-02` and `SCD-W2-01` in `quests/saveable-deaths.json`. Read the result, never repeat the rescue.
- Chapter 4: use a cart road instead of tram rails.
- If she stays, she must really stay in the game afterwards. `HX_AWAY` in `src/history.js` sends her away in year 52, so you may add one condition there.

Done when a test proves: every scene can be reached, no path gets stuck, every lost fight and failed skill check leads on, all four Dan/Nawaki combinations show the right text, three marks are not enough and four are, and a reload before and after a fight changes nothing.

## Task 2: The Uchiha crisis (year 70)

- **Status:** open. **Start:** when `CHANGELOG.md` on `claude/epic-faraday-eeyokp` begins with v0.5.191 or later. **Branch:** `codex/uchiha-crisis`
- **Files:** `src/crisis-massacre.js` (empty and already wired in), `tools/smoke-crisis-massacre.js` (new), and in `src/story.js` only the old `massacre` and `massacre_head` events, which this replaces.
- **Example:** `src/crisis-kyuubi.js` and its test `tools/smoke-crisis.js`. The engine is explained at the top of `src/crisis.js`.

A playable event in Konoha with several routes: the clan, the police, the ANBU, Shisui, Itachi, the council, or a normal shinobi who notices something. Canon happens unless the player changes it with real effort. If it was already prevented, for example by the flag `world.uchiha_accord` or `S.arc.prev[70]`, say so and do not run it. Keep the violence restrained and off-screen, above all where children are involved.

## Task 3: The Konoha Crush

- **Status:** open. **Start:** after task 2. **Branch:** `codex/konoha-crush`
- **Files:** `src/crisis-crush.js` (empty and already wired in), `tools/smoke-crisis-crush.js` (new), and in `src/story.js` only the old `invasion` event, which this replaces.

Same quality as task 2. Routes for different ranks: evacuation, the walls, the arena, the Hokage's roof, the hospital. The old event is in year 74, but the comment in the empty file says 75. Use 74 and mention it in your report. A Suna player should not fight for Konoha automatically; if the engine only supports one village, write that down as a limit.

## When a task is finished

1. Build, then run your new test and every quest, crisis and story test.
2. Write `docs/codex-reports/<task-name>.md` on your branch, one page at most: what works, what is missing, which files you changed, which tests you ran with their real results, and what you are unsure about.
3. Push your branch and tell the user its name. Do not merge it.
