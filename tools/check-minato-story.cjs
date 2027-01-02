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
const key='canon-minato_namikaze',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));
api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const base=life('clan_senju',50,13,35);
Object.assign(base,{team:null,rank:'chunin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);
const copy=o=>JSON.parse(JSON.stringify(o));
function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin){
 const s=use(copy(base));s.age=year-s.by;
 if(i>1)s.npc[lead]={met:true,rel:60,bf:{trust:32}};
 if(i>1)s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};
 if(i>=8){s.crisis.past.kannabi={end:'stone'};wl.setStatus('char_obito_uchiha','missing',{until:79,lost:1});} // the bridge comes first
 if(i>=10)s.crisis.past.kyuubi={end:'reaper'};
 return s;
}
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
const seen=new Set(),buttons=new Set(),shapes=new Set(),total=new Set(),results=new Set();
let paths=0;
function view(s,d){
 const v=api.liveScene(d,s.quests.active[d.id],s);
 assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 assert(!/[{}]|undefined/.test(v.prompt));return v;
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
    assert.equal(spec.spar,d.step===4);assert(!spec.lethal);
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
function run(i,prepare){
 const d=chapters[i-1],s=setup(i);if(prepare)prepare(s);
 const gate=api.accept(d.id,s);assert(gate.ok,d.id+' '+gate.reason);walk(s,d);
}
for(const d of chapters){
 if(d.eventId)continue; // the night itself: smoke-crisis.js
 const ids=d.scenes.map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length);
 shapes.add(JSON.stringify(d.scenes.map(x=>x.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(z=>ids.indexOf(z))))));
 for(const sc of d.scenes)for(const ch of sc.choices)total.add(d.id+'/'+sc.id+'/'+ch.id);
 run(d.step);
}
assert.equal(shapes.size,10);
const mark=(s,mem)=>{s.quests.stories={[key]:{...mem}};};
run(3,s=>{s.npc[lead].rel=5;s.npc[lead].bf.trust=0;});
run(4,s=>{s.village='village_iwa';s.npc[lead].enemy=true;});
run(6,s=>{s.village='village_iwa';s.npc[lead].enemy=true;});
for(const i of [5,6])run(i,s=>s.learned.sg_ftg_core=1);
run(8,s=>{s.ledger.status={};s.saved.char_obito_uchiha=61;s.crisis.past.kannabi={end:'rescue'};});
run(8,s=>{s.saved.char_obito_uchiha=61;wl.setStatus('char_obito_uchiha','missing',{until:65});});
run(9,s=>mark(s,{tap:true,minute:true}));
run(9,s=>{s.village='village_iwa';s.npc[lead].enemy=true;});
for(const end of ['vessel','shared','returned','professor','foiled','loose','prevented'])
 run(11,s=>{s.crisis.past.kyuubi={end};mark(s,{tap:true});});
run(11,s=>{s.village='village_iwa';s.crisis.past={};});
run(11,s=>{s.crisis.past.kyuubi.end='shared';wl.setStatus(lead,'captive',{until:64});});
assert.deepEqual([...total].filter(x=>!buttons.has(x)),[]);
assert.equal(seen.size,chapters.reduce((n,d)=>n+(d.eventId?0:d.scenes.length),0));
assert.equal(results.size,6);
for(let i=1;i<=9;i++)for(const st of ['dead','missing','captive','injured']){
 const s=setup(i),d=chapters[i-1];assert(api.accept(d.id,s).ok);
 if(st==='dead')wl.recordDeath(lead,{year:ev('curYear()'),cause:'test'});else wl.setStatus(lead,st,{until:75});
 const v=api.liveScene(d,s.quests.active[d.id],s);assert(v.reason&&!v.choices.length&&!v.prompt);
}
function invite(year,age,prep){
 const s=setup(3,year),d=chapters[2];s.by=year-age;s.age=age;if(prep)prep(s);
 const g=api.accept(d.id,s);if(age<11){assert(!g.ok);return false;}assert(g.ok);s.quests.active[d.id].sceneId='walk';
 return view(s,d).choices.some(c=>c.id==='date');
}
for(let y=53;y<=60;y++)for(let a=7;a<=35;a++){
 const m=y-38,valid=y<=56&&((a>=13&&a<18&&m<18&&Math.abs(a-m)<=2)||(a>=18&&m>=18&&Math.abs(a-m)<=5));
 assert.equal(invite(y,a),valid,y+'/'+a);
}
for(const f of [s=>s.partner={status:'married',charId:'other'},s=>s.npc[lead].married=true,s=>s.team={sensei:{id:lead}},s=>s.family=[{charId:lead,role:'brother'}]])assert(!invite(53,16,f));
for(const [role,prep] of Object.entries({stranger:s=>{},student:s=>s.team={sensei:{id:lead}},classmate:s=>s.early={cls:[lead]},squadmate:s=>s.team={mates:[{id:lead}]},friend:s=>s.npc[lead]={met:true,rel:70},enemy:s=>s.npc[lead]={met:true,enemy:true},rival:s=>s.npc[lead]={met:true,rival:true}})){
 const s=setup(1),d=chapters[0];prep(s);assert(api.accept(d.id,s).ok);assert.equal(view(s,d).contextRoute,role);
}
const saved=setup(1);assert(api.accept(key+'-1',saved).ok);
for(const id of ['bread','wrap','crumb','tap'])assert(api.choose(key+'-1',id,saved).ok);
assert(saved.npc[lead].met&&wl.relation(lead).trust>0);
const reload=use(copy(saved));reload.age++;assert(api.accept(key+'-2',reload).ok);assert.match(view(reload,chapters[1]).prompt,/crusts/);
{const s=setup(10),p=s.crisis.past.kyuubi;delete s.crisis.past.kyuubi;assert.match(api.accept(key+'-10',s).reason,/event of year 62/);s.crisis.past.kyuubi=p;api.ensure(s);assert.equal(s.quests.resolved[key+'-10'].endingId,'reaper');}
console.log('Minato passed',seen.size,'scenes',buttons.size,'choices',paths,'chapter paths',shapes.size,'structures');
