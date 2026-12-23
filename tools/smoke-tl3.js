// tl3: Shinobi World Wars timeline smoke (standalone). Usage: NODE_PATH=... node tools/smoke-tl3.js   (reads ../index.html built from src/)
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts, got '+scripts.length);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed,headless=true){
  const els={},store=Object.assign({},seed||{});
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,store};
}
const makeCtx2=seed=>makeCtx(seed,false); // full boot path: loads the saved life like the browser does
const fail=m=>{throw new Error('tl3: '+m);};
const {ctx,store}=makeCtx();const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,W=ctx.SLWars,P4=ctx.P4;
if(!W||!W.decide)fail('SLWars.decide missing');
const alive=(id,y)=>{const t=G.TL[id];return !!t&&y>=t[0]&&y<=t[1];};
const [w1,w2,w3]=W.list;
// 1. no Warring States anywhere in the built index, no era before the Founding era
// v0.5.117: Tiku asked for the Warring States era back (sengoku.js): one start option at year -19, nothing earlier
if(G.ERA_PICK.filter(e=>e.by<0).length!==1||G.ERA_PICK[0].by!==-30||!/warring/i.test(G.ERA_PICK[0].n))fail('era picker should have exactly one Warring States start at -30');
for(let y=-60;y<0;y++)if(G.eraName(y)!=='Warring States era')fail('year '+y+' label '+G.eraName(y));
G.newLife({name:'X',clan:'clan_senju',village:'village_konoha',by:-45});if(G.curYear()!==-30||G.state().by!==-30)fail('life started before year -30: '+G.curYear());
console.log('tl3 1: one Warring States start at -30, labels, newLife clamp: OK');
// 2. three wars on the year scale, each with its own label; interwar labels between them
if(W.list.length!==3||![w1,w2,w3].every((w,i)=>w.n===['First','Second','Third'][i]+' Shinobi World War'))fail('war list '+JSON.stringify(W.list));
if(!(w1.s>=0&&w1.e<=32&&w1.s<w1.e))fail('WW1 outside Hashirama-Tobirama era '+w1.s+'-'+w1.e);
if(!(w2.s>=33&&w2.e<=48&&w2.s<w2.e))fail('WW2 not in Hiruzen early reign '+w2.s+'-'+w2.e);
if(!(w3.s>=48&&w3.e>=59&&w3.e<=61&&w3.e<w3.s+20))fail('WW3 years '+w3.s+'-'+w3.e);
if(w1.e>=w2.s||w2.e>=w3.s)fail('wars overlap or are out of order');
for(let y=0;y<=62;y++){const w=W.at(y),want=[w1,w2,w3].find(x=>y>=x.s&&y<=x.e);if((w?w.n:0)!==(want?want.n:0))fail('war at '+y);
  const lab=G.eraName(y);if(want){if(lab!==want.n)fail('era label in war year '+y+': '+lab);const wl=G.worldLines(y).join(' | ');if(wl.indexOf(want.n)<0)fail('World this year lacks '+want.n+' in '+y+': '+wl);}
  else if(y<w1.s?lab!=='Founding era':(y<=w3.e?lab!=='Interwar peace':lab!=='Post-war era'))fail('peace label '+y+': '+lab);}
if(!/First Shinobi World War breaks out/.test(G.worldLines(w1.s).join())||!/Third Shinobi World War ends/.test(G.worldLines(w3.e).join()))fail('start/end world lines');
console.log('tl3 2: Founding era, then WW1 '+w1.s+'-'+w1.e+', WW2 '+w2.s+'-'+w2.e+', WW3 '+w3.s+'-'+w3.e+' with their own year-bar + World-this-year labels and Interwar/Post-war labels between: OK');
// 3. who appears: WW1 generic, WW2/WW3 canon fighters only while alive (events, missions, allies/foes, world lines)
const names=D.chars.map(c=>[c.id,c.name]);const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const mentions=t=>names.filter(n=>new RegExp('(^|[^\\p{L}])'+esc(n[1])+'(?![\\p{L}])','u').test(t)).map(n=>n[0]);
const modals=[];W.spy(m=>modals.push(m));
function life(v,rank,by,age){G.newLife({name:'Z',clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:0});const S=G.state();S.by=by;S.age=age;S.rank=rank;S.level=20;W.ensure(S);return S;}
const seenNames={};let foeFights=0;
for(const [w,yrs] of [[w1,[16,17,18,19,20,21]],[w2,[36,38,40,42,43,44]],[w3,[52,54,56,58,59,60,61]]])
  for(const v of ['village_konoha','village_iwa','village_kumo'])for(const y of yrs){
    const S=life(v,'chunin',y-20,20);
    for(let i=0;i<25;i++){modals.length=0;W.event(w,y,W.participants(y,v));
      modals.forEach(m=>{const txt=(m.title||'')+' '+(m.text||'');mentions(txt).forEach(id=>{seenNames[id]=1;if(!alive(id,y))fail('dead/unborn '+id+' named in '+w.n+' year '+y+': '+txt);if(w.id==='ww1')fail('WW1 text names a canon character: '+txt);});});
      modals.length=0;W.mission(w);const cs=modals.map(m=>m.combatSpec).filter(Boolean);
      cs.forEach(c=>{const nm=c.enemy.name,m=mentions(nm);if(w.id==='ww1'){if(!/^(Veteran )?(Kumo battalion commander|Iwa raider|Kiri hunter-nin|Suna scout captain|Raider band leader|Kusa saboteur|Rain-country mercenary|Mist swordsman)$/.test(nm))fail('WW1 enemy not generic: '+nm);}
        m.forEach(id=>{if(!alive(id,y)||y-G.TL[id][0]<12)fail('foe '+id+' fights in '+w.n+' '+y+' but is dead/too young');});});}
    W.allies(w,y,v).concat(W.foes(w,y,v)).forEach(c=>{if(!alive(c.id,y))fail('cast member not alive '+c.id+' '+y);});
    G.worldLines(y).forEach(l=>mentions(l).forEach(id=>{if(!alive(id,y)&&!(G.TL[id][1]===y))fail('world line names dead '+id+' in '+y+': '+l);}));}

// each required name must at least appear in the war data when alive (events, or the year lines)
const yl=[];for(let y=w2.s;y<=w3.e;y++)yl.push(G.worldLines(y).join(' '));const all=yl.join(' ')+JSON.stringify(Object.keys(seenNames));
for(const nm of ['Ōnoki','Kitsuchi','Hanzō','Jiraiya','Tsunade','Orochimaru','Sakumo','Minato','Third Raikage','Kannabi','Yellow Flash','Obito','Rin','Kakashi'])if(all.indexOf(nm)<0&&!Object.keys(seenNames).some(id=>CHARN(id).indexOf(nm)>=0))fail('WW2/WW3 never shows '+nm);
function CHARN(id){const c=D.chars.find(x=>x.id===id);return c?c.name:'';}
// lifespans: Kitsuchi/Orochimaru etc. exist in TL and are fighting-age (12+) in the wars they are cast in
for(const id of ['char_kitsuchi','char_hanzo_ame','char_jiraiya','char_orochimaru','char_third_raikage','char_obito_uchiha','char_rin_nohara'])if(!G.TL[id]||!D.chars.some(c=>c.id===id))fail('missing canon data/lifespan '+id);
if(W.foes(w2,w2.s,'village_konoha').some(c=>c.id==='char_kitsuchi'))fail('Kitsuchi is a child in the first WW2 year yet listed as a foe');
console.log('tl3 3: WW1 enemies generic; WW2/WW3 name Ōnoki, Kitsuchi, Hanzō, the Sannin, Sakumo, Minato, Third Raikage, Kannabi/Obito/Rin/Kakashi only while alive and of fighting age ('+Object.keys(seenNames).length+' canon names seen in events): OK');
// 4. Hokage decisions change the outcome; non-Hokage lives keep canon results
const rnd0=Math.random;
function hokage(y){const S=life('village_konoha','kage',y-40,40);S.posts=S.posts||[];S.alive=true;if(!P4.playerKage('village_konoha'))fail('rank kage is not the player Hokage');return S;}
function withR(v,f){Math.random=()=>v;try{return f();}finally{Math.random=rnd0;}}
let S=hokage(40);
withR(0,()=>W.decide('ww2','peace',40));
if(W.at(40).e!==40||W.at(41)||G.eraName(41)!=='Interwar peace')fail('peace did not end WW2 early: '+JSON.stringify(W.at(41)));
if(!/negotiate peace/i.test(G.worldLines(40).join('|'))||!/ends in a peace negotiated/.test(G.worldLines(40).join('|')))fail('World this year lacks the peace outcome: '+G.worldLines(40));
if(S.wars.ww2.e!==40||S.wars.ww2.out!=='peace')fail('outcome not saved in S.wars');
S=hokage(40);withR(0.99,()=>W.decide('ww2','offensive',40));if(W.at(45)==null||W.at(45).n!==w2.n||S.wars.ww2.e!==w2.e+1||S.wars.ww2.out!=='prolonged')fail('failed offensive should extend WW2: '+JSON.stringify(S.wars));
if(W.cap(S.wars.ww2&&w2)<S.wars.ww2.e)fail('extension beyond cap');
for(let i=0;i<8;i++)withR(0.99,()=>W.decide('ww2','offensive',40+i%3));if(S.wars.ww2.e>W.cap(w2)||W.at(w3.s))if(S.wars.ww2.e>=w3.s)fail('extended WW2 runs into WW3');
S=hokage(38);withR(0,()=>W.decide('ww2','offensive',38));if(S.wars.ww2.e>=w2.e||S.wars.ww2.out!=='victory')fail('successful offensive did not shorten WW2: '+JSON.stringify(S.wars.ww2));
if(!(S.war.mu&&S.war.mu.m===2))fail('offensive casualty multiplier');
S=hokage(38);withR(0,()=>W.decide('ww2','strike',38));if(S.wars.ww2.e!==w2.e-1)fail('strike team did not shorten by 1');
S=hokage(38);withR(0,()=>W.decide('ww2','defend',38));if(S.wars.ww2.e!==w2.e||!(S.war.mu.m<1))fail('defend');
// the offer is made through warsYear for a player Hokage, never for anyone else; non-Hokage keeps canon years
let offered=0;for(let i=0;i<10;i++){S=hokage(40);modals.length=0;ctx.warsYear();if(modals.some(m=>/Hokage decision/.test(m.title||'')))offered++;}
if(offered!==10)fail('Hokage decision not offered in a war year ('+offered+'/10)');
for(const v of ['village_konoha','village_iwa'])for(const rk of ['jonin','chunin']){S=life(v,rk,0,40);modals.length=0;for(let i=0;i<10;i++)ctx.warsYear();
  if(modals.some(m=>/Hokage decision/.test(m.title||'')))fail('decision offered to a non-Hokage ('+v+','+rk+')');if(S.wars)fail('non-Hokage life changed war state');}
S=life('village_konoha','kage',0,40);S.village='village_iwa';modals.length=0;ctx.warsYear();if(modals.some(m=>/Hokage decision/.test(m.title||'')))fail('Hokage decision for a non-Konoha Kage');
withR(0,()=>{S=hokage(55);W.decide('ww3','peace',55);});if(W.at(56)||G.worldLines(55).join().indexOf('Third Shinobi World War ends')<0)fail('WW3 early peace');
console.log('tl3 4: player Hokage decisions (peace / offensive / strike team / defend) change the end year, outcome, casualties and World-this-year; saved in S.wars; capped before the next war; offered only to the Konoha player Hokage; canon years for everyone else: OK');
// 5. S.trauma stays clamped; 100 lives through WW1-WW3 with random Hokage-less play
let nan=0;for(let i=0;i<60;i++){G.newLife({name:'L'+i,clan:['clan_senju','clan_uchiha','clanless'][i%3],village:['village_konoha','village_iwa','village_kumo'][i%3],by:0});S=G.state();S.by=(i*5)%40+10;for(let y=0;y<30&&S.alive;y++){G.ageUp();S=G.state();
  if(!(S.trauma>=0&&S.trauma<=100)||!isFinite(S.trauma))fail('trauma out of range '+S.trauma);if(S.war.on&&!W.at(G.curYear()))fail('S.war.on outside war');}}
console.log('tl3 5: 60 lives through the wars, S.trauma clamped, war state consistent: OK');
// 6. old saves: removed/Warring-States era and old war names load and map to the nearest valid era
{const {ctx:c2}=makeCtx();const G2=c2.ShinobiLife;G2.newLife({name:'Old',clan:'clan_senju',village:'village_konoha',by:0});const o=JSON.parse(JSON.stringify(G2.state()));
  o.by=-25;o.age=10;o.war={on:'Third Shinobi War',squad:[],ev:-1,early:0,cas:0};o.wars={ww9:{e:3},ww2:{e:'x'}};o.trauma=500;
  const {ctx:c3}=makeCtx2({shinobiLifeSave_v2:JSON.stringify(o)});const L=c3.ShinobiLife,s=L.state();
  if(!s||!s.alive)fail('old save did not load');if(L.curYear()<0||L.eraName(L.curYear())!=='Founding era')fail('old save not mapped to the Founding era: year '+(s&&L.curYear())+' '+L.eraName(L.curYear()));
  c3.warsYear();if(s.war.on!==null||!(s.trauma>=0&&s.trauma<=100)||(s.wars&&Object.keys(s.wars).length))fail('old war state not repaired: '+JSON.stringify([s.war.on,s.trauma,s.wars]));
  for(let i=0;i<5;i++)L.ageUp();
  const o2=JSON.parse(JSON.stringify(o));o2.by=-60;o2.age=30;const {ctx:c4}=makeCtx2({shinobiLifeSave_v2:JSON.stringify(o2)});if(c4.ShinobiLife.curYear()!==0||c4.ShinobiLife.eraName(c4.ShinobiLife.curYear())!=='Founding era')fail('old save -30 not mapped to year 0');
  // an old save already inside the war years keeps its place
  const o3=JSON.parse(JSON.stringify(o));o3.by=30;o3.age=10;const {ctx:c5}=makeCtx2({shinobiLifeSave_v2:JSON.stringify(o3)});if(c5.ShinobiLife.curYear()!==40||c5.ShinobiLife.eraName(40)!==w2.n)fail('save inside WW2 moved');
  console.log('tl3 6: old saves from the removed pre-founding era map to year 0 / Founding era, old war names and bad war state repaired, saves in a war year unchanged: OK');}
console.log('SMOKE-TL3 OK');
