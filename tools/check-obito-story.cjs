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
const key='canon-obito_uchiha',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));
api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const base=life('clan_senju',57,9,35);
Object.assign(base,{team:null,rank:'chunin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);
const copy=o=>JSON.parse(JSON.stringify(o));
function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin){
 const s=use(copy(base));s.age=year-s.by;
 if(i>1)s.npc[lead]={met:true,rel:60,bf:{trust:32}};
 if(i>1)s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};
 s.quests.resolved['canon-minato_namikaze-5']={status:'completed',year:57};
 return s;
}
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
const seen=new Set(),buttons=new Set(),shapes=new Set(),total=new Set(),results=new Set();
let paths=0;
function view(s,d){
 const v=api.liveScene(d,s.quests.active[d.id],s);
 assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 assert(!/[{}]|undefined|\*\w/.test([v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.battle?.win||'',c.battle?.loss||''])].join(' ')),d.id+' '+v.id);return v;
}
function walk(s,d,depth=0){
 assert(depth<=d.scenes.length);
 const v=view(use(s),d);
 seen.add(d.id+'/'+v.id);
 for(const ch of v.choices){
  buttons.add(d.id+'/'+v.id+'/'+ch.id);
  for(const win of ch.battle||ch.check?[true,false]:[true]){
   const n=use(copy(s));
   if(ch.check)n.stats[ch.check.stat]=ch.check.dc-(win?0:1);
   const r=api.choose(d.id,ch.id,n);
   assert(r.ok,d.id+' '+v.id+' '+ch.id+' '+r.reason);
   if(ch.battle){
    assert(r.battle);const spec=ctx.spec;
    assert.equal(spec.spar,d.step===3);assert(!spec.lethal);
    spec.onEnd(win?'win':'loss',{});
    const once=JSON.stringify(n);spec.onEnd('win',{});assert.equal(JSON.stringify(n),once);
    assert.deepEqual(copy(view(n,d)),copy(view(use(copy(n)),d)));use(n);
   }
   if(ch.battle||ch.check)results.add(ch.id+'/'+win);
   const next=win?ch.nextScene:ch.lossScene||ch.failScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,depth+1);}
   else{assert(r.completed);assert(!api.accept(d.id,n).ok);paths++;}
  }
 }
}
for(const d of chapters){
 const shape=d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene].map(id=>d.scenes.findIndex(t=>t.id===id))));
 assert(!shapes.has(JSON.stringify(shape)));shapes.add(JSON.stringify(shape));
 for(const mode of d.step<7?['young']:d.step>10?['home','stone','adult','refusal','grave','alone','nowar','memories']:['home','stone','adult','refusal']){
  const s=setup(d.step);
  if(d.step>=7){
   const lost=['stone','grave','alone','nowar','memories'].includes(mode);s.crisis.past.kannabi={end:lost?'stone':'home'};
   if(lost)wl.setStatus(lead,'missing',{until:79,lost:1});
   else s.saved[lead]=61;
   if(mode==='adult'){s.by-=7;s.age+=7}
   if(d.step>10){
    if(mode==='grave')wl.recordDeath(lead,{cause:'test',killer:'world',state:s});
    if(mode==='alone')wl.recordDeath('char_kakashi_hatake',{cause:'test',killer:'world',state:s});
    if(mode==='nowar')s.wars={...s.wars,ww4:{out:'prevented'}};
    if(mode==='memories')s.quests.stories={[key]:{bundle:true,lens:true,toldkakashi:true,backdoor:true,tookticket:true}};
   }
   if(mode==='refusal')s.npc[lead]={met:true,rel:1};
  }
  const gate=api.accept(d.id,s);assert(gate.ok,d.id+' '+gate.reason);
  const scene=view(s,d);
  if(d.step>=7)assert.equal(scene.entry||scene.needs,d.step===11?(mode==='grave'?'!returned':['stone','alone','nowar','memories'].includes(mode)?'masked':'returned'):['stone','grave','alone','nowar','memories'].includes(mode)?'!returned':'returned',d.id+' '+mode);
  if(d.step===12&&scene.id==='story_gap'){ // what became of the man in the mask
   const n=use(copy(s));let v=view(n,d);assert(api.choose(d.id,v.choices[0].id,n).ok);v=view(n,d);
   assert(({stone:/He was late,” said Kakashi/,memories:/right about that step/,alone:/found a mask on the plain/,nowar:/never was that war/,grave:/last person who knows/})[mode].test(v.prompt),mode+' '+v.prompt.slice(0,90));use(s);}
  if(d.step===9)assert.equal(scene.choices.some(c=>c.nextScene==='ask'),['home','refusal'].includes(mode));
  walk(s,d);
 }
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),v.id+'/'+c.id);
}
console.log('Obito passed',seen.size,buttons.size,paths);
for(const age of [12,13,14,15,16,17,18,19]){
 const s=setup(9);s.by=64-age;s.age=age;s.saved[lead]=61;s.crisis.past.kannabi={end:'home'};
 const d=chapters[8];assert(api.accept(d.id,s).ok);
 assert.equal(view(s,d).choices.some(c=>c.nextScene==='ask'),age>=14&&age<=17);
 if(age===16){
   assert(api.choose(d.id,'c0',s).ok);
   s.partner={charId:'other',alive:true};assert.equal(view(s,d).id,'story_bench');
   assert(!view(s,d).choices.some(c=>c.nextScene==='ask'));
   wl.setStatus(lead,'captive',{until:70},s);
   assert(api.liveScene(d,s.quests.active[d.id],s).reason);
   wl.setStatus(lead,'missing',{until:79,lost:1},s);
   assert.equal(view(s,d).id,'story_fair');
 }
}
