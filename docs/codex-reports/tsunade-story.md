# Tsunade’s story | codex/tsunade-story

Based on claude/epic-faraday-eeyokp at ed84f3f8. The ten chapters use the authored scenes, skill checks, four battles, past decisions and ledger relationships. The journal explains unavailable chapters. Four distinct marked chapters keep Tsunade in Konoha after year 52. Three send her away. The story follows the supplied game dates, uses the cart road and omits romance.

## Files

- `quests/story-tsunade_senju.json` contains the story. `src/quests.js` handles choices, world checks, combat results and persistence. `src/quests.css` styles the scenes.
- `src/history.js` honors the stay decision. `tools/check-quest-roster.cjs` now expects eleven stories. `tools/check-tsunade-story.cjs` exercises the new arc.

## Verification

- `bash tools/build.sh` passed. The generated index is excluded.
- `node -r ./tools/smoke-shim.js tools/check-tsunade-story.cjs index.html` passed 2,129 chapter routes covering 50 scenes, 131 choices, 15 failure branches, all four family outcomes, the three/four threshold and reloads before and after combat. It forces combat outcomes and checks duplicate callbacks. It does not simulate saving mid-turn.
- Chromium at 390 × 844 across five themes showed no horizontal overflow in all 50 scenes. Minimum button height was 47 px.
- Passed on both builds — check-actor-arcs, check-quest-awakening, check-quest-roster, check-quests, smoke-crisis, smoke-story and smoke-warstory.
- Failed on both builds — check-story154 (old tab), check-story-combat (chronicle fights), smoke-quest-bridge (absolute paths, then 28 passed and 5 failed with paths remapped), smoke-quest-v181 (expects 137 quests, baseline 104 and branch 114), smoke-quests (legacy migration), check-character-journal (CH41), smoke-canon-core (Kisame clan), smoke-island-conquest (local file loading) and smoke-heir-history (75-second timeout). Browser reruns used a temporary Chromium launcher.

## Limits for review

The test supplies existing SCD-W2-02 and SCD-W2-01 outcomes. I could not confirm that both rescues can be started from a fresh game. Their availability is unchanged. Supporting medics are story roles. Some staffing costs are recorded in the story only. Advanced study and the slug referral open progression opportunities without granting mastery. No additional canon dates were assumed.
