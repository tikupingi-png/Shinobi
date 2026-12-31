/* ---------- war-roles.js (War Rework Phase 3): Roles That Change By Rank ----------
   Self-contained module inlined before ENGINE.seal() via WAR-ROLES placeholder.
   Gives every rank and specialty real, distinct, mechanically meaningful battlefield duties
   during active wars (canon Shinobi World Wars & village wars):
     - Genin: carrying messages, carrying wounded, guarding supply lines.
     - Chūnin: leading a small team, setting ambushes.
     - Jōnin / squad captains: giving squad orders, picking battlefield tactics.
     - ANBU: infiltration, sabotage, assassination, prisoner interrogation.
     - Medics, Sensors, Sealers: battlefield duties open to ANYONE with those skills.
     - Clan Heads: committing their clan to canon World War fronts (First–Fourth).
     - Kage: a real War Council where Intel, Supply, Morale, and Strength shape decisions.
   State (lazy, old saves intact): S.warRoles = { v:1, y, ap, used:{}, fronts:{}, clanCommits:{}, council:{}, history:[] }.
   Never touches Warring States books or existing ledger keys. Canon Warring States through Shippuden only. */
(function(){
  'use strict';

  var WR_AP = 3;
  var CANON_WARS = {
    ww1: { id:'ww1', n:'First Shinobi World War', s:16, e:21, fronts:['village_iwa','village_kumo','village_kiri','village_suna'] },
    ww2: { id:'ww2', n:'Second Shinobi World War', s:44, e:50, fronts:['village_iwa','village_suna','village_ame','village_kumo'] },
    ww3: { id:'ww3', n:'Third Shinobi World War', s:52, e:61, fronts:['village_iwa','village_kumo','village_kiri'] },
    ww4: { id:'ww4', n:'Fourth Shinobi World War', s:79, e:79, allied:true, fronts:['allied_frontline','allied_ambush','allied_medical','allied_sensor','allied_commando'] }
  };

  var MEDIC_RX = /med|heal|mystical_palm|iryo|mending|antidote|salve|triage|wound_treating|field_dressing|squad_recovery|vital_recovery|creation_rebirth|strength_of_hundred|deer_tonic|deer_rite_medicine|forest_recovery|antidote_bloom/i;
  var SENSOR_RX = /sens|track|radar|byakugan|kagura|hive_net|seal_horizon|sand_sense|sand_trail|sand_net|tide_sense|perception_net/i;
  var SEALER_RX = /seal|fuin|fūin|barrier|ward|cage|suppression|explosive_tag|whirlpool_bulwark|contract_seal|five_elements_seal|reaper_death/i;

  function num(x, d){ x = Number(x); return isFinite(x) ? x : d; }
  function c100(x){ return clamp(Math.round(num(x, 50)), 0, 100); }
  function yearOf(s){ return typeof curYear === 'function' ? curYear(s || S) : ((s && s.by || 0) + (s && s.age || 0)); }

  /* ---- Old-save safe state initializer ---- */
  function wrEnsure(s){
    s = s || S;
    if (!s || typeof s !== 'object') return null;
    var w = s.warRoles;
    if (!w || typeof w !== 'object' || Array.isArray(w)) w = s.warRoles = {};
    w.v = 1;
    if (!w.used || typeof w.used !== 'object' || Array.isArray(w.used)) w.used = {};
    if (!w.fronts || typeof w.fronts !== 'object' || Array.isArray(w.fronts)) w.fronts = {};
    if (!w.clanCommits || typeof w.clanCommits !== 'object' || Array.isArray(w.clanCommits)) w.clanCommits = {};
    if (!w.council || typeof w.council !== 'object' || Array.isArray(w.council)) w.council = {};
    if (!Array.isArray(w.history)) w.history = [];
    var y = yearOf(s);
    if (w.y !== y) {
      w.y = y;
      w.ap = WR_AP;
      w.used = {};
    }
    w.ap = clamp(num(w.ap, WR_AP), 0, WR_AP);
    return w;
  }

  /* ---- Active wars & canon World War fronts ---- */
  function wrActiveWars(s){
    s = s || S;
    if (!s || !s.alive) return [];
    if (s.village === 'village_none') return [];
    var out = [];
    var seen = {};
    var y = yearOf(s);
    function canonEnded(id){
      var rec = s.wars && s.wars[id];
      if (rec && (rec.out === 'prevented' || rec.out === 'peace' || rec.out === 'victory' || (typeof rec.e === 'number' && y > rec.e))) return true;
      if (id === 'ww4' && s.war4 && s.war4.resolved) return true;
      return false;
    }
    if (typeof wtWars === 'function' && s === S) {
      try {
        wtWars().forEach(function(q){
          if (!q || !q.k || seen[q.k]) return;
          var cid = q.id || (q.kind === 'c' ? String(q.k).replace(/^c:/, '') : '');
          if (q.kind === 'c' && cid && canonEnded(cid)) { seen[q.k] = 1; return; }
          seen[q.k] = 1;
          out.push(q);
        });
      } catch (e) {}
    }
    // Support canon World Wars 1–4 even if wtWars didn't include ww4 (year 79 only; the Fourth war ends that year)
    var cwIds = ['ww1', 'ww2', 'ww3', 'ww4'];
    for (var i = 0; i < cwIds.length; i++) {
      var id = cwIds[i], cw = CANON_WARS[id], key = 'c:' + id;
      if (seen[key]) continue;
      if (canonEnded(id)) continue;
      var inRange = (y >= cw.s && y <= cw.e);
      if (!inRange && id !== 'ww4' && typeof SLWars !== 'undefined' && SLWars.at) {
        var at = SLWars.at(y);
        if (at && at.id === id) inRange = true;
      }
      if (inRange) {
        var fr = cw.allied ? cw.fronts.slice() : cw.fronts.filter(function(v){ return v !== s.village; });
        if (!fr.length) fr = cw.allied ? cw.fronts.slice() : ['village_iwa'];
        seen[key] = 1;
        out.push({ k: key, kind: 'c', id: id, n: cw.n, canon: true, fronts: fr });
      }
    }
    return out;
  }

  function wrCanonFronts(s){
    s = s || S;
    var wars = wrActiveWars(s).filter(function(w){ return w.kind === 'c'; });
    var out = [];
    wars.forEach(function(w){
      (w.fronts || []).forEach(function(v){
        out.push({ warKey: w.k, warId: w.id || w.k.replace(/^c:/, ''), warName: w.n, front: v, label: wrFrontLabel(w, v) });
      });
    });
    return out;
  }

  var ALLIED_DIVISION_LABELS = {
    allied_frontline: 'Allied Front Line Division',
    allied_ambush: 'Allied Ambush Division',
    allied_medical: 'Allied Medical Division',
    allied_sensor: 'Allied Sensor Division',
    allied_commando: 'Allied Commando Division'
  };

  function wrFrontLabel(war, v){
    if (ALLIED_DIVISION_LABELS[v]) return ALLIED_DIVISION_LABELS[v];
    if (typeof wtFrontName === 'function' && war && war.w) {
      try { return wtFrontName(war, v); } catch (e) {}
    }
    if (typeof WF_FR !== 'undefined' && WF_FR[v]) return WF_FR[v][0];
    return (typeof vname === 'function' ? vname(v) : v) + ' front';
  }

  function wrFindWar(warKey, s){
    var wars = wrActiveWars(s);
    for (var i = 0; i < wars.length; i++) {
      if (wars[i].k === warKey) return wars[i];
    }
    return wars[0] || null;
  }

  function wrFrontKey(warKey, frontV){ return String(warKey || 'war') + '|' + String(frontV || 'front'); }

  function wrGetFront(warKey, frontV, s){
    s = s || S;
    var w = wrEnsure(s);
    if (!w) return { intel: 50, supply: 50, morale: 50, strength: 50 };
    var fk = wrFrontKey(warKey, frontV);
    var f = w.fronts[fk];
    var war = wrFindWar(warKey, s);
    var liveStr = null;
    if (war && war.w && typeof wtStr === 'function' && s === S) {
      try { liveStr = wtStr(war, frontV); } catch (e) {}
    } else if (war && war.x && typeof wtStr === 'function' && s === S) {
      try { liveStr = wtStr(war, frontV); } catch (e) {}
    }
    if (!f || typeof f !== 'object') {
      f = w.fronts[fk] = {
        intel: 50,
        supply: 50,
        morale: 50,
        strength: liveStr != null ? c100(liveStr) : 50,
        formation: null,
        lastTactic: null
      };
    } else {
      f.intel = c100(f.intel);
      f.supply = c100(f.supply);
      f.morale = c100(f.morale);
      f.strength = liveStr != null ? c100(liveStr) : c100(f.strength);
    }
    return f;
  }

  function wrSetFront(warKey, frontV, patch, s){
    s = s || S;
    var f = wrGetFront(warKey, frontV, s);
    if (patch.intel != null) f.intel = c100(patch.intel);
    if (patch.supply != null) f.supply = c100(patch.supply);
    if (patch.morale != null) f.morale = c100(patch.morale);
    if (patch.strength != null) {
      var prev = f.strength;
      f.strength = c100(patch.strength);
      var war = wrFindWar(warKey, s);
      if (war && (war.w || war.x) && typeof wtNudge === 'function' && s === S) {
        var delta = f.strength - prev;
        if (delta) { try { wtNudge(war, frontV, delta, patch.reason || ''); } catch (e) {} }
      }
    }
    return f;
  }

  function wrShiftFront(warKey, frontV, d, reason, s){
    s = s || S;
    var f = wrGetFront(warKey, frontV, s);
    if (d.intel) f.intel = c100(f.intel + d.intel);
    if (d.supply) f.supply = c100(f.supply + d.supply);
    if (d.morale) f.morale = c100(f.morale + d.morale);
    if (d.strength) {
      f.strength = c100(f.strength + d.strength);
      var war = wrFindWar(warKey, s);
      if (war && (war.w || war.x) && typeof wtNudge === 'function' && s === S) {
        try { wtNudge(war, frontV, d.strength, reason || ''); } catch (e) {}
      }
    }
    return f;
  }

  /* ---- Role & Specialty Detection ---- */
  function wrIsAnbu(s){
    s = s || S;
    if (!s) return false;
    if (s.anbu && typeof s.anbu === 'object') return true;
    if (s.rank === 'anbu') return true;
    if (Array.isArray(s.posts) && s.posts.indexOf('anbu_cmdr') >= 0) return true;
    return false;
  }

  function wrIsClanHead(s){
    s = s || S;
    if (!s || !s.clan || s.clan === 'clanless') return false;
    if (s === S && typeof khIsHead === 'function') {
      try { if (khIsHead()) return true; } catch (e) {}
    }
    if (Array.isArray(s.posts) && s.posts.indexOf('clan_head') >= 0) return true;
    return false;
  }

  function wrIsKage(s){
    s = s || S;
    if (!s) return false;
    if (s.rank === 'kage') return true;
    if (s === S && window.P4 && P4.playerKage) {
      try { if (P4.playerKage(s.village)) return true; } catch (e) {}
    }
    return false;
  }

  function wrIsSquadCaptain(s){
    s = s || S;
    if (!s) return false;
    if (s.rank === 'jonin' || s.rank === 'spjonin') return true;
    if (Array.isArray(s.posts) && s.posts.indexOf('jonin_cmdr') >= 0) return true;
    if (s.squad && typeof s.squad === 'object' && (s.squad.lead || s.squad.captain)) return true;
    if (s.flags && s.flags.squadCaptain) return true;
    return false;
  }

  function wrHasSpecialty(s, kind){
    s = s || S;
    if (!s) return false;
    // Direct explicit specialty/skill flags if set
    if (s.skills && s.skills[kind]) return true;
    if (s.specialties && (Array.isArray(s.specialties) ? s.specialties.indexOf(kind) >= 0 : s.specialties[kind])) return true;
    // Posts
    if (kind === 'medic' && Array.isArray(s.posts) && s.posts.indexOf('med_head') >= 0) return true;
    if (kind === 'sensor' && Array.isArray(s.posts) && s.posts.indexOf('intel_head') >= 0) return true;
    // Sensory kekkei genkai
    if (kind === 'sensor' && s.kg && (s.kg.kg_byakugan || s.kg.kg_mind_eye)) return true;
    // Learned nodes & linked techniques in D.techs
    var learned = s.learned || {};
    var ids = Object.keys(learned);
    for (var i = 0; i < ids.length; i++) {
      var nid = ids[i];
      if (!learned[nid]) continue;
      var node = typeof findNode === 'function' ? findNode(nid) : null;
      var blob = nid + ' ' + (node ? (node.name || '') + ' ' + (node.branch || '') : '');
      if (kind === 'medic' && MEDIC_RX.test(blob)) return true;
      if (kind === 'sensor' && SENSOR_RX.test(blob)) return true;
      if (kind === 'sealer' && SEALER_RX.test(blob)) return true;
      if (node && Array.isArray(node.technique_ids) && typeof D !== 'undefined' && D && D.techs) {
        for (var j = 0; j < node.technique_ids.length; j++) {
          var tid = node.technique_ids[j], T = D.techs[tid];
          if (!T) continue;
          if (kind === 'sensor' && T.t === 'sensory') return true;
          if (kind === 'sealer' && T.t === 'fuinjutsu') return true;
          var tblob = tid + ' ' + (T.n || '') + ' ' + (T.d || '');
          if (kind === 'medic' && MEDIC_RX.test(tblob)) return true;
          if (kind === 'sensor' && SENSOR_RX.test(tblob)) return true;
          if (kind === 'sealer' && SEALER_RX.test(tblob)) return true;
        }
      }
      // Also check direct tech id in S.learned if a save or test stored a tech id directly
      if (typeof D !== 'undefined' && D && D.techs && D.techs[nid]) {
        var T0 = D.techs[nid];
        if (kind === 'sensor' && T0.t === 'sensory') return true;
        if (kind === 'sealer' && T0.t === 'fuinjutsu') return true;
        if (kind === 'medic' && MEDIC_RX.test(nid + ' ' + (T0.n || ''))) return true;
      }
    }
    return false;
  }

  function wrRolesFor(s){
    s = s || S;
    if (!s || !s.alive) return { rank: null, roles: [], specialties: [] };
    var roles = [];
    if (s.rank === 'genin') roles.push('genin');
    if (s.rank === 'chunin') roles.push('chunin');
    if (wrIsSquadCaptain(s)) roles.push('jonin');
    if (wrIsAnbu(s)) roles.push('anbu');
    if (wrIsClanHead(s)) roles.push('clan_head');
    if (wrIsKage(s)) roles.push('kage');
    var specs = [];
    if (wrHasSpecialty(s, 'medic')) specs.push('medic');
    if (wrHasSpecialty(s, 'sensor')) specs.push('sensor');
    if (wrHasSpecialty(s, 'sealer')) specs.push('sealer');
    return { rank: s.rank, roles: roles, specialties: specs };
  }

  function statVal(s, k){ return (s && s.stats && isFinite(Number(s.stats[k]))) ? Number(s.stats[k]) : 15; }
  function bumpStat(s, k, d){
    if (!s || !s.stats) return;
    s.stats[k] = clamp(Math.round(statVal(s, k) + d), 1, 100);
  }
  function gainReward(s, merit, standing, ryo){
    if (merit && typeof addMerit === 'function' && s === S) addMerit(merit);
    else if (merit && s) s.merit = num(s.merit, 0) + merit;
    if (standing && s) s.villageStanding = clamp(num(s.villageStanding, 50) + standing, 0, 100);
    if (ryo && s) s.ryo = Math.max(0, num(s.ryo, 0) + ryo);
    if (s) s.rep = num(s.rep, 0) + Math.max(1, Math.round((merit || 1) / 2));
  }
  function writeLog(s, text, cls){
    if (s === S && typeof log === 'function') { log(text, cls); return; }
    if (s && Array.isArray(s.log)) s.log.push({ a: s.age || 0, t: text, c: cls || '' });
  }

  /* ---- Duty Catalog ---- */
  var DUTIES = [
    // 1. GENIN
    {
      id: 'genin_messages', group: 'genin', roleLabel: 'Genin',
      name: 'Carry Front Dispatches',
      sub: 'Run sealed orders through contested lines · boosts front Intel',
      check: function(s){ return s.rank === 'genin'; },
      run: function(s, warKey, frontV, f){
        var score = (statVal(s, 'speed') + statVal(s, 'perception')) / 2 + (f.intel - 50) * 0.25;
        var clean = score >= 18 || R() < 0.72;
        var di = clean ? 9 : 5;
        wrShiftFront(warKey, frontV, { intel: di }, 'Genin courier dispatches', s);
        bumpStat(s, 'speed', 1); bumpStat(s, 'perception', 1);
        gainReward(s, 2, 1, 600);
        var hurt = false;
        if (!clean && f.intel < 45) {
          hurt = true;
          if (s === S && typeof injure === 'function') injure('Scout graze on courier run', 1, 8);
          else s.health = clamp(num(s.health, 100) - 8, 0, 100);
        }
        var msg = clean
          ? '📜 You cut through the treeline before dawn and delivered sealed dispatches to the forward camp. Front Intel +' + di + '.'
          : '📜 Enemy scouts spotted you on the courier trail, but you got the sealed scroll through.' + (hurt ? ' Took a light wound.' : '') + ' Front Intel +' + di + '.';
        writeLog(s, msg, clean ? 'good' : 'info');
        return { ok: true, id: 'genin_messages', clean: clean, injured: hurt, delta: { intel: di }, summary: msg };
      }
    },
    {
      id: 'genin_wounded', group: 'genin', roleLabel: 'Genin',
      name: 'Carry the Wounded',
      sub: 'Evacuate fallen shinobi from the forward trench · boosts front Morale',
      check: function(s){ return s.rank === 'genin'; },
      run: function(s, warKey, frontV, f){
        var score = (statVal(s, 'stamina') + statVal(s, 'strength')) / 2;
        var dm = score >= 20 ? 10 : 7;
        wrShiftFront(warKey, frontV, { morale: dm, strength: 2 }, 'Genin stretcher evacuation', s);
        bumpStat(s, 'stamina', 1); bumpStat(s, 'willpower', 1);
        s.health = clamp(num(s.health, 100) - 4, 1, 100);
        gainReward(s, 2, 2, 500);
        var msg = '🩹 You hauled wounded shinobi out of the mud under cover of smoke until your arms shook. Front Morale +' + dm + ', Strength +2.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'genin_wounded', delta: { morale: dm, strength: 2 }, summary: msg };
      }
    },
    {
      id: 'genin_supply', group: 'genin', roleLabel: 'Genin',
      name: 'Guard Supply Lines',
      sub: 'Watch the rear convoy road and ration wagons · boosts front Supply',
      check: function(s){ return s.rank === 'genin'; },
      run: function(s, warKey, frontV, f){
        var score = (statVal(s, 'perception') + statVal(s, 'willpower')) / 2;
        var ds = score >= 18 ? 10 : 7;
        wrShiftFront(warKey, frontV, { supply: ds }, 'Genin supply convoy watch', s);
        bumpStat(s, 'perception', 1);
        gainReward(s, 2, 1, 800);
        var msg = '📦 You kept watch over the kunai and ration wagons along the rear road until the convoy reached camp intact. Front Supply +' + ds + '.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'genin_supply', delta: { supply: ds }, summary: msg };
      }
    },

    // 2. CHŪNIN
    {
      id: 'chunin_lead_team', group: 'chunin', roleLabel: 'Chūnin',
      name: 'Lead a Four-Man Cell',
      sub: 'Direct a small team on flank patrols and objective sweeps',
      options: [
        { k: 'flank_patrol', n: 'Flank Security Patrol', sub: 'Strength +5 · Morale +5' },
        { k: 'recon_sweep', n: 'Forward Recon Sweep', sub: 'Intel +8 · Strength +3' },
        { k: 'hold_bridge', n: 'Hold River Crossing', sub: 'Strength +6 · Supply +4' }
      ],
      check: function(s){ return s.rank === 'chunin'; },
      run: function(s, warKey, frontV, f, opt){
        var mode = opt || 'flank_patrol';
        var delta = mode === 'recon_sweep' ? { intel: 8, strength: 3 }
          : mode === 'hold_bridge' ? { strength: 6, supply: 4 }
          : { strength: 5, morale: 5 };
        wrShiftFront(warKey, frontV, delta, 'Chūnin cell ' + mode, s);
        bumpStat(s, 'intelligence', 1); bumpStat(s, 'willpower', 1);
        gainReward(s, 3, 2, 1400);
        var desc = mode === 'recon_sweep' ? 'mapped enemy forward pickets without losing a shinobi'
          : mode === 'hold_bridge' ? 'held the river crossing until the supply column cleared'
          : 'swept the flank ridge and kept your three Genin alive';
        var msg = '🧭 Leading your four-man cell, you ' + desc + '.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'chunin_lead_team', option: mode, delta: delta, summary: msg };
      }
    },
    {
      id: 'chunin_ambush', group: 'chunin', roleLabel: 'Chūnin',
      name: 'Set a Terrain Ambush',
      sub: 'Wire choke points and spring a timed strike on an enemy column',
      options: [
        { k: 'wait_for_officers', n: 'Wait for Enemy Officers', sub: 'High payoff: Strength +7, Morale +4 (needs Intel)' },
        { k: 'cut_supply_train', n: 'Cut Enemy Supply Train', sub: 'Supply +7, Strength +4' },
        { k: 'spring_early', n: 'Spring Early & Disengage', sub: 'Safe: Strength +4, Intel +4' }
      ],
      check: function(s){ return s.rank === 'chunin'; },
      run: function(s, warKey, frontV, f, opt){
        var mode = opt || 'cut_supply_train';
        var edge = (statVal(s, 'intelligence') + statVal(s, 'perception')) / 2 + (f.intel - 50) * 0.4;
        var delta, hurt = false, msg;
        if (mode === 'wait_for_officers') {
          if (edge >= 22 || f.intel >= 55) {
            delta = { strength: 7, morale: 4 };
            msg = '🪤 Your cell held fire until the enemy officers entered the ravine, then collapsed the slope on them. Strength +7, Morale +4.';
          } else {
            delta = { strength: 3, morale: -2 };
            hurt = true;
            s.health = clamp(num(s.health, 100) - 10, 1, 100);
            msg = '🪤 Enemy point-scouts spotted the wire before the officers arrived; your cell fought its way clear. Strength +3, Morale −2.';
          }
        } else if (mode === 'cut_supply_train') {
          delta = { supply: 7, strength: 4 };
          msg = '🪤 You burned an enemy pack-train in the canyon and hauled back sealed rations and kunai. Supply +7, Strength +4.';
        } else {
          delta = { strength: 4, intel: 4 };
          msg = '🪤 You sprung the trap on the lead patrol, took their route maps, and vanished into the mist. Strength +4, Intel +4.';
        }
        wrShiftFront(warKey, frontV, delta, 'Chūnin ambush', s);
        bumpStat(s, 'intelligence', 1);
        gainReward(s, 3, 2, 1600);
        writeLog(s, msg, hurt ? 'info' : 'good');
        return { ok: true, id: 'chunin_ambush', option: mode, injured: hurt, delta: delta, summary: msg };
      }
    },

    // 3. JŌNIN / SQUAD CAPTAINS
    {
      id: 'jonin_squad_orders', group: 'jonin', roleLabel: 'Jōnin / Squad Captain',
      name: 'Issue Squad Orders',
      sub: 'Assign vanguard, flankers, support, and reserve roles for your squad',
      options: [
        { k: 'vanguard_spear', n: 'Vanguard Spearhead', sub: 'Strength +7 · Morale +5' },
        { k: 'flank_screen', n: 'Mobile Flank Screen', sub: 'Intel +7 · Strength +5' },
        { k: 'support_anchor', n: 'Support & Casualty Anchor', sub: 'Morale +8 · Supply +5' },
        { k: 'reserve_counter', n: 'Counter-Attack Reserve', sub: 'Strength +6 · Morale +6' }
      ],
      check: function(s){ return wrIsSquadCaptain(s); },
      run: function(s, warKey, frontV, f, opt){
        var mode = opt || 'vanguard_spear';
        var delta = mode === 'flank_screen' ? { intel: 7, strength: 5 }
          : mode === 'support_anchor' ? { morale: 8, supply: 5 }
          : mode === 'reserve_counter' ? { strength: 6, morale: 6 }
          : { strength: 7, morale: 5 };
        f.formation = mode;
        wrShiftFront(warKey, frontV, delta, 'Jōnin squad orders: ' + mode, s);
        bumpStat(s, 'willpower', 1);
        gainReward(s, 4, 2, 2600);
        var msg = '🎖️ You assigned squad roles (' + mode.replace(/_/g, ' ') + ') and drilled the hand signals before contact. Your unit executed cleanly.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'jonin_squad_orders', option: mode, formation: mode, delta: delta, summary: msg };
      }
    },
    {
      id: 'jonin_tactics', group: 'jonin', roleLabel: 'Jōnin / Squad Captain',
      name: 'Pick Battlefield Tactic',
      sub: 'Choose a tactical doctrine with real front tradeoffs',
      options: [
        { k: 'feint', n: 'Feint & Lure', sub: 'Relies on Intel (≥40): Strength +7, Intel +6' },
        { k: 'encirclement', n: 'Double Envelopment', sub: 'Relies on Supply (≥40): Strength +10, Morale +5, Supply −6' },
        { k: 'attrition_hold', n: 'Attrition Hold', sub: 'Steady: Strength +5, Morale +6, low risk' },
        { k: 'breakthrough', n: 'Breakthrough Strike', sub: 'High risk/reward: Strength +11, Morale +6 (or repulsed)' }
      ],
      check: function(s){ return wrIsSquadCaptain(s); },
      run: function(s, warKey, frontV, f, opt){
        var mode = opt || 'attrition_hold';
        f.lastTactic = mode;
        var delta, hurt = false, msg;
        if (mode === 'feint') {
          if (f.intel >= 40) {
            delta = { strength: 7, intel: 6 };
            msg = '⚔️ Your feint drew the enemy reserve out of position and exposed their command ridge. Strength +7, Intel +6.';
          } else {
            delta = { strength: 2, intel: 4, morale: -2 };
            msg = '⚔️ Without solid recon, the enemy ignored your feint and pressed the center. Strength +2, Intel +4, Morale −2.';
          }
        } else if (mode === 'encirclement') {
          if (f.supply >= 40) {
            delta = { strength: 10, morale: 5, supply: -6 };
            msg = '⚔️ Your double envelopment closed the pocket before dusk. Heavy ammunition spent, decisive push. Strength +10, Morale +5, Supply −6.';
          } else {
            delta = { strength: 3, supply: -5, morale: -3 };
            msg = '⚔️ Low supplies stalled the outer pincer before the pocket shut. Strength +3, Supply −5, Morale −3.';
          }
        } else if (mode === 'breakthrough') {
          var powerEdge = (statVal(s, 'ninjutsu') + statVal(s, 'taijutsu')) / 2 + (f.morale - 50) * 0.4;
          if (powerEdge >= 22 || f.morale >= 55) {
            delta = { strength: 11, morale: 6 };
            s.health = clamp(num(s.health, 100) - 8, 1, 100);
            msg = '⚔️ You led the breakthrough straight through the enemy barricade and cracked their line. Strength +11, Morale +6.';
          } else {
            delta = { strength: 3, morale: -4 };
            hurt = true;
            s.health = clamp(num(s.health, 100) - 14, 1, 100);
            msg = '⚔️ The breakthrough stalled in crossfire; you pulled the survivors back under smoke. Strength +3, Morale −4.';
          }
        } else {
          delta = { strength: 5, morale: 6 };
          msg = '⚔️ You dug in along the ridge and traded ground slowly, bleeding the enemy offensive dry. Strength +5, Morale +6.';
        }
        wrShiftFront(warKey, frontV, delta, 'Jōnin tactic: ' + mode, s);
        bumpStat(s, 'intelligence', 1);
        gainReward(s, 4, 3, 3000);
        writeLog(s, msg, hurt ? 'bad' : 'good');
        return { ok: true, id: 'jonin_tactics', option: mode, injured: hurt, delta: delta, summary: msg };
      }
    },

    // 4. ANBU
    {
      id: 'anbu_infiltration', group: 'anbu', roleLabel: 'ANBU',
      name: 'Deep Infiltration',
      sub: 'Slip behind enemy lines for command-tent recon · major Intel gain',
      check: function(s){ return wrIsAnbu(s); },
      run: function(s, warKey, frontV, f){
        var di = statVal(s, 'speed') + statVal(s, 'perception') >= 60 ? 16 : 12;
        wrShiftFront(warKey, frontV, { intel: di }, 'ANBU deep infiltration', s);
        if (s.anbu && typeof s.anbu === 'object') s.anbu.missions = num(s.anbu.missions, 0) + 1;
        bumpStat(s, 'perception', 1);
        gainReward(s, 4, 2, 3500);
        var msg = '🎭 Under cover of rain, you copied troop schedules inside the enemy rear camp and vanished unseen. Front Intel +' + di + '.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'anbu_infiltration', delta: { intel: di }, summary: msg };
      }
    },
    {
      id: 'anbu_sabotage', group: 'anbu', roleLabel: 'ANBU',
      name: 'Behind-Lines Sabotage',
      sub: 'Destroy enemy supply depots, bridges, or chakra relays',
      check: function(s){ return wrIsAnbu(s); },
      run: function(s, warKey, frontV, f){
        var delta = { strength: 8, supply: 6 };
        wrShiftFront(warKey, frontV, delta, 'ANBU depot sabotage', s);
        if (s.anbu && typeof s.anbu === 'object') s.anbu.missions = num(s.anbu.missions, 0) + 1;
        gainReward(s, 4, 2, 3800);
        var msg = '🎭 Paper bombs took out the enemy river bridge and ammunition depot before dawn. Front Strength +8, Supply +6.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'anbu_sabotage', delta: delta, summary: msg };
      }
    },
    {
      id: 'anbu_assassination', group: 'anbu', roleLabel: 'ANBU',
      name: 'Assassinate Enemy Officer',
      sub: 'Eliminate a high-value enemy field commander · high risk',
      check: function(s){ return wrIsAnbu(s); },
      run: function(s, warKey, frontV, f){
        var delta = { strength: 10, morale: 7 };
        wrShiftFront(warKey, frontV, delta, 'ANBU assassination', s);
        if (s.anbu && typeof s.anbu === 'object') s.anbu.missions = num(s.anbu.missions, 0) + 1;
        s.trauma = clamp(num(s.trauma, 0) + 2, 0, 100);
        s.health = clamp(num(s.health, 100) - 8, 1, 100);
        gainReward(s, 5, 3, 4500);
        var msg = '🎭 One clean strike in the night removed the enemy front commander; their line fell into disorder by morning. Strength +10, Morale +7.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'anbu_assassination', delta: delta, summary: msg };
      }
    },
    {
      id: 'anbu_interrogation', group: 'anbu', roleLabel: 'ANBU',
      name: 'Prisoner Interrogation',
      sub: 'Extract actionable front intel from a captured enemy shinobi',
      options: [
        { k: 'clean_pressure', n: 'Psychological Pressure', sub: 'Intel +14 · no morale loss' },
        { k: 'harsh_extraction', n: 'Harsh Extraction', sub: 'Intel +20 · Morale −3 · Trauma +3' }
      ],
      check: function(s){ return wrIsAnbu(s); },
      run: function(s, warKey, frontV, f, opt){
        var mode = opt || 'clean_pressure';
        var delta = mode === 'harsh_extraction' ? { intel: 20, morale: -3 } : { intel: 14 };
        wrShiftFront(warKey, frontV, delta, 'ANBU interrogation', s);
        if (mode === 'harsh_extraction') s.trauma = clamp(num(s.trauma, 0) + 3, 0, 100);
        if (s.anbu && typeof s.anbu === 'object') s.anbu.missions = num(s.anbu.missions, 0) + 1;
        gainReward(s, 4, 1, 3200);
        var msg = mode === 'harsh_extraction'
          ? '🎭 The prisoner broke before sunrise and gave up every cipher and supply route. Intel +20, Morale −3.'
          : '🎭 Patient questioning turned up the enemy rotation schedule and reserve count. Intel +14.';
        writeLog(s, msg, 'info');
        return { ok: true, id: 'anbu_interrogation', option: mode, delta: delta, summary: msg };
      }
    },

    // 5A. MEDIC (open to ANY rank with medical skill)
    {
      id: 'medic_triage', group: 'medic', roleLabel: 'Medic', specialty: 'medic',
      name: 'Battlefield Triage & Stabilization',
      sub: 'Open to any rank with medical skill · stabilizes wounded, boosts Morale & Strength',
      check: function(s){ return wrHasSpecialty(s, 'medic'); },
      run: function(s, warKey, frontV, f){
        var dm = statVal(s, 'chakra_control') >= 40 ? 12 : 9;
        var delta = { morale: dm, strength: 4 };
        wrShiftFront(warKey, frontV, delta, 'Medic battlefield triage', s);
        s.health = clamp(num(s.health, 100) + 10, 0, 100);
        bumpStat(s, 'chakra_control', 1);
        gainReward(s, 3, 2, 1800);
        var msg = '💚 You worked through the night stabilizing bleeders and purging field toxins in the aid tent. Front Morale +' + dm + ', Strength +4.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'medic_triage', delta: delta, summary: msg };
      }
    },
    {
      id: 'medic_hospital', group: 'medic', roleLabel: 'Medic', specialty: 'medic',
      name: 'Field Hospital & Chakra Transfusion',
      sub: 'Return injured fighters to the line · boosts Morale, Supply & Strength',
      check: function(s){ return wrHasSpecialty(s, 'medic'); },
      run: function(s, warKey, frontV, f){
        var delta = { morale: 7, supply: 6, strength: 5 };
        wrShiftFront(warKey, frontV, delta, 'Medic field hospital', s);
        s.health = clamp(num(s.health, 100) - 5, 1, 100);
        bumpStat(s, 'chakra_control', 1);
        gainReward(s, 4, 2, 2200);
        var msg = '💚 Emergency chakra transfusions and sterile ward rotations put a full squad back on its feet. Morale +7, Supply +6, Strength +5.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'medic_hospital', delta: delta, summary: msg };
      }
    },

    // 5B. SENSOR (open to ANY rank with sensory skill)
    {
      id: 'sensor_sweep', group: 'sensor', roleLabel: 'Sensor', specialty: 'sensor',
      name: 'Chakra-Signature Sweep',
      sub: 'Open to any rank with sensory skill · maps hidden enemy columns (Intel +13)',
      check: function(s){ return wrHasSpecialty(s, 'sensor'); },
      run: function(s, warKey, frontV, f){
        var di = statVal(s, 'perception') >= 40 ? 15 : 12;
        wrShiftFront(warKey, frontV, { intel: di }, 'Sensor chakra sweep', s);
        bumpStat(s, 'perception', 1);
        gainReward(s, 3, 2, 1800);
        var msg = '📡 Extending your sensory net across the ridges, you counted every chakra signature in the enemy staging ground. Front Intel +' + di + '.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'sensor_sweep', delta: { intel: di }, summary: msg };
      }
    },
    {
      id: 'sensor_counter_ambush', group: 'sensor', roleLabel: 'Sensor', specialty: 'sensor',
      name: 'Ambush Detection & Live Tracking',
      sub: 'Spot enemy flankers early and feed live coordinates to the front',
      check: function(s){ return wrHasSpecialty(s, 'sensor'); },
      run: function(s, warKey, frontV, f){
        var delta = { intel: 9, strength: 5, morale: 5 };
        wrShiftFront(warKey, frontV, delta, 'Sensor ambush detection', s);
        bumpStat(s, 'perception', 1);
        gainReward(s, 3, 2, 2000);
        var msg = '📡 You caught an enemy flanking column masking its chakra in the valley and guided our line straight onto them. Intel +9, Strength +5, Morale +5.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'sensor_counter_ambush', delta: delta, summary: msg };
      }
    },

    // 5C. SEALER (open to ANY rank with fūinjutsu / sealing skill)
    {
      id: 'sealer_wards', group: 'sealer', roleLabel: 'Sealer', specialty: 'sealer',
      name: 'Perimeter Barrier Wards',
      sub: 'Open to any rank with sealing skill · hardens camp defenses (Supply +8, Morale +6, Strength +4)',
      check: function(s){ return wrHasSpecialty(s, 'sealer'); },
      run: function(s, warKey, frontV, f){
        var delta = { supply: 8, morale: 6, strength: 4 };
        wrShiftFront(warKey, frontV, delta, 'Sealer barrier wards', s);
        bumpStat(s, 'chakra_control', 1);
        gainReward(s, 3, 2, 2000);
        var msg = '🔏 You inked interlocking barrier wards around the forward camp and supply tents; night raiders bounced off empty air. Supply +8, Morale +6, Strength +4.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'sealer_wards', delta: delta, summary: msg };
      }
    },
    {
      id: 'sealer_traps', group: 'sealer', roleLabel: 'Sealer', specialty: 'sealer',
      name: 'Suppression & Explosive Seal Traps',
      sub: 'Lay fūinjutsu choke-point arrays and seal captured enemy scrolls/weapons',
      check: function(s){ return wrHasSpecialty(s, 'sealer'); },
      run: function(s, warKey, frontV, f){
        var delta = { strength: 8, supply: 6 };
        wrShiftFront(warKey, frontV, delta, 'Sealer trap arrays', s);
        bumpStat(s, 'chakra_control', 1);
        gainReward(s, 4, 2, 2200);
        var msg = '🔏 Suppression seals and explosive arrays shattered the enemy vanguard at the pass, and you sealed their captured weapons for transport. Strength +8, Supply +6.';
        writeLog(s, msg, 'good');
        return { ok: true, id: 'sealer_traps', delta: delta, summary: msg };
      }
    }
  ];

  function wrAvailableDuties(s){
    s = s || S;
    if (!s || !s.alive) return [];
    return DUTIES.filter(function(d){ return d.check(s); });
  }

  function wrPerformDuty(dutyId, warKey, frontV, opts, s){
    s = s || S;
    opts = opts || {};
    var w = wrEnsure(s);
    if (!w) return { ok: false, reason: 'No active state.' };
    var duty = null;
    for (var i = 0; i < DUTIES.length; i++) {
      if (DUTIES[i].id === dutyId) { duty = DUTIES[i]; break; }
    }
    if (!duty) return { ok: false, reason: 'Unknown duty: ' + dutyId };
    if (!duty.check(s)) return { ok: false, reason: 'You do not meet the rank or skill requirement for ' + duty.name + '.' };
    if (!opts.ignoreAP && w.ap <= 0) return { ok: false, reason: 'No war-role actions left this year.' };
    var war = wrFindWar(warKey, s);
    if (!war && !opts.allowDryRun) return { ok: false, reason: 'No active war.' };
    var wk = war ? war.k : (warKey || 'c:ww2');
    var fv = frontV || (war && war.fronts && war.fronts[0]) || 'village_iwa';
    var f = wrGetFront(wk, fv, s);
    if (!opts.ignoreAP) w.ap = Math.max(0, w.ap - 1);
    w.used[dutyId] = (w.used[dutyId] || 0) + 1;
    var res = duty.run(s, wk, fv, f, opts.option);
    res.warKey = wk;
    res.front = fv;
    res.metrics = { intel: f.intel, supply: f.supply, morale: f.morale, strength: f.strength };
    w.history.push({ y: yearOf(s), kind: 'duty', id: dutyId, warKey: wk, front: fv, delta: res.delta });
    if (w.history.length > 80) w.history.shift();
    return res;
  }

  /* ---- 6. CLAN HEADS: Committing Clan to Canon World War Fronts ---- */
  var CLAN_POSTURES = {
    full_mobilization: {
      id: 'full_mobilization', name: 'Full Clan Mobilization',
      sub: 'Commit main clan force & 15,000 ryō · Strength +14, Morale +10, Supply +8 · casualty risk',
      delta: { strength: 14, morale: 10, supply: 8 },
      cost: 15000, cas: [3, 7], vStand: 6, cStand: 5, powerDelta: 0
    },
    vanguard: {
      id: 'vanguard', name: 'Elite Vanguard Detachment',
      sub: 'Send handpicked clan elites · Strength +10, Intel +6 · moderate casualty risk',
      delta: { strength: 10, intel: 6 },
      cost: 6000, cas: [1, 4], vStand: 4, cStand: 3, powerDelta: 2
    },
    logistics: {
      id: 'logistics', name: 'Logistical & Reserve Backing',
      sub: 'Commit weapons, medicine & reserves (8,000 ryō) · Supply +14, Morale +7 · minimal risk',
      delta: { supply: 14, morale: 7 },
      cost: 8000, cas: [0, 1], vStand: 3, cStand: 2, powerDelta: 0
    },
    hold_home: {
      id: 'hold_home', name: 'Hold Home Territory',
      sub: 'Keep main clan defending village/compound · zero casualties, Clan Power +2, Morale +3',
      delta: { morale: 3 },
      cost: 0, cas: [0, 0], vStand: -2, cStand: 4, powerDelta: 2
    }
  };

  function wrCommitClan(warKey, frontV, postureId, opts, s){
    s = s || S;
    opts = opts || {};
    if (!wrIsClanHead(s)) return { ok: false, reason: 'Only a Clan Head can commit their clan to a war front.' };
    var p = CLAN_POSTURES[postureId];
    if (!p) return { ok: false, reason: 'Unknown clan commitment posture: ' + postureId };
    var w = wrEnsure(s);
    var war = wrFindWar(warKey, s);
    if (!war && !opts.allowDryRun) return { ok: false, reason: 'No active war.' };
    var wk = war ? war.k : (warKey || 'c:ww2');
    var fv = frontV || (war && war.fronts && war.fronts[0]) || 'village_iwa';
    var fk = wrFrontKey(wk, fv);
    if (!opts.allowRepeat && w.clanCommits[fk] && w.clanCommits[fk].y === yearOf(s)) {
      return { ok: false, reason: 'Your clan is already committed to this front this year.' };
    }
    var ch = (s === S && typeof khEnsure === 'function') ? khEnsure() : (s.ch || (s.ch = { treasury: 0, power: 40, mem: 60 }));
    var paid = Math.min(p.cost, num(ch.treasury, 0));
    ch.treasury = Math.max(0, num(ch.treasury, 0) - paid);
    var remCost = p.cost - paid;
    if (remCost > 0 && num(s.ryo, 0) >= remCost) s.ryo -= remCost;
    var losses = p.cas[1] > 0 ? ri(p.cas[0], p.cas[1]) : 0;
    if (ch.mem != null) ch.mem = Math.max(10, num(ch.mem, 50) - losses);
    if (p.powerDelta) ch.power = clamp(num(ch.power, 40) + p.powerDelta, 0, 100);
    s.villageStanding = clamp(num(s.villageStanding, 50) + p.vStand, 0, 100);
    s.clanStanding = clamp(num(s.clanStanding, 50) + p.cStand, 0, 100);

    var f = wrShiftFront(wk, fv, p.delta, cname(s.clan) + ' ' + p.name, s);
    var rec = {
      y: yearOf(s), warKey: wk, canon: wk.indexOf('c:') === 0,
      front: fv, clan: s.clan, posture: postureId,
      losses: losses, delta: p.delta
    };
    w.clanCommits[fk] = rec;
    w.history.push({ y: yearOf(s), kind: 'clan_commit', warKey: wk, front: fv, posture: postureId, losses: losses });
    var msg = '🏯 As Head of ' + cname(s.clan) + ', you committed your clan (' + p.name + ') to the ' + wrFrontLabel(war, fv) +
      (losses ? ' (' + losses + ' clan shinobi lost).' : '.');
    writeLog(s, msg, postureId === 'hold_home' ? 'info' : 'good');
    return {
      ok: true,
      commitment: rec,
      metrics: { intel: f.intel, supply: f.supply, morale: f.morale, strength: f.strength },
      summary: msg
    };
  }

  /* ---- 7. KAGE: Real War Council (Intel, Supply, Morale, Strength) ---- */
  var COUNCIL_DIRECTIVES = {
    offensive_push: {
      id: 'offensive_push', name: 'Coordinated Offensive Push',
      sub: 'Drive the enemy back · heavily driven by Strength, Supply, Intel & Morale',
      weights: { strength: 0.35, supply: 0.30, intel: 0.20, morale: 0.15 },
      minReq: { supply: 35, morale: 30 },
      baseShift: 14, supplyCost: -8
    },
    fortified_defense: {
      id: 'fortified_defense', name: 'Fortified Defense',
      sub: 'Harden trenches & conserve lives · driven by Supply & Morale',
      weights: { supply: 0.35, morale: 0.35, strength: 0.20, intel: 0.10 },
      minReq: {},
      baseShift: 6, supplyCost: -3
    },
    deep_recon: {
      id: 'deep_recon', name: 'Theater-Wide Recon',
      sub: 'Flood the front with scouts & sensors · surges Intel',
      weights: { intel: 0.40, morale: 0.25, supply: 0.20, strength: 0.15 },
      minReq: {},
      baseShift: 2, supplyCost: -2
    },
    supply_surge: {
      id: 'supply_surge', name: 'Logistical Supply Surge',
      sub: 'Open emergency convoys & weapon stores · surges Supply',
      weights: { supply: 0.35, strength: 0.25, morale: 0.20, intel: 0.20 },
      minReq: {},
      baseShift: 2, supplyCost: 0
    },
    morale_rally: {
      id: 'morale_rally', name: 'Kage Frontline Rally',
      sub: 'Stand with the troops & award field honors · surges Morale',
      weights: { morale: 0.40, strength: 0.30, intel: 0.15, supply: 0.15 },
      minReq: {},
      baseShift: 4, supplyCost: -2
    },
    front_redeploy: {
      id: 'front_redeploy', name: 'Strategic Redeployment',
      sub: 'Shift elite reserves to this front · driven by Intel & Supply',
      weights: { intel: 0.35, supply: 0.35, morale: 0.15, strength: 0.15 },
      minReq: { intel: 30, supply: 30 },
      baseShift: 10, supplyCost: -5
    }
  };

  function wrEvaluateCouncil(warKey, frontV, directiveId, s){
    s = s || S;
    var dir = COUNCIL_DIRECTIVES[directiveId];
    if (!dir) return null;
    var f = wrGetFront(warKey, frontV, s);
    var m = { intel: f.intel, supply: f.supply, morale: f.morale, strength: f.strength };
    var w = dir.weights;
    var readiness = Math.round(m.intel * w.intel + m.supply * w.supply + m.morale * w.morale + m.strength * w.strength);

    var bottlenecks = [];
    if (m.intel < 35) bottlenecks.push('Critical Intel blindspot (' + m.intel + '/100)');
    if (m.supply < 35) bottlenecks.push('Severe Supply shortage (' + m.supply + '/100)');
    if (m.morale < 35) bottlenecks.push('Fragile Morale (' + m.morale + '/100)');
    if (m.strength < 35) bottlenecks.push('Weak Front Strength (' + m.strength + '/100)');

    var strained = false;
    Object.keys(dir.minReq || {}).forEach(function(k){
      if (m[k] < dir.minReq[k]) strained = true;
    });

    // Determine strategic tier purely from weighted Intel/Supply/Morale/Strength
    var tier, expectedShift, casualtyTier, synergyBonus = 0;
    if (m.intel >= 60 && m.supply >= 60 && m.morale >= 60) synergyBonus = 5;

    if (readiness >= 68 && !strained) {
      tier = 'decisive';
      expectedShift = dir.baseShift + 4 + synergyBonus;
      casualtyTier = 'low';
    } else if (readiness >= 48 && !strained) {
      tier = 'solid';
      expectedShift = dir.baseShift + synergyBonus;
      casualtyTier = 'moderate';
    } else if (readiness >= 32) {
      tier = 'strained';
      expectedShift = Math.max(1, Math.round(dir.baseShift * 0.4)) - (strained ? 3 : 0);
      casualtyTier = 'heavy';
    } else {
      tier = 'overextended';
      expectedShift = directiveId === 'offensive_push' ? -6 : (directiveId === 'front_redeploy' ? -2 : 1);
      casualtyTier = 'severe';
    }

    var delta = { intel: 0, supply: dir.supplyCost, morale: 0, strength: expectedShift };
    if (directiveId === 'offensive_push') {
      delta.morale = tier === 'decisive' ? 8 : (tier === 'solid' ? 4 : (tier === 'strained' ? -4 : -8));
      delta.intel = tier === 'decisive' ? 4 : 0;
    } else if (directiveId === 'fortified_defense') {
      delta.morale = tier === 'overextended' ? 2 : 6;
      delta.strength = Math.max(3, expectedShift);
    } else if (directiveId === 'deep_recon') {
      delta.intel = tier === 'decisive' ? 22 : (tier === 'solid' ? 18 : 14);
      delta.strength = Math.max(1, Math.round(expectedShift / 2));
    } else if (directiveId === 'supply_surge') {
      delta.supply = tier === 'decisive' ? 24 : (tier === 'solid' ? 20 : 16);
      delta.morale = 5;
    } else if (directiveId === 'morale_rally') {
      delta.morale = tier === 'decisive' ? 24 : (tier === 'solid' ? 20 : 15);
      delta.strength = tier === 'decisive' ? 6 : 4;
    } else if (directiveId === 'front_redeploy') {
      delta.strength = expectedShift;
      delta.morale = strained ? -2 : 4;
    }

    return {
      directive: dir.id,
      name: dir.name,
      metrics: m,
      readiness: readiness,
      tier: tier,
      strained: strained,
      synergyBonus: synergyBonus,
      expectedShift: delta.strength,
      casualtyTier: casualtyTier,
      bottlenecks: bottlenecks,
      delta: delta
    };
  }

  function wrRunCouncil(warKey, frontV, directiveId, opts, s){
    s = s || S;
    opts = opts || {};
    if (!wrIsKage(s)) return { ok: false, reason: 'Only the Kage can convene the War Council.' };
    var dir = COUNCIL_DIRECTIVES[directiveId];
    if (!dir) return { ok: false, reason: 'Unknown War Council directive: ' + directiveId };
    var w = wrEnsure(s);
    var war = wrFindWar(warKey, s);
    if (!war && !opts.allowDryRun) return { ok: false, reason: 'No active war.' };
    var wk = war ? war.k : (warKey || 'c:ww2');
    var fv = frontV || (war && war.fronts && war.fronts[0]) || 'village_iwa';
    var fk = wrFrontKey(wk, fv);
    if (!opts.ignoreAP && w.ap <= 0) return { ok: false, reason: 'No War Council directives left this year.' };

    var plan = wrEvaluateCouncil(wk, fv, directiveId, s);
    if (!opts.ignoreAP) w.ap = Math.max(0, w.ap - 1);

    var f = wrShiftFront(wk, fv, plan.delta, 'Kage War Council: ' + dir.name, s);
    w.council[fk] = { y: yearOf(s), directive: directiveId, readiness: plan.readiness, tier: plan.tier, delta: plan.delta };
    w.history.push({ y: yearOf(s), kind: 'council', warKey: wk, front: fv, directive: directiveId, readiness: plan.readiness, tier: plan.tier });
    gainReward(s, 4, plan.tier === 'overextended' ? -3 : 3, 0);

    var msg = '👑 War Council (' + wrFrontLabel(war, fv) + ') — ' + dir.name +
      ': Readiness ' + plan.readiness + '/100 (' + plan.tier + ', casualties: ' + plan.casualtyTier + '). ' +
      'Strength ' + (plan.delta.strength >= 0 ? '+' : '') + plan.delta.strength +
      (plan.delta.intel ? ', Intel ' + (plan.delta.intel >= 0 ? '+' : '') + plan.delta.intel : '') +
      (plan.delta.supply ? ', Supply ' + (plan.delta.supply >= 0 ? '+' : '') + plan.delta.supply : '') +
      (plan.delta.morale ? ', Morale ' + (plan.delta.morale >= 0 ? '+' : '') + plan.delta.morale : '') + '.';
    writeLog(s, msg, plan.tier === 'overextended' ? 'bad' : 'good');
    return {
      ok: true,
      plan: plan,
      metrics: { intel: f.intel, supply: f.supply, morale: f.morale, strength: f.strength },
      summary: msg
    };
  }

  /* ---- UI Hooks into the existing ⚔️ War tab (warfront.js) ---- */
  function wrMetricsBar(f){
    return '<div class="muted" style="margin-top:4px;font-size:12px">' +
      'Intel <b>' + f.intel + '</b> · Supply <b>' + f.supply + '</b> · Morale <b>' + f.morale + '</b> · Strength <b>' + f.strength + '</b>' +
      (f.formation ? ' · Formation: <b>' + esc(f.formation.replace(/_/g, ' ')) + '</b>' : '') +
      '</div>';
  }

  function wrOpenChoiceModal(kind, warKey, frontV, id){
    var war = wrFindWar(warKey, S);
    if (kind === 'duty') {
      var duty = DUTIES.filter(function(d){ return d.id === id; })[0];
      if (!duty) return;
      if (duty.options && duty.options.length) {
        queueModal({
          title: duty.name,
          tag: duty.roleLabel,
          text: duty.sub + '\nFront: ' + wrFrontLabel(war, frontV),
          choices: duty.options.map(function(o){
            return { text: o.n + ' (' + o.sub + ')', fn: function(){ wrPerformDuty(duty.id, warKey, frontV, { option: o.k }); render(); } };
          }).concat([{ text: 'Cancel', fn: function(){} }])
        });
      } else {
        wrPerformDuty(duty.id, warKey, frontV, {});
        render();
      }
    } else if (kind === 'clan') {
      var keys = Object.keys(CLAN_POSTURES);
      queueModal({
        title: 'Commit ' + cname(S.clan) + ' to ' + wrFrontLabel(war, frontV),
        tag: 'Clan Head',
        text: 'Choose how your clan deploys to this canon World War front.',
        choices: keys.map(function(k){
          var p = CLAN_POSTURES[k];
          return { text: p.name + ' — ' + p.sub, fn: function(){ wrCommitClan(warKey, frontV, k); render(); } };
        }).concat([{ text: 'Cancel', fn: function(){} }])
      });
    } else if (kind === 'council') {
      var f = wrGetFront(warKey, frontV, S);
      var dKeys = Object.keys(COUNCIL_DIRECTIVES);
      var lines = ['Front: ' + wrFrontLabel(war, frontV),
        'Intel ' + f.intel + '/100 · Supply ' + f.supply + '/100 · Morale ' + f.morale + '/100 · Strength ' + f.strength + '/100',
        'Metrics directly determine readiness, front shift, and casualties:'];
      queueModal({
        title: 'Kage War Council',
        tag: 'War Council',
        text: lines.join('\n'),
        choices: dKeys.map(function(k){
          var ev = wrEvaluateCouncil(warKey, frontV, k, S);
          return {
            text: ev.name + ' [Readiness ' + ev.readiness + ' · ' + ev.tier + ' · Shift ' + (ev.expectedShift >= 0 ? '+' : '') + ev.expectedShift + ']',
            fn: function(){ wrRunCouncil(warKey, frontV, k); render(); }
          };
        }).concat([{ text: 'Adjourn', fn: function(){} }])
      });
    }
  }

  function wrSectionHTML(){
    if (!S || !S.alive || S.village === 'village_none' || (S.age != null && S.age < 10)) return '';
    var wars = wrActiveWars(S);
    if (!wars.length) return '';
    var w = wrEnsure(S);
    var post = typeof wtPost === 'function' ? wtPost() : null;
    var war = post ? post.war : wars[0];
    var frontV = post ? post.v : (war.fronts && war.fronts[0]);
    if (!frontV) return '';
    var f = wrGetFront(war.k, frontV, S);
    var duties = wrAvailableDuties(S);
    var isHead = wrIsClanHead(S);
    var isKage = wrIsKage(S);
    if (!duties.length && !isHead && !isKage) return '';

    var h = '<h3>🎖️ Battlefield Role Duties (' + w.ap + '/' + WR_AP + ' left)</h3>';
    h += '<div class="card"><b>' + esc(wrFrontLabel(war, frontV)) + '</b>' + wrMetricsBar(f) + '</div>';
    duties.forEach(function(d){
      h += act('wt', 'wrduty|' + war.k + '|' + frontV + '|' + d.id,
        '[' + esc(d.roleLabel) + '] ' + esc(d.name),
        esc(d.sub),
        w.ap <= 0);
    });
    if (isHead) {
      var cFronts = wrCanonFronts(S);
      if (cFronts.length) {
        h += '<h3>🏯 Clan Head — Canon World War Fronts</h3>';
        cFronts.forEach(function(cf){
          var fk = wrFrontKey(cf.warKey, cf.front);
          var done = w.clanCommits[fk] && w.clanCommits[fk].y === yearOf(S);
          h += act('wt', 'wrclan|' + cf.warKey + '|' + cf.front,
            'Commit ' + esc(cname(S.clan)) + ' to ' + esc(cf.label),
            done ? 'Committed this year (' + esc(w.clanCommits[fk].posture.replace(/_/g, ' ')) + ')' : esc(cf.warName),
            !!done);
        });
      }
    }
    if (isKage) {
      h += '<h3>👑 Kage War Council</h3>';
      h += act('wt', 'wrcouncil|' + war.k + '|' + frontV,
        'Convene War Council (' + esc(wrFrontLabel(war, frontV)) + ')',
        'Intel ' + f.intel + ' · Supply ' + f.supply + ' · Morale ' + f.morale + ' · Strength ' + f.strength,
        w.ap <= 0);
    }
    return h;
  }

  // Wrap wtHTML & wtAct cleanly (same pattern as warfront.js itself)
  if (typeof wtHTML === 'function') {
    var _wrPrevHTML = wtHTML;
    wtHTML = function(){
      var h = _wrPrevHTML.apply(this, arguments);
      try {
        var extra = wrSectionHTML();
        if (!extra) return h;
        var idx = h.indexOf('<h3>Wars elsewhere</h3>');
        if (idx < 0) idx = h.indexOf('<h3>Recent</h3>');
        return idx >= 0 ? h.slice(0, idx) + extra + h.slice(idx) : h + extra;
      } catch (e) {
        if (window.SL_DEBUG) throw e;
        return h;
      }
    };
    if (typeof WT !== 'undefined' && WT) WT.html = wtHTML;
  }

  if (typeof wtAct === 'function') {
    var _wrPrevAct = wtAct;
    wtAct = function(g){
      var p = String(g || '').split('|');
      if (p[0] === 'wrduty') { wrOpenChoiceModal('duty', p[1], p[2], p[3]); return; }
      if (p[0] === 'wrclan') { wrOpenChoiceModal('clan', p[1], p[2]); return; }
      if (p[0] === 'wrcouncil') { wrOpenChoiceModal('council', p[1], p[2]); return; }
      return _wrPrevAct.apply(this, arguments);
    };
    if (typeof WT !== 'undefined' && WT) WT.act = wtAct;
  }

  var API = {
    version: 1,
    ensure: wrEnsure,
    activeWars: wrActiveWars,
    canonFronts: wrCanonFronts,
    getFront: wrGetFront,
    setFront: wrSetFront,
    shiftFront: wrShiftFront,
    rolesFor: wrRolesFor,
    hasSpecialty: wrHasSpecialty,
    isAnbu: wrIsAnbu,
    isClanHead: wrIsClanHead,
    isKage: wrIsKage,
    isSquadCaptain: wrIsSquadCaptain,
    duties: DUTIES,
    availableDuties: wrAvailableDuties,
    performDuty: wrPerformDuty,
    clanPostures: CLAN_POSTURES,
    commitClan: wrCommitClan,
    councilDirectives: COUNCIL_DIRECTIVES,
    evaluateCouncil: wrEvaluateCouncil,
    runCouncil: wrRunCouncil,
    sectionHTML: wrSectionHTML
  };

  window.WAR_ROLES = API;
  if (window.ShinobiLife) window.ShinobiLife.warRoles = API;
})();
