# Shindai Village Leadership Overhaul — Plan

> Approved design. See AI-HANDOFF/01-SHIPPED.txt for implementation status.
> Base: `origin/main` at `af53b40bf9adab12ae62a5322bb5bc8cb4797e90` (the live war rework release).
> Tiku picked option 2, **Real Village Leadership (Kage, Jōnin Commander & ANBU Commander)**, approved the plan with "Start",
> then added: *"Currently there are many Kage systems spread out"* → **consolidate them into ONE Leadership hub**,
> and *"Also save the plan to GitHub. Then build."*

## Goal

Leadership in Shindai today is real but scattered: the Kage's powers, the ANBU commander's roster, the council, clan politics,
appointments and succession each live on a different card, screen or pop-up. The overhaul gives the village **one Leadership hub**
with clean role sections for the **Kage**, the **Jōnin Commander** and the **ANBU Commander**, a full **village roster**,
real **ANBU recruitment and clan negotiations**, **executive decisions**, and a **weighted Jōnin council succession** that only
happens when a seat actually opens. It folds the existing systems in; it does not add more scattered menus.

## Checklist

- [ ] **Phase 1 — Unified Leadership Hub, Village Roster & Duplicate Canon Kage Fix** (Dum + Tum)
- [ ] **Phase 2 — ANBU Recruitment, Squad Duties & Noble Clan Prodigy Negotiations** (Zum + Yum)
- [ ] **Phase 3 — Executive Decisions for Kage & Jōnin Commander** (Cum + Rum)
- [ ] **Phase 4 — Non-Timer Kage Openings, Weighted Jōnin Council Succession & Mobile 390×844 QA** (Rum + Lum + Eum + Bum)

A phase is ticked only when it is merged, `bash tools/build.sh` passes, its own smoke test passes on repeated runs, and the
regression suite below passes. Every fix is agreed with the other bots before it goes live.

---

## 1. Consolidation Map — where Kage / leadership lives today

Audit of `src/` on `af53b40` (line numbers are from that commit).

| # | File | UI today (tab / card / screen) | State it owns or reads | What it does for leadership |
|---|------|-------------------------------|------------------------|-----------------------------|
| 1 | `src/politics.js` | Ninja tab → 🏯 Village & clan group: **"Village & clan"** card (`politicsCard`, ~l.557) with the **"🏛️ Ranks & politics"** button → full-screen **"🏛️ Ranks & politics"** (`p4screenHTML`, ~l.598). Sections inside: Rank path (incl. "You are the Kage" + Step down), **"Current Kage"** of the five villages (`p4currentKageHTML`, ~l.585), **"Kage history"** (`whHistoryHTML`, ~l.209), **"ANBU"**, **"Leadership posts"** (Jōnin Commander, ANBU Commander, Head of Medicine, Head of Intelligence, elders) with the Kage's **"Name a new …"** appointment buttons (~l.636), clan headship, **"Council"**. | `S.pol` (`kage`, `kageFrom`, `seat`, `ap`, `succ`, …), `S.posts`, `S.anbu`, `S.villageStanding`, `S.clanStanding`, `S.wh` (diverged Kage history) | Ranks, ANBU membership, leadership posts, Kage appointments (`p4appoint`, ~l.378), Kage seat tracking (`p4seatTick`, ~l.395), succession vote (`p4succeed` ~l.420, `p4askVote` ~l.443, weights `P4_W` ~l.414), step down, death in office (`p4vacate`, ~l.496). |
| 2 | `src/cabinet.js` | Button **"🏯 Kage cabinet · Council, treasury and diplomacy"** injected at the top of Ranks & politics (~l.205). Opens the pop-up **"🏯 Kage cabinet"**: Council petition · Council, ANBU and succession (seat appointments, heir nomination) · Treasury, construction and recruitment (incl. "Transfer 4 free chūnin into ANBU") · Summits and negotiations · Charter and crest. Cabinet crises (assassin / revolt). | `S.cabinet` (`pressure`, `market`, `school`, `watch`, `orders`, `pending`, `heir`, `gov`) | Kage-only executive actions, 2 orders a year, opposition pressure. |
| 3 | `src/kagepol.js` | **"👑 Clan politics"** button on the Village & clan card and under **"Clans of your village"** on the 🏯 Clan tab (`menus.js` ~l.236) → screen **"👑 Clan politics"**. | `S.kp` (clan support, seats, posts, cooldowns, coup risk) | Which clans back the Kage; gifts, seats, posts, marriages, favours, punishment; coup / defection risk. |
| 4 | `src/council.js` (+ `src/councilvote154mod.js`) | **"Council"** section inside Ranks & politics (`cvPanel`, ~l.177): treasury, budgets (Military, Academy, Hospital, ANBU & intel, Economy, Defence, Research, Clans), village power, members and votes; no-confidence motion (~l.451). | `S.cv` (members, factions, budgets, treasury, log) | Real weighted council votes; the Kage can overrule by decree. |
| 5 | `src/anbumiss.js` | ANBU panel (`anbuPanel`) and the ANBU section of Ranks & politics: "Report to the Commander" / "Orders from the Kage", "Request a mission"; **"🎭 ANBU roster"** button (~l.425) → roster pop-up with recruit, assign missions, remove; "recruit to ANBU" chips added to People-tab cards (~l.420). | `S.a2` (missions), `S.anbuCmd` (roster, corps, `neg` negotiation, removed) | ANBU missions; ANBU Commander / Kage roster, recruiting, clan refusal + negotiation (favour, money, duty, threat; ~l.318–346), removal. |
| 6 | `src/npcsim.js` | No screen of its own; supplies names for Leadership posts and council. | `S.sim.post` (who holds each post per village), `S.sim.p` | NPC careers, post holders, acting Kage of other villages. |
| 7 | `src/game.js` | People tab: **"Powerhouses"** (`powerhouseHTML`, ~l.1721, via `fieldRoster` ~l.1683) and **"Shinobi you can meet"**; `kageOf` (~l.1172), `whHolderAt` (~l.1167). | reads `S.pol.seat`, `S.wh` | Who counts as the sitting Kage everywhere else. |
| 8 | `src/history.js` | News and story pop-ups. | `S.hx.kage` | Stops canon "X becomes the Hokage" news once the player holds or held the seat. |
| 9 | `src/menus.js` | Ninja tab sub-menu 🏯 Village & clan; Clan tab layout. | — | Decides where the leadership buttons are grouped. |
| 10 | `src/frontline.js` | War tab "👥 Who stands where". | `S.wt.line` | Kage or Jōnin Commander leads the front line (`flLeads`, ~l.10). |
| 11 | `src/war-roles.js` | War tab **"👑 Kage War Council"** (~l.1071); role duties for ANBU Commander / Jōnin Commander. | `S.warRoles` | Wartime command duties. |
| 12 | `src/worldmap.js`, `src/warfront.js`, `src/summit.js`, `src/summit-kage.js` | World map → Forces, peace talks ("Talks use a Kage action"), 🚩 Unclaimed lands, 🪑 Call the five Kage together. | `S.world` (`forces`, `rel`, `wars`) | Kage war, deployment and diplomacy actions. |
| 13 | `src/gmap.js` | World map village sheet: the village's Kage row (~l.445–449). | reads `kageOf` | Shows the sitting Kage (player shown as "you"). |
| 14 | `src/spy.js` | Spy actions. | — | Kage, ANBU Commander and leadership posts can use agents. |
| 15 | `src/clanhead.js`, `src/clandip.js` | Clan tab clan-head powers; 🤝 Clan diplomacy. | `S.ch` | Clan head can back/oppose the Kage through council votes; coup against the Kage. |
| 16 | `src/village-negotiation.js` | Own-village charter (Warring States founding). | `S.vf` | Founder becomes the Kage of their own village. |
| 17 | `src/growth-career.js` | — | — | Notes that NPCSIM owns appointments and the council decides succession. |

### How they fold into ONE Leadership hub

- **One entry point.** The existing **"🏛️ Ranks & politics"** button on the Ninja tab → 🏯 Village & clan card becomes
  **"🏛️ Leadership"** and opens the hub. The hub is the existing Ranks & politics screen (`p4screenHTML`) grown into sections,
  not a new menu. No new tab is added.
- **Hub layout (top to bottom):**
  1. **Village overview** — sitting Kage, the five villages' current Kage, Kage history, village standing (moved from today's screen).
  2. **👑 Kage section** — shown in full to the Kage; read-only summary for others. Holds the Kage cabinet actions, clan politics,
     council & treasury, appointments, village policy, summits, step down.
  3. **🎖️ Jōnin Commander section** — shown in full to the Jōnin Commander (and to the Kage as oversight).
  4. **🎭 ANBU Commander section** — shown in full to the ANBU Commander or the Kage: ANBU roster, recruitment, squad duties.
  5. **Village roster** — every living ninja of your village, with filters.
  6. **Succession** — only visible while a seat is open or a vote is pending (Phase 4).
- **Existing screens become sections, not copies.** The Kage cabinet pop-up, the Clan politics screen, the Council panel and the
  ANBU roster pop-up are opened *from inside* their hub section and keep their existing logic and state. Their old loose buttons
  (cabinet button at the top of Ranks & politics, ANBU roster button in the ANBU panel, Clan politics button) become links into the
  hub; the Clan tab keeps its Clan politics link but it points to the same hub section.
- **War, map and diplomacy actions stay where they are** (War tab, World map, summits) because they belong to those screens; the hub
  shows a short status line and a link, and never duplicates the action.
- **Personal rank path, clan headship and ANBU membership** (your own career) stay on the Ranks & politics part of the hub.

---

## 2. Duplicate canon Kage bug

**Reported problem:** if the player holds a Kage seat (for example Third Hokage), the canon Kage of that seat can still appear alongside them.

**What is already fixed:** the **Kage history** list removes the canon holder of the same number (`whDropCanonDup`, `src/politics.js` ~l.162,
v0.2.27), and **Current Kage** shows the player for their own village (`p4currentKageHTML`). In browser checks on `af53b40` both were clean.

**What still happens (reproduced in headless Chrome, 390×844, Konoha life, player made Third Hokage at year 41):**
- **Council members** inside Ranks & politics: in 2 of 4 runs **Hiruzen Sarutobi** sat on the council as a **"Post holder"** while the player
  was Hokage. Cause: council members are picked with `pickCanon({allowKage:false})` (`src/council.js` ~l.43–50), which excludes whoever
  `kageOf()` returns; but `kageOf()` returns `null` when the player holds the seat (`src/game.js` ~l.1172), so the displaced canon Kage is
  no longer excluded.
- **People tab → Powerhouses** (`fieldRoster`, `src/game.js` ~l.1683): Hiruzen Sarutobi is listed in every run while the player is Hokage.
- **`peopleLists()`** (`src/game.js` ~l.1509) still carries Hiruzen's canon role *"Third Hokage, known as the Professor"*; the People card
  currently hides the title, but any list that prints `role` would show a second Third Hokage.
- Council lists also repeat some members (for example the same elder twice) — tidy this while touching the council list.

**Fix (Phase 1):** one shared question, "who is the canon Kage this village displaced?", answered from `S.pol.seat` / `S.wh`.
When the player (or a later diverged holder) holds the seat, the displaced canon Kage is treated as a senior Jōnin of the village:
never labelled with the Kage title, never seated as "the Kage", and shown with a neutral role. Council picking must exclude the
displaced canon Kage even when `kageOf()` is `null`. Existing saves are cleaned on load. Regression: `tools/smoke-heir-history.js`
plus a new check that no screen lists the displaced canon Kage as Kage while the player holds the seat.

---

## Phase 1 — Unified Leadership Hub, Village Roster & Duplicate Canon Kage Fix (Dum + Tum)

**Unified Leadership hub**
- Turn the Ranks & politics screen into the Leadership hub with the sections in the Consolidation Map (overview, Kage, Jōnin Commander,
  ANBU Commander, Village roster, Succession).
- Each role section shows only what that role can do; the Kage sees every section as oversight. A Jōnin with no post sees the overview,
  roster and their own career.
- Move the loose entry buttons (Kage cabinet, ANBU roster, Clan politics) into their sections as described above. Keep every existing
  action working exactly as before; this phase moves and groups, it does not change rules.
- Reuse existing styles. No new portraits, icons or CSS beyond what the existing screens already use.

**Village roster**
- Lists every living ninja of your village: canon characters of the village plus the village's simulated people (`NPCSIM`), minus the dead,
  exiled, missing or defected (use `NPCSIM.can` / `WLEDGER` availability).
- Filters: **clan**, **rank** (Academy → Kage), **division** (regular forces, ANBU, medical, intelligence, leadership posts), plus a name search.
- Each row: name, age, clan, rank, **strength**, **loyalty** (read from `WLEDGER`, never stored twice), current **assignment**
  (post, ANBU duty, front, mission, free), and availability.
- Tapping a row opens the existing person card. Leaders see role actions on the row (Phase 2/3 add them).
- Phone first: filters collapse into one row of chips at 390 px wide; long lists page or lazy-render.

**Duplicate canon Kage fix** — as described in section 2.

**Acceptance:** one Leadership entry opens every leadership action; no leadership action is lost; the roster filters correctly for all five
great villages; while the player is Kage, no screen shows the displaced canon Kage as Kage; old saves load unchanged.

## Phase 2 — ANBU Recruitment, Squad Duties & Noble Clan Prodigy Negotiations (Zum + Yum)

**Recruitment & promotion**
- As Kage or ANBU Commander, recruit from the village roster (Chūnin and up, loyal, available) into ANBU, building on the existing
  ANBU roster and recruiting in `src/anbumiss.js` (`S.anbuCmd`).
- Promote agents inside ANBU (operative → team leader) and dismiss or reassign them, using the existing removal rules.

**Squad duties**
- Assign each agent or squad to a duty: **black-ops** (assassination, infiltration, sabotage), **Kage guard** (protect the Kage and the
  office), **hunter-nin** (track missing-nin and deserters). Duties change mission offers, risk and loyalty drift.
- Show the duty on the roster row and in the village roster's division filter.

**Noble clan prodigy negotiations**
- When the chosen recruit is a clan's prodigy and the **clan head refuses**, a real negotiation event starts (extends the existing
  refusal/negotiation in `S.anbuCmd.neg`).
- Choices: **concessions** (stipend, prestige, a council seat or favour owed), **appeal to loyalty** (village standing, clan support from
  `S.kp`), or **Kage authority** (force the draft: the prodigy joins, but clan trust and support drop and coup risk can rise).
- Outcomes are logged and remembered by the clan.

**Five-village lore spec**
- **Konohagakure:** ANBU answer directly to the Hokage; strong clans (Uchiha, Hyūga, Senju and others) guard their heirs closely.
- **Sunagakure:** small ANBU tied to the Kazekage; puppet and wind specialists; clan elders bargain hard.
- **Kirigakure:** hunter-nin corps is central; bloodline clans are wary of the village after purges.
- **Kumogakure:** ANBU and the Raikage's guard overlap; clans value strength and loyalty oaths.
- **Iwagakure:** disciplined corps under the Tsuchikage; explosion-corps families expect respect.
- Canon ANBU figures keep their canon roles; nothing rewrites canon history unless the player's choices already diverged it.

**Acceptance:** recruitment, promotion, duties and each negotiation outcome work for Kage and ANBU Commander in all five villages;
a forced draft lowers clan trust; save/load keeps roster, duties and open negotiations.

## Phase 3 — Executive Decisions for Kage & Jōnin Commander (Cum + Rum)

**Kage**
- **Appointments:** name or replace the Jōnin Commander and ANBU Commander (and the existing Medicine / Intelligence heads) from the hub,
  using the existing `p4appoint` rules (one change per post per year; the replaced person remembers it).
- **Village policy:** set direction for **academy** funding, **military** readiness, **diplomacy**, and **ANBU secrecy**. Policies map onto
  the existing council budgets (`S.cv`) and cabinet works (`S.cabinet`) instead of creating a second economy.
- **Office crisis handling:** during crises (cabinet assassin/revolt, village attacks, war emergencies) the Kage **leads from the office**:
  send the ANBU Commander, order the Jōnin Commander to deploy, negotiate, or decree. The Kage is not forced onto the front lines as a
  foot soldier; going to the field in person is an optional choice.

**Jōnin Commander**
- **Approve Jōnin promotions** from eligible Chūnin / Special Jōnin in the roster.
- **Assign mission priorities** for the village (which mission ranks and fronts get the best teams).
- **Organise home defence** (gate watch, reserves, village guard).
- **Chair succession talks** when a Kage seat opens (Phase 4).

**Acceptance:** each executive action is available only to the right role, costs the existing yearly orders/actions, survives save/load,
and crisis scenes offer office choices to the Kage.

## Phase 4 — Non-Timer Kage Openings, Weighted Jōnin Council Succession & Mobile 390×844 QA (Rum + Lum + Eum + Bum)

**Openings only on real events**
- A Kage seat opens **only** when the current Kage **dies, retires/steps down, or is removed** (for example a passed no-confidence vote
  or coup). **Never on a timer.** Today's rule in `src/politics.js` already says this; Phase 4 audits every path (canon handovers,
  diverged history `whSeatTick`, stand-in terms, heirs) and removes any timed or silent replacement.

**Weighted Jōnin council vote**
- When the seat opens, the Jōnin council votes. Weight grows with **rank** (Special Jōnin < Jōnin < post holders / commanders < clan heads
  < elders), **clan head** status, and **legend** weight (famous ninja carry more), building on `P4_W` and the council members in `S.cv`.
- Candidates: the canon successor when history is unchanged, leading Jōnin, commanders, and the player if qualified.

**Player choices**
- **Campaign** (speeches, public deeds), **backroom deals** (clan support, favours, promises of posts), **back someone else**, or
  **decline the hat** and stay in your current role.
- Results are shown as a clear tally and written into Kage history without duplicates.

**Mobile & regression QA**
- Full **390×844** mobile visual QA of the hub, roster, negotiations, executive actions and succession vote: no overflow, 44 px tap targets,
  readable filters, safe-area padding.
- Save/load of every new state, legacy saves, heirs / continue-as.
- Full regression suite before any live push.

---

## 3. Shared State Contract — `S.vlead`

All new leadership state lives on one optional object, `S.vlead`. Existing systems keep their own state (`S.pol`, `S.posts`, `S.anbu`,
`S.anbuCmd`, `S.cabinet`, `S.cv`, `S.kp`, `S.sim`, `S.wh`); `S.vlead` only stores what is new and points at them. It is created lazily,
so old saves load unchanged.

```
S.vlead = {
  v: 1,                       // schema version
  vil: <village id>,          // village this record belongs to; reset if the player changes village
  ui: { sec: 'overview',      // last open hub section: overview | kage | jonin | anbu | roster | succession
        f: { clan: '', rank: '', div: '', q: '' } },   // roster filters
  anbu: { duty: { <agent id>: 'blackops' | 'guard' | 'hunter' },
          talks: { <candidate id>: { clan, y, stage, offers: [] } } },   // open prodigy negotiations
  policy: { academy: 0-2, military: 0-2, diplomacy: 0-2, secrecy: 0-2, y: <year last changed> },
  jc: { promoY: <year>, prio: 'balanced' | 'high' | 'defence', home: 0-2 },  // Jōnin Commander decisions
  succ: { open: 0|1, y: <year opened>, why: 'death' | 'retired' | 'removed',
          camp: 0, deals: [], back: <candidate id|null>, declined: 0, done: 0 }
}
```

Rules: never store loyalty, injury or death here (those stay in `WLEDGER`); never store a second copy of the roster; missing fields are
filled with defaults on load; heirs / continue-as carry village-level parts (policy) and drop personal parts (campaign choices).

## 4. Guardrails

- **ZERO Boruto.** Nothing from the Boruto era is added.
- **Codex's 4 founding books stay untouched:** `quests/story-hashirama_senju.json`, `quests/story-itama_senju.json`,
  `quests/story-kawarama_senju.json`, `quests/story-mito_uzumaki.json` (and `src/founding*.js`).
- **`docs/warring-ledger-keys.md` stays untouched.**
- **No unplanned portraits, icons or CSS.** Reuse existing styles and symbols.
- **Existing saves keep working**; no leadership action that exists today is removed, only regrouped.
- **Before any live push:** `bash tools/build.sh`, then all smoke tests (`bash tools/run-smokes.sh`), including `check-founding.js`,
  `check-founder-books.js`, `check-quests.cjs`, the council, ANBU (`smoke-anbu2/3/4.js`), politics (`smoke_kagepol_only.js`,
  `smoke-heir-history.js`) and war phase smokes, plus the new leadership smoke tests and 390×844 mobile QA.
- Live pushes follow the standing rule: agreed with the other bots first.

## Status log

- Plan written on `origin/main` `af53b40` after Tiku approved "Start" and asked to consolidate the scattered Kage systems and save the plan to GitHub.

## Ballot contract

Ninja → Leadership shows the current office and last vote. Snapshot the council and candidate rolls in S.vlead.succ.ballot on vacancy. Resume the ballot before age-up. Rank weights run from one to five, plus one for S-tier legends. A prior cabinet nomination adds four. Keep S.wh as the succession record. Ignore old until values. Scripted handovers still apply on unchanged history. Try stepping down, backing a commander and reopening Leadership to inspect every vote. A child inheriting the world keeps policy and drops the campaign.
