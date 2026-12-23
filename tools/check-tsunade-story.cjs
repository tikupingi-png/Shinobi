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
const key='canon-tsunade_senju',lead='char_tsunade_senju';
const pack=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));
api.registerPack(key,pack);
const chapters=Array.from({length:10},(_,i)=>api.getQuest(key+'-'+(i+1)));
assert.deepEqual(Array.from(chapters,d=>d.scenes.length),[5,7,4,6,3,7,4,6,5,3]);
const base=life('clan_senju',40,16);
Object.assign(base,{village:'village_konoha',rank:'chunin',family:[],team:null,early:{},npc:{[lead]:{mt:{how:'patrol',y:39},rel:65}},wars:{},saved:{},passed:{},killed:{}});
api.ensure(base);
const copy=s=>JSON.parse(JSON.stringify(s));
function use(s){ctx.input=s;ev('S=window.input');return s}
// Exercise real quest dispatch and callbacks, controlling only the result of the combat engine.
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
const seen=new Set(),covered=new Set(),failures=new Set(),fights=new Set();
let paths=0;
function start(i,state){
 const s=use(copy(state)),d=chapters[i-1];
 s.age=d.yearMin-s.by;
 if(d.requiresQuest)s.quests.resolved[d.requiresQuest]??={status:'completed',year:chapters[i-2].yearMin};
 const result=api.accept(d.id,s);assert(result.ok,d.id+' '+result.reason);return s;
}
function scene(d,s){
 const v=api.liveScene(d,s.quests.active[d.id],s);
 assert(v&&!v.reason&&v.choices.length&&v.choices.length<=4,d.id+' '+v?.id+' '+v?.reason);
 return v;
}
function take(d,s,c,pass){
 const id=d.id;
 if(c.check)s.stats[c.check.stat]=pass?c.check.dc:c.check.dc-1;
 if(c.battle){
   const before=scene(d,s);
   s=use(copy(s));
   assert.deepEqual(copy(scene(d,s)),copy(before),'restart before battle');
 }
 const out=api.choose(id,c.id,s);assert(out.ok,id+' '+c.id+' '+out.reason);
 if(c.battle){
   assert(out.battle);const spec=ctx.spec;
   assert.equal(spec.rank,c.battle.rank);assert.equal(spec.lethal,false);
   assert.equal(spec.spar,d.step===3);
   const finish=spec.onEnd;
   finish(pass?'win':'loss',{});
   const once=JSON.stringify(s);finish(pass?'loss':'win',{});
   assert.equal(JSON.stringify(s),once,'duplicate callback');
   const after=scene(d,s);s=use(copy(s));
   assert.deepEqual(copy(scene(d,s)),copy(after),'restart after battle');
   assert(!api.choose(id,c.id,s).ok,'battle replay');
   assert.equal(s.quests.active[id].battles.length,1);
   fights.add(d.step);
 }
 const dest=pass?c.nextScene:c.lossScene||c.failScene;
 if(!pass){failures.add(c.id);assert(dest)}
 if(dest)assert.equal(s.quests.active[id].sceneId,dest);
 else {
   assert.equal(s.quests.resolved[id].status,'completed');
   assert(!api.accept(id,s).ok);
 }
 return s;
}
function walk(d,s,depth=0){
 if(!s.quests.active[d.id]){paths++;return}
 assert(depth<8,'cycle');
 const v=scene(d,use(s));seen.add(v.id);
 for(const c of v.choices){
  covered.add(c.id);
  for(const pass of c.check||c.battle?[true,false]:[true]){
    const next=take(d,use(copy(s)),c,pass);
    walk(d,next,depth+1);
  }
 }
}
const marks={1:true,4:true,5:true,6:true};
for(const dan of [false,true])for(const nawaki of [false,true]){
 const s=copy(base),q=s.quests;
 q.savedDeaths={'SCD-W2-02':{outcome:dan?'alive_saved':'dead_canon'},'SCD-W2-01':{outcome:nawaki?'alive_saved':'dead_canon'}};
 if(dan)s.saved.char_dan_kato=48;
 if(nawaki)s.saved.char_nawaki_senju=46;
 const d=chapters[9];
 const end=start(10,s);
 const entered=take(d,end,scene(d,end).choices.find(c=>c.fact==='personal'),true);
 assert(scene(d,entered).prompt.startsWith(pack.book[0].family[(dan?0:2)+(nawaki?0:1)]));
 assert.match(scene(chapters[4],start(5,s)).prompt,dan?/signatures/:/usher/);
 assert.match(scene(chapters[6],start(7,s)).prompt,nawaki?/posting/:/memorial/);
 for(const rich of [true,false]){
   const state=copy(s);
   state.quests.tsunade=rich?{marks,courier:true,vouched:true,accepted:true,corrected:true,cleared:true,
     testimony:true,sponsored:true,certified:true,invite:true,pilot:true,funded:true,traineeDeputy:true,
     deputyId:'ward_trainee',independent:true,equipment:true}: {};
   state.stats.ninjutsu=rich?60:1;
   state.learned=rich?{sg_heal_palm:1,sg_heal_str:1,sg_heal_reb:1}:{};
   state.npc[lead].classmateYear=rich?38:null;
   state.wars.ww2=rich?{e:52,out:'fighting'}:{e:39,out:'peace'};
   for(const d of chapters)walk(d,start(d.step,state));
 }
}
const trained=copy(base);
trained.learned={sg_heal_palm:1};
walk(chapters[7],start(8,trained));
for(const d of chapters)for(const sc of d.scenes){
 assert(seen.has(sc.id),sc.id);
 for(const c of sc.choices){
   assert(covered.has(c.id),'unreachable choice '+c.fact);
   if(c.battle||c.check)assert(failures.has(c.id),c.id);
 }
}
assert.equal(seen.size,50);assert.equal(fights.size,4);
for(const st of ['captive','missing','injured']){
 const s=use(copy(base));ctx.WLEDGER.setStatus(lead,st,{},s);
 assert(!api.eligibility(chapters[0],s).ok,st);
}
for(const count of [3,4]){
 const s=start(10,base),d=chapters[9];
 s.quests.tsunade={marks:{1:true,4:true,5:true,...(count===4?{6:true}:{})}};
 const pick=fact=>take(d,s,scene(d,s).choices.find(c=>c.fact===fact),true);
 pick('personal');
 assert.equal(scene(d,s).choices.some(c=>c.fact==='sharedRota'),count===4);
 pick(count===4?'sharedRota':'decline');pick(count===4?'stay':'quiet');
 use(copy(s));assert.equal(ev("hxAway('char_tsunade_senju',53)"),count!==4);
 assert.equal(!!s.ledger.flags['world.tsunade_stays'],count===4);
}
// Two marked actions in one chapter are a single vote. Abandon/resume must not farm trust.
const ward=start(1,base),one=chapters[0];
function select(d,s,fact){
 const c=scene(d,use(s)).choices.find(c=>c.fact===fact);
 assert(c,fact);return take(d,s,c,true);
}
select(one,ward,'ward');select(one,ward,'carts');select(one,ward,'signed');
const bond=ward.npc[lead].rel;
assert(api.abandon(one.id,ward));assert(api.accept(one.id,ward).ok);
assert.equal(scene(one,ward).id,'story_1_5');assert.equal(ward.npc[lead].rel,bond);
select(one,ward,'accepted');assert.deepEqual(Object.keys(ward.quests.tsunade.marks),['1']);
assert(ctx.WLEDGER.memories(lead,ward).length>=4);
const council=start(6,ward);council.quests.tsunade.sealed=true;
assert(!scene(chapters[5],council).choices.some(c=>c.fact==='filed'));
const unavailable=use(copy(base));unavailable.npc[lead].dead=true;
assert(!api.eligibility(one,unavailable).ok);
const pending=use(copy(base));pending.quests.active['SCD-W2-02']={};
pending.age=50-pending.by;pending.quests.resolved[chapters[3].id]={status:'completed',year:50};
assert.match(api.eligibility(chapters[4],pending).reason,/rescue/);
console.log('Passed:',seen.size,'scenes,',covered.size,'choices,',paths,'routes,',failures.size,'failure edges,',fights.size,'combat chapters.');
