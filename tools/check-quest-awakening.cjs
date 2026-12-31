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
const exposed=scripts[1].replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API;

const key='canon-shisui_uchiha';api.registerPack(key,JSON.parse(fs.readFileSync('quests/story-shisui_uchiha.json')));
const id=key+'-4',def=api.getQuest(id); // the snowed-in inn, with a knife at your throat
const before=s=>{for(let i=1;i<4;i++)api.ensure(s).resolved[key+'-'+i]={status:'completed',year:63};};
const strike=s=>{s.quests.active[id].sceneId='pinned';const c=api.liveScene(def,s.quests.active[id],s).choices.filter(c=>c.triggersAwakening);assert.equal(c.length,1,'one such moment');return api.choose(id,c[0].id,s);};
for(const [clan,expected,mode] of [
  ['clan_uzumaki','kg_adamantine_chains','bloodline'],
  ['clan_uzumaki',null,'non_clan'],
  ['clan_uchiha','kg_sharingan','awakened_1tomoe']
]){
  const s=life(clan,64,14,24);
  s.village='village_konoha';s.rank='chunin';s.team=null;s.family=[];s.kg={};s.eligible={};
  s.blood={[clan]:100};
  s.npc={char_shisui_uchiha:{met:true,rel:60}};
  s.destiny=expected==='kg_adamantine_chains'?{[expected]:{per:0.35,cond:[]}}:{};
  before(s);
  const start=api.accept(id,s);assert(start.ok,start.reason);
  const out=strike(s);assert(out.ok,out.reason);
  assert.equal(out.awakening.mode,mode);
  if(expected)assert(s.kg[expected]);
  assert.equal(!!s.kg.kg_sharingan,clan==='clan_uchiha');
  const reload=JSON.parse(JSON.stringify(s)),scene=api.liveScene(def,reload.quests.active[id],reload);
  if(clan==='clan_uzumaki'){
    assert(!/Sharingan/i.test(out.awakening.name+' '+scene.prompt));
    assert(!/small animals|Sharingan/i.test(out.narrative));
  }else{assert(/thousands of small animals crawling behind your eyes/.test(out.narrative),'the first eyes are told in the scene itself');assert.equal(s.kg.kg_sharingan.stage,1);}
  assert(scene.choices.length&&api.choose(id,scene.choices[0].id,reload).ok,'the chapter goes on after a reload');
}
// Whoever already has the eye doesn't awaken it a second time, and never gets a weaker one back.
for(const [kg,mode] of [[{kg_sharingan:{stage:3,mastery:80}},'already_owned_bonus'],[{kg_sharingan:{stage:1,mastery:20}},'evolved_2tomoe'],[{kg_rinnegan:{stage:1,mastery:5}},'already_owned_bonus'],[{kg_eternal_mangekyo_sharingan:{stage:1,mastery:5}},'already_owned_bonus']]){
  const s=life('clan_uchiha',64,14,24);Object.assign(s,{village:'village_konoha',rank:'chunin',team:null,family:[],kg:JSON.parse(JSON.stringify(kg)),eligible:{},blood:{clan_uchiha:100},npc:{char_shisui_uchiha:{met:true,rel:60}},destiny:{}});
  before(s);assert(api.accept(id,s).ok);
  const out=strike(s);assert(out.ok,out.reason);assert.equal(out.awakening.mode,mode);
  const scene=api.liveScene(def,s.quests.active[id],s),said=[out.narrative,out.awakening.title,out.awakening.name,out.awakening.prose,out.awakening.effectText,scene.prompt].join(' ');
  assert(out.awakening.title&&!/awaken/i.test(said),said);if(!kg.kg_sharingan)assert(!s.kg.kg_sharingan,'no second, weaker eye');
  assert(api.choose(id,scene.choices[0].id,s).ok);
}
console.log('Shisui awakening checks passed for eligible Uzumaki, non-eligible Uzumaki, and Uchiha.');
for(const [clan,blood,dest,expected] of [
 ['clan_nara',{clan_uchiha:25},null,'kg_sharingan'],
 ['clan_nara',{clan_uchiha:10},null,null],
 ['clan_hyuga',{},null,'kg_byakugan'],
 ['clan_senju',{},'kg_volcano_release','kg_volcano_release'],
 ['clan_senju',{},'kg_typhoon_release','kg_typhoon_release']
]){
 const s=life(clan,64,7,24);
 Object.assign(s,{rank:'genin',village:'village_konoha',team:null,family:[],kg:{},blood:{[clan]:75,...blood},eligible:{clan_uchiha:false},
 npc:{char_shisui_uchiha:{met:true,rel:60}},destiny:dest?{[dest]:{guaranteed:1}}:{}});
 before(s);const opened=api.accept(id,s);assert(opened.ok,opened.reason);
 const out=strike(s);assert.ok(out.ok);assert.deepEqual(Object.keys(s.kg),expected?[expected]:[]);
 assert.equal(/small animals/.test(out.narrative),expected==='kg_sharingan');
}
console.log('Mixed blood, dormant Sharingan, Byakugan and both new Senju releases passed');
