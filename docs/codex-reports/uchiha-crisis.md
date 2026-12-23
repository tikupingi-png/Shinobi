# The last patrol | Year 70

Based on claude/epic-faraday-eeyokp at ed84f3f8. In Konoha the existing Year 70 story slot opens an eight-moment CRISIS. Players can warn households, audit orders, meet the clan, intercept a courier, reach Shisui or Itachi and petition the council. A hearing requires proof. A binding vote requires clan support. Evacuation can succeed even when peace fails.

## Integration

- `src/crisis-massacre.js` uses CRISIS for time, route travel, the duel, rewards and replay. WLEDGER tracks availability, relationships, deaths and the outcome. Shisui must have survived Year 69. An existing accord gets a short acknowledgement instead of the crisis.
- `src/story.js` replaces the two earlier story events. A respected clan head can still secure an early agreement, as required by the existing story test. The Year 70 handler is connected at runtime like the Nine-Tails event.
- `tools/smoke-crisis-massacre.js` exercises all seven routes, the year transition, unavailable people, saved outcomes, failures and replay.

## Checks

Built with `bash tools/build.sh`. Ran the quest, crisis and story tests with the smoke shim and index.html. Browser tests used a temporary Chromium launcher.

- New crisis test passed, including five repeat runs. Both builds passed check-actor-arcs, check-quest-awakening, check-quest-roster, check-quests, smoke-crisis, smoke-warstory and smoke-story (including 50 random lives). The first implementation missed the clan-head agreement. The final run verified Fugaku alive in Year 75.
- Both builds failed check-story154 (old tab), check-story-combat (missing fights), smoke-quest-v181 (104 vs 137), smoke-quests (legacy migration), smoke-island-conquest (local resources), smoke-quest-bridge (absolute fixture paths, then 28 assertions passed and 5 failed with paths remapped) and smoke-heir-history (90-second timeout).
- Chromium at 390 × 844, eight moments across five themes. No horizontal overflow. Shortest dashboard button measured 61 px.

## Limits

The patrol orders, courier and vote are original scenarios. The year follows the game calendar. Warnings represent households collectively. The event does not generate individual survivors. Named casualties use the existing ledger and respect earlier saves. Active rogues, children under six and lives outside Konoha do not enter the playable crisis.
