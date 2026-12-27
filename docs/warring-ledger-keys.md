# Warring States World-Ledger & State Contract

Shared historical contract exposed by the four Warring States frozen battlefield events (`src/crisis-kawarama.js`, `src/crisis-itama.js`, `src/crisis-civilwar.js`, `src/crisis-pact.js`) and `src/warring-history.js`.

Designed so Codex’s four ten-chapter character books (**Hashirama, Mito, Kawarama, Itama**) and Naori’s story (`docs/naori.md`) read the exact same battlefield outcomes, permanent deaths, rescuer identities, and pact terms without duplicating or overwriting combat state.

---

## 1. Canonical Character IDs & Elemental Releases

| Character | Actor ID | Unique Elemental Release (`src/growth.js`) | Technique ID |
|---|---|---|---|
| Kawarama Senju | `char_kawarama_senju` | **Volcano Release · Fissure Vent** (Earth + Fire) | `senju_volcano` (`t:senju_volcano`) |
| Itama Senju | `char_itama_senju` | **Typhoon Release · Turning Wall** (Wind) | `senju_typhoon` (`t:senju_typhoon`) |
| Butsuma Senju | `char_butsuma_senju` | — | — |
| Hashirama Senju | `char_hashirama_senju` | — | — |
| Tobirama Senju | `char_tobirama_senju` | — | — |
| Tōka Senju | `char_toka_senju` | — | — |
| Tajima Uchiha | `char_tajima_uchiha` | — | — |
| Madara Uchiha | `char_madara_uchiha` | — | — |
| Izuna Uchiha | `char_izuna_uchiha` | — | — |
| Hikaku Uchiha | `char_hikaku_uchiha` | — | — |
| Naori Uchiha | `char_naori_uchiha` | — | — |
| Naka Uchiha | `char_naka_uchiha` | — | — |
| Baru Uchiha | `char_baru_uchiha` | — | — |
| Rai Uchiha | `char_rai_uchiha` | — | — |
| Mito Uzumaki | `char_mito_uzumaki` | — | — |
| Ashina Uzumaki | `char_ashina_uzumaki` | — | — |

> Both brothers’ releases are owned by `Growth.brother(id)` in `src/growth.js` (never added to the random jutsu pool) and are reused across `crisis-kawarama.js`, `crisis-itama.js`, and `warring-history.js`.

---

## 2. Permanent Deaths & Rescuer Identity Contract

- **Permanent deaths:** Recorded through `X.die(...)` → `WLEDGER.recordDeath(id, meta)` and mirrored to boolean `<actor>.alive` flags. A later death always overrides an earlier rescue. Check `WLEDGER.isDead(id, curYear())` or `S.ledger.flags['<actor>.alive']`.
- **Rescuer identity:** Whenever the player (or an NPC) rescues or spares a key figure, three flags are written:
  - `<actor>.rescuerId`: `'player'` | actor ID (e.g. `'char_butsuma_senju'`) | `null`
  - `<actor>.rescuerName`: display name (`S.name`) | `null`
  - `<actor>.rescuerClan`: clan ID (e.g. `'clan_uchiha'`, `'clan_senju'`) | `null`

---

## 3. Exact `WLEDGER` Flag Reference

Written via `WLEDGER.setFlag(key, val)`; read via `S.ledger.flags[key]`.

### Year −18 · Kawarama’s Fall (`src/crisis-kawarama.js`)

| Key | Type | Values / Semantics |
|---|---|---|
| `kawarama.saved` | boolean | `true` if Kawarama survived Year −18; `false` if he fell |
| `kawarama.alive` | boolean | Mirrors survival (`true` / `false`) |
| `kawarama.sparedByUchiha` | boolean | `true` if spared/rescued by an Uchiha player. Kawarama remembers **that specific Uchiha** (`kawarama.rescuerName`) while still distrusting the Uchiha clan as a whole |
| `kawarama.rescuerId` | string \| null | `'player'`, `'char_butsuma_senju'`, or `null` |
| `kawarama.rescuerName` | string \| null | Exact name of Kawarama’s rescuer (`S.name`) |
| `kawarama.rescuerClan` | string \| null | Clan ID of rescuer (e.g. `'clan_uchiha'`, `'clan_senju'`) |
| `kawarama.tajimaDead` | boolean | `true` if Tajima died in Year −18 |
| `kawarama.butsumaDead` | boolean | `true` if Butsuma died in Year −18 |
| `kawarama.sacrifice` | boolean | `true` if player died holding the culvert |
| `butsuma.alive` | boolean | `false` if Butsuma was killed |
| `tajima.alive` | boolean | `false` if Tajima was killed |
| `warring.kawarama.saved` | boolean | Mirror written by `warring-history.js` |

### Year −15 · Itama’s Ambush (`src/crisis-itama.js`)

| Key | Type | Values / Semantics |
|---|---|---|
| `itama.saved` | boolean | `true` if Itama survived Year −15; `false` if he fell |
| `itama.alive` | boolean | Mirrors survival (`true` / `false`) |
| `itama.sparedByUchiha` | boolean | `true` if spared/rescued by an Uchiha player |
| `itama.peacePath` | boolean | `true` when Itama survives after Uchiha mercy or player restraint on the shingle, unlocking his pursuit of peace with the Uchiha |
| `itama.rescuerId` | string \| null | `'player'`, `'char_hashirama_senju'`, or `null` |
| `itama.rescuerName` | string \| null | Exact name of Itama’s rescuer (`S.name`) |
| `itama.rescuerClan` | string \| null | Clan ID of rescuer |
| `itama.tajimaDead` | boolean | `true` if Tajima is dead |
| `itama.butsumaDead` | boolean | `true` if Butsuma is dead |
| `butsuma.alive` | boolean | Permanent survival status |
| `tajima.alive` | boolean | Permanent survival status |
| `hikaku.alive` | boolean | Permanent survival status |
| `toka.alive` | boolean | Permanent survival status |
| `warring.itama.saved` | boolean | Mirror written by `warring-history.js` |

### Year −10 · Uchiha Civil War (`src/crisis-civilwar.js`)

| Key | Type | Values / Semantics |
|---|---|---|
| `civilwar.resolved` | boolean | `true` once resolved |
| `civilwar.outcome` | string | `'izanagi_banned'` \| `'izanagi_victory'` \| `'fractured_armistice'` \| `'prevented'` |
| `civilwar.route` | string | `'child'` \| `'retreat'` \| `'sacrifice'` \| `'naori'` \| `'naka'` \| `'compound'` \| `'prevented'` |
| `izanagi.banned` / `ws.izanagi_banned` | boolean | `true` if Izanagi was outlawed |
| `naori.alive` / `ws.naori_alive` | boolean | Permanent survival status |
| `naka.alive` / `ws.naka_alive` | boolean | Permanent survival status |
| `baru.alive` | boolean | Permanent survival status |
| `rai.alive` | boolean | Permanent survival status |
| `naori.rescuerId` / `naori.rescuerName` / `naori.rescuerClan` | string \| null | Recorded when player protected/spared Naori |
| `naka.rescuerId` / `naka.rescuerName` / `naka.rescuerClan` | string \| null | Recorded when player backed/spared Naka |
| `baru.rescuerId` / `baru.rescuerName` / `baru.rescuerClan` | string \| null | Recorded when player spared Baru |
| `rai.rescuerId` / `rai.rescuerName` / `rai.rescuerClan` | string \| null | Recorded when player spared Rai |
| `warring.civilwar.outcome` | string | Normalized mirror (`'izanami_law'` \| `'izanagi_wins'` \| `'truce'`) |
| `warring.izanagi.banned` / `warring.izanami.law` | boolean | Mirrors written by `warring-history.js` |

### Year −2 · The Truce & Senju–Uzumaki Pact (`src/crisis-pact.js`)

| Key | Type | Values / Semantics |
|---|---|---|
| `pact.resolved` | boolean | `true` once resolved |
| `pact.outcome` | string | `'pact_succeeded'` \| `'pact_weakened'` \| `'pact_failed'` |
| `pact.success` / `ws.pact_success` | boolean | `true` for `'pact_succeeded'` or `'pact_weakened'`; `false` for `'pact_failed'` |
| `pact.type` | string | `'marriage'` \| `'military_defense'` \| `'partial'` \| `'failed'` |
| `pact.uzushioDefenseGuaranteed` | boolean | `true` on full pact (`'marriage'` or `'military_defense'`), guaranteeing Uzushio’s independence & mutual defense |
| `pact.hashiramaMitoMarriage` | boolean | `true` **only** when `pact.type === 'marriage'`, both Hashirama & Mito are alive, and the player is **not** dating/married to Mito |
| `mito.playerPartner` | boolean | `true` if the player is dating, engaged to, or married to `char_mito_uzumaki` (`S.partner.charId === 'char_mito_uzumaki'`) |
| `hashirama.loyalFriend` | boolean | `true` when `mito.playerPartner` is true, Hashirama is alive, and the pact did not fail — Hashirama accepts the relationship without bitterness and remains a loyal friend |
| `pact.konohaFounding` | string | `'strong'` \| `'fragile'` \| `'fractured'` |
| `pact.mitoAlliance` | string | `'blood_oath'` \| `'military_defense'` \| `'strained'` \| `'broken'` |
| `pact.mitoStrength` | number | `100` (full) \| `50` (weakened) \| `0` (failed) |
| `pact.councilPower` | string | `'balanced'` \| `'contested'` \| `'splintered'` |
| `hashirama.alive` / `tobirama.alive` / `madara.alive` / `mito.alive` / `ashina.alive` | boolean | Permanent survival status of Pact principals |
| `mito.rescuerId` / `mito.rescuerName` / `mito.rescuerClan` | string \| null | Recorded when the player protects Mito’s delegation |
| `warring.pact.outcome` / `warring.pact.strength` | string / number | Normalized mirrors (`'full'` \| `'partial'` \| `'failed'`, `100` / `50` / `0`) |

---

## 4. `S.*` State Records & Heir Carryover

- `S.kawarama`, `S.itama`, `S.civilwar`, `S.pact`, and `S.warring` hold the full structured records (including `rescuers`, `sparedByUchiha`, `peacePath`, `type`, `uzushioDefenseGuaranteed`, `hashiramaMitoMarriage`, `mitoPlayerPartner`).
- `continueAs` and `WARRING_HISTORY.handoffToHeir` carry all four event records, `S.warring`, permanent deaths, and Warring States year continuity across generations.
- Romance state with Mito is stored on `S.partner` (`charId: 'char_mito_uzumaki'`, `status: 'dating' | 'engaged' | 'married'`, `alive: true`). The Pact event never overwrites or breaks `S.partner`, and automatically routes full success through the **Military & Defense Pact** (`pact.type = 'military_defense'`, `pact.hashiramaMitoMarriage = false`, `pact.uzushioDefenseGuaranteed = true`) whenever the player is with Mito or chooses the military treaty.

---

## 5. Year -14 — The Riverbank Standoff (`src/crisis-riverbank.js`)

Dynamic survivor-aware standoff on the Naka River reacting to Kawarama (Year -18), Itama (Year -15), permanent deaths, and player family choices.

| Ledger Key | Type | Values / Semantics |
| --- | --- | --- |
| `riverbank.resolved` | boolean | `true` once the Year -14 standoff finishes |
| `riverbank.year` | number | `-14` |
| `riverbank.outcome` | string | `'canon_break'` \| `'reluctant_retreat'` \| `'fragile_truce'` |
| `riverbank.bondState` | string | `'broken'` (canon break) \| `'strained'` (reluctant retreat) \| `'secret_truce'` (fragile truce) |
| `riverbank.madaraSharingan` | boolean | `true` when Madara awakens his Sharingan on the Naka bank |
| `riverbank.scale` | string | Exact bank count, e.g. `'3v3'` (canon), `'4v4'` (one brother alive), `'5v5'` (both Kawarama & Itama alive) |
| `riverbank.kawaramaPresent` | boolean | `true` when Kawarama survived Year -18 and appeared on the north bank (Volcano Release) |
| `riverbank.itamaPresent` | boolean | `true` when Itama survived Year -15 and appeared on the north bank (Typhoon Release) |
| `riverbank.itamaPeaceAttempt` | boolean | `true` when Itama's peace path influenced the riverbank outcome |
| `riverbank.uchihaReinforcements` | string[] | Actor IDs of extra Uchiha kin (`char_hikaku_uchiha`, `char_naka_uchiha`, `char_naori_uchiha`) who stepped out to match numbers |
| `riverbank.familyBrought` | boolean | `true` when the player brought living family members down to the riverbank |
| `riverbank.familySheltered` | boolean | `true` when the player kept living family members sheltered on the high ridge |
| `riverbank.butsumaDead` / `riverbank.tajimaDead` / `riverbank.hikakuDead` / `riverbank.tokaDead` / `riverbank.nakaDead` / `riverbank.naoriDead` | boolean | Permanent death flags for major commanders present at the Naka |
| `butsuma.alive` / `tajima.alive` / `hikaku.alive` / `toka.alive` / `naka.alive` / `naori.alive` | boolean | Shared actor-level survival flags updated alongside `WLEDGER` permanent deaths |
| `warring.riverbank.outcome` / `warring.riverbank.scale` | string | Normalized mirrors of `riverbank.outcome` and `riverbank.scale` |

- `S.riverbank` stores the full structured record and is carried to heirs by `WARRING_HISTORY.handoffToHeir`, along with all `riverbank.*` ledger flags.
