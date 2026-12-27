/* ---------- Phase 3: Kage & Jōnin Commander Executive Decisions (src/village-exec.js) ----------
   Plugs into the unified Real Village Leadership hub under S.vlead.exec and exposes window.VLEAD_EXEC.
   Scope:
     - Kage Executive Powers:
         1. Appoint / replace Jōnin Commander & ANBU Commander (with canon & canon-safe fallback shinobi).
         2. Village Direction & Policy (4 levers: academyFunding, militaryReadiness, diplomacy, anbuSecrecy).
         3. Approve / Veto Major Promotions (Special Jōnin, Jōnin, ANBU Captain, Division Lead).
         4. Yearly Village Crises resolved strictly from the Kage Office (Kage is NEVER forced onto front lines).
     - Jōnin Commander Duties:
         1. Approve / Defer / Deny Jōnin Promotions (with candidate dossiers).
         2. Set Village Mission Priorities (balanced, intel_recon, border_patrol, high_rank_contracts, village_defense).
         3. Organize Home Defense (posture, level upgrades, patrol sectors, garrison, emergency drills).
         4. Chair Succession Talks (convene council & Daimyō session, endorse candidates, conclude & record outcome).
   100% plain JSON-serializable state under S.vlead.exec. Old-save safe. Strictly Naruto / Shippuden canon only. */
(function(){
  'use strict';

  var EXEC_VERSION = 1;

  /* ---------- Policy Catalog (4 levers) ---------- */
  var POLICIES = {
    academyFunding: {
      key: 'academyFunding',
      label: 'Academy Funding',
      levels: {
        austere:  { label: 'Austere',  desc: 'Trim academy outlays to save ryō, at the cost of slower recruit readiness.', effects: { recruitQuality: -4, publicTrust: -2, treasuryReserve: 6000, standing: -1 } },
        standard: { label: 'Standard', desc: 'Steady shinobi curriculum and balanced academy upkeep.', effects: { recruitQuality: 1, publicTrust: 1, treasuryReserve: 0, standing: 0 } },
        generous: { label: 'Generous', desc: 'Expand scrolls, instructors, and chakra drills for elite graduates.', effects: { recruitQuality: 6, publicTrust: 3, treasuryReserve: -7000, standing: 2 } }
      },
      order: ['austere', 'standard', 'generous']
    },
    militaryReadiness: {
      key: 'militaryReadiness',
      label: 'Military Readiness',
      levels: {
        peacetime: { label: 'Peacetime', desc: 'Standard patrols and lower upkeep while the village recovers.', effects: { defenseReadiness: -3, villageStrength: -1, publicTrust: 3, treasuryReserve: 5000, standing: 1 } },
        alert:     { label: 'Alert',     desc: 'Heightened border watches and active reserve squads.', effects: { defenseReadiness: 4, villageStrength: 2, publicTrust: 0, treasuryReserve: -4000, standing: 1 } },
        mobilized: { label: 'Mobilized', desc: 'Full war footing across all shinobi divisions and frontier posts.', effects: { defenseReadiness: 9, villageStrength: 5, publicTrust: -4, treasuryReserve: -11000, standing: -1 } }
      },
      order: ['peacetime', 'alert', 'mobilized']
    },
    diplomacy: {
      key: 'diplomacy',
      label: 'Diplomacy',
      levels: {
        isolationist: { label: 'Isolationist', desc: 'Guard borders tightly and keep foreign envoys at arm’s length.', effects: { diplomaticStanding: -6, intelNetwork: 3, defenseReadiness: 2, treasuryReserve: -2000, standing: 0 } },
        pragmatic:    { label: 'Pragmatic',    desc: 'Balanced treaties, joint exams, and measured deterrence.', effects: { diplomaticStanding: 2, intelNetwork: 1, treasuryReserve: 2000, standing: 1 } },
        coalition:    { label: 'Coalition',    desc: 'Active alliances, trade pacts, and shinobi summit outreach.', effects: { diplomaticStanding: 7, intelNetwork: -2, publicTrust: 2, treasuryReserve: 5000, standing: 2 } }
      },
      order: ['isolationist', 'pragmatic', 'coalition']
    },
    anbuSecrecy: {
      key: 'anbuSecrecy',
      label: 'ANBU Secrecy',
      levels: {
        restrained: { label: 'Restrained', desc: 'Strict Kage oversight on black ops; calms clans and citizens.', effects: { intelNetwork: -4, publicTrust: 5, standing: 2 } },
        standard:   { label: 'Standard',   desc: 'Traditional masked corps handling counter-espionage and escorts.', effects: { intelNetwork: 2, publicTrust: 1, standing: 0 } },
        shadow:     { label: 'Shadow',     desc: 'Deep black-ops network watching rivals and hidden threats alike.', effects: { intelNetwork: 8, defenseReadiness: 2, publicTrust: -5, standing: -1 } }
      },
      order: ['restrained', 'standard', 'shadow']
    }
  };

  /* ---------- Jōnin Commander Mission Priorities ---------- */
  var MISSION_PRIORITIES = {
    balanced:            { key: 'balanced',            label: 'Balanced Rotation',   desc: 'Even mix of D–S rank contracts, escorts, and patrols.', effects: { villageStrength: 1, defenseReadiness: 1, treasuryReserve: 3000, intelNetwork: 1 } },
    intel_recon:         { key: 'intel_recon',         label: 'Intel & Recon',       desc: 'Prioritize reconnaissance, border listening posts, and courier tracking.', effects: { intelNetwork: 6, defenseReadiness: 2, treasuryReserve: -1000, diplomaticStanding: -1 } },
    border_patrol:       { key: 'border_patrol',       label: 'Border Patrol',       desc: 'Saturate frontier roads and guard posts with Jōnin-led cells.', effects: { defenseReadiness: 6, villageStrength: 2, treasuryReserve: -2000, publicTrust: 2 } },
    high_rank_contracts: { key: 'high_rank_contracts', label: 'High-Rank Contracts', desc: 'Focus elite squads on A- and S-rank Daimyō and merchant commissions.', effects: { treasuryReserve: 12000, villageStrength: 3, defenseReadiness: -2, diplomaticStanding: 2 } },
    village_defense:     { key: 'village_defense',     label: 'Village Defense',     desc: 'Keep veteran squads near the gates, barrier corps, and civic wards.', effects: { defenseReadiness: 7, publicTrust: 4, treasuryReserve: -3000, villageStrength: 1 } }
  };

  /* ---------- Home Defense Postures ---------- */
  var DEFENSE_POSTURES = {
    standard_watch:     { key: 'standard_watch',     label: 'Standard Watch',     bonus: 0,  upkeep: 0,    desc: 'Routine gate checks and sensory shifts.' },
    barrier_perimeter:  { key: 'barrier_perimeter',  label: 'Barrier Perimeter',  bonus: 8,  upkeep: 3000, desc: 'Continuous village-wide chakra sensing dome.' },
    rapid_response:     { key: 'rapid_response',     label: 'Rapid Response',     bonus: 12, upkeep: 5000, desc: 'Standing Jōnin interception teams ready at every ward.' },
    fortified_garrison: { key: 'fortified_garrison', label: 'Fortified Garrison', bonus: 16, upkeep: 7500, desc: 'Hardened gate bastions, sealed vaults, and reserve battalions.' }
  };

  /* ---------- Yearly Kage Office Crises (NEVER forces Kage to front lines) ---------- */
  var CRISIS_TEMPLATES = [
    {
      key: 'border_skirmish',
      title: 'Border Outpost Skirmish',
      severity: 'high',
      summary: 'Rival shinobi struck a frontier watchtower at dawn. Reports arrive at the Kage Office awaiting your command.',
      choices: [
        { id: 'dispatch_jonin', label: 'Dispatch Jōnin Commander’s Strike Force', desc: 'Order elite squads to secure the border while you coordinate from the Kage Office.', bonusRole: 'jonin_cmdr', deltas: { defenseReadiness: 5, villageStrength: 3, treasuryReserve: -4000, standing: 3 }, outcome: 'Your Jōnin strike force pushed the raiders back across the ridge while you directed reinforcements from the Kage Office.' },
        { id: 'fortify_barriers', label: 'Fortify Border Barriers & Supply Lines', desc: 'Reinforce sensory seals and hold the line with minimal casualties.', deltas: { defenseReadiness: 4, publicTrust: 2, treasuryReserve: -2500, standing: 2 }, outcome: 'Sensory teams sealed the approaches and stabilized the frontier without risking major losses.' },
        { id: 'envoy_parley', label: 'Send Diplomatic Envoys to De-escalate', desc: 'Issue a formal Kage protest and demand border restitution.', deltas: { diplomaticStanding: 5, publicTrust: 1, defenseReadiness: -1, standing: 1 }, outcome: 'Your envoys forced a quiet pullback and preserved trade routes along the border.' }
      ]
    },
    {
      key: 'rogue_infiltration',
      title: 'Rogue Shinobi Infiltration',
      severity: 'high',
      summary: 'Sensory units detected masked missing-nin probing the outer district. The Kage Office must seal the breach.',
      choices: [
        { id: 'anbu_sweep', label: 'Unleash ANBU Counter-Intelligence', desc: 'Authorize the ANBU Commander to hunt the cell quietly before panic spreads.', bonusRole: 'anbu_cmdr', deltas: { intelNetwork: 6, defenseReadiness: 3, publicTrust: 1, standing: 3 }, outcome: 'ANBU hunters neutralized the infiltrators before sunrise while the village slept unaware.' },
        { id: 'gate_lockdown', label: 'Order a Full Gate & Ward Lockdown', desc: 'Seal the gates and sweep every inn and checkpoint.', deltas: { defenseReadiness: 5, publicTrust: -2, treasuryReserve: -2000, standing: 1 }, outcome: 'The lockdown flushed the rogues out of hiding, though merchants grumbled at the delay.' },
        { id: 'false_scrolls', label: 'Feed False Scrolls to Trace Their Handler', desc: 'Use intelligence decoys to uncover who funded the breach.', deltas: { intelNetwork: 7, diplomaticStanding: -1, standing: 2 }, outcome: 'The decoy scrolls exposed a foreign spymaster’s safehouse across the border.' }
      ]
    },
    {
      key: 'supply_shortage',
      title: 'Granary & Medical Supply Shortage',
      severity: 'medium',
      summary: 'A harsh season and disrupted caravans left the hospital and shinobi quarters short of herbs and rations.',
      choices: [
        { id: 'release_reserves', label: 'Release Kage Emergency Reserves', desc: 'Draw down village ryō reserves to restock the hospital and markets.', deltas: { publicTrust: 6, recruitQuality: 2, treasuryReserve: -8000, standing: 4 }, outcome: 'Emergency stores kept the hospital stocked and earned broad gratitude from the clans.' },
        { id: 'daimyo_relief', label: 'Negotiate Daimyō & Merchant Relief', desc: 'Use diplomatic leverage to secure expedited grain and medical caravans.', deltas: { diplomaticStanding: 4, publicTrust: 3, treasuryReserve: -2000, standing: 2 }, outcome: 'Envoys secured a relief charter from the capital, restoring steady supply lines.' },
        { id: 'ration_garrisons', label: 'Enforce Strict Rationing', desc: 'Prioritize shinobi garrisons and barrier crews until the next harvest.', deltas: { defenseReadiness: 3, treasuryReserve: 2000, publicTrust: -4, standing: -1 }, outcome: 'The garrisons stayed sharp, though civilians felt the pinch of strict rations.' }
      ]
    },
    {
      key: 'clan_dispute',
      title: 'Noble Clan Jurisdiction Dispute',
      severity: 'medium',
      summary: 'Two prominent village clans clashed over patrol jurisdiction and training grounds, threatening council unity.',
      choices: [
        { id: 'kage_mediation', label: 'Mediate Personally in the Kage Office', desc: 'Summon both clan heads to your desk and broker a binding accord.', deltas: { publicTrust: 5, diplomaticStanding: 2, standing: 3 }, outcome: 'Both clan heads left the Kage Office with signed patrol boundaries and renewed loyalty.' },
        { id: 'uphold_charter', label: 'Enforce Village Charter Strictly', desc: 'Place the disputed ward directly under the Jōnin Commander.', bonusRole: 'jonin_cmdr', deltas: { defenseReadiness: 4, villageStrength: 2, publicTrust: -1, standing: 2 }, outcome: 'Direct Jōnin oversight ended the bickering and tightened village discipline.' },
        { id: 'shared_oversight', label: 'Grant Joint Council Oversight', desc: 'Split responsibilities and assign mixed-clan squads to the ward.', deltas: { recruitQuality: 3, publicTrust: 2, standing: 1 }, outcome: 'Joint patrols cooled old rivalries and improved coordination between clan heirs.' }
      ]
    },
    {
      key: 'spy_leak',
      title: 'Cipher & Scroll Archive Leak',
      severity: 'high',
      summary: 'A patrol courier’s pouch was copied en route, risking exposure of village mission rosters and cipher keys.',
      choices: [
        { id: 'anbu_purge', label: 'Order a Silent ANBU Audit', desc: 'Have the ANBU Commander trace and plug the leak in total secrecy.', bonusRole: 'anbu_cmdr', deltas: { intelNetwork: 7, publicTrust: -1, standing: 2 }, outcome: 'ANBU operatives isolated the mole and recovered the copied cipher ledger.' },
        { id: 'overhaul_ciphers', label: 'Overhaul All Village Ciphers & Locks', desc: 'Replace patrol codes and reinforce archive seals across every division.', deltas: { defenseReadiness: 4, intelNetwork: 3, treasuryReserve: -4500, standing: 2 }, outcome: 'New seals and rotation codes rendered the stolen copies useless within hours.' },
        { id: 'controlled_leak', label: 'Turn the Leak into Disinformation', desc: 'Feed staged deployment orders to mislead rival intelligence.', deltas: { intelNetwork: 5, diplomaticStanding: -2, villageStrength: 2, standing: 1 }, outcome: 'Rival scouts chased phantom patrols while your real divisions held the advantage.' }
      ]
    },
    {
      key: 'mercenary_raid',
      title: 'Rogue Mercenary Raid on Trade Roads',
      severity: 'medium',
      summary: 'Hired missing-nin bands are ambushing merchant convoys bound for the village.',
      choices: [
        { id: 'jonin_interception', label: 'Deploy Elite Jōnin Interception Squads', desc: 'Task the Jōnin Commander with sweeping the trade road clean.', bonusRole: 'jonin_cmdr', deltas: { villageStrength: 4, defenseReadiness: 3, treasuryReserve: -3000, standing: 3 }, outcome: 'Veteran Jōnin shattered the mercenary camp and reopened the highway.' },
        { id: 'escort_convoys', label: 'Assign Barrier & Escort Teams', desc: 'Protect every caravan with rotating Chūnin and Jōnin guards.', deltas: { publicTrust: 3, treasuryReserve: 2500, defenseReadiness: 2, standing: 2 }, outcome: 'Safe escorts restored merchant confidence and brought steady tariff revenue.' },
        { id: 'bingo_bounties', label: 'Post Official Bingo Book Bounties', desc: 'Put prices on the ring leaders and share intel with allied villages.', deltas: { diplomaticStanding: 3, intelNetwork: 3, treasuryReserve: -2000, standing: 1 }, outcome: 'Allied tracker teams helped drive the mercenaries out of the borderlands.' }
      ]
    }
  ];

  /* ---------- Canon-safe Naruto-era fallback shinobi names (strictly Naruto / Shippuden canon) ---------- */
  var FALLBACK_SHINOBI = {
    village_konoha: [
      { id: 'vlex_konoha_1', name: 'Raido Namiashi', rank: 'Special Jōnin', competence: 74 },
      { id: 'vlex_konoha_2', name: 'Genma Shiranui', rank: 'Special Jōnin', competence: 78 },
      { id: 'vlex_konoha_3', name: 'Aoba Yamashiro', rank: 'Special Jōnin', competence: 72 },
      { id: 'vlex_konoha_4', name: 'Ibiki Morino', rank: 'Jōnin', competence: 82 },
      { id: 'vlex_konoha_5', name: 'Shikaku Nara', rank: 'Jōnin', competence: 88 },
      { id: 'vlex_konoha_6', name: 'Yūgao Uzuki', rank: 'ANBU', competence: 77 }
    ],
    village_suna: [
      { id: 'vlex_suna_1', name: 'Baki', rank: 'Jōnin', competence: 80 },
      { id: 'vlex_suna_2', name: 'Maki', rank: 'Jōnin', competence: 74 },
      { id: 'vlex_suna_3', name: 'Yura', rank: 'Jōnin', competence: 73 },
      { id: 'vlex_suna_4', name: 'Pakura', rank: 'Jōnin', competence: 84 }
    ],
    village_kiri: [
      { id: 'vlex_kiri_1', name: 'Ao', rank: 'Jōnin', competence: 82 },
      { id: 'vlex_kiri_2', name: 'Chōjūrō', rank: 'Jōnin', competence: 79 },
      { id: 'vlex_kiri_3', name: 'Mangetsu Hōzuki', rank: 'Jōnin', competence: 83 },
      { id: 'vlex_kiri_4', name: 'Fuguki Suikazan', rank: 'Jōnin', competence: 76 }
    ],
    village_iwa: [
      { id: 'vlex_iwa_1', name: 'Kitsuchi', rank: 'Jōnin', competence: 85 },
      { id: 'vlex_iwa_2', name: 'Akatsuchi', rank: 'Jōnin', competence: 79 },
      { id: 'vlex_iwa_3', name: 'Kurotsuchi', rank: 'Jōnin', competence: 80 },
      { id: 'vlex_iwa_4', name: 'Mahiru', rank: 'Jōnin', competence: 72 }
    ],
    village_kumo: [
      { id: 'vlex_kumo_1', name: 'Darui', rank: 'Jōnin', competence: 86 },
      { id: 'vlex_kumo_2', name: 'Cee', rank: 'Jōnin', competence: 79 },
      { id: 'vlex_kumo_3', name: 'Dodai', rank: 'Jōnin', competence: 81 },
      { id: 'vlex_kumo_4', name: 'Mabui', rank: 'Jōnin', competence: 78 }
    ],
    generic: [
      { id: 'vlex_gen_1', name: 'Kenji Hayabusa', rank: 'Jōnin', competence: 76 },
      { id: 'vlex_gen_2', name: 'Renji Kuroda', rank: 'Jōnin', competence: 74 },
      { id: 'vlex_gen_3', name: 'Sora Takahashi', rank: 'Special Jōnin', competence: 72 },
      { id: 'vlex_gen_4', name: 'Haruka Sato', rank: 'ANBU', competence: 78 },
      { id: 'vlex_gen_5', name: 'Daichi Fujimoto', rank: 'Jōnin', competence: 75 }
    ]
  };

  /* ---------- Helpers ---------- */
  function stOf(s) { return s || (typeof S !== 'undefined' ? S : null); }
  function num(v, d) { var n = Number(v); return isFinite(n) ? n : d; }
  function clp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function yearOf(s) {
    s = stOf(s);
    if (typeof curYear === 'function' && s === (typeof S !== 'undefined' ? S : null)) {
      try { return curYear(); } catch (_) {}
    }
    if (s && isFinite(s.by) && isFinite(s.age)) return Math.round(s.by + s.age);
    return 40;
  }
  function villageOf(s) { s = stOf(s); return (s && s.village) || 'village_konoha'; }
  function kageLabel(v) {
    if (typeof VILLAGES !== 'undefined' && VILLAGES[v] && VILLAGES[v].kage) return VILLAGES[v].kage;
    return 'Kage';
  }
  function vShort(v) {
    if (typeof vname === 'function') { try { return vname(v); } catch (_) {} }
    if (typeof VILLAGES !== 'undefined' && VILLAGES[v] && VILLAGES[v].n) return VILLAGES[v].n;
    return v || 'the village';
  }
  function escHtml(x) {
    if (typeof esc === 'function') return esc(x);
    return String(x == null ? '' : x).replace(/[&<>"']/g, function(c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }
  function rand01() {
    if (typeof R === 'function') { try { return R(); } catch (_) {} }
    return Math.random();
  }
  function addGameLog(txt, cls) {
    try { if (typeof log === 'function') log(txt, cls || 'info'); } catch (_) {}
  }

  /* ---------- Role Detection & Kage Frontline Exemption ---------- */
  function isKage(s) {
    s = stOf(s);
    if (!s || s.alive === false) return false;
    if (s.rank === 'kage') return true;
    if (s.vlead && s.vlead.role === 'kage') return true;
    try {
      if (typeof S !== 'undefined' && s === S && window.P4 && P4.playerKage && s.village && P4.playerKage(s.village)) return true;
    } catch (_) {}
    return false;
  }

  function isJoninCommander(s) {
    s = stOf(s);
    if (!s || s.alive === false) return false;
    if (Array.isArray(s.posts) && s.posts.indexOf('jonin_cmdr') >= 0) return true;
    if (s.vlead && s.vlead.role === 'jonin_cmdr') return true;
    if (s.vlead && s.vlead.exec && s.vlead.exec.appointments && s.vlead.exec.appointments.jonin_cmdr && s.vlead.exec.appointments.jonin_cmdr.isPlayer) return true;
    return false;
  }

  function getRole(s) {
    if (isKage(s)) return 'kage';
    if (isJoninCommander(s)) return 'jonin_cmdr';
    return null;
  }

  // Kage directs village crises and war strategy from the Kage Office; never forced onto front lines like a foot soldier.
  function isKageExemptFromFrontline(s) {
    return isKage(s);
  }

  /* ---------- State Initialization & Old-Save Hydration ---------- */
  function defaultExecState(v) {
    return {
      v: EXEC_VERSION,
      village: v || 'village_konoha',
      appointments: {
        jonin_cmdr: null,
        anbu_cmdr: null
      },
      appointmentHistory: [],
      policies: {
        academyFunding: 'standard',
        militaryReadiness: 'peacetime',
        diplomacy: 'pragmatic',
        anbuSecrecy: 'standard'
      },
      policyChangedYear: {},
      metrics: {
        recruitQuality: 50,
        defenseReadiness: 50,
        diplomaticStanding: 50,
        intelNetwork: 50,
        publicTrust: 55,
        villageStrength: 50,
        treasuryReserve: 50000
      },
      majorPromotions: {
        pending: [],
        history: []
      },
      crises: {
        active: null,
        history: [],
        lastYear: -9999
      },
      joninCmd: {
        promotionQueue: [],
        promotionHistory: [],
        missionPriority: 'balanced',
        missionPriorityYear: -9999,
        homeDefense: {
          level: 1,
          posture: 'standard_watch',
          patrolSectors: 2,
          barrierIntegrity: 55,
          garrisonAssigned: 40,
          lastDrillYear: -9999,
          drillsCompleted: 0,
          defenseRating: 50
        },
        succession: {
          active: null,
          history: []
        }
      },
      lastTickYear: -9999,
      log: []
    };
  }

  function recomputeDefenseRating(ex) {
    var hd = ex.joninCmd.homeDefense;
    var p = DEFENSE_POSTURES[hd.posture] || DEFENSE_POSTURES.standard_watch;
    var raw = 20 + (hd.level * 8) + p.bonus + (hd.patrolSectors * 3) + Math.round(hd.barrierIntegrity * 0.25) + Math.round(Math.min(120, hd.garrisonAssigned) * 0.1) + Math.min(10, hd.drillsCompleted * 2);
    hd.defenseRating = clp(Math.round(raw), 0, 100);
    return hd.defenseRating;
  }

  function ensureState(s) {
    s = stOf(s);
    if (!s || typeof s !== 'object') return null;
    if (!s.vlead || typeof s.vlead !== 'object' || Array.isArray(s.vlead)) s.vlead = {};
    var v = villageOf(s);
    var def = defaultExecState(v);
    var ex = s.vlead.exec;
    if (!ex || typeof ex !== 'object' || Array.isArray(ex)) {
      s.vlead.exec = def;
      recomputeDefenseRating(s.vlead.exec);
      return s.vlead.exec;
    }
    ex.v = EXEC_VERSION;
    ex.village = typeof ex.village === 'string' && ex.village ? ex.village : v;

    if (!ex.appointments || typeof ex.appointments !== 'object' || Array.isArray(ex.appointments)) ex.appointments = def.appointments;
    if (!('jonin_cmdr' in ex.appointments)) ex.appointments.jonin_cmdr = null;
    if (!('anbu_cmdr' in ex.appointments)) ex.appointments.anbu_cmdr = null;
    if (!Array.isArray(ex.appointmentHistory)) ex.appointmentHistory = [];

    if (!ex.policies || typeof ex.policies !== 'object' || Array.isArray(ex.policies)) ex.policies = def.policies;
    Object.keys(POLICIES).forEach(function(k) {
      if (!POLICIES[k].levels[ex.policies[k]]) ex.policies[k] = def.policies[k];
    });
    if (!ex.policyChangedYear || typeof ex.policyChangedYear !== 'object' || Array.isArray(ex.policyChangedYear)) ex.policyChangedYear = {};

    if (!ex.metrics || typeof ex.metrics !== 'object' || Array.isArray(ex.metrics)) ex.metrics = def.metrics;
    Object.keys(def.metrics).forEach(function(k) {
      var val = num(ex.metrics[k], def.metrics[k]);
      ex.metrics[k] = k === 'treasuryReserve' ? Math.max(0, Math.round(val)) : clp(Math.round(val), 0, 100);
    });

    if (!ex.majorPromotions || typeof ex.majorPromotions !== 'object' || Array.isArray(ex.majorPromotions)) ex.majorPromotions = def.majorPromotions;
    if (!Array.isArray(ex.majorPromotions.pending)) ex.majorPromotions.pending = [];
    if (!Array.isArray(ex.majorPromotions.history)) ex.majorPromotions.history = [];

    if (!ex.crises || typeof ex.crises !== 'object' || Array.isArray(ex.crises)) ex.crises = def.crises;
    if (!Array.isArray(ex.crises.history)) ex.crises.history = [];
    ex.crises.lastYear = num(ex.crises.lastYear, -9999);
    if (ex.crises.active && (typeof ex.crises.active !== 'object' || !Array.isArray(ex.crises.active.choices))) ex.crises.active = null;

    if (!ex.joninCmd || typeof ex.joninCmd !== 'object' || Array.isArray(ex.joninCmd)) ex.joninCmd = def.joninCmd;
    if (!Array.isArray(ex.joninCmd.promotionQueue)) ex.joninCmd.promotionQueue = [];
    if (!Array.isArray(ex.joninCmd.promotionHistory)) ex.joninCmd.promotionHistory = [];
    if (!MISSION_PRIORITIES[ex.joninCmd.missionPriority]) ex.joninCmd.missionPriority = 'balanced';
    ex.joninCmd.missionPriorityYear = num(ex.joninCmd.missionPriorityYear, -9999);

    var hd = ex.joninCmd.homeDefense;
    if (!hd || typeof hd !== 'object' || Array.isArray(hd)) hd = ex.joninCmd.homeDefense = def.joninCmd.homeDefense;
    hd.level = clp(Math.round(num(hd.level, 1)), 1, 5);
    if (!DEFENSE_POSTURES[hd.posture]) hd.posture = 'standard_watch';
    hd.patrolSectors = clp(Math.round(num(hd.patrolSectors, 2)), 1, 6);
    hd.barrierIntegrity = clp(Math.round(num(hd.barrierIntegrity, 55)), 0, 100);
    hd.garrisonAssigned = clp(Math.round(num(hd.garrisonAssigned, 40)), 10, 200);
    hd.lastDrillYear = num(hd.lastDrillYear, -9999);
    hd.drillsCompleted = Math.max(0, Math.round(num(hd.drillsCompleted, 0)));
    recomputeDefenseRating(ex);

    if (!ex.joninCmd.succession || typeof ex.joninCmd.succession !== 'object' || Array.isArray(ex.joninCmd.succession)) ex.joninCmd.succession = def.joninCmd.succession;
    if (!Array.isArray(ex.joninCmd.succession.history)) ex.joninCmd.succession.history = [];
    if (ex.joninCmd.succession.active && typeof ex.joninCmd.succession.active !== 'object') ex.joninCmd.succession.active = null;

    ex.lastTickYear = num(ex.lastTickYear, -9999);
    if (!Array.isArray(ex.log)) ex.log = [];
    if (ex.log.length > 40) ex.log = ex.log.slice(-40);
    return ex;
  }

  function pushExecLog(ex, s, actor, kind, text) {
    ex.log.push({ year: yearOf(s), actor: actor, kind: kind, text: text });
    if (ex.log.length > 40) ex.log = ex.log.slice(-40);
  }

  function applyDeltas(ex, s, deltas) {
    if (!deltas || typeof deltas !== 'object') return;
    Object.keys(deltas).forEach(function(k) {
      var d = num(deltas[k], 0);
      if (!d) return;
      if (k === 'standing') {
        if (typeof s.villageStanding === 'number') s.villageStanding = clp(Math.round(s.villageStanding + d), 0, 100);
      } else if (k === 'treasuryReserve') {
        ex.metrics.treasuryReserve = Math.max(0, Math.round(ex.metrics.treasuryReserve + d));
      } else if (k in ex.metrics) {
        ex.metrics[k] = clp(Math.round(ex.metrics[k] + d), 0, 100);
      }
    });
  }

  function bumpNpcRel(s, cid, delta) {
    if (!s || !cid || !delta) return;
    if (!s.npc || typeof s.npc !== 'object') s.npc = {};
    if (s.npc[cid] && typeof s.npc[cid].rel === 'number') {
      s.npc[cid].rel = clp(Math.round(s.npc[cid].rel + delta), -100, 100);
    }
  }

  /* ---------- Candidate Discovery (Canon + Canon-Safe Fallbacks) ---------- */
  function listAppointeeCandidates(roleKey, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return [];
    var v = villageOf(s);
    var y = yearOf(s);
    var out = [];
    var seen = {};
    var currentKageName = (s.pol && s.pol.kage) || (isKage(s) ? s.name : null);

    // 1. Pull eligible alive village shinobi from D.chars if available
    if (typeof D !== 'undefined' && D && Array.isArray(D.chars)) {
      D.chars.forEach(function(c) {
        if (!c || !c.id || !c.name || seen[c.id]) return;
        if (c.village !== v) return;
        if (s.canonId && c.id === s.canonId) return;
        if (c.name === currentKageName) return;
        if (s.killed && s.killed[c.id] != null) return;
        if (typeof canonAlive === 'function') {
          try { if (!canonAlive(c.id, y)) return; } catch (_) {}
        }
        var age = null;
        if (typeof charAgeIn === 'function') {
          try { age = charAgeIn(c, y); } catch (_) {}
        }
        if (age != null && (age < 18 || age > 68)) return;
        var tier = c.tier || 'B';
        if ('SABC'.indexOf(tier) < 0) return;
        var comp = tier === 'S' ? 88 : tier === 'A' ? 80 : tier === 'B' ? 72 : 65;
        seen[c.id] = 1;
        out.push({
          id: c.id,
          name: c.name,
          village: v,
          rank: roleKey === 'anbu_cmdr' ? 'ANBU Captain' : 'Jōnin',
          canon: true,
          competence: comp,
          loyalty: clp(65 + (s.npc && s.npc[c.id] ? Math.round(num(s.npc[c.id].rel, 0) * 0.25) : 0), 30, 100),
          source: 'canon'
        });
      });
    }

    // 2. Always append canon-safe village fallback candidates so appointments work in any save/era
    var fb = (FALLBACK_SHINOBI[v] || []).concat(FALLBACK_SHINOBI.generic);
    fb.forEach(function(c) {
      if (seen[c.id] || seen[c.name]) return;
      seen[c.id] = 1;
      seen[c.name] = 1;
      out.push({
        id: c.id,
        name: c.name,
        village: v,
        rank: c.rank,
        canon: false,
        competence: c.competence,
        loyalty: 72,
        source: 'village_roster'
      });
    });

    out.sort(function(a, b) { return (b.competence - a.competence) || (a.name < b.name ? -1 : 1); });
    return out.slice(0, 12);
  }

  /* ---------- 1. Kage Appointments (Jōnin Commander & ANBU Commander) ---------- */
  function appointCommander(roleKey, candidateOrId, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isKage(s)) return { ok: false, reason: 'Only the sitting Kage can make commander appointments.' };
    if (roleKey !== 'jonin_cmdr' && roleKey !== 'anbu_cmdr') {
      return { ok: false, reason: 'Unknown commander role: ' + String(roleKey) };
    }

    var pool = listAppointeeCandidates(roleKey, s);
    var picked = null;
    if (typeof candidateOrId === 'string') {
      picked = pool.filter(function(c) { return c.id === candidateOrId || c.name === candidateOrId; })[0] || null;
    } else if (candidateOrId && typeof candidateOrId === 'object' && candidateOrId.name) {
      picked = {
        id: candidateOrId.id || ('custom_' + String(candidateOrId.name).toLowerCase().replace(/[^a-z0-9]+/g, '_')),
        name: String(candidateOrId.name),
        village: villageOf(s),
        rank: candidateOrId.rank || (roleKey === 'anbu_cmdr' ? 'ANBU Commander' : 'Jōnin Commander'),
        canon: !!candidateOrId.canon,
        competence: clp(Math.round(num(candidateOrId.competence, 75)), 40, 100),
        loyalty: clp(Math.round(num(candidateOrId.loyalty, 75)), 20, 100),
        source: candidateOrId.source || 'direct'
      };
    } else if (!candidateOrId && pool.length) {
      picked = pool[0];
    }
    if (!picked) return { ok: false, reason: 'No eligible candidate found.' };

    var prev = ex.appointments[roleKey];
    var y = yearOf(s);
    var record = {
      id: picked.id,
      name: picked.name,
      village: villageOf(s),
      appointedYear: y,
      canon: !!picked.canon,
      rank: roleKey === 'anbu_cmdr' ? 'ANBU Commander' : 'Jōnin Commander',
      loyalty: picked.loyalty,
      competence: picked.competence,
      source: picked.source,
      isPlayer: false
    };
    ex.appointments[roleKey] = record;
    ex.appointmentHistory.push({
      role: roleKey,
      id: record.id,
      name: record.name,
      prevName: prev ? prev.name : null,
      year: y,
      by: s.name || kageLabel(villageOf(s))
    });
    if (ex.appointmentHistory.length > 24) ex.appointmentHistory = ex.appointmentHistory.slice(-24);

    // Real village & morale effects
    var compBonus = Math.max(1, Math.round((record.competence - 60) / 8));
    if (roleKey === 'jonin_cmdr') {
      applyDeltas(ex, s, { defenseReadiness: compBonus, villageStrength: compBonus, standing: prev ? 1 : 2 });
    } else {
      applyDeltas(ex, s, { intelNetwork: compBonus + 2, publicTrust: prev ? 0 : 1, standing: prev ? 1 : 2 });
    }
    bumpNpcRel(s, record.id, 10);
    if (prev && prev.id && prev.id !== record.id) bumpNpcRel(s, prev.id, -8);

    var roleName = roleKey === 'anbu_cmdr' ? 'ANBU Commander' : 'Jōnin Commander';
    var msg = 'Appointed ' + record.name + ' as ' + roleName + (prev ? ' (replacing ' + prev.name + ')' : '') + '.';
    pushExecLog(ex, s, 'kage', 'appointment', msg);
    addGameLog('🏛️ ' + kageLabel(villageOf(s)) + ' Decree: ' + msg, 'good');
    return { ok: true, role: roleKey, appointee: record, previous: prev };
  }

  /* ---------- 2. Kage Village Direction & Policy (4 levers) ---------- */
  function setPolicy(policyKey, level, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isKage(s)) return { ok: false, reason: 'Only the Kage can set village policy.' };
    var spec = POLICIES[policyKey];
    if (!spec) return { ok: false, reason: 'Unknown policy lever: ' + String(policyKey) };
    var lvl = spec.levels[level];
    if (!lvl) return { ok: false, reason: 'Invalid level "' + String(level) + '" for ' + policyKey };

    var prev = ex.policies[policyKey];
    if (prev === level) return { ok: true, unchanged: true, policy: policyKey, level: level };

    ex.policies[policyKey] = level;
    ex.policyChangedYear[policyKey] = yearOf(s);

    // Immediate modest transition effect (half of yearly magnitude)
    var imm = {};
    Object.keys(lvl.effects).forEach(function(k) {
      if (k === 'treasuryReserve') return; // treasury changes settle on yearly tick
      var v = lvl.effects[k];
      imm[k] = v > 0 ? Math.max(1, Math.round(v * 0.5)) : v < 0 ? Math.min(-1, Math.round(v * 0.5)) : 0;
    });
    applyDeltas(ex, s, imm);

    var msg = 'Set ' + spec.label + ' to ' + lvl.label + ' (was ' + spec.levels[prev].label + ').';
    pushExecLog(ex, s, 'kage', 'policy', msg);
    addGameLog('📜 ' + kageLabel(villageOf(s)) + ' Policy: ' + msg, 'info');
    return { ok: true, policy: policyKey, previous: prev, level: level, effects: lvl.effects };
  }

  function applyYearlyPolicies(s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return null;
    var summary = {};
    Object.keys(POLICIES).forEach(function(k) {
      var lvlKey = ex.policies[k];
      var lvl = POLICIES[k].levels[lvlKey];
      if (!lvl) return;
      applyDeltas(ex, s, lvl.effects);
      summary[k] = lvlKey;
    });
    return summary;
  }

  /* ---------- 3. Kage Approve / Veto Major Promotions ---------- */
  var MAJOR_PROMO_ROLES = [
    { from: 'Chūnin', to: 'Special Jōnin', division: 'Interrogation & Intel' },
    { from: 'Special Jōnin', to: 'Jōnin', division: 'Field Operations' },
    { from: 'ANBU', to: 'ANBU Captain', division: 'ANBU Black Ops' },
    { from: 'Jōnin', to: 'Division Lead', division: 'Barrier & Defense Corps' }
  ];

  function seedMajorPromotions(s, count) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return [];
    var want = num(count, 2);
    var y = yearOf(s);
    var pool = listAppointeeCandidates('jonin_cmdr', s);
    var used = {};
    ex.majorPromotions.pending.forEach(function(p) { used[p.candidateId] = 1; });
    ex.majorPromotions.history.slice(-8).forEach(function(p) { used[p.candidateId] = 1; });

    var idx = 0;
    while (ex.majorPromotions.pending.length < want && idx < pool.length) {
      var c = pool[idx++];
      if (used[c.id]) continue;
      used[c.id] = 1;
      var track = MAJOR_PROMO_ROLES[(ex.majorPromotions.history.length + ex.majorPromotions.pending.length) % MAJOR_PROMO_ROLES.length];
      ex.majorPromotions.pending.push({
        id: 'mp_' + y + '_' + (ex.majorPromotions.history.length + ex.majorPromotions.pending.length + 1),
        candidateId: c.id,
        name: c.name,
        currentRank: track.from,
        targetRank: track.to,
        division: track.division,
        merit: clp(Math.round(c.competence + 6), 55, 99),
        year: y,
        reason: 'Recommended by division seniors for ' + track.to + ' (' + track.division + ').'
      });
    }
    return ex.majorPromotions.pending;
  }

  function decideMajorPromotion(promoId, decision, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isKage(s)) return { ok: false, reason: 'Only the Kage can approve or veto major promotions.' };
    if (decision !== 'approved' && decision !== 'vetoed') {
      return { ok: false, reason: 'Decision must be "approved" or "vetoed".' };
    }
    var idx = -1;
    for (var i = 0; i < ex.majorPromotions.pending.length; i++) {
      if (ex.majorPromotions.pending[i].id === promoId) { idx = i; break; }
    }
    if (idx < 0) return { ok: false, reason: 'Promotion dossier not found: ' + String(promoId) };

    var item = ex.majorPromotions.pending.splice(idx, 1)[0];
    var y = yearOf(s);
    var rec = {
      id: item.id,
      candidateId: item.candidateId,
      name: item.name,
      currentRank: item.currentRank,
      targetRank: item.targetRank,
      division: item.division,
      decision: decision,
      year: y,
      by: s.name || kageLabel(villageOf(s)),
      note: decision === 'approved' ? 'Sealed by Kage decree.' : 'Vetoed at the Kage Office.'
    };
    ex.majorPromotions.history.push(rec);
    if (ex.majorPromotions.history.length > 30) ex.majorPromotions.history = ex.majorPromotions.history.slice(-30);

    if (decision === 'approved') {
      applyDeltas(ex, s, { villageStrength: 3, publicTrust: 2, standing: 1 });
      bumpNpcRel(s, item.candidateId, 12);
      pushExecLog(ex, s, 'kage', 'promotion', 'Approved ' + item.name + ' for ' + item.targetRank + '.');
      addGameLog('🎖️ Kage Seal: Approved ' + item.name + ' for ' + item.targetRank + ' (' + item.division + ').', 'good');
    } else {
      applyDeltas(ex, s, { defenseReadiness: 1, publicTrust: -1 });
      bumpNpcRel(s, item.candidateId, -10);
      pushExecLog(ex, s, 'kage', 'promotion', 'Vetoed ' + item.name + '’s promotion to ' + item.targetRank + '.');
      addGameLog('📜 Kage Veto: Vetoed ' + item.name + '’s promotion to ' + item.targetRank + '.', 'info');
    }
    return { ok: true, record: rec };
  }

  /* ---------- 4. Kage Yearly Village Crises (Strictly from the Kage Office) ---------- */
  function triggerYearlyCrisis(s, opts) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    opts = opts || {};
    if (!isKage(s)) return { ok: false, reason: 'Yearly Kage crises only trigger for a sitting Kage.' };
    var y = yearOf(s);
    if (!opts.force && (ex.crises.active || ex.crises.lastYear === y)) {
      return { ok: true, alreadyTriggered: true, crisis: ex.crises.active };
    }

    var tpl = null;
    if (opts.key) {
      tpl = CRISIS_TEMPLATES.filter(function(c) { return c.key === opts.key; })[0] || null;
    }
    if (!tpl) {
      var recentKeys = ex.crises.history.slice(-3).map(function(h) { return h.key; });
      var avail = CRISIS_TEMPLATES.filter(function(c) { return recentKeys.indexOf(c.key) < 0; });
      var pickPool = avail.length ? avail : CRISIS_TEMPLATES;
      tpl = pickPool[Math.floor(rand01() * pickPool.length) % pickPool.length];
    }

    ex.crises.active = {
      id: 'crisis_' + y + '_' + tpl.key,
      key: tpl.key,
      title: tpl.title,
      summary: tpl.summary,
      severity: tpl.severity,
      year: y,
      officeOnly: true,
      forcedFrontline: false,
      choices: tpl.choices.map(function(ch) {
        return { id: ch.id, label: ch.label, desc: ch.desc, bonusRole: ch.bonusRole || null };
      })
    };
    ex.crises.lastYear = y;
    pushExecLog(ex, s, 'kage', 'crisis', 'Kage Office Crisis: ' + tpl.title + '.');
    addGameLog('🏛️ Kage Office Briefing: ' + tpl.title + ' — awaiting your executive order.', 'bad');
    return { ok: true, crisis: ex.crises.active };
  }

  function resolveCrisis(choiceId, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isKage(s)) return { ok: false, reason: 'Only the Kage can resolve Kage Office crises.' };
    var active = ex.crises.active;
    if (!active) return { ok: false, reason: 'No active village crisis.' };

    var tpl = CRISIS_TEMPLATES.filter(function(c) { return c.key === active.key; })[0];
    if (!tpl) return { ok: false, reason: 'Unknown crisis template.' };
    var ch = tpl.choices.filter(function(c) { return c.id === choiceId; })[0];
    if (!ch) return { ok: false, reason: 'Invalid crisis choice: ' + String(choiceId) };

    // Copy deltas and apply commander & home defense bonuses (resolved strictly from the Kage Office)
    var applied = {};
    Object.keys(ch.deltas).forEach(function(k) { applied[k] = ch.deltas[k]; });
    var bonusNote = '';
    if (ch.bonusRole && ex.appointments[ch.bonusRole]) {
      var cmdr = ex.appointments[ch.bonusRole];
      var extra = cmdr.competence >= 80 ? 3 : 2;
      applied.standing = (applied.standing || 0) + 1;
      applied.defenseReadiness = (applied.defenseReadiness || 0) + extra;
      bonusNote = ' (' + cmdr.name + ' executed the order efficiently.)';
    }
    if (ex.joninCmd.homeDefense.defenseRating >= 70) {
      applied.publicTrust = (applied.publicTrust || 0) + 1;
    }

    applyDeltas(ex, s, applied);

    var rec = {
      id: active.id,
      key: active.key,
      title: active.title,
      year: active.year,
      choiceId: ch.id,
      choiceLabel: ch.label,
      outcome: ch.outcome + bonusNote,
      handledFrom: 'kage_office',
      forcedFrontline: false,
      deltas: applied
    };
    ex.crises.history.push(rec);
    if (ex.crises.history.length > 24) ex.crises.history = ex.crises.history.slice(-24);
    ex.crises.active = null;

    pushExecLog(ex, s, 'kage', 'crisis_resolved', active.title + ' resolved from the Kage Office: ' + ch.label + '.');
    addGameLog('🏛️ Kage Office Order (' + active.title + '): ' + rec.outcome, 'good');
    return { ok: true, record: rec };
  }

  /* ---------- 5. Jōnin Commander Duties ---------- */
  function seedJoninPromotions(s, count) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return [];
    var want = num(count, 2);
    var y = yearOf(s);
    var pool = listAppointeeCandidates('jonin_cmdr', s);
    var used = {};
    ex.joninCmd.promotionQueue.forEach(function(p) { used[p.candidateId] = 1; });
    ex.joninCmd.promotionHistory.slice(-8).forEach(function(p) { used[p.candidateId] = 1; });

    var idx = 0;
    while (ex.joninCmd.promotionQueue.length < want && idx < pool.length) {
      var c = pool[idx++];
      if (used[c.id]) continue;
      used[c.id] = 1;
      var base = clp(c.competence, 60, 92);
      ex.joninCmd.promotionQueue.push({
        id: 'jp_' + y + '_' + (ex.joninCmd.promotionHistory.length + ex.joninCmd.promotionQueue.length + 1),
        candidateId: c.id,
        name: c.name,
        age: 22 + ((idx * 3) % 14),
        stats: {
          combat: clp(base + 2, 50, 99),
          tactics: clp(base - 2, 50, 99),
          chakra: clp(base, 50, 99)
        },
        missions: 35 + (idx * 7),
        readiness: clp(Math.round((base + 5)), 50, 99),
        year: y,
        status: 'pending'
      });
    }
    return ex.joninCmd.promotionQueue;
  }

  function reviewJoninPromotion(dossierId, decision, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the Jōnin Commander (or Kage) can review Jōnin promotions.' };
    }
    if (decision !== 'approved' && decision !== 'deferred' && decision !== 'denied') {
      return { ok: false, reason: 'Decision must be "approved", "deferred", or "denied".' };
    }
    var idx = -1;
    for (var i = 0; i < ex.joninCmd.promotionQueue.length; i++) {
      if (ex.joninCmd.promotionQueue[i].id === dossierId) { idx = i; break; }
    }
    if (idx < 0) return { ok: false, reason: 'Jōnin dossier not found: ' + String(dossierId) };

    var item = ex.joninCmd.promotionQueue.splice(idx, 1)[0];
    var y = yearOf(s);
    var rec = {
      id: item.id,
      candidateId: item.candidateId,
      name: item.name,
      readiness: item.readiness,
      missions: item.missions,
      decision: decision,
      year: y,
      by: s.name || 'Jōnin Commander',
      note: decision === 'approved' ? 'Promoted to full Jōnin.' : decision === 'deferred' ? 'Deferred for another season of field evaluation.' : 'Denied — did not meet Jōnin standard.'
    };
    ex.joninCmd.promotionHistory.push(rec);
    if (ex.joninCmd.promotionHistory.length > 30) ex.joninCmd.promotionHistory = ex.joninCmd.promotionHistory.slice(-30);

    if (decision === 'approved') {
      applyDeltas(ex, s, { villageStrength: 4, defenseReadiness: 2, standing: 2 });
      bumpNpcRel(s, item.candidateId, 12);
      pushExecLog(ex, s, 'jonin_cmdr', 'jonin_promo', 'Approved ' + item.name + ' for Jōnin promotion.');
      addGameLog('🎖️ Jōnin Commander: Approved ' + item.name + ' for full Jōnin rank.', 'good');
    } else if (decision === 'deferred') {
      applyDeltas(ex, s, { recruitQuality: 1 });
      bumpNpcRel(s, item.candidateId, -2);
      pushExecLog(ex, s, 'jonin_cmdr', 'jonin_promo', 'Deferred ' + item.name + '’s Jōnin promotion.');
      addGameLog('📋 Jōnin Commander: Deferred ' + item.name + '’s Jōnin promotion for further evaluation.', 'info');
    } else {
      applyDeltas(ex, s, { defenseReadiness: 1, publicTrust: -1 });
      bumpNpcRel(s, item.candidateId, -8);
      pushExecLog(ex, s, 'jonin_cmdr', 'jonin_promo', 'Denied ' + item.name + '’s Jōnin promotion.');
      addGameLog('📋 Jōnin Commander: Denied ' + item.name + '’s Jōnin promotion.', 'info');
    }
    return { ok: true, record: rec };
  }

  function setMissionPriority(priorityKey, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the Jōnin Commander (or Kage) can set mission priorities.' };
    }
    var spec = MISSION_PRIORITIES[priorityKey];
    if (!spec) return { ok: false, reason: 'Unknown mission priority: ' + String(priorityKey) };

    var prev = ex.joninCmd.missionPriority;
    ex.joninCmd.missionPriority = priorityKey;
    ex.joninCmd.missionPriorityYear = yearOf(s);

    // Immediate tactical shift
    var imm = {};
    Object.keys(spec.effects).forEach(function(k) {
      if (k === 'treasuryReserve') return;
      var v = spec.effects[k];
      imm[k] = v > 0 ? Math.max(1, Math.round(v * 0.5)) : v < 0 ? Math.min(-1, Math.round(v * 0.5)) : 0;
    });
    applyDeltas(ex, s, imm);

    var msg = 'Set village mission priority to ' + spec.label + '.';
    pushExecLog(ex, s, 'jonin_cmdr', 'mission_priority', msg);
    addGameLog('🗺️ Jōnin Commander: ' + msg, 'info');
    return { ok: true, previous: prev, priority: priorityKey, effects: spec.effects };
  }

  function organizeHomeDefense(action, opts, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the Jōnin Commander (or Kage) can organize home defense.' };
    }
    opts = opts || {};
    var hd = ex.joninCmd.homeDefense;
    var y = yearOf(s);

    if (action === 'set_posture') {
      var pKey = opts.posture;
      if (!DEFENSE_POSTURES[pKey]) return { ok: false, reason: 'Invalid defense posture: ' + String(pKey) };
      hd.posture = pKey;
      recomputeDefenseRating(ex);
      applyDeltas(ex, s, { defenseReadiness: 3 });
      pushExecLog(ex, s, 'jonin_cmdr', 'home_defense', 'Set home defense posture to ' + DEFENSE_POSTURES[pKey].label + '.');
      addGameLog('🛡️ Home Defense: Posture set to ' + DEFENSE_POSTURES[pKey].label + ' (Rating ' + hd.defenseRating + '/100).', 'good');
      return { ok: true, action: action, homeDefense: hd };
    }

    if (action === 'upgrade_level') {
      if (hd.level >= 5) return { ok: false, reason: 'Home defense network is already at maximum level (5).' };
      var cost = 8000 * hd.level;
      if (ex.metrics.treasuryReserve < cost) return { ok: false, reason: 'Insufficient village treasury reserves (' + cost + ' ryō needed).' };
      ex.metrics.treasuryReserve -= cost;
      hd.level += 1;
      hd.barrierIntegrity = clp(hd.barrierIntegrity + 8, 0, 100);
      recomputeDefenseRating(ex);
      applyDeltas(ex, s, { defenseReadiness: 5, publicTrust: 2, standing: 1 });
      pushExecLog(ex, s, 'jonin_cmdr', 'home_defense', 'Upgraded home defense network to Level ' + hd.level + '.');
      addGameLog('🛡️ Home Defense upgraded to Level ' + hd.level + ' (Rating ' + hd.defenseRating + '/100).', 'good');
      return { ok: true, action: action, cost: cost, homeDefense: hd };
    }

    if (action === 'assign_patrols') {
      if (opts.patrolSectors != null) hd.patrolSectors = clp(Math.round(num(opts.patrolSectors, hd.patrolSectors)), 1, 6);
      if (opts.garrisonAssigned != null) hd.garrisonAssigned = clp(Math.round(num(opts.garrisonAssigned, hd.garrisonAssigned)), 10, 200);
      recomputeDefenseRating(ex);
      applyDeltas(ex, s, { defenseReadiness: 2 });
      pushExecLog(ex, s, 'jonin_cmdr', 'home_defense', 'Assigned ' + hd.patrolSectors + ' patrol sectors and ' + hd.garrisonAssigned + ' garrison shinobi.');
      return { ok: true, action: action, homeDefense: hd };
    }

    if (action === 'run_drill') {
      if (hd.lastDrillYear === y && !opts.force) return { ok: false, reason: 'Emergency defense drill already completed this year.' };
      hd.lastDrillYear = y;
      hd.drillsCompleted += 1;
      hd.barrierIntegrity = clp(hd.barrierIntegrity + 6, 0, 100);
      recomputeDefenseRating(ex);
      applyDeltas(ex, s, { defenseReadiness: 4, villageStrength: 2, standing: 1 });
      pushExecLog(ex, s, 'jonin_cmdr', 'home_defense', 'Completed village-wide emergency response drill (Rating ' + hd.defenseRating + '/100).');
      addGameLog('🛡️ Home Defense: Village-wide emergency drill completed (Rating ' + hd.defenseRating + '/100).', 'good');
      return { ok: true, action: action, homeDefense: hd };
    }

    return { ok: false, reason: 'Unknown home defense action: ' + String(action) };
  }

  /* ---------- Jōnin Commander: Chair Succession Talks ---------- */
  function conveneSuccessionTalks(reason, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the Jōnin Commander (or Kage) can chair succession talks.' };
    }
    if (ex.joninCmd.succession.active) {
      return { ok: true, alreadyOpen: true, session: ex.joninCmd.succession.active };
    }

    var v = villageOf(s);
    var y = yearOf(s);
    var pool = listAppointeeCandidates('jonin_cmdr', s).slice(0, 3);
    var candidates = pool.map(function(c, i) {
      return {
        id: c.id,
        name: c.name,
        rank: c.rank,
        competence: c.competence,
        endorsements: 0,
        votes: Math.max(2, Math.round(c.competence / 15) + (i === 0 ? 2 : 0)),
        isPlayer: false,
        canon: !!c.canon
      };
    });

    // Include the player as a candidate if Jōnin Commander / high-standing Jōnin and not already Kage
    if (!isKage(s) && (isJoninCommander(s) || s.rank === 'jonin')) {
      candidates.unshift({
        id: 'player',
        name: s.name || 'You',
        rank: isJoninCommander(s) ? 'Jōnin Commander' : 'Jōnin',
        competence: clp(Math.round(num(s.villageStanding, 60) + num(s.level, 30) * 0.5), 60, 99),
        endorsements: 0,
        votes: Math.max(3, Math.round(num(s.villageStanding, 55) / 14)),
        isPlayer: true,
        canon: false
      });
    }

    var session = {
      id: 'succ_' + y + '_' + (ex.joninCmd.succession.history.length + 1),
      year: y,
      village: v,
      reason: reason || 'Council & Daimyō Kage succession session',
      chairName: s.name || 'Jōnin Commander',
      endorsedId: null,
      candidates: candidates,
      status: 'open'
    };
    ex.joninCmd.succession.active = session;
    pushExecLog(ex, s, 'jonin_cmdr', 'succession', 'Convened Kage succession talks (' + session.reason + ').');
    addGameLog('🏛️ Succession Talks: You chair the council and Daimyō session for the next ' + kageLabel(v) + '.', 'info');
    return { ok: true, session: session };
  }

  function endorseSuccessionCandidate(candidateId, s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the chair can endorse a succession candidate.' };
    }
    var sess = ex.joninCmd.succession.active;
    if (!sess || sess.status !== 'open') return { ok: false, reason: 'No open succession talks.' };

    var target = null;
    sess.candidates.forEach(function(c) {
      if (c.id === sess.endorsedId) {
        c.endorsements = Math.max(0, c.endorsements - 1);
        c.votes = Math.max(0, c.votes - 5);
      }
      if (c.id === candidateId) target = c;
    });
    if (!target) return { ok: false, reason: 'Candidate not on the succession ballot: ' + String(candidateId) };

    sess.endorsedId = target.id;
    target.endorsements += 1;
    target.votes += 5; // Chair's endorsement carries decisive council & Daimyō weight
    pushExecLog(ex, s, 'jonin_cmdr', 'succession', 'Endorsed ' + target.name + ' at the succession council.');
    return { ok: true, endorsed: target, session: sess };
  }

  function concludeSuccessionTalks(s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex) return { ok: false, reason: 'No active state.' };
    if (!isJoninCommander(s) && !isKage(s)) {
      return { ok: false, reason: 'Only the chair can conclude succession talks.' };
    }
    var sess = ex.joninCmd.succession.active;
    if (!sess || sess.status !== 'open') return { ok: false, reason: 'No open succession talks to conclude.' };

    var sorted = sess.candidates.slice().sort(function(a, b) {
      return (b.votes - a.votes) || (b.competence - a.competence);
    });
    var winner = sorted[0];
    var endorsed = sess.candidates.filter(function(c) { return c.id === sess.endorsedId; })[0] || null;
    var tally = sorted.map(function(c) { return { id: c.id, name: c.name, votes: c.votes }; });

    var record = {
      id: sess.id,
      year: sess.year,
      village: sess.village,
      reason: sess.reason,
      chairName: sess.chairName,
      winnerId: winner ? winner.id : null,
      winnerName: winner ? winner.name : null,
      winnerIsPlayer: !!(winner && winner.isPlayer),
      endorsedId: endorsed ? endorsed.id : null,
      endorsedName: endorsed ? endorsed.name : null,
      tally: tally,
      outcome: winner ? (winner.name + ' selected as ' + kageLabel(sess.village) + ' nominee (' + winner.votes + ' votes).') : 'No consensus reached.'
    };

    ex.joninCmd.succession.history.push(record);
    if (ex.joninCmd.succession.history.length > 16) ex.joninCmd.succession.history = ex.joninCmd.succession.history.slice(-16);
    ex.joninCmd.succession.active = null;

    // Update S.pol cleanly only if Kage seat is currently vacant (never break existing P4 seat records)
    if (winner && s.pol && (!s.pol.seat || !s.pol.kage)) {
      s.pol.kage = winner.name;
      s.pol.seat = { id: winner.id, n: winner.name, t: kageLabel(sess.village), since: sess.year, player: winner.isPlayer ? 1 : 0 };
    }

    applyDeltas(ex, s, { publicTrust: 3, diplomaticStanding: 2, standing: 2 });
    pushExecLog(ex, s, 'jonin_cmdr', 'succession_done', record.outcome);
    addGameLog('🏛️ Succession Talks Concluded: ' + record.outcome, 'good');
    return { ok: true, record: record };
  }

  /* ---------- Yearly Tick ---------- */
  function onYearTick(s) {
    s = stOf(s);
    var ex = ensureState(s);
    if (!ex || s.alive === false) return null;
    var y = yearOf(s);
    if (ex.lastTickYear === y) return { skipped: true, year: y };
    ex.lastTickYear = y;

    // Sync village if player moved
    if (s.village && s.village !== 'village_none') ex.village = s.village;

    var res = { year: y, role: getRole(s), policies: null, priority: null, crisis: null };

    // Apply yearly policies & mission priorities when in executive office
    if (isKage(s)) {
      res.policies = applyYearlyPolicies(s);
      seedMajorPromotions(s, 2);
      var cr = triggerYearlyCrisis(s);
      res.crisis = cr && cr.crisis ? cr.crisis : null;
    }

    if (isJoninCommander(s) || isKage(s)) {
      var mp = MISSION_PRIORITIES[ex.joninCmd.missionPriority];
      if (mp) {
        applyDeltas(ex, s, mp.effects);
        res.priority = mp.key;
      }
      var posture = DEFENSE_POSTURES[ex.joninCmd.homeDefense.posture];
      if (posture && posture.upkeep > 0) {
        ex.metrics.treasuryReserve = Math.max(0, ex.metrics.treasuryReserve - posture.upkeep);
      }
      recomputeDefenseRating(ex);
      if (isJoninCommander(s)) seedJoninPromotions(s, 2);
    }

    return res;
  }

  /* ---------- Serialization / Hydration ---------- */
  function serialize(s) {
    var ex = ensureState(s);
    if (!ex) return null;
    return JSON.parse(JSON.stringify(ex));
  }

  function hydrate(data, s) {
    s = stOf(s);
    if (!s || typeof s !== 'object') return null;
    if (!s.vlead || typeof s.vlead !== 'object' || Array.isArray(s.vlead)) s.vlead = {};
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      s.vlead.exec = JSON.parse(JSON.stringify(data));
    }
    return ensureState(s);
  }

  /* ---------- Unified Leadership Hub Rendering (Reuses Existing Classes Only) ---------- */
  function renderSection(s) {
    s = stOf(s);
    if (!s || s.alive === false) return '';
    var kage = isKage(s);
    var jcmd = isJoninCommander(s);
    if (!kage && !jcmd) return '';

    var ex = ensureState(s);
    var K = kageLabel(villageOf(s));
    var h = '<section id="vlead-exec-panel">';
    h += '<h3>🏛️ Executive Decisions</h3>';

    // Metrics overview card
    var m = ex.metrics;
    h += '<div class="card">';
    h += '<b>' + escHtml(vShort(ex.village)) + ' · ' + (kage ? escHtml(K) + ' Office' : 'Jōnin Commander Desk') + '</b>';
    h += '<div class="muted" style="margin-top:4px">' +
      'Recruit Quality ' + m.recruitQuality + ' · Defense ' + m.defenseReadiness +
      ' · Diplomacy ' + m.diplomaticStanding + ' · Intel ' + m.intelNetwork +
      ' · Trust ' + m.publicTrust + ' · Strength ' + m.villageStrength +
      ' · Reserve ' + m.treasuryReserve + ' ryō</div>';
    if (kage) {
      h += '<div class="muted" style="margin-top:4px">Kage Office Authority: Crises and deployments are directed from your desk (exempt from foot-soldier frontline drafts).</div>';
    }
    h += '</div>';

    // Kage Executive Controls
    if (kage) {
      // Appointments
      h += '<h3>🎖️ Command Appointments</h3><div class="card">';
      var jc = ex.appointments.jonin_cmdr;
      var ac = ex.appointments.anbu_cmdr;
      h += '<div><b>Jōnin Commander:</b> ' + (jc ? escHtml(jc.name) + ' <span class="muted">(appointed Yr ' + jc.appointedYear + ')</span>' : '<span class="muted">Vacant</span>') + '</div>';
      h += '<div style="margin-top:4px"><b>ANBU Commander:</b> ' + (ac ? escHtml(ac.name) + ' <span class="muted">(appointed Yr ' + ac.appointedYear + ')</span>' : '<span class="muted">Vacant</span>') + '</div>';
      h += '<div style="margin-top:8px">' +
        '<button class="btn" data-vlexec="appoint|jonin_cmdr"><span>Appoint Jōnin Commander</span></button> ' +
        '<button class="btn" data-vlexec="appoint|anbu_cmdr"><span>Appoint ANBU Commander</span></button>' +
      '</div></div>';

      // Policies
      h += '<h3>📜 Village Direction &amp; Policy</h3><div class="card">';
      Object.keys(POLICIES).forEach(function(pk) {
        var pol = POLICIES[pk];
        var cur = ex.policies[pk];
        h += '<div style="margin-bottom:6px"><b>' + escHtml(pol.label) + ':</b> ';
        pol.order.forEach(function(lv) {
          var active = cur === lv;
          h += '<button class="chip' + (active ? ' ok' : '') + '" data-vlexec="policy|' + pk + '|' + lv + '">' + escHtml(pol.levels[lv].label) + '</button> ';
        });
        h += '</div>';
      });
      h += '</div>';

      // Active Yearly Crisis (Kage Office)
      if (ex.crises.active) {
        var cr = ex.crises.active;
        h += '<h3>⚠️ Kage Office Crisis</h3><div class="card">';
        h += '<b>' + escHtml(cr.title) + '</b> <span class="chip no">Kage Office</span>';
        h += '<div class="muted" style="margin:4px 0 8px">' + escHtml(cr.summary) + '</div>';
        cr.choices.forEach(function(ch) {
          h += '<button class="btn" data-vlexec="crisis|' + escHtml(ch.id) + '"><span>' + escHtml(ch.label) + '<small>' + escHtml(ch.desc) + '</small></span></button>';
        });
        h += '</div>';
      }

      // Pending Major Promotions
      if (ex.majorPromotions.pending.length) {
        h += '<h3>📋 Major Promotions Pending Kage Seal</h3>';
        ex.majorPromotions.pending.forEach(function(p) {
          h += '<div class="card"><b>' + escHtml(p.name) + '</b> · ' + escHtml(p.currentRank) + ' → ' + escHtml(p.targetRank) +
            '<div class="muted">' + escHtml(p.reason) + '</div>' +
            '<div style="margin-top:6px">' +
              '<button class="chip ok" data-vlexec="mpromo|' + escHtml(p.id) + '|approved">Approve</button> ' +
              '<button class="chip no" data-vlexec="mpromo|' + escHtml(p.id) + '|vetoed">Veto</button>' +
            '</div></div>';
        });
      }
    }

    // Jōnin Commander Controls
    if (jcmd) {
      // Mission Priorities
      h += '<h3>🗺️ Village Mission Priorities</h3><div class="card">';
      Object.keys(MISSION_PRIORITIES).forEach(function(k) {
        var mp = MISSION_PRIORITIES[k];
        var active = ex.joninCmd.missionPriority === k;
        h += '<button class="chip' + (active ? ' ok' : '') + '" data-vlexec="priority|' + k + '">' + escHtml(mp.label) + '</button> ';
      });
      h += '<div class="muted" style="margin-top:4px">' + escHtml(MISSION_PRIORITIES[ex.joninCmd.missionPriority].desc) + '</div></div>';

      // Home Defense
      var hd = ex.joninCmd.homeDefense;
      h += '<h3>🛡️ Home Defense Organization</h3><div class="card">';
      h += '<div><b>Rating:</b> ' + hd.defenseRating + '/100 · Level ' + hd.level + '/5 · Posture: ' + escHtml(DEFENSE_POSTURES[hd.posture].label) + '</div>';
      h += '<div class="muted">Patrol Sectors: ' + hd.patrolSectors + ' · Barrier Integrity: ' + hd.barrierIntegrity + '% · Garrison: ' + hd.garrisonAssigned + '</div>';
      h += '<div style="margin-top:6px">' +
        '<button class="chip" data-vlexec="defense|run_drill">Run Emergency Drill</button> ' +
        '<button class="chip" data-vlexec="defense|upgrade_level">Upgrade Defense Level</button>' +
      '</div></div>';

      // Pending Jōnin Promotions
      if (ex.joninCmd.promotionQueue.length) {
        h += '<h3>🎖️ Jōnin Promotion Dossiers</h3>';
        ex.joninCmd.promotionQueue.forEach(function(d) {
          h += '<div class="card"><b>' + escHtml(d.name) + '</b> <span class="muted">(Age ' + d.age + ' · ' + d.missions + ' missions · Readiness ' + d.readiness + ')</span>' +
            '<div style="margin-top:6px">' +
              '<button class="chip ok" data-vlexec="jpromo|' + escHtml(d.id) + '|approved">Approve</button> ' +
              '<button class="chip" data-vlexec="jpromo|' + escHtml(d.id) + '|deferred">Defer</button> ' +
              '<button class="chip no" data-vlexec="jpromo|' + escHtml(d.id) + '|denied">Deny</button>' +
            '</div></div>';
        });
      }

      // Succession Talks
      h += '<h3>🏛️ Succession Talks</h3><div class="card">';
      var sess = ex.joninCmd.succession.active;
      if (!sess) {
        h += '<div class="muted">As Jōnin Commander, you chair the council and Daimyō succession talks when convened.</div>' +
          '<button class="btn" data-vlexec="succ|convene"><span>Convene Succession Talks</span></button>';
      } else {
        h += '<b>Active Session: ' + escHtml(sess.reason) + '</b>';
        sess.candidates.forEach(function(c) {
          var end = sess.endorsedId === c.id;
          h += '<div style="margin-top:4px">' + escHtml(c.name) + ' (' + escHtml(c.rank) + ') · ' + c.votes + ' votes ' +
            '<button class="chip' + (end ? ' ok' : '') + '" data-vlexec="succ|endorse|' + escHtml(c.id) + '">' + (end ? 'Endorsed' : 'Endorse') + '</button></div>';
        });
        h += '<div style="margin-top:8px"><button class="btn" data-vlexec="succ|conclude"><span>Conclude Succession Talks</span></button></div>';
      }
      h += '</div>';
    }

    h += '</section>';
    return h;
  }

  /* ---------- UI Event Delegation & Non-Invasive Hooks ---------- */
  function handleAction(spec, s) {
    s = stOf(s);
    if (!s || !spec) return { ok: false };
    var parts = String(spec).split('|');
    var cmd = parts[0];
    if (cmd === 'appoint') return appointCommander(parts[1], null, s);
    if (cmd === 'policy') return setPolicy(parts[1], parts[2], s);
    if (cmd === 'crisis') return resolveCrisis(parts[1], s);
    if (cmd === 'mpromo') return decideMajorPromotion(parts[1], parts[2], s);
    if (cmd === 'priority') return setMissionPriority(parts[1], s);
    if (cmd === 'defense') return organizeHomeDefense(parts[1], {}, s);
    if (cmd === 'jpromo') return reviewJoninPromotion(parts[1], parts[2], s);
    if (cmd === 'succ') {
      if (parts[1] === 'convene') return conveneSuccessionTalks('Council & Daimyō Kage succession session', s);
      if (parts[1] === 'endorse') return endorseSuccessionCandidate(parts[2], s);
      if (parts[1] === 'conclude') return concludeSuccessionTalks(s);
    }
    return { ok: false };
  }

  // Kage frontline exemption: never force a sitting Kage into a foot-soldier war event during warsYear()
  if (typeof wEvent === 'function' && !wEvent._vleadExecWrapped) {
    var _origWEvent = wEvent;
    wEvent = function() {
      if (isKageExemptFromFrontline()) return;
      return _origWEvent.apply(this, arguments);
    };
    wEvent._vleadExecWrapped = 1;
    if (typeof window !== 'undefined' && window.SLWars) window.SLWars.event = wEvent;
  }

  // Hook into politicsYear safely (preserving any existing properties on politicsYear)
  if (typeof window !== 'undefined' && typeof window.politicsYear === 'function' && !window.politicsYear._vleadExecWrapped) {
    var _origPolYear = window.politicsYear;
    var _wrappedPolYear = function() {
      var r = _origPolYear.apply(this, arguments);
      try { onYearTick(); } catch (_) {}
      return r;
    };
    _wrappedPolYear._vleadExecWrapped = 1;
    window.politicsYear = _wrappedPolYear;
    if (typeof politicsYear === 'function') politicsYear = _wrappedPolYear;
  }

  // Hook into P4.screenHTML so the Ranks & Politics / Unified Leadership hub renders Executive Decisions automatically
  if (typeof window !== 'undefined' && window.P4 && typeof P4.screenHTML === 'function' && !P4.screenHTML._vleadExecWrapped) {
    var _origP4Screen = P4.screenHTML;
    var _wrappedP4Screen = function() {
      var html = _origP4Screen.apply(this, arguments);
      try {
        // Unified Leadership hub renders this panel from its Kage / Jonin tabs via VLEAD.registerSection.
        if (typeof html === 'string' && html.indexOf('data-vlead-hub') >= 0) return html;
        var sec = renderSection();
        if (sec && typeof html === 'string') {
          var idx = html.lastIndexOf('</div>');
          html = idx >= 0 ? html.slice(0, idx) + sec + html.slice(idx) : html + sec;
        }
      } catch (_) {}
      return html;
    };
    _wrappedP4Screen._vleadExecWrapped = 1;
    P4.screenHTML = _wrappedP4Screen;
  }

  if (typeof window !== 'undefined' && window.VLEAD && typeof window.VLEAD.registerSection === 'function') {
    var execSection = {
      order: 15,
      visible: function (st) { try { st = st || S; return !!(st && (isKage(st) || isJoninCommander(st))); } catch (e) { return false; } },
      render: function (st) { try { return renderSection(st || S) || ''; } catch (e) { return ''; } }
    };
    window.VLEAD.registerSection('kage', 'exec', execSection);
    window.VLEAD.registerSection('jonin', 'exec', execSection);
  }

  // Browser click delegation for [data-vlexec] buttons
  if (typeof document !== 'undefined' && document.addEventListener && !(typeof HEADLESS !== 'undefined' && HEADLESS)) {
    document.addEventListener('click', function(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-vlexec]') : null;
      if (!t || typeof S === 'undefined' || !S) return;
      handleAction(t.getAttribute('data-vlexec'), S);
      try { if (typeof save === 'function') save(); } catch (_) {}
      try { if (typeof p4refresh === 'function') p4refresh(); } catch (_) {}
      try { if (typeof render === 'function') render(); } catch (_) {}
    });
  }

  /* ---------- Public API on window.VLEAD_EXEC ---------- */
  var API = {
    version: EXEC_VERSION,
    POLICIES: POLICIES,
    MISSION_PRIORITIES: MISSION_PRIORITIES,
    DEFENSE_POSTURES: DEFENSE_POSTURES,
    CRISIS_TEMPLATES: CRISIS_TEMPLATES,
    ensureState: ensureState,
    getRole: getRole,
    isKage: isKage,
    isJoninCommander: isJoninCommander,
    isKageExemptFromFrontline: isKageExemptFromFrontline,
    listAppointeeCandidates: listAppointeeCandidates,
    appointCommander: appointCommander,
    setPolicy: setPolicy,
    applyYearlyPolicies: applyYearlyPolicies,
    seedMajorPromotions: seedMajorPromotions,
    decideMajorPromotion: decideMajorPromotion,
    triggerYearlyCrisis: triggerYearlyCrisis,
    resolveCrisis: resolveCrisis,
    seedJoninPromotions: seedJoninPromotions,
    reviewJoninPromotion: reviewJoninPromotion,
    setMissionPriority: setMissionPriority,
    organizeHomeDefense: organizeHomeDefense,
    conveneSuccessionTalks: conveneSuccessionTalks,
    endorseSuccessionCandidate: endorseSuccessionCandidate,
    concludeSuccessionTalks: concludeSuccessionTalks,
    onYearTick: onYearTick,
    serialize: serialize,
    hydrate: hydrate,
    renderSection: renderSection,
    renderPanel: renderSection,
    handleAction: handleAction
  };

  if (typeof window !== 'undefined') window.VLEAD_EXEC = API;
})();
