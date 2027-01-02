// Shisui's book: every scene, every choice, the family scenes, the first eyes, and nobody absent speaks.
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
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API,wl=ctx.WLEDGER;

const key='canon-shisui_uchiha',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,ITA='char_itachi_uchiha',chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const base=life('clan_nara',63,12,60);
Object.assign(base,{team:null,rank:'jonin',village:'village_konoha',family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}}});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
function setup(i,year=chapters[i-1].yearMin){const s=use(JSON.parse(clean));s.age=year-s.by;if(i>1){s.npc[lead]={met:true,rel:60,bf:{trust:32}};s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};}return s;}
const kin=(s,years)=>{s.clan='clan_uchiha';s.family=[{name:'Shisui Uchiha',role:'Brother',charId:lead,sex:'m',alive:true,age:s.age+years,rel:70}];return s;}; // years > 0: he is the elder
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 0. The old arc is gone for good.
assert(!fs.existsSync('quests/arcs-shisui.json')&&!api.PACK_URLS.arcs_shisui&&!api.allQuests().some(d=>/^ARC-SHS/.test(d.id)));
// 1. Every memory a line refers to can already exist when it is spoken; every condition names something real.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>[].concat(...(c.keep||[]).map(k=>k.split(' ')),c.miss||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader',...Object.keys(B.rules.cast),...Object.keys(B.rules.cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions)]);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label).includes('{'+k+'}'))))+1;
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');
 for(const [cond] of rows)for(const t of cond.split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,k+': '+t);}
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
for(const d of chapters)for(const v of d.scenes)for(const c of v.choices)for(const t of [c.if,v.needs,v.entry].filter(Boolean).join('|').split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=d.step,d.id+': '+t);
// 2. Walk every choice of every chapter, won and lost.
const buttons=new Set(),shapes=new Set(),said=new Set();let paths=0;
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||''])].join(' ');assert(!/[{}]|undefined/.test(all),d.id+' '+v.id+' '+all.match(/.{20}([{}]|undefined).{20}/));said.add(all);return v;}
// two ways to the same scene are the same way, unless a memory that some line or choice asks about differs
const asked=new Set([...Object.values(B.rules.lines).flat().map(r=>r[0]),...chapters.flatMap(d=>d.scenes.flatMap(v=>[v.needs,v.entry,...v.choices.map(c=>c.if)]))].filter(Boolean).join('|').split(/[|&]/).map(x=>x.replace('!','')));
const trace=(s,v)=>v.id+' '+Object.keys(s.quests.stories?.[key]||{}).filter(k=>asked.has(k)).sort();
function walk(s,d,depth=0,seen=new Set()){assert(depth<=d.scenes.length);const v=view(use(s),d);
 if(seen.has(trace(s,v)))return;seen.add(trace(s,v));
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   const next=win?c.nextScene:c.lossScene||c.failScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,depth+1,seen);}else{assert(r.completed,d.id+' '+v.id+' ends');assert(!api.accept(d.id,n).ok,'once');paths++;}}}}
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 for(const mode of ['home','hokage','close','uchiha','late','alone','little','big']){const s=setup(d.step,mode==='late'?68:undefined);
  if(mode==='hokage')s.rank='kage';
  if(mode==='uchiha')s.clan='clan_uchiha';
  if(mode==='little')kin(s,3);if(mode==='big')kin(s,-3);
  if(mode==='close'){s.age=d.yearMin-52;s.by=52;s.npc[lead]={met:true,rel:80,bf:{trust:60}};if(d.step>7)s.quests.stories={[key]:{kiss:true}};}
  if(mode==='alone')for(const id of Object.values(B.rules.cast))wl.recordDeath(id,{cause:'test',killer:'world',state:s});
  const g=api.accept(d.id,s);assert(g.ok,d.id+' '+mode+' '+g.reason);walk(s,d);}
 for(const v of d.scenes)for(const c of v.choices)assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
// 3. His brother or sister is spoken to as family, in every chapter; a stranger never is.
const told=(step,years)=>{const s=setup(step);if(years)kin(s,years);else s.clan='clan_uchiha';const d=chapters[step-1],g=api.accept(d.id,s);assert(g.ok,g.reason);said.clear();walk(s,d);return [...said].join('\n');};
let ages=0;for(let step=1;step<=9;step++){const [none,young,old]=[0,3,-3].map(y=>told(step,y));
 assert.notEqual(none,young,'step '+step);assert.notEqual(none,old,'step '+step);if(young!==old)ages++;
 assert(!/your (little |older )?brother|(at home|used to).{0,40}your brother/i.test(none.replace(/brother(’|')?s? receipt/g,'')),'a stranger is no sibling, step '+step+': '+none.match(/.{60}your (little |older )?brother.{30}/i));
 assert(!/when you were (small|four|five|as small)|You were small then/i.test(old),'older, step '+step);assert(!/You taught him to|You’re the older one/.test(young),'younger, step '+step);}
assert(ages>=5);
for(const step of [1,2,5,7,9]){const s=kin(setup(step),3);assert(api.accept(chapters[step-1].id,s).ok);assert(/^home_/.test(view(s,chapters[step-1]).id),'a scene of its own at home, step '+step);}
// 4. A kiss only between teenagers of about the same age who like each other, never in the family.
const asks=(age,f)=>{const s=setup(7);s.by=66-age;s.age=age;f&&f(s);const g=api.accept(chapters[6].id,s);if(age<12){assert(!g.ok);return false;}assert(g.ok);s.quests.active[chapters[6].id].sceneId='look';return view(s,chapters[6]).choices.some(c=>/kiss/.test((c.keep||[]).join()));};
for(const a of [9,11,17,18,25,40])assert.equal(asks(a),false,'age '+a);for(const a of [13,14,16])assert.equal(asks(a),true,'age '+a);
assert.equal(asks(14,s=>s.partner={charId:'other',alive:true}),false);assert.equal(asks(14,s=>kin(s,1)),false);assert.equal(asks(14,s=>s.team={sensei:{id:lead},mates:[]}),false);
// 5. The eyes that open in the snowed-in inn: only for an Uchiha who has none yet.
{const strike=f=>{const s=setup(4);f(s);assert(api.accept(chapters[3].id,s).ok);s.quests.active[chapters[3].id].sceneId='pinned';const c=view(s,chapters[3]).choices.find(x=>x.triggersAwakening);const r=api.choose(chapters[3].id,c.id,s);return [r,s];};
 let [r,s]=strike(s=>{s.clan='clan_uchiha';s.kg={};});assert.equal(r.awakening.mode,'awakened_1tomoe');assert.equal(s.kg.kg_sharingan.stage,1);assert(r.narrative.includes('thousands of small animals crawling behind your eyes'));
 [r,s]=strike(s=>{s.clan='clan_uchiha';s.kg={kg_sharingan:{stage:3,mastery:50}};});assert.equal(r.awakening.mode,'already_owned_bonus');assert(!/small animals/.test(r.narrative));
 [r,s]=strike(s=>{s.kg={};s.destiny={};});assert.equal(r.awakening.mode,'non_clan');assert(!s.kg.kg_sharingan&&!/small animals|Sharingan/.test(r.narrative+r.awakening.name+r.awakening.prose));}
// 6. Absent people are neither quoted nor counted.
for(const [step,re] of [[3,/Itachi/],[5,/Itachi/],[8,/Itachi/]]){const s=setup(step);wl.recordDeath(ITA,{cause:'test',killer:'world',state:s});assert(api.accept(chapters[step-1].id,s).ok);said.clear();walk(s,chapters[step-1]);assert(![...said].some(t=>re.test(t)),'step '+step);}
{const s=setup(3);wl.recordDeath(lead,{cause:'test',killer:'world',state:s});assert(!api.accept(chapters[2].id,s).ok);}
{const s=setup(1);s.village='village_kiri';assert(!api.accept(chapters[0].id,s).ok);}
// 7. The last chapter is the event of year 69: it cannot be opened by hand.
{const s=setup(10);const g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of year 69/);}
console.log('Shisui passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through, family scenes for both kinds of siblings');
