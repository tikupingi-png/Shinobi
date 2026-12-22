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
 const a=data.book[0],s=life('clan_senju',a.from,12,16);s.village=a.village;s.rank='chunin';s.villageStanding=80;s.npc[a.actorId]={mt:1,rel:60};s.team={sensei:{id:'char_minato_namikaze'},mates:[]};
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
 const stranger=JSON.parse(JSON.stringify(s));stranger.npc={[a.actorId]:{rel:95}};stranger.family=[];stranger.team=null;stranger.early={};assert.equal(api.accept(k+"-1",stranger).ok,false,k+" stranger");
 for(let i=1;i<=10;i++){
  s.age=a.years[i-1]-s.by;
  const id=k+'-'+i,gate=api.accept(id,s);assert(gate.ok,id+' '+gate.reason);
  const lead=a.actorId;
  for(const change of [{captives:[{id:lead}]},{killed:{[lead]:s.by+s.age}},{village:'village_kiri'}]){
    const resumed=JSON.parse(JSON.stringify({...s,...change}));
    const before=JSON.stringify(resumed.quests.active[id]);
    const result=api.choose(id,'self',resumed);
    assert.equal(result.ok,false,id+' should stop after '+Object.keys(change)[0]);
    assert.equal(JSON.stringify(resumed.quests.active[id]),before,id+' moved while blocked');
    assert(!resumed.quests.resolved[id]);
  }
  if(k==='canon-itachi_uchiha'&&[7,9,10].includes(i)){
    const def=api.allQuests().find(quest=>quest.id===id);
    const copy=JSON.parse(JSON.stringify(s));
    if(i===7){
      copy.npc.char_shisui_uchiha={dead:1};
      copy.quests.flags['arc.shisui.eye_entrusted']=true;
    }else copy.quests.flags['world.uchiha_accord']=true;
    for(const choice of ['self','wait'])assert(api.choose(id,choice,copy).ok);
    const scene=api.liveScene(def,copy.quests.active[id],copy);
    assert.equal(scene.contextRoute,i===7?'entrusted':'accord');
    assert(api.choose(id,'a',copy).ok);
    const reload=JSON.parse(JSON.stringify(copy));
    assert(api.choose(id,'private',reload).ok);
    const result=api.choose(id,'study',reload);
    assert(result.ok&&result.completed);
    assert.equal(reload.quests.resolved[id].contextRoute,i===7?'entrusted':'accord');
  }
  if(id==='canon-minato_namikaze-6'){
    const def=api.allQuests().find(entry=>entry.id===id);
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
      arrange(copy);
      for(const choice of ['self','wait'])assert(api.choose(id,choice,copy).ok);
      const active=copy.quests.active[id];
      const scene=api.liveScene(def,active,copy);
      const expected=def.contextRoutes.find(route=>route.id===name);
      assert.equal(scene.contextRoute,name);
      assert.equal(scene.choices[0].label,expected.choices[0]);
      assert(api.choose(id,'a',copy).ok);
      const loaded=JSON.parse(JSON.stringify(copy));
      loaded.quests.flags['world.bridge_rescue']=true;
      assert(api.choose(id,'private',loaded).ok);
      const result=api.choose(id,'study',loaded);
      assert(result.ok&&result.narrative.startsWith(expected.outcomes[0]));
    }
  }
  if(id==='canon-kakashi_hatake-7'){
    const scene=()=>api.liveScene(api.allQuests().find(d=>d.id===id),q.active[id],s).prompt;
    assert.match(scene(),/no first-hand/);
    q.resolved['canon-obito_uchiha-7']={status:'completed'};
    assert.match(scene(),/never confirmed/);
    q.flags['world.bridge_rescue']=true;
    assert.match(scene(),/rescue is confirmed/);
    delete q.flags['world.bridge_rescue'];delete q.resolved['canon-obito_uchiha-7'];
  }
  for(const key of ['self',data.fights[id]?'battle':'wait','a','private','study']){
   if(key==='study'&&id==='canon-minato_namikaze-10'){
     const denied=JSON.parse(JSON.stringify(s));
     denied.rank='genin';
     const result=api.choose(id,key,denied);
     assert(result.ok&&result.completed);
     assert(!denied.learned?.sg_ftg_core);
   }
   if(key==='study'){
     for(const result of ['win','lose']){
       const copy=JSON.parse(JSON.stringify(s)),active=copy.quests.active[id];
       if(active.battles?.length)active.battles[0].result=result;
       const done=api.choose(id,key,copy);
       assert(done.ok&&done.completed,id+' resume '+done.reason);
       const loaded=JSON.parse(JSON.stringify(copy));
       api.ensure(loaded);
       const credits=loaded.qCredits;
       assert(!api.choose(id,key,loaded).ok);
       assert.equal(loaded.qCredits,credits);
       if(id==='canon-obito_uchiha-7'||id==='canon-tobirama_senju-10'){
         assert.equal(loaded.saved?.[a.actorId]!=null,result==='win',id);
         assert.equal(/was rescued|survived the ambush/.test(done.narrative),result==='win');
       }
       if(id==='canon-fugaku_uchiha-10')assert(loaded.arc.f.uchihaSafe);
     }
   }
   if(key==='self'&&a.clan){
     const outsider=JSON.parse(JSON.stringify(s));
     outsider.clan='clan_senju';
     assert.match(api.choose(id,key,outsider).reason,/Uchiha clan/);
   }
   const out=api.choose(id,key,s);assert(out.ok,id+' '+key+' '+out.reason);
  }
  if(id==='canon-itachi_uchiha-9')assert.equal(s.arc.f.uchihaSafe,1);
  if(id==='canon-itachi_uchiha-10')assert.equal(q.resolved[id].contextRoute,'accord');
  if(id==='canon-minato_namikaze-10'){
    assert.equal(s.learned.sg_ftg_mark,1);
    assert.equal(s.learned.sg_ftg_core,1);
    const reloaded=JSON.parse(JSON.stringify(s));
    assert(!api.choose(id,'study',reloaded).ok);
    assert.equal(reloaded.learned.sg_ftg_core,1);
  }
  assert(q.resolved[id]);if(data.fights[id])assert.equal(q.resolved[id].battles.length,1);
 }
 console.log(k,'finished');
}
