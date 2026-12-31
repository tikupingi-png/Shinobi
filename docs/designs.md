# Switchable designs

## Experience and ownership

Open **Settings → Appearance** on the new-life screen or directly under the profile in the menu. The illustrated designs are Ink & Parchment, Threads of Fate and Manga. The five existing palettes stay available. New installations retain the Midnight Navy default. The selection is immediate and device-wide in `shindai.appearance.v1`. No save migration is needed. Changing the design must never reroll a scene, advance a turn or lose a pending choice.

Keep the Age control, tab order and existing portraits. Use scenery and symbols for new art. The illustrated themes share the original ridgeline drawing, embedded at build time for offline use. Each design has its own palette, typography, skill tree, controls and chapter art. Keep map faction colors, combat rules, quest availability and existing cinematic playback independent of presentation. Honor reduced motion.

## Squad technique picker

Use the legal actions from the combat engine for confirmation. Use the solo inventory for cooldowns and locked rows, and the same favorite IDs as solo combat. A category filters the list only. The labeled action button confirms the selected technique. Unit orders, movement and retreat still work on the field. Read damage and current effects without executing a simulated turn or consuming random rolls. Single-hit ranges are normal-hit estimates including current target defenses and cover. Reactions, interruptions, criticals, special modifiers and secondary area hits can change results. Multi-hit techniques retain power descriptions.

## Playable checks

- In a squad fight with missing health, select Heal, check capped recovery and the self target, star the move, switch to Favorites and verify no turn elapsed. Check a locked move, water conduction, ally orders and a joint attack.
- Change designs while a life is active. Reopen Skills, People and Clan on a phone. Make sure a long clan name leaves room to pan the skill tree. Close the map and return to the same tab. Reload and verify the preference.
- After `python3 tools/bundle.py`, run `node tools/smoke-appearance.js`, `node tools/check-designs.js`, `node tools/design-review.js` and `node tools/check-field-mobile.js`. Pass an output directory to the two design checks to retain screenshots. Check both 390 and 834 pixel widths, including real fetched quest packs, a frozen event and the end-of-life screen.
