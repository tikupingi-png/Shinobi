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

// Itachi's book: every way through chapters 1 to 9 for every kind of life; the tenth is the night itself.

const key='canon-kitsuchi',book=JSON.parse(fs.readFileSync(api.PACK_URLS[key]));api.registerPack(key,book);
const B=book.book[0],lead=B.actorId,wl=ctx.WLEDGER,chapters=B.chapters.map((_,i)=>api.getQuest(key+'-'+(i+1)));
const ON='char_onoki_tsuchikage',KU='char_kurotsuchi',DE='char_deidara',AK='char_akatsuchi',HOME='village_iwa';
const base=life('clan_nara',53,14,60);
Object.assign(base,{team:null,rank:'jonin',village:HOME,family:[],early:{},npc:{},partner:null,villageStanding:75,killed:{},saved:{},passed:{},crisis:{past:{}},anbu:null,posts:[]});
api.ensure(base);wl.ensure(base);const clean=JSON.stringify(base);
const copy=o=>JSON.parse(JSON.stringify(o));function use(s){ctx.input=s;ev('S=window.input');return s;}
const door=(i,o)=>{const r=ctx.DOORS.row(key.replace('canon-',''),i),age=Math.max(o.age||20,r?.age||0);return {...o,age,rank:o.rank&&r?.rank===2&&['child','student'].includes(o.rank)?'genin':o.rank};}; // a small life comes as early as doors.js lets it in
function setup(i,o={}){o=door(i,o);const s=use(JSON.parse(clean)),y=o.year||chapters[i-1].yearMin;s.by=y-(o.age||20);s.age=o.age||20;if(o.rank)s.rank=o.rank;
 if(!o.stranger){s.npc[lead]={met:true,rel:o.rel??60,mt:{how:'x',y:53},bf:{trust:32}};if(i>1)s.quests.resolved[key+'-'+(i-1)]={status:'completed',year:chapters[i-2].yearMin};}return s;}
const mem=(s,...k)=>{const m=((s.quests.stories??={})[key]??={});k.forEach(x=>m[x]=true);return s;};
const kill=(...ids)=>s=>ids.forEach(id=>wl.recordDeath(id,{cause:'test',killer:'world',state:s}));
ev('nextModal=function(){window.spec=modalQ.shift().combatSpec};save=function(){}');
// 1. The dates come from the calendar: nobody is in a chapter before being born, and the seven years between war and night are filled.
const T0=ev('TL');chapters.forEach((d,i)=>{assert(d.yearMin<=d.yearMax);if(i){assert(d.yearMin>=chapters[i-1].yearMin&&d.yearMax>=chapters[i-1].yearMax);}
 for(const who of (B.rules.with[i+1]||'').split('&').map(k=>B.rules.cast[k]).filter(Boolean))assert(T0[who][0]<=d.yearMin&&T0[who][1]>=d.yearMax,d.id+' '+who);});
assert.equal(T0[KU][0],61);assert(chapters[1].yearMax<=61,'the hill is in the war');
// 2. Every memory a line or a choice asks for can already exist by then; every condition names something real; so does everything the night asks for.
const kept=new Map();chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>(c.keep||[]).forEach(k=>kept.set(k,Math.min(kept.get(k)??99,i+1))))));
const built=new Set(['','met','home','visitor','friend','enemy','junior','student','squadmate','classmate','relative','authority','rival','fallen','present','date','reciprocal','leader',...Object.keys(B.rules.seats),...Object.keys(B.rules.cast),...Object.keys(B.rules.cast).map(k=>k+'Gone'),...Object.keys(B.rules.conditions),...Object.keys(B.rules.combine)]);
const usedIn=k=>chapters.findIndex(d=>d.scenes.some(v=>v.prompt.includes('{'+k+'}')||v.choices.some(c=>(c.passText+c.label+(c.failText||'')).includes('{'+k+'}'))))+1;
const real=(expr,at,where)=>{for(const t of (expr||'').split(/[|&]/).map(x=>x.replace('!','')))assert(built.has(t)||kept.get(t)<=at,where+': '+t);};
for(const [k,rows] of Object.entries(B.rules.lines)){const at=usedIn(k);assert(at,k+' is used');assert.equal(rows.at(-1)[0],'',k+' has a last word');for(const [cond] of rows)real(cond,at,k);}
chapters.forEach((d,i)=>d.scenes.forEach(v=>v.choices.forEach(c=>real(c.if,i+1,v.id))));for(const x of Object.values(B.rules.with))real(x,0,'with');
for(const k of kept.keys())assert(!built.has(k),'a memory may not overwrite a role: '+k);
{const night=fs.readFileSync('src/crisis-clay.js','utf8'),asked=new Set([...night.matchAll(/\b[MB]\('(\w+)'\)/g)].map(m=>m[1]));for(const k of asked)assert(kept.has(k),'the night remembers something that can happen: '+k);assert(asked.size>=20);}
// 3. Walk every choice of every chapter, won and lost, in very different lives.
const asks4=[...kept.keys()].filter(k=>chapters.some(d=>d.scenes.some(v=>v.choices.some(c=>c.if===k&&d.scenes.some(x=>x.choices.some(z=>z.keep?.includes(k)))))));// replies that hang on something said a page earlier
const buttons=new Set(),shapes=new Set(),said=new Set(),done=new Set();let paths=0;
function view(s,d){const v=api.liveScene(d,s.quests.active[d.id],s);assert(v&&!v.reason&&v.choices.length,d.id+' '+v?.id+' '+v?.reason);
 const all=[v.prompt,...v.choices.flatMap(c=>[c.label,c.passText,c.failText||'',c.battle?.win||'',c.battle?.loss||''])].join(' ');assert(!/[{}]|undefined/.test(all),d.id+' '+v.id);said.add(all);return v;}
function walk(s,d,tag,depth=0){assert(depth<=d.scenes.length);const v=view(use(s),d);
 const seen=tag+v.id+asks4.filter(k=>s.quests.stories?.[key]?.[k]);if(depth&&done.has(seen))return;done.add(seen);
 for(const c of v.choices){buttons.add(d.id+'/'+v.id+'/'+c.id);
  for(const win of c.battle||c.check?[true,false]:[true]){const n=use(copy(s));if(c.check)n.stats[c.check.stat]=c.check.dc-(win?0:1);
   const r=api.choose(d.id,c.id,n);assert(r.ok,d.id+' '+v.id+' '+c.id+' '+r.reason);
   if(c.battle){assert(r.battle);assert(!ctx.spec.lethal);ctx.spec.onEnd(win?'win':'loss',{});use(n);}
   if(!c.battle)for(const k of (win?c.keep:c.miss)||[])assert(n.ledger.flags['story.'+key+'.'+k]);
   const next=win?c.nextScene:c.lossScene||c.failScene||c.nextScene;
   if(next){assert.equal(n.quests.active[d.id].sceneId,next);walk(n,d,tag,depth+1);}else{assert(r.completed,d.id+' '+v.id+' ends');assert(!api.accept(d.id,n).ok,'once');paths++;}}}}
const lives={friend:{},stranger:{o:{stranger:1}},tsuchikage:{o:{age:40,rank:'kage'}},child:{o:{age:7,rank:'student'}},childStranger:{o:{age:6,rank:'student',stranger:1}},
 relative:{f:s=>{s.family=[{charId:lead,name:'Kitsuchi',role:'Uncle',rel:70,alive:true,age:20}];}},classmate:{f:s=>{s.npc[lead]={met:true,rel:20,classmateYear:45};}},
 spouse:{o:{age:30},f:s=>{s.partner={charId:lead,name:'Kitsuchi',alive:true,rel:80};}},late:{o:{late:1}},
 remembers:{f:s=>mem(s,...[...kept.keys()].filter(k=>kept.get(k)<s.quests.step))},alone:{f:s=>wl.setStatus(AK,'missing',{until:99},s)}};
const skips={tsuchikage:[2],spouse:[3]}; // the hat, or his heart, is somewhere else in these lives: that page never comes to pass
for(const d of chapters.slice(0,9)){
 const shape=JSON.stringify(d.scenes.map(v=>v.choices.map(c=>[c.nextScene,c.lossScene,c.failScene].map(id=>d.scenes.findIndex(t=>t.id===id)))));assert(!shapes.has(shape),d.id+' has a shape of its own');shapes.add(shape);
 for(const [name,L] of Object.entries(lives)){const s=setup(d.step,{...L.o,year:L.o?.late?d.yearMax:undefined});s.quests.step=d.step;if(L.f)L.f(s);
  if(skips[name]?.includes(d.step)){const r=api.accept(d.id,s);assert(!r.ok&&/another history/.test(r.reason),d.id+' '+name+' '+r.reason);
   const next=chapters[d.step];s.age+=next.yearMin-(s.by+s.age);assert(api.eligibility(next,s).ok||/another history/.test(api.eligibility(next,s).reason),'the book goes on: '+api.eligibility(next,s).reason);continue;}
  const g=(L.o?.stranger&&d.step>1&&(s.quests.resolved[key+'-'+(d.step-1)]={status:'completed',year:53}),api.accept(d.id,s));
  assert(g.ok,d.id+' '+name+' '+g.reason);walk(s,d,d.id+name);}
 for(const v of d.scenes)for(const c of v.choices)if(c.if!=='date')assert(buttons.has(d.id+'/'+v.id+'/'+c.id),d.id+' '+v.id+'/'+c.id+' can be reached');}
const talk=(step,f,o={})=>{const s=setup(step,o);f&&f(s);assert(api.accept(chapters[step-1].id,s).ok,'talk '+step);said.clear();done.clear();walk(s,chapters[step-1],'t'+step);return [...said].join(' ');};
// 4. Only a free grown-up of about his age may tell him that they love him, and he says no kindly.
const asks=(age,f)=>{const s=setup(3,{age});f&&f(s);assert(api.accept(chapters[2].id,s).ok);s.quests.active[chapters[2].id].sceneId='sunset';return view(s,chapters[2]).choices.some(c=>c.keep?.includes('confessed'));};
for(const a of [8,13,16,17,40])assert.equal(asks(a),false,'age '+a);for(const a of [18,22,30])assert.equal(asks(a),true,'age '+a);
assert.equal(asks(22,s=>s.partner={charId:'other',alive:true}),false);assert.equal(asks(22,s=>s.family=[{charId:lead,role:'Brother',rel:60,alive:true}]),false);assert(/keep it carefully/.test(talk(3,null,{age:22})));
// 5. A stranger is met as a stranger, in every chapter; nobody pretends to know him.
for(const [step,w] of [[1,/never seen him before/],[3,/never spoken to him/],[5,/I don’t know you/],[6,/I don’t know you/],[7,/although you don’t know each other/],[9,/wouldn’t happen to be going/]]){const s=setup(step,{stranger:1});s.quests.resolved[key+'-'+(step-1)]={status:'completed',year:53};assert(api.accept(chapters[step-1].id,s).ok);assert.match(view(s,chapters[step-1]).prompt,w);}
// A Tsuchikage has lent her own chair in chapter six, and waits outside in chapter seven while they talk about her successor.
{const o={age:40,rank:'kage'},six=talk(6,null,o),seven=talk(7,null,o);assert(/You’d bet her/.test(six)&&/to you, “is it Dad’s turn/.test(six)&&!/The old man had bet her|wants his hat/.test(six));
 assert(/if something happens to you/.test(seven)&&/You’ve got the hat/.test(seven)&&!/happens to the old man/.test(seven));
 const s=setup(7,o);s.village='village_kiri';assert(!api.accept(chapters[6].id,s).ok);}
// Every chapter is long enough: count the words of every way through, with the plainest version of each line.
for(const [k,list] of Object.entries(B.authored)){if(+k===10)continue;const m=Object.fromEntries(list.map(v=>[v.id,v])),n=t=>t.replace(/\{(\w+)\}/g,(x,y)=>B.rules.lines[y]?.at(-1)[1]||'').split(/\s+/).length;
 const least=id=>Math.min(...m[id].choices.map(c=>n(m[id].prompt)+m[id].choices.reduce((a,x)=>a+n(x.label),0)+n(c.passText)+(c.nextScene?least(c.nextScene):0)));const w=least(list[0].id);assert(w>=900&&w<=1300,'chapter '+k+': '+w+' words');}
// 6. Whoever is born too late still gets the rest of the book, but nobody skips a page that is still open.
{const s=setup(8,{age:7,rank:'student',stranger:1,year:69});for(const i of [1,2,3,4,5,6])assert(!api.accept(chapters[i-1].id,s).ok);assert(!api.accept(chapters[7].id,s).ok,'chapter seven is still open in 69');assert(api.accept(chapters[6].id,s).ok);}
{const s=setup(8,{age:7,rank:'student',stranger:1,year:70});assert(api.accept(chapters[7].id,s).ok);assert.match(view(s,chapters[7]).prompt,/eleven/);}
// 7. Whoever isn't there isn't on stage.
for(const [step,who] of [[1,ON],[2,ON],[4,KU],[4,ON],[5,ON],[6,DE],[6,KU],[7,ON],[7,KU],[8,DE],[9,ON]]){const s=setup(step);kill(who)(s);const r=api.accept(chapters[step-1].id,s);assert(!r.ok,step+' '+who);assert.match(r.reason,/isn’t here/);}
assert(!/Akatsuchi/.test(talk(6,kill(AK))));assert(/Akatsuchi/.test(talk(6)));
{const s=setup(2);s.wars={ww3:{out:'prevented'}};assert(!api.accept(chapters[1].id,s).ok,'without the war nobody blows up the tunnel');}
{const s=setup(3);kill(lead)(s);assert(!api.accept(chapters[2].id,s).ok);}
// 8. The secret of the hill stays a secret until the old man tells it. Before that there are only a sheep, wet grass and a page nobody can explain.
said.clear();done.clear();for(const d of chapters.slice(0,8)){const s=setup(d.step);assert(api.accept(d.id,s).ok);walk(s,d,'s'+d.id);}
assert(![...said].some(t=>/turned left|lying on top|It was YOU\b/i.test(t)));assert([...said].some(t=>/A sheep doesn’t mutter/.test(t)));assert(/turned left/.test(talk(9)));
assert(/You’ve been underneath it/.test(talk(9,s=>mem(s,'sheep'))));assert(!/You’ve been underneath it/.test(talk(9)));
// 9. It is a story of Iwa. Others are told so, and meet him elsewhere: see smoke-crisis-clay.js.
for(const v of ['village_kiri','village_konoha']){const s=setup(1);s.village=v;const r=api.accept(chapters[0].id,s);assert(!r.ok);assert.match(r.reason,/takes place in Iwa/);}
// 10. The tenth chapter is the event of year 72: it cannot be opened by hand, and it closes the book, even one with missing pages.
{const s=setup(10);const g=api.accept(chapters[9].id,s);assert(!g.ok);assert.match(g.reason,/event of year 72/);
 for(const [r,want] of [[{},false],[{[key+'-7']:{status:'completed',year:69}},true]]){const n=use(copy(s));n.quests.resolved=r;n.crisis={past:{clay:{y:72,end:'letgo',title:'Open hands',text:['It is over.']}}};api.ensure(n);assert.equal(!!n.quests.resolved[key+'-10'],want);}}
console.log('Kitsuchi passed:',chapters.length,'chapters,',buttons.size,'choices,',paths,'ways through');
