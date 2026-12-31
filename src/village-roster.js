/* ---------- Real Village Leadership — Phase 1A (village-roster.js) ----------
   Unified Leadership Hub, Full Village Roster & Duplicate Canon Kage Fix.
   Public API: window.VLEAD (and window.ShinobiLife.vlead).
   Save-safe state: S.vlead (schema v1; never duplicates loyalty, injury, death, or roster).
   Extensible by Phases 1B/2/3/4 via registerTab / registerSection / registerAction / registerTick. */
(function(){
  'use strict';

  var RANK_ORDER = { kage: 6, jonin: 5, spjonin: 4, chunin: 3, genin: 2, student: 1 };
  var RANK_LABELS = {
    kage: 'Kage',
    jonin: 'Jōnin',
    spjonin: 'Special Jōnin',
    chunin: 'Chūnin',
    genin: 'Genin',
    student: 'Academy'
  };
  var DIV_LABELS = {
    kage_office: 'Kage Office',
    leadership: 'Leadership',
    anbu: 'ANBU',
    medical: 'Medical',
    intel: 'Intelligence',
    regular: 'Regular Forces',
    academy: 'Academy'
  };
  var DUTY_LABELS = {
    blackops: 'ANBU · Black Ops',
    guard: 'ANBU · Kage Guard',
    hunter: 'ANBU · Hunter-nin'
  };
  var TIER_BASE_STR = { S: 90, A: 72, B: 54, C: 36, D: 20 };
  var ORD_MAP = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
  var ORD_NAME = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
  var KAGE_RX = /\b(First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth)?\s*(Hokage|Kazekage|Mizukage|Raikage|Tsuchikage|Kage)\b/gi;

  var _tabs = [];
  var _sections = {};
  var _actions = {};
  var _ticks = [];
  var _rosterLimit = 40;

  function _s(state){ return state || (typeof S !== 'undefined' ? S : null); }
  function _yr(s, y){
    if(y != null) return y;
    try{ if(typeof curYear === 'function') return curYear(s); }catch(_){}
    return s && s.birthYear != null && s.age != null ? s.birthYear + s.age : 35;
  }
  function _clamp(n, lo, hi){ return Math.max(lo, Math.min(hi, n)); }
  function _esc(v){
    if(typeof esc === 'function') return esc(v);
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function _vname(v){
    try{ if(typeof vname === 'function') return vname(v); }catch(_){}
    return (typeof VILLAGES !== 'undefined' && VILLAGES[v] && VILLAGES[v].n) || String(v || '');
  }
  function _cname(c){
    if(!c || c === 'clanless') return 'Clanless';
    try{ if(typeof cname === 'function') return cname(c); }catch(_){}
    return (typeof CLAN !== 'undefined' && CLAN[c] && CLAN[c].name) || String(c);
  }
  function _kageWord(v){
    return (typeof VILLAGES !== 'undefined' && VILLAGES[v] && VILLAGES[v].kage) || 'Kage';
  }
  function _ordNum(title){
    if(!title) return 0;
    var m = String(title).toLowerCase().match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/);
    return m ? (ORD_MAP[m[1]] || 0) : 0;
  }
  function _titleFor(v, num){
    var w = _kageWord(v);
    return num && ORD_NAME[num] ? ORD_NAME[num] + ' ' + w : w;
  }

  /* ---------- 1. Save-safe state: S.vlead ---------- */
  function ensureState(state){
    var s = _s(state);
    if(!s) return null;
    var vil = s.village || 'village_none';
    if(!s.vlead || typeof s.vlead !== 'object'){
      s.vlead = {};
    }
    var vl = s.vlead;
    vl.v = 1;
    var changedVil = vl.vil && vl.vil !== vil;
    vl.vil = vil;
    if(!vl.ui || typeof vl.ui !== 'object') vl.ui = {};
    if(!vl.ui.sec || typeof vl.ui.sec !== 'string') vl.ui.sec = 'overview';
    if(!vl.ui.f || typeof vl.ui.f !== 'object' || changedVil){
      vl.ui.f = { clan: '', rank: '', div: '', q: '' };
    }else{
      if(typeof vl.ui.f.clan !== 'string') vl.ui.f.clan = '';
      if(typeof vl.ui.f.rank !== 'string') vl.ui.f.rank = '';
      if(typeof vl.ui.f.div !== 'string') vl.ui.f.div = '';
      if(typeof vl.ui.f.q !== 'string') vl.ui.f.q = '';
    }
    if(!vl.anbu || typeof vl.anbu !== 'object') vl.anbu = {};
    if(!vl.anbu.duty || typeof vl.anbu.duty !== 'object') vl.anbu.duty = {};
    if(!vl.anbu.talks || typeof vl.anbu.talks !== 'object') vl.anbu.talks = {};
    if(!vl.policy || typeof vl.policy !== 'object'){
      vl.policy = { academy: 1, military: 1, diplomacy: 1, secrecy: 1, y: 0 };
    }else{
      ['academy', 'military', 'diplomacy', 'secrecy'].forEach(function(k){
        vl.policy[k] = _clamp(Math.round(Number(vl.policy[k] == null ? 1 : vl.policy[k]) || 0), 0, 2);
      });
      vl.policy.y = Number(vl.policy.y) || 0;
    }
    if(!vl.jc || typeof vl.jc !== 'object'){
      vl.jc = { promoY: 0, prio: 'balanced', home: 1 };
    }else{
      vl.jc.promoY = Number(vl.jc.promoY) || 0;
      if(!/^(balanced|high|defence)$/.test(String(vl.jc.prio || ''))) vl.jc.prio = 'balanced';
      vl.jc.home = _clamp(Math.round(Number(vl.jc.home == null ? 1 : vl.jc.home) || 0), 0, 2);
    }
    if(!vl.succ || typeof vl.succ !== 'object'){
      vl.succ = { open: 0, y: 0, why: '', camp: 0, deals: [], back: null, declined: 0, done: 0 };
    }else{
      vl.succ.open = vl.succ.open ? 1 : 0;
      vl.succ.y = Number(vl.succ.y) || 0;
      vl.succ.why = typeof vl.succ.why === 'string' ? vl.succ.why : '';
      vl.succ.camp = Number(vl.succ.camp) || 0;
      if(!Array.isArray(vl.succ.deals)) vl.succ.deals = [];
      if(vl.succ.back === undefined) vl.succ.back = null;
      vl.succ.declined = vl.succ.declined ? 1 : 0;
      vl.succ.done = vl.succ.done ? 1 : 0;
    }
    return vl;
  }

  function carryOverToHeir(oldS, newS){
    if(!oldS || !newS) return;
    var oldVl = oldS.vlead;
    var vl = ensureState(newS);
    if(!vl) return;
    if(oldVl && oldVl.vil === newS.village && oldVl.policy){
      vl.policy = JSON.parse(JSON.stringify(oldVl.policy));
    }
    vl.ui.sec = 'overview';
    vl.ui.f = { clan: '', rank: '', div: '', q: '' };
    vl.succ = { open: 0, y: 0, why: '', camp: 0, deals: [], back: null, declined: 0, done: 0 };
    vl.jc = { promoY: 0, prio: 'balanced', home: 1 };
  }

  /* ---------- 2. Duplicate Canon Kage Authority ---------- */
  function _canonTermsFor(v){
    var out = [];
    if(typeof kageTerms === 'function'){
      var t = kageTerms(v);
      if(Array.isArray(t)){
        t.forEach(function(k){
          out.push({ title: k[0], start: k[1], end: k[2], id: k[3], num: _ordNum(k[0]) });
        });
        return out;
      }
    }
    if(typeof P4_STATIC_KAGE !== 'undefined' && P4_STATIC_KAGE[v]){
      P4_STATIC_KAGE[v].forEach(function(r){
        out.push({ title: r[0], start: r[1], end: r[2], id: r[4], num: _ordNum(r[0]) });
      });
    }
    return out;
  }

  function _playerHoldsSeat(s, v){
    if(!s || !v || s.village !== v) return false;
    if(s.rank === 'kage') return true;
    if(s.pol && s.pol.seat && s.pol.seat.player) return true;
    return false;
  }

  function getDisplacedCanonKage(villageId, year, state){
    var s = _s(state);
    var v = villageId || (s && s.village);
    var empty = { ids: [], map: {}, seatNum: 0, seatTitle: '' };
    if(!s || !v || v === 'village_none') return empty;
    var y = _yr(s, year);
    var terms = _canonTermsFor(v);
    if(!terms.length) return empty;

    var heldNums = {};
    var playerIsKage = _playerHoldsSeat(s, v);
    var seatNum = 0;
    var seatTitle = '';

    // 1) Diverged world history (S.wh)
    var w = s.wh && s.wh.vil && s.wh.vil[v];
    if(w && w.div && Array.isArray(w.line)){
      w.line.forEach(function(e){
        if(!e) return;
        if(e.player && e.num){
          heldNums[e.num] = { title: e.t || _titleFor(v, e.num), reason: 'player' };
          if(e.to == null || (y >= e.from && y <= e.to)){
            seatNum = e.num;
            seatTitle = e.t || _titleFor(v, e.num);
          }
        }else if(!e.canon && e.num && (e.to == null || (y >= e.from && y <= e.to))){
          heldNums[e.num] = { title: e.t || _titleFor(v, e.num), reason: 'diverged' };
        }
      });
      if(w.seat && w.seat.player && w.seat.num){
        heldNums[w.seat.num] = { title: w.seat.t || _titleFor(v, w.seat.num), reason: 'player' };
        seatNum = w.seat.num;
        seatTitle = w.seat.t || _titleFor(v, w.seat.num);
      }
    }

    // 2) Player currently holding the seat (even before whSync ran)
    if(playerIsKage){
      var st = s.pol && s.pol.seat;
      var pNum = (st && st.num) || (st && _ordNum(st.t)) || seatNum || 0;
      if(!pNum){
        var refY = (s.pol && s.pol.kageFrom != null) ? s.pol.kageFrom : y;
        terms.forEach(function(k){ if(refY >= k.start && refY <= k.end) pNum = k.num; });
      }
      if(!pNum){
        terms.forEach(function(k){ if(y >= k.start && y <= k.end) pNum = k.num; });
      }
      if(pNum){
        seatNum = pNum;
        seatTitle = (st && st.t && st.t !== 'x') ? st.t : _titleFor(v, pNum);
        heldNums[pNum] = { title: seatTitle, reason: 'player' };
      }
    }

    var map = {};
    var ids = [];
    function mark(k, reason){
      if(!k || !k.id) return;
      if(s.canonId && s.canonId === k.id) return;
      if(!map[k.id]){
        map[k.id] = { id: k.id, village: v, num: k.num, title: k.title, reason: reason };
        ids.push(k.id);
      }
    }

    terms.forEach(function(k){
      if(k.num && heldNums[k.num]){
        mark(k, heldNums[k.num].reason);
      }else if(playerIsKage && y >= k.start && y <= k.end){
        mark(k, 'player_active_term');
      }
    });

    return { ids: ids, map: map, seatNum: seatNum, seatTitle: seatTitle };
  }

  function isDisplacedCanonKage(charId, villageId, year, state){
    if(!charId) return false;
    var s = _s(state);
    if(!s) return false;
    var cid = typeof charId === 'object' ? charId.id : charId;
    if(!cid) return false;
    var v = villageId || (typeof CHAR !== 'undefined' && CHAR[cid] && CHAR[cid].village) || s.village;
    var info = getDisplacedCanonKage(v, year, s);
    return !!info.map[cid];
  }

  function neutralRole(charObj, villageId, year, state){
    if(!charObj) return '';
    var raw = String(charObj.role || '');
    var cid = charObj.id || null;
    if(!cid || !isDisplacedCanonKage(cid, villageId || charObj.village, year, state)){
      return raw;
    }
    var cleaned = raw
      .replace(KAGE_RX, '')
      .replace(/^[\s,·\-–—:;()]+|[\s,·\-–—:;()]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if(!cleaned || /^of\b/i.test(cleaned)) return 'Senior Jōnin';
    return 'Senior Jōnin · ' + cleaned;
  }

  function getActiveKage(villageId, year, state){
    var s = _s(state);
    var v = villageId || (s && s.village);
    if(!s || !v || v === 'village_none') return null;
    var y = _yr(s, year);
    if(_playerHoldsSeat(s, v)){
      var disp = getDisplacedCanonKage(v, y, s);
      var st = s.pol && s.pol.seat;
      var num = (st && st.num) || disp.seatNum || 0;
      var title = (st && st.t && st.t !== 'x') ? st.t : (disp.seatTitle || _titleFor(v, num));
      return {
        isPlayer: true,
        id: 'player',
        name: s.name || 'You',
        title: title,
        num: num,
        village: v,
        c: null
      };
    }
    try{
      if(typeof kageOf === 'function'){
        var k = kageOf(v, y);
        if(k && k.c){
          return {
            isPlayer: false,
            id: k.c.id || null,
            name: k.c.name || '',
            title: k.title || _kageWord(v),
            num: _ordNum(k.title),
            village: v,
            c: k.c
          };
        }
      }
    }catch(_){}
    try{
      if(typeof p4kageNow === 'function'){
        var pk = p4kageNow(v, y);
        if(pk){
          return {
            isPlayer: false,
            id: null,
            name: pk.n || '',
            title: pk.t || _kageWord(v),
            num: _ordNum(pk.t),
            village: v,
            c: null
          };
        }
      }
    }catch(_){}
    return null;
  }

  function reconcileKageSeat(state){
    var s = _s(state);
    if(!s || !s.village || s.village === 'village_none') return null;
    var v = s.village;
    var y = _yr(s);

    if(_playerHoldsSeat(s, v)){
      if(s.pol){
        if(!s.pol.seat || !s.pol.seat.player){
          var disp0 = getDisplacedCanonKage(v, y, s);
          var num0 = disp0.seatNum || 0;
          s.pol.seat = {
            id: 'player',
            n: s.name,
            t: disp0.seatTitle || _titleFor(v, num0),
            num: num0,
            since: s.pol.kageFrom != null ? s.pol.kageFrom : y,
            player: 1,
            c: 0
          };
        }
        s.pol.kage = s.name;
      }
      try{
        if(window.P4 && P4.wh && typeof P4.wh.sync === 'function') P4.wh.sync(s);
      }catch(_){}
    }

    var disp = getDisplacedCanonKage(v, y, s);

    if(s.cv && Array.isArray(s.cv.m)){
      var seenCid = {}, seenNR = {};
      s.cv.m = s.cv.m.filter(function(m){
        if(!m) return false;
        if(m.cid && disp.map[m.cid]) return false;
        if(_playerHoldsSeat(s, v) && m.role === 'kage') return false;
        if(m.cid){
          if(seenCid[m.cid]) return false;
          seenCid[m.cid] = 1;
        }
        var nrKey = String(m.n || '').trim().toLowerCase() + '|' + String(m.role || '');
        if(seenNR[nrKey]) return false;
        seenNR[nrKey] = 1;
        return true;
      });
    }

    if(s.sim && s.sim.post && s.sim.post[v] && s.sim.post[v].kage){
      var kp = s.sim.post[v].kage;
      if(_playerHoldsSeat(s, v) || (kp.i && disp.map[kp.i])){
        delete s.sim.post[v].kage;
      }
    }

    return { displaced: disp, active: getActiveKage(v, y, s) };
  }

  /* ---------- 3. Full Village Roster ---------- */
  function _loyaltyInfo(id, s, isPlayer){
    var val = 60;
    if(isPlayer){
      val = _clamp(Math.round(Number(s.villageStanding == null ? 60 : s.villageStanding)), 0, 100);
    }else{
      var rel = null;
      try{
        if(window.WLEDGER && typeof WLEDGER.relation === 'function'){
          rel = WLEDGER.relation(id, s);
        }
      }catch(_){}
      if(rel && rel.facets && typeof rel.facets.loyalty === 'number' && rel.facets.loyalty !== 0){
        val = _clamp(Math.round(50 + rel.facets.loyalty / 2), 0, 100);
      }else if(rel && rel.facets && (rel.facets.trust || rel.facets.respect)){
        val = _clamp(Math.round(55 + (rel.facets.trust || 0) * 0.25 + (rel.facets.respect || 0) * 0.2), 0, 100);
      }else if(s.npc && s.npc[id] && typeof s.npc[id].rel === 'number'){
        val = _clamp(Math.round(50 + s.npc[id].rel * 0.4), 0, 100);
      }else{
        var vs = Number(s.villageStanding == null ? 55 : s.villageStanding);
        val = _clamp(Math.round(45 + vs * 0.3), 0, 100);
      }
    }
    var tier = val >= 80 ? 'Devoted' : val >= 60 ? 'Loyal' : val >= 40 ? 'Steady' : val >= 20 ? 'Wary' : 'Restless';
    return { value: val, tier: tier };
  }

  function _strengthFrom(lv, tier){
    var base = TIER_BASE_STR[tier] || 40;
    var lvNum = Number(lv) || 0;
    return _clamp(Math.round(base * 0.55 + lvNum * 1.15), 5, 100);
  }

  function _inferDivisionAndAssignment(entry, s, vl){
    var post = entry.post || null;
    var duty = vl && vl.anbu && vl.anbu.duty && vl.anbu.duty[entry.id];
    var roleTxt = String(entry.role || '').toLowerCase();

    if(entry.isKage || entry.rank === 'kage'){
      return { division: 'kage_office', assignment: entry.kageTitle || 'Kage Office' };
    }
    if(post === 'anbu_cmdr'){
      return { division: 'anbu', assignment: 'ANBU Commander' };
    }
    if(post === 'jonin_cmdr'){
      return { division: 'leadership', assignment: 'Jōnin Commander' };
    }
    if(post === 'med_head'){
      return { division: 'medical', assignment: 'Head of Medicine' };
    }
    if(post === 'intel_head'){
      return { division: 'intel', assignment: 'Head of Intelligence' };
    }
    if(post === 'elder1' || post === 'elder2'){
      return { division: 'leadership', assignment: 'Village Elder' };
    }
    if(entry.anbuAgent){
      var ag = entry.anbuAgent;
      var asgn = duty && DUTY_LABELS[duty] ? DUTY_LABELS[duty] : (ag.task ? 'ANBU · On Mission' : 'ANBU Watch');
      return { division: 'anbu', assignment: asgn };
    }
    if(entry.isPlayer && s.anbu){
      return { division: 'anbu', assignment: (s.anbu.rank >= 3 ? 'ANBU Commander' : 'ANBU Watch') };
    }
    if(entry.rank === 'student'){
      return { division: 'academy', assignment: 'Academy Student' };
    }
    if(/\banbu\b|black ops|hunter-nin/i.test(roleTxt)){
      return { division: 'anbu', assignment: duty && DUTY_LABELS[duty] ? DUTY_LABELS[duty] : 'ANBU Watch' };
    }
    if(/medic|hospital|healer|surgeon/i.test(roleTxt)){
      return { division: 'medical', assignment: 'Medical Corps' };
    }
    if(/intel|interrogat|crypt|sensor|barrier/i.test(roleTxt)){
      return { division: 'intel', assignment: 'Intelligence Division' };
    }
    if(/academy|instructor|teacher/i.test(roleTxt)){
      return { division: 'academy', assignment: 'Academy Instructor' };
    }
    if(s.wt && s.wt.line && Array.isArray(s.wt.line) && s.wt.line.indexOf(entry.id) >= 0){
      return { division: 'regular', assignment: 'Frontline' };
    }
    if(entry.rank === 'jonin' || entry.rank === 'spjonin'){
      return { division: 'regular', assignment: 'Mission Duty' };
    }
    return { division: 'regular', assignment: 'Village Garrison' };
  }

  function _normalizeRank(r, tier, age){
    if(r && RANK_ORDER[r]) return r;
    if(age != null && age < 12) return 'student';
    if(tier === 'S' || tier === 'A') return 'jonin';
    if(tier === 'B') return 'chunin';
    return 'genin';
  }

  function _isDeadOrUnavailable(id, s, y){
    if(!id) return true;
    try{ if(window.WLEDGER && WLEDGER.isDead(id, y, s)) return true; }catch(_){}
    if(s.killed && s.killed[id] != null && s.killed[id] <= y) return true;
    if(s.passed && s.passed[id] != null && s.passed[id].y <= y) return true;
    try{ if(typeof spExiled === 'function' && spExiled(id)) return true; }catch(_){}
    try{
      if(window.WLEDGER && typeof WLEDGER.actorStatus === 'function'){
        var st = WLEDGER.actorStatus(id, s, y);
        if(st && (st.state === 'dead' || st.state === 'missing' || st.state === 'exiled' || st.state === 'defected')){
          return true;
        }
      }
    }catch(_){}
    return false;
  }

  function getRoster(opts){
    opts = opts || {};
    var s = _s(opts.state);
    if(!s) return [];
    var vl = ensureState(s);
    var v = opts.village || s.village;
    if(!v || v === 'village_none') return [];
    var y = _yr(s, opts.year);

    reconcileKageSeat(s);
    var disp = getDisplacedCanonKage(v, y, s);
    var activeKage = getActiveKage(v, y, s);

    var anbuById = {};
    if(s.anbuCmd && s.village === v && (!s.anbuCmd.cv || s.anbuCmd.cv === v)){
      var cmd = s.anbuCmd;
      [].concat(cmd.roster || [], cmd.corps || []).forEach(function(ag){
        if(!ag || ag.dead || ag.me || ag.status === 'dead' || (ag.v && ag.v !== v)) return;
        if(ag.cid) anbuById[ag.cid] = ag;
        if(ag.pid) anbuById[ag.pid] = ag;
        if(ag.id && !ag.cid && !ag.pid) anbuById['anb:' + ag.id] = ag;
      });
    }

    var rows = [];
    var seenId = {};

    function pushRow(raw){
      if(!raw || !raw.id || seenId[raw.id]) return;
      seenId[raw.id] = 1;
      var agent = anbuById[raw.id];
      if(agent && raw.division === 'anbu'){
        var duty = vl.anbu.duty[raw.id] || vl.anbu.duty[agent.id];
        if(DUTY_LABELS[duty]){
          raw.duty = duty;
          raw.assignment = DUTY_LABELS[duty];
        }
        if(agent.rank) raw.assignment += ' · ' + agent.rank;
      }
      rows.push(raw);
    }

    // 1) Player
    var isRogue = !!(s.rogue && s.rogue.on);
    if(s.alive && s.village === v && !isRogue){
      var pPost = null;
      if(Array.isArray(s.posts) && s.posts.length){
        ['jonin_cmdr', 'anbu_cmdr', 'med_head', 'intel_head', 'elder1', 'elder2'].forEach(function(pk){
          if(!pPost && s.posts.indexOf(pk) >= 0) pPost = pk;
        });
      }
      var pIsKage = s.rank === 'kage';
      var pRank = RANK_ORDER[s.rank] ? s.rank : 'genin';
      var pKageTitle = pIsKage && activeKage ? activeKage.title : '';
      var pDiv = _inferDivisionAndAssignment({
        id: 'player', isPlayer: true, isKage: pIsKage, rank: pRank, post: pPost, kageTitle: pKageTitle
      }, s, vl);
      var pLoy = _loyaltyInfo('player', s, true);
      var pStr = 50;
      try{
        pStr = _clamp(Math.round(typeof power === 'function' ? power() : (s.level || 1) * 2), 5, 100);
      }catch(_){ pStr = _clamp((s.level || 1) * 2, 5, 100); }
      pushRow({
        id: 'player',
        name: s.name || 'You',
        age: Number(s.age) || 0,
        clan: s.clan || 'clanless',
        clanName: _cname(s.clan || 'clanless'),
        rank: pRank,
        rankLabel: pIsKage ? (pKageTitle || _kageWord(v)) : (RANK_LABELS[pRank] || pRank),
        division: pDiv.division,
        divisionLabel: DIV_LABELS[pDiv.division] || pDiv.division,
        strength: pStr,
        tier: pStr >= 85 ? 'S' : pStr >= 68 ? 'A' : pStr >= 48 ? 'B' : pStr >= 30 ? 'C' : 'D',
        loyalty: pLoy.value,
        loyaltyTier: pLoy.tier,
        assignment: pDiv.assignment,
        available: true,
        status: 'available',
        post: pPost,
        role: pIsKage ? pKageTitle : (RANK_LABELS[pRank] || pRank),
        isKage: pIsKage,
        isPlayer: true,
        canon: false,
        source: 'player'
      });
    }

    // 2) Canon characters of this village alive in year y
    var chars = (typeof D !== 'undefined' && Array.isArray(D.chars)) ? D.chars : [];
    chars.forEach(function(c){
      if(!c || !c.id || c.village !== v) return;
      if(s.canonId && c.id === s.canonId) return;
      if(typeof canonAlive === 'function' && !canonAlive(c.id, y)) return;
      if(_isDeadOrUnavailable(c.id, s, y)) return;

      var sim = null;
      try{ if(window.NPCSIM && typeof NPCSIM.get === 'function') sim = NPCSIM.get(c.id, y); }catch(_){}
      if(sim && (sim.nin || !sim.alive)) return;

      var age = null;
      try{ if(typeof charAgeIn === 'function') age = charAgeIn(c, y); }catch(_){}
      if(age == null && sim && sim.age != null) age = sim.age;
      if(age == null || age < 5) return;

      var isDisp = !!disp.map[c.id];
      var isKage = !isDisp && !!(activeKage && !activeKage.isPlayer && activeKage.id === c.id);
      var post = sim ? sim.post : null;
      if(isDisp && post === 'kage') post = null;
      var rk = isKage ? 'kage' : _normalizeRank(sim && sim.rank !== 'kage' ? sim.rank : null, c.tier, age);
      if(isDisp && rk === 'kage') rk = 'jonin';

      var safeRole = neutralRole(c, v, y, s);
      var kageTitle = isKage && activeKage ? activeKage.title : '';
      var anbuAg = anbuById[c.id] || null;
      var da = _inferDivisionAndAssignment({
        id: c.id, isKage: isKage, rank: rk, post: post, role: safeRole, anbuAgent: anbuAg, kageTitle: kageTitle
      }, s, vl);
      var loy = _loyaltyInfo(c.id, s, false);
      var tier = c.tier || (sim && sim.tier) || 'B';
      var str = _strengthFrom(sim && sim.lv, tier);
      var stObj = { ok: true, st: 'available' };
      try{ if(window.NPCSIM && typeof NPCSIM.can === 'function') stObj = NPCSIM.can(c.id, y); }catch(_){}

      pushRow({
        id: c.id,
        name: c.name,
        age: age,
        clan: c.clan || 'clanless',
        clanName: _cname(c.clan || 'clanless'),
        rank: rk,
        rankLabel: isKage ? (kageTitle || _kageWord(v)) : (RANK_LABELS[rk] || rk),
        division: da.division,
        divisionLabel: DIV_LABELS[da.division] || da.division,
        strength: str,
        tier: tier,
        loyalty: loy.value,
        loyaltyTier: loy.tier,
        assignment: da.assignment,
        available: !!stObj.ok,
        status: stObj.st || (stObj.ok ? 'available' : 'busy'),
        post: post,
        role: safeRole,
        isKage: isKage,
        isPlayer: false,
        canon: true,
        source: 'canon'
      });
    });

    // 3) Simulated village ninja from NPCSIM
    try{
      if(window.NPCSIM && typeof NPCSIM.list === 'function'){
        NPCSIM.list({ village: v, alive: true, year: y }).forEach(function(g){
          if(!g || !g.id || seenId[g.id] || g.nin || g.retired) return;
          if(_isDeadOrUnavailable(g.id, s, y)) return;
          var isDisp = !!disp.map[g.id];
          var isKage = !isDisp && !!(activeKage && !activeKage.isPlayer && activeKage.id === g.id);
          var post = isDisp && g.post === 'kage' ? null : g.post;
          var rk = isKage ? 'kage' : _normalizeRank(g.rank !== 'kage' ? g.rank : 'jonin', g.tier, g.age);
          var anbuAg = anbuById[g.id] || null;
          var da = _inferDivisionAndAssignment({
            id: g.id, isKage: isKage, rank: rk, post: post, role: g.title || '', anbuAgent: anbuAg
          }, s, vl);
          var loy = _loyaltyInfo(g.id, s, false);
          var str = _strengthFrom(g.lv, g.tier || 'B');
          var stObj = NPCSIM.can ? NPCSIM.can(g.id, y) : { ok: true, st: 'available' };
          pushRow({
            id: g.id,
            name: g.name,
            age: Number(g.age) || 18,
            clan: g.clan || 'clanless',
            clanName: _cname(g.clan || 'clanless'),
            rank: rk,
            rankLabel: isKage ? ((activeKage && activeKage.title) || _kageWord(v)) : (RANK_LABELS[rk] || rk),
            division: da.division,
            divisionLabel: DIV_LABELS[da.division] || da.division,
            strength: str,
            tier: g.tier || 'B',
            loyalty: loy.value,
            loyaltyTier: loy.tier,
            assignment: da.assignment,
            available: !!stObj.ok,
            status: stObj.st || (stObj.ok ? 'available' : 'busy'),
            post: post,
            role: g.title || RANK_LABELS[rk] || 'Shinobi',
            isKage: isKage,
            isPlayer: false,
            canon: !!g.canon,
            source: 'npcsim'
          });
        });
      }
    }catch(_){}

    // 4) Local generated village shinobi
    try{
      if(typeof localShinobi === 'function'){
        localShinobi(v).forEach(function(p){
          if(!p || !p.id || !p.alive || seenId[p.id]) return;
          if(_isDeadOrUnavailable(p.id, s, y)) return;
          var age = Number(p.age) || 14;
          if(age < 5) return;
          var rk = _normalizeRank(null, p.tier || 'C', age);
          var da = _inferDivisionAndAssignment({ id: p.id, rank: rk, role: '', anbuAgent: anbuById[p.id] }, s, vl);
          var loy = _loyaltyInfo(p.id, s, false);
          pushRow({
            id: p.id,
            name: p.name,
            age: age,
            clan: p.clan || 'clanless',
            clanName: _cname(p.clan || 'clanless'),
            rank: rk,
            rankLabel: RANK_LABELS[rk] || rk,
            division: da.division,
            divisionLabel: DIV_LABELS[da.division] || da.division,
            strength: _strengthFrom(age, p.tier || 'C'),
            tier: p.tier || 'C',
            loyalty: loy.value,
            loyaltyTier: loy.tier,
            assignment: da.assignment,
            available: true,
            status: 'available',
            post: null,
            role: 'Shinobi',
            isKage: false,
            isPlayer: false,
            canon: false,
            source: 'local'
          });
        });
      }
    }catch(_){}

    // Legacy mask-only agents have no corresponding NPC or canon row.
    Object.keys(anbuById).forEach(function(id){
      var ag = anbuById[id];
      if(ag.cid || ag.pid || seenId[id] || _isDeadOrUnavailable(id, s, y)) return;
      var rank = _normalizeRank(null, ag.tier || 'B', ag.age);
      var loy = _loyaltyInfo(id, s, false);
      pushRow({
        id: id, name: ag.name || ag.code, age: ag.age, clan: ag.clan || 'clanless',
        clanName: _cname(ag.clan || 'clanless'), rank: rank, rankLabel: RANK_LABELS[rank] || rank,
        division: 'anbu', divisionLabel: DIV_LABELS.anbu, strength: _strengthFrom(ag.lv, ag.tier || 'B'),
        tier: ag.tier || 'B', loyalty: loy.value, loyaltyTier: loy.tier,
        assignment: ag.task ? 'ANBU · On Mission' : 'ANBU Watch', available: !ag.task && !ag.injY,
        status: ag.task ? 'On Mission' : ag.injY ? 'Injured' : 'available', post: null, role: 'ANBU',
        isKage: false, isPlayer: false, canon: false, source: 'anbu'
      });
    });

    rows.sort(function(a, b){
      if(a.isKage !== b.isKage) return a.isKage ? -1 : 1;
      var ap = a.post ? 1 : 0, bp = b.post ? 1 : 0;
      if(ap !== bp) return bp - ap;
      var ar = RANK_ORDER[a.rank] || 0, br = RANK_ORDER[b.rank] || 0;
      if(ar !== br) return br - ar;
      if(a.strength !== b.strength) return b.strength - a.strength;
      return String(a.name).localeCompare(String(b.name));
    });

    var fClan = opts.clan !== undefined ? opts.clan : (opts.useSavedFilters ? vl.ui.f.clan : '');
    var fRank = opts.rank !== undefined ? opts.rank : (opts.useSavedFilters ? vl.ui.f.rank : '');
    var fDiv = opts.division !== undefined ? opts.division : (opts.div !== undefined ? opts.div : (opts.useSavedFilters ? vl.ui.f.div : ''));
    var fQ = opts.query !== undefined ? opts.query : (opts.q !== undefined ? opts.q : (opts.useSavedFilters ? vl.ui.f.q : ''));

    if(fClan && fClan !== 'all'){
      var clLow = String(fClan).toLowerCase();
      rows = rows.filter(function(r){ return r.clan === fClan || String(r.clanName).toLowerCase() === clLow; });
    }
    if(fRank && fRank !== 'all'){
      var rkLow = String(fRank).toLowerCase();
      rows = rows.filter(function(r){ return r.rank === rkLow || String(r.rankLabel).toLowerCase() === rkLow; });
    }
    if(fDiv && fDiv !== 'all'){
      var dvLow = String(fDiv).toLowerCase();
      rows = rows.filter(function(r){ return r.duty === dvLow || r.division === dvLow || String(r.divisionLabel).toLowerCase() === dvLow; });
    }
    if(fQ){
      var qLow = String(fQ).trim().toLowerCase();
      if(qLow){
        rows = rows.filter(function(r){
          return String(r.name).toLowerCase().indexOf(qLow) >= 0 ||
            String(r.clanName).toLowerCase().indexOf(qLow) >= 0 ||
            String(r.assignment).toLowerCase().indexOf(qLow) >= 0 ||
            String(r.rankLabel).toLowerCase().indexOf(qLow) >= 0;
        });
      }
    }

    return rows;
  }

  function getRosterFilters(villageId, state){
    var all = getRoster({ village: villageId, state: state });
    var clanMap = {}, rankMap = {}, divMap = {};
    all.forEach(function(r){
      clanMap[r.clan] = r.clanName;
      rankMap[r.rank] = RANK_LABELS[r.rank] || r.rankLabel;
      divMap[r.division] = r.divisionLabel;
      if(r.duty) divMap[r.duty] = DUTY_LABELS[r.duty];
    });
    var clans = Object.keys(clanMap).sort(function(a, b){
      if(a === 'clanless') return 1;
      if(b === 'clanless') return -1;
      return String(clanMap[a]).localeCompare(String(clanMap[b]));
    }).map(function(id){ return { id: id, label: clanMap[id] }; });
    var ranks = Object.keys(rankMap).sort(function(a, b){
      return (RANK_ORDER[b] || 0) - (RANK_ORDER[a] || 0);
    }).map(function(id){ return { id: id, label: rankMap[id] }; });
    var divisions = Object.keys(divMap).map(function(id){ return { id: id, label: divMap[id] }; });
    return { clans: clans, ranks: ranks, divisions: divisions, total: all.length };
  }

  /* ---------- 4. Extensible Plugin Registry (for Phases 1B/2/3/4) ---------- */
  function registerTab(id, def){
    if(!id || !def) return;
    var entry = {
      id: String(id),
      label: def.label || String(id),
      icon: def.icon || '🏛️',
      order: def.order != null ? Number(def.order) : 50,
      visible: typeof def.visible === 'function' ? def.visible : function(){ return true; },
      render: typeof def.render === 'function' ? def.render : function(){ return ''; },
      onAction: typeof def.onAction === 'function' ? def.onAction : null
    };
    var idx = _tabs.findIndex(function(t){ return t.id === entry.id; });
    if(idx >= 0) _tabs[idx] = entry;
    else _tabs.push(entry);
    _tabs.sort(function(a, b){ return a.order - b.order; });
  }

  function registerSection(tabId, id, def){
    if(!tabId || !id || !def) return;
    if(!_sections[tabId]) _sections[tabId] = [];
    var entry = {
      id: String(id),
      order: def.order != null ? Number(def.order) : 50,
      visible: typeof def.visible === 'function' ? def.visible : function(){ return true; },
      render: typeof def.render === 'function' ? def.render : function(){ return ''; }
    };
    var list = _sections[tabId];
    var idx = list.findIndex(function(x){ return x.id === entry.id; });
    if(idx >= 0) list[idx] = entry;
    else list.push(entry);
    list.sort(function(a, b){ return a.order - b.order; });
  }

  function registerAction(actionId, handler){
    if(!actionId || typeof handler !== 'function') return;
    _actions[String(actionId)] = handler;
  }

  function registerTick(id, fn){
    if(!id || typeof fn !== 'function') return;
    var idx = _ticks.findIndex(function(t){ return t.id === id; });
    if(idx >= 0) _ticks[idx] = { id: id, fn: fn };
    else _ticks.push({ id: id, fn: fn });
  }

  function getTabs(state){
    var s = _s(state);
    return _tabs.filter(function(t){
      try{ return !!t.visible(s); }catch(_){ return false; }
    });
  }

  function getSections(tabId, state){
    var s = _s(state);
    return (_sections[tabId] || []).filter(function(sec){
      try{ return !!sec.visible(s); }catch(_){ return false; }
    });
  }

  function _renderPluginSections(tabId, s){
    return getSections(tabId, s).map(function(sec){
      try{ return sec.render(s) || ''; }catch(_){ return ''; }
    }).join('');
  }

  /* ---------- 5. Built-in Consolidated Hub Sections ---------- */
  function _hasPost(s, postId){
    return !!(s && Array.isArray(s.posts) && s.posts.indexOf(postId) >= 0);
  }
  function _postHolderName(postId){
    try{ if(typeof p4has === 'function' && p4has(S, postId)) return 'You'; }catch(_){}
    try{ if(typeof p4held === 'function') return p4held(postId) || 'Vacant'; }catch(_){}
    return 'Vacant';
  }

  function _renderOverview(s){
    var y = _yr(s);
    var K = _kageWord(s.village);
    var activeKage = getActiveKage(s.village, y, s);
    var h = '';

    h += '<h3>Rank path</h3>';
    if(s.rank === 'chunin' && typeof p4canSpJonin === 'function' && typeof p4rows === 'function'){
      h += '<div class="card"><b>Special Jōnin</b><div class="muted">Chosen by the Jōnin Commander from strong specialists.</div>' + p4rows(p4canSpJonin(s)) + '</div>';
    }
    if(s.rank === 'kage'){
      h += '<div class="card"><b>You are the ' + _esc(K) + '</b><div class="muted">' + (activeKage && activeKage.title && activeKage.title !== K ? _esc(activeKage.title) + ' · ' : '') + 'You hold the final word in council. Stipend 8,000 ryō a year.</div></div>';
    }else{
      var kLine = activeKage ? (_esc(activeKage.title) + ' ' + _esc(activeKage.name) + ' holds the seat. ') : '';
      h += '<div class="card"><b>' + _esc(K) + '</b><div class="muted">' + kLine + 'It opens only when the ' + _esc(K) + ' dies, retires, or is removed; then the Jōnin council votes for the next ' + _esc(K) + '.</div>' +
        (typeof p4canKage === 'function' && typeof p4rows === 'function' ? p4rows(p4canKage(s)) : '') + '</div>';
    }

    try{ if(typeof p4currentKageHTML === 'function') h += p4currentKageHTML(); }catch(_){}
    try{ if(typeof whHistoryHTML === 'function') h += whHistoryHTML(); }catch(_){}

    h += '<h3>Leadership posts</h3><div class="card">';
    if(typeof P4_POSTS !== 'undefined'){
      ['jonin_cmdr', 'anbu_cmdr', 'med_head', 'intel_head'].forEach(function(id){
        if(!P4_POSTS[id]) return;
        h += '<div class="stat"><span>' + _esc(P4_POSTS[id].n) + '</span><b>' + _esc(_postHolderName(id)) + '</b></div>';
      });
      var eld = ['elder1', 'elder2'].map(function(id){ return typeof p4held === 'function' ? p4held(id) : ''; }).filter(Boolean);
      if(eld.length) h += '<div class="stat"><span>' + (eld.length > 1 ? 'Village elders' : 'Village elder') + '</span><b>' + _esc(eld.join(', ')) + '</b></div>';
    }
    h += '<div class="muted">Posts are Jōnin-only and carry a council seat.</div></div>';

    var ld = typeof p4lead === 'function' ? p4lead(s) : null;
    if(ld && typeof P4_POSTS !== 'undefined' && P4_POSTS[ld] && typeof p4btn === 'function'){
      h += p4btn('resign', 'Resign as ' + P4_POSTS[ld].n, '');
    }

    if(s.clan && s.clan !== 'clanless'){
      h += '<h3>' + _esc(_cname(s.clan)) + ' clan</h3><div class="card"><div class="muted">' +
        (_hasPost(s, 'clan_head') ? '👑 You are clan head.' : (s.pol && s.pol.mf ? 'Main family: you can inherit the headship.' : 'Branch family: the headship is won by challenge.')) +
        (typeof khIsHead === 'function' && khIsHead() ? '' : (typeof cbLeader === 'function' ? ' Current head · ' + _esc(cbLeader()) : '')) + '</div>';
      if(!_hasPost(s, 'clan_head') && typeof p4canOverthrow === 'function' && typeof p4rows === 'function'){
        h += p4rows(p4canOverthrow(s));
      }
      h += '</div>';
      if(!_hasPost(s, 'clan_head') && typeof p4btn === 'function' && typeof p4canOverthrow === 'function'){
        h += p4btn('overthrow', '⚔️ Challenge the clan head', 'Uses 1 energy · win or lose standing', !p4canOverthrow(s).ok);
      }
    }

    h += _renderPluginSections('overview', s);
    return h;
  }

  function _renderKage(s){
    var y = _yr(s);
    var isKage = s.rank === 'kage';
    var K = _kageWord(s.village);
    var activeKage = getActiveKage(s.village, y, s);
    var h = '<h3>👑 ' + _esc(K) + ' Office</h3>';

    if(isKage){
      h += '<div class="card"><b>' + _esc(activeKage ? activeKage.title : K) + ' ' + _esc(s.name) + '</b>' +
        '<div class="muted">Executive office: cabinet orders, clan politics, council &amp; treasury, appointments, and village policy.</div></div>';
      h += '<button type="button" class="btn" data-vlead-act="cabinet"><span>🏯 Kage cabinet<small>Council petition, treasury, construction, summits &amp; charter</small></span></button>';
      if(window.KP && KP.list && KP.list(s).length){
        var kn = KP.counts(s);
        h += '<button type="button" class="btn" data-vlead-act="clanpol"><span>👑 Clan politics<small>' + kn.b + ' backing · ' + kn.n + ' neutral · ' + kn.o + ' opposed</small></span></button>';
      }
      if(typeof P4_POSTS !== 'undefined' && typeof p4btn === 'function'){
        h += '<h3>Appointments</h3>';
        h += ['jonin_cmdr', 'anbu_cmdr', 'med_head', 'intel_head'].filter(function(id){ return !_hasPost(s, id); }).map(function(id){
          var cur = typeof p4held === 'function' ? p4held(id) : '';
          return p4btn('ap:' + id, 'Name a new ' + P4_POSTS[id].n, cur ? 'Now ' + _esc(cur) : 'The chair is empty', s.pol && s.pol.ap && s.pol.ap[id] === y);
        }).join('');
      }
      if(typeof p4btn === 'function'){
        h += p4btn('stepdown', '🏯 Step down as ' + K, 'Hand the hat to a successor');
      }
    }else{
      h += '<div class="card"><div class="muted">Read-only overview. ' +
        (activeKage ? _esc(activeKage.title) + ' <b>' + _esc(activeKage.name) + '</b> currently leads ' + _esc(_vname(s.village)) + '.' : 'The seat is currently vacant.') +
        '</div></div>';
      if(window.KP && KP.list && KP.list(s).length && (s.rank === 'jonin' || s.rank === 'spjonin' || (window.P4 && P4.council && P4.council(s)))){
        var kn2 = KP.counts(s);
        h += '<button type="button" class="btn" data-vlead-act="clanpol"><span>👑 Clan politics<small>(read-only) ' + kn2.b + ' backing · ' + kn2.n + ' neutral · ' + kn2.o + ' opposed</small></span></button>';
      }
    }

    try{
      if(window.CV && typeof CV.panel === 'function'){
        h += CV.panel();
      }else{
        h += '<h3>Council</h3><div class="card muted">Clan heads, leadership heads and the Kage attend the council.</div>';
      }
    }catch(_){}

    if(s.world && s.world.wars){
      var activeWars = Object.keys(s.world.wars).filter(function(k){ return s.world.wars[k] && s.world.wars[k].active; }).length;
      h += '<div class="card muted">⚔️ Active conflicts: <b>' + activeWars + '</b> · Manage fronts on the War tab and deployments on the World map.</div>';
    }

    h += _renderPluginSections('kage', s);
    return h;
  }

  function _renderJonin(s){
    var isJC = _hasPost(s, 'jonin_cmdr');
    var isKage = s.rank === 'kage';
    var vl = ensureState(s);
    var roster = getRoster({ village: s.village, state: s });
    var nJonin = roster.filter(function(r){ return r.rank === 'jonin'; }).length;
    var nSp = roster.filter(function(r){ return r.rank === 'spjonin'; }).length;
    var nChunin = roster.filter(function(r){ return r.rank === 'chunin'; }).length;
    var nGenin = roster.filter(function(r){ return r.rank === 'genin'; }).length;

    var h = '<h3>🎖️ Jōnin Commander</h3>';
    h += '<div class="card">' +
      '<div class="stat"><span>Jōnin Commander</span><b>' + _esc(_postHolderName('jonin_cmdr')) + '</b></div>' +
      '<div class="stat"><span>Active Force</span><b>' + nJonin + ' Jōnin · ' + nSp + ' Sp. Jōnin · ' + nChunin + ' Chūnin · ' + nGenin + ' Genin</b></div>' +
      '<div class="stat"><span>Mission Priority</span><b>' + _esc(vl.jc.prio) + '</b></div>' +
      '<div class="muted" style="margin-top:6px">' + (isJC || isKage ? 'Command authority active. Inspect eligible ninja in the Village Roster.' : 'Read-only view. Only the Jōnin Commander or Kage directs force priorities and Jōnin promotions.') + '</div>' +
      '</div>';
    h += '<button type="button" class="btn" data-vlead-tab="roster"><span>👥 Open Village Roster<small>Review Jōnin, Chūnin &amp; active assignments</small></span></button>';
    h += _renderPluginSections('jonin', s);
    return h;
  }

  function _renderAnbu(s){
    var y = _yr(s);
    var isKage = s.rank === 'kage';
    var isCmdr = _hasPost(s, 'anbu_cmdr') || (s.anbu && s.anbu.rank >= 3);
    var isBoss = isKage || isCmdr;
    var h = '<h3>🎭 ANBU Division</h3>';

    h += '<div class="card"><div class="stat"><span>ANBU Commander</span><b>' + _esc(_postHolderName('anbu_cmdr')) + '</b></div>';
    if(s.anbuCmd && Array.isArray(s.anbuCmd.roster)){
      var activeAgents = s.anbuCmd.roster.filter(function(g){ return g && !g.dead; });
      h += '<div class="stat"><span>Active Operatives</span><b>' + activeAgents.length + '</b></div>';
    }
    h += '</div>';

    if(isBoss){
      var nAg = (s.anbuCmd && Array.isArray(s.anbuCmd.roster)) ? s.anbuCmd.roster.length : 0;
      h += '<button type="button" class="btn" data-vlead-act="anbu-roster"><span>🎭 ANBU roster<small>' + nAg + ' agent' + (nAg === 1 ? '' : 's') + ' · recruit, negotiate &amp; assign missions</small></span></button>';
    }

    if(s.anbu && typeof P4_ANBU_RANKS !== 'undefined'){
      var a = s.anbu, pp = s.pol || {}, left = 2 - (pp.amYear === y ? (pp.am || 0) : 0);
      h += '<div class="card p4-anbu"><span class="p4-face">' + (typeof p4mask === 'function' ? p4mask(a.mask) : '🎭') + '</span><div><b>' + _esc(a.codename) + '</b><div class="muted">' + _esc(P4_ANBU_RANKS[a.rank] || 'ANBU') + ' · ' + a.missions + ' missions</div></div></div>';
      if(typeof p4btn === 'function'){
        h += p4btn('anbu', isCmdr ? '🎭 Orders from the Kage' : '🎭 Report to the Commander', 'Orders and missions · ' + left + '/2 left this year', left <= 0);
        h += p4btn('leave', 'Leave the ANBU', 'Hang up the mask', false);
      }
    }else if(!isBoss){
      h += '<div class="card"><div class="muted">The ANBU select loyal shinobi from Chūnin up.</div>' +
        (typeof p4canAnbu === 'function' && typeof p4rows === 'function' ? p4rows(p4canAnbu(s)) : '') + '</div>';
    }

    h += _renderPluginSections('anbu', s);
    return h;
  }

  function _renderRoster(s){
    var vl = ensureState(s);
    var f = vl.ui.f;
    var meta = getRosterFilters(s.village, s);
    var list = getRoster({ village: s.village, state: s, useSavedFilters: true });
    var shown = list.slice(0, _rosterLimit);

    var h = '<h3>👥 Village Roster · ' + _esc(_vname(s.village)) + '</h3>';
    h += '<div class="card" data-vlead-filters="1">';
    h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">';
    h += '<select aria-label="Filter by clan" data-vlead-filter="clan" style="flex:1 1 0;min-width:0;min-height:44px;font-size:14px;padding-left:7px">' +
      '<option value="">All clans</option>' +
      meta.clans.map(function(c){ return '<option value="' + _esc(c.id) + '"' + (f.clan === c.id ? ' selected' : '') + '>' + _esc(c.label) + '</option>'; }).join('') +
      '</select>';
    h += '<select aria-label="Filter by rank" data-vlead-filter="rank" style="flex:1 1 0;min-width:0;min-height:44px;font-size:14px;padding-left:7px">' +
      '<option value="">All ranks</option>' +
      meta.ranks.map(function(r){ return '<option value="' + _esc(r.id) + '"' + (f.rank === r.id ? ' selected' : '') + '>' + _esc(r.label) + '</option>'; }).join('') +
      '</select>';
    h += '<select aria-label="Filter by division" data-vlead-filter="div" style="flex:1.15 1 0;min-width:0;min-height:44px;font-size:14px;padding-left:7px">' +
      '<option value="">Division</option>' +
      meta.divisions.map(function(d){ return '<option value="' + _esc(d.id) + '"' + (f.div === d.id ? ' selected' : '') + '>' + _esc(d.label) + '</option>'; }).join('') +
      '</select>';
    h += '</div>';
    h += '<div style="display:flex;gap:6px;align-items:center">' +
      '<input type="search" aria-label="Search village roster" placeholder="Search ninja, clan, assignment…" value="' + _esc(f.q || '') + '" data-vlead-search="1" style="flex:1;min-width:0;min-height:44px">' +
      ((f.clan || f.rank || f.div || f.q) ? '<button type="button" class="chip" style="min-width:44px;min-height:44px" data-vlead-reset="1">Clear</button>' : '') +
      '</div>';
    h += '<div class="muted" style="margin-top:6px">Showing <b>' + list.length + '</b> of ' + meta.total + ' living shinobi</div>';
    h += '</div>';

    h += '<div data-vlead-results="1">';
    if(!shown.length){
      h += '<div class="card muted">No living shinobi match these filters.</div>';
    }else{
      shown.forEach(function(r){
        h += '<div class="card" data-vlead-person="' + _esc(r.id) + '" data-vlead-rank="' + _esc(r.rank) + '" data-vlead-clan="' + _esc(r.clan) + '" data-vlead-div="' + _esc(r.division) + '" style="cursor:pointer">';
        h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
          '<b>' + _esc(r.name) + '</b>' +
          '<span>' +
            (r.isPlayer ? '<span class="chip ok">You</span> ' : '') +
            (r.isKage ? '<span class="chip ok">' + _esc(r.rankLabel) + '</span> ' : '<span class="chip">' + _esc(r.rankLabel) + '</span> ') +
            '<span class="chip">' + _esc(r.divisionLabel) + '</span>' +
          '</span></div>';
        h += '<div class="muted" style="margin-top:4px">' +
          'Clan: ' + _esc(r.clanName) + ' · Age ' + _esc(r.age) +
          ' · Strength <b>' + _esc(r.strength) + '</b> (' + _esc(r.tier) + ')' +
          ' · Loyalty <b>' + _esc(r.loyalty) + '</b> (' + _esc(r.loyaltyTier) + ')' +
          '</div>';
        h += '<div class="muted" style="margin-top:2px">Assignment: <b>' + _esc(r.assignment) + '</b>' +
          (!r.available ? ' · <span class="chip no">' + _esc(r.status) + '</span>' : '') +
          '</div>';
        h += '</div>';
      });
      if(list.length > shown.length){
        h += '<button type="button" class="btn" data-vlead-more="1"><span>Show more (' + (list.length - shown.length) + ' remaining)</span></button>';
      }
    }

    h += '</div>' + _renderPluginSections('roster', s);
    return h;
  }

  function _renderSuccession(s){
    var vl = ensureState(s);
    var h = '<h3>🗳️ Kage Succession</h3>';
    h += '<div class="card"><div class="muted">' +
      (vl.succ.open ? 'The Kage seat is open (' + _esc(vl.succ.why || 'vacant') + ', Year ' + _esc(vl.succ.y || _yr(s)) + '). The Jōnin council will decide the next Kage.' : 'No succession vote is currently open.') +
      '</div></div>';
    h += _renderPluginSections('succession', s);
    return h;
  }

  registerTab('overview', { label: 'Overview', icon: '🏛️', order: 10, render: _renderOverview });
  registerTab('kage', { label: 'Kage', icon: '👑', order: 20, render: _renderKage });
  registerTab('jonin', { label: 'Jōnin', icon: '🎖️', order: 30, render: _renderJonin });
  registerTab('anbu', { label: 'ANBU', icon: '🎭', order: 40, render: _renderAnbu });
  registerTab('roster', { label: 'Roster', icon: '👥', order: 50, render: _renderRoster });
  registerTab('succession', {
    label: 'Succession',
    icon: '🗳️',
    order: 60,
    visible: function(s){ return !!(s && s.vlead && s.vlead.succ && s.vlead.succ.open); },
    render: _renderSuccession
  });

  registerAction('cabinet', function(){
    if(typeof p4close === 'function') p4close();
    if(window.CABINET && typeof CABINET.open === 'function') CABINET.open();
  });
  registerAction('clanpol', function(){
    if(typeof p4close === 'function') p4close();
    if(typeof kpOpen === 'function') kpOpen();
  });
  registerAction('anbu-roster', function(){
    if(typeof a3OpenRoster === 'function') a3OpenRoster();
    else if(typeof a3RosterModal === 'function' && typeof queueModal === 'function') queueModal(a3RosterModal());
  });

  /* ---------- 6. Hub Rendering, Navigation & Actions ---------- */
  function renderHub(state){
    var s = _s(state);
    if(!s) return '';
    if(typeof p4ensure === 'function') p4ensure(s);
    var vl = ensureState(s);
    reconcileKageSeat(s);

    var y = _yr(s);
    var K = _kageWord(s.village);
    var activeKage = getActiveKage(s.village, y, s);

    var h = '<div class="p4-top"><b>🏛️ Leadership</b><button class="p4-x" data-p4="close" aria-label="Close">✕</button></div><div class="p4-body" data-vlead-hub="1">';
    h += '<div class="card">' +
      (typeof p4bar === 'function' ? p4bar('🏯 Village standing', s.villageStanding, 'var(--accent2)') : '') +
      (s.clan && s.clan !== 'clanless' && typeof p4bar === 'function' ? p4bar('🏮 Clan standing', s.clanStanding, 'var(--gold)') : '') +
      '<div class="muted" style="margin-top:6px">' +
      _esc(_vname(s.village)) + ' · ' +
      (activeKage && activeKage.isPlayer ? '<b>You · ' + _esc(activeKage.title) + '</b>' :
        (typeof rankTitle === 'function' ? _esc(rankTitle()) : _esc(s.rank)) +
        (activeKage ? ' · ' + _esc(K) + ': <b>' + _esc(activeKage.name) + '</b>' : '')) +
      '</div></div>';

    if(!s.alive){
      return h + '<div class="muted">This life is over.</div></div>';
    }

    var tabs = getTabs(s);
    var sec = vl.ui.sec;
    if(!tabs.some(function(t){ return t.id === sec; })){
      sec = tabs.length ? tabs[0].id : 'overview';
      vl.ui.sec = sec;
    }

    h += '<div class="mn-sub mn-sub-p" style="grid-template-columns:repeat(' + (tabs.length > 5 ? 3 : tabs.length) + ',1fr)">';
    tabs.forEach(function(t){
      h += '<button type="button" data-vlead-tab="' + _esc(t.id) + '" class="' + (t.id === sec ? 'on' : '') + '"><span>' + t.icon + '</span>' + _esc(t.label) + '</button>';
    });
    h += '</div>';

    var activeTab = tabs.find(function(t){ return t.id === sec; }) || tabs[0];
    if(activeTab){
      h += '<div data-vlead-sec="' + _esc(activeTab.id) + '">';
      try{ h += activeTab.render(s) || ''; }catch(_){}
      h += '</div>';
    }

    return h + '</div>';
  }

  function openHub(tabId){
    var s = _s();
    if(!s) return;
    var vl = ensureState(s);
    if(tabId && typeof tabId === 'string') vl.ui.sec = tabId;
    _rosterLimit = 40;
    if(typeof p4open === 'function'){
      p4open();
    }
  }

  function refreshHub(){
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    var el = typeof $ === 'function' ? $('p4scr') : (typeof document !== 'undefined' ? document.getElementById('p4scr') : null);
    if(el && el.classList && el.classList.contains('on')){
      el.innerHTML = renderHub(S);
    }
  }

  function handleAction(actionId, payload){
    var s = _s();
    if(!s) return false;
    ensureState(s);
    if(_actions[actionId]){
      _actions[actionId](payload, s);
      return true;
    }
    var tabs = getTabs(s);
    for(var i = 0; i < tabs.length; i++){
      if(tabs[i].onAction){
        var r = tabs[i].onAction(actionId, payload, s);
        if(r) return true;
      }
    }
    return false;
  }

  function _openPersonCard(id){
    if(!id || id === 'player') return;
    if(typeof CHAR !== 'undefined' && CHAR[id] && typeof socMenu === 'function'){
      if(typeof p4close === 'function') p4close();
      socMenu('c', id);
      return;
    }
    var row = getRoster({ village: S.village, state: S }).find(function(r){ return r.id === id; });
    if(row && typeof queueModal === 'function'){
      queueModal({
        title: row.name,
        tag: row.divisionLabel,
        text: row.rankLabel + ' of ' + _vname(S.village) + ' · Clan: ' + row.clanName + ' · Age ' + row.age +
          ' · Strength ' + row.strength + ' (' + row.tier + ') · Loyalty ' + row.loyalty + ' (' + row.loyaltyTier + ') · Assignment: ' + row.assignment + '.',
        choices: [{ text: 'Close' }]
      });
    }
  }

  /* ---------- 7. Wiring into existing engine hooks ---------- */
  if(typeof p4screenHTML === 'function' && !p4screenHTML._vlead){
    var _origP4Screen = p4screenHTML;
    p4screenHTML = function(){
      if(window.WS && WS.active && WS.active()) return _origP4Screen.apply(this, arguments);
      if(!S || !S.village || S.village === 'village_none') return _origP4Screen.apply(this, arguments);
      return renderHub(S);
    };
    p4screenHTML._vlead = 1;
    if(window.P4) P4.screenHTML = p4screenHTML;
  }

  if(typeof politicsYear === 'function' && !politicsYear._vlead){
    var _origPolYear = politicsYear;
    politicsYear = function(){
      var r = _origPolYear.apply(this, arguments);
      try{
        if(S && S.alive && S.village && S.village !== 'village_none'){
          ensureState(S);
          reconcileKageSeat(S);
          _ticks.forEach(function(t){ try{ t.fn(S); }catch(_){} });
        }
      }catch(_){}
      return r;
    };
    politicsYear._vlead = 1;
    window.politicsYear = politicsYear;
  }

  if(typeof continueAs === 'function' && !continueAs._vlead){
    var _origCO = continueAs;
    continueAs = function(){
      var prev = S;
      var r = _origCO.apply(this, arguments);
      try{
        if(r !== false && S && S !== prev){
          carryOverToHeir(prev, S);
          reconcileKageSeat(S);
        }
      }catch(_){}
      return r;
    };
    continueAs._vlead = 1;
    if(typeof famAPI !== 'undefined' && famAPI) famAPI.continueAs = continueAs;
  }

  if(typeof HEADLESS !== 'undefined' && !HEADLESS && typeof document !== 'undefined' && document.addEventListener){
    document.addEventListener('click', function(e){
      if(!S || !e.target || !e.target.closest) return;
      var tabBtn = e.target.closest('[data-vlead-tab]');
      if(tabBtn){
        e.stopPropagation();
        var vl = ensureState(S);
        vl.ui.sec = tabBtn.getAttribute('data-vlead-tab') || 'overview';
        _rosterLimit = 40;
        refreshHub();
        return;
      }
      var actBtn = e.target.closest('[data-vlead-act]');
      if(actBtn){
        e.stopPropagation();
        handleAction(actBtn.getAttribute('data-vlead-act'), actBtn.getAttribute('data-vlead-arg'));
        return;
      }
      if(e.target.closest('[data-vlead-reset]')){
        e.stopPropagation();
        var vl2 = ensureState(S);
        vl2.ui.f = { clan: '', rank: '', div: '', q: '' };
        _rosterLimit = 40;
        refreshHub();
        return;
      }
      if(e.target.closest('[data-vlead-more]')){
        e.stopPropagation();
        _rosterLimit += 40;
        refreshHub();
        return;
      }
      var pRow = e.target.closest('[data-vlead-person]');
      if(pRow){
        _openPersonCard(pRow.getAttribute('data-vlead-person'));
      }
    });

    document.addEventListener('change', function(e){
      if(!S || !e.target || !e.target.getAttribute) return;
      var fk = e.target.getAttribute('data-vlead-filter');
      if(fk){
        var vl = ensureState(S);
        vl.ui.f[fk] = e.target.value || '';
        _rosterLimit = 40;
        refreshHub();
      }
    });

    document.addEventListener('input', function(e){
      if(!S || !e.target || !e.target.getAttribute) return;
      if(e.target.getAttribute('data-vlead-search')){
        var vl = ensureState(S);
        vl.ui.f.q = e.target.value || '';
        _rosterLimit = 40;
        // Keep the search element mounted so mobile keyboards and IME stay open.
        var sec = e.target.closest('[data-vlead-sec="roster"]');
        if(!sec) return;
        var next = document.createElement('div');
        next.innerHTML = _renderRoster(S);
        ['[data-vlead-results]', '[data-vlead-filters] > .muted'].forEach(function(sel){
          sec.querySelector(sel).replaceWith(next.querySelector(sel));
        });
        var reset = sec.querySelector('[data-vlead-reset]');
        var replacement = next.querySelector('[data-vlead-reset]');
        if(reset && !replacement) reset.remove();
        if(!reset && replacement) e.target.after(replacement);
      }
    });
  }

  var API = {
    version: 1,
    ensureState: ensureState,
    carryOverToHeir: carryOverToHeir,
    getDisplacedCanonKage: getDisplacedCanonKage,
    isDisplacedCanonKage: isDisplacedCanonKage,
    neutralRole: neutralRole,
    getActiveKage: getActiveKage,
    reconcileKageSeat: reconcileKageSeat,
    getRoster: getRoster,
    getRosterFilters: getRosterFilters,
    registerTab: registerTab,
    registerSection: registerSection,
    registerAction: registerAction,
    registerTick: registerTick,
    getTabs: getTabs,
    getSections: getSections,
    renderHub: renderHub,
    openHub: openHub,
    refreshHub: refreshHub,
    handleAction: handleAction,
    RANKS: RANK_LABELS,
    DIVISIONS: DIV_LABELS
  };

  window.VLEAD = API;
  if(window.ShinobiLife) window.ShinobiLife.vlead = API;
})();
