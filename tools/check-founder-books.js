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
// Every scene of a chapter, one after the other. A battle is won.
function play(d,id,s,last){
 for(let n=0;n<9;n++){
  const sc=api.liveScene(d,s.quests.active[id],s);assert(sc.choices.length,id+' '+sc.reason);
  assert(!/[{}]|undefined/.test(sc.prompt),sc.prompt);
  const list=sc.choices.filter(c=>!(c.bond<0)&&(!c.battle||last&&sc.choices.some(x=>x.keep?.includes('bridge')))),c=list.find(c=>!last&&c.keep?.includes('bridge'))||list.filter(c=>!last||!c.keep?.includes('bridge')).at(last?-1:0),r=api.choose(id,c.id,s);
  assert(r.ok,id+' '+r.reason);if(r.battle)ctx.item.combatSpec.onEnd('win',{});if(!s.quests.active[id])return c;
 }
 assert.fail(id+' never ends');
}
for(const k of ['izuna','madara']){
 const key='canon-'+k+'_uchiha',event=k==='izuna'?'ford':'valley';
 api.registerPack(key,JSON.parse(fs.readFileSync(api.PACK_URLS[key])));
 assert.equal(api.getPack(key).quests.length,11);
 for(const last of [false,true]){
 let s=life('clan_uchiha',-12,9,38);
 Object.assign(s,{rank:'genin',village:'village_konoha',team:null,npc:{},family:[],crisis:{past:{}}});
 api.ensure(s);wl.ensure(s);ev('stS();p4ensure(S)');
 for(let i=1;i<=9;i++){
  const id=key+'-'+i,d=api.getQuest(id);
  s.age=d.yearMin-s.by;
  const a=api.accept(id,s);assert(a.ok,id+' '+a.reason);
  ctx.input=JSON.parse(JSON.stringify(s));ev('S=window.input');s=ctx.input;
  const c=play(d,id,s,last);
  assert(!api.choose(id,c.id,s).ok);assert.equal(s.quests.resolved[id].status,'completed');
 }
 assert.equal(!!s.ledger.flags['story.'+key+'.bridge'],!last);
 s.age=api.getQuest(key+'-10').yearMin-s.by;
 assert(ctx.CRISIS.start(event),key);let n=18;while(ctx.CRISIS.active()&&n--)ctx.CRISIS.wait();
 api.ensure(s);assert.equal(s.quests.resolved[key+'-10']?.status,'completed',key);
 assert(!ctx.CRISIS.start(event));console.log(key,last,'10 chapters');
 }
}
// Both books in a single life. No changes to the timeline between birth and the falls.
G.newLife({name:'Rin',cc:'izuna',by:-18,sex:'f',clan:'clan_uchiha',village:'village_konoha'});
let s=G.state();s.rank='student';s.age=6;wl.ensure(s);api.ensure(s);ev('stS();p4ensure(S)');
const crisis=ctx.CRISIS;
ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
for(let year=-12;year<=1;year++){
 assert.equal(s.age+s.by,year);
 if(year===-10&&crisis.active()?.id==='civilwar'){while(crisis.active())crisis.wait();}
 if(year===-2&&crisis.active()?.id==='pact'){while(crisis.active())crisis.wait();}
 if(year===-3){
  assert.equal(crisis.active()?.id,'ford');assert(crisis.active().f.heard);
  for(const [route,c] of [['signal','cord'],['signal','white'],['signal','boats'],['council','peace']])assert(crisis.choose(route,c).ok,c);
  while(crisis.active())crisis.wait();
  assert(s.ford.saved);
 }
 if(year===1){
  assert.equal(crisis.active()?.id,'valley');assert(crisis.choose('call','izuna').ok);assert(crisis.choose('call','together').ok);
  assert.equal(s.ledger.flags['valley.outcome'],'peace');
 }
 for(const k of ['izuna','madara'])for(let i=1;i<=9;i++){
  const id='canon-'+k+'_uchiha-'+i,d=api.getQuest(id);
  if(s.quests.resolved[id]||year<d.yearMin||year>d.yearMax)continue;
  const a=api.accept(id,s);if(!a.ok&&/too young|^Complete /.test(a.reason)&&year<d.yearMax)continue; // it waits for her, but never for too long (doors.js)
  assert(a.ok,id+' '+a.reason);
  play(d,id,s,false);
 }
 if(year<1){s.health=100;G.ageUp();}
}
api.ensure(s);
for(const k of ['izuna','madara'])for(let i=1;i<=9;i++)assert(s.quests.resolved['canon-'+k+'_uchiha-'+i],k+' '+i+' was played');
for(const k of ['izuna','madara'])assert.equal(s.quests.resolved['canon-'+k+'_uchiha-10'].status,'completed');
console.log('Connected life passed from Year -12 to Year 1');
