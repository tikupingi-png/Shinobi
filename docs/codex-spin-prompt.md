# Prompt for Codex: the spin animation

Copy everything below the line.

---

Repository: tikupingi-png/Shinobi. Read AGENTS.md and docs/spin.md first. Start from the latest main on a new branch `codex/spin`. Don't merge it. I want to see a preview first.

**What I want.** A spin animation for the new-life page, with the feeling of a spin in Roblox anime games like Calamity: you press the button, a row of cards shoots past, it gets slower and slower, it nearly stops on something rare, and then it lands. The rarer the result, the bigger the reveal. If I've given you a clip or a screenshot, follow that for the look and the timing.

**Where it goes.** New file `src/cine-spin.js`, added to the module list in `tools/bundle.py` after `spin`, with its marker in `src/game.js` after `/*__SPIN__*/`. It sets `window.SPINFX = {play(o)}`. Don't change `src/spin.js`, the chances or any saved data.

`o` holds:
- `kind`: `clan`, `kin` (famous parents) or `inner` (what sleeps in you)
- `host`: the card on the page that shows the result
- `items`: everything that could have come, each `{id, name, kanji, tier}`. tier is `common`, `uncommon`, `rare` or `legendary`
- `result`: the item that did come. It's already decided and saved. Only show it, never roll yourself
- `done()`: call it exactly once when you're finished. The page then shows the real card

**How it runs**
1. The page dims, and a wide reel of cards opens in the middle of the screen, with a marker in the centre. Each card has the sign of the clan (`kanji`), its name, and the colour of its tier: grey, blue #4c9be8, purple #b46cf0, gold #f0c45a.
2. The reel starts very fast with motion blur, slows down over about three seconds, and ticks past the marker card by card. The last three cards are slow enough to read. Put a rare or legendary card right before or after the result now and then, so that it's close.
3. The result stops on the marker, grows, and the other cards fall away.
4. Reveal by tier. Common: a short flash, 0.4 seconds. Uncommon: a blue ring. Rare: the screen goes dark for a moment, then purple light bursts out from behind the card. Legendary: everything stops for half a second, the card cracks open in gold, the sign is drawn with a brush, and the screen shakes a little.
5. Clans with an eye (Uchiha, Hyūga, Ōtsutsuki) may open their own eye behind the card. Use the eye pictures that are already in the game and don't make a new pattern.

**Style.** It belongs to SHINDAI: ink, paper, gold and night blue like the title sequence. Nothing modern: no slot machine, no neon, no coins, no casino.

**Rules**
- At most 5 seconds for legendary and 3.5 for the rest. A tap skips to the result. If somebody spins again straight away, play the short version (1.2 seconds).
- Sounds through `src/cine-sound.js`: a wooden tick for each card, a low drum for the landing. Respect "sound off".
- Nothing is left behind: overlay, timers, sound and scroll lock are gone after `done()`, also if the page closes in the middle.
- With reduced motion `play` isn't called, so there's nothing to do there.
- It has to run smoothly at 390 and 834 pixels on an iPhone and an iPad. No downloads, no libraries.
- No real person's voice or music from another game.

**Checks.** Add `tools/check-spin-fx.js`: every tier and all three kinds at 390 and 834 px, `done()` called exactly once, tap to skip, two spins quickly after one another, an error in the middle still shows the result. `node -r ./tools/smoke-shim.js tools/smoke-spin.js` must still pass. Rebuild with `python3 -B tools/bundle.py`.

**Then** put a short preview video with one spin of each tier at `docs/spin-preview.mp4`, write down in docs/spin.md what you built, push the branch and tell me its name. Never start a paid workflow.
