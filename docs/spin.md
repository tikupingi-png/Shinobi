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

**Animation.** The plain reel can be replaced by `window.SPINFX = {play(o)}` with `o = {kind, host, items, result, done}`. `items` and `result` are `{id, name, kanji, tier}`, tier is common, uncommon, rare or legendary. The result is already decided, the animation only shows it, and calls `done()` once. `false` or an error starts the plain reel. With reduced motion nothing is played. The prompt for Codex is in `docs/codex-spin-prompt.md`.

**Try it.** New life: spin the clan, spin the parents until somebody comes, keep one spin, be born, and turn three. Then the code.

**Still to come (not built).** The soul of Indra or Ashura as the rarest thing that can sleep in you, only for their descendants (Indra: Uchiha; Ashura: Senju, Uzumaki). It comes together with the Hagoromo quest, so that nobody spins for something that does nothing yet. See `docs/legends-and-suna-clans-plan.md`.

Tests: `node -r ./tools/smoke-shim.js tools/smoke-spin.js`. Browser tests that pick a clan from the list switch "god" on first.
