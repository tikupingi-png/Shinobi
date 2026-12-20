/* ---------- Shindai Quest Engine Phase 1 (v0.5.176) ----------
   Lazy-loaded timeline packs (quests/*.json), save-safe S.quests & S.qCredits,
   once-only reward ledger, anti-softlock guard, clean pacing caps,
   dynamic mid-quest awakenings (AWK-01), World Map scroll markers & mobile Journal UI. */
(function(){
  var Q_VER = 1;
  var Q_CAPS = { main: 1, character_arc: 2, pinnacle: 1, board: 3, saveable_canon_death: 2, clan_uprising: 1, legendary_hunt: 2 };
  var Q_SHOP = [
    { id: 'qc_scroll_xp', name: 'Tactical Field Scroll', cost: 8, desc: '+250 XP & +2 Intelligence', apply: function(s){ s.xp=(s.xp||0)+250; s.stats.intelligence=(s.stats.intelligence||10)+2; } },
    { id: 'qc_ryo_stipend', name: 'Daimyō Commission Writ', cost: 6, desc: '+600 ryō & +5 Village Reputation', apply: function(s){ s.ryo=(s.ryo||0)+600; s.rep=(s.rep||0)+5; } },
    { id: 'qc_sp_manual', name: 'Forbidden Training Manual', cost: 15, desc: '+2 Skill Points (SP)', apply: function(s){ s.sp=(s.sp||0)+2; } }
  ];

  var PACK_URLS = {
    arcs_shisui: 'quests/arcs-shisui.json',
    pinnacles: 'quests/pinnacles.json?v=182',
    board: 'quests/board.json',
    ws: 'quests/ws.json',
    found: 'quests/found.json',
    ww1: 'quests/ww1.json',
    ww2: 'quests/ww2.json',
    war3: 'quests/war3.json',
    mass: 'quests/mass.json',
    naruto: 'quests/naruto.json',
    saveable_deaths: 'quests/saveable-deaths.json',
    mist_quests: 'quests/mist-quests.json',
    village_quests: 'quests/village-quests.json',
    extended_family: 'quests/extended-family.json'
  };

  var PACK_CACHE = {};
  var PACK_INFLIGHT = {};
  var Q_UI = { tab: 'active', activeQuestId: null, lastAwakening: null, lastOutcome: null };

  function timelineIdFor(s){
    s = s || S;
    if(!s) return 'naruto';
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by != null ? s.by : 62) + (s.age || 0));
    if(y < 0 || (s.ws && s.ws.on && s.ws.endless)) return 'ws';
    if(y <= 15) return 'found';
    if(y <= 23) return 'ww1';
    if(y <= 51) return 'ww2';
    if(y <= 57) return 'war3';
    if(y <= 74) return 'mass';
    return 'naruto';
  }

  function ensureQuests(s){
    s = s || S;
    if(!s) return null;
    if(!s.quests || typeof s.quests !== 'object'){
      s.quests = {
        v: Q_VER,
        active: {},
        resolved: {},
        flags: {},
        claimedRewards: {},
        awakenings: {},
        boardYear: null,
        boardDoneThisYear: {},
        pendingBeats: [],
        lastModalYear: null,
        consequences: []
      };
    }
    var q = s.quests;
    q.v = Q_VER;
    if(!q.active || typeof q.active !== 'object') q.active = {};
    if(!q.resolved || typeof q.resolved !== 'object') q.resolved = {};
    if(!q.flags || typeof q.flags !== 'object') q.flags = {};
    if(!q.claimedRewards || typeof q.claimedRewards !== 'object') q.claimedRewards = {};
    if(!q.awakenings || typeof q.awakenings !== 'object') q.awakenings = {};
    if(!q.boardDoneThisYear || typeof q.boardDoneThisYear !== 'object') q.boardDoneThisYear = {};
    if(!Array.isArray(q.pendingBeats)) q.pendingBeats = [];
    if(!Array.isArray(q.consequences)) q.consequences = [];
    if(typeof s.qCredits !== 'number' || isNaN(s.qCredits)) s.qCredits = 0;
    return q;
  }

  function offlineFallbackPack(key){
    return { packId: key, quests: [], awakenings: {}, _fallback: true };
  }

  function loadPack(key){
    if(PACK_CACHE[key]) return Promise.resolve(PACK_CACHE[key]);
    if(PACK_INFLIGHT[key]) return PACK_INFLIGHT[key];
    var url = PACK_URLS[key];
    if(!url) return Promise.resolve(offlineFallbackPack(key));
    if(typeof window !== 'undefined' && typeof window.__Q_PACK_LOADER__ === 'function'){
      var p0 = Promise.resolve(window.__Q_PACK_LOADER__(key, url)).then(function(data){
        PACK_CACHE[key] = normalizePack(key,data || offlineFallbackPack(key));
        delete PACK_INFLIGHT[key];
        return PACK_CACHE[key];
      }, function(){
        delete PACK_INFLIGHT[key];
        PACK_CACHE[key] = normalizePack(key,offlineFallbackPack(key));
        return PACK_CACHE[key];
      });
      PACK_INFLIGHT[key] = p0;
      return p0;
    }
    if(typeof fetch !== 'function' || (typeof location !== 'undefined' && location.protocol === 'file:')){
      PACK_CACHE[key] = normalizePack(key,offlineFallbackPack(key));
      return Promise.resolve(PACK_CACHE[key]);
    }
    var p = fetch(url, { cache: 'default' }).then(function(r){
      if(!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function(data){
      PACK_CACHE[key] = normalizePack(key, data); if(key === 'extended_family' || key === 'saveable_deaths') syncBridgeFromCache();
      delete PACK_INFLIGHT[key];
      return data;
    }).catch(function(){
      delete PACK_INFLIGHT[key];
      PACK_CACHE[key] = normalizePack(key,offlineFallbackPack(key));
      return PACK_CACHE[key];
    });
    PACK_INFLIGHT[key] = p;
    return p;
  }

  function normTl(t){
    if(!t) return t;
    var x = String(t).toLowerCase();
    return x === 'warring' ? 'ws' : x;
  }

  function normalizeQuestDef(q){
    if(!q || typeof q !== 'object') return q;
    if(!q.portrait){
      q.portrait = q.portraitSlug || q.preferredPortraitSlug || q.portraitId || (Array.isArray(q.targetNpcIds) && q.targetNpcIds[0]) || null;
    }
    if(q.category === 'saveable_canon_death' || (Array.isArray(q.steps) && !Array.isArray(q.scenes))){
      q._isSaveableDeath = true;
      if(Array.isArray(q.steps) && !Array.isArray(q.scenes)){
        q.scenes = q.steps.map(function(st, idx){
          var nextId = idx < q.steps.length - 1 ? q.steps[idx + 1].id : null;
          var choices = (st.choices || []).map(function(ch){
            var c = Object.assign({}, ch);
            if(nextId && !c.nextScene) c.nextScene = nextId;
            return c;
          });
          return { id: st.id, title: st.title, prompt: st.prompt, choices: choices };
        });
      }
    }
    return q;
  }

  function syncBridgeFromCache(){
    if(typeof window === 'undefined' || !window.QBRIDGE || typeof window.QBRIDGE.init !== 'function') return;
    var opts = { ledger: window.WLEDGER, questEngine: Q_API, registerIntoQuests: false };
    if(PACK_CACHE.extended_family) opts.familyGraph = PACK_CACHE.extended_family;
    if(PACK_CACHE.saveable_deaths) opts.saveableDeaths = PACK_CACHE.saveable_deaths;
    if(opts.familyGraph || opts.saveableDeaths){
      try { window.QBRIDGE.init(opts); } catch(e){}
    }
  }

  // Ten local campaigns per era. Chapters use stable IDs across saves.
  const districts = {
    ws:'Naka Ford|Cedar Stockade|Banner Hill|Salt Trail|Reed Ferry|Clay Keep|Border Shrine|Winter Camp|Red Gorge|Truce Field',
    found:'First Gate|Charter Hall|Timber Yard|Academy Grounds|Treaty Bridge|Village Well|Founders Hill|Market Lane|Stone Quarry|Council Steps',
    ww1:'Signal Post|Eastern Front|Ration Depot|Field Hospital|Retreat Road|Ash Bridge|Armistice Hall|Watchtower|Shelter Ridge|Veterans Camp',
    ww2:'Rain Canal|Flood Shelter|Orphan House|Antidote Lab|Drowned Plaza|Neutral Pier|Drain Tunnel|Marsh Camp|Grey Border|Rain Bell',
    war3:'Kannabi Approach|Supply Spur|Stone Front|Relay Station|Cloud Pass|Grass Border|Medic Tent|Ravine Post|Broken Viaduct|Ceasefire Camp',
    mass:'Police Quarter|Night Market|Records Hall|Patrol Gate|Quiet Shrine|Council Annex|Old Precinct|South Wall|Empty Court|Memorial Lane',
    naruto:'Exam Arena|Training Field|Forest Gate|Wave Pier|Sand Embassy|Mission Desk|Rebuilt Ward|Border Inn|Summit Road|Alliance Camp'
  };
  const threads = [
    'The Lost Courier|A messenger missed the evening bell. A torn sandal lies beside the stream.|Follow the wet prints|Question the ferryman|A whistle answers from under a cart.|Lift the axle|Call the drivers over|The courier crawls free with a broken dispatch seal.|Deliver it unopened|Ask for a witness',
    'Two Seals|Two orders carry the same serial number. One closes the road.|Compare the wax|Visit the clerk|A second stamp turns up in a bread tin.|Make a rubbing|Bring in the baker|The stamp belongs to a relief team denied a permit.|Issue a temporary pass|Demand a hearing',
    'Short Measure|The rice jars are half empty although the ledger balances.|Weigh the jars|Walk the delivery route|A line of grain leads to an unmarked shelter.|Count the beds|Find the quartermaster|There are twelve mouths missing from the rolls.|Split your ration|Rewrite the rolls',
    'The Quiet Bell|The alarm rope moves without a sound. The clapper is wrapped in wool.|Inspect the knots|Find the watch captain|A scout signals that strangers are listening for the bell.|Set a lantern code|Send runners|A patrol returns early and needs a signal.|Flash a warning|Meet them outside',
    'Borrowed Names|A visitor carries papers issued in your name.|Shadow the visitor|Challenge the signature|The visitor is leading displaced families through a checkpoint.|Check their destination|Find a sponsor|The guard wants someone to answer for the papers.|Stand surety|Expose the forgery',
    'Bitter Water|Three households report a metallic taste in the water.|Test the cistern|Trace the upstream channel|A storm has washed dye into a feeder ditch.|Divert the flow|Close the sluice|The dyers offer their last clean barrels.|Take them to the clinic|Open a public tap',
    'A Seat Between|Two patrols claim the same rest house. Neither will leave.|Read the lease|Hear both captains|The owner quietly shows you a third claim from the medics.|Inspect the ward|Check the signatures|The lease expires tonight.|Reserve the ward|Propose rotating shifts',
    'Lantern Drift|A string of floating lights marks a route absent from every chart.|Sketch the pattern|Follow the bank|A boatman is guiding travelers around a collapsed path.|Survey the detour|Ride the crossing|A toll collector arrives with a chain.|Buy passage for all|Appeal to the wardens',
    'The Unsent Letter|A sealed apology turns up inside a war ledger.|Find the author|Trace the recipient|Both families have been waiting years for an answer.|Arrange a meeting|Offer to mediate|One family asks for a public apology.|Invite witnesses|Keep the meeting private',
    'Terms of Peace|A delegation arrives with a blank treaty and a single pen.|Draft a border clause|Start with safe passage|The delegates refuse to sign until the missing are counted.|Open the registers|Call a roll in the square|Two names appear on both sides.|Recognize dual ties|Offer neutral custody'
  ];
  const pressures={
    ws:'Rival clans have declared a one-hour truce.',
    found:'The new village has yet to agree on a common law.',
    ww1:'The army is pulling back and the roads close tonight.',
    ww2:'Three days of rain have cut off the relief teams.',
    war3:'The last supply convoy leaves before dawn.',
    mass:'Plainclothes patrols are recording every visitor.',
    naruto:'Foreign observers are assessing the village response.'
  };
  function campaigns(key){
    if(!Object.hasOwnProperty.call(districts,key)) return [];
    return districts[key].split('|').flatMap((place,i)=>threads.map((_,j)=>{
      const [name,start,a,b,mid,c,d,end,e,f]=threads[(j+i)%10].split('|');
      const base='field-'+key+'-'+i+'-', id=base+j;
      const scene=(n,p,x,y,next)=>({id:n,prompt:p,choices:[x,y].map((label,k)=>({
        id:n+k,label,nextScene:next && next[k],passText:label+'. '+(next?'':k?'The guild pays your fee.':'The district records your service.'),
        ...(next?{}:{flags:{[id+'.public']:!k},rewards:{qc:2,xp:60+j*10,...(k?{ryo:150}:{rep:1})}})
      }))});
      return {id,title:place+' · '+name,category:'character_arc',timeline:key,landmark:place,
        premise:pressures[key]+" "+start,minAge:6+i,requiresQuest:j?base+(j-1):null,
        minStats:i>=6?{intelligence:12+i}:null,minRank:i>=4?'genin':null,
        scenes:[
          scene('lead',place+' — '+start,a,b,['trail','talk']),
          scene('trail',a+'. A child points out a shortcut through a locked yard.','Ask the owner for a key','Climb the wall',['help','alone']),
          scene('talk',b+'. A local offers to guide you in exchange for anonymity.','Promise discretion','Keep your own counsel',['help','alone']),
          scene('help','With local help you arrive before sunset. '+mid,c,d,['proof','voice']),
          scene('alone','You arrive alone as the lanterns go out. '+mid,c,d,['proof','voice']),
          scene('proof',c+'. The night watch asks for a written account.','File a signed report','Leave an anonymous note',['open','quiet']),
          scene('voice',d+'. A crowd gathers to hear your findings.','Speak to everyone','Take the elders aside',['open','quiet']),
          scene('open','With the district watching, you must decide. '+end,e+' · +1 reputation',f+' · 150 ryō'),
          scene('quiet','Behind closed doors, one last detail emerges. '+end,e+' · +1 reputation',f+' · 150 ryō')
        ]};
    }));
  }
  function normalizePack(key, data){
    if(Object.prototype.hasOwnProperty.call(districts,key)){
      const existing=(data && data.quests)||[];
      const ids=new Set(existing.map(q=>q.id));
      data=Object.assign({},data,{quests:existing.concat(campaigns(key).filter(q=>!ids.has(q.id)))});
    }
    if(data && Array.isArray(data.quests)){
      data.quests = data.quests.map(normalizeQuestDef);
    }
    return data;
  }
  function loadAllForCurrentEra(s){
    var tl = timelineIdFor(s || S);
    var keys = ['board', 'pinnacles', tl, 'saveable_deaths', 'mist_quests', 'village_quests', 'extended_family'];
    if(tl === 'mass' || tl === 'naruto') keys.push('arcs_shisui');
    return Promise.all(keys.map(loadPack)).then(function(packs){
      return { timeline: tl, loaded: keys, count: allQuests().length };
    });
  }

  function registerPack(key, data){
    if(key && data){
      PACK_CACHE[key] = normalizePack(key, data);
      if(key === 'extended_family' || key === 'saveable_deaths') syncBridgeFromCache();
    }
  }

  function allQuests(){
    var out = [], seen = {};
    Object.keys(PACK_CACHE).forEach(function(k){
      var p = PACK_CACHE[k];
      if(p && Array.isArray(p.quests)){
        p.quests.forEach(function(q){
          if(q && q.id && !seen[q.id]){ seen[q.id] = 1; out.push(q); }
        });
      }
    });
    return out;
  }

  function getQuest(id){
    var list = allQuests();
    for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i];
    return null;
  }

  function getAwakeningDef(awkId){
    var ks = Object.keys(PACK_CACHE);
    for(var i = 0; i < ks.length; i++){
      var p = PACK_CACHE[ks[i]];
      if(p && p.awakenings && p.awakenings[awkId]) return p.awakenings[awkId];
    }
    return null;
  }

  function isPlayerRogue(s){
    s = s || S;
    if(!s) return false;
    return !!((s.rogue && (typeof s.rogue === 'boolean' ? s.rogue : !!(s.rogue.on || s.rogue.active))) || (s.flags && (s.flags.rogue || s.flags.missing_nin)) || s.rank === 'missing' || s.village === 'rogue');
  }

  function isActorDead(charId, s){
    s = s || S;
    if(!s || !charId) return false;
    if(s.npc && s.npc[charId] && (s.npc[charId].alive === false || s.npc[charId].dead)) return true;
    if(s.quests && s.quests.flags && s.quests.flags['dead.' + charId]) return true;
    if(typeof window !== 'undefined' && window.WLEDGER && typeof window.WLEDGER.isDead === 'function' && window.WLEDGER.isDead(charId)) return true;
    return false;
  }

  function activeSlotCounts(s){
    var q = ensureQuests(s || S);
    var c = { main: 0, character_arc: 0, pinnacle: 0, board: 0, saveable_canon_death: 0, clan_uprising: 0, legendary_hunt: 0 };
    if(!q) return c;
    Object.keys(q.active).forEach(function(id){
      var def = getQuest(id);
      var cat = (def && def.category) || q.active[id].category || 'board';
      if(c[cat] != null) c[cat]++;
    });
    return c;
  }

  function questEligibility(def, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!def || !s || !q) return { ok: false, reason: 'No active life.' };
    if(q.active[def.id]) return { ok: false, status: 'active', reason: 'Already active.' };
    var isBoard = def.category === 'board';
    if(!isBoard && q.resolved[def.id]) return { ok: false, status: 'resolved', reason: 'Already completed.' };
    var tl = timelineIdFor(s);
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by != null ? s.by : 62) + (s.age || 0));
    var ntl = normTl(tl);
    if(def.timelines && def.timelines.map(normTl).indexOf(ntl) < 0){
      return { ok: false, status: 'locked', reason: 'Available in ' + def.timelines.join(', ') + ' era.' };
    }
    if(def.timeline && normTl(def.timeline) !== ntl){
      return { ok: false, status: 'locked', reason: 'Requires ' + def.timeline + ' era.' };
    }
    if(!def.scenes?.[0]?.choices?.length) return {ok:false,status:'locked',reason:'Missing quest scene.'};
    if(def.minRank!=null && !(RANK_IDX[s.rank]>= (typeof def.minRank==='number'?def.minRank:RANK_IDX[def.minRank]))) return {ok:false,status:'locked',reason:'Requires rank '+def.minRank};
    if(def.clan && def.clan!==s.clan) return {ok:false,status:'locked',reason:'Requires clan '+def.clan};
    if(def.village && s.village !== def.village){
      return { ok: false, status: 'locked', reason: 'Requires ' + def.village.replace(/^village_/, '') + ' village affiliation.' };
    }
    if(def.gating && Array.isArray(def.gating.clanIds) && def.gating.clanIds.length){
      if(def.gating.clanIds.indexOf(s.clan) < 0){
        return { ok: false, status: 'locked', reason: 'Requires ' + def.gating.clanIds.join(' or ').replace(/clan_/g, '') + ' clan.' };
      }
    }
    if(def.prerequisites){
      if(Array.isArray(def.prerequisites.completedQuests)){
        for(var pq = 0; pq < def.prerequisites.completedQuests.length; pq++){
          if(!q.resolved[def.prerequisites.completedQuests[pq]]){
            return { ok: false, status: 'locked', reason: 'Complete ' + def.prerequisites.completedQuests[pq] + ' first.' };
          }
        }
      }
      var wlEvents = Object.assign({},q.flags,s.ledger && s.ledger.flags);
      if(Array.isArray(def.prerequisites.worldLedgerNot)){
        for(var wn = 0; wn < def.prerequisites.worldLedgerNot.length; wn++){
          if(wlEvents[def.prerequisites.worldLedgerNot[wn]]){
            return { ok: false, status: 'locked', reason: 'World history diverged (' + def.prerequisites.worldLedgerNot[wn] + ').' };
          }
        }
      }
      if(Array.isArray(def.prerequisites.worldLedgerAll)){
        for(var wa = 0; wa < def.prerequisites.worldLedgerAll.length; wa++){
          if(!wlEvents[def.prerequisites.worldLedgerAll[wa]]){
            return { ok: false, status: 'locked', reason: 'Requires world milestone: ' + def.prerequisites.worldLedgerAll[wa] + '.' };
          }
        }
      }
    }
    if(def.allowStranger === false || (Array.isArray(def.requiresConnection) && def.requiresConnection.length)){
      if(typeof window !== 'undefined' && window.QBRIDGE && typeof window.QBRIDGE.canTriggerSaveableDeath === 'function'){
        var scdRes = window.QBRIDGE.canTriggerSaveableDeath(s, def.id, { ignoreYear: false });
        if(!scdRes.eligible){
          return { ok: false, status: 'locked', reason: scdRes.reason === 'no_connection_stranger_blocked' ? 'Requires family, clan, or close bond (60+).' : (scdRes.reason || 'Connection required.') };
        }
      }
    }
    if(def.yearMin != null && y < def.yearMin){
      return { ok: false, status: 'locked', reason: 'Opens in Year ' + def.yearMin + ' (now Year ' + y + ').' };
    }
    if(def.id==='WS-PACT' && !canDecidePact(s))return {ok:false,status:'locked',reason:'The founding decision has passed.'};
    if(def.id==='WS-AFTER' && !(s.ws&&s.ws.endless))return {ok:false,status:'locked',reason:'Requires the independent clans ending.'};
    if(def.yearMax != null && y > def.yearMax){
      return { ok: false, status: 'locked', reason: 'Era window closed (Year ' + def.yearMax + ').' };
    }
    if(def.minAge != null && (s.age || 0) < def.minAge){
      return { ok: false, status: 'locked', reason: 'Requires Age ' + def.minAge + '+ (now ' + (s.age || 0) + ').' };
    }
    if(def.minLevel != null && (s.level || 1) < def.minLevel){
      return { ok: false, status: 'locked', reason: 'Requires Level ' + def.minLevel + '+ (now ' + (s.level || 1) + ').' };
    }
    if(def.requiresQuest && !q.resolved[def.requiresQuest]){
      return { ok: false, status: 'locked', reason: 'Complete ' + def.requiresQuest + ' first.' };
    }
    if(def.requiresLoyal && isPlayerRogue(s)){
      return { ok: false, status: 'locked', reason: 'Requires loyal village standing.' };
    }
    if(def.clanOrKg){
      var hasClan = def.clanOrKg.clan && s.clan === def.clanOrKg.clan;
      var hasKg = def.clanOrKg.kg && s.kg && s.kg[def.clanOrKg.kg];
      if(!hasClan && !hasKg){
        return { ok: false, status: 'locked', reason: 'Requires Uchiha bloodline or Sharingan.' };
      }
    }
    if(def.minStats){
      var sk = Object.keys(def.minStats);
      for(var i = 0; i < sk.length; i++){
        var k = sk[i], need = def.minStats[k], have = (s.stats && s.stats[k]) || 0;
        if(have < need){
          return { ok: false, status: 'locked', reason: 'Requires ' + k + ' ' + need + '+ (now ' + have + ').' };
        }
      }
    }
    if(Array.isArray(def.actors)){
      for(var a = 0; a < def.actors.length; a++){
        if(def.actors[a].required && isActorDead(def.actors[a].charId, s) && !def.aftermathBranch){
          return { ok: false, status: 'locked', reason: 'Key character is deceased.' };
        }
      }
    }
    var counts = activeSlotCounts(s);
    var cat = def.category || 'board';
    if(Q_CAPS[cat] != null && counts[cat] >= Q_CAPS[cat]){
      return { ok: false, status: 'capped', reason: 'Active ' + cat.replace('_', ' ') + ' slot full (' + counts[cat] + '/' + Q_CAPS[cat] + ').' };
    }
    return { ok: true, status: 'ready', reason: '' };
  }

  function statusOf(def, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!def || !q) return 'locked';
    if(q.active[def.id]) return 'active';
    if(def.category !== 'board' && q.resolved[def.id]) return 'resolved';
    var e = questEligibility(def, s);
    return e.ok ? 'ready' : (e.status || 'locked');
  }

  function claimRewards(questId, rewardKey, rw, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!rw || !q) return null;
    var key = questId + ':' + rewardKey;
    if(q.claimedRewards[key]) return { duplicate: true, key: key };
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    var entry = { key: key, year: y, age: s.age || 0, qc: 0, xp: 0, ryo: 0, rep: 0, techs: [] };
    if(rw.qc){ s.qCredits = (s.qCredits || 0) + rw.qc; entry.qc = rw.qc; }
    if(rw.xp){
      if(typeof addXP === 'function') addXP(rw.xp);
      else s.xp = (s.xp || 0) + rw.xp;
      entry.xp = rw.xp;
    }
    if(rw.ryo){ s.ryo = (s.ryo || 0) + rw.ryo; entry.ryo = rw.ryo; }
    if(rw.rep){ s.rep = (s.rep || 0) + rw.rep; entry.rep = rw.rep; }
    if(rw.tech){
      if(rw.tech==='ptq_hiraishin'){
        s.learned=s.learned||{};s.learned.sg_ftg_mark=1;s.learned.sg_ftg_core=1;
      }
      if(!s.learned) s.learned = {};
      if(!s.flags) s.flags = {};
      if(!s.learned[rw.tech]){
        s.learned[rw.tech] = 1;
        s.flags['tech_' + rw.tech] = true;
        entry.techs.push(rw.tech==='ptq_hiraishin'?'Flying Thunder God':(typeof OPEN_BY_ID!=='undefined'&&OPEN_BY_ID[rw.tech]?.name)||rw.tech);
        if(typeof sgSync==='function'&&s===S)sgSync();
      } else {
        // Duplicate-reward guard: grant bonus XP + 1 QC instead of double-unlocking
        s.qCredits = (s.qCredits || 0) + 1;
        s.xp = (s.xp || 0) + 90;
        entry.qc += 1; entry.xp += 90;
      }
    }
    if(rw.title){
      if(!s.flags) s.flags = {};
      s.flags['title_' + questId] = rw.title;
    }
    q.claimedRewards[key] = entry;
    return entry;
  }

  function applyRelDeltas(deltas, s){
    s = s || S;
    if(!deltas || !s) return;
    if(!s.npc) s.npc = {};
    Object.keys(deltas).forEach(function(cid){
      if(!s.npc[cid]) s.npc[cid] = { rel: 0, alive: true, met: true };
      s.npc[cid].met = true;
      s.npc[cid].rel = Math.max(-100, Math.min(100, (s.npc[cid].rel || 0) + deltas[cid]));
    });
  }

  function triggerAwakening(awkId, questId, s){
    s = s || S;
    var q = ensureQuests(s);
    var def = getAwakeningDef(awkId);
    if(!def || !q) return null;
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    var outcome = { id: awkId, name: def.name, mode: 'non_clan', prose: def.nonClanProse, reaction: def.shisuiReaction || '', effectText: '' };
    if(awkId === 'AWK-01'){
      if(!s.kg) s.kg = {};
      if(s.clan === 'clan_uchiha' || (s.blood && s.blood.clan_uchiha)){
        var cur = s.kg.kg_sharingan;
        if(!cur || !cur.stage){
          s.kg.kg_sharingan = { stage: 1, mastery: 10 };
          outcome.mode = 'awakened_1tomoe';
          outcome.prose = def.sensoryProse;
          outcome.effectText = 'Awakened Sharingan (1-Tomoe) permanently!';
        } else if(cur.stage === 1){
          cur.stage = 2;
          cur.mastery = Math.max(cur.mastery || 0, 30);
          outcome.mode = 'evolved_2tomoe';
          outcome.prose = def.evolveProse;
          outcome.effectText = 'Sharingan evolved to 2-Tomoe!';
        } else {
          s.stats.genjutsu = (s.stats.genjutsu || 10) + 3;
          s.stats.speed = (s.stats.speed || 10) + 3;
          outcome.mode = 'already_owned_bonus';
          outcome.prose = def.alreadyMaxProse;
          outcome.effectText = 'Blood-Awakened Ocular Clarity (+3 Genjutsu, +3 Speed)';
        }
      } else {
        s.stats.speed = (s.stats.speed || 10) + 3;
        s.stats.taijutsu = (s.stats.taijutsu || 10) + 3;
        outcome.mode = 'non_clan';
        outcome.prose = def.nonClanProse;
        outcome.effectText = 'Combat-Sharpened Reflexes (+3 Speed, +3 Taijutsu)';
      }
    }
    q.awakenings[awkId] = { year: y, age: s.age || 0, questId: questId, mode: outcome.mode };
    q.consequences.push({ year: y, age: s.age || 0, questId: questId, text: 'Awakening ' + awkId + ': ' + outcome.effectText });
    if(typeof log === 'function') log('👁️ ' + outcome.effectText, 'good');
    return outcome;
  }

  function acceptQuest(questId, s){
    s = s || S;
    var q = ensureQuests(s);
    var def = getQuest(questId);
    if(!def || !q) return { ok: false, reason: 'Quest not found.' };
    var elig = questEligibility(def, s);
    if(!elig.ok) return elig;
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    var startScene = def.scenes && def.scenes[0] ? def.scenes[0].id : null;
    var aftermathRouted = false, aftermathReason = null;
    if(def.aftermathBranch && Array.isArray(def.actors)){
      for(var i = 0; i < def.actors.length; i++){
        if(isActorDead(def.actors[i].charId, s)){
          startScene = def.aftermathBranch;
          aftermathRouted = true;
          aftermathReason = 'deceased';
          break;
        }
      }
    }
    q.active[questId] = {
      id: questId,
      category: def.category || 'board',
      startedYear: y,
      startedAge: s.age || 0,
      sceneId: startScene,
      branchLog: [],
      awakeningsFired: [],
      aftermathRouted: aftermathRouted,
      aftermathReason: aftermathReason
    };
    // remove from pendingBeats if present
    q.pendingBeats = q.pendingBeats.filter(function(id){ return id !== questId; });
    if(typeof save === 'function') save();
    return { ok: true, state: q.active[questId] };
  }

  function canDecidePact(s){
    return !!(s.alive && s.ws && s.ws.on && !s.ws.endless && !s.vf?.done &&
      (typeof curYear==='function'?curYear(s):(s.by??62)+s.age)<0);
  }
  function chooseOption(questId, choiceId, s){
    s = s || S;
    var q = ensureQuests(s);
    var def = getQuest(questId);
    var act = q && q.active[questId];
    if(!def || !act) return { ok: false, reason: 'Quest not active.' };
    var scene = null;
    for(var i = 0; i < (def.scenes || []).length; i++){
      if(def.scenes[i].id === act.sceneId){ scene = def.scenes[i]; break; }
    }
    if(!scene) return { ok: false, reason: 'Scene missing.' };
    var ch = null;
    for(var j = 0; j < (scene.choices || []).length; j++){
      if(scene.choices[j].id === choiceId){ ch = scene.choices[j]; break; }
    }
    if(!ch) return { ok: false, reason: 'Choice not found.' };
    if(questId==='WS-PACT'&&!canDecidePact(s))return {ok:false,reason:'The charter has closed. Abandon this quest.'};
    if(ch.requiresAwakening && act.awakeningsFired.indexOf(ch.requiresAwakening) < 0 && !q.awakenings[ch.requiresAwakening]){
      return { ok: false, reason: 'Requires awakening ' + ch.requiresAwakening };
    }
    if(ch.requiresFlag && !q.flags[ch.requiresFlag]){
      return { ok: false, reason: 'Prerequisite story path not met.' };
    }

    var passed = true;
    if(ch.check && ch.check.stat){
      var val = (s.stats && s.stats[ch.check.stat]) || 0;
      passed = val >= (ch.check.dc || 0);
    }

    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    act.branchLog.push(scene.id + ':' + ch.id + (passed ? ':pass' : ':fail'));

    var flagsToSet = passed ? ch.flags : (ch.failFlags || ch.flags);
    if(flagsToSet){
      Object.keys(flagsToSet).forEach(function(fk){ q.flags[fk] = flagsToSet[fk]; });
    }
    if(ch.relDelta) applyRelDeltas(ch.relDelta, s);
    if(ch.markNpcDead){
      if(!s.npc) s.npc = {};
      if(!s.npc[ch.markNpcDead]) s.npc[ch.markNpcDead] = { rel: 0, alive: false, met: true };
      else s.npc[ch.markNpcDead].alive = false;
      s.npc[ch.markNpcDead].dead = 1;
      q.flags['dead.' + ch.markNpcDead] = true;
      if(typeof window !== 'undefined' && window.WLEDGER && typeof window.WLEDGER.recordDeath === 'function'){
        try { window.WLEDGER.recordDeath(ch.markNpcDead, { cause: 'quest_outcome', questId: questId, year: y, killer: 'player' }); } catch(e){}
      }
      if(typeof window !== 'undefined' && window.QBRIDGE && typeof window.QBRIDGE.onQuestEvent === 'function'){
        try { window.QBRIDGE.onQuestEvent(s, { type: 'quest_kill', targetId: ch.markNpcDead, questId: questId, year: y }); } catch(e){}
      }
      q.consequences.push({ year: y, age: s.age || 0, questId: questId, text: ch.markNpcDead.replace(/^char_/, '').replace(/_/g, ' ') + ' fell during ' + def.title + '.' });
    }

    var awkRes = null;
    if(ch.triggersAwakening){
      awkRes = triggerAwakening(ch.triggersAwakening, questId, s);
      if(act.awakeningsFired.indexOf(ch.triggersAwakening) < 0) act.awakeningsFired.push(ch.triggersAwakening);
    }

    if(ch.wledger && typeof window !== 'undefined' && window.WLEDGER){
      try {
        if(ch.wledger.method === 'recordDeath' && typeof window.WLEDGER.recordDeath === 'function'){
          window.WLEDGER.recordDeath(ch.wledger.targetId || (ch.wledger.event && ch.wledger.event.targetId), Object.assign({ questId: questId, year: y }, ch.wledger.event || {}));
        } else if(typeof window.WLEDGER.recordEvent === 'function'){
          window.WLEDGER.recordEvent(Object.assign({ questId: questId, year: y }, ch.wledger.event || ch.wledger));
        }
      } catch(e){}
    }
    var rewardRes = null;
    if(ch.rewards){
      var rKey = def.category === 'board'
        ? ('y' + y + '_n' + ((q.boardDoneThisYear[questId] || 0) + 1))
        : ('completion_' + scene.id);
      var payout=ch.rewards;
      if(def.id.startsWith('field-')){
        var solo=act.branchLog.some(function(log){return log.startsWith('alone:');});
        var publicReport=scene.id==='open';
        payout=Object.assign({},payout,{xp:payout.xp+(solo?30:0),qc:solo?2:3,
          rep:(payout.rep||0)+(publicReport?1:0),ryo:(payout.ryo||0)+(publicReport?0:50)});
      }
      rewardRes = claimRewards(questId, rKey, payout, s);
    }

    var narrative = passed ? (ch.passText || '') : (ch.failText || ch.passText || '');
    var completed = false;
    if(ch.nextScene){
      act.sceneId = ch.nextScene;
    } else {
      completed = true;
      if(questId==='WS-PACT' && ch.id==='independent'){
        s.ws.endless=true;
        if(typeof log==='function'&&s===S)log('The clans keep their banners. Year 0 will no longer end the Warring States.','info');
      }
      delete q.active[questId];
      var prevCount = (q.resolved[questId] && q.resolved[questId].count) || 0;
      q.resolved[questId] = {
        status: 'completed',
        endingId: ch.id,
        year: y,
        age: s.age || 0,
        summary: (def.title + ' — ' + narrative).slice(0, 140),
        count: prevCount + 1
      };
      if(def.category === 'board'){
        q.boardDoneThisYear[questId] = (q.boardDoneThisYear[questId] || 0) + 1;
      } else {
        q.consequences.push({ year: y, age: s.age || 0, questId: questId, text: 'Completed ' + def.title + (ch.rewards && ch.rewards.title ? ' (' + ch.rewards.title + ')' : '') });
      }
      if(def._isSaveableDeath && typeof window !== 'undefined' && window.QBRIDGE && typeof window.QBRIDGE.resolveSaveableDeath === 'function'){
        try {
          var sdOutcome = passed ? 'alive_saved' : 'dead_canon';
          window.QBRIDGE.resolveSaveableDeath(s, def.id, sdOutcome, { choiceId: ch.id, passed: passed, year: y });
        } catch(e){}
      }
      if(typeof log === 'function') log('📜 Quest completed: ' + def.title, 'good');
      if(def.nextQuestId && q.pendingBeats.indexOf(def.nextQuestId) < 0 && !q.active[def.nextQuestId] && !q.resolved[def.nextQuestId]){
        q.pendingBeats.push(def.nextQuestId);
      }
    }
    if(typeof save === 'function') save();
    updateQuestBadge();
    return { ok: true, passed: passed, narrative: narrative, awakening: awkRes, rewards: rewardRes, completed: completed, nextScene: act.sceneId || null };
  }

  function abandonQuest(questId, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!q || !q.active[questId]) return false;
    delete q.active[questId];
    if(typeof save === 'function') save();
    updateQuestBadge();
    return true;
  }

  function checkSoftlocks(s){
    s = s || S;
    var q = ensureQuests(s);
    if(!q) return [];
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    var actions = [];
    Object.keys(q.active).forEach(function(id){
      var act = q.active[id];
      var def = getQuest(id);
      if(!def) return;
      // 1. Check required actor liveness
      var deadActor = null;
      if(Array.isArray(def.actors)){
        for(var i = 0; i < def.actors.length; i++){
          if(def.actors[i].required && isActorDead(def.actors[i].charId, s)){
            deadActor = def.actors[i].charId;
            break;
          }
        }
      }
      if(deadActor){
        if(def.aftermathBranch && !act.aftermathRouted){
          act.sceneId = def.aftermathBranch;
          act.aftermathRouted = true;
          act.aftermathReason = 'deceased';
          q.consequences.push({ year: y, age: s.age || 0, questId: id, text: def.title + ' routed to aftermath branch after character death.' });
          actions.push({ questId: id, action: 'routed_aftermath', reason: 'deceased' });
        } else {
          delete q.active[id];
          q.resolved[id] = { status: 'branched_deceased', endingId: 'actor_deceased', year: y, age: s.age || 0, summary: def.title + ' resolved after key character died.', count: 1 };
          claimRewards(id, 'softlock_comp', { qc: 2, xp: 60 }, s);
          q.consequences.push({ year: y, age: s.age || 0, questId: id, text: def.title + ' archived cleanly (key NPC deceased).' });
          actions.push({ questId: id, action: 'archived_deceased', reason: 'deceased' });
        }
        return;
      }
      // 2. Check rogue/defection
      if(def.requiresLoyal && isPlayerRogue(s)){
        delete q.active[id];
        q.resolved[id] = { status: 'branched_rogue', endingId: 'player_rogue', year: y, age: s.age || 0, summary: def.title + ' closed after defection.', count: 1 };
        claimRewards(id, 'rogue_comp', { qc: 2, xp: 50 }, s);
        q.consequences.push({ year: y, age: s.age || 0, questId: id, text: def.title + ' closed cleanly when you went rogue.' });
        actions.push({ questId: id, action: 'archived_rogue', reason: 'rogue' });
        return;
      }
      // 3. Check era shift past validity window (+5 year grace)
      if((def.id==='WS-PACT'&&!canDecidePact(s))||(def.yearMax != null && y > def.yearMax + 5)){
        delete q.active[id];
        q.resolved[id] = { status: 'archived_era', endingId: 'era_shifted', year: y, age: s.age || 0, summary: def.title + ' archived as the era moved on.', count: 1 };
        claimRewards(id, 'era_comp', { qc: 2, xp: 50 }, s);
        q.consequences.push({ year: y, age: s.age || 0, questId: id, text: def.title + ' archived cleanly as the era shifted.' });
        actions.push({ questId: id, action: 'archived_era', reason: 'era_shifted' });
      }
    });
    if(actions.length && typeof save === 'function') save();
    return actions;
  }

  function queueStoryBeat(questId, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!q || !questId) return { shown: false, queued: false };
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    if(q.lastModalYear === y || (typeof modalOn !== 'undefined' && modalOn)){
      if(q.pendingBeats.indexOf(questId) < 0) q.pendingBeats.push(questId);
      updateQuestBadge();
      return { shown: false, queued: true };
    }
    q.lastModalYear = y;
    if(typeof HEADLESS === 'undefined' || !HEADLESS){
      openQuest(questId);
    }
    return { shown: true, queued: false };
  }

  function onAgeUp(s){
    if(typeof window !== 'undefined' && window.QBRIDGE && typeof window.QBRIDGE.tickDynamicNpcKids === 'function'){ try{ window.QBRIDGE.tickDynamicNpcKids(s || S); }catch(e){} }
    s = s || S;
    var q = ensureQuests(s);
    if(!q) return { softlocks: [], modalShown: false };
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    if(q.boardYear !== y){
      q.boardYear = y;
      q.boardDoneThisYear = {};
    }
    var softlocks = checkSoftlocks(s);
    // Load current era packs asynchronously if needed
    loadAllForCurrentEra(s);
    // Queue eligible main/arc beats without spamming modals (max 1 automatic beat per year)
    var readyBeats = allQuests().filter(function(def){
      return (def.category === 'main' || def.category === 'character_arc') && statusOf(def, s) === 'ready';
    });
    readyBeats.forEach(function(def){
      if(q.pendingBeats.indexOf(def.id) < 0) q.pendingBeats.push(def.id);
    });
    updateQuestBadge();
    return { softlocks: softlocks, pendingCount: q.pendingBeats.length };
  }

  function mapMarkers(s){
    s = s || S;
    ensureQuests(s);
    var tl = timelineIdFor(s);
    var byReg = {};
    allQuests().forEach(function(def){
      if(!def.region) return;
      if(def.timelines && def.timelines.indexOf(tl) < 0) return;
      if(def.timeline && def.timeline !== tl && !(def.timeline === 'mass' && tl === 'naruto' && def.arcId === 'shisui')) return;
      var st = statusOf(def, s);
      if(st === 'resolved') return;
      if(!byReg[def.region]) byReg[def.region] = { region: def.region, tier: 'gray', quests: [] };
      byReg[def.region].quests.push({ id: def.id, title: def.title, category: def.category, status: st, portrait: def.portrait || null, landmark: def.landmark || '' });
      var isMajor = def.category === 'main' || def.category === 'character_arc' || def.category === 'pinnacle';
      if(isMajor && (st === 'ready' || st === 'active')){
        byReg[def.region].tier = 'gold';
      }
    });
    var order = { active: 0, ready: 1, capped: 2, locked: 3 };
    Object.keys(byReg).forEach(function(k){
      byReg[k].quests.sort(function(a, b){
        var d = (order[a.status] != null ? order[a.status] : 9) - (order[b.status] != null ? order[b.status] : 9);
        if(d !== 0) return d;
        var aMaj = a.category === 'board' ? 1 : 0, bMaj = b.category === 'board' ? 1 : 0;
        return aMaj - bMaj;
      });
    });
    return byReg;
  }

  function portraitMarkup(charId, cls){
    var y = typeof curYear === 'function' ? curYear() : 68;
    var url = (window.ShinobiLife && window.ShinobiLife.portraitFor) ? window.ShinobiLife.portraitFor(charId, y) : null;
    if(url){
      return '<img class="' + (cls || 'q-port') + '" src="' + esc(url) + '" alt="" loading="lazy">';
    }
    return '<span>📜</span>';
  }

  function regionQuestsHTML(regionId){
    var m = mapMarkers()[regionId];
    if(!m || !m.quests.length) return '';
    var h = '<div class="q-reg-box"><div style="font-weight:700;font-size:12.5px;margin-bottom:4px">📜 Quests in this Region (' + m.quests.length + ')</div>';
    m.quests.slice(0, 6).forEach(function(item){
      var chipCls = item.status === 'active' ? 'active' : (item.status === 'ready' && item.category !== 'board' ? 'gold' : 'gray');
      var chipTxt = item.status === 'active' ? '▶ Active' : (item.status === 'ready' ? (item.category === 'board' ? '📌 Board' : '📜 Ready') : '🔒 Locked');
      h += '<div class="q-reg-item">' +
        '<div class="q-reg-mini">' + portraitMarkup(item.portrait, 'q-port-mini') + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(item.title) + '</div>' +
        '<div class="muted" style="font-size:11px">' + esc(item.landmark || item.category) + '</div></div>' +
        '<span class="q-chip ' + chipCls + '">' + chipTxt + '</span>' +
        '<button class="q-btn' + (item.status === 'ready' || item.status === 'active' ? ' pri' : '') + '" data-qopen="' + esc(item.id) + '" style="min-height:30px;padding:4px 8px;font-size:11px">' + (item.status === 'active' ? 'Continue' : (item.status === 'ready' ? 'Open' : 'Info')) + '</button>' +
      '</div>';
    });
    h += '</div>';
    return h;
  }

  function buyShopItem(itemId, s){
    s = s || S;
    ensureQuests(s);
    var item = null;
    for(var i = 0; i < Q_SHOP.length; i++) if(Q_SHOP[i].id === itemId) item = Q_SHOP[i];
    if(!item) return { ok: false, reason: 'Item not found.' };
    if((s.qCredits || 0) < item.cost) return { ok: false, reason: 'Need ' + item.cost + ' QC.' };
    s.qCredits -= item.cost;
    item.apply(s);
    if(typeof save === 'function') save();
    if(typeof log === 'function') log('🏅 Redeemed ' + item.name + ' (' + item.cost + ' QC).', 'good');
    return { ok: true, item: item };
  }

  function updateQuestBadge(){
    if(typeof document === 'undefined') return;
    var btn = $('hd-quests');
    if(!btn || !S) return;
    var q = ensureQuests(S);
    var n = Object.keys(q.active).length + q.pendingBeats.length;
    var old = btn.querySelector('.q-badge');
    if(old) old.remove();
    if(n > 0){
      var sp = document.createElement('span');
      sp.className = 'q-badge';
      sp.textContent = n > 9 ? '9+' : String(n);
      btn.appendChild(sp);
    }
  }

  function cardHTML(def, st, elig){
    var chipCls = st === 'active' ? 'active' : (st === 'ready' ? (def.category === 'board' ? 'gray' : 'gold') : (st === 'resolved' ? 'done' : 'gray'));
    var chipTxt = st === 'active' ? '▶ Active' : (st === 'ready' ? (def.category === 'board' ? '📌 Board' : '📜 Ready') : (st === 'resolved' ? '✓ Resolved' : '🔒 Locked'));
    var cardCls = st === 'active' ? 'q-active' : (st === 'ready' && def.category !== 'board' ? 'q-gold' : (st === 'locked' ? 'q-locked' : ''));
    var stepTxt = def.step ? ('Step ' + def.step + '/' + def.totalSteps + ' · ') : (def.rankTier ? ('Rank ' + def.rankTier + ' · ') : '');
    var h = '<div class="q-card ' + cardCls + '">' +
      '<div class="q-port-box">' + portraitMarkup(def.portrait) + '</div>' +
      '<div class="q-body">' +
        '<div class="q-top"><div class="q-title">' + esc(def.title) + '</div><span class="q-chip ' + chipCls + '">' + chipTxt + '</span></div>' +
        '<div class="q-meta">' + esc(stepTxt + (def.landmark || def.region || '')) + (def.techniqueName ? ' · <b>' + esc(def.techniqueName) + '</b>' : '') + '</div>' +
        '<div class="q-desc">' + esc(def.premise || '') + '</div>';
    if(st === 'locked' || st === 'capped'){
      h += '<div class="q-lock-why">🔒 ' + esc(elig && elig.reason ? elig.reason : 'Requirements not met.') + '</div>';
    }
    h += '<div class="q-acts">';
    if(st === 'active'){
      h += '<button class="q-btn pri" data-qplay="' + esc(def.id) + '">▶ Continue</button>' +
           '<button class="q-btn" data-qdrop="' + esc(def.id) + '">Abandon</button>';
    } else if(st === 'ready'){
      h += '<button class="q-btn pri" data-qstart="' + esc(def.id) + '">' + (def.category === 'board' ? '📌 Accept Job' : '📜 Start Quest') + '</button>';
    }
    h += '</div></div></div>';
    return h;
  }

  function renderJournal(){
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    if(!S) return;
    var q = ensureQuests(S);
    checkSoftlocks(S);
    var slots = activeSlotCounts(S);
    var list = allQuests();
    var t = Q_UI.tab || 'active';

    var h = '<div class="q-wrap">' +
      '<div class="q-hdr"><h3>📜 Quest Journal</h3><span class="q-qc">🏅 ' + (S.qCredits || 0) + ' QC</span></div>' +
      '<div class="q-slots">' +
        '<span>Main ' + slots.main + '/' + Q_CAPS.main + '</span>' +
        '<span>Arcs ' + slots.character_arc + '/' + Q_CAPS.character_arc + '</span>' +
        '<span>Pinnacle ' + slots.pinnacle + '/' + Q_CAPS.pinnacle + '</span>' +
        '<span>Board ' + slots.board + '/' + Q_CAPS.board + '</span>' +
      '</div>' +
      '<div class="q-tabs">' +
        [['active','Active'],['available','Available'],['pinnacles','Pinnacles'],['board','Board'],['history','History']].map(function(x){
          return '<button class="q-tab' + (t === x[0] ? ' on' : '') + '" data-qtab="' + x[0] + '">' + x[1] + '</button>';
        }).join('') +
      '</div>';

    if(t === 'active'){
      var actIds = Object.keys(q.active);
      if(!actIds.length){
        h += '<div class="muted" style="padding:10px 2px">No active quests yet. Check <b>Available</b>, <b>Pinnacles</b>, or the <b>Board</b> to begin!</div>';
      } else {
        actIds.forEach(function(id){
          var def = getQuest(id);
          if(def) h += cardHTML(def, 'active', { ok: false });
        });
      }
    } else if(t === 'available'){
      var readyList = list.filter(function(d){return questEligibility(d,S).ok;});
      if(!readyList.length) h += '<div class="muted">No quests can be started right now.</div>';
      readyList.forEach(function(d){ h += cardHTML(d,'ready',questEligibility(d,S)); });
    } else if(t === 'pinnacles'){
      var pinns = list.filter(function(d){ return d.category === 'pinnacle'; });
      pinns.forEach(function(d){
        var st = statusOf(d, S);
        h += cardHTML(d, st, questEligibility(d, S));
      });
    } else if(t === 'board'){
      var tl = timelineIdFor(S);
      var jobs = list.filter(function(d){ return d.category === 'board' && (!d.timelines || d.timelines.indexOf(tl) >= 0); });
      if(!jobs.length) jobs = list.filter(function(d){ return d.category === 'board'; });
      jobs.forEach(function(d){
        var st = statusOf(d, S);
        h += cardHTML(d, st, questEligibility(d, S));
      });
    } else if(t === 'history'){
      h += '<div class="card" style="margin-bottom:8px"><b>🏅 Quest Credit Shop</b><div class="muted" style="margin-bottom:6px">Spend Quest Credits earned from completed arcs, trials, and board jobs.</div>';
      Q_SHOP.forEach(function(it){
        var can = (S.qCredits || 0) >= it.cost;
        h += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid rgba(255,255,255,.07)">' +
          '<div><b style="font-size:12px">' + esc(it.name) + '</b><div class="muted" style="font-size:11px">' + esc(it.desc) + '</div></div>' +
          '<button class="q-btn' + (can ? ' pri' : '') + '" data-qbuy="' + esc(it.id) + '"' + (can ? '' : ' disabled') + '>' + it.cost + ' QC</button></div>';
      });
      h += '</div>';
      var rIds = Object.keys(q.resolved);
      if(!rIds.length){
        h += '<div class="muted">No completed quests yet.</div>';
      } else {
        rIds.forEach(function(id){
          var r = q.resolved[id];
          h += '<div class="card" style="margin-bottom:6px"><div style="display:flex;justify-content:space-between;gap:6px"><b>' + esc(id) + '</b><span class="q-chip done">' + esc(r.status) + '</span></div>' +
            '<div class="muted" style="font-size:11.5px">Year ' + r.year + ' · Age ' + r.age + (r.count > 1 ? ' · ×' + r.count : '') + '</div>' +
            '<div style="font-size:12px;margin-top:3px">' + esc(r.summary || '') + '</div></div>';
        });
      }
      if(q.consequences.length){
        h += '<div class="card" style="margin-top:8px"><b>World Consequences</b>' +
          q.consequences.slice(-8).reverse().map(function(c){
            return '<div class="muted" style="font-size:11.5px;margin-top:4px">• Y' + c.year + ': ' + esc(c.text) + '</div>';
          }).join('') + '</div>';
      }
    }

    h += '<button class="btn" id="q-close" style="margin-top:8px">Close</button></div>';
    $('mbox').innerHTML = h;
    $('modal').classList.add('on');
    modalOn = true;

    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qtab]'), function(b){
      b.onclick = function(){ Q_UI.tab = b.getAttribute('data-qtab'); renderJournal(); };
    });
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qstart]'), function(b){
      b.onclick = function(){
        var id = b.getAttribute('data-qstart');
        var r = acceptQuest(id, S);
        if(r.ok) openQuest(id);
        else { if(typeof toast === 'function') toast(r.reason); renderJournal(); }
      };
    });
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qplay]'), function(b){
      b.onclick = function(){ openQuest(b.getAttribute('data-qplay')); };
    });
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qdrop]'), function(b){
      b.onclick = function(){ abandonQuest(b.getAttribute('data-qdrop'), S); renderJournal(); };
    });
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qbuy]'), function(b){
      b.onclick = function(){
        var r = buyShopItem(b.getAttribute('data-qbuy'), S);
        if(typeof toast === 'function') toast(r.ok ? ('Bought ' + r.item.name) : r.reason);
        renderJournal();
        if(typeof render === 'function') render();
      };
    });
    $('q-close').onclick = function(){ modalOn = false; $('modal').classList.remove('on'); if(typeof nextModal === 'function') nextModal(); if(typeof render === 'function') render(); };
  }

  function openJournal(tabName){
    if(tabName) Q_UI.tab = tabName;
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    loadAllForCurrentEra(S).then(function(){ renderJournal(); });
  }

  function openQuest(questId, outcomeObj){
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    var q = ensureQuests(S);
    var def = getQuest(questId);
    if(!def){ openJournal(); return; }
    if(!q.active[questId] && !outcomeObj){
      var r = acceptQuest(questId, S);
      if(!r.ok){
        if(typeof toast === 'function') toast(r.reason);
        openJournal('available');
        return;
      }
    }
    var act = q.active[questId];
    var h = '<div class="q-wrap">' +
      '<div class="q-scene-hdr">' +
        '<div class="q-scene-port">' + portraitMarkup(def.portrait) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-weight:800;font-size:15px;line-height:1.25">' + esc(def.title) + '</div>' +
          '<div class="muted" style="font-size:11.5px;margin-top:2px">' + esc((def.step ? 'Step ' + def.step + '/' + def.totalSteps + ' · ' : '') + (def.landmark || def.region || '')) + '</div>' +
        '</div>' +
      '</div>';

    if(outcomeObj && outcomeObj.awakening){
      var aw = outcomeObj.awakening;
      h += '<div class="q-awk-box">' +
        '<div class="q-awk-t">👁️ MID-QUEST AWAKENING · ' + esc(aw.name) + '</div>' +
        '<p>' + esc(aw.prose) + '</p>' +
        (aw.reaction ? '<div class="q-awk-re">' + esc(aw.reaction) + '</div>' : '') +
        '<div style="margin-top:6px;font-weight:700;font-size:12px;color:#86efac">✓ ' + esc(aw.effectText) + '</div>' +
      '</div>';
    }
    if(outcomeObj && outcomeObj.narrative){
      h += '<div class="q-res-box">' + esc(outcomeObj.narrative);
      if(outcomeObj.rewards && !outcomeObj.rewards.duplicate){
        var rw = outcomeObj.rewards, parts = [];
        if(rw.qc) parts.push('+' + rw.qc + ' QC');
        if(rw.xp) parts.push('+' + rw.xp + ' XP');
        if(rw.ryo) parts.push('+' + rw.ryo + ' ryō');
        if(rw.rep) parts.push('+' + rw.rep + ' Rep');
        if(rw.techs && rw.techs.length) parts.push('Unlocked: ' + rw.techs.join(', '));
        if(parts.length) h += '<div style="margin-top:5px;font-weight:700;color:#ffd25a">' + esc(parts.join(' · ')) + '</div>';
      }
      h += '</div>';
    }

    if(act){
      var scene = null;
      for(var i = 0; i < (def.scenes || []).length; i++){
        if(def.scenes[i].id === act.sceneId){ scene = def.scenes[i]; break; }
      }
      if(scene){
        if(!outcomeObj) h += '<div class="q-desc" style="margin-bottom:8px">' + esc(def.premise || '') + '</div>';
        h += '<div style="font-weight:700;font-size:13px;margin-bottom:8px">' + esc((scene.id==='lead' && def.requiresQuest && def.id.startsWith('field-') ?
          (q.flags[def.requiresQuest+'.public'] ? 'The locals remember your service and ask for help again. ' : 'The guild returns with another commission. ') : '') + scene.prompt) + '</div>';
        (scene.choices || []).forEach(function(ch){
          if(ch.requiresFlag && !q.flags[ch.requiresFlag]) return;
          if(ch.requiresAwakening && act.awakeningsFired.indexOf(ch.requiresAwakening) < 0 && !q.awakenings[ch.requiresAwakening]) return;
          var chk = ch.check ? (' [' + ch.check.stat + ' ' + ch.check.dc + ']') : '';
          var isAwk = !!(ch.triggersAwakening || ch.requiresAwakening);
          h += '<button class="q-btn choice' + (isAwk ? ' awk' : '') + '" data-qch="' + esc(ch.id) + '">' + esc(ch.label) + (chk ? ' <span class="muted">' + esc(chk) + '</span>' : '') + '</button>';
        });
      }
    } else if(outcomeObj && outcomeObj.completed){
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
      if(def.nextQuestId && getQuest(def.nextQuestId) && statusOf(getQuest(def.nextQuestId), S) === 'ready'){
        h += '<button class="q-btn pri" id="q-next-step">▶ Next: ' + esc(getQuest(def.nextQuestId).title) + '</button>';
      }
      h += '<button class="q-btn" id="q-back-journal">📜 Back to Journal</button></div>';
    }

    h += '<button class="btn" id="q-scene-x" style="margin-top:8px">Close</button></div>';
    $('mbox').innerHTML = h;
    $('modal').classList.add('on');
    modalOn = true;

    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qch]'), function(b){
      b.onclick = function(){
        var res = chooseOption(questId, b.getAttribute('data-qch'), S);
        openQuest(questId, res);
        if(typeof render === 'function') render();
      };
    });
    var nxt = $('q-next-step');
    if(nxt) nxt.onclick = function(){ openQuest(def.nextQuestId); };
    var bk = $('q-back-journal');
    if(bk) bk.onclick = function(){ openJournal('active'); };
    $('q-scene-x').onclick = function(){ modalOn = false; $('modal').classList.remove('on'); if(typeof nextModal === 'function') nextModal(); if(typeof render === 'function') render(); };
  }

  // Wrap core lifecycle hooks safely
  if(typeof fixTimeline === 'function'){
    var _origFixTl = fixTimeline;
    fixTimeline = function(s){
      var r = _origFixTl(s);
      ensureQuests(s || S);
      return r;
    };
  }
  if(typeof importSave === 'function'){
    var _origImport = importSave;
    importSave = function(txt){
      var r = _origImport(txt);
      if(r === true && S) ensureQuests(S);
      return r;
    };
  }
  if(typeof newLife === 'function'){
    var _origNewLife = newLife;
    newLife = function(o){
      var r = _origNewLife(o);
      if(S){ ensureQuests(S); loadAllForCurrentEra(S); updateQuestBadge(); }
      return r;
    };
  }
  if(typeof ageUp === 'function'){
    var _origAgeUp = ageUp;
    ageUp = function(){
      var r = _origAgeUp.apply(this, arguments);
      if(S && S.alive) onAgeUp(S);
      return r;
    };
  }

  // Header button + Menu button wiring
  function wireQuestUI(){
    if(typeof document === 'undefined' || !S) return;
    var hm = $('hd-map') || $('menu-btn');
    if(hm && !$('hd-quests') && hm.insertAdjacentHTML){
      hm.insertAdjacentHTML('beforebegin', '<button id="hd-quests" aria-label="Quest Journal" title="Quest Journal">📜</button>');
    }
    var qb = $('hd-quests');
    if(qb) qb.onclick = function(){ if(!modalOn) openJournal(); };
    updateQuestBadge();
  }

  if(typeof render === 'function'){
    var _origRenderQ = render;
    render = function(){
      var r = _origRenderQ.apply(this, arguments);
      wireQuestUI();
      return r;
    };
  }
  if(typeof menu === 'function'){
    var _origMenuQ = menu;
    menu = function(){
      var r = _origMenuQ.apply(this, arguments);
      var pn = $('menu-pn');
      if(pn && !$('m-quests')){
        var anchor = $('m-ru') || $('m-slots');
        var btn = document.createElement('button');
        btn.id = 'm-quests';
        btn.textContent = '📜 Quest Journal';
        btn.onclick = function(){ $('menu').classList.remove('on'); openJournal(); };
        if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor);
        else pn.appendChild(btn);
      }
      return r;
    };
  }

  // Public API on window.ShinobiLife.quests
  var Q_API = {
    CAPS: Q_CAPS,
    SHOP: Q_SHOP,
    PACK_URLS: PACK_URLS,
    ensure: ensureQuests,
    timelineId: timelineIdFor,
    loadPack: loadPack,
    loadAllForCurrentEra: loadAllForCurrentEra,
    loadAllPacks: function(){ return Promise.all(Object.keys(PACK_URLS).map(loadPack)).then(function(){ return { count: allQuests().length, packs: Object.keys(PACK_CACHE) }; }); },
    registerPack: registerPack,
    getPack: function(k){ return PACK_CACHE[k] || null; },
    allQuests: allQuests,
    getQuest: getQuest,
    eligibility: questEligibility,
    statusOf: statusOf,
    accept: acceptQuest,
    choose: chooseOption,
    abandon: abandonQuest,
    checkSoftlocks: checkSoftlocks,
    queueStoryBeat: queueStoryBeat,
    onAgeUp: onAgeUp,
    mapMarkers: mapMarkers,
    regionQuestsHTML: regionQuestsHTML,
    buyShopItem: buyShopItem,
    slots: activeSlotCounts,
    openJournal: openJournal,
    openQuest: openQuest,
    state: function(){ return S ? ensureQuests(S) : null; }
  };

  window._QUESTS_API = Q_API;
  if(window.ShinobiLife) window.ShinobiLife.quests = Q_API;
  setTimeout(function(){
    if(window.ShinobiLife && !window.ShinobiLife.quests) window.ShinobiLife.quests = Q_API;
    if(S){ ensureQuests(S); loadAllForCurrentEra(S); wireQuestUI(); }
  }, 0);
})();
