# Tasks for Codex (round 4): animations

**The player has seen your fifteen eye animations and says: it's good.** They are merged (`codex/other-eyes`). This list replaces round 3; the stories are with Claude now.

## Ground rules
- Start from the newest `main`. Branch: `codex/animations-4`. One commit per job below, push after each. No pull request, no push to `main` or a `claude/` branch, no force-push.
- Don't commit `index.html`. Claude rebuilds it when merging.
- Follow `docs/animation-rules.md`: first cast in full, repeats in 1.35 seconds, a tap skips, sound and reduced motion are respected. Combat owns costs and results; a scene only shows them.
- **Pictures first.** For each job, put one still per technique into a contact sheet and a short preview video into `docs/`. The player looks at them before anything is merged.
- Nothing modern anywhere: no screens, buttons, neon lines, scanning effects. No arrows or signs that look like a rewind button. Ink, paper, wood, fire, cloth, weather, animals.
- One technique, one idea. If two scenes would look alike with the colours swapped, think of another picture for one of them.
- Look a technique up in `data.js` (`tq_` + the name below) and draw what its text says.

## 1. The awakening of the Eternal Mangekyō (first)
There are 105 patterns, one for every pair of eyes, but this is **one scene for all of them**.
- Both eyes against black, the player's own pattern (`mkuImgFor(set)`). It turns, slows down and stops.
- The donor's pattern (`S.mk.donorSet`) comes up from behind like a face from deep water. Show whose eyes they were: the name, quietly, and for a relative one short memory (two hands, a doorway, a lamp going out).
- The two patterns turn against each other and lock into the merged one (`mkuImgFor(set, true)`, `mangekyo/eternal/<a>-<b>.webp`). At that moment everything's in focus: the strain is gone, the red veins fade, the world is sharp again.
- Without a known donor (old saves): only the own pattern, which closes and opens anew.
- About 6 seconds, once, when the transplant takes. In fights keep the present short change of patterns.

## 2. The first tomoe
A child's first Sharingan. No fight pose. A black eye, something reflected in it, one blink, one tomoe that turns half a circle and stays there. 3 seconds. Then the second and third tomoe, 1.5 seconds each: the new one splits off from the last.

## 3. The great clan jutsu
Rank S, one at a time, in this order. Three first: these clans get their own rules in fights next.
| Technique | What has to be seen |
| --- | --- |
| `nara_living_shadow_court` | Shadows get up from the ground and take their seats. The enemy is standing in the middle of a court. |
| `akimichi_titan_form` | House-high. We only see him in pieces: a hand on a roof, a foot in a river. |
| `hyuga_thousand_palm` | Strikes so fast that only the points stay visible, going out one after the other like lamps in a street. |
| `aburame_hive_burial` | A living mound closes. At the end one single beetle comes out. |
| `inuzuka_three_headed_wolf` | One person and two dogs jump, and one animal lands. |
| `yamanaka_thousand_petals` | A storm of petals, beautiful until the first one cuts. |
| `hatake_white_fang_unbound` | One white line across a dark field. Then nothing. |
| `sabaku_great_desert_burial` | The desert closes like a hand and is smooth again afterwards. |
| `yuki_ice_age` | Frost runs over the field; breath stops in the air. |
| `hozuki_flood_dominion` | Water up to the knees, and it has eyes. |
| `yotsuki_storm_sovereign` | Lightning that walks. |
| `terumi_volcano_form` | Every step leaves glowing prints. |
| `hoshigaki_shark_sovereign` | A fin, a shadow, teeth. |
| `fuma_storm_of_a_thousand_blades` | A sky full of blades hanging on wires, and one finger. |
| `senju_true_thousand_hands` | The colossal wooden Buddha. Take your time with the size. |
| `namikaze_yellow_flash` | We're always too late: only the kunai still trembling. |
| `senju_strength_of_hundred` | The mark on the forehead opens and runs over the skin like ink. |
| `uzumaki_eight_trigrams_seal` | An altar, candles, two seals laid over one another. |

## 4. The bend with the oak
For the event `procession` (Konoha, Year 66): time stops. The banner, the cat in the sedan chair and a leaf hang in the air, and one person goes on walking. 3 seconds, once.

## When something's done
A few lines in `AI-HANDOFF/CLAUDE-TASK.txt`: branch, files, tests, where the preview is. Nothing long.
