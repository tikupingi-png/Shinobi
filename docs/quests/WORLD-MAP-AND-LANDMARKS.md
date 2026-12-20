# Shindai World Map Landmarks, Travel & Repeatable Quest-Board Jobs Blueprint

> **Target Repo:** `tikupingi-png/Shinobi` (Shindai)  
> **Source of Truth Inspected:** `docs/quests.md`, `docs/QUESTS-RELEASE.md`, `src/worldmap.js`, `src/eras.js`, `src/sengoku.js`, `src/game.js`  
> **Scope:** Implementation-ready engineering specification for (1) Era-Evolving Landmarks, Hotspots & Travel across all 7 timelines and all 21 `WR` regions, and (2) 58 Repeatable, Era-Adaptive Quest-Board Jobs across all 6 rank tiers.

---

## 0. Canonical Codebase Constants & Timeline Reference

All IDs below match Shindai's live runtime structures verbatim so Dum's Quest Engine and Bum's integration patch can consume them without translation layers.

### 0.1 Exact 7 Timelines (`ERA_PICK` in `src/game.js` + `src/sengoku.js`)

| # | Timeline ID | Display Name | Birth Year (`by`) | Active Year Span (`curYear()`) | Era Notes |
|---:|---|---|---:|---|---|
| 1 | `warring` | Warring States era | `-30` (`WS_BY`) | `-30` to `-1` | No hidden villages; clan territories & Daimyō war contracts (`S.ws.on === 1`). |
| 2 | `found` | Founding of Konoha | `0` | `0` to `15` | Senju-Uchiha pact, First Five Kage Summit (Y7), Academy opens (Y11), Valley clash (Y1). |
| 3 | `ww1` | First Shinobi World War | `16` | `16` to `23` | Young villages clash over borders & tailed-beast balance; Tobirama's sacrifice. |
| 4 | `ww2` | Second Shinobi World War | `24` | `24` to `51` | Rain front, Sannin named by Hanzō, Uzushio falls (`uzFallen()`), Sakumo's era. |
| 5 | `war3` | Third Shinobi World War | `52` | `52` to `57` | Kannabi Bridge, Yellow Flash, early graduations, Bloody Mist intensifies. |
| 6 | `mass` | Uchiha Massacre | `58` | `58` to `61` | Post-WW3 tension, Minato as Fourth, Root vs. Uchiha, Kiri Bloodline purges. |
| 7 | `naruto` | Naruto era (default) | `62` | `62` to `85+` | Nine-Tails attack (Y62), Uchiha Massacre (Y70), Part I/Chūnin Exam (Y74), Shippuden/4th War (Y77–79), New Peace (Y80+). |

### 0.2 Exact Rank Tiers & Warring States Equivalents (`RANKS` / `RANK_IDX` / `WS_RANKS`)

| Tier Key | Standard `S.rank` | Display Title (`RANKS`) | Warring States Equivalent (`WS_RANKS`) | Yearly Actions (`S.actions`) |
|---|---|---|---|---:|
| `academy` | `child`, `student` | Child / Academy Student | Clan Child / Battlefield Initiate | 4 |
| `genin` | `genin` | Genin | Clan Warrior | 4 |
| `chunin` | `chunin`, `spjonin` | Chūnin / Special Jōnin | War Captain | 4 |
| `jonin` | `jonin` | Jōnin | Clan Heir | 4 |
| `anbu` | `anbu` (or Root flag) | ANBU / Root | Shadow Blade (Clan Black Ops) | 4 |
| `kage` | `kage` | Kage / Village Leader | Clan Head (`khIsHead()`) | 4 (+3 `S.world.ap`) |

---

# PILLAR 1: Era-Evolving Landmarks, Hotspots & Travel System

## 1.1 Exact `WR` Region Mapping Table (All 21 Regions from `src/worldmap.js`)

Every `WR` entry in `src/worldmap.js` uses a `400×250` painted map coordinate space (`[x, y]`), a terrain key in `WR_TER`, a default owner (`village_*` or `none`), and sub-provinces in `WR_PROV`.

| # | `wrRegionId` | Region Name | Land | Default Owner | Terrain (`WR_TER`) | Label `[x,y]` | Capital `WR_CAP` | Sub-Provinces (`WR_PROV`) | Adjacent `WR` Regions (`WR_ADJ`) | Base Hop Cost | Attached Landmarks |
|---:|---|---|---|---|---|---|---|---|---|---:|---|
| 1 | `earth_e` | Western Earth | Earth | `village_iwa` | `mountain` ⛰️ | `[28,50]` | — | Kannabi, Ishigami, Iwazaki, Tsuchiyama, Kōgen | `iwa`, `wind_e`, `suna` | 2 | `lm_earth_crags` |
| 2 | `iwa` | Iwagakure | Earth | `village_iwa` | `mountain` ⛰️ | `[92,30]` | `[96,52]` | Sekiryū, Ōmine, Kurogane, Kannabi, Ishigami | `earth_e`, `kusa`, `taki`, `suna` | 2 | `lm_iwa_citadel` |
| 3 | `kusa` | Kusagakure | Grass | `village_kusa` | `plains` 🌾 | `[106,95]` | `[106,98]` | Kusagakure | `iwa`, `taki`, `fire_n`, `fire_w`, `ame` | 1 | `lm_kannabi_bridge` |
| 4 | `ame` | Amegakure | Rain | `village_ame` | `rain` 🌧️ | `[103,118]` | `[103,122]` | Amegakure | `kusa`, `fire_w`, `rivers`, `suna` | 2 | `lm_ame_rain_front` |
| 5 | `taki` | Takigakure | Waterfall | `village_taki` | `forest` 🌲 | `[133,70]` | `[134,62]` | Takigakure | `iwa`, `kusa`, `fire_n`, `oto` | 1 | `lm_taki_shrine` |
| 6 | `wind_e` | Rōran Desert | Wind | `village_suna` | `desert` 🏜️ | `[25,180]` | — | Rōran, Sabaku, Kazamatsu, Suna-no-Hara, Hirugaō | `earth_e`, `suna` | 2 | `lm_demon_desert` |
| 7 | `suna` | Sunagakure | Wind | `village_suna` | `desert` 🏜️ | `[80,200]` | `[92,160]` | Shakunetsu, Tenbin Oasis, Kaze-no-Mon, Rōran, Sabaku | `wind_e`, `earth_e`, `iwa`, `ame`, `rivers` | 2 | `lm_suna_tower` |
| 8 | `rivers` | Land of Rivers | Rivers | `none` | `forest` 🌲 | `[128,180]` | — | Kawabe, Nagare, Hashi, Sawatari, Kawaguchi | `suna`, `ame`, `fire_w`, `fire_s` | 1 | `lm_rivers_crossing` |
| 9 | `oto` | Rice Fields (Oto) | Rice | `village_oto` | `plains` 🌾 | `[170,50]` | `[170,78]` | Inaho, Tanbo, Yuyake | `taki`, `fire_n`, `frost`, `hotspr` | 1 | `lm_oto_lab` |
| 10 | `fire_n` | Northern Fire | Fire | `village_konoha` | `forest` 🌲 | `[166,104]` | — | Hinokuni Plains, Tanzaku | `taki`, `kusa`, `fire_w`, `konoha`, `hotspr`, `oto` | 1 | `lm_final_valley`, `lm_tanzaku_quarters` |
| 11 | `fire_w` | Western Fire | Fire | `village_konoha` | `forest` 🌲 | `[146,136]` | — | Otafuku | `kusa`, `ame`, `rivers`, `fire_s`, `konoha`, `fire_n` | 1 | `lm_fire_temple` |
| 12 | `konoha` | Konohagakure | Fire | `village_konoha` | `forest` 🌲 | `[196,150]` | `[176,136]` | Shukuba, Kikyō Pass, Akagi, Hōzuki Woods, Nakano | `fire_n`, `fire_w`, `fire_s`, `hotspr`, `uzu` *(sea)* | 1 | `lm_naka_river`, `lm_senju_compound`, `lm_uchiha_compound`, `lm_uchiha_naka_shrine`, `lm_hyuga_compound`, `lm_hokage_tower`, `lm_konoha_clinic`, `lm_root_hq`, `lm_forest_of_death`, `lm_academy_memorial` |
| 13 | `fire_s` | Southern Fire | Fire | `village_konoha` | `plains` 🌾 | `[186,212]` | — | Ōkami Hills, Sōen, Minamo, Kurenai Vale | `rivers`, `fire_w`, `konoha`, `uzu` *(sea)* | 1 | `lm_fire_capital`, `lm_wave_bridge` |
| 14 | `frost` | Land of Frost | Frost | `none` | `snow` ❄️ | `[210,64]` | — | Land of Frost | `oto`, `hotspr`, `light_s` | 2 | `lm_iron_summit` |
| 15 | `hotspr` | Land of Hot Springs | Hot Springs | `none` | `plains` 🌾 | `[225,100]` | — | Yugakure, Onsen Valley | `oto`, `frost`, `fire_n`, `konoha`, `uzu` *(sea)* | 1 | `lm_yugakure_onsen` |
| 16 | `light_s` | Southern Lightning | Lightning | `village_kumo` | `forest` 🌲 | `[228,36]` | — | Raiun, Kaminari Gorge, Ikazuchi | `frost`, `kumo` | 1 | `lm_valley_clouds_turtle` |
| 17 | `kumo` | Kumogakure | Lightning | `village_kumo` | `mountain` ⛰️ | `[294,28]` | `[278,52]` | Unraikyō, Hakuun, Shiden, Inazuma, Raiun | `light_s`, `snow` *(sea)*, `kiri` *(sea)* | 2 | `lm_kumo_spire` |
| 18 | `snow` | Land of Snow | Snow | `village_yuki_country` | `snow` ❄️ | `[373,28]` | `[372,30]` | Yukimi, Shirayuki | `kumo` *(sea)*, `kiri` *(sea)* | 3 | `lm_snow_citadel` |
| 19 | `uzu` | Uzushiogakure | Whirlpool | `village_uzushio` (`none` if `uzFallen()`) | `sea` 🌊 | `[258,146]` | `[257,147]` | Uzushiogakure | `konoha` *(sea)*, `fire_s` *(sea)*, `hotspr` *(sea)*, `kiri` *(sea)* | 2 | `lm_uzushio_harbor` |
| 20 | `kiri` | Kirigakure | Water | `village_kiri` | `sea` 🌊 | `[328,140]` | `[312,152]` | Kirishima, Mizuumi | `uzu` *(sea)*, `water_s` *(sea)*, `kumo` *(sea)*, `snow` *(sea)* | 2 | `lm_kiri_academy` |
| 21 | `water_s` | Southern Water Isles | Water | `village_kiri` | `sea` 🌊 | `[344,202]` | — | Uminari | `kiri` *(sea)* | 2 | `lm_kiri_cove` |

---

## 1.2 Travel Energy Cost Preview System

Shindai grants `4` yearly actions (`S.actions`). To let players visit multiple local landmarks without burning their whole year while keeping cross-continent expeditions meaningful, **Travel Energy (`TE`)** operates as a **sub-action budget** (`1 Action = 4 TE`, so `16 TE/year` max, or `0 TE` for same-region landmarks). When a player taps any landmark pin on the map, a **Pre-Commit Travel Preview Card** slides up showing the exact `TE` cost (and whether it consumes `0`, `1`, or `2` `S.actions`), terrain/war hazards, and active discounts before they tap **Travel**.

### Exact Deterministic Formula

```js
const TERRAIN_TE = { plains: 0, forest: 1, rain: 1, mountain: 2, desert: 2, snow: 2, sea: 2 };

function calcTravelPreview(S, targetLandmark) {
  const fromId = S.loc?.wrRegionId || WT_CAPR[S.village] || 'konoha';
  const toId   = targetLandmark.wrRegionId;
  if (fromId === toId) {
    return { te: 0, actions: 0, hops: 0, hazard: 'none', breakdown: ['Same region (free local travel)'] };
  }
  const path = shortestWrPath(fromId, toId); // BFS over WR_ADJ
  const hops = Math.max(1, path.length - 1);
  const dest = WR.find(r => r[0] === toId);
  const terrainMod = TERRAIN_TE[dest[4]] || 1;

  // War-front / hostile territory surcharge
  const owner = S.world?.own?.[toId] || dest[3];
  const atWar = (S.world?.wars || []).some(w => w.a === owner || w.b === owner);
  const hostile = owner !== 'none' && owner !== S.village && (atWar || (S.world?.rel?.[owner] ?? 0) <= -30);
  const warMod = (S.ws?.on ? 1 : 0) + (hostile ? 2 : 0) + (atWar ? 1 : 0);

  // Era / seasonal hazard (e.g., Ame perpetual rain, Uzushio whirlpools post-fall, Warring States ambush roads)
  const eraMod = (toId === 'uzu' && uzFallen()) ? 2 : (toId === 'ame' ? 1 : 0);

  // Discounts (never below 1 TE for cross-region travel unless Flying Raijin marker placed)
  let discount = 0;
  if (S.learned?.tech_flying_raijin && S.flags?.['ftg_mark_' + targetLandmark.id]) {
    return { te: 0, actions: 0, hops, hazard: 'bypassed', breakdown: ['⚡ Flying Raijin Seal: Instant Travel (0 TE)'] };
  }
  if (S.learned?.tech_body_flicker || (S.stats?.speed || 0) >= 65) discount += 1;
  if (RANK_IDX[S.rank] >= RANK_IDX.jonin) discount += 1;
  if (S.flags?.['spy_net_' + toId]) discount += 1; // spy safe-house route

  const rawTE = Math.max(1, hops * 2 + terrainMod + warMod + eraMod - discount);
  const actions = rawTE <= 2 ? 0 : Math.min(2, Math.ceil((rawTE - 2) / 4));
  return {
    te: rawTE,
    actions,
    hops,
    hazard: hostile ? 'hostile_patrol' : (eraMod > 0 ? 'environmental' : 'safe'),
    breakdown: [
      `Distance (${hops} region${hops > 1 ? 's' : ''}): +${hops * 2} TE`,
      `Terrain (${dest[4]} ${WR_TER[dest[4]]}): +${terrainMod} TE`,
      ...(warMod ? [`War/Hostile Front: +${warMod} TE`] : []),
      ...(eraMod ? [`Era Hazard: +${eraMod} TE`] : []),
      ...(discount ? [`Speed/Rank/Spy Discount: -${discount} TE`] : [])
    ]
  };
}
```

### Travel Preview Card UI Rules
- **Same-region tap (`0 TE`):** Button reads `Walk to [Landmark] (Free)`.
- **Short cross-region (`1–2 TE`, `0 Actions`):** Button reads `Travel (2 TE · No Action spent)` — draws from the player's yearly travel stamina pool (`S.te`, refills to `8` each year).
- **Expedition (`3–6 TE`, `1 Action`):** Button reads `Expedition (5 TE · 1 Action)`, lists any hostile patrol risk %, and offers an optional `Take Squad` toggle if the player has an active unit.
- **Deep Infiltration (`7+ TE`, `2 Actions`):** Warns if the player lacks disguise/spy-network cover.

---

## 1.3 Gold-Scroll (Ready) vs. Gray-Scroll (Locked) Marker Rules

Every landmark pin renders a scroll badge on the world map and in the region drawer. Markers never hide why a quest is unavailable; gray scrolls always display **concrete, actionable prerequisite copy**.

### Visual & State Specification

| Marker State | Visual Spec | Predicate (`evalLandmarkMarker(lm, S)`) | Tap Behavior |
|---|---|---|---|
| **Gold Scroll (`ready`)** | Gold scroll icon `📜` (`#f2c14e`, 1.5px `#7a5200` border, subtle 2.4s pulse ring) | `>= 1` authored quest, character arc beat, or accepted board job at `lm.id` passes **all** era, rank, access, bond, and prerequisite checks, AND has not been completed in `S.quests.done`. | Opens Travel Preview Card with highlighted **Active Quest Banner**, exact TE cost, and primary `Travel & Begin` CTA. |
| **Silver / Blue Pin (`repeatable`)** | Blue-silver board pin `📌` (`#6fb4e3`) | No authored story quest ready, but `>= 1` repeatable Quest-Board job or free exploration trigger is available at `lm.id`. | Opens Travel Preview Card with available local activities/jobs. |
| **Gray Scroll (`locked`)** | Desaturated gray scroll `📜` (`#8a8f98`, 65% opacity) + small padlock glyph `🔒` | `>= 1` authored quest exists at `lm.id` for the current or adjacent era, **and** at least one gate fails (rank, year, access, bond, war-front, item, or cooldown). | Opens Landmark Inspector Card showing banner art (desaturated), era lore snippet, **exact actionable prerequisite checklist** (`✅` / `⬜`), and disabled `Travel` (if physically inaccessible) or `Visit Without Quest` button. |
| **Hidden (`none`)** | Not rendered on map | Landmark does not exist yet in the current era (e.g., `lm_root_hq` in `warring`, `lm_wave_bridge` before `naruto`) and has no ancestral precursor state. | N/A |

### Actionable Prerequisite Copy Templates (Every Lock Reason)

| Lock Code | Predicate Check | Actionable Copy Shown on Gray Scroll |
|---|---|---|
| `LOCK_RANK` | `RANK_IDX[S.rank] < RANK_IDX[req.rank]` | `🔒 Requires ${rankLabel(req.rank)} rank (currently ${rankTitle()}). Complete missions or pass your promotion exam.` |
| `LOCK_ERA_YEAR` | `curYear() < req.minYear` | `🔒 Available starting Year ${req.minYear} (current year: ${curYear()}). Advance ${req.minYear - curYear()} year(s).` |
| `LOCK_VILLAGE` | `S.village !== req.village && !hasAccessBypass(S, lm)` | `🔒 Controlled by ${vname(req.village)}. Raise relations to +40, build a Spy Network in ${wrName}, or infiltrate as a rogue.` |
| `LOCK_CLAN` | `!playerClans(S).includes(req.clan) && S.rel[req.clan] < 60` | `🔒 Restricted to ${cname(req.clan)} bloodline or trusted guests (Clan Standing ${S.rel[req.clan]||0}/60).` |
| `LOCK_ANBU` | `S.rank !== 'anbu' && !S.flags.root_member && S.rank !== 'kage'` | `🔒 Requires ANBU/Root clearance or Kage authority. Accept ANBU recruitment or earn the Hokage's trust.` |
| `LOCK_BOND` | `(S.npc[req.npcId]?.bond || 0) < req.bond` | `🔒 Deepen your bond with ${npcName(req.npcId)} (${curBond}/${req.bond}). Take squad missions or train together.` |
| `LOCK_WAR_CONTROL` | `S.world.own[lm.wrRegionId] !== S.village` | `🔒 Contested war front held by ${vname(owner)}. Push the front in War Command or sneak in with Stealth 55+.` |
| `LOCK_ITEM` | `!S.flags[req.keyFlag]` | `🔒 Missing required lead/item: ${req.itemLabel}. Complete "${req.sourceQuestTitle}" first.` |
| `LOCK_COOLDOWN` | `curYear() < (S.quests.cd[lm.id] || 0)` | `🔒 Area is quiet after recent events. Returns in Year ${S.quests.cd[lm.id]}.` |

---

## 1.4 Arrival Trigger Types (JS Payload Contracts)

Every landmark state declares one or more `triggers`. When the player arrives at a landmark, the Quest Engine resolves the highest-priority ready trigger (Authored Quest > Character Arc > Active Board Job > Local Landmark Trigger).

```ts
type ArrivalTrigger =
  | {
      type: 'scene';
      sceneId: string;
      bannerArtId: string;           // 'portraits/banners/<id>.png'
      title: string;
      body: string;                  // era-interpolated prose
      choices: Array<{
        id: string;
        label: string;
        req?: { stat?: string; min?: number; tech?: string; bondNpc?: string; bondMin?: number };
        outcome: { flags?: Record<string, any>; rep?: number; xp?: number; ryo?: number; credits?: number; nextTrigger?: ArrivalTrigger };
      }>;
    }
  | {
      type: 'conversation';
      npcId: string;                 // e.g. 'char_hashirama_senju' or dynamic era Kage resolver
      portraitId: string;
      openingLine: string;
      topics: Array<{
        id: string;
        label: string;
        bondDelta?: number;
        unlocksQuestId?: string;
        grantsIntelFlag?: string;
        reply: string;
      }>;
    }
  | {
      type: 'minigame';
      gameKind: 'stone_skip' | 'seal_crack' | 'field_triage' | 'track_trail' | 'stealth_infil';
      difficulty: 1 | 2 | 3 | 4 | 5; // scales stat DC (25 / 40 / 55 / 70 / 85)
      statKeys: string[];            // e.g. ['chakra_control', 'perception']
      rounds: number;                // 3-step interactive timing/choice micro-game
      onSuccess: { xp: number; credits?: number; ryo?: number; flag?: string; bondNpc?: string; bondDelta?: number };
      onFail: { hpLoss?: number; repDelta?: number; flag?: string; fallbackSceneId?: string };
    }
  | {
      type: 'local_objective';
      objectiveId: string;
      steps: Array<{
        kind: 'inspect' | 'deliver' | 'escort' | 'fight' | 'sabotage';
        label: string;
        enemySpec?: { canonPool?: string[]; tier: 'D'|'C'|'B'|'A'|'S'; squadMode?: boolean; clutchAllowed?: boolean };
        check?: { stat: string; dc: number };
      }>;
      onComplete: { xp: number; ryo: number; credits: number; flags?: Record<string, any> };
    };
```

---

## 1.5 Ownership, Access Gates & Bypass Matrix

| Gate Type | Default Rule | Legitimate Entry | Rogue / Infiltration Bypass |
|---|---|---|---|
| `open` | Accessible to all eras/villages | Free arrival | N/A |
| `village_home` | Must belong to controlling village (`S.world.own[wrRegionId]`) | Citizenship or Allied Treaty (`S.world.ally[owner]` or `rel >= 40`) | Disguise (`intelligence >= 50` or `tech_transformation`) + Stealth roll; failure triggers patrol fight |
| `clan_compound` | Must match `clanId` in `playerClans(S)` | Clan bloodline, marriage (`S.partner.clan === clanId`), or Clan Standing `>= 60` | Night infiltration (`speed + perception >= 110`) or Root Warrant (`S.flags.root_member`) |
| `anbu_clearance` | Hidden village black-ops installation | `S.rank === 'anbu'`, `S.rank === 'kage'`, or `S.flags.root_member` | Stolen cipher from `job_anbu_03` or S-rank rogue break-in (high lethality) |
| `war_front` | Active battlefield in `S.world.wars` or `warring` era | Deployed with village/clan army or War Contract | Solo border crossing (`+2 TE`, ambush check on arrival) |
| `ruin_hazard` | Post-catastrophe site (e.g., fallen Uzushio) | Any rank `>= chunin` or sealing mastery (`seals >= 1`) | Genin may attempt with `-15 HP` whirlpool/collapse hazard |

---

## 1.6 Complete Era-Evolving Landmark Catalog (32 Major Landmarks Across All 7 Timelines)

Every landmark below maps to an exact `wrRegionId` from `src/worldmap.js`, declares its banner art ID (`portraits/banners/<id>.png`), base TE cost, access gate, arrival triggers, marker rules, and **all 7 era states** (`warring`, `found`, `ww1`, `ww2`, `war3`, `mass`, `naruto`).

### Group A: Konohagakure & Land of Fire (13 Landmarks)

#### 1. Naka River Crossing (`lm_naka_river`)
- **`wrRegionId`:** `konoha` *(Kikyō Pass / Nakano)* | **`bannerArtId`:** `portraits/banners/naka_river.png`
- **Base TE:** `0` (local Konoha) / `2–4` (from Fire borders) | **Access Gate:** `open` (contested `war_front` in `warring`)
- **Triggers:** `minigame` (`stone_skip`), `scene`, `conversation`
- **Marker Rules:** Gold scroll when childhood river-trio arc, Shisui cliff beat, or flood-delivery complication is active; gray scroll if `LOCK_ERA_YEAR` or `LOCK_BOND` (`char_shisui_uchiha >= 40` in `mass`).
- **7-Timeline Evolution:**
  - `warring`: **Secret Skipping-Stone Bank** — Neutral creek between Senju and Uchiha scouts; young Hashirama & Madara meet here; Butsuma/Tajima river ambush site.
  - `found`: **Peace Ford** — First wooden footbridge linking Senju and Uchiha quarters; celebratory lantern floats.
  - `ww1`: **Supply Ford & Flood Watch** — Crucial wagon crossing for northern war rations; spring floods trigger escort/triage events.
  - `ww2`: **Courier Crossing** — Hidden water-seal dead drops for Rain-front scouts; Sannin spar along the boulders.
  - `war3`: **Night-Watch Crossing** — Heavily patrolled against Iwa/Kumo infiltrators; early-graduated Genin pull guard duty.
  - `mass`: **Naka River Cliff** — Shisui Uchiha's fateful cliffside stand against Root; high-stakes rescue or final-gift scene.
  - `naruto`: **Quiet Memorial Bank** — Fishing and reflection spot; Sasuke/Itachi lore echoes and Team 7 training runs.

#### 2. Senju & Great Clan Compounds (`lm_senju_compound`)
- **`wrRegionId`:** `konoha` *(Nakano)* | **`bannerArtId`:** `portraits/banners/senju_compound.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `clan_compound` (`clan_senju` / `clan_sarutobi` / `clan_nara`)
- **Triggers:** `conversation`, `scene`, `local_objective`
- **Marker Rules:** Gold scroll for clan-heir councils, Tobirama's unfinished scroll, or Tsunade's estate visits; gray scroll with `LOCK_CLAN` for outsiders.
- **7-Timeline Evolution:**
  - `warring`: **Senju Forest Fortress** — Palisaded wood-style stronghold under Butsuma/Hashirama; active war-room and child barracks.
  - `found`: **First Founding Hall** — Hashirama & Mito's estate where founding clans ratify Konoha's charter.
  - `ww1`: **Tobirama's Scriptorium** — Forbidden-jutsu archive and Flying Raijin research courtyard.
  - `ww2`: **Shrinking Estate & Medical Wing** — Nawaki's departure; Tsunade petitions for medics on every squad.
  - `war3`: **Elder Advisory Manors** — Sarutobi, Nara, Akimichi, and Yamanaka compounds coordinate home-front defense.
  - `mass`: **Quiet Ancestral Grounds** — Most Senju have assimilated into the village; sealed vault quests remain.
  - `naruto`: **Historic Clan Quarter** — Tsunade's office annexes and Ino-Shika-Chō war-planning halls.

#### 3. Uchiha District & Police Garrison (`lm_uchiha_compound`)
- **`wrRegionId`:** `konoha` *(Akagi)* | **`bannerArtId`:** `portraits/banners/uchiha_compound.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `clan_compound` (`clan_uchiha`) or `village_home` (public streets)
- **Triggers:** `conversation`, `scene`, `local_objective`
- **Marker Rules:** Gold scroll during Police Force patrols, coup-mediation beats, or Shisui/Itachi arcs; gray scroll with `LOCK_CLAN` or `LOCK_BOND`.
- **7-Timeline Evolution:**
  - `warring`: **Uchiha Fire-Fan Citadel** — Fortified hilltop compound under Tajima, Madara, and Izuna.
  - `found`: **Central Uchiha Quarter** — Proud founding district; uneasy debates over Madara's departure.
  - `ww1`: **Military Police Headquarters (Founded)** — Tobirama grants the Uchiha the Konoha Military Police Force.
  - `ww2`: **Vanguard Garrison** — Kagami's legacy; Uchiha squads rotate between policing and the Rain front.
  - `war3`: **War-Weary Quarter** — Fugaku rises to clan head; growing resentment over village surveillance.
  - `mass`: **Relocated Outskirts District** — Moved to the village edge after Nine-Tails suspicion; nightly coup meetings and Itachi/Shisui crisis.
  - `naruto`: **Abandoned Ghost District** — Barricaded silent streets (unless the Massacre was prevented in save history, in which case it remains a thriving Police HQ).

#### 4. Uchiha Naka Shrine & Stone Tablet (`lm_uchiha_naka_shrine`)
- **`wrRegionId`:** `konoha` *(Akagi)* | **`bannerArtId`:** `portraits/banners/naka_shrine.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `clan_compound` (`clan_uchiha`) + secret floor-tatami flag
- **Triggers:** `scene`, `minigame` (`seal_crack`), `conversation`
- **Marker Rules:** Gold scroll when player holds `kg_sharingan` / `kg_mangekyo` or has `itachi_shrine_invite`; gray scroll with `LOCK_CLAN` or `LOCK_ITEM` ("Requires Sharingan or Uchiha Elder key").
- **7-Timeline Evolution:**
  - `warring`: **Hidden Clan Sanctuary** — Secret subterranean chamber where Madara deciphers the Sage's tablet.
  - `found`: **Sealed Lore Vault** — Madara reads the Mangekyō passage before leaving Konoha.
  - `ww1`: **Quiet Ancestral Shrine** — Maintained by Uchiha elders; closed to outsiders.
  - `ww2`: **Restricted Archive** — Used for silent clan assemblies during war losses.
  - `war3`: **Awakening Chamber** — Young Uchiha veterans whisper of the Mangekyō price.
  - `mass`: **Coup Conclave Chamber** — Fugaku holds secret rebellion votes beneath the 7th tatami mat.
  - `naruto`: **Ruined Shrine / Reanimation Vault** — Overgrown ruins holding the tablet; Fourth War reanimation site.

#### 5. Hyūga Main & Branch Estate (`lm_hyuga_compound`)
- **`wrRegionId`:** `konoha` *(Shukuba)* | **`bannerArtId`:** `portraits/banners/hyuga_compound.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `clan_compound` (`clan_hyuga`)
- **Triggers:** `conversation`, `minigame` (`seal_crack`), `local_objective`
- **Marker Rules:** Gold scroll for Gentle Fist trials, Caged Bird Seal debates, or the Kumo Treaty kidnapping crisis; gray scroll with `LOCK_CLAN`.
- **7-Timeline Evolution:**
  - `warring`: **Walled Byakugan Keep** — Fiercely isolationist estate guarding eye secrets from rival warlords.
  - `found`: **Noble Founding Estate** — Joins Konoha on condition of internal clan autonomy.
  - `ww1`: **Sensor-Corps Dojo** — Trains elite perimeter scouts for the First War.
  - `ww2`: **Rigid Branch-House Compound** — Main/Branch divide hardens to protect the Byakugan on battlefields.
  - `war3`: **Fortified Courtyard** — High-alert counter-espionage against Kumo/Kiri eye hunters.
  - `mass`: **The Hyūga Affair Grounds** — Kumo ambassador incident; Hizashi's sacrifice (or player intervention).
  - `naruto`: **Reforming Estate** — Hiashi, Hinata, and Neji bridge the Main and Branch rift.

#### 6. Final Valley — Valley of the End (`lm_final_valley`)
- **`wrRegionId`:** `fire_n` *(Tanzaku / northern border)* | **`bannerArtId`:** `portraits/banners/final_valley.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open` (high-rank hazard in wars)
- **Triggers:** `scene`, `local_objective` (boss duel)
- **Marker Rules:** Gold scroll for historic duel echoes, rogue-defection intercepts, or Sage/Mangekyō pilgrimages; gray scroll if `LOCK_RANK` (`chunin+` for rogue pursuit).
- **7-Timeline Evolution:**
  - `warring`: **Unnamed Border Gorge** — Wild waterfall canyon marking the northern edge of Fire clan lands.
  - `found`: **The Shattered Gorge (Year 1)** — Hashirama vs. Madara carves the valley in a cataclysmic battle; statues are commissioned.
  - `ww1`: **Twin Statues Completed** — Monumental stone likenesses of Hashirama and Madara stand guard over the northern pass.
  - `ww2`: **Northern Staging Pass** — Troops march beneath the statues toward Waterfall and Grass.
  - `war3`: **Silent Border Watch** — ANBU observation posts watch for northern raiders.
  - `mass`: **Defector's Crossing** — Rumored exit route for missing-nin fleeing toward Oto or Frost.
  - `naruto`: **Valley of the End** — Site of Naruto vs. Sasuke (Part I & Fourth War finale); shattered statues at peace.

#### 7. Hokage Tower & Monument (`lm_hokage_tower`)
- **`wrRegionId`:** `konoha` *(Kikyō Pass)* | **`bannerArtId`:** `portraits/banners/hokage_tower.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `village_home` (Mission Desk open to all Leaf; Roof/Office gated by rank/summons)
- **Triggers:** `conversation`, `scene`
- **Marker Rules:** Gold scroll when Kage summons player, Kage seat opens, or high-trust audience is ready; gray scroll with `LOCK_RANK` or `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Carved Cliffside Outlook (Pre-Village)** — Wooded bluff overlooking the future village basin; Hashirama & Madara's childhood dream-spot.
  - `found`: **First Hokage Residence & One Stone Face** — Newly raised timber citadel; Hashirama's face carved into the cliff.
  - `ww1`: **War Command Spire (Two Faces)** — Tobirama directs frontlines; Mission Assignment Desk formalized.
  - `ww2`: **Three-Face Tower** — Hiruzen balances the Council Elders (Homura, Koharu, Danzo) during the Second War.
  - `war3`: **Beseiged Command Hub** — Non-stop messenger hawks; Minato nominated as Fourth.
  - `mass`: **Four-Face Tower** — Minato's face added; Hiruzen resumes office after Nine-Tails; tense council hearings.
  - `naruto`: **Five/Six-Face Tower** — Tsunade rebuilds post-Pain; Kakashi presides over the allied peace era.

#### 8. Konoha Clinic & Hospital (`lm_konoha_clinic`)
- **`wrRegionId`:** `konoha` *(Shukuba)* | **`bannerArtId`:** `portraits/banners/konoha_clinic.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `village_home`
- **Triggers:** `minigame` (`field_triage`), `conversation`, `local_objective`
- **Marker Rules:** Gold scroll when clinic supply job (`job_acad_01`), Tsunade medical-corps quest, or wounded-teammate recovery is active; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Clan Apothecary Tent** — Field herbalists and bone-setters patching child warriors between skirmishes.
  - `found`: **Konoha First Clinic** — Modest wooden infirmary pooling Senju, Nara, and Uzumaki herbal lore.
  - `ww1`: **Overcrowded Wartime Infirmary** — First triage protocols; severe medic shortages.
  - `ww2`: **Tsunade's Medical Corps Annex** — Landmark reform training combat medics for every 4-man cell.
  - `war3`: **Expanded Trauma Hospital** — Full wards handling Third War casualties and poison antidotes.
  - `mass`: **Konoha General Hospital** — Modern chakra-scalpel wards; maternity & trauma wings active during Nine-Tails aftermath.
  - `naruto`: **Grand Shinobi Hospital** — Tsunade/Sakura's flagship facility; mental-health clinic opens post-4th War.

#### 9. Root Underground HQ (`lm_root_hq`)
- **`wrRegionId`:** `konoha` *(Hōzuki Woods)* | **`bannerArtId`:** `portraits/banners/root_hq.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `anbu_clearance` (Root/ANBU/Kage or `danzo_summons`)
- **Triggers:** `scene`, `conversation`, `minigame` (`stealth_infil`)
- **Marker Rules:** Hidden in `warring` and `found`; gray scroll in `ww1+` with `LOCK_ANBU` until recruited or investigating Danzo; gold scroll during Root black-ops or Shisui-rescue arcs.
- **7-Timeline Evolution:**
  - `warring`: *Hidden (does not exist).*
  - `found`: *Hidden (does not exist — only unexcavated root caverns).*
  - `ww1`: **Tobirama's Secret Vaults** — Early ANBU cells operate out of unmarked subterranean bunkers.
  - `ww2`: **Danzo's Foundation Founded** — Root splits from regular ANBU; tongue-seal recruits train in the dark.
  - `war3`: **Shadow Operations Bunker** — Covert deals with Hanzō in Ame; illegal Wood-Release experiments.
  - `mass`: **Peak Root Citadel** — Surveillance hub targeting the Uchiha; Danzo plots Shisui's ambush.
  - `naruto`: **Officially Disbanded Cellar** — Secretly active under Sai/Danzo until the Five Kage Summit; sealed post-war.

#### 10. Forest of Death — Training Ground 44 (`lm_forest_of_death`)
- **`wrRegionId`:** `konoha` *(Hōzuki Woods)* | **`bannerArtId`:** `portraits/banners/forest_of_death.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `village_home` (gated by Chūnin Exam or `rank >= genin`)
- **Triggers:** `local_objective`, `minigame` (`track_trail`), `scene`
- **Marker Rules:** Gold scroll during Chūnin Exam Stage 2, survival trials, or Anko/Orochimaru encounters; gray scroll with `LOCK_RANK` (`genin+`).
- **7-Timeline Evolution:**
  - `warring`: **Giant-Beast Wildwood** — Untamed primeval forest avoided by small patrols.
  - `found`: **Outer Timber Reserve** — Walled off by Hashirama's Mokuton to keep giant fauna outside Konoha.
  - `ww1`: **Survival Proving Ground** — Harsh bootcamp for frontline replacements.
  - `ww2`: **Sealed Training Sector 44** — Central tower built for endurance drills and poison-herb harvesting.
  - `war3`: **Jōnin Ambush Range** — Live-fire tracking exercises before deploying to Grass or Rain.
  - `mass`: **Restricted Exam Preserve** — Formalized Heaven/Earth scroll arena under Anko's future watch.
  - `naruto`: **Forest of Death (Chūnin Exam Arena)** — Iconic 5-day survival exam; Orochimaru's Curse Mark ambush.

#### 11. Konoha Academy & Memorial Stone (`lm_academy_memorial`)
- **`wrRegionId`:** `konoha` *(Kikyō Pass)* | **`bannerArtId`:** `portraits/banners/academy_memorial.png`
- **Base TE:** `0` (local Konoha) | **Access Gate:** `village_home`
- **Triggers:** `conversation`, `minigame` (`stone_skip` / spar), `scene`
- **Marker Rules:** Gold scroll for Academy graduation, classmate quests, or Memorial Stone reflections; gray scroll if `LOCK_ERA_YEAR` (before Y11 for Academy).
- **7-Timeline Evolution:**
  - `warring`: **Clan Sparring Yard** — Brutal childhood drills with live kunai; makeshift cairns for fallen siblings.
  - `found`: **Tobirama's First Academy (Year 11)** — Children of rival clans sit in one classroom for the first time.
  - `ww1`: **Accelerated Wartime Classes** — First names carved onto the newly raised Memorial Stone.
  - `ww2`: **Sannin Alumni Courtyard** — Graduation exams expand; Memorial Stone fills with Rain-front heroes.
  - `war3`: **Early-Graduation Hall** — 6-to-9-year-old prodigies (Kakashi, Itachi) graduate straight into war; Obito's name carved.
  - `mass`: **Tense Peacetime Classrooms** — Quiet memorials; Kakashi visits the Stone every morning.
  - `naruto`: **Iruka's Academy & Hero Memorial** — Rookie Nine classes; rebuilt after Pain; expanded post-4th War.

#### 12. Fire Capital — Daimyō Palace (`lm_fire_capital`)
- **`wrRegionId`:** `fire_s` *(Kurenai Vale)* | **`bannerArtId`:** `portraits/banners/fire_capital.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open` (Palace inner court requires `rank >= chunin` or escort job)
- **Triggers:** `conversation`, `scene`, `local_objective`
- **Marker Rules:** Gold scroll for Daimyō War Contracts (`warring`), Kage budget hearings, or Guardian Twelve quests; gray scroll with `LOCK_RANK`.
- **7-Timeline Evolution:**
  - `warring`: **Fire Daimyō's War-Contract Court** — Rival clans bid for gold and land grants; breaking a contract brands your clan oathbreakers.
  - `found`: **Charter Signing Palace** — Daimyō funds Konoha as the Land of Fire's sole military arm.
  - `ww1`: **War-Treasury Court** — Urgent tax levies and military stipend negotiations.
  - `ww2`: **Noble Intrigue Halls** — Court factions debate backing Rain-front expansion.
  - `war3`: **Guardian Shinobi Twelve Era** — Elite Fire-sash bodyguards protect the Daimyō (Asuma/Chiriku).
  - `mass`: **Budget-Cut Hearings** — Post-war court trims Konoha's funding, pushing Kage-tier diplomacy jobs.
  - `naruto`: **Allied Summit Support Court** — Daimyō ratifies the Allied Shinobi Forces and post-war reconstruction.

#### 13. Fire Temple & Otafuku Watch (`lm_fire_temple`)
- **`wrRegionId`:** `fire_w` *(Otafuku)* | **`bannerArtId`:** `portraits/banners/fire_temple.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open` (contested `war_front` in `ww2`/`war3`)
- **Triggers:** `scene`, `conversation`, `local_objective`
- **Marker Rules:** Gold scroll for monk-seal quests, western border watches, or Akatsuki bounty defense; gray scroll with `LOCK_WAR_CONTROL` when occupied.
- **7-Timeline Evolution:**
  - `warring`: **Mountain Hermit Sanctuary** — Neutral Buddhist monks shelter war orphans from Fire-River clashes.
  - `found`: **Western Border Abbey** — Monks forge ties with Konoha's founding elders.
  - `ww1`: **Signal-Beacon Monastery** — Fires smoke warnings when Suna or Iwa probes Western Fire.
  - `ww2`: **Refugee & Supply Waystation** — Last safe stop before crossing into Amegakure.
  - `war3`: **Fortified Watchtower** — Chiriku trains with the Guardian Twelve.
  - `mass`: **Peaceful Sealed-Wall Temple** — Monks study *Welcoming Approach: Thousand-Armed Murder*.
  - `naruto`: **Akatsuki Raid Site / Rebuilt Sanctuary** — Hidan & Kakuzu assault the temple for Chiriku's bounty; rebuilt post-war.

---

### Group B: Uzushio, Wave & Border Crossroads (4 Landmarks)

#### 14. Uzushio Harbor & Whirlpool Ruins (`lm_uzushio_harbor`)
- **`wrRegionId`:** `uzu` *(Uzushiogakure)* | **`bannerArtId`:** `portraits/banners/uzushio_harbor.png`
- **Base TE:** `4` (sea crossing from `konoha` / `fire_s`) | **Access Gate:** `village_home` (pre-fall) → `ruin_hazard` (when `uzFallen()`)
- **Triggers:** `minigame` (`seal_crack`), `scene`, `conversation`
- **Marker Rules:** Gold scroll for Uzumaki fūinjutsu training, Mask Temple retrieval, or Defense of Uzushio; gray scroll with `LOCK_RANK` (`chunin+` post-fall).
- **7-Timeline Evolution:**
  - `warring`: **Whirlpool Clan Citadel** — Ashina Uzumaki rules the impenetrable sea-vortex fortress; famed sealmasters.
  - `found`: **Brother-Village Harbor** — Swirl crests sewn onto Konoha jackets; Mito departs for Leaf.
  - `ww1`: **Fūinjutsu Arsenal Port** — Ships barrier scrolls to Konoha; rival nations grow fearful of Uzushio's power.
  - `ww2`: **The Fall of Uzushio (`uzFallen()`)** — Coalition siege breaks the whirlpools; desperate evacuation or last-stand quest; becomes **Whirlpool Ruins** afterward.
  - `war3`: **Haunted Sea Ruins** — Scavengers and Kiri hunters comb the shattered Mask Temple for forbidden seals.
  - `mass`: **Sunken Seal Vaults** — Silent whirlpools; rare fūinjutsu scrolls guarded by automated chakra traps.
  - `naruto`: **Forgotten Uzumaki Ruins** — Orochimaru/Sasuke retrieve the Reaper Death Seal mask; restoration dreams emerge post-war.

#### 15. Wave Great Bridge — Narutō Bridge (`lm_wave_bridge`)
- **`wrRegionId`:** `fire_s` *(Minamo southern coast)* | **`bannerArtId`:** `portraits/banners/wave_bridge.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open`
- **Triggers:** `local_objective`, `conversation`, `scene`
- **Marker Rules:** Gold scroll for merchant-escort contracts, Zabuza/Haku mist showdown, or maritime smuggling sweeps; gray scroll with `LOCK_RANK`.
- **7-Timeline Evolution:**
  - `warring`: **Smuggler's Ferry Pier** — Foggy straits used by Water-land mercenaries crossing into Fire.
  - `found`: **Fishing Hamlet Crossing** — Humble ferry linking Fire's southern coast to the Wave islet.
  - `ww1`: **Coastal Lookout Pier** — Watches for Kiri naval raids.
  - `ww2`: **Quiet Trade Ferry** — Civilian carpenters and fishermen scrape by under war tariffs.
  - `war3`: **Blockaded Straits** — Missing-nin pirates extort merchant barges.
  - `mass`: **Gato's Shipping Monopoly** — Crime syndicate strangles Wave's ferries; bridge blueprints drawn in secret.
  - `naruto`: **Half-Built Bridge → Great Naruto Bridge** — Tazuna's escort mission, Zabuza & Haku's final stand, then a bustling lifeline to Fire.

#### 16. Kannabi Bridge (`lm_kannabi_bridge`)
- **`wrRegionId`:** `kusa` *(Kusagakure / Earth-Fire border)* | **`bannerArtId`:** `portraits/banners/kannabi_bridge.png`
- **Base TE:** `3` (from `konoha` or `iwa`) | **Access Gate:** `war_front` (in `ww1`–`war3`) / `open` (peacetime)
- **Triggers:** `local_objective`, `minigame` (`stealth_infil`), `scene`
- **Marker Rules:** Gold scroll during Third War sabotage arc or Iwa supply-line defense; gray scroll with `LOCK_WAR_CONTROL` or `LOCK_RANK` (`chunin+`).
- **7-Timeline Evolution:**
  - `warring`: **Rope-and-Timber Gorge Crossing** — Contested canyon bridge between Earth and Fire clan caravans.
  - `found`: **Grass-Land Trade Span** — Rebuilt in stone by Kusagakure merchants.
  - `ww1`: **First War Bottleneck** — Repeatedly mined and repaired by Earth and Leaf sappers.
  - `ww2`: **Shadow Supply Route** — Secret Iwa logistics corridor skirting the Rain front.
  - `war3`: **Battle of Kannabi Bridge** — Legendary sabotage mission; Team Minato (Kakashi, Obito, Rin) clashes with Iwa; bridge collapses, turning the war.
  - `mass`: **Shattered Gorge Ruins** — Twisted stone piers over the canyon; somber war memorial.
  - `naruto`: **Rebuilt Neutral Crossing** — Quiet Grass border bridge; Kakashi's silent pilgrimage point.

#### 17. Tanzaku Quarters (`lm_tanzaku_quarters`)
- **`wrRegionId`:** `fire_n` *(Tanzaku)* | **`bannerArtId`:** `portraits/banners/tanzaku_quarters.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open`
- **Triggers:** `conversation`, `minigame` (`track_trail`), `scene`
- **Marker Rules:** Gold scroll for Sannin search, black-market intel leads, or gambling-debt rescues; gray scroll with `LOCK_ITEM` when tracking a fugitive.
- **7-Timeline Evolution:**
  - `warring`: **Mercenary Caravan Town** — Neutral crossroads where ronin and clan brokers trade steel and silk.
  - `found`: **Booming Market Town** — Lantern-lit inns celebrate the end of clan wars.
  - `ww1`: **Black-Market Listening Post** — Spies from all five villages trade rumors over sake.
  - `ww2`: **Wartime Deserters' Haven** — Underground clinics and gamblers crowd the backstreets.
  - `war3`: **Bounty-Hunter Crossroads** — Bingo Book brokers post high-value targets on tavern walls.
  - `mass`: **Glittering Gambling District** — Famous castle keep and dice parlors.
  - `naruto`: **Search for Tsunade Town** — Tsunade, Jiraiya, and Orochimaru's three-way deadlock outside the ruined keep.

### Group C: Amegakure & Minor Lands (6 Landmarks)

#### 18. Ame Rain Front & Amegakure Tower (`lm_ame_rain_front`)
- **`wrRegionId`:** `ame` *(Amegakure)* | **`bannerArtId`:** `portraits/banners/ame_rain_front.png`
- **Base TE:** `4` (rain hazard `+1`) | **Access Gate:** `war_front` (`ww2`–`war3`) / `village_home` (closed borders under Hanzō/Pain)
- **Triggers:** `local_objective`, `minigame` (`stealth_infil`), `scene`
- **Marker Rules:** Gold scroll for Sannin naming battle, Yahiko/Nagato/Konan Akatsuki founding, or Jiraiya's infiltration; gray scroll with `LOCK_VILLAGE` or `LOCK_RANK` (`chunin+`).
- **7-Timeline Evolution:**
  - `warring`: **Flooded Marsh Clans** — Perpetual downpour hides small poison-craft clans caught between Wind, Earth, and Fire.
  - `found`: **Rising Steel Town** — Rain clans unify into Amegakure, building drainage spires.
  - `ww1`: **Buffer-State Trenchworks** — Repeatedly trampled by great-village armies.
  - `ww2`: **Hanzō's Rain Front** — Brutal mud-and-poison war; Hanzō names Jiraiya, Tsunade, and Orochimaru the Legendary Sannin; three Rain orphans meet Jiraiya.
  - `war3`: **Original Akatsuki Uprising** — Yahiko's peacemakers clash with Hanzō & Danzo's ambush.
  - `mass`: **Civil War in the Rain** — Pain topples Hanzō and seals Amegakure behind chakra-sensing rain.
  - `naruto`: **Pain's Spire → Konan's Vigil** — Jiraiya's final infiltration; later Konan's stand and post-war rebuilding.

#### 19. Otogakure Underground Lab (`lm_oto_lab`)
- **`wrRegionId`:** `oto` *(Rice Fields — Tanbo)* | **`bannerArtId`:** `portraits/banners/oto_lab.png`
- **Base TE:** `3` (from `konoha`) | **Access Gate:** `anbu_clearance` or `ruin_hazard` (hidden until `mass`/`naruto`)
- **Triggers:** `minigame` (`stealth_infil`), `local_objective`, `scene`
- **Marker Rules:** Gray scroll with `LOCK_ITEM` ("Requires Sound-intel lead") before `naruto`; gold scroll during Curse Mark, Sasuke retrieval, or Kabuto lab raids.
- **7-Timeline Evolution:**
  - `warring`: **Fūma & Rice-Field Bandits** — Small agrarian clans fighting northern raids.
  - `found`: **Quiet Rice-Paddy Villages** — Modest Daimyō domain trading grain to Konoha.
  - `ww1`: **Northern Supply Granary** — Raided by Kumo and Iwa foragers.
  - `ww2`: **Mercenary Waystation** — Unaffiliated shinobi shelter in the terraced hills.
  - `war3`: **Hidden Caverns** — Rumors of missing Konoha researchers near the Rice Fields.
  - `mass`: **Orochimaru's First Hideout** — Secret subterranean chambers carved beneath the paddies; Sound Four recruited.
  - `naruto`: **Otogakure Citadel & Lab Network** — Full hidden village of Sound; Curse Mark experiments, Kimimaro/Kabuto arcs, and post-war cleanup.

#### 20. Takigakure Waterfall Shrine (`lm_taki_shrine`)
- **`wrRegionId`:** `taki` *(Takigakure)* | **`bannerArtId`:** `portraits/banners/taki_shrine.png`
- **Base TE:** `3` | **Access Gate:** `village_home` (concealed behind waterfall curtain; requires escort or `perception >= 55`)
- **Triggers:** `scene`, `conversation`, `minigame` (`seal_crack`)
- **Marker Rules:** Gold scroll for Hero Water quests, Kakuzu's history, or Seven-Tails (`Fū`) arcs; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Hidden Cascade Fortress** — Mountain clan guarding the sacred Hero Water tree.
  - `found`: **Takigakure Founded** — Kakuzu fails to assassinate Hashirama, steals Earth Grudge Fear, and flees.
  - `ww1`: **Seven-Tails Sanctuary** — Only minor village granted a Tailed Beast (Chōmei); fierce neutrality.
  - `ww2`: **Secluded Refuge** — Shelters border refugees behind waterfall illusions.
  - `war3`: **Fortified Gorge** — Repels Iwa probing squads using Hero Water elites.
  - `mass`: **Quiet Shrine** — Shibuki's father guards the Hero Water; Fū born as jinchūriki.
  - `naruto`: **Fū & Chōmei Era** — Akatsuki hunts the Seven-Tails; post-war alliance observer.

#### 21. Land of Iron Summit Hall (`lm_iron_summit`)
- **`wrRegionId`:** `frost` *(Frost / Iron alpine pass)* | **`bannerArtId`:** `portraits/banners/iron_summit.png`
- **Base TE:** `5` (snow terrain `+2`) | **Access Gate:** `open` for diplomatic envoys / `kage` summit summons; samurai weapons check
- **Triggers:** `conversation`, `scene`, `local_objective`
- **Marker Rules:** Gold scroll for Kage diplomacy, samurai-duel trials, or Five Kage Summit crisis; gray scroll with `LOCK_RANK` (`jonin+` or Kage escort).
- **7-Timeline Evolution:**
  - `warring`: **Three-Wolves Samurai Hold** — Neutral snow-bound blade masters who refuse shinobi wars.
  - `found`: **Neutral Treaty Post** — Early envoys exchange prisoners under samurai arbitration.
  - `ww1`: **Armistice Parley Hall** — Secret ceasefire talks between exhausted villages.
  - `ww2`: **Mifune's Training Peaks** — Young Mifune clashes with Hanzō and rises to General.
  - `war3`: **Neutral Courier Exchange** — Safe drop-off for international ransom and peace letters.
  - `mass`: **Samurai Citadel** — General Mifune enforces strict non-interference across the snow passes.
  - `naruto`: **Five Kage Summit Hall** — Historic summit, Taka raid, Obito declares the Fourth Shinobi World War, Allied Forces formed.

#### 22. Land of Rivers Smuggler Crossing & Cavern (`lm_rivers_crossing`)
- **`wrRegionId`:** `rivers` *(Kawaguchi / Sawatari)* | **`bannerArtId`:** `portraits/banners/rivers_crossing.png`
- **Base TE:** `3` | **Access Gate:** `open` (high rogue-ambush risk)
- **Triggers:** `minigame` (`track_trail`), `local_objective`, `scene`
- **Marker Rules:** Gold scroll for Suna-Konoha border patrols, Kazekage Rescue cavern raid, or bounty intercepts; gray scroll with `LOCK_ITEM` for sealed Akatsuki cavern.
- **7-Timeline Evolution:**
  - `warring`: **Lawless River Fords** — Ferrymen smuggle iron and herbs between Fire and Wind clans.
  - `found`: **Border Toll Bridges** — First trade agreements between Konoha and Suna.
  - `ww1`: **Skirmish Valleys** — Sand puppets and Leaf trackers duel in the river fog.
  - `ww2`: **Black-Market Barge Route** — War profiteers sell stolen scrolls to both sides.
  - `war3`: **Chiyo's Poison Ambush Grounds** — Suna-Leaf skirmishes stain the riverbanks.
  - `mass`: **Quiet Smuggler Rapids** — Missing-nin hideouts dot the gorge caves.
  - `naruto`: **Five-Seal Barrier Cavern** — Akatsuki extracts Shukaku; Team Kakashi & Team Guy break the barrier.

#### 23. Yugakure Hot Springs & Jashin Shrine (`lm_yugakure_onsen`)
- **`wrRegionId`:** `hotspr` *(Yugakure / Onsen Valley)* | **`bannerArtId`:** `portraits/banners/yugakure_onsen.png`
- **Base TE:** `2` (from `konoha`) | **Access Gate:** `open`
- **Triggers:** `conversation`, `scene`, `local_objective`
- **Marker Rules:** Gold scroll for recovery retreats, Hidan cult investigations, or Lightning-Fire envoy meetings; gray scroll with `LOCK_RANK` (`chunin+` for Jashin shrine).
- **7-Timeline Evolution:**
  - `warring`: **Steaming Neutral Baths** — Wounded clan warriors observe an unspoken truce in the springs.
  - `found`: **Yugakure Founded** — Small shinobi village built around volcanic vents.
  - `ww1`: **Rest & Recuperation Stop** — Secret field-hospital inns for Kumo and Konoha scouts.
  - `ww2`: **Disillusioned Village** — Begins stepping back from shinobi warfare toward tourism.
  - `war3`: **The Village That Forgot War** — Demilitarizes; young radicals like Hidan grow restless.
  - `mass`: **Resort Springs & Hidden Cult** — Peaceful tourist town above; Jashinist whispers in the lava caves.
  - `naruto`: **Hidan's Cult Trail / Post-War Resort** — Akatsuki pursuit leads here; peaceful spa town after the 4th War.

---

### Group D: Sunagakure & Land of Wind (2 Landmarks)

#### 24. Sunagakure Kazekage Tower & Puppet Workshop (`lm_suna_tower`)
- **`wrRegionId`:** `suna` *(Kaze-no-Mon / Sabaku)* | **`bannerArtId`:** `portraits/banners/suna_tower.png`
- **Base TE:** `4` (desert terrain `+2`) | **Access Gate:** `village_home`
- **Triggers:** `conversation`, `minigame` (`seal_crack` / puppet tuning), `scene`
- **Marker Rules:** Gold scroll for Kazekage audiences, Chiyo/Sasori puppetry quests, or Sand-Leaf treaty arcs; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Desert Nomad Citadel** — Reto unites rival desert clans beneath the canyon cliffs.
  - `found`: **First Kazekage Dome** — Sunagakure founded (Year 4); Shamon studies Shukaku.
  - `ww1`: **Fortified Canyon Gate** — Wind-barrier defenses hold off Iwa and Konoha.
  - `ww2`: **Chiyo's Puppet & Poison Brigade** — Workshop produces the Ten Puppets and deadly desert toxins.
  - `war3`: **Crisis of the Missing Third Kazekage** — Sasori defects; Rasa takes the hat amid gold-dust austerity.
  - `mass`: **Austerity Dome** — Wind Daimyō cuts funding; Gaara's lonely childhood under Yashamaru's watch.
  - `naruto`: **Fifth Kazekage Gaara's Tower** — Sand-Leaf alliance reborn; Deidara raid, then modern desert diplomacy.

#### 25. Demon Desert Oasis & Rōran Border Outpost (`lm_demon_desert`)
- **`wrRegionId`:** `wind_e` *(Rōran / Kazamatsu)* | **`bannerArtId`:** `portraits/banners/demon_desert.png`
- **Base TE:** `5` (desert `+2`) | **Access Gate:** `open` (extreme heat hazard; `war_front` vs Iwa)
- **Triggers:** `local_objective`, `minigame` (`track_trail`), `scene`
- **Marker Rules:** Gold scroll for desert survival trials, Pakura's Scorch Release arc, or Chūnin Exam desert stage; gray scroll with `LOCK_RANK`.
- **7-Timeline Evolution:**
  - `warring`: **Caravan Watering Hole** — Blood-feuds fought over every desert well.
  - `found`: **Rōran Ley-Line Ruins** — Ancient towers half-buried in sand; puppeteers salvage parts.
  - `ww1`: **Western Sand Outpost** — Guards the approaches from Western Earth.
  - `ww2`: **Scorch-Wind Proving Ground** — Young Pakura earns fame holding the dunes against Iwa.
  - `war3`: **Ambush Dunes** — Sandstorms swallow whole recon platoons; high-stakes rescue missions.
  - `mass`: **Smuggler Oasis** — Missing-nin and puppet-part brokers trade under cover of night.
  - `naruto`: **Joint Chūnin Exam Desert** — Konoha & Suna host survival trials; Allied logistics hub in 4th War.

---

### Group E: Kumogakure & Land of Lightning (2 Landmarks)

#### 26. Kumogakure Raikage Spire (`lm_kumo_spire`)
- **`wrRegionId`:** `kumo` *(Unraikyō)* | **`bannerArtId`:** `portraits/banners/kumo_spire.png`
- **Base TE:** `5` (mountain `+2`) | **Access Gate:** `village_home`
- **Triggers:** `conversation`, `local_objective`, `scene`
- **Marker Rules:** Gold scroll for Raikage challenges, Kinkaku/Ginkaku coup arcs, or Darui/Killer B quests; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Storm-Peak Warlord Keep** — Lightning clans forge black-lightning blades on the high cliffs.
  - `found`: **First Raikage Spire (Year 5)** — Kumogakure rises above the clouds.
  - `ww1`: **Kinkaku & Ginkaku Coup Hall** — Gold & Silver Brothers ambush the Second Raikage and Second Hokage.
  - `ww2`: **Third Raikage's Iron Citadel** — A (3rd) trains the Hell Stab and wrestles the Eight-Tails.
  - `war3`: **B & A Tag-Team Arena** — Fourth Raikage and Killer B perfect the Double Lariat.
  - `mass`: **Expansionist Command Spire** — Kumo probes Konoha for bloodline secrets (Hyūga Affair).
  - `naruto`: **Allied Supreme HQ** — Fourth Raikage leads the Allied Shinobi Forces; Darui succeeds as Fifth.

#### 27. Valley of Clouds & Lightning / Turtle Island (`lm_valley_clouds_turtle`)
- **`wrRegionId`:** `light_s` *(Kaminari Gorge / offshore Kumo)* | **`bannerArtId`:** `portraits/banners/valley_clouds.png`
- **Base TE:** `4` | **Access Gate:** `village_home` (Turtle Island requires Kumo jinchūriki clearance or `rank >= jonin`)
- **Triggers:** `minigame` (`seal_crack` / Falls of Truth), `scene`, `local_objective`
- **Marker Rules:** Gold scroll for jinchūriki control quests, Falls of Truth awakening, or Taka/Kisame intercepts; gray scroll with `LOCK_RANK` or `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Thunder-Struck Canyon** — Sacred lightning-rod crags where warriors temper chakra nature.
  - `found`: **Jinchūriki Seclusion Gorge** — Early Kumo sealmasters study the Two- and Eight-Tails.
  - `ww1`: **Blue B's Training Cliff** — Secret containment site away from the main village.
  - `ww2`: **Falls of Truth Sanctuary** — Offshore Turtle Island charted as Kumo's hidden training reserve.
  - `war3`: **Killer B's Enka Gorge** — B achieves perfect harmony with Gyūki; Yugito trains nearby.
  - `mass`: **Restricted Lightning Reserve** — Heavy barrier patrols; Kumo's elite storm-corps drills.
  - `naruto`: **Sasuke vs. Killer B Gorge & War-Arc Turtle Island** — Naruto masters Kurama Chakra Mode behind the Falls of Truth.

---

### Group F: Kirigakure, Water Isles & Land of Snow (3 Landmarks)

#### 28. Kirigakure Bloody Mist Academy & Mizukage Hall (`lm_kiri_academy`)
- **`wrRegionId`:** `kiri` *(Kirishima)* | **`bannerArtId`:** `portraits/banners/kiri_academy.png`
- **Base TE:** `5` (sea `+2`) | **Access Gate:** `village_home` (strict isolationist borders in `ww2`–`mass`)
- **Triggers:** `local_objective`, `conversation`, `scene`
- **Marker Rules:** Gold scroll for Bloody Mist graduation trial, Mei's rebellion, or Ao's hunter-nin briefings; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Fog-Bound Island Clans** — Hōzuki, Yuki, and Kaguya wage merciless maritime feuds.
  - `found`: **First Mizukage Hall (Year 4)** — Byakuren unites the misty islands.
  - `ww1`: **Second Mizukage Gengetsu's Court** — Giant clam illusions defend the harbor; rivalry with Iwa's Mū.
  - `ww2`: **Early Bloody Mist Grounds** — Harsh silent-killing drills begin under the Third Mizukage.
  - `war3`: **Peak Bloody Mist Academy** — Graduates forced to fight classmates to the death; Zabuza's infamous exam.
  - `mass`: **Yagura's Iron Reign** — Bloodline purges sweep the islands; Mei Terumī and Ao organize underground resistance.
  - `naruto`: **Reformed Fifth Mizukage Hall** — Mei ends the Bloody Mist; Chōjūrō rises to lead a modern Kiri.

#### 29. Kirigakure Harbor & Seven Swordsmen Cove (`lm_kiri_cove`)
- **`wrRegionId`:** `water_s` *(Uminari)* | **`bannerArtId`:** `portraits/banners/kiri_cove.png`
- **Base TE:** `5` (sea `+2`) | **Access Gate:** `open` (high hunter-nin ambush risk)
- **Triggers:** `local_objective`, `minigame` (`stealth_infil`), `scene`
- **Marker Rules:** Gold scroll for Seven Ninja Swordsmen duels, weapon-recovery quests (`swords.js`), or Yuki/Kaguya refugee rescues; gray scroll with `LOCK_RANK` (`chunin+`).
- **7-Timeline Evolution:**
  - `warring`: **Pirate & Sword-Smith Cove** — Legendary chakra-forged blades first tempered in sea-caves.
  - `found`: **Mist Naval Anchorage** — Kiri's first fleet launches from Uminari.
  - `ww1`: **Seven Swordsmen Founding Dock** — First generation of the Seven Ninja Swordsmen sworn in.
  - `ww2`: **Hunter-Nin Staging Pier** — Corpse-disposal squads depart to erase missing-nin secrets.
  - `war3`: **Might Duy's Last Stand Approach** — Seven Swordsmen ambush Konoha patrols; Mangetsu masters all seven blades.
  - `mass`: **Defector's Smuggler Cove** — Zabuza and Kisame slip out into the fog; Yuki clan refugees flee by boat.
  - `naruto`: **Sword-Vault Cove** — Suigetsu hunts missing blades; reopened as an Allied naval port post-war.

#### 30. Land of Snow Ice Spire (`lm_snow_citadel`)
- **`wrRegionId`:** `snow` *(Yukimi / Shirayuki)* | **`bannerArtId`:** `portraits/banners/snow_citadel.png`
- **Base TE:** `6` (sea + snow `+3`) | **Access Gate:** `open` (cold-weather gear or Fire/Lightning chakra check)
- **Triggers:** `scene`, `local_objective`, `conversation`
- **Marker Rules:** Gold scroll for Yukigakure chakra-armor investigations, royal escort jobs, or northern rogue hunts; gray scroll with `LOCK_RANK` (`chunin+`).
- **7-Timeline Evolution:**
  - `warring`: **Frozen Frontier Keep** — Isolated frost-clans guard geothermal vents.
  - `found`: **Yukigakure Founded** — Small snow-country shinobi order pledges to the Snow Daimyō.
  - `ww1`: **Neutral Arctic Outpost** — Rarely touched by southern wars; trades rare cold-iron.
  - `ww2`: **Chakra-Armor Prototypes** — Early engineers experiment with chakra-deflecting plating.
  - `war3`: **Silent Glacial Fortress** — Shelters northern exiles from Kiri and Kumo.
  - `mass`: **Dotō's Coup Preparations** — Court intrigue brews over the Hexagonal Crystal.
  - `naruto`: **Spring-Reborn Citadel** — Geothermal spring melts the eternal winter; peaceful northern trade partner.

---

### Group G: Iwagakure & Land of Earth (2 Landmarks)

#### 31. Iwagakure Rock Citadel (`lm_iwa_citadel`)
- **`wrRegionId`:** `iwa` *(Ōmine / Kurogane)* | **`bannerArtId`:** `portraits/banners/iwa_citadel.png`
- **Base TE:** `4` (mountain `+2`) | **Access Gate:** `village_home`
- **Triggers:** `conversation`, `minigame` (`seal_crack` / clay-defusal), `scene`
- **Marker Rules:** Gold scroll for Tsuchikage audiences, Explosion Corps trials, or Kitsuchi/Kurotsuchi quests; gray scroll with `LOCK_VILLAGE`.
- **7-Timeline Evolution:**
  - `warring`: **Kamizuru & Stone-Clan Fortresses** — Earth clans carve redoubts into sheer canyon walls.
  - `found`: **First Tsuchikage Citadel (Year 5)** — Ishikawa founds Iwagakure; young Ōnoki meets Madara.
  - `ww1`: **Second Tsuchikage Mū's Spire** — Dust Release mastery; Mū and Gengetsu fall in mutual combat.
  - `ww2`: **Third Tsuchikage Ōnoki's Fortress** — Aggressive border pushes into Grass and Rain; Rōshi & Han deployed.
  - `war3`: **Explosion Corps Stronghold** — Gari & Kitsuchi lead 1,000-shinobi stone offensives against Konoha.
  - `mass`: **Hardline Mountain Keep** — Ōnoki secretly hires Akatsuki mercenaries to cut military costs; young Deidara defects.
  - `naruto`: **Allied Rock Citadel** — Ōnoki regains his Will of Stone; Kurotsuchi prepares to become Fourth Tsuchikage.

#### 32. Western Earth Border Crags (`lm_earth_crags`)
- **`wrRegionId`:** `earth_e` *(Iwazaki / Tsuchiyama)* | **`bannerArtId`:** `portraits/banners/earth_crags.png`
- **Base TE:** `5` (mountain `+2`) | **Access Gate:** `war_front` (vs Suna) / `open` in peace
- **Triggers:** `local_objective`, `minigame` (`track_trail`), `scene`
- **Marker Rules:** Gold scroll for Iwa-Suna border skirmishes, Four/Five-Tails sightings, or rogue-excavation raids; gray scroll with `LOCK_WAR_CONTROL`.
- **7-Timeline Evolution:**
  - `warring`: **Shattered Cliff Passes** — Ambush corridors between Earth and Wind warlords.
  - `found`: **Stone-Cairn Borderline** — First rocky boundary markers laid between Iwa and Suna.
  - `ww1`: **Rockslide Ambush Gorge** — Heavy earth-style fortifications trap invading columns.
  - `ww2`: **Jinchūriki Proving Crags** — Rōshi (Four-Tails) and Han (Five-Tails) hone lava and boil styles in the canyons.
  - `war3`: **Battered Trench Ridges** — Desperate attrition line guarding Iwa's western flank.
  - `mass`: **Rogue-Miner Ravines** — Explosion-corps deserters and smugglers hide in abandoned quarries.
  - `naruto`: **Allied Border Garrison** — Joint Earth-Wind watchposts; peaceful mountain highway post-war.

---

# PILLAR 2: 58 Repeatable & Era-Adaptive Quest-Board Jobs

## 2.1 Board Mechanics, Cadence, Era-Adaptation & JS Schema

### Board Refresh, Slots & Idempotent Reward Rules
- **Board Name:** Automatically adapts to era — `Village Quest Board` (Mission Desk) in `found`–`naruto`, or `Clan War-Contract Ledger` in `warring` (`S.ws.on === 1`).
- **Refresh Cadence:** Generates `6` available jobs every year (filtered to the player's current rank tier `±1` lower tier, current village/clan, and era). Players may hold up to **`2` active repeatable jobs** simultaneously alongside authored story quests.
- **Deadlines:** Measured in **in-game years** (`deadlineYear = curYear() + job.deadlineYears`) or **same-year actions** (`deadlineSameYear: true` — must be finished before clicking *Age Up*). Missing a deadline auto-resolves `onFail` on year-end, logs the consequence to the Journal (e.g., *"The clinic assigned the delivery to another squad"*), and clears the slot.
- **Mid-Job Complication Engine:** Every repeatable job has a **100% deterministic or weighted complication** (`complicationChance: 0.65–1.0`) triggered halfway through the job, offering **2–3 distinct resolution paths** (e.g., stat/jutsu check, teammate/classmate assist for bond gain, or safe-but-slower detour).
- **Idempotent Quest Credits (`S.quests.credits`):** Every accepted job instance receives a unique `instanceId = job.id + '_y' + curYear() + '_' + seq`. Completing it records `S.quests.paid[instanceId] = 1`. Retrying or reloading a completed instance **never** awards Quest Credits, XP, or ryō twice (matching `docs/QUESTS-RELEASE.md`).

### Reward Scaling Table by Rank Tier

| Rank Tier | Quest Credits | Base XP | Base Ryō | Typical Deadline | Action Cost |
|---|---:|---:|---:|---|---:|
| Academy / Childhood | `1–2 QC` | `25–55 XP` | `80–220 ryō` | Same Year (1 action) | 1 |
| Genin | `2–3 QC` | `60–110 XP` | `250–600 ryō` | Same Year or +1 Year | 1 |
| Chūnin / Sp. Jōnin | `3–5 QC` | `120–210 XP` | `700–1,600 ryō` | +1 Year | 1 |
| Jōnin | `5–8 QC` | `230–380 XP` | `2,000–4,500 ryō` | +1 to +2 Years | 1–2 |
| ANBU / Root | `6–10 QC` | `280–450 XP` | `3,000–6,500 ryō` | Same Year or +1 Year | 1–2 |
| Kage / Clan Head | `8–12 QC` | `350–550 XP` | `4,000–10,000 ryō` *(or Village Treasury)* | +1 to +2 Years | 1 `S.world.ap` or 1 Action |

### Canonical JS Object Schema (Drop-In for Quest Engine)

```js
/** @type {RepeatableJob} */
const EXAMPLE_JOB = {
  id: 'job_acad_01',
  title: 'Deliver the Clinic Supplies',
  wsTitle: 'Carry Poultices to the Field Apothecary',
  wsFlavor: 'Clan healers need fresh bandages before dusk; rival scouts watch the ford.',
  category: 'medic', // 'village' | 'clan' | 'civilian' | 'medic' | 'anbu' | 'kage'
  rankTier: 'academy', // 'academy' | 'genin' | 'chunin' | 'jonin' | 'anbu' | 'kage'
  minRank: 'child',
  wrRegionId: 'home', // 'home' resolves to WT_CAPR[S.village], or explicit WR id
  landmarkId: 'lm_konoha_clinic',
  deadlineYears: 0, // 0 = same year before Age Up
  complication: {
    title: 'Flooded Crossing at the Naka Ford',
    prompt: 'Heavy rain has washed out the footbridge. The clinic needs the crates before sundown.',
    paths: [
      { id: 'detour', label: 'Take the longer high-ridge path', check: { stat: 'stamina', dc: 28 }, note: 'Safe, costs +1 TE' },
      { id: 'classmate', label: 'Ask a classmate to help haul the crates', req: { hasClassmate: true }, bonus: { bond: +8 } },
      { id: 'jutsu', label: 'Cross using Water Walking or Wind/Earth jutsu', check: { stat: 'chakra_control', dc: 32 }, bonus: { xp: +15 } }
    ]
  },
  onFail: { rep: -2, log: 'You missed the deadline; the clinic assigned the delivery to another squad.' },
  rewards: { credits: 2, xp: 45, ryo: 160, bonus: '+3 Medic Standing / +8 Classmate Bond if assisted' }
};
```

---

## 2.2 Complete Repeatable Job Catalog (58 Concrete Jobs Across All 6 Rank Tiers)

> **Location Note:** `home` dynamically binds to the player's home village region (`WT_CAPR[S.village]`) and home landmark equivalent (e.g., Konoha Clinic → Suna Medical Dome / Kiri Infirmary / Clan Apothecary Tent in `warring`), so every village and era gets full coverage.

---

### Tier 1: Academy / Childhood (9 Jobs — `child` / `student` | WS: `Clan Child` / `Battlefield Initiate`)

#### 1. `job_acad_01` — Deliver the Clinic Supplies *(Flagship Release Job)*
- **Category:** `medic` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_konoha_clinic` / `lm_naka_river`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Carry Poultices to the Field Apothecary* — Haul boiled linen and clotting moss across the Naka creek before wounded clanmates bleed out.
- **Mid-Job Complication:** *Flooded Crossing* — Spring runoff covers the stepping stones.
  - (a) Take the longer high-ridge detour (`stamina >= 28`, `+1 TE`, safe).
  - (b) Call a classmate/sibling to form a rope chain (`+8 Bond`, guaranteed crossing).
  - (c) Channel chakra to your soles or shape a mud bridge (`chakra_control >= 32`, `+15 bonus XP`).
- **Failure Consequence:** Clinic reassigns the run to another squad; `-2 rep`, Journal logs missed delivery.
- **Rewards:** `2 QC` · `45 XP` · `160 ryō` · Bonus: `+3` Clinic trust (`+8` classmate bond if assisted).

#### 2. `job_acad_02` — Riverbank Stone-Scouting & Water Check
- **Category:** `village` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_naka_river`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Check the River Ford for Rival Tracks* — Pretend to skip stones while counting enemy boot-prints along the bank.
- **Mid-Job Complication:** *Stranger on the Far Bank* — A child from a rival clan/district is watching you from the reeds.
  - (a) Skip a stone across as a silent truce (`+6` cross-clan bond, unlocks rumor lead).
  - (b) Slip away unseen (`speed >= 26`, clean intel report).
  - (c) Toss a bluff kunai to drive them off (`taijutsu >= 28`, `+2` clan standing).
- **Failure Consequence:** False alarm filed; instructor docks `-1 rep`.
- **Rewards:** `1 QC` · `35 XP` · `100 ryō` · Bonus: `+2` Perception practice.

#### 3. `job_acad_03` — Sort the Clan Scroll Archive
- **Category:** `clan` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_senju_compound` / player's clan hall) | **Deadline:** Same Year
- **Warring States Equivalent:** *Re-ink the Bloodline Ledger* — Copy fading lineage tallies by candlelight before the elders inspect the war rolls.
- **Mid-Job Complication:** *Unsealed Forbidden Margin Note* — You find a loose page sketching an elder's private chakra trick.
  - (a) Hand it straight to the clan archivist (`+6` Clan Standing, `+1 QC`).
  - (b) Memorize the diagram before returning it (`intelligence >= 30`, `+20 XP`; failure costs `-4` Clan Standing).
  - (c) Ask an elder to explain it openly (`willpower >= 28`, unlocks mentor conversation).
- **Failure Consequence:** Ink-stained scrolls; elders assign extra chores (`-3` Clan Standing).
- **Rewards:** `1 QC` · `40 XP` · `110 ryō` · Bonus: `+4` Clan Standing.

#### 4. `job_acad_04` — Find the Daimyō Noble's Missing Cat (Tora-Class Errand)
- **Category:** `civilian` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_academy_memorial` / market district) | **Deadline:** Same Year
- **Warring States Equivalent:** *Recover the Clan Falcon* — Track a prized messenger hawk that snapped its tether near the timberline.
- **Mid-Job Complication:** *Rooftop Trap Wire* — The animal darts across an old practice ground strung with bell-wires.
  - (a) Vault cleanly over the wires (`speed >= 30`, zero scratches).
  - (b) Lure it down with dried fish/meat (`ryo -20`, guaranteed calm capture).
  - (c) Use a clone/distraction to corner it (`ninjutsu >= 28`, `+10 XP`).
- **Failure Consequence:** Scratched face (`-5 HP`), client pays half (`40 ryō`, `0 QC`).
- **Rewards:** `1 QC` · `30 XP` · `120 ryō` · Bonus: `+2 rep` with civilians.

#### 5. `job_acad_05` — Perimeter Lantern & Signal-Bell Watch
- **Category:** `village` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_hokage_tower` outer wall) | **Deadline:** Same Year
- **Warring States Equivalent:** *Palisade Torch Watch* — Keep the outer fire-pots lit on the clan stockade through a freezing drizzle.
- **Mid-Job Complication:** *Damp Oil & Approaching Footsteps* — Two lanterns gutter out as a hooded figure nears the gate.
  - (a) Spark the wick with a tiny Fire/friction trick (`chakra_control >= 26`, reveals friendly courier).
  - (b) Ring the warning bell immediately (safe, `+2` discipline, slight embarrassment if friendly).
  - (c) Challenge the figure from cover (`perception >= 30`, catches a petty thief for `+80 ryō` bounty).
- **Failure Consequence:** Fell asleep on watch; `-2 rep` and extra laps (`-4 HP`).
- **Rewards:** `1 QC` · `35 XP` · `100 ryō` · Bonus: `+1` Willpower.

#### 6. `job_acad_06` — Deliver Kunai Crates from the Weaponsmith
- **Category:** `civilian` | **Rank:** Academy / Childhood | **Location:** `home` (Market / Armory) | **Deadline:** Same Year
- **Warring States Equivalent:** *Haul Forged Arrowheads to the Armory* — Carry heavy iron bundles from the clan smithy to the vanguard wagons.
- **Mid-Job Complication:** *Split Crate on the Steep Cobbles* — A rusted clasp snaps, spilling steel across a crowded lane.
  - (a) Catch the sliding crate with raw strength (`strength >= 30`, smith tips `+50 ryō`).
  - (b) Clear pedestrians first and gather carefully (takes extra time, zero injury, `+2 rep`).
  - (c) Tie a quick wire-sling using ninja wire (`intelligence >= 26`, `+10 XP`).
- **Failure Consequence:** Chipped blades deducted from pay (`0 ryō`, `-1 rep`).
- **Rewards:** `1 QC` · `35 XP` · `130 ryō` · Bonus: `10%` discount at local smith this year.

#### 7. `job_acad_07` — Weed & Harvest the Medicinal Herb Terrace
- **Category:** `medic` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_konoha_clinic` garden) | **Deadline:** Same Year
- **Warring States Equivalent:** *Forage Blood-Moss in the Cedar Ravine* — Gather bitter styptic roots while avoiding venomous vipers.
- **Mid-Job Complication:** *Look-Alike Poison Spurge* — A deadly purple weed is tangled through the healing sage.
  - (a) Sort leaf-by-leaf with sharp eyes (`perception >= 30`, pristine harvest, `+1 QC`).
  - (b) Ask the senior herbalist to verify doubtful stems (safe, standard pay).
  - (c) Test the sap with a chakra-infused needle (`chakra_control >= 32`, `+15 XP`).
- **Failure Consequence:** Spoiled basket; `-5 HP` from skin rash, no bonus.
- **Rewards:** `1 QC` · `40 XP` · `110 ryō` · Bonus: `+1` free Antidote charge.

#### 8. `job_acad_08` — Paint & Repair the Academy Fence / Training Posts
- **Category:** `village` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_academy_memorial`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Replace Splintered Sparring Posts* — Reset cedar logs hammered to splinters by adult clan warriors.
- **Mid-Job Complication:** *Older Bullies Demand Your Paint & Tools* — Two cocky senior students try to shove you off the job.
  - (a) Stand your ground in a quick wooden-kunai spar (`taijutsu >= 30`, `+3 rep`).
  - (b) Turn it into a speed-painting wager (`speed >= 28`, they end up helping finish early).
  - (c) Fetch the duty chūnin/elder (safe, `+0` drama, standard pay).
- **Failure Consequence:** Unfinished posts; docked half pay (`50 ryō`).
- **Rewards:** `1 QC` · `35 XP` · `100 ryō` · Bonus: `+2` Taijutsu/Strength feel.

#### 9. `job_acad_09` — Carry Sealed Tea-House Messages for Village Elders
- **Category:** `clan` | **Rank:** Academy / Childhood | **Location:** `home` (`lm_hokage_tower` / clan teahouse) | **Deadline:** Same Year
- **Warring States Equivalent:** *Run Wax-Sealed War Tallies Between Elders* — Sprint between hilltop manors without letting rival ears hear the route.
- **Mid-Job Complication:** *Eavesdropper in the Alley* — A street peddler offers you sweet dango to "just glance at the seal."
  - (a) Refuse coldly and report the peddler (`willpower >= 26`, `+4 rep`, `+1 QC`).
  - (b) Feed them a harmless decoy rumor (`intelligence >= 32`, `+15 XP`).
  - (c) Bolt straight over the rooftops (`speed >= 28`, fast delivery).
- **Failure Consequence:** Compromised courier trust; `-4 rep`, locked out of elder errands for 1 year.
- **Rewards:** `2 QC` · `50 XP` · `180 ryō` · Bonus: `+3` Village/Clan Standing.

---

### Tier 2: Genin (10 Jobs — `genin` | WS: `Clan Warrior`)

#### 10. `job_genin_01` — Border Courier to the Next Province
- **Category:** `village` | **Rank:** Genin | **Location:** `fire_w` / adjacent home border (`lm_fire_temple`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Carry a Blood-Seal Dispatch to an Allied Clan* — Cross contested forest paths carrying a wooden tally stick.
- **Mid-Job Complication:** *Fogged Fork & Snapped Signpost* — Someone rotated the road marker toward bandit country.
  - (a) Read moss and sun-angle to stay true (`perception >= 38`, on time).
  - (b) Sprint the long loop once you spot fresh tracks (`stamina >= 40`, safe).
  - (c) Ambush the two decoy scouts waiting down the wrong trail (`C-rank` fight, `+150 ryō` loot).
- **Failure Consequence:** Late dispatch; `-3 rep`, pay halved.
- **Rewards:** `2 QC` · `75 XP` · `320 ryō` · Bonus: `+2` Village Standing.

#### 11. `job_genin_02` — Escort a Silk Merchant to Tanzaku Quarters
- **Category:** `civilian` | **Rank:** Genin | **Location:** `fire_n` (`lm_tanzaku_quarters`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Guard an Iron-Monger Wagon to the Market Crossroads* — Protect three mules of forged steel from starving ronin.
- **Mid-Job Complication:** *Toll-Bridge Extortion* — Four armed ronin block the wooden bridge demanding half the cargo.
  - (a) Drive them off with a coordinated squad/solo strike (`C-rank` combat).
  - (b) Negotiate a false "village tax receipt" bluff (`intelligence >= 42`, zero bloodshed).
  - (c) Lead the wagon across the shallow rapids downstream (`chakra_control >= 40`, `-10%` cargo risk).
- **Failure Consequence:** Cargo looted; client files complaint (`-4 rep`, `0 ryō`).
- **Rewards:** `2 QC` · `85 XP` · `420 ryō` · Bonus: `+3 rep` with merchants.

#### 12. `job_genin_03` — Clear Bandit Camp in the Southern Hills
- **Category:** `village` | **Rank:** Genin | **Location:** `fire_s` (`lm_fire_capital` outskirts) | **Deadline:** Same Year
- **Warring States Equivalent:** *Sweep Deserters from Clan Farmland* — Clear rogue spearmen burning your clan's rice terraces.
- **Mid-Job Complication:** *Hostage Farmer Tied Near the Fire* — Charging straight in risks the captive.
  - (a) Sneak behind the tent and cut the ropes first (`speed >= 42`, hostage saved, `+4 rep`).
  - (b) Cast a blinding genjutsu/smoke screen (`genjutsu >= 38`, clean capture).
  - (c) Challenge the bandit chief to a 1v1 duel (`C-rank` fight, bandits scatter on win).
- **Failure Consequence:** Forced retreat (`-15 HP`), bandits relocate (`-3 rep`).
- **Rewards:** `3 QC` · `95 XP` · `450 ryō` · Bonus: `+4 rep` if hostage unharmed.

#### 13. `job_genin_04` — Field-Medic Triage at a Flooded Farming Village
- **Category:** `medic` | **Rank:** Genin | **Location:** `rivers` (`lm_rivers_crossing`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Tend Wounded Clan Foragers After a Skirmish* — Stabilize three bleeding scouts in a rain-soaked cave.
- **Mid-Job Complication:** *Tainted Well Water* — Fever spreads faster than your bandages can keep up.
  - (a) Boil & filter water with Fire/Earth jutsu (`ninjutsu >= 40`, halts outbreak).
  - (b) Run an intense triage rotation (`field_triage` minigame, `+25 bonus XP`).
  - (c) Send a runner to the nearest village clinic (`+1 TE`, saves everyone with lower pay).
- **Failure Consequence:** Casualties rise; `-4 rep`, `+2 trauma`.
- **Rewards:** `2 QC` · `90 XP` · `340 ryō` · Bonus: `+4` Medic Standing.

#### 14. `job_genin_05` — Patrol the Chakra-Wire Perimeter
- **Category:** `village` | **Rank:** Genin | **Location:** `home` (`lm_forest_of_death` outer fence) | **Deadline:** Same Year
- **Warring States Equivalent:** *Check the Pit-Traps Around the Clan Palisade* — Reset deadfall snares and check for rival tunnelers.
- **Mid-Job Complication:** *Freshly Cut Wire & Glowing Footprints* — A wild boar—or a spy—tripped Sector 4.
  - (a) Track the trail carefully (`track_trail` minigame; catches a minor spy for `+1 QC`).
  - (b) Repair the seal-wire immediately and alert Jōnin patrol (safe, standard pay).
  - (c) Set a counter-ambush in the canopy (`perception >= 42`, `C-rank` fight).
- **Failure Consequence:** Perimeter breach blamed on your shift (`-3 rep`).
- **Rewards:** `2 QC` · `70 XP` · `280 ryō` · Bonus: `+1 QC` if spy caught.

#### 15. `job_genin_06` — Guard a Clan Shrine Pilgrimage
- **Category:** `clan` | **Rank:** Genin | **Location:** `home` (`lm_uchiha_naka_shrine` / ancestral shrine) | **Deadline:** Same Year
- **Warring States Equivalent:** *Escort Clan Elders to the Ancestral Burial Mound* — Stand watch while elders burn incense on contested ground.
- **Mid-Job Complication:** *Rival Clan Scouts Taunt from the Ridge* — They haven't drawn steel yet, but their bows are strung.
  - (a) Hold iron discipline until the rite finishes (`willpower >= 40`, `+5` Clan Standing).
  - (b) Drive them off before they ruin the prayer (`C-rank` skirmish, `+20 XP`).
  - (c) Signal a smoke decoy to make your guard look twice as large (`intelligence >= 38`, rivals withdraw).
- **Failure Consequence:** Rite interrupted; `-5` Clan Standing.
- **Rewards:** `2 QC` · `80 XP` · `300 ryō` · Bonus: `+5` Clan Standing.

#### 16. `job_genin_07` — Track a Missing Peddler Through Otafuku Woods
- **Category:** `civilian` | **Rank:** Genin | **Location:** `fire_w` (`lm_fire_temple` woods) | **Deadline:** Same Year
- **Warring States Equivalent:** *Find a Lost Salt-Carrier Before Nightfall* — Follow overturned baskets before wolves or rival scouts find him.
- **Mid-Job Complication:** *Pack of Ninja Hounds / Giant Wolves* — The peddler is treed above four snarling beasts.
  - (a) Scatter the pack with a loud chakra burst (`ninjutsu >= 38`, clean rescue).
  - (b) Fight them back with taijutsu (`strength >= 40`, `-8 HP` on fail).
  - (c) Drop smoke bombs and haul him across the branches (`speed >= 40`, zero combat).
- **Failure Consequence:** Peddler rescued by another squad; `-2 rep`, `0 ryō`.
- **Rewards:** `2 QC` · `80 XP` · `360 ryō` · Bonus: `+1` free Smoke Bomb kit.

#### 17. `job_genin_08` — Defend a Border Farmstead from Night Raiders
- **Category:** `civilian` | **Rank:** Genin | **Location:** `hotspr` (`lm_yugakure_onsen` valley) | **Deadline:** Same Year
- **Warring States Equivalent:** *Hold a Tribute Granary Through the Moonless Night* — Keep desperate rival foragers from torching winter rice.
- **Mid-Job Complication:** *Fire Arrows Hit the Barn Roof* — You must choose between the flames and the raiders.
  - (a) Douse the roof with Water/Earth jutsu then counterattack (`chakra_control >= 42`, full victory).
  - (b) Rally the farmers into a bucket brigade while you hold the gate (`C-rank` fight, `+5 rep`).
  - (c) Let the outer shed burn to trap the raiders in the yard (`intelligence >= 40`, raiders captured, `-50 ryō` repair).
- **Failure Consequence:** Granary lost; `-4 rep`, `-12 HP`.
- **Rewards:** `3 QC` · `100 XP` · `480 ryō` · Bonus: `+4 rep` in border towns.

#### 18. `job_genin_09` — Collect Venom Glands from Forest of Death Vipers
- **Category:** `medic` | **Rank:** Genin | **Location:** `konoha` (`lm_forest_of_death` outer rim) | **Deadline:** Same Year
- **Warring States Equivalent:** *Harvest Antivenom Sacs in the Giant-Beast Wildwood* — Gather fresh venom for clan poison-resistance salves.
- **Mid-Job Complication:** *Territorial Giant Centipede* — The viper nest is inside a much larger predator's hollow.
  - (a) Mask your scent and slip out with the vials (`speed >= 42`, clean).
  - (b) Stun the centipede with a flash/explosive tag (`ninjutsu >= 40`, `+20 XP`).
  - (c) Fight it head-on with your squad (`C-rank` boss fight, rare carapace `+150 ryō`).
- **Failure Consequence:** Mild envenomation (`-12 HP`), vials shattered.
- **Rewards:** `2 QC` · `95 XP` · `400 ryō` · Bonus: `+3` Medic Standing.

#### 19. `job_genin_10` — Assist the Bridge Carpenters at Wave Coast
- **Category:** `civilian` | **Rank:** Genin | **Location:** `fire_s` (`lm_wave_bridge`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Fortify the Smuggler Ferry Pier* — Lash cedar pilings in waist-deep surf while watching for Mist raiders.
- **Mid-Job Complication:** *Sabotaged Crane Rope* — A heavy timber beam snaps loose above two workers.
  - (a) Catch the beam with chakra-enhanced grip (`strength >= 42`, saves both, `+5 rep`).
  - (b) Tackle the workers clear into the water (`speed >= 38`, safe, `-5 HP`).
  - (c) Spot the saboteur fleeing along the rocks and pursue (`perception >= 42`, `+1 QC`).
- **Failure Consequence:** Construction delayed; `-3 rep`, reduced pay.
- **Rewards:** `2 QC` · `85 XP` · `380 ryō` · Bonus: `+4 rep` with Wave locals.

---

### Tier 3: Chūnin / Special Jōnin (10 Jobs — `chunin` / `spjonin` | WS: `War Captain`)

#### 20. `job_chunin_01` — Armored Caravan Escort Across Land of Rivers
- **Category:** `civilian` | **Rank:** Chūnin | **Location:** `rivers` (`lm_rivers_crossing`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Escort a Daimyō Gold-Bully Train* — Guard three ironbound chests of war stipends through lawless river rapids.
- **Mid-Job Complication:** *Ambush at the Foggy Gorge* — Six missing-nin drop smoke tags from both cliff walls.
  - (a) Lead your squad in a counter-charge (`B-rank` squad battle, clutch carry enabled).
  - (b) Lay a decoy wagon and slip the real chest across the ford (`intelligence >= 54`, zero cargo loss).
  - (c) Break their genjutsu spotter first to shatter the ambush (`genjutsu >= 52`, `+30 XP`).
- **Failure Consequence:** Half the gold stolen; `-6 rep`, client blacklists your squad for 2 years.
- **Rewards:** `3 QC` · `150 XP` · `950 ryō` · Bonus: `+5 rep` with Trade Guilds.

#### 21. `job_chunin_02` — Rival-Border Reconnaissance & Troop Count
- **Category:** `village` | **Rank:** Chūnin | **Location:** `kusa` (`lm_kannabi_bridge` ridge) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Scout Rival Clan War-Camps Before Dawn* — Map tent counts and supply carts behind enemy pickets.
- **Mid-Job Complication:** *Sensor-Ninja Sweep* — A rival sensory patrol pulses chakra through your ridge.
  - (a) Suppress your chakra signature to zero (`chakra_control >= 56`, undetected).
  - (b) Trigger a wild-animal stampede to mask your withdrawal (`intelligence >= 52`, clean escape).
  - (c) Silence the sensor before they flare a signal (`B-rank` duel, high-value cipher loot `+250 ryō`).
- **Failure Consequence:** Cover blown; `-18 HP` fleeing border hounds, `-4 rep`.
- **Rewards:** `4 QC` · `170 XP` · `1,100 ryō` · Bonus: Unlocks `+1` Spy Intel on target `WR` region.

#### 22. `job_chunin_03` — Emergency Bridge Repair / Demolition Under Fire
- **Category:** `village` | **Rank:** Chūnin | **Location:** `kusa` (`lm_kannabi_bridge`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Burn the Timber Span Behind Retreating Clanmates* — Rig oil and paper bombs before rival vanguard spears cross.
- **Mid-Job Complication:** *Damp Explosive Tags & Incoming Volley* — Rain ruins half your detonators as enemy archers close in.
  - (a) Ignite the charges manually with Fire/Lightning release (`ninjutsu >= 56`, clean collapse).
  - (b) Hold the choke point while your sappers re-rig the seals (`B-rank` fight, `+1 QC`).
  - (c) Shatter the keystone pillar with raw taijutsu impact (`strength >= 58`, `-10 HP`, instant success).
- **Failure Consequence:** Enemy crosses intact; war momentum drops (`-5 rep`).
- **Rewards:** `4 QC` · `180 XP` · `1,200 ryō` · Bonus: `+1` War Merit.

#### 23. `job_chunin_04` — Medical Supply Convoy to the Ame Front
- **Category:** `medic` | **Rank:** Chūnin | **Location:** `ame` (`lm_ame_rain_front`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Smuggle Antidotes to a Besieged Clan Redoubt* — Slip poison salves through torrential marsh rain.
- **Mid-Job Complication:** *Poison-Mist Pocket in the Trench* — A lingering salamander/puppet toxin blocks the supply road.
  - (a) Neutralize the mist with Wind release or medical chakra (`chakra_control >= 55`, zero casualties).
  - (b) Fit cloth respirators and sprint through the pocket (`stamina >= 56`, `-8 HP`, on time).
  - (c) Take the flooded sewer culvert around the trench (`perception >= 52`, `+1 TE`, safe).
- **Failure Consequence:** Convoy spoiled; frontline hospital suffers (`-5 rep`, `-4` Medic Standing).
- **Rewards:** `4 QC` · `175 XP` · `1,150 ryō` · Bonus: `+6` Medic Standing.

#### 24. `job_chunin_05` — Escort a Clan Envoy to a Rival Compound
- **Category:** `clan` | **Rank:** Chūnin | **Location:** `fire_s` (`lm_fire_capital` / rival estate) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Carry a Truce Banner to a Blood-Feud Rival* — Protect your elder while parleying under a single cedar tree.
- **Mid-Job Complication:** *Hotheaded Rival Heir Provokes a Duel* — A rival youth draws steel, hoping to wreck the truce.
  - (a) Disarm them non-lethally in two moves (`taijutsu >= 56`, truce signed, `+6` Clan Standing).
  - (b) Shame them publicly with razor-sharp diplomacy (`intelligence >= 54`, `+4 rep`).
  - (c) Absorb their first strike to prove your clan's restraint (`willpower >= 58`, `-10 HP`, `+1 QC`).
- **Failure Consequence:** Parley collapses into skirmish; `-6` Clan Standing.
- **Rewards:** `3 QC` · `160 XP` · `900 ryō` · Bonus: `+6` Clan Standing & `+5` rival clan relations.

#### 25. `job_chunin_06` — Intercept a Spy Dead-Drop in Tanzaku Quarters
- **Category:** `village` | **Rank:** Chūnin | **Location:** `fire_n` (`lm_tanzaku_quarters`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Catch a Traitor Selling Clan Patrol Maps* — Stake out a lantern inn where a mole meets a rival broker.
- **Mid-Job Complication:** *Double-Decoy Swap in a Crowded Gambling Hall* — Two identical cloaked couriers exit opposite doors.
  - (a) Spot the real courier by gait and chakra residue (`perception >= 56`, clean capture).
  - (b) Split your team to tail both (`squad` check, catches both for `+300 ryō`).
  - (c) Seal the tavern doors with a quick barrier (`seal_crack` minigame, forces surrender).
- **Failure Consequence:** Intel leaks to rival village; `-5 rep`.
- **Rewards:** `4 QC` · `165 XP` · `1,050 ryō` · Bonus: `+1` Counter-Intel flag.

#### 26. `job_chunin_07` — Enforce a Plague-Ward Quarantine in Hot Springs
- **Category:** `medic` | **Rank:** Chūnin | **Location:** `hotspr` (`lm_yugakure_onsen`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Contain a Swamp-Fever Outbreak in a Clan Valley* — Keep panicked travelers from spreading chakra-draining fever.
- **Mid-Job Complication:** *Armed Smugglers Try to Break the Cordon* — A merchant lord bribes guards to let his sick carriage pass.
  - (a) Expose the bribe and quarantine the carriage peacefully (`willpower >= 54`, `+5 rep`).
  - (b) Subdue his hired ronin guards (`B-rank` fight, confiscates `+350 ryō` fine).
  - (c) Treat the sick passengers on the spot so they can pass safely (`field_triage` minigame, `+1 QC`).
- **Failure Consequence:** Outbreak spreads to neighboring province; `-6 rep`.
- **Rewards:** `3 QC` · `160 XP` · `980 ryō` · Bonus: `+5` Medic Standing.

#### 27. `job_chunin_08` — Recover a Stolen Clan Heirloom from Desert Bandits
- **Category:** `clan` | **Rank:** Chūnin | **Location:** `wind_e` (`lm_demon_desert`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Reclaim a Fallen Ancestor's Blade from Sand Raiders* — Track looters across wind-scoured dunes.
- **Mid-Job Complication:** *Sudden Sandstorm Blinds the Oasis* — Visibility drops to five paces while puppet traps click awake.
  - (a) Navigate by wind-sound and chakra sense (`perception >= 55`, bypasses traps).
  - (b) Shelter behind an Earth wall until the storm breaks (`ninjutsu >= 52`, `+1 TE`, safe).
  - (c) Rush the raider tent while they think nobody can move (`B-rank` fight, `+25 XP`).
- **Failure Consequence:** Heirloom sold on the black market; `-8` Clan Standing.
- **Rewards:** `4 QC` · `185 XP` · `1,300 ryō` · Bonus: `+8` Clan Standing.

#### 28. `job_chunin_09` — Maritime Smuggler Sweep Off Kirigakure Cove
- **Category:** `village` | **Rank:** Chūnin | **Location:** `water_s` (`lm_kiri_cove`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Board a Pirate Junk Running Stolen Steel* — Leap from rowboats onto an armed merchant hull in thick mist.
- **Mid-Job Complication:** *Hidden Mist Genjutsu & Explosive Hull* — The captain threatens to blow the powder kegs with hostages below deck.
  - (a) Snuff the fuse with Water/Speed before it sparks (`speed >= 58`, ship captured intact, `+400 ryō`).
  - (b) Break the mist illusion to locate the captain instantly (`genjutsu >= 54`, `B-rank` duel).
  - (c) Evacuate the hostages overboard first and let the hulk sink (safe, `+4 rep`, standard pay).
- **Failure Consequence:** Smugglers escape into fog; `-4 rep`, `-15 HP`.
- **Rewards:** `4 QC` · `175 XP` · `1,250 ryō` · Bonus: `+3 rep` with Naval/Harbor officials.

#### 29. `job_chunin_10` — Proctor & Secure the Forest of Death Survival Stage
- **Category:** `village` | **Rank:** Chūnin | **Location:** `konoha` (`lm_forest_of_death`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Oversee the Clan Rite-of-Passage Hunt* — Keep initiate squads alive without interfering unless a lethal beast strikes.
- **Mid-Job Complication:** *Unregistered Impostor Squad Inside Sector 44* — Three foreign spies slipped in wearing stolen headbands.
  - (a) Track and intercept them before they reach the genin (`B-rank` fight, `+1 QC`, `+6 rep`).
  - (b) Seal the central tower and alert the Jōnin Proctor (safe, standard pay).
  - (c) Shadow them silently to learn who sent them (`stealth_infil` minigame, grants Spy Intel).
- **Failure Consequence:** Genin injured on your watch; `-5 rep`.
- **Rewards:** `3 QC` · `155 XP` · `900 ryō` · Bonus: `+5` Village Standing.

---

### Tier 4: Jōnin (10 Jobs — `jonin` | WS: `Clan Heir`)

#### 30. `job_jonin_01` — Hunt an A-Rank Bingo-Book Rogue Ninja
- **Category:** `village` | **Rank:** Jōnin | **Location:** `fire_n` (`lm_final_valley` / border crags) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Slay a Notorious Oathbreaker Warlord* — Track a blood-soaked mercenary captain with a bounty on his head.
- **Mid-Job Complication:** *Rogue Uses Civilian Inn as Human Shield* — They have wired explosive tags under the floorboards.
  - (a) Disarm the master seal silently before engaging (`seal_crack` minigame, then `A-rank` duel).
  - (b) Draw them out to the waterfall with a high-stakes challenge (`willpower >= 68`, clean 1v1 `A-rank` duel).
  - (c) Evacuate the inn with clones while eating the first volley (`speed >= 70`, `-12 HP`, `+8 rep`).
- **Failure Consequence:** Target flees to another land; `-8 rep`, `-22 HP`.
- **Rewards:** `6 QC` · `310 XP` · `3,200 ryō` · Bonus: `+1` A/S-Rank Mission Merit & `+6 rep`.

#### 31. `job_jonin_02` — High-Value Prisoner Transfer to Land of Iron
- **Category:** `village` | **Rank:** Jōnin | **Location:** `frost` (`lm_iron_summit`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Deliver a Captured Rival Heir to Neutral Arbitration* — March a chakra-shackled noble across snow passes while their clan hunts you.
- **Mid-Job Complication:** *Blizzard Rescue Ambush by Rival Elite Squad* — Four masked rescuers strike at the suspension bridge.
  - (a) Fight the full rescue squad head-on (`A-rank` squad battle, clutch carry enabled).
  - (b) Reinforce the prisoner's suppression seal and vanish into an ice cave (`chakra_control >= 70`, zero losses).
  - (c) Call the neutral Iron Samurai patrol with a flare (`+1 TE`, safe delivery, `-500 ryō` fee).
- **Failure Consequence:** Prisoner escapes; diplomatic embarrassment (`-10 rep`).
- **Rewards:** `6 QC` · `300 XP` · `3,000 ryō` · Bonus: `+5` Iron/Allied Standing.

#### 32. `job_jonin_03` — Frontline Counter-Ambush at Western Earth Crags
- **Category:** `village` | **Rank:** Jōnin | **Location:** `earth_e` (`lm_earth_crags`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Shatter a Rival Clan Flanking Column* — Lead a vanguard strike into canyon cliffs before they encircle your main force.
- **Mid-Job Complication:** *Earth-Release Rockslide Splits Your Squad* — Your teammates are pinned under a second ridge ambush.
  - (a) Break through solo and carry the fight (`A-rank` clutch battle, `+10` Squad Bond).
  - (b) Collapse the enemy's own cliff overhang with heavy ninjutsu (`ninjutsu >= 72`, instant rout).
  - (c) Pull your wounded unit back to the pass and regroup (safe, partial pay `1,200 ryō`).
- **Failure Consequence:** Frontline pushed back; `-25 HP`, `-6 rep`.
- **Rewards:** `7 QC` · `340 XP` · `3,500 ryō` · Bonus: `+2` War Merit.

#### 33. `job_jonin_04` — Reinforce Village Barrier-Seals Against Infiltration
- **Category:** `clan` | **Rank:** Jōnin | **Location:** `uzu` / `home` (`lm_uzushio_harbor` or home barrier tower) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Inscribe Seal-Reinforced Compound Walls* — Anchor blood-ink barrier arrays around the clan fortress.
- **Mid-Job Complication:** *Ancient Seal Array Rejects Unbalanced Chakra* — A surge threatens to shatter the central pillar.
  - (a) Stabilize the matrix with precision fūinjutsu (`seal_crack` minigame, `+40 XP`, `+1 QC`).
  - (b) Channel massive raw chakra to force the lock (`chakra_reserve >= 74`, `-10 HP`, succeeds).
  - (c) Pair with a clan elder to share the load (`+8` Clan Standing, standard reward).
- **Failure Consequence:** Barrier weakened for 1 year; `-5` Clan Standing.
- **Rewards:** `5 QC` · `280 XP` · `2,600 ryō` · Bonus: `+6` Clan Standing & compound defense boost.

#### 34. `job_jonin_05` — Personal Bodyguard to the Fire Daimyō
- **Category:** `civilian` | **Rank:** Jōnin | **Location:** `fire_s` (`lm_fire_capital`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Stand Guard at a Warlord's Banquet* — Watch the wine cups and ceiling rafters while rival envoys smile.
- **Mid-Job Complication:** *Poisoned Incense & Ceiling Assassin* — Sweet smoke numbs the courtiers as a blade drops from the rafters.
  - (a) Intercept the assassin mid-air (`speed >= 72`, `A-rank` duel, Daimyō awards `+1,000 ryō` bonus).
  - (b) Clear the hall with a Wind blast and evacuate the Daimyō (`ninjutsu >= 68`, safe).
  - (c) Identify the traitor courtier who lit the burner (`perception >= 70`, `+1 QC`, political leverage).
- **Failure Consequence:** Daimyō wounded; massive scandal (`-12 rep`, `0 ryō`).
- **Rewards:** `6 QC` · `310 XP` · `3,800 ryō` · Bonus: `+8 rep` with Noble Court.

#### 35. `job_jonin_06` — Burn Enemy Supply Lines Behind the Front
- **Category:** `village` | **Rank:** Jōnin | **Location:** `iwa` / `suna` / `kumo` *(enemy border region)* | **Deadline:** +1 Year
- **Warring States Equivalent:** *Night-Raid a Rival Clan's Rice & Kunai Depot* — Slip past watchfires to starve an invading army.
- **Mid-Job Complication:** *Depot Is Guarded by a Canon-Tier Commander* — Patrol rotation doubled unexpectedly.
  - (a) Slip in disguised as a quartermaster and plant timed fire-seals (`stealth_infil` minigame, zero fight).
  - (b) Duel the depot captain to buy your squad 60 seconds (`A-rank` duel, `+1 QC`).
  - (c) Poison the pack-mules' fodder from afar and withdraw (partial sabotage, `2,000 ryō`, low risk).
- **Failure Consequence:** Spotted and hunted across the border (`-22 HP`, `-5 rep`).
- **Rewards:** `7 QC` · `330 XP` · `3,400 ryō` · Bonus: Weakens enemy front strength in `S.world.wars`.

#### 36. `job_jonin_07` — Recover a Forbidden Scroll from Whirlpool Ruins
- **Category:** `clan` | **Rank:** Jōnin | **Location:** `uzu` (`lm_uzushio_harbor`) | **Deadline:** +2 Years
- **Warring States Equivalent:** *Raid a Sunken Sealmaster Vault* — Brave lethal whirlpools to claim an ancient scroll before rival hunters do.
- **Mid-Job Complication:** *Rival Hunter-Nin Team Reaches the Vault Simultaneously* — The sea-cave is flooding with the tide.
  - (a) Defeat the rival team before the water seals the exit (`A-rank` fight, keeps scroll).
  - (b) Trigger a Uzumaki barrier trap to seal them inside while you escape (`intelligence >= 70`, clean).
  - (c) Offer a tense split—take the primary scroll, leave minor artifacts (`willpower >= 66`, avoids injury).
- **Failure Consequence:** Scroll lost to rival nation; `-8 rep`, `-18 HP`.
- **Rewards:** `7 QC` · `350 XP` · `3,600 ryō` · Bonus: `+1` Skill Point or rare Seal lead.

#### 37. `job_jonin_08` — Emergency Poison-Antidote Synthesis & Field Extraction
- **Category:** `medic` | **Rank:** Jōnin | **Location:** `suna` / `ame` (`lm_suna_tower` / `lm_ame_rain_front`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Brew Counter-Toxin Against a Rival Clan's Secret Venom* — Save a poisoned War Captain before the toxin stops their heart.
- **Mid-Job Complication:** *Unknown Puppet/Salamander Compound* — Standard antidotes accelerate the paralysis.
  - (a) Isolate the toxin with micro-chakra extraction (`field_triage` minigame DC 70, saves patient & creates recipe).
  - (b) Raid the enemy's field apothecary for the base reagent (`speed >= 70`, `A-rank` skirmish, `+1 QC`).
  - (c) Put the patient into chakra-stasis and rush them to Konoha/Suna hospital (`+2 TE`, safe).
- **Failure Consequence:** Patient suffers permanent injury; `-6` Medic Standing, `-4 rep`.
- **Rewards:** `6 QC` · `300 XP` · `2,800 ryō` · Bonus: `+8` Medic Standing.

#### 38. `job_jonin_09` — Investigate Chakra-Armor Smuggling in Land of Snow
- **Category:** `village` | **Rank:** Jōnin | **Location:** `snow` (`lm_snow_citadel`) | **Deadline:** +2 Years
- **Warring States Equivalent:** *Seize Cold-Iron Forges in the Frozen North* — Stop a rogue smith from arming rival warlords with chakra-deflecting mail.
- **Mid-Job Complication:** *Whiteout Blizzard & Armored Enforcers* — Standard elemental jutsu bounces off their chestplates.
  - (a) Shatter the armor with pure taijutsu / shockwaves (`taijutsu >= 72`, `A-rank` fight).
  - (b) Overload their chakra-batteries with precision Lightning/Seal strikes (`chakra_control >= 72`, `+1 QC`).
  - (c) Collapse the geothermal conduit to freeze their engines (sabotage win, `+2,600 ryō`).
- **Failure Consequence:** Shipments slip south; `-18 HP` frostbite, `-5 rep`.
- **Rewards:** `6 QC` · `320 XP` · `3,400 ryō` · Bonus: `+1` Cold-Iron Armor charm (`-5%` jutsu damage for 1 year).

#### 39. `job_jonin_10` — Mentorship Trial: Lead a Genin Cell Through a Live B-Rank Crisis
- **Category:** `village` | **Rank:** Jōnin | **Location:** `fire_s` (`lm_wave_bridge`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Blood-Baptize Young Clan Initiates on a Real Raid* — Keep three teenagers alive when a routine patrol turns into a lethal clash.
- **Mid-Job Complication:** *Enemy Jōnin Ambushes Your Rookies* — Your students freeze under killing intent.
  - (a) Step in front and solo the enemy Jōnin (`A-rank` duel, `+12` Squad Bond, `+1 QC`).
  - (b) Call out a formation that lets your rookies break the flank (`intelligence >= 70`, huge team growth).
  - (c) Pop smoke and extract the rookies intact (safe, `+4` loyalty, half ryō).
- **Failure Consequence:** Student severely wounded; `-8 rep`, `+4 trauma`.
- **Rewards:** `6 QC` · `290 XP` · `2,500 ryō` · Bonus: `+10` Squad Bond & `+6 rep`.

---

### Tier 5: ANBU / Root / Black Ops (9 Jobs — `anbu` | WS: `Shadow Blade`)

#### 40. `job_anbu_01` — Silent Elimination of a Rogue War-Broker
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `ame` (`lm_ame_rain_front`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Shadow-Blade Hit on a Rival Clan Quartermaster* — Silence a broker selling poison to your clan's enemies without leaving a trace.
- **Mid-Job Complication:** *Body Double & Sensor-Rain Alarm* — The man in the bedroom is a hired decoy; the real target is boarding a canal skiff.
  - (a) Catch the skiff in total silence (`speed >= 76`, zero witnesses, `+1 QC`).
  - (b) Interrogate the decoy for the buyer's name first (`genjutsu >= 72`, grants Spy Intel + `A-rank` fight).
  - (c) Abort and plant a tracking insect/seal on the skiff (safe, extends deadline +1 year, reduced ryō).
- **Failure Consequence:** Diplomatic incident; Kage disavows you (`-10 rep`, `-20 HP`).
- **Rewards:** `8 QC` · `380 XP` · `4,800 ryō` · Bonus: `+1` Black-Ops Merit.

#### 41. `job_anbu_02` — Interrogate a Captured Enemy Double-Agent
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `home` (`lm_root_hq` / T&I cell) | **Deadline:** Same Year
- **Warring States Equivalent:** *Break a Captured Rival Spy Before Dawn* — Extract the timing of an imminent night-raid before the prisoner bites a poison tooth.
- **Mid-Job Complication:** *Mental Barrier Seal Triggers on Probing* — Pushing too hard will wipe the agent's memory.
  - (a) Peel the seal layer by layer with genjutsu/Yamanaka technique (`genjutsu >= 74`, full intel extracted).
  - (b) Offer a secret immunity deal for their family (`intelligence >= 72`, turns them into a double-agent, `+1 QC`).
  - (c) Crack the tongue-seal mechanically (`seal_crack` minigame DC 75, risky).
- **Failure Consequence:** Prisoner dies with secrets intact; enemy raid hits unwarned (`-8 rep`).
- **Rewards:** `7 QC` · `350 XP` · `3,800 ryō` · Bonus: Reveals enemy ambush in `S.world.warn`.

#### 42. `job_anbu_03` — Hunter-Nin Corpse & Kekkei-Genkai Disposal
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `kiri` / `kusa` (`lm_kiri_cove` / border field) | **Deadline:** Same Year
- **Warring States Equivalent:** *Recover a Fallen Clanmate's Eyes Before Looters Arrive* — Reach a dead bloodline warrior before enemy anatomists harvest their body.
- **Mid-Job Complication:** *Foreign Black-Ops Squad Arrives at the Exact Same Minute* — They want the bloodline eyes too.
  - (a) Eliminate the rival hunter-nin squad (`S-rank` fight, preserves bloodline secret, `+2 QC`).
  - (b) Trigger an instant cremation seal and vanish in mist (`chakra_control >= 74`, secret safe, zero loot).
  - (c) Bluff with a trapped corpse decoy while extracting the real body (`intelligence >= 74`, clean win).
- **Failure Consequence:** Bloodline secret compromised; `-12` Clan/Village Standing.
- **Rewards:** `8 QC` · `400 XP` · `5,000 ryō` · Bonus: `+10` Clan Standing & prevents enemy bloodline theft.

#### 43. `job_anbu_04` — Root Black-Bag Retrieval from Otogakure Lab
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `oto` (`lm_oto_lab`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Steal Forbidden Scroll Prototypes from a Rival Hermit* — Infiltrate an underground laboratory without waking the test subjects.
- **Mid-Job Complication:** *Unstable Curse-Seal Experiment Breaks Containment* — A berserk prisoner blocks the exit shaft.
  - (a) Put the subject down swiftly (`A-rank` fight, recovers bonus research notes `+1,200 ryō`).
  - (b) Re-seal their collar with fūinjutsu (`seal_crack` minigame, saves their life, `+1 QC`).
  - (c) Blow an alternate vent shaft and slip out through the rice paddies (`ninjutsu >= 74`, clean escape).
- **Failure Consequence:** Lab locks down; `-25 HP`, Root reprimand (`-6 rep`).
- **Rewards:** `9 QC` · `420 XP` · `5,500 ryō` · Bonus: Unlocks forbidden-tech research lead.

#### 44. `job_anbu_05` — Surveillance of a Suspected Coup Conclave
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `home` (`lm_uchiha_naka_shrine` / noble estate) | **Deadline:** Same Year
- **Warring States Equivalent:** *Eavesdrop on Rebel Clan Elders Plotting a Takeover* — Hide in the rafters above a sealed room where warlords plot to overthrow your Clan Head.
- **Mid-Job Complication:** *An Elder With Sharp Dōjutsu / Sensory Skill Glances Up* — One heartbeat out of place blows your cover.
  - (a) Hold absolute chakra silence and wait out the scan (`chakra_control >= 78`, full transcript).
  - (b) Drop a silent genjutsu ripple on the lantern flame to break their line of sight (`genjutsu >= 74`, safe).
  - (c) Exfiltrate early with partial evidence (safe, half pay, no bloodshed).
- **Failure Consequence:** Caught spying; sparks clan hostility (`-10` Clan Standing, `-18 HP`).
- **Rewards:** `7 QC` · `360 XP` · `4,200 ryō` · Bonus: Political leverage flag for Kage/Coup arcs.

#### 45. `job_anbu_06` — Infiltrate a Rival Kage Summit / War Council
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `kumo` / `iwa` (`lm_kumo_spire` / `lm_iwa_citadel`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Slip Into an Enemy Warlord Alliance Parley* — Pose as a tea-bearer to copy the enemy's spring invasion map.
- **Mid-Job Complication:** *Gate Captain Demands a Spoken Clan Passphrase* — The daily cipher changed an hour ago.
  - (a) Read the captain's mind/lips from the guard before you (`perception >= 78`, seamless entry).
  - (b) Knock out a late courier in the stairwell and take their sealed token (`stealth_infil` minigame, `+1 QC`).
  - (c) Scale the outer storm cliff instead of using the gate (`stamina >= 76`, `-10 HP`, skips gate).
- **Failure Consequence:** Exposed inside enemy capital; brutal escape fight (`-30 HP`, `-8 rep`).
- **Rewards:** `10 QC` · `450 XP` · `6,200 ryō` · Bonus: Plants permanent Spy Network in target `WR` region.

#### 46. `job_anbu_07` — Erase a Compromised Spy-Ring Safe House
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `taki` (`lm_taki_shrine` outskirts) | **Deadline:** Same Year
- **Warring States Equivalent:** *Burn a Blown Informant's Hut Before Enemy Trackers Arrive* — Extract a loyal sleeper agent and destroy every cipher ledger.
- **Mid-Job Complication:** *Sleeper Agent Refuses to Leave Their Local Family* — Enemy hounds are ten minutes down the gorge.
  - (a) Extract the entire family using speed/clones (`speed >= 76`, `+8 rep`, `+1 QC`).
  - (b) Fake their deaths with transformed decoys so they can slip out later (`intelligence >= 76`, clean).
  - (c) Follow strict black-ops protocol—take the ledgers only and burn the house (`-4 happiness`, `+3,500 ryō`).
- **Failure Consequence:** Cipher ledgers captured; Spy Network disabled for 2 years.
- **Rewards:** `7 QC` · `370 XP` · `4,400 ryō` · Bonus: Preserves Spy Network & `+6` Agent Loyalty.

#### 47. `job_anbu_08` — Intercept an S-Rank Missing-Nin Arms Shipment
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `light_s` (`lm_valley_clouds_turtle` coast) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Seize a Smuggled Cache of Chakra-Metal Blades* — Ambush a rogue smith selling legendary steel to your worst rival.
- **Mid-Job Complication:** *Buyer Is an S-Rank Akatsuki/Mercenary Operative* — The deal has heavier muscle than briefed.
  - (a) Engage and seize the crate by force (`S-rank` fight, clutch carry enabled, `+2,000 ryō` bonus).
  - (b) Sink the smuggling barge from underwater without fighting (`ninjutsu >= 76`, mission accomplished).
  - (c) Tag the crate with a silent tracker to locate their main hideout (`perception >= 74`, `+1 QC`, Intel flag).
- **Failure Consequence:** Shipment reaches enemy hands; `-25 HP`, `-8 rep`.
- **Rewards:** `9 QC` · `430 XP` · `5,800 ryō` · Bonus: `+1` S-Rank Mission Merit.

#### 48. `job_anbu_09` — Guard a Jinchūriki Containment Seal Inspection
- **Category:** `anbu` | **Rank:** ANBU / Root | **Location:** `home` (`lm_valley_clouds_turtle` / village seal chamber) | **Deadline:** Same Year
- **Warring States Equivalent:** *Guard a Forbidden-Beast Sealing Ritual* — Stand perimeter while elders re-ink a terrifying chakra seal.
- **Mid-Job Complication:** *Tailed-Beast Chakra Leak Triggers Seal Tremor* — The containment barrier cracks and an assassin probes the outer door simultaneously.
  - (a) Pour your chakra into suppressing the leak while ANBU allies hold the door (`chakra_reserve >= 78`, stabilizes seal).
  - (b) Slay the probing assassin before they break the ritual (`A-rank` duel, `+1 QC`).
  - (c) Calm the host directly through willpower and empathy (`willpower >= 76`, `+12` Jinchūriki Bond).
- **Failure Consequence:** Containment breach scars the district; `-30 HP`, `-10 rep`.
- **Rewards:** `8 QC` · `410 XP` · `5,000 ryō` · Bonus: `+10` Village Trust & Jinchūriki Bond.

---

### Tier 6: Hokage / Kage / Clan Head (10 Jobs — `kage` | WS: `Clan Head`)

#### 49. `job_kage_01` — Negotiate the Annual Military Budget with the Daimyō
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `fire_s` (`lm_fire_capital`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Bid for a Major Daimyō War Contract* — Outbid rival clan lords for gold stipends and frontier land grants.
- **Mid-Job Complication:** *Rival Noble Faction Proposes a 30% Cut to Shinobi Funding* — They cite peacetime expenses.
  - (a) Present hard border-threat spy dossiers to prove the village's necessity (`intelligence >= 76`, `+15%` budget boost).
  - (b) Offer a joint public-works escort pact to win the merchants' backing (`willpower >= 72`, full budget + `+6 rep`).
  - (c) Stage a subtle display of Kage-level pressure in the courtyard (`power >= 75`, budget secured, `-4` court warmth).
- **Failure Consequence:** Village treasury shrinks; `-6 rep`, reduced force recruitment for 1 year.
- **Rewards:** `9 QC` · `420 XP` · `7,500 ryō` · Bonus: `+10%` Village/Clan force upkeep relief.

#### 50. `job_kage_02` — Arbitrate a Border-Treaty Dispute at Land of Iron
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `frost` (`lm_iron_summit`) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Negotiate a River-Border Truce Between Three Clans* — Settle a bloody grazing and water dispute before it sparks a three-front war.
- **Mid-Job Complication:** *Rival Kage/Lord Demands a Disputed Border Province as Ransom* — Walking out risks immediate war.
  - (a) Craft a shared-tariff compromise that satisfies both councils (`intelligence >= 78`, `+18` relations, `+2 QC`).
  - (b) Threaten mutual war with iron resolve to force a fair status quo (`willpower >= 78`, holds territory, `+8 rep`).
  - (c) Trade a minor prisoner exchange for a 5-year non-aggression pact (safe, `+10` relations).
- **Failure Consequence:** Relations plummet (`-20`); `S.world.warn` war threat activates.
- **Rewards:** `10 QC` · `460 XP` · `6,500 ryō` · Bonus: `+15` target village relations.

#### 51. `job_kage_03` — Direct Joint Chūnin Exam Security & Foreign Relations
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `home` (`lm_hokage_tower` / arena) | **Deadline:** Same Year
- **Warring States Equivalent:** *Host an Allied Clan Martial Tournament* — Showcase your clan's rising heirs while keeping rival assassins out of the stands.
- **Mid-Job Complication:** *ANBU Spots an Infiltrator Disguised as a Foreign Proctor* — Stopping the tournament publicly will spark panic.
  - (a) Swap them out quietly during the intermission (`perception >= 76`, zero panic, `+10 rep`, `+1 QC`).
  - (b) Let them reach the finals box and neutralize them personally (`S-rank` duel, huge prestige).
  - (c) Tighten outer barriers and alert the visiting Kage privately (`+12` allied trust, infiltrator flees).
- **Failure Consequence:** Sabotage ruins the exam; `-12 rep`, diplomatic fallout.
- **Rewards:** `9 QC` · `440 XP` · `6,000 ryō` · Bonus: `+10 rep` & `+8` relations with all participating villages.

#### 52. `job_kage_04` — Coordinate Emergency Famine & Storm Relief Across Provinces
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `fire_w` / `rivers` (`lm_fire_temple` / border towns) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Ration Winter Grain Across Clan Villages* — Keep starving peasants from defecting to rival warlords after a blight.
- **Mid-Job Complication:** *Rival Raiders Attempt to Hijack Your Relief Convoys* — Your treasury is already stretched thin.
  - (a) Lead an elite strike team personally to crush the raiders (`A-rank` fight, saves all grain, `+12 rep`).
  - (b) Open your personal clan/Kage reserves to double shipments (`-2,000 ryō`, `+15 rep`, `+2 QC`).
  - (c) Negotiate emergency rice imports from a neutral land (`intelligence >= 74`, solves famine cleanly).
- **Failure Consequence:** Border unrest; `-10 rep`, lower tax revenue.
- **Rewards:** `8 QC` · `400 XP` · `5,000 ryō` · Bonus: `+12` Village/Clan Popularity.

#### 53. `job_kage_05` — Mediate an Internal Blood-Feud Between Noble Clans
- **Category:** `clan` | **Rank:** Kage / Clan Head | **Location:** `home` (`lm_senju_compound` / `lm_uchiha_compound`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Prevent a Vassal Clan Schism* — Stop two sub-branches from drawing blades over an inheritance dispute.
- **Mid-Job Complication:** *Both Clan Heads Demand Public Humiliation of the Other* — Favoring one risks a coup.
  - (a) Assign both heirs to a joint high-prestige mission so they must rely on each other (`intelligence >= 76`, lasting peace, `+2 QC`).
  - (b) Issue a binding Kage/Clan-Head decree backed by personal authority (`willpower >= 78`, ends feud, `+8` standing).
  - (c) Broker a strategic marriage or shared-trade pact (`+12` both clans' relations).
- **Failure Consequence:** Street brawls erupt; `-10` Clan Standing, coup risk increases.
- **Rewards:** `9 QC` · `430 XP` · `5,500 ryō` · Bonus: `+10` internal clan stability.

#### 54. `job_kage_06` — Oversee S-Rank Threat Dispatch & Intelligence Triage
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `home` (`lm_hokage_tower`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Assign Your Top War Captains Across Three Burning Fronts* — Decide which borders hold and which receive your finest champions.
- **Mid-Job Complication:** *Three Urgent S-Rank Crises Arrive on the Same Morning* — You only have two S-rank squads in the village.
  - (a) Deploy your two squads to the outer borders and handle the third crisis yourself (`S-rank` solo encounter, `+2 QC`, `+12 rep`).
  - (b) Call in an allied village's elite unit via treaty (`S.world.ally` check, solves all three cleanly).
  - (c) Prioritize the civilian-heavy crisis and delay the border patrol (safe, `+6 rep`, minor border loss).
- **Failure Consequence:** Misallocated squad suffers heavy losses; `-10 rep`.
- **Rewards:** `10 QC` · `480 XP` · `7,000 ryō` · Bonus: `+10` Jōnin/ANBU loyalty.

#### 55. `job_kage_07` — Audit & Reinforce Village/Compound Defenses & Medical Corps
- **Category:** `medic` | **Rank:** Kage / Clan Head | **Location:** `home` (`lm_konoha_clinic` & outer wall) | **Deadline:** +1 Year
- **Warring States Equivalent:** *Inspect Seal-Reinforced Walls & Clan Apothecary Stocks* — Prepare your fortress for a prolonged winter siege.
- **Mid-Job Complication:** *Corruption Uncovered in Quartermaster Ledgers* — A senior councilor's cousin has been skimming antidote and barrier funds.
  - (a) Arrest the embezzler publicly and seize their assets (`willpower >= 74`, `+2,500 ryō` recovered, `+10 rep`).
  - (b) Force the councilor to quietly repay triple the sum into the hospital fund (`intelligence >= 76`, `+10` Medic Standing, avoids political rift).
  - (c) Replace the whole supply chain with trusted ANBU/clan auditors (safe, `+1 QC`).
- **Failure Consequence:** Defenses remain porous; higher casualties in next war turn.
- **Rewards:** `8 QC` · `410 XP` · `5,800 ryō` · Bonus: `+8` Medic Standing & compound defense upgrade.

#### 56. `job_kage_08` — Conduct a Secret Jinchūriki Balance & Seal Summit
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `kumo` / `suna` (`lm_suna_tower` / `lm_kumo_spire`) | **Deadline:** +2 Years
- **Warring States Equivalent:** *Parley Over a Roaming Tailed Beast* — Coordinate or contest control of a wild tailed beast terrorizing the borderlands.
- **Mid-Job Complication:** *Rogue S-Rank Syndicate Ambushes the Secret Meeting* — Masked attackers try to capture the attending jinchūriki.
  - (a) Stand shoulder-to-shoulder with the rival Kage to repel them (`S-rank` boss battle, `+25` bilateral relations, `+2 QC`).
  - (b) Erect a Kage-tier barrier to evacuate both hosts safely (`chakra_control >= 80`, zero casualties).
  - (c) Track the retreating attackers to uncover their hideout (`perception >= 78`, unlocks Akatsuki/Rogue arc lead).
- **Failure Consequence:** Summit shatters in mutual suspicion (`-15` relations, `-25 HP`).
- **Rewards:** `11 QC` · `510 XP` · `8,500 ryō` · Bonus: `+15` Kage Prestige.

#### 57. `job_kage_09` — Negotiate a Post-War Reconstruction & Trade Compact
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `fire_s` / `uzu` (`lm_wave_bridge` / trade port) | **Deadline:** +2 Years
- **Warring States Equivalent:** *Forge a Silk-and-Iron Pact with Neutral Merchant Clans* — Lock in long-term trade income to outlast rival warlords.
- **Mid-Job Complication:** *Hardline Elders Oppose Sharing Routes with Former Enemies* — They threaten a vote of no confidence.
  - (a) Win over the council with projected prosperity numbers and security guarantees (`intelligence >= 78`, treaty ratified, `+2 QC`).
  - (b) Guarantee personal enforcement against any treaty violation (`willpower >= 76`, `+10 rep`).
  - (c) Grant the elders oversight of border customs to secure their vote (compromise, `+6,000 ryō`, stable).
- **Failure Consequence:** Trade compact stalls; `-8 rep`.
- **Rewards:** `10 QC` · `460 XP` · `9,000 ryō` · Bonus: Permanent `+5%` yearly income bonus for 3 years.

#### 58. `job_kage_10` — Kage's Burden: Final Stand Against an S-Rank Village Incursion
- **Category:** `kage` | **Rank:** Kage / Clan Head | **Location:** `home` (`lm_hokage_tower`) | **Deadline:** Same Year
- **Warring States Equivalent:** *Defend the Clan Keep Against a Rival Warlord's Midnight Assault* — Meet the enemy champion at the main gate so your civilians can evacuate.
- **Mid-Job Complication:** *Enemy Splits Into a Decoy Boss and a Strike Team Targeting the Hospital/Nursery* — You cannot be in two places at once without supreme skill.
  - (a) Dispatch shadow clones / elite guards to the clinic while you crush the boss (`chakra_reserve >= 82` + `S-rank` duel, flawless victory, `+2 QC`, `+15 rep`).
  - (b) Intercept the clinic strike team first, then rally the village against the boss (`speed >= 80`, zero civilian deaths, `+12 rep`).
  - (c) Trigger the village's grand barrier dome to trap the boss outside while evacuating (`seal_crack` DC 80, saves lives, damaged outer wall).
- **Failure Consequence:** Heavy village damage; `-35 HP`, `-15 rep`.
- **Rewards:** `12 QC` · `550 XP` · `10,000 ryō` · Bonus: Legendary Village Hero epithet & `+15 rep`.

---

## 3. Engineering Integration Checklist (For Dum & Bum)

1. **Zero Duplicate Constants:** Import `WR`, `WR_TER`, `WR_CAP`, `WR_PROV`, `WT_CAPR`, `ERA_PICK`, `RANK_IDX`, `WS_RANKS`, and `uzFallen()` directly from `src/worldmap.js`, `src/warfront.js`, `src/game.js`, and `src/sengoku.js`.
2. **Save-State Footprint (`S.quests`):**
   - `S.quests.credits`: integer Quest Credit balance (separate from `S.ryo` and `S.xp`).
   - `S.quests.paid`: `{ [instanceId]: 1 }` idempotency guard preventing double-award on reload/retry.
   - `S.quests.board`: `{ year, offered: JobId[], active: ActiveJob[] }` (max 2 active repeatable jobs).
   - `S.quests.cd`: `{ [landmarkId]: nextAvailableYear }`.
   - `S.loc`: `{ wrRegionId, landmarkId }` + `S.te` (yearly Travel Energy pool, resets to `8` on `ageUp()`).
3. **Banner Art Assets (For Lum):** All 32 landmark banners follow the deterministic path `portraits/banners/<slug>.png` listed in Section 1.6 (e.g., `portraits/banners/naka_river.png`, `portraits/banners/uzushio_harbor.png`, `portraits/banners/ame_rain_front.png`).
4. **No Boruto Content:** All 32 landmarks and 58 jobs strictly respect Shindai's `NOBORUTO_CLANS` rule in `src/game.js`.
