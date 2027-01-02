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
const exposed=scripts[1].replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API;
// "Ten Ryō": the written book of Tsunade Senju. Its last chapter is the event of the year 50 (tools/smoke-crisis-sannin.js).
const key='canon-tsunade_senju',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,cast=B.rules.cast,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
assert.equal(chapters.length,10);assert.equal(chapters[9].yearMin,50);
const base=life('clan_nara',40,16,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},wars:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin,age=year-24){const s=use(JSON.parse(clean));s.by=year-age;s.age=age;if(i>1){s.npc[lead]={met:true,rel:60,bf:{trust:32}};s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};}return s;}
// Exercise real quest dispatch and callbacks, controlling only the result of the combat engine.
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory a line refers to can already exist when it is spoken; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader',...Object.keys(cast),...Object.keys(cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine)]);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label).includes('{'+k+'}'))))+1;
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');
 for(const [cond] of rows)for(const t of cond.split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,k+': '+t);}
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
// 2. Walk every choice of every chapter, won and lost, with a restart around every fight.
const seen=new Set(),covered=new Set(),failures=new Set(),fights=new Set(),shapes=new Set(),said=new Set();let paths=0;
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length&&v.choices.length<=4,d.id+' '+v?.id+' '+v?.reason);
 const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||''])].join(' ');assert(!/[{}]|undefined|NaN|null/.test(all),d.id+' '+v.id+' '+all);said.add(all);return v;}
function take(d,s,c,pass){
 const id=d.id;if(c.check)s.stats[c.check.stat]=pass?c.check.dc:c.check.dc-1;
 if(c.battle){const before=view(s,d);s=use(copy(s));assert.deepEqual(copy(view(s,d)),copy(before),'restart before battle');}
 const out=api.choose(id,c.id,s);assert(out.ok,id+' '+c.id+' '+out.reason);
 if(c.battle){
  assert(out.battle);const spec=ctx.spec;assert.equal(spec.rank,c.battle.rank);assert.equal(spec.lethal,false);assert.equal(!!spec.spar,!!c.battle.spar);
  const finish=spec.onEnd;finish(pass?'win':'loss',{});const once=JSON.stringify(s);finish(pass?'loss':'win',{});assert.equal(JSON.stringify(s),once,'duplicate callback');
  const after=view(s,d);s=use(copy(s));assert.deepEqual(copy(view(s,d)),copy(after),'restart after battle');
  assert(!api.choose(id,c.id,s).ok,'battle replay');assert.equal(s.quests.active[id].battles.length,1);fights.add(d.step);}
 if(!pass)failures.add(d.id+'/'+c.id+'/'+c.label);
 const dest=pass?c.nextScene:c.lossScene||c.failScene||c.nextScene;
 if(dest)assert.equal(s.quests.active[id].sceneId,dest);else{assert.equal(s.quests.resolved[id].status,'completed');assert(!api.accept(id,s).ok,'once');}
 return s;}
function walk(s,d,depth=0){
 if(!s.quests.active[d.id]){paths++;return;}
 assert(depth<=d.scenes.length,'cycle');const v=view(use(s),d);seen.add(d.id+'/'+v.id);
 for(const c of v.choices){covered.add(d.id+'/'+v.id+'/'+c.id);for(const pass of c.check||c.battle?[true,false]:[true])walk(take(d,use(copy(s)),c,pass),d,depth+1);}}
const go=(s,d)=>{const g=api.accept(d.id,s);assert(g.ok,d.id+' '+g.reason);walk(s,d);};
const remember=(s,all)=>{(s.quests.stories??={})[key]=Object.fromEntries(all.map(k=>[k,true]));};
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 const before=[...kept].filter(([,n])=>n<d.step).map(([k])=>k);
 for(const mode of ['plain','child','hokage','late','remembers','alone','nawaki','dan','both']){
  const y=mode==='late'?chapters[d.step-1].yearMax??d.yearMin:d.yearMin,s=setup(d.step,mode==='late'?B.ends[d.step-1]:d.yearMin,mode==='child'?14:y-24);
  if(mode==='hokage')s.rank='kage';
  if(mode==='remembers')remember(s,before);
  if(mode==='alone')for(const id of Object.values(cast))wl.recordDeath(id,{year:39,cause:'test',killer:'world',state:s});
  if(mode==='nawaki'||mode==='both')s.saved.char_nawaki_senju=46;
  if(mode==='dan'||mode==='both')s.saved.char_dan_kato=48;
  go(s,d);}
 for(const v of d.scenes)assert(seen.has(d.id+'/'+v.id),d.id+'/'+v.id+' can be reached');
 for(const v of d.scenes)for(const c of v.choices){assert(covered.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');
  if(c.check||c.battle)assert(failures.has(d.id+'/'+c.id+'/'+c.label),'its failure as well: '+c.label);}}
assert(fights.has(2),'the duel over the bell');
// 3. A crush for two of the same age; nobody else is offered a hand on the roof.
const hand=(age,f)=>{const s=setup(4,43,age);f&&f(s);assert(api.accept(chapters[3].id,s).ok);s.quests.active[chapters[3].id].sceneId='roof';return view(s,chapters[3]).choices.some(c=>c.nextScene==='hand');};
for(const a of [7,12,15,16,17,28,40])assert.equal(hand(a),false,'age '+a);for(const a of [18,19,20,24])assert.equal(hand(a),true,'age '+a);
assert.equal(hand(19,s=>s.partner={charId:'other',alive:true}),false);assert.equal(hand(19,s=>s.team={sensei:{id:lead},mates:[]}),false);
// 4. Nobody who isn't there is quoted, and both losses follow the life that was really lived.
const tell=(step,f,y)=>{const s=setup(step,y);f&&f(s);assert(api.accept(chapters[step-1].id,s).ok,'chapter '+step);said.clear();walk(s,chapters[step-1]);return [...said].join('\n');};
const gone=(id,y)=>s=>wl.recordDeath(id,{year:y,cause:'test',killer:'world',state:s});
for(const [id,step,word] of [[cast.jiraiya,3,/Jiraiya/],[cast.orochimaru,3,/Orochimaru/],[cast.orochimaru,7,/Orochimaru/],[cast.jiraiya,1,/Jiraiya/],[cast.mito,4,/Mito/],[cast.hiruzen,7,/Hiruzen/]])assert(!word.test(tell(step,gone(id,39))),id+' '+step);
assert(!/I’m so sorry|TWELVE/.test(tell(6,gone(cast.nawaki,44))));assert(/laid for three/.test(tell(6,gone(cast.nawaki,44))));
assert(/It was a trap/.test(tell(7)));assert(!/It was a trap/.test(tell(7,s=>s.saved[cast.nawaki]=46)));assert(/From Nawaki/.test(tell(7,s=>s.saved[cast.nawaki]=46)));
assert(/keep my face out of the soup/.test(tell(8)));assert(!/Dan Kat/.test(tell(8,gone(cast.dan,46))));
assert(/In case you win/.test(tell(9)));assert(!/In case you win/.test(tell(9,s=>s.saved[cast.dan]=48)));assert(/he’s at home with a fever/.test(tell(9,s=>s.saved[cast.dan]=48)));
assert(!/walk along the river|leaves her hand there/.test(tell(8,s=>{s.partner={charId:lead,alive:true};})),'Dan does not court somebody’s wife');
// 5. The years, and who may read it at all.
{const s=setup(10);const g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of the year 50|event of year 50/);}
{const s=setup(3);gone(lead,41)(s);assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
for(const st of ['captive','missing','injured']){const s=setup(2);wl.setStatus(lead,st,{},s);assert(!api.eligibility(chapters[1],s).ok,st);}
// 6. Abandoning and resuming may not farm trust, and what was promised stays promised.
{const d=chapters[0],s=setup(1);assert(api.accept(d.id,s).ok);const first=view(s,d);take(d,s,first.choices[0],true);const bond=s.npc[lead].rel,at=s.quests.active[d.id].sceneId;
 assert(s.quests.stories[key].lent);assert(api.abandon(d.id,s));assert(api.accept(d.id,s).ok);assert.equal(s.quests.active[d.id].sceneId,at,'it goes on where it stopped');assert.equal(s.npc[lead].rel,bond);
 assert(wl.memories(lead,s).length>=1);}
// 7. Whether she stays is decided at the breakfast (AFT-SAN-BREAKFAST), and the world believes it either way.
for(const stays of [true,false]){const s=setup(10,51);Object.assign(s.npc[lead],{rel:80});wl.setFlag('sannin.played',true,s);wl.setFlag('world.tsunade_stays',false,s);
 const id='AFT-SAN-BREAKFAST',d=api.getQuest(id);{const t=copy(s);t.npc[lead].rel=10;assert(!api.accept(id,t).ok,'a stranger who wasn’t in the Rain isn’t at her table');use(s);}assert(api.accept(id,s).ok,api.eligibility(d,s).reason);
 for(const k of stays?['middle','teach','bet']:['middle','go','refuse']){const r=api.choose(id,k,s);assert(r.ok,k+' '+r.reason);}
 assert.equal(s.quests.resolved[id].status,'completed');use(copy(s));assert.equal(ev("hxAway('char_tsunade_senju',53)"),!stays);}
console.log('Passed:',seen.size,'scenes,',covered.size,'choices,',paths,'routes,',failures.size,'failure edges,',fights.size,'combat chapter.');
