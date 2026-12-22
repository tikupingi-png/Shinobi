# The Konoha Crush | Year 74

Based on claude/epic-faraday-eeyokp at ed84f3f8. The old invasion and task instructions place this event in **74**. The empty stub said 75. I used 74.

## Changes

- `src/story.js` moves only the invasion entry ahead of incidental stories so the two-event limit cannot crowd it out. It starts the matching village crisis.
- `src/crisis-crush.js` registers two exclusive viewpoints with CRISIS. Konoha has nine moves across the Academy, arena, wall, hospital and roof. The wall affects evacuation, ushers reveal the barrier seam and hospital supplies give the guard another chance. Left alone, the Third dies sealing Orochimaru’s arms if both are available and the Third holds office. A successful intervention lets him retire. The ledger records consequences, availability and relationships.
- Suna has six moves at its relay and field station. Players can recall their squads, aid the wounded or verify a dispatch and warn the Leaf. Nobody is forced to fight for Konoha.
- `tools/smoke-crisis-crush.js` covers both year transitions, rank gates, travel, alternate leadership, prevention, missing actors, victories, losses, reloads and duplicate payouts.

## Checks

Build and new test passed, including three repeat runs. Both builds passed check-quests, check-quest-roster, check-quest-awakening, check-actor-arcs, smoke-crisis, smoke-warstory and smoke-story (50 lives).

Both builds failed check-story154 (old tab), check-story-combat (absent fight list), smoke-quest-v181 (104 vs 137), smoke-quests (legacy migration), smoke-island-conquest (local file loading), smoke-quest-bridge (absolute paths, then 28 assertions passed and 5 failed with paths remapped) and smoke-heir-history (115-second timeout). Ran with the smoke shim and temporary Chromium launcher.

At 390 × 844, 75 dashboard checks across five themes had no horizontal overflow. Shortest dashboard button measured 61 px. Clicked through the first evacuation and field station choices. Both advanced one move.

## Limits

Sand dispatches and tactical alternatives are original scenarios. The engine selects by home village. I used age six for Konoha and Genin or higher for Suna. Other villages keep their existing exam events. The sealed arms result is a ledger flag. This task does not change combat abilities or the separate exam story in eras.js.
