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

const key='canon-kakashi_hatake',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const base=life('clan_nara',63,14,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin){const s=use(JSON.parse(clean));s.age=year-s.by;if(i>1){s.npc[lead]={met:true,rel:60,bf:{trust:32}};s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};}return s;}
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory a line refers to can already exist when it is spoken; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader',...Object.keys(B.rules.cast),...Object.keys(B.rules.cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions)]);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label).includes('{'+k+'}'))))+1;
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');
 for(const [cond] of rows)for(const t of cond.split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<at||/^(bridge|fox|rain)\./.test(t),k+': '+t);}
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
// 2. Walk every choice of every chapter, won and lost.
const buttons=new Set(),shapes=new Set(),said=new Set();let paths=0;
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||''])].join(' ');assert(!/[{}]|undefined/.test(all),d.id+' '+v.id);said.add(all);return v;}
function walk(s,d,depth=0){assert(depth<=d.scenes.length);const v=view(use(s),d);
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   const next=win?c.nextScene:c.lossScene||c.failScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');assert(!api.accept(d.id,n).ok,'once');paths++;}}}}
for(const d of chapters.filter(d=>!d.eventId)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 for(const mode of d.step<10?['home','hokage']:['home','fallen','missing']){const s=setup(d.step);
  if(mode==='hokage')s.rank='kage';
  if(mode==='fallen')wl.recordDeath(lead,{cause:'test',killer:'world',state:s});
  if(mode==='missing')wl.setStatus(lead,'missing',{until:90},s);
  const g=api.accept(d.id,s);assert(g.ok,d.id+' '+mode+' '+g.reason);walk(s,d);
  if(d.step===11){const v=view(use(s),d);assert.deepEqual(copy(v.choices.map(c=>c.nextScene)),[{home:'hill',fallen:'grave',missing:'gatepost'}[mode]]);}}
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. Whom he asks: only a free adult of about his age who isn't his pupil.
const asks=(age,f)=>{const s=setup(9);s.by=76-age;s.age=age;f&&f(s);assert(api.accept(chapters[8].id,s).ok);for(const id of ['c1',null]){const v=view(s,chapters[8]);const c=id?v.choices.find(x=>x.id===id):v.choices.find(x=>x.label.startsWith('“Have you ever'));assert(api.choose(chapters[8].id,c.id,s).ok);}assert(api.choose(chapters[8].id,'c0',s).ok);return view(s,chapters[8]).choices.some(c=>c.nextScene==='ask');};
for(const a of [14,17,18,23,33,40])assert.equal(asks(a),false,'age '+a);for(const a of [24,28,32])assert.equal(asks(a),true,'age '+a);
assert.equal(asks(28,s=>s.partner={charId:'other',alive:true}),false);assert.equal(asks(28,s=>s.team={sensei:{id:lead},mates:[]}),false);
// 4. Absent people are neither quoted nor counted.
for(const [id,step,word] of [['char_might_guy',6,/Guy/],['char_jiraiya',6,/Jiraiya/],['char_naruto_uzumaki',8,/Naruto/]]){const s=setup(step);wl.recordDeath(id,{cause:'test',killer:'world',state:s});assert(api.accept(chapters[step-1].id,s).ok);said.clear();walk(s,chapters[step-1]);assert(![...said].some(t=>word.test(t)),id);}
{const s=setup(3);wl.recordDeath(lead,{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
{const s=setup(10);assert.match(api.accept(key+'-10',s).reason,/event of year 79/);s.crisis.past.pain={end:'return',title:'x',text:['y'],y:79};api.ensure(s);assert.equal(s.quests.resolved[key+'-10'].status,'completed');}
console.log('Kakashi passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through');
