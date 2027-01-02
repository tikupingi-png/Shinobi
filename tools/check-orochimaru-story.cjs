// Orochimaru's book ("Good Question"): every way through all chapters for very different lives, in both histories: he left, or he was held.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
const store={},els={},math=Object.create(Math);let seed=74000;
math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
 document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');vm.runInContext(exposed,ctx,{timeout:15000});
ctx.document.createElement=mkEl;ctx.document.getElementById('hd-quests').appendChild=()=>{};
const G=ctx.ShinobiLife,ev=ctx.__ev,api=ctx._QUESTS_API,wl=ctx.WLEDGER;
const key='canon-orochimaru',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,R=B.rules,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1))),C=R.cast,played=chapters.filter(d=>!d.eventId);
assert.equal(chapters.length,10);assert.deepEqual(chapters.filter(d=>d.eventId).map(d=>d.step),[7]);
G.newLife({name:'QA',clan:'clan_nara',village:'village_konoha',sex:'f',by:40});
const base=G.state();Object.assign(base,{level:60,ryo:100000,rep:20,posts:[],team:null,rank:'jonin',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}},anbu:null});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base),copy=o=>JSON.parse(JSON.stringify(o));
function use(s){ctx.input=s;ev('S=window.input');return s;}
const door=(i,o)=>{const r=ctx.DOORS.row(key.replace('canon-',''),i),age=Math.max(o.age||20,r?.age||0);return {...o,age,rank:o.rank&&r?.rank===2&&['child','student'].includes(o.rank)?'genin':o.rank};}; // a small life comes as early as doors.js lets it in
function setup(i,o={}){o=door(i,o);const s=use(JSON.parse(clean)),y=o.year||chapters[i-1].yearMin;s.by=y-(o.age||20);s.age=o.age||20;if(o.rank)s.rank=o.rank;
 if(!o.stranger){s.npc[lead]={met:true,rel:o.rel??60,mt:{how:'x',y:33},bf:{trust:32}};if(i>1)s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:y};}
 if(i>7)s.crisis.past.leaving={y:63,end:o.held?'stopped':'gone',title:'t',text:['x']};
 if(o.held&&i>7){Object.assign(s.ledger.flags,{'oro.played':true,'oro.held':true});s.saved[C.hiruzen]=75;wl.setStatus(lead,'captive',{until:80},s);}
 return s;}
const mem=(s,...k)=>{const m=((s.quests.stories??={})[key]??={});k.forEach(x=>m[x]=true);return s;};
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory that is asked for can exist by then, and every condition names something real.
const kept=new Map();for(const d of played)for(const v of d.scenes)for(const c of v.choices)for(const k of [...(c.keep||[]),...(c.miss||[])])kept.set(k,Math.min(kept.get(k)??99,d.step));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','leader','sasukeLeft',...Object.keys(R.events),...Object.keys(C),...Object.keys(C).flatMap(k=>[k+'Gone',k+'Leads']),...Object.keys(R.conditions),...Object.keys(R.combine)]);
const usedIn=k=>Math.min(...played.filter(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label+(c.failText||'')).includes('{'+k+'}')))).map(d=>d.step));
const real=(expr,at,where)=>{for(const t of (expr||'').split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,where+': '+t);};
for(const [k,rows] of Object.entries(R.lines)){const at=usedIn(k);assert(at<11,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');for(const [c] of rows)real(c,at,k);}
for(const x of Object.values(R.combine))real(x,1,'combine');
for(const d of played){real(R.with[d.step],0,d.id);for(const v of d.scenes){real(v.needs,d.step,v.id);real(v.entry,d.step,v.id);for(const c of v.choices)real(c.if,d.step,v.id);}}
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
{const night=fs.readFileSync('src/crisis-leaving.js','utf8'),asked=new Set([...night.matchAll(/\bM\('([\w ]+)'\)/g)].flatMap(m=>m[1].split(' ')));for(const k of asked)assert(kept.get(k)<=6,'the night remembers something that can have happened: '+k);assert(asked.size>=15,[...asked].join());}
for(const e of B.friction.echo)assert(kept.get(e[0])<e[1],'echo '+e[0]);for(const r of B.friction.doors){real(r.if,r.step,'door');const v=chapters[r.step-1].scenes.find(x=>x.id===r.scene);assert(v?.choices.some(c=>c.id===r.choice),'door '+r.scene);}
// 2. Walk every choice of every chapter in very different lives.
const buttons=new Set(),shapes=new Set(),said=new Set(),done=new Set();let paths=0;
const cond=[...Object.values(R.lines).flatMap(r=>r.map(x=>x[0])),...played.flatMap(d=>d.scenes.flatMap(v=>v.choices.map(c=>c.if||'')))].flatMap(x=>x.split(/[|&!]/));
const gates=[...new Set(played.flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>(c.if||'').split(/[|&!]/).filter(k=>kept.has(k))))))],memories=[...new Set(cond.filter(k=>kept.has(k)))];
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||'',c.battle?.win||'',c.battle?.loss||''])].join(' ');assert(!/[{}]|undefined|\\n/.test(all),d.id+' '+v.id);assert(!/ {2}|\n\n\n/.test(v.prompt.trim()),d.id+' '+v.id+' gap');said.add(all);return v;}
function walk(s,d,tag,depth=0){assert(depth<=d.scenes.length);const v=view(use(s),d);
 const seen=tag+v.id+Object.keys(s.quests.stories?.[key]||{}).filter(k=>gates.includes(k)).join();if(depth&&done.has(seen))return;done.add(seen);
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   const next=win?c.nextScene:c.lossScene||c.failScene||c.nextScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,tag,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');paths++;}}}}
const kill=(...ids)=>s=>ids.forEach(id=>wl.recordDeath(id,{cause:'test',killer:'world',state:s}));
const lives={friend:{},stranger:{o:{stranger:1}},hokage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},childStranger:{o:{age:6,rank:'student',stranger:1}},
 classmate:{f:s=>{s.npc[lead]={met:true,rel:20,classmateYear:33};}},student:{f:s=>{s.team={sensei:{id:lead},mates:[]};}},remembers:{f:s=>mem(s,...memories)},goodMemories:{f:s=>mem(s,...memories.filter(k=>!B.friction.doors.some(r=>r.if.split('|').includes(k))))},
 alone:{f:kill(C.hiruzen,C.danzo),not:[6]},noTsunade:{f:kill(C.tsunade),not:[2,3,4]},noJiraiya:{f:kill(C.jiraiya),not:[2,4]},neither:{f:kill(C.tsunade,C.jiraiya),not:[2,3,4]},nobody:{f:kill(C.tsunade,C.jiraiya,C.anko,C.tenzo),not:[2,3,4,5,6]},
 jiraiyaLives:{f:s=>{s.saved[C.jiraiya]=78;}},sealed:{f:s=>{s.ledger.flags['crush.arms_sealed']=true;s.crisis.past.crush={y:75,end:'roof',title:'t',text:['x']};}},
 held:{o:{held:1},only:[8,9,10]},heldHokage:{o:{held:1,age:40,rank:'kage'},only:[8,9,10]},heldRemembers:{o:{held:1},f:s=>mem(s,...memories),only:[8,9,10]},heldStranger:{o:{held:1,age:19,rank:'chunin',stranger:1},only:[8,9,10]},heldWord:{o:{held:1},f:s=>{s.ledger.flags['oro.dango']=true;},only:[8,9,10]}};
const texts={};
for(const d of played){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 for(const [name,L] of Object.entries(lives)){if(L.only&&!L.only.includes(d.step))continue;const s=setup(d.step,L.o||{});L.f?.(s);
  const g=api.accept(d.id,s);if(L.not?.includes(d.step)){assert(!g.ok,d.id+' '+name+' is shut');continue;}
  assert(g.ok,d.id+' '+name+' '+g.reason);said.clear();done.clear();walk(s,d,d.id+name);texts[d.step+name]=[...said].join(' ');}
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. Both histories have their own chapters eight and nine, and the last table knows who can come.
assert(/HOUSE RULES/.test(texts['8friend'])&&!/HOUSE RULES/.test(texts['8held'])&&/Haruto/.test(texts['8held']));
assert(/seen a whale/.test(texts['9friend'])&&!/whale/.test(texts['9held'])&&/stomach ache/.test(texts['9held']));
assert(/DREADFUL,” they say/.test(texts['10jiraiyaLives'])&&!/they both say/.test(texts['10friend']));
assert(/Jiraiya’s been dead/.test(texts['10friend'])&&!/Jiraiya’s been dead/.test(texts['10jiraiyaLives']));
assert(/purple hair/.test(texts['10neither'])&&/ninety/.test(texts['10nobody'])&&!/Anko|Tsunade’s (?:had|fallen)/.test(texts['10nobody'].replace(/That’s Tsunade’s/g,'')));
assert(/very old man sitting on a kitchen stool/.test(texts['10held'])&&!/kitchen stool/.test(texts['10friend']),'Hiruzen only where he lives');
assert(/an old man on a roof/.test(texts['9sealed'])&&!/an old man on a roof/.test(texts['9friend']));
assert(/four days to unload/.test(texts['10friend'])&&!/four days to unload/.test(texts['10held']));
assert(/You’ve never met\. It turns out/.test(texts['8heldStranger'])&&!/You remember the night/.test(texts['8heldStranger']),'an heir meets him for the first time');
// 4. Whoever isn't there isn't on stage. A life can step in late, and the night itself can't be opened by hand.
for(const [step,who] of [[2,C.tsunade],[2,C.jiraiya],[3,C.tsunade],[5,C.anko],[6,C.tenzo],[6,C.danzo],[8,C.kimimaro],[8,C.kabuto]]){const s=setup(step);kill(who)(s);const r=api.accept(chapters[step-1].id,s);assert(!r.ok,step+' '+who);assert.match(r.reason,/isn’t here/);}
{const s=setup(3);s.saved.char_nawaki_senju=46;assert(!api.accept(chapters[2].id,s).ok,'a boy who lives needs no jacket ironed');}
{const s=setup(9,{held:1});delete s.saved[C.hiruzen];kill(C.hiruzen)(s);assert(!api.accept(chapters[8].id,s).ok);s.age+=5;assert(api.accept(chapters[9].id,s).ok,'and the last table is still laid');}
for(const step of [5,8,10]){const s=setup(step,{age:12,rank:'genin',stranger:1});assert(api.accept(chapters[step-1].id,s).ok,'late start '+step);view(s,chapters[step-1]);}
{const s=setup(7);const g=api.accept(chapters[6].id,s);assert(!g.ok);assert.match(g.reason||JSON.stringify(g),/event of year 63/);
 s.crisis.past.leaving={y:63,end:'promise',title:'Still warm',text:['It is over.']};api.ensure(s);assert.equal(s.quests.resolved[key+'-7'].endingId,'promise');}
for(const step of [3,8,10]){const s=setup(step);kill(lead)(s);assert(!api.accept(chapters[step-1].id,s).ok,'dead is dead '+step);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
// 5. A letter without numbers saves a boy; nobody else in the book is saved or killed by accident.
{const s=setup(8);assert(api.accept(chapters[7].id,s).ok);s.quests.active[chapters[7].id].sceneId='doctor';const c=view(s,chapters[7]).choices.find(x=>x.keep.includes('wroteletter'));assert(api.choose(chapters[7].id,c.id,s).completed);
 assert.deepEqual(Object.keys(s.saved),[C.kimimaro]);s.age+=8;assert(wl.actorStatus(C.kimimaro,s).available,'he is still here in year 81');}
{const s=setup(8);assert(api.accept(chapters[7].id,s).ok);s.quests.active[chapters[7].id].sceneId='doctor';api.choose(chapters[7].id,'c1',s);assert.deepEqual(Object.keys(s.saved),[]);}
// 6. Nobody under eighteen is courted, and nothing in here is modern.
{const all=Object.values(texts).join(' ')+fs.readFileSync('src/crisis-leaving.js','utf8');assert(!/\b(kiss|lover|phone|computer|television|video|e-?mail)\b/i.test(all));assert(!/Boruto|Mitsuki|Sarada/.test(all));}
console.log('Orochimaru passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through');
