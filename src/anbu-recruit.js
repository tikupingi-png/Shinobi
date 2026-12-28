/* ---------- Real Village Leadership — Phase 2: ANBU Recruitment & Noble Clan Prodigy Negotiations ----------
   Self-contained module wired before ENGINE.seal().
   Exposes window.VLEAD_RECRUIT and ShinobiLife.vleadRecruit.
   State: S.vlead.recruit & shared S.vlead.clanTrust (lazily initialized; legacy saves load cleanly).
   Strictly Warring States through Naruto/Shippuden canon. No custom CSS, portraits, or icons. Does not touch WLEDGER keys or founding books. */
var VLEAD_RECRUIT = (function () {
  'use strict';

  var NOBLE_CLANS = {
    clan_uchiha: 1,
    clan_senju: 1,
    clan_hyuga: 1,
    clan_uzumaki: 1,
    clan_nara: 1,
    clan_akimichi: 1,
    clan_yamanaka: 1,
    clan_aburame: 1,
    clan_inuzuka: 1,
    clan_sarutobi: 1,
    clan_hatake: 1,
    clan_shimura: 1,
    clan_kurama: 1,
    clan_fuma: 1,
    clan_sabaku: 1,
    clan_hozuki: 1,
    clan_hoshigaki: 1,
    clan_yuki: 1,
    clan_terumi: 1,
    clan_yotsuki: 1,
    clan_kamizuru: 1
  };

  var VILLAGE_NOBLES = {
    village_konoha: ['clan_uchiha', 'clan_hyuga', 'clan_nara', 'clan_akimichi', 'clan_yamanaka', 'clan_aburame', 'clan_inuzuka', 'clan_sarutobi', 'clan_senju', 'clan_hatake', 'clan_shimura', 'clan_uzumaki'],
    village_suna: ['clan_sabaku'],
    village_kiri: ['clan_hozuki', 'clan_hoshigaki', 'clan_yuki', 'clan_terumi'],
    village_kumo: ['clan_yotsuki'],
    village_iwa: ['clan_kamizuru'],
    village_uzushio: ['clan_uzumaki']
  };

  var RANK_LABELS = {
    genin: 'Genin',
    chunin: 'Chūnin',
    spjonin: 'Special Jōnin',
    jonin: 'Jōnin',
    kage: 'Kage'
  };

  var FIRST_NAMES = [
    'Haruto', 'Renji', 'Kaito', 'Sora', 'Akira', 'Kenji', 'Yuki', 'Hana',
    'Saya', 'Takeru', 'Mio', 'Daichi', 'Riku', 'Aoi', 'Shiro', 'Naoki',
    'Kaede', 'Koji', 'Yumi', 'Tsubasa', 'Hayato', 'Natsuki', 'Iori', 'Satoshi'
  ];

  var FAMILY_NAMES = [
    'Mori', 'Takeda', 'Ishida', 'Kuroda', 'Saito', 'Araki', 'Hayashi', 'Fujita', 'Nakamura', 'Okada'
  ];

  var SPECS = ['assassin', 'infil', 'escort', 'scout'];

  var CONCESSIONS = {
    stipend: {
      id: 'stipend',
      label: 'Offer Clan Stipends',
      costRyo: 4000,
      trustDelta: 8,
      standingDelta: 0,
      summary: '4,000 ryō from village funds · +8 clan trust'
    },
    prestige: {
      id: 'prestige',
      label: 'Grant Public Prestige & Honors',
      costRyo: 0,
      trustDelta: 10,
      standingDelta: -3,
      summary: 'Public commendation (−3 village standing) · +10 clan trust'
    },
    council: {
      id: 'council',
      label: 'Grant Advisory Council Influence',
      costRyo: 0,
      trustDelta: 14,
      standingDelta: -2,
      summary: 'Advisory voice on the village council (−2 standing) · +14 clan trust'
    }
  };

  function num(v, d) {
    v = Number(v);
    return isFinite(v) ? v : d;
  }

  function cl(v, lo, hi) {
    if (typeof clamp === 'function') return clamp(v, lo, hi);
    return Math.max(lo, Math.min(hi, v));
  }

  function yr() {
    return typeof curYear === 'function' ? curYear() : 50;
  }

  function safeEsc(str) {
    if (typeof esc === 'function') return esc(String(str == null ? '' : str));
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  function clanLabel(clanId) {
    if (!clanId || clanId === 'clanless') return 'Clanless';
    if (typeof cname === 'function') return cname(clanId);
    if (typeof CLAN !== 'undefined' && CLAN[clanId] && CLAN[clanId].name) return CLAN[clanId].name;
    return String(clanId).replace(/^clan_/, '');
  }

  function villageLabel(vId) {
    if (!vId || vId === 'village_none') return 'No village';
    if (typeof vname === 'function') return vname(vId);
    if (typeof VILLAGES !== 'undefined' && VILLAGES[vId] && VILLAGES[vId].name) return VILLAGES[vId].name;
    return String(vId);
  }

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function isNobleClan(clanId) {
    return !!(clanId && NOBLE_CLANS[clanId]);
  }

  function isKage(s) {
    s = s || S;
    if (!s || !s.alive) return false;
    return s.rank === 'kage' || (Array.isArray(s.posts) && s.posts.indexOf('kage') >= 0);
  }

  function isAnbuCmdr(s) {
    s = s || S;
    if (!s || !s.alive) return false;
    return !!((s.anbu && s.anbu.rank >= 3) || (Array.isArray(s.posts) && s.posts.indexOf('anbu_cmdr') >= 0));
  }

  function canRecruit(s) {
    s = s || S;
    if (!s || !s.alive) return { ok: false, role: null, isKage: false, isAnbuCmdr: false, reason: 'You must be alive to direct ANBU recruitment.' };
    if (!s.village || s.village === 'village_none') return { ok: false, role: null, isKage: false, isAnbuCmdr: false, reason: 'Rogue shinobi cannot recruit for a village ANBU corps.' };
    if (window.WS && typeof WS.active === 'function' && WS.active()) return { ok: false, role: null, isKage: false, isAnbuCmdr: false, reason: 'Hidden villages and ANBU do not exist in the Warring States era.' };
    var k = isKage(s), a = isAnbuCmdr(s);
    if (!k && !a) return { ok: false, role: null, isKage: false, isAnbuCmdr: false, reason: 'Only the Kage or ANBU Commander may recruit shinobi into ANBU.' };
    return { ok: true, role: k ? 'kage' : 'anbu_cmdr', isKage: k, isAnbuCmdr: a, reason: '' };
  }

  function ensure(s) {
    s = s || S;
    if (!s) return null;
    if (!s.vlead || typeof s.vlead !== 'object') s.vlead = {};
    if (!s.vlead.clanTrust || typeof s.vlead.clanTrust !== 'object') s.vlead.clanTrust = {};
    var r = s.vlead.recruit;
    if (!r || typeof r !== 'object') {
      r = s.vlead.recruit = {
        v: s.village || 'village_none',
        seq: 0,
        roster: [],
        history: [],
        pending: null,
        concessions: [],
        cooldowns: {},
        readiness: 0,
        yearRecruits: 0,
        yearY: yr()
      };
    }
    if (!Array.isArray(r.roster)) r.roster = [];
    if (!Array.isArray(r.history)) r.history = [];
    if (!Array.isArray(r.concessions)) r.concessions = [];
    if (!r.cooldowns || typeof r.cooldowns !== 'object') r.cooldowns = {};
    r.seq = Math.max(0, Math.round(num(r.seq, 0)));
    r.readiness = Math.max(0, Math.round(num(r.readiness, 0)));
    var y = yr();
    if (r.yearY !== y) {
      r.yearY = y;
      r.yearRecruits = 0;
    }
    if (r.v && s.village && r.v !== s.village) {
      r.v = s.village;
      r.pending = null;
    } else if (!r.v && s.village) {
      r.v = s.village;
    }
    return r;
  }

  function defaultClanTrust(clanId, s) {
    s = s || S;
    if (!s || !clanId || clanId === 'clanless') return 50;
    if (s.kp && s.kp.clans && s.kp.clans[clanId] && typeof s.kp.clans[clanId].sup === 'number') {
      return cl(Math.round(s.kp.clans[clanId].sup), 0, 100);
    }
    var base = 50;
    if (clanId === s.clan) {
      base += 15 + Math.round((num(s.clanStanding, 50) - 50) / 5);
    }
    if (s.rel && typeof s.rel[clanId] === 'number') {
      base += cl(Math.round(s.rel[clanId] / 4), -20, 20);
    }
    if (typeof CLAN !== 'undefined' && CLAN[s.clan] && CLAN[s.clan].rival && CLAN[s.clan].rival.clan === clanId) {
      base -= 14;
    }
    return cl(Math.round(base), 0, 100);
  }

  function getClanTrust(clanId, s) {
    s = s || S;
    if (!s || !clanId || clanId === 'clanless') return 50;
    ensure(s);
    if (typeof s.vlead.clanTrust[clanId] === 'number' && isFinite(s.vlead.clanTrust[clanId])) {
      return cl(Math.round(s.vlead.clanTrust[clanId]), 0, 100);
    }
    var val = defaultClanTrust(clanId, s);
    s.vlead.clanTrust[clanId] = val;
    return val;
  }

  function setClanTrust(clanId, val, s, reason) {
    s = s || S;
    if (!s || !clanId || clanId === 'clanless') return 50;
    ensure(s);
    var prev = getClanTrust(clanId, s);
    var next = cl(Math.round(num(val, prev)), 0, 100);
    var delta = next - prev;
    s.vlead.clanTrust[clanId] = next;
    // Sync with existing kage politics & clan relations when present
    try {
      if (s.kp && s.kp.clans && s.kp.clans[clanId] && typeof s.kp.clans[clanId].sup === 'number') {
        s.kp.clans[clanId].sup = cl(Math.round(s.kp.clans[clanId].sup + delta), 0, 100);
        if (reason && Array.isArray(s.kp.clans[clanId].r)) {
          s.kp.clans[clanId].r.push({ t: reason, d: delta, p: 0 });
        }
      }
      if (s.rel && typeof s.rel === 'object' && delta !== 0) {
        s.rel[clanId] = cl(Math.round(num(s.rel[clanId], 0) + Math.round(delta * 0.6)), -100, 100);
      }
    } catch (e) {}
    return next;
  }

  function adjustClanTrust(clanId, delta, s, reason) {
    var cur = getClanTrust(clanId, s);
    return setClanTrust(clanId, cur + delta, s, reason);
  }

  function isCanonDeadOrUnavailable(cid, s, y) {
    if (!cid) return false;
    if (s && s.killed && s.killed[cid] != null) return true;
    if (typeof canonAlive === 'function' && !canonAlive(cid, y)) return true;
    if (window.WLEDGER && typeof WLEDGER.actorStatus === 'function') {
      var st = WLEDGER.actorStatus(cid);
      if (st && (st.state === 'dead' || st.state === 'unborn')) return true;
    }
    return false;
  }

  function getClanHead(clanId, s) {
    s = s || S;
    var y = yr();
    var cName = clanLabel(clanId);
    if (!clanId || clanId === 'clanless') {
      return { id: 'elder:village', name: 'Village Elder', title: 'Village Elder', isElderFallback: true, isPlayer: false };
    }
    if (s && clanId === s.clan && Array.isArray(s.posts) && s.posts.indexOf('clan_head') >= 0) {
      return { id: 'player', name: s.name || 'You', title: cName + ' Clan Head', isElderFallback: false, isPlayer: true };
    }
    // 1. Explicit living canon clan head (strictly alive, never resurrect dead canon heads)
    if (typeof D !== 'undefined' && Array.isArray(D.chars)) {
      for (var i = 0; i < D.chars.length; i++) {
        var c = D.chars[i];
        if (!c || c.clan !== clanId) continue;
        if (s && c.id === s.canonId) continue;
        if (!/head|leader|patriarch|matriarch/i.test(c.role || '')) continue;
        if (isCanonDeadOrUnavailable(c.id, s, y)) continue;
        var age = typeof charAgeIn === 'function' ? charAgeIn(c, y) : 35;
        if (age != null && age < 22) continue;
        return { id: c.id, name: c.name, title: cName + ' Clan Head', isElderFallback: false, isPlayer: false };
      }
      // 2. Senior living canon member of that clan (not Kage, not dead)
      var senior = null;
      for (var j = 0; j < D.chars.length; j++) {
        var c2 = D.chars[j];
        if (!c2 || c2.clan !== clanId) continue;
        if (s && c2.id === s.canonId) continue;
        if (/kage/i.test(c2.role || '')) continue;
        if (isCanonDeadOrUnavailable(c2.id, s, y)) continue;
        var age2 = typeof charAgeIn === 'function' ? charAgeIn(c2, y) : null;
        if (age2 == null || age2 < 24) continue;
        if (!senior || age2 > senior.age) senior = { id: c2.id, name: c2.name, age: age2 };
      }
      if (senior) {
        return { id: senior.id, name: senior.name, title: cName + ' Senior Representative', isElderFallback: false, isPlayer: false };
      }
    }
    // 3. Living NPCSIM elder of that clan in the village
    if (window.NPCSIM && typeof NPCSIM.list === 'function' && s && s.village) {
      try {
        var list = NPCSIM.list(s.village) || [];
        var best = null;
        for (var k = 0; k < list.length; k++) {
          var p = list[k];
          if (!p || p.clan !== clanId || p.age < 28) continue;
          if (NPCSIM.can && !NPCSIM.can(p.id).ok) continue;
          if (!best || p.age > best.age) best = p;
        }
        if (best) {
          return { id: best.id, name: best.name, title: cName + ' Clan Elder', isElderFallback: true, isPlayer: false };
        }
      } catch (e) {}
    }
    // 4. Deterministic living clan elder fallback
    var h = hashStr(clanId + ':' + (s && s.village || 'v'));
    var elderFirst = FIRST_NAMES[h % FIRST_NAMES.length];
    return {
      id: 'elder:' + clanId,
      name: 'Elder ' + elderFirst + ' ' + cName,
      title: cName + ' Clan Elder',
      isElderFallback: true,
      isPlayer: false
    };
  }

  function villageNobleClans(vId) {
    var list = (VILLAGE_NOBLES[vId] || []).slice();
    if (typeof D !== 'undefined' && Array.isArray(D.clans)) {
      D.clans.forEach(function (c) {
        if (!c || !isNobleClan(c.id)) return;
        var inV = (c.villages || []).some(function (vv) { return vv && vv.id === vId; });
        if (inV && list.indexOf(c.id) < 0) list.push(c.id);
      });
    }
    return list;
  }

  function alreadyRecruitedSet(s) {
    var r = ensure(s);
    var seen = {};
    r.roster.forEach(function (a) {
      if (!a) return;
      if (a.id) seen[a.id] = 1;
      if (a.cid) seen[a.cid] = 1;
      if (a.pid) seen[a.pid] = 1;
      if (a.name) seen['n:' + a.name] = 1;
    });
    if (s.anbuCmd) {
      var corps = (Array.isArray(s.anbuCmd.corps) ? s.anbuCmd.corps : []).concat(Array.isArray(s.anbuCmd.roster) ? s.anbuCmd.roster : []);
      corps.forEach(function (g) {
        if (!g) return;
        if (g.cid) seen[g.cid] = 1;
        if (g.pid) seen[g.pid] = 1;
        if (g.name) seen['n:' + g.name] = 1;
      });
    }
    return seen;
  }

  function calcRefusalRisk(noble, prodigy, clanId, s) {
    if (!noble || !prodigy) return 0;
    if (s && clanId === s.clan && Array.isArray(s.posts) && s.posts.indexOf('clan_head') >= 0) return 0;
    var trust = getClanTrust(clanId, s);
    if (trust < 65) return 100;
    if (trust >= 82) return 0;
    return cl(Math.round(((82 - trust) / 18) * 100), 10, 95);
  }

  function makeCandidateObj(raw, s) {
    var r = ensure(s);
    var y = yr();
    var clan = raw.clan || 'clanless';
    var noble = isNobleClan(clan);
    var age = Math.max(10, Math.round(num(raw.age, 18)));
    var lv = Math.max(10, Math.round(num(raw.lv, 18)));
    var talent = cl(Math.round(num(raw.talent, noble && age <= 17 ? 88 : 65)), 30, 99);
    var prodigy = raw.prodigy != null ? !!raw.prodigy : (noble && age <= 17 && (talent >= 75 || lv >= 18));
    var trust = getClanTrust(clan, s);
    var id = String(raw.id || raw.cid || raw.pid || ('cand:' + raw.name));
    var cdUntil = r.cooldowns[id] || 0;
    var rank = raw.rank || (lv >= 32 ? 'jonin' : lv >= 22 ? 'spjonin' : lv >= 14 ? 'chunin' : 'genin');
    return {
      id: id,
      cid: raw.cid || null,
      pid: raw.pid || null,
      npcRef: raw.npcRef || null,
      name: String(raw.name || 'Village Shinobi'),
      age: age,
      rank: rank,
      rankLabel: RANK_LABELS[rank] || rank,
      clan: clan,
      clanName: clanLabel(clan),
      noble: noble,
      prodigy: prodigy,
      lv: lv,
      talent: talent,
      spec: raw.spec && SPECS.indexOf(raw.spec) >= 0 ? raw.spec : SPECS[hashStr(id) % SPECS.length],
      clanTrust: trust,
      refusalRisk: calcRefusalRisk(noble, prodigy, clan, s),
      onCooldown: cdUntil > y,
      cooldownUntil: cdUntil > y ? cdUntil : 0
    };
  }

  function listCandidates(s, opts) {
    s = s || S;
    opts = opts || {};
    var gate = canRecruit(s);
    if (!gate.ok && !opts.ignoreGate) return [];
    ensure(s);
    var y = yr();
    var seen = alreadyRecruitedSet(s);
    var added = {};
    var out = [];

    function pushCand(raw) {
      if (!raw || !raw.name) return;
      var id = String(raw.id || raw.cid || raw.pid || ('cand:' + raw.name));
      if (seen[id] || (raw.cid && seen[raw.cid]) || (raw.pid && seen[raw.pid]) || seen['n:' + raw.name]) return;
      if (added[id] || added['n:' + raw.name]) return;
      if (s.name && raw.name === s.name) return;
      if (s.canonId && raw.cid && raw.cid === s.canonId) return;
      added[id] = 1;
      added['n:' + raw.name] = 1;
      out.push(makeCandidateObj(raw, s));
    }

    // 1. Optional S.npcs array (for compatibility with any custom/test NPC roster)
    if (Array.isArray(s.npcs)) {
      s.npcs.forEach(function (n, idx) {
        if (!n || n.alive === false || n.dead) return;
        if (n.village && n.village !== s.village) return;
        if (n.anbu || n.rank === 'kage') return;
        pushCand({
          id: n.id || ('npc_' + idx),
          pid: n.id || null,
          npcRef: n.id || ('npc_' + idx),
          name: n.name,
          age: n.age || 18,
          rank: n.rank || 'chunin',
          clan: n.clan || 'clanless',
          lv: n.lv || n.level || 20,
          talent: n.talent || (n.prodigy ? 92 : 68),
          prodigy: n.prodigy
        });
      });
    }

    // 2. Real living village NPCs from NPCSIM
    if (window.NPCSIM && typeof NPCSIM.pool === 'function') {
      try {
        var simPool = NPCSIM.pool(s.village, { min: 15, max: 36, exclude: seen }) || [];
        simPool.slice(0, 6).forEach(function (p) {
          if (!p || p.post || p.rank === 'kage') return;
          pushCand({
            id: p.id,
            pid: p.id,
            name: p.name,
            age: p.age,
            rank: p.rank || 'chunin',
            clan: p.clan || 'clanless',
            lv: Math.max(14, num(p.lv, 20)),
            talent: Math.round(num(p.talent, 0.65) * 100)
          });
        });
      } catch (e) {}
    }

    // 3. Living canon village shinobi (including young noble prodigies)
    if (typeof D !== 'undefined' && Array.isArray(D.chars)) {
      for (var i = 0; i < D.chars.length; i++) {
        var c = D.chars[i];
        if (!c || c.village !== s.village) continue;
        if (/kage/i.test(c.role || '')) continue;
        if (isCanonDeadOrUnavailable(c.id, s, y)) continue;
        var age = typeof charAgeIn === 'function' ? charAgeIn(c, y) : null;
        if (age == null || age < 12 || age > 34) continue;
        var noble = isNobleClan(c.clan);
        var isYoungProdigy = noble && age <= 17;
        pushCand({
          id: c.id,
          cid: c.id,
          name: c.name,
          age: age,
          rank: age <= 14 ? 'chunin' : (age <= 18 ? 'spjonin' : 'jonin'),
          clan: c.clan || 'clanless',
          lv: isYoungProdigy ? 26 : Math.min(36, 14 + Math.round(age * 0.6)),
          talent: isYoungProdigy ? 92 : 76,
          prodigy: isYoungProdigy
        });
        if (out.length >= 10) break;
      }
    }

    // 4. Deterministic canon-safe village talent & noble clan young prodigies if pool is thin
    var nobles = villageNobleClans(s.village);
    var prodigyCount = out.filter(function (c) { return c.noble && c.prodigy; }).length;
    var neededProdigies = Math.max(0, 2 - prodigyCount);
    for (var pi = 0; pi < neededProdigies && nobles.length > 0; pi++) {
      var nc = nobles[(hashStr(s.village + ':' + y + ':p' + pi)) % nobles.length];
      if (pi === 1 && nobles.length > 1 && nc === nobles[hashStr(s.village + ':' + y + ':p0') % nobles.length]) {
        nc = nobles[(nobles.indexOf(nc) + 1) % nobles.length];
      }
      var ph = hashStr(s.village + ':' + nc + ':' + y + ':prodigy:' + pi);
      var pFirst = FIRST_NAMES[ph % FIRST_NAMES.length];
      var pAge = 12 + (ph % 5); // 12..16 young prodigy
      pushCand({
        id: 'vlead_prog_' + s.village + '_' + nc + '_' + pi,
        name: pFirst + ' ' + clanLabel(nc),
        age: pAge,
        rank: pAge >= 15 ? 'spjonin' : 'chunin',
        clan: nc,
        lv: 24 + (ph % 7),
        talent: 88 + (ph % 11),
        prodigy: true
      });
    }

    var standardCount = out.filter(function (c) { return !c.prodigy; }).length;
    var neededStd = Math.max(0, 3 - standardCount);
    for (var si = 0; si < neededStd; si++) {
      var sh = hashStr(s.village + ':' + y + ':std:' + si);
      var sFirst = FIRST_NAMES[(sh + 7) % FIRST_NAMES.length];
      var sFam = FAMILY_NAMES[sh % FAMILY_NAMES.length];
      var sAge = 19 + (sh % 11);
      pushCand({
        id: 'vlead_std_' + s.village + '_' + si,
        name: sFirst + ' ' + sFam,
        age: sAge,
        rank: sAge >= 25 ? 'jonin' : 'chunin',
        clan: 'clanless',
        lv: 18 + (sh % 12),
        talent: 64 + (sh % 16),
        prodigy: false
      });
    }

    // Sort: non-cooldown first, then prodigies & higher talent
    out.sort(function (a, b) {
      if (a.onCooldown !== b.onCooldown) return a.onCooldown ? 1 : -1;
      if (a.prodigy !== b.prodigy) return a.prodigy ? -1 : 1;
      return b.talent - a.talent;
    });

    return out.slice(0, 8);
  }

  function findCandidate(candidateId, s) {
    var list = listCandidates(s, { ignoreGate: false });
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === candidateId) return list[i];
    }
    return null;
  }

  function getTreasury(s) {
    s = s || S;
    try {
      if (typeof cvEnsure === 'function') cvEnsure();
      if (typeof cvTr === 'function') {
        var tr = cvTr();
        if (tr && typeof tr.g === 'number') return { source: 'treasury', obj: tr, amount: tr.g };
      }
    } catch (e) {}
    return { source: 'ryo', obj: s, amount: num(s && s.ryo, 0) };
  }

  function spendFunds(cost, s) {
    s = s || S;
    if (cost <= 0) return { ok: true, source: 'none', spent: 0 };
    var t = getTreasury(s);
    if (t.source === 'treasury' && t.obj.g >= cost) {
      t.obj.g -= cost;
      return { ok: true, source: 'treasury', spent: cost };
    }
    if (num(s.ryo, 0) >= cost) {
      s.ryo = num(s.ryo, 0) - cost;
      return { ok: true, source: 'ryo', spent: cost };
    }
    return { ok: false, why: 'insufficient_funds', needed: cost, available: Math.max(t.amount, num(s.ryo, 0)) };
  }

  function pickCodename(cand) {
    var masks = (window.P4 && Array.isArray(P4.MASKS) && P4.MASKS.length)
      ? P4.MASKS
      : [{ id: 'fox', n: 'Kitsune' }, { id: 'crow', n: 'Karasu' }, { id: 'wolf', n: 'Okami' }, { id: 'hawk', n: 'Taka' }];
    return masks[hashStr(cand.id + ':' + cand.name) % masks.length];
  }

  function completeRecruitment(cand, method, opts, s) {
    s = s || S;
    opts = opts || {};
    var r = ensure(s);
    var m = pickCodename(cand);
    var agent = {
      id: cand.id,
      cid: cand.cid || null,
      pid: cand.pid || null,
      name: cand.name,
      age: cand.age,
      rank: cand.rank,
      clan: cand.clan,
      clanName: cand.clanName,
      noble: !!cand.noble,
      prodigy: !!cand.prodigy,
      lv: cand.lv,
      talent: cand.talent,
      spec: cand.spec,
      codename: m.n,
      mask: m.id,
      year: yr(),
      method: method
    };
    r.roster.push(agent);
    r.yearRecruits++;
    var boost = cand.prodigy ? 6 : 3;
    r.readiness += boost;

    // Mirror into S.npcs if candidate came from S.npcs
    if (cand.npcRef && Array.isArray(s.npcs)) {
      for (var i = 0; i < s.npcs.length; i++) {
        var n = s.npcs[i];
        if (n && (n.id === cand.npcRef || ('npc_' + i) === cand.npcRef)) {
          n.anbu = true;
          n.anbuCodename = m.n;
          break;
        }
      }
    }

    // Mirror into existing ANBU Commander corps (anbumiss.js) when present
    try {
      if (typeof a4Ensure === 'function' && typeof a3Make === 'function') {
        var A = a4Ensure();
        if (A && Array.isArray(A.corps)) {
          var exists = A.corps.some(function (g) {
            return g && ((cand.cid && g.cid === cand.cid) || (cand.pid && g.pid === cand.pid) || g.name === cand.name);
          });
          if (!exists) {
            var g = a3Make(A, { name: cand.name, clan: cand.clan, cid: cand.cid, pid: cand.pid, age: cand.age, lv: cand.lv });
            g.code = m.n;
            g.mask = m.id;
            g.v = A.cv || s.village;
            A.corps.push(g);
            if (A.roster && A.roster !== A.corps) A.roster.push(g);
          }
        }
      }
    } catch (e) {}

    r.history.push({
      year: yr(),
      candidateId: cand.id,
      name: cand.name,
      clan: cand.clan,
      outcome: 'recruited',
      method: method,
      trustDelta: num(opts.trustDelta, 0),
      note: opts.note || ('Inducted into ANBU as Codename ' + m.n)
    });

    if (typeof log === 'function') {
      log('🎭 ' + cand.name + ' (' + cand.clanName + ') was inducted into the ANBU as Codename “' + m.n + '”. ANBU readiness +' + boost + '.', 'good');
    }
    try { if (typeof save === 'function') save(); } catch (e) {}
    return agent;
  }

  function recruit(candidateId, opts) {
    opts = opts || {};
    var s = opts.state || S;
    var gate = canRecruit(s);
    if (!gate.ok) {
      return { ok: false, status: 'blocked', why: 'not_authorized', message: gate.reason };
    }
    var r = ensure(s);
    if (r.pending && r.pending.status === 'pending') {
      return { ok: false, status: 'pending_negotiation', why: 'negotiation_pending', negotiation: r.pending, message: 'Resolve the pending clan negotiation first.' };
    }
    var cand = opts.candidate || findCandidate(candidateId, s);
    if (!cand) {
      return { ok: false, status: 'not_found', why: 'candidate_not_found', message: 'Candidate is not available for ANBU recruitment.' };
    }
    var seen = alreadyRecruitedSet(s);
    if (seen[cand.id] || (cand.cid && seen[cand.cid]) || seen['n:' + cand.name]) {
      return { ok: false, status: 'duplicate', why: 'already_recruited', message: cand.name + ' is already in ANBU.' };
    }
    if (cand.onCooldown && !opts.ignoreCooldown) {
      return { ok: false, status: 'cooldown', why: 'on_cooldown', until: cand.cooldownUntil, message: cand.clanName + ' recently declined; try again in year ' + cand.cooldownUntil + '.' };
    }

    // Check Noble Clan young prodigy refusal
    var head = getClanHead(cand.clan, s);
    var trust = getClanTrust(cand.clan, s);
    var shouldRefuse = false;
    if (cand.noble && cand.prodigy && !head.isPlayer && !opts.forceAccept) {
      if (opts.forceRefusal) {
        shouldRefuse = true;
      } else if (trust < 65) {
        shouldRefuse = true;
      } else if (trust < 82) {
        var roll = typeof R === 'function' ? R() : Math.random();
        shouldRefuse = roll < ((82 - trust) / 18);
      }
    }

    if (shouldRefuse) {
      r.seq++;
      var neg = {
        id: 'neg_' + r.seq,
        year: yr(),
        candidate: {
          id: cand.id,
          cid: cand.cid,
          pid: cand.pid,
          npcRef: cand.npcRef,
          name: cand.name,
          age: cand.age,
          rank: cand.rank,
          rankLabel: cand.rankLabel,
          clan: cand.clan,
          clanName: cand.clanName,
          noble: cand.noble,
          prodigy: cand.prodigy,
          lv: cand.lv,
          talent: cand.talent,
          spec: cand.spec
        },
        clanId: cand.clan,
        clanName: cand.clanName,
        head: head,
        trustAtStart: trust,
        appealTried: false,
        status: 'pending',
        reason: head.name + ' (' + head.title + ') refuses to surrender ' + cand.name + ', a ' + cand.age + '-year-old prodigy of the ' + cand.clanName + ' clan, to ANBU black ops without terms.'
      };
      r.pending = neg;
      if (typeof log === 'function') {
        log('🏛️ ' + head.name + ' refused the ANBU draft of ' + cand.name + ' (' + cand.clanName + '). Clan negotiation opened.', 'info');
      }
      if (!opts.silent && typeof queueModal === 'function' && (!HEADLESS || opts.openModal)) {
        queueModal(buildNegotiationModal(neg, s));
      }
      try { if (typeof save === 'function') save(); } catch (e) {}
      return { ok: false, status: 'refused', negotiation: neg, head: head, reason: neg.reason };
    }

    var agent = completeRecruitment(cand, 'direct', { trustDelta: 0 }, s);
    return { ok: true, status: 'recruited', agent: agent, readiness: r.readiness };
  }

  function resolveNegotiation(negId, action, opts) {
    opts = opts || {};
    var s = opts.state || S;
    var gate = canRecruit(s);
    if (!gate.ok) {
      return { ok: false, why: 'not_authorized', message: gate.reason };
    }
    var r = ensure(s);
    var neg = r.pending;
    if (!neg || neg.status !== 'pending' || (negId && neg.id !== negId)) {
      return { ok: false, why: 'no_pending_negotiation', message: 'No matching clan negotiation is active.' };
    }
    var cand = neg.candidate;
    var clanId = neg.clanId;
    var trustBefore = getClanTrust(clanId, s);

    if (action === 'concession') {
      var kind = opts.kind || 'stipend';
      var spec = CONCESSIONS[kind];
      if (!spec) {
        return { ok: false, why: 'invalid_concession', message: 'Unknown concession type: ' + kind };
      }
      var fundRes = { ok: true, source: 'none', spent: 0 };
      if (spec.costRyo > 0) {
        fundRes = spendFunds(spec.costRyo, s);
        if (!fundRes.ok) {
          return { ok: false, why: 'insufficient_funds', needed: spec.costRyo, available: fundRes.available, message: 'Need ' + spec.costRyo + ' ryō in village treasury or personal funds.' };
        }
      }
      if (spec.standingDelta !== 0) {
        s.villageStanding = cl(num(s.villageStanding, 50) + spec.standingDelta, 0, 100);
      }
      if (kind === 'council') {
        try {
          if (s.kp && s.kp.seats) s.kp.seats[clanId] = 1;
          if (s.cabinet && typeof s.cabinet.pressure === 'number') {
            s.cabinet.pressure = cl(s.cabinet.pressure + 4, 0, 100);
          }
        } catch (e) {}
      }
      var trustAfter = adjustClanTrust(clanId, spec.trustDelta, s, 'ANBU negotiation concession (' + kind + ')');
      r.concessions.push({
        year: yr(),
        clan: clanId,
        clanName: neg.clanName,
        candidate: cand.name,
        kind: kind,
        costRyo: fundRes.spent,
        standingDelta: spec.standingDelta,
        trustDelta: trustAfter - trustBefore
      });
      neg.status = 'resolved';
      r.pending = null;
      var agentC = completeRecruitment(cand, 'concession_' + kind, {
        trustDelta: trustAfter - trustBefore,
        note: neg.head.name + ' accepted ' + spec.label.toLowerCase() + ' for ' + cand.name
      }, s);
      if (typeof log === 'function') {
        log('🤝 ' + neg.head.name + ' accepted your concession (' + spec.label + '). ' + neg.clanName + ' trust: ' + trustBefore + ' → ' + trustAfter + '.', 'good');
      }
      return {
        ok: true,
        outcome: 'concession_' + kind,
        kind: kind,
        costRyo: fundRes.spent,
        fundSource: fundRes.source,
        trustBefore: trustBefore,
        trustAfter: trustAfter,
        trustDelta: trustAfter - trustBefore,
        agent: agentC
      };
    }

    if (action === 'appeal') {
      if (neg.appealTried) {
        return { ok: false, why: 'appeal_already_tried', message: neg.head.name + ' has already rejected your appeal.' };
      }
      var score = num(s.rep, 0) * 0.5 + num(s.villageStanding, 50) * 0.55 + trustBefore * 0.65 + (gate.isKage ? 10 : 4);
      var succeeded = opts.forceSuccess ? true : (opts.forceFail ? false : score >= 92);
      neg.appealTried = true;

      if (succeeded) {
        var trustWin = adjustClanTrust(clanId, 5, s, 'Honored appeal to clan loyalty');
        neg.status = 'resolved';
        r.pending = null;
        var agentA = completeRecruitment(cand, 'appeal_success', {
          trustDelta: trustWin - trustBefore,
          note: neg.head.name + ' yielded to your appeal to clan loyalty and reputation'
        }, s);
        if (typeof log === 'function') {
          log('📜 ' + neg.head.name + ' honored your appeal to ' + neg.clanName + ' loyalty and released ' + cand.name + ' to ANBU. Trust: ' + trustBefore + ' → ' + trustWin + '.', 'good');
        }
        return {
          ok: true,
          outcome: 'appeal_success',
          score: Math.round(score),
          trustBefore: trustBefore,
          trustAfter: trustWin,
          trustDelta: trustWin - trustBefore,
          agent: agentA
        };
      }

      var trustFail = adjustClanTrust(clanId, -4, s, 'Rejected ANBU loyalty appeal');
      if (opts.keepOpen) {
        if (typeof log === 'function') {
          log('⚖️ ' + neg.head.name + ' rejected your appeal for ' + cand.name + '. ' + neg.clanName + ' trust: ' + trustBefore + ' → ' + trustFail + '. Negotiation remains open.', 'bad');
        }
        try { if (typeof save === 'function') save(); } catch (e) {}
        return {
          ok: true,
          outcome: 'appeal_failed',
          keptOpen: true,
          score: Math.round(score),
          trustBefore: trustBefore,
          trustAfter: trustFail,
          trustDelta: trustFail - trustBefore,
          agent: null,
          negotiation: neg
        };
      }

      neg.status = 'failed';
      r.pending = null;
      r.cooldowns[cand.id] = yr() + 2;
      r.history.push({
        year: yr(),
        candidateId: cand.id,
        name: cand.name,
        clan: clanId,
        outcome: 'appeal_failed',
        method: 'appeal',
        trustDelta: trustFail - trustBefore,
        note: neg.head.name + ' held firm and kept ' + cand.name + ' with the clan'
      });
      if (typeof log === 'function') {
        log('⚖️ ' + neg.head.name + ' rejected your appeal. ' + cand.name + ' remains with the ' + neg.clanName + ' clan. Trust: ' + trustBefore + ' → ' + trustFail + '.', 'bad');
      }
      try { if (typeof save === 'function') save(); } catch (e) {}
      return {
        ok: true,
        outcome: 'appeal_failed',
        keptOpen: false,
        score: Math.round(score),
        trustBefore: trustBefore,
        trustAfter: trustFail,
        trustDelta: trustFail - trustBefore,
        agent: null
      };
    }

    if (action === 'backdown') {
      var trustBack = adjustClanTrust(clanId, 4, s, 'Respected clan refusal over ANBU draft');
      neg.status = 'backed_down';
      r.pending = null;
      r.cooldowns[cand.id] = yr() + 2;
      r.history.push({
        year: yr(),
        candidateId: cand.id,
        name: cand.name,
        clan: clanId,
        outcome: 'backed_down',
        method: 'backdown',
        trustDelta: trustBack - trustBefore,
        note: 'Backed down cleanly; ' + cand.name + ' remained with the ' + neg.clanName + ' clan'
      });
      if (typeof log === 'function') {
        log('🕊️ You withdrew the ANBU draft for ' + cand.name + ', respecting ' + neg.head.name + '’s authority. ' + neg.clanName + ' trust: ' + trustBefore + ' → ' + trustBack + '.', 'info');
      }
      try { if (typeof save === 'function') save(); } catch (e) {}
      return {
        ok: true,
        outcome: 'backed_down',
        trustBefore: trustBefore,
        trustAfter: trustBack,
        trustDelta: trustBack - trustBefore,
        cooldownUntil: r.cooldowns[cand.id],
        agent: null
      };
    }

    if (action === 'force') {
      if (!gate.isKage) {
        return {
          ok: false,
          why: 'kage_only',
          message: 'Only the Kage may force a noble clan draft by decree.'
        };
      }
      var trustForce = adjustClanTrust(clanId, -25, s, 'Forced ANBU draft by Kage decree');
      s.villageStanding = cl(num(s.villageStanding, 50) - 5, 0, 100);
      neg.status = 'forced';
      r.pending = null;
      var agentF = completeRecruitment(cand, 'forced_draft', {
        trustDelta: trustForce - trustBefore,
        note: 'Drafted by Kage decree over ' + neg.head.name + '’s objection'
      }, s);
      if (typeof log === 'function') {
        log('⚔️ By Kage decree, you forced the ANBU draft of ' + cand.name + ' over ' + neg.head.name + '’s protest. ' + neg.clanName + ' trust: ' + trustBefore + ' → ' + trustForce + ' (standing −5).', 'bad');
      }
      return {
        ok: true,
        outcome: 'forced_draft',
        trustBefore: trustBefore,
        trustAfter: trustForce,
        trustDelta: trustForce - trustBefore,
        standingDelta: -5,
        agent: agentF
      };
    }

    return { ok: false, why: 'invalid_action', message: 'Unknown negotiation action: ' + action };
  }

  function buildConcessionModal(neg, s) {
    var t = getTreasury(s);
    var choices = [
      {
        text: '💰 ' + CONCESSIONS.stipend.label + ' (' + CONCESSIONS.stipend.summary + ')',
        fn: function () {
          var res = resolveNegotiation(neg.id, 'concession', { kind: 'stipend' });
          if (!res.ok && typeof toast === 'function') toast(res.message || 'Could not offer stipend.');
          refreshUI();
        }
      },
      {
        text: '🏅 ' + CONCESSIONS.prestige.label + ' (' + CONCESSIONS.prestige.summary + ')',
        fn: function () {
          resolveNegotiation(neg.id, 'concession', { kind: 'prestige' });
          refreshUI();
        }
      },
      {
        text: '🏛️ ' + CONCESSIONS.council.label + ' (' + CONCESSIONS.council.summary + ')',
        fn: function () {
          resolveNegotiation(neg.id, 'concession', { kind: 'council' });
          refreshUI();
        }
      },
      {
        text: '← Back to negotiation',
        fn: function () {
          if (typeof queueModal === 'function') queueModal(buildNegotiationModal(neg, s));
        }
      }
    ];
    return {
      title: 'Offer Concessions to ' + neg.clanName,
      tag: 'Clan Negotiation · Funds: ' + t.amount + ' ryō',
      text: 'Choose what terms to offer ' + neg.head.name + ' (' + neg.head.title + ') in exchange for ' + neg.candidate.name + '’s induction into ANBU.',
      choices: choices
    };
  }

  function buildNegotiationModal(neg, s) {
    s = s || S;
    var gate = canRecruit(s);
    var trust = getClanTrust(neg.clanId, s);
    var choices = [
      {
        text: '🤝 Offer concessions (stipends, prestige, or council influence)',
        fn: function () {
          if (typeof queueModal === 'function') queueModal(buildConcessionModal(neg, s));
        }
      }
    ];
    if (!neg.appealTried) {
      choices.push({
        text: '📜 Appeal to ' + neg.clanName + ' loyalty & your reputation',
        fn: function () {
          var res = resolveNegotiation(neg.id, 'appeal', { keepOpen: true });
          if (res.ok && res.outcome === 'appeal_failed' && typeof queueModal === 'function') {
            queueModal(buildNegotiationModal(neg, s));
          }
          refreshUI();
        }
      });
    }
    choices.push({
      text: '🕊️ Back down cleanly (+4 clan trust; ' + neg.candidate.name + ' stays with clan)',
      fn: function () {
        resolveNegotiation(neg.id, 'backdown');
        refreshUI();
      }
    });
    if (gate.isKage) {
      choices.push({
        text: '⚔️ Force the draft by Kage decree (−25 clan trust, −5 standing)',
        fn: function () {
          resolveNegotiation(neg.id, 'force');
          refreshUI();
        }
      });
    }
    return {
      title: '🏛️ Clan Negotiation: ' + neg.clanName,
      tag: 'ANBU Recruitment · ' + neg.head.title,
      text: neg.reason + '\n\nCurrent ' + neg.clanName + ' trust: ' + trust + '/100.' + (neg.appealTried ? ' (Your appeal to loyalty was rejected.)' : ''),
      choices: choices
    };
  }

  // The live corps owns rank, deployment and availability. Store only duty by identity.
  var duties = {
    blackops: { label: 'Black-ops', types: ['assassin', 'infil', 'sabotage'], odds: -0.03, loyalty: -1 },
    guard: { label: 'Kage guard', types: ['guard'], odds: 0.05, loyalty: 1 },
    hunter: { label: 'Hunter-nin', types: ['hunt'], odds: 0.02, loyalty: 0 }
  };
  function agentKey(g) { return String(g.cid || g.pid || g.id); }
  function dutyOf(s, g) {
    var a = s && s.vlead && s.vlead.anbu;
    return a && a.duty && duties[a.duty[agentKey(g)]];
  }
  function agents(s) {
    var a = s.anbuCmd || {};
    return (a.corps || a.roster || []).filter(function(g) {
      return g && !g.me && (!g.v || g.v === s.village) && (g.status === 'active' || g.status === 'injured');
    });
  }
  function promotable(g) {
    return !g.promoted && g.rank !== 'Team Leader' && g.rank !== 'Captain' && g.rank !== 'Commander' && g.wins >= 3;
  }
  function dutyHTML(s) {
    var list = agents(s);
    if (!list.length) return '';
    var h = '<details class="card"><summary>Corps duties &amp; promotions (' + list.length + ')</summary>' +
      '<div class="muted">Black-ops −3% success, −1 loyalty per report. Guard +5%, +1 loyalty. Hunters +2%. Three wins qualify an agent to lead a team.</div>';
    list.forEach(function(g) {
      var d = dutyOf(s, g);
      function button(act, label) {
        return '<button type="button" class="chip" data-vlead-act="duty:' + act + '" data-vlead-arg="' + safeEsc(agentKey(g)) + '">' + label + '</button>';
      }
      h += '<details><summary>' + safeEsc(g.name) + ' · ' + safeEsc(g.rank || 'Agent') + ' · ' + (d ? d.label : 'Reserve') + '</summary>';
      if (g.task || g.status !== 'active') h += safeEsc(g.task ? g.task.t : 'Recovering');
      else {
        Object.keys(duties).forEach(function(k) { if (d !== duties[k]) h += button(k, duties[k].label); });
        if (d) h += button('brief', 'Brief on duty') + button('reserve', 'Stand down');
        if (promotable(g)) h += button('promote', 'Promote to team leader');
      }
      h += '</details>';
    });
    return h + '</details>';
  }
  function dutyAction(s, key, act) {
    if (!canRecruit(s).ok) return { ok:false, why:'authority' };
    var g = agents(s).find(function(x) { return agentKey(x) === key; });
    if (!g || g.task || g.status !== 'active') return { ok:false, why:'unavailable' };
    var a = s.vlead.anbu || (s.vlead.anbu = {});
    if (!a.duty) a.duty = {};
    if (act === 'promote' && promotable(g)) {
      g.promoted = 1;
      g.rank = 'Team Leader';
      var flags = s.anbuCmd.flags;
      if (flags && flags.promo && flags.promo.id === g.id) flags.promo = null;
    } else if (act === 'reserve') delete a.duty[key];
    else if (Object.prototype.hasOwnProperty.call(duties, act)) a.duty[key] = act;
    else if (act === 'brief' && dutyOf(s,g) && s === S && typeof a3BriefModal === 'function') {
      var pool = A2_LIST.filter(function(m) { return dutyOf(s,g).types.indexOf(m.ty) >= 0; });
      if (!pool.length) return { ok:false, why:'no_mission' };
      queueModal(a3BriefModal(g.id, pickA(pool)));
      return { ok:true };
    } else return { ok:false, why:'invalid' };
    if (s === S && !HEADLESS) {
      if (typeof save === 'function') save();
      refreshUI();
    }
    return { ok:true };
  }

  if (typeof a3WinP === 'function') {
    var originalOdds = a3WinP;
    a3WinP = function(g, rk) {
      var odds = originalOdds(g, rk), d = dutyOf(S, g);
      return d ? Math.max(0.08, Math.min(0.95, odds + d.odds + (g.promoted ? 0.03 : 0))) : odds;
    };
    var originalReport = a3Report;
    a3Report = function(g, force) {
      var d = dutyOf(S, g), result = originalReport(g, force);
      if (d && d.loyalty && (g.status === 'active' || g.status === 'injured')) {
        g.loyalty = Math.max(0, Math.min(100, g.loyalty + d.loyalty));
      }
      return result;
    };
  }
  if (typeof a4Churn === 'function') {
    var originalChurn = a4Churn;
    a4Churn = function() {
      var result = originalChurn.apply(this, arguments);
      if (S && S.anbuCmd) agents(S).forEach(function(g) {
        if (g.promoted && (g.rank === 'Agent' || g.rank === 'Squad member')) g.rank = 'Team Leader';
      });
      return result;
    };
  }

  function renderHTML(s, opts) {
    s = s || S;
    opts = opts || {};
    var gate = canRecruit(s);
    if (!gate.ok) {
      if (opts.hideIfLocked) return '';
      return '<div class="card"><b>🎭 ANBU Recruitment</b><div class="muted">' + safeEsc(gate.reason) + '</div></div>';
    }
    var r = ensure(s);
    var t = getTreasury(s);
    var cands = listCandidates(s);
    var roleLabel = gate.isKage ? 'Kage' : 'ANBU Commander';
    var h = '<div class="vlead-recruit" id="vlead-recruit-hub">';
    h += '<h3>🎭 ANBU Recruitment &amp; Clan Negotiations</h3>';
    h += '<div class="card"><div class="stat"><span>Authority</span><b>' + safeEsc(roleLabel) + ' · ' + safeEsc(villageLabel(s.village)) + '</b></div>';
    h += '<div class="stat"><span>Inducted recruits</span><b>' + r.roster.length + ' (readiness +' + r.readiness + ')</b></div>';
    h += '<div class="stat"><span>Available funds</span><b>' + Math.round(t.amount) + ' ryō</b></div></div>';

    h += dutyHTML(s);
    if (r.pending && r.pending.status === 'pending') {
      var neg = r.pending;
      h += '<div class="card"><b>🏛️ Pending Clan Negotiation — ' + safeEsc(neg.clanName) + '</b>';
      h += '<div class="muted">' + safeEsc(neg.reason) + ' Trust: ' + getClanTrust(neg.clanId, s) + '/100.</div>';
      h += '<button type="button" class="btn" data-vlead-act="open_neg" data-vlead-arg="' + safeEsc(neg.id) + '">🏛️ Resume Clan Negotiation</button></div>';
    }

    if (cands.length) {
      cands.forEach(function (c) {
        var tags = safeEsc(c.rankLabel) + ' · Age ' + c.age + ' · Lv ' + c.lv + ' · ' + safeEsc(c.clanName);
        if (c.noble && c.prodigy) tags += ' · Noble Prodigy';
        var sub = c.noble && c.prodigy
          ? 'Clan trust ' + c.clanTrust + '/100 · Refusal risk ' + c.refusalRisk + '%'
          : 'Direct village induction · Talent ' + c.talent;
        h += '<div class="card"><b>' + safeEsc(c.name) + '</b><div class="muted">' + tags + '</div>';
        h += '<div class="muted">' + safeEsc(sub) + '</div>';
        if (c.onCooldown) {
          h += '<div class="muted">Declined recently — available again in year ' + c.cooldownUntil + '.</div>';
        } else {
          h += '<button type="button" class="btn" data-vlead-act="recruit" data-vlead-arg="' + safeEsc(c.id) + '"' + (r.pending ? ' disabled' : '') + '>🎭 Recruit into ANBU</button>';
        }
        h += '</div>';
      });
    } else {
      h += '<div class="card"><div class="muted">No eligible village shinobi candidates available this year.</div></div>';
    }

    var nobles = villageNobleClans(s.village).slice(0, 6);
    if (nobles.length) {
      h += '<div class="card"><b>Noble Clan Trust</b>';
      nobles.forEach(function (cid) {
        h += '<div class="stat"><span>' + safeEsc(clanLabel(cid)) + '</span><b>' + getClanTrust(cid, s) + '/100</b></div>';
      });
      h += '</div>';
    }

    h += '</div>';
    return h;
  }

  function refreshUI() {
    try {
      if (typeof p4refresh === 'function') p4refresh();
      if (typeof render === 'function' && !HEADLESS) render();
    } catch (e) {}
  }

  function handleAction(actId, arg, opts) {
    opts = opts || {};
    var s = opts.state || S;
    var r = ensure(s);
    if (actId && actId.indexOf('duty:') === 0) return dutyAction(s, arg, actId.slice(5));
    if (actId === 'recruit') {
      var res = recruit(arg, opts);
      refreshUI();
      return res;
    }
    if (actId === 'open_neg') {
      if (!r || !r.pending || r.pending.status !== 'pending') {
        return { ok: false, why: 'no_pending_negotiation' };
      }
      if (typeof queueModal === 'function') queueModal(buildNegotiationModal(r.pending, s));
      return { ok: true, negotiation: r.pending };
    }
    if (actId && actId.indexOf('concession:') === 0) {
      var kind = actId.slice('concession:'.length);
      var negId = arg || (r && r.pending && r.pending.id);
      var cRes = resolveNegotiation(negId, 'concession', Object.assign({}, opts, { kind: kind }));
      refreshUI();
      return cRes;
    }
    if (actId === 'appeal' || actId === 'backdown' || actId === 'force') {
      var id = arg || (r && r.pending && r.pending.id);
      var nRes = resolveNegotiation(id, actId, opts);
      refreshUI();
      return nRes;
    }
    if (actId === 'refresh') {
      refreshUI();
      return { ok: true };
    }
    return { ok: false, why: 'unknown_action' };
  }

  // Hook into existing Ranks & Politics screen (p4screenHTML) and ANBU panel (anbuPanel)
  if (typeof p4screenHTML === 'function' && !p4screenHTML._vleadRecruit) {
    var _origP4Screen = p4screenHTML;
    p4screenHTML = function () {
      var h = _origP4Screen.apply(this, arguments);
      try {
        // Unified Leadership hub renders this panel from its ANBU tab via VLEAD.registerSection.
        if (typeof h === 'string' && h.indexOf('data-vlead-hub') >= 0) return h;
        if (canRecruit(S).ok) {
          var block = renderHTML(S, { hideIfLocked: true });
          if (block) {
            var idx = h.lastIndexOf('</div></div>');
            if (idx >= 0) h = h.slice(0, idx) + block + h.slice(idx);
            else h += block;
          }
        }
      } catch (e) {}
      return h;
    };
    p4screenHTML._vleadRecruit = 1;
    if (window.P4) P4.screenHTML = p4screenHTML;
  }

  if (typeof window !== 'undefined' && window.VLEAD && typeof window.VLEAD.registerSection === 'function') {
    window.VLEAD.registerSection('anbu', 'recruit', {
      order: 20,
      visible: function (st) { try { return !!canRecruit(st || S).ok; } catch (e) { return false; } },
      render: function (st) { try { return renderHTML(st || S, { hideIfLocked: true }) || ''; } catch (e) { return ''; } }
    });
  }

  if (typeof anbuPanel === 'function' && !anbuPanel._vleadRecruit) {
    var _origAnbuPanel = anbuPanel;
    anbuPanel = function () {
      var h = _origAnbuPanel.apply(this, arguments);
      try {
        if (h && canRecruit(S).ok) {
          var r = ensure(S);
          var note = r.pending ? 'Pending clan negotiation' : (r.roster.length + ' inducted');
          h = h.replace(/<\/section>$/, '<button type="button" class="btn" data-p4="open">🎭 ANBU Recruitment · ' + safeEsc(note) + '</button></section>');
        }
      } catch (e) {}
      return h;
    };
    anbuPanel._vleadRecruit = 1;
    window.anbuPanel = anbuPanel;
  }

  if (!HEADLESS && typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-vlead-act]') : null;
      if (!t || !S) return;
      var a = t.getAttribute('data-vlead-act');
      var arg = t.getAttribute('data-vlead-arg');
      handleAction(a, arg);
    });
  }

  return {
    NOBLE_CLANS: NOBLE_CLANS,
    CONCESSIONS: CONCESSIONS,
    ensure: ensure,
    canRecruit: canRecruit,
    isNobleClan: isNobleClan,
    getClanTrust: getClanTrust,
    setClanTrust: setClanTrust,
    adjustClanTrust: adjustClanTrust,
    getClanHead: getClanHead,
    listCandidates: listCandidates,
    recruit: recruit,
    resolveNegotiation: resolveNegotiation,
    buildNegotiationModal: buildNegotiationModal,
    renderHTML: renderHTML,
    handleAction: handleAction
  };
})();

window.VLEAD_RECRUIT = VLEAD_RECRUIT;
if (window.ShinobiLife) window.ShinobiLife.vleadRecruit = VLEAD_RECRUIT;
