# Tasks for Codex (round 3): all character stories

**This replaces round 2.** The split is now simple: Codex writes and builds every character story. Claude builds the big events. Pain's attack is no longer yours.
If you already started one of the four scripts from round 2, keep it and use it when that character's turn comes.

## Ground rules
- Start from the newest `main` (v0.5.194 or later): merge it into your branch first. Branch: `codex/stories`. Push after every finished character, so each can be released separately. No pull request, no push to `main` or to the `claude/` branch, no force-push.
- Your files: `src/quests.js`, `src/quests.css`, `quests/story-*.json`, `quests/arcs-shisui.json`, `src/story154154mod.js`, story checks in `tools/`, `docs/stories/`.
- Claude's files, do not edit: every `src/crisis*.js`, `src/story.js`, `src/game.js`, `src/eras.js`, `src/warstory.js`, the other `quests/*.json`, and the dating and marriage code (`src/family.js`, `src/romance*.js`, `src/relationships154mod.js`, `src/kin.js`, `src/social.js`, `src/cleanup.js`). If you need a line there, write it in your report.
- Do not commit `index.html`. Never skip or weaken a test. Reports: only `docs/codex-reports/stories.md`, a few lines per character. No long reports.

## What the owner wants from every story and event (most important part)
- "A real playable anime": real conversations, a real storyline. You meet the person, a relationship grows, they remember what you said and did and bring it up years later.
- The old stories are office errands (which time goes on the board, which report to sign). That is exactly what is wrong. No clicking and hoping: choices follow from the scene, show who you are, and have visible results.
- Every chapter unique in shape: talk, spar, chase, stealth, siege, funeral, dinner, rescue, betrayal... never one template with swapped names. No filler.
- About 10 chapters per character, 5-10 minutes each: several scenes with back-and-forth dialogue. The end is the character's own turning point (Minato: the Nine-Tails night), not "they teach you a technique". Techniques may be learned on the way.
- Role depends on the player's life: classmate, student, squadmate, friend, rival, enemy, by age, village, rank and earlier history. Never treat a stranger as a friend; first meetings are first meetings.
- Close to canon. Fate can change, but it is hard and earned. Dead or unavailable people never appear alive (WLEDGER).
- Romance is possible but optional, and the character can say no. Teens only with teens of about the same age, and innocent: a crush, a walk, a date, holding hands, at most a kiss. Never anything sexual with or about anyone under 18, and never an adult with a minor. Adults: romantic, fade to black, never explicit. Respect existing marriages.
- Tone sample the owner liked: Minato sits on the training post eating a sandwich he clearly made himself. "You were watching my feet, not my hands. Nobody does that." Replies: "Your feet moved before you decided." / "I was looking for a way to beat you." / "Honestly? I was looking at the sandwich."
- Plain, vivid English, short lines, humour and warmth. Works at 390px width in all five themes.

## Order
1. Minato: done, released in v0.5.194, and the owner likes it. It is the bar for quality, not a template for plot or structure.
2. **Now: Obito. Push it, then stop so the owner can play it.**
3. Kakashi: done by Claude in v0.5.197 (`tools/check-kakashi-story.cjs`). Do not reuse its running jokes, shapes or structure.
4. After that, one at a time: Itachi, Fugaku, Shisui, Tsunade, Tobirama, Killer B, Hanzo, Kitsuchi.

## The dates since v0.5.194 (use these, the old ones are wrong)
- Second War 44-50, the Sannin and Hanzo 50, Third War 52-61, Kannabi 61, Nine-Tails 62, Uchiha night 70, Konoha Crush 75, Pain and the Fourth War 79. Births and deaths: `TL` in `src/game.js`. Wars: `WARS`. Read them from there, never from memory.
- The old chapters keep running until you replace them; I only moved their years and ages.

## Obito
- Born 48, so 9 to 13 years old in his chapters before the bridge. The bridge is the event `kannabi` (Konoha) or `kannabi_iwa` (Iwa) in year 61, in `src/crisis-kannabi.js`. Read that file first. Do not stage the bridge, the cave or Rin's death again.
- Read `CRISIS.past('kannabi')` and `S.saved.char_obito_uchiha`. If he is lost, the ledger holds him as `missing` with `lost:1` until 79: everybody believes he is dead. He may not speak or be named as alive to anyone in those years.
- Two different lives must work: Obito came home, or he did not. The chapters after 61 are not the same scenes with another name in them.
- Five short follow-ups to the bridge exist already (`AFT-KAN-...`). Do not repeat their scenes.
- In `quests/story-obito_uchiha.json` and `quests/story-kitsuchi.json`, `eventFrom` closes the old chapters that told the bridge a second time. Remove it in the new version, and update `tools/check-actor-arcs.cjs` to match.

**Do not copy a scheme.** Not from Tsunade's story, not from the old stories, not from one of these four to the next. `docs/tsunade-story.md` only shows how to write a script down (headings, choices, results). Its plot, chapter order and scene pattern are not a template.

Before writing each story, answer these in two or three lines at the top of the file:
- What is this story about that only this character could carry?
- How does the player meet them, and what are they to each other by the end?
- What happens in each chapter that happens in no other chapter, in any of the stories?

Then read it back as a player. If a chapter still works after swapping in another character's name, rewrite it. If a chapter is about a report, a list, a route or a roster, throw it out.

## Minato
Meeting him (your role depends on your life) → friendship, his dream of becoming Hokage, Kushina, Flying Raijin along the way → the Third War → Kannabi Bridge and losing Obito → Hokage, he trusts you with the secret of Kushina's seal → the Nine-Tails night. He does not end by teaching you a technique.
- The Nine-Tails night already exists as a playable event: `src/crisis-kyuubi.js`. Lead into it and react to its result (`CRISIS.past('kyuubi')`). Do not write a second one.
- Kannabi Bridge is an event: id `kannabi`, year 61. Chapters 8 and 9 open after it.

## Tsunade
The current version is well written but has too much paperwork and too little of her. Keep the bell duel, the retreat in the rain and the breakfast before she leaves. New arc: a real first meeting → friendship and her gambling → the war beside Jiraiya and Orochimaru → losing Nawaki, then Dan, as the heart of the story → her fear of blood → she leaves the village, and what you are to her decides how the goodbye goes.

## How to build it
One small shared engine for written scenes: dialogue, replies, role variants, memories that come back later, checks and fights through the existing battle engine, results through `WLEDGER`. Each story is data in its own JSON file. No separate block of code per character. Remove the old template (`chronicleChapters`) once no story uses it. Old saves need no support.
Add a check that walks every route: no dead ends, nobody dead or absent speaks, the romance age rules hold, no two chapters share the same structure.
