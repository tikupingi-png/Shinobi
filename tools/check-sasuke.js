// The family's places in Sasuke's book; every way through it is walked by check-sasuke-story.cjs.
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
const key='canon-sasuke_uchiha';
api.registerPack(key,JSON.parse(fs.readFileSync(api.PACK_URLS[key])));
assert.equal(api.getPack(key).quests.length,10);
const voices=new Set();
for(const [by,role] of [[56,'oldest'],[57,'itachiTwin'],[59,'older'],[62,'sasukeTwin'],[63,'younger']]){
 G.newLife({name:'Aki',cc:'fugaku_mikoto',village:'village_konoha',clan:'clan_uchiha',by,sex:'m'});
 const s=G.state();s.age=71-by;s.rank=s.age<12?'student':'genin';api.ensure(s);wl.ensure(s);
 assert.equal(ev('uchihaKin()'),role);
 wl.setFlag('massacre.occurred',false,s);wl.setFlag('uchiha.itachi','cleared',s);
 assert(!ev("hxAway('char_itachi_uchiha',78)"));assert(!ev("uchihaEnemy('char_itachi_uchiha',78)"));
 const id=key+'-1',d=api.getQuest(id),a=api.accept(id,s);assert(a.ok,a.reason);
 const sc=api.liveScene(d,s.quests.active[id],s);voices.add(sc.prompt);
 assert(sc.prompt.includes(d.scenes.find(v=>v.entry==='whole').family[role]),role);
 wl.setFlag('uchiha.itachi','framed',s);assert(ev("hxAway('char_itachi_uchiha',71)"));
}
assert.equal(voices.size,5);
console.log('Five sibling positions and faction checks passed');
