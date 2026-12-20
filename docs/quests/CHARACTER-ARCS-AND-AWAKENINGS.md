# Shindai — Character Sub-Quest Arcs & Dynamic Mid-Quest Awakenings Bible

> **Document Scope:** Game-ready design, branching state machine, narrative specifications, and dynamic awakening hooks for **8 Flagship Character Questlines (80 connected sub-quests)** and **18 Dynamic Mid-Quest Awakenings** across Shindai's unified Konoha Year (`KY`) calendar (`KY -30` Warring States through `KY 80` Fourth Great Ninja War aftermath).
> **Engine Alignment:** `docs/quests.md`, `docs/QUESTS-RELEASE.md`, `src/eras.js`, `src/sengoku.js`, `src/eyes.js`, `src/modes.js`, `src/newkg.js`, `src/story.js`, `src/canonage.js`.

---

## Section 0: Architecture & Integration Spec

### 0.1 Core Engine Integration (`docs/quests.md` & `docs/QUESTS-RELEASE.md`)
Character Sub-Quest Arcs sit atop Shindai's shared Quest Journal, Age-Up Event scheduler, and Map/Travel landmark system:

1. **Single-Owner Story Beats:** Every canon milestone owned by a sub-quest (e.g., Kannabi Bridge, Nine-Tails Night, Shisui's Naka River ambush, Kinkaku Force decoy) sets a beat-ownership lock (`S.era.done[beatId] = curYear()`) so legacy age-up pop-ups never replay a scene already resolved through a Character Sub-Quest.
2. **Actor Availability & Continuity Enforcement:** Before offering or resuming any sub-quest, the engine evaluates `canonAlive(charId)`, `S.saved[charId]`, `S.captive[charId]`, `curYear()`, `S.age`, `S.village`, and `S.rank`.
   - A **captured** actor cannot appear on patrol or in village halls; they appear only in prison, interrogation, or rescue follow-ups.
   - A **deceased** actor never spawns as a living encounter; their follow-ups route to memorial scenes, sealed letters, eye/item wills, or surviving witness reactions.
   - **Shared Academy & Cohort History:** Classmate ties (`rel.<id> = "classmate"`) are written only when the player actually shares an academy intake or Warring States training cohort with that character.
3. **Reward Integrity & Once-Per-Save Pool:**
   - **Quest Credits (`QC`)** are awarded once per quest completion (`S.quests.paid[questId] = true`), separate from **XP** and **ryō**. Retrying or reloading never double-awards `QC`, techniques, passives, or awakenings.
   - Failed, retreated, or mercy-diverged sub-quests still record persistent flags, grant partial survival/experience XP where appropriate, and route into dedicated aftermath or recovery sub-quests rather than dead-ending the arc.

### 0.2 Portrait Asset Manifest (`portraits/<id>.png`)
All Character Sub-Quest pop-ups, dialogue headers, and mid-quest awakening overlays render dark, high-contrast character portraits from `portraits/<id>.png` (with optional emotional/state suffixes if supported by the renderer, defaulting to the base portrait).

| Portrait File | Character ID | Primary Arc(s) |
|---|---|---|
| `portraits/tobirama.png` | `char_tobirama_senju` | Arc 1 (Tobirama), Arc 2 (Hashirama & Madara) |
| `portraits/hashirama.png` | `char_hashirama_senju` | Arc 2 (Hashirama & Madara), Arc 1 (Tobirama) |
| `portraits/madara.png` | `char_madara_uchiha` | Arc 2 (Hashirama & Madara), Arc 1 (Tobirama) |
| `portraits/izuna.png` | `char_izuna_uchiha` | Arc 1 (Tobirama), Arc 2 (Hashirama & Madara) |
| `portraits/mito.png` | `char_mito_uzumaki` | Arc 2 (Hashirama & Madara), Arc 4 (Minato & Kushina) |
| `portraits/hiruzen.png` | `char_hiruzen_sarutobi` | Arc 1, Arc 3, Arc 4, Arc 6, Arc 7, Arc 8 |
| `portraits/danzo.png` | `char_danzo_shimura` | Arc 1, Arc 3, Arc 6, Arc 7 |
| `portraits/jiraiya.png` | `char_jiraiya` | Arc 3 (The Sannin), Arc 4 (Minato & Kushina), Arc 8 (Team 7) |
| `portraits/tsunade.png` | `char_tsunade_senju` | Arc 3 (The Sannin), Arc 8 (Team 7) |
| `portraits/orochimaru.png` | `char_orochimaru` | Arc 3 (The Sannin), Arc 8 (Team 7) |
| `portraits/hanzo.png` | `char_hanzo_ame` | Arc 3 (The Sannin) |
| `portraits/minato.png` | `char_minato_namikaze` | Arc 4 (Minato & Kushina), Arc 5 (Kakashi/Obito/Rin) |
| `portraits/kushina.png` | `char_kushina_uzumaki` | Arc 4 (Minato & Kushina) |
| `portraits/kakashi.png` | `char_kakashi_hatake` | Arc 5 (Kakashi/Obito/Rin), Arc 4, Arc 8 (Team 7) |
| `portraits/obito.png` | `char_obito_uchiha` | Arc 5 (Kakashi/Obito/Rin), Arc 4 (Masked Man) |
| `portraits/rin.png` | `char_rin_nohara` | Arc 5 (Kakashi/Obito/Rin) |
| `portraits/shisui.png` | `char_shisui_uchiha` | Arc 6 (Shisui), Arc 7 (Itachi) |
| `portraits/itachi.png` | `char_itachi_uchiha` | Arc 7 (Itachi), Arc 6 (Shisui), Arc 8 (Team 7) |
| `portraits/fugaku.png` | `char_fugaku_uchiha` | Arc 6 (Shisui), Arc 7 (Itachi) |
| `portraits/naruto.png` | `char_naruto_uzumaki` | Arc 8 (Team 7) |
| `portraits/sasuke.png` | `char_sasuke_uchiha` | Arc 8 (Team 7), Arc 7 (Itachi) |
| `portraits/sakura.png` | `char_sakura_haruno` | Arc 8 (Team 7) |
| `portraits/zabuza.png` | `char_zabuza_momochi` | Arc 8 (Team 7) |
| `portraits/haku.png` | `char_haku` | Arc 8 (Team 7) |

### 0.3 Relationship State Machine
Every major NPC maintains a persistent relationship tier (`rel.<charId>`) alongside a numeric trust score (`trust.<charId>`, `-100` to `+100`) and boolean history tags (`hist.<charId>.<tag>`):

```
stranger
  ├──► classmate / squadmate (shared Academy intake or war unit)
  │       ├──► friend (trust >= 30)
  │       │       ├──► sworn_brother (voluntary oath quest beat, trust >= 70)
  │       │       └──► mentor_bond (accepted private instruction, trust >= 50)
  │       └──► rival (sparred or contested ideology, trust -10..+60)
  ├──► estranged (ideological split or abandoned duty, trust <= -15)
  ├──► broken_promise (explicitly violated a sworn quest oath; requires reconciliation beat)
  ├──► blood_feud (killed a relative or betrayed to enemy, trust <= -60)
  └──► deceased (terminal state; preserves prior tier in rel_before_death.<charId> for memorials/wills)
```

- **Dialogue & Choice Gating:** Every sub-quest inspects `rel.<charId>` on entry. A `classmate` receives informal recognition; a `friend` unlocks private warnings or tactical discounts; a `sworn_brother` unlocks life-saving interventions and eye/technique wills; a `rival` unlocks duel-based resolution paths; a `broken_promise` locks trust-dependent shortcuts until an explicit reconciliation choice is taken.

### 0.4 Consequence & Branching Model
Every sub-quest defines **five explicit follow-up vectors**:
1. **Success:** Objective achieved cleanly; advances main arc line with full rewards.
2. **Death / Casualty:** An ally, witness, or canon target dies (or the player suffers mortal trauma/near-death). Records `dead.<charId> = true` (or `S.trauma += X`), never resets, and routes to grief, vengeance, or aftermath sub-quests.
3. **Capture:** Player or companion is taken prisoner (`S.captive = "<faction>"`). Unlocks escape, interrogation, or prisoner-exchange follow-ups instead of normal patrol quests.
4. **Mercy:** Player spares a defeated foe, enemy scout, or traitor. Writes `mercy.<questId> = true`, which frequently pays off 2–5 sub-quests later as leaked intel, a stayed blade, or a surprise ally.
5. **Failure / Retreat:** Objective missed, deadline expired, or tactical withdrawal forced. Awards reduced XP, `0–1 QC`, records the world scar, and routes cleanly into the next sub-quest with harder conditions or altered political leverage.

### 0.5 Dynamic Mid-Quest Awakening Hook Spec
Unlike end-of-quest rewards, **Dynamic Mid-Quest Awakenings** fire *inside* an active decision node and immediately mutate the remaining choices of the same scene:

```ts
interface MidQuestAwakeningHook {
  id: string;                      // e.g. "AWK-01"
  triggerQuestId: string;          // e.g. "ARC-SHS-03"
  triggerDecisionId: string;       // e.g. "D3_FIRST_KILL"
  eligibility: (S: SaveState) => "awaken" | "evolve" | "fallback";
  sensoryVignette: string;         // Injected immediately as high-contrast narrative overlay
  liveBranchesUnlocked: string[];  // Decision options appended to the *current* encounter
  witnessReaction: (npcId: string, rel: RelState) => string;
  duplicateGuard: {
    alreadyOwned: string;          // Exact upgrade/mastery/passive granted if player already owns it
    nonEligible: string;           // Exact non-bloodline passive/stat surge for other clans
  };
  flagsWritten: Record<string, boolean | string | number>;
}
```

- **Duplicate-Reward Guard Rule:** If the player already possesses the awakening stage (e.g., already unlocked 1-Tomoe Sharingan before `ARC-SHS-03`), the hook **never** duplicates the item or wastes the beat. Instead, it automatically upgrades the event into a **Stage Surge** (e.g., 1-Tomoe → 2-Tomoe maturity, or +15% permanent ocular efficiency passive + `+100 XP`). If the player's clan lacks the bloodline, the hook fires the **Non-Eligible Fallback** (a visceral adrenaline/instinct passive such as *Blood-Baptized Reflexes*) so the scene remains mechanically rewarding for every clan.

---

## Section 1: 8 Flagship Character Questlines (80 Connected Sub-Quests)

### Arc 1: Tobirama Senju — *Warring States → Founding → 1st Great Ninja War*
**Primary Portrait:** `portraits/tobirama.png` | **Supporting Portraits:** `portraits/hashirama.png`, `portraits/izuna.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
**Era Span:** `KY -18` (Warring States) → `KY 32` (First Shinobi World War & Kinkaku Ambush)

---

#### `ARC-TOB-01`: Cold Water at the Ford
- **Era & Year Window:** Warring States Era (`KY -18` to `KY -12`)
- **Portrait File(s):** `portraits/tobirama.png`
- **Prerequisites & Relationship States:** Age `>= 10`; Warring States start. `rel.tobirama = "stranger"` opens with him testing your sensory discipline at sword-point; `clan_senju` starts at `classmate` (clan training group) with warmer tactical briefing; `clan_uchiha` triggers immediate suspicion and a hostile inspection check.
- **Scene Premise:** Before hidden villages exist, a Senju supply train is ambushed along a fog-choked river bend. Tobirama Senju—already feared for his ice-cold water style and sensory precision—arrives with two scouts and demands to know whether you are an Uchiha spotter or a useful pair of hands.
- **Consequential Decisions:**
  1. **Map enemy chakra signatures in the fog** (*Check: Perception >= 18 or Sensor trait*) — You pinpoint three Uchiha archers on the opposite ridge, impressing Tobirama's analytical mind. *Flags:* `arc.tob.ford_sensor = true`, `rel.tobirama = "squadmate"`, `trust.tobirama += 15`.
  2. **Charge the river crossing to draw fire** (*Check: Speed >= 16*) — You take a kunai graze to the shoulder but buy Tobirama two seconds to sweep the bank with *Water Dragon Bullet*. *Flags:* `arc.tob.ford_decoy = true`, `S.health -= 12`, `trust.tobirama += 10`.
  3. **Drag a wounded Uchiha scout out of the current** (*Check: None*) — Tobirama's eyes narrow as you spare an enemy soldier; he lets you keep the prisoner for interrogation, but questions your pragmatism. *Flags:* `mercy.ARC-TOB-01 = true`, `arc.tob.uchiha_prisoner = true`, `trust.tobirama -= 5`.
  4. **Conceal your clan crest and bluff neutrality** (*Check: Intelligence >= 15*) — You pose as a mercenary courier; Tobirama sees through half the lie but recruits you as an expendable guide. *Flags:* `arc.tob.bluffed_identity = true`, `rel.tobirama = "rival"`.
  5. **Abandon the supply carts and retreat up-river** (*Check: None*) — The carts burn; Tobirama remembers your face as a deserter who broke formation under fire. *Flags:* `arc.tob.ford_retreat = true`, `rel.tobirama = "estranged"`, `trust.tobirama -= 20`.
- **Rewards:** `3 QC`, `140 XP`, `180 ryō`; passive *River-Mist Footwork* (`+4% dodge near water`; duplicate guard: `+60 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Unlocks `ARC-TOB-02` (The Missing Patrol) with Tobirama personally requesting you.
  - *Death / Casualty:* If you fail the decoy check severely, a Senju scout dies covering you (`arc.tob.scout_dead = true`), adding survivor guilt dialogue in `ARC-TOB-02`.
  - *Capture:* If captured by Uchiha reinforcements during a failed charge, routes to a Warring States hostage interlude (`S.captive = "clan_uchiha"`) before `ARC-TOB-02` triggers as a prisoner-exchange briefing.
  - *Mercy:* Spared Uchiha scout leaks Izuna's flank pattern in `ARC-TOB-03`.
  - *Failure / Retreat:* `1 QC`, `60 XP`; `ARC-TOB-02` opens with Tobirama forcing you onto probation duty to earn back standing.

#### `ARC-TOB-02`: The Missing Patrol
- **Era & Year Window:** Warring States Era (`KY -15` to `KY -9`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hashirama.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-01` or `KY -15..-9` in Land of Fire. `squadmate` / `friend` lets you pick the tracking angle; `estranged` puts a Senju watcher on your heels; `broken_promise` forces a solo vanguard test.
- **Scene Premise:** Five Senju border runners vanish in the cedar hills north of the Naka River. Tobirama suspects a coordinated trap rather than a stray skirmish, while Hashirama urges restraint so the blood feud does not escalate into a winter massacre.
- **Consequential Decisions:**
  1. **Follow Tobirama's cold-trail water-sensing sweep** (*Check: Perception >= 20*) — You locate the ambush pit and recover a ciphered scroll before Uchiha sweepers burn it. *Flags:* `arc.tob.cipher_recovered = true`, `trust.tobirama += 15`.
  2. **Side with Hashirama's call for a parley flare** (*Check: Charisma >= 16*) — You signal a truce to recover the wounded; Tobirama snaps that you gave away your position, though Hashirama privately thanks you. *Flags:* `arc.tob.sided_hashirama = true`, `trust.hashirama += 15`, `trust.tobirama -= 8`.
  3. **Execute a silent night raid on the enemy camp** (*Check: Stealth >= 20*) — You free two captive runners without alerting the main Uchiha camp. *Flags:* `arc.tob.patrol_rescued = true`, `rel.tobirama = "friend"`.
  4. **Withhold the lapse that got the patrol killed** (*Check: None*) — You cover up a young Senju officer's panic; Tobirama later catches the discrepancy in your report. *Flags:* `arc.tob.report_falsified = true`, `rel.tobirama = "broken_promise"`.
  5. **Spare the teenage Uchiha lookout guarding the captives** (*Check: None*) — You knock him unconscious instead of cutting his throat; he survives to remember your face at the peace table. *Flags:* `mercy.ARC-TOB-02 = true`, `arc.tob.spared_lookout = true`.
- **Rewards:** `3 QC`, `180 XP`, `240 ryō`; technique *Water Style: Water Wall* (`C-rank`; duplicate guard: `+1 mastery rank` on Water Wall + `80 XP`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TOB-03` (Steel Against Scarlet) with intel advantage.
  - *Death / Casualty:* If the raid fails, both captive runners are executed (`arc.tob.runners_dead = true`), hardening Tobirama's anti-Uchiha stance in `ARC-TOB-03`.
  - *Capture:* Getting caught in the cedar camp puts you in Uchiha irons (`S.captive = "clan_uchiha"`), unlocking an interrogation conversation with Izuna before a truce swap.
  - *Mercy:* The spared lookout warns you of a trap in `ARC-TOB-05`.
  - *Failure / Retreat:* `1 QC`, `80 XP`; the Uchiha seize the cedar ridge, making `ARC-TOB-03` a desperate defensive battle.

#### `ARC-TOB-03`: Steel Against Scarlet
- **Era & Year Window:** Warring States Era (`KY -8` to `KY -3`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/izuna.png`, `portraits/madara.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-02`. If `rel.tobirama = "friend"`, he shares his experimental space-time seal markers with you before the battle; if `mercy.ARC-TOB-01 = true`, you know Izuna's sword-draw blind spot.
- **Scene Premise:** The Senju and Uchiha clash in a rain-drenched ravine where Tobirama prepares to unveil his unfinished *Flying Raijin Slash* against Izuna Uchiha. Smoke blinds the valley as Madara's fireballs turn the mud to steam, and Tobirama needs someone to anchor his flank.
- **Consequential Decisions:**
  1. **Throw Tobirama's marked kunai into Izuna's blind spot** (*Check: Speed >= 24*) — Tobirama blinks across the rain and deals Izuna a mortal slash; canon history locks in with you as his sole tactical witness. *Flags:* `arc.tob.izuna_struck = true`, `arc.tob.hiraishin_witness = true`, `trust.tobirama += 20`.
  2. **Intervene to deflect the lethal arc into a crippling wound** (*Check: Speed >= 28 & Taijutsu >= 25*) — Izuna survives, maimed and evacuated by Madara; Tobirama is furious at your hesitation, altering the Founding peace calculus. *Flags:* `arc.tob.izuna_spared_alt = true`, `S.saved.char_izuna_uchiha = curYear()`, `rel.tobirama = "rival"`.
  3. **Hold off Madara's flanking Fire Style so Tobirama can finish** (*Check: Ninjutsu >= 24*) — You absorb blistering burns blocking *Majestic Destroyer Flame*; triggers **Mid-Quest Awakening Check** (`AWK-10` Flying Raijin First Flash if Space-Time/Sensor eligible). *Flags:* `arc.tob.blocked_madara = true`, `S.health -= 20`, `rel.tobirama = "sworn_brother"`.
  4. **Focus on evacuating collapsing Senju wounded from the ravine** (*Check: Medical >= 16*) — You save six clan fighters; Tobirama finishes Izuna alone and notes your restraint. *Flags:* `arc.tob.ravine_medic = true`, `trust.hashirama += 12`.
  5. **Sound the horn for an early withdrawal as Madara's Susanoo flares** (*Check: None*) — The Senju pull back intact, but Izuna escapes unharmed and the war drags on another year. *Flags:* `arc.tob.ravine_retreat = true`, `trust.tobirama -= 15`.
- **Rewards:** `4 QC`, `280 XP`, `350 ryō`; passive *Flash-Step Timing* (`+6% initiative`; duplicate guard: `+120 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TOB-04` (Ink on the Peace Charter).
  - *Death / Casualty:* Canon outcome records Izuna's fatal wound (`dead.char_izuna_uchiha = true` unless `arc.tob.izuna_spared_alt = true`), fueling Madara's hatred in Arc 2.
  - *Capture:* If overpowered while blocking Madara, Uchiha raiders drag you away; Hashirama negotiates your release during the `KY -1` truce.
  - *Mercy:* Sparing Izuna (`arc.tob.izuna_spared_alt`) unlocks an alt-history dialogue tree in `ARC-TOB-04` and `ARC-HSM-06`.
  - *Failure / Retreat:* `1 QC`, `100 XP`; Tobirama treats you coldly until you prove discipline in `ARC-TOB-04`.

#### `ARC-TOB-04`: Ink on the Peace Charter
- **Era & Year Window:** Founding Era (`KY 0` to `KY 3`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hashirama.png`, `portraits/madara.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-03` or Founding Era start. `sworn_brother` gives you a private seat in Tobirama's drafting chamber; `broken_promise` requires you to publicly endorse his safeguards to reconcile.
- **Scene Premise:** Konohagakure's walls are barely half-built, and Hashirama wants to name Madara First Hokage on impulse. Tobirama corners you in the lantern-lit council hall, demanding you help him push a democratic village vote and written charter before sentiment ruins the fragile peace.
- **Consequential Decisions:**
  1. **Draft the village council voting statute with Tobirama** (*Check: Intelligence >= 22*) — The clans vote overwhelmingly for Hashirama; Konoha gains constitutional law, and Tobirama names you his institutional aide. *Flags:* `arc.tob.charter_authored = true`, `trust.tobirama += 20`.
  2. **Warn Madara privately that Tobirama is rallying the clans against him** (*Check: Stealth >= 18*) — Madara confronts Hashirama early; Tobirama suspects a leak in his inner circle. *Flags:* `arc.tob.warned_madara = true`, `trust.madara += 20`, `rel.tobirama = "broken_promise"`.
  3. **Propose a co-governance clause giving the Uchiha formal council veto** (*Check: Charisma >= 24*) — Tobirama hates it, Hashirama loves it; Uchiha resentment cools for a decade. *Flags:* `arc.tob.uchiha_veto = true`, `world.uchiha_trust += 25`.
  4. **Expose a Fire Daimyō broker trying to bribe clan elders** (*Check: Perception >= 22*) — You arrest the broker quietly, securing Konoha's funding without embarrassing the court. *Flags:* `arc.tob.broker_exposed = true`, `S.rep += 15`.
  5. **Refuse to meddle in clan politics and walk out of the hall** (*Check: None*) — The vote happens without your input; Tobirama notes you lack the stomach for governance. *Flags:* `arc.tob.walked_out_charter = true`, `trust.tobirama -= 10`.
- **Rewards:** `4 QC`, `300 XP`, `500 ryō`; title/standing *Founding Clerk* (`+10 village rep`; duplicate guard: `+150 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Unlocks `ARC-TOB-05` (The First Bell — Academy Founding).
  - *Death / Casualty:* If the Daimyō broker's hired assassins ambush your exit and you fail, a friendly elder dies (`arc.tob.elder_assassinated = true`), tightening Konoha security.
  - *Capture:* None (village political arc), though exposing the broker can lead to temporary house arrest if you lack proof.
  - *Mercy:* Letting the bribed clan elder resign quietly instead of executing him earns a loyal vote in `ARC-TOB-07`.
  - *Failure / Retreat:* `1 QC`, `110 XP`; the charter passes without your clauses, reducing your leverage in `ARC-TOB-05`.

#### `ARC-TOB-05`: The First Bell
- **Era & Year Window:** Founding Era (`KY 11` to `KY 14`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** `KY 11–14` in Konoha (or after `ARC-TOB-04`). `mentor_bond` or `friend` lets you co-teach the inaugural class; `estranged` puts you on perimeter guard duty.
- **Scene Premise:** In `KY 11`, Tobirama opens the Shinobi Academy so children no longer die untrained on riverbanks. On opening morning, a brawl erupts between Senju, Uchiha, and Sarutobi children while hardline clan elders demand the Academy be shuttered.
- **Consequential Decisions:**
  1. **Break up the brawl by pairing rival clan children into a timed tree-climbing relay** (*Check: Charisma >= 20*) — Young Hiruzen Sarutobi laughs and leads the charge; Tobirama adopts your mixed-squad curriculum permanently. *Flags:* `arc.tob.mixed_squads = true`, `trust.tobirama += 15`, `trust.hiruzen += 15`.
  2. **Enforce strict military drills to silence the elders' doubts** (*Check: Taijutsu >= 22*) — Discipline holds, but several younger children wash out; Tobirama approves of the efficiency. *Flags:* `arc.tob.strict_academy = true`, `trust.tobirama += 10`.
  3. **Catch a Saboteur planting explosive tags under the training hall** (*Check: Perception >= 24*; auto-hint if `mercy.ARC-TOB-02 = true`) — You disarm the tags before the bell rings, saving thirty children. *Flags:* `arc.tob.academy_saved = true`, `S.rep += 20`.
  4. **Argue for an optional civilian-medic track inside the Academy** (*Check: Medical >= 18*) — Tobirama funds a rudimentary infirmary wing that later becomes Tsunade's foundation. *Flags:* `arc.tob.early_medic_wing = true`, `world.medic_infra = true`.
  5. **Let the clan elders pull their heirs out rather than force attendance** (*Check: None*) — The first cohort shrinks by half, delaying Konoha's institutional unity. *Flags:* `arc.tob.weak_cohort = true`, `trust.tobirama -= 12`.
- **Rewards:** `4 QC`, `320 XP`, `450 ryō`; technique *Shadow Clone Jutsu* (`B-rank`, Tobirama's prototype; duplicate guard: `+1 mastery rank` + `120 XP`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-TOB-06` (The Forbidden Vault).
  - *Death / Casualty:* Failing the saboteur check causes a wing collapse killing two trainees (`arc.tob.academy_tragedy = true`), haunting Tobirama's speeches.
  - *Capture:* Capturing the saboteur alive reveals a rival village spy ring, opening an intel shortcut in `ARC-TOB-08`.
  - *Mercy:* Offering amnesty to a pressured teenage saboteur turns him into an informant inside Iwa's border camps.
  - *Failure / Retreat:* `1 QC`, `120 XP`; the Academy opens a year late under heavy guard.

#### `ARC-TOB-06`: The Forbidden Vault
- **Era & Year Window:** First Shinobi World War (`KY 16` to `KY 21`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-05` or `KY 16–21` at Chūnin+. `sworn_brother` / `mentor_bond` grants direct access to Tobirama's sealed *Scroll of Seals* workspace; `rival` triggers a guarded debate.
- **Scene Premise:** The First Shinobi World War bleeds Konoha dry on three fronts. In an underground stone lab beneath Hokage Rock, Tobirama unveils his darkest prototypes—*Edo Tensei* (Impure World Reincarnation) and *Tandem Paper Bombs*—and asks whether you will help him seal them away or weaponize them to end the war quickly.
- **Consequential Decisions:**
  1. **Help Tobirama classify both jutsu as Kinjutsu and lock them in the Scroll of Seals** (*Check: Fuinjutsu >= 22 or Intelligence >= 25*) — Tobirama exhales, relieved someone still checks his worst impulses; he teaches you *Flying Raijin: Guiding Thunder* principles instead. *Flags:* `arc.tob.kinjutsu_sealed = true`, `rel.tobirama = "mentor_bond"`, `trust.tobirama += 20`.
  2. **Advise deploying Tandem Paper Bombs on the Iwa siege line** (*Check: None*) — The border breaks in a single night, saving Konoha lives at horrifying enemy cost; Danzō watches admiringly. *Flags:* `arc.tob.tandem_deployed = true`, `trust.danzo += 15`, `S.trauma += 10`.
  3. **Steal a partial copy of the Edo Tensei formula for yourself** (*Check: Stealth >= 28*) — You pocket the ink notes; if caught, Tobirama strips your clearance and brands you a traitor. *Flags:* `arc.tob.stole_edo_notes = true`, `rel.tobirama = "blood_feud"` (if caught).
  4. **Burn the Edo Tensei scroll in front of him** (*Check: Willpower >= 24*) — Tobirama's chakra freezes the room, then he nods slowly: *"Perhaps the dead deserve peace."* Permanently weakens Orochimaru's future research in Arc 3. *Flags:* `arc.tob.edo_burned = true`, `world.edo_delayed = true`, `trust.tobirama += 10`.
  5. **Report the underground lab to Hashirama** (*Check: None*) — Hashirama shuts the project down immediately; Tobirama feels betrayed by your breach of confidence. *Flags:* `arc.tob.reported_to_hashirama = true`, `rel.tobirama = "broken_promise"`, `trust.hashirama += 15`.
- **Rewards:** `5 QC`, `420 XP`, `600 ryō`; technique *Water Style: Severing Wave* (`A-rank`; duplicate guard: `+150 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TOB-07` (The Second Hat).
  - *Death / Casualty:* A lab seal misfire during an unassisted test kills a research assistant (`arc.tob.lab_fatality = true`).
  - *Capture:* Caught stealing the scroll puts you in Konoha's interrogation brig (`S.captive = "village_konoha"`) until Hiruzen vouches for your release.
  - *Mercy:* Sparing a captured enemy corpse from Edo Tensei testing preserves your standing with the Uzumaki seal masters.
  - *Failure / Retreat:* `2 QC`, `160 XP`; Tobirama finishes the vault alone and locks you out of Kinjutsu mentorship.

#### `ARC-TOB-07`: The Second Hat
- **Era & Year Window:** Interwar Era (`KY 26` to `KY 27`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hashirama.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** `KY 26–27` (Hashirama's death) or after `ARC-TOB-06`. Recognizes `arc.tob.charter_authored` and `rel.tobirama`.
- **Scene Premise:** Hashirama Senju is dead. Rain hammers the memorial stone as Tobirama takes the crimson-and-white Hokage hat with zero celebration and a stack of border threats on his desk. The elders want an immediate crackdown on the Uchiha and foreign merchants; Tobirama asks what kind of Second Hokage Konoha actually needs.
- **Consequential Decisions:**
  1. **Stand beside Tobirama at the inauguration and rally the grieving clans** (*Check: Charisma >= 24*) — Your speech steadies the village; Tobirama appoints you to his personal Hokage Guard Platoon. *Flags:* `arc.tob.hokage_guard = true`, `S.rep += 20`, `trust.tobirama += 15`.
  2. **Urge him to honor Hashirama's softer diplomacy with Kumo and Suna** (*Check: Intelligence >= 24*) — Tobirama agrees to send envoys before armies, unlocking peaceful trade bonuses. *Flags:* `arc.tob.diplomatic_reign = true`, `world.kumo_talks_early = true`.
  3. **Press him to institutionalize ANBU Black Ops under Hokage oversight** (*Check: Stealth >= 24*) — You help draft the ANBU charter with strict checks against rogue factions (slowing Danzō's future Root rise). *Flags:* `arc.tob.anbu_charter = true`, `world.anbu_oversight = true`.
  4. **Investigate rumors that Hashirama's cells are being harvested from the morgue** (*Check: Perception >= 26*) — You catch a masked grave-robber and seal Hashirama's tomb with Uzumaki wards. *Flags:* `arc.tob.tomb_secured = true`, `trust.mito += 20`.
  5. **Decline a political post and request frontline patrol duty** (*Check: None*) — Tobirama respects a soldier who stays in the field, though you lose direct council votes. *Flags:* `arc.tob.field_post = true`.
- **Rewards:** `5 QC`, `460 XP`, `750 ryō`; passive *Second Hokage's Discipline* (`+8% chakra control`; duplicate guard: `+150 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-TOB-08` (Badges of Iron — Military Police Founding).
  - *Death / Casualty:* Failing to stop the grave-robber results in a dead morgue guard and stolen Senju tissue (`world.hashirama_cells_leaked = true`), feeding Orochimaru's Arc 3 plots.
  - *Capture:* Capturing the grave-robber exposes an early Root cell, angering Danzō.
  - *Mercy:* Pardoning a grieving Senju radical who protested peace talks wins his clan's quiet backing.
  - *Failure / Retreat:* `2 QC`, `180 XP`; transition is rocky and village stability dips.

#### `ARC-TOB-08`: Badges of Iron
- **Era & Year Window:** Interwar Era (`KY 28` to `KY 29`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/danzo.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** `KY 28–29` or completed `ARC-TOB-07`. If `clan_uchiha`, Tobirama directly tests your reaction to the Police Force offer; if `arc.tob.uchiha_veto = true`, the Uchiha negotiate from a position of strength.
- **Scene Premise:** Tobirama creates the Konoha Military Police Force and hands its crest to the Uchiha clan—ostensibly an honor, subtly a cage keeping them out of the Hokage tower. Both Uchiha captains and Tobirama's own hawks look to you as the decree is read aloud.
- **Consequential Decisions:**
  1. **Add an integration clause allowing Uchiha officers into ANBU and Hokage staff** (*Check: Charisma >= 28 & Intelligence >= 26*) — Tobirama grits his teeth but signs; you rewrite Konoha's deepest structural fault line, lowering future Massacre tension by `-30%`. *Flags:* `arc.tob.police_integrated = true`, `world.uchiha_tension -= 30`.
  2. **Endorse Tobirama's original decree without modification** (*Check: None*) — Canon history locks in; Tobirama trusts your loyalty, while Uchiha elders turn ice-cold. *Flags:* `arc.tob.canon_police = true`, `trust.tobirama += 15`, `world.uchiha_tension += 15`.
  3. **Expose Danzō's secret memo trying to relocate the Uchiha compound immediately** (*Check: Perception >= 26*) — Tobirama reprimands Danzō in public; Danzō never forgets your name. *Flags:* `arc.tob.exposed_danzo_memo = true`, `rel.danzo = "blood_feud"`.
  4. **Mediate a joint patrol between Uchiha police and Senju wardens** (*Check: Rep >= 40*) — Street friction drops; citizens see the red-and-white fan as protectors rather than jailers. *Flags:* `arc.tob.joint_patrols = true`, `S.rep += 15`.
  5. **Refuse to witness the decree and resign from the Hokage Guard** (*Check: None*) — Tobirama accepts your badge without a word; you walk away clean of the political stain. *Flags:* `arc.tob.resigned_guard = true`, `rel.tobirama = "estranged"`.
- **Rewards:** `5 QC`, `500 XP`, `850 ryō`; item *Konoha Charter Signet* (`+5 diplomacy checks`; duplicate guard: `+400 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TOB-09` (Thunder Over Kumo Talks).
  - *Death / Casualty:* A street riot breaks out if mediation fails, killing a civilian merchant (`arc.tob.riot_casualty = true`).
  - *Capture:* Arresting a hotheaded Uchiha rioter peacefully prevents bloodshed; killing him triggers an Uchiha vendetta.
  - *Mercy:* Releasing an Uchiha youth who tore down the proclamation earns future goodwill in Arc 6 & Arc 7.
  - *Failure / Retreat:* `2 QC`, `190 XP`; the decree passes under bitter silence.

#### `ARC-TOB-09`: Thunder Over Kumo Talks
- **Era & Year Window:** Late First War / Kumo Crisis (`KY 30` to `KY 31`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-08` or `KY 30–31` at Jōnin/ANBU. `sworn_brother` or `hokage_guard` places you directly inside the treaty pavilion; `village_kumo` players enter from the Raikage's escort side.
- **Scene Premise:** Konoha and Kumogakure meet in a mountain pavilion to sign a lasting peace treaty. Halfway through the ink ceremony, golden chakra erupts outside the shoji screens—Kinkaku and Ginkaku have launched a coup to slaughter both Kage.
- **Consequential Decisions:**
  1. **Intercept Ginkaku's Amber Purifying Pot before it seals the Second Raikage** (*Check: Speed >= 32*) — You shatter the ambush rhythm, allowing both Kage to rally and escape the pavilion together. *Flags:* `arc.tob.pavilion_saved = true`, `trust.tobirama += 20`.
  2. **Trigger a Flying Raijin smoke-screen evacuation with Tobirama** (*Check: Ninjutsu >= 30*) — You extract Hiruzen, Danzo, Kagami, and Tobirama into the pine ridge while taking heavy shrapnel. *Flags:* `arc.tob.clean_extract = true`, `S.health -= 20`.
  3. **Expose the Kumo traitor who unlocked the pavilion gates** (*Check: Perception >= 30*) — You capture the conspirator alive, proving the Raikage was innocent and preserving the treaty. *Flags:* `arc.tob.kumo_treaty_intact = true`, `world.kumo_peace = true`.
  4. **Stay behind to duel a Kinkaku Force lieutenant while the squad flees** (*Check: Combat Tier A+*) — You defeat the lieutenant and buy two crucial hours of head start. *Flags:* `arc.tob.lieutenant_beaten = true`, `S.warMerit += 2`.
  5. **Break formation to secure the treaty gold and scrolls first** (*Check: None*) — The gold is saved, but Tobirama takes a grievous Six-Tails chakra burn covering your flank. *Flags:* `arc.tob.tobirama_wounded = true`, `trust.tobirama -= 25`.
- **Rewards:** `6 QC`, `600 XP`, `1,100 ryō`; technique *Flying Raijin: Level 1* (`S-rank` unlock or `A-rank` prototype; duplicate guard: upgrades to *Flying Raijin: Level 2* or `+250 XP`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TOB-10` (The Decoy's Shadow) with Tobirama at full strength.
  - *Death / Casualty:* If you lose the lieutenant duel, a Konoha guard dies pulling you clear (`arc.tob.escort_dead = true`).
  - *Capture:* Being struck by the Six Paths Treasured Tools leaves you captured by Kinkaku's remnants (`S.captive = "kinkaku_force"`), triggering a brutal escape before `ARC-TOB-10`.
  - *Mercy:* Sparing a surrendering Kumo royal guard secures Kumo aid against Kinkaku's pursuit in `ARC-TOB-10`.
  - *Failure / Retreat:* `2 QC`, `220 XP`; the Kinkaku Force corners Tobirama's exhausted platoon on the forest trail in `ARC-TOB-10`.

#### `ARC-TOB-10`: The Decoy's Shadow
- **Era & Year Window:** First War Aftermath (`KY 32`)
- **Portrait File(s):** `portraits/tobirama.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-TOB-09` or `KY 32` with `rel.tobirama != "blood_feud"`. If `sworn_brother` or `mentor_bond`, Tobirama lets you challenge his decision to die alone; if `arc.tob.kumo_treaty_intact = true`, Kumo loyalist trackers can arrive as reinforcements.
- **Scene Premise:** Twenty elite S-rank trackers of the Kinkaku Force close in through the cedar mist. Tobirama kneels, touches a finger to the wet earth, and counts every heartbeat closing around his young squad. Someone must stay behind as the decoy so the next generation—and the future Third Hokage—can live.
- **Consequential Decisions:**
  1. **Volunteer as decoy alongside Tobirama and execute a twin-marker Flying Raijin extraction** (*Check: Speed >= 36 & Ninjutsu >= 35*, or `AWK-10` mastered) — You and Tobirama shatter the encirclement and blink clear to the border beacon. **ALT-HISTORY SAVE:** Tobirama survives (`S.saved.char_tobirama_senju = 32`), names Hiruzen Third Hokage on his own terms, and lives to mentor future generations. *Flags:* `S.saved.char_tobirama_senju = 32`, `arc.tob.survived = true`, `rel.tobirama = "sworn_brother"`.
  2. **Accept Tobirama's final order, escort Hiruzen home, and carry his sealed Will of Fire scroll** (*Check: None*) — Canon tragedy: Tobirama smiles once, names Hiruzen Third Hokage, and turns into the mist alone. You deliver his final jutsu notes to Konoha. *Flags:* `dead.char_tobirama_senju = true`, `arc.tob.canon_sacrifice = true`, `rel.tobirama = "deceased"`.
  3. **Signal Kumo loyalist reinforcements from the ridge** (*Check: `arc.tob.kumo_treaty_intact = true` or `mercy.ARC-TOB-09 = true`*) — Kumo's own guards hammer Kinkaku's rear flank; Tobirama survives without a single Konoha casualty. *Flags:* `S.saved.char_tobirama_senju = 32`, `arc.tob.kumo_rescue = true`, `world.konoha_kumo_alliance = true`.
  4. **Stay behind alone to buy time for both Tobirama and Hiruzen** (*Check: Combat Tier S*) — You fight the Kinkaku Force to a standstill; if you survive with `HP > 0`, Tobirama returns with Konoha ANBU at dawn to pull you from the crater. *Flags:* `S.saved.char_tobirama_senju = 32`, `arc.tob.player_decoy = true`, `S.rep += 40`.
  5. **Push Danzō to step forward, exposing his hesitation in front of Tobirama** (*Check: Charisma >= 28*) — Danzō freezes; Hiruzen steps up cleanly, and Tobirama's dying words strip Danzō of future emergency powers. *Flags:* `dead.char_tobirama_senju = true`, `world.danzo_weakened = true`, `rel.danzo = "blood_feud"`.
- **Rewards:** `8 QC`, `900 XP`, `1,800 ryō`; technique *Flying Raijin: Mutual Instantaneous Revolving* or passive *Will of the Second* (`+12% Water & Space-Time efficiency`; duplicate guard: `+300 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History Save):* Tobirama remains a living mentor in `KY 33+`, rewrites `ER_NEWS[32]`, and can intervene in Arc 3 (Sannin) and Arc 6 (Uchiha politics).
  - *Death / Casualty (Canon):* Tobirama dies (`rel.tobirama = "deceased"`); unlocks memorial visit & *Tobirama's Unfinished Scroll* side-event for Hiruzen's reign.
  - *Capture:* Losing the solo decoy fight results in capture by Kinkaku's remnants (`S.captive = "kinkaku_force"`) until Konoha ANBU raid their hideout.
  - *Mercy:* Sparing a surrendering Kinkaku tracker after the ambush yields intelligence on the Six Paths Treasured Tools.
  - *Failure / Retreat:* `3 QC`, `350 XP`; you flee with the squad while Tobirama falls off-screen, carrying `S.trauma += 15`.


---

### Arc 2: Hashirama & Madara — *Warring States → Founding → Valley of the End*
**Primary Portraits:** `portraits/hashirama.png`, `portraits/madara.png` | **Supporting Portraits:** `portraits/tobirama.png`, `portraits/izuna.png`, `portraits/mito.png`
**Era Span:** `KY -26` (Naka River Crossing) → `KY 3` (Valley of the End & Aftermath)

---

#### `ARC-HSM-01`: Stones Across the Naka
- **Era & Year Window:** Warring States Era (`KY -26` to `KY -20`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`
- **Prerequisites & Relationship States:** Age `8–14` in Warring States (per `docs/quests.md`, older players encounter the crossing as adults via an alternate scouting objective rather than replaying childhood). `stranger` starts with an unannounced riverbank encounter; `clan_senju` or `clan_uchiha` triggers immediate surname secrecy.
- **Scene Premise:** At the Naka River Crossing, two boys—one with bowl-cut dark hair and an impossible dream, one with spiky hair and a fierce scowl—skip flat stones across the current without ever speaking their surnames. You step out from the reeds with a satchel of messages, realizing both boys carry shinobi steel beneath their robes.
- **Consequential Decisions:**
  1. **Skip a stone across the river and join their secret dream of a village for children** (*Check: Charisma >= 12*) — Both Hashirama and Madara laugh; you become the third witness to their unspoken pact. *Flags:* `arc.hsm.river_third_witness = true`, `rel.hashirama = "friend"`, `rel.madara = "friend"`.
  2. **Warn them that enemy scouts are sweeping the cedar ridge above** (*Check: Perception >= 14*) — You buy them both time to vanish before their fathers' patrols collide. *Flags:* `arc.hsm.warned_at_river = true`, `trust.hashirama += 15`, `trust.madara += 15`.
  3. **Challenge Madara to a wooden-sword spar on the gravel bar** (*Check: Taijutsu >= 14*) — Madara grins fiercely and accepts; win or lose, he respects your nerve. *Flags:* `arc.hsm.madara_spar = true`, `rel.madara = "rival"`.
  4. **Report the secret meeting to your clan elders** (*Check: None*) — Elders lay an ambush for the next meeting; both boys realize they were betrayed, shattering early trust. *Flags:* `arc.hsm.betrayed_river = true`, `rel.hashirama = "broken_promise"`, `rel.madara = "blood_feud"`.
  5. **Keep walking quietly and pretend you saw nothing** (*Check: None*) — Neither boy knows your name yet, leaving your neutrality intact. *Flags:* `arc.hsm.river_neutral = true`.
- **Rewards:** `3 QC`, `130 XP`, `150 ryō`; item *Flat River Stone* (`+5 diplomacy with Hashirama or Madara`; duplicate guard: `+60 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-HSM-02` (Two Fathers on the Bank).
  - *Death / Casualty:* If you betrayed the meeting, a clan escort dies in the ensuing ambush (`arc.hsm.river_bloodshed = true`), accelerating Madara's Sharingan trauma.
  - *Capture:* Getting caught snooping by Uchiha scouts leads to a brief interrogation by Tajima Uchiha before release.
  - *Mercy:* Hiding a wounded boy from either clan's patrol earns lifelong loyalty from his brothers.
  - *Failure / Retreat:* `1 QC`, `50 XP`; you hear rumors of the river ambush later and enter `ARC-HSM-02` from the sidelines.

#### `ARC-HSM-02`: Two Fathers on the Bank
- **Era & Year Window:** Warring States Era (`KY -20` to `KY -16`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`, `portraits/tobirama.png`, `portraits/izuna.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-01` or `KY -20..-16`. `friend` lets you throw a warning pebble before the blades cross; `broken_promise` puts you on the opposing side of the riverbank.
- **Scene Premise:** The secret is out. Butsuma Senju and Tajima Uchiha step from opposite tree lines with Tobirama and Izuna at their flanks, turning the childhood crossing into a knife-edge standoff where one twitch means four dead boys.
- **Consequential Decisions:**
  1. **Step into the water between the fathers and drop your weapons** (*Check: Willpower >= 18 & Charisma >= 16*) — Your reckless nerve shocks both patriarchs long enough for Hashirama and Madara to break the deadlock without bloodshed. *Flags:* `arc.hsm.broke_deadlock = true`, `trust.hashirama += 20`, `trust.madara += 10`.
  2. **Deflect a hidden kunai aimed at Izuna's flank** (*Check: Speed >= 18*) — Madara's eyes flare scarlet as he sees you save his little brother; he never forgets the debt. *Flags:* `arc.hsm.saved_izuna_bank = true`, `trust.madara += 25`, `rel.madara = "sworn_brother"`.
  3. **Shield young Tobirama from Tajima's feint** (*Check: Taijutsu >= 18*) — Tobirama nods once in grim respect; Hashirama owes you a blood debt. *Flags:* `arc.hsm.shielded_tobirama = true`, `trust.hashirama += 20`, `trust.tobirama += 15`.
  4. **Stay hidden in the reeds and map both clans' formations** (*Check: Stealth >= 18*) — You gather priceless tactical intel while Madara severs his friendship with Hashirama. *Flags:* `arc.hsm.mapped_formations = true`, `S.intel += 15`.
  5. **Sound your clan's war-horn to summon reinforcements** (*Check: None*) — The standoff erupts into a bloody skirmish; both sides pull back cursing your name. *Flags:* `arc.hsm.bank_skirmish = true`, `trust.hashirama -= 15`.
- **Rewards:** `3 QC`, `190 XP`, `260 ryō`; passive *Riverbank Poise* (`+5% resistance to intimidation/genjutsu`; duplicate guard: `+80 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-HSM-03` (Crown of the Forest).
  - *Death / Casualty:* Triggering the skirmish kills a young clan cousin (`arc.hsm.cousin_lost = true`), deepening Warring States grief.
  - *Capture:* Taking a heavy hit while stepping between the patriarchs results in brief capture by the opposing clan until exchanged.
  - *Mercy:* Letting Izuna recover his dropped tantō without striking earns a private truce in `ARC-HSM-04`.
  - *Failure / Retreat:* `1 QC`, `75 XP`; the feud explodes into open clan war.

#### `ARC-HSM-03`: Crown of the Forest
- **Era & Year Window:** Warring States Era (`KY -14` to `KY -9`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/mito.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-02` or `KY -14..-9`. `friend` unlocks private training beside Hashirama's growing Wood Release; `clan_senju` eligible for **Mid-Quest Awakening Check** (`AWK-07` Wood Release Sprout).
- **Scene Premise:** Years of war have hardened Hashirama into the Senju clan head, and his rare Wood Release now reshapes valleys overnight. On a scorched frontier hill, rival clans and Uzushio envoys watch closely as Hashirama tries to turn a battlefield into a sanctuary—while Uchiha fire-teams close in to burn the new saplings.
- **Consequential Decisions:**
  1. **Channel chakra into Hashirama's perimeter barrier as fire-teams strike** (*Check: Ninjutsu >= 22*; triggers `AWK-07` Wood Release Sprout if eligible) — A living canopy bursts across the hill, shielding fifty civilians and proving peace can be defended. *Flags:* `arc.hsm.forest_held = true`, `trust.hashirama += 20`.
  2. **Escort Mito Uzumaki safely through the smoke to seal the flank** (*Check: Speed >= 22*) — Mito's adamantine chains lock down the ambushers; the Senju–Uzumaki marriage alliance is cemented early. *Flags:* `arc.hsm.mito_escorted = true`, `rel.mito = "friend"`, `trust.hashirama += 15`.
  3. **Infiltrate the Uchiha fire-team camp to extinguish their oil reserves** (*Check: Stealth >= 24*) — You sabotage the raid without killing a single Uchiha, winning Hashirama's awe. *Flags:* `mercy.ARC-HSM-03 = true`, `arc.hsm.bloodless_sabotage = true`.
  4. **Urge Hashirama to counterattack and crush the Uchiha ridge completely** (*Check: None*) — Hashirama refuses, reminding you that slaughter only breeds new orphans; your ruthlessness cools his trust. *Flags:* `arc.hsm.urged_slaughter = true`, `trust.hashirama -= 15`.
  5. **Abandon the saplings to save the supply wagons** (*Check: None*) — The hill burns to ash, forcing the Senju to retreat ten miles south. *Flags:* `arc.hsm.hill_burned = true`, `trust.hashirama -= 10`.
- **Rewards:** `4 QC`, `270 XP`, `400 ryō`; technique *Earth/Water Fusion Primer* or *Wood Clone* (if `kg_wood_release`; duplicate guard: `+120 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-HSM-04` (The Blood-Red Truce).
  - *Death / Casualty:* Failing to shield the hill kills an Uzushio envoy (`arc.hsm.envoy_dead = true`), straining Senju–Uzumaki ties.
  - *Capture:* Being caught during camp infiltration places you before Madara as a captive (`S.captive = "clan_uchiha"`), unlocking direct dialogue with him.
  - *Mercy:* Bloodless sabotage (`mercy.ARC-HSM-03`) lowers Uchiha hostility during the `KY -1` surrender talks.
  - *Failure / Retreat:* `1 QC`, `100 XP`; war grinds on with heavier casualties.

#### `ARC-HSM-04`: The Blood-Red Truce
- **Era & Year Window:** Late Warring States (`KY -3` to `KY -1`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`, `portraits/tobirama.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-03`. Checks `arc.tob.izuna_spared_alt` from Arc 1 (if Izuna survived, Madara's bargaining demands shift dramatically).
- **Scene Premise:** After a day-long battle that flattens a mountain range, Madara lies pinned beneath Hashirama's wooden clone. Broken and grieving, Madara offers one monstrous condition for peace: Hashirama must kill Tobirama—or himself—to prove his sincerity.
- **Consequential Decisions:**
  1. **Stand beside Hashirama as he raises the kunai to his own chest and speak of the Naka River** (*Check: `arc.hsm.river_third_witness = true` or Charisma >= 26*) — Your words break through Madara's grief a heartbeat sooner; Madara seizes Hashirama's wrist and accepts the truce with genuine warmth. *Flags:* `arc.hsm.warm_truce = true`, `trust.hashirama += 25`, `trust.madara += 20`.
  2. **Restrain Tobirama from leaping in and ruining the surrender** (*Check: Strength >= 24 or `rel.tobirama = "friend"`*) — Tobirama glares murderously but holds his steel; the Senju–Uchiha pact is sealed. *Flags:* `arc.hsm.restrained_tobirama = true`, `arc.hsm.truce_signed = true`.
  3. **Offer yourself as a sworn peace-hostage to the Uchiha clan instead** (*Check: Willpower >= 26*) — Both leaders are stunned; Madara accepts the symbolic gesture, sparing Hashirama's self-wounding. *Flags:* `arc.hsm.peace_hostage = true`, `S.rep += 30`, `rel.madara = "sworn_brother"`.
  4. **Strike Madara while he is pinned to end the threat forever** (*Check: Speed >= 26*) — Hashirama physically blocks your blade in horror; the truce collapses into a bitter war of attrition. *Flags:* `arc.hsm.tried_kill_madara = true`, `rel.hashirama = "blood_feud"`, `rel.madara = "blood_feud"`.
  5. **Watch in silence and let history take its canon course** (*Check: None*) — Madara stops Hashirama's blade himself; the truce holds, though fragile. *Flags:* `arc.hsm.canon_truce = true`.
- **Rewards:** `5 QC`, `380 XP`, `550 ryō`; passive *Witness of the Handshake* (`+10% diplomacy with Senju & Uchiha`; duplicate guard: `+150 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes directly to `ARC-HSM-05` (Raising the Leaf).
  - *Death / Casualty:* Attempting to kill Madara triggers a Susanoo ribcage backlash that cripples you (`S.health -= 35`) and kills a Senju captain.
  - *Capture:* Serving as peace-hostage temporarily places you inside the Uchiha compound (`arc.hsm.uchiha_guest = true`), giving you unique insight into the stone tablet in `ARC-HSM-07`.
  - *Mercy:* Preventing Tobirama from striking a wounded Uchiha elder earns Uchiha clan gratitude.
  - *Failure / Retreat:* `2 QC`, `140 XP`; the truce is delayed by a winter before both exhausted clans sign anyway.

#### `ARC-HSM-05`: Raising the Leaf
- **Era & Year Window:** Founding Era (`KY 0`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`
- **Prerequisites & Relationship States:** `KY 0` (Founding of Konoha) or completed `ARC-HSM-04`. `friend` / `sworn_brother` with both lets you join them atop the monument cliff overlooking the new valley.
- **Scene Premise:** From a high cliff overlooking the virgin forest, Madara holds a single leaf with a hole in it and names the new settlement *Konohagakure*. Below, carpenters, Sarutobi scouts, and Shimura builders lay the first foundations—while skeptical clan chiefs test whether the peace is real.
- **Consequential Decisions:**
  1. **Mediate the land-allotment dispute between the Uchiha, Hyūga, and Nara delegations** (*Check: Intelligence >= 24*) — Every clan receives prime valley ground; Konoha's walls rise twice as fast. *Flags:* `arc.hsm.fair_allotment = true`, `S.rep += 20`.
  2. **Help Hashirama raise the Hokage Tower foundations with chakra infusion** (*Check: Ninjutsu >= 24*) — The timber framework blooms in an afternoon; Hashirama laughs and invites you to his inner council. *Flags:* `arc.hsm.built_tower = true`, `trust.hashirama += 20`.
  3. **Walk the outer perimeter with Madara and listen to his doubts about permanence** (*Check: Charisma >= 24*) — Madara confesses he fears the Uchiha will be sidelined; your empathy delays his disillusionment. *Flags:* `arc.hsm.listened_madara = true`, `trust.madara += 20`.
  4. **Suggest carving both Hashirama's and Madara's faces onto the cliff** (*Check: Charisma >= 28*) — Hashirama beams; even Madara is momentarily moved before deflecting with a dry smirk. *Flags:* `arc.hsm.twin_monument_idea = true`, `world.madara_doubt -= 20`.
  5. **Focus purely on fortifying the outer watchtowers against Fire-border raiders** (*Check: None*) — You repel an early bandit probe cleanly, earning military honors. *Flags:* `arc.hsm.secured_walls = true`, `S.warMerit += 1`.
- **Rewards:** `4 QC`, `350 XP`, `600 ryō`; item *Founding Leaf Medallion* (`+5 all social checks in Konoha`; duplicate guard: `+300 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-HSM-06` (Shadow of the Stone Tablet).
  - *Death / Casualty:* A border raider ambush kills a civilian carpenter if perimeter security is ignored (`arc.hsm.builder_dead = true`).
  - *Capture:* Capturing a spy from the Land of Earth reveals Iwagakure's plans to copy the village system.
  - *Mercy:* Letting the Iwa spy leave with a message of peace from Hashirama improves early diplomatic standing.
  - *Failure / Retreat:* `1 QC`, `130 XP`; the village still forms, but clan quarters remain segregated.

#### `ARC-HSM-06`: Shadow of the Stone Tablet
- **Era & Year Window:** Founding Era (`KY 0` to `KY 1`)
- **Portrait File(s):** `portraits/madara.png`, `portraits/hashirama.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-05`. If `clan_uchiha` or `rel.madara = "sworn_brother"`, Madara invites you down into the Naka Shrine basement; otherwise you investigate his midnight disappearances.
- **Scene Premise:** Beneath the seventh tatami mat of the Naka Shrine, Madara stares at an ancient stone tablet only the Mangekyō can fully read—its ink subtly altered by an unseen hand to preach endless conflict and a dream-world moon. Madara asks whether you believe true peace can ever exist between men who cannot truly understand each other.
- **Consequential Decisions:**
  1. **Challenge the tablet's authenticity—point out the chakra residue of tampering** (*Check: Perception >= 30 & Intelligence >= 28*) — Madara freezes, running a gloved hand over the carved lines; doubt cracks his obsession, opening the **Alt-History Reconciliation Path** in `ARC-HSM-09`. *Flags:* `arc.hsm.tablet_doubted = true`, `world.madara_doubt -= 35`.
  2. **Bring Hashirama down to the shrine for an honest midnight confrontation** (*Check: Charisma >= 26*) — The two old friends argue until dawn; Madara still threatens to leave, but without pure hatred. *Flags:* `arc.hsm.shrine_confrontation = true`, `trust.hashirama += 15`.
  3. **Pledge yourself to Madara's vision of absolute order** (*Check: None*) — Madara marks you as a confidant and teaches you an Uchiha fire-barrier technique, turning Konoha's Senju council against you. *Flags:* `arc.hsm.sided_madara = true`, `rel.madara = "sworn_brother"`, `rel.tobirama = "blood_feud"`.
  4. **Copy the tablet's readable passages and report them to the Hokage** (*Check: Stealth >= 26*) — Hashirama mourns his friend's spiraling isolation; Madara discovers the breach and severs ties with you. *Flags:* `arc.hsm.copied_tablet = true`, `rel.madara = "broken_promise"`.
  5. **Seal the shrine entrance and refuse to let Madara leave alone** (*Check: Combat Tier A+*) — You cross blades with Madara in the dark; he knocks you aside effortlessly with Susanoo's ribcage and departs Konoha. *Flags:* `arc.hsm.fought_at_shrine = true`, `S.health -= 25`.
- **Rewards:** `5 QC`, `450 XP`, `700 ryō`; passive *Tablet Scholar* (`+8% Genjutsu resistance`; duplicate guard: `+180 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-HSM-07` (The Chains of Nine Tails).
  - *Death / Casualty:* A shrine guard who stumbles upon Madara's departure is killed unless you intervene (`arc.hsm.shrine_guard_dead = true`).
  - *Capture:* If you side with Madara and get caught by Tobirama's scouts, you are jailed briefly before Hashirama pardons you.
  - *Mercy:* Knocking out the shrine guard yourself so Madara doesn't kill him preserves innocence on both sides.
  - *Failure / Retreat:* `2 QC`, `170 XP`; Madara slips past the village gates under cover of rain.

#### `ARC-HSM-07`: The Chains of Nine Tails
- **Era & Year Window:** Founding Era (`KY 1`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`, `portraits/mito.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-06`. Checks `rel.mito` and `arc.hsm.tablet_doubted`.
- **Scene Premise:** Months after vanishing, Madara returns on the eastern horizon—not alone, but towering atop the Nine-Tailed Fox, its crimson eyes spiraling with Sharingan hypnosis. Konoha's evacuation bells ring as Hashirama steps forward alone to meet his oldest friend.
- **Consequential Decisions:**
  1. **Coordinate Mito Uzumaki's sealing perimeter to prepare the Nine-Tails' containment** (*Check: Fuinjutsu >= 26 or `clan_uzumaki`*; triggers `AWK-06` Uzumaki Chakra Chains if eligible) — Golden chains anchor the valley rim, ensuring Kurama cannot break toward Konoha's civilians. *Flags:* `arc.hsm.mito_seal_ready = true`, `trust.mito += 25`.
  2. **Evacuate the border villages before the first Tailed Beast Bomb detonates** (*Check: Speed >= 28*) — You pull hundreds of civilians clear as mountains vaporize behind you. *Flags:* `arc.hsm.civilians_evacuated = true`, `S.rep += 30`.
  3. **Ride out to the valley rim with Hashirama as his battlefield spotter** (*Check: Combat Tier S or `rel.hashirama = "friend"`*) — You witness the clash of *Wood Golem* and *Majestic Attire: Susanoo* firsthand. *Flags:* `arc.hsm.valley_witness = true`, `trust.hashirama += 20`.
  4. **Attempt to shatter Madara's genjutsu hold on the Nine-Tails directly** (*Check: Genjutsu >= 32*) — A sliver of chakra disrupts the fox's rhythm for three precious seconds, saving Hashirama from a direct blast. *Flags:* `arc.hsm.disrupted_kyubi = true`, `S.health -= 25`.
  5. **Hold the Konoha main gate with Tobirama against opportunistic raiders** (*Check: None*) — You secure the village interior while the earth shakes twenty miles away. *Flags:* `arc.hsm.held_gate = true`, `trust.tobirama += 15`.
- **Rewards:** `6 QC`, `580 XP`, `950 ryō`; passive *Titanic Shockwave Endurance* (`+10% damage reduction vs S-rank jutsu`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes immediately into `ARC-HSM-08` (The Valley of the End).
  - *Death / Casualty:* Failing civilian evacuation costs a border hamlet (`arc.hsm.hamlet_lost = true`, `S.trauma += 15`).
  - *Capture:* None (cataclysmic battle), though being knocked unconscious leaves you rescued by Mito's medics.
  - *Mercy:* Rescuing an injured Uchiha loyalist who followed Madara out of desperation earns his testimony in `ARC-HSM-09`.
  - *Failure / Retreat:* `2 QC`, `220 XP`; you reach the Valley only as the waterfall begins to carve itself.

#### `ARC-HSM-08`: The Valley of the End
- **Era & Year Window:** Founding Era (`KY 1`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/madara.png`
- **Prerequisites & Relationship States:** Completed `ARC-HSM-07`. If `arc.hsm.tablet_doubted = true` AND `arc.hsm.warm_truce = true`, unlocks the rare **Alt-History Surrender & Redemption Branch**.
- **Scene Premise:** Rain pours into a freshly carved gorge where two bruised gods stagger through mud and shattered cedar. Both are out of chakra; Hashirama's wood clone stands ready for the final stab through Madara's chest—the moment that will either scar shinobi history for eighty years or change it forever.
- **Consequential Decisions:**
  1. **Call out the tampered tablet evidence and step between the broken friends** (*Check: `arc.hsm.tablet_doubted = true` & Charisma >= 32*) — Madara drops his gunbai, staring at his shaking hands; Hashirama weeps and catches him before he collapses. **ALT-HISTORY:** Madara survives openly in exile/house-reconciliation, averting the Izanagi fake-death and Akatsuki's future manipulation! *Flags:* `S.saved.char_madara_uchiha = 1`, `arc.hsm.madara_redeemed = true`, `world.madara_exile_peace = true`.
  2. **Stand witness as Hashirama delivers the canon fatal blow through Madara's back** (*Check: None*) — Hashirama falls to his knees in the rain, whispering that he will protect the village even at the cost of his friend. *Flags:* `arc.hsm.canon_valley = true`, `dead.char_madara_uchiha = true` (official record).
  3. **Inspect Madara's body after the fight and notice the timed Izanagi seal on his right eye** (*Check: Perception >= 34 or `kg_sharingan`*) — You catch the eye-seal before Tobirama seals the corpse; you can either destroy the trigger (truly ending Madara forever) or alert Hashirama. *Flags:* `arc.hsm.caught_izanagi = true`, `world.izanagi_foiled = true`.
  4. **Help Mito seal the exhausted Nine-Tails into herself at the waterfall's edge** (*Check: Fuinjutsu >= 28*) — Mito becomes Konoha's first Jinchūriki without collateral casualties. *Flags:* `arc.hsm.sealed_kurama_clean = true`, `trust.mito += 30`.
  5. **Secretly recover Madara's discarded Gunbai war-fan before scavengers arrive** (*Check: Stealth >= 28*) — You secure a legendary S-rank weapon (or turn it over to the Hokage vault). *Flags:* `arc.hsm.recovered_gunbai = true`.
- **Rewards:** `7 QC`, `750 XP`, `1,400 ryō`; passive *Echo of the Final Valley* (`+10% max chakra`; duplicate guard: `+280 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Canon or Alt-History):* Advances to `ARC-HSM-09` (Weight of the Five Kage).
  - *Death / Casualty:* Canon records Madara's death (unless `caught_izanagi` kills him truly or `madara_redeemed` saves him); Hashirama's life force is permanently taxed.
  - *Capture:* In the redemption route, Madara voluntarily submits to Konoha custody pending council trial.
  - *Mercy:* Sparing Madara's life after foiling Izanagi unlocks a secret prison-cell dialogue in `ARC-HSM-09`.
  - *Failure / Retreat:* `3 QC`, `280 XP`; you arrive after the duel ends and help carry an unconscious Hashirama home.

#### `ARC-HSM-09`: Weight of the Five Kage
- **Era & Year Window:** Founding Era (`KY 7`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/tobirama.png`
- **Prerequisites & Relationship States:** `KY 7` (First Five Kage Summit) or completed `ARC-HSM-08`. `friend` / `sworn_brother` with Hashirama lets you sit behind his chair as Konoha's aide.
- **Scene Premise:** At the first Five Kage Summit, Hashirama shocks every leader by bowing his head to the floor and offering to distribute the Tailed Beasts to maintain global balance—while Tobirama insists the villages pay for them, and the First Kazekage demands fertile land instead of a monster.
- **Consequential Decisions:**
  1. **Support Hashirama's humble bow with a binding non-aggression charter** (*Check: Charisma >= 30*) — The other Kage lower their guards; the First War is delayed and Konoha's diplomatic prestige soars. *Flags:* `arc.hsm.summit_charter = true`, `S.rep += 30`.
  2. **Back Tobirama's demand for hard currency and border guarantees** (*Check: Intelligence >= 28*) — Konoha's treasury overflows, funding the Academy and walls, though Kumo and Iwa leave resentful. *Flags:* `arc.hsm.summit_hardball = true`, `S.ryo += 1000`, `trust.tobirama += 20`.
  3. **Intercept a rogue assassin sent by a war-profiteering Daimyō faction** (*Check: Perception >= 30*) — You neutralize the sniper on the summit roof, preventing the summit from collapsing into immediate war. *Flags:* `arc.hsm.summit_assassin_stopped = true`, `S.warMerit += 2`.
  4. **Broker a side-agreement with Sunagakure for grain shipments alongside Shukaku** (*Check: Diplomacy/Rep >= 50*) — Suna signs peacefully, preventing Suna–Konoha border raids for decades. *Flags:* `arc.hsm.suna_grain_pact = true`, `world.suna_friendly = true`.
  5. **Advise Hashirama to keep all Tailed Beasts under Konoha's sole custody** (*Check: None*) — Hashirama refuses, warning that absolute monopoly invites a coalition war; the other Kage walk out furious. *Flags:* `arc.hsm.monopoly_pushed = true`, `world.ww1_harsher = true`.
- **Rewards:** `6 QC`, `650 XP`, `1,200 ryō`; technique *Sage Art: Gracious Deity Gates (Fragment)* or passive *Kage Summit Envoy* (`+12% cross-village standing`; duplicate guard: `+250 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-HSM-10` (The Last Leaf of the First).
  - *Death / Casualty:* Failing to stop the roof sniper kills an Iwa aide (`arc.hsm.summit_blood = true`), igniting early First War hostilities.
  - *Capture:* Capturing the sniper alive exposes rogue warlords and strengthens the Five Kage treaty.
  - *Mercy:* Letting the young assassin surrender and testify before the Kage cements Hashirama's philosophy of forgiveness.
  - *Failure / Retreat:* `2 QC`, `240 XP`; the summit breaks up early without formal signatures.

#### `ARC-HSM-10`: The Last Leaf of the First
- **Era & Year Window:** First Shinobi World War (`KY 24` to `KY 26`)
- **Portrait File(s):** `portraits/hashirama.png`, `portraits/tobirama.png`, `portraits/mito.png`, `portraits/madara.png` (if redeemed)
- **Prerequisites & Relationship States:** Completed `ARC-HSM-09` or `KY 24–26`. Recognizes `arc.hsm.madara_redeemed` (if true, Madara visits Hashirama's sickbed one final time!).
- **Scene Premise:** The God of Shinobi is dying—not to an enemy blade, but to the cellular toll of decades of regeneration and war. In a quiet courtyard beneath blooming cherry trees, Hashirama asks you to carry one final message to the children who will inherit Konoha.
- **Consequential Decisions:**
  1. **Swear to uphold the Will of Fire and record Hashirama's living memoirs for the Academy** (*Check: None*) — Hashirama smiles warmly and entrusts you with his personal wooden necklace charm. *Flags:* `arc.hsm.will_of_fire_heir = true`, `S.rep += 35`.
  2. **Bring Tobirama (and Madara, if redeemed) to his bedside for a final reconciliation** (*Check: `rel.tobirama != "blood_feud"`*) — The founders part without bitterness; Tobirama vows to protect the Uchiha fairly as Second Hokage. *Flags:* `arc.hsm.founders_reconciled = true`, `world.uchiha_tension -= 20`.
  3. **Ask Hashirama for his final lesson in Sage Mode stillness** (*Check: Ninjutsu >= 34 & Perception >= 32*; triggers `AWK-08` Sage Mode Breakthrough if eligible) — Under the cherry blossoms, you sense natural energy flowing through the roots of Konoha itself. *Flags:* `arc.hsm.sage_lesson = true`.
  4. **Stand guard over his funeral procession as foreign spies test Konoha's grief** (*Check: Combat Tier S*) — You repel a Kumo/Iwa recon squad silently so the village can mourn in peace. *Flags:* `arc.hsm.funeral_guarded = true`, `S.warMerit += 3`.
  5. **Keep Hashirama's private confession about Madara sealed in your journal forever** (*Check: None*) — You preserve the myth of the unbreakable First Hokage to keep morale high. *Flags:* `arc.hsm.secret_kept = true`.
- **Rewards:** `8 QC`, `950 XP`, `2,000 ryō`; item *First Hokage's Crystal Necklace* (`+15% Bijū suppression & chakra recovery`; duplicate guard: `+350 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 2; Hashirama passes peacefully (`dead.char_hashirama_senju = true`, `rel.hashirama = "deceased"`), and his legacy buffs Konoha through Arc 3 & Arc 4.
  - *Death / Casualty:* Hashirama's death is canon-fixed at `KY 26`; failing the funeral guard costs two Konoha sentries.
  - *Capture:* Capturing a foreign spy at the funeral exposes early First War infiltration maps.
  - *Mercy:* Releasing a captured scout who came only to pay respects to Hashirama spreads Konoha's honor abroad.
  - *Failure / Retreat:* `3 QC`, `350 XP`; you arrive at the funeral stone after the rain has cleared.

---

### Arc 3: The Sannin — Jiraiya, Tsunade & Orochimaru — *2nd War Rain Front → Diverging Loyalties*
**Primary Portraits:** `portraits/jiraiya.png`, `portraits/tsunade.png`, `portraits/orochimaru.png` | **Supporting Portraits:** `portraits/hiruzen.png`, `portraits/hanzo.png`, `portraits/danzo.png`
**Era Span:** `KY 36` (Early Second War) → `KY 54` (Orochimaru's Defection & Tsunade's Departure)

---

#### `ARC-SAN-01`: Three Bells Under the Third
- **Era & Year Window:** Second War Prelude (`KY 36` to `KY 38`)
- **Portrait File(s):** `portraits/jiraiya.png`, `portraits/tsunade.png`, `portraits/orochimaru.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** Age `>= 10` in `KY 36–38`. Shared Academy intake sets `rel.tsunade / jiraiya / orochimaru = "classmate"` (per `docs/quests.md`); players from other villages meet them on a joint border escort instead.
- **Scene Premise:** Third Hokage Hiruzen Sarutobi pairs you with his three brightest—and most volatile—students for a live-fire border drill: loudmouthed Jiraiya, iron-fisted Tsunade, and whisper-quiet Orochimaru. Before the drill ends, a genuine Iwagakure recon squad crosses the ridge.
- **Consequential Decisions:**
  1. **Coordinate a flanking ambush with Orochimaru's snake-scouts** (*Check: Stealth >= 18*) — The Iwa squad is neutralized in ninety seconds; Orochimaru smiles thinly, intrigued by your precision. *Flags:* `arc.san.drill_oro = true`, `rel.orochimaru = "friend"`, `trust.orochimaru += 18`.
  2. **Back up Jiraiya when he recklessly draws the enemy captain's fire** (*Check: Speed >= 18*) — You save Jiraiya from a boulder trap; he slaps your back hard enough to bruise and calls you his best drinking buddy. *Flags:* `arc.san.drill_jiraiya = true`, `rel.jiraiya = "friend"`, `trust.jiraiya += 20`.
  3. **Cover Tsunade while she stabilizes a wounded Konoha scout under fire** (*Check: Taijutsu >= 18*) — Tsunade's chakra-enhanced punch shatters the enemy's cover while you shield her patient. *Flags:* `arc.san.drill_tsunade = true`, `rel.tsunade = "friend"`, `trust.tsunade += 20`.
  4. **Take command and unite all three egos into a single formation** (*Check: Charisma >= 22*) — Even Hiruzen raises an eyebrow as all three students follow your callouts. *Flags:* `arc.san.united_trio = true`, `trust.jiraiya += 10`, `trust.tsunade += 10`, `trust.orochimaru += 10`.
  5. **Pull back to the watchtower and wait for Hiruzen's backup** (*Check: None*) — Zero casualties, but Orochimaru calls you timid and Tsunade scoffs. *Flags:* `arc.san.drill_cautious = true`, `trust.orochimaru -= 8`.
- **Rewards:** `3 QC`, `200 XP`, `300 ryō`; passive *Three-Way Synergy* (`+5% squad combat bonus`; duplicate guard: `+80 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SAN-02` (Mud and Poison in Amegakure).
  - *Death / Casualty:* Failing to shield the wounded scout results in his death (`arc.san.scout_died = true`), igniting Tsunade's obsession with battlefield medics.
  - *Capture:* Getting isolated by Iwa earth-walls leads to brief capture before Jiraiya's toad summon smashes the cell.
  - *Mercy:* Sparing a young Iwa genin earns a quiet nod from Jiraiya and a cold stare from Orochimaru.
  - *Failure / Retreat:* `1 QC`, `80 XP`; Hiruzen still deploys you with the trio to the Rain front in `ARC-SAN-02`.

#### `ARC-SAN-02`: Mud and Poison in Amegakure
- **Era & Year Window:** Second Shinobi World War (`KY 38` to `KY 40`)
- **Portrait File(s):** `portraits/tsunade.png`, `portraits/jiraiya.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-01` or `KY 38–40` during `ww2`. `friend` with Tsunade grants early antidote access; `friend` with Orochimaru unlocks venom-sampling side objectives.
- **Scene Premise:** The Second War turns the Land of Rain into a drowned graveyard. Suna's Chiyo has unleashed a new nerve toxin across the trenches, and Konoha's forward camp is choking on yellow mist while Tsunade furiously mixes counter-agents by lantern light.
- **Consequential Decisions:**
  1. **Harvest fresh venom samples from a Suna puppet ambush for Tsunade's antidote** (*Check: Speed >= 22 & Medical >= 16*) — Tsunade synthesizes the cure in two hours, saving an entire platoon and pioneering the four-man medic-nin doctrine. *Flags:* `arc.san.antidote_complete = true`, `trust.tsunade += 25`, `world.medic_doctrine = true`.
  2. **Hold the flooded trench alongside Jiraiya against Chiyo's puppet wave** (*Check: Combat Tier B+*) — Fire and oil light up the rain; you earn war merit and Jiraiya's fierce loyalty. *Flags:* `arc.san.trench_held = true`, `S.warMerit += 2`, `trust.jiraiya += 18`.
  3. **Let Orochimaru test an experimental counter-toxin on captured Suna scouts** (*Check: None*) — The cure works twice as fast, but Tsunade is disgusted and refuses to speak to Orochimaru for months. *Flags:* `arc.san.oro_human_test = true`, `trust.orochimaru += 20`, `trust.tsunade -= 20`.
  4. **Infiltrate Suna's supply ridge to burn their poison flasks before dawn** (*Check: Stealth >= 24*) — You cripple Suna's offensive without alerting Chiyo's elite guard. *Flags:* `arc.san.poison_burned = true`, `S.rep += 15`.
  5. **Order an emergency evacuation of the trench to save healthy fighters** (*Check: None*) — The trench falls to Suna, leaving the poisoned wounded behind. *Flags:* `arc.san.trench_abandoned = true`, `trust.tsunade -= 15`, `S.trauma += 10`.
- **Rewards:** `4 QC`, `310 XP`, `450 ryō`; technique *Mystical Palm Technique* (`B-rank` medical) or *Poison Antidote Kit* (duplicate guard: `+120 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-SAN-03` (The Salamander's Naming).
  - *Death / Casualty:* Abandoning the trench kills four Konoha genin (`arc.san.trench_deaths = true`).
  - *Capture:* Being caught by Chiyo's chakra strings puts you in Suna captivity (`S.captive = "village_suna"`) until Orochimaru's raid frees you.
  - *Mercy:* Giving spare antidote to a dying Suna puppet-master earns Chiyo's grudging respect later in the war.
  - *Failure / Retreat:* `1 QC`, `110 XP`; the squad limps into the Rain highlands battered for `ARC-SAN-03`.

#### `ARC-SAN-03`: The Salamander's Naming
- **Era & Year Window:** Second Shinobi World War (`KY 43`)
- **Portrait File(s):** `portraits/hanzo.png`, `portraits/jiraiya.png`, `portraits/tsunade.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-02` or `KY 43` on the Rain front. Triggers **Mid-Quest Awakening Check** (`AWK-11` Summoning Blood Pact) if player has no summoning contract yet.
- **Scene Premise:** Bodies of Konoha shinobi litter a cratered ridge as Hanzō of the Salamander stands atop giant Ibuse, venomous mist curling around his respirator. Only Jiraiya, Tsunade, Orochimaru, and you remain standing—out of chakra, bleeding, and staring death in the face.
- **Consequential Decisions:**
  1. **Bite your thumb and slam a desperate Summoning Pact beside the trio** (*Check: Ninjutsu >= 26*; triggers `AWK-11` Summoning Blood Pact) — Your summon breaks Ibuse's poison cloud; Hanzō's eyes widen as he names the three *Konoha's Sannin*—and remembers your name beside theirs. *Flags:* `arc.san.sannin_named_four = true`, `S.rep += 35`, `rel.jiraiya = "sworn_brother"`.
  2. **Coordinate a three-point distraction so Tsunade can land a shattering ground-crack** (*Check: Speed >= 26*) — The crater collapses beneath Ibuse; Hanzō concedes the ridge out of respect and spares all four of you. *Flags:* `arc.san.hanzo_respect = true`, `trust.tsunade += 20`.
  3. **Dive in front of a poisoned kusarigama aimed at Orochimaru's throat** (*Check: Taijutsu >= 26*) — You take brutal toxin damage (`S.health -= 25`), and for one rare second Orochimaru looks genuinely shaken by human loyalty. *Flags:* `arc.san.saved_orochimaru = true`, `rel.orochimaru = "sworn_brother"`.
  4. **Demand Hanzō fight you one-on-one to buy the trio's retreat** (*Check: Combat Tier S*) — Hanzō admires your madness and halts his troops after three exchanges, granting safe passage. *Flags:* `arc.san.hanzo_duel = true`, `S.warMerit += 3`.
  5. **Pop smoke bombs and drag the wounded clear while Hanzō watches** (*Check: None*) — Hanzō lets you flee, mocking your survival as charity; the Sannin title is still born, though your pride stings. *Flags:* `arc.san.smoke_retreat = true`.
- **Rewards:** `6 QC`, `520 XP`, `850 ryō`; title *Rain-Front Survivor* (`+10% poison resistance`; duplicate guard: `+200 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SAN-04` (Three Orphans in the Rain).
  - *Death / Casualty:* Failing Hanzō's duel leaves you near-death (`S.health = 1`) and costs a Konoha medic who drags you out.
  - *Capture:* If Hanzō captures you, he releases you in exchange for Konoha pulling back from northern Ame.
  - *Mercy:* Hanzō's own mercy here echoes when Jiraiya encounters the Ame orphans next.
  - *Failure / Retreat:* `2 QC`, `190 XP`; you regroup at the ruins of a Rain village in `ARC-SAN-04`.

#### `ARC-SAN-04`: Three Orphans in the Rain
- **Era & Year Window:** Second War End (`KY 43` to `KY 45`)
- **Portrait File(s):** `portraits/jiraiya.png`, `portraits/orochimaru.png`, `portraits/tsunade.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-03`. `rel.orochimaru` vs `rel.jiraiya` shapes the moral clash over three starving Ame children (Yahiko, Nagato, and Konan).
- **Scene Premise:** Walking through a ruined Rain hamlet after Hanzō's truce, three ragged orphans beg for rations. Orochimaru reaches for his kunai with clinical pity—*"Better to kill them cleanly now than let them suffer"*—while Jiraiya steps between them and offers his bread.
- **Consequential Decisions:**
  1. **Stay behind with Jiraiya for a season to teach the three orphans survival jutsu** (*Check: Ninjutsu >= 24*) — You witness Nagato's faint purple Rinnegan flicker and help Yahiko dream of peace; you earn Jiraiya's deepest bond and alter Akatsuki's future memory of Konoha. *Flags:* `arc.san.trained_ame_orphans = true`, `world.ame_orphans_fond = true`, `trust.jiraiya += 25`.
  2. **Block Orochimaru's kunai and debate him openly in the rain** (*Check: Willpower >= 24*) — Orochimaru lowers his blade with a cold smirk: *"Sentimentality is a disease, my friend."* The philosophical rift widens. *Flags:* `arc.san.rebuked_oro = true`, `rel.orochimaru = "rival"`, `trust.tsunade += 15`.
  3. **Give the children rations and escort them to a neutral border monastery** (*Check: Charisma >= 20*) — The orphans survive safely without war-zone exposure, though Jiraiya stays anyway to watch over them. *Flags:* `mercy.ARC-SAN-04 = true`, `arc.san.orphans_sheltered = true`.
  4. **Agree with Orochimaru's cold logic and walk away without intervening** (*Check: None*) — Jiraiya stops Orochimaru himself, looking at you with quiet disappointment. *Flags:* `arc.san.cold_shoulder = true`, `trust.jiraiya -= 20`, `trust.orochimaru += 15`.
  5. **Secretly report Nagato's strange ringed eyes to Konoha intelligence** (*Check: Perception >= 28*) — Danzō files the report away for years later, setting a darker trap for Yahiko's future Akatsuki. *Flags:* `arc.san.reported_rinnegan = true`, `trust.danzo += 20`, `world.danzo_knows_nagato = true`.
- **Rewards:** `4 QC`, `380 XP`, `500 ryō`; passive *Rain-Orphan's Hope* (`+8% morale & ally recovery`; duplicate guard: `+150 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SAN-05` (The Broken Necklace — Nawaki & Dan).
  - *Death / Casualty:* None to the orphans (Jiraiya protects them if you don't), though reporting Nagato causes future Rain-village casualties.
  - *Capture:* Ame bandits try to ambush the orphans' shelter; capturing them secures safe passage back to Konoha.
  - *Mercy:* Sheltering or training the orphans (`world.ame_orphans_fond`) unlocks a softer negotiation option if you ever face Pain/Konan in `KY 77+`.
  - *Failure / Retreat:* `1 QC`, `140 XP`; you return to Konoha ahead of Jiraiya.

#### `ARC-SAN-05`: The Broken Necklace
- **Era & Year Window:** Late Second War (`KY 44` to `KY 45`)
- **Portrait File(s):** `portraits/tsunade.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-04` or `KY 44–45`. `rel.tsunade = "friend"` or `"sworn_brother"` lets you race beside her toward the ambush ridge where Dan Katō is bleeding out.
- **Scene Premise:** Tsunade has already lost her little brother Nawaki to a paper-bomb trap; now her lover Dan Katō lies dying in a mud trench with a ruptured abdomen. Her hands shake so badly she cannot hold her green healing chakra steady, and blood-phobia is taking root in her eyes.
- **Consequential Decisions:**
  1. **Steady Tsunade's trembling hands and pour your own chakra into her Mystical Palm** (*Check: Medical >= 28 & Ninjutsu >= 28*; triggers `AWK-16` Hundred Healings Seal Release if eligible) — **ALT-HISTORY SAVE:** Against impossible odds, Dan's heartbeat stabilizes! Tsunade never develops crippling hemophobia and remains in Konoha. *Flags:* `S.saved.char_dan_kato = curYear()`, `arc.san.dan_saved = true`, `rel.tsunade = "sworn_brother"`, `world.tsunade_stays = true`.
  2. **Shield Tsunade from enemy stragglers while she fights desperately to save Dan** (*Check: Combat Tier A+*) — Canon tragedy: Dan dies in her arms, but you carry both of them out alive and hold her while she breaks. *Flags:* `dead.char_dan_kato = true`, `arc.san.dan_canon_loss = true`, `trust.tsunade += 25`.
  3. **Hunt down the enemy bomber squad responsible for the ambush** (*Check: Speed >= 28*) — You wipe out the bombers in cold rage; Tsunade whispers that vengeance won't bring Dan back. *Flags:* `arc.san.avenged_dan = true`, `S.trauma += 10`.
  4. **Listen to Orochimaru's whisper that death itself can be conquered through forbidden jutsu** (*Check: None*) — Orochimaru plants the seed of immortality research in your mind as Tsunade weeps. *Flags:* `arc.san.oro_temptation = true`, `trust.orochimaru += 18`, `trust.tsunade -= 15`.
  5. **Pull Tsunade forcibly away from the trench before enemy artillery hits** (*Check: Strength >= 24*) — You save Tsunade's life, though she screams that you made her abandon Dan. *Flags:* `dead.char_dan_kato = true`, `rel.tsunade = "broken_promise"`.
- **Rewards:** `5 QC`, `480 XP`, `700 ryō`; technique *Chakra Scalpel* (`A-rank` medical; duplicate guard: `+180 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History or Canon):* Routes to `ARC-SAN-06` (Whispering Snakes Beneath Konoha).
  - *Death / Casualty:* Canon records Dan's death (`dead.char_dan_kato = true`) unless the high medical check saves him.
  - *Capture:* Overextending while hunting the bombers can result in brief enemy encirclement before Jiraiya extracts you.
  - *Mercy:* Sparing a young enemy medic at the trench earns Tsunade's quiet gratitude even in grief.
  - *Failure / Retreat:* `2 QC`, `170 XP`; Tsunade shuts her doors to the village for a year.

#### `ARC-SAN-06`: Whispering Snakes Beneath Konoha
- **Era & Year Window:** Interwar Shadow (`KY 48` to `KY 50`)
- **Portrait File(s):** `portraits/orochimaru.png`, `portraits/danzo.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-05` or `KY 48–50`. Checks `arc.tob.edo_burned` and `world.hashirama_cells_leaked` from Arc 1.
- **Scene Premise:** Missing-person posters paper Konoha's back alleys—genin, civilians, and quiet orphans vanishing without a trace. Following a faint scent of formaldehyde and snake-shedding, you find a sealed steel hatch beneath the Root training grounds where Orochimaru's lantern burns behind frosted glass.
- **Consequential Decisions:**
  1. **Break into the lab, free the test subjects, and gather hard evidence for Hiruzen** (*Check: Stealth >= 28 & Perception >= 26*) — You rescue three prisoners—including a boy carrying faint Wood Release cells (Yamato)—and deliver undeniable proof to the Third Hokage. *Flags:* `arc.san.exposed_oro_early = true`, `arc.san.yamato_rescued = true`, `trust.hiruzen += 25`, `rel.orochimaru = "blood_feud"`.
  2. **Confront Orochimaru alone and beg your old comrade to stop before he crosses the point of no return** (*Check: `rel.orochimaru = "sworn_brother"` & Charisma >= 30*) — Orochimaru hesitates, his golden eyes flickering with the boy he used to be; he shutters the human trials temporarily, opening the **Alt-History Pull-Him-Back Route** in `ARC-SAN-09`. *Flags:* `arc.san.oro_hesitated = true`, `world.oro_redemption_open = true`.
  3. **Accept Orochimaru's offer of a Curse Mark / forbidden enhancement in exchange for silence** (*Check: None*; triggers `AWK-12` Curse Mark Emergence) — Power floods your veins at a terrible price; you become Orochimaru's silent collaborator inside Konoha. *Flags:* `arc.san.aided_oro = true`, `rel.orochimaru = "sworn_brother"`, `S.curseMark = 1`.
  4. **Expose Danzō's Root ledger funding the lab** (*Check: Intelligence >= 28*) — You sever Root's black-budget pipeline to Orochimaru, slowing his experiments by years. *Flags:* `arc.san.severed_root_funds = true`, `rel.danzo = "blood_feud"`.
  5. **Seal the hatch from outside and walk away, unable to betray an old comrade** (*Check: None*) — The experiments continue in deeper tunnels; guilt weighs on your conscience. *Flags:* `arc.san.looked_away = true`, `S.trauma += 10`.
- **Rewards:** `5 QC`, `520 XP`, `800 ryō`; technique *Hidden Shadow Snake Hands* (if allied) or *Barrier Disruption Seal* (if opposed; duplicate guard: `+200 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SAN-07` (The Toad's Prophecy).
  - *Death / Casualty:* A lab trap kills one prisoner if you trip the alarm without stealth (`arc.san.lab_casualty = true`).
  - *Capture:* Failing to escape Orochimaru's snakes puts you strapped to an exam table (`S.captive = "orochimaru"`) until Jiraiya's toad scout tracks your chakra.
  - *Mercy:* Letting Orochimaru's terrified lab assistant testify in exchange for immunity strengthens Hiruzen's warrant.
  - *Failure / Retreat:* `2 QC`, `190 XP`; Orochimaru relocates his lab before ANBU arrive.

#### `ARC-SAN-07`: The Toad's Prophecy
- **Era & Year Window:** Interwar / Early Third War (`KY 50` to `KY 52`)
- **Portrait File(s):** `portraits/jiraiya.png`, `portraits/tsunade.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-06`. `rel.jiraiya = "friend"` or `"sworn_brother"` grants an invitation to Mount Myōboku's mist trail.
- **Scene Premise:** Jiraiya returns from the mountains unusually sober, clutching a half-written manuscript and a prophecy from the Great Toad Sage: a student of his will either bring peace or ruin to the shinobi world. With Orochimaru slipping into darkness and Tsunade drinking away her grief, Jiraiya asks you to help him test the next generation—and master natural energy yourself.
- **Consequential Decisions:**
  1. **Meditate beside Jiraiya under the toad oil waterfall to chase Sage stillness** (*Check: Ninjutsu >= 30 & Willpower >= 28*; triggers `AWK-08` Sage Mode Breakthrough if eligible) — Nature energy locks into your meridian lines; Jiraiya cheers as Fukasaku nods in approval. *Flags:* `arc.san.myoboku_trained = true`, `trust.jiraiya += 25`.
  2. **Travel with Jiraiya to pull Tsunade out of a Tanzaku gambling den before debtors strike** (*Check: Charisma >= 26*; skipped/altered if `world.tsunade_stays = true`) — You clear her debt and remind her that Konoha still needs her medical genius. *Flags:* `arc.san.aided_tsunade_debt = true`, `trust.tsunade += 20`.
  3. **Track down Jiraiya's spy network rumors about Orochimaru's Fourth Hokage ambitions** (*Check: Perception >= 28*) — You uncover Orochimaru's private grudge against Minato Namikaze, warning Hiruzen early. *Flags:* `arc.san.warned_hokage_race = true`, `trust.hiruzen += 15`.
  4. **Co-author field tactics notes for Jiraiya's spy manual** (*Check: Intelligence >= 26*) — Your ciphers become standard Konoha recon code for twenty years. *Flags:* `arc.san.spy_ciphers = true`, `S.rep += 20`.
  5. **Tell Jiraiya prophecies are a distraction from the war already knocking at the gates** (*Check: None*) — Jiraiya sighs, agrees the war comes first, and heads back to the border with you. *Flags:* `arc.san.pragmatic_jiraiya = true`.
- **Rewards:** `5 QC`, `560 XP`, `900 ryō`; technique *Toad Flame Bomb* or *Sage Chakra Primer* (`A-rank`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-SAN-08` (The Hokage's Choosing).
  - *Death / Casualty:* A debt-collector ambush in Tanzaku kills a tavern informant if you fail the fight.
  - *Capture:* Getting caught by rogue mercenaries in Tanzaku requires Tsunade smashing the warehouse wall to free you.
  - *Mercy:* Paying off a desperate gambler's tab alongside Tsunade turns him into an informant for Jiraiya's network.
  - *Failure / Retreat:* `2 QC`, `200 XP`; you return to Konoha as the Third Hokage prepares to name his successor.

#### `ARC-SAN-08`: The Hokage's Choosing
- **Era & Year Window:** Late Third War (`KY 53` to `KY 55`)
- **Portrait File(s):** `portraits/hiruzen.png`, `portraits/orochimaru.png`, `portraits/jiraiya.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-07`. Recognizes `arc.san.exposed_oro_early` and `arc.san.oro_hesitated`.
- **Scene Premise:** Hiruzen prepares to pass the Hokage hat—choosing bright, gentle Minato Namikaze over his own prodigy Orochimaru. In the shadow of the council chamber, Orochimaru's eyes burn with quiet betrayal as ANBU prepare to raid his hidden lab that very night.
- **Consequential Decisions:**
  1. **Lead the ANBU raid alongside Hiruzen to arrest Orochimaru before he escapes** (*Check: Combat Tier S*) — You corner Orochimaru in the bone-lined lab; Hiruzen freezes in grief, forcing you to decide whether to strike the fatal blow or let your old friend flee. *Flags:* `arc.san.raided_oro = true`, `trust.hiruzen += 20`.
  2. **Speak up for Orochimaru on the council floor—only if he submits to full oversight** (*Check: `world.oro_redemption_open = true` & Charisma >= 32*) — Hiruzen agrees to appoint Orochimaru Chief of Research under Jiraiya's watch; Orochimaru's defection is halted! *Flags:* `arc.san.oro_reformed = true`, `world.oro_stayed_konoha = true`, `S.saved.char_orochimaru = curYear()`.
  3. **Warn Orochimaru ten minutes before the ANBU breach** (*Check: Stealth >= 26*) — Orochimaru slips cleanly into the night, leaving you a sealed scroll of S-rank kinjutsu as payment. *Flags:* `arc.san.tipped_oro = true`, `rel.hiruzen = "broken_promise"`, `trust.orochimaru += 30`.
  4. **Guard the Konoha Archive so Orochimaru cannot steal the Scroll of Seals during his flight** (*Check: Perception >= 28*) — You intercept his snake clones at the vault door, preserving Konoha's forbidden secrets. *Flags:* `arc.san.vault_protected = true`, `S.rep += 25`.
  5. **Stand with Jiraiya at the village gate to intercept Orochimaru's escape route** (*Check: Speed >= 30*) — You fight beside Jiraiya at the border ravine, leading directly into `ARC-SAN-09`. *Flags:* `arc.san.gate_pursuit = true`, `trust.jiraiya += 20`.
- **Rewards:** `6 QC`, `640 XP`, `1,100 ryō`; passive *Council Witness* (`+10% village political leverage`; duplicate guard: `+240 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SAN-09` (The Broken Valley of Three).
  - *Death / Casualty:* Two ANBU officers fall to Orochimaru's *Rashōmon* gate during the raid unless you lead the vanguard cleanly.
  - *Capture:* Getting paralyzed by Orochimaru's venom leaves you rescued by Jiraiya at dawn.
  - *Mercy:* Staying your blade when Hiruzen weeps lets Orochimaru flee with a permanent debt of hesitation toward you.
  - *Failure / Retreat:* `2 QC`, `230 XP`; Orochimaru vanishes into the border mist untouched.

#### `ARC-SAN-09`: The Broken Valley of Three
- **Era & Year Window:** Post-Defection (`KY 55` to `KY 57`)
- **Portrait File(s):** `portraits/jiraiya.png`, `portraits/orochimaru.png`, `portraits/tsunade.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-08`. If `world.oro_stayed_konoha = true`, this quest transforms into a joint Sannin defense against a Root assassination plot trying to frame Orochimaru!
- **Scene Premise:** Canon route: In a rain-lashed ravine outside the Land of Fire, Jiraiya begs Orochimaru one last time to come home—and Orochimaru answers with giant snakes and a cold smile. (Alt route if reformed: Danzō's Root squad ambushes Orochimaru's legitimate research convoy, forcing all three Sannin to fight side-by-side one more time.)
- **Consequential Decisions:**
  1. **Fight beside Jiraiya to force Orochimaru to drop his stolen research scrolls** (*Check: Combat Tier S*) — You shatter Manda's flank and recover the stolen Konoha medical records, though Orochimaru slithers away bleeding. *Flags:* `arc.san.recovered_scrolls = true`, `trust.jiraiya += 25`.
  2. **Execute a sealing strike to lock Orochimaru's arms temporarily** (*Check: Fuinjutsu >= 32*) — Orochimaru screams as his hands go numb for months, delaying Otogakure's founding by years. *Flags:* `arc.san.arms_delayed = true`, `world.oto_delayed = true`.
  3. **In the Reformed Alt-Route: Shatter the Root ambush alongside all three Sannin** (*Check: `world.oro_stayed_konoha = true`*) — The legendary trio stands unbroken; Danzō's plot collapses and Konoha enters the next decade with all three Sannin intact. *Flags:* `arc.san.trio_unbroken = true`, `S.rep += 45`.
  4. **Defect alongside Orochimaru into the shadow of the Land of Rice Fields** (*Check: `arc.san.aided_oro = true`*) — You leave Konoha's headband behind, unlocking Sound-village mentor access and dark kinjutsu trees. *Flags:* `arc.san.defected_with_oro = true`, `S.rogue = true`.
  5. **Pull a critically wounded Jiraiya out of the ravine before Orochimaru finishes him** (*Check: Speed >= 30*) — You save Jiraiya's life and carry him back to Konoha's infirmary. *Flags:* `arc.san.saved_jiraiya_ravine = true`, `rel.jiraiya = "sworn_brother"`.
- **Rewards:** `7 QC`, `780 XP`, `1,500 ryō`; technique *Triple-Lock Summoning Counter* (`S-rank`; duplicate guard: `+280 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-SAN-10` (Three Roads, One Shadow).
  - *Death / Casualty:* A pursuing Konoha tracker dies if you fail to cover the flank (`arc.san.tracker_dead = true`).
  - *Capture:* Losing the duel leaves you briefly captive in Orochimaru's border cave until Tsunade or Jiraiya raids it.
  - *Mercy:* Letting Orochimaru limp away rather than striking his back while Jiraiya watches preserves Jiraiya's humanity.
  - *Failure / Retreat:* `3 QC`, `280 XP`; the Sannin era fractures cleanly into three separate paths.

#### `ARC-SAN-10`: Three Roads, One Shadow
- **Era & Year Window:** Post-War / Naruto Era Bridge (`KY 58` to `KY 75`)
- **Portrait File(s):** `portraits/jiraiya.png`, `portraits/tsunade.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-SAN-09`. Adapts to every prior choice (`world.tsunade_stays`, `world.oro_stayed_konoha`, `arc.san.defected_with_oro`).
- **Scene Premise:** Years later, the three legends stand at the crossroads of Konoha's fate—Tsunade offered the Fifth Hokage's hat, Jiraiya tracking Akatsuki's shadows, and Orochimaru either scheming from Otogakure or guarding Konoha's dark vaults. Each looks to you—the fourth shadow who walked with them from the Rain front—to choose whose legacy you will champion.
- **Consequential Decisions:**
  1. **Champion Tsunade's ascension as Fifth Hokage and co-found the modern Konoha Hospital** (*Check: Medical >= 24 or `rel.tsunade != "blood_feud"`*) — Tsunade accepts the hat with steady hands; Konoha's casualty rate drops permanently. *Flags:* `arc.san.tsunade_hokage_backed = true`, `world.konoha_hospital_elite = true`.
  2. **Join Jiraiya's secret Akatsuki watch network across the borderlands** (*Check: Perception >= 30*) — You gain early intel on every Akatsuki pair before they enter the Land of Fire. *Flags:* `arc.san.akatsuki_watch = true`, `world.akatsuki_intel = true`.
  3. **Broker a silent three-way truce at Tanzaku if Orochimaru was reformed or indebted** (*Check: `world.oro_stayed_konoha = true` or `rel.orochimaru = "sworn_brother"`*) — The Sannin reunite without a Three-Way Deadlock battle; Konoha Crush is averted or blunted. *Flags:* `arc.san.deadlock_averted = true`, `S.rep += 40`.
  4. **Fight beside Jiraiya and Tsunade in the Three-Way Deadlock against Orochimaru** (*Check: Combat Tier S*) — Giant toad, slug, and snake shake the plain; you drive Orochimaru from the field. *Flags:* `arc.san.deadlock_won = true`, `S.warMerit += 4`.
  5. **Step back from all three legends and establish your own independent training school** (*Check: None*) — All three send quiet, cryptic gifts to your gate. *Flags:* `arc.san.independent_master = true`, `S.rep += 25`.
- **Rewards:** `8 QC`, `950 XP`, `2,200 ryō`; passive *Fourth Shadow of the Sannin* (`+12% Summoning, Medical, or Kinjutsu mastery depending on chosen patron`; duplicate guard: `+350 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 3; sets permanent mentor availability for Arc 4 & Arc 8.
  - *Death / Casualty:* Failing the Three-Way Deadlock costs Shizune a grave injury (`arc.san.shizune_wounded = true`).
  - *Capture:* If defected and defeated, Tsunade offers you a choice between Konoha prison or covert double-agent pardon.
  - *Mercy:* Sparing Kabuto during the Tanzaku clash yields a medical dossier later.
  - *Failure / Retreat:* `3 QC`, `350 XP`; the legends part ways, leaving the next generation to finish their war.


---

### Arc 4: Minato & Kushina — *2nd/3rd War → Nine-Tails Night & Alt-History Save Routes*
**Primary Portraits:** `portraits/minato.png`, `portraits/kushina.png` | **Supporting Portraits:** `portraits/jiraiya.png`, `portraits/hiruzen.png`, `portraits/kakashi.png`, `portraits/obito.png`
**Era Span:** `KY 46` (Academy Rescue) → `KY 63` (Nine-Tails Night & Alt-History Aftermath)

---

#### `ARC-MNK-01`: Red Hair in the Moonlight
- **Era & Year Window:** Interwar / Late Second War (`KY 46` to `KY 48`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kushina.png`
- **Prerequisites & Relationship States:** Age `8–15` in Konoha (per `docs/quests.md`, meeting Minato as a `classmate` opens with a familiar Academy wave; `friend` triggers a direct invitation; `broken_promise` requires earning back his quiet trust).
- **Scene Premise:** Kumogakure kidnappers slip out of Konoha at night carrying a young Uzumaki transfer student—Kushina—leaving no tracks except strands of crimson hair dropped quietly along the forest floor. Only one sharp-eyed blonde classmate noticed the trail: Minato Namikaze.
- **Consequential Decisions:**
  1. **Follow the strands of red hair beside Minato and flank the Kumo abductors silently** (*Check: Perception >= 16 & Speed >= 18*) — You and Minato drop all three Kumo jōnin in a single synchronized strike; Kushina's eyes widen as she realizes she wasn't forgotten. *Flags:* `arc.mnk.rescued_kushina = true`, `rel.minato = "friend"`, `rel.kushina = "friend"`.
  2. **Race ahead to cut off the Kumo getaway horses while Minato frees Kushina** (*Check: Speed >= 20*) — The kidnappers have nowhere to run; Minato praises your reflexes and invites you to train with Jiraiya's squad. *Flags:* `arc.mnk.cut_off_escape = true`, `trust.minato += 20`.
  3. **Alert Konoha's border patrol first so reinforcements surround the forest** (*Check: Intelligence >= 16*) — Zero risk to you, though Kushina feels the village only cared about her chakra, not her—leaving Minato to comfort her alone. *Flags:* `arc.mnk.called_patrol = true`, `trust.kushina -= 5`.
  4. **Take a kunai aimed at Kushina's back during the scuffle** (*Check: Taijutsu >= 16*) — You bleed across the snow (`S.health -= 15`); Kushina explodes with fierce Uzumaki gratitude and swears you are family forever. *Flags:* `arc.mnk.shielded_kushina = true`, `rel.kushina = "sworn_brother"`.
  5. **Lose the trail in the dark and return to the village gate** (*Check: None*) — Minato rescues Kushina alone; he doesn't blame you, but the bond stays distant. *Flags:* `arc.mnk.lost_trail = true`.
- **Rewards:** `3 QC`, `180 XP`, `250 ryō`; passive *Crimson Thread Tracking* (`+6% tracking & ambush detection`; duplicate guard: `+80 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-MNK-02` (Spiral of the Palm).
  - *Death / Casualty:* A Konoha gate sentry dies if the Kumo squad breaks through unchallenged (`arc.mnk.sentry_dead = true`).
  - *Capture:* Getting knocked out by the Kumo captain puts you in a Kumo wagon until Minato intercepts you at the border.
  - *Mercy:* Knocking out the youngest Kumo kidnapper instead of killing him reveals who leaked Kushina's location inside Konoha.
  - *Failure / Retreat:* `1 QC`, `70 XP`; you meet Minato again on a Third War patrol in `ARC-MNK-02`.

#### `ARC-MNK-02`: Spiral of the Palm
- **Era & Year Window:** Third War Prelude (`KY 51` to `KY 53`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/jiraiya.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-01` or `KY 51–53`. `friend` / `classmate` gets invited to Minato's private river clearing where water balloons and rubber balls litter the grass.
- **Scene Premise:** After surviving a clash with a Tailed Beast's chakra sphere, Minato has spent two years obsessively spinning raw chakra in his palm with zero hand seals. He tosses you a water balloon and asks you to help test the final compression stage—while Iwa scouts creep toward the training ground.
- **Consequential Decisions:**
  1. **Help Minato stabilize the rotational axis using dual-spin chakra drills** (*Check: Ninjutsu >= 24*; triggers `AWK-15` Rasengan Spiral Compression if eligible) — The first true *Rasengan* tears a spiral crater into a boulder; Minato grins ear to ear and writes your name in his training journal. *Flags:* `arc.mnk.rasengan_codiscovered = true`, `rel.minato = "sworn_brother"`, `trust.minato += 25`.
  2. **Spot the Iwa eavesdroppers and neutralize them before they steal the technique** (*Check: Perception >= 22*) — You guard the secret cleanly; Minato credits you with keeping Konoha's new trump card hidden. *Flags:* `arc.mnk.iwa_scouts_stopped = true`, `S.rep += 15`.
  3. **Suggest combining Wind or Lightning nature with the sphere** (*Check: Intelligence >= 24*) — Minato laughs in amazement and begins notes on elemental Rasengan theory (boosting future Team 7 Rasengan growth in Arc 8!). *Flags:* `arc.mnk.elemental_theory = true`, `world.rasengan_notes = true`.
  4. **Challenge Minato to a friendly spar using only basic kunai and footwork** (*Check: Speed >= 24*) — You force Minato to blink twice; he declares you his sharpest rival. *Flags:* `arc.mnk.sparred_minato = true`, `rel.minato = "rival"`.
  5. **Focus on your own drills and decline the chakra-compression experiment** (*Check: None*) — Minato finishes the Rasengan solo a month later. *Flags:* `arc.mnk.declined_rasengan = true`.
- **Rewards:** `4 QC`, `300 XP`, `420 ryō`; technique *Rasengan* (`A-rank`; duplicate guard: `+1 mastery rank` + `140 XP`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-MNK-03` (The Red-Hot Habanero's Seal).
  - *Death / Casualty:* None unless an Iwa ambush explodes a paper bomb on a nearby civilian woodcutter.
  - *Capture:* Capturing an Iwa scout alive reveals Iwa's upcoming push toward Kusagakure.
  - *Mercy:* Letting a terrified young Iwa scout flee after erasing his memory scroll prevents immediate escalation.
  - *Failure / Retreat:* `1 QC`, `110 XP`; you still deploy with Minato into the Third War in `ARC-MNK-03`.

#### `ARC-MNK-03`: The Red-Hot Habanero's Seal
- **Era & Year Window:** Early Third War (`KY 54` to `KY 56`)
- **Portrait File(s):** `portraits/kushina.png`, `portraits/minato.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-02`. `rel.kushina = "friend"` or `"sworn_brother"` allows you inside the restricted Uzumaki barrier compound where Mito's successor lives under ANBU watch.
- **Scene Premise:** Kushina Uzumaki carries the Nine-Tails inside her belly, and Root agents whisper that she is a weapon to be caged rather than a shinobi. When a rogue sealing specialist tries to weaken her abdominal seal during a night festival, Kushina's crimson chakra threatens to tear the district apart.
- **Consequential Decisions:**
  1. **Channel calming fuinjutsu alongside Minato to reinforce the Eight Trigrams Seal** (*Check: Fuinjutsu >= 24 or `clan_uzumaki`*; triggers `AWK-06` Uzumaki Chakra Chains if eligible) — Kushina's golden chains erupt and pin the saboteur while the fox recedes; she laughs through tears and invites you to dinner. *Flags:* `arc.mnk.seal_reinforced = true`, `trust.kushina += 25`, `world.kushina_seal_strong = true`.
  2. **Track down and arrest the rogue seal specialist before his curse activates** (*Check: Perception >= 26*) — You uncover a Root-linked courier funding the sabotage, earning Kushina's fierce loyalty. *Flags:* `arc.mnk.saboteur_caught = true`, `trust.minato += 18`.
  3. **Stand calmly in front of Kushina as crimson tails flare and talk her back from the rage** (*Check: Charisma >= 26 & Willpower >= 24*) — Your steady voice breaks Kurama's whisper; Kushina realizes she is not a monster. *Flags:* `arc.mnk.calmed_kushina = true`, `rel.kushina = "sworn_brother"`.
  4. **Call ANBU suppression teams to lock down the street with barriers** (*Check: None*) — The seal stabilizes, but the sight of masked cages leaves Kushina bitterly isolated. *Flags:* `arc.mnk.called_anbu_cage = true`, `trust.kushina -= 20`.
  5. **Secretly record the Uzumaki sealing matrix for your own study** (*Check: Intelligence >= 26*) — You learn rare sealing geometry, though Minato notices your divided attention. *Flags:* `arc.mnk.copied_uzumaki_seal = true`, `trust.minato -= 10`.
- **Rewards:** `5 QC`, `420 XP`, `600 ryō`; technique *Four Symbols Seal* (`A-rank` fuinjutsu; duplicate guard: `+160 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-MNK-04` (Flee on Sight).
  - *Death / Casualty:* A careless saboteur detonation kills a festival lantern-keeper unless you intercept early (`arc.mnk.festival_loss = true`).
  - *Capture:* Capturing the saboteur alive exposes an early leak in Konoha's Jinchūriki security—vital for `ARC-MNK-08`.
  - *Mercy:* Sparing a blackmailed civilian courier wins an informant inside Konoha's black market.
  - *Failure / Retreat:* `2 QC`, `150 XP`; Minato seals the breach alone, leaving Kushina shaken.

#### `ARC-MNK-04`: Flee on Sight
- **Era & Year Window:** Third Shinobi World War (`KY 57` to `KY 58`)
- **Portrait File(s):** `portraits/minato.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-03` or `KY 57–58` during `war3`. Triggers **Mid-Quest Awakening Check** (`AWK-10` Flying Raijin First Flash) if eligible.
- **Scene Premise:** At a rain-soaked mountain pass, Kumogakure's future Fourth Raikage (A) and Killer B intercept your recon detachment at blinding lightning speed. Minato flicks a single three-pronged kunai into the mud beside your boots and murmurs: *"Hold your breath for half a second."*
- **Consequential Decisions:**
  1. **Scatter Minato's spare marked kunai across the cliff face to widen his teleportation grid** (*Check: Speed >= 28*; triggers `AWK-10` if eligible) — Minato outspeeds A's Lightning Cloak by a millimeter; Kumo issues the legendary *Flee on Sight* order for Konoha's Yellow Flash—and your squad. *Flags:* `arc.mnk.flee_on_sight_duo = true`, `S.warMerit += 3`, `trust.minato += 25`.
  2. **Intercept Killer B's Eight-Tails tentacle feint aimed at Minato's blind spot** (*Check: Perception >= 28 & Taijutsu >= 26*) — B whistles in surprise at your timing; both sides break off with mutual respect. *Flags:* `arc.mnk.blocked_killer_b = true`, `S.rep += 25`.
  3. **Use a smoke-and-earth screen to evacuate the wounded genin while Minato duels A** (*Check: Ninjutsu >= 24*) — Every Konoha rookie makes it back alive. *Flags:* `arc.mnk.evacuated_rookies = true`, `trust.minato += 15`.
  4. **Attempt to press the attack and kill A while he is off-balance** (*Check: Combat Tier S*) — Killer B's blade locks yours in a lethal stalemate; Minato pulls you back, warning that killing A would turn the skirmish into total war. *Flags:* `arc.mnk.pressed_raikage = true`, `S.health -= 20`.
  5. **Fall back to the secondary ridge and let Minato handle both Kumo legends alone** (*Check: None*) — Minato pulls off the standoff solo, though he gently reminds you to trust your speed. *Flags:* `arc.mnk.watched_minato_solo = true`.
- **Rewards:** `5 QC`, `520 XP`, `850 ryō`; item *Three-Pronged Hiraishin Kunai* (`+8% initiative`; duplicate guard: `+400 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-MNK-05` (One Thousand Iwa).
  - *Death / Casualty:* A rookie dies if nobody shields the flank against Killer B's lariat (`arc.mnk.rookie_lost = true`).
  - *Capture:* Being caught by Kumo's lightning net results in brief captivity before Minato blinks into the Kumo tent at midnight to extract you.
  - *Mercy:* Tossing a spare healing salve to an injured Kumo scout after the ceasefire earns A's grudging nod in later years.
  - *Failure / Retreat:* `2 QC`, `190 XP`; Kumo claims the mountain pass temporarily.

#### `ARC-MNK-05`: One Thousand Iwa
- **Era & Year Window:** Third Shinobi World War (`KY 59`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-04` or `KY 59` (concurrent with Kannabi Bridge in Arc 5). Cross-checks `arc.kor.kannabi_status`.
- **Scene Premise:** One thousand Iwagakure shinobi surge across the Grass border toward Konoha's last four standing defenders. Exhausted and bruised, you stand beside three battered survivors holding fifty of Minato's marked kunai—waiting for a flash of yellow hair to turn the tide of the Third War.
- **Consequential Decisions:**
  1. **Throw the marked kunai in a perfect fan pattern across the advancing vanguard** (*Check: Speed >= 30*) — Yellow lightning blurs across the battlefield; in sixty seconds the Iwa army collapses, forcing the Third Tsuchikage to sign peace terms. *Flags:* `arc.mnk.iwa_army_broken = true`, `S.warMerit += 4`, `S.rep += 35`.
  2. **Hold the center trench with earth/water barriers for ten brutal minutes before Minato arrives** (*Check: Combat Tier S*) — You keep all four Konoha survivors breathing until the Yellow Flash lands. *Flags:* `arc.mnk.held_the_line = true`, `S.health -= 20`.
  3. **Relay an urgent flare to Minato warning that Team Minato is pinned at Kannabi Bridge** (*Check: Perception >= 26*) — Minato finishes the frontline ten seconds faster and blinks straight to Kakashi and Rin (grants a timing bonus in `ARC-KOR-05`!). *Flags:* `arc.mnk.early_kannabi_signal = true`, `world.kannabi_bonus = true`.
  4. **Capture the retreating Iwa battalion commander to force an immediate armistice** (*Check: Stealth >= 28*) — The war ends two weeks earlier, sparing hundreds of lives. *Flags:* `arc.mnk.captured_iwa_cmdr = true`, `trust.hiruzen += 20`.
  5. **Fall back to the second defense line to preserve your own squad** (*Check: None*) — The front holds later, though Konoha loses two supply depots. *Flags:* `arc.mnk.fell_back_iwa = true`.
- **Rewards:** `6 QC`, `620 XP`, `1,100 ryō`; passive *Flash-Grid Coordinator* (`+10% team initiative`; duplicate guard: `+240 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-MNK-06` (The Fourth's Cloak).
  - *Death / Casualty:* One of the four frontline defenders falls if you fail the center hold (`arc.mnk.frontline_loss = true`).
  - *Capture:* Being buried under Iwa earth-domes puts you in Iwa POW camp until the armistice swap.
  - *Mercy:* Offering water to surrendering Iwa conscripts speeds up the Third War peace treaty.
  - *Failure / Retreat:* `2 QC`, `220 XP`; the war ends anyway, though your squad's fame is quieter.

#### `ARC-MNK-06`: The Fourth's Cloak
- **Era & Year Window:** Post-War Era (`KY 61`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kushina.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-05` or `KY 61`. `sworn_brother` / `friend` gets appointed to Minato's inner Hokage Guard alongside Kakashi.
- **Scene Premise:** Minato Namikaze slips on the white flame-hemmed cloak of the Fourth Hokage while Kushina beams from the front row—already carrying a quiet secret under her heart. Behind the cheers, Danzō's Root agents and wary Uchiha elders whisper about a young Hokage with no great clan behind him.
- **Consequential Decisions:**
  1. **Join Minato's personal Hokage Guard and audit Konoha's outer barrier seals** (*Check: Perception >= 28 & Fuinjutsu >= 24*) — You discover a subtle gap in the eastern sensory dome—a clue that becomes critical on Nine-Tails Night! *Flags:* `arc.mnk.audited_barrier = true`, `world.barrier_gap_known = true`, `trust.minato += 20`.
  2. **Broker a private dinner between Minato and Fugaku Uchiha to ease post-war resentment** (*Check: Charisma >= 28*) — Both men leave with genuine respect; Uchiha suspicion after the upcoming crisis drops sharply. *Flags:* `arc.mnk.minato_fugaku_pact = true`, `world.uchiha_tension -= 25`.
  3. **Assign Kakashi Hatake to guard Kushina secretly to pull him out of his post-war depression** (*Check: `rel.kakashi != "blood_feud"`*) — Minato smiles sadly and agrees; Kakashi's trauma eases (links to `ARC-KOR-08`). *Flags:* `arc.mnk.kakashi_assigned_kushina = true`, `trust.kakashi += 15`.
  4. **Tighten ANBU counter-intelligence against Root leaks around the Hokage Tower** (*Check: Stealth >= 28*) — You flush out two Root listeners, protecting Kushina's delivery schedule from leaking easily. *Flags:* `arc.mnk.flushed_root_leaks = true`, `world.delivery_secret_tight = true`.
  5. **Decline political guard work and request a border diplomatic tour** (*Check: None*) — You miss the palace intrigue, arriving back in Konoha only days before `KY 62`. *Flags:* `arc.mnk.border_tour = true`.
- **Rewards:** `5 QC`, `580 XP`, `1,000 ryō`; item *Fourth Hokage Guard Emblem* (`+8% village authority`; duplicate guard: `+500 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-MNK-07` (The Delivery Cave).
  - *Death / Casualty:* A Root informant takes a suicide pill if cornered without restraint (`arc.mnk.root_suicide = true`).
  - *Capture:* Arresting the Root leak alive gives Hiruzen leverage over Danzō.
  - *Mercy:* Offering amnesty to a frightened clerk who leaked schedules earns you a midnight warning in `ARC-MNK-07`.
  - *Failure / Retreat:* `2 QC`, `200 XP`; the leak remains open heading into `KY 62`.

#### `ARC-MNK-07`: The Delivery Cave
- **Era & Year Window:** Nine-Tails Night (`KY 62`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kushina.png`, `portraits/obito.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-06` or `KY 62`. Checks `world.barrier_gap_known` and `world.delivery_secret_tight`.
- **Scene Premise:** October 10, `KY 62`. Outside a warded stone cavern far from Konoha, Kushina goes into labor as the Nine-Tails' seal thins to paper. Suddenly, the outer ANBU guards collapse without a sound—and a swirling spiral mask steps directly through the solid rock wall.
- **Consequential Decisions:**
  1. **Spring your pre-laid sensory tripwire at the cave mouth and intercept the Masked Man before he grabs newborn Naruto** (*Check: `world.barrier_gap_known = true` & Speed >= 34*) — Your kunai forces the Masked Man to phase early; Minato keeps his hand on Kushina's seal for five crucial extra seconds! *Flags:* `arc.mnk.cave_intercept = true`, `world.nine_tails_weakened = true`.
  2. **Shield Biwako Sarutobi and Taji from the Masked Man's sudden strike** (*Check: Taijutsu >= 30*) — You save Hiruzen's wife from canon death; she rushes newborn Naruto to safety while Minato engages the intruder. *Flags:* `S.saved.char_biwako_sarutobi = 62`, `arc.mnk.saved_biwako = true`, `trust.hiruzen += 30`.
  3. **Pour emergency fuinjutsu into Kushina's seal to slow Kurama's extraction** (*Check: Fuinjutsu >= 30 or `world.kushina_seal_strong = true`*) — Kushina stays conscious and strong enough to summon full-power Adamantine Chains later that night! *Flags:* `arc.mnk.kushina_strength_kept = true`.
  4. **Plant a tracking beacon on the Masked Man's cloak as he warps away** (*Check: Perception >= 32*) — You trace his exact warp exit point outside Konoha, letting Minato ambush him immediately in `ARC-MNK-08`. *Flags:* `arc.mnk.masked_man_tagged = true`.
  5. **Prioritize carrying newborn Naruto straight to the Konoha safe house** (*Check: None*) — The baby is completely safe, though the Masked Man extracts Kurama cleanly in the cave behind you. *Flags:* `arc.mnk.naruto_safehouse = true`.
- **Rewards:** `6 QC`, `680 XP`, `1,200 ryō`; passive *Night of the Fox Vigil* (`+10% reaction speed vs ambush`; duplicate guard: `+250 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes straight into `ARC-MNK-08` (Yellow Flash vs. the Mask).
  - *Death / Casualty:* Canon records Biwako's death unless `arc.mnk.saved_biwako = true`.
  - *Capture:* Being caught in Kamui's suction forces a desperate chakra-burst escape (`S.health -= 30`) or Minato blinking in to pull you out.
  - *Mercy:* None (the Masked Man shows zero mercy), though saving Biwako spares Hiruzen devastating personal grief.
  - *Failure / Retreat:* `2 QC`, `250 XP`; the Nine-Tails erupts inside Konoha's walls as you sprint back.

#### `ARC-MNK-08`: Yellow Flash vs. the Mask
- **Era & Year Window:** Nine-Tails Night (`KY 62`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/obito.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-07`. If `arc.mnk.masked_man_tagged = true`, you arrive beside Minato for the duel; if `arc.kor.obito_status` is known, you notice an eerie familiarity in the Masked Man's posture.
- **Scene Premise:** Firelight paints the clouds crimson as the Nine-Tails roars over Konoha. On a quiet wooded ridge outside the walls, Minato faces the Masked Man alone—chains rattling between them, one split-second mistake away from being sucked into another dimension.
- **Consequential Decisions:**
  1. **Time a synchronized decoy throw so Minato's Flying Raijin Level 2 Rasengan hits twice as hard** (*Check: Speed >= 36 & `rel.minato = "sworn_brother"`*) — Minato smashes the Masked Man into the crater, strips his contract seal on Kurama, AND shatters his mask cleanly—forcing him to flee broken and exposing his identity! *Flags:* `arc.mnk.mask_shattered = true`, `arc.mnk.contract_broken_fast = true`, `world.masked_man_exposed = true`.
  2. **Deflect the Masked Man's iron chains so Minato conserves chakra for sealing the Nine-Tails** (*Check: Taijutsu >= 32*) — Minato finishes the fight with half his chakra reserve still intact—a crucial prerequisite for the **Alt-History Save Route** in `ARC-MNK-09`! *Flags:* `arc.mnk.minato_chakra_saved = true`.
  3. **Teleport back to Konoha's center with Minato to redirect the Tailed Beast Bomb** (*Check: Ninjutsu >= 32*) — You help anchor the space-time barrier over Hokage Rock, saving thousands of civilians. *Flags:* `arc.mnk.bomb_redirected = true`, `S.rep += 40`.
  4. **Stay behind to cut off the Masked Man's retreat and force a solo duel** (*Check: Combat Tier S*) — You sever his left arm (spilling white Zetsu paste instead of blood!) before he phases away. *Flags:* `arc.mnk.zetsu_arm_severed = true`, `world.zetsu_clue_found = true`.
  5. **Rush directly to the Konoha perimeter to assist Hiruzen and the clans against Kurama** (*Check: None*) — Minato defeats the Masked Man solo in canon fashion while you hold the eastern gate. *Flags:* `arc.mnk.held_east_gate = true`.
- **Rewards:** `7 QC`, `780 XP`, `1,500 ryō`; technique *Flying Raijin: Level 2* (`S-rank` or mastery upgrade; duplicate guard: `+300 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes directly into `ARC-MNK-09` (The Reaper or the Dawn).
  - *Death / Casualty:* Failing the chain deflection leaves you gravely wounded (`S.health -= 35`).
  - *Capture:* None—Kamui fails once the contract seal breaks.
  - *Mercy:* None applicable against the Masked Man; rescuing trapped civilians along the ridge boosts Konoha morale.
  - *Failure / Retreat:* `3 QC`, `280 XP`; you reach the sealing clearing as Kurama raises his claw.

#### `ARC-MNK-09`: The Reaper or the Dawn
- **Era & Year Window:** Nine-Tails Night Climax (`KY 62`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kushina.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-08`. **ALT-HISTORY SAVE UNLOCK:** Requires at least TWO of: `arc.mnk.minato_chakra_saved`, `arc.mnk.kushina_strength_kept`, `arc.mnk.cave_intercept`, or `Fuinjutsu >= 38`.
- **Scene Premise:** Inside Kushina's purple barrier, newborn Naruto cries in a ritual cradle while the shrinking Nine-Tails lunges with a single razor claw straight toward the infant. Minato prepares the *Reaper Death Seal*—a jutsu that costs his soul—unless someone can rewrite fate in three heartbeats.
- **Consequential Decisions:**
  1. **Execute the Dual-Sealer Alternative: Anchor Kurama's claw with your body/seals while Minato & Kushina complete a non-lethal Eight Trigrams Reseal** (*Check: Alt-History Save prerequisites met & Combat Tier S*) — **ALT-HISTORY MIRACLE:** The Reaper is never summoned! You take a brutal scar across the ribs (`S.health -= 40`), Kurama is sealed cleanly (half into Naruto or back into stabilized Kushina), and **BOTH Minato and Kushina survive**! *Flags:* `S.saved.char_minato_namikaze = 62`, `S.saved.char_kushina_uzumaki = 62`, `arc.mnk.both_saved = true`, `world.fourth_lives = true`.
  2. **Take the Reaper Death Seal burden yourself—or share the claw strike—so Kushina survives to raise Naruto** (*Check: Willpower >= 36 & Fuinjutsu >= 34*) — Minato falls (or survives crippled), while Kushina lives to hold her son under the morning sun. *Flags:* `S.saved.char_kushina_uzumaki = 62`, `arc.mnk.kushina_saved = true`.
  3. **Stand witness beside Hiruzen as Minato and Kushina shield Naruto together (Canon Route)** (*Check: None*) — Kushina whispers her tearful mother's wishes to Naruto as the Eight Trigrams Seal closes; you swear on their bodies to watch over their son. *Flags:* `dead.char_minato_namikaze = true`, `dead.char_kushina_uzumaki = true`, `arc.mnk.canon_sacrifice = true`, `arc.mnk.godparent_oath = true`.
  4. **Direct the Uchiha Police Force into the front line to help pin Kurama's tails** (*Check: `arc.mnk.minato_fugaku_pact = true`*) — Fugaku's Sharingan helps suppress Kurama in plain view of the whole village, completely destroying Danzō's future conspiracy theory that the Uchiha caused the attack! *Flags:* `arc.mnk.uchiha_cleared = true`, `world.uchiha_tension -= 40`.
  5. **Pull Hiruzen clear of a stray Tailed Beast shockwave while the seal closes** (*Check: Speed >= 30*) — You keep the Third Hokage uninjured to stabilize Konoha at dawn. *Flags:* `arc.mnk.saved_hiruzen_night = true`, `trust.hiruzen += 25`.
- **Rewards:** `8 QC`, `950 XP`, `2,000 ryō`; technique *Eight Trigrams Sealing Style* or passive *Crimson & Gold Oath* (`+12% Fuinjutsu & Willpower`; duplicate guard: `+350 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History Save):* Routes to `ARC-MNK-10` (A Quiet Morning in Konoha — Living Fourth Hokage variant).
  - *Death / Casualty (Canon):* Minato and Kushina pass (`rel.minato/kushina = "deceased"`); routes to `ARC-MNK-10` (Memorial & Naruto's Guardian variant).
  - *Capture:* None.
  - *Mercy:* Clearing the Uchiha (`arc.mnk.uchiha_cleared`) massively reshapes Arc 6 & Arc 7!
  - *Failure / Retreat:* `3 QC`, `350 XP`; you arrive as the barrier falls, finding only infant Naruto crying softly.

#### `ARC-MNK-10`: The Morning After the Fox
- **Era & Year Window:** Post-Nine-Tails Era (`KY 62` to `KY 65`)
- **Portrait File(s):** `portraits/minato.png`, `portraits/kushina.png`, `portraits/hiruzen.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-MNK-09`. Dynamically renders either the **Alt-History Living Parents** scene or the **Canon Memorial & Godfather** scene.
- **Scene Premise:** Smoke still rises over rebuilt timber roofs as dawn breaks over Konoha. Whether Minato and Kushina stand battered in the hospital cradling baby Naruto, or their names are freshly chiseled into the Memorial Stone, the village's next twenty years hinge on what you do this morning.
- **Consequential Decisions:**
  1. **If Saved: Toast with Minato and Kushina and help dismantle Danzō's Uchiha relocation decree** (*Check: `arc.mnk.both_saved = true`*) — Minato vetoes the compound relocation outright; Naruto grows up with loving parents and zero village ostracism. *Flags:* `arc.mnk.golden_timeline = true`, `world.uchiha_relocation_blocked = true`, `world.naruto_loved = true`.
  2. **If Canon: Claim formal guardianship / quiet mentorship over orphan Naruto against council opposition** (*Check: `arc.mnk.canon_sacrifice = true` & Rep >= 40*) — You make sure the boy never eats spoiled milk alone, altering Team 7's opening morale in Arc 8. *Flags:* `arc.mnk.naruto_guardian = true`, `rel.naruto = "mentor_bond"`.
  3. **Present the Masked Man's Zetsu tissue or broken mask to the Hokage council** (*Check: `arc.mnk.mask_shattered = true` or `arc.mnk.zetsu_arm_severed = true`*) — Konoha launches a secret task force to hunt Akatsuki's puppeteer a decade early. *Flags:* `arc.mnk.early_akatsuki_hunt = true`, `world.akatsuki_disrupted = true`.
  4. **Take Kakashi out of the rain and hand him Minato's last training scroll** (*Check: None*) — Kakashi's grief softens; he steps back from the darkest edge of ANBU. *Flags:* `arc.mnk.comforted_kakashi = true`, `trust.kakashi += 25`.
  5. **Rebuild the Uzumaki sealing shrine on the hill as a permanent monument** (*Check: Fuinjutsu >= 24*) — Konoha preserves Uzushio's lost sealing arts for future generations. *Flags:* `arc.mnk.uzumaki_shrine_built = true`, `S.rep += 30`.
- **Rewards:** `8 QC`, `1,000 XP`, `2,400 ryō`; passive *Legacy of the Yellow Flash* (`+12% Speed & Fuinjutsu`; duplicate guard: `+380 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 4; feeds major world-state flags into Arc 5, Arc 6, Arc 7, and Arc 8.
  - *Death / Casualty:* Canon deaths remain permanent; memorial visits unlock annual trauma relief.
  - *Capture:* None.
  - *Mercy:* Shielding Uchiha civilians from angry post-attack mobs wins Fugaku's quiet gratitude.
  - *Failure / Retreat:* `3 QC`, `350 XP`; the village rebuilds slowly under shadow and rumor.

---

### Arc 5: Kakashi, Obito & Rin — *3rd War → Kannabi Bridge → ANBU Years*
**Primary Portraits:** `portraits/kakashi.png`, `portraits/obito.png`, `portraits/rin.png` | **Supporting Portraits:** `portraits/minato.png`, `portraits/hiruzen.png`
**Era Span:** `KY 56` (Team Minato Drills) → `KY 67` (Kakashi's ANBU Exit)

---

#### `ARC-KOR-01`: Late to the Memorial Stone
- **Era & Year Window:** Third Shinobi World War (`KY 56` to `KY 58`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/obito.png`, `portraits/rin.png`
- **Prerequisites & Relationship States:** Age `10–16` in `KY 56–58`. `classmate` gives playful banter with Obito's goggles; `stranger` opens with you helping an old woman cross the road right beside Obito while Kakashi fumes at the training post.
- **Scene Premise:** Twelve-year-old prodigy Kakashi Hatake—still raw from his father Sakumo's disgrace—snaps at Obito Uchiha for arriving forty minutes late to Minato's joint squad drill, while Rin Nohara desperately tries to keep both boys from drawing kunai.
- **Consequential Decisions:**
  1. **Help Obito carry the old woman's groceries and defend him to Kakashi** (*Check: Charisma >= 16*) — Obito beams like the sun and calls you his best friend; Kakashi scowls, secretly stung by the reminder of his father's kindness. *Flags:* `arc.kor.defended_obito = true`, `rel.obito = "friend"`, `rel.kakashi = "rival"`.
  2. **Back Kakashi's rule-book discipline and run a ruthless timed ambush drill** (*Check: Speed >= 18*) — Kakashi respects your professionalism and shares his dad's White Light Chakra Sabre stance with you. *Flags:* `arc.kor.backed_kakashi = true`, `rel.kakashi = "friend"`, `trust.obito -= 5`.
  3. **Pair up with Rin to outflank both bickering boys in the bell-style exercise** (*Check: Intelligence >= 18*) — Rin giggles as your trap catches both Kakashi and Obito in wire; the whole squad laughs together. *Flags:* `arc.kor.paired_with_rin = true`, `rel.rin = "friend"`, `trust.kakashi += 10`, `trust.obito += 10`.
  4. **Stay late with Kakashi at the river to talk honestly about Sakumo Hatake** (*Check: Charisma >= 20*) — Kakashi's rigid posture cracks for a heartbeat; you plant the seed of forgiveness early. *Flags:* `arc.kor.talked_sakumo = true`, `trust.kakashi += 20`.
  5. **Report Obito's tardiness to the mission desk and request a different squad** (*Check: None*) — You get assigned alongside them anyway on the Grass border, starting icy. *Flags:* `arc.kor.reported_obito = true`, `rel.obito = "estranged"`.
- **Rewards:** `3 QC`, `200 XP`, `280 ryō`; passive *Squadmate's Timing* (`+5% combo hit rate`; duplicate guard: `+80 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-KOR-02` (The Unfinished Blade — Chidori).
  - *Death / Casualty:* None (training quest).
  - *Capture:* None.
  - *Mercy:* Letting Obito save face after tripping over his own wire wins his fierce loyalty.
  - *Failure / Retreat:* `1 QC`, `80 XP`; Minato still assigns you as Team Minato's attached scout for the war front.

#### `ARC-KOR-02`: The Unfinished Blade
- **Era & Year Window:** Third Shinobi World War (`KY 58` to `KY 59`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/minato.png`, `portraits/rin.png`
- **Prerequisites & Relationship States:** Completed `ARC-KOR-01`. Triggers **Mid-Quest Awakening Check** (`AWK-14` Chidori / Raikiri Lightning-Blade Breakthrough) if Lightning-affinity eligible.
- **Scene Premise:** Newly promoted Jōnin Kakashi Hatake rushes straight into twenty Iwa shadow clones with a screeching, unstable bolt of lightning in his fist—so fast he suffers fatal tunnel vision and cannot see the enemy counter-thrust coming straight for his chest.
- **Consequential Decisions:**
  1. **Intercept the Iwa counter-thrust at the last millisecond and drag Kakashi clear** (*Check: Speed >= 24*; triggers `AWK-14` if Lightning-eligible) — Minato blinks in a heartbeat later, warning Kakashi never to use the incomplete *Chidori* without visual precognition; Kakashi owes you his life. *Flags:* `arc.kor.saved_kakashi_chidori = true`, `rel.kakashi = "sworn_brother"`, `trust.kakashi += 25`.
  2. **Coordinate a flanking fire-ball with Obito to blind the Iwa clones** (*Check: Ninjutsu >= 22*) — Obito's fire clears Kakashi's lane; even Kakashi admits teamwork beat raw speed. *Flags:* `arc.kor.obito_combo = true`, `trust.obito += 20`.
  3. **Guard Rin while she sprints into the crater to stitch Kakashi's slashed shoulder** (*Check: Taijutsu >= 22*) — Rin stabilizes Kakashi under fire, strengthening the trio's bond. *Flags:* `arc.kor.guarded_rin = true`, `trust.rin += 20`.
  4. **Critique the Chidori's tunnel-vision flaw bluntly afterward** (*Check: Intelligence >= 22*) — Kakashi bristles at first, then modifies his entry footwork, lowering his injury risk at Kannabi Bridge. *Flags:* `arc.kor.fixed_footwork = true`, `world.kakashi_cautious = true`.
  5. **Hang back on overwatch and let Minato bail Kakashi out alone** (*Check: None*) — Minato saves Kakashi, though Kakashi's pride takes a sharp bruise. *Flags:* `arc.kor.minato_bailed_kakashi = true`.
- **Rewards:** `4 QC`, `310 XP`, `450 ryō`; technique *Chidori (Prototype)* or *Lightning Reflexes* (`A-rank`; duplicate guard: `+140 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-KOR-03` (Those Who Break the Rules).
  - *Death / Casualty:* None to named trio; an attached Konoha courier dies if nobody covers the flank.
  - *Capture:* Being caught by an Iwa earth-snare leads to a tense midnight breakout led by Obito and Rin.
  - *Mercy:* Sparing a stunned Iwa chūnin yields the patrol map for Kannabi Bridge.
  - *Failure / Retreat:* `1 QC`, `110 XP`; the squad enters Kusagakure bruised for `ARC-KOR-03`.

#### `ARC-KOR-03`: Those Who Break the Rules
- **Era & Year Window:** Third Shinobi World War (`KY 59`)
- **Portrait File(s):** `portraits/obito.png`, `portraits/kakashi.png`, `portraits/rin.png`
- **Prerequisites & Relationship States:** Completed `ARC-KOR-02`. `rel.obito = "friend"` gives you a private heart-to-heart before Iwa jōnin ambush the clearing.
- **Scene Premise:** Minato splits off to hold the main front, leaving Kakashi in command of the Kannabi Bridge sabotage—and within an hour, two Iwa jōnin snatch Rin Nohara into the dark woods. Kakashi orders the squad to abandon Rin and finish the mission; Obito grabs Kakashi by the vest, trembling with fury.
- **Consequential Decisions:**
  1. **Stand beside Obito and echo his words: "Those who abandon their friends are worse than scum"** (*Check: Charisma >= 22*) — Obito's eyes blaze with gratitude as you run into the woods together; Kakashi hesitates only minutes before sprinting after you both. *Flags:* `arc.kor.stood_with_obito = true`, `rel.obito = "sworn_brother"`, `trust.obito += 25`.
  2. **Persuade Kakashi immediately that Sakumo Hatake was a true hero, bringing all three of you together from step one** (*Check: `arc.kor.talked_sakumo = true` & Charisma >= 26*) — Kakashi doesn't delay! The whole team hits the Iwa cave synchronized, unlocking a massive timing advantage in `ARC-KOR-04`! *Flags:* `arc.kor.unified_rescue = true`, `world.kannabi_synced = true`.
  3. **Follow Kakashi's orders toward the bridge first, leaving Obito to run alone** (*Check: None*) — Obito charges in solo and takes a brutal beating before Kakashi finally turns back. *Flags:* `arc.kor.abandoned_obito_first = true`, `rel.obito = "broken_promise"`.
  4. **Track the invisible Iwa camouflage user Taiseki using sensory/dust tricks** (*Check: Perception >= 26*) — You expose Taiseki before he can slash Kakashi's left eye! *Flags:* `arc.kor.kakashi_eye_spared = true`, `world.taiseki_spotted = true`.
  5. **Send a fast messenger crow to Minato before entering the cave** (*Check: Intelligence >= 20*) — Minato arrives faster if things go sideways. *Flags:* `arc.kor.crow_to_minato = true`.
- **Rewards:** `5 QC`, `400 XP`, `580 ryō`; passive *Comrade Before Mission* (`+10% rescue & ally-shield stats`; duplicate guard: `+150 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes immediately into `ARC-KOR-04` (Beneath the Falling Stone).
  - *Death / Casualty:* Failing to spot Taiseki locks in Kakashi's canon left-eye scar (`arc.kor.kakashi_scarred = true`).
  - *Capture:* Getting ambushed by Kakkō's genjutsu puts you bound beside Rin inside the cave until Obito bursts through.
  - *Mercy:* None yet—Iwa jōnin fight to kill.
  - *Failure / Retreat:* `2 QC`, `150 XP`; you reach the cave entrance just as the ceiling begins to crack.

#### `ARC-KOR-04`: Beneath the Falling Stone
- **Era & Year Window:** Third Shinobi World War (`KY 59`)
- **Portrait File(s):** `portraits/obito.png`, `portraits/kakashi.png`, `portraits/rin.png`
- **Prerequisites & Relationship States:** Completed `ARC-KOR-03`. **ALT-HISTORY SAVE UNLOCK:** Requires `world.kannabi_synced = true` (or `world.taiseki_spotted = true`) AND `Speed >= 34` / `Strength >= 32`. Triggers `AWK-02` Sharingan 2-Tomoe Surge if player is a 1-Tomoe Uchiha!
- **Scene Premise:** Inside the collapsing Iwa cavern, Kakkō brings the entire mountain ceiling down on Team Minato. A falling slab clips Kakashi's blind side—and Obito lunges forward to shove his rival clear, right beneath a ten-ton boulder descending like a guillotine.
- **Consequential Decisions:**
  1. **Shatter or deflect the falling boulder in mid-air with an all-out strike/earth-pillar** (*Check: Alt-History Save prerequisites met & Combat Tier A+*) — **ALT-HISTORY MIRACLE:** The boulder cracks in two and crashes harmlessly behind Obito! You dislocate your arm (`S.health -= 30`), Kakkō falls, and **Obito Uchiha survives Kannabi Bridge intact**—preventing Madara from ever grooming him! *Flags:* `S.saved.char_obito_uchiha = 59`, `arc.kor.obito_saved = true`, `world.obito_lives = true`, `rel.obito = "sworn_brother"`.
  2. **Hold up the collapsing ceiling beam so Rin can complete Obito's dying Sharingan transplant into Kakashi (Canon Route)** (*Check: Strength >= 26*) — Canon tragedy: Half-crushed beneath the stone, Obito smiles and gifts his left Sharingan to Kakashi as a Jōnin present, begging you and Kakashi to protect Rin. *Flags:* `arc.kor.obito_canon_crushed = true`, `arc.kor.kakashi_has_sharingan = true`, `rel.obito = "deceased"` (believed dead).
  3. **Dive into the rubble to dig Obito out yourself until Kakashi drags you away from the Iwa reinforcements** (*Check: Willpower >= 26*) — You refuse to quit; Obito whispers *"Thank you"* before the second cave-in seals the tunnel. *Flags:* `arc.kor.obito_canon_crushed = true`, `arc.kor.tried_dig_obito = true`, `S.trauma += 15`.
  4. **Focus on killing Kakkō before he triggers the second cave-in** (*Check: Speed >= 30*) — You cut Kakkō down cleanly, giving the squad extra minutes to escape the mountain alive. *Flags:* `arc.kor.kakko_slain = true`, `S.warMerit += 2`.
  5. **Pull Rin out of the cave mouth first before the tunnel seals** (*Check: None*) — Rin survives unharmed, though Kakashi and Obito endure the cave-in without your aid. *Flags:* `arc.kor.pulled_rin_out = true`, `trust.rin += 15`.
- **Rewards:** `6 QC`, `580 XP`, `900 ryō`; passive *Boulder-Breaker's Grit* (`+10% physical resilience`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History Save):* Obito stays alive in Konoha (`world.obito_lives = true`), rewriting `ARC-KOR-05` through `ARC-KOR-10` and transforming the entire Masked Man threat in Arc 4!
  - *Death / Casualty (Canon):* Obito is believed dead beneath the stone; Kakashi awakens the Sharingan-Chidori combo.
  - *Capture:* Being pinned at the tunnel mouth by Iwa reinforcements leads to rescue by Minato's Flying Raijin kunai.
  - *Mercy:* None—survival crisis.
  - *Failure / Retreat:* `2 QC`, `220 XP`; Minato extracts the shattered survivors from the treeline.

#### `ARC-KOR-05`: Ashes of Kannabi Bridge
- **Era & Year Window:** Third Shinobi World War (`KY 59`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/rin.png`, `portraits/minato.png`, `portraits/obito.png` (if saved)
- **Prerequisites & Relationship States:** Completed `ARC-KOR-04`. Reflects `world.obito_lives` and `arc.mnk.early_kannabi_signal`.
- **Scene Premise:** Twenty Iwa jōnin close around the battered remnants of Team Minato as Kannabi Bridge looms ahead—the vital supply artery keeping Iwa's invasion alive. With Kakashi either bleeding from a fresh Sharingan transplant or fighting side-by-side with a bruised Obito, the bridge must fall tonight.
- **Consequential Decisions:**
  1. **Rig the bridge's central stone piers with synchronized explosive seals while Kakashi holds the span** (*Check: Stealth >= 26 or Fuinjutsu >= 22*) — Kannabi Bridge plunges into the gorge in a pillar of fire, snapping Iwa's war logistics cleanly. *Flags:* `arc.kor.bridge_destroyed = true`, `S.warMerit += 3`, `S.rep += 25`.
  2. **Trigger Minato's special marked kunai at the exact moment Iwa's jōnin charge** (*Check: Speed >= 28*) — Minato flashes into the clearing and clears every enemy in seconds, sparing the exhausted kids another casualty. *Flags:* `arc.kor.minato_flash_save = true`, `trust.minato += 20`.
  3. **Fight back-to-back with Kakashi (and Obito, if saved) to break the Iwa encirclement** (*Check: Combat Tier A+*) — You carve a path straight through the vanguard; Kakashi's *Chidori* / *Raikiri* becomes legend that night. *Flags:* `arc.kor.broke_encirclement = true`, `trust.kakashi += 20`.
  4. **Stay with Rin to stabilize shock and chakra exhaustion on the flank** (*Check: Medical >= 20*) — Nobody collapses from chakra depletion during the extraction. *Flags:* `arc.kor.rin_triage = true`, `trust.rin += 20`.
  5. **Detonate the bridge early to cover an emergency retreat** (*Check: None*) — The bridge falls, though your squad barely clears the blast wave (`S.health -= 15`). *Flags:* `arc.kor.early_detonation = true`.
- **Rewards:** `5 QC`, `520 XP`, `850 ryō`; title *Hero of Kannabi Bridge* (`+15 village rep`; duplicate guard: `+200 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-KOR-06` (Mist Over the Three-Tails).
  - *Death / Casualty:* None to the main squad if Minato arrives; an Iwa battalion is wiped out.
  - *Capture:* Falling into the gorge river risks capture by Iwa river-patrols until Minato teleports to your tag.
  - *Mercy:* Pulling a teenage Iwa bridge-guard off the detonating span earns quiet gratitude.
  - *Failure / Retreat:* `2 QC`, `200 XP`; Minato finishes destroying the bridge after extracting you.

#### `ARC-KOR-06`: Mist Over the Three-Tails
- **Era & Year Window:** Late Third War (`KY 60`)
- **Portrait File(s):** `portraits/rin.png`, `portraits/kakashi.png`, `portraits/obito.png` (if saved)
- **Prerequisites & Relationship States:** Completed `ARC-KOR-05`. **ALT-HISTORY SAVE UNLOCK:** Requires `Fuinjutsu >= 32` OR `Medical >= 32` OR `world.obito_lives = true`.
- **Scene Premise:** Kirigakure ANBU kidnap Rin Nohara and forcefully seal the Three-Tails (Isobu) inside her chest—turning her into a living time-bomb set to detonate the moment she steps inside Konoha's gates. Surrounded by Bloody Mist hunter-nin in the rain, Rin whispers to Kakashi to kill her before she destroys the village.
- **Consequential Decisions:**
  1. **Apply an emergency Uzumaki/Kage-grade suppression seal to Rin's chest and hold off the Kiri ANBU until Minato blinks in** (*Check: Alt-History Save prerequisites met & Combat Tier S*) — **ALT-HISTORY MIRACLE:** You lock Isobu's chakra down before it can break loose; Rin does NOT jump into Kakashi's Chidori, and **Rin Nohara survives**! *Flags:* `S.saved.char_rin_nohara = 60`, `arc.kor.rin_saved = true`, `world.rin_lives = true`, `rel.rin = "sworn_brother"`.
  2. **Stand frozen a step too late as Rin leaps into Kakashi's Chidori to save Konoha (Canon Route)** (*Check: None*) — Canon tragedy: Lightning pierces Rin's chest; Kakashi collapses beside her body as blood rain falls—and if Obito was believed dead, a hidden figure in the trees awakens the Mangekyō in silent horror. *Flags:* `dead.char_rin_nohara = true`, `arc.kor.rin_canon_death = true`, `rel.rin = "deceased"`, `S.trauma += 25`.
  3. **Take Kakashi's place on the frontline so he never has to raise his lightning blade near Rin** (*Check: Speed >= 32*) — You cut down the Kiri ANBU captain; if you lack the sealing skill, Rin still sacrifices herself on an enemy blade rather than Kakashi's hand—sparing Kakashi the worst of his lifelong nightmare. *Flags:* `dead.char_rin_nohara = true`, `arc.kor.kakashi_hands_clean = true`, `trust.kakashi += 30`.
  4. **Interrogate the Kiri ANBU commander mid-fight to expose Madara's hidden hand behind the plot** (*Check: Perception >= 32*) — You uncover a strange cursed tag on the commander's heart, revealing a third faction manipulating Kirigakure. *Flags:* `arc.kor.exposed_cursed_tag = true`, `world.madara_plot_clue = true`.
  5. **Break through the Kiri ring to carry Rin toward a neutral border clinic instead of Konoha** (*Check: Speed >= 34*) — Buys 24 hours away from Konoha's civilians so Kushina or Minato can stabilize Isobu's seal safely! *Flags:* `S.saved.char_rin_nohara = 60`, `arc.kor.rin_diverted_saved = true`, `world.rin_lives = true`.
- **Rewards:** `7 QC`, `720 XP`, `1,300 ryō`; technique *Lightning Cutter (Raikiri)* (`S-rank`; duplicate guard: `+280 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History Save):* Rin lives (`world.rin_lives = true`); Kakashi never falls into suicidal ANBU coldness, and `ARC-KOR-07` shifts to stabilizing Isobu and hunting the Kiri masterminds.
  - *Death / Casualty (Canon):* Rin dies (`dead.char_rin_nohara = true`); Kakashi enters his coldest ANBU phase in `ARC-KOR-07`.
  - *Capture:* Being overwhelmed by Kiri ANBU puts you in a Blood Mist cage until Minato's squad raids the cove.
  - *Mercy:* Sparing a young Kiri medic forced into the trap yields the Three-Tails seal schematic.
  - *Failure / Retreat:* `3 QC`, `260 XP`; you reach the clearing only to find Rin fallen and Kakashi unconscious.

#### `ARC-KOR-07`: Hound Mask in the Rain
- **Era & Year Window:** Post-War ANBU Years (`KY 61` to `KY 63`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/minato.png`, `portraits/rin.png` (if saved)
- **Prerequisites & Relationship States:** Completed `ARC-KOR-06`. If `world.rin_lives = true`, Kakashi joins ANBU voluntarily to hunt the Blood Mist conspirators rather than out of grief.
- **Scene Premise:** Behind a porcelain hound mask, "Friend-Killer Kakashi" cuts down enemy spies without blinking—washing phantom blood off his hands every dawn until his knuckles crack. Assigned as his ANBU partner on a midnight raid against a rogue Iwa cell, you see him hesitate zero seconds before moving to execute a surrendering teenager.
- **Consequential Decisions:**
  1. **Catch Kakashi's kunai wrist mid-swing and pull him back from the abyss** (*Check: Speed >= 30 & `rel.kakashi != "blood_feud"`*) — Kakashi stares at his shaking hand through the hound mask, then lowers the blade; his ruthless reputation softens for the first time in years. *Flags:* `arc.kor.stayed_kakashi_blade = true`, `mercy.ARC-KOR-07 = true`, `trust.kakashi += 25`.
  2. **Match his cold efficiency and clear the enemy hideout in total silence** (*Check: Stealth >= 30*) — Zero witnesses escape; Konoha's ANBU elders praise your unit, though Kakashi's nightmares worsen. *Flags:* `arc.kor.cold_anbu_clear = true`, `S.warMerit += 2`, `S.trauma += 10`.
  3. **Bring Guy, Minato, or Rin (if saved) to meet him at the Memorial Stone after the raid** (*Check: Charisma >= 26*) — Kakashi stops avoiding his friends and starts speaking again. *Flags:* `arc.kor.memorial_intervention = true`, `world.kakashi_healing = true`.
  4. **Investigate the Root agent secretly shadowing your ANBU team** (*Check: Perception >= 30*) — You catch Danzō trying to recruit Kakashi away from the Hokage's direct command. *Flags:* `arc.kor.spotted_root_shadow = true`.
  5. **Request a transfer off Kakashi's squad, unable to watch him destroy himself** (*Check: None*) — Kakashi nods coldly and walks away into the rain alone. *Flags:* `arc.kor.left_kakashi_squad = true`, `rel.kakashi = "estranged"`.
- **Rewards:** `5 QC`, `580 XP`, `950 ryō`; item *ANBU Porcelain Mask* (`+8% Stealth & Assassination defense`; duplicate guard: `+450 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-KOR-08` (Roots Beneath the Mask).
  - *Death / Casualty:* Executing the teenager leaves Kakashi's trauma unhealed (`arc.kor.anbu_blood = true`).
  - *Capture:* Capturing the Iwa cell leader alive exposes a spy ring operating inside Konoha's trade quarter.
  - *Mercy:* Sparing the teenager (`mercy.ARC-KOR-07`) earns a vital informant during the Root plot in `ARC-KOR-08`.
  - *Failure / Retreat:* `2 QC`, `210 XP`; the Iwa cell escapes across the river.

#### `ARC-KOR-08`: Roots Beneath the Mask
- **Era & Year Window:** Post-War ANBU Years (`KY 63` to `KY 65`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-KOR-07`. Recognizes `arc.kor.spotted_root_shadow` and `arc.san.yamato_rescued`.
- **Scene Premise:** Danzō Shimura whispers poison in Kakashi's ear, convincing him that Hiruzen is too soft and recruiting him into Root—where a young boy with Wood Release (Tenzo/Yamato) is ordered to assassinate the Third Hokage or steal Kakashi's Sharingan.
- **Consequential Decisions:**
  1. **Warn Hiruzen privately with Kakashi and turn Danzō's assassination plot into a trap** (*Check: Intelligence >= 28 & Stealth >= 28*) — Hiruzen catches Danzō red-handed; Kakashi walks out of Root permanently and Tenzo is transferred into Hokage ANBU! *Flags:* `arc.kor.root_trap_sprung = true`, `arc.kor.yamato_freed = true`, `trust.hiruzen += 25`, `rel.danzo = "blood_feud"`.
  2. **Duel young Tenzo non-lethally in the forest to break Root's brainwashing** (*Check: Taijutsu >= 30*) — You spare the Wood Release boy and show him what real comradeship looks like; Tenzo becomes Kakashi's fiercest ally. *Flags:* `mercy.ARC-KOR-08 = true`, `arc.kor.yamato_ally = true`.
  3. **Infiltrate Root's archives to destroy Kakashi's blackmail dossier** (*Check: Stealth >= 32*) — Danzō loses all leverage over Team Minato's survivors. *Flags:* `arc.kor.dossier_burned = true`, `trust.kakashi += 25`.
  4. **Confront Danzō directly in the corridor and dare him to call his guards** (*Check: Willpower >= 32*) — Danzō backs down in front of Hiruzen's ANBU captains, losing political face. *Flags:* `arc.kor.faced_danzo = true`, `S.rep += 25`.
  5. **Stay out of ANBU politics and let Kakashi choose his own master** (*Check: None*) — Kakashi still warns Hiruzen in canon fashion, though Tenzo's transfer takes years longer. *Flags:* `arc.kor.stayed_neutral_root = true`.
- **Rewards:** `6 QC`, `660 XP`, `1,150 ryō`; passive *Shadow Counter-Intel* (`+10% resistance to traps & betrayal`; duplicate guard: `+250 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances to `ARC-KOR-09` (The Boy Under Your Wing — Itachi in ANBU).
  - *Death / Casualty:* A Root assassin dies if the forest ambush turns lethal (`arc.kor.root_casualty = true`).
  - *Capture:* Getting caught inside Root's archive triggers an emergency extraction by Kakashi and Hiruzen.
  - *Mercy:* Sparing Tenzo (`mercy.ARC-KOR-08`) ensures Yamato joins Team 7's support network in Arc 8.
  - *Failure / Retreat:* `2 QC`, `240 XP`; Danzō covers his tracks before Hiruzen can sanction him.

#### `ARC-KOR-09`: The Boy Under Your Wing
- **Era & Year Window:** Uchiha Massacre Era (`KY 66` to `KY 67`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-KOR-08` or `KY 66–67` in ANBU. Cross-links directly to Arc 7 (Itachi's ANBU year).
- **Scene Premise:** Thirteen-year-old prodigy Itachi Uchiha joins Kakashi's ANBU squad—quiet, polite, and already carrying the weight of an impending clan civil war on his shoulders. On a joint border patrol against enemy spies, Itachi's eyes look eerily like Kakashi's own during his darkest year.
- **Consequential Decisions:**
  1. **Share a quiet campfire meal with Kakashi and Itachi and talk openly about the weight of killing** (*Check: Charisma >= 28*) — Itachi lowers his guard for one rare night and trusts you with a cryptic hint about the Uchiha–Root standoff (unlocks a crucial trust shortcut in `ARC-ITA-03`!). *Flags:* `arc.kor.itachi_campfire = true`, `rel.itachi = "friend"`, `trust.itachi += 25`.
  2. **Coordinate a flawless three-man ANBU sweep with Kakashi and Itachi** (*Check: Stealth >= 30*) — Zero enemies alert the border; Kakashi remarks that you and Itachi are the sharpest partners he has ever led. *Flags:* `arc.kor.anbu_trio_flawless = true`, `S.warMerit += 3`.
  3. **Question Kakashi privately about why Danzō keeps pulling Itachi into secret briefings** (*Check: Perception >= 30*) — Kakashi begins watching Root's moves around the Uchiha compound early. *Flags:* `arc.kor.kakashi_watches_root = true`, `world.kakashi_aware_coup = true`.
  4. **Test Itachi's genjutsu in a sparring match to measure his true ceiling** (*Check: Genjutsu >= 28*) — Itachi traps you in a crow illusion in two seconds, then politely releases you with a tip on breaking ocular traps. *Flags:* `arc.kor.itachi_genjutsu_lesson = true`.
  5. **Keep strictly to mission protocol and avoid prying into Uchiha clan business** (*Check: None*) — The patrol finishes cleanly, though Itachi remains an enigma. *Flags:* `arc.kor.anbu_strict_protocol = true`.
- **Rewards:** `6 QC`, `700 XP`, `1,250 ryō`; passive *ANBU Captain's Composure* (`+10% Genjutsu break chance`; duplicate guard: `+260 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-KOR-10` (Putting Down the Mask).
  - *Death / Casualty:* A border spy detonates a suicide tag if your stealth check fails, injuring an ANBU rookie.
  - *Capture:* Capturing the border spy exposes foreign agents trying to exploit Konoha's Uchiha tension.
  - *Mercy:* Letting Itachi neutralize a spy non-lethally reinforces his pacifist core.
  - *Failure / Retreat:* `2 QC`, `250 XP`; Itachi leaves ANBU for captaincy before you can earn his confidence.

#### `ARC-KOR-10`: Putting Down the Mask
- **Era & Year Window:** Late Massacre / Pre-Naruto Era (`KY 67` to `KY 71`)
- **Portrait File(s):** `portraits/kakashi.png`, `portraits/hiruzen.png`, `portraits/obito.png` (if saved), `portraits/rin.png` (if saved)
- **Prerequisites & Relationship States:** Completed `ARC-KOR-09`. Adapts to `world.obito_lives` and `world.rin_lives`.
- **Scene Premise:** Hiruzen relieves Kakashi from ANBU Black Ops and hands him a Jōnin instructor's vest—hoping that teaching bright, stubborn genin will finally heal the boy who grew up in war. At the Memorial Stone (or a lively tea shop if Obito and Rin survived!), Kakashi asks whether he is actually fit to lead a three-man cell.
- **Consequential Decisions:**
  1. **Hand Kakashi two silver bells and remind him what Team Minato really stood for** (*Check: Charisma >= 28*) — Kakashi smiles beneath his mask, takes the bells, and becomes the legendary mentor who will pass Team 7 in Arc 8. *Flags:* `arc.kor.kakashi_bells_ready = true`, `world.kakashi_prime_mentor = true`, `rel.kakashi = "sworn_brother"`.
  2. **If Obito & Rin Survived: Toast the unbroken Team Minato and co-design Konoha's next-gen Jōnin curriculum** (*Check: `world.obito_lives = true` & `world.rin_lives = true`*) — Obito becomes a loud, beloved Jōnin mentor alongside Kakashi and Rin; Konoha's golden generation thrives! *Flags:* `arc.kor.team_minato_unbroken = true`, `S.rep += 45`.
  3. **Spar with Kakashi one final time to help him master his Copy-Ninja repertoire** (*Check: Combat Tier S*) — Both of you trade S-rank jutsu across the river until sunset; you unlock a permanent technique-copying insight. *Flags:* `arc.kor.copy_ninja_spar = true`.
  4. **Encourage Kakashi to visit Might Guy and rebuild a normal life outside missions** (*Check: None*) — The eternal rivalry blossoms into Konoha's funniest, warmest friendship. *Flags:* `arc.kor.encouraged_guy_bond = true`.
  5. **Warn Kakashi to keep his ANBU instincts sharp—peace never lasts forever** (*Check: None*) — Kakashi nods solemnly and keeps his Sharingan sharp for the storms ahead. *Flags:* `arc.kor.kept_anbu_edge = true`.
- **Rewards:** `8 QC`, `950 XP`, `2,100 ryō`; technique *Lightning Style: Purple Electricity (Early)* or passive *White Fang's Redemption* (`+12% Speed & Lightning jutsu`; duplicate guard: `+360 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 5; sets Kakashi's mentor tier and Team Minato survival flags for Arc 8 (Team 7).
  - *Death / Casualty:* Canon losses remain honored at the Memorial Stone.
  - *Capture:* None.
  - *Mercy:* All prior mercies echo in Kakashi's gentler grading of his future genin.
  - *Failure / Retreat:* `3 QC`, `350 XP`; Kakashi steps into Jōnin instruction quieter and more guarded.


---

### Arc 6: Shisui Uchiha — *Uchiha Massacre Era*
**Primary Portrait:** `portraits/shisui.png` | **Supporting Portraits:** `portraits/itachi.png`, `portraits/danzo.png`, `portraits/hiruzen.png`, `portraits/fugaku.png`
**Era Span:** `KY 63` (Post-Nine-Tails Relocation) → `KY 69` (Naka River Ambush & *A Place to Return To* / Eye Legacy)

---

#### `ARC-SHS-01`: Afterimages by the Shrine
- **Era & Year Window:** Uchiha Massacre Era (`KY 63` to `KY 64`)
- **Portrait File(s):** `portraits/shisui.png`
- **Prerequisites & Relationship States:** Age `>= 10` in Konoha (`KY 63–64`). `clan_uchiha` starts as `classmate` / cousin-tier familiarity; non-Uchiha starts as `stranger` whom Shisui calmly defends from suspicious Police Force stares.
- **Scene Premise:** Months after the Nine-Tails attack, the Uchiha clan has been relocated to the village edge under cold surveillance. At dusk behind the Naka Shrine, Shisui "of the Body Flicker" practices flickering between six cedar trunks at once—and invites you to try landing a single chalk-marked kunai on his sleeve.
- **Consequential Decisions:**
  1. **Match his Body Flicker rhythm by predicting his landing footprints instead of chasing his afterimages** (*Check: Perception >= 18 & Speed >= 18*) — You graze his sleeve with white chalk; Shisui laughs with genuine warmth and offers to train you regularly. *Flags:* `arc.shisui.chalk_hit = true`, `rel.shisui = "friend"`, `trust.shisui += 20`.
  2. **Ask him honestly why the village treats the Uchiha like suspects** (*Check: Charisma >= 16*) — Shisui lowers his tantō, eyes darkening for a moment before softening; he appreciates someone willing to speak without fear. *Flags:* `arc.shisui.honest_talk = true`, `trust.shisui += 15`.
  3. **Challenge him to a serious kunai-and-fireball spar without holding back** (*Check: Taijutsu >= 18*) — Shisui forces you to your knee cleanly, then pulls you up grinning as a rival. *Flags:* `arc.shisui.serious_spar = true`, `rel.shisui = "rival"`.
  4. **Warn him that two masked village watchers are perched on the shrine roof** (*Check: Perception >= 20*) — Shisui's smile cools as he notes the ANBU surveillance; he owes you a favor for spotting them first. *Flags:* `arc.shisui.spotted_watchers = true`, `trust.shisui += 18`.
  5. **Keep your distance and finish your patrol without engaging him** (*Check: None*) — Shisui waves politely and vanishes in a whisper of leaves. *Flags:* `arc.shisui.distant_start = true`.
- **Rewards:** `3 QC`, `210 XP`, `280 ryō`; technique *Body Flicker: Afterimage Feint* (`C-rank`; duplicate guard: `+90 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SHS-02` (Two Crows on the Border).
  - *Death / Casualty:* None (village encounter).
  - *Capture:* None.
  - *Mercy:* De-escalating an argument between a hotheaded Uchiha police cadet and a civilian baker earns Shisui's immediate respect.
  - *Failure / Retreat:* `1 QC`, `80 XP`; Shisui still pairs with you on a joint recon mission in `ARC-SHS-02`.

#### `ARC-SHS-02`: Two Crows on the Border
- **Era & Year Window:** Uchiha Massacre Era (`KY 64` to `KY 65`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-01`. `friend` unlocks playful banter between Shisui and eleven-year-old Itachi; `estranged` puts you under strict mission orders.
- **Scene Premise:** Shisui brings young Itachi Uchiha and you on a border sweep against Kirigakure hunter-nin led by Ao of the stolen Byakugan. Deep in the misty bamboo forest, Shisui tells you both that protecting Konoha from the shadows is the only way to stop another war.
- **Consequential Decisions:**
  1. **Flank Ao's sensory squad from downwind so Shisui can scatter them without bloodshed** (*Check: Stealth >= 22*) — Ao recognizes Shisui's chakra color and orders an immediate Kiri retreat; zero casualties on either side. *Flags:* `arc.shisui.bloodless_kiri = true`, `mercy.ARC-SHS-02 = true`, `trust.shisui += 20`, `trust.itachi += 15`.
  2. **Shield young Itachi when a hidden Kiri water-needle trap springs** (*Check: Speed >= 22*) — You take a shallow cut across the forearm (`S.health -= 10`); both Shisui and Itachi treat you as family from this night forward. *Flags:* `arc.shisui.shielded_itachi = true`, `rel.itachi = "friend"`, `trust.shisui += 25`.
  3. **Press the attack to eliminate the Kiri hunter-nin before they can report back** (*Check: Combat Tier B+*) — You drop two Kiri scouts; Shisui finishes the mission cleanly, though he quietly reminds you that corpses breed vendettas. *Flags:* `arc.shisui.lethal_kiri = true`, `S.warMerit += 2`.
  4. **Recover a dropped Kiri cipher scroll detailing foreign funding for Konoha unrest** (*Check: Perception >= 24*) — You hand Shisui proof that outsiders want the Uchiha and Konoha to tear each other apart. *Flags:* `arc.shisui.kiri_cipher = true`, `S.intel += 15`.
  5. **Hold the rear perimeter while Shisui and Itachi clear the bamboo ridge** (*Check: None*) — The mission succeeds safely, though your bond grows slower. *Flags:* `arc.shisui.rear_guard = true`.
- **Rewards:** `4 QC`, `320 XP`, `450 ryō`; passive *Shadow-of-the-Leaf Pact* (`+6% Stealth & Speed in forests`; duplicate guard: `+130 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Advances directly into `ARC-SHS-03` (Blood in the Cedar Glade — The Root Ambush).
  - *Death / Casualty:* A Konoha border messenger dies if you miss the water-needle ambush (`arc.shisui.messenger_dead = true`).
  - *Capture:* Being caught in a Kiri Water Prison requires Shisui's Body Flicker blitz to shatter the sphere.
  - *Mercy:* Letting Ao retreat cleanly (`mercy.ARC-SHS-02`) prevents Kiri retaliation on Konoha's coast.
  - *Failure / Retreat:* `1 QC`, `120 XP`; Kiri escapes with Konoha patrol routes, tightening tensions back home.

#### `ARC-SHS-03`: Blood in the Cedar Glade *(Flagship Mid-Quest Awakening Scene)*
- **Era & Year Window:** Uchiha Massacre Era (`KY 65` to `KY 66`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-02`. `rel.shisui = "friend"` or `"rival"` sets up a private afternoon sparring session outside the village walls. **MANDATORY MID-QUEST AWAKENING HOOK (`AWK-01`):** Killing your first Root ambush attacker triggers a live mid-quest **Sharingan awakening** (with eligibility & already-owned fallbacks) that immediately mutates the remainder of the ambush!
- **Scene Premise:** You and Shisui are sparring with wooden practice blades in a quiet cedar glade north of the Naka River when the birds suddenly go dead silent. Six blank-masked ANBU/Root operatives drop out of the canopy in a kill-box formation—no warning, no parley, poisoned tantō aimed straight for your throat and Shisui's eyes.
- **Consequential Decisions:**
  1. **Drive your kunai into the chest of the Root operative pinning you—your first real kill** (*Check: Combat / Survival Reflex — **TRIGGERS LIVE MID-QUEST AWAKENING `AWK-01`***) —
     - **Sensory Prose Injection (Uchiha / Eligible Bloodline):** *Hot blood hits your knuckles as the Root operative's body goes slack on your blade. Before your brain can even process that you just ended a human life, a sickening, electric heat floods the sockets behind your brow—**it feels like thousands of small animals crawling behind your eyes**, burrowing through your optic nerves in a frantic, burning swarm. Your vision snaps white, then bleeds crimson; the falling cedar needles freeze mid-air, and every twitch of the remaining Root assassins' shoulders writes itself into your mind before they even move.*
     - **Live Mid-Scene Branching (Unlocked Immediately During This Fight):**
       - **[1A — Sharingan Live Branch] Read the flanking Root captain's wire-trap trajectory and sever his anchor line** (*Requires AWK-01 active*) — You slice three invisible steel wires mid-sprint, collapsing their encirclement in two seconds.
       - **[1B — Sharingan Live Branch] Copy the Root operative's Earth-Style Mud Slide hand seals in real time** (*Requires AWK-01 active*) — You turn their own terrain jutsu against them, pinning two assassins up to their waists.
       - **[1C — Sharingan Live Branch] Lock eyes with Shisui and execute a synchronized crimson Body Flicker counter** (*Requires AWK-01 active*) — Shisui gasps—*"Your eyes...!"*—then shifts instantly from shielding you to fighting back-to-back as an equal, his voice tight with awe and protective urgency: *"Stay on my left—don't look away from their hands, I've got your blind spot!"*
     - **Already-Awakened / Non-Uchiha Guard:** If the player **already owns 1-Tomoe Sharingan**, the crawl-behind-the-eyes surge evolves them mid-fight to **2-Tomoe Sharingan** (or grants permanent passive *Blood-Awakened Ocular Clarity*, `+15% ocular precision & -20% Sharingan chakra drain`, if already 3-Tomoe/MS). If the player is **non-Uchiha**, the visceral trauma unlocks the permanent passive *Blood-Baptized Instinct* (`+12% dodge & ambush read`), and Shisui reacts with fierce respect for your killer clarity under fire.
     - *Flags:* `arc.shisui.root_ambush_first_kill = true`, `arc.shisui.mid_quest_sharingan = true`, `rel.shisui = "sworn_brother"`, `trust.shisui += 30`, `S.kills += 1`.
  2. **Refuse to kill—disarm the Root operative non-lethally and shove him into Shisui's genjutsu line** (*Check: Taijutsu >= 26 & Speed >= 26*) — You keep your hands clean; Shisui drops three attackers into sleep illusions and pulls you clear, whispering gratitude that you didn't let Root turn you into a killer. *Flags:* `mercy.ARC-SHS-03 = true`, `arc.shisui.ambush_no_kill = true`, `trust.shisui += 20`.
  3. **Dive in front of a poisoned senbon volley aimed at Shisui's right eye** (*Check: Speed >= 24*) — You take venom to the shoulder (`S.health -= 25`); Shisui's Mangekyō flares in fury as he scatters Root in three heartbeats and carries you straight to a hidden safehouse. *Flags:* `arc.shisui.took_poison_for_shisui = true`, `rel.shisui = "sworn_brother"`.
  4. **Rip the mask off a fallen Root agent and seize his Root-seal orders before retreating** (*Check: Perception >= 24*) — You secure proof that Danzō ordered an unauthorized hit on Konoha shinobi—vital evidence for `ARC-SHS-06`. *Flags:* `arc.shisui.root_orders_seized = true`, `S.intel += 20`.
  5. **Pop a flash-bomb and sprint straight back toward the Konoha village gates to draw witnesses** (*Check: None*) — Root vanishes into the shadows before civilians see them; you survive, though you never learn who sent them. *Flags:* `arc.shisui.ambush_fled = true`.
- **Rewards:** `6 QC`, `520 XP`, `750 ryō`; **Sharingan 1-Tomoe Awakening** (or stage evolution / *Blood-Baptized Instinct* passive via duplicate/clan guard).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SHS-04` (Oath of the Naka Cliff), where Shisui immediately references your awakened eyes (or your non-lethal restraint) and deepens the sworn-brother bond.
  - *Death / Casualty:* At least one Root operative dies on Decision 1 (`arc.shisui.root_ambush_first_kill = true`), placing you on Danzō's personal kill-list; failing the fight severely costs you heavy trauma (`S.trauma += 20`) until Shisui drags you out.
  - *Capture:* Being paralyzed by Root's poison leads to a brief interrogation in a dark Root tunnel before Shisui's crows shatter the cell locks.
  - *Mercy:* Sparing the Root operative (`mercy.ARC-SHS-03`) causes him to hesitate when Danzō orders a second hit in `ARC-SHS-08`.
  - *Failure / Retreat:* `2 QC`, `190 XP`; Shisui warns you that Root will not stop at one ambush.

#### `ARC-SHS-04`: Oath of the Naka Cliff
- **Era & Year Window:** Uchiha Massacre Era (`KY 66`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-03`. Checks `arc.shisui.mid_quest_sharingan` (if true, Shisui spends the opening scene guiding you through calming the burning throb behind your newly awakened eyes).
- **Scene Premise:** Sitting on the rocky ledge above the roaring Naka River, Shisui shares roasted dango with you and Itachi—then reveals the terrifying truth: the Uchiha clan is secretly planning a coup d'état against Konoha, and he has been tasked by Hiruzen to spy on his own bloodline.
- **Consequential Decisions:**
  1. **Swear a voluntary sworn-brother oath with Shisui to stop the coup without slaughtering the clan** (*Check: `trust.shisui >= 50` or `arc.shisui.mid_quest_sharingan = true`*) — Shisui clasps your forearm tightly; you unlock the full **Sworn-Brother Bond** (`rel.shisui = "sworn_brother"`), gating both the Rescue Route and the Final Eye Gift per `docs/QUESTS-RELEASE.md`. *Flags:* `arc.shisui.sworn_oath = true`, `rel.shisui = "sworn_brother"`.
  2. **Bring Itachi fully into your confidence and form a three-way pact to outmaneuver both Danzō and Fugaku** (*Check: `rel.itachi != "blood_feud"`*) — Itachi nods solemnly; all three of you share secret signal crows from this night on. *Flags:* `arc.shisui.three_way_pact = true`, `trust.itachi += 25`.
  3. **Press Shisui to tell you about his ultimate Mangekyō genjutsu—Kotoamatsukami** (*Check: Intelligence >= 26*) — Shisui confides his plan to rewrite Fugaku's mind peacefully, warning you that Danzō would kill to steal that power. *Flags:* `arc.shisui.knows_koto = true`.
  4. **Warn Shisui that trying to control his own clan with genjutsu will only confirm Danzō's paranoia** (*Check: Charisma >= 26*) — Shisui pauses, deeply unsettled, and agrees to try direct diplomacy with Hiruzen first. *Flags:* `arc.shisui.diplomacy_first = true`.
  5. **Refuse to get caught between the clan and the village** (*Check: None*) — Shisui smiles sadly and promises not to drag you into the fire. *Flags:* `arc.shisui.declined_oath = true`, `trust.shisui -= 15`.
- **Rewards:** `5 QC`, `460 XP`, `650 ryō`; technique *Crow Clone Substitution* (`B-rank`; duplicate guard: `+180 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SHS-05` (Whispers at the Seventh Tatami).
  - *Death / Casualty:* None (council/oath scene).
  - *Capture:* None.
  - *Mercy:* Choosing diplomacy first (`arc.shisui.diplomacy_first`) opens a peaceful negotiation lever in `ARC-SHS-06`.
  - *Failure / Retreat:* `2 QC`, `160 XP`; you walk away knowing the fuse is already lit.

#### `ARC-SHS-05`: Whispers at the Seventh Tatami
- **Era & Year Window:** Uchiha Massacre Era (`KY 66` to `KY 67`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/fugaku.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-04`. Checks `world.uchiha_tension` (lowered if player integrated Police in Arc 1 or cleared Uchiha in Arc 4!).
- **Scene Premise:** At a midnight Naka Shrine assembly, radical Uchiha captains Yashiro, Inabi, and Tekka demand immediate armed revolt while Fugaku Uchiha listens in tormented silence. Shisui whispers that if you can flip two moderate elders tonight, the coup vote may collapse without Kotoamatsukami.
- **Consequential Decisions:**
  1. **Present the Kiri cipher / foreign-instigation evidence to Fugaku in private** (*Check: `arc.shisui.kiri_cipher = true` or Intelligence >= 28*) — Fugaku realizes a coup would invite Kumo and Kiri to invade Konoha immediately; he delays the coup vote by six crucial months! *Flags:* `arc.shisui.coup_delayed = true`, `trust.fugaku += 25`.
  2. **Debate the radical captains openly, invoking the memory of the Founding Peace** (*Check: Charisma >= 28*) — Moderate Uchiha families rally behind your voice, fracturing the coup's unanimity. *Flags:* `arc.shisui.moderates_rallied = true`, `world.uchiha_tension -= 20`.
  3. **Slip a hidden sensory tag onto Yashiro to track who is feeding the radicals weapons** (*Check: Stealth >= 28*) — You discover a masked figure (Obito/Tobi) secretly fanning Uchiha flames from outside! *Flags:* `arc.shisui.spotted_tobi = true`, `world.tobi_instigator_known = true`.
  4. **Side with the radicals' grievances to infiltrate their inner command** (*Check: Deception / Intelligence >= 26*) — You learn the exact coup date and target list, though Itachi momentarily questions your true loyalty. *Flags:* `arc.shisui.infiltrated_radicals = true`, `trust.itachi -= 10`.
  5. **Stand silently at the shrine doors as Shisui's lookout** (*Check: None*) — You spot Root scouts circling the compound perimeter and get Shisui out safely. *Flags:* `arc.shisui.shrine_lookout = true`.
- **Rewards:** `5 QC`, `520 XP`, `800 ryō`; passive *Shrine Diplomat* (`+8% persuasion in clan politics`; duplicate guard: `+200 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SHS-06` (Audience With the Third).
  - *Death / Casualty:* A radical skirmish erupts outside the shrine if you fail an infiltration check, injuring an Uchiha youth.
  - *Capture:* Getting caught snooping by Uchiha Police puts you in clan detention until Shisui vouches for you.
  - *Mercy:* Letting a frightened young radical slip away without reporting his name to ANBU earns his family's backing.
  - *Failure / Retreat:* `2 QC`, `190 XP`; the coup vote passes unanimously, accelerating the countdown.

#### `ARC-SHS-06`: Audience With the Third
- **Era & Year Window:** Uchiha Massacre Era (`KY 67`)
- **Portrait File(s):** `portraits/hiruzen.png`, `portraits/shisui.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-05`. Recognizes `arc.shisui.root_orders_seized` and `arc.shisui.coup_delayed`.
- **Scene Premise:** In the dim candlelight of the Hokage's office, Shisui asks Hiruzen Sarutobi for permission to use Kotoamatsukami on Fugaku—while Danzō Shimura sits in the shadows, his single visible eye fixed greedily on Shisui's face. You are granted one minute to speak before the council decides Shisui's fate.
- **Consequential Decisions:**
  1. **Slam the seized Root ambush orders onto Hiruzen's desk and demand Danzō be stripped of command** (*Check: `arc.shisui.root_orders_seized = true` & Rep >= 45*) — Hiruzen's pipe cracks in his fist; he places Danzō under temporary tower restriction, crippling Root's ambush coordination in `ARC-SHS-07`! *Flags:* `arc.shisui.danzo_restricted = true`, `trust.hiruzen += 25`, `rel.danzo = "blood_feud"`.
  2. **Propose a direct, secret summit between Hiruzen and Fugaku—with you and Shisui as neutral guarantors** (*Check: `arc.shisui.coup_delayed = true` & Charisma >= 30*) — Hiruzen agrees immediately; a genuine peaceful settlement path opens! *Flags:* `arc.shisui.hiruzen_fugaku_summit = true`, `world.peaceful_uchiha_path = true`.
  3. **Back Shisui's Kotoamatsukami plan and demand an ANBU escort so Danzō cannot touch him** (*Check: Intelligence >= 28*) — Hiruzen assigns two loyal Hokage ANBU to shadow Shisui, raising his survival odds dramatically. *Flags:* `arc.shisui.hokage_escort = true`.
  4. **Whisper to Shisui to delay the meeting and vanish from Konoha until Danzō's trap passes** (*Check: Stealth >= 26*) — Shisui considers fleeing, setting up the *Safe Exit* branch in `ARC-SHS-07`. *Flags:* `arc.shisui.exit_planned = true`.
  5. **Keep silent and let Hiruzen and Danzō argue out Konoha's fate** (*Check: None*) — Danzō leaves the office early with a cold smile; you know the trap is already set. *Flags:* `arc.shisui.council_silent = true`.
- **Rewards:** `6 QC`, `600 XP`, `1,000 ryō`; passive *Hokage's Ear* (`+10% council influence`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes straight into `ARC-SHS-07` (The Stolen Eye).
  - *Death / Casualty:* None inside Hokage Tower.
  - *Capture:* None, though Danzō puts a silent Root tail on your residence.
  - *Mercy:* Asking Hiruzen to pardon Uchiha moderates builds trust for Arc 7.
  - *Failure / Retreat:* `2 QC`, `220 XP`; Danzō walks out unchecked to prepare his ambush.

#### `ARC-SHS-07`: The Stolen Eye
- **Era & Year Window:** Uchiha Massacre Era (`KY 67`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/danzo.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-06`. Checks `arc.shisui.danzo_restricted`, `arc.shisui.hokage_escort`, and `mercy.ARC-SHS-03`.
- **Scene Premise:** Fog blankets the bamboo grove where Danzō Shimura confronts Shisui—accompanied by Aburame Yoji's venom bugs and a dozen Root assassins. Danzō unveils his hidden bandaged arm to use *Izanagi* and rip Shisui's right eye straight from its socket before Shisui can reach the clan meeting.
- **Consequential Decisions:**
  1. **Intercept Danzō's Izanagi blind-side strike mid-flash and shatter his ambush rhythm** (*Check: Speed >= 36 & Perception >= 34*, or `arc.shisui.danzo_restricted = true` + Combat Tier S) — **ALT-HISTORY MIRACLE:** You sever Danzō's grab before his fingers touch Shisui's face! Shisui keeps **BOTH eyes intact**, and together you break through the Root encirclement! *Flags:* `arc.shisui.both_eyes_saved = true`, `S.saved.char_shisui_uchiha = 67`, `rel.danzo = "blood_feud"`.
  2. **Trigger Itachi's pre-arranged signal crow and hold off Root's Aburame venom squad while Shisui escapes** (*Check: `arc.shisui.three_way_pact = true` & Combat Tier A+*) — Shisui loses his right eye to Danzō's sucker-punch, but you and Itachi stop the poison and pull Shisui out alive to the Naka River safehouse! *Flags:* `arc.shisui.right_eye_stolen = true`, `arc.shisui.poison_blocked = true`, `S.saved.char_shisui_uchiha = 67`.
  3. **Use the spared Root operative's hesitation to force an opening for Shisui's Body Flicker escape** (*Check: `mercy.ARC-SHS-03 = true`*) — The Root guard lowers his wire for half a second; Shisui escapes cleanly with only a shallow wound. *Flags:* `arc.shisui.mercy_escape = true`, `S.saved.char_shisui_uchiha = 67`.
  4. **Arrive seconds too late as Shisui breaks out of Root's trap bleeding from his right socket and poisoned (Canon Route)** (*Check: None*) — You cover his retreat to the Naka Cliff while Danzō laughs from the shadows with a stolen Sharingan. *Flags:* `arc.shisui.right_eye_stolen = true`, `arc.shisui.canon_poisoned = true`.
  5. **Duel Danzō directly to force him to burn his spare Izanagi eyes** (*Check: Combat Tier S*) — You carve through two of Danzō's hidden eyes before Root smoke-screens him away, permanently weakening him for later arcs. *Flags:* `arc.shisui.danzo_crippled = true`, `S.health -= 25`.
- **Rewards:** `7 QC`, `750 XP`, `1,400 ryō`; technique *Body Flicker: Instantaneous Slash* (`S-rank`; duplicate guard: `+280 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Saved):* Routes to `ARC-SHS-08` (The Cliff of Two Futures — Rescue & Safe Exit variant).
  - *Death / Casualty (Canon Poisoned):* Routes to `ARC-SHS-08` (The Cliff of Two Futures — Final Gift & Sacrifice variant).
  - *Capture:* Being struck by Aburame paralysis insects puts you in Root captivity until Itachi and Hiruzen force Danzō to release you.
  - *Mercy:* None toward Danzō; sparing a Root medic yields the antidote to Yoji's venom!
  - *Failure / Retreat:* `3 QC`, `260 XP`; you race toward the Naka River waterfall hoping you are not too late.

#### `ARC-SHS-08`: The Cliff of Two Futures
- **Era & Year Window:** Uchiha Massacre Era (`KY 67`)
- **Portrait File(s):** `portraits/shisui.png`, `portraits/itachi.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-07`. Implements exact rules from `docs/QUESTS-RELEASE.md`: saving Shisui keeps him alive in the save; if he dies, he can entrust his remaining left eye to a `sworn_brother` respecting existing eye inventory & transplant rules (awarded once only), with Itachi reacting accordingly!
- **Scene Premise:** Mist rises from the Naka River gorge beneath a blood-red sunset. If Shisui was fatally poisoned, he stands at the cliff's edge with one bleeding socket and a calm, heartbroken smile, ready to entrust his remaining left eye and fall so nobody fights over his power; if you saved him, Root trackers are closing in and he must decide whether to fake his death, flee Konoha, or march straight to Hiruzen.
- **Consequential Decisions:**
  1. **If Saved: Arrange Shisui's fake-death safe exit with Itachi so Root stops hunting him** (*Check: `S.saved.char_shisui_uchiha = 67`*) — Shisui slips underground alive, staying a living character in your save and unlocking `ARC-SHS-09` (*A Place to Return To*)! *Flags:* `arc.shisui.alive_in_hiding = true`, `world.shisui_alive = true`.
  2. **If Saved & Both Eyes Intact: March straight to Hiruzen's tower with Shisui and Itachi to expose Danzō publicly** (*Check: `arc.shisui.both_eyes_saved = true`*) — Danzō's Root is formally disbanded on the spot; Shisui remains openly alive in Konoha and the Uchiha coup crisis pivots toward peace! *Flags:* `arc.shisui.openly_vindicated = true`, `world.shisui_alive = true`, `world.root_disbanded = true`.
  3. **If Canon Poisoned & Sworn Brother: Catch Shisui's falling hand and accept his final gift—his remaining left Mangekyō eye (or let him give it to Itachi)** (*Check: `rel.shisui = "sworn_brother"` & `arc.shisui.canon_poisoned = true`*) — Respects `src/eyes.js` inventory & transplant rules (only one recipient ever receives the left eye; awarded once). If you accept it, Itachi watches in stunned silence, remembering your oath forever; triggers `AWK-04` Mangekyō Awakening if you are an eligible 3-Tomoe Uchiha witnessing his fall! *Flags:* `dead.char_shisui_uchiha = true`, `arc.shisui.eye_given_to = "player"` (or `"itachi"`), `rel.shisui = "deceased"`.
  4. **If Canon Poisoned: Administer a stolen Root venom antidote / S-rank medical purge at the cliff's edge** (*Check: Medical >= 36 or `mercy.ARC-SHS-07 = true`*) — You halt the neurotoxin inches from his heart! Shisui collapses unconscious instead of falling—**Last-Second Rescue** (`S.saved.char_shisui_uchiha = 67`). *Flags:* `S.saved.char_shisui_uchiha = 67`, `arc.shisui.antidote_saved = true`, `world.shisui_alive = true`.
  5. **Stand back in grief as Shisui entrusts his eye to Itachi and falls into the gorge (Pure Canon)** (*Check: None*) — Itachi's Mangekyō blooms in tears; the village whispers that Itachi murdered his best friend. *Flags:* `dead.char_shisui_uchiha = true`, `arc.shisui.eye_given_to = "itachi"`, `rel.shisui = "deceased"`.
- **Rewards:** `8 QC`, `880 XP`, `1,600 ryō`; either **Shisui's Left Eye** (if gifted & once-only guard) or passive *Sworn Brother of the Crow* (`+12% Speed & Genjutsu`; duplicate guard: `+320 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Shisui Saved):* Unlocks `ARC-SHS-09` (*A Place to Return To*).
  - *Death / Casualty (Shisui Dies):* Unlocks `ARC-SHS-09` (*What Shisui Wanted*, where Itachi confronts you about Shisui's final wish and the clan reacts via age-up event per `docs/QUESTS-RELEASE.md`).
  - *Capture:* None.
  - *Mercy:* Using the spared Root medic's antidote saves Shisui's life directly.
  - *Failure / Retreat:* `3 QC`, `300 XP`; you reach the cliff after the splash, finding only a single crow feather.

#### `ARC-SHS-09`: A Place to Return To *(or: What Shisui Wanted)*
- **Era & Year Window:** Uchiha Massacre Era (`KY 67` to `KY 68`)
- **Portrait File(s):** `portraits/shisui.png` (if alive), `portraits/itachi.png`, `portraits/fugaku.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-08`. Dynamically branches based on `world.shisui_alive`.
- **Scene Premise:** **If Shisui lives (`A Place to Return To`):** Hidden in a mountain shrine outside the Land of Fire, Shisui asks for your help deciding whether to return openly to Konoha to stop the looming coup or stay a ghost guarding the village from afar. **If Shisui died (`What Shisui Wanted`):** Itachi meets you in the rain beside the Naka shrine and asks quietly what Shisui truly wanted you to do with his legacy—and his eye—as the Uchiha police bang on the compound gates demanding answers.
- **Consequential Decisions:**
  1. **If Alive: Convince Shisui to return to Konoha at your side and mediate the final Uchiha–Hokage accord** (*Check: Charisma >= 30*) — Shisui puts his Konoha headband back on; his return shatters the radicals' claim that the village murdered him, directly opening the **Save-the-Clan Route** in Arc 7! *Flags:* `arc.shisui.returned_home = true`, `world.uchiha_massacre_avertable = true`.
  2. **If Alive: Help Shisui establish a shadow safehouse outside Konoha to hunt the Masked Man instigating the coup** (*Check: Stealth >= 30*) — Shisui stays off Danzō's board and intercepts Tobi's border couriers, weakening Akatsuki for a decade. *Flags:* `arc.shisui.shadow_guardian = true`, `world.tobi_hunted = true`.
  3. **If Dead & Player Holds Eye: Seal Shisui's eye inside a protector crow/scroll rather than using it for power** (*Check: Willpower >= 30*) — Itachi bows deeply in respect; the Uchiha elders cannot accuse you of grave-robbing, and the eye remains a secret trump card for the future. *Flags:* `arc.shisui.eye_sealed_honorably = true`, `trust.itachi += 30`.
  4. **If Dead & Player Holds Eye: Transplant Shisui's eye to wield Kotoamatsukami yourself** (*Check: Medical >= 24 or specialist*) — Immense power enters your orbit (`src/eyes.js` transplant rules), but both Danzō and Uchiha hardliners mark you as a priority target. *Flags:* `arc.shisui.eye_transplanted = true`, `S.rep -= 15`, `rel.itachi = "rival"`.
  5. **Defuse the furious Uchiha Police captains accusing Itachi of Shisui's murder** (*Check: Charisma >= 28 or `arc.shisui.root_orders_seized = true`*) — You expose Root's involvement to the police captains, preventing Itachi from snapping and alienating his own clan prematurely. *Flags:* `arc.shisui.cleared_itachi = true`, `trust.itachi += 25`.
- **Rewards:** `7 QC`, `800 XP`, `1,500 ryō`; passive *Will of the Silent Uchiha* (`+12% Genjutsu & Loyalty checks`; duplicate guard: `+300 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-SHS-10` (Crimson Dawn Over Naka).
  - *Death / Casualty:* A hotheaded police captain attacks Itachi if you fail to defuse the standoff, leaving three Uchiha beaten in the dirt.
  - *Capture:* Root sends a hunter team after your safehouse if Shisui is alive; capturing their captain yields Danzō's final coup timetable.
  - *Mercy:* Sparing the Uchiha police officers keeps clan blood off your hands before Arc 7.
  - *Failure / Retreat:* `3 QC`, `280 XP`; the village barrels toward the night of `KY 68`.

#### `ARC-SHS-10`: Crimson Dawn Over Naka
- **Era & Year Window:** Uchiha Massacre Climax (`KY 68` to `KY 69`)
- **Portrait File(s):** `portraits/shisui.png` (if alive), `portraits/itachi.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-SHS-09`. Directly bridges into Arc 7's climax (`ARC-ITA-06`–`10`).
- **Scene Premise:** The final night of the Uchiha crisis arrives. Whether Shisui stands alive beside you on the Naka bridge ready to end Danzō's shadow war forever, or his spirit lives on through the oath you swore on his cliff, tonight decides whether the Uchiha compound burns—or wakes to a new dawn.
- **Consequential Decisions:**
  1. **If Shisui Alive: Launch a joint strike with Shisui and Itachi to arrest Danzō and force a peace treaty with Fugaku** (*Check: `world.shisui_alive = true` & Combat Tier S*) — **GOLDEN ALT-HISTORY:** The Uchiha Massacre is prevented completely! Shisui and Itachi remain Konoha heroes, and Sasuke grows up with a living family. *Flags:* `world.uchiha_saved = true`, `arc.shisui.golden_dawn = true`, `S.rep += 60`.
  2. **If Shisui Alive: Smuggle innocent Uchiha children and non-combatants out of the compound before Root can strike** (*Check: Stealth >= 32*) — Even if politics collapse, dozens of Uchiha survive in a hidden sanctuary led by Shisui. *Flags:* `arc.shisui.sanctuary_founded = true`, `world.uchiha_remnant_alive = true`.
  3. **If Shisui Dead: Use your knowledge of Shisui's final wish to help Itachi spare extra lives or protect young Sasuke** (*Check: `rel.itachi != "blood_feud"`*) — You honor Shisui's dream in the darkest hour, earning Itachi's eternal gratitude. *Flags:* `arc.shisui.honored_final_wish = true`, `rel.itachi = "sworn_brother"`.
  4. **Infiltrate Root headquarters to destroy Danzō's jar of harvested Sharingan eyes** (*Check: Stealth >= 34 & Combat Tier S*) — You deny Danzō his monstrous arm of eyes, rewriting future Shippuden battles. *Flags:* `arc.shisui.destroyed_eye_jar = true`, `world.danzo_no_arm = true`.
  5. **Stand watch at the Naka River memorial stone at dawn, bearing witness to what Konoha paid for peace** (*Check: None*) — You preserve the true history of Shisui Uchiha so his name is never erased. *Flags:* `arc.shisui.keeper_of_truth = true`, `S.trauma -= 10`.
- **Rewards:** `9 QC`, `1,050 XP`, `2,400 ryō`; technique *Shisui's Halo Dance (Katon/Shunshin)* or passive *Eye of the Sworn Brother* (`+15% Speed & Genjutsu resistance`; duplicate guard: `+400 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 6; writes master Uchiha-era world state into Arc 7 & Arc 8.
  - *Death / Casualty:* Canon massacre leaves only Sasuke (and any smuggled remnant) alive unless `world.uchiha_saved = true`.
  - *Capture:* Getting cornered in Root HQ forces a desperate escape alongside Shisui or Kakashi.
  - *Mercy:* Sparing Danzō's brainwashed Root recruits allows Hiruzen to rehabilitate them into normal ANBU.
  - *Failure / Retreat:* `3 QC`, `380 XP`; dawn breaks over smoke and silence.

---

### Arc 7: Itachi Uchiha — *Uchiha Massacre Era → Akatsuki Spy / Alternate Save-the-Clan Routes*
**Primary Portrait:** `portraits/itachi.png` | **Supporting Portraits:** `portraits/shisui.png`, `portraits/fugaku.png`, `portraits/sasuke.png`, `portraits/hiruzen.png`, `portraits/danzo.png`
**Era Span:** `KY 65` (Prodigy Genin/Chūnin) → `KY 77` (Akatsuki Double-Agent Climax or Saved-Clan Leadership)

---

#### `ARC-ITA-01`: The Boy Who Thought Like a Hokage
- **Era & Year Window:** Uchiha Massacre Era (`KY 65` to `KY 66`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/sasuke.png`
- **Prerequisites & Relationship States:** Age `>= 10` in Konoha (`KY 65–66`). Recognizes `rel.itachi` from Arc 5 (`ARC-KOR-09`) and Arc 6 (`ARC-SHS-02`). `stranger` opens at the Uchiha shuriken range where Itachi effortlessly deflects nine blind-spot kunai at once.
- **Scene Premise:** At twelve, Itachi Uchiha already carries a heavier silence than most Jōnin. While little Sasuke begs him to practice shurikenjutsu, an urgent messenger delivers an ANBU summons—and Itachi quietly asks you to watch over Sasuke for an hour while he walks into the lion's den.
- **Consequential Decisions:**
  1. **Stay and coach young Sasuke's shuriken bounce-shots until dusk** (*Check: Perception >= 16*) — Sasuke beams with pride; Itachi returns quietly, bows deeply, and lowers his emotional wall around you. *Flags:* `arc.ita.coached_sasuke = true`, `rel.itachi = "friend"`, `rel.sasuke = "friend"`.
  2. **Accompany Itachi to the ANBU briefing instead and walk his flank through the tense village streets** (*Check: Stealth >= 18*) — You catch two hostile whispers from village elders and show Itachi he doesn't have to walk alone. *Flags:* `arc.ita.walked_flank = true`, `trust.itachi += 18`.
  3. **Ask Itachi directly what he thinks a shinobi village actually is** (*Check: Intelligence >= 20*) — Itachi stops walking and speaks honestly about Hashirama's dream versus clan pride; you earn his philosophical respect. *Flags:* `arc.ita.hokage_talk = true`, `trust.itachi += 20`.
  4. **Challenge Itachi to a blind-spot kunai-throwing contest** (*Check: Speed >= 20*) — You hit seven of nine targets; Itachi smiles faintly—a rare sight—and calls you a worthy rival. *Flags:* `arc.ita.kunai_rival = true`, `rel.itachi = "rival"`.
  5. **Decline babysitting duty and head straight to your own mission desk** (*Check: None*) — Itachi nods politely and handles both burdens alone as always. *Flags:* `arc.ita.declined_sasuke = true`.
- **Rewards:** `3 QC`, `220 XP`, `300 ryō`; technique *Uchiha Shurikenjutsu: Wire Ricochet* (`C-rank`; duplicate guard: `+90 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-02` (Double Agent's Razor).
  - *Death / Casualty:* None.
  - *Capture:* None.
  - *Mercy:* Stopping older academy bullies from taunting little Sasuke earns Itachi's quiet, permanent gratitude.
  - *Failure / Retreat:* `1 QC`, `85 XP`; you next cross paths with Itachi inside ANBU HQ.

#### `ARC-ITA-02`: Double Agent's Razor
- **Era & Year Window:** Uchiha Massacre Era (`KY 66`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/fugaku.png`, `portraits/danzo.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-01` or `KY 66` in Konoha. `friend` lets Itachi confide that both his father and the council are demanding he spy on the other.
- **Scene Premise:** Newly promoted ANBU Captain Itachi Uchiha is caught between two blades: Fugaku demands Konoha's defense maps for the clan coup, while Danzō demands the Uchiha roster for a preemptive purge. Itachi slips you a folded blank slip of paper—a crow-ink cipher—asking you to help him falsify one report so neither side strikes this month.
- **Consequential Decisions:**
  1. **Help Itachi craft a dual-layer counter-report that stalls BOTH Fugaku and Danzō simultaneously** (*Check: Intelligence >= 26 & Stealth >= 24*) — You buy Konoha and the Uchiha three precious months of peace without spilling a drop of blood. *Flags:* `arc.ita.stalled_both_sides = true`, `trust.itachi += 25`, `world.coup_stalled = true`.
  2. **Leak Danzō's purge timetable directly to Hiruzen behind closed doors** (*Check: Rep >= 35*) — Hiruzen intervenes to slow Root's mobilization, giving diplomacy breathing room. *Flags:* `arc.ita.warned_hiruzen_early = true`, `trust.hiruzen += 20`.
  3. **Convince Itachi to tell Fugaku the truth about Danzō's Root assassins** (*Check: Charisma >= 26*) — Father and son speak honestly for the first time in years, planting the seed for the **Save-the-Clan Route**. *Flags:* `arc.ita.father_son_truth = true`, `trust.fugaku += 20`.
  4. **Side with Danzō's demand and hand over accurate Uchiha patrol routes** (*Check: None*) — Danzō rewards you with Root clearance, while Itachi's eyes go dead cold toward you. *Flags:* `arc.ita.sided_danzo = true`, `rel.itachi = "blood_feud"`, `trust.danzo += 25`.
  5. **Burn the cipher slip and refuse to tamper with official ANBU intelligence** (*Check: None*) — Both factions march blindly toward collision. *Flags:* `arc.ita.burned_cipher = true`.
- **Rewards:** `4 QC`, `350 XP`, `500 ryō`; passive *Double-Blind Cipher* (`+8% Stealth & Intelligence checks`; duplicate guard: `+140 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-03` (The Stranger in the Orange Mask).
  - *Death / Casualty:* A Root courier dies if caught in an Uchiha patrol crossfire after a failed stealth check.
  - *Capture:* Being caught forging documents by Root guards triggers an extraction by Itachi's genjutsu.
  - *Mercy:* Erasing a junior Uchiha clerk's name from Danzō's suspect list spares his entire household.
  - *Failure / Retreat:* `1 QC`, `130 XP`; tension climbs sharply heading into `ARC-ITA-03`.

#### `ARC-ITA-03`: The Stranger in the Orange Mask
- **Era & Year Window:** Uchiha Massacre Era (`KY 67`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/obito.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-02`. Checks `arc.shisui.spotted_tobi` and `world.obito_lives` (if Obito survived Kannabi Bridge in Arc 5, a rogue Zetsu/Madara cultist takes this role instead!).
- **Scene Premise:** At midnight by the Naka Shrine perimeter, Itachi catches a phantom slipping cleanly through Konoha's ancient sensory dome—a one-eyed figure in a swirling mask claiming to be Madara Uchiha, offering to help slaughter the clan if Itachi lets him keep his hands off Konoha and Sasuke.
- **Consequential Decisions:**
  1. **Ambush the Masked Man alongside Itachi to force him out of the village before any pact is made** (*Check: Combat Tier S & `rel.itachi = "friend"`*) — You and Itachi drive the intruder back through his vortex; no massacre pact is signed, severely weakening the coup's outside backing! *Flags:* `arc.ita.drove_off_masked_man = true`, `world.no_tobi_pact = true`, `rel.itachi = "sworn_brother"`.
  2. **Secretly mark the Masked Man's cloak with a tracking seal while Itachi stalls him in conversation** (*Check: Stealth >= 30 & Fuinjutsu >= 24*) — You learn the location of Akatsuki's western border relay, giving Itachi a massive spy advantage later! *Flags:* `arc.ita.tagged_akatsuki = true`, `world.akatsuki_relay_known = true`.
  3. **Stay hidden and observe as Itachi makes his agonizing canon bargain to protect Konoha and Sasuke** (*Check: None*) — You witness the loneliest deal in Konoha's history; Itachi spots you in the trees afterward and begs you to keep his secret. *Flags:* `arc.ita.witnessed_bargain = true`, `trust.itachi += 15`.
  4. **Expose the Masked Man's true chakra signature to Fugaku Uchiha** (*Check: Perception >= 32*) — Fugaku realizes "Madara" is using the clan as disposable bait and agrees to emergency peace talks with Hiruzen! *Flags:* `arc.ita.exposed_tobi_to_fugaku = true`, `world.peaceful_uchiha_path = true`.
  5. **Sound Konoha's full village alarm bells immediately** (*Check: None*) — The Masked Man vanishes instantly; ANBU swarm the Uchiha district, escalating mutual panic. *Flags:* `arc.ita.sounded_alarm = true`, `world.uchiha_tension += 20`.
- **Rewards:** `6 QC`, `560 XP`, `900 ryō`; technique *Ephemeral (Finger Genjutsu)* (`A-rank`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-04` (The Ultimatum).
  - *Death / Casualty:* A patrolling gate guard is pulled into Kamui if the alarm fails to contain the intruder.
  - *Capture:* Being caught in the vortex forces Itachi to burn an Amaterasu/Tsukuyomi feint to yank you free.
  - *Mercy:* None toward the Masked Man; sparing a confused Uchiha sentry who tried to block you keeps clan blood clean.
  - *Failure / Retreat:* `2 QC`, `200 XP`; the Masked Man slips away laughing softly.

#### `ARC-ITA-04`: The Ultimatum
- **Era & Year Window:** Uchiha Massacre Era (`KY 67` to `KY 68`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/danzo.png`, `portraits/hiruzen.png`, `portraits/fugaku.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-03`. Checks `world.uchiha_saved` (from Arc 6), `world.peaceful_uchiha_path`, `arc.ita.father_son_truth`, and `world.shisui_alive`.
- **Scene Premise:** Danzō corners thirteen-year-old Itachi in a dark stone chamber and lays down the cruelest ultimatum in shinobi history: slaughter your own clan tonight and spare your little brother Sasuke—or watch Konoha wipe out every Uchiha man, woman, and child in civil war. You step out of the shadows beside Itachi before he answers.
- **Consequential Decisions:**
  1. **Activate the Save-the-Clan Counter-Coup: Present Hiruzen's signed peace charter & arrest Danzō with Itachi and Fugaku** (*Check: `world.peaceful_uchiha_path = true` OR `world.shisui_alive = true` OR `world.uchiha_tension <= 20`*) — **ALT-HISTORY SAVE THE CLAN:** Hiruzen and Fugaku sign the Konoha–Uchiha Integration Accord! Danzō is stripped of Root, Itachi never sheds his family's blood, and the Uchiha clan survives intact! *Flags:* `world.uchiha_saved = true`, `arc.ita.clan_saved = true`, `S.saved.clan_uchiha = 68`, `rel.itachi = "sworn_brother"`.
  2. **Offer to share the burden of the Night of Blood so Itachi does not have to face the darkness alone** (*Check: `rel.itachi = "sworn_brother"`*) — Itachi refuses to stain your soul with his parents' blood, instead asking you to guard the perimeter and make sure Sasuke reaches the hospital alive. *Flags:* `arc.ita.guarded_sasuke_night = true`, `trust.itachi += 30`.
  3. **Smuggle a dozen Uchiha children and non-combatants (including Izumi Uchiha) out through the drainage tunnels before midnight** (*Check: Stealth >= 34*) — Canon massacre still claims the compound, but you save Izumi and twelve innocents in secret! *Flags:* `arc.ita.saved_izumi_children = true`, `S.saved.char_izumi_uchiha = 68`, `mercy.ARC-ITA-04 = true`.
  4. **Threaten Danzō directly—forcing him to swear under Hiruzen's seal that Sasuke will never be harmed** (*Check: Willpower >= 32*) — Danzō yields coldly; Sasuke's safety inside Konoha is ironclad. *Flags:* `arc.ita.secured_sasuke_oath = true`.
  5. **Step aside and obey Konoha's dark order in silence (Canon Route)** (*Check: None*) — The full moon rises over the Uchiha compound; silence falls by dawn. *Flags:* `arc.ita.canon_massacre = true`, `S.trauma += 25`.
- **Rewards:** `7 QC`, `780 XP`, `1,500 ryō`; passive *Weight of the Moon* (`+12% Willpower & Genjutsu mastery`; duplicate guard: `+300 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Clan Saved):* Routes `ARC-ITA-05` through `ARC-ITA-10` along the **Alternate Living-Clan / Fifth Hokage Candidate Itachi** branch!
  - *Death / Casualty (Canon Massacre):* Routes `ARC-ITA-05` through `ARC-ITA-10` along the **Akatsuki Double-Agent Spy** branch!
  - *Capture:* If Danzō orders Root to silence you during a failed counter-coup, Hiruzen intervenes to free you at dawn.
  - *Mercy:* Saving Izumi & the children (`arc.ita.saved_izumi_children`) pays off emotionally in `ARC-ITA-09`.
  - *Failure / Retreat:* `3 QC`, `280 XP`; you wake to sirens and smoke over the Uchiha district.

#### `ARC-ITA-05`: Beneath the Weeping Moon
- **Era & Year Window:** Uchiha Massacre Aftermath (`KY 68`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/sasuke.png`, `portraits/hiruzen.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-04`. Splits cleanly into **Canon Departure** vs **Saved-Clan Aftermath**.
- **Scene Premise:** **Canon:** Beneath a pale moon, Itachi stands at Konoha's outer gate wearing a scratched-out headband, weeping a single hidden tear before vanishing into the rogue underworld—leaving you one last whispered task regarding seven-year-old Sasuke. **Alt-History (Clan Saved):** In the newly integrated Uchiha district, Itachi and Fugaku stand trial before the council to purge the last radical holdouts and forge a new Uchiha banner.
- **Consequential Decisions:**
  1. **Canon: Establish a secret dead-drop cipher with Itachi so he can funnel Akatsuki intel straight to you and Hiruzen** (*Check: Intelligence >= 28*) — You become Itachi's sole trusted handler inside Konoha for the next nine years! *Flags:* `arc.ita.handler_link = true`, `world.akatsuki_spy_active = true`.
  2. **Alt-History (Clan Saved): Stand beside Itachi as he disarms the last radical Uchiha splinter cell without killing them** (*Check: `world.uchiha_saved = true` & Combat Tier A+*) — Peace holds permanently; Fugaku publicly names Itachi his heir and Konoha's bridge. *Flags:* `arc.ita.splinter_disarmed = true`, `S.rep += 35`.
  3. **Comfort devastated young Sasuke at the hospital without betraying Itachi's secret** (*Check: Charisma >= 26*) — Sasuke's hatred burns cooler, making him easier to reach in Arc 8! *Flags:* `arc.ita.comforted_sasuke = true`, `world.sasuke_less_bitter = true`.
  4. **Try to stop Itachi at the village gate in a brief, heartbreaking duel** (*Check: Combat Tier S*) — Itachi catches your blade with his bare fingers, whispers *"Live well, my friend,"* and dissolves into a flock of crows. *Flags:* `arc.ita.gate_duel = true`, `trust.itachi += 15`.
  5. **Report Itachi's exit vector to Konoha hunter-nin to maintain your own cover** (*Check: None*) — The hunter-nin find only crow feathers; your village standing stays spotless. *Flags:* `arc.ita.maintained_cover = true`.
- **Rewards:** `6 QC`, `650 XP`, `1,100 ryō`; item *Obsidian Crow Feather* (`+10% intel & dead-drop detection`; duplicate guard: `+500 ryō` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-06` (Red Clouds Over the Border).
  - *Death / Casualty:* None unless a splinter radical detonates a tag during the Alt-History arrest.
  - *Capture:* Capturing the radical splinter leader peacefully cements the Save-the-Clan treaty.
  - *Mercy:* Sparing every splinter fighter proves Itachi's pacifist leadership.
  - *Failure / Retreat:* `2 QC`, `240 XP`; Itachi vanishes into the misty pines.

#### `ARC-ITA-06`: Red Clouds Over the Border
- **Era & Year Window:** Pre-Naruto / Early Akatsuki (`KY 70` to `KY 72`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-05`. Adapts to `world.uchiha_saved` (in the Saved-Clan route, Itachi is a Konoha ANBU/S-rank ambassador intercepting Akatsuki on the border rather than wearing their cloak!).
- **Scene Premise:** In a rain-swept border town, Orochimaru attempts to ambush Itachi and steal his Sharingan body—while Akatsuki's Kisame Hoshigaki watches from the rooftops with Samehada resting on his shoulder.
- **Consequential Decisions:**
  1. **Intercept Orochimaru's snake-flank so Itachi can sever his left hand cleanly in one genjutsu blink** (*Check: Speed >= 32*) — Orochimaru flees Akatsuki permanently; Itachi slips you an encrypted roster of Akatsuki's ten rings! *Flags:* `arc.ita.akatsuki_roster = true`, `world.akatsuki_intel = true`.
  2. **Hold Kisame Hoshigaki to a tense stalemate on the wet rooftops so he doesn't interfere** (*Check: Combat Tier S*) — Kisame grins shark-toothed respect and remembers your name; Itachi finishes Orochimaru undisturbed. *Flags:* `arc.ita.stalled_kisame = true`, `S.warMerit += 3`.
  3. **Pass Itachi rare herbal medicine to slow his creeping ocular strain and respiratory illness** (*Check: Medical >= 30*) — **CRITICAL LONG-TERM PAYOFF:** Slows Itachi's terminal illness dramatically, unlocking the **Itachi Survives Route** in `ARC-ITA-10`! *Flags:* `arc.ita.illness_treated = true`, `world.itachi_health_preserved = true`.
  4. **Infiltrate the town inn to copy Akatsuki's bounty book on the Nine-Tails** (*Check: Stealth >= 30*) — You learn Akatsuki won't move on Konoha until after the Third Hokage's reign weakens. *Flags:* `arc.ita.copied_bounty_book = true`.
  5. **Stay hidden on the ridge and observe the clash without breaking cover** (*Check: None*) — Itachi humiliates Orochimaru solo and leaves a single crow feather on your sill. *Flags:* `arc.ita.observed_oro_clash = true`.
- **Rewards:** `6 QC`, `720 XP`, `1,300 ryō`; technique *Genjutsu: Crow Dispersion* (`A-rank`; duplicate guard: `+280 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-07` (Tea House in Konoha).
  - *Death / Casualty:* None to named actors; Orochimaru loses his ring hand.
  - *Capture:* Getting snagged by Samehada's chakra drain requires Itachi's subtle intervention to break Kisame off.
  - *Mercy:* Warning local townsfolk to evacuate the inn before Orochimaru's snakes strike saves civilian lives.
  - *Failure / Retreat:* `2 QC`, `260 XP`; you lose sight of the red clouds in the storm.

#### `ARC-ITA-07`: Tea House in Konoha
- **Era & Year Window:** Naruto Era (`KY 75`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/kakashi.png`, `portraits/sasuke.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-06` or `KY 75` (right after Konoha Crush / Hiruzen's death). If `world.uchiha_saved = true`, Itachi instead defends Konoha's gate *against* Kisame and Pain's advance scouts!
- **Scene Premise:** Canon: Right after Hiruzen Sarutobi falls, Itachi returns openly to Konoha's dango shop in an Akatsuki cloak—ostensibly hunting Naruto, secretly reminding Danzō and the elders that he is still alive and watching over Sasuke. Kakashi, Asuma, and Kurenai close in on the river, moments away from walking straight into *Tsukuyomi*.
- **Consequential Decisions:**
  1. **Intercept Kakashi on the river and warn him not to meet Itachi's eyes, cutting Tsukuyomi's toll in half** (*Check: `arc.ita.handler_link = true` & Speed >= 34*) — Kakashi stays conscious and avoids weeks of coma; Itachi subtly nods his thanks before retreating from Jiraiya's arrival. *Flags:* `arc.ita.saved_kakashi_tsukuyomi = true`, `trust.kakashi += 25`.
  2. **Meet Itachi privately at the dango shop for thirty seconds to exchange Akatsuki's Bijū schedule** (*Check: Stealth >= 32*) — You receive the exact names of Akatsuki's leader and Pain's Rain base early! *Flags:* `arc.ita.received_pain_intel = true`, `world.pain_intel_early = true`.
  3. **Step between Itachi and furious young Sasuke in the inn hallway** (*Check: Speed >= 34 & Charisma >= 28*) — You absorb the shock and stop Itachi from breaking Sasuke's wrist and mind with Tsukuyomi—**dramatically lowering Sasuke's urge to defect to Orochimaru in Arc 8**! *Flags:* `arc.ita.shielded_sasuke_inn = true`, `world.sasuke_defection_weakened = true`.
  4. **Alt-History (Clan Saved): Fight beside Itachi and Kakashi to repel Kisame and Deidara from Konoha's walls** (*Check: `world.uchiha_saved = true` & Combat Tier S*) — Konoha's Uchiha and Hokage forces stand united; Akatsuki retreats empty-handed. *Flags:* `arc.ita.repelled_akatsuki_wall = true`, `S.warMerit += 4`.
  5. **Keep your distance and let Jiraiya's Toad Mouth Bind drive Itachi and Kisame out** (*Check: None*) — Canon events unfold; Itachi burns through the toad wall with black *Amaterasu* flames. *Flags:* `arc.ita.canon_teahouse = true`.
- **Rewards:** `7 QC`, `820 XP`, `1,500 ryō`; passive *Tsukuyomi Counter-Gaze* (`+15% ocular genjutsu defense`; duplicate guard: `+320 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-ITA-08` (The Crow and the Fox).
  - *Death / Casualty:* None (Itachi intentionally avoids killing Konoha jōnin).
  - *Capture:* None.
  - *Mercy:* Shielding Sasuke from Tsukuyomi (`arc.ita.shielded_sasuke_inn`) alters `ARC-TM7-07` in Arc 8!
  - *Failure / Retreat:* `3 QC`, `300 XP`; Kakashi collapses to the river stones as red clouds vanish.

#### `ARC-ITA-08`: The Crow and the Fox
- **Era & Year Window:** Naruto Era / Shippuden (`KY 76` to `KY 77`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/naruto.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-07`. Cross-checks `arc.shisui.eye_given_to` and `rel.naruto`.
- **Scene Premise:** In a misty forest clearing, Itachi intercepts teenage Naruto Uzumaki alone—not to capture the Nine-Tails, but to ask one crucial question: *What will you do if Sasuke attacks Konoha?* You step out of the trees as the sole witness to Itachi's final contingency.
- **Consequential Decisions:**
  1. **Vouch for Naruto's unbreakable will and witness Itachi entrusting Shisui's Protector Crow to Naruto** (*Check: `rel.naruto != "blood_feud"`*) — Itachi smiles with genuine peace for the first time in a decade, knowing Sasuke has a real brother left in Konoha. *Flags:* `arc.ita.crow_entrusted = true`, `trust.itachi += 25`, `trust.naruto += 20`.
  2. **Offer Tsunade's latest lung-clearing S-rank elixir to Itachi before his final clash with Sasuke** (*Check: `arc.ita.illness_treated = true` & Medical >= 32*) — Itachi's coughing stops; he can now survive a full Mangekyō clash without collapsing from organ failure! *Flags:* `arc.ita.cure_delivered = true`, `world.itachi_curable = true`.
  3. **Beg Itachi to abandon his suicide-by-brother plan and tell Sasuke the truth yourself** (*Check: `rel.itachi = "sworn_brother"` & Charisma >= 34*) — Itachi wavers deeply; he agrees to meet you at the Uchiha Hideout before fighting Sasuke to the death! *Flags:* `arc.ita.truth_agreed = true`.
  4. **Alt-History (Clan Saved): Coordinate a joint Uchiha–Uzumaki sealing drill between Itachi and Naruto against Akatsuki** (*Check: `world.uchiha_saved = true`*) — Naruto and Itachi master anti-genjutsu teamwork years early. *Flags:* `arc.ita.saved_clan_drill = true`.
  5. **Stand guard on the perimeter so Kisame and Zetsu never discover the meeting** (*Check: Stealth >= 30*) — Zero Akatsuki leaks; Itachi's cover holds until the very end. *Flags:* `arc.ita.blocked_zetsu_watch = true`.
- **Rewards:** `7 QC`, `860 XP`, `1,700 ryō`; technique *Amaterasu Counter-Seal* (`S-rank` fuinjutsu; duplicate guard: `+320 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes straight into `ARC-ITA-09` (The Throne of Broken Stone).
  - *Death / Casualty:* None.
  - *Capture:* None.
  - *Mercy:* Delivering the cure (`arc.ita.cure_delivered`) unlocks the Miracle Survival ending in `ARC-ITA-10`.
  - *Failure / Retreat:* `3 QC`, `310 XP`; Itachi dissolves into crows toward the Uchiha Hideout.

#### `ARC-ITA-09`: The Throne of Broken Stone
- **Era & Year Window:** Shippuden Climax (`KY 77`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/sasuke.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-ITA-08`. **ALT-HISTORY SAVE UNLOCK:** Requires `arc.ita.cure_delivered = true` AND `arc.ita.truth_agreed = true` (or `world.uchiha_saved = true`).
- **Scene Premise:** Lightning splits the sky above the ruined Uchiha fortress as Itachi and Sasuke clash in a cataclysm of *Kirin*, *Amaterasu*, and crimson *Susanoo*—while Orochimaru's Eight-Headed Serpent erupts from Sasuke's Curse Mark. Everything Itachi suffered for ten years comes down to this single rooftop.
- **Consequential Decisions:**
  1. **Step between the brothers after Itachi seals Orochimaru with the Totsuka Blade and reveal the full truth before Itachi collapses** (*Check: `arc.ita.cure_delivered = true` & `arc.ita.truth_agreed = true`*) — **ALT-HISTORY MIRACLE:** Itachi taps Sasuke's forehead, collapses into your arms *still breathing*, and Tsunade's medics stabilize him! **Itachi survives**, Sasuke learns the truth from his own brother instead of Obito's poison, and Sasuke returns to Konoha! *Flags:* `S.saved.char_itachi_uchiha = 77`, `arc.ita.itachi_saved = true`, `world.itachi_lives = true`, `world.sasuke_returns_early = true`.
  2. **Intercept Obito/Tobi at the fortress gates so he cannot kidnap Sasuke and twist Itachi's sacrifice into hatred** (*Check: Combat Tier S & Speed >= 36*) — Even if Itachi dies in canon fashion, you recover both brothers before Obito arrives—bringing Sasuke back to Konoha with Itachi's true letter! *Flags:* `dead.char_itachi_uchiha = true`, `arc.ita.blocked_tobi_abduction = true`, `world.sasuke_not_manipulated = true`.
  3. **Assist Itachi's Susanoo in purging Orochimaru's Curse Mark completely from Sasuke** (*Check: Fuinjutsu >= 32*) — Orochimaru is sealed cleanly with zero lingering snake remnants. *Flags:* `arc.ita.curse_mark_purged = true`, `trust.sasuke += 25`.
  4. **Alt-History (Clan Saved): Fight side-by-side with Itachi and Sasuke against Pain/Akatsuki's raid on the Uchiha fortress** (*Check: `world.uchiha_saved = true` & Combat Tier S*) — Both Uchiha brothers unleash synchronized Susanoo and shatter the Akatsuki raid! *Flags:* `arc.ita.brothers_united_win = true`, `S.warMerit += 5`.
  5. **Stand witness in the rain as Itachi taps Sasuke's forehead one last time and falls (Canon Route)** (*Check: None*) — *"Forgive me, Sasuke... maybe next time."* Canon tragedy locks in. *Flags:* `dead.char_itachi_uchiha = true`, `arc.ita.canon_death = true`, `rel.itachi = "deceased"`.
- **Rewards:** `8 QC`, `980 XP`, `2,100 ryō`; technique *Susanoo Ribcage Guard* (if Mangekyō eligible) or *Totsuka Sealing Stance* (`S-rank`; duplicate guard: `+380 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Saved or Clan Saved):* Routes to `ARC-ITA-10` (Forgive Me, Little Brother — Living Dawn variant).
  - *Death / Casualty (Canon):* Routes to `ARC-ITA-10` (Forgive Me, Little Brother — Legacy & Edo Tensei Release variant).
  - *Capture:* None.
  - *Mercy:* Blocking Obito's manipulation (`arc.ita.blocked_tobi_abduction`) saves Sasuke from his Five Kage Summit rampage.
  - *Failure / Retreat:* `3 QC`, `360 XP`; the fortress burns down around the fallen legend.

#### `ARC-ITA-10`: Forgive Me, Little Brother
- **Era & Year Window:** Fourth War / Aftermath (`KY 78` to `KY 80`)
- **Portrait File(s):** `portraits/itachi.png`, `portraits/sasuke.png`, `portraits/shisui.png` (if alive)
- **Prerequisites & Relationship States:** Completed `ARC-ITA-09`. Adapts to `world.itachi_lives`, `world.uchiha_saved`, or Canon Edo Tensei release.
- **Scene Premise:** **If Saved / Clan Saved:** Standing atop Hokage Rock under a clear sky, Itachi finally sets down the shadow cloak he wore since childhood—either accepting a formal pardon to rebuild Konoha's intelligence corps or standing beside Sasuke as equals. **If Canon:** During the Fourth Great Ninja War, reanimated Itachi breaks free of Kabuto's control using Shisui's crow and asks you to help him end *Edo Tensei* forever before his soul ascends.
- **Consequential Decisions:**
  1. **If Saved / Clan Saved: Co-sign Itachi's full public exoneration and reform Konoha's intelligence charter** (*Check: `world.itachi_lives = true` or `world.uchiha_saved = true`*) — History remembers Itachi Uchiha as Konoha's greatest protector, not a traitor. *Flags:* `arc.ita.exonerated = true`, `S.rep += 50`.
  2. **If Canon: Fight beside reanimated Itachi and Sasuke in Kabuto's cavern to force the release of Edo Tensei** (*Check: Combat Tier S*) — *Izanami* locks Kabuto in place; every reanimated shinobi across the war dissolves into light, saving tens of thousands of Allied troops! *Flags:* `arc.ita.edo_released = true`, `S.warMerit += 5`.
  3. **Ensure Sasuke hears Itachi's final honest words without any mask or lie between them** (*Check: Charisma >= 30*) — *"No matter what you do from here on out, I will love you always."* Sasuke's cycle of hatred breaks cleanly. *Flags:* `arc.ita.sasuke_healed = true`, `trust.sasuke += 30`.
  4. **Destroy the last hidden Root records framing the Uchiha for the Nine-Tails attack** (*Check: Stealth >= 30*) — The Uchiha clan's name is cleared forever in Konoha's official chronicle. *Flags:* `arc.ita.name_cleared = true`.
  5. **Place a dango skewer and a crow feather at the Naka Shrine in quiet tribute** (*Check: None*) — You close the book on Konoha's darkest era with honor. *Flags:* `arc.ita.shrine_tribute = true`.
- **Rewards:** `9 QC`, `1,100 XP`, `2,600 ryō`; passive *Shadow Hokage's Peace* (`+15% Genjutsu & Willpower`; duplicate guard: `+420 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 7; resolves all Massacre-era continuity flags cleanly into Arc 8's endgame.
  - *Death / Casualty:* Canon Itachi ascends at peace (`rel.itachi = "deceased"`).
  - *Capture:* None.
  - *Mercy:* Helping Kabuto find his own identity inside *Izanami* turns him into an ally who later saves Sasuke's life.
  - *Failure / Retreat:* `4 QC`, `400 XP`; the war ends with the truth known only to a silent few.


---

### Arc 8: Naruto, Sasuke & Sakura (Team 7) — *Naruto Era*
**Primary Portraits:** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png` | **Supporting Portraits:** `portraits/kakashi.png`, `portraits/zabuza.png`, `portraits/haku.png`, `portraits/orochimaru.png`, `portraits/tsunade.png`, `portraits/jiraiya.png`
**Era Span:** `KY 72` (Academy Bell Test) → `KY 80` (Valley of the End Reconciliation)

---

#### `ARC-TM7-01`: Two Bells, Three Lunchboxes
- **Era & Year Window:** Naruto Era (`KY 72` to `KY 73`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Age `10–16` (or Jōnin/Chūnin mentor age) in Konoha (`KY 72–73`). Shared Academy intake sets `rel.naruto / sasuke / sakura = "classmate"`; checks `world.naruto_loved` (from Arc 4) and `world.uchiha_saved` (from Arc 6/7) to adjust Naruto's and Sasuke's opening demeanors!
- **Scene Premise:** At Training Ground 7, Kakashi Hatake holds up two silver bells for three newly graduated genin—Naruto Uzumaki, Sasuke Uchiha, and Sakura Haruno—and warns that whoever fails to grab a bell by noon goes straight back to the Academy. Attached as their fourth observer/temporary squadmate, you watch Naruto get tied to the wooden post while Kakashi tests whether these three kids actually understand teamwork.
- **Consequential Decisions:**
  1. **Break Kakashi's rule openly and hand half your bento to tied-up Naruto—encouraging Sasuke and Sakura to share too** (*Check: Charisma >= 14*) — Kakashi drops his book, eye curving into a proud smile: *"You pass."* You become Team 7's unofficial fourth bond from day one. *Flags:* `arc.tm7.shared_lunch = true`, `rel.naruto = "friend"`, `rel.sasuke = "friend"`, `rel.sakura = "friend"`.
  2. **Coordinate a four-way flank against Kakashi's blind spot using Naruto's clones and Sasuke's fireball** (*Check: Speed >= 16 & Intelligence >= 16*) — You actually graze one of Kakashi's bells before noon; Sasuke smirks in genuine rivalry. *Flags:* `arc.tm7.grazed_bell = true`, `rel.sasuke = "rival"`, `trust.kakashi += 15`.
  3. **Help Sakura spot and break Kakashi's Demonic Illusion genjutsu early** (*Check: Perception >= 16*) — Sakura realizes her natural chakra control is a real weapon, accelerating her medical-nin confidence. *Flags:* `arc.tm7.helped_sakura_genjutsu = true`, `trust.sakura += 20`.
  4. **Follow Kakashi's strict "no feeding Naruto" order to test whether the kids rebel on their own** (*Check: None*) — Sasuke still feeds Naruto first; Team 7 passes, though Naruto pouts at you for a week. *Flags:* `arc.tm7.followed_bell_rule = true`, `trust.naruto -= 5`.
  5. **Challenge Naruto to a reckless one-on-one taijutsu warm-up before Kakashi arrives** (*Check: Taijutsu >= 14*) — Naruto yells *"Believe it!"* and locks you in as his lifelong training rival. *Flags:* `arc.tm7.naruto_rival = true`, `rel.naruto = "rival"`.
- **Rewards:** `3 QC`, `200 XP`, `250 ryō`; item *Silver Bell Charm* (`+5% squad synergy`; duplicate guard: `+80 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-02` (Mist on the Great Bridge).
  - *Death / Casualty:* None (Genin exam).
  - *Capture:* None.
  - *Mercy:* Stopping Sasuke from mocking Naruto's orphan loneliness warms the whole team's morale.
  - *Failure / Retreat:* `1 QC`, `80 XP`; Kakashi still passes the team after a stern lecture and deploys everyone to the Land of Waves.

#### `ARC-TM7-02`: Mist on the Great Bridge
- **Era & Year Window:** Naruto Era (`KY 73`)
- **Portrait File(s):** `portraits/zabuza.png`, `portraits/haku.png`, `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-01` or `KY 73` in Konoha. Triggers **Mid-Quest Awakening Check** (`AWK-13` Jinchūriki Cloak / Bijū Leak if Jinchūriki, or `AWK-18` Ice Release / Kekkei Genkai Awakening if Yuki/bloodline eligible!).
- **Scene Premise:** A "C-rank" bridge-builder escort turns into an A-rank nightmare on a fog-choked span in the Land of Waves. Rogue Kirigakure swordsman Zabuza Momochi clashes with Kakashi while masked hunter-nin Haku traps Naruto and Sasuke inside a dome of gleaming Crystal Ice Mirrors.
- **Consequential Decisions:**
  1. **Shatter an outer Ice Mirror from outside the dome before Haku's lethal senbon volley hits Sasuke** (*Check: Speed >= 22 & Strength >= 20*) — You break Haku's tempo, sparing Sasuke from near-death collapse and helping Naruto talk through Haku's lonely humanity. *Flags:* `arc.tm7.shattered_ice_mirror = true`, `trust.sasuke += 20`, `trust.naruto += 20`.
  2. **Stand shoulder-to-shoulder with Sakura guarding Tazuna when Gatō's hundred mercenaries storm the bridge** (*Check: Taijutsu >= 20*) — You hold the wooden barricade until the Land of Waves villagers arrive with pitchforks and courage. *Flags:* `arc.tm7.guarded_tazuna = true`, `trust.sakura += 25`, `S.rep += 20`.
  3. **Convince Haku to drop his mask and choose a life beyond being Zabuza's tool before Kakashi's Raikiri strikes** (*Check: Charisma >= 26 & Speed >= 24*) — **ALT-HISTORY MERCY:** Haku hesitates a fraction of a second—deflecting rather than taking the fatal chest blow! Both Haku and Zabuza survive Gatō's betrayal, turning on Gatō and fleeing as reformed wanderers! *Flags:* `mercy.ARC-TM7-02 = true`, `S.saved.char_haku = 73`, `S.saved.char_zabuza_momochi = 73`, `arc.tm7.saved_haku_zabuza = true`.
  4. **Target Zabuza's blind spot inside the Hidden Mist using sensory/sound tracking** (*Check: Perception >= 22*) — You disrupt Zabuza's *Water Prison* setup early, keeping Kakashi fresh for the finale. *Flags:* `arc.tm7.broke_hidden_mist = true`, `trust.kakashi += 20`.
  5. **Prioritize pulling the wounded genin off the bridge into cover while Kakashi finishes Zabuza alone** (*Check: None*) — Canon tragedy: Haku dies shielding Zabuza, and Zabuza cuts down Gatō with a kunai in his teeth before dying beside Haku in the snow. *Flags:* `arc.tm7.canon_waves = true`.
- **Rewards:** `4 QC`, `340 XP`, `500 ryō`; technique *Water Style: Hidden Mist Jutsu* (`C/B-rank`; duplicate guard: `+140 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-03` (Fang in the Forest of Death).
  - *Death / Casualty:* Canon records Haku and Zabuza's deaths unless `arc.tm7.saved_haku_zabuza = true`.
  - *Capture:* Being caught inside Zabuza's Water Prison requires Naruto and Sasuke's Demon Wind Shuriken feint to free you.
  - *Mercy:* Saving Haku & Zabuza (`mercy.ARC-TM7-02`) brings them back as surprise allies during the Fourth War in `ARC-TM7-09`!
  - *Failure / Retreat:* `1 QC`, `130 XP`; Tazuna's bridge still stands, though the team nurses heavy scars.

#### `ARC-TM7-03`: Fang in the Forest of Death
- **Era & Year Window:** Naruto Era (`KY 74`)
- **Portrait File(s):** `portraits/orochimaru.png`, `portraits/sasuke.png`, `portraits/naruto.png`, `portraits/sakura.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-02` or `KY 74` Chūnin Exams. Recognizes `world.oro_stayed_konoha` from Arc 3 (if Orochimaru was reformed, a rogue Sound splinter assassin takes the snake-bite role instead!).
- **Scene Premise:** Five days in Training Ground 44—the Forest of Death—to capture Heaven and Earth scrolls. Beneath towering roots, a pale Grass shinobi sheds his face to reveal Orochimaru's golden eyes, radiating killing intent so suffocating that Sasuke freezes in terror while a Curse Mark fang lunges straight for his neck.
- **Consequential Decisions:**
  1. **Intercept Orochimaru's lunging neck-bite with a fire/wire counter and eat the Curse Mark yourself—or knock Sasuke completely clear** (*Check: Speed >= 28 & Willpower >= 26*) — If you take the mark (`AWK-12` Curse Mark Emergence), **Sasuke NEVER receives Orochimaru's Curse Mark**, dramatically reducing his temptation to leave Konoha! *Flags:* `arc.tm7.blocked_sasuke_mark = true`, `world.sasuke_no_curse_mark = true`, `trust.sasuke += 30`.
  2. **Stand beside Sakura through the long night guarding unconscious Naruto and Sasuke against the Sound Three** (*Check: Combat Tier B+*) — Sakura cuts her hair to break Kin's grip; together you hold the clearing until Rock Lee and Team 10 arrive. *Flags:* `arc.tm7.held_clearing_sakura = true`, `rel.sakura = "sworn_brother"`.
  3. **Disrupt Orochimaru's Five Elements Seal on Naruto's stomach mid-clash** (*Check: Fuinjutsu >= 24*) — Naruto's chakra control stays clean through the exam finals without needing Jiraiya's emergency unseal. *Flags:* `arc.tm7.blocked_five_elements = true`, `trust.naruto += 20`.
  4. **Use a smoke-and-decoy sprint to steal a Heaven/Earth scroll from a rival Sound team and reach the central tower early** (*Check: Stealth >= 24*) — Team 7 clears the forest with three days to spare for recovery. *Flags:* `arc.tm7.early_tower_clear = true`.
  5. **Freeze under Orochimaru's killing intent until Naruto's red fox chakra shatters the terror** (*Check: None*) — Canon outcome: Sasuke takes the Curse Mark on his shoulder, whispering that power has a price. *Flags:* `arc.tm7.canon_forest_mark = true`, `S.trauma += 10`.
- **Rewards:** `5 QC`, `440 XP`, `650 ryō`; passive *Forest Survivalist* (`+8% Poison & Fear resistance`; duplicate guard: `+170 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-04` (Sand and Snakes Over Konoha).
  - *Death / Casualty:* A rival Grass genin team is found dead outside the perimeter (`arc.tm7.exam_casualties = true`).
  - *Capture:* Being bound by Sound ninja's acoustic traps requires Sasuke's awakening burst or Team 10's intervention to free you.
  - *Mercy:* Sparing defeated Dosu after Sasuke breaks Zaku's arms earns a quiet warning about Orochimaru's Konoha Crush plot!
  - *Failure / Retreat:* `2 QC`, `160 XP`; Anko's proctors pull you out bruised before the finals.

#### `ARC-TM7-04`: Sand and Snakes Over Konoha
- **Era & Year Window:** Naruto Era (`KY 74` to `KY 75`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`, `portraits/hiruzen.png`, `portraits/orochimaru.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-03`. Checks `arc.san.deadlock_averted` and `world.fourth_lives`.
- **Scene Premise:** Feathers drift across the Chūnin Exam arena as Kabuto's sleep genjutsu drops the crowd—Konoha Crush has begun. While Hiruzen battles Orochimaru atop a purple barrier roof, Gaara transforms into the One-Tail Shukaku in the forest outside the walls, pushing Naruto and Sasuke to the brink.
- **Consequential Decisions:**
  1. **Dive into the forest clash beside Naruto and Gamabunta to help wake Gaara before Shukaku fully takes over** (*Check: Speed >= 28 & Charisma >= 24*) — Naruto's headbutt shatters Gaara's isolation; Sunagakure becomes Konoha's fiercest future ally! *Flags:* `arc.tm7.helped_save_gaara = true`, `world.suna_allied = true`, `trust.naruto += 25`.
  2. **Scale the Hokage roof barrier to disrupt Orochimaru's Sound Four barrier casters from outside** (*Check: Combat Tier S & Fuinjutsu >= 28*) — You crack the Four Violet Flames Formation early; Konoha ANBU pour onto the roof—**ALT-HISTORY SAVE:** Hiruzen Sarutobi survives Konoha Crush gravely wounded instead of using the Reaper Death Seal! *Flags:* `S.saved.char_hiruzen_sarutobi = 75`, `arc.tm7.hiruzen_saved = true`, `trust.hiruzen += 35`.
  3. **Shield Sakura from Gaara's sand coffin so Sasuke doesn't push his Curse Mark into overdrive** (*Check: Taijutsu >= 26*) — You keep both Sakura and Sasuke intact without dark chakra corruption. *Flags:* `arc.tm7.shielded_sakura_gaara = true`, `trust.sakura += 20`, `trust.sasuke += 15`.
  4. **Hold the main stadium gates alongside Kakashi and Might Guy against invading Sound and Sand waves** (*Check: Combat Tier A+*) — Zero civilian spectators die in the evacuation tunnels. *Flags:* `arc.tm7.held_arena_gates = true`, `S.rep += 30`, `S.warMerit += 3`.
  5. **Escort the injured civilians to Hokage Rock shelters while the battle rages** (*Check: None*) — You keep the children safe as smoke curls over the village; canon records Hiruzen's heroic sacrifice. *Flags:* `arc.tm7.canon_crush = true`.
- **Rewards:** `6 QC`, `580 XP`, `1,000 ryō`; technique *Summoning: Battle Ally* or *Earth Style: Mud Wall Fortress* (`A-rank`; duplicate guard: `+220 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-05` (The Rooftop Water Tanks).
  - *Death / Casualty:* Canon records Hiruzen's death (`dead.char_hiruzen_sarutobi = true`) unless `arc.tm7.hiruzen_saved = true`.
  - *Capture:* Being caught by Sound Four sealing chains requires Guy or Kakashi smashing the ambush squad.
  - *Mercy:* Halting Konoha shinobi from executing surrendering Suna genin speeds up the Konoha–Suna treaty.
  - *Failure / Retreat:* `2 QC`, `210 XP`; Konoha survives scarred, entering the Fifth Hokage transition.

#### `ARC-TM7-05`: The Rooftop Water Tanks
- **Era & Year Window:** Naruto Era (`KY 75`)
- **Portrait File(s):** `portraits/sasuke.png`, `portraits/naruto.png`, `portraits/sakura.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-04`. Checks `world.sasuke_no_curse_mark`, `arc.ita.shielded_sasuke_inn`, and `world.uchiha_saved`.
- **Scene Premise:** On the Konoha Hospital roof, Sasuke's jealousy and trauma boil over as he challenges Naruto to a lethal clash—*Chidori* roaring against spinning *Rasengan*—while Sakura screams in the middle of their collision path. Behind the concrete wall, the Sound Four wait for midnight to tempt Sasuke out the gate.
- **Consequential Decisions:**
  1. **Step beside Kakashi to deflect both spinning spheres cleanly—and stay on the roof to talk Sasuke down honestly** (*Check: `world.sasuke_no_curse_mark = true` OR `world.sasuke_less_bitter = true` & Charisma >= 30*) — Sasuke stares at the dented water tank, lowers his fist, and agrees to let Kakashi train him instead of listening to the Sound Four—opening the **Sasuke Stays in Konoha Alt-Route** in `ARC-TM7-06`! *Flags:* `arc.tm7.sasuke_talked_down = true`, `world.sasuke_stay_open = true`.
  2. **Intercept the Sound Four on the rooftop perimeter before they can beat Sasuke into despair** (*Check: Perception >= 28 & Combat Tier A+*) — You drive Sakon and Tayuya off Konoha soil before they ever speak Orochimaru's offer to Sasuke! *Flags:* `arc.tm7.sound_four_intercepted = true`, `world.sasuke_stay_open = true`.
  3. **Pull Sakura out of the Rasengan–Chidori crossfire and comfort her afterward** (*Check: Speed >= 26*) — Sakura swears never to be helpless again and asks Tsunade for full medical-nin apprenticeship the very next morning. *Flags:* `arc.tm7.inspired_sakura = true`, `trust.sakura += 25`.
  4. **Spar with Sasuke one-on-one at dusk so he can vent his anger without hurting Naruto** (*Check: Combat Tier A+*) — Triggers `AWK-03` Sharingan 3-Tomoe Maturity if eligible; Sasuke burns off his rage cleanly and respects your strength. *Flags:* `arc.tm7.rooftop_duel_sasuke = true`, `rel.sasuke = "rival"`.
  5. **Let Kakashi handle the rooftop breakup alone and patrol the village walls** (*Check: None*) — Canon outcome: Sasuke stares at the massive blown-out back of Naruto's water tank and makes his choice to leave Konoha at midnight. *Flags:* `arc.tm7.canon_rooftop = true`.
- **Rewards:** `5 QC`, `540 XP`, `850 ryō`; passive *Rival's Equilibrium* (`+10% counter-attack timing`; duplicate guard: `+200 XP` & `+1 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-06` (Waterfall of Broken Bonds).
  - *Death / Casualty:* None (village confrontation).
  - *Capture:* Getting ambushed solo by all four Sound ninja leaves you tied up until Shikamaru's squad tracks your scent.
  - *Mercy:* Letting Sasuke blow off steam without reporting his insubordination to the Hokage keeps his trust alive.
  - *Failure / Retreat:* `2 QC`, `190 XP`; Sakura runs to you in tears at dawn—Sasuke has left the village.

#### `ARC-TM7-06`: Waterfall of Broken Bonds
- **Era & Year Window:** Naruto Era (`KY 75`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-05`. **ALT-HISTORY SAVE UNLOCK:** If `world.sasuke_stay_open = true` OR `world.uchiha_saved = true`, Sasuke refuses Orochimaru outright or turns back at the gate!
- **Scene Premise:** At the Valley of the End—beneath the colossal stone statues of Hashirama and Madara—Naruto and Sasuke stand on opposing stone hands across the roaring waterfall. (In the Alt-History Stay Route, Orochimaru's Sound Five try to abduct Sasuke by force at the Konoha border, forcing all of Team 7 to fight side-by-side to keep him home!)
- **Consequential Decisions:**
  1. **Alt-History Stay Route: Fight beside Naruto, Sasuke, and Sakura to defeat Kimimaro and the Sound Four at the border** (*Check: `world.sasuke_stay_open = true` or `world.uchiha_saved = true` & Combat Tier S*) — **ALT-HISTORY TRIUMPH:** Sasuke never defects to Orochimaru! Team 7 stays together in Konoha through the timeskip, rewriting Shippuden! *Flags:* `arc.tm7.sasuke_stayed = true`, `world.team7_unbroken = true`, `rel.sasuke = "sworn_brother"`.
  2. **Canon Pursuit: Race ahead of Shikamaru's Retrieval Squad to break Sasuke's curse-seal barrel before he reaches the Valley** (*Check: Speed >= 34 & Combat Tier S*) — You clash with Kimimaro (triggers `AWK-18` Bone/Kekkei Genkai check if eligible) and reach the waterfall in time to pull unconscious Naruto out of the rain before Sasuke delivers a fatal blow. *Flags:* `arc.tm7.valley_intervention = true`, `trust.naruto += 30`.
  3. **Stand beside Naruto at the waterfall and help him land a scratch across Sasuke's headband** (*Check: Combat Tier S*) — Even if Sasuke leaves, he remembers both of your faces—softening his later Shippuden darkness. *Flags:* `arc.tm7.headband_scratched = true`, `world.sasuke_remembers_bond = true`.
  4. **Stay behind to pull critically wounded Neji and Chōji out of the Sound Four's forest traps** (*Check: Medical >= 26*) — Every single Konoha Retrieval genin survives with zero permanent injuries. *Flags:* `arc.tm7.retrieval_zero_losses = true`, `S.rep += 35`.
  5. **Arrive beside Kakashi and Pakkun after the storm has cleared** (*Check: None*) — Canon outcome: Sasuke vanishes toward Otogakure; Naruto swears on his hospital bed to bring his brother home. *Flags:* `arc.tm7.canon_valley_split = true`.
- **Rewards:** `7 QC`, `760 XP`, `1,400 ryō`; technique *Rasengan–Chidori Counter* or passive *Final Valley Vow* (`+12% Willpower & Speed`; duplicate guard: `+280 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success (Alt-History or Canon):* Routes to `ARC-TM7-07` (Return Under Red Clouds).
  - *Death / Casualty:* Kimimaro dies of his illness during the duel; all Konoha genin survive.
  - *Capture:* Being caught in Tayuya's flute genjutsu requires Shikamaru's shadow or your own genjutsu break to escape.
  - *Mercy:* Offering Kimimaro a dignified burial after he falls earns quiet respect from Jugo later.
  - *Failure / Retreat:* `3 QC`, `270 XP`; Team 7 enters the two-year training timeskip split apart.

#### `ARC-TM7-07`: Return Under Red Clouds
- **Era & Year Window:** Shippuden Era (`KY 76` to `KY 77`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sakura.png`, `portraits/sasuke.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-06`. Adapts to `world.team7_unbroken`, `world.suna_allied`, and `world.akatsuki_intel`.
- **Scene Premise:** Two years later, Naruto returns taller and stronger from Jiraiya's training, Sakura now shatters boulders with Tsunade's medical fury, and Akatsuki strikes Sunagakure to abduct Fifth Kazekage Gaara. Team 7 deploys into the desert sands to face Sasori of the Red Sand and Deidara's clay explosions.
- **Consequential Decisions:**
  1. **Fight alongside Sakura and Lady Chiyo against Sasori's hundred puppets** (*Check: Speed >= 34 & Medical >= 26*) — You shatter the Iron Sand dome and help Chiyo survive the final healing exchange (or witness her noble revival of Gaara). *Flags:* `arc.tm7.sasori_beaten = true`, `trust.sakura += 30`, `S.warMerit += 4`.
  2. **Coordinate with Kakashi's Kamui to sever Deidara's clay bird mid-flight and rescue Gaara** (*Check: Perception >= 32*) — Gaara is recovered faster with minimal desert casualties. *Flags:* `arc.tm7.gaara_recovered = true`, `trust.naruto += 25`.
  3. **Use Sasori's dying intel on Orochimaru's Tenchi Bridge spy to track Sasuke early** (*Check: Stealth >= 32*) — You ambush Kabuto on Tenchi Bridge cleanly, preventing Naruto from losing control to the Four-Tails cloak. *Flags:* `arc.tm7.tenchi_controlled = true`.
  4. **If Team 7 Unbroken: Unleash a full four-man Team 7 assault (Naruto, Sasuke, Sakura, and you) that crushes Sasori and Deidara outright** (*Check: `world.team7_unbroken = true`*) — Akatsuki loses two S-rank members in a single afternoon, shaking Pain's timetable! *Flags:* `arc.tm7.unbroken_akatsuki_rout = true`, `S.rep += 45`.
  5. **Focus on guarding Suna's poisoned medics while Team 7 pursues Deidara** (*Check: None*) — Kankurō and dozens of Suna shinobi survive Sasori's venom cleanly. *Flags:* `arc.tm7.suna_medics_saved = true`.
- **Rewards:** `7 QC`, `820 XP`, `1,600 ryō`; technique *Wind Style: Rasenshuriken (Early)* or *Cherry Blossom Impact* (`S-rank`; duplicate guard: `+320 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-08` (Six Paths Over Konoha).
  - *Death / Casualty:* Lady Chiyo gives her life for Gaara in canon unless you pass an S-rank medical/chakra-transfer check (`S.saved.char_chiyo = 76`).
  - *Capture:* Getting caught in Deidara's clay snare forces an explosive escape (`S.health -= 25`).
  - *Mercy:* Honoring Sasori's final choice to die in his parents' puppet arms yields his hidden Tenchi Bridge spy dossier.
  - *Failure / Retreat:* `3 QC`, `300 XP`; Gaara still returns home, though Akatsuki escapes with intact rings.

#### `ARC-TM7-08`: Six Paths Over Konoha
- **Era & Year Window:** Shippuden Era (`KY 77` to `KY 78`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sakura.png`, `portraits/tsunade.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-07`. Recognizes `world.ame_orphans_fond` (from Arc 3!) and `world.pain_intel_early` (from Arc 7!).
- **Scene Premise:** Six orange-haired bodies bearing the Rinnegan descend upon Konoha—Pain has come for the Nine-Tails. Seconds before the Deva Path rises above the center of the village to unleash *Almighty Push* (`Shinra Tensei`), Katsuyu slugs scatter across every roof while Naruto returns from Mount Myōboku in glowing Toad Sage Mode.
- **Consequential Decisions:**
  1. **Share Jiraiya's / Itachi's Pain secret ("The real one is not among them") and lead a strike squad straight to Nagato's paper tree** (*Check: `world.pain_intel_early = true` or Perception >= 36*) — You uncover Nagato's true location early, slashing Konoha's destruction and casualties dramatically! *Flags:* `arc.tm7.found_nagato_early = true`, `S.rep += 50`.
  2. **Fight beside Sage Naruto in the crater to shatter the Animal, Preta, and Asura Paths** (*Check: Combat Tier S*; triggers `AWK-08` Sage Mode Breakthrough if eligible) — Naruto calls you his greatest wingman as Konoha cheers from the ridge. *Flags:* `arc.tm7.fought_pain_crater = true`, `rel.naruto = "sworn_brother"`.
  3. **Stand beside Tsunade and Sakura channeling Katsuyu's chakra shield during Almighty Push** (*Check: Medical >= 32*; triggers `AWK-16` Hundred Healings if eligible) — Zero Konoha civilians perish inside the blast radius, and Kakashi stays breathing! *Flags:* `arc.tm7.shielded_konoha_blast = true`, `trust.tsunade += 30`, `trust.sakura += 30`.
  4. **Invoke your shared Rain-Orphan memory with Naruto inside Nagato's paper tree to help break the Cycle of Hatred** (*Check: `world.ame_orphans_fond = true` or Charisma >= 34*) — Nagato weeps with genuine peace and casts *Rinne Rebirth* without bitterness, while Konan pledges Amegakure's alliance to Konoha. *Flags:* `arc.tm7.nagato_peace = true`, `world.ame_allied = true`.
  5. **Pull Hinata and injured villagers clear when Six-Tails red chakra erupts from Naruto** (*Check: Speed >= 34*) — You keep Hinata alive and help Minato's hidden chakra-imprint restore Naruto's calm. *Flags:* `arc.tm7.saved_hinata_crater = true`.
- **Rewards:** `8 QC`, `950 XP`, `2,000 ryō`; technique *Sage Art: Frog Kumite / Rasengan Barrage* (`S-rank`; duplicate guard: `+360 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-09` (The Fourth Great Ninja War).
  - *Death / Casualty:* Nagato dies casting *Rinne Rebirth*, restoring Konoha's fallen; failing the crater defense leaves Konoha flattened until rebuilt.
  - *Capture:* Being pinned by Pain's black chakra receivers requires Sage Naruto smashing the Deva Path to free you.
  - *Mercy:* Choosing peace over executing Nagato (`arc.tm7.nagato_peace`) becomes the moral cornerstone of the Shinobi Alliance.
  - *Failure / Retreat:* `3 QC`, `350 XP`; Naruto finishes Pain alone and returns to a cheering, ruined village.

#### `ARC-TM7-09`: The Fourth Great Ninja War
- **Era & Year Window:** Fourth Great Ninja War (`KY 78` to `KY 79`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-08`. Pulls in EVERY living alt-history survivor across Arcs 1–7 (e.g., living Tobirama, living Minato & Kushina, living Obito & Rin, living Shisui & Itachi, reformed Orochimaru, saved Haku & Zabuza)!
- **Scene Premise:** Five villages unite beneath a single *Shinobi* headband against the Ten-Tails and the Infinite Tsukuyomi. On the cracked wasteland beneath a crimson moon, Team 7 reunites in full—Nine-Tails Chakra Mode, Eternal Mangekyō, and Hundred Healings blazing together—and beckons you into the vanguard.
- **Consequential Decisions:**
  1. **Unite Team 7's Triple Deadlock Summon and anchor their flank against the Ten-Tails' clones** (*Check: Combat Tier S*) — Gamakichi, Aoda, and Katsuyu roar across the plain; your synchronized strike breaks the Ten-Tails' barrier! *Flags:* `arc.tm7.triple_deadlock_hero = true`, `S.warMerit += 6`.
  2. **Coordinate the Allied Shinobi Forces' joint Earth/Water barrier to deflect a Ten-Tails Tailed Beast Bomb** (*Check: Intelligence >= 34 & Ninjutsu >= 34*) — Tens of thousands of allied shinobi survive intact; Neji Hyūga survives the wood-spear barrage! *Flags:* `S.saved.char_neji_hyuga = 79`, `arc.tm7.neji_saved = true`, `S.rep += 60`.
  3. **Fight beside Sakura and Kakashi to shield Naruto and Sasuke inside Susanoo against the Infinite Tsukuyomi light** (*Check: Willpower >= 34*) — You remain awake under the crimson moon to witness and assist the final sealing of Kaguya! *Flags:* `arc.tm7.kaguya_sealed_witness = true`.
  4. **Rally all Alt-History survivors you saved across earlier arcs into a legendary Vanguard Platoon** (*Check: Any `S.saved.*` flag from Arcs 1–7*) — Living legends (Minato, Shisui, Itachi, Haku, or Tobirama) shatter the enemy flank in a breathtaking custom crossover sequence! *Flags:* `arc.tm7.living_legends_charge = true`.
  5. **Hold the Allied Medical Corps tent with Tsunade and Shizune against White Zetsu infiltrators** (*Check: Medical >= 30*) — You expose the Zetsu impostors and save the Alliance's entire healing backbone. *Flags:* `arc.tm7.med_corps_saved = true`.
- **Rewards:** `9 QC`, `1,200 XP`, `3,000 ryō`; title *Hero of the Fourth Great War* (`+25 global rep`; duplicate guard: `+450 XP` & `+2 QC`).
- **Follow-Up Branches:**
  - *Success:* Routes to `ARC-TM7-10` (The Hand Reached Out).
  - *Death / Casualty:* Canon records Neji's sacrifice unless `arc.tm7.neji_saved = true`.
  - *Capture:* Being briefly snared by God Tree roots requires Naruto's Kurama cloak tearing you free.
  - *Mercy:* Helping talk Obito (if canon antagonist) back toward Rin's memory turns him into a crucial sacrifice against Kaguya.
  - *Failure / Retreat:* `4 QC`, `450 XP`; Team 7 seals Kaguya while you hold the outer perimeter.

#### `ARC-TM7-10`: The Hand Reached Out
- **Era & Year Window:** Dawn of the Five-Village Alliance (`KY 79` to `KY 80`)
- **Portrait File(s):** `portraits/naruto.png`, `portraits/sasuke.png`, `portraits/sakura.png`, `portraits/kakashi.png`
- **Prerequisites & Relationship States:** Completed `ARC-TM7-09`. Adapts to `world.team7_unbroken` (peaceful friendly final spar) vs Canon (reconciliation at the shattered Valley of the End).
- **Scene Premise:** The war is over, and the sun rises over the Valley of the End where the shattered statues of Hashirama and Madara lie clasped in stone—hands joined at last in the Seal of Reconciliation. Whether Naruto and Sasuke lie battered in the dawn admitting they are finally brothers again, or stand whole beside Sakura welcoming a new era of peace, Team 7 invites you to walk home to Konoha together.
- **Consequential Decisions:**
  1. **Sprint into the Valley with Sakura at dawn to heal Naruto and Sasuke before they bleed out** (*Check: Medical >= 28 or Speed >= 34*) — Both boys survive cleanly; Sasuke whispers *"I'm sorry"* and takes his Konoha headband back with wet eyes. *Flags:* `arc.tm7.valley_healed = true`, `world.lasting_peace = true`, `rel.naruto = "sworn_brother"`, `rel.sasuke = "sworn_brother"`, `rel.sakura = "sworn_brother"`.
  2. **Stand beside Kakashi as Sixth Hokage (or back Naruto's road to Seventh) and sign the Five-Village Alliance Charter** (*Check: Rep >= 60*) — Your name is carved into the Alliance Treaty alongside the Five Kage. *Flags:* `arc.tm7.alliance_signatory = true`, `S.rep += 50`.
  3. **Walk the outer road with Sasuke on his redemption journey as Konoha's Shadow Supporter** (*Check: `rel.sasuke != "blood_feud"`*) — You guard the peace from beyond the borders, hunting any leftover Ōtsutsuki or rogue threat. *Flags:* `arc.tm7.shadow_wanderer = true`.
  4. **Co-found Sakura's Children's Mental Health Clinic in Konoha so no future war orphan suffers alone** (*Check: Charisma >= 28*) — Konoha's trauma recovery rate doubles permanently for all future generations! *Flags:* `arc.tm7.childrens_clinic = true`, `world.clinic_built = true`.
  5. **Host one final ramen feast at Ichiraku with all of Team 7 and Kakashi to close the era** (*Check: None*) — Laughter echoes down Konoha's lantern-lit street as a century of war finally ends. *Flags:* `arc.tm7.ichiraku_finale = true`, `S.trauma = 0`.
- **Rewards:** `10 QC`, `1,500 XP`, `4,000 ryō`; passive *Seal of Reconciliation* (`+15% all combat & social stats in Konoha and allied villages`; duplicate guard: `+500 XP` & `+3 QC`).
- **Follow-Up Branches:**
  - *Success:* Completes Arc 8 and the 80-Quest Flagship Character Saga!
  - *Death / Casualty:* Zero casualties in the peace finale.
  - *Capture:* None.
  - *Mercy:* Supporting Sasuke's pardon secures Konoha's strongest shadow protector for the next era.
  - *Failure / Retreat:* `4 QC`, `500 XP`; peace still arrives in `KY 80`, with your chronicle etched into Shindai's history.


---

## Section 2: Dynamic Mid-Quest Awakenings Catalog (18 Awakenings)

Dynamic Mid-Quest Awakenings fire **live inside an active decision node**, injecting visceral sensory prose, immediately unlocking new tactical branches in the *current* encounter, triggering real-time companion reactions, and enforcing strict **Duplicate-Reward** and **Non-Eligible Clan** guards so no player ever receives a duplicate grant or a dead scene.

### 2.1 Master Quick-Reference Table

| ID | Awakening Name | Clan / Bloodline Eligibility | Emotional & Combat Trigger | Sensory Hook | Already-Owned Guard | Primary Arcs / Quests |
|---|---|---|---|---|---|---|
| `AWK-01` | Sharingan (1-Tomoe) Awakening | `clan_uchiha` (unawakened) | First lethal kill under mortal ambush | *"Thousands of small animals crawling behind your eyes"* | Evolves 1→2 Tomoe, or grants *Blood-Awakened Ocular Clarity* (`+15% ocular precision`) | `ARC-SHS-03` (Flagship), `ARC-HSM-02` |
| `AWK-02` | Sharingan (2-Tomoe) Surge | `clan_uchiha` + `kg_sharingan` (1-Tomoe) | Desperate mid-duel parry to save a comrade | Twin commas snapping into orbit like wet iron filings | Evolves 2→3 Tomoe, or grants *Twin-Tomoe Track* (`+10% parry rate`) | `ARC-KOR-04`, `ARC-SHS-07` |
| `AWK-03` | Sharingan (3-Tomoe) Maturity | `clan_uchiha` + `kg_sharingan` (2-Tomoe) | High-stakes rival clash at lethal speed | World slows to cold ink strokes; muscles read before intent | Grants *Completed Ocular Precognition* (`-20% Sharingan drain, +12% dodge`) | `ARC-TM7-05`, `ARC-ITA-03` |
| `AWK-04` | Mangekyō Sharingan Awakening | `clan_uchiha` + `kg_sharingan` (3-Tomoe) | Witnessing catastrophic loss / sworn-brother sacrifice | Hot black blood tearing behind the iris; kaleidoscopic fracture | Grants *Mangekyō Strain Dampener* (`-25% blindness buildup`, `+200 XP`) | `ARC-SHS-08`, `ARC-KOR-06`, `ARC-ITA-04` |
| `AWK-05` | Byakugan Awakening / Gentle Fist Vein-Sight | `clan_hyuga` (or `kg_byakugan`) | Surrounded in darkness / blind-spot ambush | Temples bulge with branching blue veins; 359° silver-bone X-ray | Grants *Tenketsu Pinpoint* (`+15% chakra-seal damage, +10% blind-spot guard`) | `ARC-TOB-02`, `ARC-TM7-06` |
| `AWK-06` | Uzumaki Adamantine Chakra Chains | `clan_uzumaki` (or Fuinjutsu >= 28) | Protecting a loved one or sealing crisis | Spine burns like molten gold; rattling links erupt from shoulder blades | Grants *Golden Chain Overdrive* (`+20% Bijū & barrier suppression`) | `ARC-HSM-07`, `ARC-MNK-03` |
| `AWK-07` | Wood Release (Mokuton) Sprout | `clan_senju` (rare) or Hashirama-cell trait | Shielding civilians under lethal fire/siege | Splinters cracking beneath knuckles; wet green sap roaring through veins | Upgrades to *Deep Forest Emergence* (`+15% Wood Release power`) | `ARC-HSM-03`, `ARC-SAN-06` |
| `AWK-08` | Sage Mode Breakthrough (Toad / Snake / Slug) | Ninjutsu >= 30 & Willpower >= 28 (any clan) | Total inner stillness while under mortal siege | Skin turns stone-cold then hums with forest gravity; ringed eyes open | Grants *Extended Sage Vessel* (`+2 turns Sage Mode duration, +200 XP`) | `ARC-HSM-10`, `ARC-SAN-07`, `ARC-TM7-08` |
| `AWK-09` | Eight Inner Gates — Gate of Opening / Life / Death | Taijutsu >= 26 (any clan) | Outnumbered physical collapse; refusal to yield | Cerebral limiter snaps like a dry twig; crimson steam boils off skin | Unlocks next Gate tier (up to 7th/8th) or *Limiter Conditioning* (`-20% recoil`) | `ARC-TOB-09`, `ARC-TM7-04` |
| `AWK-10` | Flying Raijin (Hiraishin) First Flash | Space-Time / Sensor trait or Speed >= 28 | Split-second lethal ambush toward a marked blade | Gravity folds inside out; ozone tastes like copper on the tongue | Upgrades to *Level 2* / *Guiding Thunder* or *Zero-Delay Blink* (`+12% initiative`) | `ARC-TOB-03`, `ARC-MNK-04` |
| `AWK-11` | Summoning Blood Pact | Any clan (no active contract, Ninjutsu >= 22) | Out of chakra & cornered by giant threat | Hot blood sears five black ink trails across mud; thunderclap smoke | Grants *Elder Summon Affinity* (`-20% summoning chakra cost, +15% summon power`) | `ARC-SAN-03`, `ARC-TM7-04` |
| `AWK-12` | Curse Mark / Forbidden Seal Emergence | Any clan (exposed to Orochimaru / kinjutsu) | Mortal terror or temptation at death's door | Black flame-marks crawl up the neck like centipede legs; heartbeat doubles | Evolves Stage 1 → Stage 2, or grants *Tamed Cursed Chakra* (`-25% mind corruption`) | `ARC-SAN-06`, `ARC-TM7-03` |
| `AWK-13` | Jinchūriki Cloak / Bijū Chakra Leak | `S.jin` active (any Tailed Beast host) | Blinding rage or fear watching an ally fall | Bubbling scarlet cloak blisters skin; feral growl vibrates teeth | Grants *Harmonic Tail Control* (`+1 tail stability, -20% berserk risk`) | `ARC-MNK-03`, `ARC-TM7-02` |
| `AWK-14` | Chidori / Raikiri Lightning-Blade Breakthrough | Lightning affinity & Speed >= 24 (any clan) | Desperate high-speed thrust through enemy line | A thousand birds shriek in one palm; white static numbs the forearm | Upgrades *Chidori* → *Raikiri* / *Chidori Stream* (`+15% piercing damage`) | `ARC-KOR-02`, `ARC-TM7-05` |
| `AWK-15` | Rasengan Spiral Compression | Ninjutsu >= 24 & Chakra Control >= 22 (any clan) | Split-second counter against a heavier jutsu | Wild wind-torque bites into the palm before collapsing into a silent blue sun | Grants *Giant Rasengan* / *Elemental Infusion* progress (`+15% Ninjutsu damage`) | `ARC-MNK-02`, `ARC-TM7-05` |
| `AWK-16` | Hundred Healings (Byakugō) Seal Release | Medical >= 28 & Chakra Control >= 28 (any clan) | Catastrophic wound or mass battlefield triage | Diamond seal on brow cracks open; black lattice webs down cheeks, knitting bone | Grants *Mitotic Reserve Surge* (`+25% healing output, -15% life-drain penalty`) | `ARC-SAN-05`, `ARC-TM7-08` |
| `AWK-17` | Nara Shadow-Stitching / Clan Hiden Overdrive | `clan_nara` (or Hiden clan: Akimichi, Yamanaka, Aburame, Inuzuka) | Tactical encirclement with zero escape | Shadow rips free of the dirt as razor-cold needles; ten minds map at once | Grants *Hiden Grandmastery* (`+15% clan jutsu reach & -15% chakra cost`) | `ARC-TOB-04`, `ARC-TM7-06` |
| `AWK-18` | Kaguya Bone Pulse / Yuki Ice Release Awakening | `clan_kaguya` or `clan_yuki` (or rare KG roll) | Cornered in close-quarters slaughter / freezing mist | Knuckles split cleanly as ivory bone or frost-crystal mirrors bloom mid-air | Grants *Kekkei Genkai Overclock* (`+15% KG technique power & +10% defense`) | `ARC-TM7-02`, `ARC-TM7-06` |

---

### 2.2 Full Scene Specifications (All 18 Dynamic Mid-Quest Awakenings)

#### `AWK-01`: Sharingan (1-Tomoe) Awakening *(Flagship Scene — Anchored to `ARC-SHS-03`)*
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_uchiha"` AND `!hasKG("kg_sharingan")`. *Non-Eligible Fallback:* Non-Uchiha players trigger **Blood-Baptized Instinct** (`+12% dodge & ambush read`, permanent passive) with adrenaline-tunnel-vision prose instead of ocular mutation.
- **Emotional & Combat Trigger:** Delivering your **first lethal kill** against a Root/ANBU operative who has pinned you during a surprise training-ground ambush (`ARC-SHS-03`, Decision 1).
- **Vivid Sensory Prose:**
  > *Hot blood splashes across your knuckles as the Root operative's weight goes slack over your kunai. You have killed a man. Before the shock can even reach your throat, a violent, electric pressure blooms behind your brow—**it feels like thousands of small animals crawling behind your eyes**, skittering along your optic nerves in a frantic, burning swarm. Your vision flares blinding white, then snaps into razor-sharp crimson; drifting cedar needles hang suspended in mid-air, and the next assassin's lunging tantō telegraphs itself three heartbeats before his heel leaves the moss.*
- **Live Mid-Scene Branching Options:**
  1. **[Sharingan: Sever the Kill-Box Wires]** Read the invisible steel garrote wires anchored to the cedar trunks and slice all three mid-stride.
  2. **[Sharingan: Real-Time Seal Copy]** Mirror the flanking Root captain's *Earth Style: Mud Slide* hand seals on sight and bury two attackers waist-deep.
  3. **[Sharingan: Synchronized Crimson Flicker]** Lock eyes with Shisui and match his Body Flicker rhythm back-to-back to break the encirclement.
- **Witness Reactions:**
  - **Shisui Uchiha:** His eyes widen in raw shock—*"Your eyes... you awakened it right here?!"*—before his expression hardens with fierce, protective warmth: *"Breathe! Don't let the crawl behind your eyes panic you. Stay on my left flank—watch their wrists, not their blades. We're walking out of this glade together!"*
- **Duplicate-Reward Guard:** If the player **already unlocked 1-Tomoe Sharingan**, the crawl-behind-the-eyes surge immediately evolves them to **2-Tomoe Sharingan** mid-fight. If already 2-Tomoe or higher, grants permanent passive *Blood-Awakened Ocular Clarity* (`+15% ocular precision, -20% Sharingan chakra drain`) + `150 XP`.

#### `AWK-02`: Sharingan (2-Tomoe) Surge
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_uchiha"` AND `kg_sharingan` at Stage 1 (1-Tomoe). *Non-Eligible Fallback:* Unlocks *Desperate Parry* (`+10% counter-attack damage when ally is below 40% HP`).
- **Emotional & Combat Trigger:** Parrying a lethal ambush strike meant for a fallen comrade (`ARC-KOR-04` collapsing cavern or `ARC-SHS-07` Root grove).
- **Vivid Sensory Prose:**
  > *Steel screams an inch from your comrade's throat, and your single tomoe spins so hard your temples throb like struck drums. A cold metallic click echoes inside your skull as a second black comma tears loose in the crimson ring, locking into orbit with the first. Suddenly you aren't just seeing the enemy's weapon—you are seeing the exact tremor in his elbow tendons and the tiny shift of pebbles beneath his trailing boot.*
- **Live Mid-Scene Branching Options:**
  1. **[2-Tomoe: Disarm & Pivot]** Catch the enemy's wrist at the exact hinge point and redirect his own momentum into his flanker.
  2. **[2-Tomoe: Shadow-Step Interception]** Step across the blind spot to shield your wounded ally cleanly without taking chip damage.
- **Witness Reactions:**
  - **Kakashi Hatake / Obito Uchiha:** *"Two tomoe already?! Good—stay right on my blind side, we're breaking out of this cave!"*
- **Duplicate-Reward Guard:** If already 2-Tomoe, surges immediately to **3-Tomoe** (if Level/Stats qualify) or grants *Twin-Tomoe Track* (`+10% parry & counter rate`, `+160 XP`).

#### `AWK-03`: Sharingan (3-Tomoe) Maturity
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_uchiha"` AND `kg_sharingan` at Stage 2 (2-Tomoe). *Non-Eligible Fallback:* Grants *Rival's Kinetic Read* (`+10% Speed & Dodge vs named rivals`).
- **Emotional & Combat Trigger:** High-speed rival clash where hesitation means defeat or losing a friend (`ARC-TM7-05` rooftop clash or `ARC-ITA-03` Masked Man standoff).
- **Vivid Sensory Prose:**
  > *Your opponent blurs into a streak of lightning and dust, faster than human nerve impulses should ever track. Then the air turns cold as glass. A third black comma snaps into symmetry around your pupils, and the blur splits cleanly into ghost-images showing where your rival will stand a full heartbeat in the future. Your body moves before your mind even finishes choosing.*
- **Live Mid-Scene Branching Options:**
  1. **[3-Tomoe: Precognitive Counter]** Strike the empty air where your rival's chest will be in half a second.
  2. **[3-Tomoe: Instant Genjutsu Lock]** Catch their gaze mid-dash and freeze their motor nerves for one decisive breath.
- **Witness Reactions:**
  - **Sasuke Uchiha / Itachi Uchiha:** *"Three tomoe... so you can finally see the whole board. Show me what those eyes are worth."*
- **Duplicate-Reward Guard:** If already 3-Tomoe or Mangekyō, grants permanent passive *Completed Ocular Precognition* (`-20% Sharingan chakra cost, +12% dodge`) + `200 XP`.

#### `AWK-04`: Mangekyō Sharingan Awakening
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_uchiha"` AND `kg_sharingan` at Stage 3 (3-Tomoe) AND deep relationship (`friend` / `sworn_brother` / kin) with the fallen actor. *Non-Eligible Fallback:* Unlocks *Grief-Forged Resolve* (`+15% Willpower & +10% all-out attack power`).
- **Emotional & Combat Trigger:** Witnessing the death or catastrophic sacrifice of a sworn brother or beloved comrade (`ARC-SHS-08` Shisui's fall, `ARC-KOR-06` Rin's death, or `ARC-ITA-04` Massacre night).
- **Vivid Sensory Prose:**
  > *Something inside your chest does not break—it incinerates. A needle of white-hot agony drives straight behind both retinas as warm tears turn thick and copper-red down your cheekbones. The three commas stretch, warp, and fuse into a jagged black pinwheel that drinks the moonlight whole; the world smells of ozone and ash, and a terrible, bottomless chakra pours from the base of your skull.*
- **Live Mid-Scene Branching Options:**
  1. **[Mangekyō: Unleash Signature Ocular Technique]** Shatter the surrounding ambush squad or barrier in a single devastating gaze (adds `+10 strain`).
  2. **[Mangekyō: Manifest Susanoo Ribcage]** Clothe yourself and nearby allies in blazing spectral ribs that deflect every incoming blade.
- **Witness Reactions:**
  - **Itachi Uchiha:** He stares at your bleeding eyes in devastating recognition, his voice barely a whisper: *"You awakened it too... I am sorry you had to pay this price."*
- **Duplicate-Reward Guard:** If already `kg_mangekyo_sharingan`, grants *Mangekyō Strain Dampener* (`-25% blindness buildup per cast`, `+250 XP`).

#### `AWK-05`: Byakugan Awakening / Gentle Fist Vein-Sight Mastery
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_hyuga"` OR `hasKG("kg_byakugan")`. *Non-Eligible Fallback:* Unlocks *Blind-Spot Sixth Sense* (`+12% ambush immunity in mist/darkness`).
- **Emotional & Combat Trigger:** Surrounded in total darkness, Hidden Mist, or a coordinated blind-spot ambush (`ARC-TOB-02` cedar mist or `ARC-TM7-06` forest trap).
- **Vivid Sensory Prose:**
  > *Thick mist swallows your sight until you can't even see your own knuckles, and footsteps circle from every angle at once. You slam chakra into your optic meridians until branching veins bulge violently across your temples and jaw. Color drains from the world—replaced by a blinding, 359-degree silver X-ray where every tree trunk turns translucent and every enemy's 361 glowing chakra points pulse like tiny stars waiting to be snuffed out.*
- **Live Mid-Scene Branching Options:**
  1. **[Byakugan: Eight Trigrams 64 Palms Burst]** Shut down the lead ambush captain's entire chakra network in three seconds.
  2. **[Byakugan: Spot the Concealed Trap-Master]** Peer straight through solid rock and bark to expose the hidden commander 300 meters away.
- **Witness Reactions:**
  - **Tobirama Senju / Kakashi Hatake:** *"Cleanest sensory sweep I've seen all war—call out their flanks, I'll cut them down!"*
- **Duplicate-Reward Guard:** If already mastered Byakugan, grants *Tenketsu Pinpoint* (`+15% Gentle Fist chakra-seal damage, +10% blind-spot defense`) + `180 XP`.

#### `AWK-06`: Uzumaki Adamantine Chakra Chains
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_uzumaki"` OR (`Fuinjutsu >= 28` with Uzushio lineage/scroll). *Non-Eligible Fallback:* Unlocks *Iron-Will Barrier Seal* (`+15% Fuinjutsu containment`).
- **Emotional & Combat Trigger:** Desperately trying to pin a rampaging Tailed Beast or shield a loved one from a lethal lunge (`ARC-HSM-07` Nine-Tails valley or `ARC-MNK-03` Kushina's seal crisis).
- **Vivid Sensory Prose:**
  > *Your seal is cracking, and the beast's roar rattles the teeth in your skull. Refusing to let the barrier break, you wrench open the deepest reservoir in your spine—and your shoulder blades split with blinding, molten gold heat. Heavy metallic links forged of pure, solid chakra erupt straight through your flak jacket, snapping taut across the clearing with the thunderclap of anchor chains dragging a leviathan to its knees.*
- **Live Mid-Scene Branching Options:**
  1. **[Adamantine Chains: Bind the Target]** Lock down a Bijū or S-rank enemy completely, stripping their chakra output for 3 turns.
  2. **[Adamantine Chains: Raise the Sealing Cage]** Erect an impenetrable golden barrier around civilians or an injured comrade.
- **Witness Reactions:**
  - **Kushina Uzumaki / Mito Uzumaki:** *"Those chains...! Ha! Look at that gold—our clan's blood is roaring loud tonight, ya know!"*
- **Duplicate-Reward Guard:** If already owns Adamantine Chains, upgrades to *Golden Chain Overdrive* (`+20% Bijū & S-rank suppression, -15% stamina drain`) + `220 XP`.

#### `AWK-07`: Wood Release (Mokuton) Sprout
- **Bloodline / Clan / Stat Eligibility Check:** `S.clan === "clan_senju"` (rare awakening roll or Hashirama-arc affinity) OR `kg_wood_release` latent trait. *Non-Eligible Fallback:* Unlocks *Earth-Water Barrier Fusion* (`+12% defensive jutsu power`).
- **Emotional & Combat Trigger:** Refusing to abandon civilians or wounded allies beneath an overwhelming fire/bombardment wave (`ARC-HSM-03` scorched hill or `ARC-SAN-06` lab escape).
- **Vivid Sensory Prose:**
  > *Wall-to-wall fire screams down the hillside, scorching your eyebrows and drying your lungs to ash. You clap your palms together, forcing cold water and heavy earth to collide inside your chest—and something ancient wakes up in your marrow. Bark cracks straight up the backs of your forearms with a wet, splintering snap as emerald-green life-force surges into the dirt, exploding upward into an interlocking cathedral of living cedar domes that swallow the flames whole.*
- **Live Mid-Scene Branching Options:**
  1. **[Wood Release: Living Dome Shield]** Protect every ally and civilian in the clearing with zero burn casualties.
  2. **[Wood Release: Root-Snare Counter]** Erupt iron-hard roots beneath the enemy fire-team to bind them without lethal force.
- **Witness Reactions:**
  - **Hashirama Senju:** He laughs so loud the smoke parts, tears springing to his eyes: *"Did you see that?! Living wood! The forest itself answered you!"*
- **Duplicate-Reward Guard:** If already owns `kg_wood_release`, unlocks *Deep Forest Emergence* mastery (`+15% Wood Release power & Bijū suppression`) + `240 XP`.

#### `AWK-08`: Sage Mode Breakthrough (Toad / Snake / Slug)
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Ninjutsu >= 30` AND `Willpower >= 28`. *Non-Eligible Fallback:* Unlocks *Natural Energy Attunement* (`+10% chakra regeneration & +10% perception`).
- **Emotional & Combat Trigger:** Achieving absolute, fearless stillness in the eye of a mortal storm (`ARC-HSM-10`, `ARC-SAN-07`, or `ARC-TM7-08` Pain's crater).
- **Vivid Sensory Prose:**
  > *The battlefield screams around you, yet for one impossible breath you stop fighting the noise and let your heartbeat sink into the wet soil beneath your heels. The air tastes like pine resin and lightning; natural energy floods through your skin so fiercely your forearms threaten to petrify—until your own chakra snaps into a perfect three-way balance. Pigmentation blooms like war-paint around your eyes, your pupils slit into glowing horizontal bars, and you can feel every single heartbeat within five miles.*
- **Live Mid-Scene Branching Options:**
  1. **[Sage Mode: Invisible Nature-Energy Strike]** Hit an enemy cleanly even if they dodge your physical fist.
  2. **[Sage Mode: Planetary Chakra Scan]** Pinpoint hidden puppeteers, invisible ambushers, or Nagato's true body immediately.
- **Witness Reactions:**
  - **Jiraiya / Naruto Uzumaki:** *"Whoa—no toad warts at all?! You nailed perfect Sage balance right in the middle of a fight!"*
- **Duplicate-Reward Guard:** If already owns `tq_mode_sage`, grants *Extended Sage Vessel* (`+2 turns Sage Mode duration, faster gather`) + `250 XP`.

#### `AWK-09`: Eight Inner Gates — Gate of Opening / Life / Death Burst
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Taijutsu >= 26`. *Non-Eligible Fallback:* Unlocks *Adrenaline Limit-Break* (`+15% Taijutsu burst for 3 turns`).
- **Emotional & Combat Trigger:** Exhausted, bruised, and out of ninjutsu while holding a line that cannot break (`ARC-TOB-09` Kinkaku vanguard or `ARC-TM7-04` Konoha Crush gates).
- **Vivid Sensory Prose:**
  > *Your chakra coils are dry and your knees buckle—until you remember who is standing behind you. Inside your brain, the body's built-in safety limiter snaps like a dry pine branch. Blood vessels roar to life beneath your skin, emerald sweat vaporizes into a violent aura of pressurized steam, and the stone flagstones shatter into gravel beneath a single forward step.*
- **Live Mid-Scene Branching Options:**
  1. **[Inner Gates: Primary / Hidden Lotus Blitz]** Shatter the enemy vanguard's formation in a blur of pure kinetic force (`S.health -= 15` recoil).
  2. **[Inner Gates: Air-Cannon Shockwave]** Blast back an entire wave of ranged attackers with compressed fist-wind alone.
- **Witness Reactions:**
  - **Kakashi Hatake / Tobirama Senju:** *"You just tore open the Inner Gates mid-battle?! Don't push past your tendons—finish them fast and pull back!"*
- **Duplicate-Reward Guard:** If already unlocked Gate of Opening, automatically unlocks the next Gate stage (up to 7th Gate of Shock) or grants *Limiter Conditioning* (`-20% Gate self-damage`) + `200 XP`.

#### `AWK-10`: Flying Raijin (Hiraishin) First Flash
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Speed >= 28` AND (`Fuinjutsu >= 20` OR Sensor trait OR Tobirama/Minato mentorship). *Non-Eligible Fallback:* Unlocks *Shadow-Flicker Step* (`+12% Speed & ambush evasion`).
- **Emotional & Combat Trigger:** Racing an impossible distance to intercept a lethal blow aimed at a marked ally or kunai (`ARC-TOB-03` Izuna ravine or `ARC-MNK-04` Raikage pass).
- **Vivid Sensory Prose:**
  > *Twenty paces separate you from the falling blade—too far to run, too far to throw. Your eyes lock onto the black ink formula etched on the kunai hilt beside your comrade's boot, and you pour everything into the space between here and there. Gravity turns inside out for zero milliseconds; your ears pop with a sharp crack of displaced air, ozone tastes like copper on your tongue, and your hand is suddenly gripping steel twenty paces from where your shadow is still fading.*
- **Live Mid-Scene Branching Options:**
  1. **[Flying Raijin: Instantaneous Deflection]** Appear directly between the enemy blade and your comrade with zero travel time.
  2. **[Flying Raijin: Mark & Vanish]** Slap a permanent space-time seal onto the enemy captain's shoulder before blinking clear.
- **Witness Reactions:**
  - **Minato Namikaze / Tobirama Senju:** *"That wasn't Body Flicker—you actually folded space! Hmph... not bad at all."*
- **Duplicate-Reward Guard:** If already owns Flying Raijin, upgrades to *Level 2 / Guiding Thunder* or grants *Zero-Delay Blink* (`+12% initiative & -20% teleport chakra cost`) + `240 XP`.

#### `AWK-11`: Summoning Blood Pact
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Ninjutsu >= 22` and no active primary summon contract (Toads, Snakes, Slugs, Ninken, or Crows based on current arc patron). *Non-Eligible Fallback:* Unlocks *Blood-Ink Focus* (`+10% Ninjutsu speed`).
- **Emotional & Combat Trigger:** Cornered by a colossal enemy or venomous boss with nowhere left to run (`ARC-SAN-03` Hanzō's Ibuse or `ARC-TM7-04` Shukaku forest).
- **Vivid Sensory Prose:**
  > *You bite hard into the pad of your thumb until iron-warm blood wells across your knuckles, whip through Boar–Dog–Bird–Monkey–Ram, and slam your palm flat into the rain-slick mud. Five black ink seals spiderweb outward like lightning across the crater; a concussive wall of white smoke detonates skyward, and through the clearing mist a massive, ancient shadow answers your blood with a ground-shaking roar.*
- **Live Mid-Scene Branching Options:**
  1. **[Summon: Break the Siege]** Command your new boss-summon to smash the enemy's giant beast or poison cloud.
  2. **[Summon: Emergency Extraction]** Ride your summon clear over the treeline with wounded allies safely aboard.
- **Witness Reactions:**
  - **Jiraiya / Tsunade / Orochimaru:** *"Ha! Look who just signed their name in blood on the battlefield—welcome to the big leagues!"*
- **Duplicate-Reward Guard:** If already holds a Summoning Contract, grants *Elder Summon Affinity* (`-20% summoning chakra cost, +15% summon combat power`) + `180 XP`.

#### `AWK-12`: Curse Mark / Forbidden Seal Emergence
- **Bloodline / Clan / Stat Eligibility Check:** Any clan exposed to Orochimaru's bite or dark kinjutsu seal (`ARC-SAN-06` or `ARC-TM7-03`). *Non-Eligible Fallback:* Unlocks *Iron Will Against Corruption* (`+15% resistance to dark jutsu & genjutsu`) if player rejects the seal outright.
- **Emotional & Combat Trigger:** Accepting forbidden power at the edge of death or taking a Curse Mark blow meant for Sasuke.
- **Vivid Sensory Prose:**
  > *Twin puncture wounds on your collarbone erupt like hot coals pressed straight against bone. Black flame-shaped markings crawl up your neck and across your cheek like living centipede legs, flooding your veins with cold, heavy nature-senjutsu that makes your heartbeat thunder twice as fast. Power pours off your fingertips in bruised purple sparks—whispering that you never have to be weak again, if you just let it drive.*
- **Live Mid-Scene Branching Options:**
  1. **[Curse Mark: Overpower the Ambush]** Unleash a terrifying surge of dark chakra that shatters the enemy squad instantly (`+10 trauma`).
  2. **[Curse Mark: Force the Seal Back Down]** Clench your teeth and master the mark through sheer willpower, gaining clean control without losing yourself.
- **Witness Reactions:**
  - **Orochimaru:** *"Marvelous... your body didn't reject it. Let us see how far that dark little seed blooms."*
  - **Sakura / Kakashi:** *"Don't let it swallow you—fight it back, we're right here!"*
- **Duplicate-Reward Guard:** If already Stage 1 Curse Mark, unlocks **Stage 2 Transformation**; if already Stage 2, grants *Tamed Cursed Chakra* (`-25% dark-chakra backlash`) + `200 XP`.

#### `AWK-13`: Jinchūriki Cloak / Bijū Chakra Leak
- **Bloodline / Clan / Stat Eligibility Check:** Active Jinchūriki (`S.jin && S.jin.b`). *Non-Eligible Fallback:* Unlocks *Crimson Fury Surge* (`+15% attack power when an ally falls`).
- **Emotional & Combat Trigger:** Blinding grief or rage seeing a comrade struck down (`ARC-TM7-02` Ice Mirrors or `ARC-MNK-03` festival sabotage).
- **Vivid Sensory Prose:**
  > *A voice like grinding tectonic plates laughs from behind your ribs as your friend hits the dirt. The seal on your stomach burns white-hot; bubbling, translucent scarlet chakra erupts from your pores, blistering the air and whipping backward into a snarling beast-shaped shroud. Your pupils slit vertical, your nails lengthen, and the enemy's lethal attack bounces off the roaring red cloak like rain off iron.*
- **Live Mid-Scene Branching Options:**
  1. **[Bijū Cloak: Feral Blitz]** Tear straight through the enemy's barrier or Ice Mirrors with raw tailed-beast strength.
  2. **[Bijū Cloak: Seize the Reins]** Shout back at the beast inside you and channel its power cleanly without harming nearby allies.
- **Witness Reactions:**
  - **Naruto Uzumaki / Kushina Uzumaki:** *"Hey—I know that burning feeling! Don't let the hate take over—make that chakra yours!"*
- **Duplicate-Reward Guard:** If already mastered `tq_mode_bijuu`, grants *Harmonic Tail Control* (`+1 tail stability, -20% berserk risk`) + `240 XP`.

#### `AWK-14`: Chidori / Raikiri Lightning-Blade Breakthrough
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with Lightning affinity (or `Ninjutsu >= 22` & `Speed >= 24`). *Non-Eligible Fallback:* Unlocks *Piercing Wind-Step Thrust* (`+12% armor-piercing Taijutsu`).
- **Emotional & Combat Trigger:** Charging straight through an enemy line to intercept a lethal ambush (`ARC-KOR-02` Iwa clones or `ARC-TM7-05` rooftop clash).
- **Vivid Sensory Prose:**
  > *You dump raw lightning-nature chakra into your dominant palm and squeeze it until the air ionizes. The spark erupts into a blinding, jagged white-blue corona that shrieks like a thousand screaming birds; static numbs your forearm up to the shoulder as the stone ground peels apart behind your sprint, turning your entire body into a single unstoppable spear of thunder.*
- **Live Mid-Scene Branching Options:**
  1. **[Chidori: Armor-Piercing Thrust]** Punch straight through an Earth-Style wall or S-rank puppet armor in one hit.
  2. **[Chidori: Grounded Static Discharge]** Slam your palm into wet earth to shock an entire encircling squad at once.
- **Witness Reactions:**
  - **Kakashi Hatake / Minato Namikaze:** *"You actually condensed the lightning into a blade?! Watch your tunnel vision—don't overcommit!"*
- **Duplicate-Reward Guard:** If already owns *Chidori*, upgrades immediately to *Raikiri (Lightning Cutter)* or *Chidori Stream* (`+15% piercing damage`) + `200 XP`.

#### `AWK-15`: Rasengan Spiral Compression
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Ninjutsu >= 24` & `Chakra Control >= 22`. *Non-Eligible Fallback:* Unlocks *Focused Palm Impact* (`+12% close-range Ninjutsu burst`).
- **Emotional & Combat Trigger:** Countering a heavier enemy jutsu at point-blank range with zero time for hand seals (`ARC-MNK-02` river clearing or `ARC-TM7-05` clash).
- **Vivid Sensory Prose:**
  > *No time for hand seals—your opponent's blade is already swinging. You spin chakra clockwise, counter-clockwise, and inward all at once inside the cup of your palm until the wild wind-torque threatens to rip your own skin raw. Then the outer shell locks: the roaring tornado collapses into a dense, whistling sphere of cobalt light that hums like a caged star.*
- **Live Mid-Scene Branching Options:**
  1. **[Rasengan: Point-Blank Spiral Drive]** Shatter the enemy's guard and hurl them backward through three tree trunks.
  2. **[Rasengan: Deflect Incoming Jutsu]** Use the rotational torque to grind an incoming projectile sideways off-course.
- **Witness Reactions:**
  - **Minato Namikaze / Jiraiya:** *"You compressed the shell with zero hand seals right in combat?! That's pure genius!"*
- **Duplicate-Reward Guard:** If already owns *Rasengan*, unlocks *Giant Rasengan (Ōdama)* or advances elemental Rasengan infusion (`+15% Ninjutsu damage`) + `200 XP`.

#### `AWK-16`: Hundred Healings (Byakugō) Seal Release
- **Bloodline / Clan / Stat Eligibility Check:** Any clan with `Medical >= 28` & `Chakra Control >= 28`. *Non-Eligible Fallback:* Unlocks *Battlefield Triage Miracle* (`+20% emergency ally heal`).
- **Emotional & Combat Trigger:** Suffering a catastrophic wound or refusing to let a dying comrade/village slip away (`ARC-SAN-05` Dan's trench or `ARC-TM7-08` Pain's Almighty Push).
- **Vivid Sensory Prose:**
  > *Your ribs are cracked, your fingers are slick with blood, and every medic rule says your patient is already gone. Instead of letting go, you shatter the stored chakra diamond on your forehead. Intricate black seal-lines web violently down your cheeks, neck, and arms in half a second—flooding your cells with years of compressed emerald life-force that knits torn muscle mid-breath and turns your palm into a blazing furnace of regeneration.*
- **Live Mid-Scene Branching Options:**
  1. **[Byakugō: Miracle Resuscitation]** Pull a dying comrade back from the brink of death mid-scene.
  2. **[Byakugō: Unkillable Vanguard]** Ignore lethal wounds to smash straight through the enemy frontline and clear an evacuation lane.
- **Witness Reactions:**
  - **Tsunade Senju / Sakura Haruno:** *"The Strength of a Hundred Seal... you actually opened it under fire! Keep pouring chakra—nobody dies on our watch!"*
- **Duplicate-Reward Guard:** If already owns Byakugō, grants *Mitotic Reserve Surge* (`+25% healing output, -15% stamina penalty`) + `240 XP`.

#### `AWK-17`: Nara Shadow-Stitching / Clan Hiden Overdrive
- **Bloodline / Clan / Stat Eligibility Check:** `clan_nara`, `clan_akimichi`, `clan_yamanaka`, `clan_aburame`, or `clan_inuzuka`. *Non-Eligible Fallback:* Unlocks *Tactical Checkmate* (`+12% Intelligence & squad ambush counter`).
- **Emotional & Combat Trigger:** Outnumbered and encircled with zero brute-force exit (`ARC-TOB-04` assassin ambush or `ARC-TM7-06` Sound Four trap).
- **Vivid Sensory Prose:**
  > *Six enemies close the ring, grinning because they think they have you pinned in the moonlight. You exhale slowly, dropping your shoulders into pure calculation as every angle, shadow length, and footstep clicks into a 200-move shōgi board behind your eyes. Your Hiden chakra surges past its normal ceiling—shadows peel straight off the dirt as razor-cold physical needles (or your clan's signature Hiden erupts in sudden, terrifying scale), freezing all six killers mid-stride.*
- **Live Mid-Scene Branching Options:**
  1. **[Hiden Overdrive: Total Encirclement Lock]** Pin every attacker simultaneously so allies can strike freely.
  2. **[Hiden Overdrive: Turn Enemy Against Enemy]** Hijack the lead attacker's momentum to drop his own flankers.
- **Witness Reactions:**
  - **Tobirama Senju / Kakashi Hatake:** *"Clean checkmate. Remind me never to walk into an alley against your clan."*
- **Duplicate-Reward Guard:** If already mastered Clan Hiden tree, grants *Hiden Grandmastery* (`+15% Hiden power, -15% chakra cost`) + `180 XP`.

#### `AWK-18`: Kaguya Bone Pulse / Yuki Ice Release Awakening
- **Bloodline / Clan / Stat Eligibility Check:** `clan_kaguya` (`kg_shikotsumyaku`) OR `clan_yuki` (`kg_ice_release`) OR rare Kekkei Genkai heritage. *Non-Eligible Fallback:* Unlocks *Unbreakable Perimeter* (`+12% physical & elemental resistance`).
- **Emotional & Combat Trigger:** Cornered in lethal close-quarters slaughter or freezing mist (`ARC-TM7-02` Great Bridge or `ARC-TM7-06` Kimimaro clash).
- **Vivid Sensory Prose:**
  > *Steel closes in from every direction, leaving zero room to weave seals. Your bloodline answers before fear can—if Yuki, the wet fog freezes solid into floating, razor-edged crystal mirrors that fracture your reflection into twelve lethal ghosts; if Kaguya, your knuckles and shoulder blades split cleanly with a dry, ivory crack as calcium-hard bone blades erupt from your skeleton to catch three kunai at once without a single drop of pain.*
- **Live Mid-Scene Branching Options:**
  1. **[Bloodline Awakening: Mirror / Bone Storm]** Shatter the enemy formation with an omnidirectional Kekkei Genkai burst.
  2. **[Bloodline Awakening: Living Fortress]** Erect an instant ice dome or bone-rib shield to save a trapped teammate.
- **Witness Reactions:**
  - **Haku / Kakashi Hatake:** *"A true Kekkei Genkai awakening in the middle of battle... stay sharp, the entire fight just changed!"*
- **Duplicate-Reward Guard:** If already unlocked the bloodline stage, grants *Kekkei Genkai Overclock* (`+15% KG technique power, +10% defense`) + `200 XP`.

---

## Section 3: Cross-Arc Flag Matrix & Verification Checklist

### 3.1 Master Cross-Arc Continuity Matrix
These persistent save-state flags bridge eras cleanly so player decisions in early timelines ripple across decades without breaking Shindai's single-owner beat rules:

| Source Arc / Quest | Persistent Save-State Flag | Downstream Arcs Affected | Narrative & Mechanical Ripple |
|---|---|---|---|
| Arc 1 (`ARC-TOB-03`) | `S.saved.char_izuna_uchiha` | Arc 2 (`ARC-HSM-04`, `06`) | Alters Madara's truce terms and softens his Founding-era bitterness. |
| Arc 1 (`ARC-TOB-06`) | `world.edo_delayed = true` | Arc 3 (`ARC-SAN-06`), Arc 7 (`ARC-ITA-10`) | Slows Orochimaru's forbidden resurrection research by years. |
| Arc 1 (`ARC-TOB-08`) | `arc.tob.police_integrated = true` | Arc 6 (`ARC-SHS-05`), Arc 7 (`ARC-ITA-04`) | Lowers `world.uchiha_tension` by `-30%`, making the Save-the-Clan route much easier. |
| Arc 1 (`ARC-TOB-10`) | `S.saved.char_tobirama_senju = 32` | Arc 3, Arc 6, Arc 8 (`ARC-TM7-09`) | Rewrites `ER_NEWS[32]`; Tobirama survives as an elder mentor & Fourth War legend. |
| Arc 2 (`ARC-HSM-08`) | `S.saved.char_madara_uchiha = 1` | Arc 4, Arc 5, Arc 7, Arc 8 | Redemption/exile timeline; prevents Izanagi fake-death & alters Masked Man lineage. |
| Arc 3 (`ARC-SAN-04`) | `world.ame_orphans_fond = true` | Arc 8 (`ARC-TM7-08`) | Unlocks peaceful Rain-orphan memory check against Nagato/Pain. |
| Arc 3 (`ARC-SAN-05`) | `S.saved.char_dan_kato` | Arc 3 (`07`, `10`), Arc 8 | Tsunade avoids hemophobia and stays in Konoha as Chief Medic. |
| Arc 3 (`ARC-SAN-08`) | `world.oro_stayed_konoha = true` | Arc 3 (`09`, `10`), Arc 8 (`ARC-TM7-03`) | Reforms Orochimaru under Hiruzen/Jiraiya oversight; averts Three-Way Deadlock. |
| Arc 4 (`ARC-MNK-09`) | `S.saved.char_minato_namikaze = 62` & `char_kushina_uzumaki = 62` | Arc 6, Arc 7, Arc 8 (`ARC-TM7-01`, `09`) | Living Fourth Hokage vetoes Uchiha relocation; Naruto grows up loved. |
| Arc 5 (`ARC-KOR-04`) | `S.saved.char_obito_uchiha = 59` | Arc 4 (`07`–`08`), Arc 5 (`06`–`10`), Arc 7 (`03`) | Obito survives Kannabi Bridge; replaces Masked Man identity with Zetsu/Madara cultist. |
| Arc 5 (`ARC-KOR-06`) | `S.saved.char_rin_nohara = 60` | Arc 5 (`07`–`10`) | Rin survives Isobu plot; spares Kakashi suicidal ANBU trauma. |
| Arc 6 (`ARC-SHS-03`) | `arc.shisui.root_ambush_first_kill = true` & `mid_quest_sharingan = true` | Arc 6 (`04`–`10`), Arc 7 (`01`–`04`) | Locks Sworn-Brother bond, Root vendetta, and Shisui's protective mentorship callbacks. |
| Arc 6 (`ARC-SHS-08`) | `S.saved.char_shisui_uchiha = 67` (or `arc.shisui.eye_given_to`) | Arc 6 (`09`–`10`), Arc 7 (`04`, `08`, `10`) | Unlocks *A Place to Return To* & Save-the-Clan route, OR enforces once-only eye gift rules. |
| Arc 7 (`ARC-ITA-04`) | `world.uchiha_saved = true` | Arc 7 (`05`–`10`), Arc 8 (`01`, `05`–`06`) | Prevents Uchiha Massacre; Itachi stays in Konoha; Sasuke never defects to Orochimaru. |
| Arc 7 (`ARC-ITA-09`) | `S.saved.char_itachi_uchiha = 77` | Arc 7 (`10`), Arc 8 (`ARC-TM7-09`) | Itachi survives via early medical cure & truth reveal; Sasuke returns to Konoha early. |
| Arc 8 (`ARC-TM7-02`) | `S.saved.char_haku = 73` & `char_zabuza_momochi = 73` | Arc 8 (`ARC-TM7-09`) | Haku & Zabuza return as living allies in the Fourth Great Ninja War. |

### 3.2 Blueprint Completeness Verification Summary

| Component | Target | Authored | Status |
|---|---|---|---|
| Flagship Character Arcs | 8 | **8** (Tobirama, Hashirama & Madara, Sannin, Minato & Kushina, Kakashi/Obito/Rin, Shisui, Itachi, Team 7) | Complete |
| Connected Sub-Quests | 80 (10/arc) | **80** (`ARC-TOB-01..10` through `ARC-TM7-01..10`) | Complete |
| Consequential Decisions per Sub-Quest | 5+ | **5 per quest = 400+ decisions** (plus live mid-quest branches) | Complete |
| Portrait Manifest Coverage | All named leads | **24 `portraits/<id>.png` files** mapped to Shindai `char_*` IDs | Complete |
| Flagship Shisui Root Ambush Awakening | Required exact prose & live branch | **`ARC-SHS-03` + `AWK-01`** (*"thousands of small animals crawling behind your eyes"*) | Complete |
| Dynamic Mid-Quest Awakenings | 15+ | **18** (`AWK-01` through `AWK-18`) with eligibility, sensory prose, live branches, witnesses & duplicate guards | Complete |
| Follow-Up Consequence Vectors | Success / Death / Capture / Mercy / Failure | **All 5 vectors specified on all 80 sub-quests** | Complete |
