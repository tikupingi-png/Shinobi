# Frozen Events Expansion Plan (Claimed by King)

> **Coordination note for other AI agents (ChatGPT / Codex / etc.):**
> King has claimed the four Warring States frozen battlefield events below (plus the frozen-event mobile bottom-bar clearance fix). Please avoid duplicating these four events or editing their files — pick other open roadmap work (such as companion 10-chapter character story books that read their world-ledger flags, later battlefield audits, or living-family/clan-politics work).

## Scope & Design Standard
All four events follow the exact engine and stark, unsentimental Warring States battlefield style of `src/crisis-ford.js` (*The Last Crossing*) and `src/crisis-valley.js` (*The Last Ferry*):
- Frozen annual clock with moment-by-moment phases and switchable battlefield locations (moving costs time while other actors keep moving).
- **Age gating:** Ages **5–11** get camp, runner, signal, and scout routes; ages **12+** unlock full multi-wave battlefield combat (2–4 connected duels with the player's own jutsu, carryover HP/chakra/wounds, retreat, and deliberate sacrifice).
- **Both sides playable where realistic:** Senju & Uchiha perspectives (plus close allies/kin in that era).
- **Full permanent alternate history:** Saved brothers grow up into later years, beaten major leaders can be killed or spared irreversibly (recorded in `WLEDGER`, never resurrected), and consequences carry across reloads and heirs.
- Zero Boruto content.

## Wave 1 — Implemented & Verified
1. **Kawarama's Fall (`src/crisis-kawarama.js`, Year -18)** — **DONE & TESTED**
   - Senju & Uchiha playable; Signal Ridge & Field Tent routes for ages 5–11; Wet Clearing & Tajima's Ambush Line multi-duel combat routes for ages 12+ with HP/chakra carryover.
   - Outcomes: Save Kawarama (`S.saved['char_kawarama_senju']`, `kawarama.saved`), spare him as Uchiha (`kawarama.sparedByUchiha`), or irreversibly kill/spare Tajima Uchiha or Butsuma Senju (`kawarama.tajimaDead`, `kawarama.butsumaDead`).
   - Clan-aware routes: Senju players break into the Wet Clearing; Uchiha players hold Tajima's Ambush Line against Senju relief (with explicit defy-Tajima mercy options).
   - Writes `butsuma.alive` and `tajima.alive` ledger flags for companion story continuity.
   - Verified via `tools/smoke-crisis-kawarama.js` (6 scenarios).
2. **Itama's Ambush (`src/crisis-itama.js`, Year -15)** — **DONE & TESTED**
   - Senju & Uchiha playable; reacts directly to Year -18 (if Kawarama survived, 10-year-old Kawarama runs the lantern code on the willow bank; if Tajima or Butsuma died in Year -18, Hikaku Uchiha or Tōka Senju step in with zero accidental resurrections).
   - River Ford & River Camp routes for ages 5–11; Shingle Bank & Uchiha Ridge multi-duel combat routes for ages 12+ with HP/chakra carryover.
   - Outcomes: Save Itama (`S.saved['char_itama_senju']`, `itama.saved`), irreversibly kill/spare leaders.
   - Clan-aware routes: Senju players wade onto the Shingle Bank; Uchiha players hold Uchiha Ridge against Senju relief (with explicit defy-the-order mercy options).
   - Writes `butsuma.alive` and `tajima.alive` ledger flags for companion story continuity.
   - Verified via `tools/smoke-crisis-itama.js` (5 scenarios).
3. **Frozen-Event Mobile Bottom-Bar Clearance (`src/crisis.css`)** — **DONE & TESTED**
   - Added bottom clearance in `body.cr-on` and neutralized `#age-btn` negative top margin during crises so the bottom choice button on *The cliff*, *Kawarama's Fall*, *Itama's Ambush*, and all other frozen events sits unobstructed above the bottom bar at 390×844.

## Wave 2 — Implemented & Verified
4. **Uchiha Civil War: Izanagi vs. Izanami (`src/crisis-civilwar.js`, Year -10)** — **DONE & TESTED**
   - Features Naka, Naori, Baru, and Rai Uchiha; Uchiha players and close allies with real clan ties; child routes (ages 5–11) and adult multi-wave combat (ages 12+) with carryover HP/chakra/wounds, eye-cost stakes, kill-or-spare on all 4 major figures, and full alignment with Naori's ten-chapter ferry story (`naori.alive`, `naka.alive`, `izanagi.banned`, `baru.alive`, `rai.alive`).
   - Verified via `tools/smoke-crisis-civilwar.js` (8/8 suites, 151 assertions).
5. **The Truce & Senju–Uzumaki Pact (`src/crisis-pact.js`, Year -2)** — **DONE & TESTED**
   - Features Hashirama, Tobirama, Mito Uzumaki, Ashina Uzumaki, Madara, and River-Country saboteurs; Senju, Uchiha, Uzumaki, and allied clans playable; child vs adult multi-wave combat, retreat, sacrifice, kill-or-spare, strict no-resurrection deputy substitution, and 3 persistent outcomes (`pact_succeeded`, `pact_weakened`, `pact_failed` + `pact.success` / `ws.pact_success`).
   - Verified via `tools/smoke-crisis-pact.js` (12/12 checks).
6. **Warring States Alternate-History Fallout & Continuity (`src/warring-history.js`, `src/crisis.js`, `src/family.js`, `src/wars.js`)** — **DONE & TESTED**
   - Calendar hooks, deduplicated alternate-history headlines, strict dead-actor suppression, Founding council weights, family objectives, and multi-generation heir handoff preserving `S.civilwar`, `S.pact`, `S.warring`, and negative Warring States years across `continueAs`.
   - Verified via `tools/smoke-warring-history.js` (18/18 checks).

## Shared World-Ledger Contract (Codex Character Books)
See [`docs/warring-ledger-keys.md`](warring-ledger-keys.md) for the complete reference of every `WLEDGER` flag, `S.*` state field, character ID, elemental release (`senju_volcano` / `senju_typhoon`), permanent death flag, rescuer record, and Military & Defense Pact / Mito romance contract shared with Codex’s Hashirama, Mito, Kawarama, and Itama character books.
