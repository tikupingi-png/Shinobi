# What you're born with (the spin)

The player, 2 January: "introduce the same spin system as Blood Domain", "same code". Shipped the same day.

**What the player sees.** A new life deals a clan at once. Three spins change it, look for famous parents, or look for what sleeps in you (a stronger stat, or a tailed beast). Up to three more spins are earned by how the last life went. Spins that are left over wait for the chakra paper at the age of three: the chakra nature and the bloodline that's asleep. Name, face, talent, time and village are still chosen. All chances are on the page.

**The code.** "god" (same word as in Blood Domain) brings the free choice back: clan, parents, host. Enter it again to switch it off. A life begun with it earns no spins.

**Rules**

- You never get the same thing twice in a row. The chances on the page already count that in.
- About half the spins for parents bring nobody. Famous parents bring their clan along. Spinning the clan afterwards loses them, unless the same clan comes back.
- The result is saved before anything moves. A reload gives no free spin.
- Spins from the last life: legend score (`LG.score`) 300, 700 and 1300 give one, two and three.
- Heirs don't spin. Their family is their family.
- Older saves never get the paper.

**Who owns what.** `src/spin.js`. Outside a life: localStorage `shindaiSpin_v1` = `{god, earned, draw:{clan, kin, inner, left, base}}`. Inside a life: `S.spun = {left, god, inner, paper}`. Weights are `CLANS`, `KIN` and `INNER` at the top of the file. A new pair of famous parents needs a weight in `KIN`.

**Animation.** The plain reel can be replaced by `window.SPINFX = {play(o)}` with `o = {kind, host, items, result, done}`. `items` and `result` are `{id, name, kanji, tier}`, tier is common, uncommon, rare or legendary. The result is already decided, the animation only shows it, and calls `done()` once. `false` or an error starts the plain reel. With reduced motion nothing is played. Built by Codex; the prompt is in the history of the repository.

**Try it.** New life: spin the clan, spin the parents until somebody comes, keep one spin, be born, and turn three. Then the code.

**Still to come (not built).** The soul of Indra or Ashura as the rarest thing that can sleep in you, only for their descendants (Indra: Uchiha; Ashura: Senju, Uzumaki). It comes together with the Hagoromo quest, so that nobody spins for something that does nothing yet. See `docs/legends-and-suna-clans-plan.md`.

Tests: `node -r ./tools/smoke-shim.js tools/smoke-spin.js`. Browser tests that pick a clan from the list switch "god" on first.

## Spin animation (live since 2 January, built by Codex)

[Watch the four spins](spin-preview.mp4) · [See the four reveals](spin-preview.jpg)

The player said yes on 2 January. The game draws the scene locally and never requests the movie.

### What the player sees

The page dims and a row of paper cards opens over a moonlit valley. Each carries the sign and name supplied by the form. A gold marker stays in the middle as the cards slow. A neighbouring card can show a rare or legendary option. The sequence illustrates the choices, and the chances displayed on the form remain authoritative.

| Preview starts | Result in the video | Full duration | Reveal |
| --- | --- | --- | --- |
| 0:00 | Nara · common | 3.40 s | The other cards drop away in a brief flash. |
| 0:03.40 | A deep well · uncommon | 3.46 s | A blue brush ring opens behind the card. |
| 0:06.87 | Minato and Kushina · rare | 3.46 s | A moment of darkness gives way to purple light. |
| 0:10.33 | Ōtsutsuki · legendary | 4.87 s | The valley holds still for half a second. Gold splits the paper, the screen shakes and the brush writes 大筒木 stroke by stroke. |

The examples use the actual card data. The game currently gives legendary only to Ōtsutsuki. Uchiha, Hyūga and Ōtsutsuki reuse the existing Sharingan, Byakugan and Tenseigan drawings when eye effects are enabled. These are illustrations and grant no abilities.

### Ownership and interruptions

- `src/spin.js` owns the draw, the number of spins, the save and the final form. `src/cine-spin.js` reads its result and calls `done()` once. The reel uses no gameplay randomness and writes no save or preference.
- A new spin within 1.5 seconds of the previous ending, including a skip, takes 1.2 seconds. That timing lives in the page only. A reload has no memory of the animation.
- `src/cine-sound.js` uses the reel's timing curve to place a wooden tick at each passing card and a low drum at the stop. It respects the opening sound preference. There is no music or voice.
- Tap or press Escape to skip. Closing the page, removing the host or losing the drawing context releases the overlay, scroll lock, sound, listeners and timers. A failed frame hands the saved result back to the form. Reduced motion keeps the immediate reveal. The chakra paper and heir flow are unchanged.

### Playable check

Start a life, spin the clan and tap during the fast part. Check that the real card appears and one spin was used. Immediately spin for parents and watch the short version. Reload and verify the same hand and remaining count. Try again with sound off and with reduced motion.

After rebuilding, run `node tools/check-spin-fx.js` and `node -r ./tools/smoke-shim.js tools/smoke-spin.js`. The browser check uses all twelve combinations of kind and tier at 390 × 844 and 834 × 1194, including synthetic combinations for coverage. It also checks the real form after a forced drawing failure. These are Chromium viewport checks. Physical iPhone and iPad performance has not been measured.
