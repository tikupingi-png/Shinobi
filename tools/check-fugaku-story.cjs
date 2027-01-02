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

// Fugaku's book: every way through chapters 1 to 9 for every kind of life; the tenth is the night itself.
const key='canon-fugaku_uchiha',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const IT='char_itachi_uchiha',MI='char_mikoto_uchiha',SH='char_shisui_uchiha',SA='char_sasuke_uchiha',DA='char_danzo_shimura',HI='char_hiruzen_sarutobi';
const base=life('clan_nara',69,20,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}},anbu:null});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
const door=(i,o)=>{const r=ctx.DOORS.row(key.replace('canon-',''),i),age=Math.max(o.age||20,r?.age||0);return {...o,age,rank:o.rank&&r?.rank===2&&['child','student'].includes(o.rank)?'genin':o.rank};}; // a small life comes as early as doors.js lets it in
function setup(i,o={}){o=door(i,o);const s=use(JSON.parse(clean)),y=o.year||chapters[i-1].yearMin;s.by=y-(o.age||20);s.age=o.age||20;if(o.rank)s.rank=o.rank;
 if(y>=62)s.crisis.past.kyuubi={y:62,end:'fourth',title:'t',text:['x']};
 if(i>1&&!o.stranger){s.npc[lead]={met:true,rel:o.rel??60,mt:{how:'x',y:44},bf:{trust:32}};s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};}return s;}
const mem=(s,...k)=>{const m=((s.quests.stories??={})[key]??={});k.forEach(x=>m[x]=true);return s;};
const peace=s=>{s.arc=s.arc||{};(s.arc.f??={}).uchihaSafe=1;(s.arc.prev??={})[70]=1;};
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. Every memory a line or a choice asks for can already exist by then; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader','fox.foiled',...Object.keys(B.rules.cast),...Object.keys(B.rules.cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine)]);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label+(c.failText||'')).includes('{'+k+'}'))))+1;
const real=(expr,at,where)=>{for(const t of (expr||'').split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,where+': '+t);};
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');for(const [cond] of rows)real(cond,at,k);}
chapters.forEach((d,i)=>{real(B.rules.with[i+1],0,d.id);d.scenes.forEach(v=>{real(v.needs,i+1,v.id);real(v.entry,i+1,v.id);v.choices.forEach(c=>real(c.if,i+1,v.id));});});
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
{const night=fs.readFileSync('src/crisis-massacre.js','utf8'),asked=new Set([...night.matchAll(/his\('(\w+)'\)/g)].map(m=>m[1]));
 for(const k of asked)assert(kept.has(k),'the night remembers something that can happen: '+k);assert(asked.size>=10,[...asked].join());}
// 2. Walk every choice of every chapter, won and lost, in very different lives.
const buttons=new Set(),shapes=new Set(),said=new Set(),done=new Set();let paths=0;
const gates=[...new Set(chapters.flatMap(d=>d.scenes.flatMap(v=>v.choices.flatMap(c=>(c.if||'').split(/[|&!]/).filter(k=>kept.has(k))))))];
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||'',c.battle?.win||'',c.battle?.loss||''])].join(' ');assert(!/[{}]|undefined/.test(all),d.id+' '+v.id);said.add(all);return v;}
function walk(s,d,tag,depth=0){assert(depth<=d.scenes.length);const v=view(use(s),d);
 const seen=tag+v.id+Object.keys(s.quests.stories?.[key]||{}).filter(k=>gates.includes(k)).join();if(depth&&done.has(seen))return;done.add(seen);
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   for(const k of (win?c.keep:c.miss)||[])assert(n.ledger.flags['story.'+key+'.'+k]);
   const next=win?c.nextScene:c.lossScene||c.failScene||c.nextScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,tag,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');assert(!api.accept(d.id,n).ok,'once');paths++;}}}}
const child=[{charId:lead,name:'Fugaku',role:'Father',rel:60,alive:true,age:33},{charId:SA,name:'Sasuke',role:'Younger brother',rel:60,alive:true,age:6}];
const lives={
 friend:{},stranger:{o:{stranger:1}},hokage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},childStranger:{o:{age:6,rank:'student',stranger:1}},
 uchiha:{f:s=>{s.clan='clan_uchiha';}},hisChild:{o:{age:8,rank:'student'},f:s=>{s.clan='clan_uchiha';s.family=copy(child);}},brother:{f:s=>{s.clan='clan_uchiha';s.family=[{charId:lead,name:'Fugaku',role:'Older brother',rel:60,alive:true,age:30}];}},
 classmate:{f:s=>{s.npc[lead]={met:true,rel:20,classmateYear:44};}},anbu:{f:s=>{s.anbu={rank:1};}},anbuStranger:{o:{stranger:1},f:s=>{s.anbu={rank:1};}},
 remembers:{f:s=>mem(s,...gates)},old:{o:{late:1}},peace:{f:s=>peace(s)},peaceHokage:{o:{age:40,rank:'kage'},f:s=>peace(s)},thanked:{f:s=>{s.ledger.flags['kyuubi.uchiha_cleared']=true;}},
 fourth:{f:s=>{s.ledger.flags['kyuubi.minato_alive']=true;}},
 alone:{f:s=>{for(const id of [SH,DA,HI])wl.recordDeath(id,{cause:'test',killer:'world',state:s});}},
 captive:{f:s=>{for(const id of [SH,DA])wl.setStatus(id,'captive',{until:80},s);}}};
const never=/peace/;
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 for(const [name,L] of Object.entries(lives)){const s=setup(d.step,{...L.o,year:L.o?.late?d.yearMax:undefined});if(L.f)L.f(s);
  if(never.test(name)&&[6,7].includes(d.step)){assert(!api.accept(d.id,s).ok);continue;}
  if(L.o?.stranger&&d.step>1)delete s.quests.resolved[key+'-'+(d.step-1)];
  if(L.o?.stranger&&d.step>1){assert.equal(s.npc[lead],undefined);}
  const g=api.accept(d.id,s);assert(g.ok,d.id+' '+name+' '+g.reason);walk(s,d,d.id+name);
 }
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. Whoever is born later still gets the rest of the book, and is a stranger there first.
{const s=setup(6,{age:6,rank:'student',stranger:1});for(const i of [1,2,3,4,5])assert(!api.accept(chapters[i-1].id,s).ok);
 assert(api.accept(chapters[5].id,s).ok);assert.match(view(s,chapters[5]).prompt,/You were only passing/);}
{const s=setup(8,{age:6,rank:'student',stranger:1});assert(api.accept(chapters[7].id,s).ok);assert.match(view(s,chapters[7]).prompt,/never spoken to him/);}
{const s=setup(3,{age:8,rank:'student'});assert(api.accept(chapters[2].id,s).ok);assert.equal(view(s,chapters[2]).id,'story_lamp','an Academy pupil is not at the front');}
{const s=setup(6);s.anbu={rank:1};assert(api.accept(chapters[5].id,s).ok);assert.equal(view(s,chapters[5]).id,'story_perch','an ANBU sits on the roof');}
// 4. Whoever isn't there isn't on stage; a history that went another way closes only its own pages.
for(const [step,who] of [[2,MI],[4,MI],[4,IT],[5,MI],[5,SA],[6,MI],[7,MI],[8,SA],[8,IT],[9,MI],[9,IT]]){const s=setup(step);wl.recordDeath(who,{cause:'test',killer:'world',state:s});const r=api.accept(chapters[step-1].id,s);assert(!r.ok,step+' '+who);assert.match(r.reason,/isn’t here/);}
{const s=setup(5);s.crisis.past.kyuubi={y:62,end:'foiled',title:'t',text:['x']};assert(!api.accept(chapters[4].id,s).ok,'no fox, no stones');s.by=48;s.quests.resolved={};assert(api.accept(chapters[7].id,s).ok,'and the book goes on');}
{const s=setup(6);s.partner={charId:MI,alive:true};assert(!api.accept(chapters[5].id,s).ok,'whoever is married to Mikoto lives in another history');}
const talk=(step,f,o={})=>{const s=setup(step,o);f(s);assert(api.accept(chapters[step-1].id,s).ok);said.clear();done.clear();walk(s,chapters[step-1],'t'+step);return [...said].join(' ');};
const kill=id=>s=>wl.recordDeath(id,{cause:'test',killer:'world',state:s});
assert(!/Mikoto’s been sitting/.test(talk(3,kill(MI))));assert(!/Danzō/.test(talk(7,kill(DA))));assert(/Danzō/.test(talk(7,()=>{})));
assert(!/Itachi watches/.test(talk(6,kill(IT))));assert(!/Sasuke, who’s two/.test(talk(6,kill(SA))));
assert(!/Shisui/.test(talk(9,()=>{})),'nobody speaks of a death that has not happened');assert(/Since Shisui’s been gone/.test(talk(9,kill(SH))));
assert(!/says Sasuke/.test(talk(9,s=>{peace(s);kill(SA)(s);})));
assert(/IT HAD YOUR EYES/.test(talk(5,s=>{s.ledger.flags['kyuubi.uchiha_cleared']=true;})));assert(/WHERE WERE YOU\?”/.test(talk(5,()=>{})));
// 5. He never says what he means, and he keeps the secrets that belong to the night.
said.clear();done.clear();for(const d of chapters.slice(0,9))for(const n of ['friend','uchiha','hokage','remembers','hisChild']){const s=setup(d.step,lives[n].o);lives[n].f?.(s);assert(api.accept(d.id,s).ok);walk(s,d,'s'+d.id+n);}
{const all=[...said].join(' ');assert(!/massacre|my son reports|nine days/i.test(all));assert(!/“I love you|“I’m proud of you/.test(all));}
// 6. Peace can be made in chapter nine: by friendship, standing, the right charge and an open door. Not otherwise.
const last=chapters[8],at=(scene,f,o)=>{const s=setup(9,o);s.quests.stories={};f&&f(s);assert(api.accept(last.id,s).ok);s.quests.active[last.id].sceneId=scene;return s;};
const warrant=s=>view(s,last).choices.find(c=>c.nextScene==='bed');
assert(warrant(at('plea')));assert(warrant(at('plea',null,{age:40,rank:'kage'})));assert(!warrant(at('plea',s=>s.villageStanding=64)));assert(!warrant(at('plea',s=>s.npc[lead].rel=54)));
assert(!view(at('charge'),last).choices.some(c=>c.keep?.includes('rightcharge')&&!c.check),'whoever never listened has to work it out');
{const s=at('charge');s.stats.intelligence=25;const c=view(s,last).choices.find(x=>x.check);api.choose(last.id,c.id,s);assert.equal(s.quests.active[last.id].sceneId,'lighton','the wrong charge leads home');}
{const s=at('fourth');const c=view(s,last).choices.find(x=>x.keep?.includes('nearlypeace'));assert(api.choose(last.id,c.id,s).completed);assert(!s.quests.flags['world.uchiha_accord'],'behind a locked door there is no peace');}
for(const o of [{},{age:40,rank:'kage'}]){const s=at('dawn',null,o);const r=api.choose(last.id,'c0',s);assert(r.completed);assert(s.quests.flags['world.uchiha_accord']&&s.arc.prev[70]&&s.arc.f.uchihaSafe);
 for(const id of [lead,MI])assert(s.saved[id]!=null,id);
 {const it=JSON.parse(fs.readFileSync(api.PACK_URLS['canon-itachi_uchiha']));api.registerPack('canon-itachi_uchiha',it);const n=use(copy(s));n.quests.resolved['canon-itachi_uchiha-8']={status:'completed',year:69};const q=api.getQuest('canon-itachi_uchiha-9');assert(api.accept(q.id,n).ok);assert.equal(api.liveScene(q,n.quests.active[q.id],n).id,'story_off','Itachi’s book has noticed it');use(s);}
 s.crisis.past={};s.age++;ev('stS();p4ensure(S)');assert(ctx.CRISIS.start('massacre'));assert.equal(ctx.CRISIS.past('massacre').end,'prevented');
 api.ensure(s);assert.equal(s.quests.resolved[key+'-10'].endingId,'prevented','the book closes with an ordinary night');}
{const s=setup(9);peace(s);assert(api.accept(last.id,s).ok);assert.equal(view(s,last).id,'story_noplan','and this book notices a peace made elsewhere');}
// 7. The tenth chapter is the event of year 70: it cannot be opened by hand, and it closes the book, even one with missing pages.
{const s=setup(10);const g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of year 70/);
 for(const [r,want] of [[{},false],[{[key+'-7']:{status:'completed',year:66}},true]]){const n=use(copy(s));n.quests.resolved=r;n.crisis={past:{massacre:{y:70,end:'massacre',title:'The night',text:['It is over.']}}};api.ensure(n);assert.equal(!!n.quests.resolved[key+'-10'],want);}}
{const s=setup(3);wl.recordDeath(lead,{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[2].id,s).ok);}
for(const v of ['village_kiri','village_suna']){const s=setup(1);s.village=v;assert(!api.accept(chapters[0].id,s).ok,v);}
console.log('Fugaku passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through');
