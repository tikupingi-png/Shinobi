# Prompt for Codex: the eyes of the Ōtsutsuki

This is the only open job for Codex. Older job lists are in the history of this file.

Repository: tikupingi-png/Shinobi. Read AGENTS.md, docs/animation-rules.md and docs/otsutsuki-eyes.md first. Start from the latest `main` on a new branch `codex/god-eyes`. Push there only. No merge, no pull request, no force-push, no paid workflow. The player looks at a preview first.

## What the player wants
The Ōtsutsuki are far above any Mangekyō, and it has to look like it. Big, calm and frightening: the world obeys, and the person hardly moves. **No filler.** If two scenes would look alike with the colours swapped, find another picture for one of them.

## Where it goes
- New file `src/cine-gods.js`, with the scenes in `CineScenes` like in `src/cine-wishes.js`, added to `tools/bundle.py` and with its marker in `src/game.js`.
- In `src/godeyes.js` only one line may change: in the rule `otsutsuki`, at the end of `use:function(c,st,k)`, call your own `Cinematic.godCast(c, st.e, k, st)`. `st.e` is the eye, `k` the button: `a`, `d` or `g`. `k==='k'` (Take it back) returns earlier, so it needs its own call there. `free` with `k==='h'` is the forebear.
- The fight owns damage, costs and results. You only show them. Nothing new in the saved life.
- Patterns: `godeyes/<id>.webp`, 256 by 256 pixels. Don't draw new ones. Only ONE of the two eyes has the pattern, the other one is a white Byakugan.

## How long
| | First time in a fight | After that |
| --- | --- | --- |
| The eye opens (first button of the fight) | 1.5 seconds, before the technique | never again in that fight |
| `a` and `d` | 2.5 seconds | 0.8 seconds |
| `g` and `x` | 5 seconds | 1.35 seconds |

These buttons get pressed almost every round, so the short versions matter most. A tap skips. Respect sound off, animations off, reduced motion and automatic fights.

## The scenes
| Eye (`id`) | `a` | `d` | `g` |
| --- | --- | --- | --- |
| Shinjugan, God Tree (`shinju`) | **Root.** It comes up under them and drinks; light runs down it into you. | **Bark** closes over your arms and swallows a jutsu. | **Lightning** comes UP out of the ground, through the roots. Bigger the fuller `st.store` was. |
| Jikūgan, space and time (`jiku`) | **Swap.** A stone stands where you stood. You're behind them. | **One step.** Their blow hits your footprint. | **Slow.** Rain hangs in the air. Only you walk through it. |
| Nichiringan, sun (`nichirin`) | **Spark.** One look at a sleeve, and it's burning. | **Flash.** White, then only shadows on a wall. | **Blade of light.** A quiet thin line. Then everything behind it slides apart. |
| Kokugan, big and small (`kokugan`) | **Drop.** A pebble leaves your finger and arrives as a mountain. | **Shrink.** Seen from your size: their foot is as big as a house. | **Keep.** A jutsu becomes a grain of rice in your hand. If you throw back (`st.kept` was more than 0), it all comes out at once. |
| Sōzōgan, creation (`sozo`) | **Make.** An anvil, a wall, a spear or a temple bell is drawn in ink and becomes real while it falls. | **Sand.** Their jutsu comes apart into grains. | **Animal.** The ground gets up and shakes itself: a dog with bad ears. With `st.pets` at 2 an ox as well. |
| Tengokugan, gravity (`tengoku`) | **Heavy.** The floor bends under their feet. | **Push.** Dust, stones and they fly outwards; your sleeve doesn't move. | **Gravity well.** The horizon bends into a hole. Not a copy of Chibaku Tensei: nothing rises, everything sinks. |
| Jōgan (`jogan`) | **Weak point.** The whole world goes dark but for one small light in them. Two fingers. | **Rift.** The air's pulled open like a curtain. | **Floor.** A hole with sky in it opens under them. They come back from above. |
| Senrigan (`senri`) | **Seen before.** You see the same blow three times, in three different years. | **They can't.** Their weapon sinks. No hearts, no pink, no flirting: it's eerie. | **Two rounds ahead.** Your footprints are there before you are. |
| Kagan, flowers (`kagan`) | **Pollen.** Yellow dust, a yawn. | **Petals.** They strike, and it's only petals. | none |

And two for everybody of the main family (Shūkon):
- **A forebear** (`h`): a tall still figure behind you, no face. Its hand comes over your shoulder, and your pattern changes into the borrowed one (`st.e`). 4 seconds, once in a fight.
- **Take it back** (`k`): you hold out your hand, and the light goes out of them like a lamp being carried away. 3 seconds.

The great ones, level 5, after the first chakra fruit (`x`, texts in `GREAT`). 5 seconds the first time, 1.35 after that. `x` and `z` return early in `use`, so they need their own call:
| Eye | `x` |
| --- | --- |
| Shinjugan | **Grove.** A wood that wasn't there. The branches bow. |
| Jikūgan | **Later.** You strike the air and walk away. Two rounds later they fly backwards. |
| Nichiringan | **A small sun**, as big as an orange, rises out of your hand and goes round you. Every cock in the valley crows. |
| Sōzōgan | **The whole pack.** Dog, ox, and something with a trunk get up out of the field. |
| Kokugan | **Daikokuten.** Dusk. Then you see that it's the shadow of a cube. |
| Tengokugan | **From above.** You let go of the ground. A hillside comes with you. |
| Jōgan | **All the doors.** Floor, sky, lake, floor: they keep falling through the same picture. |
| Senrigan | **Nobody wants to.** A whole army lowers its arms. Somebody takes his helmet off. Quiet, no hearts. |
| Kagan | **A field of flowers** up to the horizon. Something heavy leaves your chest. |

And two giant animals (`z`, in `WANDER.call`): **the great scorpion** is a dune that gets up, **the great tortoise** is a hill with a village on it that sits down. 4 seconds, once in a fight.

## Style
Ink, paper, gold, night blue, wood, water, weather. Nothing modern: no neon, screens, grids, scanning lines or rewind arrows. No blood fountains. Nothing may look like a Mangekyō.

## Checks
- `tools/check-god-eyes.js`: every button of every eye at 390 and 834 px, first and repeated, skip, a fight that ends in the middle, animations off. Nothing is left behind, and damage and chakra are the same with and without animations.
- `node -r ./tools/smoke-shim.js tools/smoke-godeyes.js`, `node tools/check-cinema.js` and `node tools/check-wish-effects.js` must still pass.
- Rebuild locally with `python3 -B tools/bundle.py`, but don't commit `index.html`.

## When it's done
One contact sheet with a still of every scene (`docs/god-eyes.jpg`) and one preview video (`docs/god-eyes-preview.mp4`). Add a few lines to docs/animation-rules.md and AI-HANDOFF/CLAUDE-TASK.txt, push, and tell the player the name of the branch.

If it's too much for one go: `shinju`, `jiku`, `nichirin`, `kokugan` and `sozo` first. Push those, then the rest.
