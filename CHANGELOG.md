# Shinobi Life — CHANGELOG

## v0.1 (2026-12-06) — first playable MVP
Single-file, mobile-first, BitLife-style web app. `index.html` is self-contained (data + game inlined), uses relative paths only, and saves in localStorage (`shinobiLifeSave_v1`, past lives in `shinobiLifeGrave_v1`). Rebuild with `python3 tools/bundle.py`; smoke test with `node tools/smoke.js`.

**In v0.1**
- Character creation: first name, clan or clanless (30 entries from clans.json), village from the clan's `allowed_villages` (main village marked, lore note shown). Clan summary, KG list and rival clan shown on pick.
- Yearly life loop (AGE +1): childhood → Academy at 6 → graduation exam at 12 → Genin → Chūnin Exam → Jōnin (level 35 + 3 B-ranks) → ANBU invite → Kage offer (level 65, rep 80). 4 energy per year for missions (D–S, gated by rank), training (all 11 db stats), rest, hospital, people.
- Stats: health, happiness, reputation, ryō, plus the 11 db ninja stats; level 1–100, XP, skill points.
- Clan skill tree from the db nodes (technique + passive), gated by level, ninja rank (D student, C genin, B chūnin, A/S jōnin), min stats, KG, prerequisite nodes and clan events. Mangekyō branches only show your own pair (plus the inherited eye's nodes under EMS).
- Kekkei Genkai: lifetime odds from the db (`chance_lifetime` × purity modifiers) rolled at birth; birth-roll bloodlines manifest in childhood; rare ones (Senju trio, Gold Dust, Tenseigan, Rinnegan…) awaken when stat conditions are met. Senju multi-KG rule applied. Sharingan awakens age 8–16 (×0.5 later), stages One→Two→Three Tomoe by mastery. Mangekyō rolls on trauma (db per-trigger odds) at 3 tomoe and assigns one of the 20 pairs, showing the pair's single pattern and both eye abilities. EMS: a family donor with a Mangekyō dies → transplant offer (50% per db) → keep both own abilities, inherit ONE donor ability (must differ), strain/blindness removed, own pattern kept.
- Mangekyō eye mastery per eye, eye strain and blindness; Mangekyō gallery of all 20 pair patterns.
- Clan events from the db (age/condition triggers, choices with stat/relation/flag/XP/kg_roll effects), rival-clan feud encounters, clan/village relation bars.
- 58 characters from characters.json (your village, clan and rival clan): talk (dialogue hooks), train, fight, befriend, rival, with relationship bars.
- Health, injuries, illness, ageing and death; end-of-life summary, past-lives list, New Life.

**Placeholders**
- Mangekyō reveal clips ship for two established pairs: Fūjin & Raijin (Kinetic & Vector Control) and Ame-no-Uzume & Benzaiten (Reality & Sensory Distortion). The other 18 pairs keep a CSS/SVG spin from each pair's pattern geometry.
- 18 Mangekyō pairs are shown as DRAFT (needs Tiku approval). All open approvals (invented rivalries, odds, Gold Dust, EMS donor rule, etc.) use current db defaults.

**Known gaps**
- Mangekyō is very rare at db odds (~1–2% of Uchiha lives in sims); use the gallery to preview patterns.
- No combat screen: fights/missions are stat rolls. Technique chakra costs/cooldowns are not used yet.
- Characters are not era-filtered (founders and next-gen can appear together) and do not age or die; no marriage/children/next-generation play.
- Narrative event conditions (envoys, "rival child present", era) default to true.
- Passive "rule" effects are descriptive only; only stat passives change numbers.
- Home-screen icons and a web manifest ship; no service worker, no settings, one save slot. Only smoke-tested (no deep balance pass).
