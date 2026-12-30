// Mangekyō system smoke (updated for 8-set rework): 8 canon/Founding sets, awakening says how, Susanoo by mastery, strain blindness, Koto recharge, EMS from a kill, old-save migration.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.EY_DIRECT=true;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,CB=G.combat,M=G.mku,X=G.msys;const fail=m=>{console.error('SMOKE-MSYS FAIL: '+m);process.exit(1);};
function uchiha(){G.newLife({name:'U',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=20;S.level=60;S.rank='jonin';S.kg.kg_sharingan={stage:3,mastery:90};return S;}
// 1. pool is all 15 sets
if(M.pool.join()!=='itachi,sasuke,obito,shisui,madara,naori,naka,izuna,fugaku,kagami,tajima,hollow,floating,lastlove,ancestors')fail('pool '+M.pool);
// 2. awakening names the cause
{const S=uchiha();S.trauma=0;S._trS=0;S.trauma=80;X.log('🕯️ Your brother Kenji died on a mission.','bad');
  if(!/Kenji/.test(X.why()||''))fail('cause not remembered: '+X.why());
  const w=X.why();G.awaken('kg_mangekyo_sharingan','Grief over this: "'+w+'"');
  if(!S.mk||!S.mk.set||M.pool.indexOf(S.mk.set)<0)fail('no 8-set MS');
  if(!S.learned.st_uchiha_susanoo_ribcage)fail('no ribcage at awakening');
  if(!(S.tl||[]).some(t=>/Kenji/.test(t.t)))fail('timeline lacks cause');console.log('awakening names cause + set '+S.mk.set+': OK');
  S.mk.u.m=30;S.mk.L.m=30;S.mk.R.m=30;X.sus(true);if(!S.learned.st_uchiha_susanoo_skeletal||S.learned.st_uchiha_susanoo_armoured)fail('skeletal at 25 only');
  S.mk.u.m=55;S.mk.L.m=55;S.mk.R.m=55;X.sus(true);if(!S.learned.st_uchiha_susanoo_armoured||S.learned.st_uchiha_susanoo_perfect)fail('armoured, no perfect without EMS');console.log('Susanoo stages: OK');}
// 3. each of the 8 sets fights without errors with eye:L, eye:R, eye:sus
ctx.SL_DEBUG=true;let wins=0,n=0;
for(const sid of M.pool){ctx.SL_FORCE_MKU=sid;const S=uchiha();delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','test');ctx.SL_FORCE_MKU=null;S.mk.u.m=30;S.mk.L.m=30;S.mk.R.m=30;
  const eyes=CB.playerFighter().eyes.map(e=>e.id);if(eyes.indexOf('eye:L')<0||eyes.indexOf('eye:R')<0||eyes.indexOf('eye:sus')<0)fail('missing socket actions for '+sid+': '+eyes);
  for(let i=0;i<2;i++){const c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});CB.autoResolve(c);n++;if(c.res==='win')wins++;}}
ctx.SL_DEBUG=false;console.log('8-set power fights '+wins+'/'+n+': OK');
// 4. Kotoamatsukami: ends a fight once, then recharges 10 years (1 year with Hashirama cells)
{ctx.SL_FORCE_MKU='shisui';const S=uchiha();delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.p.ch=c.p.maxch;CB.step(c,'eye:R');
  if(S.mk.kotoR!==S.age)fail('koto not recorded');if(!c.p.feUsed)fail('koto not a fight-ender');
  const c2=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c2.p.ch=c2.p.maxch;CB.step(c2,'eye:R');
  if(!/recharging/.test(c2.log.join(' ')))fail('koto ignored recharge');console.log('Kotoamatsukami recharge: OK');}
// 5. strain blindness only above 65
{const S=uchiha();G.awaken('kg_mangekyo_sharingan','t');let blind=0;for(let i=0;i<200;i++){S.blind=false;const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.p.ch=c.p.maxch;c.p.strain=40;CB.step(c,'eye:L');if(S.blind)blind++;}
  if(blind)fail('blind below 65 strain');blind=0;for(let i=0;i<200;i++){S.blind=false;const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.p.ch=c.p.maxch;c.p.strain=105;CB.step(c,'eye:L');if(S.blind)blind++;}
  if(blind<20||blind>140)fail('high-strain blindness rate odd '+blind);S.blind=false;console.log('strain blindness ('+blind+'/200 at 105+): OK');}
// 6. EMS from a kill
{let ok=0;for(let i=0;i<40;i++){ctx.SL_FORCE_MKU='obito';const S=uchiha();delete S.kg.kg_mangekyo_sharingan;S.mk=null;G.awaken('kg_mangekyo_sharingan','t');ctx.SL_FORCE_MKU=null;
  X.ems({n:'Itachi Uchiha',cid:'char_itachi_uchiha'});if(S.kg.kg_eternal_mangekyo_sharingan){ok++;if(S.mk.u2!=='tsukuyomi')fail('inherit '+S.mk.u2);S.mk.u.m=60;S.mk.L.m=60;S.mk.R.m=60;X.sus(true);if(!S.learned.st_uchiha_susanoo_perfect)fail('no perfect with EMS');
    if(CB.playerFighter().eyes.map(e=>e.id).indexOf('eye:i')<0)fail('no inherited action');}}
  if(ok<8||ok>32)fail('EMS rate '+ok+'/40');console.log('EMS from kill '+ok+'/40: OK');}
// 7. old save migration
{const S=uchiha();G.awaken('kg_mangekyo_sharingan','t');S.mk={u:{id:'void_slip',m:40,uses:9,gen:S.gen}};S.learned={st_mku_void_slip:1,st_mku_void_slip_m:1};
  M.ensure(S);if(S.mk.set!=='obito'||S.mk.L.ab!=='kamui_long'||S.mk.R.ab!=='kamui_short'||S.mk.u.m!==40)fail('migrate '+JSON.stringify(S.mk));if(!S.learned.st_ms_kamui_long_2||!S.learned.st_ms_kamui_short_2||S.learned.st_mku_void_slip)fail('nodes not migrated');
  if(!S.learned.st_uchiha_susanoo_skeletal)fail('ensure did not sync susanoo');console.log('old save migration: OK');}
// 9. eye-taking fixes
{G.newLife({name:'H',clan:'clan_hatake',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=25;S.level=60;CB.takeEyes('kg_sharingan','Obito');S.kg.kg_sharingan.stage=3;G.awaken('kg_mangekyo_sharingan','t');
  if(!S.learned.st_uchiha_susanoo_ribcage)fail('Hatake MS: no Susanoo');if(!G.findNode('st_ms_'+S.mk.L.ab+'_1'))fail('Hatake MS: ability tree node missing');
  const U=uchiha();U.blind=true;const r0=U.ryo;CB.takeEyes('kg_sharingan','Foe');if(U.blind||U.ryo!==r0)fail('blind transplant did not restore sight');console.log('taken-eye fixes: OK');}
// 8. 20 random Uchiha lives age up with no errors
for(let i=0;i<20;i++){G.newLife({name:'L'+i,clan:'clan_uchiha',village:'village_konoha',sex:i%2?'m':'f',by:40});const S=G.state();for(let y=0;y<60&&S.alive;y++)G.ageUp();}
console.log('20 lives: OK');console.log('SMOKE-MSYS OK');
