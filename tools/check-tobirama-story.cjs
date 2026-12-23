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

const key='canon-tobirama_senju',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const base=life('clan_nara',17,14,60);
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
 for(const [cond] of rows)for(const t of cond.split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at||/^wood\./.test(t),k+': '+t);}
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
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 // young, grown-up, in love, an Uchiha, late in the years, alone with him
 for(const mode of ['home','hokage','close','uchiha','late','alone']){const s=setup(d.step,mode==='late'?31:undefined);
  if(mode==='hokage')s.rank='kage';
  if(mode==='uchiha')s.clan='clan_uchiha';
  if(mode==='close'){s.by=d.yearMin-46;s.age=46;s.npc[lead]={met:true,rel:80,bf:{trust:60}};}
  if(mode==='alone')for(const id of Object.values(B.rules.cast))wl.recordDeath(id,{cause:'test',killer:'world',state:s});
  const g=api.accept(d.id,s);assert(g.ok,d.id+' '+mode+' '+g.reason);walk(s,d);}
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. His hand: only a free adult of about his age who isn't his pupil may take it.
const asks=(age,f)=>{const s=setup(9);s.by=30-age;s.age=age;f&&f(s);assert(api.accept(chapters[8].id,s).ok);s.quests.active[chapters[8].id].sceneId='window';return view(s,chapters[8]).choices.some(c=>c.nextScene==='hand');};
for(const a of [12,17,18,25,40])assert.equal(asks(a),false,'age '+a);for(const a of [46,56,60])assert.equal(asks(a),true,'age '+a);
assert.equal(asks(56,s=>s.partner={charId:'other',alive:true}),false);assert.equal(asks(56,s=>s.team={sensei:{id:lead},mates:[]}),false);
// 4. Absent people are neither quoted nor counted, and the war is over when it is over.
for(const [id,step,word] of [['char_hiruzen_sarutobi',7,/Hiruzen/],['char_danzo_shimura',7,/Danz/],['char_kagami_uchiha',8,/Kagami/]]){const s=setup(step);wl.recordDeath(id,{cause:'test',killer:'world',state:s});assert(api.accept(chapters[step-1].id,s).ok);said.clear();walk(s,chapters[step-1]);assert(![...said].some(t=>word.test(t)),id);}
for(const [y,w] of [[19,/coming closer/],[29,/supposed to be over/]]){const s=setup(3,y);assert(api.accept(chapters[2].id,s).ok);assert(w.test(view(s,chapters[2]).prompt));}
{const s=setup(6);wl.recordDeath('char_hashirama_senju',{cause:'test',killer:'world',state:s});assert(api.accept(chapters[5].id,s).ok);assert(/Hashirama is dead/.test(view(s,chapters[5]).prompt));}
// 5. The last chapter is the event of year 32: it cannot be opened by hand.
{const s=setup(10);const g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of year 32/);}
{const s=setup(3);wl.recordDeath(lead,{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
console.log('Tobirama passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through');
