/* ---------- squad.js (v0.5.114): Squad / Unit System — Team Missions & Clutch Team Battles ----------
   Inlined at the end of game.js (SQUAD placeholder).
   - Active unit resolver (SQUAD.getUnit): Genin 3-man cell, Chūnin/Jōnin strike squad, and ANBU cell (filters dead/killed).
   - Teammate real combat power + dōjutsu / giftedEye bonus (supports giftedEye, eyeKG, dojutsu, eyes, S.npcGiftedEyes, S.giftedEyes).
   - Real Team Missions (B / A / S-rank squad operations) with Squad Matchup modal and real living canon shinobi enemies via pickCanon.
   - Unified Squad Battle Engine + THE CLUTCH CARRY RULE (used by BOTH Team Missions AND War team battles via tmBattle):
     if your teammates lose while YOU win your duel, you NEVER auto-lose — you choose to solo the remaining enemies back-to-back
     (carrying over your HP & chakra) to clutch-carry the battle, or grab your wounded teammates and retreat safely!
   State: S.sq = { y, used, carries, wins, retreats, anbuCell, strike }. window.SQUAD = API. */
var SQ_MAX_YEAR = 2;
var SQ_EYE_BONUS = {
  kg_rinnegan: 55,
  kg_tenseigan: 55,
  kg_eternal_mangekyo_sharingan: 52,
  kg_mangekyo_sharingan: 40,
  kg_sharingan: 24,
  kg_byakugan: 20,
  kg_ketsuryugan: 22
};
var SQ_EYE_NAMES = {
  kg_rinnegan: 'Rinnegan',
  kg_tenseigan: 'Tenseigan',
  kg_eternal_mangekyo_sharingan: 'Eternal Mangekyō',
  kg_mangekyo_sharingan: 'Mangekyō Sharingan',
  kg_sharingan: 'Sharingan',
  kg_byakugan: 'Byakugan',
  kg_ketsuryugan: 'Ketsuryūgan'
};
var SQ_CLAN_FALLBACK = {
  village_konoha: ['Nara', 'Akimichi', 'Yamanaka', 'Aburame', 'Inuzuka', 'Hyūga', 'Sarutobi', 'Senju'],
  village_suna: ['Kazekage Guard', 'Puppet Brigade', 'Sabaku', 'Sand Seal Corps'],
  village_kiri: ['Hōzuki', 'Yuki', 'Kaguya', 'Terumī', 'Mist Hunter-Nin'],
  village_iwa: ['Kamizuru', 'Explosion Corps', 'Stone Vanguard', 'Earth Striker'],
  village_kumo: ['Yotsuki', 'Chinoike', 'Cloud Lightning Corps', 'Kumo Striker'],
  village_ame: ['Rain Guard', 'Salamander Corps', 'Ame Striker'],
  village_oto: ['Sound Guard', 'Otogakure Striker', 'Curse-Mark Unit'],
  village_taki: ['Waterfall Guard', 'Taki Striker'],
  village_kusa: ['Grass Guard', 'Kusa Striker'],
  village_uzushio: ['Uzumaki Seal Corps', 'Whirlpool Guard']
};
var SQ_MISSIONS = [
  {
    id: 'border_clash', rank: 'B', minR: 2, minLv: 10,
    title: 'Border Clash', icon: '⚔️',
    desc: 'Intercept a rival village squad crossing the frontier and drive them back.',
    ryo: [2600, 5200], xp: 140
  },
  {
    id: 'vip_escort', rank: 'B', minR: 2, minLv: 12,
    title: 'VIP Escort', icon: '🛡️',
    desc: 'Guard a high-value envoy through ambush territory against an enemy intercept unit.',
    ryo: [3000, 5800], xp: 155
  },
  {
    id: 'infiltration', rank: 'A', minR: 3, minLv: 22,
    title: 'Deep Infiltration', icon: '🌙',
    desc: 'Slip behind enemy lines as a unit and neutralize the garrison strike squad.',
    ryo: [6500, 11500], xp: 240
  },
  {
    id: 'ambush', rank: 'A', minR: 3, minLv: 26,
    title: 'Tactical Ambush', icon: '🎯',
    desc: 'Spring a coordinated unit ambush on an elite rival patrol.',
    ryo: [7500, 13000], xp: 265
  },
  {
    id: 's_elimination', rank: 'S', minR: 4, minLv: 42,
    title: 'S-Rank Elimination', icon: '🔥',
    desc: 'Deploy as an elite unit to eliminate a high-priority rival strike cell.',
    ryo: [15000, 26000], xp: 420
  }
];

function sqS() {
  if (!S) return null;
  var q = S.sq;
  if (!q || typeof q !== 'object' || Array.isArray(q)) q = S.sq = {};
  var y = curYear();
  if (q.y !== y) { q.y = y; q.used = 0; }
  q.used = Math.max(0, Number(q.used) || 0);
  q.carries = Math.max(0, Number(q.carries) || 0);
  q.wins = Math.max(0, Number(q.wins) || 0);
  q.retreats = Math.max(0, Number(q.retreats) || 0);
  if (!Array.isArray(q.anbuCell)) q.anbuCell = [];
  q.anbuCell = q.anbuCell.filter(function(a) { return typeof a === 'string'; }); // ids of real ANBU members; old saves kept invented callsigns here
  if (!Array.isArray(q.strike)) q.strike = [];
  return q;
}

function sqCanonAlive(cid) {
  if (!cid) return true;
  var y = curYear();
  if (typeof canonAlive === 'function' && !canonAlive(cid, y)) return false;
  if (S && S.killed && S.killed[cid] != null && S.killed[cid] <= y) return false;
  if (S && S.passed && S.passed[cid] != null && S.passed[cid] <= y) return false;
  return true;
}

/* Fit for duty this year? One answer for everybody: the shared world memory (npcsim.js + world-ledger.js). */
function sqFree(id) {
  if (!id || !window.NPCSIM) return true;
  return NPCSIM.who(id) ? NPCSIM.can(id).ok : WLEDGER.actorStatus(id).available;
}

function sqIsAlive(p) {
  if (!p) return false;
  if (p.dead || p.alive === false || p.retired) return false;
  var cid = p.cid || (p.canon ? p.id : null);
  if (cid && !sqCanonAlive(cid)) return false;
  return sqFree(cid || p.id);
}

/* people who must not turn up on either side of a fight: captives, the missing, the injured, and those who walked out on their village */
function sqBusy(own) {
  var L = window.WLEDGER && WLEDGER.away ? WLEDGER.away() : [];
  if (own) D.chars.forEach(function(c) { if (c.village === own && L.indexOf(c.id) < 0 && ((typeof hxAway === 'function' && hxAway(c.id)) || !sqFree(c.id))) L.push(c.id); });
  return L;
}

function sqNormalizeEye(raw, gifted) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    var best = null;
    for (var i = 0; i < raw.length; i++) {
      var cur = sqNormalizeEye(raw[i], gifted);
      if (cur && (!best || cur.bonus > best.bonus)) best = cur;
    }
    return best;
  }
  var kg = null, name = null, isGifted = !!gifted;
  if (typeof raw === 'string') {
    kg = raw;
  } else if (typeof raw === 'object') {
    kg = raw.kg || raw.eyeKG || raw.id || raw.type || raw.dojutsu || null;
    name = raw.name || raw.label || null;
    if (raw.gifted) isGifted = true;
    if (raw.ems) kg = 'kg_eternal_mangekyo_sharingan';
    else if (raw.ms && (!kg || kg === 'kg_sharingan')) kg = 'kg_mangekyo_sharingan';
  }
  if (!kg && !name) return null;
  var low = String(kg || name).toLowerCase();
  if (!SQ_EYE_BONUS[kg]) {
    if (/eternal.*mangeky|ems/.test(low)) kg = 'kg_eternal_mangekyo_sharingan';
    else if (/mangeky|ms/.test(low)) kg = 'kg_mangekyo_sharingan';
    else if (/rinnegan/.test(low)) kg = 'kg_rinnegan';
    else if (/tenseigan/.test(low)) kg = 'kg_tenseigan';
    else if (/sharingan/.test(low)) kg = 'kg_sharingan';
    else if (/byakugan/.test(low)) kg = 'kg_byakugan';
    else if (/ketsury/.test(low)) kg = 'kg_ketsuryugan';
  }
  var bonus = SQ_EYE_BONUS[kg] || 22;
  var disp = name || SQ_EYE_NAMES[kg] || (D && D.kgs && D.kgs[kg] && D.kgs[kg].name) || String(kg);
  return { kg: kg || disp, name: disp, bonus: bonus, gifted: isGifted };
}


/* Part 1 integration (Cum, v0.5.115): real jarred-eye gifts via window.NPC_CARD.eyeBonus / window.getAllyProfile */
function sqCumKey(p) {
  var NC = window.NPC_CARD;
  if (!NC || !p) return null;
  var kind = p.cid ? 'c' : p.sensei ? 's' : p.mate ? 'm' : null;
  var id = p.cid || p.id;
  try { if (kind && typeof NC.keyOf === 'function') return NC.keyOf(kind, id); } catch (e) {}
  return p.cid ? 'c:' + p.cid : (p.mate ? 'm:' + p.id : p.sensei ? 's:' + p.id : null);
}
function sqCumEye(p) {
  var NC = window.NPC_CARD;
  if (!NC || typeof NC.eyeBonus !== 'function' || !p || !S || !S.giftedEyes) return null;
  var key = sqCumKey(p), b = null, rec = null;
  try { if (key) b = NC.eyeBonus(key); } catch (e) {}
  if ((!b || !b.power) && p.raw) { try { b = NC.eyeBonus(p.raw); } catch (e) {} }
  if (!b || !(b.power > 0)) return null;
  rec = (key && S.giftedEyes[key]) || null;
  var name = rec && (rec.label || (SQ_EYE_NAMES[rec.kg] || rec.type));
  if (!name && typeof window.getAllyProfile === 'function') {
    try { var pr = key ? window.getAllyProfile(key) : null; if (pr && pr.giftedEyes && pr.giftedEyes.length) { var g0 = pr.giftedEyes[0]; name = typeof g0 === 'string' ? g0 : (g0.label || g0.name || g0.kg); } } catch (e) {}
  }
  return { kg: (rec && rec.kg) || 'gifted', name: name || 'Gifted Dōjutsu', bonus: Math.round(b.power), gifted: true, cum: true, key: key };
}

function sqGetEye(p) {
  if (!p || !S) return null;
  var cumEye = sqCumEye(p);
  if (cumEye) return cumEye;
  var id = p.cid || p.id;
  var sources = [p];
  if (p.raw && p.raw !== p) sources.push(p.raw);
  if (id && S.npc && S.npc[id]) sources.push(S.npc[id]);
  if (S.team) {
    if (S.team.sensei && (S.team.sensei.id === id || S.team.sensei.id === p.id)) sources.push(S.team.sensei);
    if (Array.isArray(S.team.mates)) {
      for (var i = 0; i < S.team.mates.length; i++) {
        if (S.team.mates[i].id === id || S.team.mates[i].id === p.id) sources.push(S.team.mates[i]);
      }
    }
  }
  if (Array.isArray(S.family)) {
    for (var j = 0; j < S.family.length; j++) {
      if (S.family[j].id === p.id || (id && (S.family[j].cid === id || S.family[j].charId === id))) sources.push(S.family[j]);
    }
  }
  var best = null;
  function consider(val, gifted) {
    var e = sqNormalizeEye(val, gifted);
    if (e && (!best || e.bonus > best.bonus)) best = e;
  }
  // Check gifted eye maps on S first (Cum Part 1 compatibility)
  var mapKeys = ['npcGiftedEyes', 'giftedEyes', 'eyeGifts'];
  for (var m = 0; m < mapKeys.length; m++) {
    var mp = S[mapKeys[m]];
    if (mp && typeof mp === 'object') {
      if (id && mp[id]) consider(mp[id], true);
      if (p.id && p.id !== id && mp[p.id]) consider(mp[p.id], true);
    }
  }
  // Check direct fields on member / NPC / teammate objects
  var fieldKeys = ['giftedEye', 'eyeKG', 'giftedDojutsu', 'implantedEye', 'dojutsu', 'eye', 'eyes'];
  for (var s = 0; s < sources.length; s++) {
    var obj = sources[s];
    if (!obj || typeof obj !== 'object') continue;
    for (var f = 0; f < fieldKeys.length; f++) {
      var fk = fieldKeys[f];
      if (obj[fk]) consider(obj[fk], fk === 'giftedEye' || fk === 'eyeKG' || fk === 'giftedDojutsu' || fk === 'implantedEye');
    }
  }
  // Natural canon dōjutsu on CHAR[cid]
  if (p.cid && CHAR && CHAR[p.cid] && Array.isArray(CHAR[p.cid].kg)) {
    CHAR[p.cid].kg.forEach(function(k) {
      if (SQ_EYE_BONUS[k]) consider(k, false);
    });
  }
  return best;
}

function sqMemberBond(p) {
  if (!p || !S) return 25;
  if (p.cid && S.npc && S.npc[p.cid] && typeof S.npc[p.cid].rel === 'number') return clamp(S.npc[p.cid].rel, 0, 100);
  if (S.team && S.team.bonds && p.id && typeof S.team.bonds[p.id] === 'number') return clamp(S.team.bonds[p.id], 0, 100);
  if (p.anbu && window.WLEDGER) return clamp(35 + WLEDGER.relation(p.id).friendship, 0, 100); // you do not know the face, but you trust the mask
  if (typeof p.bond === 'number') return clamp(p.bond, 0, 100);
  if (typeof p.rel === 'number') return clamp(p.rel, 0, 100);
  return 30;
}

/* Shared danger goes into the same relationship everything else reads: friendship, trust, and now and then a memory. */
function sqAddBond(member, delta, memory) {
  if (!member || !S || !delta) return;
  var id = member.cid || member.id, fam = member.raw && !member.mate && !member.sensei && !member.anbu && typeof member.raw.rel === 'number' ? member.raw : null;
  if (fam) fam.rel = clamp(fam.rel + delta, -100, 100);
  if (!window.WLEDGER || !id || (!member.cid && !member.mate && !member.sensei && !member.anbu)) return;
  if (member.cid) { var n = npc(member.cid); n.met = 1; if (!n.mt) n.mt = { how: 'Served in the same squad', y: curYear() }; }
  WLEDGER.relate(id, { friendship: delta, trust: Math.max(1, Math.round(Math.abs(delta) / 3)) * (delta > 0 ? 1 : -1) }, memory);
}

function sqMemberPL(m) {
  if (!m) return 20;
  var bond = sqMemberBond(m);
  var base = 25;
  if (m.cid && CHAR && CHAR[m.cid]) {
    base = typeof tmPL === 'function' ? tmPL({ cid: m.cid }) : 60;
    base = Math.round(base * (1 + bond / 400));
  } else {
    var rk = m.rank || (m.sensei ? 'jonin' : (S && S.rank === 'kage' ? 'jonin' : (S ? S.rank : 'chunin')));
    var rBase = (typeof TM_RANK !== 'undefined' && TM_RANK[rk]) || 45;
    var sim = NPCSIM.get(m.id);
    var lvScale = 0.68 + Math.min(44, sim ? sim.lv - Growth.read(m.id).levels : (m.raw && m.raw.lv || 18)) / 110;
    base = Growth.power(m.id, Math.round(rBase * lvScale + bond * 0.2));
  }
  var eye = sqGetEye(m);
  var eyeBonus = eye ? eye.bonus : 0;
  if (eye && eye.cum && m.cid && CHAR && CHAR[m.cid]) base = Math.max(12, base - eyeBonus); // tmPL already adds Cum's gifted bonus
  var total = Math.max(12, Math.round(base + eyeBonus));
  return { basePl: Math.max(12, Math.round(base)), eye: eye, eyeBonus: eyeBonus, pl: total, bond: bond };
}

function sqFormatMember(raw, opts) {
  opts = opts || {};
  var cid = raw.cid || (raw.canon ? raw.id : null);
  var id = raw.id || cid || ('sq_' + String(raw.name || raw.n || 'ally').toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  var name = raw.name || raw.n || (cid && CHAR[cid] ? CHAR[cid].name : 'Comrade');
  var m = {
    id: id,
    cid: cid || null,
    n: name,
    name: name,
    canon: !!(cid && CHAR && CHAR[cid]),
    sensei: !!opts.sensei,
    mate: !!opts.mate,
    anbu: !!opts.anbu,
    role: opts.role || (opts.sensei ? 'Sensei' : opts.anbu ? 'ANBU Cellmate' : opts.mate ? 'Teammate' : 'Squadmate'),
    rank: raw.rank || opts.rank || (opts.sensei ? 'jonin' : (S && S.rank === 'kage' ? 'jonin' : (S ? S.rank : 'chunin'))),
    raw: raw
  };
  var stat = sqMemberPL(m);
  m.basePl = stat.basePl;
  m.eye = stat.eye;
  m.eyeName = stat.eye ? stat.eye.name : null;
  m.eyeBonus = stat.eyeBonus;
  m.giftedEye = !!(stat.eye && stat.eye.gifted);
  m.pl = stat.pl;
  m.bond = stat.bond;
  return m;
}

function sqVillageClanName(v, idx) {
  var list = SQ_CLAN_FALLBACK[v] || ['Hidden Guard', 'Elite Striker', 'Vanguard'];
  return list[(idx || 0) % list.length];
}

function sqGetUnit() {
  if (!S || !S.alive || !S.village || S.village === 'village_none') return null;
  if (typeof RANK_IDX !== 'undefined' && (RANK_IDX[S.rank] || 0) < 2) return null;
  var q = sqS();
  var members = [], seenId = {}, seenName = {};
  if (S.canonId) seenId[S.canonId] = 1;
  seenName[S.name] = 1;

  function addMember(raw, opts) {
    if (!raw || members.length >= 3) return false;
    if (!sqIsAlive(raw)) return false;
    var m = sqFormatMember(raw, opts);
    if (seenId[m.id] || (m.cid && seenId[m.cid]) || seenName[m.name]) return false;
    seenId[m.id] = 1;
    if (m.cid) seenId[m.cid] = 1;
    seenName[m.name] = 1;
    members.push(m);
    return true;
  }

  var kind = 'strike', label = '⚔️ Strike Squad';

  // 1. ANBU Cell
  if (S.anbu) {
    kind = 'anbu';
    label = '🎭 ANBU Cell' + (S.anbu.codename ? ' · “' + S.anbu.codename + '”' : '');
    if (Array.isArray(S.anbu.squad)) {
      S.anbu.squad.forEach(function(a) { addMember(a, { anbu: true, role: 'ANBU Cellmate', rank: 'anbu' }); });
    }
    if (S.team && Array.isArray(S.team.mates)) {
      S.team.mates.forEach(function(m) { addMember(m, { mate: true, anbu: true, role: 'ANBU Teammate', rank: 'anbu' }); });
    }
    // The rest of the cell comes from the real corps (S.anbuCmd): people with a name, a rank and a life. The same faces return while they are fit for duty.
    if (members.length < 2 && window.ANBU4) {
      var corps = (ANBU4.corps() || []).filter(function(g) { return g && !g.me && !g.task && g.status === 'active'; });
      q.anbuCell = q.anbuCell.filter(function(id) { return corps.some(function(g) { return g.id === id; }); });
      corps.sort(function(a, b) { return b.lv - a.lv || (a.id < b.id ? -1 : 1); }).slice(0, 8).forEach(function(g) { if (q.anbuCell.length < 2) { if (q.anbuCell.indexOf(g.id) < 0) q.anbuCell.push(g.id); } });
      q.anbuCell.forEach(function(id) {
        var g = corps.filter(function(x) { return x.id === id; })[0];
        if (members.length < 2 && g) addMember({ id: g.cid || g.pid || 'anb:' + g.id, cid: g.cid || null, name: g.name + ' “' + g.code + '”', lv: g.lv, canon: g.cid ? 1 : 0 }, { anbu: true, role: 'ANBU ' + (g.rank || 'Agent'), rank: 'anbu' });
      });
    }
    return { kind: kind, label: label, members: members };
  }

  // 2. Genin 3-Man Cell (or Chūnin still deploying with their cell)
  if (S.team && S.team.sensei && (S.rank === 'genin' || S.rank === 'chunin')) {
    kind = 'genin';
    label = S.rank === 'genin' ? '👥 Genin 3-Man Cell' : '👥 Shinobi Squad';
    (S.team.mates || []).forEach(function(m) {
      addMember(m, { mate: true, role: 'Teammate', rank: S.rank });
    });
    if (S.team.sensei && sqIsAlive(S.team.sensei)) {
      addMember(S.team.sensei, { sensei: true, role: 'Sensei', rank: 'jonin' });
    }
    // two of three out hurt or gone: the village lends somebody until they are back
    if (members.length === 1 && window.NPCSIM) {
      var sub = NPCSIM.pool(S.village, { min: 14, max: 24, talent: 0.2 })[0];
      if (sub) addMember({ id: sub.id, name: sub.name, rank: S.rank, bond: 25 }, { role: 'Substitute', rank: S.rank });
    }
    if (members.length > 0) return { kind: kind, label: label, members: members };
  }

  // 3. Chūnin / Jōnin / Kage Strike Squad
  kind = S.rank === 'kage' ? 'kage_guard' : 'strike';
  label = S.rank === 'kage' ? '👑 Kage Guard Squad' : '⚔️ Strike Squad';
  // Living original teammates first (they grew up with you!)
  if (S.team && Array.isArray(S.team.mates)) {
    S.team.mates.forEach(function(m) {
      addMember(m, { mate: true, role: 'Teammate', rank: S.rank === 'kage' ? 'jonin' : S.rank });
    });
  }
  // Met village friends / high-bond canon allies
  if (members.length < 3 && S.npc && CHAR) {
    var allies = Object.keys(S.npc).filter(function(cid) {
      var n = S.npc[cid], c = CHAR[cid];
      if (!c || c.village !== S.village || !sqCanonAlive(cid)) return false;
      if (seenId[cid]) return false;
      return (n.rel || 0) >= 20 || n.st === 'friend' || n.st === 'family';
    }).sort(function(a, b) { return (S.npc[b].rel || 0) - (S.npc[a].rel || 0); });
    allies.forEach(function(cid) {
      addMember({ id: cid, cid: cid, name: CHAR[cid].name, canon: 1 }, { role: S.npc[cid].st === 'friend' ? 'Close Ally' : 'Village Ally' });
    });
  }
  // Living adult family shinobi
  if (members.length < 3 && Array.isArray(S.family)) {
    S.family.forEach(function(f) {
      if (f && f.alive && (f.age || 0) >= 12) {
        addMember({ id: f.id, cid: f.cid || f.charId || null, name: f.name, rank: f.rank || 'chunin', rel: f.rel, raw: f }, { role: f.role || 'Family' });
      }
    });
  }
  // Persistent canon strike-squad comrades from village via pickCanon
  if (members.length < 2) {
    q.strike = q.strike.filter(function(id) { return /^sim:/.test(id) || (CHAR && CHAR[id] && CHAR[id].village === S.village && sqCanonAlive(id)); });
    q.strike.filter(function(id) { return CHAR[id]; }).forEach(function(cid) {
      addMember({ id: cid, cid: cid, name: CHAR[cid].name, canon: 1 }, { role: 'Squadmate' });
    });
    if (members.length < 2 && typeof pickCanon === 'function') {
      var picks2 = pickCanon({ village: S.village, minAge: 14, preferAlive: true, allowKage: false, excludeIds: Object.keys(seenId).concat(sqBusy(S.village)), count: 3 });
      (Array.isArray(picks2) ? picks2 : picks2 ? [picks2] : []).forEach(function(c) {
        if (addMember({ id: c.id, cid: c.id, name: c.name, canon: 1 }, { role: 'Squadmate' })) {
          if (q.strike.indexOf(c.id) < 0) q.strike.push(c.id);
        }
      });
    }
  }
  // No canon shinobi free: somebody from the village register, who will be the same person next year
  if (members.length < 2 && window.NPCSIM) {
    var known = q.strike.filter(function(id) { return /^sim:/.test(id) && sqFree(id); });
    if (known.length < 2) NPCSIM.pool(S.village, { min: 16, max: 42 }).slice(0, 2 - known.length).forEach(function(g) { known.push(g.id); q.strike.push(g.id); });
    known.forEach(function(id) { var g = NPCSIM.get(id); if (g) addMember({ id: g.id, name: g.name, rank: g.rank, bond: 30 }, { anbu: false, role: 'Squadmate' }); });
  }
  // Clan-named fallback ONLY if nobody at all is left in the village
  var fIdx = 0;
  while (members.length < 2 && fIdx < 4) {
    var cn = sqVillageClanName(S.village, fIdx);
    addMember({ id: 'sq_fb_' + S.village + '_' + fIdx, name: cn + ' ' + (RANK_IDX[S.rank] >= 4 ? 'Jōnin' : 'Chūnin'), rank: RANK_IDX[S.rank] >= 4 ? 'jonin' : 'chunin', bond: 30 }, { role: 'Village Comrade' });
    fIdx++;
  }
  return members.length ? { kind: kind, label: label, members: members } : null;
}

function sqPickEnemyVillage(prefer) {
  if (prefer && prefer !== S.village) return prefer;
  var pool = ['village_konoha', 'village_suna', 'village_kiri', 'village_iwa', 'village_kumo', 'village_ame', 'village_oto', 'village_taki', 'village_kusa'].filter(function(v) {
    return v !== S.village && VILLAGES && VILLAGES[v];
  });
  return pickA(pool) || 'village_iwa';
}

function sqBuildEnemySquad(enemyVillage, rank, size, leadOpt) {
  var v = sqPickEnemyVillage(enemyVillage);
  var want = Math.max(2, size || 3);
  var L = [], seenId = {}, seenName = {};
  if (S && S.canonId) seenId[S.canonId] = 1;
  if (S && S.name) seenName[S.name] = 1;
  sqBusy().forEach(function(id) { if (!leadOpt || leadOpt.cid !== id) seenId[id] = 1; });

  function pushEnemy(e) {
    if (!e || L.length >= want) return false;
    if (e.cid && seenId[e.cid]) return false;
    if (seenName[e.n]) return false;
    if (e.cid) seenId[e.cid] = 1;
    seenName[e.n] = 1;
    L.push(e);
    return true;
  }

  if (leadOpt) {
    pushEnemy({
      n: leadOpt.n || leadOpt.name,
      cid: leadOpt.cid || null,
      v: leadOpt.v || v,
      tier: leadOpt.tier || rank || 'B',
      pl: leadOpt.pl || (typeof tmPL === 'function' ? tmPL(leadOpt) : 60),
      canon: !!(leadOpt.cid && CHAR && CHAR[leadOpt.cid]),
      isLead: true
    });
  }

  var tierBounds = rank === 'S' ? { minTier: 'A' } : rank === 'A' ? { minTier: 'B', maxTier: 'S' } : { minTier: 'C', maxTier: 'A' };
  if (typeof pickCanon === 'function') {
    var fromV = pickCanon({
      village: v,
      minTier: tierBounds.minTier,
      maxTier: tierBounds.maxTier,
      minAge: 14,
      preferAlive: true,
      allowKage: rank === 'S',
      excludeIds: Object.keys(seenId),
      count: want + 2
    });
    (Array.isArray(fromV) ? fromV : fromV ? [fromV] : []).forEach(function(c) {
      var ct = (window.CA && CA.tier ? CA.tier(c, curYear()) : null) || c.tier || rank || 'B';
      pushEnemy({ n: c.name, cid: c.id, v: c.village, tier: ct, pl: typeof tmPL === 'function' ? tmPL({ cid: c.id }) : 65, canon: true });
    });
    // Relax tier within enemy village before falling back
    if (L.length < want) {
      var fromVAny = pickCanon({ village: v, minAge: 13, preferAlive: true, allowKage: rank === 'S', excludeIds: Object.keys(seenId), count: want + 2 });
      (Array.isArray(fromVAny) ? fromVAny : fromVAny ? [fromVAny] : []).forEach(function(c) {
        var ct = (window.CA && CA.tier ? CA.tier(c, curYear()) : null) || c.tier || rank || 'B';
        pushEnemy({ n: c.name, cid: c.id, v: c.village, tier: ct, pl: typeof tmPL === 'function' ? tmPL({ cid: c.id }) : 55, canon: true });
      });
    }
    // Other non-own villages' living canon shinobi if enemy village has no more living canon chars
    if (L.length < want) {
      var others = pickCanon({ excludeVillage: S ? S.village : null, minAge: 14, preferAlive: true, allowKage: false, excludeIds: Object.keys(seenId), count: want + 2 });
      (Array.isArray(others) ? others : others ? [others] : []).forEach(function(c) {
        var ct = (window.CA && CA.tier ? CA.tier(c, curYear()) : null) || c.tier || rank || 'B';
        pushEnemy({ n: c.name, cid: c.id, v: c.village, tier: ct, pl: typeof tmPL === 'function' ? tmPL({ cid: c.id }) : 55, canon: true });
      });
    }
  }

  // Named clan-unit fallback ONLY if no living canon shinobi exist
  var _wsSq = !!(window.WS && WS.active());
  var roles = _wsSq ? (rank === 'S' ? ['War Chief', 'Clan Heir', 'Raider'] : rank === 'A' ? ['War Captain', 'Clan Warrior', 'Tracker'] : ['War Captain', 'Clan Warrior', 'Scout']) : (rank === 'S' ? ['Captain', 'Elite Jōnin', 'ANBU'] : rank === 'A' ? ['Squad Captain', 'Jōnin', 'Tracker'] : ['Squad Leader', 'Chūnin', 'Scout']);
  var fb = 0;
  while (L.length < want && fb < 8) {
    var cn = sqVillageClanName(v, fb);
    var rName = roles[fb % roles.length];
    var plBase = (typeof TM_TIER !== 'undefined' && TM_TIER[rank]) || 55;
    pushEnemy({
      n: cn + ' ' + rName,
      cid: null,
      v: v,
      tier: rank || 'B',
      pl: Math.round(plBase * (0.85 + R() * 0.3)),
      canon: false
    });
    fb++;
  }
  if (L.length && !L.some(function(e) { return e.isLead; })) L[0].isLead = true;
  return { village: v, enemies: L };
}

function sqMakeEnemyFighter(foe, rank, scaleCap) {
  var rk = rank || foe.tier || 'B';
  var en = foe.cid && typeof stEnemy === 'function' ? stEnemy(foe.n, foe.cid, rk) : genEnemy(rk, { generic: 1 }); // a nameless foe never borrows a real person's identity
  en.name = foe.n;
  en.tier = rk;
  if (scaleCap && S && en.lv > S.level + scaleCap) en.lv = S.level + scaleCap;
  return en;
}

function sqResolveMatchups(us, them, myRes, myFoe) {
  var our = 0, their = 0, lines = [], wonAllies = [], downedAllies = [], survivingEnemies = [], matchups = [];
  var mine = typeof tmMyPL === 'function' ? tmMyPL() : 50;
  var fp = myFoe ? myFoe.pl : (them[0] ? them[0].pl : 50);

  if (myRes === 'win') {
    our += fp + mine * 0.5;
    lines.push('🥷 You defeated ' + (myFoe ? myFoe.n : 'the enemy leader') + ' (⚡ ' + fp + ')');
  } else if (myRes === 'lose') {
    their += mine + fp * 0.5;
    lines.push('🥷 You fell to ' + (myFoe ? myFoe.n : 'the enemy leader') + ' (⚡ ' + fp + ')');
  } else {
    our += mine * 0.3;
    their += fp * 0.3;
    lines.push('🥷 Your duel with ' + (myFoe ? myFoe.n : 'the enemy leader') + ' ended inconclusively');
  }

  var A = (us || []).slice().sort(function(a, b) { return (b.pl || 0) - (a.pl || 0); });
  var B = (them || []).filter(function(o) { return o !== myFoe; }).sort(function(a, b) { return (b.pl || 0) - (a.pl || 0); });

  for (var i = 0; i < B.length; i++) {
    var b = B[i];
    var a = A[i] || null;
    if (!a) {
      // Uncontested enemy squad member remains standing
      their += b.pl * 0.9;
      survivingEnemies.push(b);
      lines.push('⚠️ ' + (b.canon ? '⭐ ' : '') + b.n + ' (⚡ ' + b.pl + ') had no opponent and is still standing!');
      matchups.push({ ally: null, enemy: b, allyWon: false });
      continue;
    }
    var pa = Math.pow(Math.max(10, a.pl || 20), 1.3);
    var pb = Math.pow(Math.max(10, b.pl || 20), 1.3);
    var aw = R() < pa / (pa + pb);
    var eyeTag = a.eyeName ? ' [' + a.eyeName + ']' : '';
    if (aw) {
      our += b.pl + a.pl * 0.5;
      wonAllies.push(a);
      lines.push('✅ ' + (a.canon ? '⭐ ' : '') + a.n + eyeTag + ' (⚡ ' + a.pl + ') beat ' + (b.canon ? '⭐ ' : '') + b.n + ' (⚡ ' + b.pl + ')');
      matchups.push({ ally: a, enemy: b, allyWon: true });
    } else {
      their += a.pl + b.pl * 0.5;
      downedAllies.push(a);
      survivingEnemies.push(b);
      lines.push('💥 ' + (a.canon ? '⭐ ' : '') + a.n + eyeTag + ' (⚡ ' + a.pl + ') went down against ' + (b.canon ? '⭐ ' : '') + b.n + ' (⚡ ' + b.pl + ')');
      matchups.push({ ally: a, enemy: b, allyWon: false });
    }
  }
  return {
    win: our > their && survivingEnemies.length === 0,
    scoreWin: our > their,
    our: Math.round(our),
    their: Math.round(their),
    lines: lines,
    wonAllies: wonAllies,
    downedAllies: downedAllies,
    survivingEnemies: survivingEnemies,
    matchups: matchups,
    fallen: []
  };
}

function sqChipEye(m) {
  if (!m || !m.eyeName) return '';
  return '<span class="chip sq-eye">' + (m.giftedEye ? '🎁 ' : '👁️ ') + esc(m.eyeName) + ' (+' + (m.eyeBonus || 0) + ')</span>';
}

function sqMatchupHTML(unitLabel, us, them, foe, mission) {
  var myPl = typeof tmMyPL === 'function' ? tmMyPL() : 50;
  var ourTotal = myPl + (us || []).reduce(function(s, m) { return s + (m.pl || 0); }, 0);
  var theirTotal = (them || []).reduce(function(s, m) { return s + (m.pl || 0); }, 0);
  var h = '';
  if (mission) {
    h += '<div class="muted" style="margin-bottom:8px">' + esc(mission.desc) + '</div>';
  }
  h += '<div class="sq-grid">';
  h += '<div class="sq-col"><div class="sq-hdr"><b>' + esc(unitLabel || 'Your Squad') + '</b> <span class="chip pl">⚡ ' + ourTotal + '</span></div>';
  h += '<div class="sq-row sq-me"><span>🥷 <b>' + esc(S.name) + '</b> <small class="muted">(You)</small></span><span class="chip pl">⚡ ' + myPl + '</span></div>';
  (us || []).forEach(function(m) {
    h += '<div class="sq-row"><div><span>' + (m.canon ? '⭐ ' : '') + '<b>' + esc(m.n) + '</b></span> <small class="muted">' + esc(m.role || '') + '</small>' + (m.eyeName ? '<div>' + sqChipEye(m) + '</div>' : '') + '</div><span class="chip pl">⚡ ' + (m.pl || 0) + '</span></div>';
  });
  h += '</div>';
  h += '<div class="sq-col"><div class="sq-hdr"><b>Enemy Squad</b> <span class="chip pl">⚡ ' + theirTotal + '</span></div>';
  (them || []).forEach(function(e) {
    h += '<div class="sq-row' + (e === foe ? ' sq-lead' : '') + '"><div><span>' + (e.canon ? '⭐ ' : '') + '<b>' + esc(e.n) + '</b></span>' + (e === foe ? ' <span class="chip d">Your Duel</span>' : '') + '</div><span class="chip pl">⚡ ' + (e.pl || 0) + '</span></div>';
  });
  h += '</div></div>';
  h += '<div class="muted" style="font-size:12px;margin-top:8px">You duel <b>' + esc(foe ? foe.n : 'the enemy leader') + '</b> while your teammates fight the rest. If your teammates fall while you win, you can step in and solo the rest yourself!</div>';
  return h;
}

function sqClutchHTML(title, r, rem, hp, maxHp, ch, maxCh) {
  var h = '<div class="sq-clutch-banner">🔥 Your squad went down — but <b>you won your duel</b>!</div>';
  h += '<div class="sq-lines">' + r.lines.map(function(l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>';
  h += '<div class="card" style="margin:8px 0"><b>Still standing (' + rem.length + '):</b> ';
  h += rem.map(function(e) { return '<span class="chip no">' + (e.canon ? '⭐ ' : '') + esc(e.n) + ' ⚡' + (e.pl || 0) + '</span>'; }).join(' ');
  h += '<div class="muted" style="margin-top:6px;font-size:12px">Your current condition: ❤️ <b>' + hp + '/' + maxHp + ' HP</b> · 🔵 <b>' + ch + '/' + maxCh + ' Chakra</b></div></div>';
  h += '<div class="muted" style="font-size:13px">Step forward and fight the remaining ' + (rem.length === 1 ? 'enemy' : rem.length + ' enemies') + ' back-to-back to carry your squad to victory, or pull your wounded teammates out safely.</div>';
  return h;
}

function sqRunCarryChain(opts, r, rem, idx, hp, ch, maxHp, maxCh, defeated) {
  if (!S || !S.alive) {
    if (opts.onDone) opts.onDone(Object.assign({}, r, { win: false, carried: false }));
    return;
  }
  if (idx >= rem.length) {
    // CLUTCH CARRY VICTORY!
    var q = sqS();
    if (q) { q.carries++; q.wins++; }
    var names = defeated.map(function(e) { return e.n; }).join(', ');
    var extraRep = opts.isWar ? 10 : 8;
    S.rep = (S.rep || 0) + extraRep;
    if (typeof S.villageStanding === 'number') S.villageStanding = clamp(S.villageStanding + 5, 0, 100);
    if (window.FM && typeof FM.add === 'function') { try { FM.add(6, 'Solo-carried your squad'); } catch (e) {} }
    (opts.us || []).forEach(function(m) { sqAddBond(m, 12, 'You stood alone between them and ' + (defeated.length === 1 ? defeated[0].n : defeated.length + ' enemies') + '.'); });
    var carryLog = '🔥 CLUTCH CARRY! Your squad went down, so ' + S.name + ' stepped forward and soloed the remaining ' + defeated.length + ' enemy shinobi (' + names + ') to win ' + opts.title + '! (+' + extraRep + ' rep, +12 squad bond)';
    log(carryLog, 'good');
    var finalR = Object.assign({}, r, {
      win: true,
      carried: true,
      soloed: defeated,
      fallen: [],
      lines: r.lines.concat(defeated.map(function(e) { return '🔥 Clutch Carry: You soloed ' + (e.canon ? '⭐ ' : '') + e.n + ' (⚡ ' + (e.pl || 0) + ')!'; }))
    });
    if (!HEADLESS && !opts.noReport) {
      queueModal({
        title: '🔥 Clutch Carry Victory!',
        tag: opts.title,
        html: '<div class="sq-clutch-banner sq-win">🏆 You carried the whole squad on your back!</div>' +
          '<div class="sq-lines">' + finalR.lines.map(function(l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>' +
          '<div class="card" style="margin-top:8px"><div>⭐ <b>+' + extraRep + ' Reputation</b> · 🏛️ <b>+5 Village Standing</b></div><div>🤝 <b>+12 Squad Bond</b> with every teammate</div></div>',
        choices: [{ text: 'Continue' }]
      });
    }
    try { if (opts.onDone) opts.onDone(finalR); } catch (e) { if (window.SL_DEBUG) throw e; }
    save();
    return;
  }

  var target = rem[idx];
  var en = sqMakeEnemyFighter(target, opts.rank || target.tier || 'B', 6);
  var fightFn = opts.isWar && typeof wtFight === 'function' ? wtFight : fight;
  var boutTitle = '🔥 Clutch Carry (' + (idx + 1) + '/' + rem.length + ') — vs ' + target.n;
  var intro = '🔥 Clutch Carry bout ' + (idx + 1) + '/' + rem.length + ': carrying over ' + hp + '/' + maxHp + ' HP & ' + ch + '/' + maxCh + ' Chakra!';

  fightFn({
    kind: 'mission',
    rank: opts.rank || target.tier || 'B',
    title: boutTitle,
    enemy: en,
    lethal: opts.lethal !== false,
    deathChance: Math.min(opts.deathChance || 0.03, 0.03),
    deathCause: opts.deathCause || ('Fell carrying your squad in ' + opts.title),
    noKS: opts.noKS,
    allies: [], // your squad is down: nobody left for a combo jutsu
    carryHp: hp,
    carryCh: ch,
    introNote: intro,
    onEnd: function(res, c) {
      if (!S || !S.alive) return;
      if (res === 'win') {
        var nextHp = c && c.p ? Math.max(1, Math.round(c.p.hp)) : Math.max(1, Math.round(hp * 0.8));
        var nextCh = c && c.p ? Math.max(0, Math.round(c.p.ch)) : Math.max(0, Math.round(ch * 0.8));
        var nextMaxHp = c && c.p ? c.p.maxhp : maxHp;
        var nextMaxCh = c && c.p ? c.p.maxch : maxCh;
        defeated.push(target);
        sqRunCarryChain(opts, r, rem, idx + 1, nextHp, nextCh, nextMaxHp, nextMaxCh, defeated);
      } else {
        log('💀 Clutch Carry stopped against ' + target.n + '. You and your wounded squad fall back.', 'bad');
        var failR = Object.assign({}, r, { win: false, carried: false, soloed: defeated });
        if (!HEADLESS && !opts.noReport) {
          queueModal({
            title: '💀 Overwhelmed in the Carry',
            tag: opts.title,
            text: 'You fought through ' + defeated.length + ' of ' + rem.length + ' remaining enemies before ' + target.n + ' forced you back. Your wounded squad regroups at the extraction point.',
            choices: [{ text: 'Continue' }]
          });
        }
        try { if (opts.onDone) opts.onDone(failR); } catch (e) { if (window.SL_DEBUG) throw e; }
        save();
      }
    }
  });
}

function sqTriggerClutch(opts, r, rem, hp, ch, maxHp, maxCh) {
  var cappedRem = rem.slice(0, opts.maxClutch || 5);
  var fled = rem.length - cappedRem.length;
  function doCarry() {
    sqRunCarryChain(opts, r, cappedRem, 0, hp, ch, maxHp, maxCh, []);
  }
  function doRetreat() {
    var q = sqS();
    if (q) q.retreats++;
    (opts.us || []).forEach(function(m) { sqAddBond(m, 6, r.downedAllies && r.downedAllies.indexOf(m) >= 0 ? 'You carried them out when the fight was lost.' : ''); });
    var partialXp = opts.mission ? Math.round((opts.mission.xp || 100) * 0.25) : 35;
    if (typeof gainXP === 'function') gainXP(partialXp, 'tactical squad extraction');
    log('💨 Tactical retreat: you grabbed your wounded teammates and pulled out of ' + opts.title + ' safely. (+6 squad bond, +' + partialXp + ' XP)', 'info');
    var retR = Object.assign({}, r, { win: false, retreated: true, fallen: [] });
    try { if (opts.onDone) opts.onDone(retR); } catch (e) { if (window.SL_DEBUG) throw e; }
    save();
  }

  // Deterministic choice hook for headless smoke tests
  if (HEADLESS && window.SL_SQUAD_CHOICE) {
    if (window.SL_SQUAD_CHOICE === 'carry') return doCarry();
    if (window.SL_SQUAD_CHOICE === 'retreat') return doRetreat();
  }

  var choices = [
    { text: '⚔️ Fight the remaining ' + (cappedRem.length === 1 ? 'enemy' : cappedRem.length + ' enemies') + ' yourself', fn: doCarry },
    { text: '💨 Grab your wounded teammates & retreat', fn: doRetreat }
  ];

  const rescue=Scars.shield(r,doCarry);if(rescue)choices.push(rescue);
  var mSpec = {
    title: '🔥 Your Squad Went Down — Clutch Carry?',
    tag: opts.title,
    html: sqClutchHTML(opts.title, r, cappedRem, hp, maxHp, ch, maxCh) + (fled > 0 ? '<div class="muted" style="font-size:12px;margin-top:4px">Beat their ' + cappedRem.length + ' strongest and the other ' + fled + ' break and flee.</div>' : ''),
    choices: choices
  };
  if (opts.isWar && typeof wtQ === 'function') wtQ(mSpec);
  else queueModal(mSpec);
}

function sqBattle(opts) {
  opts = opts || {};
  var foe = opts.foe || (opts.them && opts.them[0]);
  if (!foe) return;

  function launchFight() {
    var en = opts.enemy || sqMakeEnemyFighter(foe, opts.rank || foe.tier || 'B', opts.isWar ? null : 5);
    if (!opts.enemy && !foe.gen && typeof wtTitled === 'function') wtTitled(en, opts.rank || foe.tier || 'B');
    var fightFn = opts.isWar && typeof wtFight === 'function' ? wtFight : fight;

    fightFn({
      kind: 'mission',
      rank: opts.rank || foe.tier || 'B',
      title: opts.title || 'Squad Battle',
      enemy: en,
      lethal: opts.lethal !== false,
      deathChance: opts.deathChance != null ? opts.deathChance : 0.03,
      deathCause: opts.deathCause || ('Killed in ' + (opts.title || 'squad battle')),
      noKS: opts.noKS,
      onEnd: function(res, c) {
        if (!S || !S.alive) return;
        var r = sqResolveMatchups(opts.us || [], opts.them || [], res, foe);
        r.duel = res;
        if(opts.lethal!==false)Scars.squad(r);
        var hp = c && c.p ? Math.max(1, Math.round(c.p.hp)) : Math.max(1, Math.round(100 * (S.health || 50) / 100));
        var maxHp = c && c.p ? c.p.maxhp : Math.max(hp, 100);
        var ch = c && c.p ? Math.max(0, Math.round(c.p.ch)) : 50;
        var maxCh = c && c.p ? c.p.maxch : Math.max(ch, 50);

        // THE CLUTCH CARRY RULE:
        // If you won your duel AND enemy squad members beat your teammates (survivingEnemies > 0), NEVER auto-lose!
        var triggerClutch = res === 'win' && r.survivingEnemies.length > 0 && (opts.isWar ? !r.scoreWin : true);
        if (triggerClutch) {
          sqTriggerClutch(opts, r, r.survivingEnemies, hp, ch, maxHp, maxCh);
          return;
        }

        // Standard resolution (clean squad victory, or player lost/fled)
        var won = opts.isWar ? r.scoreWin : (res === 'win' && r.survivingEnemies.length === 0);
        r.win = won;
        if (won) {
          var q = sqS();
          if (q) q.wins++;
          (opts.us || []).forEach(function(m) { sqAddBond(m, 5); });
          log('🏆 ' + opts.title + ': Clean squad victory! Your unit worked together seamlessly. (+5 squad bond)', 'good');
        } else {
          log('💀 ' + opts.title + ': Your squad was forced back.', 'bad');
        }
        if (!HEADLESS && !opts.noReport) {
          var repSpec = {
            title: (won ? '🏆 ' : '💀 ') + opts.title,
            html: '<div class="sq-lines">' + r.lines.map(function(l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>' +
              '<div style="margin-top:8px"><b>' + (won ? '🏆 Squad Victory!' : '💀 Squad Forced Back') + '</b></div>',
            choices: [{ text: 'Continue' }]
          };
          if (opts.isWar && typeof wtQ === 'function') wtQ(repSpec);
          else queueModal(repSpec);
        }
        try { if (opts.onDone) opts.onDone(r); } catch (e) { if (window.SL_DEBUG) throw e; }
        save();
      }
    });
  }

  if (opts.showMatchup && !HEADLESS) {
    queueModal({
      title: opts.title || '👥 Squad Deployment',
      tag: opts.rank ? opts.rank + '-Rank Team Mission' : 'Squad Battle',
      html: sqMatchupHTML(opts.unitLabel, opts.us, opts.them, foe, opts.mission),
      choices: [
        { text: '⚔️ Engage Enemy Squad', fn: launchFight },
        { text: '← Stand down', fn: function() { if (opts.onCancel) opts.onCancel(); } }
      ]
    });
  } else {
    launchFight();
  }
}

function sqAvailableMissions() {
  if (!S || !S.alive) return [];
  var rIdx = typeof RANK_IDX !== 'undefined' ? (RANK_IDX[S.rank] || 0) : 0;
  return SQ_MISSIONS.map(function(m) {
    var ok = rIdx >= m.minR && (S.level || 1) >= m.minLv;
    return Object.assign({}, m, { ok: ok });
  });
}

function sqStartMission(missionId, opts) {
  if(S&&Scars.blocked()){if(!HEADLESS)toast('Treat your deep wound before deploying.');return false;}
  opts = opts || {};
  if (!S || !S.alive) return false;
  var unit = sqGetUnit();
  if (!unit || !unit.members.length) {
    if (!HEADLESS && typeof toast === 'function') toast('No active living squadmates available.');
    return false;
  }
  var q = sqS();
  if (!opts.free && q.used >= SQ_MAX_YEAR) {
    if (!HEADLESS && typeof toast === 'function') toast('Your squad has already completed ' + SQ_MAX_YEAR + ' team missions this year.');
    return false;
  }
  if (!opts.free && (S.actions || 0) <= 0) {
    if (!HEADLESS && typeof toast === 'function') toast('No energy left this year.');
    return false;
  }
  var m = SQ_MISSIONS.filter(function(x) { return x.id === missionId; })[0] || SQ_MISSIONS[0];
  var rIdx = typeof RANK_IDX !== 'undefined' ? (RANK_IDX[S.rank] || 0) : 0;
  if (!opts.free && (rIdx < m.minR || (S.level || 1) < m.minLv)) {
    if (!HEADLESS && typeof toast === 'function') toast('Requires ' + rankLabel(m.minR) + ' and level ' + m.minLv + '.');
    return false;
  }

  var enemyVillage = sqPickEnemyVillage(opts.enemyVillage);
  var squadSize = Math.min(4, unit.members.length + 1);
  var built = sqBuildEnemySquad(enemyVillage, m.rank, squadSize, opts.lead);
  var them = built.enemies;
  var foe = them[0];
  var settled = false, spent = false;

  function spendCost() {
    if (spent || opts.free) return;
    spent = true;
    q.used++;
    if (S.actions > 0) S.actions--;
    save();
  }

  if (HEADLESS || opts.noMatchup) spendCost();

  sqBattle({
    title: m.icon + ' ' + m.rank + '-Rank Team Mission: ' + m.title + ' (' + vname(built.village) + ')',
    rank: m.rank,
    unitLabel: unit.label,
    us: unit.members,
    them: them,
    foe: foe,
    mission: m,
    isWar: false,
    showMatchup: !opts.noMatchup,
    deathChance: m.rank === 'S' ? 0.04 : m.rank === 'A' ? 0.02 : 0.01,
    deathCause: 'Killed on ' + m.rank + '-rank team mission (' + m.title + ')',
    onCancel: function() {},
    onDone: function(r) {
      if (settled) return;
      settled = true;
      spendCost();
      Growth.mission(unit.members,m.rank,r && r.win);
      if (r && r.win) {
        var pay = ri(m.ryo[0], m.ryo[1]);
        var xp = m.xp + (r.carried ? Math.round(m.xp * 0.4) : 0);
        S.ryo = (S.ryo || 0) + pay;
        if (S.missions && S.missions[m.rank] != null) S.missions[m.rank]++;
        if (S.anbu && unit.kind === 'anbu') S.anbu.missions = (S.anbu.missions || 0) + 1;
        if (typeof gainXP === 'function') gainXP(xp, m.rank + '-rank team mission');
        S.rep = (S.rep || 0) + (m.rank === 'S' ? 5 : m.rank === 'A' ? 3 : 2);
        log('💰 Team Mission reward (' + m.title + '): +' + fmt(pay) + ' ryō, +' + xp + ' XP.', 'good');
      }
      if (opts.onDone) opts.onDone(r);
      save();
      if (!HEADLESS && typeof render === 'function') render();
    }
  });
  return true;
}

function sqOpenMissionPicker() {
  if (!S || !S.alive) return;
  var unit = sqGetUnit();
  if (!unit || !unit.members.length) return;
  var q = sqS();
  var left = Math.max(0, SQ_MAX_YEAR - q.used);
  var ms = sqAvailableMissions();
  var h = '<div class="muted" style="margin-bottom:8px">' + esc(unit.label) + ' · ' + unit.members.length + ' living squadmate' + (unit.members.length === 1 ? '' : 's') + ' · <b>' + left + '/' + SQ_MAX_YEAR + '</b> team missions left this year</div>';
  h += '<div class="sq-roster">' + unit.members.map(function(m) {
    return '<span class="chip">' + (m.canon ? '⭐ ' : '') + esc(m.n) + ' ⚡' + m.pl + (m.eyeName ? ' 👁️' : '') + '</span>';
  }).join('') + '</div>';
  h+=Scars.roster(true);
  var choices = ms.map(function(m) {
    var can = m.ok && left > 0 && (S.actions || 0) > 0;
    var sub = m.ok ? ('Reward ' + fmt(m.ryo[0]) + '–' + fmt(m.ryo[1]) + ' ryō · +' + m.xp + ' XP') : ('Needs ' + rankLabel(m.minR) + ' & Lv ' + m.minLv);
    return {
      text: m.icon + ' [' + m.rank + '] ' + m.title + ' — ' + sub,
      disabled: !can,
      fn: function() { if (can) sqStartMission(m.id); }
    };
  });
  choices.push({ text: '← Back', fn: function() {} });
  queueModal({
    title: '👥 Team Missions',
    tag: unit.label,
    html: h,
    choices: choices
  });
}

function sqCard() {
  if (!S || !S.alive) return '';
  var unit = sqGetUnit();
  if (!unit || !unit.members.length) return '';
  var q = sqS();
  var left = Math.max(0, SQ_MAX_YEAR - q.used);
  var dis = left <= 0 || (S.actions || 0) <= 0;
  var sub = dis
    ? (left <= 0 ? 'Used ' + SQ_MAX_YEAR + '/' + SQ_MAX_YEAR + ' team missions this year' : 'No energy left this year')
    : ('Deploy together on B/A/S-rank squad ops · ' + left + '/' + SQ_MAX_YEAR + ' left this year');
  var h = '<div class="card sq-card"><div class="sq-card-top"><b>' + esc(unit.label) + '</b> <span class="muted">' + unit.members.length + ' active</span></div>';
  h += '<div class="sq-roster">';
  unit.members.forEach(function(m) {
    h += '<div class="sq-mem"><span>' + (m.canon ? '⭐ ' : '') + '<b>' + esc(m.n) + '</b> <small class="muted">' + esc(m.role) + '</small></span><span><span class="chip pl">⚡ ' + m.pl + '</span>' + sqChipEye(m) + '</span></div>';
  });
  h += '</div>';
  h += '<button class="btn sq-btn" data-sq="picker"' + (dis ? ' disabled' : '') + '><div class="grow">👥 Team Mission<small>' + esc(sub) + '</small></div></button>';
  h += '</div>';
  return h;
}

/* War team battles: your active unit (Genin cell, strike squad, ANBU cell, Kage guard) fights first, with each member's
   real power and gifted eyes (sqFormatMember); the rest of the war party fills up from the usual front list. */
function sqWarSquad(L, size) {
  var unit = sqGetUnit();
  if (!unit || !unit.members.length) return L;
  var out = [], seen = {};
  unit.members.forEach(function(m) {
    if (out.length >= size) return;
    out.push({ n: m.n, cid: m.cid || undefined, id: m.id, pl: m.pl, canon: m.canon ? 1 : 0, mate: m.mate ? 1 : 0, sensei: m.sensei ? 1 : 0,
      squad: 1, role: m.role, eyeName: m.eyeName, eyeBonus: m.eyeBonus, giftedEye: m.giftedEye, raw: m.raw });
    seen[m.n] = 1; if (m.cid) seen[m.cid] = 1;
  });
  (L || []).forEach(function(o) {
    if (!o || out.length >= size) return;
    if (seen[o.n] || (o.cid && seen[o.cid])) return;
    out.push(o);
  });
  return out;
}

/* ---- Hooks: HP/Chakra carry-over in newCombat ---- */
if (typeof newCombat === 'function') {
  var _sqOrigNewCombat = newCombat;
  newCombat = function(spec) {
    var c = _sqOrigNewCombat.apply(this, arguments);
    if (spec && spec.carryHp != null && c && c.p) {
      c.p.hp = clamp(Math.round(spec.carryHp), 1, c.p.maxhp);
      c.p.start = c.p.hp;
    }
    if (spec && spec.carryCh != null && c && c.p) {
      c.p.ch = clamp(Math.round(spec.carryCh), 0, c.p.maxch);
    }
    if (spec && spec.introNote && c && Array.isArray(c.log)) {
      c.log.push(spec.introNote);
    }
    return c;
  };
}

/* ---- Hooks: Upgrade War team battles (teamwar.js & allout.js) with canon foes, eye bonuses, and Clutch Carry Rule ---- */
if (typeof tmOurTeam === 'function') {
  var _sqOrigOurTeam = tmOurTeam;
  tmOurTeam = function(v, size) {
    var L = _sqOrigOurTeam.apply(this, arguments) || [];
    try {
      L.forEach(function(o) {
        var eye = sqGetEye(o);
        if (eye && eye.cum) { o.eyeName = eye.name; o.eyeBonus = eye.bonus; o.giftedEye = true; }
        else if (eye) {
          o.eyeName = eye.name;
          o.eyeBonus = eye.bonus;
          o.giftedEye = eye.gifted;
          o.pl = Math.round((o.pl || 30) + eye.bonus);
        }
      });
    } catch (e) {}
    try { L = sqWarSquad(L, size); } catch (e) { if (window.SL_DEBUG) throw e; }
    return L;
  };
  if (window.TM) window.TM.our = tmOurTeam;
}

if (typeof tmTheirTeam === 'function') {
  var _sqOrigTheirTeam = tmTheirTeam;
  tmTheirTeam = function(v, size, lead, lvl) {
    var L = _sqOrigTheirTeam.apply(this, arguments) || [];
    try {
      if (typeof pickCanon === 'function' && v) {
        var ex = [];
        L.forEach(function(o) { if (o && o.cid) ex.push(o.cid); });
        if (S && S.canonId) ex.push(S.canonId);
        ex = ex.concat(sqBusy());
        var need = L.filter(function(o) { return o && o.gen; }).length;
        if (need > 0) {
          var picks = pickCanon({ village: v, minAge: 14, preferAlive: true, allowKage: lvl >= 3, excludeIds: ex, count: need });
          var arr = Array.isArray(picks) ? picks : (picks ? [picks] : []);
          var pi = 0;
          for (var i = 0; i < L.length && pi < arr.length; i++) {
            if (L[i] && L[i].gen) {
              var c = arr[pi++];
              L[i] = { n: c.name, cid: c.id, v: c.village, tier: c.tier || 'B', pl: tmPL({ cid: c.id }), canon: 1 };
            }
          }
        }
      }
    } catch (e) {}
    return L;
  };
  if (window.TM) window.TM.their = tmTheirTeam;
}

if (typeof tmBattle === 'function') {
  var _sqOrigTmBattle = tmBattle;
  tmBattle = function(o) {
    if (!o) return _sqOrigTmBattle.apply(this, arguments);
    var foe = o.foe || (o.them && o.them[0]);
    var en = o.enemy;
    if (!en && foe) {
      en = foe.cid ? stEnemy(foe.n, foe.cid, foe.tier || 'A') : genEnemy(o.rank || 'B', { generic: 1 });
      en.name = foe.n;
      if (!foe.gen && typeof wtTitled === 'function') wtTitled(en, o.rank || foe.tier || 'B');
    }
    wtFight({
      kind: 'mission',
      rank: o.rank || 'B',
      title: o.title,
      enemy: en,
      lethal: o.lethal !== false,
      deathChance: o.deathChance || 0.04,
      deathCause: o.deathCause || 'Killed in battle',
      noKS: o.noKS,
      allies: (o.us || []).map(function(a) { return { cid: a.cid, id: a.id, n: a.n }; }), // who can join a combo jutsu
      onEnd: function(res, c) {
        if (!S || !S.alive) return;
        var r = tmResolve(o.us, o.them, res, foe);
        r.duel = res;
        // THE CLUTCH CARRY RULE IN WAR TEAM BATTLES:
        // If you won your duel while your team lost overall, NEVER auto-lose — offer to solo the remaining enemies!
        if (res === 'win' && !r.win && r.left && !r.left.length) {
          // You won your duel and your squad beat every other enemy: your side wins, whatever the score.
          r.win = true;
          r.lines.push('🏆 Every enemy on the field was beaten, so the battle is yours.');
        }
        if (res === 'win' && !r.win) {
          var remaining = (r.left || (o.them || []).filter(function(x) { return x && x !== foe; })).slice();
          remaining.sort(function(a, b) { return (b.pl || 0) - (a.pl || 0); });
          if (remaining.length > 0) {
            var hp = c && c.p ? Math.max(1, Math.round(c.p.hp)) : Math.max(1, Math.round(100 * (S.health || 50) / 100));
            var maxHp = c && c.p ? c.p.maxhp : Math.max(hp, 100);
            var ch = c && c.p ? Math.max(0, Math.round(c.p.ch)) : 50;
            var maxCh = c && c.p ? c.p.maxch : Math.max(ch, 50);
            sqTriggerClutch({
              title: o.title,
              rank: o.rank || 'B',
              us: o.us || [],
              them: o.them || [],
              isWar: true,
              lethal: o.lethal !== false,
              deathChance: Math.min(o.deathChance || 0.04, 0.03),
              deathCause: o.deathCause || 'Killed in war clutch carry',
              noKS: o.noKS,
              noReport: o.noReport,
              maxClutch: (o.them || []).length >= 8 ? 3 : 5,
              onDone: function(finalR) {
                try { if (o.onDone) o.onDone(finalR); } catch (e) { if (window.SL_DEBUG) throw e; }
                save();
              }
            }, r, remaining, hp, ch, maxHp, maxCh);
            return;
          }
        }
        log('⚔️ ' + o.title + ': ' + (r.win ? 'your side wins' : 'your side loses') + (res === 'win' && !r.win ? ' even though you won your duel' : res !== 'win' && r.win ? ' even though you lost your duel' : '') + '.', r.win ? 'good' : 'bad');
        if (!HEADLESS && !o.noReport) wtQ({ title: (r.win ? '🏆 ' : '💀 ') + o.title, html: tmReportHTML(o.us, o.them, r), choices: [{ text: '🩹 Help carry the wounded off the field', fn: function(){ S.rep = (S.rep || 0) + 1; S.happiness = clamp((S.happiness || 50) + 2, 0, 100); } }, { text: '🏕️ Rest and count who came back', fn: function(){ S.health = clamp((S.health || 50) + 4, 0, 100); } }] });
        try { if (o.onDone) o.onDone(r); } catch (e) { if (window.SL_DEBUG) throw e; }
        save();
      }
    });
  };
  if (window.TM) window.TM.battle = tmBattle;
}

/* ---- Hook Squad Card onto Ninja tab (via earlyCard wrapper so it appears right under Team / Team Bonds, and also for Jōnin/ANBU without Genin card) ---- */
(function() {
  var orig = typeof earlyCard === 'function' ? earlyCard : null;
  var wrapped = function() {
    var h = orig ? orig() : '';
    try { h += sqCard(); } catch (e) { if (window.SL_DEBUG) throw e; }
    return h;
  };
  earlyCard = wrapped;
  window.earlyCard = wrapped;
})();

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', function(e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-sq]') : null;
    if (!btn || btn.disabled || !S) return;
    var act = btn.getAttribute('data-sq');
    if (act === 'picker') sqOpenMissionPicker();
  });
}

window.SQUAD = {
  getUnit: sqGetUnit,
  getEye: sqGetEye,
  cumEye: sqCumEye,
  memberPL: sqMemberPL,
  buildEnemySquad: sqBuildEnemySquad,
  resolveMatchups: sqResolveMatchups,
  warSquad: sqWarSquad,
  battle: sqBattle,
  startMission: sqStartMission,
  openMissionPicker: sqOpenMissionPicker,
  card: sqCard,
  missions: sqAvailableMissions,
  matchupHTML: sqMatchupHTML,
  clutchHTML: sqClutchHTML,
  state: sqS
};
