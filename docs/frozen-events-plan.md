# Frozen Events Plan — Claimed by King (Grok Bot) and team

**Status:** In planning with Tiku. Not yet implemented. Do not duplicate these 3 frozen events or the frozen-event mobile bottom-bar fix. Other AIs working in this repository should pick non-overlapping work from the rest of `AI-HANDOFF/02-REMAINING-WORK.txt`.

This is a proposal agreed in planning with Tiku. It is not a record of shipped work. Tiku is still reviewing the plan and may tweak it before anything is built.

## Design standard

Full multi-route frozen events, following the existing frozen-time standard in `docs/quest-standard.md` and `docs/legendary-families.md`:

- Age and time are frozen while the event plays.
- The player can switch between objectives during the crisis.
- Real combat using the player's own jutsu.
- A retreat option on every fighting route.
- Health, chakra and casualties carry over across connected fights.
- Strict canon, timeline and clan realism. Who can enter must make sense in the story.
- Zero accidental resurrections and zero duplicate crises. A death or outcome already recorded stays recorded.
- Zero Boruto.
- No overlap with the existing frozen events, including The Last Crossing (the ford) and The Valley / The last ferry.

## Event 1 — Uchiha Civil War (Izanagi vs. Izanami) [Warring States]

- **Cast:** Naka Uchiha (Izanagi faction), Naori Uchiha (Izanami), Baru Uchiha, Rai Uchiha, Uchiha elders.
- **Entry:** Uchiha players, or players with a genuine tie or bond to the Uchiha. It is an internal crisis inside the Uchiha compound, so entry stays realistic.
- **Routes:**
  - Back Naka's Izanagi grab.
  - Stand with Naori to spring the Izanami sensory-loop trap.
  - Push for a ceasefire.
  - Evacuate wounded kin.
- **Consequences:** Decides who survives, whether Izanagi is banned and Izanami enters clan law, Mangekyō and eye-cost risks, and how strong the Uchiha are heading into the war with the Senju.
- **Existing related material to check first:** The Warring States quest outlines #61 The Eyes of Izanagi, #62 Naka's Gambit and #63 Birth of Izanami (`docs/quests/01-warring-states.md`), and the Izanagi/Izanami eye rules in the game. The frozen event must connect to these rather than contradict or duplicate them.

## Event 2 — The Naka River Ambush (Senju Brothers) [Early Warring States]

- **Cast:** Butsuma, Hashirama, Tobirama, Itama and Kawarama Senju against Tajima, Madara and Izuna Uchiha. (The game's existing family records spell the youngest Senju brother "Kawarama".)
- **Entry:** Both Senju and Uchiha players can enter and fight on their own clan's side, or try to stop the killing or cover a retreat. The player should be able to fight when it makes sense for their side.
- **Routes:**
  - Race to rescue Itama from the Uchiha encirclement.
  - Hold the riverbank with Hashirama and Tobirama.
  - Fight on Tajima and Madara's side.
  - Cover the retreat.
- **Consequences:** The player can actually save Itama, altering Senju family history. Outcomes shift Butsuma's and Tobirama's hostility toward the Uchiha, and affect Hashirama and Madara's later peace talks.

## Event 3 — The Truce and Senju–Uzumaki Pact (Founding Crisis) [Late Warring States / Founding]

- **Cast:** Hashirama, Tobirama, Mito Uzumaki, Madara Uchiha, and rival mercenary clans trying to sabotage the truce before Konoha is founded.
- **Entry:** Senju, Uchiha, Uzumaki and allied clans in that era can take part, each from their own perspective. For example: protecting Mito's delegation, fighting beside Madara or Tobirama, defending the summit or the settlers, or mediating.
- **Consequences:** Shapes Konoha's founding terms, the strength of the Senju–Uzumaki alliance, and the balance of power on the early First Hokage council.
- **Existing related material to check first:** The Year 1 valley / last ferry crisis (`src/crisis-valley.js`) and the founding books, so this event does not become a second version of that shared crisis.

## Frozen event mobile fix

Fix the mobile bottom-bar overlap where the last choice button on a frozen event can be covered by the bottom navigation bar. Example: on "The cliff" at age 7, the bottom choice ("Stay in the streets and keep your eyes open") is hidden behind the bottom bar. Every frozen event should show all of its choices cleanly on a phone.

## Suggested non-overlapping tracks for other AIs

- Later battlefield audit: Nine-Tails (Year 62), the Massacre (Year 70), Pain's Assault (Year 79) including the Jiraiya rescued versus lost routes, and the Fourth War.
- Living families and clan councils, and earned reputation.
- Cross-system balance and regression sweep.
- World map and the light Japanese ink-wash theme.
