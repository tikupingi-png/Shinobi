# Threads of Fate

A cast should communicate the action the player chose. Check the technique ID, description, target, effects and rank before mapping a visual. Explicit action mappings take priority over word matches. Use the same art for the same action across ranks. A real hybrid can combine materials. Ordinary Shikotsumyaku never grows wood.

The game owns each outcome. The effects layer watches committed changes and keeps its comparison state in memory only. On loading or switching lives, start a fresh baseline. If one resolution changes several things, favor the life ending, then major crises, personal changes, wars and individual deaths. Honor Skip and the animation settings. Use a monogram when a memorial portrait cannot load.

Play a Kaguya life and cast Rib Guard, then Dance of the Seedling Fern. Check for curved ribs and a field of ivory spines respectively. Check an existing Wood Release cast still grows roots. Become Kage, skip the ceremony, save again and reload. The ceremony must play once and the title must survive. Run tools/check-threads.py on the rebuilt page.

## Founding stories

Five story effects use the existing skippable eye overlay after a committed choice. Fissure Vent and Turning Wall develop with age, The Living Rampart and The Tide Seal accompany the founders, and Sons of the Senju checks who is alive. In combat only src/senju-vfx.js handles the brothers’ signature casts. Their techniques grow from C to B at 14 and reach S at 16 or older with six earned growth levels. Verify a B cast does not trigger an S scene, then test both S casts and tap to skip. See [Four lives at the founding](brothers-of-the-founding.md).

## Adaptive cinematics · approved release

The first committed manual cast of Flying Thunder God, Tailed Beast Bomb, Chibaku Tensei or Edo Tensei illuminates a dark ravine for 5.2 seconds. Susanoo opens on the player's eyes against black for another 0.8 seconds and uses the equipped color and learned form, from ribs to Perfect. Each technique gets its own full cast per battle. Repeats jump to a 1.35-second impact. Tap anywhere or press Escape to skip.

Combat owns costs and outcomes. Only successful queue admission records a showing in the battle's in-memory set in `src/cinema.js`. An interrupted action, auto play, disabled animations or reduced motion cannot spend the first showing. Aliases share a showing. Sound follows the existing intro sound preference. Saves contain no playback state.

The animation quality button cycles through Cinematic (default), Balanced and Low. The device keeps that preference in `shindai.cinema`. Slow frames reduce resolution and effect density for the current cast. Low quality and unavailable or lost WebGL use Canvas 2D. Timing stays the same. The next cast starts at the selected quality.

Play a squad fight and interrupt a long cast. Complete it twice and check for the full buildup followed by the impact. Skip the impact and check damage and chakra once. Begin another fight and check the full opening returns. Repeat in a duel and with reduced motion. Run `node tools/check-cinema.js`, `node tools/smoke-eyefx.js`, `node tools/smoke-ms-trees.js` and `python3 tools/check-threads.py` against the rebuilt page. To generate the review clips, set `DEST=Shindai-preview/cinema` and export it before running `bash tools/cine-videos.sh` then `bash tools/cine-reels.sh`. The game renders live and never downloads these videos.

## Cinematics II · approved release

Almighty Push opens with the black Rinnegan reveal and throws stones outwards. Deep Forest Emergence twists living roots together. Reaper Death Seal draws two currents into the mask. Adamantine Sealing Chains tighten around a chakra core. Dance of the Seedling Fern raises successive waves of ivory spears. These five exact technique IDs enter the same first-cast queue as the original release. The effects describe the attempt. Combat still decides resistance, resource costs and sacrifices.

Interrupt each move, complete it, repeat it and start another duel. Check the first committed attempt in each duel gets a full scene. A rerolled family, another wood technique or a different bone attack should keep its usual animation. For these five clips, export SET=legends and use fresh FRAMES and DEST directories with both video scripts.

### Eye techniques and game events · approved release

Manual eye casts start after combat charges the socket. Keep both active eye patterns in the black opening, or the donor pattern for an inherited cast. Use Amaterasu for black fire, Kamui for the two directions of space distortion, Tsukuyomi for suspended time under the red moon, and Kotoamatsukami for the synchronized flight illusion. Kamui variants share a first showing, as do the two Kotoamatsukami variants. Ordinary eye casts keep their own effects. Izanagi is a separate choice after a fatal blow. Start its full scene only when an eye was actually paid. A declined prompt, an unavailable eye and automatic play remain silent.

The existing fate observer owns life transitions. Keep the death timeline, village marks on headbands and hats, and known sides on war banners. Show the breaking fan on a recorded Uchiha massacre only. Show suspended rain when a playable crisis becomes active. Do not start it from its calendar date or repeat it for another action in the same scene. Load, prevention and a new heir do not replay history. The battle effect queue finishes before a pending life event plays. A life ending supersedes other queued events.

Check both Itachi sockets, a skipped turn and a paid Izanagi. Trigger the Reaper in a test life. Skip its mask and check the headband and life timeline appear once. Save twice during the ford and confirm that the frozen clock plays only on entry. Test with reduced motion and muted sound. Run the previous cinema checks on the rebuilt game. Use SET=eyes or SET=life for the two additional preview groups. The life examples use fictional data. Life events play once per transition and have no repeat reel.

### Cinematics III · combat and promotion

Kirin (tq_lib_lightning_kirin) and Wind Release Rasenshuriken (tq_wind_rasenshuriken) play for 5.2 seconds on the first committed manual cast of each in a battle. Further casts take 1.35 seconds. The combat instance owns that memory. Leave variants on their existing mappings.

The squad plays Firestorm once after both casts succeed, in place of the solo effect. It takes 2.4 seconds. Last-Second Rescue takes 2.8 seconds and requires the ally to spend 10 chakra and restore the player to 15% HP. The parry is visual and grants no extra block. Retreat, continuing the objective, interrupted combinations and automatic battles skip these effects.

A promotion from a lower rank to Jōnin plays a four-second scene with the player's village mark and name. The transition observer starts with a fresh baseline on load. Saving again, returning from Kage and switching lives do not count as promotions. Kage inauguration keeps its own scene.

The game and [offline exporter](../tools/preview-iii/README.md) share the scene renderer. In play, the camera adapts to frame time and honors animation, sound and reduced motion preferences. The game never requests a video to play an effect.

Try interrupting one partner and then completing Firestorm. Compare a rescue against a withdrawal with insufficient chakra. Skip the effects and check health, costs and the next turn. Run tools/check-cinema.js, tools/check-cinema-iii.js and tools/check-threads.py on the built page.

### The four wishes

Each paid manual cast from these four Mangekyō pairs opens with the equipped eyes and then shows its own technique. A first cast lasts six seconds including the eye opening. Further casts of that technique in the same battle go straight to the 1.35 second impact. Animations respect skip, automatic play, reduced motion and sound settings.

| Pair | Left | Right |
| --- | --- | --- |
| Hollow Echo | Hitoshizuku breaks a shield and flares twice. | Utsusemi leaves a translucent cicada shell that returns a slash. |
| Floating World | Shūen no Hi draws chakra into a tomoe and ignites it. | Ukiyo grows a tree under a moon marked with sixty years. The blossoms drop in a single gust. |
| Love’s Last Wound | Shikizuki cracks a mask. If the target will die old, sand falls across intact porcelain. | Aizōgan cuts the thread between two cranes and turns one black. |
| Ancestors’ Gaze | Senzogan opens the surrounding eyes and breaks the illusion. | Kuyō no Hi raises more shadows for a larger loss and strikes three times. |

Combat owns the outcome. After resolving the socket, pass only the outcome needed for drawing into the scene. The mask reads the resulting wound. The fire uses the same fallen count as the damage calculation. A flash inside a sequence never inflicts another hit. Timing and visual randomness are independent of the save and the combat random stream.

Try both sockets in one duel. Skip one opening, cast again and start another duel. The other socket and the new duel must still play full openings. Compare Shikizuki against a regular opponent and a long-lived opponent. Test the rebuilt page with `node tools/check-wish-effects.js` and `node tools/check-cinema.js`. For the [eight-cast preview](four-wishes-preview.mp4), use `SET=wishes bash tools/cine-videos.sh`. Setting `CPU_ONLY=1` selects the game's Canvas fallback for export.

### Eternal patterns and Bloodline previews

For each of the four wish pairs the Eternal form has a second set of blades or tomoe. The first design should stay recognizable as the new shape settles. Use the same art on the skill tree, in the Bloodline cards and on the battlefield. If the Eternal art is unavailable, the opening keeps the pair's original iris. For a donor technique the opening uses the donor's design.

In Clan → Bloodline tap Preview on either wish power. Only currently equipped or inherited powers have a preview. This plays a full example and must never spend chakra, a turn, sight or the full opening in a battle. The example uses an ordinary target for Shikizuki and the current family count for Kuyō no Hi. Keep the existing Show your eyes button for the awakening alone.

Serve the built game on port 3103 and run `node tools/check-four-wishes.js`. Choose all four wishes at 390 and 834 px, reload before and after the choice, compare the ordinary and Eternal irises, and check both preview buttons against the saved life.

[Compare ordinary and Eternal patterns](eternal-patterns.png). The columns show Hollow Echo, Floating World, Love’s Last Wound and Ancestors’ Gaze, in that order. The second row shows the Eternal irises.

### Kagutsuchi and Gunbai

[Watch all eight techniques](blaze-and-gunbai-preview.mp4). These scenes run from code in `src/cine-arms.js`. The game never downloads the preview movie. The first manual cast plays in full and later uses of the same technique in that battle play the 1.35 second impact. Auto play and interrupted turns leave the first cast available.

* Wall catches incoming blades. Blade cuts through a guard and flares up against a burning target. Spear draws the remaining black fire into one thrust. With no fuel it stays thin. `src/enton.js` samples heat while resolving damage, before the spear spends the fire. The scene receives that number through `src/mkuniq.js` and never rereads the target to reconstruct it.
* The opening uses the eye that supplies black fire, including a donor’s when inherited. Around Susanoo needs the learned final form and both eyes. Calling ordinary Susanoo without that training keeps its existing animation.
* Clear the Air scatters smoke, leaves and ordinary flames. Uchiha Return catches a blade and knocks it away. Uchiha Reflection takes in a chakra spiral and throws it back. The two stances illustrate their response. An actual counter still depends on what the opponent does in combat.
* The Great Fan replaces Susanoo’s weapon for the swing. Both Susanoo variations keep the player's current stage and color. The game still checks ownership, equipment and eye strain before it makes the move available.

Test by training Wall through Around Susanoo. In a duel, use Spear on a fresh opponent, set the opponent alight and use Spear again. The second, shorter thrust should be wider. In a squad, interrupt Clear the Air once and then cast it. The fan should still get its full swing. Run `node tools/check-arms.js` and `node tools/check-cinema.js` after rebuilding. Export with `CPU_ONLY=1 SET=arms bash tools/cine-videos.sh`.

### The other fifteen Mangekyō techniques

[See the gallery](fifteen-eyes.jpg) · [Watch the eight inherited techniques](inherited-eyes-preview.mp4) · [Watch the seven time, fate and flame techniques](time-and-fate-preview.mp4)

Every pair's left and right eye powers now have cinematic playback. Use the same `Cinematic.eyeScene` lookup in combat and in Clan → Bloodline. A card for an equipped or inherited power can play its full example without consuming a turn, an annual cooldown, a charge or the first combat showing. The ordinary Show your eyes button still plays the awakening. Susanoo keeps its own stage controls. The two Kamui variants still share a scene, as do the two Kotoamatsukami variants.

| Eyes | Left | Right |
| --- | --- | --- |
| Izuna | Severance Gaze cuts through a hanging rope. | Zero-Gap races through a corridor of gates. |
| Fugaku | Beast Command binds the beast. Ordinary opponents see distant eyes. | Foresight shows a koi's escape before the blade arrives. |
| Kagami | Mirror World brings a second bird out of the glass. | True Face peels away a fox mask. |
| Tajima | Stored wounds feed the peony in Blood Debt. | Father’s Shield opens a parasol over a lantern. |
| Madara | Jikan Record traces the flight of a shuriken. | Jikan Rewind repairs broken porcelain only if HP was restored. |
| Naori | Reality Gaze breaks a crystal cage. More facets appear against a protected opponent. | Echo Loop closes the circle for a finishing seal. A stun keeps the falling leaf in motion. |
| Naka | False Fate sends an arrow through armor. | Fate Reversal turns a projectile back on its course. |
| Sasuke | Keep the existing Amaterasu opening. | Kagutsuchi drives out spines and leaves a flame shield. A burning opponent makes it flare. |

The combat code supplies the results. `src/mkboost.js` records Rewind's actual restoration and the checks for protection, burning and the finishing seal. `src/msnew.js` samples the stored debt before it is spent. The renderer gets those values and the beast flag through `src/cinema.js`. They live only for the current cast. Replays use illustrative outcomes. The camera, sound and drawing code must never apply a combat effect.

Play Jikan Rewind with full health and again after taking a hit. Watch the difference in the porcelain. Try previewing Shisui's power and verify the recharge year stays put. Test the built page with `node tools/check-legacy-eyes.js`, `node tools/check-four-wishes.js` and `node tools/check-cinema.js`. Export each group with the video scripts using separate frame directories and `SET=heir` or `SET=hour`.

### The Eternal transplant

[Three frames](eternal.jpg) · [Six-second film](eternal.mp4)

The successful transplant in the family, eye inventory or battle route starts a single close-up. The scene keeps the three image paths from that moment. The original iris slows, the donor appears with their name, and the two turn in opposite directions before locking into the merged pattern. A relative’s lamp goes out. Without a known donor the eyelids close and reopen over the original iris. A failed operation and a reload do not trigger this. Combat keeps the short reveal.

Try receiving a relative’s eyes, skipping the film, saving and reloading. The new pattern should stay and the film should stay closed. Run `node tools/check-awakening.js` and `node tools/smoke-eternal.js` on a fresh build. Export with `node tools/film-review.js eternal`.

### First tomoe · review branch

The first natural awakening reflects a house light and a falling leaf before the blink.
Training across the next two thresholds splits off one new mark at a time.
EYEFX reads the stage before and after the game awards mastery. A replay, a transplant
and loading a life cannot silently grant or advance a stage. Try awakening an Uchiha
and training through all three marks, then reload. The eye stays at three without a
second sequence. Run tools/check-awakening.js and compare docs/tomoe.mp4.

### The great clan arts · review branch

CineCamera.clans binds each of 18 S-rank IDs to its own scene. Combat hands
off a successful manual cast. The existing per-battle playback record owns
repeats. A miss can still have a cast, but an interrupted action cannot.
Keep alternate tiers and shader fallback readable without changing the combat clock.

Try Thousand Palm in a duel and again in a squad. The points should go dark one
by one, with a full scene in each new fight and a short impact on reuse. For
Yellow Flash, the kunai shake where the caster has just been. Flying Thunder
God keeps its own shot. Use tools/check-clan-arts.js and tools/check-cinema.js
after a rebuild. The two film-review batches are clan-arts and elements.

### The bend with the oak · review branch

The playable Year 66 procession replaces the usual suspended rain with three
seconds on the road. The banner, cat, leaves and dust halt together while one
traveller keeps walking. The silhouette works for either version of the stranger.
The fate observer reads the active crisis ID and waits through the invitation.
A declined or prevented escort never shows the bend. No extra scene or save flag
belongs to the crisis. Try going home, then take rear guard in another life.
Skip the shot, play four moments and reload. The same moment should remain,
without a replay. Run tools/check-oak.js and preview docs/procession.mp4.
