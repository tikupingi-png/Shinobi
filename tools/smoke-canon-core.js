// Release A smoke test: canon roster, 5 fake-NPC removal, gapless KAGE_TERMS, pickCanon(opts), charMeetable(S.saved), and double-death guards.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);
vm.runInContext(sc[0],ctx);
vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx);
ctx.SL_DEBUG=true;
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;
const fail=m=>{console.error('SMOKE-CANON-CORE FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};

// 1. Roster integrity: valid village/clan/techs/TL, zero duplicates, 5 fake NPCs gone
const seen=new Set();
const validVillages=new Set(['village_konoha','village_suna','village_kiri','village_kumo','village_iwa','village_ame','village_kusa','village_oto','village_none']);
const validClans=new Set(D.clans.map(c=>c.id));
const TL=ev('TL');
const FAKE_IDS=['char_sabaku_elder','char_chinoike_matriarch','char_kamizuru_hivemother','char_fuma_elder','char_funato_captain'];
for(const fid of FAKE_IDS){
  ok(!D.chars.some(c=>c.id===fid),'fake filler still in D.chars: '+fid);
}
for(const c of D.chars){
  ok(!seen.has(c.id),'duplicate char id: '+c.id); seen.add(c.id);
  ok(validVillages.has(c.village),'invalid village on '+c.id+': '+c.village);
  ok(!c.clan||validClans.has(c.clan),'invalid clan on '+c.id+': '+c.clan);
  ok(Array.isArray(TL[c.id])&&TL[c.id].length===2,'missing TL for '+c.id);
  for(const t of (c.techs||[]))ok(!!D.techs[t],'invalid tech '+t+' on '+c.id);
}
ok(D.chars.length>=120,'expected 120+ canon chars in D.chars, got '+D.chars.length);
const mustHave=['char_killer_b','char_chiyo','char_sasori','char_pakura','char_gengetsu_hozuki','char_yagura_karatachi','char_kinkaku','char_ginkaku','char_dan_kato','char_ebizo','char_yahiko','char_darui','char_naruto_uzumaki','char_chojuro','char_reto_kazekage','char_shamon_kazekage','char_byakuren_mizukage','char_first_raikage','char_second_raikage'];
for(const id of mustHave)ok(seen.has(id),'missing required promoted/new canon char: '+id);
console.log('1 roster integrity ('+D.chars.length+' canon chars, 0 duplicates, 5 fake NPCs gone): OK');

// 2. Gapless KAGE_TERMS across all 5 major villages for Years 0..115
G.newLife({name:'Test',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:0});
const FIVE=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
const gaps=[];
for(const v of FIVE){
  for(let y=0;y<=115;y++){
    const k=ev('kageOf('+JSON.stringify(v)+','+y+')');
    if(!k||!k.c||!k.c.id)gaps.push(v+'@'+y);
  }
}
ok(gaps.length===0,'KAGE_TERMS gaps found: '+gaps.slice(0,12).join(', '));
console.log('2 gapless KAGE_TERMS (5 villages x Years 0..115 = 580/580): OK');

// 3. Every major village has living canon shinobi across every era (5, 20, 35, 50, 65, 80, 100)
const ERAS=[5,20,35,50,65,80,100];
for(const v of FIVE){
  for(const y of ERAS){
    const list=ctx.pickCanon({village:v,year:y,minAge:6,count:10});
    ok(list.length>=1,'no living canon shinobi in '+v+' at year '+y);
  }
}
console.log('3 era coverage across all 5 villages (Years 5..100): OK');

// 4. pickCanon(opts) filters: village, clan, age, sex, tier, excludeIds, S.killed, S.saved
ok(typeof ctx.pickCanon==='function','window.pickCanon missing');
const S=G.state();
const kumo=ctx.pickCanon({village:'village_kumo',year:65,minAge:14,maxAge:60});
ok(kumo&&kumo.village==='village_kumo','pickCanon village filter failed');
const fem=ctx.pickCanon({village:'village_kumo',year:65,sex:'f'});
ok(fem&&fem.sex==='f','pickCanon sex filter failed');
const uch=ctx.pickCanon({clan:'clan_uchiha',year:65,minTier:'A'});
ok(uch&&uch.clan==='clan_uchiha'&&['A','S'].includes(ctx.CA?ctx.CA.tier(uch,65):uch.tier),'pickCanon clan/minTier failed');
const exTest=ctx.pickCanon({village:'village_kumo',year:65,excludeIds:[kumo.id]});
ok(!exTest||exTest.id!==kumo.id,'pickCanon excludeIds failed');
S.killed=S.killed||{}; S.killed['char_killer_b']=60;
const kbList=ctx.pickCanon({village:'village_kumo',year:65,count:50});
ok(!kbList.some(c=>c.id==='char_killer_b'),'pickCanon returned S.killed character');
delete S.killed['char_killer_b'];
console.log('4 pickCanon(opts) filters & S.killed/excludeIds: OK');

// 5. charMeetable(c, y) respects S.saved past canon death year
ok(ev("charMeetable('char_tobirama_senju', 37)")===false,'unsaved Tobirama should not be meetable in year 37');
S.saved=S.saved||{}; S.saved['char_tobirama_senju']=32;
ok(ev("charMeetable('char_tobirama_senju', 37)")===true,'saved Tobirama MUST be meetable in year 37');
const savedPick=ctx.pickCanon({village:'village_konoha',clan:'clan_senju',year:37,count:20});
ok(savedPick.some(c=>c.id==='char_tobirama_senju'),'pickCanon did not include S.saved Tobirama in year 37');
console.log('5 charMeetable & pickCanon respect S.saved past canon death year: OK');

// 6. Double-death guards: worldLines(y) and wars.js wCasualties skip S.saved and already-S.killed characters
const wlSaved=ev('worldLines(32)');
ok(!wlSaved.some(l=>/Tobirama Senju.*dies/.test(l)),'worldLines announced death of S.saved Tobirama: '+wlSaved);
S.killed['char_sakumo_hatake']=48;
const wlKilled=ev('worldLines(53)');
ok(!wlKilled.some(l=>/Sakumo Hatake.*dies/.test(l)),'worldLines announced death of already-killed Sakumo: '+wlKilled);
S.npc=S.npc||{}; S.npc['char_tobirama_senju']={met:1,st:'friend',rel:80,mt:{how:'test',y:20}};
S.war=S.war||{squad:[]};
const logBefore=S.log.length;
ev("wCasualties({n:'First Shinobi World War'}, 32)");
const newLogs=S.log.slice(logBefore).map(x=>x.t||x);
ok(!newLogs.some(t=>/Tobirama Senju fell/.test(t)),'wCasualties killed S.saved Tobirama: '+newLogs);
console.log('6 worldLines & wCasualties double-death guards: OK');

// 7. warfoes.js Ebizō village fix & Konan cid link
const wfEb=ev('WF_BY.char_ebizo');
ok(wfEb&&wfEb.v==='village_suna'&&wfEb.cid==='char_ebizo','Ebizō not fixed to village_suna in warfoes.js');
const wfKo=ev('WF_BY.char_konan');
ok(wfKo&&wfKo.cid==='char_konan'&&wfKo.v==='village_ame','Konan not linked to char_konan in warfoes.js');
console.log('7 warfoes.js Ebizō (Suna) & Konan (cid) fixes: OK');
console.log('SMOKE-CANON-CORE OK');
