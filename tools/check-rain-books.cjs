// Play the connected books through the bundled quest engine and reload between decisions.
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
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API,wl=ctx.WLEDGER;
ev('nextModal=function(){window.item=modalQ.shift()};save=function(){}');
const names=process.argv.slice(3);
if(!names.length)names.push('jiraiya','konan','nagato_uzumaki','naruto_uzumaki');
const keys=names.map(n=>'canon-'+n);
for(const key of [...keys,'canon-tsunade_senju']){
 const pack=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));
 api.registerPack(key,pack);
 assert.equal(api.getPack(key).quests.length,/konan|nagato|naruto|jiraiya/.test(key)?11:10);
}
const base=life('clan_nara',72,19,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);
function load(data){ctx.input=JSON.parse(JSON.stringify(data));ev('S=window.input');return ctx.input;}
for(const last of [false,true]){
 let s=load(base);
 for(let i=1;i<=9;i++)for(const key of keys){
  const id=key+'-'+i,d=api.getQuest(id);
  s.age=Math.max(s.age,d.yearMin-s.by);
  const a=api.accept(id,s);assert(a.ok,id+' '+a.reason);
  for(let n=0;s.quests.active[id];n++){
   assert(n<25,id);
   s=load(s);
   const v=api.liveScene(d,s.quests.active[id],s);
   assert(v?.choices?.length,id+' '+v?.reason);
   assert(!/[{}]|undefined/.test(v.prompt),id+' '+v.prompt);
   const c=last?v.choices.filter(c=>(c.bond||0)>-6).at(-1):v.choices[0]; // the ways that hurt end a friendship: check-friction walks those
   const r=api.choose(id,c.id,s);assert(r.ok,id+' '+r.reason);
   if(c.battle){assert(r.battle);ctx.item.combatSpec.onEnd(last?'loss':'win',{});}
  }
  assert.equal(s.quests.resolved[id]?.status,'completed',id);
 }
 s.age=78-s.by;
 s.crisis.past.rain={y:78,end:'escape',title:'Escape'};
 api.ensure(s);
 if(keys.includes('canon-jiraiya'))assert.equal(s.quests.resolved['canon-jiraiya-10'].endingId,'escape');
 s.age++;s.crisis.past.pain={y:79,end:last?'prevented':'battle',title:'The Leaf'};
 api.ensure(s);const count=s.quests.consequences.length;s=load(s);api.ensure(s);
 assert.equal(s.quests.consequences.length,count);
 for(const key of keys)assert.equal(s.quests.resolved[key+'-10'].status,'completed');
}
let s=load(base);
s.quests.stories={'canon-jiraiya':{pupil:true}};
ev('mountainVisit()');
ctx.item.choices[0].fn();ctx.item.choices[0].fn();
assert.equal(ev('pathState154().key'),'toad');
for(let i=0;i<3;i++){s.age++;s.actions=3;assert(ev('pathResolve154("toad",'+i+',true)'));}
ev('mountainVisit()');ctx.item.choices[0].fn();
const duel=ctx.item.combatSpec;
duel.onEnd('win',{p:{}});assert(!s.mountain.won);
duel.onEnd('win',{p:{modeUsed:{sage:1}}});assert(s.mountain.won);
const once=s.xp;duel.onEnd('win',{p:{modeUsed:{sage:1}}});assert.equal(s.xp,once);
s=load(base);assert(api.accept('canon-jiraiya-1',s).ok);wl.recordDeath('char_jiraiya',{cause:'test',killer:'world',state:s});
api.checkSoftlocks(s);assert.equal(s.quests.resolved['canon-jiraiya-1'].endingId,'actor_deceased');
assert(!api.accept('canon-jiraiya-1',s).ok);
s=load(base);s.quests.stories={'canon-jiraiya':{pupil:true}};
ev("pathSign154('snake');mountainVisit()");assert.equal(ev('pathState154().key'),'snake');
console.log('Rain books passed',keys,'and mountain training');
