/* ---------- Shindai Quest Engine Phase 1 (v0.5.176) ----------
   Lazy-loaded timeline packs (quests/*.json), save-safe S.quests & S.qCredits,
   once-only reward ledger, anti-softlock guard, clean pacing caps,
   dynamic mid-quest awakenings (AWK-01), World Map scroll markers & mobile Journal UI. */
(function(){
  var Q_VER = 2;
  // Consequence stories: authored follow-ups that exist only when a recorded world fact calls for them.
  const retired=id=>!/^AFT-/.test(id)&&!/^ARC-SHS-(0[1-9]|10)$/.test(id)&&!Object.keys(actorBooks).some(k=>id.startsWith(k+'-')&&/^(?:[1-9]|1[01])$/.test(id.slice(k.length+1)));
  var Q_CAPS = { main: 1, character_arc: 2, pinnacle: 1, board: 3, saveable_canon_death: 2, clan_uprising: 1, legendary_hunt: 2 };
  var Q_SHOP = [
    { id: 'qc_scroll_xp', name: 'Tactical Field Scroll', cost: 8, desc: '+250 XP & +2 Intelligence', apply: function(s){ s.xp=(s.xp||0)+250; s.stats.intelligence=(s.stats.intelligence||10)+2; } },
    { id: 'qc_ryo_stipend', name: 'Daimyō Commission Writ', cost: 6, desc: '+600 ryō & +5 Village Reputation', apply: function(s){ s.ryo=(s.ryo||0)+600; s.rep=(s.rep||0)+5; } },
    { id: 'qc_sp_manual', name: 'Forbidden Training Manual', cost: 15, desc: '+2 Skill Points (SP)', apply: function(s){ s.sp=(s.sp||0)+2; } }
  ];

  const actorBooks={"canon-tsunade_senju":["ww2","war3"],"canon-itachi_uchiha":["mass","naruto"],"canon-minato_namikaze":["ww2","war3","mass"],"canon-kakashi_hatake":["war3","mass","naruto"],"canon-tobirama_senju":["ww1","ww2"],"canon-obito_uchiha":["war3","mass"],"canon-fugaku_uchiha":["mass"],"canon-kitsuchi":["war3","mass"],"canon-hanzo_ame":["ww2"],"canon-killer_b":["war3","mass"]};
  const characterPacks = [...Object.keys(actorBooks), 'arcs_shisui'];
  var PACK_URLS={
    ...Object.fromEntries(Object.keys(actorBooks).map(k=>[k,'quests/story-'+k.slice(6)+'.json'])),
    arcs_shisui:'quests/arcs-shisui.json',extended_family:'quests/extended-family.json'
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

  function reconcileLegacy(s,q){
    const id='char_shisui_uchiha', f=q.flags;
    if(f['arc.shisui.shisui_alive']!==false)return;
    const year=q.resolved['ARC-SHS-08']?.year??((s.by??62)+(s.age||0));
    const npc=((s.npc??={})[id]??={});
    npc.alive=false;npc.dead=1;f['dead.'+id]=true;
    (s.passed??={})[id]??=year;
    if(s.saved)delete s.saved[id];
    for(const key of ['ARC-SHS-09','ARC-SHS-10']){
      delete q.active[key];
      q.pendingBeats=q.pendingBeats.filter(x=>x!==key);
    }
    if(!f['arc.shisui.eye_entrusted']||q.claimedRewards.shisuiLeftEye)return;
    const jar=((s.ey??={}).jar??=[]);
    if(!jar.some(j=>j.source==='ARC-SHS-08'||(j.cid===id&&j.mkSet==='shisui'&&j.side==='L'))){
      jar.push({source:'ARC-SHS-08',cid:id,from:'Shisui Uchiha',side:'L',kg:'kg_sharingan',
        kgs:['kg_sharingan','kg_mangekyo_sharingan'],mkSet:'shisui',mkAb:['koto_subtle'],stage:3,lv:1,y:year});
      q.consequences.push({year,age:s.age,questId:'ARC-SHS-08',text:'Shisui’s left Mangekyō Sharingan is in Clan → Bloodline → Eye jars.'});
    }
    q.claimedRewards.shisuiLeftEye=true;
  }
  // Some books end inside a historical event: the event is the last chapter, and closes the book by itself.
  const EVENT_CHAPTERS={'canon-tobirama_senju-10':['decoy',32],'canon-minato_namikaze-10':['kyuubi',62],'canon-kakashi_hatake-10':['pain',79]};
  function settleEventChapters(s,q){
    const now=typeof curYear==='function'?curYear(s):(s.by??0)+(s.age||0);
    for(const [id,[event,year]] of Object.entries(EVENT_CHAPTERS)){
      const before=id.replace(/\d+$/,n=>n-1);
      // whoever was elsewhere that year has still lived past it
      const r=s.crisis?.past?.[event]||(now>year&&!s.crisis?.active?{y:year,end:'elsewhere',title:'Another history',text:'In your life it never came to that night.'}:null);
      if(!r||q.resolved[id]||q.resolved[before]?.status!=='completed')continue;
      const text=[].concat(r.text||[])[0]||r.title;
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
    reconcileLegacy(s,q);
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
  // Adapt the saved arc without renumbering scenes, flags or completion IDs.
  function adaptHistory(d){
    if(!d||!/^ARC-SHS-\d\d$/.test(d.id)||d.historyV2)return d;
    const step=Number(d.id.slice(-2)),scene=d.scenes[0];
    const friend='char_shisui_uchiha',ally='char_itachi_uchiha';
    const bonded=(id,n)=>({path:'$actor.'+id+'.bond',gte:n});
    const knows=id=>({path:'$actor.'+id+'.met',eq:true});
    d.historyV2=true;
    d.village='village_konoha';
    d.yearMin=Math.max(d.yearMin,[0,62,62,63,63,65,66,67,67,68,69][step]);
    d.yearMax=70;
    const born=step>=9?57:52;
    d.targetAge=[d.yearMin-born,(step>=9?70:69)-born];
    if([3,5].includes(step)){
      d.when={after:{id:d.requiresQuest,min:1}};
      d.waitReason='Let one year pass after the previous chapter.';
    }
    if([2,8,9].includes(step))for(const actor of d.actors)actor.required=true;
    const lead=step===2||step>=9?ally:friend;
    const intro=(when,txt)=>({when,set:{prompt:txt+' '+scene.prompt}});
    scene.variants=[...(scene.variants||[]), // family first
      intro(bonded(lead,50),'Your friend gives you the signal you agreed on.'),
      intro({path:'$actor.'+lead+'.classmate',eq:true},'A familiar Academy hand sign brings you back to your first class together.'),
      intro(knows(lead),'You recognize each other immediately.')
    ];
    if(step===1){
      const original=scene.choices.find(c=>c.id==='chalk_hit');
      if(original){
        scene.choices.unshift({id:'challenge',label:'Accept a training duel',nextScene:'spar_win',lossScene:'spar_loss',
          battle:{name:'Shisui Uchiha',rank:'C',spar:true,win:original.passText,loss:original.failText}});
        for(const won of [true,false]){
          d.scenes.push({id:won?'spar_win':'spar_loss',prompt:won?'You took the point. How will you finish practice?':'You missed the landing. What do you work on next?',choices:[
            {id:'practice',label:'Repeat the footwork together',passText:'The next exchange is slower. You can finally read the landing.',relDelta:{[friend]:won?20:13},flags:{'arc.shisui.training':true},rewards:won?original.rewards:{xp:110,qc:1}},
            {id:'review',label:'Trade notes on the feint',passText:'Your partner points out a tell in your stance. You return the favor.',relDelta:{[friend]:won?16:18},flags:{'arc.shisui.review':true},rewards:{xp:150,qc:2}}
          ]});
        }
      }
    }
    if(step===7){
      const save=scene.choices.find(c=>c.id==='intercept_danzo');
      if(save)save.failFlags={'arc.shisui.saved_shisui':false,'arc.shisui.shisui_poisoned':true};
    }
    if(step===10){
      for(const c of scene.choices){
        if(c.id==='shadow_guardian')c.requiresFlag='arc.shisui.eye_entrusted';
        if(c.id==='crimson_dawn_peace'){
          c.failFlags={'arc.shisui.completed':true,'arc.shisui.partial':true};
          c.variants=[{when:{all:[bonded(ally,40),{flag:'arc.shisui.hokage_writ'}]},set:{check:{stat:'intelligence',dc:19}}}];
        }
      }
    }
    if(step>=3){
      // A settled dispute ends the crisis track, including on an already-open chapter.
      const peace={any:[{path:'arc.f.uchihaSafe',in:[true,1]},{path:'arc.prev.70',in:[true,1]},{flag:'world.uchiha_accord'}]};
      d.prerequisites={...d.prerequisites,worldLedgerNot:[...(d.prerequisites?.worldLedgerNot||[]),'arc.shisui.peace_epilogue']};
      for(const sc of d.scenes){
        sc.variants=[{when:peace,set:{prompt:'Council minutes confirm the settlement. The patrols have stood down. What should the district remember?',choices:[
          {id:'open_record',label:'Publish the agreement',passText:'The terms are read aloud in the market. Families return home.',flags:{'arc.shisui.peace_epilogue':true},rewards:{rep:6,qc:5,xp:220}},
          {id:'private_record',label:'Keep the witnesses anonymous',passText:'The public copy protects everyone who spoke in confidence.',flags:{'arc.shisui.peace_epilogue':true},rewards:{qc:7,xp:240}}
        ]}},...(sc.variants||[])];
      }
    }
    return d;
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
    const enemy=stEnemy(b.name,def.written&&b.actor?b.actor:def.arcId===medicalBook&&spar?medic:null,rank);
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
    return adaptHistory(q);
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
    if(def.storyActor==='char_itachi_uchiha'&&def.step===9){
      if(act.contextRoute==='accord'){
        rw.qc+=2;
        rw.rep+=1;
      }else if(aligned&&trust>=55&&s.villageStanding>=65){
        flags['world.uchiha_accord']=true;
        rw.qc+=4;
      }
    }
    if(def.storyActor==='char_fugaku_uchiha'&&def.step===10&&decision==='a'&&trust>=50&&s.villageStanding>=60)flags['world.uchiha_accord']=true;
    if(def.storyActor==='char_obito_uchiha'&&def.step===7&&decision==='a'&&act.battles?.some(b=>b.result==='win'))flags['world.bridge_rescue']=true;
    let outcome='';
    if(def.storyActor==='char_itachi_uchiha'&&def.step===9&&act.contextRoute!=='accord'){
      outcome=flags['world.uchiha_accord']?'The joint stand-down succeeds. The coup has been prevented.':'This mission ends without a joint stand-down.';
    }
    if(def.storyActor==='char_obito_uchiha'&&def.step===7)
      outcome=flags['world.bridge_rescue']?'Obito was rescued at Kannabi Bridge.':'Obito’s rescue remains unconfirmed. You need to win the fight and answer the signal.';
    if(def.storyActor==='char_fugaku_uchiha'&&def.step===10)
      outcome=flags['world.uchiha_accord']?'The accord passed. The coup has been prevented.':'No accord was reached. The conflict remains unresolved.';
    return {...ch,flags,id:decision,relDelta:{[def.storyActor]:gain},rewards:rw,
      passText:(outcome?outcome+' ':'')+ch.passText+' · '+def.storyName+' bond '+(gain>=0?'+':'')+gain+(bonus?' · Initiative bonus':'')};
  }
  // Fully authored scene lists go straight to the normal journal and battle engine.
  const medicalBook='canon-tsunade_senju', medic='char_tsunade_senju';
  function medicalChapters(book){
    return book.chapters.map(([title,landmark,premise],i)=>{
      const step=i+1,year=book.years[i];
      return {id:book.key+'-'+step,arcId:book.key,category:'character_arc',step,totalSteps:10,
        title:book.name+' · '+title,landmark,premise,storyName:book.name,storyActor:medic,
        actors:[{charId:medic,required:true}],portrait:medic,village:book.village,
        timelines:actorBooks[book.key],historyV2:true,minAge:7,yearMin:year,yearMax:year,
        targetAge:[year-24,year-24],requiresQuest:i?book.key+'-'+i:undefined,
        nextQuestId:step<10?book.key+'-'+(step+1):undefined,
        scenes:book.authored[step],familyLines:book.family};
    });
  }

  function medicalLock(s,def){
    const status=window.WLEDGER?.actorStatus(medic,s);
    if(status&&!status.available)return 'Tsunade is unavailable: '+status.reason+'.';
    if(typeof kageOf==='function'&&kageOf('village_konoha',curYear(s))?.c?.id===medic)
      return 'Tsunade is already Hokage.';
    if(s.npc?.[medic]?.away)return 'Tsunade is away from Konoha.';
    if([5,7].includes(def.step)){
      const id=def.step===5?'SCD-W2-02':'SCD-W2-01';
      if(s.quests.active[id]||s.quests.pausedBattles?.[id])return 'Finish the existing rescue first: '+id+'.';
    }
    return '';
  }

  // The rescue result owns survival. A later death overrides a previous rescue.
  function medicalFamily(s,id,rescue){
    const q=s.quests, person=actorInfo(id,s);
    const record=q.savedDeaths?.[rescue]||q.resolved?.[rescue];
    if(person.dead||record?.outcome==='dead_canon')return 'dead';
    const saved=record?.outcome==='alive_saved'||!!s.saved?.[id]||
      s.ledger?.savedCanon?.['canon_death_'+id.slice(5)]?.saved;
    if(!saved)return curYear(s)>=(rescue==='SCD-W2-02'?43:46)?'dead':'unresolved';
    const st=window.WLEDGER?.actorStatus(id,s);
    return person.away||st&&!st.available&&st.state!=='dead'?'absent':'alive';
  }

  function medicalScene(def,act,s,base){
    const f=s.quests.tsunade||{},n=actorInfo(medic,s);
    const trusted=Math.max(n.trust||0,n.bond)>=50;
    const dan=def.step>=5&&medicalFamily(s,'char_dan_kato','SCD-W2-02');
    const nawaki=def.step>=7&&medicalFamily(s,'char_nawaki_senju','SCD-W2-01');
    const battle=(s.wars?.ww2?.e??50)>=curYear(s)&&!['ended','peace','prevented'].includes(s.wars?.ww2?.out)&&
      ['char_jiraiya','char_orochimaru','char_hanzo_ame'].every(id=>{
        const a=actorInfo(id,s);
        return !a.away&&!a.dead&&window.WLEDGER?.actorStatus(id,s)?.available!==false;
      });
    const pursuit=!!(s.war?.on||s.wars?.ww2?.e>=curYear(s)||
      (typeof wWarAt==='function'&&wWarAt(curYear(s))));
    const report=(f.accepted||f.signed)&&!f.sealed, field=f.testimony||f.juniorReport;
    const learned=s.learned||{}, palm=!!learned.sg_heal_palm;
    const ready=f.invite&&!f.missedBalance||s.stats?.ninjutsu>=45;
    const lesson=f.palm||f.strength||f.seal;
    const available=id=>!id||window.WLEDGER?.actorStatus(id,s)?.available!==false;
    const deputy=f.traineeDeputy||f.juniorDeputy;
    const shift=f.delegate&&available(f.deputyId)||f.relief&&available(f.reliefId);
    const independent=!!(shift&&!f.overnight);
    const marks=[1,4,5,6,7,9].filter(step=>f.marks?.[step]).length;
    const offer=marks>=4&&!f.respect&&!f.decline;
    const agreement=offer&&(f.teaching||f.sharedRota||f.school);
    const need={
      childhood:n.classmate,close:n.classmate||trusted,courier:f.courier,signature:f.accepted||f.signed,
      forged:f.forged,guardWin:f.guardWin,reverseWin:f.reverseWin,openWin:f.openWin,guardLoss:f.guardLoss,
      knowsRoad:f.courier&&f.vouched,battle,flood:!battle,certified:f.certified,
      totalsAvailable:report||field,dan:dan==='alive',noDan:dan==='dead',report,
      willing:(f.cleared||f.appeal)&&!(f.promise&&f.named),testimonyAvailable:field||f.statements,
      danHere:dan==='alive'&&trusted,nawaki:nawaki==='alive',noNawaki:nawaki==='dead',
      ready,owed:f.pilot||f.reverseWin&&!f.taught,canPalm:!palm,canStrength:palm&&!learned.sg_heal_str,
      canSeal:trusted&&f.precision&&learned.sg_heal_str&&learned.sg_heal_reb&&!learned.sg_heal_100,
      traineeHere:f.sponsored&&available('ward_trainee'),juniorHere:f.certified&&available('column_medic'),
      unsigned:trusted&&!s.modes?.path154?.key&&!s.modes?.sage,lesson,
      deputy:deputy&&available(f.deputyId),reliefAvailable:f.funded||f.pilot||f.full||f.certified,
      pursuit,storm:!pursuit,shift,funded:f.funded,book:f.funded||f.independent,
      canTeach:offer&&f.funded&&deputy&&available(f.deputyId),
      canShare:offer,canSchool:offer&&(f.pilot||f.equipment),
      agreement,company:!agreement&&trusted,leave:!agreement
    };
    const alt=base.alternates||[];
    let prompt=base.prompt;
    switch(base.id){
      case 'story_1_1': if(!n.classmate)prompt=n.teammate||s.npc?.[medic]?.mt?.how==='shared mission'?alt[0]:alt[1];break;
      case 'story_2_3': if(!f.publicRoll)prompt=alt[0];break;
      case 'story_3_2': if(!f.guardWin)prompt=alt[f.reverseWin?0:1];break;
      case 'story_3_3': if(!f.guardLoss)prompt=alt[f.reverseLoss?0:1];break;
      case 'story_3_4': if(!f.missedBalance)prompt=alt[0];break;
      case 'story_4_1': case 'story_4_3': if(!battle)prompt=alt[0];break;
      case 'story_4_6': if(!battle||!f.escaped&&!f.separated)prompt=alt[0];break;
      case 'story_5_1': case 'story_5_2': case 'story_5_3':
        if(dan==='dead')prompt=alt[0];
        if(dan==='absent')prompt={
          story_5_1:'Dan is absent. The clerk asks which public records can go forward.',
          story_5_2:'The second signature line is empty. Tsunade puts her pen away.',
          story_5_3:'The meeting ends without word from Dan. The porter leaves his chair beside the door.'
        }[base.id];
        break;
      case 'story_6_7': if(!f.funded)prompt=alt[f.full||f.pilot?0:1];break;
      case 'story_7_1': case 'story_7_2': case 'story_7_3': case 'story_7_4':
        if(nawaki==='dead')prompt=alt[0];
        if(nawaki==='absent')prompt={
          story_7_1:'A sealed parcel has come back undelivered. There is still no word from Nawaki.',
          story_7_2:'Tsunade folds another shirt. “Keep his application here until we hear from him.”',
          story_7_3:'The clerk needs a reply. Neither of you can sign in his place.',
          story_7_4:'The envelope goes back in the drawer. An extra bowl stays in the cupboard.'
        }[base.id];
        break;
      case 'story_8_1': if(!ready)prompt=alt[f.invite||f.observer?0:1];break;
      case 'story_8_6': if(!lesson)prompt=alt[0];break;
      case 'story_9_2': if(!pursuit)prompt=alt[0];break;
      case 'story_9_5': if(!independent)prompt=alt[0];break;
      case 'story_10_2': {
        const family=[dan,nawaki].includes('absent')?4:(dan==='dead'?2:0)+(nawaki==='dead'?1:0);
        prompt=def.familyLines[family]+' '+(f.work?prompt:alt[0]);
        if(!offer)prompt+=' ('+marks+'/4 chapters of support. She has decided to leave.)';
        break;
      }
      case 'story_10_3': if(!agreement)prompt=alt[0];break;
    }
    if(base.needs&&!x.has(base.needs))base=d.scenes[0];
    const choices=base.choices.filter(c=>!c.requires||need[c.requires]).map(c=>{
      const ch={...c};
      if(c.fact==='internal'||c.fact==='audit')ch.independent=independent;
      if(c.fact==='forged'&&f.corrected)ch.check={...c.check,dc:30};
      if(c.fact==='cost'&&f.evidence)ch.check={...c.check,dc:15};
      if(c.fact==='named'&&f.promise)ch.trust=-1;
      if(c.fact==='protected'&&!f.promise)ch.trust=0;
      if(c.fact==='decline'&&f.work)ch.label='Keep the job open for someone else.';
      if(c.fact==='referral')ch.passText='Tsunade writes your introduction. Visit Skills → Sage paths for the slug contract and its trials.';
      if(c.fact==='invite')ch.passText=f.missedBalance?'Start with the fundamentals.':'Precision training opens.';
      return ch;
    });
    const reason=blocked(def,s,act);
    return {...base,prompt,reason,choices:reason?[]:choices};
  }

  function rememberMedical(s,def,ch,passed){
    const f=s.quests.tsunade??={}, fact=passed?ch.fact:ch.failFact;
    const delta=passed?ch.trust:ch.failTrust;
    f[fact]=true;
    if(ch.mark)(f.marks??={})[def.step]=true;
    window.WLEDGER.relate(medic,{friendship:delta,trust:delta},def.title+' · '+(passed?ch.memory:ch.failMemory),s);
    const rel=s.npc[medic].rel,kin=s.family?.find?.(a=>a.charId===medic);
    if(kin)kin.rel=rel;
    if(s.team?.bonds&&Object.hasOwn(s.team.bonds,medic))s.team.bonds[medic]=rel;
    if(fact==='traineeDeputy')f.deputyId='ward_trainee';
    if(fact==='juniorDeputy')f.deputyId='column_medic';
    if(fact==='relief')f.reliefId='relief_medic';
    if(fact==='internal'||fact==='audit')f.independent=ch.independent;
    if(fact==='palm'||fact==='strength'){
      const id=fact==='palm'?'sg_heal_palm':'sg_heal_str';
      (s.learned??={})[id]=1;
      if(s===S&&typeof sgSync==='function')sgSync();
    }
    if(['sharedRota','teaching','relief','pilot'].includes(fact)&&s.actions>0)s.actions--;
    if(fact==='seal')(s.lib??={}).sg_heal_100=1;
    if(fact==='stay'||fact==='farewell'||fact==='quiet'){
      window.WLEDGER.setFlag('world.tsunade_stays',fact==='stay',s);
      window.WLEDGER.recordEvent({type:'quest',year:curYear(s),charId:medic,
        text:fact==='stay'?'Tsunade stayed in Konoha.':'Tsunade left Konoha.'},{state:s});
    }
  }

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
      eventId:b.eventId&&i+1===(b.eventStep||b.chapters.length)?b.eventId:undefined,
      epilogue:b.eventId?i+1>(b.eventStep||b.chapters.length):i+1>=(b.rules.after||b.chapters.length)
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
    flag('present',available(id)&&!tags.has('fallen'));flag('knownArt',s.learned?.[rules.art.node]);
    flag('qualified',!away&&!enemy&&rank>=3&&n.bond>=55&&(teacher||s.villageStanding>=65));
    const role=['enemy','relative','student','squadmate','rival','classmate','friend','authority','met'].find(k=>tags.has(k))||'stranger';
    if(rules.after){
      const lost=s.ledger?.status?.[id]?.lost||s.ledger?.flags?.['kannabi.obito_lost']||event?.end==='stone';
      flag('returned',!lost&&tags.has('present')&&(s.saved?.[id]!=null||['home','friend'].includes(event?.end)||s.arc?.f?.obitoSaved));
    }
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
    if(typeof kageOf==='function')flag('leader',kageOf(rules.home,y)?.c?.id===id);
    for(const [key,expr] of Object.entries(rules.combine||{}))flag(key,testTags(expr));
    function testTags(expr){return !expr||expr.split('|').some(group=>group.split('&').every(k=>k[0]==='!'?!tags.has(k.slice(1)):tags.has(k)))}
    const has=testTags;
    const render=text=>(text||'').replace(/\{(\w+)\}/g,(_,k)=>{
      const row=rules.lines[k]?.find(([cond])=>has(cond));
      return row?.[1]??'';
    });
    return {role,has,render,event,rank,away,teacher};
  }
  function writtenLock(d,s,x=writtenState(d,s)){
    if(s.crisis?.active)return 'Finish the historical event first.';
    if(curYear(s)>d.yearMax)return 'This moment has passed.';
    if(d.eventId)return 'This chapter is the event of year '+d.yearMin+'. It begins by itself.';
    if(d.written.homeOnly&&x.away)return 'This story takes place in Konoha.';
    if(d.written.after){
      if(!d.epilogue&&x.event)return 'The campaign has ended.';
      if(d.epilogue&&!x.event&&curYear(s)===61&&!s.arc?.done?.[d.written.finale])return 'Finish the historical event first.';
      if(d.epilogue&&!x.has('returned')&&x.has('present')&&!x.event&&curYear(s)<62)return 'Await news from Grass.';
      if(d.epilogue&&!x.has('present')&&!['missing','dead'].includes(window.WLEDGER?.actorStatus(d.storyActor,s,curYear(s))?.state))return 'This shinobi is unavailable.';
      const gate=arcEntryReason(d,s,s.quests.active[d.id]);if(gate)return gate;
    }
    if(d.epilogue){
      if(!x.event&&!x.away&&window.CRISIS?.defs?.[d.written.finale]&&curYear(s)===d.yearMin&&
          !s.arc?.done?.[d.written.finale]&&s===S&&window.CRISIS.plan()?.def?.id===d.written.finale)
        return 'Finish the historical event first.';
      return '';
    }
    if(s===S&&Object.values(d.written.events).includes(window.CRISIS?.plan?.()?.def?.id))return 'Finish the historical event first.';
    if(!x.has('present'))return d.storyName+' is unavailable.';
    if(x.rank<(x.away||d.step>=d.written.fieldFrom?2:1))return x.away||d.step>=d.written.fieldFrom?'Graduate first.':'Enter the Academy first.';
    if(d.step===1&&x.away&&!x.has('met|enemy'))return 'Meet this shinobi first or encounter them across the front.';
    if(d.step>1&&!x.has('met'))return 'Meet this shinobi first.';
    return '';
  }
  function writtenScene(d,a,s,base){
    const x=writtenState(d,s),reason=writtenLock(d,s,x);
    if(reason)return {id:base.id,reason,choices:[]};
    if(base.needs&&!x.has(base.needs))base=d.scenes.find(sc=>sc.entry&&x.has(sc.entry))||d.scenes[0];
    const opening=d.contextRoutes&&base===d.scenes[0]?d.contextRoutes.find(r=>x.has(r.test)):null;
    const choices=base.choices.filter(c=>x.has(c.if)).map(c=>{
      const out={...c,label:x.render(c.label),passText:x.render(c.passText),failText:x.render(c.failText)};

      if(opening&&c===base.choices[0]){
        out.label=opening.choices[0];out.passText=opening.outcomes[0];
      }
      return out;
    });
    return {...base,contextRoute:opening?.id||a.contextRoute||x.role,prompt:x.render(base.prompt),choices};
  }
  function rememberWritten(d,s,ch,ok){
    const q=s.quests,mem=((q.stories??={})[d.arcId]??={}),id=d.storyActor;
    for(const k of (ok?ch.keep:ch.miss)||[]){
      mem[k]=true;
      window.WLEDGER?.setFlag('story.'+d.arcId+'.'+k,true,s);
    }
    if(d.epilogue&&!writtenState(d,s).has(d.written.after?'returned':'present'))return;
    const n=(s.npc??={})[id]??={rel:0};
    if(!n.mt||n.mt?.how==='your village')n.mt={how:d.landmark,y:curYear(s)};
    n.met=true;n.storyId=d.id;mem.introduced=true;
    if(s.team?.sensei?.id===id)mem.pupil=true;
    const gain=(ok?ch.bond:ch.failBond)||0;
    if(gain||ch.memory){
      window.WLEDGER?.relate(id,{friendship:gain,trust:gain,respect:ch.respect||0},ch.memory||ch.label,s);
      for(const kin of s.family||[])if(kin.charId===id&&kin.alive!==false)kin.rel=clamp((kin.rel||0)+gain,0,100);
      if(s.partner?.charId===id&&s.partner.alive!==false)s.partner.rel=clamp((s.partner.rel||0)+gain,0,100);
    }
  }

  function normalizePack(key, data){
    questIndex=null;
    if(key==='extended_family')return {...data,quests:[]};
    if(data?._fallback)return data;
    const sh=key==='arcs_shisui';
    if(!sh&&!Object.hasOwn(actorBooks,key))return {quests:[]};
    if(!sh){
      const book=data?.book?.[0];
      if(!book||book.key!==key||book.actorId!=='char_'+key.slice(6)||![10,11].includes(book.chapters?.length))return {quests:[]};
      data={quests:book.rules?writtenChapters(book):key===medicalBook?medicalChapters(book):chronicleChapters([book],data.fights)};
    }
    const rows=data.quests||[];
    if(![10,11].includes(rows.length)||rows.some((d,i)=>d.category!=='character_arc'||d.id!==(sh?'ARC-SHS-'+String(i+1).padStart(2,'0'):key+'-'+(i+1))))return {quests:[]};
    data={...data,quests:rows.map(normalizeQuestDef)};
    return data;
  }
  function loadAllForCurrentEra(s){
    var tl = timelineIdFor(s || S);
    var keys = ['extended_family'];
    for(const key of Object.keys(actorBooks)){
      if(actorBooks[key].includes(tl)||Object.keys(s?.quests?.active||{}).some(id=>id.startsWith(key+'-')))keys.push(key);
    }
    if(tl === 'mass'||Object.keys(s?.quests?.active||{}).some(k=>k.startsWith('ARC-SHS-'))) keys.push('arcs_shisui');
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
    PACK_CACHE[key]={quests:quests.map(d=>({category:'character_arc',step:1,totalSteps:1,minAge:7,consequence:true,arcId:d.id,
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
    },
    'canon-itachi_uchiha': {
      chapters:['ARC-SHS-05','canon-fugaku_uchiha-4'],
      reason:'Complete Shisui’s Whispers at the Seventh Tatami or Fugaku’s Eyes on the Windows.'
    }
  };

  function arcEntryReason(def,s,act){
    const gate=arcEntry[def.arcId];
    if(def.step!==1||!gate||act||s.quests.pausedBattles?.[def.id])return '';
    return gate.chapters.some(id=>s.quests.resolved[id]?.status==='completed')?'':gate.reason;
  }

  function chapterActor(def){
    if(def.arcId==='shisui')return def.step>8?'char_itachi_uchiha':'char_shisui_uchiha';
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
    const isSH=def.arcId==='shisui', who=isSH?chapterActor(def):def.storyActor;
    if(def.toldByEvent)return 'Kannabi Bridge is now a historical event in year 61. This chapter is being rewritten to follow it.';
    if(isSH&&(s.quests?.flags?.['arc.shisui.shisui_alive']===false||actorInfo('char_shisui_uchiha',s).dead))return 'Shisui has died. His questline has ended.';
    if(retired(def.id)||!who||def.village!==s.village||isPlayerRogue(s))return 'Unavailable for this life.';
    const n=actorInfo(who,s);
    if(def.arcId===medicalBook){
      const lock=medicalLock(s,def);
      if(lock)return lock;
    }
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
    if((isSH||who==='char_fugaku_uchiha')&&(s.arc?.prev?.[70]||s.arc?.f?.uchihaSafe||s.quests?.flags?.['world.uchiha_accord']))return 'The conflict was prevented.';
    if(def.war&&['prevented','peace','ended'].includes(s.wars?.[def.war]?.out))return 'This war is over.';
    if(def.storyActor&&def.storyActor==='char_obito_uchiha'){
      const team=s.team?.sensei?.id==='char_minato_namikaze'||s.team?.mates?.some?.(m=>m.id===who);
      if(!team&&!s.quests.flags.kannabiDispatch){
        if(def.step>3||!(s.villageStanding>=50&&(n.classmate||n.bond>=35||RANK_IDX[s.rank]>=3)))return 'Team assignment or authorized reinforcement required.';
      }
      if(def.step<=7&&s.arc?.f?.obitoSaved)return 'The rescue has already happened.';
    }
    if(def.storyActor==='char_killer_b'&&def.step>=6&&def.step<=8){
      if(['char_a_yotsuki','char_minato_namikaze'].some(k=>actorInfo(k,s).dead||actorInfo(k,s).away))return 'The two forces cannot meet.';
    }
    if(def.storyActor&&!(RANK_IDX[s.rank]>=(def.storyActor==='char_itachi_uchiha'&&def.step===1?1:2)))return 'Graduate first.';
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
      if(def.storyActor==='char_hanzo_ame'&&def.step===10&&s.arc?.f?.beatHanzo)sc={...sc,prompt:'The report names a fourth survivor. The account of three lone shinobi no longer fits what happened.'};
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
    if(def.written)return writtenScene(def,act,s,base);
    if(def.arcId===medicalBook)return medicalScene(def,act,s,base);
    if(base.id==='shs03_awakened_counter'&&!naturalSharingan(s)){
      const saved=s.quests?.awakenings?.['AWK-01'];
      const kg=saved?.mode==='bloodline'&&saved.kgKey&&s.kg?.[saved.kgKey]?saved.name:null;
      const takeCover={id:'cover_shisui',label:'Cover Shisui while the squad regroups',passText:'You give the squad time to regroup behind the cedar line.',rewards:{qc:5,xp:300},flags:{'arc.shisui.awk_branch':'cover'}};
      const withdraw={id:'rally_team',label:'Return to the agreed rally point',passText:'The squad returns to the rally point together and calls the roll.',rewards:{qc:4,xp:260},flags:{'arc.shisui.awk_branch':'rally'}};
      const bloodline=kg?{id:'use_inheritance',label:'Use '+kg+' to support the squad',passText:'Shisui takes your signal and brings the squad through the opening.',rewards:{qc:6,xp:340},flags:{'arc.shisui.awk_branch':'inherited'}}:null;
      base={...base,prompt:kg?'Shisui waits for your signal as your bloodline responds. Choose how to support the squad.':'Shisui points out a clear way back to the rally point. How will you help the squad regroup?',choices:[...(bloodline?[bloodline]:[]),takeCover,withdraw]};
    }
    if(base.id==='shs03_awakened_counter'&&naturalSharingan(s)&&/evolved|already/.test(s.quests?.awakenings?.['AWK-01']?.mode||''))
      base={...base,prompt:'Your eyes follow every motion in the glade. “You take the captain!” Shisui calls from your right. How do you counter?'};
    if(base.id==='shs03_ambush'&&hasSharingan(s))
      base={...base,choices:base.choices.map(c=>c.triggersAwakening?{...c,passText:'Your blade strikes home. You had seen the opening before there was one.'}:c)};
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
      if(def&&blocked(def,s,q.active[id]))return;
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
    if(def.requiresQuest && q.resolved[def.requiresQuest]?.status!=='completed'){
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
    if(Q_CAPS[cat] != null && counts[cat] >= Q_CAPS[cat]){
      return { ok: false, status: 'capped', reason: 'Active ' + cat.replace('_', ' ') + ' slot full (' + counts[cat] + '/' + Q_CAPS[cat] + ').' };
    }
    return { ok: true, status: 'ready', reason: '' };
  }

  function followUps(id,s){
    const source=getQuest(id);
    function linked(r){
      return r?.after?.id===id||['all','any'].some(k=>Array.isArray(r?.[k])&&r[k].some(linked));
    }
    return allQuests().filter(d=>((id==='FORD-2'&&d.id==='CH1-1')||linked(d.when)||d.requiresQuest===id||d.prerequisites?.completedQuests?.includes(id)||source?.nextQuestId===d.id||(d.step===1&&arcEntry[d.arcId]?.chapters.includes(id)))&&questEligibility(d,s).ok);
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
    const lineage=typeof CLAN==='undefined'?[]:CLAN[s.clan]?.kg||[];
    const candidates=Object.entries(s.destiny||{}).filter(([id,entry])=>{
      if(!entry||s.kg?.[id]||id==='kg_sharingan'||/mangekyo|eternal|rinnegan|tenseigan/i.test(id))return false;
      const kg=D.kgs[id];
      if(!kg||!/kekkei/i.test(kg.type||''))return false;
      const min=entry.guaranteed?6:entry.per>=0.2?7:10;
      if(s.age<min)return false;
      if(s===S&&typeof KG_REQ!=='undefined'&&KG_REQ[id]&&!KG_REQ[id]())return false;
      return (entry.cond||[]).every(rule=>[...String(rule).matchAll(/([a-z_]+)\s*>=\s*(\d+)/g)]
        .every(([,stat,value])=>(s.stats?.[stat]??0)>=Number(value)));
    });
    candidates.sort(([a],[b])=>Number(lineage.includes(b))-Number(lineage.includes(a)));
    return candidates[0]?.[0]||null;
  }

  function naturalSharingan(s){
    return s.age>=8&&s.eligible?.clan_uchiha!==false&&
      (s.clan==='clan_uchiha'||(s.blood?.clan_uchiha>0&&!!s.destiny?.kg_sharingan));
  }

  // Any Sharingan or an eye that grew out of one: there is nothing left to awaken.
  function hasSharingan(s){return !!(s.kg?.kg_sharingan?.stage||['kg_mangekyo_sharingan','kg_eternal_mangekyo_sharingan','kg_rinnegan','kg_rinne_sharingan'].some(k=>s.kg?.[k]));}

  function triggerAwakening(awkId,questId,s,{repair=false}={}){
    s=s||S;
    const q=ensureQuests(s);
    if(!getAwakeningDef(awkId)||!q||awkId!=='AWK-01')return null;
    const previous=q.awakenings[awkId];
    if(previous&&(!repair||previous.mode!=='non_clan'))return null;
    const year=typeof curYear==='function'?curYear(s):(s.by??62)+(s.age||0);
    s.kg=s.kg||{};
    let outcome={id:awkId,mode:'non_clan',name:'Combat-Sharpened Reflexes',
      prose:'You settle your footing and focus on getting everyone to cover.',
      reaction:'Shisui signals you toward the clear path.',
      effectText:'+3 Speed and +3 Taijutsu'};
    if(naturalSharingan(s)){
      const current=s.kg.kg_sharingan;
      if(!hasSharingan(s)){
        s.kg.kg_sharingan={stage:1,mastery:10};
        Object.assign(outcome,{name:'Sharingan (1-Tomoe)',mode:'awakened_1tomoe',effectText:'Sharingan awakened.'});
      }else if(current?.stage===1){
        current.stage=2;
        current.mastery=Math.max(current.mastery||0,30);
        Object.assign(outcome,{name:'Sharingan (2-Tomoe)',title:'YOUR SHARINGAN GROWS',mode:'evolved_2tomoe',effectText:'Sharingan advanced to 2-Tomoe.'});
      }else{
        Object.assign(outcome,{name:'You see it coming',title:'YOUR EYES',mode:'already_owned_bonus',effectText:'+3 Genjutsu and +3 Speed'});
        if(!repair){
          s.stats.genjutsu=(s.stats.genjutsu||10)+3;
          s.stats.speed=(s.stats.speed||10)+3;
        }
      }
      outcome.prose='Your Sharingan catches the movement at the edge of the clearing.';
      outcome.reaction='Shisui sees your eyes and leaves the next signal to you.';
    }else{
      const bloodline=battleBloodline(s);
      if(bloodline){
        if(s===S&&typeof awaken==='function')awaken(bloodline,'Under pressure in the Cedar Glade,');
        if(!s.kg[bloodline])s.kg[bloodline]={stage:0,mastery:0};
        const name=D.kgs[bloodline].name;
        outcome={...outcome,mode:'bloodline',name,kgKey:bloodline,
          prose:'Your inherited '+name+' responds under pressure.',
          reaction:'Shisui adjusts the formation to give you room to use it.',
          effectText:name+' awakened.'};
      }else if(!repair){
        s.stats.speed=(s.stats.speed||10)+3;
        s.stats.taijutsu=(s.stats.taijutsu||10)+3;
      }else return null;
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
        if(def.arcId===medicalBook)rememberMedical(s,def,ch,win);
        if(def.written)rememberWritten(def,s,ch,win);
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
    if(def.arcId===medicalBook)rememberMedical(s,def,ch,passed);
    if(def.written)rememberWritten(def,s,ch,passed);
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
    if(flagsToSet?.['arc.shisui.shisui_alive'])rememberSurvivor('char_shisui_uchiha');
    if(flagsToSet?.['world.uchiha_accord']){
      ['char_fugaku_uchiha','char_shisui_uchiha','char_mikoto_uchiha'].forEach(rememberSurvivor);
      s.arc=s.arc||{};s.arc.prev=s.arc.prev||{};s.arc.prev[70]=1;
      s.arc.f=s.arc.f||{};s.arc.f.uchihaSafe=1;
    }
    if(ch.relDelta) applyRelDeltas(ch.relDelta, s);
    if(ch.markNpcDead && !flagsToSet?.['arc.shisui.eye_entrusted']){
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

    if(flagsToSet?.['arc.shisui.eye_entrusted']){
      reconcileLegacy(s,q);
      if(typeof window!=='undefined'&&window.WLEDGER?.recordDeath&&s===S)
        window.WLEDGER.recordDeath('char_shisui_uchiha',{cause:'quest_outcome',questId,year:y,...storyDeath('char_shisui_uchiha')});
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
    if(ch.triggersAwakening==='AWK-01'&&!naturalSharingan(s))
      narrative=awkRes?.mode==='bloodline'?'Your own bloodline answers as the squad regroups.':'You steady your footing and signal Shisui to regroup.';
    if(flagsToSet?.['arc.shisui.eye_entrusted'])narrative+=' Shisui’s story ends here. His left Mangekyō Sharingan is in Clan → Bloodline → Eye jars.';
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
    if(typeof save === 'function') save();
    updateQuestBadge();
    return { ok: true, passed: passed, narrative: narrative, awakening: awkRes, rewards: rewardRes, completed: completed, nextScene: act.sceneId || null };
  }

  function abandonQuest(questId, s){
    s = s || S;
    var q = ensureQuests(s);
    if(!q || !q.active[questId]||storyFight) return false;
    if(getQuest(questId)?.written||q.active[questId].battles?.length||getQuest(questId)?.arcId===medicalBook)(q.pausedBattles??={})[questId]=q.active[questId];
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
        if((['main','character_arc'].includes(d.category)||d.requiresQuest||d.when)&&questEligibility(d,s).ok)ready.add(d.id);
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
      if(def.timeline && def.timeline !== tl && !(def.timeline === 'mass' && tl === 'naruto' && def.arcId === 'shisui')) return;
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
      const academy=def.storyActor==='char_itachi_uchiha'&&def.step===1;
      details.push(academy?'Academy student or higher.':'Genin or higher.');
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
  const BAR_ACCENT={char_shisui_uchiha:'#d8443c',char_itachi_uchiha:'#b8323f',char_fugaku_uchiha:'#c4572f',char_obito_uchiha:'#a274ee',char_kakashi_hatake:'#93aabf',
    char_minato_namikaze:'#e3b32e',char_tobirama_senju:'#4f9be0',char_hanzo_ame:'#6f9a5c',char_killer_b:'#c98f2b',char_kitsuchi:'#a98257'};
  function barAccent(id){
    if(BAR_ACCENT[id])return BAR_ACCENT[id];
    let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%360;
    return 'hsl('+h+' 52% 55%)';
  }
  function characterCard(o){ // same fields as characterBar
    const tall=STORY_ART[o.id],word=Math.max(...String(o.name).split(/[\s-]+/).map(w=>w.length));
    const corner=['tl','tr','bl','br'].map(c=>'<svg class="qs-c '+c+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#qs-corner"/></svg>').join('');
    const art=tall?'<img src="portraits/story/'+tall+'.webp" alt="" loading="lazy">':'<span class="qs-back">'+o.art+'</span><span class="qs-face">'+o.art+'</span>';
    const locked=!['Ready','Continue','Complete'].includes(o.info),state=o.after?'aftermath':o.info==='Complete'?'completed':'chapters';
    return '<button type="button" class="qs qs-'+(locked?'locked':o.info.toLowerCase())+'" data-arc="'+esc(o.key)+'" aria-label="'+esc(o.name+', '+o.done+' of '+o.total+' chapters, '+o.info)+'" style="--qa:'+barAccent(o.id)+';--fs:'+Math.min(13,Math.round(1020/word)/10)+'px">'+
      '<span class="qs-f"><span class="qs-art'+(tall?'':' qs-small')+'">'+art+'</span>'+corner+'</span>'+
      '<span class="qs-tx"><b>'+esc(o.name)+'</b><i class="qs-div"></i>'+
      (locked&&!o.done?'<span class="qs-lock">'+(o.info==='Missed'?'⌛':'🔒')+'</span><small>'+esc(o.info)+'</small>':
        '<strong>'+o.done+'/'+o.total+'</strong><small>'+(locked?esc(o.info):state)+'</small><span class="qs-pr"><i style="width:'+Math.round(100*o.done/Math.max(1,o.total))+'%"></i></span>')+
      (o.info==='Ready'||o.info==='Continue'?'<em>'+esc(o.info)+'</em>':'')+'</span></button>';
  }
  function characterBar(o){ // o: {key,id,name,done,total,info,note,art}; without a key it is a heading, not a button
    const tag=o.key?'button':'div',icon={Continue:'▶',Ready:'!',Complete:'✓',Missed:'⌛'}[o.info]||'🔒',look={Continue:1,Ready:1,Complete:1}[o.info]?o.info.toLowerCase():'locked';
    return '<'+tag+' class="qp qp-'+look+'"'+(o.key?' type="button" data-arc="'+esc(o.key)+'"':'')+' style="--qa:'+barAccent(o.id)+'"><span class="qp-in">'+
      '<span class="qp-art'+(STORY_ART[o.id]?' qp-tall':'')+'">'+(STORY_ART[o.id]?'<img src="portraits/story/'+STORY_ART[o.id]+'.webp" alt="">':o.art)+'</span><span class="qp-tx"><b>'+esc(o.name)+'</b><small>'+o.done+'/'+o.total+' chapters · '+esc(o.info)+'</small>'+
      (o.note?'<small class="qp-note">'+esc(o.note)+'</small>':'')+'</span><span class="qp-st" aria-hidden="true">'+icon+'</span>'+
      '<span class="qp-pr" aria-hidden="true"><i style="width:'+Math.round(100*o.done/Math.max(1,o.total))+'%"></i></span></span></'+tag+'>';
  }

  function characterJournal(list,q){
    const groups=new Map();
    for(const d of list){
      if(d.category!=='character_arc'||!d.arcId)continue;
      if(d.consequence&&!q.active[d.id]&&!q.resolved[d.id]&&!questEligibility(d,S).ok)continue;
      if(!groups.has(d.arcId))groups.set(d.arcId,[]);
      groups.get(d.arcId).push(d);
    }
    const cards=[];
    for(const [key,arc] of groups){
      arc.sort((a,b)=>a.step-b.step);
      const first=arc[0], done=arc.filter(d=>q.resolved[d.id]?.status==='completed').length;
      const next=arc.find(d=>q.active[d.id])||arc.find(d=>!q.resolved[d.id])||arc.at(-1);
      const active=q.active[next.id],e=questEligibility(next,S);
      const activeLock=active?liveScene(next,active,S)?.reason||blocked(next,S,active):'';
      const profile=chapterActor(first), contact=profile&&actorInfo(profile,S);
      const name=first.storyName||first.arcTitle||(profile||key).replace(/^char_/,'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
      const open=active&&!activeLock?'Continue':done===arc.length?'Complete':e.ok?'Ready':'',closed=open||active?null:storyClosed(next,S);
      const info=open||(closed?closed[0]:'Locked');
      const art=profile?portraitMarkup(profile):'<span>📜</span>';
      const bar={id:profile||key,name,done,total:arc.length,info,art,after:!!first.consequence};
      if(Q_UI.character===key){
        const relationship=contact?.met?'Bond '+contact.bond:'Not yet met';
        const place=first.landmark||first.region;
        const age=questCharacterAge(profile,curYear(S));
        let h='<button class="q-btn" data-arc="">‹ All characters</button>'+
          characterBar({...bar,note:relationship+(storyActorGone(profile,S)?' · Died'+(TL[profile]&&!contact?.dead?' in year '+TL[profile][1]:''):age!=null&&age>=0?' · Age '+age:'')+(place?' · '+place:'')})+(STORY_ARTIST[bar.id]?'<div class="qp-by">Artwork: '+esc(STORY_ARTIST[bar.id])+'</div>':'');
        if(closed)h+='<div class="card"><b>'+esc(closed[0])+'</b><br>'+esc(closed[1])+'</div>';
        if(!open)h+=characterRequirements(next,S,active);
        for(const d of arc){
          const record=q.resolved[d.id];
          if(record){
            h+='<details class="card"><summary>'+esc(d.title)+' · Year '+esc(String(record.year))+'</summary>'+esc(record.summary||record.status)+'</details>';
            continue;
          }
          if(q.active[d.id]){
            const lock=liveScene(d,q.active[d.id],S)?.reason||blocked(d,S,q.active[d.id]);
            h+=lock?cardHTML(d,'locked',{reason:lock}):cardHTML(d,'active',{ok:false});
            continue;
          }
          const eligible=d===next?e:questEligibility(d,S);
          if(eligible.ok||d===next)h+=cardHTML(d,eligible.ok?'ready':eligible.status||'locked',eligible);
          else h+='<div class="card muted">'+esc(d.title)+'<br>Complete the preceding chapter'+(d.when?.after?.min?' and age up':'')+'.</div>';
        }
        return h;
      }
      cards.push([active&&!activeLock?0:e.ok?1:done===arc.length?4:closed?3:2,name,characterCard({...bar,key})]);
    }
    const loading=characterPacks.some(key=>PACK_INFLIGHT[key]);
    const partial=characterPacks.some(key=>!PACK_CACHE[key]?.quests?.length);
    const notice=loading?'Loading character stories…':partial?'Some character stories could not be loaded. Reopen Characters to retry.':'';
    return (notice?'<div class="muted" role="status">'+esc(notice)+'</div>':'')+
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="qs-corner" viewBox="0 0 24 24"><path d="M1 1h10c5 0 7 5 3 7-3 1-5-2-3-4M1 1v10c0 5 5 7 7 3 1-3-2-5-4-3M1 1l8 8M15 1.5h8M1.5 15v8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9 9l4 1-2 1 1 2-3-1z" fill="currentColor"/></symbol></svg><div class="qs-row">'+
      cards.sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1])).map(x=>x[2]).join('')+'</div>';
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

    const row=$('mbox').querySelector&&$('mbox').querySelector('.qs-row');
    if(row){row.scrollLeft=Q_UI.sx||0;row.onscroll=()=>{Q_UI.sx=row.scrollLeft;};}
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
    if(act?.sceneId==='shs03_awakened_counter'&&!outcomeObj){
      const repaired=triggerAwakening('AWK-01',questId,S,{repair:true});
      if(repaired){
        outcomeObj={awakening:repaired};
        if(typeof save==='function')save();
      }
    }
    var h = '<div class="q-wrap'+(def.written?' q-written':def.arcId===medicalBook?' q-medical':'')+'">' +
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
      if(def.storyActor)h+='<div class="q-meta">Bond '+actorInfo(def.storyActor,S).bond+' / 100</div>';
      var scene=liveScene(def,act,S);
      if(def.written&&scene&&!scene.reason&&!def.epilogue)
        h+='<div class="q-meta">'+esc(({met:'Acquaintance',stranger:'First meeting',records:'Comrade',dispatch:'Reinforcement',rescue:'Rescuer'})[scene.contextRoute]||scene.contextRoute)+' · Trust '+actorInfo(def.storyActor,S).trust+'</div>';
      if(def.arcId===medicalBook&&scene&&!scene.reason)
        h+='<div class="q-meta">'+esc(scene.title)+' · Trust '+actorInfo(medic,S).trust+' · Support '+Object.keys(q.tsunade?.marks||{}).length+'/4</div>';
      if(scene){
        if(!outcomeObj&&!def.written) h += '<div class="q-desc" style="margin-bottom:8px">' + esc(def.premise || '') + '</div>';
        h += '<div class="q-dialogue" style="font-weight:700;font-size:13px;margin-bottom:8px">' + esc(scene.reason||scene.prompt) + '</div>';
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
    matches, liveScene, followUps, eligibility: questEligibility,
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
