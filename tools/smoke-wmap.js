// wfoe: named war enemies per front, young versions, front choice, Met records + memory. Usage: NODE_PATH=... node smoke-wfoe.js   (reads ../index.html when run from <app>/tools)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=fs.existsSync(path.join(__dirname,'index.html'))?__dirname:path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed,headless=true){const els={},store=Object.assign({},seed||{});const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,store};}
const fail=m=>{throw new Error('wmap: '+m);};
const {ctx,store}=makeCtx();const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,W=ctx.SLWars,P4=ctx.P4,WF=ctx.WF,KS=ctx.KS,CA=ctx.CA;
if(!WF||!WF.foes)fail('WF missing (is the WFOE bundle line present?)');
const [w1,w2,w3]=W.list;const WARS=[w1,w2,w3];
const MODALS=[];W.spy(m=>MODALS.push(m));
const rnd0=Math.random;const withR=(v,f)=>{Math.random=()=>v;try{return f();}finally{Math.random=rnd0;}};
function life(v,rank,y,lvl){G.newLife({name:'Z',clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:0});const S=G.state();S.by=y-20;S.age=20;S.rank=rank||'chunin';S.level=lvl||20;S.alive=true;S.health=100;W.ensure(S);return S;}
function revive(S0){if(G.state()===S0&&S0.alive){S0.health=100;return S0;}const n=life(S0.village,'jonin',S0.by+S0.age,70);Object.keys(n.stats).forEach(k=>n.stats[k]=100);n.wf=S0.wf;n.killed=S0.killed||{};n.ks=S0.ks;return n;} // fights can kill the test player: carry the war memory to a new life
const VS=['village_konoha','village_iwa','village_kumo','village_kiri','village_suna','village_ame'];

function spied(fn){MODALS.length=0;fn();return MODALS.map(m=>m.combatSpec).filter(Boolean);}
const WM=WF.wm;if(!WM)fail('WF.wm missing');
const FR=w=>WF.fronts(w);
function strong(S){Object.keys(S.stats).forEach(k=>S.stats[k]=100);S.level=70;S.health=100;S.alive=true;}
// 1. state exists, 0..100, every front, old-save safe
{const S=life('village_konoha','chunin',40);delete S.wmap;MODALS.length=0;const b=WF.build(w2,40,[]);
  if(!S.wmap||S.wmap.war!=='ww2')fail('S.wmap not created');for(const v of FR(w2)){const n=S.wmap.s[v];if(!(n>=0&&n<=100&&Number.isInteger(n)))fail('bad strength '+v+' '+n);}
  if(!b.html||!/class="wmap"/.test(b.html))fail('modal html lacks the map');for(const v of FR(w2)){const nm=WF.fr[v][0].replace(' front','');if(b.html.indexOf('>'+nm+'<')<0)fail('row missing '+nm);}
  if(!/(Winning|Holding|Losing|Collapsing) \d+/.test(b.html))fail('no label');if(!/Since last year/.test(b.html))fail('no shift line');
  if(b.choices.filter(c=>/front/.test(c.text)).length<FR(w2).length)fail('front buttons missing');
  // junk / old saves
  for(const junk of [null,'x',[],{},{war:'ww2',s:{village_iwa:'abc',village_kumo:150,village_kiri:-9,village_suna:null}},{war:'ww1',s:{village_iwa:99}},{v:1,war:'ww2',s:[],base:'q',prev:5,why:{village_iwa:'oops'},shown:null}]){
    S.wmap=junk;const b2=WF.build(w2,40,[]);if(!b2.html)fail('junk map broke the modal');for(const v of FR(w2)){const n=S.wmap.s[v];if(!(n>=0&&n<=100))fail('junk not repaired '+v+' '+n);}}
  delete S.wmap;
  console.log('wmap 1: S.wmap created, every front 0-100 with bar+label+shift line; junk/old-save values repaired: OK');}
// 2. labels
{const L=WM.label;if(L(100)!=='Winning'||L(60)!=='Winning'||L(59)!=='Holding'||L(40)!=='Holding'||L(39)!=='Losing'||L(20)!=='Losing'||L(19)!=='Collapsing'||L(0)!=='Collapsing')fail('label thresholds');
  console.log('wmap 2: Winning/Holding/Losing/Collapsing thresholds: OK');}
// 3. yearly drift is small, stays 0..100, shifts reported
{const S=life('village_konoha','genin',36);let mx=0;WM.ensure(w2);for(let y=36;y<=44;y++){const before=S.wmap&&S.wmap.y?Object.assign({},S.wmap.s):null;S.by=y-20;WM.step(w2,y);if(before)for(const v of FR(w2)){const d=Math.abs(S.wmap.s[v]-before[v]);mx=Math.max(mx,d);if(d>3)fail('drift '+d+' > 3');}
  for(const v of FR(w2)){const n=S.wmap.s[v];if(!(n>=0&&n<=100))fail('range');}}
  S.wmap.s.village_iwa=99;S.wmap.base.village_iwa=99;for(let i=0;i<50;i++){S.wmap.y=0;S.wmap.s.village_iwa=100;WM.step(w2,40);if(S.wmap.s.village_iwa>100)fail('over 100');}
  S.wmap.s.village_iwa=1;for(let i=0;i<50;i++){S.wmap.y=0;S.wmap.s.village_iwa=0;WM.step(w2,40);if(S.wmap.s.village_iwa<0)fail('under 0');}
  console.log('wmap 3: yearly drift <=3 per front, clamped 0-100 (max seen '+mx+'): OK');}
// 4. player actions: win up, loss down (real fights), rear slips, HQ reinforces the weakest
{let S=life('village_konoha','chunin',40);const v='village_suna',F={f:WF.by.wf_pakura,p:WF.prof(WF.by.wf_pakura,40)};ctx.SL_KS=undefined;
  const run=(risk,weak)=>{S=revive(S);if(weak){Object.keys(S.stats).forEach(k=>S.stats[k]=1);S.level=1;S.health=100;}else strong(S);delete S.wf;delete S.ks;S.killed={};WM.ensure(w2);S.wmap.y=0;WM.step(w2,40);S.wmap.s[v]=50;S.wmap.base[v]=50;S.wmap.why[v]=[];
    spied(()=>WF.mission(w2,F,v,40,risk));const rec=WF.rec('wf_pakura');return {d:S.wmap.s[v]-50,out:rec&&rec.out,why:S.wmap.why[v].slice()};};
  let w=0,wr=0,l=0;for(let t=0;t<60&&!(w&&wr&&l);t++){if(!w){const r=run(1,false);if(r.out==='won'||r.out==='spared'||r.out==='killed'){if(r.d<7)fail('a win must add >=7, got '+r.d);if(!r.why.some(x=>/won there/.test(x)))fail('win reason missing');w=1;}}
    if(!wr){const r=run(2,false);if(r.out==='won'||r.out==='spared'||r.out==='killed'){if(r.d<9)fail('a risky win must add >=9, got '+r.d);wr=1;}}
    if(!l){const r=run(1,true);if(r.out==='lost'){if(r.d!==-6)fail('a loss must be -6, got '+r.d);if(!r.why.some(x=>/beaten/.test(x)))fail('loss reason missing');l=1;}}}
  if(!(w&&wr&&l))fail('could not observe win/risky win/loss ('+w+wr+l+')');
  S=revive(S);strong(S);const b=WF.build(w2,40,[]);const rear=b.choices[b.choices.length-1];if(!/rear/.test(rear.text))fail('rear button '+rear.text);const snap=Object.assign({},S.wmap.s);rear.fn();for(const x of FR(w2))if(S.wmap.s[x]!==Math.max(0,snap[x]-2))fail('rear should slip -2 on '+x);
  S.rank='kage';const b2=WF.build(w2,40,[]);const hq=b2.choices[b2.choices.length-1];if(!/war room/.test(hq.text))fail('HQ button');const s2=Object.assign({},S.wmap.s);let lo=FR(w2)[0];for(const x of FR(w2))if(s2[x]<s2[lo])lo=x;hq.fn();if(S.wmap.s[lo]!==Math.min(100,s2[lo]+3))fail('HQ should reinforce the weakest front');
  console.log('wmap 4: win >=+7 (risky >=+9), loss -6, rear -2 on every front, HQ +3 on the weakest front: OK');}
// 5. kill / spare nudge the front, and the shift line says why
{let S=life('village_konoha','jonin',40,70);strong(S);S.killed={};let okK=0,okS=0;const v='village_suna',F={f:WF.by.wf_pakura,p:WF.prof(WF.by.wf_pakura,40)};
  for(let t=0;t<80&&!(okK&&okS);t++){const mode=okK?'spare':'kill';ctx.SL_KS=mode;S=revive(S);strong(S);delete S.wf;delete S.ks;S.killed={};WM.ensure(w2);S.wmap.y=0;WM.step(w2,40);S.wmap.s[v]=40;S.wmap.base[v]=40;
    spied(()=>WF.mission(w2,F,v,40,1));const rec=WF.rec('wf_pakura');
    if(mode==='kill'&&S.killed.wf_pakura!=null){if(S.wmap.s[v]<40+7+4)fail('win+kill should add >=11, got '+(S.wmap.s[v]-40));if(!S.wmap.why[v].some(x=>/killed/.test(x)))fail('kill reason missing');okK=1;}
    if(mode==='spare'&&rec&&rec.out==='spared'){if(S.wmap.s[v]<40+7+2)fail('win+spare should add >=9, got '+(S.wmap.s[v]-40));if(!S.wmap.why[v].some(x=>/spared/.test(x)))fail('spare reason missing');okS=1;}}
  ctx.SL_KS=undefined;if(!okK||!okS)fail('could not exercise kill ('+okK+') and spare ('+okS+')');
  console.log('wmap 5: killing a named foe nudges the front (+4 on top of the win), sparing +2, reasons recorded: OK');}
// 6. shift line + modal over several years
{const S=life('village_konoha','chunin',40);strong(S);WM.ensure(w2);WM.step(w2,40);S.wmap.s.village_iwa=50;S.wmap.base.village_iwa=50;WM.nudge('village_iwa',9,'you won there');S.wmap.s.village_kumo-=0;WM.nudge('village_kumo',-5,'no reinforcements from you');S.by=21;WM.step(w2,41);
  const t=WM.summary(S.wmap);if(!/Iwa ▲/.test(t)&&!/Iwa ▼/.test(t)&&!/Iwa/.test(t))fail('shift line misses Iwa: '+t);if(!/you won there/.test(t)||!/no reinforcements/.test(t))fail('reasons missing: '+t);
  console.log('wmap 6: shift line names the fronts and why ('+t.slice(0,110)+'…): OK');}
// 7. war end: result from the average, logged, hook guarded and called once with the right payload
{for(const [avg,exp] of [[70,'win'],[30,'loss'],[50,'draw'],[55,'win'],[45,'loss']]){const S=life('village_konoha','chunin',w2.e);WM.ensure(w2);WM.step(w2,w2.e);for(const v of FR(w2)){S.wmap.s[v]=avg;}
    const calls=[];ctx.WM={onWarEnd:p=>calls.push(p),kageBoss(){}};S.by=w2.e+1-20;const logN=S.log?S.log.length:0;ctx.warsYear();
    if(calls.length!==1)fail('onWarEnd calls '+calls.length);const c=calls[0];if(c.war!=='ww2'||c.winner!==exp||c.year!==w2.e||typeof c.fronts!=='object'||Object.keys(c.fronts).length!==FR(w2).length)fail('payload '+JSON.stringify(c));
    if(!S.wmap.done||S.wmap.last.winner!==exp)fail('result not stored');ctx.warsYear();if(calls.length!==1)fail('onWarEnd fired twice');
    if(!JSON.stringify(S.log||[]).includes('front average'))fail('end not logged');}
  ctx.WM=undefined;{const S=life('village_konoha','chunin',w2.e);WM.ensure(w2);WM.step(w2,w2.e);S.by=w2.e+1-20;ctx.warsYear();if(!S.wmap.done)fail('no-WM end failed');}
  ctx.WM={onWarEnd(){throw new Error('boom');}};{const S=life('village_konoha','chunin',w2.e);WM.ensure(w2);WM.step(w2,w2.e);S.by=w2.e+1-20;ctx.warsYear();}ctx.WM=undefined;
  console.log('wmap 7: war end result from the front average (win>=55, loss<=45), logged once, WM.onWarEnd guarded and called once: OK');}
// 8. kageBoss hook: only when the front's Kage is alive, guarded
{const S=life('village_konoha','chunin',40);strong(S);const calls=[];ctx.WM={kageBoss:(v,k,o)=>calls.push([v,k&&k.f&&k.f.id,o])};
  spied(()=>WF.go(w2,40,'village_iwa',null,1));if(calls.length!==1||calls[0][0]!=='village_iwa'||calls[0][1]!=='char_onoki_tsuchikage')fail('kageBoss on Iwa '+JSON.stringify(calls));
  calls.length=0;spied(()=>WF.go(w2,40,'village_ame',null,1));if(WF.kageFoe(w2,'village_ame',40)&&!calls.length)fail('ame kage missing');if(!WF.kageFoe(w2,'village_ame',40)&&calls.length)fail('boss call without a Kage');
  (S.killed=S.killed||{}).char_onoki_tsuchikage=39;calls.length=0;spied(()=>WF.go(w2,40,'village_iwa',null,1));if(calls.length)fail('kageBoss for a dead Kage');
  ctx.WM=undefined;spied(()=>WF.go(w2,40,'village_iwa',null,1));ctx.WM={};spied(()=>WF.go(w2,40,'village_iwa',null,1));ctx.WM=undefined;
  console.log('wmap 8: WM.kageBoss only when the front Kage is alive; absent/empty WM is safe: OK');}
// 9. random lives across wars: no errors, map stays valid, results logged, modal HTML valid
{let modals=0,ends=0;ctx.WM={onWarEnd:()=>{ends++;}};MODALS.length=0;W.spy(m=>{if(/Choose your front/.test(m.title||'')){modals++;if(!/class="wmap"/.test(m.html||''))fail('front modal without map');}});
  for(let L=0;L<12;L++){const v=VS[L%6],era=[w1,w2,w3][L%3],by=era.s-14-(L%4);G.newLife({name:'R'+L,clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:by});
    for(let i=0;i<60&&G.state().alive&&G.state().age<60;i++){G.state().health=Math.max(G.state().health,60);if(Math.random()<0.5)G.mission(['D','C','B'][i%3]);G.ageUp();const m=G.state().wmap;if(m)for(const k of Object.keys(m.s))if(!(m.s[k]>=0&&m.s[k]<=100))fail('strength out of range');}
    const s=G.state();if(s.wmap&&JSON.stringify(s.wmap).length>1500)fail('S.wmap too big '+JSON.stringify(s.wmap).length);}
  ctx.WM=undefined;if(!modals)fail('no front modals ran');
  console.log('wmap 9: 12 random lives ran ('+modals+' front modals with a map, '+ends+' war ends reported), S.wmap always valid and small: OK');}
console.log('SMOKE WMAP OK');
