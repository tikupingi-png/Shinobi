# Leadership Lore, Canon & Duplicate-Kage Audit

Base: `origin/main` `af53b40bf9adab12ae62a5322bb5bc8cb4797e90` (branch `lead-lore`). Read-only audit: no game source was changed.
Line numbers are from that commit. Runtime checks were run headless against the built `index.html` in a Node `vm` (same pattern as `tools/smoke-council.js`).

Verification suite: `node tools/smoke-leadership-lore.js` (baseline mode, exits 0 and lists findings) and
`node tools/smoke-leadership-lore.js --strict` (post-merge gate, exits 1 while any duplicate-Kage or timer-succession finding remains).

## Summary

| # | Kind | Where | Severity |
|---|------|-------|----------|
| D1 | Duplicate canon Kage: council seats the displaced canon Kage | `src/council.js:40-55`, cause `src/game.js:1107`, `src/game.js:1172` | High (all 5 villages, 30/30 runs) |
| D2 | Duplicate canon Kage: People card prints the canon Kage role | `src/game.js:1531`, `src/game.js:1510` | High (all 5 villages) |
| D3 | Duplicate canon Kage: role/bio helper keeps the Kage title when the player holds the seat | `src/history.js:82-84` | Medium |
| D4 | Duplicate canon Kage: coup "sitting Kage" lookup names the canon Kage while the player holds the seat | `src/clanhead.js:359`, `src/clanhead.js:378-390`, `src/politics.js:81-83`, `src/politics.js:581` | Medium (helper; coup itself requires "Not Kage", `src/clanhead.js:110`) |
| D5 | Duplicate canon Kage: year-79 summit seats Danzō as Konoha's chair even if the player is Hokage | `src/summit.js:182` | Medium (Konoha, year 79) |
| D6 | Powerhouses lists the displaced canon Kage (as "Shinobi", no Kage title) | `src/game.js:1699-1702` | Low |
| D7 | After the player Kage dies, the displaced canon Kage can be voted back in under the next number | `src/politics.js:273-276`, `src/politics.js:496-500` | Low / design note |
| T1 | Canon handovers fire on the calendar year, not on a death/retirement event in the save | `src/politics.js:401-407`, `src/game.js:1155-1160` | By design for untouched canon; Phase 4 audit item |
| T2 | Stand-in Kage has a tenure end year (`until`) | `src/politics.js:93-94`, `src/politics.js:406` | Timer leak (gap years) |
| T3 | Diverged-history holder leaves at the end of "their own term" (`until`) | `src/politics.js:261` | Timer leak |
| T4 | Minato kept as Fourth Hokage gets `until: 82` | `src/crisis-kyuubi.js:309` | Timer leak |
| T5 | Madara elected First Hokage gets `until: 25` | `src/livinghistory.js:106` | Timer leak |
| L1 | Kumo and Iwa have no clans in clan politics / council clan seats | `src/kagepol.js:12-14`, `src/clanexpansion-map.js:78-79` | Medium |
| L2 | Coup fallback uses clan ids that do not exist in the clan data, incl. "Kazekage Clan Elder" / "Tsuchikage Clan Elder" | `src/clanhead.js:162-165` | Low |
| L3 | Three different canon Kage tables disagree on years and on post-war Kage | `src/game.js:1155-1160`, `src/politics.js:571-578`, `src/clanhead.js:173-208` | Medium |
| L4 | Kurotsuchi's data role says "Fourth Tsuchikage" (later-era title); rewritten at load | `src/history.js:114-115` | Low (handled) |
| B1 | One lore comment names the excluded later era | `src/history.js:114` | Note only; no later-era character, clan or faction in leadership code |

Clean already:
- Five-village titles: `src/game.js:31-34` maps Konoha→Hokage, Suna→Kazekage, Kiri→Mizukage, Iwa→Tsuchikage, Kumo→Raikage. `P4_FIVE` (`src/politics.js:569`) agrees.
- "Current Kage" shows the player for their own village (`src/politics.js:588`).
- "Kage history" drops the canon holder of the player's number (`src/politics.js:162-167`, `src/politics.js:199`).
- Canon "X becomes the Hokage" news is suppressed for a village whose seat the player holds or held (`src/history.js:16-19`, `src/game.js:1182`).
- The council removes an NPC "kage" member while the player is Kage (`src/council.js:72-74`). The duplicate is not a Kage-role member; it is the displaced canon Kage picked as elder/post/jōnin (D1).
- While the player stayed Kage, yearly ticks did not overwrite the player's seat (runtime: Konoha player Third Hokage from year 41 stayed seated until death).
- Uzushio aid council crisis is Konoha-only (`src/council.js:475`). No "Hokage" wording leaks to other villages in the leadership screens; `src/npcsim.js:40` "Adviser to the Hokage" is tied to Homura and Koharu by id.

## 1. Duplicate canon Kage

### D1 — Council seats the displaced canon Kage
- `src/council.js:40-55`: council members (elder, post holder, jōnin, special jōnin, clan head) are picked with `pickCanon({..., allowKage:false})`.
- `src/game.js:1107`: `allowKage:false` excludes only the ids returned by `kageOf(v, y)`.
- `src/game.js:1172`: `kageOf` returns `null` when the player holds the seat (`P4.playerKage(v)`), and also when the diverged holder is the player. So the displaced canon Kage is no longer excluded.
- Runtime, player made Kage at year 41, 6 runs per village: the displaced canon Kage sat on the council in 30/30 runs.
  - Konoha: Hiruzen Sarutobi (elder or jōnin). Suna: The Third Kazekage. Kumo: Third Raikage. Iwa: Ōnoki. Kiri: Third Mizukage.

### D2 — People card prints the canon Kage title
- `src/game.js:1531`: the People card prints `x.role` directly.
- `src/game.js:1510-1513`: `peopleLists()` keeps the canon character with the unchanged role.
- Runtime at year 41 with the player as Kage, the card text still reads: "Hiruzen Sarutobi: Third Hokage, known as the Professor", "The Third Kazekage: Third Kazekage and Magnet Release user", "Third Raikage: Third Raikage of Kumogakure", "Ōnoki: Third Tsuchikage of Iwagakure", "Third Mizukage: Third Mizukage of Kirigakure".
- The Kage chip on the same card is safe: it uses `isVillageKage` (`src/game.js:1175`), which goes through `kageOf`.

### D3 — Role/bio helper
- `src/history.js:82-84`: `hxRole` keeps a canon Kage title when `kageOf` says this person is the sitting Kage. When the player holds the seat, `kageOf` is `null`, so the check fails; the title is only replaced if the term is already past. While the displaced canon Kage's term is current, the bio keeps "Third Hokage" etc. Used for character bios via `srkVars` (`src/history.js:85`).

### D4 — Coup sitting-Kage lookup
- `src/clanhead.js:359`: the live seat is ignored when `seat.player` is true.
- `src/clanhead.js:378-390`: falls back to `P4.kageNow`, which calls `p4canon` (`src/politics.js:581`), described as "immune to the player-term override hook" (`src/politics.js:81-83`).
- Runtime: with the player as Kage at year 41, `KH_COUP.sittingKage` returned "Third Hokage Hiruzen Sarutobi" (and the matching canon Kage in Suna, Kumo, Iwa, Kiri).
- The coup action itself requires "Not Kage" (`src/clanhead.js:110`), so this is a helper-level leak that matters if any other screen or a later leadership module calls `KH_COUP.sittingKage` / `KH_COUP.resolve`.

### D5 — Year-79 summit
- `src/summit.js:182`: if Danzō is alive in year 79 and the player is from Konoha, Danzō is seated as Konoha's chair (`sm.K.L`) without checking whether the player is Hokage. Normal summits skip the player's village chair when the player is Kage (`src/summit.js:60`).

### D6 — Powerhouses
- `src/game.js:1699-1702`: `fieldRoster` adds every living A/S-tier canon shinobi of the village with role "Shinobi" and never checks the Kage seat. The displaced canon Kage is listed, but not titled as Kage.

### D7 — Displaced canon Kage voted back under the next number
- `src/politics.js:273-276` (`whPick`) and `src/politics.js:496-500` (`p4vacate`) offer "the canon Kage of this year" as the successor candidate.
- Runtime: a Konoha player who was Third Hokage died in office in year 47; the log read "Hiruzen Sarutobi is voted in as Fourth Hokage". Hiruzen is alive and was the Third, so the same person holds two numbers in the diverged line. Not a same-number duplicate, but a lore oddity for Phase 4 to decide on.

## 2. Timer-based vs. non-timer succession

The stated rule (`src/politics.js:6`, `src/politics.js:411`): the seat opens only when its holder dies or steps down.

- **T1** `src/politics.js:401-407`: in untouched history, `why='handover'` when `st.id !== cur.c.id`, where `cur = p4canon(v, y)` comes from the year ranges in `KAGE_TERMS` (`src/game.js:1155-1160`). The handover is triggered by the calendar crossing a canon boundary. Runtime (untouched canon) it narrates canon deaths and retirements correctly, e.g. year 61 "The Third Hokage Hiruzen Sarutobi stepped down. Minato Namikaze is voted in as Fourth Hokage", year 80 Tsunade → Kakashi. It is still a year-driven path, and it does not look at whether the canon holder actually died or retired in this save (for example if the player saved them).
- **T2** `src/politics.js:93-94`: a stand-in seat gets `until` = next canon start − 1 (if within 25 years) or `y + ri(10, 22)`. `src/politics.js:406`: `else if (y > st.until || whDead(st, y)) why = 'term'` opens the seat when that year passes, even if the stand-in is alive.
- **T3** `src/politics.js:261`: in diverged history, `else if (st.until != null && y > st.until) verb = ... 'stepped down'`. `src/politics.js:293` sets `until` to the death year for canon holders (fine), but `src/politics.js:294` leaves other canon-flagged holders with `until = null`; NPC stand-ins keep a tenure year.
- **T4** `src/crisis-kyuubi.js:309`: `seat.until = 82` for Minato kept as Fourth Hokage. `whSeatTick` then ends his reign in year 83 by the calendar.
- **T5** `src/livinghistory.js:106`: `until: 25` for Madara elected First Hokage. Same mechanism.
- Player reign: runtime check kept the player as Third Hokage across years 42-46 with no overwrite. `src/politics.js:399` returns early while `S.rank === 'kage'`.

## 3. Five-village lore, titles, ranks, noble clans

Titles (`src/game.js:31-34`): Konoha Hokage, Suna Kazekage, Kiri Mizukage, Iwa Tsuchikage, Kumo Raikage. Minor villages use "Village Leader". No Konoha-title bleed found in the leadership screens.

Clans as the game defines them:
- `data.js` lists, among others, Konoha: Uchiha, Senju, Hyūga, Uzumaki, Nara, Akimichi, Yamanaka, Aburame, Inuzuka, Sarutobi, Hatake, Shimura, Kurama, Fūma, Namikaze, Yūhi; Suna: Sabaku; Kumo: Yotsuki; Iwa: Kamizuru; Kiri: Hoshigaki, Hōzuki, Yuki, Terumī. Kaguya is `village_none`. Two later-era clans are `village_none` and are removed at load by the later-era filter (`src/game.js:17-22`).
- **L1** `src/clanexpansion-map.js:78-79` then keeps only a playable roster: uchiha, senju, namikaze, sabaku, hyuga, uzumaki, otsutsuki, nara, akimichi, yamanaka, aburame, inuzuka, sarutobi, kaguya, hozuki, yuki, terumi. Yotsuki, Kamizuru, Hoshigaki, Hatake, Shimura, Fūma, Yūhi and Kurama drop out of `D.clans`.
- `kpList` (`src/kagepol.js:12-14`) builds clan politics from `D.clans`. Runtime result for a clanless player: Konoha 11 clans (Uchiha, Senju, Hyūga, Uzumaki, Nara, Akimichi, Yamanaka, Aburame, Inuzuka, Sarutobi, Namikaze); Suna: Sabaku; **Kumo: none; Iwa: none**; Kiri: Hōzuki, Yuki, Terumī. Council clan-head seats use the same list (`src/council.js:68`).
- **L2** `src/clanhead.js:162-165`: coup clan-head fallbacks name `clan_shirogane`, `clan_akasuna`, `clan_suna_elder` ("Kazekage Clan Elder"), `clan_nii`, `clan_kumo_storm`, `clan_kumo_elder`, `clan_karatachi`, `clan_iwa_stone`, `clan_iwa_blast`, `clan_iwa_elder` ("Tsuchikage Clan Elder"). None of these ids exist in `data.js`. They are display-only fallbacks (`src/clanhead.js:349-355`), but "Kazekage Clan Elder" and "Tsuchikage Clan Elder" read as clan names.
- Council duplicate members: generated council members repeat names in villages with few canon picks. Runtime 20 runs each: Suna 14, Kumo 17, Iwa 12, Kiri 10 runs had a repeated member; Konoha 0.
- ANBU: all villages use "ANBU" / "ANBU Commander" (`src/npcsim.js:17`, `src/politics.js:10`). Kiri's hunter-nin corps is not a separate leadership title; `src/npcsim.js:217` treats hunter as an ANBU-commander fit role. Not a conflict, but Phase 2 may want Kiri wording.

### L3 — Canon Kage tables disagree
- `src/game.js:1155-1160` (`KAGE_TERMS`) and `src/politics.js:571-578` (`P4_STATIC_KAGE`) agree: Konoha Fifth 76-79, Sixth 80-94, Seventh 95+; Kumo Fourth to 94, Fifth (Darui) 95+; Kiri Fifth 77-94, Sixth (Chōjūrō) 95+; Iwa Third to 95, Fourth (Kurotsuchi) 96+.
- `src/clanhead.js:173-208` (`KH_COUP_KAGE`) differs:
  - Konoha Fifth Hokage 75-80 (`src/clanhead.js:180`), Sixth 81-95 (`src/clanhead.js:181`); no Seventh.
  - Kumo First Raikage ends 12, Second starts 13 (`src/clanhead.js:191-192`) vs 15/16 elsewhere; Fourth Raikage runs to 999 (`src/clanhead.js:194`).
  - Kiri Fifth Mizukage runs to 999 (`src/clanhead.js:201`).
  - Iwa Third Tsuchikage ends 98, Fourth starts 99 (`src/clanhead.js:206-207`).
  - Suna First, Kumo First, Kiri First, Iwa First start at -10.
- The coup table is only a fallback (`src/clanhead.js:401-409`), used when the live seat, `P4.kageNow` and `kageOf` give nothing.

### L4 — Kurotsuchi
- `src/history.js:114-115` rewrites Kurotsuchi's role from "Fourth Tsuchikage" because that title is later-era. The Kage tables still list a Fourth Tsuchikage from year 96 (`src/game.js:1160`, `src/politics.js:578`) or 99 (`src/clanhead.js:207`). Years past 79 are the post-war epilogue, so this only matters if leadership screens show those years.

## 4. Later-era content check
- No later-era character, clan or faction appears in the leadership modules (`src/politics.js`, `src/council.js`, `src/councilvote154mod.js`, `src/kagepol.js`, `src/cabinet.js`, `src/npcsim.js`, `src/clanhead.js`, `src/history.js`, `src/summit.js`, `src/summit-kage.js`, `src/anbumiss.js`).
- `src/history.js:114` names the excluded later era in a comment explaining that Kurotsuchi's Fourth Tsuchikage title is excluded. Comment only.
- The ordinary words "code" (ANBU codename, `src/politics.js:682`) and "delta" (a change amount, `src/cabinet.js:25`; a sim record lookup, `src/npcsim.js:148`) are not the later-era characters. The suite matches those ambiguous names only as character/clan ids or capitalised names.

## What the incoming leadership modules must resolve
1. One shared "displaced canon Kage" answer, used by council picking (D1), People cards (D2), `hxRole` (D3), `KH_COUP.sittingKage` (D4), the year-79 summit (D5) and Powerhouses (D6).
2. Remove tenure-year endings (`until`) as a cause of succession (T2-T5); a seat opens only on death, retirement/step-down or removal. Decide how untouched canon handovers (T1) respect saved deaths and saves.
3. Give Kumo and Iwa their clans in clan politics (L1), and align the coup Kage table with `KAGE_TERMS` (L3).

Codex's 4 founding books and `docs/warring-ledger-keys.md` were not touched.
