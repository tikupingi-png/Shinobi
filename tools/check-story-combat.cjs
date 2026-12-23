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
const pack=JSON.parse(fs.readFileSync('quests/chronicles.json'));
api.registerPack('chronicles',pack);
const outcomes={};
for(const id of Object.keys(pack.fights)){
 const d=api.getQuest(id), y={ws:-10,found:3,ww1:16,ww2:30,war3:53,mass:65,naruto:80}[d.timeline];
 const s=life('clan_namikaze',y,15,20);s.rank='genin';s.village=d.village||s.village;
 const q=api.ensure(s);
 if(d.requiresQuest)q.resolved[d.requiresQuest]={status:'completed',year:y-1,endingId:'a'};
 assert(api.accept(id,s).ok,id);
 assert(api.choose(id,'self',s).ok);
 assert(api.choose(id,'battle',s).battle,id);
 const act=q.active[id];assert.equal(act.sceneId,'decision');assert.equal(act.battles.length,1);
 assert(api.abandon(id,s));
 s.quests=JSON.parse(JSON.stringify(s.quests));
 assert(api.accept(id,s).ok);
 assert.equal(s.quests.active[id].sceneId,'decision');
 outcomes[act.battles[0].result]=(outcomes[act.battles[0].result]||0)+1;
 assert(!api.choose(id,'battle',s).ok);
 for(const key of ['a','private','study'])assert(api.choose(id,key,s).ok);
 assert.equal(s.quests.resolved[id].battles.length,1);
 if(d.nextQuestId){
   const next=api.getQuest(d.nextQuestId);
   if(next.when){assert(!api.accept(next.id,s).ok);s.age++}
   assert(api.accept(next.id,s).ok,next.id);
   const lead=api.liveScene(next,s.quests.active[next.id],s);
   assert(lead.prompt.includes(act.battles[0].opponent));
   const opt={win:'vouch',lose:'rebuild',flee:'regroup',draw:'adapt'}[act.battles[0].result];
   assert(api.choose(next.id,opt,s).ok);
 }
}
console.log(outcomes);
api.registerPack('canon-shisui_uchiha',JSON.parse(fs.readFileSync('quests/story-shisui_uchiha.json')));
let s=life('clan_uchiha',66,14,15);s.rank='genin';s.village='village_konoha';
for(let i=1;i<7;i++)api.ensure(s).resolved['canon-shisui_uchiha-'+i]={status:'completed',year:63};s.npc.char_shisui_uchiha={met:true,rel:60};
let id='canon-shisui_uchiha-7',r;assert(api.accept(id,s).ok);
assert(api.choose(id,'c0',s).ok&&api.choose(id,'c0',s).ok);
assert(api.choose(id,'c0',s).battle);
assert(api.choose(id,'c1',s).ok&&api.choose(id,'c0',s).completed);
console.log('Story spar passed');
