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

api.registerPack('arcs_shisui',JSON.parse(fs.readFileSync('quests/arcs-shisui.json')));
const id='ARC-SHS-03',def=api.getQuest(id);
for(const [clan,expected,mode] of [
  ['clan_uzumaki','kg_adamantine_chains','bloodline'],
  ['clan_uzumaki',null,'non_clan'],
  ['clan_uchiha','kg_sharingan','awakened_1tomoe']
]){
  const s=life(clan,63,14,24);
  s.village='village_konoha';s.rank='chunin';s.team=null;s.family=[];s.kg={};s.eligible={};
  s.blood={[clan]:100};
  s.npc={char_shisui_uchiha:{met:true,rel:60}};
  s.destiny=expected==='kg_adamantine_chains'?{[expected]:{per:0.35,cond:[]}}:{};
  const q=api.ensure(s);
  q.resolved['ARC-SHS-02']={status:'completed',year:62};
  const start=api.accept(id,s);assert(start.ok,start.reason);
  const out=api.choose(id,'first_kill_awk',s);assert(out.ok,out.reason);
  assert.equal(out.awakening.mode,mode);
  if(expected)assert(s.kg[expected]);
  assert.equal(!!s.kg.kg_sharingan,clan==='clan_uchiha');
  const reload=JSON.parse(JSON.stringify(s)),scene=api.liveScene(def,reload.quests.active[id],reload);
  if(clan==='clan_uzumaki'){
    assert(!/Sharingan/i.test(out.awakening.name+' '+scene.prompt));
    assert(!api.choose(id,'1A_sever_wires',reload).ok);
    assert(api.choose(id,expected?'use_inheritance':'cover_shisui',reload).ok);
  }else assert(scene.choices.some(c=>c.id==='1A_sever_wires'));
}
// Whoever already has the eye doesn't awaken it a second time, and never gets a weaker one back.
for(const [kg,mode] of [[{kg_sharingan:{stage:3,mastery:80}},'already_owned_bonus'],[{kg_sharingan:{stage:1,mastery:20}},'evolved_2tomoe'],[{kg_rinnegan:{stage:1,mastery:5}},'already_owned_bonus'],[{kg_eternal_mangekyo_sharingan:{stage:1,mastery:5}},'already_owned_bonus']]){
  const s=life('clan_uchiha',63,14,24);Object.assign(s,{village:'village_konoha',rank:'chunin',team:null,family:[],kg:JSON.parse(JSON.stringify(kg)),eligible:{},blood:{clan_uchiha:100},npc:{char_shisui_uchiha:{met:true,rel:60}},destiny:{}});
  api.ensure(s).resolved['ARC-SHS-02']={status:'completed',year:62};assert(api.accept(id,s).ok);
  const out=api.choose(id,'first_kill_awk',s);assert(out.ok,out.reason);assert.equal(out.awakening.mode,mode);
  const scene=api.liveScene(def,s.quests.active[id],s),said=[out.narrative,out.awakening.title,out.awakening.name,out.awakening.prose,out.awakening.effectText,scene.prompt].join(' ');
  assert(out.awakening.title&&!/awaken/i.test(said),said);if(!kg.kg_sharingan)assert(!s.kg.kg_sharingan,'no second, weaker eye');
  assert(api.choose(id,'1C_crimson_flicker',s).ok);
}
console.log('Shisui awakening checks passed for eligible Uzumaki, non-eligible Uzumaki, and Uchiha.');
