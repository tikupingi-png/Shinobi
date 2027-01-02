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

const key='canon-killer_b',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1))),KUMO='village_kumo';
const base=life('clan_nara',48,14,60);
Object.assign(base,{team:null,rank:'jonin',village:KUMO,family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},jin:null,bj:null,trauma:0,crisis:{past:{}}});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
const door=(i,o)=>{const r=ctx.DOORS.row(key.replace('canon-',''),i),age=Math.max(o.age||25,r?.age||0);return {...o,age,rank:o.rank&&r?.rank===2&&['child','student'].includes(o.rank)?'genin':o.rank};}; // a small life comes as early as doors.js lets it in
function setup(i,o={}){o=door(i,o);const y=o.year||chapters[i-1].yearMin,age=o.age||25,s=use(JSON.parse(clean));s.by=y-age;s.age=age;
 if(i>1&&!o.fresh){s.npc[lead]={met:true,rel:60,bf:{trust:32},mt:{how:'x',y:y-1}};s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:y-1};}
 if(i>1&&o.fresh)assert(chapters.slice(0,i-1).length); // nothing read, nobody met
 return s;}
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory a line or a choice refers to can already exist when it is spoken; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const terms=x=>String(x||'').split(/[|&]/).map(t=>t.replace('!',''));
const cast=Object.keys(B.rules.cast),built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','present','date','reciprocal','leader',...cast,...cast.map(k=>k+'Gone'),...cast.map(k=>k+'Leads'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine)]);
for(const x of Object.values(B.rules.combine))for(const t of terms(x))assert(kept.has(t),t);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label+(c.failText||'')).includes('{'+k+'}'))))+1;
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');
 for(const [cond] of rows)for(const t of terms(cond))assert(built.has(t)||kept.get(t)<=at,k+': '+t);}
chapters.forEach((d,i)=>d.scenes.forEach(v=>{for(const x of [v.needs,v.entry,...v.choices.map(c=>c.if)])for(const t of terms(x))assert(built.has(t)||kept.get(t)<=i+1,d.id+' '+v.id+': '+t);}));
for(const x of Object.values(B.rules.with))for(const t of terms(x))assert(built.has(t),t);
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
{const src=fs.readFileSync('src/crisis-harbour.js','utf8');for(const m of src.matchAll(/\bM\('([^']+)'\)|mem\('([^']+)'\)/g))for(const k of m[1].split(' '))assert(kept.has(k),'the last night remembers something that can happen: '+k);}
// 2. Walk every choice of every chapter, won and lost.
const buttons=new Set(),shapes=new Set(),said=new Set();let paths=0;
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||'',c.battle?.win||'',c.battle?.loss||''])].join(' ');assert(!/[{}]|undefined|\\n/.test(all),d.id+' '+v.id);said.add(all);return v;}
// walk() gives back how many words somebody reads from here to the end of the chapter: [fewest, most, most without a wrong word]. Every label counts, and the answer that is picked.
// A choice that hurts is one more line to read, so its label and its answer only count for the first two numbers. Neither does the one line about how he looks at you today.
const wrong=c=>(c.bond||0)<=-6,sore=new Set(chapters.flatMap(d=>d.scenes.flatMap(v=>v.choices.filter(wrong).flatMap(c=>c.keep||[]))));
const words=t=>String(t||'').split(/\s+/).filter(Boolean).length,length={};
const matter=chapters.map(d=>{const t=JSON.stringify(d.scenes),m=new Set();for(const [k,rows] of Object.entries(B.rules.lines))if(t.includes('{'+k+'}'))for(const [cond] of rows)terms(cond).forEach(x=>m.add(x));
 for(const v of d.scenes)for(const x of [v.needs,v.entry,...v.choices.map(c=>c.if)])terms(x).forEach(y=>m.add(y));for(const y of [...m])terms(B.rules.combine[y]).forEach(x=>m.add(x));return m;});
let memo;function walk(s,d,depth=0){assert(depth<=d.scenes.length);
 const at=s.quests.active[d.id].sceneId,mark=at+'|'+Object.keys(s.quests.stories?.[key]||{}).filter(k=>matter[d.step-1].has(k)).sort();if(memo.has(mark))return memo.get(mark);
 const v=view(use(s),d),here=words(v.prompt)+v.choices.reduce((n,c)=>n+words(c.label),0),extra=v.choices.filter(wrong).reduce((n,c)=>n+words(c.label),0)+(s.quests.active[d.id].branchLog?.length?0:words(s.quests.active[d.id].opening));let least=Infinity,most=0,kind=0;
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   if(c.check&&!win)assert(c.failText,'a failed check says so: '+d.id+' '+v.id+' '+c.id);
   const next=win?c.nextScene:c.lossScene||c.failScene||c.nextScene;
   let rest=[0,0,0];if(next){assert.equal(n.quests.active[d.id].sceneId,next);rest=walk(n,d,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');assert(!api.accept(d.id,n).ok,'once');assert(n.npc[lead].met);paths++;}
   const read=here+words(c.battle?(win?c.battle.win:c.battle.loss):win?c.passText:c.failText);least=Math.min(least,read+rest[0]);most=Math.max(most,read+rest[1]);if(!wrong(c))kind=Math.max(kind,read-extra+rest[2]);}}
 memo.set(mark,[least,most,kind]);return [least,most,kind];}
const last=chapters[9];
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 // grown-up, a child, a stranger who opens the book here, an old friend, the last possible year, with nobody else left
 const earlier=[...matter[d.step-1]].filter(k=>kept.get(k)<d.step);
 for(const mode of ['home','child','stranger','close','late','alone','raikage','everything','grudges',...earlier]){
  const s=setup(d.step,{age:mode==='child'?9:mode==='close'?28:25,fresh:mode==='stranger'||mode==='child',year:mode==='late'?d.yearMax:undefined});
  if(mode==='child'){s.rank=ctx.DOORS.row('killer_b',d.step)?.rank?'genin':'student';s.level=3;}
  if(mode==='raikage')s.rank='kage';
  if(mode==='close'){s.npc[lead]={met:true,rel:80,bf:{trust:60},mt:{how:'x',y:40}};s.trauma=60;if(d.step>6)(s.quests.stories??={})[key]={theand:true};}
  if(mode==='alone'){const need=terms(B.rules.with[d.step]).map(k=>k.replace(/Leads$/,''));for(const [k,id] of Object.entries(B.rules.cast))if(!need.includes(k))wl.recordDeath(id,{cause:'test',killer:'world',state:s});}
  if((mode==='stranger'||mode==='child')&&d.step>1)for(let i=1;i<d.step;i++)if(chapters[i-1].yearMax>=d.yearMin)s.quests.resolved[key+'-'+i]={status:'completed',year:d.yearMin-1};
  if(mode==='everything'||mode==='grudges'||earlier.includes(mode))(s.quests.stories??={})[key]=Object.fromEntries((mode==='everything'||mode==='grudges'?[...kept].filter(([x,n])=>n<d.step&&(mode==='grudges'||!sore.has(x))).map(([x])=>x):[mode]).map(x=>[x,true]));
  const g=api.accept(d.id,s);
  if(mode==='raikage'&&d.step===1){assert(!g.ok,d.id+' cannot be told to a Raikage');continue;}
  assert(g.ok,d.id+' '+mode+' '+g.reason);memo=new Map();const [least,most,kind]=walk(s,d),L=length[d.step]??=[least,most,0];L[0]=Math.min(L[0],least);L[1]=Math.max(L[1],most);if(mode!=='grudges')L[2]=Math.max(L[2],kind);}
 // every memory at once, and each of them alone: nothing breaks and nothing is left in curly brackets
 for(const k of [...kept.keys(),'*'])if(k==='*'||kept.get(k)<d.step){const s=setup(d.step);(s.quests.stories??={})[key]=k==='*'?Object.fromEntries([...kept].filter(([,n])=>n<d.step).map(([x])=>[x,true])):{[k]:true};if(!api.accept(d.id,s).ok)assert.fail(d.id+' '+k);for(const v of d.scenes){s.quests.active[d.id].sceneId=v.id;view(s,d);}}
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. An open book: a late life steps in where it can, and pages that need somebody who is gone are skipped.
{const s=setup(9,{year:70,age:8,fresh:true});s.rank='student';assert(api.accept(chapters[8].id,s).ok,'born in 62, first meeting on the harbour wall');}
{const s=setup(5);wl.recordDeath('char_minato_namikaze',{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[4].id,s).ok);s.age+=2;assert(api.accept(chapters[5].id,s).ok,'the four seconds never happened, the stairs did');}
{const s=setup(4);s.jin={k:'gyuki'};assert(!api.accept(chapters[3].id,s).ok,'the beast lives in the player');}
{const s=setup(6,{year:60});ev("S.saved=S.saved||{}");s.saved.char_third_raikage=59;s.killed={};if(ev("canonAlive('char_third_raikage')"))assert(!api.accept(chapters[5].id,s).ok);}
// 4. His hand: only a free grown-up near his age, and he may say no.
const asks=(age,f)=>{const s=setup(8,{age,year:66});(s.quests.stories??={})[key]={theand:true};f&&f(s);assert(api.accept(chapters[7].id,s).ok);s.quests.active[chapters[7].id].sceneId='promise';return view(s,chapters[7]).choices.flatMap(c=>c.keep||[]).filter(k=>k==='love'||k==='keptfriends').join();};
for(const a of [9,13,16,17,40])assert.equal(asks(a),'','age '+a);for(const a of [18,23,30])assert.equal(asks(a),'love','age '+a);
assert.equal(asks(23,s=>{s.npc[lead]={met:true,rel:10,bf:{trust:2},mt:{how:'x',y:60}};}),'keptfriends');
assert.equal(asks(23,s=>{s.quests.stories[key]={};}),'keptfriends','one nice day is not enough');
assert.equal(asks(23,s=>s.partner={charId:lead,alive:true}),'','they are married already');
assert.equal(asks(23,s=>s.partner={charId:'other',alive:true}),'');assert.equal(asks(23,s=>s.team={sensei:{id:lead},mates:[]}),'');
for(const d of chapters)if(d.step!==8)assert(!d.scenes.some(v=>v.choices.some(c=>/date/.test(c.if||''))));
// 5. Absent people are neither quoted nor named as present.
for(const [id,step,word] of [['char_dodai',6,/Dodai/],['char_yugito_nii',7,/Yugito’s there|“No,” says Yugito/],['char_mabui',8,/That’s Mabui/]]){for(const gone of [false,true]){const s=setup(step);if(gone)wl.recordDeath(id,{cause:'test',killer:'world',state:s});assert(api.accept(chapters[step-1].id,s).ok);said.clear();memo=new Map();walk(s,chapters[step-1]);assert.equal([...said].some(t=>word.test(t)),!gone,id+' '+gone);}}
{const s=setup(5);assert(api.accept(chapters[4].id,s).ok);assert(/It’s the war/.test(view(s,chapters[4]).prompt));s.wars={ww3:{out:'prevented'}};assert(/no war on/.test(view(s,chapters[4]).prompt));}
for(const [y,w] of [[62,/SEVEN YEARS/],[66,/ELEVEN YEARS/]]){const s=setup(7,{year:y});assert(api.accept(chapters[6].id,s).ok);s.quests.active[chapters[6].id].sceneId='three';assert(view(s,chapters[6]).choices.some(c=>w.test(c.passText)));}
// 5b. A Raikage gets chapters 6 and 8 as well, and nobody offers them their own hat.
for(const [step,yes,no] of [[6,/You’ve got the hat/,/village needs a Raikage/],[8,/You’re Raikage[^]*going to steal you/,/My brother’s ill/]]){for(const kage of [true,false]){const s=setup(step);if(kage)s.rank='kage';const g=api.accept(chapters[step-1].id,s);assert(g.ok,step+' '+g.reason);said.clear();memo=new Map();walk(s,chapters[step-1]);const t=[...said].join(' ');assert.equal(yes.test(t),kage);assert.equal(no.test(t),!kage);}}
// 6. The last chapter is the event of year 73. Elsewhere there is a clear reason, and dead is dead.
{const s=setup(10);const g=api.accept(last.id,s);assert(!g.ok);assert.match(g.reason,/event of year 73/);}
{const s=setup(3);wl.recordDeath(lead,{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_kiri';const g=api.accept(chapters[0].id,s);assert(!g.ok);assert.match(g.reason,/takes place in Kumo/);}
// 7. Long enough for five to ten minutes, whichever way you go.
console.log('Words read in one playthrough:',JSON.stringify(length));
for(const [n,[least,most,kind]] of Object.entries(length)){assert(least>=900&&kind<=1250,'chapter '+n+': '+least+' to '+kind+' words');assert(most<=1350,'chapter '+n+' with a wrong word: '+most+' words');}
console.log('Killer B passed:',chapters.length,'chapters,',buttons.size,'choices,',kept.size,'memories,',paths,'ways through');
