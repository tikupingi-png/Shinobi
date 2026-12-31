/* ---------- war-fronts.js (Phase 2: Real Fronts) ----------
   Adds supply, morale, intel, terrain, weather, and enemy plans to village war fronts
   (both canon Shinobi World Wars in S.wmap and world-map wars in S.world.wars, plus legacy S.wars).
   Self-contained late extension; old saves normalize cleanly with deterministic defaults.
   State: S.warFronts = { v: 1, fronts: { "warKey|villageId": { ... } } } */
(function(){
  var WF2_VER = 1;

  var TERRAINS = {
    forest:   { id:'forest',   name:'Dense Forest',       icon:'🌲', driftMod:0,    driftScale:0.95, supplyBurn:3, dodgeMod:0,  favNatures:['fire','wood'], favVillages:['village_konoha','village_taki'] },
    mountain: { id:'mountain', name:'Mountain Pass',      icon:'⛰️', driftMod:-1.5, driftScale:0.80, supplyBurn:5, dodgeMod:-2, favNatures:['earth','lightning'], favVillages:['village_iwa','village_kumo'] },
    desert:   { id:'desert',   name:'Arid Desert',        icon:'🏜️', driftMod:-1.0, driftScale:0.85, supplyBurn:6, dodgeMod:-2, favNatures:['wind'], favVillages:['village_suna'] },
    sea:      { id:'sea',      name:'Mist Coast',         icon:'🌊', driftMod:-0.5, driftScale:0.88, supplyBurn:4, dodgeMod:-2, favNatures:['water'], favVillages:['village_kiri','village_uzushio'] },
    rain:     { id:'rain',     name:'Rain-Slicked Marsh', icon:'🌧️', driftMod:-1.0, driftScale:0.82, supplyBurn:4, dodgeMod:-4, favNatures:['water'], favVillages:['village_ame'] },
    snow:     { id:'snow',     name:'Frozen Frontier',    icon:'❄️', driftMod:-1.5, driftScale:0.75, supplyBurn:6, dodgeMod:-3, favNatures:['water','wind'], favVillages:['village_yuki_country'] },
    plains:   { id:'plains',   name:'Open Plains',        icon:'🌾', driftMod:1.0,  driftScale:1.10, supplyBurn:2, dodgeMod:0,  favNatures:[], favVillages:['village_kusa','village_oto'] },
    river:    { id:'river',    name:'River Valley',       icon:'🏞️', driftMod:-0.5, driftScale:0.90, supplyBurn:3, dodgeMod:-4, favNatures:['water'], favVillages:['village_kiri','village_ame'] }
  };

  var WEATHER = {
    clear:     { id:'clear',     name:'Clear Skies',    icon:'☀️', driftScale:1.00, supplyBurn:0, atkBoostNature:null,    atkNerfNature:null,   scoutMod:4,  unscoutedDodge:0 },
    rain:      { id:'rain',      name:'Heavy Rain',     icon:'🌧️', driftScale:0.85, supplyBurn:2, atkBoostNature:'water', atkNerfNature:'fire', scoutMod:-4, unscoutedDodge:-2 },
    mist:      { id:'mist',      name:'Dense Mist',     icon:'🌫️', driftScale:0.85, supplyBurn:1, atkBoostNature:'water', atkNerfNature:null,   scoutMod:-6, unscoutedDodge:-6 },
    sandstorm: { id:'sandstorm', name:'Sandstorm',      icon:'🌪️', driftScale:0.70, supplyBurn:5, atkBoostNature:'wind',  atkNerfNature:null,   scoutMod:-8, unscoutedDodge:-5 },
    snow:      { id:'snow',      name:'Blizzard',       icon:'❄️', driftScale:0.65, supplyBurn:6, atkBoostNature:'water', atkNerfNature:'fire', scoutMod:-6, unscoutedDodge:-4 },
    heat:      { id:'heat',      name:'Scorching Heat', icon:'🔥', driftScale:0.90, supplyBurn:4, atkBoostNature:'fire',  atkNerfNature:'water',scoutMod:0,  unscoutedDodge:-2 }
  };

  var PLANS = {
    vanguard_push: { id:'vanguard_push', label:'Vanguard Push', desc:'Massing assault columns to force the line forward.' },
    flank_ambush:  { id:'flank_ambush',  label:'Flank Ambush',  desc:'Hidden strike teams waiting to hit advancing squads.' },
    supply_convoy: { id:'supply_convoy', label:'Supply Convoy', desc:'Heavy baggage trains moving rations and iron to the front.' },
    fortify_line:  { id:'fortify_line',  label:'Fortify Line',  desc:'Digging earthworks and traps to bleed attackers.' },
    night_raid:    { id:'night_raid',    label:'Night Raid',    desc:'Saboteurs targeting your forward ration depots.' }
  };
  var PLAN_IDS = Object.keys(PLANS);

  var WEATHER_BY_TERRAIN = {
    forest:   ['clear','clear','rain','mist','heat'],
    mountain: ['clear','rain','snow','mist','clear'],
    desert:   ['clear','heat','heat','sandstorm','sandstorm'],
    sea:      ['mist','mist','rain','clear','rain'],
    rain:     ['rain','rain','rain','mist','clear'],
    snow:     ['snow','snow','clear','mist','snow'],
    plains:   ['clear','clear','rain','heat','mist'],
    river:    ['clear','rain','mist','rain','clear']
  };

  var VILLAGE_DEFAULT_TERRAIN = {
    village_konoha: 'forest',
    village_iwa: 'mountain',
    village_suna: 'desert',
    village_kiri: 'sea',
    village_kumo: 'mountain',
    village_ame: 'rain',
    village_oto: 'plains',
    village_taki: 'forest',
    village_kusa: 'plains',
    village_uzushio: 'sea',
    village_yuki_country: 'snow'
  };

  var VILLAGE_NATURES = {
    village_konoha: ['fire','wood'],
    village_iwa: ['earth'],
    village_suna: ['wind'],
    village_kiri: ['water'],
    village_kumo: ['lightning'],
    village_ame: ['water'],
    village_oto: ['wind'],
    village_taki: ['water'],
    village_kusa: ['earth'],
    village_uzushio: ['water'],
    village_yuki_country: ['water','wind']
  };

  function clampN(v, lo, hi){
    var n = Number(v);
    if(!isFinite(n)) n = lo;
    return n < lo ? lo : (n > hi ? hi : n);
  }

  function hashStr(s){
    var h = 2166136261;
    s = String(s || '');
    for(var i = 0; i < s.length; i++){
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function safeYear(){
    try { return typeof curYear === 'function' ? curYear() : (S && S.year ? S.year : 1); }
    catch(_){ return 1; }
  }

  function safeRand(){
    try { return typeof R === 'function' ? R() : Math.random(); }
    catch(_){ return Math.random(); }
  }

  function frontKey(warKey, village){
    return String(warKey || 'war') + '|' + String(village || 'unknown');
  }

  function borderTerrain(allyVillage, enemyVillage){
    var pair = [String(allyVillage || ''), String(enemyVillage || '')].sort().join('|');
    // Specific canon border geographies
    if(pair === 'village_konoha|village_suna') return 'desert';
    if(pair === 'village_iwa|village_konoha') return 'mountain';
    if(pair === 'village_kiri|village_konoha') return 'sea';
    if(pair === 'village_ame|village_konoha') return 'rain';
    if(pair === 'village_konoha|village_kumo') return 'mountain';
    if(pair === 'village_konoha|village_kusa') return 'plains';
    if(pair === 'village_iwa|village_suna') return 'desert';
    if(pair === 'village_ame|village_suna') return 'river';
    // Fallback to world-map WR regions owned by enemyVillage if available
    try {
      if(typeof WR !== 'undefined' && Array.isArray(WR)){
        for(var i = 0; i < WR.length; i++){
          if(WR[i][3] === enemyVillage && TERRAINS[WR[i][4]]) return WR[i][4];
        }
      }
    } catch(_){}
    return VILLAGE_DEFAULT_TERRAIN[enemyVillage] || 'plains';
  }

  function pickWeatherFor(terrainId, seedStr, useRng){
    var pool = WEATHER_BY_TERRAIN[terrainId] || WEATHER_BY_TERRAIN.plains;
    var idx = useRng ? Math.floor(safeRand() * pool.length) : (hashStr(seedStr) % pool.length);
    return pool[idx % pool.length] || 'clear';
  }

  function pickPlan(seedStr, year, useRng){
    var idx = useRng ? Math.floor(safeRand() * PLAN_IDS.length) : (hashStr(seedStr + ':' + year) % PLAN_IDS.length);
    var pid = PLAN_IDS[idx % PLAN_IDS.length] || 'vanguard_push';
    var p = PLANS[pid];
    return { id: p.id, label: p.label, desc: p.desc, revealed: false, year: year, countered: false };
  }

  function rootState(st){
    var target = st || (typeof S !== 'undefined' ? S : null);
    if(!target || typeof target !== 'object') return null;
    if(!target.warFronts || typeof target.warFronts !== 'object' || Array.isArray(target.warFronts)){
      target.warFronts = { v: WF2_VER, fronts: {} };
    }
    target.warFronts.v = WF2_VER;
    if(!target.warFronts.fronts || typeof target.warFronts.fronts !== 'object' || Array.isArray(target.warFronts.fronts)){
      target.warFronts.fronts = {};
    }
    return target.warFronts;
  }

  function ensureFront(warKey, village, opts){
    opts = opts || {};
    var st = opts.state || (typeof S !== 'undefined' ? S : null);
    var root = rootState(st);
    if(!root) return null;
    var k = frontKey(warKey, village);
    var y = opts.year != null ? Number(opts.year) : safeYear();
    var allyV = opts.allyVillage || (st && st.village) || 'village_konoha';
    var f = root.fronts[k];
    var defaultTer = opts.terrain && TERRAINS[opts.terrain] ? opts.terrain : borderTerrain(allyV, village);
    if(!f || typeof f !== 'object' || Array.isArray(f)){
      f = root.fronts[k] = {
        warKey: String(warKey),
        village: String(village),
        allySupply: 75,
        enemySupply: 75,
        allyMorale: 65,
        enemyMorale: 65,
        intel: 20,
        terrain: defaultTer,
        weather: opts.weather && WEATHER[opts.weather] ? opts.weather : pickWeatherFor(defaultTer, k + ':' + y, false),
        enemyPlan: pickPlan(k, y, false),
        supplyCutTurns: 0,
        lastScoutYear: 0,
        lastRaidYear: 0,
        lastTickYear: 0,
        log: []
      };
    } else {
      // Old-save or partial-object normalization
      f.warKey = String(f.warKey || warKey);
      f.village = String(f.village || village);
      f.allySupply = Math.round(clampN(f.allySupply != null ? f.allySupply : 75, 0, 100));
      f.enemySupply = Math.round(clampN(f.enemySupply != null ? f.enemySupply : 75, 0, 100));
      f.allyMorale = Math.round(clampN(f.allyMorale != null ? f.allyMorale : 65, 0, 100));
      f.enemyMorale = Math.round(clampN(f.enemyMorale != null ? f.enemyMorale : 65, 0, 100));
      f.intel = Math.round(clampN(f.intel != null ? f.intel : 20, 0, 100));
      if(!TERRAINS[f.terrain]) f.terrain = defaultTer;
      if(!WEATHER[f.weather]) f.weather = pickWeatherFor(f.terrain, k + ':' + y, false);
      if(!f.enemyPlan || typeof f.enemyPlan !== 'object' || !PLANS[f.enemyPlan.id]){
        f.enemyPlan = pickPlan(k, y, false);
      } else {
        var pd = PLANS[f.enemyPlan.id];
        f.enemyPlan.label = pd.label;
        f.enemyPlan.desc = pd.desc;
        f.enemyPlan.revealed = !!f.enemyPlan.revealed;
        f.enemyPlan.countered = !!f.enemyPlan.countered;
        if(!isFinite(Number(f.enemyPlan.year))) f.enemyPlan.year = y;
      }
      f.supplyCutTurns = Math.round(clampN(f.supplyCutTurns != null ? f.supplyCutTurns : 0, 0, 10));
      f.lastScoutYear = Number(f.lastScoutYear) || 0;
      f.lastRaidYear = Number(f.lastRaidYear) || 0;
      f.lastTickYear = Number(f.lastTickYear) || 0;
      if(!Array.isArray(f.log)) f.log = [];
      if(f.log.length > 8) f.log = f.log.slice(-8);
    }
    return f;
  }

  function pushFrontLog(f, msg){
    if(!f) return;
    if(!Array.isArray(f.log)) f.log = [];
    f.log.push({ y: safeYear(), t: String(msg) });
    if(f.log.length > 8) f.log.shift();
  }

  function ensureAll(st){
    var target = st || (typeof S !== 'undefined' ? S : null);
    if(!target || typeof target !== 'object') return null;
    var root = rootState(target);
    var y = safeYear();
    var allyV = target.village || 'village_konoha';

    // 1. Canon war fronts in S.wmap
    if(target.wmap && target.wmap.war && target.wmap.s && typeof target.wmap.s === 'object'){
      var wk = 'c:' + target.wmap.war;
      Object.keys(target.wmap.s).forEach(function(v){
        ensureFront(wk, v, { state: target, year: y, allyVillage: allyV });
      });
    }
    // 2. World-map wars in S.world.wars
    if(target.world && Array.isArray(target.world.wars)){
      target.world.wars.forEach(function(x){
        if(!x || !x.fronts || typeof x.fronts !== 'object') return;
        Object.keys(x.fronts).forEach(function(v){
          if(!x.fronts[v] || x.fronts[v].done) return;
          ensureFront(x.id || ('w_' + (x.start || y)), v, { state: target, year: y, allyVillage: allyV });
        });
      });
    }
    // 3. Legacy S.wars entries with bare fronts objects (old saves)
    if(target.wars && typeof target.wars === 'object' && !Array.isArray(target.wars)){
      Object.keys(target.wars).forEach(function(wid){
        var w = target.wars[wid];
        if(w && typeof w === 'object' && w.fronts && typeof w.fronts === 'object'){
          Object.keys(w.fronts).forEach(function(v){
            ensureFront('c:' + wid, v, { state: target, year: y, allyVillage: allyV });
          });
        }
      });
    }
    // Normalize any already-existing entries in S.warFronts.fronts
    Object.keys(root.fronts).forEach(function(k){
      var parts = k.split('|');
      ensureFront(parts[0], parts.slice(1).join('|'), { state: target, year: y, allyVillage: allyV });
    });
    return root;
  }

  function getFront(warKey, village, opts){
    return ensureFront(warKey, village, opts);
  }

  function playerNatures(st){
    var target = st || (typeof S !== 'undefined' ? S : null);
    var out = [];
    try {
      if(typeof libNatures === 'function' && target === S){
        var ln = libNatures();
        if(Array.isArray(ln)) out = ln.slice();
      }
    } catch(_){}
    if(target && target.nature && out.indexOf(target.nature) < 0) out.push(target.nature);
    if(target && target.kg && (target.kg.kg_mokuton || target.kg.kg_wood_release) && out.indexOf('wood') < 0) out.push('wood');
    if(target && target.village && VILLAGE_NATURES[target.village]){
      VILLAGE_NATURES[target.village].forEach(function(n){ if(out.indexOf(n) < 0) out.push(n); });
    }
    return out;
  }

  function enemyNatures(village){
    return (VILLAGE_NATURES[village] || []).slice();
  }

  function hasOverlap(a, b){
    for(var i = 0; i < a.length; i++){
      if(b.indexOf(a[i]) >= 0) return true;
    }
    return false;
  }

  /* Pure battle-odds calculation: terrain, weather, intel, enemyPlan, supply, morale */
  function battleOdds(warKey, village, ctx){
    ctx = ctx || {};
    var f = ensureFront(warKey, village, ctx);
    var st = ctx.state || (typeof S !== 'undefined' ? S : null);
    var ter = TERRAINS[f.terrain] || TERRAINS.plains;
    var wth = WEATHER[f.weather] || WEATHER.clear;
    var pNat = ctx.playerNatures || playerNatures(st);
    var eNat = ctx.enemyNatures || enemyNatures(village);
    var allyV = (st && st.village) || 'village_konoha';

    var pAtk = 0, pDef = 0, eAtk = 0, eDef = 0, pDodge = ter.dodgeMod || 0;
    var breakdown = [];

    // 1. Terrain affinity
    var pTerFit = hasOverlap(pNat, ter.favNatures) || ter.favVillages.indexOf(allyV) >= 0;
    var eTerFit = hasOverlap(eNat, ter.favNatures) || ter.favVillages.indexOf(village) >= 0;
    if(pTerFit){ pAtk += 8; pDef += 6; breakdown.push(ter.icon + ' ' + ter.name + ': home advantage (+8% atk, +6% def)'); }
    if(eTerFit){ eAtk += 8; eDef += 6; breakdown.push(ter.icon + ' ' + ter.name + ': favors enemy (+8% enemy atk/def)'); }

    // 2. Weather affinity & visibility
    if(wth.atkBoostNature){
      if(pNat.indexOf(wth.atkBoostNature) >= 0){ pAtk += 8; breakdown.push(wth.icon + ' ' + wth.name + ': boosts your ' + wth.atkBoostNature + ' (+8% atk)'); }
      if(eNat.indexOf(wth.atkBoostNature) >= 0){ eAtk += 8; breakdown.push(wth.icon + ' ' + wth.name + ': boosts enemy ' + wth.atkBoostNature + ' (+8% enemy atk)'); }
    }
    if(wth.atkNerfNature){
      if(pNat.indexOf(wth.atkNerfNature) >= 0){ pAtk -= 6; breakdown.push(wth.icon + ' ' + wth.name + ': dampens your ' + wth.atkNerfNature + ' (-6% atk)'); }
      if(eNat.indexOf(wth.atkNerfNature) >= 0){ eAtk -= 6; breakdown.push(wth.icon + ' ' + wth.name + ': dampens enemy ' + wth.atkNerfNature + ' (-6% enemy atk)'); }
    }
    if(wth.unscoutedDodge && f.intel < 50){
      pDodge += wth.unscoutedDodge;
      breakdown.push(wth.icon + ' ' + wth.name + ': poor visibility (' + wth.unscoutedDodge + '% dodge)');
    }

    // 3. Intel & enemy plan
    if(f.intel >= 75){ pAtk += 10; pDef += 6; breakdown.push('👁️ High intel (' + f.intel + '): +10% atk, +6% def'); }
    else if(f.intel >= 45){ pAtk += 5; pDef += 3; breakdown.push('👁️ Solid intel (' + f.intel + '): +5% atk, +3% def'); }

    if(f.enemyPlan){
      if(f.enemyPlan.id === 'flank_ambush'){
        if(f.enemyPlan.revealed){ pAtk += 8; eAtk -= 8; breakdown.push('🎯 Countered enemy Flank Ambush (+8% atk, -8% enemy atk)'); }
        else { eAtk += 10; breakdown.push('⚠️ Unseen enemy ambush (+10% enemy atk)'); }
      } else if(f.enemyPlan.id === 'fortify_line'){
        if(f.enemyPlan.revealed){ eDef -= 6; breakdown.push('🎯 Scouted weak seams in Fortified Line (-6% enemy def)'); }
        else { eDef += 10; breakdown.push('🛡️ Enemy entrenched (+10% enemy def)'); }
      } else if(f.enemyPlan.id === 'vanguard_push' && f.enemyPlan.revealed){
        pDef += 6; breakdown.push('🎯 Prepared for enemy Vanguard Push (+6% def)');
      }
    }

    // 4. Supply impact
    if(f.enemySupply < 20){ eAtk -= 18; eDef -= 15; breakdown.push('📦 Enemy starving (' + f.enemySupply + ' supply): -18% enemy atk, -15% enemy def'); }
    else if(f.enemySupply < 40){ eAtk -= 10; eDef -= 8; breakdown.push('📦 Enemy low on supplies (' + f.enemySupply + '): -10% enemy atk, -8% enemy def'); }
    else if(f.enemySupply >= 85){ eAtk += 4; }

    if(f.allySupply < 20){ pAtk -= 15; pDef -= 12; breakdown.push('📦 Your front is starving (' + f.allySupply + ' supply): -15% atk, -12% def'); }
    else if(f.allySupply < 40){ pAtk -= 8; pDef -= 6; breakdown.push('📦 Your front is low on supplies (' + f.allySupply + '): -8% atk, -6% def'); }
    else if(f.allySupply >= 85){ pAtk += 4; pDef += 3; }

    // 5. Morale impact
    if(f.allyMorale >= 80){ pAtk += 6; pDef += 4; breakdown.push('🔥 High allied morale (' + f.allyMorale + '): +6% atk, +4% def'); }
    else if(f.allyMorale < 30){ pAtk -= 8; pDef -= 6; breakdown.push('🥀 Shaken allied morale (' + f.allyMorale + '): -8% atk, -6% def'); }

    if(f.enemyMorale < 30){ eAtk -= 10; eDef -= 8; breakdown.push('🥀 Enemy morale crumbling (' + f.enemyMorale + '): -10% enemy atk, -8% enemy def'); }
    else if(f.enemyMorale >= 80){ eAtk += 5; eDef += 4; }

    var netScore = (pAtk + pDef + pDodge * 0.5) - (eAtk + eDef);
    var winOddsDelta = Math.round(clampN(netScore * 0.6, -35, 35));

    return {
      playerAtkMod: Math.round(pAtk),
      playerDefMod: Math.round(pDef),
      playerDodgeMod: Math.round(pDodge),
      enemyAtkMod: Math.round(eAtk),
      enemyDefMod: Math.round(eDef),
      winOddsDelta: winOddsDelta,
      terrain: ter,
      weather: wth,
      breakdown: breakdown,
      summary: breakdown.length ? breakdown.slice(0, 3).join(' · ') : (ter.icon + ' ' + ter.name + ' · ' + wth.icon + ' ' + wth.name)
    };
  }

  /* Pure yearly drift calculation: supply attrition, morale gap, terrain & weather drag, enemy plan */
  function driftDelta(warKey, village, opts){
    var f = ensureFront(warKey, village, opts);
    var ter = TERRAINS[f.terrain] || TERRAINS.plains;
    var wth = WEATHER[f.weather] || WEATHER.clear;
    var delta = 0;
    var reasons = [];

    // Supply burn from terrain & weather
    var baseBurn = ter.supplyBurn + wth.supplyBurn;
    var enemySupD = -baseBurn + (f.supplyCutTurns > 0 ? -10 : 6);
    var allySupD = -baseBurn + 6;
    var enemyMorD = 0;
    var allyMorD = 0;

    // Enemy plan yearly effect
    if(f.enemyPlan){
      if(f.enemyPlan.id === 'supply_convoy'){
        if(f.supplyCutTurns > 0){
          enemySupD += 2;
          reasons.push('interdicted enemy convoy');
        } else {
          enemySupD += 14;
          reasons.push('enemy convoy reached the front');
        }
      } else if(f.enemyPlan.id === 'vanguard_push'){
        var pushPen = f.enemyPlan.revealed ? -1 : -3;
        delta += pushPen;
        reasons.push(f.enemyPlan.revealed ? 'blunted enemy vanguard push' : 'enemy vanguard push');
      } else if(f.enemyPlan.id === 'night_raid'){
        if(f.enemyPlan.revealed){
          allySupD -= 2;
          enemyMorD -= 4;
          reasons.push('foiled enemy night raid');
        } else {
          allySupD -= 10;
          allyMorD -= 4;
          reasons.push('enemy raided your forward stores');
        }
      }
    }

    // Starvation / supply attrition weakens enemy over time
    if(f.supplyCutTurns > 0){
      delta += 3;
      enemyMorD -= 5;
      reasons.push('enemy supply lines cut');
    }
    if(f.enemySupply < 20){
      delta += 6;
      enemyMorD -= 10;
      reasons.push('enemy front starving');
    } else if(f.enemySupply < 40){
      delta += 3;
      enemyMorD -= 6;
      reasons.push('enemy short on supplies');
    }

    if(f.allySupply < 20){
      delta -= 6;
      allyMorD -= 10;
      reasons.push('your front starving');
    } else if(f.allySupply < 40){
      delta -= 3;
      allyMorD -= 5;
      reasons.push('your front short on supplies');
    }

    // Morale gap
    var morGap = f.allyMorale - f.enemyMorale;
    if(morGap >= 20){ delta += 3; reasons.push('higher morale'); }
    else if(morGap <= -20){ delta -= 3; reasons.push('low morale'); }

    // Terrain & weather front drift modifier
    var combinedScale = ter.driftScale * wth.driftScale;
    delta = (delta + ter.driftMod) * combinedScale;
    if(combinedScale < 0.75) reasons.push(wth.name.toLowerCase() + ' slowed the front');

    return {
      delta: Math.round(clampN(delta, -14, 14)),
      allySupplyDelta: Math.round(allySupD),
      enemySupplyDelta: Math.round(enemySupD),
      allyMoraleDelta: Math.round(allyMorD),
      enemyMoraleDelta: Math.round(enemyMorD),
      driftScale: Number(combinedScale.toFixed(2)),
      reasons: reasons
    };
  }

  /* Scouting operation: raises intel and reveals enemy plans */
  function scoutFront(warKey, village, opts){
    opts = opts || {};
    var f = ensureFront(warKey, village, opts);
    if(!f) return { ok: false, reason: 'No active front' };
    var st = opts.state || (typeof S !== 'undefined' ? S : null);
    var wth = WEATHER[f.weather] || WEATHER.clear;

    // Optional AP cost when run from the War tab
    if(opts.spendAp && typeof wtS === 'function'){
      var wt = wtS();
      if(!wt || wt.ap <= 0) return { ok: false, reason: 'No war actions left this year' };
      wt.ap--;
    }

    var statBonus = 0;
    if(st && st.stats){
      var perc = Number(st.stats.perception || 10);
      var intl = Number(st.stats.intelligence || 10);
      var spd = Number(st.stats.speed || 10);
      statBonus = Math.min(14, Math.floor((perc + intl + spd) / 30));
    }
    var rankBonus = (st && (st.rank === 'anbu' || st.rank === 'kage')) ? 6 : (st && st.rank === 'jonin' ? 4 : 0);
    var gain = Math.round(clampN(22 + statBonus + rankBonus + (wth.scoutMod || 0), 12, 40));

    var beforeIntel = f.intel;
    f.intel = Math.round(clampN(f.intel + gain, 0, 100));
    f.lastScoutYear = safeYear();

    var newlyRevealed = false;
    if(f.enemyPlan && !f.enemyPlan.revealed && (f.intel >= 40 || gain >= 26)){
      f.enemyPlan.revealed = true;
      newlyRevealed = true;
    }

    var msg = 'Scouted ' + (typeof vname === 'function' ? vname(village) : village) + ' front: intel ' + beforeIntel + ' -> ' + f.intel + '.' +
      (f.enemyPlan && f.enemyPlan.revealed ? ' Revealed enemy plan: ' + f.enemyPlan.label + ' (' + f.enemyPlan.desc + ')' : '');
    pushFrontLog(f, msg);
    if(!opts.silent && typeof log === 'function'){
      try { log('👁️ ' + msg, 'good'); } catch(_){}
    }
    return {
      ok: true,
      front: f,
      intelBefore: beforeIntel,
      intelAfter: f.intel,
      intelGain: f.intel - beforeIntel,
      planRevealed: !!(f.enemyPlan && f.enemyPlan.revealed),
      newlyRevealed: newlyRevealed,
      enemyPlan: f.enemyPlan,
      message: msg
    };
  }

  /* Supply-line cutting / store raiding operation: drains enemy supply & weakens them over time */
  function raidSupply(warKey, village, opts){
    opts = opts || {};
    var f = ensureFront(warKey, village, opts);
    if(!f) return { ok: false, reason: 'No active front' };
    var st = opts.state || (typeof S !== 'undefined' ? S : null);

    if(opts.spendAp && typeof wtS === 'function'){
      var wt = wtS();
      if(!wt || wt.ap <= 0) return { ok: false, reason: 'No war actions left this year' };
      wt.ap--;
    }

    var intelBonus = Math.floor(f.intel / 15); // 0..6
    var convoyBonus = (f.enemyPlan && f.enemyPlan.id === 'supply_convoy' && f.enemyPlan.revealed) ? 14 : 0;
    var statBonus = 0;
    if(st && st.stats){
      var spd = Number(st.stats.speed || 10);
      var nin = Number(st.stats.ninjutsu || 10);
      statBonus = Math.min(8, Math.floor((spd + nin) / 35));
    }

    var drain = Math.round(clampN(20 + intelBonus + statBonus + convoyBonus, 16, 46));
    var morDrop = Math.round(clampN(6 + Math.floor(drain / 6), 6, 14));
    var scavenged = Math.round(clampN(4 + Math.floor(drain / 5), 4, 12));

    var beforeSup = f.enemySupply;
    var beforeMor = f.enemyMorale;
    f.enemySupply = Math.round(clampN(f.enemySupply - drain, 0, 100));
    f.enemyMorale = Math.round(clampN(f.enemyMorale - morDrop, 0, 100));
    f.allySupply = Math.round(clampN(f.allySupply + scavenged, 0, 100));
    f.allyMorale = Math.round(clampN(f.allyMorale + 5, 0, 100));
    f.supplyCutTurns = Math.round(clampN((f.supplyCutTurns || 0) + 2, 1, 5));
    f.lastRaidYear = safeYear();

    var msg = 'Raided ' + (typeof vname === 'function' ? vname(village) : village) + ' supply lines: enemy supply ' + beforeSup + ' -> ' + f.enemySupply +
      ', enemy morale ' + beforeMor + ' -> ' + f.enemyMorale + ' (supply cut for ' + f.supplyCutTurns + ' turns).' +
      (convoyBonus > 0 ? ' Ambush on their revealed Supply Convoy!' : '');
    pushFrontLog(f, msg);
    if(!opts.silent && typeof log === 'function'){
      try { log('🔥 ' + msg, 'good'); } catch(_){}
    }
    return {
      ok: true,
      front: f,
      enemySupplyBefore: beforeSup,
      enemySupplyAfter: f.enemySupply,
      supplyDrained: beforeSup - f.enemySupply,
      enemyMoraleBefore: beforeMor,
      enemyMoraleAfter: f.enemyMorale,
      supplyCutTurns: f.supplyCutTurns,
      scavenged: scavenged,
      convoyHit: convoyBonus > 0,
      message: msg
    };
  }

  /* Yearly tick for one front: applies attrition/drift, decays intel slightly, rotates weather & enemy plan */
  function tickFront(warKey, village, opts){
    opts = opts || {};
    var f = ensureFront(warKey, village, opts);
    if(!f) return null;
    var y = opts.year != null ? Number(opts.year) : safeYear();
    if(!opts.force && f.lastTickYear === y){
      return { skipped: true, front: f, delta: 0, reasons: [] };
    }

    var calc = driftDelta(warKey, village, opts);
    f.allySupply = Math.round(clampN(f.allySupply + calc.allySupplyDelta, 0, 100));
    f.enemySupply = Math.round(clampN(f.enemySupply + calc.enemySupplyDelta, 0, 100));
    f.allyMorale = Math.round(clampN(f.allyMorale + calc.allyMoraleDelta, 0, 100));
    f.enemyMorale = Math.round(clampN(f.enemyMorale + calc.enemyMoraleDelta, 0, 100));
    if(f.supplyCutTurns > 0) f.supplyCutTurns = Math.max(0, f.supplyCutTurns - 1);

    // Intel decays gently over a year as enemy units rotate
    f.intel = Math.round(clampN(f.intel - 8, 10, 100));

    // Rotate weather & plan for the new campaign year
    if(!opts.keepWeather){
      f.weather = pickWeatherFor(f.terrain, frontKey(warKey, village) + ':' + y, !opts.deterministic);
    }
    if(!opts.keepPlan){
      f.enemyPlan = pickPlan(frontKey(warKey, village), y, !opts.deterministic);
      if(f.intel >= 75) f.enemyPlan.revealed = true;
    }
    f.lastTickYear = y;

    if(calc.reasons.length){
      pushFrontLog(f, 'Year ' + y + ': ' + calc.reasons.join(', ') + ' (drift ' + (calc.delta >= 0 ? '+' : '') + calc.delta + ')');
    }
    return {
      skipped: false,
      front: f,
      delta: calc.delta,
      calc: calc,
      reasons: calc.reasons
    };
  }

  function tickCanonWar(w, y){
    if(!w || !w.id || typeof wmEnsure !== 'function') return;
    var m = wmEnsure(w);
    if(!m || !m.s) return;
    var wk = 'c:' + w.id;
    Object.keys(m.s).forEach(function(v){
      var res = tickFront(wk, v, { year: y });
      if(res && !res.skipped && res.delta !== 0){
        m.s[v] = Math.round(clampN(m.s[v] + res.delta, 0, 100));
        if(m.why && Array.isArray(m.why[v]) && res.reasons.length && m.why[v].length < 3){
          m.why[v].push(res.reasons[0]);
        }
      }
    });
  }

  function tickWorldWars(y){
    if(typeof wdEnsure !== 'function') return;
    var wd = wdEnsure();
    if(!wd || !Array.isArray(wd.wars)) return;
    wd.wars.forEach(function(x){
      if(!x || !x.fronts) return;
      Object.keys(x.fronts).forEach(function(v){
        var fr = x.fronts[v];
        if(!fr || fr.done) return;
        var res = tickFront(x.id, v, { year: y });
        if(res && !res.skipped && res.delta !== 0){
          fr.s = Math.round(clampN(fr.s + res.delta, 0, 100));
        }
      });
    });
  }

  function summaryText(warKey, village, opts){
    var f = ensureFront(warKey, village, opts);
    if(!f) return '';
    var ter = TERRAINS[f.terrain] || TERRAINS.plains;
    var wth = WEATHER[f.weather] || WEATHER.clear;
    var planStr = (f.enemyPlan && f.enemyPlan.revealed)
      ? ('Plan: ' + f.enemyPlan.label)
      : 'Plan: Unknown';
    return ter.icon + ' ' + ter.name + ' · ' + wth.icon + ' ' + wth.name +
      ' · Supply ' + f.allySupply + '/' + f.enemySupply +
      ' · Morale ' + f.allyMorale + '/' + f.enemyMorale +
      ' · Intel ' + f.intel + ' · ' + planStr +
      (f.supplyCutTurns > 0 ? ' · Enemy supply cut (' + f.supplyCutTurns + 't)' : '');
  }

  function listActive(){
    var out = [];
    if(typeof wtWars === 'function'){
      wtWars().forEach(function(war){
        (war.fronts || []).forEach(function(v){
          out.push(ensureFront(war.k, v));
        });
      });
    }
    return out;
  }

  /* ---------- Minimal, safe integration hooks into existing modules ---------- */

  // 1. Auto-normalize old saves when war/world helpers ensure state
  if(typeof wmEnsure === 'function' && !wmEnsure._wf2){
    var _origWmEnsure = wmEnsure;
    wmEnsure = function(w){
      var m = _origWmEnsure.apply(this, arguments);
      try {
        if(m && m.war && m.s){
          Object.keys(m.s).forEach(function(v){ ensureFront('c:' + m.war, v); });
        }
      } catch(_){}
      return m;
    };
    wmEnsure._wf2 = 1;
  }

  if(typeof wdEnsure === 'function' && !wdEnsure._wf2){
    var _origWdEnsure = wdEnsure;
    wdEnsure = function(){
      var w = _origWdEnsure.apply(this, arguments);
      try {
        if(w && Array.isArray(w.wars)){
          w.wars.forEach(function(x){
            if(!x || !x.fronts) return;
            Object.keys(x.fronts).forEach(function(v){
              if(x.fronts[v] && !x.fronts[v].done) ensureFront(x.id, v);
            });
          });
        }
      } catch(_){}
      return w;
    };
    wdEnsure._wf2 = 1;
  }

  // 2. Yearly front drift hooks (canon wars + world-map wars)
  if(typeof wmStep === 'function' && !wmStep._wf2){
    var _origWmStep = wmStep;
    wmStep = function(w, y){
      var m = _origWmStep.apply(this, arguments);
      try { if(m && w) tickCanonWar(w, y); } catch(e){ if(window.SL_DEBUG) throw e; }
      return m;
    };
    wmStep._wf2 = 1;
    if(window.WF && window.WF.wm) window.WF.wm.step = wmStep;
  }

  if(typeof wdYear === 'function' && !wdYear._wf2){
    var _origWdYear = wdYear;
    wdYear = function(){
      var r = _origWdYear.apply(this, arguments);
      try { if(typeof S !== 'undefined' && S && S.alive) tickWorldWars(safeYear()); }
      catch(e){ if(window.SL_DEBUG) throw e; }
      return r;
    };
    wdYear._wf2 = 1;
  }

  // 3. Battle-odds hook into newCombat for war battles
  if(typeof newCombat === 'function' && !newCombat._wf2){
    var _origNewCombat = newCombat;
    newCombat = function(spec){
      var c = _origNewCombat.apply(this, arguments);
      try {
        var wfSpec = spec && spec.warFront;
        var post = (!wfSpec && spec && spec.kind === 'mission' && /War mission|front/i.test(String(spec.title || '')) && typeof wtPost === 'function')
          ? wtPost() : null;
        var wk = wfSpec ? wfSpec.warKey : (post && post.war ? post.war.k : null);
        var fv = wfSpec ? wfSpec.village : (post ? post.v : null);
        if(wk && fv && c && c.p && c.e){
          var odds = battleOdds(wk, fv);
          if(odds.playerAtkMod) c.p.mods.push({ k:'atk', v:odds.playerAtkMod, t:99, n:'Front conditions', fight:1 });
          if(odds.playerDefMod) c.p.mods.push({ k:'def', v:odds.playerDefMod, t:99, n:'Front conditions', fight:1 });
          if(odds.playerDodgeMod) c.p.mods.push({ k:'dodge', v:odds.playerDodgeMod, t:99, n:'Front terrain/weather', fight:1 });
          if(odds.enemyAtkMod) c.e.mods.push({ k:'atk', v:odds.enemyAtkMod, t:99, n:'Front conditions', fight:1 });
          if(odds.enemyDefMod) c.e.mods.push({ k:'def', v:odds.enemyDefMod, t:99, n:'Front conditions', fight:1 });
          if(Array.isArray(c.log)) c.log.push('🗺️ ' + odds.summary);
        }
      } catch(e){ if(window.SL_DEBUG) throw e; }
      return c;
    };
    newCombat._wf2 = 1;
    try { if(typeof combatAPI !== 'undefined' && combatAPI) combatAPI.newCombat = newCombat; if(window.ShinobiLife && window.ShinobiLife.combat) window.ShinobiLife.combat.newCombat = newCombat; } catch(_){}
  }

  // 4. Battle outcome morale/supply feedback on wtAttackEnd
  if(typeof wtAttackEnd === 'function' && !wtAttackEnd._wf2){
    var _origWtAttackEnd = wtAttackEnd;
    wtAttackEnd = function(war, v, r, res){
      var out = _origWtAttackEnd.apply(this, arguments);
      try {
        if(war && v){
          var f = ensureFront(war.k, v);
          if(f){
            if(res === 'win'){
              f.allyMorale = Math.round(clampN(f.allyMorale + 6, 0, 100));
              f.enemyMorale = Math.round(clampN(f.enemyMorale - 8, 0, 100));
              f.enemySupply = Math.round(clampN(f.enemySupply - 5, 0, 100));
            } else if(res === 'lose'){
              f.allyMorale = Math.round(clampN(f.allyMorale - 6, 0, 100));
              f.enemyMorale = Math.round(clampN(f.enemyMorale + 5, 0, 100));
            }
          }
        }
      } catch(_){}
      return out;
    };
    wtAttackEnd._wf2 = 1;
    if(window.WT) window.WT.attackEnd = wtAttackEnd;
  }

  // 5. Minimal War-tab UI summary & scouting / supply-raid actions (reusing existing card/muted/act helpers)
  if(typeof wtHTML === 'function' && !wtHTML._wf2){
    var _origWtHTML = wtHTML;
    wtHTML = function(){
      var h = _origWtHTML.apply(this, arguments);
      try {
        var p = typeof wtPost === 'function' ? wtPost() : null;
        if(p && p.war && p.v){
          var f = ensureFront(p.war.k, p.v);
          var t = typeof wtS === 'function' ? wtS() : null;
          var noAp = !t || t.ap <= 0;
          var odds = battleOdds(p.war.k, p.v);
          var escFn = typeof esc === 'function' ? esc : function(x){ return String(x); };
          var actFn = typeof act === 'function' ? act : null;
          var block = '<div class="card"><b>🗺️ Front conditions</b>' +
            '<div class="muted">' + escFn(summaryText(p.war.k, p.v)) + '</div>' +
            '<div class="muted" style="font-size:12px">Battle odds modifier: ' + (odds.winOddsDelta >= 0 ? '+' : '') + odds.winOddsDelta + '% · ' + escFn(odds.summary) + '</div>' +
            '</div>';
          if(actFn){
            block += actFn('wt', 'wf2scout|' + p.war.k + '|' + p.v, '👁️ Scout front & enemy plans',
              noAp ? 'No war actions left this year' : 'Raise intel (' + f.intel + '/100) and uncover enemy plans · 1 war action', noAp);
            block += actFn('wt', 'wf2raid|' + p.war.k + '|' + p.v, '🔥 Cut supply lines & raid stores',
              noAp ? 'No war actions left this year' : 'Drain enemy supply (' + f.enemySupply + '/100) to weaken them over time · 1 war action', noAp);
          }
          var anchor = '<h3>🗺️ Where to attack</h3>';
          if(h.indexOf(anchor) >= 0) h = h.replace(anchor, block + anchor);
          else h += block;
        }
      } catch(e){ if(window.SL_DEBUG) throw e; }
      return h;
    };
    wtHTML._wf2 = 1;
    if(window.WT) window.WT.html = wtHTML;
  }

  if(typeof wtAct === 'function' && !wtAct._wf2){
    var _origWtAct = wtAct;
    wtAct = function(g){
      var parts = String(g || '').split('|');
      if(parts[0] === 'wf2scout' && parts[1] && parts[2]){
        scoutFront(parts[1], parts[2], { spendAp: true });
        if(typeof save === 'function') save();
        if(typeof render === 'function') render();
        return;
      }
      if(parts[0] === 'wf2raid' && parts[1] && parts[2]){
        raidSupply(parts[1], parts[2], { spendAp: true });
        if(typeof save === 'function') save();
        if(typeof render === 'function') render();
        return;
      }
      return _origWtAct.apply(this, arguments);
    };
    wtAct._wf2 = 1;
    if(window.WT) window.WT.act = wtAct;
  }

  var api = {
    version: WF2_VER,
    TERRAINS: TERRAINS,
    WEATHER: WEATHER,
    PLANS: PLANS,
    frontKey: frontKey,
    borderTerrain: borderTerrain,
    ensureAll: ensureAll,
    ensureFront: ensureFront,
    getFront: getFront,
    battleOdds: battleOdds,
    driftDelta: driftDelta,
    scoutFront: scoutFront,
    raidSupply: raidSupply,
    cutSupplyLines: raidSupply,
    tickFront: tickFront,
    tickCanonWar: tickCanonWar,
    tickWorldWars: tickWorldWars,
    summaryText: summaryText,
    listActive: listActive
  };

  window.WarFronts = api;
  if(window.ShinobiLife && typeof window.ShinobiLife === 'object'){
    window.ShinobiLife.warFronts = api;
  }
})();
