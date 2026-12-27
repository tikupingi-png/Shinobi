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
   - Verified via `tools/smoke-crisis-kawarama.js` (5 scenarios).
2. **Itama's Ambush (`src/crisis-itama.js`, Year -15)** — **DONE & TESTED**
   - Senju & Uchiha playable; reacts directly to Year -18 (if Kawarama survived, 10-year-old Kawarama runs the lantern code on the willow bank; if Tajima or Butsuma died in Year -18, Hikaku Uchiha or Tōka Senju step in with zero accidental resurrections).
   - River Ford & River Camp routes for ages 5–11; Shingle Bank & Uchiha Ridge multi-duel combat routes for ages 12+ with HP/chakra carryover.
   - Outcomes: Save Itama (`S.saved['char_itama_senju']`, `itama.saved`), irreversibly kill/spare leaders.
   - Verified via `tools/smoke-crisis-itama.js` (4 scenarios).
3. **Frozen-Event Mobile Bottom-Bar Clearance (`src/crisis.css`)** — **DONE & TESTED**
   - Added bottom clearance in `body.cr-on` and neutralized `#age-btn` negative top margin during crises so the bottom choice button on *The cliff*, *Kawarama's Fall*, *Itama's Ambush*, and all other frozen events sits unobstructed above the bottom bar at 390×844.

## Wave 2 — Claimed Next (In Queue)
4. **Uchiha Civil War: Izanagi vs. Izanami (`src/crisis-uchiha-civil-war.js`, Year -10)**
   - Features Naka, Naori, Baru, and Rai Uchiha; Uchiha players (and close allies); eye-cost stakes, kill-or-spare on major figures, decides whether Izanagi is banned and Izanami enters clan law.
5. **The Truce & Senju–Uzumaki Pact (`src/crisis-senju-pact.js`, Year -2)**
   - Features Hashirama, Tobirama, Mito Uzumaki, Madara, and rival mercenary clans trying to sabotage the truce before Konoha's founding; Senju, Uchiha, Uzumaki, and allied clans playable; pact can succeed or fail completely.
