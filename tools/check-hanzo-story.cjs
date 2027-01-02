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
// "One Step Behind": the written book of Hanzō of the Salamander, for lives in Amegakure. Its last chapter is the event sannin_ame of the year 50 (tools/smoke-crisis-sannin.js).
const key='canon-hanzo_ame',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,cast=B.rules.cast,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
assert.equal(chapters.length,10);assert.equal(chapters[9].yearMin,50);assert.equal(B.rules.home,'village_ame');for(let i=0;i<9;i++){assert(B.years[i]<=49&&B.ends[i]<=49&&B.years[i]>=36);assert(B.years[i]<B.years[i+1]);assert(B.ends[i]>=B.years[i]);}
const base=life('clan_uzumaki',36,16,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_ame',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},wars:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin,age=year-24){age=Math.max(age,ctx.DOORS.row('hanzo_ame',i)?.age||0);const s=use(JSON.parse(clean));s.by=year-age;s.age=age;if(i>1){s.npc[lead]={met:true,rel:60,bf:{trust:32}};for(let n=1;n<i;n++)s.quests.resolved[key+'-'+n]={status:'completed',year:chapters[n-1].yearMin};}return s;}
// Exercise real quest dispatch and callbacks, controlling only the result of the combat engine.
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory a line refers to can already exist when it is spoken; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader','dispatch',...Object.keys(cast),...Object.keys(cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine)]);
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
 for(const mode of ['plain','child','leader','late','remembers','alone']){
  const y=mode==='late'?B.ends[d.step-1]:d.yearMin,s=setup(d.step,y,mode==='child'?Math.max(d.minAge||6,B.minAge):y-10);
  if(mode==='leader')s.rank='kage';
  if(mode==='remembers')remember(s,before);
  if(mode==='alone')for(const id of Object.values(cast))wl.recordDeath(id,{year:35,cause:'test',killer:'world',state:s});
  go(s,d);}
 for(const v of d.scenes)assert(seen.has(d.id+'/'+v.id),d.id+'/'+v.id+' can be reached');
 for(const v of d.scenes)for(const c of v.choices){assert(covered.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');
  if(c.check||c.battle)assert(failures.has(d.id+'/'+c.id+'/'+c.label),'its failure as well: '+c.label);}}
assert(fights.has(6),'the ford');
// 3. Nobody courts anybody in this book, and nobody who isn't there is quoted.
assert.equal(B.rules.courtThrough,0);
const tell=(step,f,y)=>{const s=setup(step,y);f&&f(s);assert(api.accept(chapters[step-1].id,s).ok,'chapter '+step);said.clear();walk(s,chapters[step-1]);return [...said].join('\n');};
const gone=(id,y)=>s=>wl.recordDeath(id,{year:y,cause:'test',killer:'world',state:s});
assert(/Chiyo/.test(tell(4)));assert(!/Chiyo/.test(tell(4,gone(cast.chiyo,35))));assert(/You’re the leader/.test(tell(4,s=>{s.rank='kage';})));
// 4. He loses his people one at a time, and the book remembers who it was that stood beside them.
const mem=(...k)=>s=>remember(s,k);
assert(/Heita, with hands like paddles, keeping watch/.test(tell(8,mem('heitafree'))));assert(!/keeping watch/.test(tell(8)));assert(/lost her father/.test(tell(8)));
assert(/You put the path|I put the path in it/.test(tell(7,mem('verse'))));assert(!/MY song/.test(tell(7)));
assert(/catch up with him at the border stone/.test(tell(8)));
const from9=(k,...m)=>{const s=setup(9);remember(s,m);assert(api.accept(chapters[8].id,s).ok);s.quests.active[chapters[8].id].sceneId='tell9';return view(s,chapters[8]).choices.some(c=>/Bless you/.test(c.label))===k;};
assert(from9(true,'bless'));assert(from9(false));
assert(/has to eat the goose/.test(tell(9,mem('oath'))));assert(!/has to eat the goose/.test(tell(9)));
// Mogi lives only if Hanzō laughed, and dies only if he did not; Kanta always survives the barn.
for(const [k,o] of [['mogifree','mogidead'],['kantaout','kantacell']]){const w=chapters.flatMap(d=>d.scenes.flatMap(v=>v.choices)).filter(c=>[...(c.keep||[]),...(c.miss||[])].includes(k));assert(w.length,k);for(const c of w)assert(!(c.keep||[]).includes(o),k+' or '+o);}
for(const v of chapters[7].scenes.find(v=>v.id==='verdict').choices)assert([...(v.keep||[]),...(v.miss||[])].some(k=>/^kanta(out|cell)$/.test(k)));
// 5. The years, the village, and who may read it at all. The tenth chapter is the day itself.
{const s=setup(10),g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of (the )?year 50/);}
{const s=setup(3);gone(lead,37)(s);assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_konoha';assert(!api.accept(chapters[0].id,s).ok);}
{const s=setup(1,35,20);assert(!api.accept(chapters[0].id,s).ok,'he leads the village first');}
for(const st of ['captive','missing','injured']){const s=setup(2);wl.setStatus(lead,st,{},s);assert(!api.eligibility(chapters[1],s).ok,st);}
{const s=setup(6);s.crisis={past:{sannin_ame:{year:50,end:'hill'}}};assert(!/already been told/.test(api.eligibility(chapters[5],s).reason||''),'the book no longer tells that day itself');}
for(const d of chapters.slice(0,9))assert(!/Sannin|Yahiko|Tsunade|Jiraiya|Orochimaru/.test(JSON.stringify(d.scenes)),d.id+' leaves the day of the year 50 to the event');
// 6. Abandoning and resuming may not farm trust, and what was promised stays promised.
{const d=chapters[0],s=setup(1);assert(api.accept(d.id,s).ok);const first=view(s,d);take(d,s,first.choices[0],true);const bond=s.npc[lead].rel,at=s.quests.active[d.id].sceneId;
 assert(api.abandon(d.id,s));assert(api.accept(d.id,s).ok);assert.equal(s.quests.active[d.id].sceneId,at,'it goes on where it stopped');assert.equal(s.npc[lead].rel,bond);assert(wl.memories(lead,s).length>=1);}
console.log('Passed:',seen.size,'scenes,',covered.size,'choices,',paths,'routes,',failures.size,'failure edges,',fights.size,'combat chapter.');
