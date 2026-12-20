# Shindai — Pinnacle Technique Trial Quests

> Tiku: *"For your crazy techniques, … the peak of the peak techniques, they should maybe be your own quest."*

This document turns every **peak-of-the-peak** technique in Shindai (S-rank kinjutsu, space-time, bloodline apex, mode apex, legendary weapon/puppet apex) into its own dedicated **Pinnacle Technique Trial Quest (PTQ)**. It plugs into [QUEST-ENGINE-SPEC.md](QUEST-ENGINE-SPEC.md) (`S.quests`, `S.qCredits`, once-only `claimed` ledger), [PORTRAITS-AND-UI.md](PORTRAITS-AND-UI.md) (every portrait below is from the existing manifest), [WORLD-MAP-AND-LANDMARKS.md](WORLD-MAP-AND-LANDMARKS.md) (`WR` region IDs from `src/worldmap.js`) and [CHARACTER-ARCS-AND-AWAKENINGS.md](CHARACTER-ARCS-AND-AWAKENINGS.md).

**Count: 33 Pinnacle Technique Trial Quests (`PTQ-01` … `PTQ-33`) in 5 categories.**

---

## 1. Design Philosophy & Skill-Tree Integration

### 1.1 What stays a normal unlock vs. what needs a Trial
| Stays a normal skill-tree / Library / teacher unlock | Requires a Pinnacle Trial Quest |
|---|---|
| All D/C/B-rank techniques and most A-rank techniques in `TR`/`OPEN_NODES` (`src/trees.js`, `src/libplus.js`, `src/newkg.js`) | The **final/apex S-rank node** of a tree that is canonically a life-defining, forbidden, or legendary technique |
| Tree "stepping stones" (e.g. `tq_sg_ftg_mark`, `st_uchiha_susanoo_ribcage`, `st_uzu_chain_manifest`, `Dust Mote`, `Eight Gates: Gate of Opening`) | The apex itself (e.g. `tq_sg_ftg_slash`, `st_uchiha_susanoo_perfect`, `tq_uzumaki_chakra_chains`, `tq_dust_primitive`) |
| Bloodline awakenings via `awaken()` (`src/game.js`) and mid-quest awakenings (`AWK-01..18`) | Weaponising the awakened power at its peak (Kamui, Kotoamatsukami, Izanagi, Tenseigan Mode…) |
| Modes that already have story unlocks stay story-gated (`src/modes.js` `nodeBlock`: "Train Sage Mode on a sacred mountain") | Those story gates **become** the PTQ — the PTQ is the canonical "sacred mountain" event |

**Rule of thumb:** if canon treats a technique as a once-in-a-generation feat, it is a PTQ. Everything leading up to it remains grindable.

### 1.2 Skill-tree lock UI
- PTQ-gated nodes render in the tree with a **🔒 + scroll icon**. `nodeBlock(n)` returns `'Pinnacle Trial: <PTQ title>'` while `S.quests.ptq[id].state !== 'passed'`.
- **Gold scroll** (`#f0c040`, same marker as `src/worldmap.js`): all hard prerequisites met → tapping the node opens the Quest Journal straight on that PTQ (`qOpenJournal(ptqId)`).
- **Gray scroll** (`#7b8599`): prerequisites missing → tooltip lists each missing prerequisite with actionable copy ("Reach Jōnin", "Master Flying Thunder God Mark to Tier 2", "Bond 70 with Minato").
- Quest Board card uses the portrait listed per PTQ (`portraits/<id>.png`, fallback chain from PORTRAITS-AND-UI §resolver), plus a red **PINNACLE** ribbon.

### 1.3 Trial Quest Rules
1. **Strict prerequisites** — every PTQ checks: rank, level, predecessor-node mastery tier, bloodline/clan (`hasKG`, clan id) **or** an explicit exception path (mentor bond, stolen scroll via PTQ-04, transplanted eye/cells, sword inheritance), and era availability (`curYear()` + timeline id normalised by `qTimelineId()`).
2. **Real stakes, never a free click** — each PTQ has at least one live danger beat with backlash: HP loss, `injuries`, chakra exhaustion (no fights for a season), lifespan cost, eye strain/blindness, forbidden-jutsu bounty (`src/bingo.js`), village/clan standing hits, or mentor bond loss.
3. **Never soft-locking** — every failure sets `S.quests.ptq[id].cooldownUntil = curYear() + N` (N = 1–2) and the quest returns to the Journal as *Retry available in KY X*. Capture/exposure branches spawn a recovery job instead of ending the line. Permanent costs (an Izanami eye, the Reaper's life) only apply to the **technique's canon use**, never to failing the trial.
4. **Once-only permanent unlock** — completion writes `S.quests.claimed['PTQ-xx:completion']` *before* granting (engine §2 guard), then `S.lib[techId]=1`, `S.learned[nodeId]=1`.
5. **Tier 1 start** — the unlocked technique starts at **Tier 1 (Initiate)** of Shindai's three-tier mastery (Initiate → Adept → Master). Bonus objectives may start one *sub*-technique of the same tree at Tier 2, never the apex itself.
6. **Quest Credits** — PTQs are S-rank finales: **70–100 QC first clear + up to 20 bonus QC** (engine §5.1 "Canon / Era Climax" band), claimed once per life.

### 1.4 Save-state addition
```js
S.quests.ptq = {            // added under schemaVersion 1, defaulted by qMigrate()
  'PTQ-01': { state: 'locked'|'available'|'active'|'cooldown'|'passed', beat: 0, tries: 0,
              cooldownUntil: null, path: 'mentor'|'scroll'|'bloodline'|'transplant', choices: {} }
};
```

---

## 2. Catalog Overview
| ID | Title | Technique | Category |
|---|---|---|---|
| `PTQ-01` | The Thunder God's Formula | ⚡ Flying Thunder God tree core (Flying Thunder God Slash / Space-Time Barrier) | A. Kinjutsu & Space-Time |
| `PTQ-02` | Coffins of the Impure World | Summoning: Impure World Reincarnation (Edo Tensei) | A. Kinjutsu & Space-Time |
| `PTQ-03` | The Reaper's Price | Reaper Death Seal / Reaper's Pact | A. Kinjutsu & Space-Time |
| `PTQ-04` | The Scroll of Seals | Forbidden Scroll access (unlocks the stolen-scroll alternative prerequisite for PTQ-01/02/05/06) + Multi Shadow Clone apex | A. Kinjutsu & Space-Time |
| `PTQ-05` | Coils of Mutual Ruin | Hidden Shadow Snake Hands apex (Twin Snakes Mutual Death derivative) | A. Kinjutsu & Space-Time |
| `PTQ-06` | Armour of the Gods | Perfect Susanoo | B. Dōjutsu & Clan Apex |
| `PTQ-07` | Sword of Totsuka, Mirror of Yata | Susanoo Spirit Weapons: Totsuka Blade & Yata Mirror | B. Dōjutsu & Clan Apex |
| `PTQ-08` | The Other Dimension | Kamui: Long-Range & Short-Range | B. Dōjutsu & Clan Apex |
| `PTQ-09` | The God of Separation | Kotoamatsukami: Subtle & Command | B. Dōjutsu & Clan Apex |
| `PTQ-10` | Seventy-Two Hours of Moonlight | Tsukuyomi & Amaterasu apex: Unfading Amaterasu / Eternal Tsukuyomi | B. Dōjutsu & Clan Apex |
| `PTQ-11` | Reality and Illusion | Izanagi & Izanami | B. Dōjutsu & Clan Apex |
| `PTQ-12` | The Wood God's Thousand Hands | Sage Art: True Several Thousand Hands (+ Wood Dragon) | B. Dōjutsu & Clan Apex |
| `PTQ-13` | Chains of the Whirlpool | Adamantine Sealing Chains / Adamantine Fortress | B. Dōjutsu & Clan Apex |
| `PTQ-14` | Detachment of the Primitive World | Dust Release apex | B. Dōjutsu & Clan Apex |
| `PTQ-15` | The Reincarnated Eye | Tenseigan Mode | B. Dōjutsu & Clan Apex |
| `PTQ-16` | Sixty-Four Palms Beyond | Eight Trigrams Sixty-Four Palms & All-Seeing Rotation peak | B. Dōjutsu & Clan Apex |
| `PTQ-17` | The Last Dance of the Kaguya | Dance of the Clematis & Forest of Bone and Root | B. Dōjutsu & Clan Apex |
| `PTQ-18` | The Hundred Healings Seal | Hundred Healings Seal (Byakugō) & Creation Rebirth | C. Sage & Mode Apex |
| `PTQ-19` | The Frog-Song of Mount Myōboku | Sage Mode (Toad) | C. Sage & Mode Apex |
| `PTQ-20` | The White Snake of Ryūchi Cave | Sage Mode (Snake) | C. Sage & Mode Apex |
| `PTQ-21` | Night of the Red Steam | Eight Gates: Gate of Death (Night Guy) | C. Sage & Mode Apex |
| `PTQ-22` | Hand in Hand with the Beast | Tailed Beast Mode (full control) | C. Sage & Mode Apex |
| `PTQ-23` | The Black-and-White Sphere | Tailed Beast Bomb (Bijūdama) | C. Sage & Mode Apex |
| `PTQ-24` | The Wind-Shuriken Paradox | Wind Style: Rasenshuriken (+ Sage Art Rasenshuriken follow-up) | D. Elemental & Ninjutsu Apex |
| `PTQ-25` | Heaven's Lightning Beast | Lightning Style: Kirin | D. Elemental & Ninjutsu Apex |
| `PTQ-26` | Ash of the Majestic Destroyer | Fire Style: Majestic Destroyer Flame | D. Elemental & Ninjutsu Apex |
| `PTQ-27` | The Tailed Beast Without a Tail | Water Style: Great Shark / Water Shark Bomb apex | D. Elemental & Ninjutsu Apex |
| `PTQ-28` | The Lightning Armour of A | Lightning Chakra Mode | D. Elemental & Ninjutsu Apex |
| `PTQ-29` | The Sword That Eats Chakra | Samehada (bond & fusion) | E. Seven Swordsmen, Weapon & Puppet Apex |
| `PTQ-30` | The Executioner's Blade | Kubikiribōchō mastery | E. Seven Swordsmen, Weapon & Puppet Apex |
| `PTQ-31` | The Twin-Hilted Twin Sword | Hiramekarei mastery | E. Seven Swordsmen, Weapon & Puppet Apex |
| `PTQ-32` | Performance of a Hundred Puppets | Red Secret Technique: Performance of a Hundred Puppets | E. Seven Swordsmen, Weapon & Puppet Apex |
| `PTQ-33` | Art Is an Explosion | C0: Ultimate Art (with C4 Karura) | E. Seven Swordsmen, Weapon & Puppet Apex |

---

## 3. Pinnacle Technique Trial Quests

## A. Kinjutsu & Space-Time

### PTQ-01 · The Thunder God's Formula

| Field | Spec |
|---|---|
| **Target Technique** | ⚡ Flying Thunder God tree core (Flying Thunder God Slash / Space-Time Barrier) |
| **Shindai node / tech IDs** | `SG` tree `ftg` (`src/teach.js`): `sg_ftg_core` → `tq_sg_ftg_slash`, `tq_sg_ftg_barrier`; Namikaze apex `st_namikaze_ftg`, `tq_namikaze_yellow_flash` |
| **Portrait** | `portraits/tobirama-kage.png` (found/ww1) · `portraits/minato.png` (war3+) |
| **Era Window** | `found`, `ww1`, `war3`, `mass`, `naruto` (Tobirama KY 0–30; Minato KY 50–62; scroll-only path after KY 62) |
| **Landmark / `WR` region** | `konoha` (Hokage archive) → `fire_w` (marked-kunai relay range) |

**Hard Prerequisites**
- Rank Jōnin, level 45+
- `tq_sg_ftg_mark` learned and at mastery Tier 2 (Flying Thunder God Mark)
- Bond ≥ 70 with `char_tobirama_senju` or `char_minato_namikaze` **or** the stolen-scroll path: possession of `item_ftg_scroll_fragment` from the Forbidden Scroll vault (see PTQ-04)
- Ninjutsu ≥ 70, Speed ≥ 65; no active `injury` with severity ≥ 2

**Trial Beats & Decisions**
1. **Preparation — The 300 Marks.** Ink 300 marks across the relay range in one season (3 training actions). Choose: *Precise* (no risk, uses 2 actions) or *Rushed* (1 action, 25% chance one mark misfires in Beat 3).
2. **Mentor or Scroll.** Tobirama/Minato tests you in a spar holding back (`teach.js` trial). Stolen path: decode the fragment alone — Intelligence check 60, failure costs 40 chakra and 1 year of `S.quests.ptq['PTQ-01'].cooldown`.
3. **Live Backlash Test — The Drifting Body.** First live jump across 2 km. Fail chakra control (≥ 60) → you materialize mid-air: −25% HP, `injury:'broken_leg'` (2 years).
4. **Political Choice.** The Hokage asks whether to register the formula with the village (−0 standing, technique flagged `village_registered`) or keep it a clan secret (+10 clan standing, −8 Hokage trust, ANBU tail for 1 year).
5. **Crucible — Ambush at the Relay.** Kumo hunter-nin strike while the marks are live (S-rank fight, foe: Kinkaku & Ginkaku era-swap to `third-raikage` squad in `war3`). Win by teleporting to 3 marks in 3 turns.
6. **Seal of Mastery.** Write the formula from memory on your own kunai — permanent `S.lib.tq_sg_ftg_slash = 1`.

**Failure / Backlash**
- Beat 3 failure: injury + chakra exhaustion (no fights for 1 season), retry after 1 year.
- Crucible loss: captured relay kunai stolen; spawns rescue side-job `JOB-RECOVER-KUNAI` (never soft-locks, retry after recovery).
- Stolen-scroll path discovered: Konoha standing −15, bounty tier B, Tobirama/Minato bond −20 (recoverable via `ARC-MNK` apology beat).

**Success Unlock & Rewards**
- Unlocks `sg_ftg_core`, `tq_sg_ftg_slash`, `tq_sg_ftg_barrier` permanently at **Tier 1**
- **100 QC** + 20 bonus QC (no misfires)
- Title *Thunder God's Heir*; Minato/Tobirama reaction scene; Kumo Bingo Book entry (`src/bingo.js`) rank A

---

### PTQ-02 · Coffins of the Impure World

| Field | Spec |
|---|---|
| **Target Technique** | Summoning: Impure World Reincarnation (Edo Tensei) |
| **Shindai node / tech IDs** | `tq_sg_edo` (+ `tq_sg_edo_coffins`, `tq_sg_edo_talisman`, Senju variant `tq_senju_edo_tensei`) |
| **Portrait** | `portraits/tobirama-kage.png` (inventor path) · `portraits/orochimaru-rogue.png` · `portraits/kabuto.png` |
| **Era Window** | `found`/`ww1` (Tobirama invents) · `war3`–`naruto` (Orochimaru/Kabuto lineage) |
| **Landmark / `WR` region** | `oto` (hidden lab) or `konoha` (Forbidden archive, banner `portraits/banners/root-vault.png`) |

**Hard Prerequisites**
- Level 60+, Jōnin or rogue-nin
- `tq_sg_edo_talisman` (Control Talisman) at Tier 2
- Mentor: Tobirama (bond ≥ 80, `found`/`ww1`) **or** Orochimaru/Kabuto (bond ≥ 60, accepts `S.flags.orochimaru_pact`) **or** forbidden-scroll path (PTQ-04 complete)
- Fūinjutsu ≥ 75

**Trial Beats & Decisions**
1. **Acquire the Rite.** Copy Tobirama's notes or barter with Orochimaru (price: one Kekkei Genkai sample, `S.lost_sample`).
2. **The DNA Question.** Choose a body to recall: a fallen friend (relationship ≥ 60) for grief scene, or an enemy for a war asset. Friend choice: −10 happiness permanently remembered by `src/clanmemory.js`.
3. **The Living Sacrifice.** Edo needs a living vessel. Choices: captured bandit (−10 morality), volunteer prisoner, or **refuse** → quest pivots to *Tobirama's Hollow Proxy* path (extra Fūinjutsu check 85, no morality hit).
4. **Backlash — The Talisman Slips.** The reincarnated soul fights back: genjutsu resist 65 or lose control for 2 turns.
5. **Moral/Political.** Report the jutsu to the Hokage (gains `edo_banned` flag, legal use only in war) or keep it (Bingo Book S-rank, Konoha standing −20 if exposed later).
6. **Crucible.** Command a reincarnated shinobi in a live S-rank fight and then *release* the soul cleanly (Release Seal check).

**Failure / Backlash**
- Control lost: reincarnated body attacks you (−40% HP), retry cooldown 2 years.
- Using a friend's DNA and failing: permanent memory `S.saved.ptq_edo_scar`, family bond −15.
- Exposure: Forbidden-jutsu bounty B → A; Hokage trust −20 (fixable by surrendering the scroll, which re-locks the jutsu).

**Success Unlock & Rewards**
- Permanent unlock of `tq_sg_edo` at **Tier 1** (Coffins/Talisman bump to Tier 3)
- **100 QC**
- Title *Defiler of Graves* (rogue) or *Keeper of the Impure World* (registered); Kage summit rumour via `src/rumour.js`

---

### PTQ-03 · The Reaper's Price

| Field | Spec |
|---|---|
| **Target Technique** | Reaper Death Seal / Reaper's Pact |
| **Shindai node / tech IDs** | `tq_uzumaki_reaper_death_seal`, `tq_sarutobi_reaper_pact` (`SL_REAPER`, `src/seals.js`; lethal handling in `src/dmgrank.js`) |
| **Portrait** | `portraits/hiruzen-kage.png` · `portraits/minato.png` · `portraits/kushina.png` |
| **Era Window** | `ww1`–`naruto` (Uzumaki clan scroll exists all eras; Uzushio path pre-KY 40) |
| **Landmark / `WR` region** | `uzu` (Uzumaki mask shrine) or `konoha` (Uzumaki mask temple) |

**Hard Prerequisites**
- Level 55+, Fūinjutsu ≥ 80
- Uzumaki bloodline **or** Sarutobi clan **or** taught by Hiruzen/Minato (bond ≥ 75)
- Know `tq_uzumaki_chakra_chains` or any A-rank sealing technique at Tier 2

**Trial Beats & Decisions**
1. **Mask of the Shinigami.** Retrieve the Reaper mask from the Uzumaki shrine (stealth or ask the shrine keeper; theft → Uzumaki standing −15).
2. **Read the Contract.** The player learns the true price: casting it fully kills you (existing `dmgrank.js` behaviour stays). Choose to continue knowing this.
3. **Vision of the Belly.** A genjutsu trial inside the Reaper's stomach — witness Hiruzen/Minato's arms; resist 70 or lose 1 year of lifespan (`S.ageMod += 1`).
4. **Political Choice.** Tell the Hokage you carry the seal (you become the village's last-resort weapon, forced into `kyuubi-night`-style crises) or hide it.
5. **Crucible — The Partial Seal.** Use the *Reaper's Pact* variant on a target's arm only (non-lethal training form): costs your own arm's use for 1 season.
6. **Vow.** Swear what you'd die for — a person (bond flag) or the village; stored as `S.saved.ptq_reaper_vow` and used as story trigger when you cast it.

**Failure / Backlash**
- Genjutsu failure: lifespan −1 year, retry cooldown 1 year.
- Mask theft discovered: Uzumaki standing −15, shrine keeper refuses for 2 years.
- Never lethal during the trial itself — death only when you choose to cast in real combat.

**Success Unlock & Rewards**
- Unlock both seals at **Tier 1** (lethal cost unchanged)
- **90 QC**
- Title *Bearer of the Reaper's Contract*; Hokage reaction scene

---

### PTQ-04 · The Scroll of Seals

| Field | Spec |
|---|---|
| **Target Technique** | Forbidden Scroll access (unlocks the stolen-scroll alternative prerequisite for PTQ-01/02/05/06) + Multi Shadow Clone apex |
| **Shindai node / tech IDs** | `tq_senju_multi_shadow_clone`, `tq_sg_clone_explosion` (`SG` tree `clone`) |
| **Portrait** | `portraits/hiruzen-kage.png` · `portraits/iruka.png` |
| **Era Window** | `found`–`naruto` |
| **Landmark / `WR` region** | `konoha` (Hokage residence vault, banner `portraits/banners/root-vault.png` for Root branch) |

**Hard Prerequisites**
- Level 30+, Genin or above
- Either Hokage bond ≥ 80 (legal) **or** stealth ≥ 60 and a Root/rogue contact (illegal)

**Trial Beats & Decisions**
1. **Case the Vault.** Learn guard rotations (3 nights) or petition the Hokage.
2. **The Night of Theft / The Night of Trust.** Stealth run vs. honest request — different scenes, same scroll.
3. **Read in the Forest.** One night to copy one technique of choice before pursuers arrive.
4. **Confrontation.** A Chūnin (Iruka/Mizuki archetype) finds you: lie, fight, or return it.
5. **Crucible.** Survive the pursuit squad with Multi Shadow Clone.
6. **Verdict.** Hokage judgment: pardon, probation, or exile path.

**Failure / Backlash**
- Caught: probation 2 years (no missions above B), Konoha standing −10; retry not needed — legal path opens after probation.
- Exile verdict opens rogue-nin route instead of soft-lock.

**Success Unlock & Rewards**
- Unlocks Multi Shadow Clone at **Tier 1** and flag `S.quests.flags.forbiddenScroll = 'legal'|'stolen'`
- **70 QC**
- Title *Scroll-Reader*

---

### PTQ-05 · Coils of Mutual Ruin

| Field | Spec |
|---|---|
| **Target Technique** | Hidden Shadow Snake Hands apex (Twin Snakes Mutual Death derivative) |
| **Shindai node / tech IDs** | `tq_tc_snake_hands` (Ryūchi line in `src/teach.js`) |
| **Portrait** | `portraits/orochimaru-konoha.png` · `portraits/anko.png` |
| **Era Window** | `ww2`–`naruto` |
| **Landmark / `WR` region** | `fire_s` (Ryūchi cave approach) → `konoha` (Forest of Death, banner `portraits/banners/forest-of-death.png`) |

**Hard Prerequisites**
- Level 40+
- Snake summoning contract or Orochimaru/Anko bond ≥ 60
- Taijutsu ≥ 55, Ninjutsu ≥ 60

**Trial Beats & Decisions**
1. **Blood Contract.** Sign in blood; 30% chance the snake demands a tribute (ryō 800 or a live sacrifice; refuse = harder Beat 4).
2. **Venom Tolerance.** Drink Manda's venom draught: −20% HP, Stamina check 60.
3. **Shedding.** Molt training in the Forest of Death.
4. **Mutual Death Lesson.** Learn the forbidden suicide variant but choose to seal it away (morality +5) or keep it.
5. **Crucible.** Fight Anko/Orochimaru's snakes to a draw.
6. **Graduation.** Snakes acknowledge you.

**Failure / Backlash**
- Venom failure: poisoned 1 season, retry after 1 year.
- Keeping the suicide variant: Konoha suspicion +10.

**Success Unlock & Rewards**
- `tq_tc_snake_hands` **Tier 1**
- **70 QC**
- Title *Snake-Blooded*

## B. Dōjutsu & Clan Apex

### PTQ-06 · Armour of the Gods

| Field | Spec |
|---|---|
| **Target Technique** | Perfect Susanoo |
| **Shindai node / tech IDs** | `st_uchiha_susanoo_perfect` / `tq_uchiha_susanoo_perfect` (chain `st_uchiha_susanoo_ribcage` → `_skeletal` → `_armoured` → `_perfect`) |
| **Portrait** | `portraits/madara-valley.png` |
| **Era Window** | `ws`, `found`, `mass`, `naruto` |
| **Landmark / `WR` region** | `fire_n` (Final Valley, banner `portraits/banners/final-valley.png`) |

**Hard Prerequisites**
- `kg_eternal_mangekyo_sharingan` **or** Mangekyō + Hashirama cells
- `st_uchiha_susanoo_armoured` at Tier 3
- Level 70+, Chakra ≥ 90

**Trial Beats & Decisions**
1. **The Eye Cost.** Mangekyō strain ladder (`src/mkuniq.js` fallout: eye strain). Choose to push (non-EMS: 25% chance of 2-season blindness) or rest a season first.
2. **Madara's Lesson / Itachi's Warning.** Era-dependent mentor: Madara (`ws`/`found`) demands you prove hatred-born strength; Itachi (`mass`/`naruto`) warns of the cost. Choice sets `choices.mentor`.
3. **Layer by Layer.** Hold ribcage → skeletal → armoured, 2 turns each, against a live barrage; each failed layer costs −10% HP.
4. **Clan Choice.** Show the Perfect form to the Uchiha council (Uchiha +15, Konoha suspicion +10) or hide it (no change).
5. **Crucible at the Valley.** Hold Perfect Susanoo vs. a Wooden Susanoo (`tq_dym_verdant_s`) for 4 turns.
6. **Blade from the Sky.** Cleave a mountain peak; the Final Valley's shape changes on the World Map (`WORLD-MAP-AND-LANDMARKS.md` landmark state).

**Failure / Backlash**
- Blindness branch: 2 seasons, retry cooldown 2 years; no permanent eye loss from the trial.
- Exposure to Konoha: suspicion +15 (recoverable via Hokage audience quest).

**Success Unlock & Rewards**
- `st_uchiha_susanoo_perfect` permanent at **Tier 1** (Totsuka/Yata remain PTQ-07)
- **100 QC** (+20 bonus for no failed layers)
- Title *Avatar of the Valley*; Hashirama/Madara or Itachi reaction

---

### PTQ-07 · Sword of Totsuka, Mirror of Yata

| Field | Spec |
|---|---|
| **Target Technique** | Susanoo Spirit Weapons: Totsuka Blade & Yata Mirror |
| **Shindai node / tech IDs** | `st_tr_uchiha_susanoo_totsuka_blade` / `tq_tr_uchiha_susanoo_totsuka_blade`, `st_tr_uchiha_yata_mirror` |
| **Portrait** | `portraits/itachi-akatsuki.png` |
| **Era Window** | `mass`, `naruto` (KY 68+) |
| **Landmark / `WR` region** | `ame` (Akatsuki hideout, banner `portraits/banners/akatsuki-shrine.png`) |

**Hard Prerequisites**
- Mangekyō Sharingan with Susanoo; `st_uchiha_susanoo_skeletal` at Tier 2
- Level 65+, Genjutsu ≥ 70, Chakra ≥ 80
- Itachi bond ≥ 60 **or** read the Naka Shrine tablet at Mangekyō level (`src/story.js` tablet scene)

**Trial Beats & Decisions**
1. **The Tablet's Riddle.** At the Naka Shrine the tablet names a 'sealing sake gourd' and a 'mirror of all natures'. Choose to share the reading with the clan (+10 Uchiha standing, coup faction notices you) or keep it (no change).
2. **Hunt the Gourd.** Track the Totsuka gourd to a ruined Sage shrine in `rivers`: stealth 60 to avoid Akatsuki scouts, or fight a B-rank Akatsuki pair.
3. **Mirror Test — Live Backlash.** Let an S-rank elemental attack hit the half-formed Yata Mirror. Chakra control ≥ 70 or the mirror cracks: −30% HP and eye strain +2.
4. **The Soul in the Bottle.** Totsuka seals one cursed foe (Orochimaru remnant). Choose: seal forever (Orochimaru line ends, Kabuto hostile) or spare and bargain (Orochimaru owes you a favour, `S.saved.ptq_oro_debt`).
5. **Crucible — Brother's Test.** Itachi spars Susanoo vs. Susanoo for 4 turns; the blade must land once and the mirror must block once.
6. **Inheritance.** Itachi (or the tablet) names you the weapons' keeper; Kisame comments in passing if alive.

**Failure / Backlash**
- Mirror cracks: −30% HP, eye strain, retry cooldown 1 year.
- Losing the Crucible: Itachi withholds the blade; retry after 1 year with no extra penalty.
- Akatsuki sighting: Bingo Book entry rank B (removable via later Akatsuki arc).

**Success Unlock & Rewards**
- Totsuka Blade + Yata Mirror permanently unlocked at **Tier 1**
- **95 QC** (+15 bonus if both tests passed first try)
- Title *Bearer of the Spirit Weapons*; Itachi reaction letter; Uchiha elders' respect +10

---

### PTQ-08 · The Other Dimension

| Field | Spec |
|---|---|
| **Target Technique** | Kamui: Long-Range & Short-Range |
| **Shindai node / tech IDs** | `kamui_long`, `kamui_short` (`src/mkuniq.js`, set `obito`) |
| **Portrait** | `portraits/obito-masked.png` · `portraits/kakashi-jonin.png` |
| **Era Window** | `war3`, `mass`, `naruto` (KY 54+) |
| **Landmark / `WR` region** | `rivers` (Kannabi Bridge, banner `portraits/banners/kannabi-bridge.png`) |

**Hard Prerequisites**
- Mangekyō with Mangekyō set `obito` (assigned by `assignMangekyo`)
- Level 55+, Ninjutsu ≥ 70
- Survived Kannabi Bridge event (`ARC-KOR`) **or** Kakashi bond ≥ 60 for the Kakashi-eye path

**Trial Beats & Decisions**
1. **First Warp.** Your first Kamui accidentally swallows your own kunai pouch. Choose to chase it (enter Beat 2) or abandon it (lose the pouch's items, skip a bonus).
2. **Inside the Cube World.** Navigate the endless pillars for 3 turns; a sense check 55 finds the pouch and an old Uchiha goggle (Obito memory scene).
3. **Phase Drill — Live Backlash.** Let 5 attacks pass through you in a row; each failed check (Perception 65) costs 8% HP and eye strain +1.
4. **The Assassin's Offer.** Root asks you to warp-snipe a Kiri envoy. Accept (+15 Root favour, −20 Kiri relations, morality −10) or refuse (Root disapproval, no block).
5. **Crucible — The Masked Man.** Duel the Masked Man; you win by timing phase + warp counter in the same turn twice.
6. **Return to the Bridge.** Lay flowers at Kannabi; Kakashi reaction if alive.

**Failure / Backlash**
- Eye strain overload: 1 season blurred vision (−15% accuracy), retry 1 year.
- Crucible loss: the Masked Man marks you (`S.saved.ptq_masked_mark`), an extra ambush later; no lock.

**Success Unlock & Rewards**
- Both Kamui forms permanent at **Tier 1**
- **95 QC**
- Title *Walker Between Worlds*; Kiri Bingo Book entry if you took the contract

---

### PTQ-09 · The God of Separation

| Field | Spec |
|---|---|
| **Target Technique** | Kotoamatsukami: Subtle & Command |
| **Shindai node / tech IDs** | `koto_subtle`, `koto_command` (`src/mkuniq.js`, set `shisui`; 10-year cooldown, 1 year with Hashirama cells) |
| **Portrait** | `portraits/shisui-anbu.png` |
| **Era Window** | `mass` (KY 64–68), echo version `naruto` via Shisui's eye |
| **Landmark / `WR` region** | `konoha` (Naka River cliffs, banner `portraits/banners/naka-river.png`) |

**Hard Prerequisites**
- Mangekyō with set `shisui` **or** Shisui's transplanted eye (`ARC-SHS-10` branch)
- `ARC-SHS-06` complete or Shisui bond ≥ 80
- Level 60+, Genjutsu ≥ 80

**Trial Beats & Decisions**
1. **Shisui's Secret.** On the cliffs Shisui explains the 10-year price. Choose to promise never to use it for personal gain (`S.saved.ptq_koto_vow`) or stay silent.
2. **First Subtle Touch.** Plant a harmless thought in a willing ANBU volunteer; Genjutsu 70 or the volunteer notices (rumour risk via `src/rumour.js`).
3. **The Cooldown Lesson.** Simulated crisis: decide whether to 'spend' the illusion now on a minor riot or save it — the choice is remembered and judged in Beat 6.
4. **The Coup Choice.** Target Fugaku (halt the coup), Danzō (expose Root), or nobody (trust diplomacy). Each sets a world flag consumed by `06-uchiha-massacre.md` quests.
5. **Crucible — Root Ambush.** Danzō's agents try to take your eye: survive 5 turns; Body Flicker usage doubles dodge.
6. **The Crow's Gift.** Shisui (or his memory) asks you to protect the village 'from the shadows'.

**Failure / Backlash**
- Crucible loss: one eye stolen by Root → replacement path through Itachi quest line; technique stays locked until recovered (no permanent lock).
- Volunteer notices: Hyūga sensor scandal, Konoha standing −10, retry 1 year.

**Success Unlock & Rewards**
- Kotoamatsukami permanent at **Tier 1** (canon cooldown unchanged)
- **100 QC**
- Title *Heir of Shisui of the Body Flicker*; Itachi and Fugaku reaction scenes

---

### PTQ-10 · Seventy-Two Hours of Moonlight

| Field | Spec |
|---|---|
| **Target Technique** | Tsukuyomi & Amaterasu apex: Unfading Amaterasu / Eternal Tsukuyomi |
| **Shindai node / tech IDs** | `tsukuyomi`, `amaterasu` (`src/mkuniq.js`); apex `st_tr_uchiha_unfading_amaterasu`, `st_tr_uchiha_eternal_tsukuyomi` |
| **Portrait** | `portraits/itachi-anbu.png` |
| **Era Window** | `mass`, `naruto` |
| **Landmark / `WR` region** | `konoha` (Uchiha compound, banner `portraits/banners/uchiha-compound.png`) |

**Hard Prerequisites**
- Mangekyō with `tsukuyomi` or `amaterasu` set; base technique at Tier 3
- Level 60+, Genjutsu ≥ 75 (Tsukuyomi) or Ninjutsu ≥ 75 (Amaterasu)

**Trial Beats & Decisions**
1. **Black Flames in a Jar.** Light Amaterasu and contain it inside a sealing jar; failure scorches the training ground (−5 village standing, `ashen_pyre`).
2. **Seventy-Two Hours.** Hold a sparring partner in Tsukuyomi for 72 subjective hours without breaking — Genjutsu 75.
3. **Bleeding Eye — Live Backlash.** Eye strain spikes; choose to stop (retry next season) or push through (−20% HP, 20% chance temporary blindness 1 season).
4. **Interrogation Choice.** Use Tsukuyomi to break a captured Kumo spy (intel +, morality −10) or release him (Kumo relations +5).
5. **Crucible — Kisame & the Shark.** Fight Kisame; Amaterasu must burn Samehada's chakra-absorbing guard once.
6. **Unfading / Eternal.** Choose which apex your eye takes first (the other becomes available at Tier 2 mastery of the first).

**Failure / Backlash**
- Blindness branch is temporary (1 season); retry 1 year; never removes the base techniques.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Chosen apex permanent at **Tier 1**
- **95 QC**
- Title *Moon-Reader* or *Black Sun*

---

### PTQ-11 · Reality and Illusion

| Field | Spec |
|---|---|
| **Target Technique** | Izanagi & Izanami |
| **Shindai node / tech IDs** | Izanagi (`src/eyes.js` `izPay`, `S.ey.iz`, toggle '🌀 Izanagi'), `tq_izanami` |
| **Portrait** | `portraits/naori.png` · `portraits/danzo-root.png` |
| **Era Window** | `ws`, `found` (Naori teaches), `mass`, `naruto` (Danzō arm path) |
| **Landmark / `WR` region** | `konoha` (Naka Shrine, banner `portraits/banners/naka-shrine.png`) |

**Hard Prerequisites**
- Sharingan stage 2+ (both eyes) **or** Danzō's Sharingan arm path (Root rank)
- Uchiha bloodline **or** `S.ey.arm` transplant
- Level 50+, Genjutsu ≥ 70

**Trial Beats & Decisions**
1. **Naori's Teaching.** Learn why Izanami exists: to stop Izanagi's abuse. Choose to accept the burden (Naori bond +15).
2. **The Price Explained.** Each Izanagi/Izanami use blinds one Sharingan permanently (canon cost in `eyes.js`). Pick which eye you'd sacrifice first (`S.quests.ptq['PTQ-11'].choices.eye`).
3. **The Loop Rehearsal.** Memorise two identical moments — a Genjutsu 75 check; failure loops you for real: lose 1 season of training.
4. **Political Choice.** An Uchiha elder abuses Izanagi in a duel. Use Izanami on him (clan split −10, morality +10) or report to the clan head.
5. **Crucible — Fate Fight.** Survive a 'killing' blow once by rewriting it (simulated Izanagi; no eye cost in trial).
6. **Shrine Vow.**

**Failure / Backlash**
- Loop failure: −1 season, retry 2 years.
- Real eye loss only when used in live combat later, never from the trial.

**Success Unlock & Rewards**
- Izanagi toggle + `tq_izanami` permanent at **Tier 1**
- **90 QC**
- Title *Fate-Breaker*; Uchiha elders split reaction

---

### PTQ-12 · The Wood God's Thousand Hands

| Field | Spec |
|---|---|
| **Target Technique** | Sage Art: True Several Thousand Hands (+ Wood Dragon) |
| **Shindai node / tech IDs** | `tq_senju_true_thousand_hands`, `tq_senju_wood_dragon` (Senju tree, `src/senju.js`) |
| **Portrait** | `portraits/hashirama-kage.png` · `portraits/hashirama-ws.png` |
| **Era Window** | `ws`, `found` (Hashirama mentor); `mass`/`naruto` via Hashirama-cell path (Yamato) |
| **Landmark / `WR` region** | `fire_n` (Final Valley, banner `portraits/banners/final-valley.png`) |

**Hard Prerequisites**
- Wood Release (`kg_wood_release`) by Senju bloodline **or** Hashirama-cell transplant
- `st_senju_sage_mode` learned; `tq_senju_wood_dragon` Tier 2
- Level 75+, Chakra ≥ 95

**Trial Beats & Decisions**
1. **Taming the Dragon.** Wood Dragon must bind a rampaging Two-Tails proxy for 3 turns.
2. **Senju Sage Stillness.** Meditate on nature energy beside the waterfall; fail Stamina 70 → partial petrification (−50% stamina 1 season).
3. **Raising the Statue.** Build a 30 m wooden Buddha — chakra burn −60%; collapsing statue injures allies if failed.
4. **Madara's Question.** A rival Uchiha (Madara in `ws`/`found`, Obito echo later) offers peace with conditions — accept (+15 Uchiha relations) or reject.
5. **Crucible — Valley Duel.** Hold True Several Thousand Hands vs. a Susanoo-clad Nine-Tails illusion for 4 turns.
6. **Thousand Hands Bloom.** Hashirama declares you a 'shinobi of the new age'.

**Failure / Backlash**
- Petrification: 1 season penalty, retry 1 year.
- Statue collapse: allied injury event; Hashirama disapproval −10 (recoverable).

**Success Unlock & Rewards**
- True Several Thousand Hands permanent at **Tier 1**; Wood Dragon → Tier 3
- **100 QC**
- Title *God of Shinobi's Successor*

---

### PTQ-13 · Chains of the Whirlpool

| Field | Spec |
|---|---|
| **Target Technique** | Adamantine Sealing Chains / Adamantine Fortress |
| **Shindai node / tech IDs** | `tq_uzumaki_chakra_chains` (Adamantine Sealing Chains), `tq_uzu_chain_barrier` (Adamantine Fortress); chain line `st_uzu_chain_manifest` → `st_uzu_chain_bind` → `st_uzu_chain_guard` → `st_uzu_chain_barrier` |
| **Portrait** | `portraits/kushina.png` · `portraits/mito.png` |
| **Era Window** | `ws`–`war3` (Uzushio stands until its fall); `mass`/`naruto` via Kushina path |
| **Landmark / `WR` region** | `uzu` (banner `portraits/banners/uzushio-coast.png`) |

**Hard Prerequisites**
- Uzumaki bloodline (`kg_uzumaki_chakra` / `S.saved` Uzumaki flags)
- `st_uzu_chain_manifest` at Tier 2
- Level 45+, Fūinjutsu ≥ 65

**Trial Beats & Decisions**
1. **Whirlpool Heritage.** Mito/Kushina shows the clan spiral; choose to learn the Uzushio way (Uzushio +10) or Konoha's adaptation.
2. **Chain Manifestation.** Sustain chains 5 turns; chakra exhaustion if Chakra < 70.
3. **Bind a Beast — Live Backlash.** Hold a chained tailed beast proxy; failure → −35% HP and `injury:'chakra_burn'`.
4. **The Fall of Uzushio.** Warn the village (save refugees, Kiri/Kumo hostility) or retreat with the scrolls.
5. **Crucible — Nine-Tails Night.** Chain the Nine-Tails for 3 turns (banner `portraits/banners/kyuubi-night.png`).
6. **Seal of the Spiral.**

**Failure / Backlash**
- Chakra burn: 1 season, retry 1 year.
- Refugee path failure spawns rescue job, never a lock.

**Success Unlock & Rewards**
- Both permanent at **Tier 1**
- **90 QC**
- Title *Whirlpool Warden*

---

### PTQ-14 · Detachment of the Primitive World

| Field | Spec |
|---|---|
| **Target Technique** | Dust Release apex |
| **Shindai node / tech IDs** | `tq_dust_primitive` (Dust Release tree `dust_release` in `src/newkg.js`: Mote → Particle → Cube → Detachment → Primitive World) |
| **Portrait** | `portraits/onoki.png` · `portraits/mu.png` |
| **Era Window** | `found`–`naruto` (Mū to KY 40, Ōnoki after) |
| **Landmark / `WR` region** | `iwa` (banner `portraits/banners/iwa-gorge.png`) |

**Hard Prerequisites**
- `kg_dust_release` (Iwa Tsuchikage line) **or** direct apprenticeship to Mū/Ōnoki (bond ≥ 80)
- Detachment Ray + Particle Barrier at Tier 2
- Level 65+, Chakra control ≥ 80

**Trial Beats & Decisions**
1. **The Floating Cube.** Hold a stable cube 3 turns.
2. **Atomic Dismantle Drill.** Dissolve a boulder without touching the training pole beside it; failure erases the pole and your armour (−10% defence 1 season).
3. **Live Backlash — Inward Collapse.** Overcharged cube recoils: Chakra control 80 or −40% HP.
4. **The Tsuchikage's Order.** Ōnoki asks you to erase a Konoha outpost. Obey (Iwa +20, Konoha −30, war flag) or refuse (Iwa −10).
5. **Crucible — Third-Raikage-proof test.** Detach an S-rank opponent's ultimate attack.
6. **Peak.** Mū/Ōnoki grants the name *Particle Heir*.

**Failure / Backlash**
- Recoil injury, retry 1 year; Iwa disapproval recoverable.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- `tq_dust_primitive` permanent at **Tier 1**
- **95 QC**
- Title *Particle Heir*

---

### PTQ-15 · The Reincarnated Eye

| Field | Spec |
|---|---|
| **Target Technique** | Tenseigan Mode |
| **Shindai node / tech IDs** | `st_hyuga_tenseigan_mode` / `tq_hyuga_tenseigan_mode` (+ `tq_hyuga_tenseigan_orbs`, `tq_hyuga_tenseigan_gravity_pull`) |
| **Portrait** | `portraits/hiashi.png` |
| **Era Window** | `naruto` (KY 70+; Ōtsutsuki legacy) |
| **Landmark / `WR` region** | `konoha` (Hyūga compound) |

**Hard Prerequisites**
- `kg_tenseigan` (awakened from Byakugan via `src/newkg.js` path)
- `tq_hyuga_tenseigan_stirring` Tier 2
- Level 70+, Byakugan Tier 3

**Trial Beats & Decisions**
1. **Stirring of the Moon.** Byakugan turns blue; council of Hyūga elders debate. Choose Main House disclosure or secrecy.
2. **Truth-Seeking Orbs.** Shape 3 orbs without touching them.
3. **Gravity Pull — Live Backlash.** Mis-tuned gravity crushes your arm: −25% HP, injury 1 season.
4. **Branch House Choice.** Free a Branch member from the Caged Bird Seal using the orbs (Main House −20, Branch +30) or respect clan law.
5. **Crucible.** Hold Tenseigan Mode for 4 turns vs. a sensor squad.
6. **Moon Mark.**

**Failure / Backlash**
- Injury + retry 1 year; clan disapproval recoverable.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Tenseigan Mode **Tier 1**
- **95 QC**
- Title *Eye of the Moon*

---

### PTQ-16 · Sixty-Four Palms Beyond

| Field | Spec |
|---|---|
| **Target Technique** | Eight Trigrams Sixty-Four Palms & All-Seeing Rotation peak |
| **Shindai node / tech IDs** | Library `gentle_fist` 'Eight Trigrams Sixty-Four Palms' (`src/libplus.js`), `tq_dym_twin_s` All-Seeing Rotation, `tq_hyuga_thousand_palm` |
| **Portrait** | `portraits/neji.png` · `portraits/hiashi.png` |
| **Era Window** | `found`–`naruto` |
| **Landmark / `WR` region** | `konoha` (Hyūga dojo) |

**Hard Prerequisites**
- Byakugan Tier 2+
- Level 40+, Taijutsu ≥ 65
- Hyūga clan **or** Branch-house mentor Neji/Hiashi bond ≥ 70

**Trial Beats & Decisions**
1. **Counting the Palms.** Strike 64 tenketsu on a dummy in order; mis-count restart.
2. **Rotation Under Fire.** Spin through 60 kunai.
3. **Live Backlash.** Spin too long → vomiting, chakra exhaustion 1 season.
4. **Main vs Branch Choice.** Teach a Branch child secretly (Branch +15, Main −10) or not.
5. **Crucible.** Duel Hiashi.
6. **Thousand Palms.**

**Failure / Backlash**
- Exhaustion, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- `tq_hyuga_thousand_palm` & All-Seeing Rotation **Tier 1**
- **80 QC**
- Title *Gentle Fist Sovereign*

---

### PTQ-17 · The Last Dance of the Kaguya

| Field | Spec |
|---|---|
| **Target Technique** | Dance of the Clematis & Forest of Bone and Root |
| **Shindai node / tech IDs** | Library `bone` 'Dance of the Clematis: Flower', 'Dance of the Seedling Fern'; `tq_dym_ironwood_s` Forest of Bone and Root |
| **Portrait** | `portraits/kimimaro.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `water_s` (Kaguya isles) |

**Hard Prerequisites**
- Shikotsumyaku (`kg_shikotsumyaku`)
- Dance of the Larch Tier 2; Level 50+

**Trial Beats & Decisions**
1. **Kaguya Cage.** Escape the clan cage.
2. **Bone Pulse.**
3. **Live Backlash** — bone overgrowth illness flag (Kimimaro canon): −10 max HP until treated by a medic (Tsunade side job).
4. **Loyalty Choice.** Serve Orochimaru or not.
5. **Crucible.** Fern forest vs. Gaara's sand (banner `portraits/banners/suna-desert.png`).
6. **Last Dance.**

**Failure / Backlash**
- Illness flag curable; retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Clematis Flower + Seedling Fern **Tier 1**
- **85 QC**
- Title *Last of the Kaguya*

## C. Sage & Mode Apex

### PTQ-18 · The Hundred Healings Seal

| Field | Spec |
|---|---|
| **Target Technique** | Hundred Healings Seal (Byakugō) & Creation Rebirth |
| **Shindai node / tech IDs** | `tq_senju_creation_rebirth`; Byakugō Seal release (`src/teach.js` '💚 Hundred Healings'); Uzumaki heal line `st_uzu_heal_master` |
| **Portrait** | `portraits/tsunade-kage.png` · `portraits/mito.png` |
| **Era Window** | `ws`/`found` (Mito), `ww2`–`naruto` (Tsunade) |
| **Landmark / `WR` region** | `konoha` (field hospital, banner `portraits/banners/field-infirmary.png`) via reverse-summon to Shikkotsu Forest |

**Hard Prerequisites**
- Medical ninjutsu Tier 3 (`st_uzu_heal_deep` or equivalent medic node)
- Chakra control ≥ 85, Level 55+
- Tsunade/Mito bond ≥ 70 **or** Katsuyu slug contract

**Trial Beats & Decisions**
1. **Shikkotsu Forest.** Katsuyu tests you by healing 100 wounded slugs in one day.
2. **Storing the Chakra.** Bank chakra on your forehead for 3 in-game years (each year costs −10% max chakra while storing; choose to keep storing through a war).
3. **Hemophobia Night — Live Backlash.** A blood-soaked trauma ward; Willpower 65 or panic (cooldown 1 season).
4. **Triage Choice.** Save a Kage-candidate or 5 Genin — both outcomes remembered by families (`src/family.js`).
5. **Crucible — Release.** Release the seal mid-fight to survive a fatal blow.
6. **The Diamond.** The Byakugō mark appears.

**Failure / Backlash**
- Storage interrupted: restart the 3-year bank, no other loss.
- Panic: 1 season cooldown.

**Success Unlock & Rewards**
- Byakugō Seal + Creation Rebirth permanent at **Tier 1** (lifespan cost unchanged in combat)
- **100 QC**
- Title *Slug Princess' Successor*

---

### PTQ-19 · The Frog-Song of Mount Myōboku

| Field | Spec |
|---|---|
| **Target Technique** | Sage Mode (Toad) |
| **Shindai node / tech IDs** | `st_mode_sage` / `tq_mode_sage` (`src/modes.js` — replaces gate text 'Train Sage Mode on a sacred mountain'); follow-up `st_sage_rasenshuriken` |
| **Portrait** | `portraits/jiraiya-sage.png` · `portraits/naruto-sage.png` |
| **Era Window** | `ww2`–`naruto` |
| **Landmark / `WR` region** | `konoha` (reverse-summon to Mount Myōboku) |

**Hard Prerequisites**
- Toad summoning contract (`tq_tc_toad_summon`)
- Level 50+, Chakra ≥ 90 (or Uzumaki/jinchūriki reserves)
- Jiraiya/Fukasaku bond ≥ 60

**Trial Beats & Decisions**
1. **The Oil.** Drink toad oil (`tq_tc_toad_oil_flame` lore); Stamina 60 or vomit and lose a turn.
2. **Stillness.** Sit motionless while gathering nature energy; each failed check grows warts.
3. **Live Backlash — Turning to Stone.** Overdraw → Fukasaku's stick strike saves you, but −20% HP; second failure petrifies for 1 season.
4. **Prophecy Choice.** The Great Toad Sage speaks a prophecy; accept being the Child of Prophecy (story pressure +) or reject it.
5. **Crucible.** Fight in Sage Mode vs. a Pain-path illusion (`portraits/nagato.png` cameo).
6. **Frog Kata.**

**Failure / Backlash**
- Petrification 1 season; retry next season; never permanent.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Sage Mode permanent at **Tier 1**
- **95 QC**
- Title *Toad Sage*

---

### PTQ-20 · The White Snake of Ryūchi Cave

| Field | Spec |
|---|---|
| **Target Technique** | Sage Mode (Snake) |
| **Shindai node / tech IDs** | `st_mode_sage` / `tq_mode_sage` (snake path flag `S.modes.sage = 'snake'`) |
| **Portrait** | `portraits/orochimaru-rogue.png` · `portraits/kabuto.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `fire_s` (Ryūchi Cave approach) — 'Two tunnels breathe warm air' scene |

**Hard Prerequisites**
- Snake contract (PTQ-05 complete or Orochimaru/Kabuto bond ≥ 60)
- Level 55+, Ninjutsu ≥ 75
- Not already a Toad Sage (one Sage path per life unless Hashirama cells)

**Trial Beats & Decisions**
1. **Two Tunnels.** Choose the warm tunnel (correct) via Perception 60; wrong tunnel → snake bite poison.
2. **The White Snake's Scales.** Endure venom baths; −15% HP.
3. **Live Backlash — Serpent Rebellion.** Nature energy turns you snake-like; Willpower 70 or permanent cosmetic scales (kept, no stat loss).
4. **Allegiance Choice.** Owe Kabuto your loyalty or break free (Kabuto hostile).
5. **Crucible.** Survive the White Snake Sage's judgment.
6. **Cave's Blessing.**

**Failure / Backlash**
- Poison 1 season, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Sage Mode (snake) permanent at **Tier 1**
- **90 QC**
- Title *Snake Sage*

---

### PTQ-21 · Night of the Red Steam

| Field | Spec |
|---|---|
| **Target Technique** | Eight Gates: Gate of Death (Night Guy) |
| **Shindai node / tech IDs** | Library chain `tai_gate_opening` → `tai_gate_life` → `tai_morning_peacock` (Gate of View) → `tai_daytime_tiger` (Gate of Wonder) → apex Gate of Death (new node `tq_ptq_gate_death`, added by this quest) |
| **Portrait** | `portraits/might-guy.png` · `portraits/rock-lee.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `konoha` (training ground 3) |

**Hard Prerequisites**
- Daytime Tiger at Tier 3
- Level 70+, Taijutsu ≥ 95, Stamina ≥ 90
- Might Guy/Dai bond ≥ 80 (Dai's teaching)

**Trial Beats & Decisions**
1. **Dai's Legacy.** Learn of Might Dai's death against the Seven Swordsmen; choose to promise to only use it to protect (vow flag).
2. **Opening Every Gate.** Open Gates 1–7 in sequence; each gate costs −8% HP.
3. **Live Backlash — Red Steam.** Blood steam; Stamina 90 or collapse (bones broken, injury 2 seasons).
4. **Who to Protect.** A friend or the village — branches later Night Guy story.
5. **Crucible.** Evening Elephant vs. an S-rank boss (Madara illusion).
6. **The Eighth Gate stays sealed** — technique learned, use costs your life (or near-death with Six Paths heal).

**Failure / Backlash**
- Collapse: injury 2 seasons, retry 1 year; never fatal in the trial.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Gate of Death permanent at **Tier 1** (combat use still lethal / maims)
- **100 QC**
- Title *Sublime Green Beast*

---

### PTQ-22 · Hand in Hand with the Beast

| Field | Spec |
|---|---|
| **Target Technique** | Tailed Beast Mode (full control) |
| **Shindai node / tech IDs** | `st_mode_bijuu` / `tq_mode_bijuu` (bond tiers 0–39 / 40–79 / 80+ in `src/modes.js`, `S.jin`) |
| **Portrait** | `portraits/killer-b.png` · `portraits/naruto-sage.png` |
| **Era Window** | `ww1`–`naruto` (any jinchūriki era) |
| **Landmark / `WR` region** | `light_s` (Falls of Truth, Kumo) |

**Hard Prerequisites**
- Jinchūriki (`S.jin.b` set)
- Bond with beast ≥ 40 (Version 2) to start
- Level 55+

**Trial Beats & Decisions**
1. **Falls of Truth.** Defeat your dark self.
2. **Meet the Beast.** Dialogue; choose fear or friendship.
3. **Live Backlash — Rampage.** Version 1 cloak loss-of-control (20%) — allies may be hurt.
4. **Village Choice.** Reveal yourself publicly (fear → standing −10, later respect) or hide.
5. **Crucible.** Tug-of-war for the chakra; win raises bond to 80.
6. **Fist Bump.**

**Failure / Backlash**
- Rampage injures allies (standing −5) and retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- Full Tailed Beast Mode **Tier 1**, bond 80
- **100 QC**
- Title *Perfect Jinchūriki*

---

### PTQ-23 · The Black-and-White Sphere

| Field | Spec |
|---|---|
| **Target Technique** | Tailed Beast Bomb (Bijūdama) |
| **Shindai node / tech IDs** | `st_bijuu_bomb` / `tq_bijuu_bomb` (3000 power; requires `st_mode_bijuu`) |
| **Portrait** | `portraits/killer-b.png` |
| **Era Window** | `ww1`–`naruto` |
| **Landmark / `WR` region** | `light_s` (Turtle Island training range) |

**Hard Prerequisites**
- PTQ-22 complete
- Level 60+

**Trial Beats & Decisions**
1. **The Ratio.** Killer B teaches 8 parts black (positive) to 2 parts white (negative) chakra.
2. **Compression.** Shrink the sphere from house-sized to fist-sized over 3 turns (Chakra control 75).
3. **Live Backlash — Detonation in Hand.** Fail → it bursts: −50% HP, `injury:'burns'` 1 season.
4. **Target Choice.** Fire at an enemy war fleet (`warfront` win, enemy village −30 relations) or into the open sea (no gain, Kage praise for restraint).
5. **Crucible.** Swallow-and-fire counter vs. another Bijūdama.
6. **B's Rap.** Killer B composes a rap about you (title scene).

**Failure / Backlash**
- Self-detonation injury, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- **Tier 1**
- **90 QC**
- Title *Beast Bomber*

## D. Elemental & Ninjutsu Apex

### PTQ-24 · The Wind-Shuriken Paradox

| Field | Spec |
|---|---|
| **Target Technique** | Wind Style: Rasenshuriken (+ Sage Art Rasenshuriken follow-up) |
| **Shindai node / tech IDs** | `st_wind_rasenshuriken` / `tq_wind_rasenshuriken`; follow-ups `st_sage_rasenshuriken`, `st_lava_rasenshuriken` |
| **Portrait** | `portraits/naruto-sage.png` · `portraits/kakashi-jonin.png` |
| **Era Window** | `naruto` (KY 72+), Minato-era research path `war3` |
| **Landmark / `WR` region** | `fire_w` (waterfall training ground) |

**Hard Prerequisites**
- Rasengan Tier 3 (`src/rasengan.js`), Wind nature
- Level 55+, Chakra ≥ 85

**Trial Beats & Decisions**
1. **Unfinished Jutsu.** Minato's notes say wind could not be added.
2. **Leaf Cut.** Split a leaf with wind, then a waterfall.
3. **Shadow Clone Division.** 1,000 clones split the work (exhaustion).
4. **Live Backlash — Arm Cells.** Hand-thrown Rasenshuriken damages your arm: −20% HP and arm injury (Tsunade bans it until Sage Mode).
5. **Choice.** Obey the ban or break it.
6. **Crucible.** Kakuzu-style multi-heart foe.

**Failure / Backlash**
- Arm injury 2 seasons; retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- **Tier 1**
- **90 QC**
- Title *Wind's Edge*

---

### PTQ-25 · Heaven's Lightning Beast

| Field | Spec |
|---|---|
| **Target Technique** | Lightning Style: Kirin |
| **Shindai node / tech IDs** | Library `lightning_kirin` 'Lightning Release: Kirin' (S, `src/gallery.js` list) |
| **Portrait** | `portraits/sasuke-rogue.png` |
| **Era Window** | `naruto` (KY 74+), war-era variant `war3` via storm summoning |
| **Landmark / `WR` region** | `kumo` (banner `portraits/banners/kumo-peaks.png`) |

**Hard Prerequisites**
- Chidori/Raikiri Tier 3, Fire + Lightning nature
- Level 60+

**Trial Beats & Decisions**
1. **Seed the Storm.** Fire Release into the sky for 3 turns to build thunderheads (chakra −40%).
2. **The Wait.** Hold position under enemy pressure while the storm forms; Willpower 65 or you lose the cloud.
3. **Live Backlash — Ground Strike.** Natural lightning arcs through your own Chidori conduit: Chakra control 75 or −30% HP and `paralysed` 2 turns.
4. **Collateral Choice.** The target stands near a farming village: strike now (village damage, standing −15) or lure him away (extra fight, no penalty).
5. **Crucible — Ten Seconds.** Kirin must land on an S-rank foe within the storm's 10-second window.
6. **Thunderclap.** The storm breaks; Kumo or Konoha reaction scene.

**Failure / Backlash**
- Strike backlash: injury 1 season, retry 1 year.
- Village damage scars `S.saved.ptq_kirin_village` (repair job available).

**Success Unlock & Rewards**
- `lightning_kirin` **Tier 1**
- **85 QC**
- Title *Kirin Caller*

---

### PTQ-26 · Ash of the Majestic Destroyer

| Field | Spec |
|---|---|
| **Target Technique** | Fire Style: Majestic Destroyer Flame |
| **Shindai node / tech IDs** | `st_tr_uchiha_fire_release_majestic_destroyer_flame` / `st_lib_fire_majestic_destroyer_flame` |
| **Portrait** | `portraits/madara-ws.png` |
| **Era Window** | `ws`, `found`, `mass`, `naruto` |
| **Landmark / `WR` region** | `fire_n` (scorched plain near the Valley) |

**Hard Prerequisites**
- Great Fireball Tier 3, Fire nature
- Level 55+, Chakra ≥ 85

**Trial Beats & Decisions**
1. **Lungs of Fire.** Breath-control training at the Naka River for one season (Stamina 70).
2. **Wide Front.** Cover a 300 m front with Great Fireball variants without gaps.
3. **Live Backlash — Burnt Throat.** Over-fuel: −25% HP and voice loss (no genjutsu chants) 1 season.
4. **The Fields Choice.** The enemy camp sits by Senju rice fields: burn it (war win, civilian famine event) or force them out first.
5. **Crucible.** Out-burn a Water Dragon wall from a Senju water-user.
6. **Ash Oath.** Madara/Uchiha elder acknowledges you.

**Failure / Backlash**
- Burnt throat 1 season, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- **Tier 1**
- **85 QC**
- Title *Destroyer Flame*

---

### PTQ-27 · The Tailed Beast Without a Tail

| Field | Spec |
|---|---|
| **Target Technique** | Water Style: Great Shark / Water Shark Bomb apex |
| **Shindai node / tech IDs** | `st_hoshigaki_shark_bomb`, `st_tr_hozuki_water_release_water_shark_bomb`, Library `shark_arts` 'Great Shark Fusion' |
| **Portrait** | `portraits/kisame.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `kiri` (banner `portraits/banners/kiri-swords.png`) |

**Hard Prerequisites**
- Water nature, Level 55+
- Hoshigaki/Hōzuki clan or Kisame bond ≥ 50

**Trial Beats & Decisions**
1. **The Reef.** Swim the Kiri reef at night; Stamina 65 or near-drowning (−20% HP).
2. **Thousand Feeding Sharks.** Shape 1,000 sharks from one water body.
3. **Live Backlash — Chakra Drain.** Sharks feed on you when control slips: −30% chakra and HP.
4. **Kiri Loyalty Choice.** Report a Seven Swordsmen defector to the Mizukage (Kiri +15) or let him escape (Kisame bond +15).
5. **Crucible.** Water Prison Shark Dance vs. a Kumo squad.
6. **Shark Bomb Graduation.**

**Failure / Backlash**
- Near-drowning or drain, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- **Tier 1**
- **85 QC**
- Title *Shark of the Mist*

---

### PTQ-28 · The Lightning Armour of A

| Field | Spec |
|---|---|
| **Target Technique** | Lightning Chakra Mode |
| **Shindai node / tech IDs** | `st_mode_lightning` / `tq_mode_lightning` (`src/modes.js`, gate 'Lightning mastery 4') |
| **Portrait** | `portraits/a-fourth.png` · `portraits/third-raikage.png` |
| **Era Window** | `ww1`–`naruto` |
| **Landmark / `WR` region** | `kumo` |

**Hard Prerequisites**
- Lightning mastery 4
- Level 50+, Strength ≥ 75

**Trial Beats & Decisions**
1. **Raikage's Fist.** Break the Kumo training boulder with Lightning-coated fists.
2. **Armour Weave.** Coat full body for 3 turns.
3. **Live Backlash — Nerve Burn.** −20% HP, `stunned` 1 turn if Chakra control < 70.
4. **Diplomacy Choice.** A Hyūga kidnapping plot: expose it (Konoha +15, Kumo −15) or stay silent (Kumo +10).
5. **Crucible.** Out-speed the Raikage in a 3-turn race.
6. **Lightning Seal.**

**Failure / Backlash**
- Nerve burn 1 season, retry 1 year.
- Never soft-locks: retry reopens automatically after the cooldown; injuries heal via normal rest.

**Success Unlock & Rewards**
- **Tier 1**
- **85 QC**
- Title *Lightning Armour*

## E. Seven Swordsmen, Weapon & Puppet Apex

### PTQ-29 · The Sword That Eats Chakra

| Field | Spec |
|---|---|
| **Target Technique** | Samehada (bond & fusion) |
| **Shindai node / tech IDs** | Sword `Samehada` (`src/swords.js`, `S.sw`), fusion technique 'merge with Samehada into a shark-man' |
| **Portrait** | `portraits/kisame.png` · `portraits/killer-b.png` |
| **Era Window** | `ww2`–`naruto` |
| **Landmark / `WR` region** | `kiri` (banner `portraits/banners/kiri-swords.png`) |

**Hard Prerequisites**
- Seven Swordsmen inheritance (`S.sw.have`) or Samehada choosing you
- Level 55+, Chakra ≥ 90

**Trial Beats & Decisions**
1. **Feed It.** Offer chakra to Samehada for three nights; it accepts only if Chakra ≥ 90 (else it bites: −10% HP).
2. **Rejection Test.** Samehada's spikes flare when a stronger chakra is near (Killer B / Kisame); Willpower 70 or it abandons you for the scene.
3. **Live Backlash — Overfeeding.** It drains you to 10% chakra mid-spar; you must finish the fight with taijutsu.
4. **Betrayal Choice.** Kisame invites you to Akatsuki: go rogue (Bingo Book S, Kiri −40) or stay and report him (Kiri +20, Kisame hostile).
5. **Crucible.** Shark-man fusion vs. an Eight-Tails cloak sparring partner for 4 turns.
6. **Shark-Man.** Samehada purrs; permanent bond flag.

**Failure / Backlash**
- Rejection: retry 1 year; never lose the sword.
- Never soft-locks: the Quest Journal shows *Retry available in KY X* and the mentor/sword/scroll path stays open.

**Success Unlock & Rewards**
- Samehada fusion **Tier 1**
- **85 QC**
- Title *Samehada's Chosen*

---

### PTQ-30 · The Executioner's Blade

| Field | Spec |
|---|---|
| **Target Technique** | Kubikiribōchō mastery |
| **Shindai node / tech IDs** | Sword `Kubikiribōchō` (`src/swords.js`) |
| **Portrait** | `portraits/zabuza.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `kiri` (banner `portraits/banners/blood-mist.png`) |

**Hard Prerequisites**
- Sword in possession, Level 45+, Strength ≥ 70

**Trial Beats & Decisions**
1. **Blood Mist Graduation.** Kiri's kill-your-classmate exam: refuse (Kiri −10, Zabuza respects you) or comply (morality −20).
2. **Silent Killing.** Navigate the Hidden Mist and tap 8 vital points on dummies blind.
3. **Live Backlash — The Weight.** Swinging the blade untrained dislocates the shoulder: −20% HP, injury 1 season.
4. **Orphan Choice.** Take in an ice-release orphan (companion flag) or leave them.
5. **Crucible.** Duel on the Great Naruto Bridge; the blade must rebuild itself from spilled iron once.
6. **Iron Blood.** Blade bonded.

**Failure / Backlash**
- Injury 1 season, retry 1 year.
- Never soft-locks: the Quest Journal shows *Retry available in KY X* and the mentor/sword/scroll path stays open.

**Success Unlock & Rewards**
- **Tier 1**
- **80 QC**
- Title *Demon of the Hidden Mist*

---

### PTQ-31 · The Twin-Hilted Twin Sword

| Field | Spec |
|---|---|
| **Target Technique** | Hiramekarei mastery |
| **Shindai node / tech IDs** | Sword `Hiramekarei` (`src/swords.js`) |
| **Portrait** | `portraits/mei.png` |
| **Era Window** | `war3`–`naruto` |
| **Landmark / `WR` region** | `kiri` |

**Hard Prerequisites**
- Sword in possession, Level 50+, Chakra ≥ 80

**Trial Beats & Decisions**
1. **Storing Chakra.** Feed Hiramekarei for 1 season (−20% max chakra while charging).
2. **Shaping.** Form hammer, blade, and wall from stored chakra.
3. **Live Backlash — Overflow.** Stored chakra erupts: −25% HP if control < 75.
4. **Mizukage Choice.** Join the rebellion vs. Yagura's Blood Mist rule (Mei +20, Yagura hostile) or stay loyal.
5. **Crucible.** Hold the Mizukage's door vs. a rebel squad / loyalist squad (depends on choice).
6. **Release.** 1500-power full release on a fortress gate.

**Failure / Backlash**
- Retry 1 year.
- Never soft-locks: the Quest Journal shows *Retry available in KY X* and the mentor/sword/scroll path stays open.

**Success Unlock & Rewards**
- **Tier 1**
- **80 QC**
- Title *Mizukage's Guard*

---

### PTQ-32 · Performance of a Hundred Puppets

| Field | Spec |
|---|---|
| **Target Technique** | Red Secret Technique: Performance of a Hundred Puppets |
| **Shindai node / tech IDs** | Library `puppetry` 'Red Secret Technique: Performance of a Hundred Puppets' (`src/libplus.js`) |
| **Portrait** | `portraits/sasori.png` · `portraits/chiyo.png` |
| **Era Window** | `ww2`–`naruto` |
| **Landmark / `WR` region** | `suna` (banner `portraits/banners/suna-desert.png`) |

**Hard Prerequisites**
- Puppetry Tier 3, Level 60+
- Chiyo bond ≥ 70 **or** Sasori apprentice path

**Trial Beats & Decisions**
1. **Chiyo's Test.** Control 10 puppets in a sandstorm.
2. **Hundred Threads.** Raise to 100 threads over 3 seasons (each season −10% stamina).
3. **Live Backlash — Severed Threads.** Snapped threads cut your fingers: −15% HP and −20% ninjutsu 1 season.
4. **Human Puppet Choice.** Sasori offers the human-puppet secret: refuse (morality +15) or accept (Suna −30, rogue path).
5. **Crucible.** Hundred puppets vs. the Third Kazekage puppet's Iron Sand.
6. **Curtain Call.** Chiyo's (or Sasori's) final verdict.

**Failure / Backlash**
- Retry 1 year.
- Never soft-locks: the Quest Journal shows *Retry available in KY X* and the mentor/sword/scroll path stays open.

**Success Unlock & Rewards**
- **Tier 1**
- **90 QC**
- Title *Master of a Hundred Puppets*

---

### PTQ-33 · Art Is an Explosion

| Field | Spec |
|---|---|
| **Target Technique** | C0: Ultimate Art (with C4 Karura) |
| **Shindai node / tech IDs** | `c0` 'C0: Ultimate Art', 'C4 Karura' (Explosion Release tree, `src/newkg.js`) |
| **Portrait** | `portraits/deidara.png` |
| **Era Window** | `mass`, `naruto` |
| **Landmark / `WR` region** | `iwa` |

**Hard Prerequisites**
- Explosion Release, C4 Karura Tier 2, Level 60+

**Trial Beats & Decisions**
1. **Clay Mouths.** Accept the forbidden hand-mouth technique from Iwa's Explosion Corps.
2. **C4 Nanobombs.** Shape invisible bombs; one leaks into your own lungs if Chakra control < 75 (−15% HP).
3. **Live Backlash — Premature Blast.** −40% HP, injury 1 season.
4. **Art Choice.** Blow up an enemy bridge (Iwa +15, civilian casualties) or a dam in empty land.
5. **Crucible.** Destroy a Sharingan-user's genjutsu with C4 Karura.
6. **The Last Art.** Learn C0 knowing its use kills you (combat use unchanged).

**Failure / Backlash**
- Retry 1 year.
- Never soft-locks: the Quest Journal shows *Retry available in KY X* and the mentor/sword/scroll path stays open.

**Success Unlock & Rewards**
- **Tier 1**
- **90 QC**
- Title *Artist of the Final Explosion*


---

## 4. Engine Hooks (summary)
- **Data:** PTQs live in `src/quests-data-core.js` as `{ id:'PTQ-xx', kind:'pinnacle', rank:'S', onceOnly:true, techIds:[…], nodeIds:[…], portrait:'portraits/<id>.png', eras:[…], wr:'<WR id>', prereq:{…}, beats:[…], cooldownYears:1|2 }`.
- **Skill tree:** wrap `nodeBlock` / `nodeVisible` (same pattern as `src/modes.js`) so a PTQ-gated node returns `'Pinnacle Trial: <title>'` and shows the gold/gray scroll link.
- **Grant:** `qGrantOnce('PTQ-xx','completion', …)` → `S.lib[tech]=1`, `S.learned[node]=1`, mastery Tier 1, QC credit, title, `tlAdd('🏯 Pinnacle Trial passed: …')`.
- **Migration:** saves that already know a PTQ technique are marked `state:'passed'` with no QC paid (`claimed` entry `state:'released'`), so nobody loses a technique on update.
- **Smoke tests:** add suite `pinnacle` to `tools/smoke-quests.js`: locked node shows gray scroll; meeting prereqs flips gold; failure sets cooldown and does not lock; success grants once and re-import cannot double-pay.
