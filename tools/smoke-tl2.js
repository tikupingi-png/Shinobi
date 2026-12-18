// tl2: hard canon timeline smoke (standalone). Usage: node tools/smoke-tl2.js
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts, got '+scripts.length);
const tmp=path.join(require('os').tmpdir(),'shinobi_game_check.js');
fs.writeFileSync(tmp,scripts[1]); cp.execFileSync('node',['--check',tmp]); console.log('node --check game script: OK');
fs.writeFileSync(tmp,scripts[0]); cp.execFileSync('node',['--check',tmp]); console.log('node --check data script: OK');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(headless,auto=true,seed){
  const els={}; const store=Object.assign({},seed||{});
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx; ctx.SL_HEADLESS=headless; ctx.SL_AUTO=auto; ctx.SL_NO_NEWLIFE=true;
  vm.createContext(ctx); vm.runInContext(scripts[0],ctx); vm.runInContext(scripts[1],ctx);
  return {ctx,els,store};
}
const fail=m=>{throw new Error(m);};
const {ctx}=makeCtx(true); const G=ctx.ShinobiLife, D=ctx.SHINOBI_DATA;
// A. every canon character has a lifespan
D.chars.forEach(c=>{if(!G.TL[c.id]||!(G.TL[c.id][0]<G.TL[c.id][1]))fail('no lifespan for '+c.id);});
console.log('tl2 A: all '+D.chars.length+' canon characters have birth+death years');
const alive=(id,y)=>{const t=G.TL[id];return !!t&&y>=t[0]&&y<=t[1];};
const names=D.chars.map(c=>[c.id,c.name]);
function mentions(text){return names.filter(n=>{const nm=n[1];const i=text.indexOf(nm);if(i<0)return false;if(nm.indexOf(' ')<0){const pre=text.slice(0,i);if(/[A-Z][a-z]+\s+$/.test(pre))return false;}return true;}).map(n=>n[0]);}
function check(label,seenLog){
  const S=G.state(),y=G.curYear();
  Object.keys(S.npc).forEach(id=>{if(!alive(id,y))return;/* the dead keep their memory record (v0.5.27) */if(!S.npc[id].mt)fail(label+': '+id+' known without meet record');});
  if(S.partner&&S.partner.charId&&S.partner.alive&&!alive(S.partner.charId,y))fail(label+': dead canon partner');
  const PL=G.peopleLists(); PL.alive.forEach(x=>{if(!alive(x.id,y))fail(label+': People lists '+x.id+' outside lifespan');});
  PL.known.forEach(x=>{if(!alive(x.id,y))fail(label+': known '+x.id+' dead'); if(!(S.npc[x.id]&&S.npc[x.id].mt)&&!G.isVillageKage(x))fail(label+': '+x.id+' known without record and not Kage');});
  const ids=PL.known.map(x=>x.id); if(ids.includes('char_sasuke_uchiha')&&ids.includes('char_itachi_uchiha')){['char_sasuke_uchiha','char_itachi_uchiha'].forEach(i=>{if(!S.npc[i]||!S.npc[i].mt)fail(label+': Sasuke/Itachi both known without events');});}
  for(let i=seenLog;i<S.log.length;i++){const e=S.log[i],ly=S.by+e.a;if(/reanimat|sealing team|Edo Tensei|grave|memorial|funeral/i.test(e.t))continue;mentions(e.t).forEach(id=>{if(!alive(id,ly)&&!(S.saved&&S.saved[id]!=null))fail(label+': log mentions '+id+' in year '+ly+': '+e.t);});}
  return S.log.length;
}
function sim(label,by,clan,vil,lives,years){
  let kn=0,meets=0;
  for(let L=0;L<lives;L++){G.newLife({name:label,clan,village:vil,by});let S=G.state();let seen=0;
    for(let i=0;i<years&&G.state().alive;i++){G.ageUp(); S=G.state(); seen=check(label+' life'+L+' yr'+G.curYear(),Math.min(seen,S.log.length));
      const a=G.ageSummary(); if(a){a.world.forEach(w=>mentions(w).forEach(id=>{if(!alive(id,G.curYear()))fail(label+': world line outside lifespan '+w);}));}}
    kn+=Object.keys(G.state().npc).length;}
  return kn;
}
const k1=sim('founding',0,'clan_senju','village_konoha',25,70);
const k2=sim('founding-hatake',0,'clan_hatake','village_konoha',15,60);
const k3=sim('year69',69,'clan_uchiha','village_konoha',25,45);
const k4=sim('year62',62,'clan_uchiha','village_konoha',25,45);
const k5=sim('suna',62,'clan_sabaku','village_suna',10,45);
console.log('tl2 B/C: founding-era + Year-69 + Year-62 + Suna lives simulated; no one outside a lifespan in S, People, logs or summary (met people seen: '+(k1+k2+k3+k4+k5)+')');
// founding era never contains late characters
G.newLife({name:'F',clan:'clan_senju',village:'village_konoha',by:0}); let S=G.state(); for(let i=0;i<60;i++){G.ageUp();}
S=G.state(); ['char_sasuke_uchiha','char_itachi_uchiha','char_naruto'].forEach(i=>{if(S.npc[i])fail('late char in founding life '+i);});
G.peopleLists().alive.forEach(x=>{if(G.TL[x.id][0]>G.curYear())fail('unborn character listed '+x.id);});
// D. world lines: Year 69/70, Kage, wars
G.newLife({name:'W',clan:'clan_uchiha',village:'village_konoha',by:62}); S=G.state();
S.age=7; const w69=G.worldLines(69).join(' | '), w70=G.worldLines(70).join(' | '), w53=G.worldLines(53).join(' | '), w60=G.worldLines(60).join(' | ');
if(!/Shisui/.test(w69))fail('Year 69 world lines should show Shisui dying: '+w69); if(!/Massacre/.test(w70))fail('Year 70 massacre line'); if(!/Third Shinobi World War: ongoing/.test(w53))fail('war ongoing line: '+w53);
if(!/Minato Namikaze becomes the Fourth Hokage/.test(w60))fail('new Hokage line: '+w60); if(/Sasuke/.test(G.worldLines(30).join(' ')))fail('Sasuke in year 30 world');
for(let y=-30;y<=120;y++){G.worldLines(y).forEach(w=>mentions(w).forEach(id=>{if(!alive(id,y))fail('world line y'+y+' mentions dead/unborn '+id+': '+w);}));}
G.state().age=7; for(let i=0;i<7;i++)G.ageUp(); const ag=G.ageSummary(); if(!ag||!ag.world.length)fail('age-up summary has no world lines'); 
console.log('tl2 D: world lines OK (Kage change, deaths, war ongoing/ends, canon events; none outside a lifespan)');
// E. old-save purge
G.newLife({name:'Old',clan:'clan_hatake',village:'village_konoha',by:62}); S=G.state(); S.age=12; // year 74
delete S.tlv; // pre-tl2 save
S.npc={char_madara_uchiha:{rel:50,st:'friend',met:1},char_itachi_uchiha:{rel:20,st:'',met:1},char_shisui_uchiha:{rel:5,st:'',met:0},char_sasuke_uchiha:{rel:10,st:'',met:1,mt:{how:'Chūnin Exam',y:73}},char_unknown:{rel:1,met:1}};
G.fixTimeline(S);
if(S.npc.char_madara_uchiha)fail('dead Madara not purged'); if(!S.passed.char_madara_uchiha)fail('dead met Madara not moved to Remembered');
// pre-tl2 migration: a living friend you had already met is kept and gets a meeting record
if(!S.npc.char_itachi_uchiha||!S.npc.char_itachi_uchiha.mt)fail('pre-tl2 living met friend Itachi lost'); if(S.npc.char_itachi_uchiha.rel!==20)fail('migrated friend lost relationship');
if(S.npc.char_shisui_uchiha)fail('never-met person kept');
if(!S.npc.char_sasuke_uchiha)fail('recorded meeting wrongly purged'); if(S.npc.char_unknown)fail('unknown id kept');
if(S.tlv!==1)fail('tlv marker not set');
// after migration (tlv=1): a known flag without a meeting record is still wiped
S.npc.char_kakashi_hatake={rel:5,st:'',met:1}; G.fixTimeline(S); if(S.npc.char_kakashi_hatake)fail('post-tl2 known flag without record not wiped');
// pre-tl2 save with a living friend survives the real load path is covered by check_v0215_oldsave.js; here: dead met person before birth/after death never kept
S.by=62; S.age=12; delete S.tlv; S.npc={char_shisui_uchiha:{rel:25,st:'',met:1}}; G.fixTimeline(S); if(S.npc.char_shisui_uchiha)fail('dead Shisui kept from pre-tl2 save'); if(!S.passed.char_shisui_uchiha)fail('dead met Shisui not remembered');
if(!G.isMet(D.chars.find(c=>c.id==='char_hiruzen_sarutobi')))fail('living village Kage should be known by default');
S.village='village_konoha'; S.by=62; S.age=40; // year 102: Hiruzen dead; Kage = Sixth
if(G.isMet(D.chars.find(c=>c.id==='char_hiruzen_sarutobi')))fail('dead Kage still known');
// old save with a dead canon partner
G.newLife({name:'P',clan:'clan_hatake',village:'village_konoha',by:62}); S=G.state(); S.age=30; S.partner={id:'c_x',charId:'char_madara_uchiha',name:'Madara Uchiha',alive:true,status:'married',rel:50,clan:'clan_uchiha',age:40}; G.fixTimeline(S); if(S.partner.alive)fail('dead canon partner not retired');
console.log('tl2 E: old-save purge OK (dead removed/remembered, pre-tl2 living met friends kept, post-tl2 unrecorded known flags wiped, Kage default only if alive)');
console.log('SMOKE-TL2 OK');
