/* ---------- Shindai Quest Engine Phase 1 (v0.5.176) ----------
   Lazy-loaded timeline packs (quests/*.json), save-safe S.quests & S.qCredits,
   once-only reward ledger, anti-softlock guard, clean pacing caps,
   dynamic mid-quest awakenings (AWK-01), World Map scroll markers & mobile Journal UI. */
(function(){
  var Q_VER = 2;
  // Consequence stories: authored follow-ups that exist only when a recorded world fact calls for them.
  const retired=id=>!/^AFT-/.test(id)&&!Object.keys(actorBooks).some(k=>id.startsWith(k+'-')&&/^(?:[1-9]|1[012])$/.test(id.slice(k.length+1)));
  var Q_CAPS = { main: 1, character_arc: 2, pinnacle: 1, board: 3, saveable_canon_death: 2, clan_uprising: 1, legendary_hunt: 2 };
  var Q_SHOP = [
    { id: 'qc_scroll_xp', name: 'Tactical Field Scroll', cost: 8, desc: '+250 XP & +2 Intelligence', apply: function(s){ s.xp=(s.xp||0)+250; s.stats.intelligence=(s.stats.intelligence||10)+2; } },
    { id: 'qc_ryo_stipend', name: 'Daimyō Commission Writ', cost: 6, desc: '+600 ryō & +5 Village Reputation', apply: function(s){ s.ryo=(s.ryo||0)+600; s.rep=(s.rep||0)+5; } },
    { id: 'qc_sp_manual', name: 'Forbidden Training Manual', cost: 15, desc: 'Your best kind of jutsu gets better', apply: function(s){ mtGift(s,2); } }
  ];

  const actorBooks={"canon-tsunade_senju":["ww2","war3"],"canon-itachi_uchiha":["mass","naruto"],"canon-minato_namikaze":["ww2","war3","mass"],"canon-kakashi_hatake":["war3","mass","naruto"],"canon-tobirama_senju":["ww1","ww2"],"canon-obito_uchiha":["war3","mass","naruto"],"canon-fugaku_uchiha":["ww2","war3","mass"],"canon-shisui_uchiha":["mass"],"canon-kitsuchi":["war3","mass"],"canon-hanzo_ame":["ww2"],"canon-killer_b":["ww2","war3","mass"]};
  const rainBooks=['canon-jiraiya','canon-konan','canon-nagato_uzumaki','canon-naruto_uzumaki'];
  for(const key of rainBooks)actorBooks[key]=['mass','naruto'];
  const founders=['canon-madara_uchiha','canon-izuna_uchiha'];
  for(const key of founders)actorBooks[key]=['ws','found','ww1'];
  const SASUKE='canon-sasuke_uchiha';
  actorBooks[SASUKE]=['mass','naruto'];
  const ORO_BOOK='canon-orochimaru';
  actorBooks[ORO_BOOK]=['ww2','war3','mass','naruto'];
  const GUY_BOOK='canon-might_guy';
  actorBooks[GUY_BOOK]=['war3','mass','naruto'];
  const NEJI_BOOK='canon-neji_hyuga';
  actorBooks[NEJI_BOOK]=['mass','naruto'];
  const KUSHINA_BOOK='canon-kushina_uzumaki';
  actorBooks[KUSHINA_BOOK]=['ww2','war3','mass','naruto'];
  const SAKUMO_BOOK='canon-sakumo_hatake';
  actorBooks[SAKUMO_BOOK]=['ww1','ww2','war3','mass','naruto'];
  const SASORI_BOOK='canon-sasori';
  actorBooks[SASORI_BOOK]=['ww2','war3','mass','naruto'];
  const LEE_BOOK='canon-rock_lee';
  actorBooks[LEE_BOOK]=['mass','naruto'];
  const HINATA_BOOK='canon-hinata_hyuga';
  actorBooks[HINATA_BOOK]=['mass','naruto'];
  const SHIKA_BOOK='canon-shikamaru_nara';
  actorBooks[SHIKA_BOOK]=['mass','naruto'];
  const A_BOOK='canon-a_yotsuki';
  actorBooks[A_BOOK]=['ww2','war3','mass','naruto'];
  const MEI_BOOK='canon-mei_terumi';
  actorBooks[MEI_BOOK]=['war3','mass','naruto'];
  const ONOKI_BOOK='canon-onoki_tsuchikage';
  actorBooks[ONOKI_BOOK]=['mass','naruto'];
  const KISAME_BOOK='canon-kisame_hoshigaki';
  actorBooks[KISAME_BOOK]=['war3','mass','naruto'];
  const RIN_BOOK='canon-rin_nohara';
  actorBooks[RIN_BOOK]=['war3','mass','naruto'];
  const TEMARI_BOOK='canon-temari_kazekage';
  actorBooks[TEMARI_BOOK]=['mass','naruto'];
  const KABUTO_BOOK='canon-kabuto_yakushi';
  actorBooks[KABUTO_BOOK]=['war3','mass','naruto'];
  const YUGITO_BOOK='canon-yugito_nii';
  actorBooks[YUGITO_BOOK]=['war3','mass','naruto'];
  const IRUKA_BOOK='canon-iruka_umino';
  actorBooks[IRUKA_BOOK]=['war3','mass','naruto'];
  const HIRUZEN_BOOK='canon-hiruzen_sarutobi'; // Hiruzen and Danzō share this one
  actorBooks[HIRUZEN_BOOK]=['found','ww1','ww2','war3','mass','naruto'];
  const KURENAI_BOOK='canon-kurenai_yuhi';
  actorBooks[KURENAI_BOOK]=['ww2','war3','mass','naruto'];
  const GAARA_BOOK='canon-gaara_kazekage';
  actorBooks[GAARA_BOOK]=['mass','naruto'];
  const NAORI='canon-naori_uchiha';
  actorBooks[NAORI]=['ws','found','ww1','ww2'];
  const familyBooks=['canon-hashirama_senju','canon-mito_uzumaki','canon-kawarama_senju','canon-itama_senju'];
  for(const key of familyBooks)actorBooks[key]=['ws','found','ww1','ww2'];
  // Told anew: these go on after the event, and they have pages for a life in which he died. The others still follow the old plan.
  const retold=['canon-kawarama_senju','canon-itama_senju','canon-hashirama_senju','canon-mito_uzumaki'];
  const goesOn=key=>founders.includes(key)||key===NAORI||retold.includes(key);
  const familyBook=d=>familyBooks.includes(d?.arcId);
  const firstChild=s=>s?.cc?.pair==='hashirama_mito';
  const familyChild=(d,s)=>firstChild(s)&&familyBooks.slice(0,2).includes(d?.arcId)&&!retold.includes(d.arcId);
  const characterPacks = Object.keys(actorBooks);
  var PACK_URLS={
    ...Object.fromEntries(Object.keys(actorBooks).map(k=>[k,'quests/story-'+k.slice(6)+'.json'])),
    extended_family:'quests/extended-family.json'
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

  // Whoever a story kills has a killer of their own. It is never the player just because the player was there.
  const STORY_KILLER={char_shisui_uchiha:['char_danzo_shimura','Danzō Shimura'],char_yahiko:['char_hanzo_ame','Hanzō of the Salamander'],char_hanzo_ame:['char_nagato_uzumaki','Pain']};
  function storyDeath(id){const k=STORY_KILLER[id]||['unknown','Unknown'];return {killer:k[0],killerName:k[1]};}
  // Lives in which the player was wrongly blamed: put the name right, end the vendettas, give the friendships back.
  function clearFalseBlame(s){
    const L=s.ledger;if(!L?.deaths)return;
    for(const id of Object.keys(STORY_KILLER)){
      const d=L.deaths[id];if(!d||d.killer!=='player'||d.cause!=='quest_outcome')continue;
      Object.assign(d,storyDeath(id));
      if(s.passed?.[id]&&typeof s.passed[id]==='object')s.passed[id].killer=d.killer;
      for(const ev of L.events||[])if(ev?.type==='death'&&ev.target===id&&ev.actor==='player'){ev.actor=d.killer;if(ev.meta)ev.meta.killer=d.killer;}
      for(const [who,v] of Object.entries(L.vendettas||{}))if(v?.victimId===id)delete L.vendettas[who];
      for(const [who,list] of Object.entries(L.reactions||{}))for(const r of Array.isArray(list)?list:[]){
        if(r?.victimId!==id||r.type==='grief')continue;
        const n=s.npc?.[who];
        if(n){n.rel=Math.max(-100,Math.min(100,(n.rel||0)-(r.relDelta||0)));if(n.st==='enemy'||n.st==='rival')n.st=n.rel>=50?'friend':'';}
        Object.assign(r,{type:'grief',relDelta:0,line:'Still mourning the loss of '+d.name+'.'});
      }
    }
  }

  // Some books end inside a historical event: the event is the last chapter, and closes the book by itself.
  const EVENT_CHAPTERS={'canon-killer_b-10':['harbour',73],'canon-tobirama_senju-10':['decoy',32],'canon-tsunade_senju-10':['sannin',50],'canon-hanzo_ame-10':['sannin_ame',50],'canon-minato_namikaze-10':['kyuubi',62],'canon-shisui_uchiha-10':['cliff',69],'canon-itachi_uchiha-10':['massacre',70],'canon-fugaku_uchiha-10':['massacre',70],'canon-kakashi_hatake-10':['pain',79],'canon-kitsuchi-10':['clay',72]};
  const EVENT_READERS={procession:['canon-itachi_uchiha'],blindside:['canon-itachi_uchiha','canon-shisui_uchiha']}; // an event inside a book that isn't a chapter of its own: the next chapter tells what came of it
  EVENT_CHAPTERS['canon-madara_uchiha-10']=['valley',1];
  EVENT_CHAPTERS['canon-izuna_uchiha-10']=['ford',-3];
  EVENT_CHAPTERS[NAORI+'-7']=['civilwar',-10];
  EVENT_CHAPTERS['canon-kawarama_senju-4']=['kawarama',-18];
  EVENT_CHAPTERS['canon-itama_senju-5']=['itama',-15];
  EVENT_CHAPTERS['canon-hashirama_senju-4']=['riverbank',-14];
  EVENT_CHAPTERS['canon-mito_uzumaki-6']=['pact',-2];
  EVENT_CHAPTERS[KUSHINA_BOOK+'-10']=['kyuubi',62];
  EVENT_CHAPTERS[SAKUMO_BOOK+'-9']=['whitefang',55];
  EVENT_CHAPTERS[SASORI_BOOK+'-9']=['redsand',57];
  EVENT_CHAPTERS[LEE_BOOK+'-6']=['forest',75];
  EVENT_CHAPTERS[HINATA_BOOK+'-8']=['pain',79];
  EVENT_CHAPTERS[SHIKA_BOOK+'-8']=['bounty',78];
  EVENT_CHAPTERS[A_BOOK+'-3']=['keyhole',59]; // the event is the third chapter: eight more come after it
  EVENT_CHAPTERS[MEI_BOOK+'-8']=['kettle',76];
  EVENT_CHAPTERS[ONOKI_BOOK+'-8']=['loud',78];
  EVENT_CHAPTERS[KISAME_BOOK+'-9']=['fourth',79];
  EVENT_CHAPTERS[RIN_BOOK+'-7']=['quiet',60];
  EVENT_CHAPTERS[TEMARI_BOOK+'-7']=['vigil',76];
  EVENT_CHAPTERS[KABUTO_BOOK+'-7']=['blank',68];
  EVENT_CHAPTERS[YUGITO_BOOK+'-8']=['twodoors',78];
  EVENT_CHAPTERS[IRUKA_BOOK+'-7']=['mill',73];
  EVENT_CHAPTERS[HIRUZEN_BOOK+'-8']=['shortway',64];
  EVENT_CHAPTERS[KURENAI_BOOK+'-9']=['wetpaint',77];
  EVENT_CHAPTERS[ORO_BOOK+'-7']=['leaving',63]; // the event is the seventh chapter: three more come after it
  EVENT_CHAPTERS[GUY_BOOK+'-8']=['crater',79];
  EVENT_CHAPTERS[NEJI_BOOK+'-2']=['envoy',65]; // two events in one book: the second and the tenth chapter
  EVENT_CHAPTERS[NEJI_BOOK+'-10']=['crater',79];
  EVENT_CHAPTERS[GAARA_BOOK+'-5']=['crush_suna',75];
  EVENT_CHAPTERS[GAARA_BOOK+'-8']=['threedays',78];
  for(const key of rainBooks)EVENT_CHAPTERS[key+'-10']=key==='canon-jiraiya'?['rain',78]:['pain',79];
  // An open book lets a life step in later: a chapter is missed when its years have passed or
  // somebody in it is no longer there, and the next one opens without it.
  const OPEN_BOOKS=['canon-itachi_uchiha','canon-fugaku_uchiha','canon-kitsuchi','canon-killer_b',ORO_BOOK,GUY_BOOK,NEJI_BOOK,GAARA_BOOK,KUSHINA_BOOK,SAKUMO_BOOK,SASORI_BOOK,LEE_BOOK,HINATA_BOOK,SHIKA_BOOK,A_BOOK,MEI_BOOK,ONOKI_BOOK,KISAME_BOOK,RIN_BOOK,TEMARI_BOOK,KABUTO_BOOK,YUGITO_BOOK,IRUKA_BOOK,HIRUZEN_BOOK,KURENAI_BOOK,SASUKE,'canon-naruto_uzumaki','canon-jiraiya',...founders,NAORI,...retold];
  const F=()=>window.FRICTION;
  // After a break that was mended, the pages of the lost years count as missed too.
  function chapterMissed(d,s){return (OPEN_BOOKS.includes(d?.arcId)||F()?.mended(d?.arcId,s))&&s.quests?.resolved?.[d.id]?.status!=='completed'&&(curYear(s)>d.yearMax||!writtenState(d,s).has(d.written.with?.[d.step]));}
  // The siege only runs once. Each witness gets a different last page, even in peace.
  function lastPage(book,r,s){
    const first=[].concat(r.text||[])[0]||r.title;
    if(!rainBooks.includes(book))return first;
    const memory=s.quests.stories?.[book]||{},quiet=r.end==='prevented';
    const flags=s.ledger?.flags||{};
    if(book==='canon-jiraiya')return [r.text].flat().filter(Boolean).join(' ')||first;
    let line;
    if(book==='canon-nagato_uzumaki'){
      line=quiet?(flags['rain.peace']?'At the border, you wait four seconds before answering. This time the silence belongs to both sides.':'The tower stays silent. The gate watch hears only the wind in the wires.')
        :r.end==='rain_stops'?'A pulse still moves in the wrist beside the cold receiver. Someone asks you for a blanket.'
        :'You count four seconds after the last receiver goes quiet. Nobody gives another order.';
    }else if(book==='canon-konan'){
      line=quiet?(flags['rain.struck']?'The paper bridge is gone. On the bank lies a single wet square, folded so tightly you cannot open it.':'An unmarked sheet crosses the border. A child folds it into a boat and sets it on the stream.')
        :memory.refuge?'In the shelter, the children take the paper arrows down. Each folds one into a bird to carry home.'
        :'Rain washes the last ink off the paper at the gate. The creases hold.';
    }else{
      line=quiet?'The watch changes at noon. No alarm. You spend the hour you had set aside for the evacuation eating noodles on the step.'
        :memory.rescue?'At roll call you start with the people who needed carrying. Each answer lets another pair of hands rest.'
        :'You take the long road back from the hill, stopping at each doorway to count who made it home.';
      if(flags['rain.played']&&!flags['rain.saved'])line+=' At the noodle stand you leave one stool empty for Jiraiya.';
    }
    return line+' '+first;
  }
  function settleEventChapters(s,q){
    const now=typeof curYear==='function'?curYear(s):(s.by??0)+(s.age||0);
    for(const [id,[event,year]] of Object.entries(EVENT_CHAPTERS)){
      const before=id.replace(/\d+$/,n=>n-1),book=id.replace(/-\d+$/,'');
      const read=OPEN_BOOKS.includes(book)?Object.keys(q.resolved).some(k=>k.startsWith(book+'-')&&q.resolved[k].status==='completed'):q.resolved[before]?.status==='completed';
      // whoever was elsewhere that year has still lived past it
      if((goesOn(book)||rainBooks.includes(book))&&(now<year||!s.crisis?.past?.[event]))continue;
      const r=s.crisis?.past?.[event]||(now>year&&!s.crisis?.active?{y:year,end:'elsewhere',title:'Another history',text:'In your life it never came to that night.'}:null);
      if(!r||q.resolved[id]||!read||F()?.broken(book,s)||F()?.due(book,s))continue;
      const text=lastPage(book,r,s);
      q.resolved[id]={status:'completed',branchLog:[],battles:[],passed:true,endingId:r.end,year:r.y,age:r.y-(s.by??0),outcome:text,summary:(r.title+' — '+text).slice(0,140),count:1};
      delete q.active[id];
      q.consequences.push({year:r.y,age:r.y-(s.by??0),questId:id,text:'The story ended with: '+r.title});
    }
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
    clearFalseBlame(s);
    F()?.tidy(s);
    settleEventChapters(s,q);
    if(!q.canonOnly){
      for(const field of ['resolved','pausedBattles'])for(const id of Object.keys(q[field]||{}))if(retired(id))delete q[field][id];
      q.consequences=q.consequences.filter(c=>c.questId&&!retired(c.questId));
      for(const id of Object.keys(s.npc||{}))if(/^story_CH\d+$/.test(id))delete s.npc[id];
      q.canonOnly=true;
      for(const id of Object.keys(q.active))if(retired(id))delete q.active[id];
      q.pendingBeats=q.pendingBeats.filter(id=>!retired(id));
      q.retiredJobs=true;
    }
    if(typeof s.qCredits !== 'number' || isNaN(s.qCredits)) s.qCredits = 0;
    return q;
  }

  function offlineFallbackPack(key){
    return { packId: key, quests: [], awakenings: {}, _fallback: true };
  }

  function loadPack(key){
    if(PACK_CACHE[key]&&!PACK_CACHE[key]._fallback) return Promise.resolve(PACK_CACHE[key]);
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
    var p = fetch(url, { cache: 'no-cache' }).then(function(r){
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

  // Entry authorization only. A copy issued before a teacher dies stays valid.
  function formulaGate(s){
    if(s.quests?.active?.['PTQ-01']||s.learned?.ptq_hiraishin||s.learned?.sg_ftg_core)return '';
    if(isPlayerRogue(s))return 'The formula requires a trusted teacher or village clearance.';
    const y=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
    const leaf=s.village==='village_konoha'&&y>=0&&!s.ws?.on;
    if(leaf&&s.rank==='kage')return '';
    function contact(id){
      if(!id)return null;
      const n=actorInfo(id,s),f=s.family?.find?.(p=>p.charId===id);
      if(n.dead||n.away||f?.alive===false)return null;
      return Math.max(n.bond,Number(f?.rel||0),Number(s.team?.bonds?.[id]||0));
    }
    const teachers=[['char_tobirama_senju',-10,32],['char_minato_namikaze',53,62]];
    for(const [id,start,end] of teachers){
      if(y<start||y>end||(typeof canonAlive==='function'&&!canonAlive(id,y)))continue;
      const trust=contact(id);
      if(trust!=null&&trust>=(s.team?.sensei?.id===id?40:70))return '';
    }
    if(!leaf)return 'Earn 70 bond with a living formula master, or 40 if they are your squad instructor.';
    const senior=['jonin','spjonin','anbu'].includes(s.rank)||!!s.anbu;
    if(s.villageStanding>=75){
      if(s.warMerit>=10||s.merit>=50)return '';
      const leader=typeof kageOf==='function'?kageOf(s.village,y)?.c?.id:null;
      if(senior&&contact(leader)>=60)return '';
    }
    return 'Learn from a formula master (70 bond, or 40 with your instructor). Leaf clearance requires 75 standing plus either 10 war merit, 50 merit, or 60 Hokage bond as a special jōnin, jōnin or ANBU.';
  }
  // Combat owns the modal until its results and any post-fight choices close.
  // Commit the quest result immediately so reloading cannot replay combat XP.
  let storyFight = null;
  function startStoryBattle(def,act,ch,s,done){
    const b=ch.battle;
    if(!b||!b.name||typeof stEnemy!=='function'||typeof runCombat!=='function'||
       typeof modalQ==='undefined'||typeof nextModal!=='function')
      return {ok:false,reason:'Combat is unavailable.'};
    if(storyFight||s!==S||!s.alive||s.quests?.active?.[def.id]!==act)
      return {ok:false,reason:'This battle is no longer available.'};
    const rank=/^[DCBAS]$/.test(b.rank)?b.rank:'C', spar=!!b.spar;
    const token={}, sceneId=act.sceneId;
    const enemy=stEnemy(b.name,def.written&&b.actor?b.actor:null,rank);
    const spec={kind:spar?'spar':'mission',title:def.title+' · '+b.name,
      enemy,rank,spar,lethal:false,noKS:spar,
      onEnd(result,combat){
        if(storyFight!==token)return;
        storyFight=null;
        if(S!==s||!s.alive||s.quests?.active?.[def.id]!==act||act.sceneId!==sceneId)return;
        const outcome=done(result==='win',result,combat);
        if(typeof save==='function')save();
        if(HEADLESS||window.SL_AUTO)return;
        const resume={title:def.title,choices:[{text:'Return to journal'}],bind(){
          if(S!==s||!s.alive){nextModal();return;}
          if(modalQ.length){modalQ.push(resume);nextModal();return;}
          if(s.quests?.active?.[def.id]===act||outcome?.completed)openQuest(def.id,outcome);
          else openJournal('active');
        }};
        modalQ.push(resume);
      }};
    storyFight=token;
    try{
      modalQ.unshift({combatSpec:spec});
      nextModal();
      return {ok:true,battle:true};
    }catch(err){
      storyFight=null;
      console.error('Quest combat',err);
      return {ok:false,reason:'Could not start this battle.'};
    }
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

  var questIndex;
  // A chapter carries its own dilemma and consequences. The route and witness
  // are stored on the active quest, never on a shared scene definition.
  function chronicleChapters(book,fights={}){
    return book.flatMap(({key,actorId,from,to,years,war,era,village,clan,name,role,place,title,principle,chapters,routes,authored,targetAges,eventFrom})=>{
      const actor=actorId||'story_'+key, bond='$actor.'+actor+'.bond', linked={path:bond,gte:35};
      return chapters.map(([chapter,prompt,a,b,yes,no],i)=>{
        const id=key+'-'+(i+1),prev=key+'-'+i,final=i===9;
        const pick=(id,label,nextScene,passText)=>({id,label,nextScene,passText});
        const entry=i?chapters[i-1]:null;
        const when=undefined;
        const variants=[];
        if(key==='CH1'&&!entry)variants.push({when:{after:{id:'FORD-2'}},set:{prompt:'Sayo recognizes you from Kaji’s ferry. '+prompt}});
        if(entry)for(const [ending,line] of [['a',entry[4]],['b',entry[5]]]){
          variants.push({when:{after:{id:prev,ending}},set:{prompt:'Last time — '+line+'\n\n'+prompt}});
        }else variants.push({when:{path:'$actor.'+actor+'.met',eq:true},set:{prompt:name+' recognizes you. '+prompt}});
        const lead={id:'lead',prompt,variants,choices:[
          pick('together','Ask '+name+' to take the lead','route','“'+principle+'”'),
          pick('self','Take responsibility yourself','route','You will answer for the outcome.'),
          {...pick('partner','Call in a favor · bond 35','route','You agree on a fallback signal.'),when:linked}
        ]};
        const tactics=[
          ['Read the tracks','intelligence','Race the patrol','speed'],
          ['Trace the seal','intelligence','Move before the watch changes','speed'],
          ['Study the witnesses','intelligence','Reach the rendezvous first','speed'],
          ['Check for a decoy','intelligence','Cross the blind spot','speed'],
          ['Reconstruct the timeline','intelligence','Slip past the sentries','speed']
        ][i%5];
        const move=(label,stat)=>({...pick(stat,label,'decision','You buy time to act.'),check:{stat,dc:10+i*2},failText:'The delay costs you the initiative. You can still settle the dispute.'});
        const route={id:'route',prompt:place+' · How will you secure time to decide?',choices:[move(...tactics.slice(0,2)),move(...tactics.slice(2)),pick('wait','Wait for a safe opening','decision','You lose the chance for an early finish.')]};
        const decision={id:'decision',prompt,choices:[pick('a',a,'a',yes),pick('b',b,'b',no)]};
        const encounter=fights[id];
        if(encounter)route.choices.unshift({
          id:'battle',label:encounter.label,battle:encounter,nextScene:'decision',lossScene:'decision'
        });
        const scenes=[lead,route,decision];
        for(const [end,line] of [['a',yes],['b',no]]){
          scenes.push({id:end,prompt:line+' Who should hear your account first?',choices:[
            pick('private','Speak privately with '+name,end+'Close','You keep the details between you.'),
            pick('public','Give the witnesses your account',end+'Close','Your name goes on the record.')]});
          scenes.push({id:end+'Close',prompt:final?'How will you close this chapter of your life?':'What will you take away from '+place+'?',choices:['study','pay'].map((mode,j)=>({
            id:mode,label:j?'Collect your fee':'Stay to train with '+name,passText:line,
            flags:{[id+'.'+end]:true},rewards:{xp:30+i*8,qc:final?5:1}
          }))});
        }
        return {id,category:'character_arc',arcId:key,step:i+1,totalSteps:10,title:name+' · '+chapter,
          premise:title+' · '+role+' · “'+principle+'”',landmark:place,timelines:actorBooks[key],war,village:village||undefined,clan:clan||undefined,
          portrait:actorId,contextRoutes:routes?.[i+1],toldByEvent:i+1>=eventFrom,targetAge:targetAges?.[i],yearMin:years[i],yearMax:to,historyV2:!!actorId,
          minAge:7,requiresQuest:i?prev:undefined,nextQuestId:final?undefined:key+'-'+(i+2),
          actors:[{charId:actor,required:true}],storyActor:actor,storyName:name,when,waitReason:'One year must pass after the previous chapter.',scenes:authored?.[i+1]?[...authored[i+1],...scenes]:scenes};
      });
    });
  }
  function chapterOutcome(def,act,ch,s){
    const [lead,route,decision,report]=act.branchLog.map(l=>l.split(':')[1]);
    const aligned=decision==='a',fast=route!=='wait'&&act.branchLog[1].endsWith(':pass');
    const trust=actorInfo(def.storyActor,s).bond;
    const gain=(lead==='rebuild'?4:lead==='regroup'?3:0)+(aligned?4:1)+(report==='private'?3:0)+(lead==='together'?2:lead==='partner'?-2:0);
    const bonus=fast||lead==='partner'||(def.storyName==='Hotaru Namikaze'&&s.clan==='clan_namikaze'&&route==='speed');
    const rw={...ch.rewards,xp:ch.rewards.xp+(bonus?25:0)+(ch.id==='study'?40:0),
      ryo:ch.id==='pay'?100+def.step*25:0,rep:report==='public'?2:0};
    if(lead==='endorse')rw.qc+=3;
    if(lead==='vouch')rw.rep++;
    if(lead==='adapt')rw.xp+=40;
    if(trust>=35&&def.step===10)rw.qc+=4;
    const flags={...ch.flags};
    if(def.storyActor==='char_obito_uchiha'&&def.step===7&&decision==='a'&&act.battles?.some(b=>b.result==='win'))flags['world.bridge_rescue']=true;
    let outcome='';
    if(def.storyActor==='char_obito_uchiha'&&def.step===7)
      outcome=flags['world.bridge_rescue']?'Obito was rescued at Kannabi Bridge.':'Obito’s rescue remains unconfirmed. You need to win the fight and answer the signal.';
    return {...ch,flags,id:decision,relDelta:{[def.storyActor]:gain},rewards:rw,
      passText:(outcome?outcome+' ':'')+ch.passText+' · '+def.storyName+' bond '+(gain>=0?'+':'')+gain+(bonus?' · Initiative bonus':'')};
  }
  // Fully authored scene lists go straight to the normal journal and battle engine.
  // Written books supply their entire scene graph. The journal, combat and rewards
  // still run through the same entry points as every other quest.
  function writtenChapters(b){
    return b.chapters.map(([title,landmark,premise],i)=>({
      id:b.key+'-'+(i+1),arcId:b.key,category:'character_arc',step:i+1,totalSteps:b.chapters.length,
      title:b.name+' · '+title,storyName:b.name,storyActor:b.actorId,portrait:b.actorId,
      landmark,premise,historyV2:true,timelines:actorBooks[b.key],minAge:b.minAge,
      yearMin:b.years[i],yearMax:b.ends[i],requiresQuest:i?b.key+'-'+i:undefined,
      nextQuestId:i+1<b.chapters.length?b.key+'-'+(i+2):undefined,
      contextRoutes:b.contexts?.[i+1],written:b.rules,scenes:b.authored[i+1],
      eventId:b.events?.[i+1]||(b.eventId&&i+1===(b.eventStep||b.chapters.length)?b.eventId:undefined),
      epilogue:familyBooks.includes(b.key)&&!retold.includes(b.key)||b.key===SASUKE?false:b.eventId?i+1>(b.eventStep||b.chapters.length):i+1>=(b.rules.after||b.chapters.length)
    }));
  }
  function writtenState(d,s){
    const rules=d.written,id=d.storyActor,y=curYear(s),n=actorInfo(id,s),npc=s.npc?.[id]||{};
    const past=k=>s===S&&window.CRISIS?.past?CRISIS.past(k):s.crisis?.past?.[k];
    const event=past(rules.finale)||past(rules.events.stoneSide||rules.finale),mem=s.quests?.stories?.[d.arcId]||{};
    const tags=new Set(Object.keys(mem).filter(k=>mem[k]));
    const flag=(k,yes)=>{if(yes)tags.add(k);};
    const available=k=>{
      const a=actorInfo(k,s),w=window.WLEDGER?.actorStatus(k,s,y);
      return !a.dead&&!a.away&&(!w||w.exists&&w.available)&&a.age>=0;
    };
    const away=s.village!==rules.home||isPlayerRogue(s);
    const enemy=!!(isPlayerRogue(s)||npc.enemy||n.bond<0||away&&s===S&&typeof wtWars==='function'&&
      wtWars().some(w=>w.fronts?.includes(rules.home)));
    const teacher=s.team?.sensei?.id===id||mem.pupil;
    const rank=RANK_IDX[s.rank]??0;
    const familiar=n.met||mem.introduced;
    const trusted=familiar&&(n.bond>=45||n.trust>=25);
    flag('met',familiar);flag('visitor',away);flag('home',!away);
    flag('friend',trusted);flag('enemy',enemy);flag('junior',rank<3);
    flag('student',teacher);flag('squadmate',n.teammate&&!teacher);flag('classmate',n.classmate);
    flag('relative',n.family);flag('authority',s.rank==='kage');flag('dispatch',s.villageStanding>=65);
    flag('rival',npc.rival||s.rival?.id===id||away&&!enemy);
    const dead=k=>actorInfo(k,s).dead||!!s.ledger?.status?.[k]?.lost||window.WLEDGER?.actorStatus(k,s,y)?.state==='dead';
    flag('fallen',dead(id)||rules.fatal.includes(event?.end)&&!s.saved?.[id]);
    const cell=rules.heldFlag&&s.ledger?.flags?.[rules.heldFlag]; // a prisoner can be visited
    flag('present',(available(id)||cell&&!dead(id))&&!tags.has('fallen'));flag('knownArt',s.learned?.[rules.art.node]);
    flag('qualified',!away&&!enemy&&rank>=3&&n.bond>=55&&(teacher||s.villageStanding>=65));
    const role=['enemy','relative','student','squadmate','rival','classmate','friend','authority','met'].find(k=>tags.has(k))||'stranger';
    if(rules.after){
      const lost=s.ledger?.status?.[id]?.lost||s.ledger?.flags?.['kannabi.obito_lost']||event?.end==='stone';
      flag('returned',!lost&&tags.has('present')&&(s.saved?.[id]!=null||['home','friend'].includes(event?.end)||s.arc?.f?.obitoSaved));
    }
    const fr=F()?.peek(d.arcId,s);
    if(fr)for(const k of ['never','blood','sore','breaks'])flag('by_'+k,(fr.due||fr.broken)?.cause===k);
    flag('retry',fr?.tries>0);flag('mended',!!fr?.mended);
    const age=n.age,other=s.partner,paired=other?.charId===id&&other.alive!==false;
    const single=(!other||other.alive===false||paired)&&!npc.spouse&&!npc.spouseId&&!npc.partner&&!npc.married&&npc.status!=='married';
    flag('date',!away&&!enemy&&!teacher&&!n.family&&single&&y<=rules.courtThrough&&
      ((age>=13&&age<18&&s.age>=13&&s.age<18&&Math.abs(age-s.age)<=2)||
       (!rules.teenOnly&&age>=18&&s.age>=18&&Math.abs(age-s.age)<=rules.adultGap)));
    flag('reciprocal',paired||trusted&&!tags.has('rival')&&n.trust>=10);
    for(const [key,person] of Object.entries(rules.cast)){
      flag(key,available(person));flag(key+'Gone',dead(person));
    }
    for(const [key,k] of Object.entries(rules.events)){
      const r=past(k);
      if(r){tags.add(key);tags.add(key+'.'+r.end);}
    }
    for(const [key,rule] of Object.entries(rules.conditions))flag(key,matches(rule,s));
    if(d.arcId===ORO_BOOK||d.arcId===NEJI_BOOK)flag('sasukeLeft',!(d.arcId===ORO_BOOK?tags.has('held'):s.ledger?.flags?.['oro.held']||s.ledger?.flags?.['farbank.played'])&&typeof hxAway==='function'&&hxAway('char_sasuke_uchiha',y));
    if(d.arcId===IRUKA_BOOK){ // whether the boy with the orange crayon can be Naruto, and what happened in the night of the fox
      flag('brother',s.family?.some(a=>a.charId==='char_naruto_uzumaki'));flag('quietfox',s.ledger?.flags?.['kyuubi.attack']===false);
    }
    if([HIRUZEN_BOOK,KURENAI_BOOK].includes(d.arcId))flag('quietfox',s.ledger?.flags?.['kyuubi.attack']===false);
    if(d.arcId===KABUTO_BOOK)flag('warcame',y>79&&s.wars?.ww4?.out!=='prevented'&&past('crater')?.end!=='prevented'&&!window.AKA?.peace(s));
    if(d.arcId===GAARA_BOOK)flag('wartime',y===79&&s.wars?.ww4?.out!=='prevented'&&!past('crater')&&!window.AKA?.peace(s));
    if(id==='char_obito_uchiha'&&!tags.has('returned')){ // believed dead since the bridge, and never found: that's the man with one hole in his mask
      flag('masked',!window.WLEDGER?.getDeath?.(id,s)&&(!!s.ledger?.status?.[id]?.lost||s.ledger?.flags?.['kannabi.obito_lost']||event?.end==='stone'));
      flag('warcame',y>79&&s.wars?.ww4?.out!=='prevented'&&past('crater')?.end!=='prevented'&&!window.AKA?.peace(s));
    }
    if(rainBooks.includes(d.arcId))flag('yahikoLives',window.AKA?.rescued?.(s));
    if(d.arcId==='canon-jiraiya')flag('foxAway',available('char_naruto_uzumaki')&&typeof hxAway==='function'&&hxAway('char_naruto_uzumaki',y)); // on the road with him
    if(d.arcId==='canon-naruto_uzumaki'){ // who has the fox, who's at home, and whether that friend has gone
      const host=typeof bjWho==='function'?bjWho('kurama',y):{};
      flag('youcarry',!!host.you);flag('carries',!host.you&&host.cid===id);
      flag('sasukeLeft',typeof hxAway==='function'&&hxAway('char_sasuke_uchiha',y));
      flag('kin',s.family?.some(a=>a.charId===id));flag('crushed',past('crush')&&past('crush').end!=='prevented');
      flag('wartime11',y>79&&s.wars?.ww4?.out!=='prevented'&&past('crater')?.end!=='prevented'&&!window.AKA?.peace(s));
    }
    if(id==='char_shisui_uchiha'){
      tags.delete('uchiha');tags.delete('eyes');
      flag('uchiha',naturalSharingan(s));flag('eyes',hasSharingan(s));
    }
    if(typeof kageOf==='function')flag('leader',kageOf(rules.home,y)?.c?.id===id);
    for(const [key,who] of Object.entries(rules.seats||{}))flag(key,typeof kageOf==='function'&&kageOf(rules.home,y)?.c?.id===who); // who wears the hat this year
    if(typeof kageOf==='function')for(const [key,person] of Object.entries(rules.cast))flag(key+'Leads',kageOf(rules.home,y)?.c?.id===person);
    for(const [key,expr] of Object.entries(rules.combine||{}))flag(key,testTags(expr));
    function testTags(expr){return !expr||expr.split('|').some(group=>group.split('&').every(k=>k[0]==='!'?!tags.has(k.slice(1)):tags.has(k)))}
    if(founders.includes(d.arcId)){
      const who=d.arcId===founders[0]?'madara':'izuna';
      flag('senju',s.clan==='clan_senju');flag('clansman',s.clan==='clan_uchiha');
      const case_=s.ford?.eyeOwner||s.ledger?.flags?.['ford.eyes'];
      flag('darkened',case_&&case_!=='madara');flag('eyesKept',case_==='keep'||case_==='taken'); // his brother's eyes went into the ground, or to somebody else
      flag('own',s.cc?.pair===who);
      flag('nephew',s.cc?.pair===(who==='madara'?'izuna':'madara'));
      flag('falcon',Object.keys(s.en?.f||{}).some(k=>k.startsWith('madara_falcon.')));
      flag('fordSaved',s.ford?.saved);
      flag('otherBridge',s.ledger?.flags?.['story.canon-izuna_uchiha.bridge']);
    }
    if(d.arcId===SASUKE){
      const f=s.ledger?.flags||{};
      flag('whole',f['massacre.occurred']===false||f['massacre.refuge']&&f['massacre.verdict']!=='blame'||f['massacre.occurred']==null&&(s.arc?.f?.uchihaSafe||s.arc?.prev?.[70]||f['world.uchiha_accord']));
      flag('teacherHere',available('char_itachi_uchiha')&&(f['uchiha.itachi']?['loyal','cleared'].includes(f['uchiha.itachi']):tags.has('whole')));
      flag('evidence',f['massacre.truth']||f['massacre.signed']||f['uchiha.itachi']==='cleared'||mem.copy||mem.trail);
      flag('rescued',f['massacre.care']||f['massacre.sasuke_knows_you']);
      flag('knowsTruth',f['uchiha.truth']);
      const it='char_itachi_uchiha',grave=window.WLEDGER?.getDeath?.(it,s),buried=tags.has('brotherGone');
      flag('gone',!tags.has('whole')&&typeof uchihaHome==='function'&&!uchihaHome(SASUKE.replace('canon-','char_'),y));
      flag('kin',typeof uchihaKin==='function'&&!!uchihaKin(s));flag('uchiha',s.clan==='clan_uchiha');
      flag('itlives',s.saved?.[it]!=null&&!buried);flag('itearly',grave?grave.year<78:buried&&y<79);
      flag('masked8',!s.arc?.f?.obitoSaved&&!window.WLEDGER?.getDeath?.('char_obito_uchiha',s));
      flag('wartime',y===79&&s.wars?.ww4?.out!=='prevented'&&!past('crater')&&!window.AKA?.peace(s));
      flag('sasukeWon',f['uchiha.head']==='char_sasuke_uchiha'||f['uchiha.head']==='sasuke');
      flag('playerWon',f['uchiha.head']==='player');
      flag('itachiWon',f['uchiha.head']==='char_itachi_uchiha'||f['uchiha.head']==='itachi');
    }
    if(d.arcId===KUSHINA_BOOK||familyBook(d)){ // who carries the Nine-Tails this year: Mito or Kushina, the player, or nobody
      const w=typeof bjWho==='function'?bjWho('kurama',y):{};
      flag('foxmine',!!w.you);flag('fox',!w.you&&['char_mito_uzumaki','char_kushina_uzumaki'].includes(w.cid));flag('uzumaki',s.clan==='clan_uzumaki');
    }
    if(d.arcId===SASORI_BOOK){
      flag('kin',s.family?.some(a=>a.charId===id||a.charId==='char_chiyo'));flag('inarms',window.WLEDGER?.getDeath?.(id)?.killer==='char_chiyo');
    }
    if([LEE_BOOK,HINATA_BOOK,SHIKA_BOOK,A_BOOK,MEI_BOOK,ONOKI_BOOK,KISAME_BOOK,RIN_BOOK,TEMARI_BOOK,KABUTO_BOOK,YUGITO_BOOK,IRUKA_BOOK,HIRUZEN_BOOK,KURENAI_BOOK].includes(d.arcId))flag('kin',s.family?.some(a=>a.charId===id));
    if(d.arcId===SAKUMO_BOOK){
      flag('partner',other?.charId===id&&other.alive!==false);flag('kin',s.family?.some(a=>a.charId===id));
    }
    if(d.arcId===KUSHINA_BOOK){
      const love=other?.charId===id&&other.alive!==false;
      flag('partner',love);flag('married',love&&other.status==='married');
      flag('kin',s.family?.some(a=>a.charId===id));
      flag('uzufallen',typeof uzFallen==='function'&&uzFallen(y));
    }
    if(d.arcId===NAORI||familyBook(d)){
      const f=s.ledger?.flags||{};
      flag('senju',s.clan==='clan_senju');
      for(const [name,clan,year] of [['kawarama','senju',-18],['itama','senju',-15],['butsuma','senju',-15],['tajima','uchiha',-15],['naka','uchiha',-10],['naori','uchiha',-10]]){
        if(y<=year)continue;
        const key='char_'+name+'_'+clan;
        const alive=f[name+'.alive']??f['ws.'+name+'_alive']??f[name+'.saved']??f['ws.'+name+'_saved'];
        const lost=s.ledger?.deaths?.[key]||window.WLEDGER?.getDeath(key,s)||(!s.saved?.[key]&&TL[key]&&y>TL[key][1]&&alive!==true)||s.killed?.[key]!=null||s.ledger?.status?.[key]?.lost||alive===false;
        flag(name+'Dead',lost);
        flag(name+'Here',!lost&&(alive===true||s.saved?.[key]!=null)&&!s.ledger?.status?.[key]?.captured);
      }
      const ban=f['izanagi.banned']??f['ws.izanagi_banned'],pact=f['pact.success']??f['ws.pact_success'];
      if(d.arcId===NAORI){flag('clansman',s.clan==='clan_uchiha');flag('campchild',['izuna','madara'].includes(s.cc?.pair));flag('nakaByYou',window.WLEDGER?.getDeath?.('char_naka_uchiha',s)?.killer==='player');}
      flag('ban',ban===true);flag('legal',ban===false);
      flag('pact',pact===true);flag('split',pact===false);
    }
    if(familyBook(d)){
      const f=s.ledger?.flags||{},m='char_mito_uzumaki';
      const relative=k=>s.family?.some(a=>a.charId===k)||firstChild(s)&&[m,'char_hashirama_senju'].includes(k);
      const love=other?.charId===m&&other.alive!==false&&!relative(m)&&available(m);
      flag('partner',love);flag('dating',love&&other.status!=='married');flag('married',love&&other.status==='married');
      flag('ringMine',f['kawarama.ringMine']);flag('huntMine',f['itama.huntMine']);
      flag('hischild',firstChild(s));flag('hisheart',other?.charId==='char_hashirama_senju'&&other.alive!==false&&!relative(other.charId));
      flag('peacekept',f['valley.outcome']==='peace');flag('noduel',f['valley.outcome']==='absent');
      flag('kin',relative(id));flag('sibling',s.family?.some(a=>a.charId===id&&a.sib));
      flag('senju',s.clan==='clan_senju');flag('uchiha',s.clan==='clan_uchiha');
      flag('deepCut',f['story.canon-hashirama_senju.rowers']);
      flag('sharedRoad',f['story.canon-kawarama_senju.two']);
      flag('emptyBlade',f['story.canon-itama_senju.empty']);
      flag('defense',f['story.canon-mito_uzumaki.defense']);
      flag('guarantee',f['pact.uzushioDefenseGuaranteed']===true);
      flag('partial',f['pact.type']==='partial'||f['pact.outcome']==='pact_weakened');
      for(const [key,k] of [['hash','char_hashirama_senju'],['mito',m],['madara','char_madara_uchiha']])flag(key+'Alive',available(k));
      for(const [key,k] of [['butsuma','char_butsuma_senju'],['tajima','char_tajima_uchiha']])
        flag(key+'Dead',dead(k)||f[key+'.alive']===false||f['itama.'+key+'Dead']||f['kawarama.'+key+'Dead']);
      for(const [short,k,t] of [['kaw','kawarama',-18],['it','itama',-15]]){
        const person='char_'+k+'_senju';
        flag(short+'Alive',available(person)&&f[k+'.alive']!==false&&(y<=t||f[k+'.saved']||s.saved?.[person]!=null));
        flag(short+'Dead',dead(person)||y>t&&(f[k+'.saved']===false||f[k+'.alive']===false));
        flag(short+'Spared',f[k+'.sparedByUchiha']);
        flag(short+'Me',f[k+'.sparedByUchiha']&&f[k+'.rescuerId']==='player'&&
          f[k+'.rescuerClan']==='clan_uchiha'&&s.gen===1&&f[k+'.rescuerName']===s.name);
        flag(short+'Kept',past(k)?.end==='prevented');
      }
    }
    const has=testTags;
    const render=text=>(text||'').replace(/\{(\w+)\}/g,(_,k)=>{
      const row=(rules.lines[k]||F()?.book(d.arcId)?.fr.lines?.[k])?.find(([cond])=>has(cond));
      return row?.[1]??'';
    });
    return {role,has,render,event,rank,away,teacher};
  }
  function writtenLock(d,s,x=writtenState(d,s)){
    if(s.crisis?.active)return 'Finish the historical event first.';
    if(familyBook(d)&&!retold.includes(d.arcId)){
      if(x.has('fallen')||s.ledger?.flags?.[d.storyActor.split('_')[1]+'.alive']===false)return d.storyName+' has died. This story ends here.';
      if(!x.has('present'))return d.storyName+' is unavailable.';
      if(curYear(s)>d.yearMax)return 'The moment has passed.';
      if(d.step===1&&!familyChild(d,s)&&!x.has('kin|partner|met')&&!['clan_senju','clan_uchiha','clan_uzumaki'].includes(s.clan))return 'Meet '+d.storyName+' first.';
      return '';
    }
    if(d.friction){
      if((d.written.homeOnly||!DOORS.ABROAD[d.arcId.replace('canon-','')])&&s.village!==d.written.home)return 'This story takes place in '+(typeof vname==='function'?vname(d.written.home).replace(/gakure$/,''):'its own village')+'.';
      return x.has('present')?F().sceneLock(d,s):d.storyName+' is unavailable.';
    }
    if(F()?.lock(d,s))return F().lock(d,s);
    if(curYear(s)>d.yearMax)return 'This moment has passed.';
    if(d.eventId)return 'This chapter is the event of year '+d.yearMin+'. It begins by itself.';
    if(d.written.homeOnly&&x.away)return 'This story takes place in '+(typeof vname==='function'?vname(d.written.home).replace(/gakure$/,''):'its own village')+'.';
    if(!s.quests.active[d.id]){const shut=DOORS.book(d,s,x);if(shut)return shut;} // doors.js; what's already begun may be finished
    // his own child has lived all of this at home; the friend's book would be about somebody else
    if(d.arcId===KUSHINA_BOOK&&s.cc?.pair==='minato_kushina')return 'She is your mother. Your story with her is told in “Child of Minato and Kushina”, on the “This year” board.';
    if(d.arcId==='canon-minato_namikaze'&&s.cc&&(s.family||[]).some(f=>f.charId===d.storyActor))return 'He is your father. Your story with him is told in “Child of Minato and Kushina”, on the “This year” board.';
    if(d.written.after){
      if(!d.epilogue&&x.event)return 'The campaign has ended.';
      if(d.epilogue&&!x.event&&curYear(s)===61&&!s.arc?.done?.[d.written.finale])return 'Finish the historical event first.';
      if(d.epilogue&&!x.has('returned')&&x.has('present')&&!x.event&&curYear(s)<62)return 'Await news from Grass.';
      if(d.epilogue&&!x.has('present')&&!['missing','dead'].includes(window.WLEDGER?.actorStatus(d.storyActor,s,curYear(s))?.state))return 'This shinobi is unavailable.';
      const gate=arcEntryReason(d,s,s.quests.active[d.id]);if(gate)return gate;
    }
    if(d.arcId===SASUKE&&d.step===10&&x.has('whole')&&s===S&&window.CRISIS?.plan()?.def?.id==='succession')return 'Finish the succession tournament first.';
    if(d.epilogue&&d.written.epilogueWith){ // these epilogues are full chapters: who is on stage still counts
      if(x.event==null&&s===S&&window.CRISIS?.plan?.()?.def?.id===d.written.finale)return 'Finish the historical event first.';
      if(!x.has('present'))return d.storyName+' is unavailable.';
      if(!x.has(d.written.with?.[d.step]))return 'This chapter belongs to another history: somebody in it isn’t here, or it never came to this.';
      return '';
    }
    if(d.epilogue){
      if(!x.has(d.written.with?.[d.step]))return 'This chapter belongs to another history: somebody in it isn’t here, or it never came to this.';
      if(!x.event&&!x.away&&window.CRISIS?.defs?.[d.written.finale]&&curYear(s)===d.yearMin&&
          !s.arc?.done?.[d.written.finale]&&s===S&&window.CRISIS.plan()?.def?.id===d.written.finale)
        return 'Finish the historical event first.';
      return '';
    }
    if(s===S&&Object.values(d.written.events).includes(window.CRISIS?.plan?.()?.def?.id))return 'Finish the historical event first.';
    if(!x.has('present'))return d.storyName+' is unavailable.';
    if(goesOn(d.arcId))return x.has(d.written.with?.[d.step])?'':'This chapter belongs to another history: somebody in it isn’t here, or it never came to this.';
    if(x.rank<(x.away||d.step>=d.written.fieldFrom?2:1))return x.away||d.step>=d.written.fieldFrom?'Graduate first.':'Enter the Academy first.';
    if(d.step===1&&x.away&&d.arcId!==SASUKE&&!rainBooks.includes(d.arcId)&&!x.has('met|enemy'))return 'Meet this shinobi first or encounter them across the front.';
    if(d.step>1&&!OPEN_BOOKS.includes(d.arcId)&&!x.has('met'))return 'Meet this shinobi first.';
    if(!x.has(d.written.with?.[d.step]))return 'This chapter belongs to another history: somebody in it isn’t here, or it never came to this.';
    return '';
  }
  function writtenScene(d,a,s,base){
    const x=writtenState(d,s),reason=writtenLock(d,s,x);
    if(reason)return {id:base.id,reason,choices:[]};
    if(familyChild(d,s)&&base.child)base={...base,...base.child};
    if(base.needs&&!x.has(base.needs))base=d.scenes.find(sc=>sc.entry&&x.has(sc.entry))||d.scenes[0];
    if(d.arcId===SASUKE&&base.family&&typeof uchihaLine==='function') // a brother or sister of his hears one sentence more
      base={...base,prompt:[base.prompt,uchihaLine(base.family,s)].filter(Boolean).join('\n\n')};
    const opening=d.contextRoutes&&base===d.scenes[0]?d.contextRoutes.find(r=>x.has(r.test)):null;
    const shut=F()?.doors(d,s,x,base.id)||[];
    const choices=base.choices.filter(c=>x.has(c.if)&&!shut.some(r=>r.choice===c.id)).map(c=>{
      const out={...c,label:x.render(c.label),passText:x.render(c.passText),failText:x.render(c.failText)};

      if(opening&&c===base.choices[0]){
        out.label=opening.choices[0];out.passText=opening.outcomes[0];
      }
      return out;
    });
    return {...base,contextRoute:opening?.id||a.contextRoute||x.role,prompt:[!a.branchLog?.length&&a.opening,x.render(base.prompt),...shut.map(r=>x.render(r.say))].filter(Boolean).join('\n\n'),choices};
  }
  function rememberWritten(d,s,ch,ok){
    const q=s.quests,mem=((q.stories??={})[d.arcId]??={}),id=d.storyActor;
    for(const k of (ok?ch.keep:ch.miss)||[]){
      mem[k]=true;
      window.WLEDGER?.setFlag('story.'+d.arcId+'.'+k,true,s);
    }
    if(d.arcId===SASUKE&&ok){
      const put=(key,value)=>window.WLEDGER.setFlag('uchiha.'+key,value,s);
      if(ch.training)put('support',Object.keys(mem).filter(k=>/^lesson[1-9]$/.test(k)).length);
      if(ch.path)put('sasuke',ch.path);
      if(ch.path==='return')put('returnYear',curYear(s));
      if(ch.path==='stay'&&curYear(s)<79){
        const id='char_itachi_uchiha';
        if(!actorInfo(id,s).dead&&!window.WLEDGER.isDead(id,curYear(s)))
          (s.saved??={})[id]??=curYear(s);
      }
      if(ch.truth)put('truth',true);
    }
    if(d.epilogue&&!writtenState(d,s).has(d.written.after?'returned':'present'))return;
    const n=(s.npc??={})[id]??={rel:0};
    if(!n.mt||n.mt?.how==='your village')n.mt={how:d.landmark,y:curYear(s)};
    n.met=true;n.storyId=d.id;mem.introduced=true;
    if(s.team?.sensei?.id===id)mem.pupil=true;
    const raw=(ok?ch.bond:ch.failBond)||0,gain=F()?.gain(d,s,ch,raw)??raw;
    if(gain||ch.memory){
      window.WLEDGER?.relate(id,{friendship:gain,trust:gain,respect:ch.respect||0,resentment:gain<0?-gain:0},ch.memory||ch.label,s);
      for(const kin of s.family||[])if(kin.charId===id&&kin.alive!==false)kin.rel=clamp((kin.rel||0)+gain,0,100);
      if(s.partner?.charId===id&&s.partner.alive!==false)s.partner.rel=clamp((s.partner.rel||0)+gain,0,100);
    }
  }

  function normalizePack(key, data){
    questIndex=null;
    if(key==='extended_family')return {...data,quests:[]};
    if(data?._fallback)return data;
    if(!Object.hasOwn(actorBooks,key))return {quests:[]};
    {
      const book=data?.book?.[0];
      if(!book||book.key!==key||book.actorId!=='char_'+key.slice(6)||![10,11,12].includes(book.chapters?.length))return {quests:[]};
      F()?.register(book);
      const extra=F()?.scenes(book)||[];
      if(extra.length)PACK_CACHE['friction_'+key]={quests:extra};
      data={awakenings:data.awakenings,quests:book.rules?writtenChapters(book):chronicleChapters([book],data.fights)};
    }
    const rows=data.quests||[];
    if(![10,11,12].includes(rows.length)||rows.some((d,i)=>d.category!=='character_arc'||d.id!==key+'-'+(i+1)))return {quests:[]};
    data={...data,quests:rows.map(normalizeQuestDef)};
    // Cached packs survive a change of life. Derive dates from the current family.
    if(familyBooks.slice(0,2).includes(key))for(const d of data.quests){
      const {yearMin,yearMax,minAge}=d;
      Object.defineProperties(d,{
        yearMin:{enumerable:true,get:()=>familyChild(d,S)?S.by+5+d.step:yearMin},
        yearMax:{enumerable:true,get:()=>familyChild(d,S)?Math.min(15,S.by+7+d.step):yearMax},
        minAge:{enumerable:true,get:()=>familyChild(d,S)?6:minAge}
      });
    }
    return data;
  }
  function loadAllForCurrentEra(s){
    var tl = timelineIdFor(s || S);
    var keys = ['extended_family'];
    for(const key of Object.keys(actorBooks)){
      if(actorBooks[key].includes(tl)||Object.keys(s?.quests?.active||{}).some(id=>id.startsWith(key+'-')))keys.push(key);
    }
    return Promise.all(keys.map(loadPack)).then(function(packs){
      return { timeline: tl, loaded: keys, count: allQuests().length };
    });
  }

  function loadCharacterCatalogue(){
    return Promise.all(characterPacks.map(loadPack));
  }

  function registerPack(key, data){
    if(key && data){
      PACK_CACHE[key] = normalizePack(key, data);
      if(key === 'extended_family' || key === 'saveable_deaths') syncBridgeFromCache();
    }
  }

  function registerConsequences(key,quests){
    for(const d of quests){
      if(!/^AFT-/.test(d.id)||!d.when||!d.storyActor||!d.scenes?.length)throw new Error('Invalid consequence quest '+d.id);
      const ids=new Set(d.scenes.map(x=>x.id));
      for(const sc of d.scenes)for(const c of sc.choices)for(const next of [c.nextScene,c.failScene])
        if(next&&!ids.has(next))throw new Error('Missing scene '+next+' in '+d.id);
    }
    PACK_CACHE[key]={quests:quests.map(d=>({category:'character_arc',step:1,totalSteps:1,minAge:7,consequence:true,of:key.replace('after_',''),arcId:d.id,
      portrait:d.storyActor,actors:[{charId:d.storyActor,required:true}],...d}))};
    questIndex=null;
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
    if(!questIndex)questIndex=new Map(allQuests().map(d=>[d.id,d]));
    return questIndex.get(id)||null;
  }

  function actorInfo(id,s){
    const ids=window.QBRIDGE?.resolveCanonicalIds?.(id)?.aliases||[id];
    const key=ids.find(k=>s.npc?.[k]?.met||s.npc?.[k]?.rel)||ids.find(k=>s.npc?.[k])||id;
    const teammate=ids.some(k=>s.team?.mates?.some?.(m=>m?.id===k)||s.team?.sensei?.id===k);
    const classmate=ids.some(k=>s.npc?.[k]?.classmateYear!=null||s.early?.cls?.some?.(m=>(m?.id??m)===k));
    const kin=s.family?.find?.(f=>ids.includes(f.charId)&&(f.age==null||f.age>=0));
    const n=s.npc?.[key]||{},flags=s.quests?.flags||{};
    const year=(s.by??62)+(s.age||0);
    const seen=ids.some(k=>{const p=s.npc?.[k];return p?.mt? p.mt.how!=='your village'&&(p.mt.y==null||p.mt.y<=year):!!p?.met});
    const wl=window.WLEDGER,status=wl?.actorStatus&&typeof S!=='undefined'&&s===S?wl.actorStatus(id,s).state:'';
    const facets=wl?.relation?wl.relation(key,s):{};
    return {...facets,key,age:questCharacterAge(id,year),teammate,classmate,family:!!kin,sibling:/^((older|younger|elder|little|big|half|twin)[ -]?)*(brother|sister|sibling|twin)$/i.test(kin?.role||''),olderSibling:/(brother|sister|sibling)$/i.test(kin?.role||'')&&kin.age!=null&&kin.age<s.age,met:!!(kin||teammate||classmate||seen||ids.includes(s.partner?.charId)),bond:Number(kin?.rel??n.rel??n.bond??s.team?.bonds?.[key]??0),
      dead:kin?.alive===false||ids.some(k=>s.hx?.dead?.[k]!=null||isActorDead(k,s)||s.passed?.[k]!=null||!!s.npc?.[k]?.died||s.killed?.[k]!=null||s.quests?.deadActors?.[k]),
      away:status==='captive'||status==='missing'||ids.some(k=>flags['captive.'+k]||flags['missing.'+k]||s.npc?.[k]?.captive||s.npc?.[k]?.missing||
        (Array.isArray(s.captives)&&s.captives.some(p=>p&&!p.gone&&(p.id===k||p.cid===k))))};
  }
  function matches(rule,s){
    const year=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
    function test(x,d){
      if(d>16||!x||typeof x!=='object'||Array.isArray(x))return null;
      const keys=Object.keys(x),k=keys[0];
      if(keys.length===1&&(k==='all'||k==='any')){
        const a=x[k];if(!Array.isArray(a)||!a.length)return null;
        const v=a.map(t=>test(t,d+1)),want=k==='any';
        return v.includes(want)?want:v.includes(null)?null:!want;
      }
      if(keys.length===1&&k==='not'){const b=test(x.not,d+1);return b===null?null:!b}
      if(keys.length===1&&typeof x.flag==='string')return !!(s.ledger?.flags?.[x.flag]??s.quests?.flags?.[x.flag]??s.flags?.[x.flag]);
      if(keys.length===1&&x.after?.id){
        const {id,min=0,max=Infinity,ending}=x.after,r=s.quests?.resolved?.[id];
        if(!Number.isInteger(min)||min<0||!(max===Infinity||Number.isInteger(max)&&max>=min))return null;
        return r?.status==='completed'&&Number.isInteger(r.year)&&year>=r.year+min&&year<=r.year+max&&(ending==null||ending===r.endingId);
      }
      if(typeof x.path!=='string'||keys.length!==2)return null;
      let v=s,parts=x.path.split('.');
      if(parts[0]==='$actor'&&parts.length===3){v=actorInfo(parts[1],s);parts=parts.slice(2)}
      if(x.path==='$year'){v=year;parts=[]}
      for(const p of parts){
        if(!p||['__proto__','prototype','constructor'].includes(p)||v==null||typeof v!=='object'||!Object.prototype.hasOwnProperty.call(v,p))return null;
        v=v[p];
      }
      if(v==null)return null;
      const op=keys.find(t=>t!=='path'),n=x[op];
      if(op==='eq')return v===n;
      if(op==='in'&&Array.isArray(n))return n.includes(v);
      if(!Number.isFinite(v)||!Number.isFinite(n))return null;
      return op==='gte'?v>=n:op==='lte'?v<=n:null;
    }
    return rule===undefined||test(rule,0)===true;
  }
  function variant(obj,s){
    const hit=obj.variants?.find(v=>v.when&&matches(v.when,s));
    return hit?{...obj,...hit.set,id:obj.id}:obj;
  }
  const arcEntry = {
    'canon-obito_uchiha': {
      chapters:['canon-minato_namikaze-5'],
      reason:'Complete Minato’s chapter 5.'
    }
  };

  function arcEntryReason(def,s,act){
    const gate=arcEntry[def.arcId];
    if(def.step!==1||!gate||act||s.quests.pausedBattles?.[def.id])return '';
    if(gate.chapters.some(id=>F()?.broken(id.replace(/-\d+$/,''),s)))return ''; // that book will never get there; this one mustn't wait for it
    return gate.chapters.some(id=>s.quests.resolved[id]?.status==='completed')?'':gate.reason;
  }

  function chapterActor(def){
    return def.storyActor||def.portrait;
  }

  function questCharacterAge(id,year){
    return id&&typeof charAgeIn==='function'?charAgeIn(id,year):null;
  }
  function blocked(def,s,act){
    if(def.written)return writtenLock(def,s);
    if(def.clan&&def.clan!==s.clan)return 'Requires the '+questClanName(def.clan)+' clan.';
    if(def.storyActor&&def.portrait&&def.village!==s.village)return 'This assignment requires your original village.';
    const y=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
    const who=def.storyActor;
    if(def.toldByEvent)return 'Kannabi Bridge is now a historical event in year 61. This chapter is being rewritten to follow it.';
    if(retired(def.id)||!who||def.village!==s.village||isPlayerRogue(s))return 'Unavailable for this life.';
    if(def.consequence&&!s.quests.active[def.id]){const shut=DOORS.after(def,s);if(shut)return shut;}
    const n=actorInfo(who,s);
    if(!n.met&&!def.firstMeeting)return 'Meet this character first.'; // some stories are the first meeting
    if(n.away||n.dead||(!s.saved?.[who]&&typeof canonAlive==='function'&&!canonAlive(who,y)))return 'This character is unavailable.';
    const age=n.age;
    if(age!=null&&age<0)return 'This character has not been born yet.';
    const legacyInProgress=act&&def.scenes[0].id.startsWith('story_')&&!String(act.sceneId||'').startsWith('story_');
    if(def.targetAge&&age!=null&&!legacyInProgress){
      const [min,max]=def.targetAge;
      if(age<min||age>max)return 'This chapter requires its lead to be age '+min+'–'+max+'.';
    }
    const entryLock=arcEntryReason(def,s,act);
    if(entryLock)return entryLock;
    if((def.yearMin>y&&!(act?.startedYear<=y))||def.minAge>s.age)return 'Too early for this chapter.';
    if(def.war&&['prevented','peace','ended'].includes(s.wars?.[def.war]?.out))return 'This war is over.';
    if(def.storyActor&&def.storyActor==='char_obito_uchiha'){
      const team=s.team?.sensei?.id==='char_minato_namikaze'||s.team?.mates?.some?.(m=>m.id===who);
      if(!team&&!s.quests.flags.kannabiDispatch){
        if(def.step>3||!(s.villageStanding>=50&&(n.classmate||n.bond>=35||RANK_IDX[s.rank]>=3)))return 'Team assignment or authorized reinforcement required.';
      }
      if(def.step<=7&&s.arc?.f?.obitoSaved)return 'The rescue has already happened.';
    }
    if(def.storyActor&&!(RANK_IDX[s.rank]>=2))return 'Graduate first.';
    if(def.historyV2&&(typeof curYear==='function'?curYear(s):(s.by??62)+s.age)>def.yearMax)return 'The chapter has closed. Return to the journal.';
    if(def.beforeQuest&&(s.quests.active[def.beforeQuest]||s.quests.resolved[def.beforeQuest]))return 'The next chapter has begun.';
    if(!matches(def.while,s))return def.waitReason||'World conditions have changed.';
    if(act?.aftermathRouted)return '';
    for(const a of def.actors||[]){
      if(!a.required)continue;
      const n=actorInfo(a.charId,s);
      if(n.dead){if(!def.aftermathBranch||act)return 'Key character has died. Open the journal to review the outcome.';}
      else if(n.away&&!a.allowCaptive)return 'Waiting for a missing or captive character to return.';
    }
    return '';
  }
  // A finished fight belongs to the life, even if its chapter is dropped.
  function encounterMemory(def,act,s,sc){
    if(!def.storyActor||sc.id!=='lead')return sc;
    if(def.portrait){
      const f=s.family?.find?.(f=>f.charId===def.storyActor);
      const n=actorInfo(def.storyActor,s);
      if(def.storyActor==='char_obito_uchiha'&&def.step===1&&!n.teammate&&s.team?.sensei?.id!=='char_minato_namikaze'){
        sc={...sc,prompt:'The Hokage opens the dispatch. “You know the squad. They need someone they trust on the withdrawal route. Will you go?” '+sc.prompt,choices:[{id:'dispatch',label:'Accept reinforcement orders',flags:{kannabiDispatch:true},nextScene:'route',passText:'The mission office registers you with the support unit.'}]};
      }
      const intro=f?'Your '+f.role+' asks for a private word. ':n.teammate?'Your squad already knows the signal. ':n.classmate?'You remember this drill from the Academy. ':n.bond>=50?'Your friend waves you past the guard. ':'';
      sc={...sc,prompt:intro+sc.prompt};
      if(def.step===10){
        const votes=Array.from({length:9},(_,i)=>s.quests.resolved[def.arcId+'-'+(i+1)]?.endingId).filter(x=>x==='a').length;
        sc.prompt=def.storyName+' remembers '+votes+' times you backed their approach. '+sc.prompt;
        if(votes>=5&&n.bond>=35)sc.choices=[...sc.choices,{id:'endorse',label:'Request a joint endorsement · +3 credits',nextScene:'route',passText:'Both signatures will appear on the final report.'}];
      }
    }
    if(!def.requiresQuest)return sc;
    const previous=s.quests.resolved[def.requiresQuest];
    const previousRoute=previous?.contextRoute&&getQuest(def.requiresQuest)?.contextRoutes?.find(route=>route.id===previous.contextRoute);
    if(previousRoute&&['a','b'].includes(previous.endingId)){
      const outcome=previousRoute.outcomes[previous.endingId==='a'?0:1];
      sc={...sc,prompt:sc.prompt.replace(/Last time — [^\n]*/,()=> 'Last time — '+outcome)};
    }
    const battle=previous?.battles?.[0];
    if(!battle)return sc;
    const routes={
      win:['vouch','earned the initiative','Lead the next move · +1 reputation'],
      lose:['rebuild','lost the fight','Review the defeat together · +4 bond'],
      flee:['regroup','withdrew','Explain the withdrawal · +3 bond'],
      draw:['adapt','fought to a draw','Compare tactics · +40 XP']
    };
    const r=routes[battle.result];if(!r)return sc;
    return {...sc,prompt:'Against '+battle.opponent+' you '+r[1]+'. '+def.storyName+' remembers. '+sc.prompt,
      choices:[{id:r[0],label:r[2],nextScene:'route',passText:'You agree on how to approach the next encounter.'},...sc.choices]};
  }
  function adaptChapterScene(def,act,s,scene){
    if(!Array.isArray(def.contextRoutes))return scene;
    const route=act.contextRoute
      ? def.contextRoutes.find(entry=>entry.id===act.contextRoute)
      : def.contextRoutes.find(entry=>matches(entry.when,s));
    if(!route)return scene;
    if(scene.id==='lead'||scene.id==='route')return {...scene,prompt:route.prompt};
    if(scene.id==='decision'||scene.useContextRoutes){
      const choices=scene.choices.map(choice=>{
        const i=choice.id==='a'?0:choice.id==='b'?1:-1;
        return i<0?choice:{...choice,label:route.choices[i],passText:route.outcomes[i]};
      });
      return {...scene,prompt:route.prompt,choices,contextRoute:route.id};
    }
    const ending=/^([ab])(Close)?$/.exec(scene.id);
    if(!ending)return scene;
    const outcome=route.outcomes[ending[1]==='a'?0:1];
    if(ending[2])return {...scene,choices:scene.choices.map(choice=>({...choice,passText:outcome}))};
    return {...scene,prompt:outcome+' Who should hear your account first?'};
  }
  function liveScene(def,act,s){
    let base=def.scenes.find(sc=>sc.id===act.sceneId);
    if(!base)return null;
    if(def.written){
      const scene=writtenScene(def,act,s,base);
      if(['canon-itachi_uchiha','canon-fugaku_uchiha','canon-shisui_uchiha'].includes(def.arcId)&&typeof uchihaBookLine==='function')
        return uchihaBookLine(def,act,s,scene);
      return scene;
    }
    const sc=adaptChapterScene(def,act,s,encounterMemory(def,act,s,variant(base,s)));
    const reason=blocked(def,s,act)||(!matches(sc.when,s)&&(sc.waitReason||'Waiting for story conditions.'));
    const choices=reason?[]:(sc.choices||[]).filter(c=>matches(c.when,s)).map(c=>variant(c,s));
    return {...sc,choices,reason:reason||(!choices.length?'No choices are available yet.':'')};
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
      if(def&&(def.friction||blocked(def,s,q.active[id])))return;
      var cat = (def && def.category) || q.active[id].category || 'board';
      if(c[cat] != null) c[cat]++;
    });
    return c;
  }

  function questEligibility(def, s){
    s = s || S;
    var q = ensureQuests(s);
    if(def&&retired(def.id))return {ok:false,status:'locked',reason:'Retired story.'};
    if(s?.crisis?.active)return {ok:false,status:'locked',reason:'Not during the crisis.'};
    if(!def || !s || !q) return { ok: false, reason: 'No active life.' };
    if(q.active[def.id]) return { ok: false, status: 'active', reason: 'Already active.' };
    if(def.id==='PTQ-01'&&!q.resolved[def.id]){
      const reason=formulaGate(s);
      if(reason)return {ok:false,status:'locked',reason};
    }
    var isBoard = def.category === 'board';
    if(!isBoard && q.resolved[def.id]) return { ok: false, status: 'resolved', reason: 'Already completed.' };
    if(def.written&&!def.friction&&F()?.broken(def.arcId,s))return {ok:false,status:'broken',reason:F().reason(def.arcId,s)};
    var tl = timelineIdFor(s);
    var y = typeof curYear === 'function' ? curYear(s) : ((s.by != null ? s.by : 62) + (s.age || 0));
    var ntl = normTl(tl);
    if(def.timelines && def.timelines.map(normTl).indexOf(ntl) < 0){
      return { ok: false, status: 'locked', reason: 'Available in ' + def.timelines.join(', ') + ' era.' };
    }
    if(def.storyActor&&!def.portrait&&def.requiresQuest&&q.resolved[def.requiresQuest]?.status==='completed'&&['found','ww1','ww2','war3','mass','naruto'].indexOf(ntl)>['found','ww1','ww2','war3','mass','naruto'].indexOf(def.timeline)&&def.timeline!=='ws')ntl=def.timeline;
    if(def.timeline && normTl(def.timeline) !== ntl){
      return { ok: false, status: 'locked', reason: 'Requires ' + def.timeline + ' era.' };
    }
    if(!def.scenes?.[0]?.choices?.length) return {ok:false,status:'locked',reason:'Missing quest scene.'};
    if(def.waitForInactive&&q.active[def.waitForInactive])return {ok:false,status:'locked',reason:'Finish or abandon the side story first.'};
    if(def.minRank!=null && !(RANK_IDX[s.rank]>= (typeof def.minRank==='number'?def.minRank:RANK_IDX[def.minRank]))) return {ok:false,status:'locked',reason:'Requires rank '+def.minRank};
    if(def.clan && def.clan!==s.clan) return {ok:false,status:'locked',reason:'Requires the '+questClanName(def.clan)+' clan.'};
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
          if(q.resolved[def.prerequisites.completedQuests[pq]]?.status!=='completed'){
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
    if(def.id==='SCD-W2-03')return {ok:false,status:'locked',reason:'This is told in the summer of Year 55.'}; // crisis-whitefang.js
    if(def.id==='VQ-SUNA-03'&&(y<58||cloakOff('char_sasori')))return {ok:false,status:'locked',reason:'Sasori hasn’t gone anywhere.'};
    if(def.id==='SCD-NR-03'&&s.village==='village_konoha')return {ok:false,status:'locked',reason:'This is told in Year 78, by the small house on the road.'}; // crisis-bounty.js
    if(def.id==='SCD-W2-04')return {ok:false,status:'locked',reason:'This is told in Year 57, in Suna.'}; // crisis-redsand.js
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
    if(def.requiresQuest && q.resolved[def.requiresQuest]?.status!=='completed' && !chapterMissed(getQuest(def.requiresQuest),s)){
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
    const reason=blocked(def,s);
    if(reason||!matches(def.when,s))return {ok:false,status:'locked',reason:reason||def.waitReason||'Story conditions unmet.'};
    const first=def.aftermathBranch&&def.actors?.some(a=>a.required&&actorInfo(a.charId,s).dead)?def.aftermathBranch:def.scenes[0].id;
    const opening=liveScene(def,{sceneId:first,aftermathRouted:first===def.aftermathBranch},s);
    if(!opening||opening.reason)return {ok:false,status:'locked',reason:opening?.reason||'Opening unavailable.'};
    var counts = activeSlotCounts(s);
    var cat = def.category || 'board';
    if(!def.friction && Q_CAPS[cat] != null && counts[cat] >= Q_CAPS[cat]){
      return { ok: false, status: 'capped', reason: 'Active ' + cat.replace('_', ' ') + ' slot full (' + counts[cat] + '/' + Q_CAPS[cat] + ').' };
    }
    return { ok: true, status: 'ready', reason: '' };
  }

  function followUps(id,s){
    const source=getQuest(id);
    function linked(r){
      return r?.after?.id===id||['all','any'].some(k=>Array.isArray(r?.[k])&&r[k].some(linked));
    }
    return allQuests().filter(d=>((id==='FORD-2'&&d.id==='CH1-1')||linked(d.when)||d.requiresQuest===id||d.prerequisites?.completedQuests?.includes(id)||source?.nextQuestId===d.id||(d.step===1&&arcEntry[d.arcId]?.chapters.includes(id))||d.friction==='break'&&d.arcId===source?.arcId)&&questEligibility(d,s).ok);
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
      const who=actorInfo(cid,s),delta=Number(deltas[cid]);
      if(who.dead||who.away||!Number.isFinite(delta))return;
      cid=who.key;
      if(!s.npc[cid]) s.npc[cid] = { rel: 0, alive: true, met: true };
      s.npc[cid].met = true;
      if(!s.npc[cid].mt||s.npc[cid].mt.how==='your village')s.npc[cid].mt={how:'shared story',y:(s.by??62)+s.age};
      s.npc[cid].rel = Math.max(-100, Math.min(100, who.bond+delta));
      const relative=s.family?.find?.(f=>f.charId===cid);
      if(relative)relative.rel=s.npc[cid].rel;
      if(s.team?.bonds&&Object.prototype.hasOwnProperty.call(s.team.bonds,cid))s.team.bonds[cid]=s.npc[cid].rel;
    });
  }

  function battleBloodline(s){
    if(typeof D==='undefined'||!D.kgs)return null;
    const lines=[s.clan,...Object.keys(s.blood||{}).filter(c=>s.blood[c]>=20)].filter(c=>c&&s.eligible?.[c]!==false);
    for(const c of new Set(lines)){
      const keys=(CLAN[c]?.awakening||[]).map(a=>a.kg_id);
      if(c==='clan_hyuga')keys.unshift('kg_byakugan');
      const valid=id=>D.kgs[id]&&!s.kg[id]&&id!=='kg_sharingan'&&
        !/mangekyo|eternal|rinne|tenseigan|gold_dust/i.test(id)&&
        (id==='kg_byakugan'||/kekkei/i.test(D.kgs[id].type||''))&&
        (!KG_REQ[id]||s===S&&KG_REQ[id]());
      const rolled=keys.find(id=>s.destiny?.[id]&&valid(id));
      if(rolled)return rolled;
      if(c==='clan_hyuga'&&valid('kg_byakugan')&&!s.kg.kg_tenseigan)return 'kg_byakugan';
    }
    return null;
  }

  function naturalSharingan(s){
    // The inn is a once-only trauma trigger, including dormant Uchiha ancestry.
    return s.age>=6&&(s.clan==='clan_uchiha'||s.blood?.clan_uchiha>=20);
  }

  // Any Sharingan or an eye that grew out of one: there is nothing left to awaken.
  function hasSharingan(s){return !!(s.kg?.kg_sharingan?.stage||['kg_mangekyo_sharingan','kg_eternal_mangekyo_sharingan','kg_rinnegan','kg_rinne_sharingan'].some(k=>s.kg?.[k]));}

  function triggerAwakening(awkId,questId,s){
    s=s||S;
    const q=ensureQuests(s);
    if(!getAwakeningDef(awkId)||!q||awkId!=='AWK-01')return null;
    const previous=q.awakenings[awkId];
    if(previous)return null;
    const year=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
    s.kg=s.kg||{};
    let outcome={id:awkId,mode:'non_clan',name:'Combat-Sharpened Reflexes',
      prose:'You’re still on your feet. You hadn’t expected that.',
      reaction:'Shisui’s looking at your hands, not at your face.',
      effectText:'+3 Speed and +3 Taijutsu'};
    if(naturalSharingan(s)){
      const current=s.kg.kg_sharingan;
      if(!hasSharingan(s)){
        s.kg.kg_sharingan={...current,stage:1,mastery:Math.max(current?.mastery||0,20)};
        if(s.eligible)s.eligible.clan_uchiha=true;
        Object.assign(outcome,{name:'Sharingan (1-Tomoe)',mode:'awakened_1tomoe',effectText:'Sharingan awakened.'});
      }else if(current?.stage===1&&!s.kg.kg_mangekyo_sharingan&&!s.kg.kg_eternal_mangekyo_sharingan&&!s.kg.kg_rinnegan){
        current.stage=2;
        current.mastery=Math.max(current.mastery||0,45);
        Object.assign(outcome,{name:'Sharingan (2-Tomoe)',title:'YOUR SHARINGAN GROWS',mode:'evolved_2tomoe',effectText:'Sharingan advanced to 2-Tomoe.'});
      }else{
        Object.assign(outcome,{name:'You see it coming',title:'YOUR EYES',mode:'already_owned_bonus',effectText:'+3 Genjutsu and +3 Speed'});
        s.stats.genjutsu=(s.stats.genjutsu||10)+3;
        s.stats.speed=(s.stats.speed||10)+3;
      }
      outcome.prose='The snow in the air is standing still. You could count the flakes.';
      outcome.reaction='Shisui knows what that costs. He’s the only one in the room who does.';
    }else{
      const bloodline=battleBloodline(s);
      if(bloodline){
        if(s===S&&typeof awaken==='function')awaken(bloodline,'In the snowed-in inn, with a knife at your throat,');
        if(!s.kg[bloodline])s.kg[bloodline]={stage:0,mastery:0};
        const name=D.kgs[bloodline].name;
        outcome={...outcome,mode:'bloodline',name,kgKey:bloodline,
          prose:'Your inherited '+name+' responds under pressure.',
          reaction:'Shisui steps back to give you room.',
          effectText:name+' awakened.'};
      }else{
        s.stats.speed=(s.stats.speed||10)+3;
        s.stats.taijutsu=(s.stats.taijutsu||10)+3;
      }
    }
    q.awakenings[awkId]={year,age:s.age||0,questId,...outcome};
    q.consequences.push({year,age:s.age||0,questId,text:outcome.effectText});
    if(typeof log==='function'&&s===S)log(outcome.effectText,'good');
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
    if(def.firstMeeting && !actorInfo(def.storyActor,s).met && typeof npc==='function'){var fm=npc(def.storyActor);fm.met=1;fm.mt={how:def.title,y:y};}
    var startScene = def.scenes && def.scenes[0] ? def.scenes[0].id : null;
    var aftermathRouted = false, aftermathReason = null;
    if(def.aftermathBranch && Array.isArray(def.actors)){
      for(var i = 0; i < def.actors.length; i++){
        if(def.actors[i].required&&actorInfo(def.actors[i].charId,s).dead){
          startScene = def.aftermathBranch;
          aftermathRouted = true;
          aftermathReason = 'deceased';
          break;
        }
      }
    }
    const resume=q.pausedBattles?.[questId];
    if(resume&&!aftermathRouted&&def.scenes.some(x=>x.id===resume.sceneId)){
      q.active[questId]=resume;
      delete q.pausedBattles[questId];
    }else q.active[questId] = {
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
    if(def.written&&!resume)q.active[questId].opening=F()?.opening(def,s,writtenState(def,s))||undefined;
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
    if(s?.crisis?.active)return {ok:false,reason:'Not during the crisis.'};
    var scene=liveScene(def,act,s);
    if(scene?.reason)return {ok:false,reason:scene.reason};
    if(!scene) return { ok: false, reason: 'Scene missing.' };
    var ch = null;
    for(var j = 0; j < (scene.choices || []).length; j++){
      if(scene.choices[j].id === choiceId){ ch = scene.choices[j]; break; }
    }
    if(!ch) return { ok: false, reason: 'Choice not found.' };
    if(!def.written&&def.storyActor&&ch.rewards&&!scene.id.startsWith('story_'))ch=chapterOutcome(def,act,ch,s);
    if(def.storyActor&&!def.written){
      s.npc=s.npc||{};
      const friend=s.npc[def.storyActor]||(s.npc[def.storyActor]={rel:0,alive:true});
      friend.met=true;friend.storyId=questId;
      if(def.portrait){friend.mt=friend.mt||{how:'shared mission',y:(s.by??62)+s.age};friend.rel=actorInfo(def.storyActor,s).bond;}
      else friend.storyName=def.storyName;
    }
    if([ch.nextScene,ch.failScene].some(id=>id&&!def.scenes.some(scene=>scene.id===id)))
      return {ok:false,reason:'Missing next scene.'};
    if(questId==='WS-PACT'&&!canDecidePact(s))return {ok:false,reason:'The charter has closed. Abandon this quest.'};
    if(ch.requiresAwakening && act.awakeningsFired.indexOf(ch.requiresAwakening) < 0 && !q.awakenings[ch.requiresAwakening]){
      return { ok: false, reason: 'Requires awakening ' + ch.requiresAwakening };
    }
    if(ch.requiresFlag && !q.flags[ch.requiresFlag]){
      return { ok: false, reason: 'Prerequisite story path not met.' };
    }

    if(ch.battle){
      if(![ch.nextScene,ch.lossScene].every(k=>k&&def.scenes.some(x=>x.id===k)))
        return {ok:false,reason:'Battle continuation missing.'};
      return startStoryBattle(def,act,ch,s,(win,result,combat)=>{
        const year=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
        const info={result,year,scene:scene.id,opponent:ch.battle.name,spar:!!ch.battle.spar};
        if(def.written){F()?.spoke(def,s,ch,scene);rememberWritten(def,s,ch,win);}
        (act.battles??=[]).push(info);
        act.branchLog.push(scene.id+':'+ch.id+(win?':pass':':fail'));
        act.sceneId=win?ch.nextScene:ch.lossScene;
        q.flags[questId+'.'+scene.id+'.battle']=result;
        const narrative=(win?ch.battle.win:ch.battle.loss)||(win?'Victory.':'You regroup.');
        q.consequences.push({questId,year,age:s.age,text:def.title+' · '+result+' · '+narrative});
        return {ok:true,passed:win,narrative,completed:false,nextScene:act.sceneId};
      });
    }
    var passed = true;
    if(ch.check && ch.check.stat){
      var val = (s.stats && s.stats[ch.check.stat]) || 0;
      passed = val >= (ch.check.dc || 0);
    }

    var y = typeof curYear === 'function' ? curYear(s) : ((s.by ?? 62) + (s.age || 0));
    if(def.written){F()?.spoke(def,s,ch,scene);rememberWritten(def,s,ch,passed);
      if(passed&&ch.fx&&familyBook(def)&&s===S&&!HEADLESS){
        const age=questCharacterAge(def.storyActor,curYear(s));
        setTimeout(()=>{if(s===S)window.FoundingFX?.play(ch.fx,age);},0);
      }
    }
    if(scene.contextRoute)act.contextRoute=scene.contextRoute;
    act.branchLog.push(scene.id + ':' + ch.id + (passed ? ':pass' : ':fail'));

    var flagsToSet = passed ? ch.flags : (ch.failFlags || ch.flags);
    if(flagsToSet){
      Object.keys(flagsToSet).forEach(function(fk){
        q.flags[fk] = flagsToSet[fk];
        if(s.ledger?.flags&&Object.hasOwn(s.ledger.flags,fk))s.ledger.flags[fk]=flagsToSet[fk]; // a recorded world fact has one value
      });
    }
    function rememberSurvivor(id){
      const actor=actorInfo(id,s);
      if(actor.dead||actor.away)return;
      (s.saved??={})[id]=y;
    }
    if(flagsToSet?.['world.bridge_rescue']){((s.arc??={}).f??={}).obitoSaved=1;rememberSurvivor('char_obito_uchiha');}
    if(flagsToSet?.['world.uchiha_accord']){
      ['char_fugaku_uchiha','char_shisui_uchiha','char_mikoto_uchiha'].forEach(rememberSurvivor);
      s.arc=s.arc||{};s.arc.prev=s.arc.prev||{};s.arc.prev[70]=1;
      s.arc.f=s.arc.f||{};s.arc.f.uchihaSafe=1;
    }
    if(passed)for(const [id,why] of Object.entries(ch.save||{})){ // a choice that spares somebody the death history had for them
      rememberSurvivor(id);
      if(s.saved?.[id]===y)q.consequences.push({year:y,age:s.age||0,questId,text:why});
    }
    if(ch.relDelta) applyRelDeltas(ch.relDelta, s);
    if(ch.markNpcDead){
      if(!s.npc) s.npc = {};
      if(!s.npc[ch.markNpcDead]) s.npc[ch.markNpcDead] = { rel: 0, alive: false, met: true };
      else s.npc[ch.markNpcDead].alive = false;
      s.npc[ch.markNpcDead].dead = 1;
      q.flags['dead.' + ch.markNpcDead] = true;
      if(typeof window !== 'undefined' && window.WLEDGER && typeof window.WLEDGER.recordDeath === 'function'){
        try { window.WLEDGER.recordDeath(ch.markNpcDead, Object.assign({ cause: 'quest_outcome', questId: questId, year: y }, storyDeath(ch.markNpcDead))); } catch(e){}
      }
      if(typeof window !== 'undefined' && window.QBRIDGE && typeof window.QBRIDGE.onQuestEvent === 'function'){
        try { window.QBRIDGE.onQuestEvent(s, Object.assign({ type: 'quest_kill', targetId: ch.markNpcDead, questId: questId, year: y }, storyDeath(ch.markNpcDead))); } catch(e){}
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
      rewardRes = claimRewards(questId, rKey, payout, s);
    }

    var narrative = passed ? (ch.passText || '') : (ch.failText || ch.passText || '');
    var completed = false;
    const nextScene=passed?ch.nextScene:(ch.failScene||ch.nextScene);
    if(nextScene){
      act.sceneId = nextScene;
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
        branchLog: act.branchLog.slice(), battles:act.battles||[], passed,
        endingId: ch.id,
        year: y,
        age: s.age || 0,
        contextRoute: act.contextRoute,
        outcome: narrative,
        summary: (def.title + ' — ' + narrative).slice(0, 140),
        count: prevCount + 1
      };
      if(def.written)F()?.after(def,s,ch,writtenState(def,s).has('present'));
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
      followUps(questId,s).forEach(d=>{if(!q.pendingBeats.includes(d.id))q.pendingBeats.push(d.id);});
    }
    if(completed&&def.arcId===SASUKE&&def.step===6&&s===S)window.FARBANK?.after(); // he has gone, and somebody is running along the street
    if(typeof save === 'function') save();
    updateQuestBadge();
    return { ok: true, sour: !!def.written&&(def.friction==='break'||def.friction==='mend'&&completed&&!ch.mend||((passed?ch.bond:ch.failBond)||0)<=-6), passed: passed, narrative: narrative, awakening: awkRes, rewards: rewardRes, completed: completed, nextScene: act.sceneId || null };
  }

  function abandonQuest(questId, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!q || !q.active[questId]||storyFight) return false;
    if(getQuest(questId)?.written||q.active[questId].battles?.length)(q.pausedBattles??={})[questId]=q.active[questId];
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
      if((def.arcId===SASUKE||rainBooks.includes(def.arcId)||familyBook(def)&&!retold.includes(def.arcId))&&actorInfo(def.storyActor,s).dead){
        delete q.active[id];
        const text=def.storyName+' died before you could finish “'+def.landmark+'”.';
        q.resolved[id]={status:'branched_deceased',endingId:'actor_deceased',year:y,age:s.age,summary:text,count:1};
        q.consequences.push({year:y,age:s.age,questId:id,text});
        actions.push({questId:id,action:'archived_deceased',reason:'deceased'});
        return;
      }
      // 1. Check required actor liveness
      var deadActor = null;
      if(Array.isArray(def.actors)){
        for(var i = 0; i < def.actors.length; i++){
          if(def.actors[i].required && actorInfo(def.actors[i].charId,s).dead){
            deadActor = def.actors[i].charId;
            break;
          }
        }
      }
      if(deadActor){
        if(act.aftermathRouted)return;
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
      if((def.id==='WS-PACT'&&!canDecidePact(s))||(def.yearMax != null && y > def.yearMax + (def.historyV2?0:5))){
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
    if(!q || !questId||!questEligibility(getQuest(questId),s).ok) return { shown: false, queued: false };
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
    loadAllForCurrentEra(s).then(()=>{
      if(S!==s||q.boardYear!==y)return;
      const ready=new Set(q.pendingBeats.filter(id=>!getQuest(id)||questEligibility(getQuest(id),s).ok));
      for(const d of allQuests()){
        if((['main','character_arc'].includes(d.category)||d.requiresQuest||d.when)&&questEligibility(d,s).ok){
          ready.add(d.id);
          if(d.consequence)(q.seenAftermath??={})[d.id]=true;
        }
      }
      q.pendingBeats=[...ready];
      updateQuestBadge();
    });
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
      if(def.timeline && def.timeline !== tl) return;
      var st = statusOf(def, s);
      if(st!=='ready'&&!(st==='active'&&!blocked(def,s,q.active[def.id])))return;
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
    return AVATAR.char(charId, {cls: cls || 'q-port', alt: ''}) || '<span>📜</span>';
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
    var n = Object.keys(q.active).length + q.pendingBeats.filter(id=>{const d=getQuest(id);return d&&questEligibility(d,S).ok;}).length;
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
    var chipTxt = st === 'active' ? '▶ Active' : (st === 'ready' ? (def.category === 'board' ? '📌 Board' : '📜 Ready') : (st === 'resolved' ? '✓ Resolved' : st === 'broken' ? '✂ Broken off' : '🔒 Locked'));
    var cardCls = st === 'active' ? 'q-active' : (st === 'ready' && def.category !== 'board' ? 'q-gold' : (st === 'locked' || st === 'broken' ? 'q-locked' : ''));
    var stepTxt = def.step ? ('Step ' + def.step + '/' + def.totalSteps + ' · ') : (def.rankTier ? ('Rank ' + def.rankTier + ' · ') : '');
    var h = '<div class="q-card ' + cardCls + '">' +
      '<div class="q-port-box">' + portraitMarkup(def.portrait) + '</div>' +
      '<div class="q-body">' +
        '<div class="q-top"><div class="q-title">' + esc(def.title) + '</div><span class="q-chip ' + chipCls + '">' + chipTxt + '</span></div>' +
        '<div class="q-meta">' + esc(stepTxt + (def.landmark || def.region || '')) + (def.techniqueName ? ' · <b>' + esc(def.techniqueName) + '</b>' : '') + '</div>' +
        '<div class="q-desc">' + esc(def.premise || '') + '</div>';
    if(st === 'locked' || st === 'capped' || st === 'broken'){
      h += '<div class="q-lock-why">'+(st==='broken'?'✂ ':'🔒 ') + esc(elig && elig.reason ? elig.reason : 'Requirements not met.') + '</div>';
    }
    h += '<div class="q-acts">';
    if(st === 'active'){
      h += '<button class="q-btn pri" data-qplay="' + esc(def.id) + '">▶ Continue</button>' +
           '<button class="q-btn" data-qdrop="' + esc(def.id) + '">'+(S.quests.active[def.id]?.battles?.length?'Pause':'Abandon')+'</button>';
    } else if(st === 'ready'){
      h += '<button class="q-btn pri" data-qstart="' + esc(def.id) + '">' + (S.quests.pausedBattles?.[def.id]?'Resume after battle':def.category === 'board' ? '📌 Accept Job' : '📜 Start Quest') + '</button>';
    }
    h += '</div></div></div>';
    return h;
  }

  function questClanName(id){
    return typeof cname==='function'?cname(id):id.replace(/^clan_/,'').replace(/^./,letter=>letter.toUpperCase());
  }

  function storyActorGone(id,s){ // dead in this life, whether canon or this save decided it
    const y=curYear(s);
    return !!id&&(actorInfo(id,s).dead||(!s.saved?.[id]&&typeof TL!=='undefined'&&!!TL[id]&&y>TL[id][1]&&typeof canonAlive==='function'&&!canonAlive(id,y)));
  }
  /* why a chapter can never open again in this life: [short label, sentence], or null while it still can */
  function storyClosed(def,s){
    const y=curYear(s),id=chapterActor(def),name=def.storyName||'This character',age=questCharacterAge(id,y),clan=def.clan?[def.clan]:def.gating?.clanIds||[];
    if(def.written&&!DOORS.ABROAD[String(def.arcId).replace('canon-','')]&&s.village!==def.written.home&&!s.quests?.active?.[def.id])
      return ['Other village','This story takes place in '+(typeof vname==='function'?vname(def.written.home):'another village')+'. Start a life there to play it.'];
    if(def.village&&def.village!==s.village)return ['Other village','This story belongs to '+(typeof vname==='function'?vname(def.village):'another village')+'. Start a life there to play it.'];
    if(clan.length&&!clan.includes(s.clan))return ['Other clan','This story belongs to the '+clan.map(questClanName).join(' or ')+' clan.'];
    if(!def.epilogue&&storyActorGone(id,s))return ['Missed','You are too late: this character has died.'];
    if(def.yearMax!=null&&y>def.yearMax)return ['Missed','You are too late: this chapter ended in year '+def.yearMax+'.'];
    if(def.targetAge&&age!=null&&age>def.targetAge[1])return ['Missed','You are too late: the time for this chapter has passed.'];
    return null;
  }
  function characterRequirements(def,s,act){
    const labels={
      ws:'Warring States',found:'Founding era',ww1:'First War era',ww2:'Second War era',
      war3:'Third War era',mass:'Uchiha crisis era',naruto:'Naruto era'
    };
    const timelines=def.timelines||(def.timeline?[def.timeline]:[]);
    const details=[];
    if(def.written){
      const lock=act?blocked(def,s,act):questEligibility(def,s).reason;
      return '<div class="card">'+esc(lock||def.premise)+' · Years '+def.yearMin+'–'+def.yearMax+'</div>';
    }
    if(timelines.length)details.push('Era: '+timelines.map(t=>labels[normTl(t)]||t).join(' or ')+'.');
    if(def.village){
      const village=typeof vname==='function'?vname(def.village):def.village.replace(/^village_/,'');
      details.push('Village: '+village+'.');
    }
    const clans=def.clan?[def.clan]:def.gating?.clanIds||[];
    if(clans.length){
      const names=clans.map(id=>typeof cname==='function'?cname(id):id.replace(/^clan_/,''));
      details.push('Clan: '+names.join(' or ')+'.');
    }
    if(def.clan)details.push('Requires the '+questClanName(def.clan)+' clan.');
    if(def.yearMin!=null&&def.yearMax!=null)details.push('Years '+def.yearMin+'–'+def.yearMax+'.');
    else if(def.yearMin!=null)details.push('From year '+def.yearMin+'.');
    else if(def.yearMax!=null)details.push('Through year '+def.yearMax+'.');
    if(def.minAge!=null)details.push('Age '+def.minAge+' or older.');
    if(def.storyActor){
      details.push('Genin or higher.');
    }
    const id=chapterActor(def);
    const age=questCharacterAge(id,curYear(s));
    if(def.targetAge){
      const [min,max]=def.targetAge;
      details.push('Quest character must be age '+min+'–'+max+(age>=0&&age!=null?' (currently '+age+')':'')+'.');
    }
    if(id&&!actorInfo(id,s).met){
      const name=(typeof CHAR!=='undefined'&&CHAR[id]?.name)||def.storyName;
      details.push(name?'Meet '+name+' through gameplay.':'Meet the character through gameplay.');
    }
    const entryLock=arcEntryReason(def,s,act);
    if(entryLock)details.push(entryLock);
    if(def.requiresQuest&&s.quests.resolved[def.requiresQuest]?.status!=='completed'){
      const previous=getQuest(def.requiresQuest);
      if(previous)details.push('Complete '+previous.title+'.');
    }
    return details.length?'<div class="card"><b>Chapter requirements</b><ul>'+details.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul></div>':'';
  }

  /* Characters tab: one tall slanted card per character, side by side, to swipe through. An opened character has a slanted bar as heading.
     Tall artwork lives in portraits/story/<name>.webp; without it the normal portrait is set into the card. */
  const STORY_ART={char_shisui_uchiha:'shisui',char_kakashi_hatake:'kakashi',char_minato_namikaze:'minato',char_itachi_uchiha:'itachi',char_killer_b:'killer-b',
    char_fugaku_uchiha:'fugaku',char_obito_uchiha:'obito',char_tobirama_senju:'tobirama',char_hanzo_ame:'hanzo',char_kitsuchi:'kitsuchi'};
  const STORY_ARTIST={char_hanzo_ame:'g-matoshi (DeviantArt)'}; // signed fan art: name the artist
  const BAR_ACCENT={char_a_yotsuki:'#c9503a',char_mei_terumi:'#d07a4e',char_onoki_tsuchikage:'#b9a36a',char_kisame_hoshigaki:'#4f86b3',char_rin_nohara:'#c77fa8',char_temari_kazekage:'#c9a24b',char_kabuto_yakushi:'#9fb0c4',char_yugito_nii:'#4f8fe6',char_iruka_umino:'#d99a4a',char_hiruzen_sarutobi:'#b5653a',char_kurenai_yuhi:'#c2414f',char_shisui_uchiha:'#d8443c',char_itachi_uchiha:'#b8323f',char_fugaku_uchiha:'#c4572f',char_obito_uchiha:'#a274ee',char_kakashi_hatake:'#93aabf',
    char_minato_namikaze:'#e3b32e',char_tobirama_senju:'#4f9be0',char_hanzo_ame:'#6f9a5c',char_killer_b:'#c98f2b',char_kitsuchi:'#a98257',char_orochimaru:'#8f7bb8',char_might_guy:'#5fae5a',char_neji_hyuga:'#a9b4dc',char_gaara_kazekage:'#c9824a',char_kushina_uzumaki:'#d9483b',char_sakumo_hatake:'#dfe3e6',char_sasori:'#c8553d',char_rock_lee:'#5fae57',char_hinata_hyuga:'#b9a5e8',char_shikamaru_nara:'#7f9a6a'};
  function barAccent(id){
    if(BAR_ACCENT[id])return BAR_ACCENT[id];
    let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%360;
    return 'hsl('+h+' 52% 55%)';
  }
  const STORY_COVERS={"char_hiruzen_sarutobi": ["hiruzen_sarutobi", 46, false], "char_hinata_hyuga": ["hinata_hyuga", 59, false], "char_haku_yuki": ["haku_yuki", 50, true], "char_ginkaku": ["ginkaku", 50, true], "char_danzo_shimura": ["danzo_shimura", 67, false], "char_kurotsuchi": ["kurotsuchi", 51, false], "char_konohamaru_sarutobi": ["konohamaru_sarutobi", 48, false], "char_konan": ["konan", 45, false], "char_yugito_nii": ["yugito_nii", 61, false], "char_third_raikage": ["third_raikage", 50, false], "char_second_raikage": ["second_raikage", 49, false], "char_gaara_kazekage": ["gaara_kazekage", 49, false], "char_jiraiya": ["jiraiya", 50, false], "char_sasuke_uchiha": ["sasuke_uchiha", 47, false]};
  function storyCover(id,heading){
    const [slug,x,pair]=STORY_COVERS[id],url='portraits/story/'+slug+'.webp';
    const img='<img src="'+url+'" alt="" loading="lazy" style="object-position:'+x+'% 25%">';
    return img;
  }
  function characterCard(o){ // same fields as characterBar
    const tall=STORY_ART[o.id],word=Math.max(...String(o.name).split(/[\s-]+/).map(w=>w.length+(w.match(/[mw]/gi)||[]).length*.6)); // M and W are wide in capitals
    const corner=['tl','tr','bl','br'].map(c=>'<svg class="qs-c '+c+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#qs-corner"/></svg>').join('');
    const art=STORY_COVERS[o.id]?storyCover(o.id,false):tall?'<img src="portraits/story/'+tall+'.webp" alt="" loading="lazy">':'<span class="qs-back">'+o.art+'</span><span class="qs-face">'+o.art+'</span>';
    const off=o.info==='Broken off'||o.info==='Rivals',locked=!['Ready','Continue','Complete','Broken off','Rivals'].includes(o.info),state=o.after?'aftermath':o.info==='Complete'?'completed':'chapters';
    return '<button type="button" class="qs qs-'+(locked||off?'locked':o.info.toLowerCase())+'" data-arc="'+esc(o.key)+'" aria-label="'+esc(o.name+', '+o.done+' of '+o.total+' chapters, '+o.info)+'" style="'+(STORY_COVERS[o.id]&&o.key?'flex-basis:clamp(128px,20vh,188px);max-width:188px;':'')+'--qa:'+barAccent(o.id)+';--fs:'+Math.min(13,Math.round((word>9?900:1020)/word)/10)+'px">'+
      '<span class="qs-f"><span class="qs-art'+(tall||STORY_COVERS[o.id]?'':' qs-small')+'">'+art+'</span>'+corner+'</span>'+
      '<span class="qs-tx"><b>'+esc(o.name)+'</b><i class="qs-div"></i>'+
      (locked&&!o.done?'<span class="qs-lock">'+(o.info==='Missed'?'⌛':'🔒')+'</span><small>'+esc(o.info)+'</small>':
        '<strong>'+o.done+'/'+o.total+'</strong><small>'+(locked||off?esc(o.info):state)+'</small><span class="qs-pr"><i style="width:'+Math.round(100*o.done/Math.max(1,o.total))+'%"></i></span>')+
      (o.info==='Ready'||o.info==='Continue'?'<em>'+esc(o.info)+'</em>':'')+'</span></button>';
  }
  function characterBar(o){ // o: {key,id,name,done,total,info,note,art}; without a key it is a heading, not a button
    const tag=o.key?'button':'div',icon={Continue:'▶',Ready:'!',Complete:'✓',Missed:'⌛','Broken off':'✂',Rivals:'✂'}[o.info]||'🔒',look={Continue:1,Ready:1,Complete:1}[o.info]?o.info.toLowerCase():'locked';
    return '<'+tag+' class="qp qp-'+look+'"'+(o.key?' type="button" data-arc="'+esc(o.key)+'"':'')+' style="'+(STORY_COVERS[o.id]&&o.key?'flex-basis:clamp(128px,20vh,188px);max-width:188px;':'')+'--qa:'+barAccent(o.id)+'"><span class="qp-in">'+
      '<span class="qp-art'+(STORY_ART[o.id]?' qp-tall':'')+'">'+(STORY_COVERS[o.id]?storyCover(o.id,true):STORY_ART[o.id]?'<img src="portraits/story/'+STORY_ART[o.id]+'.webp" alt="">':o.art)+'</span><span class="qp-tx"><b>'+esc(o.name)+'</b><small>'+o.done+'/'+o.total+' chapters · '+esc(o.info)+'</small>'+
      (o.note?'<small class="qp-note">'+esc(o.note)+'</small>':'')+'</span><span class="qp-st" aria-hidden="true">'+icon+'</span>'+
      '<span class="qp-pr" aria-hidden="true"><i style="width:'+Math.round(100*o.done/Math.max(1,o.total))+'%"></i></span></span></'+tag+'>';
  }

  function characterJournal(list,q){
    const groups=new Map();
    for(const d of list){
      if(d.category!=='character_arc'||!d.arcId)continue;
      if(d.consequence)continue;
      if(!groups.has(d.arcId))groups.set(d.arcId,[]);
      groups.get(d.arcId).push(d);
    }
    const cards=[],afterCards=[];
    // Keep follow-ups with their character even before their world event occurs.
    const follow=new Map(), represented=new Set();
    for(const d of list)if(d.consequence){
      const actor=chapterActor(d);
      if(!follow.has(actor))follow.set(actor,[]);
      follow.get(actor).push(d);
    }
    function followState(actor){
      const rows=follow.get(actor)||[];
      return rows.some(d=>q.active[d.id])?'Continue':rows.some(d=>questEligibility(d,S).ok)?'Ready':'';
    }
    function followHTML(actor){
      const rows=follow.get(actor)||[];
      if(!rows.length)return '';
      let h='<h3>Aftermath stories</h3><div class="muted">These chapters depend on events and choices in this life.</div>';
      for(const d of rows){
        const record=q.resolved[d.id],e=questEligibility(d,S);
        if(record)h+='<details class="card"><summary>'+esc(d.title)+' · Year '+esc(String(record.year))+'</summary>'+esc(record.summary||record.outcome||record.status)+'</details>';
        else if(q.active[d.id]||e.ok)h+=cardHTML(d,q.active[d.id]?'active':'ready',e);
        else h+='<div class="card muted">🔒 <b>'+esc(d.title)+'</b><br>'+esc(e.reason||'Requires a different outcome in this life.')+'</div>';
      }
      return h;
    }
    const names={
      naruto_lanterns:['char_naruto_uzumaki','Naruto Uzumaki'],
      gaara_steps:['char_gaara_kazekage','Gaara'],
      haku_needle:['char_haku_yuki','Haku & Zabuza'],
      madara_falcon:['char_madara_uchiha','Madara Uchiha'],
      jiraiya_book:['char_jiraiya','Jiraiya']
    };
    const back='<button class="q-btn" data-arc="">‹ All characters</button>';
    const state=ENGINE.state();
    const sideBooks=new Map();
    for(const en of ENGINE.list('story')){
      const data=en.data,key='engine-'+en.id,chapters=data.chapters;
      const [id,name]=names[en.id]||[en.id,data.title];
      represented.add(id);
      const step=state.t[en.id]?.st||0,done=chapters.filter(d=>state.d['story|'+en.id+'|'+d.id]!=null).length;
      const current=chapters[step],k=current&&'story|'+en.id+'|'+current.id;
      const active=k&&state.cur?.k===k,ready=k&&!state.cur&&state.off?.k===k&&state.off.y===curYear()&&!state.off.x;
      const reason=k&&!active?ENGINE.why(ENGINE.find(k)):'';
      const info=active?'Continue':ready&&!reason?'Ready':followState(id)||(done===chapters.length?'Complete':!k?'Missed':'Locked');
      const bar={id,name,info,done,total:chapters.length,art:portraitMarkup(id)};
      if(Q_UI.character===key){
        const side=['jiraiya_book','naruto_lanterns','madara_falcon','gaara_steps'].includes(en.id),main='canon-'+id.slice(5);
        let h=back+characterBar(bar)+(side&&groups.has(main)?'<button class="q-btn" data-arc="'+esc(main)+'">View main story</button>':'')+'<h3>'+(side?'Side story · ':'')+esc(data.title)+'</h3>';
        chapters.forEach((d,i)=>{
          const played=state.d['story|'+en.id+'|'+d.id];
          const label=played!=null?'Completed · Year '+played:i<step?'Missed':i>step?'Complete the preceding chapter':active||ready&&!reason?'<button class="q-btn" data-story="'+esc(k)+'">'+(active?'Continue':'Play')+'</button>':esc(reason||'This chapter can appear as you age up.');
          h+='<div class="card"><b>'+esc(d.t)+'</b><div class="muted">'+(d.yr?'Years '+d.yr.join('–')+' · ':'')+label+'</div></div>';
        });
        return h+followHTML(id);
      }
      if(['jiraiya_book','naruto_lanterns','madara_falcon','gaara_steps'].includes(en.id)&&groups.has('canon-'+id.slice(5))){
        sideBooks.set(id,'<button class="q-btn" data-arc="'+esc(key)+'">Side story · '+esc(data.title)+' · '+info+'</button>');
        continue;
      }
      cards.push([info==='Continue'?0:info==='Ready'?1:2,name,characterCard({...bar,key})]);
    }
    for(const [key,arc] of groups){
      const extra=arc.filter(d=>d.friction);
      for(const d of extra)arc.splice(arc.indexOf(d),1);
      if(!arc.length)continue;
      arc.sort((a,b)=>a.step-b.step);
      const first=arc[0], done=arc.filter(d=>q.resolved[d.id]?.status==='completed').length;
      const next=arc.find(d=>q.active[d.id])||arc.find(d=>!q.resolved[d.id]&&!chapterMissed(d,S))||arc.at(-1);
      const off=!!F()?.broken(key,S)&&done<arc.length,talk=extra.find(d=>q.active[d.id]||questEligibility(d,S).ok);
      const active=q.active[next.id],e=questEligibility(next,S);
      const activeLock=active?liveScene(next,active,S)?.reason||blocked(next,S,active):'';
      const profile=chapterActor(first), contact=profile&&actorInfo(profile,S);
      const name=first.storyName||first.arcTitle||(profile||key).replace(/^char_/,'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      const open=active&&!activeLock?'Continue':done===arc.length?'Complete':talk?'Ready':e.ok?'Ready':'',closed=open||active?null:off?[F().peek(key,S).rival?'Rivals':'Broken off',F().reason(key,S)]:storyClosed(next,S);
      represented.add(profile);
      const info=open||followState(profile)||(closed?closed[0]:'Locked');
      const art=profile?portraitMarkup(profile):'<span>📜</span>';
      const bar={id:profile||key,name,done,total:arc.length,info,art,after:!!first.consequence};
      if(Q_UI.character===key){
        const relationship=contact?.met?'Bond '+contact.bond:'Not yet met';
        const place=first.landmark||first.region;
        const age=questCharacterAge(profile,curYear(S));
        let h='<button class="q-btn" data-arc="">‹ All characters</button>'+
          characterBar({...bar,note:relationship+(storyActorGone(profile,S)?' · Died'+(TL[profile]&&!contact?.dead?' in year '+TL[profile][1]:''):age!=null&&age>=0?' · Age '+age:'')+(place?' · '+place:'')})+(STORY_ARTIST[bar.id]?'<div class="qp-by">Artwork: '+esc(STORY_ARTIST[bar.id])+'</div>':'');
        h+=sideBooks.get(profile)||'';
        if(key==='canon-itachi_uchiha'&&window.Crow)h+=Crow.panel(true);
        if(key==='canon-jiraiya'&&q.stories?.[key]?.pupil)
          h+='<button class="q-btn" data-mountain>Mount Myōboku · '+(S.mountain?.won?'Field trial passed':'Visit the toads')+'</button>';
        const mood=off||F()?.due(key,S)||!contact||contact.dead?'':(contact.met||F()?.of(key,S).facts?.has('foreign'))&&F()?.of(key,S).line;
        if(mood)h+='<div class="card q-mood">'+esc(mood)+'</div>';
        for(const d of extra){
          const record=q.resolved[d.id];
          if(record)h+='<details class="card"><summary>'+esc(d.title)+' · Year '+esc(String(record.year))+'</summary>'+esc(record.outcome||record.summary)+'</details>';
          else if(d===talk)h+=cardHTML(d,q.active[d.id]?'active':'ready',{ok:true});
        }
        if(off&&talk)h+='<div class="card"><b>Broken off</b><br>'+esc(F().reason(key,S))+'</div>';
        if(closed)h+='<div class="card"><b>'+esc(closed[0])+'</b><br>'+esc(closed[1])+'</div>';
        if(!open&&!off)h+=characterRequirements(next,S,active);
        for(const d of arc){
          const record=q.resolved[d.id];
          if(record){
            h+='<details class="card"><summary>'+esc(d.title)+' · Year '+esc(String(record.year))+'</summary>'+esc((rainBooks.includes(key)&&d.eventId&&record.outcome)||record.summary||record.status)+'</details>';
            continue;
          }
          if(q.active[d.id]){
            const lock=liveScene(d,q.active[d.id],S)?.reason||blocked(d,S,q.active[d.id]);
            h+=lock?cardHTML(d,'locked',{reason:lock}):cardHTML(d,'active',{ok:false});
            continue;
          }
          const eligible=d===next?e:questEligibility(d,S);
          if(off){h+='<div class="card muted">✂ '+esc(d.title)+(d.eventId?'<br>The year will come all the same. You won’t live it at each other’s side.':'<br>Broken off.')+'</div>';continue;}
          if(eligible.ok||d===next)h+=cardHTML(d,eligible.ok?'ready':eligible.status||'locked',eligible);
          else if(chapterMissed(d,S))h+='<div class="card muted">'+esc(d.title)+'<br>This page is missing from your life. The story goes on without it.</div>';
          else h+='<div class="card muted">'+esc(d.title)+'<br>Complete the preceding chapter'+(d.when?.after?.min?' and age up':'')+'.</div>';
        }
        return h+followHTML(profile);
      }
      cards.push([active&&!activeLock?0:e.ok||talk?1:done===arc.length?4:closed?3:2,name,characterCard({...bar,key})]);
    }
    for(const [id,rows] of follow){
      if(represented.has(id))continue;
      if(rows.length===1){
        const d=rows[0];
        if(!q.active[d.id]&&!q.resolved[d.id]&&!q.seenAftermath?.[d.id]){
          if(!questEligibility(d,S).ok)continue;
          (q.seenAftermath??={})[d.id]=true;
        }
      }
      const key='after-'+id,name=rows[0].storyName||id,done=rows.filter(d=>q.resolved[d.id]?.status==='completed').length;
      const info=followState(id)||(done===rows.length?'Complete':'Locked');
      const bar={id,name,done,total:rows.length,info,art:portraitMarkup(id),after:true};
      if(Q_UI.character===key)return back+characterBar(bar)+followHTML(id);
      afterCards.push([info==='Continue'?0:info==='Ready'?1:2,name,characterCard({...bar,key})]);
    }
    const shelf=(label,items)=>items.length?'<h3>'+label+' ('+items.length+')</h3><div class="muted">Swipe to see more →</div><div class="qs-row">'+
      items.sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1])).map(x=>x[2]).join('')+'</div>':'';
    const loading=characterPacks.some(key=>PACK_INFLIGHT[key]);
    const partial=characterPacks.some(key=>!PACK_CACHE[key]?.quests?.length);
    const notice=loading?'Loading character stories…':partial?'Some character stories could not be loaded. Reopen Characters to retry.':'';
    return (notice?'<div class="muted" role="status">'+esc(notice)+'</div>':'')+
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="qs-corner" viewBox="0 0 24 24"><path d="M1 1h10c5 0 7 5 3 7-3 1-5-2-3-4M1 1v10c0 5 5 7 7 3 1-3-2-5-4-3M1 1l8 8M15 1.5h8M1.5 15v8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9 9l4 1-2 1 1 2-3-1z" fill="currentColor"/></symbol></svg>'+shelf('Character stories',cards)+shelf('Aftermath',afterCards);
  }
  const Q_STARS=(()=>{ // drawn sky behind the journal; colours come from the theme
    const c=['M250 34l42-14 34-12M326 8l-8 60','M262 168l34-30 40 18 14 34','M196 160l14-16-10-22','M30 640l46 24-24 46M300 676l26 24 16-46 30-14'];
    const d=[[250,34,3],[292,20,4],[326,8,5],[318,68,5],[262,168,6],[296,138,5],[336,156,5],[350,190,4],[196,160,2],[210,144,2],[200,122,2],[76,664,5],[52,710,5],[30,640,3],[300,676,5],[326,700,5],[342,654,4],[372,640,4],[24,60,2],[120,92,2],[60,300,2],[372,330,2]];
    return '<svg class="q-stars" viewBox="0 0 390 740" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="330" cy="-10" r="150" opacity=".25"/><circle cx="330" cy="-10" r="205" opacity=".18"/><circle cx="10" cy="700" r="170" opacity=".2"/><path d="'+c.join('')+'" opacity=".5"/></g><g fill="currentColor">'+
      d.map(([x,y,r])=>'<path d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'z"/>').join('')+'</g></svg>';
  })();
  function renderJournal(){
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    if(!S) return;
    var q = ensureQuests(S);
    checkSoftlocks(S);
    var slots = activeSlotCounts(S);
    var list = allQuests();
    var t = Q_UI.tab || 'active';

    var h = '<div class="q-wrap q-sky">' + Q_STARS +
      '<div class="q-hdr"><h3>Quest Journal</h3></div>' +
      '<div class="q-meta">Year '+esc(String(typeof curYear==='function'?curYear(S):(S.by??62)+S.age))+' · Age '+esc(String(S.age))+' · '+Object.values(q.resolved).filter(r=>r.status==='completed').length+' completed · Arcs ' + slots.character_arc + '/' + Q_CAPS.character_arc + '<span class="q-qc">🏅 ' + (S.qCredits || 0) + ' QC</span></div>' +
      '<div class="q-tabs">' +
        [['characters','Characters'],['active','Active'],['available','Available'],['history','History']].map(function(x){
          return '<button class="q-tab' + (t === x[0] ? ' on' : '') + '" data-qtab="' + x[0] + '">' + x[1] + '</button>';
        }).join('') +
      '</div>';

    if(t==='characters')h+=characterJournal(list,q);
    else if(t === 'active'){
      list.filter(d=>d.storyActor&&d.when&&q.resolved[d.requiresQuest]?.status==='completed'&&!q.resolved[d.id]&&!q.active[d.id]&&!matches(d.when,S)).forEach(d=>{
        h+='<div class="q-meta">'+esc(d.storyName)+' returns in Year '+(q.resolved[d.requiresQuest].year+1)+'</div>';
      });
      var actIds = Object.keys(q.active);
      if(!actIds.length){
        h += '<div class="muted" style="padding:10px 2px">No active quests yet. Check <b>Available</b> or <b>Characters</b> to begin.</div>';
      } else {
        actIds.forEach(function(id){
          var def = getQuest(id);
          if(def&&!blocked(def,S,q.active[id])) h += cardHTML(def, 'active', { ok: false });
        });
      }
    } else if(t === 'available'){
      var readyList = list.filter(function(d){return questEligibility(d,S).ok;});
      if(!readyList.length) h += '<div class="muted">No quests are available at age '+esc(String(S.age))+'. Meet shinobi in your village to unlock their stories.</div>';
      readyList.forEach(function(d){ h += cardHTML(d,'ready',questEligibility(d,S)); });
    } else if(t === 'history'){
      h += '<div class="card" style="margin-bottom:8px"><b>🏅 Quest Credit Shop</b><div class="muted" style="margin-bottom:6px">Spend Quest Credits earned from completed quests.</div>';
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

    $('mbox').querySelectorAll('.qs-row').forEach((row,i)=>{
      row.scrollLeft=Q_UI['shelf'+i]||0;row.onscroll=()=>{Q_UI['shelf'+i]=row.scrollLeft;};
    });
    $('mbox').querySelectorAll('[data-mountain]').forEach(b=>b.onclick=()=>{
      modalOn=false;$('modal').classList.remove('on');mountainVisit();
    });
    $('mbox').querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{
      const k=b.getAttribute('data-story'),offer=ENGINE.offer();
      if(!offer||offer.k!==k){renderJournal();return;}
      modalOn=false;$('modal').classList.remove('on');
      if(!ENGINE.open())renderJournal();
    });
    $('mbox').querySelectorAll('[data-arc]').forEach(b=>b.onclick=()=>{Q_UI.character=b.getAttribute('data-arc');renderJournal();$('mbox').scrollTop=0;});
    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qtab]'), function(b){
      b.onclick = function(){ Q_UI.character=null;Q_UI.tab = b.getAttribute('data-qtab'); renderJournalTab(); };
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

  function renderJournalTab(){
    if(typeof HEADLESS !== 'undefined' && HEADLESS) return;
    const life=S;if(!life)return;
    const pending=Q_UI.tab==='characters'?loadCharacterCatalogue():loadAllForCurrentEra(life);
    renderJournal();
    const anchor=$('q-close');
    pending.then(function(){
      if(S===life&&anchor&&$('q-close')===anchor&&$('modal').classList.contains('on'))renderJournal();
    }).catch(e=>console.error('Quest journal',e));
  }

  function openJournal(tabName){
    Q_UI.character=null;
    Q_UI.tab=tabName||'characters';
    renderJournalTab();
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
    var h = '<div class="q-wrap'+(def.written?' q-written':'')+'">' +
      (def.storyName==='Hotaru Namikaze'&&S.clan==='clan_namikaze'?'<div class="q-meta">Family relay training · Speed routes earn the initiative bonus.</div>':'')+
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
        '<div class="q-awk-t">👁️ '+esc(aw.title||'MID-QUEST AWAKENING')+' · ' + esc(aw.name) + '</div>' +
        '<p>' + esc(aw.prose) + '</p>' +
        (aw.reaction ? '<div class="q-awk-re">' + esc(aw.reaction) + '</div>' : '') +
        '<div style="margin-top:6px;font-weight:700;font-size:12px;color:#86efac">✓ ' + esc(aw.effectText) + '</div>' +
      '</div>';
    }
    if(outcomeObj && outcomeObj.narrative){
      h += '<div class="q-res-box'+(outcomeObj.sour?' q-sour':'')+'">' + esc(outcomeObj.narrative);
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
      if(def.storyActor)h+='<div class="q-meta">Bond '+actorInfo(def.storyActor,S).bond+' / 100</div>';
      var scene=liveScene(def,act,S);
      if(def.written&&scene&&!scene.reason&&!def.epilogue&&!def.friction)
        h+='<div class="q-meta">'+esc(({met:'Acquaintance',stranger:'First meeting',records:'Comrade',dispatch:'Reinforcement',rescue:'Rescuer'})[scene.contextRoute]||scene.contextRoute)+' · Trust '+actorInfo(def.storyActor,S).trust+'</div>';
      if(scene){
        if(!outcomeObj&&!def.written) h += '<div class="q-desc" style="margin-bottom:8px">' + esc(def.premise || '') + '</div>';
        h += '<div class="q-dialogue" style="font-weight:700;font-size:13px;margin-bottom:8px;white-space:pre-line">' + esc(scene.reason||scene.prompt) + '</div>';
        (scene.choices || []).forEach(function(ch){
          if(ch.requiresFlag && !q.flags[ch.requiresFlag]) return;
          if(ch.requiresAwakening && act.awakeningsFired.indexOf(ch.requiresAwakening) < 0 && !q.awakenings[ch.requiresAwakening]) return;
          var chk = ch.battle ? (' · '+(ch.battle.spar?'Spar':'Battle')+' · '+ch.battle.rank) : ch.check ? (' [' + ch.check.stat + ' ' + ch.check.dc + ']') : '';
          var isAwk = !!(ch.triggersAwakening || ch.requiresAwakening);
          h += '<button class="q-btn choice' + (isAwk ? ' awk' : '') + '" data-qch="' + esc(ch.id) + '">' + (ch.mark?'★ ':'') + esc(ch.label) + (chk ? ' <span class="muted">' + esc(chk) + '</span>' : '') + '</button>';
        });
      }
    } else if(outcomeObj && outcomeObj.completed){
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
      followUps(questId,S).forEach(d=>{
        h+='<button class="q-btn pri" data-follow="'+esc(d.id)+'">Continue · '+esc(d.title)+'</button>';
      });
      h += '<button class="q-btn" id="q-back-journal">📜 Back to Journal</button></div>';
    }

    h += '<button class="btn" id="q-scene-x" style="margin-top:8px">Close</button></div>';
    $('mbox').innerHTML = h;
    if(def.written)$('mbox').scrollTop=0;
    $('modal').classList.add('on');
    modalOn = true;

    Array.prototype.forEach.call($('mbox').querySelectorAll('[data-qch]'), function(b){
      b.onclick = function(){
        var res = chooseOption(questId, b.getAttribute('data-qch'), S);
        if(res.battle)return;
        if(!res.ok&&typeof toast==='function')toast(res.reason);
        openQuest(questId, res);
        if(typeof render === 'function') render();
      };
    });
    $('mbox').querySelectorAll('[data-follow]').forEach(b=>b.onclick=()=>openQuest(b.dataset.follow));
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
    registerConsequences,
    getPack: function(k){ return PACK_CACHE[k] || null; },
    allQuests: allQuests,
    getQuest: getQuest,
    contactCards:function(s){
      return Object.entries(s.npc||{}).filter(([id,n])=>n?.storyName&&n.met).map(([id,n])=>{
        const info=actorInfo(id,s),d=getQuest(n.storyId);
        return '<div class="card"><b>'+esc(n.storyName)+'</b> · Bond '+info.bond+
          '<div class="muted">'+esc(info.dead?'Deceased':info.away?'Unavailable':d?d.title:n.storyId)+'</div></div>';
      }).join('');
    },
    matches, actorInfo, liveScene, followUps, eligibility: questEligibility,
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
    eventBooks: function(ev){ return [...new Set(Object.keys(EVENT_CHAPTERS).filter(k=>EVENT_CHAPTERS[k][0]===ev).map(k=>k.replace(/-\d+$/,'')).concat(EVENT_READERS[ev]||[]))]; }, // which books lead to this event (crisis-reasons.js)
    state: function(){ return S ? ensureQuests(S) : null; }
  };

  window._QUESTS_API = Q_API;
  if(window.ShinobiLife) window.ShinobiLife.quests = Q_API;
  setTimeout(function(){
    if(window.ShinobiLife && !window.ShinobiLife.quests) window.ShinobiLife.quests = Q_API;
    if(S){ ensureQuests(S); loadAllForCurrentEra(S); wireQuestUI(); }
  }, 0);
})();
