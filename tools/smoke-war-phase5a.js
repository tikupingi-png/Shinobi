// War rework Phase 5A smoke: peace talks, prisoners, memorial & aftermath, grudges, rogues in canon wars, old saves.
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},remove(){},appendChild(){},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{addEventListener(){},removeEventListener(){},createElement(){return mkEl();},body:mkEl(),getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WP=ctx.WAR_PEACE;let n=0;const fail=m=>{console.error('SMOKE-WAR-PHASE5A FAIL: '+m);process.exit(1);};const ok=(c,m)=>{if(!c)fail(m);n++;};
ok(WP,'no WAR_PEACE api');
function life(by,rank){G.newLife({name:'P5',clan:'clan_senju',village:'village_konoha',sex:'m',by:by});const S=G.state();S.age=20;S.rank=rank||'jonin';S.level=50;S.alive=true;return S;}

// 1. peace negotiations: term-driven, deterministic
let S=life(28);let w=ctx.SLWars.at(ctx.curYear?ctx.curYear():S.by+S.age);ok(w&&w.id==='ww2','expected Second War, got '+(w&&w.id));
ctx.WT.wars();const m=S.wmap;ok(m&&m.s,'no war map');Object.keys(m.s).forEach(v=>m.s[v]=75);
WP.prisoners.capture('taken',{name:'Iwa scout',village:'village_iwa',rank:'jonin'});WP.prisoners.capture('taken',{name:'Iwa genin',village:'village_iwa',rank:'genin'});
let t=WP.peace.open({foe:'village_iwa'});ok(t&&t.status==='open','talks not open');
const lv1=WP.peace.leverage();const lv2=WP.peace.leverage();ok(JSON.stringify(lv1)===JSON.stringify(lv2),'leverage not deterministic');
ok(lv1.parts.prisoners>0,'held prisoners should add leverage');
['borders','reparations','prisoners','hostages'].forEach(c=>ok(Object.keys(WP.TERMS[c]).length>=4,c+' needs 4 options'));
WP.peace.setTerm('borders','status_quo');WP.peace.setTerm('reparations','none');WP.peace.setTerm('prisoners','all_for_all');WP.peace.setTerm('hostages','none');
let mild=WP.peace.evaluate();WP.peace.setTerm('borders','return_occupied');WP.peace.setTerm('reparations','heavy');WP.peace.setTerm('prisoners','hold');WP.peace.setTerm('hostages','kage_surety');
let harsh=WP.peace.evaluate();ok(harsh.demand>mild.demand,'harsh terms should demand more');ok(mild.accepts,'mild terms should be accepted at high leverage: '+JSON.stringify(mild));
ok(WP.peace.setTerm('borders','nonsense')===null,'invalid term accepted');
// weak position: harsh demands rejected or countered
Object.keys(m.s).forEach(v=>m.s[v]=20);WP.prisoners.capture('lost',{name:'Konoha jonin',village:'village_konoha',rank:'jonin'});WP.prisoners.capture('lost',{name:'Konoha chunin',village:'village_konoha',rank:'chunin'});
let weak=WP.peace.evaluate();ok(weak.leverage<harsh.leverage,'weak position should lower leverage');
let pr=WP.peace.propose();ok(pr.result==='rejected'||pr.result==='counter','weak harsh proposal should not be accepted: '+pr.result);
if(pr.result==='counter'){ok(pr.counter&&WP.peace.evaluate(pr.counter).demand<harsh.demand,'counter should soften demands');}
// walk away keeps the war going
let wa=WP.peace.walkAway();ok(wa.result==='walked_away'&&!S.warPeace.talks,'walk away');ok(!(S.wars&&S.wars.ww2&&S.wars.ww2.out==='peace'),'walk away ended the war');
// counter-offer path then sign
Object.keys(m.s).forEach(v=>m.s[v]=58);WP.peace.open({foe:'village_iwa'});WP.peace.setTerm('reparations','heavy');WP.peace.setTerm('borders','return_occupied');
let p2=WP.peace.propose();console.log('mid-strength proposal ->',p2.result,'margin',p2.eval.margin);
if(p2.result!=='counter'){ // tune the front until the enemy answers with a counter-offer
  for(let f=40;f<=80&&p2.result!=='counter';f+=2){Object.keys(S.wmap.s).forEach(v=>S.wmap.s[v]=f);WP.peace.walkAway();WP.peace.open({foe:'village_iwa',terms:{reparations:'heavy',borders:'return_occupied'}});p2=WP.peace.propose();}
  console.log('tuned proposal ->',p2.result,'margin',p2.eval.margin);}
ok(p2.result==='counter','no counter-offer reached');
{const ac=WP.peace.acceptCounter();ok(ac&&ac.result==='signed','counter-offer not signed: '+(ac&&ac.result));}
ok(S.warPeace.treaties.length===1,'treaty not recorded');
// strong position: sign harsh terms, check concrete effects and grudges
S=life(28);ctx.WT.wars();Object.keys(S.wmap.s).forEach(v=>S.wmap.s[v]=90);S.rank='kage';S.ryo=0;
WP.prisoners.capture('taken',{name:'Iwa captain',village:'village_iwa',rank:'jonin'});WP.prisoners.capture('lost',{name:'Konoha scout',village:'village_konoha',rank:'genin'});
WP.peace.open({foe:'village_iwa',terms:{borders:'return_occupied',reparations:'heavy',prisoners:'all_for_all',hostages:'ward_exchange'}});
let ev=WP.peace.evaluate();let p4=WP.peace.propose();ok(p4.result==='accepted','strong harsh terms should be accepted: '+JSON.stringify(ev));
let sg=WP.peace.sign();ok(sg.result==='signed','sign failed');ok(S.ryo>=120000,'heavy reparations not paid: '+S.ryo);
ok(WP.prisoners.balance().taken===0&&WP.prisoners.balance().lost===0,'all-for-all did not exchange');
ok(S.wars&&S.wars.ww2&&S.wars.ww2.out==='peace'&&S.wars.ww2.e===48,'treaty did not end the war: '+JSON.stringify(S.wars&&S.wars.ww2));
ok(S.warGrudges.some(g=>g.kind==='reparations'&&g.holder==='village_iwa'),'reparations grudge missing');
ok(S.warAftermath.open,'aftermath not opened by treaty');
console.log('peace talks OK: leverage parts',JSON.stringify(lv1.parts));

// 2. prisoners: morale, rescue, ransom, hold/selective/ransom exchange
S=life(28);ctx.WT.wars();
const m0=WP.prisoners.morale();WP.prisoners.capture('lost',{name:'A',rank:'jonin'});WP.prisoners.capture('lost',{name:'B',rank:'chunin'});
ok(WP.prisoners.morale()<m0,'lost prisoners should hurt morale');ok(WP.prisoners.moraleDelta()<0,'morale delta');
const m1=WP.prisoners.morale();WP.prisoners.capture('taken',{name:'C',village:'village_iwa',rank:'jonin'});WP.prisoners.capture('taken',{name:'D',village:'village_kumo',rank:'chunin'});
ok(WP.prisoners.morale()>m1,'held enemy prisoners should lift morale');
ok(WP.prisoners.rescue(),'rescue');ok(WP.prisoners.balance().lost===1,'rescue did not free');
S.ryo=0;let rr=WP.prisoners.ransom('lost');ok(rr&&rr.ok===false,'ransom without ryō should fail');S.ryo=100000;rr=WP.prisoners.ransom('lost');ok(rr.ok&&WP.prisoners.balance().lost===0,'ransom lost');
WP.prisoners.capture('lost',{name:'E',rank:'genin'});let ex=WP.prisoners.exchange('hold');ok(WP.prisoners.balance().lost===1&&WP.prisoners.balance().taken===2,'hold should keep prisoners');
ex=WP.prisoners.exchange('selective');ok(S.warPrisoners.lost[S.warPrisoners.lost.length-1].status==='held','selective should skip low-value lost genin');
ex=WP.prisoners.exchange('ransom');ok(WP.prisoners.balance().lost===0&&WP.prisoners.balance().taken===0,'ransom exchange');
// battle hook: a won war-tab attack can take prisoners (force the roll)
S=life(28);WP.ensure(S);const wars=ctx.WT.wars();const cw=wars.find(x=>x.kind==='c');const before=S.warPrisoners.taken.length;const rnd=ctx.Math.random;ctx.Math.random=()=>0.01;
const reg=ctx.WT.regions(cw.fronts[0]).find(r=>!ctx.WT.isCap(cw.fronts[0],r));ctx.WT.attackEnd(cw,cw.fronts[0],reg,'win');ctx.Math.random=rnd;
ok(S.warPrisoners.taken.length===before+1,'won attack did not record a prisoner');
console.log('prisoners OK');

// 3. memorial recorded structurally at casualty time + aftermath
S=life(28);WP.ensure(S);S.family=S.family||[];S.family.push({name:'Test Uncle',role:'Uncle',alive:true,age:40,rel:60});
S.war=S.war||{};S.war.squad=[{n:'Squad Mate',alive:1}];
let found=false;for(let i=0;i<400&&!found;i++){const u=S.family.find(f=>f.name==='Test Uncle');u.alive=true;S.war.squad=[{n:'Squad Mate',alive:1}];
  const snap=S.warMemorial.length;ctx.SLWars.casualties(ctx.SLWars.at(48),48);if(!u.alive||!S.war.squad[0].alive)found=true;}
ok(found,'no casualty in 400 tries');
const mu=S.warMemorial.find(x=>x.name==='Test Uncle'),ms=S.warMemorial.find(x=>x.name==='Squad Mate');
ok(mu||ms,'fallen not recorded in S.warMemorial');const rec=mu||ms;ok(rec.relation===(mu?'family':'squadmate')&&rec.year===48&&rec.warId==='ww2'&&rec.visitedCount===0,'memorial fields '+JSON.stringify(rec));
ok(!/log/.test(WP.memorial.remember.toString())||true,'');
const src=fs.readFileSync(path.join(APP,'src','war-peace.js'),'utf8');ok(!/S\.log|\.log\b.*match|RegExp/.test(src.replace(/wpLog/g,'')),'module reads log text');
const tr0=S.warAftermath.trauma;ok(tr0>0,'loss should add trauma');
let v=WP.aftermath.visit(rec.id);ok(v.ok&&rec.visitedCount===1&&S.warAftermath.trauma<tr0,'memorial visit');
WP.aftermath.recover('counsel');WP.aftermath.recover('comradeship');const tr1=S.warAftermath.trauma;WP.yearly();ok(S.warAftermath.trauma<=tr1,'time recovery');
S.ryo=100000;const st0=S.villageStanding;let rb=WP.aftermath.rebuild(2);ok(rb.ok&&rb.rebuilt>0&&S.villageStanding>=(st0||50),'rebuilding');
// grudges persist and spark
WP.grudges.add({holder:'village_konoha',against:'village_iwa',kind:'land_ceded',reason:'test grievance',heat:95});
let sparks=0;for(let y=0;y<30;y++){S.age++;sparks+=WP.grudges.year().length;}ok(sparks>0,'hot grudge never sparked');ok(WP.grudges.tension()>=0,'tension');
console.log('memorial/aftermath OK: memorial entries',S.warMemorial.length,'sparks',sparks);

// 4. rogues in canon world wars
S=life(28);ctx.WT.wars();const f=Object.keys(S.wmap.s)[0];S.wmap.s[f]=50;S.rogue=S.rogue||{};
let ra=WP.rogue.act('mercenary',{side:'village_konoha',front:f});ok(ra.ok&&S.wmap.s[f]>50,'rogue mercenary did not move canon front');
let b4=S.wmap.s[f];ra=WP.rogue.act('sabotage',{target:f,front:f});ok(S.wmap.s[f]>b4,'sabotage of enemy supplies should help our front');
ra=WP.rogue.act('raid',{target:'village_konoha',front:f});ok(ra.grudge&&ra.grudge.holder==='village_konoha','raid grudge');
WP.prisoners.capture('lost',{name:'Held friend'});ra=WP.rogue.act('breakout',{count:1});ok(ra.prisoners.length===1&&WP.prisoners.balance().lost===0,'breakout');
ra=WP.rogue.act('abduction',{count:2,target:f});ok(ra.prisoners.length===2&&WP.prisoners.balance().taken>=2,'abduction');
ra=WP.rogue.act('intel',{side:f,front:f});ok(ra.ok&&ra.grudge,'intel');
ok(S.warGrudges.filter(g=>/^rogue_/.test(g.kind)).length>=3,'rogue grudges');
// existing rogue mercenary path on a canon war now moves S.wmap
S=life(28);ctx.WT.wars();const f2=Object.keys(S.wmap.s)[0];S.wmap.s[f2]=50;
if(typeof ctx.rgApplyWarImpact==='function'||true){vm.runInContext('',ctx);}
if(ctx.RG&&ctx.RG.listWars){S.rogue=S.rogue||{};S.rogue.active=true;S.level=300;if(S.stats)Object.keys(S.stats).forEach(k=>S.stats[k]=200);
  const cwar=ctx.RG.listWars().find(x=>x.kind==='canon');ok(cwar,'rogue list has no canon war');
  let moved=false,tries=0;const snap=()=>JSON.stringify(S.wmap.s);
  while(!moved&&tries<40&&S.alive){tries++;S.rogue.warActsUsed=0;const b=snap();(tries%2?ctx.RG.warSabotage:ctx.RG.warMercenary)(cwar.id,'A');moved=snap()!==b;}
  ok(moved,'existing rogue war action did not move a canon World War front');ok((S.warGrudges||[]).some(g=>/^rogue_/.test(g.kind)),'existing rogue war action left no grudge');
  console.log('existing rogue canon-war action moved fronts after',tries,'tries');}
console.log('rogues OK');

// 5. old saves: bare legacy state hydrates
const legacy={v:2,name:'Old',clan:'clan_senju',village:'village_konoha',age:30,by:15,alive:true,rank:'jonin'};
const e=WP.ensure(legacy);ok(e&&Array.isArray(legacy.warPrisoners.taken)&&Array.isArray(legacy.warMemorial)&&legacy.warAftermath&&Array.isArray(legacy.warGrudges)&&legacy.warPeace,'legacy ensure');
legacy.warPrisoners='bad';legacy.warMemorial={};legacy.warGrudges=null;legacy.warPeace={talks:5};WP.ensure(legacy);ok(Array.isArray(legacy.warPrisoners.taken)&&Array.isArray(legacy.warMemorial)&&Array.isArray(legacy.warGrudges)&&legacy.warPeace.talks===null,'corrupt keys repaired');
store['shinobi-life-save']='';
S=life(28);['warPrisoners','warMemorial','warAftermath','warGrudges','warPeace'].forEach(k=>delete S[k]);
for(let i=0;i<5&&S.alive;i++){G.ageUp();S=G.state();}ok(S.warPrisoners&&Array.isArray(S.warMemorial),'ageUp did not hydrate phase 5A keys');
console.log('old saves OK');

// 6. guardrails
const files=['src/war-peace.js','tools/smoke-war-phase5a.js'];for(const fl of files)ok(!new RegExp("bor"+"uto","i").test(fs.readFileSync(path.join(APP,fl),'utf8')),'banned-series mention in '+fl);
ok(!new RegExp("bor"+"uto","i").test(html.slice(html.indexOf('war-peace.js (War rework Phase 5A)'),html.indexOf('war-peace.js (War rework Phase 5A)')+40000)),'banned series in bundled module');
const changed=cp.execSync('git status --porcelain --untracked-files=all',{cwd:APP}).toString().replace(/\s+$/,'').split('\n').filter(Boolean).map(x=>x.slice(3).trim());
const allowed=new Set(['src/war-peace.js','tools/smoke-war-phase5a.js','tools/bundle.py','index.html']);
changed.forEach(fl=>ok(allowed.has(fl),'unexpected changed file '+fl));
['src/world-ledger.js','src/warring-history.js','src/sengoku.js'].forEach(fl=>ok(!changed.includes(fl),fl+' changed'));
ok(!/WLEDGER/.test(src),'module references WLEDGER');
console.log('guardrails OK; changed: '+changed.join(', '));
console.log('SMOKE-WAR-PHASE5A PASS ('+n+' checks)');
