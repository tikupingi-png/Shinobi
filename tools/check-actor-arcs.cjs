// Cross-feature release checks against the actual bundled index (no browser dependency).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2,'two original game scripts expected');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
const store={},els={},math=Object.create(Math);
let seed=74000;
math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
 document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;
vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API;
for(const k of Object.keys(api.PACK_URLS).filter(k=>k.startsWith('canon-'))){
 const data=JSON.parse(fs.readFileSync(api.PACK_URLS[k]));api.registerPack(k,data);
 const a=data.book[0];
 for(const scenes of Object.values(a.authored)){
   const ids=new Set(scenes.map(scene=>scene.id));
   assert.equal(ids.size,scenes.length,k+' duplicate scene ids');
   for(const scene of scenes){
     assert(scene.prompt&&scene.choices.length,k+' empty scene');
     for(const choices of [scene.choices,...(scene.variants||[]).map(variant=>variant.set.choices||[])]){
       for(const choice of choices){
         for(const dest of [choice.nextScene,choice.lossScene,choice.failScene].filter(Boolean))assert(ids.has(dest),k+' missing '+dest);
       }
     }
   }
 }
 const s=life('clan_senju',a.from,12,16);s.village=a.village;s.rank='chunin';s.villageStanding=80;s.npc[a.actorId]={mt:1,rel:60};s.team={sensei:{id:'char_minato_namikaze'},mates:[]};
 const q=api.ensure(s);
 if(a.clan){
   const opening=api.allQuests().find(entry=>entry.id===k+'-1');
   assert.match(api.eligibility(opening,s).reason,/Uchiha clan/);
   s.clan=a.clan;
 }
 const entryRules={
   'canon-obito_uchiha':['canon-minato_namikaze-5'],
   'canon-kakashi_hatake':['canon-obito_uchiha-7','canon-minato_namikaze-6'],
   'canon-itachi_uchiha':['ARC-SHS-05','canon-fugaku_uchiha-4']
 };
 if(entryRules[k]){
   const entry=api.allQuests().find(quest=>quest.id===k+'-1');
   const blocked=api.eligibility(entry,s);
   assert.equal(blocked.ok,false);
   assert.match(blocked.reason,/Complete/);
   for(const chapter of entryRules[k]){
     q.resolved[chapter]={status:'completed',year:a.from};
     assert(api.eligibility(entry,s).ok,k+' '+chapter);
     assert(api.followUps(chapter,s).some(quest=>quest.id===entry.id));
     delete q.resolved[chapter];
   }
   q.resolved[entryRules[k].at(-1)]={status:'completed',year:a.from};
 }
 const stranger=JSON.parse(JSON.stringify(s));stranger.npc={[a.actorId]:{rel:95}};stranger.family=[];stranger.team=null;stranger.early={};
 if(a.rules){
   // A local first encounter is now playable. An unrelated foreign stranger still cannot start.
   const meeting=JSON.parse(JSON.stringify(stranger));
   assert(api.accept(k+'-1',meeting).ok);
   assert.equal(api.liveScene(api.getQuest(k+'-1'),meeting.quests.active[k+'-1'],meeting).contextRoute,'stranger');
   stranger.village='village_kiri';
 }
 assert.equal(api.accept(k+"-1",stranger).ok,false,k+" stranger");
 for(let i=1;i<=10;i++){
  s.age=a.years[i-1]-s.by;
  if(a.rules?.after===i){
    assert(!api.accept(k+'-'+i,s).ok);ev('p4ensure(S)');assert(ctx.CRISIS.start('kannabi'));assert(ctx.CRISIS.past('kannabi'));
  }
  if(k==='canon-minato_namikaze'&&i===8){assert(!api.accept(k+"-8",s).ok);ev('p4ensure(S)');assert(ctx.CRISIS.start("kannabi"));assert(ctx.CRISIS.past("kannabi"));}
  if(k==='canon-minato_namikaze'&&i===10){assert(!api.accept(k+"-10",s).ok);ev('p4ensure(S)');assert(ctx.CRISIS.start("kyuubi"));assert(ctx.CRISIS.past("kyuubi"));}
  const id=k+'-'+i,gate=api.accept(id,s);
  if(i>=a.eventFrom){assert(!gate.ok);assert.match(gate.reason,i===a.eventFrom?/historical event in year 61/:/^Complete .* first/);continue;} // told by crisis-kannabi.js
  assert(gate.ok,id+' '+gate.reason);
  const lead=a.actorId;
  for(const change of [{captives:[{id:lead}]},{killed:{[lead]:s.by+s.age}},{village:'village_kiri'}]){
    const resumed=JSON.parse(JSON.stringify({...s,...change}));
    const before=JSON.stringify(resumed.quests.active[id]);
    const result=api.choose(id,'self',resumed);
    assert.equal(result.ok,false,id+' should stop after '+Object.keys(change)[0]);
    assert.equal(JSON.stringify(resumed.quests.active[id]),before,id+' moved while blocked');
    assert(!resumed.quests.resolved[id]);
  }
  if(k==='canon-itachi_uchiha'){
    const def=api.allQuests().find(quest=>quest.id===id);
    const choose=(state,key)=>{
      const result=api.choose(id,key,state);
      assert(result.ok,id+' '+key+' '+result.reason);
      return result;
    };
    if(i===1){
      const late=JSON.parse(JSON.stringify(s));
      delete late.quests.active[id];
      late.age+=3;
      assert.match(api.eligibility(def,late).reason,/lead to be age/);
      const old=JSON.parse(JSON.stringify(s));
      old.quests.active[id].sceneId='lead';
      for(const key of ['self','wait','a','private','study'])choose(old,key);
      assert(old.quests.resolved[id]);
    }
    const route=[
      ['ask','practice'],['spar'],['share'],['office','sign'],['timeline','revisit'],
      ['police','nominate'],['verify'],['trace','audit'],['sponsor','file_accord'],['delegates']
    ][i-1];
    if(i===3&&q.resolved['canon-fugaku_uchiha-4'])route.splice(0,1,'inspect','correct');
    if(i===7){
      const entrusted=JSON.parse(JSON.stringify(s));
      entrusted.npc.char_shisui_uchiha={dead:1};
      entrusted.quests.flags['arc.shisui.eye_entrusted']=true;
      assert.match(api.liveScene(def,entrusted.quests.active[id],entrusted).prompt,/entrusted/);
      assert(choose(entrusted,'seal_handoff').completed);
      const saved=JSON.parse(JSON.stringify(s));
      saved.quests.flags['arc.shisui.shisui_alive']=true;
      assert(choose(saved,'relay').completed);
    }
    if(i===9){
      const peaceful=JSON.parse(JSON.stringify(s));
      peaceful.quests.flags['world.uchiha_accord']=true;
      assert.match(api.liveScene(def,peaceful.quests.active[id],peaceful).prompt,/prevented/);
      assert(choose(peaceful,'joint_rota').completed);
      const outsider=JSON.parse(JSON.stringify(s));
      outsider.villageStanding=40;
      assert(!api.choose(id,'sponsor',outsider).ok);
    }
    for(const key of route)choose(s,key);
    if(i===2){
      const battle=q.active[id].battles[0];
      choose(s,battle.result==='win'?'demonstrate':'review');
      assert.equal(q.resolved[id].battles.length,1);
    }
    if(i===9)assert.equal(s.arc.f.uchihaSafe,1);
    if(i===10)assert(q.flags['itachi.review_panel']);
    assert(q.resolved[id]);
    const reload=JSON.parse(JSON.stringify(s));
    assert(!api.accept(id,reload).ok,id+' should not repeat');
    continue;
  }

  const def=api.getQuest(id);
  assert(def.scenes[0].id.startsWith('story_'),id+' should open in an authored scene');
  const current=(state=s)=>api.liveScene(def,state.quests.active[id],state);
  const pick=(choice,state=s)=>{
    const out=api.choose(id,choice,state);
    assert(out.ok,id+' '+choice+' '+out.reason);
    return out;
  };
  if(a.clan){
    const outsider=JSON.parse(JSON.stringify(s));
    outsider.clan='clan_senju';
    assert.match(api.choose(id,current().choices[0].id,outsider).reason,/Uchiha clan/);
  }
  if(id==='canon-minato_namikaze-6'){
    const actor='char_minato_namikaze';
    const cases={
      rescue:state=>{state.quests.flags['world.bridge_rescue']=true},
      witness:state=>{state.quests.resolved['canon-obito_uchiha-7']={status:'completed',year:59}},
      student:state=>{state.team={sensei:{id:actor}}},
      authority:state=>{state.rank='kage'},
      relative:state=>{state.family=[{charId:actor,role:'cousin'}]},
      teammate:state=>{state.team={mates:[{id:actor}]}},
      classmate:state=>{state.npc[actor].classmateYear=53},
      friend:state=>{state.npc[actor].rel=60},
      dispatch:state=>{state.villageStanding=65},
      records:()=>{}
    };
    for(const [name,arrange] of Object.entries(cases)){
      const copy=JSON.parse(JSON.stringify(s));
      Object.assign(copy,{team:null,family:[],early:{},villageStanding:40,npc:{[actor]:{mt:1,rel:10}}});
      delete copy.quests.stories[k].pupil;
      arrange(copy);
      const expected=def.contextRoutes.find(route=>route.id===name);
      assert.equal(current(copy).contextRoute,name);
      assert.equal(current(copy).choices[0].label,expected.choices[0]);
      const result=pick('enemy',copy);
      assert(result.narrative.startsWith(expected.outcomes[0]));
      pick('need',copy);pick('haul',copy);pick('turn',copy);pick('rope',copy);
      assert(pick('red',copy).completed);
      assert.equal(copy.quests.resolved[id].contextRoute,name);
    }
  }
  if(id==='canon-kakashi_hatake-7'){
    assert.match(current().prompt,/Kakashi opens/);
    q.resolved['canon-obito_uchiha-7']={status:'completed',year:59};
    assert.match(current().prompt,/has your Kannabi report/);
    q.flags['world.bridge_rescue']=true;
    assert.match(current().prompt,/Obito made it home/);
    delete q.flags['world.bridge_rescue'];delete q.resolved['canon-obito_uchiha-7'];
  }
  if(id==='canon-minato_namikaze-5'){
    for(const choice of ['short','dare','towel','askHer'])pick(choice);
    const denied=JSON.parse(JSON.stringify(s));
    denied.rank='genin';
    assert(!api.choose(id,'request',denied).ok);
    assert(pick('teach',denied).ok);
    assert(pick('break',denied).completed);
    assert(pick('request').ok);assert(pick('askMe').ok);
    assert(pick('heel').completed);
    assert.equal(s.learned.sg_ftg_core,1);
    assert(!denied.learned?.sg_ftg_core);
  }
  if(id==='canon-obito_uchiha-1'){
    const support=JSON.parse(JSON.stringify(s));
    support.team=null;
    pick('c0',support);
    pick('c1',support);
    pick('c1',support);pick('c2',support);assert(pick('c1',support).completed);
    assert(support.quests.stories[k].boat);
    assert(!support.quests.flags.kannabiDispatch,'a childhood meeting cannot grant military orders');
  }
  if(id==='canon-obito_uchiha-7'){
    for(const won of [true,false]){
      const copy=JSON.parse(JSON.stringify(s)),actor=a.actorId;
      copy.crisis.past.kannabi={end:won?'home':'stone'};
      copy.ledger.status={};copy.ledger.flags['kannabi.obito_lost']=!won;
      copy.saved={};copy.passed={};copy.killed={};
      if(won)copy.saved[actor]=61;
      else ctx.WLEDGER.setStatus(actor,'missing',{lost:1,until:79},copy);
      assert.equal(current(copy).id,won?'story_ticket':'story_paper');
      while(copy.quests.active[id])pick(current(copy).choices[0].id,copy);
      assert.equal(copy.saved[actor]!=null,won);
    }
  }
  if(id==='canon-tobirama_senju-10'){
    for(const won of [true,false]){
      const copy=JSON.parse(JSON.stringify(s));
      const battle=current(copy).choices.find(option=>option.battle);
      copy.quests.active[id].sceneId=won?battle.nextScene:battle.lossScene;
      assert(pick(current(copy).choices[0].id,copy).completed);
      assert.equal(copy.saved?.[a.actorId]!=null,won,id);
    }
  }
  const openingCheck=q.active[id]&&current().choices.find(choice=>choice.check&&choice.failScene);
  if(openingCheck){
    const lower=JSON.parse(JSON.stringify(s)),higher=JSON.parse(JSON.stringify(s));
    lower.stats[openingCheck.check.stat]=0;
    higher.stats[openingCheck.check.stat]=openingCheck.check.dc;
    assert.equal(pick(openingCheck.id,lower).nextScene,openingCheck.failScene);
    assert.equal(pick(openingCheck.id,higher).nextScene,openingCheck.nextScene);
    assert.notEqual(current(lower).prompt,current(higher).prompt);
    assert(pick(current(lower).choices[0].id,lower).completed);
  }
  let moves=0;
  while(q.active[id]&&moves++<12){
    const stage=current();
    assert(stage&&!stage.reason,id+' '+stage?.reason);
    const chosen=stage.choices[0];
    assert(chosen,id+' has no playable choice');
    pick(chosen.id);
  }
  assert(q.resolved[id],id+' did not finish');
  if(data.fights[id])assert.equal(q.resolved[id].battles.length,1,id);
  if(id==='canon-minato_namikaze-10'){
    assert.equal(s.learned.sg_ftg_mark,1);
    assert.equal(s.learned.sg_ftg_core,1);
  }
  if(id==='canon-fugaku_uchiha-10')assert.equal(s.arc.f.uchihaSafe,1);
  const loaded=JSON.parse(JSON.stringify(s)),credits=loaded.qCredits;
  assert(!api.accept(id,loaded).ok,id+' should not repeat');
  assert.equal(loaded.qCredits,credits);
 }
 console.log(k,'finished');
}
