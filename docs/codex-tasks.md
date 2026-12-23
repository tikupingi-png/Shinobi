# Tasks for Codex (round 2)

Round 1 (Tsunade, Uchiha crisis, Konoha Crush) is merged. Thank you. Read this whole file before you start.

## Ground rules
- Start from the newest `claude/epic-faraday-eeyokp`. One new branch per task, pushed when done. No pull request, no push to `main` or to the `claude/` branch, no force-push.
- Do not commit `index.html`. Never skip or weaken a test. Report real results in `docs/codex-reports/<task>.md`, under 300 words.
- Claude is working on these right now, so do not edit them: `src/quests.js`, all `quests/*.json`, `src/story.js`, `src/crisis-kannabi.js`, `src/crisis-kyuubi.js`, `src/crisis-massacre.js`, `src/crisis-crush.js`, and the dating and marriage code (`src/family.js`, `src/romance*.js`, `src/relationships154mod.js`, `src/kin.js`, `src/social.js`, `src/cleanup.js`).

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

## Task 1: write four character stories as scripts (start now)
Branch `codex/story-scripts`. Text only, no code. One file each, committed one by one, in this order:
1. `docs/stories/tobirama.md` (ends with his last mission in the First War)
2. `docs/stories/killer-b.md`
3. `docs/stories/hanzo.md`
4. `docs/stories/kitsuchi.md`

**Do not copy a scheme.** Not from Tsunade's story, not from the old stories, not from one of these four to the next. `docs/tsunade-story.md` only shows how to write a script down (headings, choices, results). Its plot, chapter order and scene pattern are not a template.

Before writing each story, answer these in two or three lines at the top of the file:
- What is this story about that only this character could carry?
- How does the player meet them, and what are they to each other by the end?
- What happens in each chapter that happens in no other chapter, in any of the stories?

Then read it back as a player. If a chapter still works after swapping in another character's name, rewrite it. If a chapter is about a report, a list, a route or a roster, throw it out.

Write down: about 10 chapters, several scenes per chapter, every line of dialogue, every reply the player can pick, what each reply leads to, what the character remembers later, fights and checks, and the variants for the player's role. Claude builds them into the game.

## Task 2: Pain's attack as a playable event (after task 1)
Branch `codex/pain-crisis`. New files `src/crisis-pain.js` and `tools/smoke-crisis-pain.js`, built like `src/crisis-kyuubi.js`. Year 79. Put the year in one constant. For the one-line hookups in `src/story.js`, `src/game.js` and `tools/bundle.py`, write the exact lines into your report instead of editing; Claude adds them. Test with those lines applied locally.
Canon shape: six Pains search Konoha for Naruto; Kakashi and others fall; Tsunade shields the village through Katsuyu; the village is destroyed; Naruto returns in Sage Mode; Hinata steps in; Naruto talks with Nagato, who gives his life to revive the dead. The player has a role that fits their life. The revived must not stay dead in the world memory. The event must be told exactly once.
