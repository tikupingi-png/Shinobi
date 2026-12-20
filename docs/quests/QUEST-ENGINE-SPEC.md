# Shindai Quest Engine, Data Schema & Save-State Architecture Specification

**Repository:** `tikupingi-png/Shinobi` (Shindai)  
**Target Codebase Baseline:** `/workspace/shinobi-analysis/` (`index.html` 3,255,807 B raw / 996,078 B gzip; `data.js` 763,114 B; `src/game.js` 104,382 B)  
**Companion Specs (Read-Only Alignment):** `docs/quests.md`, `docs/QUESTS-RELEASE.md`, `/workspace/shinobi-quest-plan/docs/quests/PORTRAITS-AND-UI.md`  
**Primary Viewport Target:** Mobile-first **390×844** (zero horizontal overflow, `>= 44px` tap targets)

> **Codebase Grounding Notes for Integrators:**
> 1. The World Map module in this repository is `src/worldmap.js` (not `src/world.js`), paired with the canvas territory/crest map `src/gmap.js`. All map hooks below target `src/worldmap.js` (`worldModal`, `wdDraw`, `wdMapSVG`) and reuse clan crest glyphs from `GW_CL` in `src/gmap.js`.
> 2. In `src/sengoku.js:118`, the Warring States entry in `ERA_PICK` uses `id: 'warring'` (`by: WS_BY = -30`), whereas quest catalog IDs use `'ws'`. The Quest Engine normalizes `'warring' <-> 'ws'` via `qTimelineId()` so both `ERA_PICK` and quest catalogs stay 100% compatible without breaking existing saves or smoke tests.

---

## 1. Module & Build Plan

### 1.1 New Source Files (`src/`)

All new runtime code follows Shindai's IIFE-scoped ES5-compatible pattern (inlined inside `src/game.js`'s `(function(){ 'use strict'; ... })();` closure so it has direct access to `S`, `D`, `TL`, `CHAR`, `CLAN`, `VILLAGES`, `RANK_IDX`, `ERA_PICK`, `curYear`, `canonAlive`, `charMeetable`, `isMet`, `meetChar`, `standing`, `awaken`, `queueModal`, `save`, `render`, `log`, `esc`, `$`, `HEADLESS`).

| File | Responsibility | Prefix / Namespace | Est. Size (Raw) |
| --- | --- | --- | --- |
| `src/quests.css` | Mobile-first 390×844 styles for Quest Board, Quest Journal, 76×92 portrait cards, alive/deceased/captive/rival overlays, World Map gold/gray scroll markers, Credit Shop. | `.q-*` | ~8–12 KB |
| `src/quests-data-core.js` | Shared registries: `Q_TIMELINES`, `Q_OWNED_BEATS` (single-owner map), `Q_CREDIT_SHOP` catalog, `Q_PORTRAIT_ERAS` (era portrait lookup), universal repeatable board jobs, academy/rank milestone quests, and generic aftermath fallback templates. | `Q_CORE`, `Q_DATA` | ~35–50 KB |
| `src/quests-data-ws.js` | Warring States timeline (`ws` / `warring`, KY `-30..-1`) authored quests (100 core + sub-quests). | `Q_REG('ws', ...)` | ~60–90 KB (compact) |
| `src/quests-data-found.js` | Founding of Konoha (`found`, KY `0..15`) authored quests. | `Q_REG('found', ...)` | ~60–90 KB (compact) |
| `src/quests-data-ww1.js` | First Shinobi World War (`ww1`, KY `16..23`) authored quests. | `Q_REG('ww1', ...)` | ~60–90 KB (compact) |
| `src/quests-data-ww2.js` | Second Shinobi World War (`ww2`, KY `24..51`) authored quests. | `Q_REG('ww2', ...)` | ~60–90 KB (compact) |
| `src/quests-data-war3.js` | Third Shinobi World War (`war3`, KY `52..57`) authored quests. | `Q_REG('war3', ...)` | ~60–90 KB (compact) |
| `src/quests-data-mass.js` | Uchiha Massacre era (`mass`, KY `58..61`, active beats through KY `70`) authored quests. | `Q_REG('mass', ...)` | ~60–90 KB (compact) |
| `src/quests-data-naruto.js` | Naruto era (`naruto`, KY `62..95`) authored quests. | `Q_REG('naruto', ...)` | ~60–90 KB (compact) |
| `src/quests-engine.js` | Save-state schema (`qEnsure`, `qMigrate`), prereq evaluator, scene/choice state machine, actor liveness & aftermath router, mid-quest awakening injector, idempotent reward ledger, single-owner event guard, Quest Credits economy, `ageUp`/`newLife`/`fixTimeline`/`importSave` wrappers, `window.ShinobiLife.quests` public API. | `q*`, `Q_ENG` | ~28–38 KB |
| `src/quests-ui.js` | Portrait & clan-crest resolver (`resolveQuestPortrait`), Quest Board & Journal modal/tab UI, active scene choice modal, World Map scroll marker injection (`wdMapSVG`/`wdDraw` wrapper), Quest Credits Exchange modal, `menu`/`render` hooks. | `qui*`, `Q_UI` | ~24–32 KB |

> **Catalog Alignment Note:** If King's build pipeline emits per-timeline data into `src/quests/<tl>.js` instead of flat `src/quests-data-<tl>.js`, `tools/bundle.py` should check `src/quests-data-<tl>.js` first and fall back to `src/quests/<tl>.js`. Both register into the same `Q_REG(tl, pack)` hook.

---

### 1.2 `tools/build.sh`, `tools/bundle.py` & `src/game.js` Placeholder Order

#### How `tools/build.sh` Currently Works
`tools/build.sh` (lines 1–4) copies the repo to a temporary directory outside `/workspace/shinobi`, runs `python3 tools/bundle.py`, asserts `cmp "$T/app/data.js" "$APP/data.js"`, and copies the built `index.html` back:
```bash
set -e; APP=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); cp -r "$APP" "$T/app"; (cd "$T/app" && python3 tools/bundle.py); cmp "$T/app/data.js" "$APP/data.js"; cp "$T/app/index.html" "$APP/index.html"; rm -rf "$T"; echo built
```
No changes are needed to `tools/build.sh` for Phase 1 (inline single-file build). For Phase 2 (external timeline shards, §1.3), add a single copy step before `rm -rf "$T"`:
```bash
if [ -d "$T/app/quests" ]; then rm -rf "$APP/quests" && cp -r "$T/app/quests" "$APP/quests"; fi
```

#### Exact Placeholder Insertion Point in `src/game.js`
In `src/game.js`, existing module placeholders run from line 915 (`/*__COMBAT__*/`) to line 1005 (`/*__SKILLART__*/`). Crucial dependencies appear in this existing order:
- Line 933: `/*__QOL__*/` (`importSave`, `tlAdd`, `ageToNext`)
- Line 938: `/*__WORLDMAP__*/` (`worldModal`, `wdDraw`, `wdMapSVG`)
- Line 939: `/*__SRANK__*/` (`srkCaptive`, `S.captives`)
- Line 942: `/*__STORY__*/` (`ST_EV`, `stYear`, wraps `ageUp`)
- Line 954: `/*__ERAS__*/` (`ER_CH`, `erYear`, `erEraId`, wraps `ageUp` & `newLife`)
- Line 964: `/*__MENUS__*/` (`mnInkMap`, wraps `wdDraw` & navigation)
- Line 977: `/*__SENGOKU__*/` (`WS_BY = -30`, `ERA_PICK.unshift({id:'warring', ...})`)
- Line 978: `/*__GMAP__*/` (`GW_CL` clan crests & glyphs)
- Line 1005: `/*__SKILLART__*/`

**Append the Quest placeholders immediately after line 1005 (`/*__SKILLART__*/`) and before `menu()` / `boot()`:**
```js
/*__SKILLART__*/
/*__QUESTS-DATA-CORE__*/
/*__QUESTS-DATA-WS__*/
/*__QUESTS-DATA-FOUND__*/
/*__QUESTS-DATA-WW1__*/
/*__QUESTS-DATA-WW2__*/
/*__QUESTS-DATA-WAR3__*/
/*__QUESTS-DATA-MASS__*/
/*__QUESTS-DATA-NARUTO__*/
/*__QUESTS-ENGINE__*/
/*__QUESTS-UI__*/
```

**Why this exact order is mandatory:**
1. `quests-data-*.js` must load **before** `quests-engine.js` so `Q_DATA` and `Q_OWNED_BEATS` are populated before `boot()` (`src/game.js:1153`) migrates any loaded save.
2. `quests-engine.js` must load **after** `qol.js`, `srank.js`, `story.js`, `eras.js`, and `sengoku.js` so it can cleanly wrap `ageUp`, `newLife`, `fixTimeline`, `importSave`, `stYear`, and `erYear`, and read `ERA_PICK` including `'warring'`.
3. `quests-ui.js` must load **after** `worldmap.js`, `menus.js`, `gmap.js`, and `quests-engine.js` so it can wrap `wdDraw`, `wdMapSVG`, `menu`, and `render`, and read `GW_CL` for clan-crest fallbacks.

#### Exact `tools/bundle.py` Changes
In `write_index(js, meta)`:
1. **CSS concatenation** (right after `theme.css`):
```python
_qcss = os.path.join(src, 'quests.css')
if os.path.exists(_qcss): css += '\n' + open(_qcss, encoding='utf-8').read()
```
2. **JS module injection** (dedicated loop tolerating optional timeline packs during incremental rollout):
```python
_quest_mods = [
    'quests-data-core',
    'quests-data-ws', 'quests-data-found', 'quests-data-ww1',
    'quests-data-ww2', 'quests-data-war3', 'quests-data-mass', 'quests-data-naruto',
    'quests-engine', 'quests-ui'
]
for _m in _quest_mods:
    _f = os.path.join(src, _m + '.js')
    if not os.path.exists(_f) and _m.startswith('quests-data-'):
        _alt = os.path.join(src, 'quests', _m.replace('quests-data-', '') + '.js')
        if os.path.exists(_alt): _f = _alt
    _ph = '/*' + '__' + _m.upper() + '__' + '*/'
    game = game.replace(_ph, open(_f, encoding='utf-8').read() if os.path.exists(_f) else '')
```
3. **Export registration in `src/game.js:1152`** (right before `boot();`):
```js
if (typeof Q_API !== 'undefined') window.ShinobiLife.quests = Q_API;
```

---

### 1.3 Bundle-Size Strategy (100 Core → 500 Quests/Timeline; Up to 3,500+ Quests)

#### Baseline Measurements (`/workspace/shinobi-analysis/`)
- `index.html`: **3,255,807 B** (3.10 MB) uncompressed · **996,078 B** (973 KB) gzipped
- `data.js`: **763,114 B** (745 KB) uncompressed
- `src/game.js` + all current `src/*.js` + CSS: ~2.49 MB uncompressed

#### Budget Analysis
A verbose, unoptimized quest JSON object (with 6–8 scenes, 3 choices/scene, prerequisites, rewards, and awakenings) averages **~2.4 KB raw (~650 B gzipped)**:
- **700 quests (100/timeline), naive JSON:** ~1.68 MB raw / ~455 KB gzipped.
- **3,500 quests (500/timeline), naive JSON:** **~8.40 MB raw / ~2.28 MB gzipped** — unacceptable inline on 390×844 mobile (would push `index.html` past 11.6 MB raw, causing 400–900 ms JS parse stalls and >45 MB AST peak memory on mobile Safari).

#### Three-Layer Compression & Loading Architecture

1. **Layer 1 — Compact Table-Driven Encoding + String Interning (Authoring → Build):**
   - Authors write human-readable objects in `src/quests-data-<tl>.js` matching the canonical schema in `PORTRAITS-AND-UI.md`.
   - At build time (optional `tools/pack-quests.py` step invoked by `tools/bundle.py`), each timeline pack is compiled into a **string-interned positional tuple table**:
     - Repeated keys (`id`, `category`, `rank`, `portrait`, `fallbackCrest`, `prereqs`, `scenes`, `choices`, `outcomes`, `rewards`) are eliminated by positional arrays.
     - Repeated strings (character IDs like `char_tobirama_senju`, portrait prefixes `portraits/`, `portraits/banners/`, clan IDs, village IDs, stat names) are interned into a per-pack `S[]` dictionary and referenced by integer index.
     - **Result:** ~2.4 KB/quest drops to **~620 B raw / ~165 B gzipped** (~74% raw reduction).
   - `Q_INFLATE(tuple, dict)` inflates a quest lazily on first inspection/start and caches only the active timeline's metadata headers (`id`, `title`, `category`, `rank`, `giverId`, `portrait`, `location`, `prereqs`) in memory (~90 B/quest). Full `scenes[]` arrays stay packed until the player opens or starts that specific quest.

2. **Layer 2 — Dual-Mode Deployment (Inline Phase 1 vs. Sharded Phase 2):**
   - **Phase 1 (Core 100 quests/timeline = 700 quests total):**
     - Packed size: **~434 KB raw / ~115 KB gzipped** + ~75 KB engine/UI/CSS = **~510 KB raw / ~135 KB gzipped**.
     - Total `index.html`: **~3.77 MB raw / ~1.11 MB gzipped**.
     - Ships 100% inline in `index.html`, preserving zero-server `file://` offline play and existing Playwright `file://` smoke tests.
   - **Phase 2 (Expanded up to 500 quests/timeline = 3,500+ quests total):**
     - `tools/bundle.py --shard-quests` emits:
       - Inline in `index.html`: `quests-data-core.js` + lightweight **Timeline Index Headers** (all 7 timelines' quest IDs/prereq stubs for journal counts, ~95 KB raw) + `quests-engine.js` + `quests-ui.js`.
       - External timeline chunks on GitHub Pages: `quests/tl-ws.js`, `quests/tl-found.js`, `quests/tl-ww1.js`, `quests/tl-ww2.js`, `quests/tl-war3.js`, `quests/tl-mass.js`, `quests/tl-naruto.js` (~310 KB raw / ~82 KB gzipped **each**).
     - Runtime loader `Q_LOAD_TIMELINE(tl, cb)`:
       - If `Q_PACKS[tl]` is already registered (inline build or cached), resolves synchronously.
       - Otherwise injects `<script src="quests/tl-<tl>.js" async>`, which calls `window.__SHINDAI_Q_CHUNK__(tl, payload)`.
       - Works on both `https://` (GitHub Pages) and `file://` (unlike `fetch()`, classic `<script src>` is not blocked by `file://` CORS).
       - **LRU Memory Cap:** Keep at most **2 timelines** inflated in RAM (active timeline + adjacent transition era, e.g., `ws` → `found` at KY 0). Evict inactive inflated scenes when switching saves/slots.

3. **Mobile Performance Targets (390×844, mid-range iOS/Android):**
   - Initial `index.html` gzip transfer: **<= 1.15 MB** (Phase 1) / **<= 1.08 MB** (Phase 2 sharded + 82 KB active timeline chunk).
   - Main-thread quest engine init at `boot()`: **< 12 ms**.
   - Prereq sweep for 500 quests on `ageUp()` or Quest Board open: **< 8 ms** (indexed by `[minYear, maxYear]` year-buckets so out-of-era quests are skipped in O(1)).
   - Peak heap overhead for quest runtime: **< 6 MB**.

---

## 2. Save-State Schema (`S.quests` & `S.qCredits`)

### 2.1 Top-Level Save Fields on `S`

Added to `baseState()` (`src/game.js:186`) and guaranteed by `qEnsure(s)`:

```ts
interface ShindaiSaveQuestExtension {
  qCredits: number;               // Non-negative integer Quest Credits balance (default: 0)
  quests: QuestSaveState;         // Full quest engine state
}

interface QuestSaveState {
  schemaVersion: 1;               // Integer schema version for forward migrations
  timeline: TimelineCode;         // Active normalized timeline: "ws"|"found"|"ww1"|"ww2"|"war3"|"mass"|"naruto"
  active: Record<string, ActiveQuestState>;     // Currently accepted/in-progress quests (max 5 concurrent)
  resolved: Record<string, ResolvedQuestState>; // Terminal quest outcomes (completed/failed/expired/abandoned/aftermath)
  choices: Record<string, QuestChoiceRecord[]>; // Per-quest immutable choice history
  flags: Record<string, string | number | boolean>; // Quest-scoped world/arc flags (also readable by prereqs)
  claimed: Record<string, ClaimedRewardEntry>;  // STRICT ONCE-ONLY reward ledger (key = "<questId>:<rewardKey>")
  ownedBeats: Record<string, OwnedBeatEntry>;   // Single-owner story beat claims (prevents legacy popup replays)
  awakenings: Record<string, AwakeningRecord>;  // Mid-quest awakening triggers, witnesses & dedup records
  repeatable: Record<string, RepeatableTracker>;// Cooldown & count tracking for repeatable board jobs
  credits: QuestCreditsLedger;                  // Earn/spend totals, yearly caps & bounded tx log
  shop: Record<string, ShopPurchaseTracker>;    // Per-item cooldowns & lifetime purchase counts
  pinnedId: string | null;                      // Quest pinned to top of Quest Journal / Map HUD
  lastSweepYear: number | null;                 // Last curYear() processed for deadlines & aftermath routing
}
```

### 2.2 Detailed Sub-Schemas

```ts
type TimelineCode = "ws" | "found" | "ww1" | "ww2" | "war3" | "mass" | "naruto";
type QuestResolutionStatus = "completed" | "failed" | "expired" | "abandoned" | "aftermath";

interface ActiveQuestState {
  id: string;                     // e.g. "mass_014"
  tl: TimelineCode;               // Timeline pack owning this quest
  sceneId: string;                // Current scene ID (e.g. "s1", "s4_awakened")
  stepIdx: number;                // 0-based count of scenes visited
  startedYear: number;            // curYear() when accepted
  startedAge: number;             // S.age when accepted
  deadlineYear: number | null;    // Inclusive expiry KY; null = no hard year deadline
  deadlineAge: number | null;     // Optional max S.age before auto-expiry
  actors: Record<string, ActorBinding>; // Bound NPCs (giver, allies, targets)
  witnesses: string[];            // Character IDs present in current/past scenes
  localFlags: Record<string, boolean | number | string>; // Ephemeral per-run variables
  branchLog: string[];            // Ordered list of "sceneId:choiceId" taken
  awakeningsFired: string[];      // Mid-quest awakening IDs fired during this quest
  aftermathRouted: boolean;       // True if routed onto an aftermath branch due to actor death/capture
  aftermathReason: "deceased" | "captive" | "missing" | null;
}

interface ActorBinding {
  charId: string;                 // Canon TL id (e.g. "char_shisui_uchiha") or synthetic id
  role: "giver" | "ally" | "target" | "witness" | "mentor";
  statusAtStart: "alive" | "deceased" | "captive";
  lastCheckedYear: number;
}

interface QuestChoiceRecord {
  sceneId: string;
  choiceId: string;
  year: number;
  age: number;
  passed: boolean | null;         // Stat check result (null if no check)
  setsFlags?: string[];
  relDelta?: Record<string, number>;
}

interface ResolvedQuestState {
  status: QuestResolutionStatus;
  endingId: string;               // Outcome ID from quest.outcomes[] or "expired_timeout" / "abandoned"
  year: number;                   // curYear() when resolved
  age: number;                    // S.age when resolved
  summary: string;                // Short journal summary (<= 140 chars)
  routeClosed?: string[];         // Follow-up or pack quest IDs permanently closed by this outcome
  unlocked?: string[];            // Follow-up quest IDs unlocked by this outcome
  count: number;                  // 1 for onceOnly quests; incremented for repeatables
}

interface ClaimedRewardEntry {
  key: string;                    // Canonical key: "<questId>:<rewardKey>" (e.g. "mass_014:completion")
  year: number;
  age: number;
  qc: number;                     // Quest Credits granted
  xp: number;
  ryo: number;
  rep: number;
  items: string[];
  techs: string[];
}

interface OwnedBeatEntry {
  beatId: string;                 // Matches ST_EV[].id (src/story.js) or ER_CH[].id (src/eras.js)
  questId: string;                // Owning quest ID
  state: "claimed" | "completed" | "released"; // "released" lets legacy popup fire if player declined/skipped
  year: number;
}

interface AwakeningRecord {
  id: string;                     // Awakening ID (e.g. "awk_sharingan_first_kill")
  questId: string;
  sceneId: string;
  choiceId: string;
  kgId: string;                   // Canon D.kgs key (e.g. "kg_sharingan", "kg_mangekyo_sharingan")
  stageGranted: number;           // Target stage index in D.kgs[kgId].stages
  witnesses: string[];            // Canon charIds who witnessed the awakening
  catalyst: string;               // Short reason string passed to awaken(kgId, why)
  year: number;
  age: number;
}

interface RepeatableTracker {
  count: number;
  lastYear: number;
  lastOutcome: QuestResolutionStatus;
}

interface QuestCreditsLedger {
  earnedTotal: number;
  spentTotal: number;
  yearlyRepeatableQC: number;     // Resets when curYear() !== lastEarnYear
  lastEarnYear: number | null;
  tx: Array<{ y: number; d: number; src: string }>; // Bounded to last 50 entries
}

interface ShopPurchaseTracker {
  total: number;
  lastYear: number;
  yearlyCount: number;
}
```

### 2.3 Strict Once-Only Reward Guard

Every reward payout — completion, bonus objective, milestone, or aftermath — **must** go through a single atomic function `qGrantReward(questId, rewardKey, payload)`:

```js
function qGrantReward(questId, rewardKey, payload) {
  var qs = qEnsure(S);
  var k = String(questId) + ':' + String(rewardKey || 'completion');
  // 1. Strict idempotency guard: if key exists in ledger, hard-abort.
  if (qs.claimed[k]) return false;

  // 2. Write ledger entry BEFORE mutating S.qCredits/S.ryo/S.xp so even a mid-frame crash cannot double-pay.
  var qc = Math.max(0, Math.floor(payload.questCredits || 0));
  var xp = Math.max(0, Math.floor(payload.xp || 0));
  var ryo = Math.max(0, Math.floor(payload.ryo || 0));
  var rep = Math.floor(payload.rep || 0);
  qs.claimed[k] = {
    key: k, year: curYear(), age: S.age,
    qc: qc, xp: xp, ryo: ryo, rep: rep,
    items: (payload.items || []).slice(),
    techs: (payload.techniques || []).slice()
  };

  // 3. Apply economic mutations
  if (qc > 0) qAddCredits(qc, k, !!payload._repeatable);
  if (xp > 0) gainXP(xp, 'quest: ' + questId);
  if (ryo > 0) S.ryo += ryo;
  if (rep !== 0) S.rep = Math.max(0, (S.rep || 0) + rep);
  (payload.items || []).forEach(function(it) { if (typeof invAdd === 'function') invAdd(it); });
  (payload.techniques || []).forEach(function(tid) { qGrantTechnique(tid); });
  (payload.buffs || []).forEach(function(b) { qs.flags['buff_' + b] = curYear(); });

  // 4. Persist immediately so reload immediately after completion cannot re-trigger
  save();
  return true;
}
```

- For **repeatable** jobs (`quest.onceOnly === false`), `rewardKey` includes the run index and year: `"rep_" + curYear() + "_" + runCount`, while **non-repeatable** quests (`onceOnly: true`) always use the static key `"<questId>:completion"`. Reloading the page, re-importing the same JSON save, or re-entering a resolved quest scene can never bypass `qs.claimed[k]`.

---

### 2.4 `fixTimeline`, `importSave` & `boot()` Legacy Save Migration

#### Exact Codebase Entry Points
1. `boot()` (`src/game.js:1143`): runs `migrateProg(remapLife(S))` → `normalizeSaveBlood(S)` → `P4.ensure(S)` → `fixSex(S)` → `fixTimeline(S)` → `inv()`.
2. `fixTimeline(s)` (`src/game.js:839–853`): runs both on load and every `ageUp()` (`src/game.js:489`). It purges dead NPCs from `s.npc` into `s.passed`.
3. `importSave(txt)` (`src/qol.js:33–39`): validates `s.v === 2 && CLAN[s.clan] && typeof s.age === 'number'`, writes `localStorage.setItem(SAVE_KEY, JSON.stringify(s))`, and calls `slotUse(curSlot(), true)` which reloads and runs `boot()`.

#### Migration & Reconciliation Algorithm (`qMigrate(s)`)

`quests-engine.js` wraps both `fixTimeline` and `importSave`:

```js
function qTimelineId(by) {
  var y = (by != null) ? by : (S && S.by != null ? S.by : BIRTH_DEFAULT);
  if (y < 0) return 'ws'; // Normalizes ERA_PICK id 'warring' (src/sengoku.js:118) -> 'ws'
  var id = 'found';
  (ERA_PICK || []).forEach(function(e) {
    if (e.id === 'warring') return;
    if (y >= e.by) id = e.id;
  });
  return id;
}

function qMigrate(s) {
  if (!s || typeof s !== 'object') return s;
  // 1. Initialize missing or malformed S.qCredits
  if (typeof s.qCredits !== 'number' || !isFinite(s.qCredits) || s.qCredits < 0) s.qCredits = 0;
  s.qCredits = Math.floor(s.qCredits);

  // 2. Initialize or repair S.quests
  var q = (s.quests && typeof s.quests === 'object' && !Array.isArray(s.quests)) ? s.quests : {};
  q.schemaVersion = 1;
  q.timeline = qTimelineId(s.by);
  q.active = (q.active && typeof q.active === 'object') ? q.active : {};
  q.resolved = (q.resolved && typeof q.resolved === 'object') ? q.resolved : {};
  q.choices = (q.choices && typeof q.choices === 'object') ? q.choices : {};
  q.flags = (q.flags && typeof q.flags === 'object') ? q.flags : {};
  q.claimed = (q.claimed && typeof q.claimed === 'object') ? q.claimed : {};
  q.ownedBeats = (q.ownedBeats && typeof q.ownedBeats === 'object') ? q.ownedBeats : {};
  q.awakenings = (q.awakenings && typeof q.awakenings === 'object') ? q.awakenings : {};
  q.repeatable = (q.repeatable && typeof q.repeatable === 'object') ? q.repeatable : {};
  q.shop = (q.shop && typeof q.shop === 'object') ? q.shop : {};
  q.credits = (q.credits && typeof q.credits === 'object') ? q.credits : {
    earnedTotal: s.qCredits, spentTotal: 0, yearlyRepeatableQC: 0, lastEarnYear: null, tx: []
  };
  if (!Array.isArray(q.credits.tx)) q.credits.tx = [];
  if (q.pinnedId && !q.active[q.pinnedId]) q.pinnedId = null;

  // 3. Legacy beat reconciliation: if a pre-quest save already fired a legacy ST_EV or ER_CH beat,
  //    mark the corresponding canon quest as resolved('completed', 'legacy_reconciled') WITHOUT granting
  //    retroactive rewards, so the player does not replay the same canon event twice.
  var stDone = (s.st && s.st.done) || {};
  var erDone = (s.era && s.era.done) || {};
  Object.keys(Q_OWNED_BEATS).forEach(function(beatId) {
    var ownerQid = Q_OWNED_BEATS[beatId];
    var doneYear = stDone[beatId] != null ? stDone[beatId] : erDone[beatId];
    if (doneYear != null && !q.resolved[ownerQid] && !q.active[ownerQid]) {
      q.resolved[ownerQid] = {
        status: 'completed', endingId: 'legacy_reconciled',
        year: Number(doneYear) || curYear(s), age: s.age,
        summary: 'Completed prior to the Quest Journal update.', count: 1
      };
      q.ownedBeats[beatId] = { beatId: beatId, questId: ownerQid, state: 'completed', year: Number(doneYear) || curYear(s) };
    }
  });

  // 4. Integrity check on active quests: reconcile claimed ledger vs resolved status so no resolved quest remains active.
  Object.keys(q.active).forEach(function(qid) {
    if (q.resolved[qid] && qIsOnceOnly(qid)) { delete q.active[qid]; return; }
    var a = q.active[qid];
    if (!a || typeof a !== 'object' || !a.sceneId) { delete q.active[qid]; }
  });

  s.quests = q;
  return s;
}
```

#### Wrapping `fixTimeline(s)` and `importSave(txt)`
- **`fixTimeline` wrapper:** Runs original `_qFixTimeline(s)` first (which moves deceased canon characters from `s.npc` to `s.passed`), then calls `qMigrate(s)`, and then calls `qReconcileActorsAndDeadlines(s)` to check every active quest's bound actors and `deadlineYear` / `deadlineAge`.
  - If a required actor died (`!canonAlive(cid, y)`, `s.killed[cid] != null`, or moved to `s.passed[cid]`) or was captured (`srkCaptive(cid)`), the active quest is **never deleted or crashed** — it transitions cleanly via `qRouteAftermath(active, actorId, reason)` (§3.2).
- **`importSave` wrapper (`src/qol.js:33`):** Parses the incoming JSON, rejects saves with `s.quests.schemaVersion > 1` (`'This save was created by a newer version of Shindai.'`), runs `qMigrate(s)` *before* writing to `localStorage.setItem(SAVE_KEY, ...)`, and clamps any invalid `qCredits` or malformed `claimed` entries.

---

## 3. Live Game Hooks & Single-Owner Event Handoff

### 3.1 Exact Integration Contracts with Existing Shindai APIs

| Existing Symbol | File & Line | Exact Signature & Behavior | Quest Engine Integration Contract |
| --- | --- | --- | --- |
| `curYear(s)` | `src/game.js:107` | `(s.by != null ? s.by : BIRTH_DEFAULT) + s.age` | Single source of truth for `prereqs.years: [minY, maxY]`, `startedYear`, `deadlineYear`, era portrait selection, and repeatable yearly caps. Always pass `s` during migration; omit during live play. |
| `canonAlive(id, y)` | `src/game.js:747` | `TL[id]` range check `y >= t[0] && y <= t[1]` | **Never call `canonAlive` alone** for quest actors. Always wrap via `qActorState(id, y)` which checks: (1) `S.killed && S.killed[id] != null` → `'deceased'`; (2) `S.saved && S.saved[id] != null` → `'alive'` (overrides canon death year, matching `src/game.js:829`); (3) `!canonAlive(id, y)` → `'deceased'` if `TL[id] && y > TL[id][1]` else `'unborn'`; (4) `typeof srkCaptive === 'function' && srkCaptive(id)` → `'captive'`; else `'alive'`. |
| `charMeetable(c, y)` | `src/game.js:112` | `y >= t[0] + 7 && canonAlive(id, y)` | Required before a quest can introduce a new canon NPC or offer a living-encounter quest with `giverId`. Prevents meeting infants (`< 7 yrs old`) or unborn characters. |
| `isMet(x)` | `src/game.js:835` | True if `canonAlive(id)` and (`S.npc[id].mt` or `isVillageKage`) | Evaluates `prereqs.met[]`. Locked quest cards display actionable prerequisite: *"Meet " + CHAR[id].name* when `!isMet(id)` and `charMeetable(id)`. |
| `meetChar(id, how)` | `src/game.js:836` | Registers `S.npc[id].mt = {how, y}`, logs `👋 You met ...` | Called automatically when a quest scene introduces an unmet canon actor (`scene.introduces: [charId]`) with `how = 'Quest: ' + quest.title`. Respects `charMeetable` guard. |
| `standing(n)` | `src/game.js:872` | Returns `'bad'` (`rel < -20 || st==='enemy'`), `'good'` (`rel > 40 || st==='friend'`), else `'neutral'` | Drives (1) portrait hostile/rival vs. ally overlay (§4.2), (2) `prereqs.minRel` checks, (3) dialogue tone variants in quest scenes, and (4) choice `relDelta` application via `var n = npc(cid); n.rel = clamp((n.rel||0) + d, -100, 100);`. |
| `awaken(id, why)` | `src/game.js:270` | Grants `S.kg[id] = {stage:0, mastery:0}`, logs `✨`, `S.rep += 3`, `S.happiness += 8`, calls `tlAdd`, handles `kg_mangekyo_sharingan` via `assignMangekyo(why)`, and queues awakening modal. | **Mid-Quest Awakening Integration (§3.2):** If `!hasKG(kgId)`, calls `awaken(kgId, catalyst)` with a suppression flag `Q_ENG._suppressDefaultAwakenModal = true` so the quest's own rich `modalTitle` / `modalText` modal displays instead of double-popping the generic modal. If `hasKG(kgId)` already, advances stage/mastery via `addMastery(kgId, delta)` to reach `grant.bloodlineStage`. Records witnesses in `S.quests.awakenings[awkId]`. |
| `worldModal(t)` / `wdDraw()` / `wdMapSVG()` | `src/worldmap.js:99–111` | Renders `svg.wd-map` inside `#mbox` with tabs `map`, `rel`, `war`, `forces`; `#map-fab` button above `<footer>`. | Wrapped by `quests-ui.js` to overlay **Gold Scroll** & **Gray Scroll** SVG markers directly on `svg.wd-map`, add a `Quests` badge to `#map-fab`, and display a compact quest card drawer when a marker is tapped (§3.3). |

---

### 3.2 Actor Liveness, Aftermath Routing & Mid-Quest Awakening Execution

#### Dead / Captive Actor Routing (`qRouteAftermath`)
Checked every `ageUp()` (inside wrapped `fixTimeline`) and immediately before rendering any quest scene:
1. For each actor in `active.actors` with `role: 'giver' | 'ally' | 'target'`:
   - Evaluate `st = qActorState(actor.charId, curYear())`.
2. If `st === 'deceased'` or `st === 'captive'`:
   - **Priority 1:** If the quest defines `quest.aftermathSceneId` (e.g., `"s_aftermath_dead"` or `"s_aftermath_captive"`), set `active.sceneId = quest.aftermathSceneId`, `active.aftermathRouted = true`, `active.aftermathReason = st`, and log a journal update (`📜 Quest updated: <title> — <name> is no longer reachable.`).
   - **Priority 2:** If the quest defines `quest.substituteGiverId` who is alive, rebind the giver actor and set `active.localFlags.substituted = true`.
   - **Priority 3:** Resolve the active quest with `status: 'aftermath'`, `endingId: 'actor_' + st`, and auto-unlock the era's universal aftermath quest (e.g., `ws_044` *Names We Keep* / `ws_046` *After the Defeat* or `core_aftermath_memorial`).
   - **Invariant:** A dead or captive actor can **never** throw a null-reference error, leave an uncompletable quest stuck in `S.quests.active`, or display a living conversation with a dead character.

#### Mid-Quest Awakening Live Branching (`qCheckMidQuestAwakening`)
Executed inside `qSelectChoice(questId, choiceId)` immediately after stat checks and flag mutations, **before** advancing to `choice.next`:
1. Scan `quest.midQuestAwakenings || []` for entries where:
   - `awk.triggerScene === active.sceneId` AND (`!awk.triggerChoice || awk.triggerChoice === choiceId`),
   - `!qs.awakenings[awk.id]` (strictly once per life),
   - `qEvalAwakenCondition(awk.condition)` passes (checks `clan`, `playerClans(S)`, `notHas`, `minStage`, `trauma`, `flags`).
2. When triggered:
   - Map `awk.grant.bloodlineStage` to canonical `D.kgs` ID + target stage (e.g., `sharingan_1t` → `{kg:'kg_sharingan', stage:0}`, `sharingan_3t` → `{kg:'kg_sharingan', stage:2}`, `mangekyo` → `{kg:'kg_mangekyo_sharingan', stage:0}`, `byakugan` → `{kg:'kg_byakugan', stage:0}`, `wood` → `{kg:'kg_wood_release', stage:0}`).
   - Call `awaken(kgId, awk.catalyst || quest.title)` (or `addMastery` if already owned).
   - Apply any `awk.grant.buff` to `qs.flags['buff_' + buff]`.
   - Record witnesses: all living `active.witnesses` + scene speaker IDs into `qs.awakenings[awk.id]`.
   - Append `awk.id` to `active.awakeningsFired`.
   - **Live Branch Mutation:** Override `nextSceneId = awk.injectScene` (instead of `choice.next`) so the very next scene immediately reflects the awakening, witnesses react to it, and the quest's remaining choices/outcomes diverge live.
   - Queue the dramatic awakening card (`awk.modalTitle`, `awk.modalText`) ahead of `nextSceneId`.

---

### 3.3 World Map Gold & Gray Scroll Markers (`src/worldmap.js`)

`src/worldmap.js` draws the interactive SVG map inside `worldModal('map')` via `wdDraw()` (line 100) and `wdMapSVG(WDV.sel)` (line 102). `quests-ui.js` wraps `wdMapSVG` and `wdDraw` to inject a `<g class="q-map-layer">` overlay layer **above** provinces/cities and **below** tooltips:

#### Marker States & Visual Specification
| Marker State | Scroll Visual | SVG Fill / Stroke | Condition | Tap Behavior (390×844) |
| --- | --- | --- | --- | --- |
| **Active / Urgent** | **Gold Scroll** + subtle pulse ring | Fill `#f0c040`, stroke `#151821`, pulse `#ff6b4a` if `deadlineYear - curYear() <= 1` | Quest in `S.quests.active` mapped to this region/tile | Opens bottom Quest Map Drawer showing active scene, portrait, deadline, and **"Continue Quest"** CTA. |
| **Available** | **Gold Scroll** (steady) | Fill `#f0c040`, stroke `#151821` | Quest not started, all `prereqs` satisfied, `actorsAlive` verified | Opens Quest Map Drawer with portrait, rewards (QC/XP/Ryō), and **"Accept Quest"** CTA. |
| **Locked / Prereq** | **Gray Scroll** (muted) | Fill `#7b8599`, stroke `#1c202c`, opacity `0.78` | Quest in current timeline/era window, but missing age/rank/met/rel/quest prereq | Opens spoiler-free drawer showing **actionable checklist** (e.g., `✓ Age 10+`, `✗ Meet Tobirama Senju`) with no plot twists. |
| **Aftermath / Expired** | **Gray Scroll** + small `🕯️` dot | Fill `#646b78`, dashed stroke `#9aa3b2` | Quest routed to aftermath or expired with available memorial follow-up | Opens aftermath summary & button to start memorial/recovery follow-up if unlocked. |

#### Mobile Tap-Target & Overflow Rules for `worldModal`
- Every scroll marker wraps a `20×20` SVG scroll icon inside an invisible `<circle r="22" fill="transparent" class="q-pin-hit" data-qid="...">` (guaranteeing a **44×44px minimum hit target** on 390×844 touchscreens).
- When multiple quests share the same region/location (e.g., Konoha), cluster them into a single pin with a count pill (`3`, gold if any quest in cluster is active/available, else gray); tapping opens a scrollable vertical list inside the drawer.
- Add legend entries inside `.wd-leg` (`src/worldmap.js:102`): `<span><i style="background:#f0c040"></i>Active/Available Quest</span><span><i style="background:#7b8599"></i>Locked Quest</span>`.
- Update `#map-fab` (`src/worldmap.js:221`) with a compact gold badge `<span class="q-fab-badge">N</span>` whenever `N > 0` active or newly available quests exist.

---

### 3.4 Single-Owner Event Handoff (No Duplicate Age-Up Popups)

Legacy age-up events live in two modules that wrap `ageUp()`:
- `src/story.js:214` (`stYear()`, iterating `ST_EV`, tracking `S.st.done[e.id]`)
- `src/eras.js:170` (`erYear()`, iterating `ER_CH`, tracking `S.era.done[c.id]`)

#### Canonical Ownership Registry (`Q_OWNED_BEATS` in `src/quests-data-core.js`)
Maps legacy event IDs to the single quest ID that owns that story beat:

| Legacy Source | Legacy Event ID | Canon Beat | Owning Quest ID |
| --- | --- | --- | --- |
| `src/story.js` (`ST_EV`) | `kyuubi` | Nine-Tails Attack (KY 62) | `naruto_001` |
| `src/story.js` (`ST_EV`) | `massacre_head` | Uchiha Coup Averted (KY 66–69) | `mass_018` |
| `src/story.js` (`ST_EV`) | `massacre` | Night of the Uchiha (KY 68–69) | `mass_019` |
| `src/story.js` (`ST_EV`) | `massacre_night` | Uchiha Massacre (KY 70) | `mass_020` |
| `src/story.js` (`ST_EV`) | `orochimaru` | Orochimaru's Experiments (KY 55–66) | `war3_032` |
| `src/story.js` (`ST_EV`) | `root` | Root Recruitment (KY 50–78) | `mass_025` |
| `src/story.js` (`ST_EV`) | `invasion` | Konoha Crush (KY 74) | `naruto_040` |
| `src/story.js` (`ST_EV`) | `pain` | Pain's Assault (KY 77) | `naruto_072` |
| `src/story.js` (`ST_EV`) | `ww4_edo` | Fourth War Reanimations (KY 78–79) | `naruto_088` |
| `src/story.js` (`ST_EV`) | `kiri_purge` | Bloody Mist Purge (KY 55–70) | `war3_041` |
| `src/eras.js` (`ER_CH`) | *(era chapters mapped 1:1 as timeline packs ship)* | Founding Summit, Tobirama's Sacrifice, Sannin Naming, Kannabi Bridge | `found_*` / `ww1_*` / `ww2_*` / `war3_*` |

#### Suppression Guard & Fallback Release Policy
`quests-engine.js` installs a pre-check helper `qBeatOwned(beatId)` and guards `stYear` (`src/story.js:215`) and `erOK` (`src/eras.js:168`):
```js
function qBeatOwned(beatId) {
  var qid = Q_OWNED_BEATS[beatId];
  if (!qid || !qHasQuestDef(qid)) return false; // Unimplemented quest never suppresses legacy beat
  var qs = qEnsure(S);
  var entry = qs.ownedBeats[beatId];
  if (entry && entry.state === 'released') return false; // Player explicitly skipped/declined; allow legacy fallback
  if (qs.active[qid] || qs.resolved[qid]) return true;   // Active or resolved quest owns this beat
  if (qQuestEligibleOrUpcoming(qid)) {
    qs.ownedBeats[beatId] = { beatId: beatId, questId: qid, state: 'claimed', year: curYear() };
    return true;
  }
  return false;
}
```
- **Zero-regression guarantee:** If a timeline pack is not yet authored (`!qHasQuestDef(qid)`), `qBeatOwned` returns `false` and the legacy `story.js` / `eras.js` popup still runs normally.
- **Explicit skip/decline fallback:** If a player explicitly declines a canon quest invitation or lets it expire without engaging, `qReleaseBeat(beatId)` marks `state: 'released'` only if the world-state impact still needs a brief news/summary beat; if the quest was **completed** or **failed** with a canon-altering outcome, `state: 'completed'` permanently suppresses the legacy popup AND marks `S.st.done[beatId] = curYear()` / `S.era.done[beatId] = curYear()`.

---

## 4. Quest Card Portrait Binding (`portraits/<id>.png`)

### 4.1 Exact Portrait Resolver (`resolveQuestPortrait`)

Grounded in the asset manifest in `PORTRAITS-AND-UI.md` (`portraits/<id>.png` and `portraits/banners/<id>.png`), the resolver picks the most era-accurate visual for every quest card and active scene modal:

```js
var Q_PORTRAIT_ERAS = {
  char_hashirama_senju:  [{ maxY: -1, p: 'portraits/hashirama-ws.png' }, { maxY: 999, p: 'portraits/hashirama-kage.png' }],
  char_tobirama_senju:   [{ maxY: -1, p: 'portraits/tobirama-ws.png' },  { maxY: 999, p: 'portraits/tobirama-kage.png' }],
  char_madara_uchiha:    [{ maxY: 0,  p: 'portraits/madara-ws.png' },    { maxY: 999, p: 'portraits/madara-valley.png' }],
  char_hiruzen_sarutobi: [{ maxY: 23, p: 'portraits/hiruzen-young.png' },{ maxY: 55,  p: 'portraits/hiruzen-prime.png' }, { maxY: 999, p: 'portraits/hiruzen-kage.png' }],
  char_danzo_shimura:    [{ maxY: 32, p: 'portraits/danzo-young.png' },  { maxY: 999, p: 'portraits/danzo-root.png' }],
  char_jiraiya:          [{ maxY: 51, p: 'portraits/jiraiya-war.png' },  { maxY: 999, p: 'portraits/jiraiya-sage.png' }],
  char_tsunade_senju:    [{ maxY: 73, p: 'portraits/tsunade-war.png' },  { maxY: 999, p: 'portraits/tsunade-kage.png' }],
  char_orochimaru:       [{ maxY: 60, p: 'portraits/orochimaru-konoha.png' }, { maxY: 999, p: 'portraits/orochimaru-rogue.png' }],
  char_kakashi_hatake:   [{ maxY: 61, p: 'portraits/kakashi-kid.png' },  { maxY: 70,  p: 'portraits/kakashi-anbu.png' },  { maxY: 999, p: 'portraits/kakashi-jonin.png' }],
  char_obito_uchiha:     [{ maxY: 60, p: 'portraits/obito-genin.png' },  { maxY: 999, p: 'portraits/obito-masked.png' }],
  char_naruto_uzumaki:   [{ maxY: 76, p: 'portraits/naruto-genin.png' }, { maxY: 999, p: 'portraits/naruto-sage.png' }],
  char_sasuke_uchiha:    [{ maxY: 74, p: 'portraits/sasuke-genin.png' }, { maxY: 999, p: 'portraits/sasuke-rogue.png' }]
};

function resolveQuestPortrait(quest, scene, state) {
  var s = state || S;
  var y = curYear(s);
  var actorId = (scene && scene.speakerId) || quest.giverId || null;

  // 1. Explicit scene portrait override (e.g., flashback or masked reveal)
  var src = (scene && scene.portrait) || null;

  // 2. Era-appropriate character portrait lookup (e.g., Tobirama WS vs. Second Hokage)
  if (!src && actorId && Q_PORTRAIT_ERAS[actorId]) {
    var rules = Q_PORTRAIT_ERAS[actorId];
    for (var i = 0; i < rules.length; i++) {
      if (y <= rules[i].maxY) { src = rules[i].p; break; }
    }
  }

  // 3. Quest-authored portrait or era/landmark banner
  if (!src && quest.portrait) src = quest.portrait;

  // 4. Determine actor overlay state
  var overlay = 'none';
  if (actorId) {
    var ast = qActorState(actorId, y, s);
    if (ast === 'deceased') overlay = 'deceased';
    else if (ast === 'captive') overlay = 'captive';
    else if (ast === 'unborn') overlay = 'missing';
    else {
      var n = s.npc && s.npc[actorId];
      if (n) {
        var st = standing(n); // 'bad' | 'neutral' | 'good' (src/game.js:872)
        if (st === 'bad') overlay = 'rival';
        else if (st === 'good') overlay = 'ally';
        else overlay = 'alive';
      } else {
        overlay = 'alive';
      }
    }
  }

  // 5. Fallback clan crest key (quest.fallbackCrest -> actor's clan -> player's clan -> village)
  var crestKey = quest.fallbackCrest || (actorId && CHAR[actorId] && CHAR[actorId].clan) || (s && s.clan) || 'clan_none';

  return {
    src: src,
    alt: (actorId && CHAR[actorId] ? CHAR[actorId].name : quest.title) + ' portrait',
    actorId: actorId,
    overlay: overlay,       // 'alive' | 'ally' | 'rival' | 'deceased' | 'captive' | 'missing' | 'none'
    crestKey: crestKey,
    isBanner: !!(src && src.indexOf('portraits/banners/') === 0)
  };
}
```

### 4.2 Visual Overlay State Machine

| Overlay State | Image CSS Treatment | Border / Glow | Corner Pill Badge | Contrast / Accessibility |
| --- | --- | --- | --- | --- |
| `alive` | Full color, crisp contrast | `1.5px solid #2b3348` | Rank badge (`D/C/B/A/S`) bottom-left | `#e8edf5` text on `#151821` (`> 11:1`) |
| `ally` (`standing === 'good'`) | Full color | `1.5px solid #45b87c` | `★` green-gold dot top-right + Rank | WCAG AA+ |
| `rival` (`standing === 'bad'`) | Full color + subtle crimson vignette | `1.5px solid #d94848` | `⚔️` crimson badge top-right | High-contrast `#ffd6d6` on `#5a1515` |
| `deceased` | `filter: grayscale(100%) brightness(0.68)` | `1.5px solid #6b7280` | `🕯️ Passed` dark pill bottom-center | `aria-label` includes `(deceased)` |
| `captive` | `filter: saturate(0.35) brightness(0.72)` + diagonal bar CSS gradient | `1.5px solid #d9822b` | `⛓️ Captive` amber pill | `aria-label` includes `(captive)` |
| `missing` | `filter: grayscale(85%) blur(0.6px)` | `1.5px dashed #64748b` | `? Unknown` slate pill | `aria-label` includes `(unavailable)` |

### 4.3 Clan-Crest Fallback Chain & 390×844 Mobile Layout Rules

When `src` is `null` or the `<img>` fires `onerror` (missing file, offline cache miss, or ungenerated character portrait):
1. The `onerror` handler replaces the `<img>` with `qRenderCrestFallback(crestKey, actorName)` (no broken image icon, no infinite `onerror` loop via `this.onerror=null`).
2. `qRenderCrestFallback` looks up the clan in `GW_CL` (`src/gmap.js:27+`) by matching `c.id === crestKey`:
   - **Uchiha (`g === 'fan'`)**: inline 40×40 SVG red-and-white uchiwa fan crest on dark ink radial gradient (`#1b1419`).
   - **Named Clans (`Senju 千`, `Hyūga 日`, `Uzumaki 渦`, `Sarutobi 猿`, `Nara 鹿`, etc.)**: crisp kanji crest centered in a double-ring SVG seal tinted with `c.c` (clan hex color) at 22% fill / 85% stroke.
   - **Village / Neutral Fallback**: `VILLAGES[S.village].e` or `忍` crest matching `#crest` in `src/app.html:24`.

#### 390×844 CSS Guardrails (`src/quests.css`)
```css
.q-card {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  min-height: 124px;
  padding: 10px;
  border-radius: 12px;
  background: #151821;
  border: 1.5px solid #262c3d;
  overflow: hidden;
}
.q-portrait-wrap {
  position: relative;
  width: 76px;
  height: 92px;
  aspect-ratio: 76 / 92;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #0e1118;
}
.q-portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 18%; /* keeps eyes & headband centered */
  display: block;
}
.q-body { min-width: 0; } /* prevents flex/grid horizontal blowout on 390px */
.q-title {
  font-size: 14px; font-weight: 700; line-height: 1.25;
  overflow: hidden; text-overflow: ellipsis;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
}
.q-pills {
  display: flex; gap: 6px; overflow-x: auto; -webkit-overflow-scrolling: touch;
  scrollbar-width: none; padding: 6px 0; max-width: 100%;
}
.q-btn { min-height: 44px; padding: 0 14px; border-radius: 10px; }
```

---

## 5. Quest Credits Economy & Smoke Test Plan (`tools/smoke-quests.js`)

### 5.1 Quest Credits (`S.qCredits`) Earn Table

Quest Credits (`QC`) are strictly separate from **ryō** (money) and **XP** (leveling), per `docs/QUESTS-RELEASE.md`. Every payout is guarded by `qGrantReward` (§2.3).

| Quest Tier / Type | First-Clear QC | Bonus Objective QC | Repeatable? | Anti-Farming Guard |
| --- | --- | --- | --- | --- |
| **Board / Clinic / Errand Job (D-rank)** | 2–5 QC | +2 QC (no injury / fast route) | Yes (1/year per job) | **Yearly Repeatable Cap: max 25 QC/year** across all repeatable jobs |
| **Village / Patrol / Escort (C-rank)** | 10–20 QC | +5 QC | Yes (1/year per job) | Counts toward 25 QC/year repeatable cap |
| **Side / Clan / Aftermath Quest (B-rank)** | 25–45 QC | +10 QC | No (`onceOnly: true`) | Claimed once per life via `S.quests.claimed` |
| **Character Arc Step (1–9 of 10, B/A-rank)** | 35–65 QC | +15 QC | No (`onceOnly: true`) | Claimed once per life |
| **Canon / Era Climax or Arc Finale (A/S-rank)** | 65–100 QC | +20 QC | No (`onceOnly: true`) | Claimed once per life |
| **Mid-Quest Awakening Milestone** | +15 QC (bonus) | — | No (`onceOnly: true`) | Keyed by `questId:awk_<id>` |

### 5.2 Quest Credits Spend Table (`Q_CREDIT_SHOP`)

Accessible from the Quest Board header ("✨ Credit Exchange") and the Ninja tab:

| Shop Item ID | Category | Cost (QC) | Effect | Cooldown / Limit |
| --- | --- | --- | --- | --- |
| `qc_extra_train` | **Extra Training** | **15 QC** | Grants `+2` training points (`S.tp += 2`) this year + `+15%` mastery gain on next training action. | Max **2 / year** |
| `qc_kg_drill` | **Extra Training** | **25 QC** | Focused bloodline/kekkei genkai drill: `addMastery(kgId, 12)` without adding Mangekyō strain. Requires `Object.keys(S.kg).length > 0`. | Max **1 / year** |
| `qc_mentor_pass` | **Specialized Mentor** | **40 QC** | Unlocks a private audience & sparring lesson with a living met canon mentor (`S.npc[id].rel += 10`, guaranteed technique hint or `+180 XP`). | Max **1 / 2 years** |
| `qc_mentor_intro` | **Specialized Mentor** | **55 QC** | Formal letter of introduction to an unmet `charMeetable` mentor of your village/clan (`meetChar(id, 'Quest Guild introduction')`, starting `rel = +15`). | Max **3 / life** |
| `qc_rare_scroll_b` | **Rare Scroll** | **60 QC** | Grants a random unowned B-rank open or era-appropriate technique scroll into inventory (`inv()`). Requires `RANK_IDX[S.rank] >= 2` (Genin+). | Max **3 / life** |
| `qc_rare_scroll_a` | **Rare Scroll** | **110 QC** | Grants a curated A-rank forbidden/rare technique scroll (sealing, elemental combo, or medical scroll). Requires `RANK_IDX[S.rank] >= 3` (Chūnin+). | Max **2 / life** |
| `qc_rare_scroll_s` | **Rare Scroll** | **180 QC** | Unlocks a legendary S-rank era scroll (e.g., *Tobirama's Unfinished Scroll* variant) if prerequisites met. Requires `RANK_IDX[S.rank] >= 5` (Jōnin+). | Max **1 / life** |
| `qc_recovery_salve` | **Support** | **20 QC** | Clears 1 active injury (`S.injuries.shift()`) and restores `+25` health (`clamp(S.health + 25, 0, 100)`). | Max **2 / year** |

#### Single-Life Balance Sanity Math
- **Typical 35-year shinobi life** completing ~8 repeatable jobs (~80 QC), ~10 side/clan quests (~320 QC), 1 full 10-part character arc (~450 QC), and 2 canon climaxes (~160 QC) earns **~1,010 QC** total.
- **Typical spend:** 8 extra trainings (120 QC) + 4 bloodline drills (100 QC) + 4 mentor sessions (160 QC) + 2 B-rank scrolls (120 QC) + 2 A-rank scrolls (220 QC) + 1 S-rank scroll (180 QC) = **900 QC** — leaving meaningful choice without allowing infinite stat/scroll farming.

---

### 5.3 Automated Smoke Test Plan (`tools/smoke-quests.js`)

Designed to match `tools/smoke-warring-states.js`'s exact harness: Node.js + Playwright `chromium`, headless, `{ width: 390, height: 844 }` viewport, `file://` URL pointing to `../index.html`, zero `console.error` / `pageerror` tolerance, and `assert(cond, msg)` exit-code-1 failure reporting.

#### Required `window.ShinobiLife.quests` Test Surface
```js
window.ShinobiLife.quests = {
  ensure: qEnsure,
  migrate: qMigrate,
  list: qListForTimeline,          // (tl?, filter?) => QuestHeader[]
  accept: qAccept,                 // (questId) => boolean
  choose: qSelectChoice,           // (questId, choiceId) => { ok, nextSceneId, awakened, resolved }
  abandon: qAbandon,               // (questId) => boolean
  resolvePortrait: resolveQuestPortrait,
  buyCreditItem: qBuyShopItem,     // (itemId) => { ok, reason? }
  openBoard: quiOpenBoard,
  openJournal: quiOpenJournal,
  actorState: qActorState,
  beatOwned: qBeatOwned
};
```

#### Verification Checklist (10 Mandatory Automated Suites in `tools/smoke-quests.js`)

| # | Test Suite | Setup & Action | Exact Assertions |
| --- | --- | --- | --- |
| **1** | **Boot & Zero Console Errors** | Load `index.html` at `390×844`; start lives in `warring` (`by: -19`), `found` (`by: 0`), `mass` (`by: 58`), `naruto` (`by: 62`). | `errs.length === 0`; `S.quests.schemaVersion === 1`; `S.qCredits === 0`; `S.quests.timeline` maps `-19 -> 'ws'`. |
| **2** | **Strict Once-Only Rewards on Reload & `importSave`** | Accept & complete a once-only quest (e.g., `ws_001` or clinic delivery). Record `qCredits`, `ryo`, `xp`, `S.quests.claimed`. Reload page (`page.reload()`), attempt to re-claim via `qGrantReward` / re-accept, AND export → `qol.importSave()` → reload. | `S.qCredits`, `S.ryo`, and `S.xp` are **identical** before and after reload + import; `qGrantReward` returns `false`; `S.quests.claimed[key]` exists once. |
| **3** | **Legacy Save Migration (`fixTimeline` & `importSave`)** | Inject a pre-quest v2 save JSON (no `quests`, no `qCredits`, with `st: { done: { massacre: 69 } }`) via `ShinobiLife.qol.importSave()`. Reload. | `S.quests.schemaVersion === 1`; `S.qCredits === 0`; `S.quests.resolved['mass_019'].endingId === 'legacy_reconciled'`; zero retroactive QC added. |
| **4** | **Dead Actor Aftermath Routing** | Start a character quest with a living canon giver (e.g., Shisui in KY 67). Advance `S.age` past `TL.char_shisui_uchiha[1]` (69) or set `S.killed['char_shisui_uchiha'] = curYear()` and run `fixTimeline(S)`. | Active quest does **not** throw or vanish silently; `aftermathRouted === true` OR `resolved[qid].status === 'aftermath'`; portrait overlay resolves to `'deceased'`. |
| **5** | **Captive Actor Routing** | Put quest giver into `S.captives` (`{ cid, gone: false }` so `srank.captive(cid)` is truthy). Run actor reconciliation & portrait resolver. | `actorState(cid) === 'captive'`; quest routes to captive aftermath/rescue branch; `resolvePortrait().overlay === 'captive'`. |
| **6** | **Mid-Quest Awakening Live Branching** | Start an Uchiha life without Sharingan (`!S.kg.kg_sharingan`), enter a quest with a `midQuestAwakenings` trigger, choose `triggerChoice`. | `S.kg.kg_sharingan` is now truthy; `S.quests.awakenings[awkId]` records `witnesses` & `year`; `active.sceneId === awk.injectScene` (live branch mutated); re-triggering same `awkId` is a no-op. |
| **7** | **Single-Owner Event Handoff** | In KY 62 (`naruto`) or KY 69 (`mass`), verify `beatOwned('kyuubi')` / `beatOwned('massacre')` is `true` when owning quest is active/eligible; run `story.year()` and `eras.year()`. | Legacy `ST_EV` / `ER_CH` modal does **not** fire a duplicate popup; `S.st.done[beatId]` is synchronized once quest resolves. |
| **8** | **World Map Gold & Gray Scroll Markers** | Open `ShinobiLife.world.modal('map')` with 1 active quest and >=1 locked quest. Inspect `svg.wd-map .q-map-layer`. | Both gold (`data-qstate="active"` / `"available"`) and gray (`data-qstate="locked"`) pins render; each `.q-pin-hit` bounding box is `>= 44×44px` (or scaled SVG equivalent); tapping opens drawer without errors. |
| **9** | **Portrait Binding & Clan-Crest `onerror` Fallback** | Render Quest Board with (a) era-variant character (e.g., Tobirama at KY `-10` vs. KY `+5`) and (b) intentionally broken image URL to trigger `onerror`. | Tobirama resolves to `portraits/tobirama-ws.png` at KY `-10` and `portraits/tobirama-kage.png` at KY `+5`; broken image swaps cleanly to inline SVG clan crest (`.q-crest-svg`), zero broken `<img>` elements. |
| **10** | **Quest Credits Shop & 390×844 Zero-Overflow Check** | Grant 100 QC, buy `qc_extra_train` (15 QC), verify `S.qCredits === 85` & `S.tp` increased, test yearly cap enforcement. Open Quest Board, Quest Journal, Active Scene Modal, World Map Modal, and Credit Exchange at `390×844`. | On every view: `document.documentElement.scrollWidth <= 390`, `#mbox.scrollWidth <= #mbox.clientWidth + 1`, all primary `.q-btn` elements have `rect.height >= 44`. |
