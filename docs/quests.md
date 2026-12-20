# Warring States quest design

Quests are a release requirement for Shindai. Design 100 core quests per timeline, expanded by 5 to 10 sub-quests per major character questline to roughly 500 quests per timeline (see Timeline size and rollout). This plan outlines the first 50 core Warring States quests, including alternate follow-ups. Each outline names five consequential decisions. Major turning points can use up to ten. Quests can award quest credits, XP, standing, allies, training access, buffs, techniques, and awakenings. Credits are a separate in-game reward pool. Prices and balance are open.

## Master Quest Blueprint Index (700 Core Quests Across All 7 Timelines)

Every playable start timeline in Shindai now has a complete, implementation-ready **100-quest master blueprint** plus **5–10 connected sub-quests per major character arc** (scaling to ~500 quests per timeline) and **real character portrait cards** on the Quest Board & Quest Journal (for example, Tobirama's portrait on a Tobirama mission, Shisui's portrait on a Shisui mission, Tsunade's portrait on a Tsunade mission) in the locked-in **dark, high-contrast, glowing-aura** portrait style.

- **UI, Data Schema & Portrait Manifest:** [Quest Selection UI & Real Portrait System](quests/PORTRAITS-AND-UI.md)
- [`docs/quests/CHARACTER-ARCS-AND-AWAKENINGS.md`](quests/CHARACTER-ARCS-AND-AWAKENINGS.md) — 8 flagship character questlines (80 connected sub-quests, 5+ decisions each, including the Shisui training ANBU ambush Sharingan awakening) + 18 dynamic mid-quest awakenings (`AWK-01..18`).
- [`docs/quests/QUEST-ENGINE-SPEC.md`](quests/QUEST-ENGINE-SPEC.md) — Technical module/build plan, `S.quests` & `S.qCredits` save schema, `src/worldmap.js` scroll markers, portrait resolver, Quest Credits economy, and 10-suite Playwright smoke spec.
- [`docs/quests/WORLD-MAP-AND-LANDMARKS.md`](quests/WORLD-MAP-AND-LANDMARKS.md) — All 21 `WR` regions, 32 era-evolving landmarks across all 7 timelines, travel energy & scroll-marker rules, and 58 repeatable & era-adaptive quest-board jobs.
- [`docs/quests/PINNACLE-TECHNIQUE-QUESTS.md`](quests/PINNACLE-TECHNIQUE-QUESTS.md) — 33 Pinnacle Technique Trial Quests (PTQ-01..33): every peak-of-the-peak technique (Flying Thunder God, Edo Tensei, Reaper Death Seal, Perfect Susanoo, Kamui, Kotoamatsukami, True Several Thousand Hands, Sage Modes, Eight Gates, Tailed Beast Bomb, Rasenshuriken, Kirin, legendary swords, Hundred Puppets, C0) unlocked only through its own high-stakes trial quest.
- **Timeline 01 — Warring States (`ws`, KY -30..0):** [100-Quest Blueprint](quests/01-warring-states.md)
- **Timeline 02 — Founding of Konoha (`found`, KY 0..16):** [100-Quest Blueprint](quests/02-founding.md)
- **Timeline 03 — First Shinobi World War (`ww1`, KY 16..35):** [100-Quest Blueprint](quests/03-first-war.md)
- **Timeline 04 — Second Shinobi World War (`ww2`, KY 24..51):** [100-Quest Blueprint](quests/04-second-war.md)
- **Timeline 05 — Third Shinobi World War (`war3`, KY 52..62):** [100-Quest Blueprint](quests/05-third-war.md)
- **Timeline 06 — Uchiha Massacre Era (`mass`, KY 58..73):** [100-Quest Blueprint](quests/06-uchiha-massacre.md) *(includes Shisui's 10-part arc & live mid-quest Sharingan awakening during the Root/ANBU training ambush)*
- **Timeline 07 — Naruto Era (`naruto`, KY 62..80+):** [100-Quest Blueprint](quests/07-naruto-era.md)

---

## Journal, events, and follow-ups

A quest begins through the journal, a person, or a marked location. An event occurs through ordinary aging or a change in the world. A pop-up is how the game presents an important moment. A quest can schedule a later event or become available after one. Each story beat has a single owner so the old age-up event cannot replay a scene already handled by a quest.

Nearly every quest has a follow-up. Wins, losses, withdrawal, injury, capture, broken promises, voluntary abandonment, and deaths can each lead somewhere. Some follow-ups are immediate, others wait for recovery, an appropriate year, or a relationship milestone. Several outcomes can lead to the same quest with different opening scenes and options. A terminal ending is reserved for a deliberate conclusion. Completing a quest grants its reward once. A quest with a failed objective still records what happened.

The journal shows available and active quests, known locked quests with actionable requirements, follow-ups, and resolved outcomes. Unknown twists stay hidden. Check era, age, prior outcomes, location, rank, relationship, character availability, and timing before offering or resuming a scene. Store character IDs, clan and family ties, shared classes, meetings, promises, witnesses, mentorships, injuries, captor, and death as applicable. A prisoner cannot appear on patrol for their captor to fight. A dead character can appear in a memory or through a letter they left. If a necessary actor becomes unavailable, use a supported alternative scene or route to aftermath. Never invent a living encounter from an old quest flag.

Example for a later era. Meeting Minato as a classmate gives a familiar introduction. Friendship can trigger a direct invitation. A broken promise can require reconciliation. These are three distinct states. A quest fighter or teacher should come from the current save when the character exists there.

## Map and travel

Keep the existing map and territory controls. Tap a tile to see the name, ownership, access, travel cost, conditions, and relevant quests. Travel moves the character to that tile without claiming it. Preview any energy cost before confirming. Arrival can reveal a scene, conversation, minigame, or local objective. Travel and quest markers refresh on time changes and after any quest outcome. Mark discovered landmarks and compounds independently of quests. Use a gold scroll for ready objectives and a gray scroll for known locked objectives. Keep the clue and journal instructions synchronized. Show quests in the journal even when their landmark is out of the current view.

Naka River Crossing is the proposed in-game name for the river landmark. The source scene is a childhood riverside meeting. The exact river name is unverified. In this game the crossing can change from a childhood landmark to a meeting place, a contested route, or a memorial. Other early hotspots include clan compounds, a market, woodland trails, a neutral hall, and a field infirmary. Basic exploration, escort work, supply disputes, and ordinary family life should be playable with any clan.

## Family, setbacks, abilities, and awakenings

Build family quests from the save's parents, siblings, guardians, children, and other established relatives. Remember who raised, trained, sheltered, or betrayed the player. A loss can open grief, investigation, reconciliation, protection, succession, or a memorial. A quest duel can end in mercy, refusal, defeat, or a deliberate lethal choice against a relative where the story supports it. A lethal choice must persist in the family tree, carry relationship and clan consequences, and can open a reckoning or exile quest.

For eligible bloodlines, a major emotional turning point can open an awakening trial. Grief, a sacrifice, saving a loved one at great cost, or causing a relative's death can qualify in stories designed for that bloodline. Require the established lineage, prior form and prerequisites, and a meaningful relationship or story context. A death or battle loss alone does not award a form. Prevent repeat rewards from the same person or story beat. Do not lock the entire ability tree behind one route. Make the journal record what unlocked the trial. A completed trial can award a permanent awakening and open its skill-tree branch. Training may award a learned technique, a permanent passive, or a temporary buff. Show the difference in the reward preview and resolve all eligibility checks from the same data used by the game.

### Mid-quest awakenings and unlocks

Abilities are not only end-of-quest rewards. A technique, passive, or bloodline awakening can unlock in the middle of an active quest when a scene meets its trigger. The same eligibility rules apply: established lineage, prior form and prerequisites, a meaningful story context, and no duplicate reward from the same person or story beat.

Example. The player, an eligible Uchiha who has not yet awakened, is training with Shisui Uchiha when an ANBU or Root squad ambushes them. If the player kills their first enemy in the fight, the Sharingan can awaken mid-scene. The pop-up describes it vividly: it feels like thousands of small animals crawling behind your eyes, then your vision snaps into sharp red clarity and the attackers' movements slow down.

A mid-quest awakening changes how the rest of that same quest plays out:

- **New choices immediately.** The scene unlocks combat and dialogue options that need the new ability, such as reading an attacker's feint or seeing through a genjutsu.
- **Live reactions.** Companions and attackers respond in the scene. Shisui can shield you, warn you to hide your eyes, or press the advantage. The squad can retreat, call for backup, or target you.
- **Changed outcome branches.** The awakening can turn a losing fight, or open a new escape, capture, or mercy branch.
- **Saved record.** The save and journal store the trigger, the scene, the quest, and the witnesses. Witnesses matter later, for example whether Root now knows about your eyes.
- **Tailored follow-ups.** The awakening can unlock follow-up sub-quests later, such as training the new eyes with Shisui or dealing with what the surviving witnesses report.

If the trigger is missed or the player is ineligible, the quest continues on its normal branches. An awakening already earned elsewhere is never awarded twice.

## Quest catalog

Numbers are design references. A follow-up also checks its own prerequisites. Routes that converge use the stored choices to change dialogue, available options, and consequences.

| # | Quest | Chain | Decisions in order | Follow-up or payoff |
|---|---|---|---|---|
| 01 | Beyond the Boundary | Main | Pick a route, choose a companion, follow tracks or a rumor, help a traveler or stay hidden, report or conceal the discovery. | First assignment 02 or a local lead 31 or 32. |
| 02 | First Assignment | Main | Choose an escort or scout job, pick a teammate, plan supplies, respond to a setback, write the report. | Conflict 03, recovery 46, or captivity 47. |
| 03 | The Valley Divided | Main | Choose a witness, investigate one claim, take sides or mediate, set protection terms, share evidence or seal it. | Peace talks 04 with terms and allies carried forward. |
| 04 | A Table for Rivals | Main | Invite delegations, decide neutral ground, handle a hostile arrival, offer a concession, sign or walk away. | Founding 05 or an independent charter via 50. |
| 05 | A Place to Come Home To | Main | Choose a settlement site, propose government, assign resources, recognize joining clans, accept leadership or decline. | Settlement aftermath 50 and unlocked travel services. |
| 06 | The Missing Patrol | Tobirama | Choose a lead, accept a partner, decide how to approach survivors, recover testimony, disclose or withhold a lapse. | 07 or 46 depending on the patrol's outcome. |
| 07 | Duty at Home | Tobirama | Accept private training or public oversight, share a family concern, prioritize duty or a relative, challenge an order, debrief honestly or conceal it. | 08 or 41. His dialogue recognizes established family ties. |
| 08 | The River Watch | Tobirama | Pick a lookout, choose what to track, interpret an uncertain report, warn a rival or your clan, submit your evidence. | 09 or 04. |
| 09 | One Seat at the Table | Tobirama | Request his support, present a witness, take responsibility for an error, endorse one safeguard, choose who attends. | 10 or 50. |
| 10 | A Technique in Trust | Tobirama | Ask for instruction, agree to limits, choose a training specialty, respond to a failed practice attempt, decide where to use the lesson. | Earn a technique or training lead, then 49. |
| 11 | The Rival at the Ford | Izuna | Reveal or hide your clan, accept or refuse a duel, help a bystander, offer a truce, tell someone who you met. | 12 or 38. |
| 12 | A Debt Between Enemies | Izuna | Accept his request, negotiate terms, choose a companion, keep or break a promise, decide who witnesses the outcome. | 13 if he trusts you, otherwise 15 when its trigger occurs. |
| 13 | Before the Banners Rise | Izuna | Choose who to tell, ask a healer or arrange refuge, identify a trusted messenger, arrange a withdrawal plan, warn Izuna or wait. | 14 with preparation carried forward, or 15 if too late. |
| 14 | The Day Izuna Falls | Izuna | Place the healer, choose who warns Izuna, involve Madara or keep confidence, choose whom to support after a setback, urge withdrawal or stay with Izuna, choose a ceasefire or the prepared route, decide who learns what happened. | 16 if he survives, 15 if he dies, 47 if he is captured and a rescue is still possible. |
| 15 | What Madara Was Told | Izuna | Meet Madara or send a witness, acknowledge your role, reveal or withhold evidence, agree to a memorial or refuse, choose whether to seek reconciliation. | 28, 44, or a changed rivalry. |
| 16 | Izuna's Recovery | Izuna | Choose a place to recover, protect or reveal his location, let him decide whom to see, invite or avoid Madara, seek his help or let him rest. | 28 or 36. A living Izuna can change settlement terms. |
| 17 | An Offer in Good Faith | Mito | Pick an escort, meet both delegations, investigate conflicting accounts, propose terms, volunteer to guarantee the agreement. | 18 or 34. |
| 18 | The Crossing Agreement | Mito | Choose who accesses the route, set conditions, recognize common travelers, respond to a breach, revise or withdraw support. | 19 or 39. |
| 19 | The Seal Archive | Mito | Accept a duty, choose what to study, consult a mentor, report a troubling record, share credit or claim it. | 20 or 43. |
| 20 | A Promise Holds | Mito | Choose a practice partner, agree to oversight, decide how to handle a mistake, reassure or dismiss a witness, commit to a specialty. | 21 with a specialty or 49 for remedial training. |
| 21 | Mito's Final Trial | Mito | Select a sealing objective, request assistance, make a tradeoff under pressure, decide whose feedback to accept, share or reserve the technique. | Sealing unlock and mastery quest 49, or a practice retry after recovery. |
| 22 | The River Between Us | Hashirama and Madara | Approach or observe, join the stone-skipping challenge, disclose identity or stay anonymous, choose whom to warn about a patrol, answer the patrol, decide whether to meet again, decide whom to tell at home. | 23 for trust or 27 if the meeting is reported. |
| 23 | A Promise at the Crossing | Hashirama and Madara | Keep or change your promise about company, tell one boy what happened, choose how to calm a quarrel, respond to family pressure, leave or commit to another meeting. | 24 when the clans clash, with trust and broken promises carried forward. |
| 24 | The Day We Meet as Enemies | Hashirama and Madara | Answer a private approach, challenge an old friend or protect your squad, respond to a setback, offer a withdrawal or press on, account for your conduct. | 25, 29, 46, or 47. |
| 25 | Terms of Peace | Hashirama | Visit neutral ground, set an agenda, open with a past promise, mediate between claimants, endorse talks or hold back. | 04, 26, or 50. |
| 26 | What Strength Can Protect | Hashirama | Request instruction, choose a partner, decide who to protect in a trial, respond to failure, accept a future obligation. | A defensive technique and 49. If trust is low, complete 25 or a repair scene first. |
| 27 | The Elder's Questions | Madara | Disclose the meeting, protect someone's confidence, ask a witness to speak, admit uncertainty, take or refuse responsibility. | Rejoin 24 or pursue a separate meeting in 28. |
| 28 | What Your Word Is Worth | Madara | Request a hearing, offer restitution or defend your action, bring a witness, propose a clan guarantee, commit or walk away. | 29 if trust is earned, 04 or 50 if talks proceed. |
| 29 | A Duel for an Answer | Madara | Set duel terms, decide what you want to prove, adapt after a setback, honor or break the agreed ending, request training or leave. | Fire training with eligibility and 49, or 38 and 46 as appropriate. |
| 30 | The Hagoromo Oath | Hagoromo | Rally a household, resolve an elder disagreement, choose negotiation, refuge, defense, or explicitly refuse to fight, choose what to preserve or whom to help, decide whether to remain independent or join an alliance. | 50 records an intact clan, a surviving displaced community, or a clan lost with individual survivors. Favor with the founders can support a charter but never guarantees one. |
| 31 | Tracks Beyond the Pines | Open world | Choose tracks to follow, pick a companion, attempt a tracking minigame, decide whether to continue as conditions change, report the finding. | 32 or 33. |
| 32 | A Traveler Past Sunset | Open world | Hear both sides, choose escort terms, pick a route, shelter or separate the group, decide how to repay help. | 34 or 36. |
| 33 | The Weight of Grain | Open world | Audit stores, interview households, prioritize distribution, confront a discrepancy, decide who gets a say next time. | 36 or 39. |
| 34 | A Market Without Flags | Open world | Choose a stall to help, hear a dispute, protect a trader or property, pick an arbitrator, negotiate terms. | 18 or 39. |
| 35 | The Silent Compound | Open world | Approach openly or ask for help, read a sign of departure, search or wait, help survivors decide where to go, record their claim. | 36 or 42. A Hagoromo player can unlock 30 if their clan is threatened. |
| 36 | Road to Refuge | Open world | Choose a guide, choose who travels first, decide what to carry, respond to a closed route, select temporary or lasting shelter. | 50 or 42. A Hagoromo player can use the route in 30. |
| 37 | Letters on the Ridge | Open world | Accept delivery terms, choose route, decide whether to read a damaged letter, trust a second courier, explain a delay. | 08 or 40. |
| 38 | An Old Rival's Challenge | Open world | Accept or decline, set terms, decide whether to invite a witness, respond to defeat or victory, offer respect or demand a rematch. | 41, 46, or a later rivalry scene in 49. |
| 39 | The Toll at Reed Bridge | Open world | Determine the basis of the toll, interview travelers, negotiate passage, select a fair observer, decide how to handle future breaches. | 18 or 04. |
| 40 | The Message That Never Came | Open world | Check routes, speak to a relative, compare dates, decide whether to share a rumor, choose rescue or inquiry. | 42, 44, or 47. |
| 41 | What We Inherit | Family | Choose a relative to approach, hear their account, request training or reconciliation, decide whether to share a family secret, keep or return an heirloom. | 43, 45, 48, or a family-granted passive and 49. |
| 42 | A Place at Our Fire | Family | Invite an established relative or survivor, decide what the household can give, resolve a disagreement, recognize a new responsibility, choose where to settle. | 36 or 50. |
| 43 | A Lesson Left Unfinished | Family | Find a mentor's notes, ask for a partner, decide whether to test the lesson, face a mistake, keep or pass on the legacy. | 49 or 45 if there is a relevant loss. |
| 44 | Names We Keep | Family | Choose a memorial place, invite or exclude estranged kin, hear a witness, decide what to record, honor a promise or let it go. | 45, 48, or 50. |
| 45 | The Moment Everything Changed | Family | Face the turning point, lean on a trusted person or seek solitude, choose how to respond, accept or delay training, decide how to use your new awareness. | Eligible awakening trial and skill branch, with 49 for mastery or 44 for support. |
| 46 | After the Defeat | Aftermath | Accept treatment, account for what was lost, credit or blame companions, decide whether to rebuild trust, take a rematch or ask for another duty. | 38, 41, or a revised objective from the quest that triggered it. |
| 47 | Someone Behind the Gates | Aftermath | Confirm prisoner identity, find who can speak for them, propose exchange or release, answer a refusal, decide how to shelter the freed person. | 16, 36, 44, or 46 by outcome. If the player was captured, use a prisoner-side scene with choices appropriate to their situation. |
| 48 | A House Divided | Family | Hear the family dispute, choose an ally, propose arbitration or a duel, decide how far to go if the duel occurs, account for the consequences to the household. | 41 after reconciliation, 44 after loss, or 45 where awakening rules apply. Lethal outcomes persist and may lead to exile. |
| 49 | How You Use What You Learned | Training | Select a technique, passive, buff, or awakening to practice, ask for a mentor or partner, choose a test, change course after a mistake, commit to a mastery branch. | A later field test linked to the original mentor, 46 on a major setback, or an epilogue for a completed mastery path. |
| 50 | The Names on the Charter | Aftermath | Declare whom you represent, account for the displaced, recognize old promises, choose the community's tie to the alliance, decide how to record its future. | A new community status, journal epilogue, and future family or settlement events 41 or 42 when eligible. |

## Playable order and acceptance checks

Build travel and the journal alongside quests 01, 02, 22, 23, and 27. Then connect their conflict and aftermath routes. The Hagoromo chain starts outside the main story through 35 and can intersect with peace talks and the charter. Deploy code and quest batches separately when implementation begins.

- A new life of any clan can find and reach the childhood exploration quest.
- The same crossing offers different content before the first meeting, after the promise, and after the clan conflict.
- A locked follow-up explains its missing requirement and unlocks only once.
- A combat loss enters aftermath and preserves the exact result. Victory and withdrawal do the same.
- Saving Izuna updates his availability, changes Madara's subsequent scenes, and survives reload.
- A death or capture invalidates contradictory scenes already in the journal. Quest dialogue names the actual family member or explains their absence.
- Hagoromo can remain independent, survive in refuge, or join an alliance. The result carries forward into maps, family records, and future quests.
- Each awakening, passive, temporary buff, and technique has explicit eligibility and one-time rewards. Loading an older save restores only events supported by its saved history.

## Susanoo variants and weapon quests

The current Mangekyō code has eight named eye sets and a shared Susanoo ability. Give each existing set, and each original pattern added later, a distinct silhouette, palette, bound weapon, and signature ability. Show the set and its owner, stages, upgrade requirements, learned moves, mastery, and equipped weapon in Bloodlines. A character's Susanoo follows their saved Mangekyō record. Give original characters distinct forms without implying that every Uchiha automatically unlocks Susanoo. Existing awakenings should resolve to their matching form and keep their progress.

| Form | Palette and signature | Proposed effect |
|---|---|---|
| Shisui | Emerald with gold trim, **Spiral Intercept** | Redirects one incoming attack away from an ally and opens a brief counter window. |
| Itachi | Vermilion with ivory trim, **Sealing Blade** | Seals one eligible move until the target breaks the effect. Bosses lose access for a shorter duration. |
| Sasuke | Violet with black edges, **Flame-Forged Arrow** | Makes an arrow from black flame that bypasses part of a barrier and leaves a burn. |
| Dual Kamui | Arctic blue with dark seams, **Kamui Barrage** | Phases one incoming hit and launches a space-warping volley. Unlocks through the existing dual Kamui path. |
| Madara | Cobalt with bronze trim, **Mountain Cleaver** | Strikes several enemies in a line. Targets outside the line are unaffected. |
| Izuna | Crimson with charcoal plates, **Severing Rush** | Crosses the gap and breaks part of a target's guard. A guarded opponent can blunt the follow-up. |
| Naori | Rose copper with white markings, **Echo Prison** | After an opponent repeats a move, delays its next use and grants the player an opening. |
| Naka | Amber with dark brown armor, **Reversal Lance** | Records one blocked hit and converts a capped share of its power into the next strike. |

The palettes, move names, and effects above are gameplay concepts. Label canon material and game-original additions individually in the UI. For each original eye pattern, design a signature tied to how its eyes play. Examples include a teal tide form that pulls enemies off a guarded position, and an ivory resonance form whose shield grows stronger when the player protects an ally. Save form and equipment by stable ID.

Discover optional Susanoo weapons through marked ruins, mentors, relic traders, and rival duels. Most discoveries reveal a fragment or training record that opens a quest. The player attunes one compatible optional weapon such as a ward shield, chain spear, or siege bow. Each changes the form's secondary move and has a cost or tradeoff. Personal signatures stay attached to their own form. The Bloodlines screen explains eligibility before a reward is claimed. Weapon quests use the same aftermath system as other fights.

## Summoning contracts and Sage Mode quests

The current code offers one permanent contract per life from age six. It recommends a school from the clan, with a toad fallback, and offers all ten schools in the menu without requiring travel. Senju are directed to the slugs of Shikkotsu Forest, Uchiha to the cats, and Hagoromo to hawks. Signing grants an immediate combat move for 55 chakra with a three-turn cooldown. It applies one attack and any school-specific effect. Sage training opens at age 12 and level 20, costs one action per attempt, and requires three successful trials with at most one pass per year. Sage Mode gives 50% more damage for five turns after one turn gathering.

Proposed progression:

1. Every clan has a childhood introduction. Offer **Sign**, **Decide later**, and **Decline**. Shared schools are fine, with clan-specific reasons for the introduction. Keep Mount Myōboku discoverable by any clan.
2. A player who declines or misses the introduction can discover a school through rumors, travel, quests, or a mentor. Mark known grounds and show what the beast expects before it will accept the contract. Preserve already signed contracts and their learned moves on existing saves.
3. Give each school a distinct multi-choice contract trial. Accepting an apprenticeship opens the trial, and passing earns the ability to field that summon. Failed trials can unlock recovery, mentoring, or a second attempt.
4. Give each school a separate Sage path with bond and mastery trials after its summon trial. Preserve the 50% damage boost and show its duration. Map and journal entries explain when the next trial is available.
5. Turn the summon into a temporary ally with its own health, turns, and school abilities. Order **Support** for healing, shielding, or scouting, **Clash** against another active beast, or **Engage** against an eligible hostile shinobi. An automatic target option can pick from living active enemies present in that encounter. Exclude neutral NPCs, allies, prisoners, and dead or absent characters. Record anyone defeated in the encounter just as the main fight would.
6. Opponents with an established contract can field their own beasts. Summon defeat, rescue, or a close win can change the bond and unlock school follow-ups. A dismissed summon should stop acting immediately and preserve any recorded outcome.

## Timeline size and rollout

Each timeline has **100 core timeline quests**: main story, era milestones, clan and world arcs, village and faction work, and repeatable and standalone side quests. Of these, **50 are character quests** (raised from 25) alongside 50 world, clan, exploration, mastery, and job quests. Character quests span **many multi-part character questlines** in every timeline rather than a single showcase arc—for example, the **Shisui and Itachi questline**, a **Sannin questline** (Jiraiya, Tsunade, and Orochimaru), and dedicated arcs for other major contemporaries of each era (such as Hashirama, Madara, Tobirama, Izuna, Mito, and Ashina in Warring States; Hiruzen, Danzō, Sakumo, and the Sannin in the early village wars; Minato, Kushina, Kakashi, Obito, and Rin in the Third War; and Shisui, Itachi, Naruto, Sasuke, and peers in later timelines). Warring States is first, with 50 outlines in this document and 50 designs still to write. A playable prototype may ship in batches. Alternate outcomes count separately only if each is a playable quest with its own decisions and consequences. On top of the 100 core quests, each major character questline expands into **5 to 10 connected sub-quests**, depending on how deep that character's story is. Shisui and Itachi or the Sannin are deep arcs that use the full 10. Across dozens of major characters per era this brings the full library to **about 500 quests per timeline**, so every era feels large and replayable. Track core quests, character sub-quests, character quests, reachable quests for a typical life, and replay variety separately.

## Quest packs and player goals

Packs are groups of connected quests in the journal. Players can pursue more than one where their choices and obligations allow it. Some routes can close when a treaty, public promise, or clan decision rules them out. Show likely consequences at major commitments and why a route closed afterward.

| Pack | Decisions that shape it |
|---|---|
| Village peace | Host talks, mediate between clans, decide who gets a seat, set terms for an alliance, and handle breaches. A failed summit can open talks with a smaller coalition or a quest to repair relations. |
| Clan survival and independence | Defend a community, negotiate autonomy, evacuate households, find refuge, or seek a charter with a new village. The clan's status affects later quests and encounters. |
| Rivalries and conflict | Settle personal disputes through quests, accept or refuse challenges, defend allies, and decide what to do after a win or defeat. |
| Family and legacy | Support relatives, settle disagreements about succession, remember losses, and earn mentorship or access to a bloodline trial. |
| Exploration and mastery | Investigate map landmarks, find contracts and relics, follow mentor leads, and complete summoning, Sage Mode, or weapon trials. |

### Hagoromo route where the player refuses to fight

In **The Hagoromo Oath**, let the player say **I won't fight for the clan**. The elder's reply and subsequent follow-up depend on what the player does next. Escorting families opens **Road to Refuge**. Refusing combat while offering to mediate can lead to **A Table for Rivals**. Walking away from the crisis can open a later household reckoning with the actual survivors. Clan status resolves from the wider crisis and any allies or preparations already secured. The player can refuse combat and still save people, or choose to walk away entirely. Record which relatives escaped, stayed, went missing, or died so the next chapter reflects who is actually there.

## Choose a birth generation in every timeline

At life creation, choose a **timeline**, then a **birth generation** within that timeline. Each generation shows its birth-year range, a few familiar names, and whether an academy is expected when the player reaches school age. Save the exact birth year and generation. Generation controls when the player lives through major events and which characters they can grow up with. It does not automatically make the player a relative, classmate, or friend of a named character.

| Timeline | Proposed generation choices |
|---|---|
| Warring States | **Butsuma and Tajima** for the older clan generation. **Hashirama, Madara, and Mito** for a generation that can grow into the founding era. **Tobirama and Izuna** for a younger birth cohort with overlapping childhood and very different family expectations. |
| First Shinobi War | A **Hiruzen-era cohort** and a younger **Tsunade-era cohort**, with Jiraiya and Orochimaru shown where their game calendars, villages, and academy intake make them eligible. |
| Other supported timelines | Give every timeline its own set of available cohorts based on the game's character and era data. Use notable contemporaries as preview names and fill gaps with original shinobi. Keep the 100-quest target per timeline across its generations. |

These are proposed game birth cohorts, not claims about exact canon birth dates or classrooms. Allow neighboring generation entries to overlap. The birth year and world state determine each character's age and availability. A generation associated with a war may be born before or during it, as shown on the preview. If a life starts before its chosen war, build the intervening years into that life instead of advancing the calendar to the battle.

### Classmates become part of the save

- When the player enters an academy, create and persist an intake roster by village and year. Include named shinobi only when their age, location, enrollment, and availability fit. If their academy intake differs, they may appear as older or younger students elsewhere in the academy. Fill remaining places with named original classmates.
- Where the academy has not been founded, use clan training groups or a neutral instructor. If the story later establishes an academy, evaluate continuing eligibility from age and the village calendar.
- Record actual shared class and training history separately from friendship, rivalry, mentorship, and family ties. Keep section and squad assignments stable across reloads. If someone moved villages, finished early, or died, the roster and scene eligibility reflect that.
- In the Tsunade-era example, the player could meet Tsunade in class if both attend the same academy intake, become friends through training, then get a different opening to her later quest. If they barely spoke, she might recognize the player only as a former classmate. Players from another village can meet her later through a mission or other eligible quest.
- The childhood Naka River quest uses the actual ages of Hashirama and Madara. A player from the older generation can encounter the crossing as an adult through a different objective. A younger player can hear about an earlier meeting and follow a later lead. Never rerun the childhood scene when either character is past it.
- Store cohort metadata for new runs and use existing birth years for older saves. Only add shared class history when the save already records it or the player actually attends that class.


## Adaptive timeline quests and diplomatic follow-ups (additional plans)

The main questline must read persistent world history, not force the original story. Before starting, resuming, or rewarding a quest, reevaluate actor availability (alive, free, present), generation, political ownership, previous decisions and prerequisite outcomes. If a necessary fact is no longer true, mark the quest superseded, preserve its completed chapters and already earned rewards, and offer the appropriate replacement. A superseded chapter should not count as a failed quest. These 25 unconventional concepts are an optional pool beyond the 100 base quests per timeline; only compatible branches appear. They are design outlines, not implemented quest content.

| Quest | World-state prerequisite | Five meaningful decisions | Consequence / next quest |
|---|---|---|---|
| 1. The river that changed history | Founding rivals have become allies before their expected confrontation | Seek both; share history; choose neutral venue; invite elders; pledge support | Joint peace negotiations |
| 2. A living rival | Izuna survived the expected turning point | Seek reconciliation; offer counsel; hear his family; help formulate terms; accept or reject his proposal | New succession or diplomacy arc |
| 3. The heir who wasn't meant to lead | A leader is absent and an unexpected successor is in office | Meet successor; investigate legitimacy; seek endorsement; nominate candidate; accept vote | Altered clan leadership |
| 4. A clan that survived | Hagoromo remained independent | Meet survivors; arrange protection; negotiate recognition; choose alliance; defend cultural rights | Hagoromo treaty and future membership |
| 5. Peace before the village | A premature ceasefire is in effect | Choose neutral meeting; present ceasefire record; settle land; protect trade; sign or refuse | Founding summit |
| 6. A different first village | Player-founded village exists before expected founding | Choose charter; invite delegations; settle council seats; choose academy policy; ratify | New village's founding chronicle |
| 7. The divided founders | Founders split politically without following expected conflict | Hear both; identify treaty dispute; convene council; mediate; endorse or remain neutral | Alternate founder relationship |
| 8. Refuge beyond the border | A clan lost its compound but retains living members | Meet representatives; offer shelter; negotiate autonomy; assign land; sign | Refuge clan recovery |
| 9. The captain's second chance | A friendly commander was captured and later became free | Verify identity; offer support; hear testimony; resolve trust vote; choose duty | Returning commander arc |
| 10. The missing mentor | A former mentor is unavailable before training | Consult records; ask family; choose successor; attempt trial; dedicate technique | Legacy mentorship |
| 11. Uneasy coexistence | Rival clans now live in same village | Hear neighbors; mediate grievance; organize joint training; request council decision; review outcome | Shared-village peace or tension |
| 12. Treaty broken | An existing alliance was violated | Verify report; contact ally; demand explanation; seek restitution; renew or dissolve | Diplomacy sequel |
| 13. A name without a homeland | Player became displaced while family survived | Find kin; locate neutral settlement; choose patron; negotiate safety; choose future | New homeland arc |
| 14. The apprentice's legacy | A former classmate invented a different technique | Reconnect; study their notes; negotiate teaching; complete a practice trial; credit creator | Technique quest |
| 15. A peaceful generation | Expected war did not occur | Explore peace; choose civic work; join academy reform; negotiate exchange; choose legacy | Peace-era questline |
| 16. The summit after the war | Multiple clans/villages ended a major conflict | Attend or delegate; propose border terms; hear replies; negotiate concessions; sign or walk away | Treaty enforcement, future summit |
| 17. Echoes of Hamura I: Ancestral Records | Eligible Hyūga/Hamura lineage with advanced Byakugan | Research lineage; consult elders; verify record; decide expedition; recruit guide | Ancestral passage |
| 18. Echoes of Hamura II: The Passage | Quest 17 complete, passage exists | Explore archive; resolve seal puzzle; choose escort; prepare chakra; open route or postpone | Journey to the Moon |
| 19. Echoes of Hamura III: Lunar Sanctuary | Moon passage opened | Explore sanctuary; read memorial; meet ancestral echo; choose interpretation; accept trial | Lunar trial |
| 20. Echoes of Hamura IV: Harmony Trial | Byakugan and lineage compatibility verified | Balance chakra; solve seal sequence; choose protection test; complete focus trial; accept or decline awakening | Tenseigan opportunity |
| 21. Echoes of Hamura V: Return | Trial passed | Return home; disclose discovery; train control; choose mentor; decide future research | Tenseigan skill-tree access |
| 22. Eyes of a different path | Existing ocular awakening and compatible inherited talent | Consult teacher; examine records; test control; choose specialization; accept consequences | Dōjutsu mastery branch |
| 23. Eyes that chose restraint | An awakened eye user rejects a destructive objective | Reflect on choices; seek mentor; train control; resolve conflict peacefully; establish vow | Defensive ocular skill quest |
| 24. A lost school of sensing | A vanished lineage left accessible records | Locate archive; verify ancestry; solve sensing trial; choose interpretation; preserve knowledge | Rare sensing progression |
| 25. The seal that never broke | A major sealing event was prevented | Verify sealed artifact; consult specialists; negotiate stewardship; complete control trial; designate guardian | Alternate sealing legacy |

Tenseigan canon inspiration should not be treated as a guaranteed power from Hyūga membership. The Moon journey, ancestral echo, and trial are original alternate-history game content. Actual game eligibility must re-check the relevant ancestry and advanced Byakugan; past earned awakenings remain intact. Do not require a fixed canon event when the player's timeline no longer matches it.

### Kage summits and treaties

Warring States: clan heads and envoys negotiate through the clan war interface. Village era: a Kage summit is a repeatable, condition-triggered quest rather than a fixed age-up event. Prerequisites: founded villages, two or more available leaders or legitimate delegates, a disputed border/war/peace agreement, and compatible political authority. Serve as envoy, observer, negotiator, advisor or leader depending on rank. Five to ten choices: venue, mediation, territorial claims, prisoner return, reparations, demilitarization, alliance terms, council ratification, final signature, enforcement. Each signatory evaluates actual territorial control, past conduct, power balance and trust. Follow-ups include treaty compliance, contested borders, renewed talks, cross-village cooperation and alternate political alignments. Never generate an unavailable leader as a participant.

### Ability progression and canon-inspired balancing

Use canon as qualitative guidance; exact percentage modifiers, skill names beyond established lore, and awakening probabilities are game-balancing decisions. Uzumaki and Senju have exceptional reserves; Uzumaki receive the larger innate multiplier. Adamantine Chakra Chains and Karin-inspired Healing Bite have dedicated hereditary progression in Shindai, while ordinary fūinjutsu remains learnable. Treat the bloodline classification as a game choice; the established sealing-chain art is categorized as hiden in reference material. Implement three permanent per-jutsu upgrade tiers in a separate update, preserving existing practice/mastery and save progress. Keep technique rank distinct from individual mastery, chakra output, and lineage modifiers.

### Visual reference links

Use official episode galleries and licensed promotional art as reference pages rather than redistributing anime stills or copying proprietary art into the game.
- [Warring States era episode gallery](https://naruto-official.com/en/anime/naruto2/list/01_812)
- [Hashirama and Madara episode gallery](https://naruto-official.com/en/anime/naruto2/list/01_811)
- [Hamura and Hagoromo episode gallery](https://naruto-official.com/en/anime/naruto2/list/01_905)
- [Karin episode gallery](https://naruto-official.com/en/anime/naruto2/list/01_875)
- [Kushina official retrospective](https://naruto-official.com/en/news/01_1833)
