# Quests and the public release

- [ ] Ship a playable quest system before the public release of Shindai.
- [ ] Connect childhood, Academy, Genin missions, and the Chūnin Exam with quests available to ordinary characters across clans and supported eras. Use era-appropriate equivalents where a village academy does not exist.
- [ ] Add optional jobs and rank milestones, a quest board for available work, and a journal showing the next objective and past outcomes.
- [ ] Save progress, deadlines, choices, and rewards across reloads. Award each completion reward once. Keep useful consequences after failure or refusal.

## Example quest — Deliver the clinic supplies

1. As a Genin, accept the job from the village quest board. The journal names the clinic, records the delivery deadline, and shows the reward.
2. On the way, a flooded crossing forces a choice. Take a longer route, ask a classmate to help, or use a suitable learned jutsu.
3. Speak to the medic at the clinic to finish. A successful delivery gives XP, ryō, and 2 Quest Credits. If a classmate helped, your friendship improves. If you miss the deadline, the clinic assigns the delivery to another squad and the journal records the result.

## Proposed Quest Credits

Quest Credits are earned in-game from completed quests. They are separate from ryō, which remains the money reward, and XP, which advances your level. Credits can be exchanged for things like an extra training session or access to a specialized mentor. The example reward is a starting point for balancing. Retrying or reloading a completed quest cannot award credits twice.

## Later story quests

After the shared quest system works, add rarer branches such as The Elder Who Voted No and Tobirama’s Unfinished Scroll.

## Quest variety and the main story

- [ ] Ship a substantial quest library across ranks and eras: **100 core quests per timeline, including 50 character quests**, alongside repeatable jobs, standalone side quests, and clan/world arcs. On top of those, each major character questline expands into **5 to 10 sub-quests**, bringing the library to **about 500 quests per timeline**.
- [ ] Let players take optional quests alongside the main story. Some quests offer extra scenes or change later story events. Keep quest progress, relationships, and outcomes in the journal.

Start with varied requests from civilians, classmates, mentors, clan elders, and village officials. Hokage assignments can range from delivering a sealed message to mediating a dispute. A trusted player can request an audience and bring evidence or recommend a course of action. The village leader, available assignments, and encounters follow the current era and save history.

## Shisui and Itachi questline

This is a deep questline that spans about 10 connected sub-quests.


- **Earn their trust.** Take missions with Shisui and Itachi when the timeline allows. Shared missions and keeping promises unlock a voluntary sworn-brother bond with Shisui.
- **Bring Itachi into the decision.** When Shisui is in danger, tell Itachi what you know, seek a private audience with the Hokage, or help Shisui arrange a safe exit. Earlier relationships affect who believes you and offers help.
- **Save Shisui.** If the rescue succeeds, he stays alive and remains a character in the save. Later quests reflect who helped him and what they know.
- **Receive a final gift.** If Shisui dies, he can entrust an eye to a sworn brother. Use the existing eye inventory and transplant rules. Respect which eyes Shisui still has and who already holds them, and award the gift only once. Itachi gets his own reaction and remembers the outcome.

## Sannin questline (example of many character questlines)

The Shisui and Itachi arc is one example of many multi-part character questlines planned across every timeline (targeting **50 character quests per timeline**, each expanding into 5 to 10 sub-quests). Another flagship arc is the **Sannin questline** (Jiraiya, Tsunade, and Orochimaru), which spans 5 to 10 connected sub-quests:

- **Grow up or serve alongside them.** Meet Jiraiya, Tsunade, and Orochimaru through shared Academy cohorts, clan ties, or early war missions when the timeline allows.
- **Second Shinobi War turning points.** Fight beside them on the Rain front (including Hanzō's ambush and the naming of the Sannin), or take sides as casualties mount and their philosophies split.
- **Diverging loyalties.** Help Tsunade through her grief, investigate Orochimaru's forbidden experiments, report him to Hiruzen, try to pull him back, or secretly aid his research. Each outcome saves permanently and reshapes later mentors, summons, village standing, and follow-up quests.

## Events, quests, and follow-ups

- **Events** happen as life progresses, commonly when you age up. Some are available from the start. Others become possible after a quest outcome changes a relationship or the world.
- **Quests** stay in the Quest Journal. Show available and locked quests with actionable prerequisites where appropriate, such as meeting a character or finishing an earlier quest. Keep story twists and hidden rewards out of the checklist.
- **Pop-ups** are how important moments ask for your attention. They can show an age-up event, a quest invitation, or a decision inside a quest.

Give story quests multiple meaningful choices. A decision can change the next objective, who helps, which reward is possible, and how the quest ends. Save those choices so they can unlock follow-up quests and new age-up events years later. A follow-up should check the actual outcome and world state.

For Shisui's questline, saving him could unlock *A Place to Return To*, where he asks for help deciding whether to return to the village. If he dies and leaves you an eye, a different follow-up could have Itachi ask what Shisui wanted you to do with it. An age-up event can later show how the clan reacts to your decision.

Abilities can also unlock in the middle of an active quest. For example, an eligible Uchiha training with Shisui is ambushed by ANBU or Root. Killing their first enemy can awaken the Sharingan mid-scene: it feels like thousands of small animals crawling behind your eyes, then everything turns sharp and red. The awakening changes the rest of that quest. It adds new choices, Shisui and the attackers react, and the fight can turn or open an escape, capture, or mercy branch. The journal records the trigger and witnesses, and later sub-quests follow from it. Bloodline eligibility still applies, and the same awakening is never awarded twice. See *Mid-quest awakenings and unlocks* in `docs/quests.md`.

## Complete Timeline Blueprints & Real Character Portrait Cards

The full 7-timeline quest catalog (700 core quests + 5–10 sub-quest character arcs) and the mobile-first Quest Board / Quest Journal real-portrait card specification (dark, high-contrast, glowing-aura close-ups such as Tobirama's portrait on a Tobirama mission) are documented in:

- [Quest Selection UI & Real Portrait System](quests/PORTRAITS-AND-UI.md)
- [`docs/quests/CHARACTER-ARCS-AND-AWAKENINGS.md`](quests/CHARACTER-ARCS-AND-AWAKENINGS.md) — 8 flagship character questlines (80 connected sub-quests, 5+ decisions each, including the Shisui training ANBU ambush Sharingan awakening) + 18 dynamic mid-quest awakenings (`AWK-01..18`).
- [`docs/quests/QUEST-ENGINE-SPEC.md`](quests/QUEST-ENGINE-SPEC.md) — Technical module/build plan, `S.quests` & `S.qCredits` save schema, `src/worldmap.js` scroll markers, portrait resolver, Quest Credits economy, and 10-suite Playwright smoke spec.
- [`docs/quests/WORLD-MAP-AND-LANDMARKS.md`](quests/WORLD-MAP-AND-LANDMARKS.md) — All 21 `WR` regions, 32 era-evolving landmarks across all 7 timelines, travel energy & scroll-marker rules, and 58 repeatable & era-adaptive quest-board jobs.
- [`docs/quests/PINNACLE-TECHNIQUE-QUESTS.md`](quests/PINNACLE-TECHNIQUE-QUESTS.md) — 33 Pinnacle Technique Trial Quests (PTQ-01..33): every peak-of-the-peak technique (Flying Thunder God, Edo Tensei, Reaper Death Seal, Perfect Susanoo, Kamui, Kotoamatsukami, True Several Thousand Hands, Sage Modes, Eight Gates, Tailed Beast Bomb, Rasenshuriken, Kirin, legendary swords, Hundred Puppets, C0) unlocked only through its own high-stakes trial quest.
- [01 — Warring States (`ws`)](quests/01-warring-states.md)
- [02 — Founding of Konoha (`found`)](quests/02-founding.md)
- [03 — First Shinobi World War (`ww1`)](quests/03-first-war.md)
- [04 — Second Shinobi World War (`ww2`)](quests/04-second-war.md)
- [05 — Third Shinobi World War (`war3`)](quests/05-third-war.md)
- [06 — Uchiha Massacre Era (`mass`)](quests/06-uchiha-massacre.md)
- [07 — Naruto Era (`naruto`)](quests/07-naruto-era.md)
