// ttf (take the field): named war enemies per front, young versions, front choice, Met records + memory. Usage: NODE_PATH=... node smoke-wfoe.js   (reads ../index.html when run from <app>/tools)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=fs.existsSync(path.join(__dirname,'index.html'))?__dirname:path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(seed,headless=true){const els={},store=Object.assign({},seed||{});const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=headless;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return {ctx,store};}
const fail=m=>{throw new Error('ttf: '+m);};
const {ctx,store}=makeCtx();const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,W=ctx.SLWars,P4=ctx.P4,WF=ctx.WF,KS=ctx.KS,CA=ctx.CA;
if(!WF||!WF.foes)fail('WF missing (is the WFOE bundle line present?)');
const [w1,w2,w3]=W.list;const WARS=[w1,w2,w3];
const MODALS=[];W.spy(m=>MODALS.push(m));
const rnd0=Math.random;const withR=(v,f)=>{Math.random=()=>v;try{return f();}finally{Math.random=rnd0;}};
function life(v,rank,y,lvl){G.newLife({name:'Z',clan:v==='village_iwa'?'clanless':'clan_senju',village:v,by:0});const S=G.state();S.by=y-20;S.age=20;S.rank=rank||'chunin';S.level=lvl||20;S.alive=true;S.health=100;W.ensure(S);return S;}
function revive(S0){if(G.state()===S0&&S0.alive){S0.health=100;return S0;}const n=life(S0.village,'jonin',S0.by+S0.age,70);Object.keys(n.stats).forEach(k=>n.stats[k]=100);n.wf=S0.wf;n.killed=S0.killed||{};n.ks=S0.ks;return n;} // fights can kill the test player: carry the war memory to a new life
const VS=['village_konoha','village_iwa','village_kumo','village_kiri','village_suna','village_ame'];

function spied(fn){MODALS.length=0;fn();return MODALS.map(m=>m.combatSpec).filter(Boolean);}
const WM=WF.wm,TT=WF.ttf;if(!TT)fail('WF.ttf missing');const FR=w=>WF.fronts(w);
function strong(S){Object.keys(S.stats).forEach(k=>S.stats[k]=100);S.level=70;S.health=100;S.alive=true;}
function kage(y){const S=life('village_konoha','jonin',y,70);strong(S);S.rank='kage';if(ctx.P4&&P4.ensure)try{P4.ensure(S);}catch(e){}S.villageStanding=60;S.rep=50;return S;}
function collapse(S,w,v,n){WM.ensure(w);S.wmap.y=0;WM.step(w,w.s+4);S.wmap.y=w.s+4;S.wmap.s[v]=n;S.wmap.base[v]=n;}
// 1. option shows only for a Kage with a collapsing front
{let S=kage(40);collapse(S,w2,'village_suna',10);let b=WF.build(w2,40,[]);const tf=b.choices.filter(c=>/TAKE THE FIELD/.test(c.text));
  if(tf.length!==1||b.choices[0]!==tf[0])fail('Take the field must be the first, single option, got '+tf.length);if(!/Suna/.test(tf[0].text)||!/wm-tf/.test(b.html)||!/\+15/.test(b.html))fail('banner/label missing');
  collapse(S,w2,'village_suna',20);if(WF.build(w2,40,[]).choices.some(c=>/TAKE THE FIELD/.test(c.text)))fail('20 is not collapsing');
  collapse(S,w2,'village_suna',10);S.rank='chunin';if(WF.build(w2,40,[]).choices.some(c=>/TAKE THE FIELD/.test(c.text)))fail('non-Kage sees the option');
  S.rank='jonin';S.anbu={rank:3};if(WF.build(w2,40,[]).choices.some(c=>/TAKE THE FIELD/.test(c.text)))fail('ANBU Commander sees the option');
  S=kage(40);collapse(S,w2,'village_suna',10);for(const v of FR(w2))if(v!=='village_suna'){S.wmap.s[v]=60;}
  if(WF.build(w2,40,[]).choices.filter(c=>/TAKE THE FIELD/.test(c.text)).length!==1)fail('only the collapsing front');
  S.wmap.s.village_kiri=5;if(WF.build(w2,40,[]).choices.filter(c=>/TAKE THE FIELD/.test(c.text)).length!==2)fail('two collapsing fronts, two options');
  console.log('ttf 1: option only for a Kage, first in the list, one per collapsing front (<20), with a banner: OK');}
// 2. swing +15 win / -10 loss in a real fight; village events roll only afterwards
{let S=kage(40);const v='village_suna';let w=0,l=0;
  const run=weak=>{S=kage(40);if(weak){Object.keys(S.stats).forEach(k=>S.stats[k]=1);S.level=1;}collapse(S,w2,v,12);const b=WF.build(w2,40,[]);const tf=b.choices[0];S.wmap.s[v]=12;S.wmap.base[v]=12;const n0=S.ttf?S.ttf.n:0;
    spied(()=>tf.fn());const rec=S.wmap.s[v]-12;return {d:rec,ttf:S.ttf&&S.ttf.n>n0,why:S.wmap.why[v].slice(),alive:S.alive};};
  for(let t=0;t<80&&!(w&&l);t++){if(!w){const r=run(false);if(/took the field and won/.test(r.why.join())){if(r.d<15||r.d>19)fail('win swing must be +15 (+kill/spare 2-4), got '+r.d);if(!r.ttf)fail('S.ttf.n not counted');w=1;}}
    if(!l){const r=run(true);if(/took the field and lost/.test(r.why.join())){if(r.d>-10&&S.wmap.s[v]>2)fail('loss swing must be -10, got '+r.d);if(r.d!==-10&&r.d!==-12)fail('loss swing '+r.d);l=1;}}}
  if(!(w&&l))fail('could not observe a win ('+w+') and a loss ('+l+')');
  console.log('ttf 2: taking the field: win +15, loss -10 (real fights), counted in S.ttf.n: OK');}
// 3. village events: ~50%, one at a time, each logged with its effect; hooks behind guards
{const S=kage(40);const logs=()=>JSON.stringify(S.log||[]);const kp=[];ctx.KP={onDecision:(c,d,r)=>kp.push([c,d,r])};
  const cnt={none:0,sneak:0,council:0,defect:0,scroll:0};let st=S.villageStanding;
  for(let i=0;i<400;i++){S.alive=true;S.health=100;S.rank='kage';const s0=S.villageStanding,r0=S.rep,l0=S.lc||0,c0=kp.length;const ev=TT.away(w2,40,'village_suna','win');
    if(!S.alive)fail('a win must never kill the Kage');cnt[ev||'none']++;const added=(S.lc||0)>l0?S.log.slice(-((S.lc||0)-l0)).map(e=>e.t).join(' '):'';if(!added)fail('event '+ev+' left no log line');
    if(ev==='sneak'&&!(S.villageStanding<s0)&&s0>6)fail('sneak attack did not hit standing');if(ev==='council'&&!(S.rep<r0)&&r0>4)fail('power grab did not cost influence');
    if(ev==='council'&&!kp.slice(c0).some(k=>/power grab/.test(k[2])&&k[1]<0))fail('KP not called for the grab');if(ev==='defect'&&!kp.slice(c0).some(k=>/resented/.test(k[2])&&k[1]<0))fail('KP not called for the defection');
    if(ev==='scroll'&&!(S.ttf.scroll&&S.story.flags.scroll_stolen!=null&&S.ttf.scroll.rec===0))fail('scroll theft not recorded');
    S.villageStanding=60;S.rep=50;}
  for(const k of ['sneak','council','defect','scroll'])if(!cnt[k])fail('event never rolled: '+k);const rate=1-cnt.none/400;if(rate<0.4||rate>0.6)fail('vulnerability rate '+rate);
  ctx.KP=undefined;for(let i=0;i<60;i++){S.alive=true;TT.away(w2,40,'village_suna','win');}ctx.KP={};for(let i=0;i<60;i++){S.alive=true;TT.away(w2,40,'village_suna','win');}ctx.KP=undefined;
  console.log('ttf 3: vulnerability rolls ~'+Math.round(rate*100)+'% (sneak '+cnt.sneak+', council '+cnt.council+', defect '+cnt.defect+', scroll '+cnt.scroll+'), each logged; KP hooks only when present: OK');}
// 4. scroll recovery
{const S=kage(40);const R0=Math.random;let rec=0,lost=0;
  for(let t=0;t<40;t++){S.alive=true;S.ttf=null;S.story=null;S.ttf=TT.ensure();S.ttf.scroll={y:40,rec:0};for(let y=41;y<=48&&S.ttf.scroll.rec===0;y++){S.by=y-20;TT.year();}
    if(S.ttf.scroll.rec===1){rec++;if(S.story.flags.scroll_recovered==null)fail('no recovered flag');}else if(S.ttf.scroll.rec===-1)lost++;else fail('scroll left unresolved after 8 years');}
  if(!rec||!lost)fail('recover '+rec+' lost '+lost);S.by=40-20;S.ttf.scroll={y:40,rec:0};TT.year();if(S.ttf.scroll.rec!==0)fail('recovered in the year of the theft');
  console.log('ttf 4: stolen scroll is recovered ('+rec+'/40) or written off after 6 years ('+lost+'/40), never in the same year: OK');}
// 5. death on the field: only after a loss, succession is logged, life ends
{let died=0,survived=0;for(let i=0;i<60;i++){const S=kage(40);S.health=100;withR(0,()=>{TT.away(w2,40,'village_suna','lose');});
    if(S.alive)fail('forced roll should have killed the Kage');if(!/Fell on the field/.test(S.cause||''))fail('cause '+S.cause);const lg=JSON.stringify(S.log);if(!/Fell on the field|falls on the field/.test(lg))fail('no field-death line');if(!/voted in|succeed|dies in office/.test(lg))fail('no succession line: '+lg.slice(-400));died++;
    if(i<2&&!/Kage|Hokage/.test(lg))fail('no Kage title in the log');}
  for(let i=0;i<300;i++){const S=kage(40);S.health=100;TT.away(w2,40,'village_suna','flee');if(!S.alive)fail('only a lost fight can kill');survived++;}
  let loseDeaths=0;for(let i=0;i<400;i++){const S=kage(40);S.health=100;TT.away(w2,40,'village_suna','lose');if(!S.alive)loseDeaths++;}if(loseDeaths<20||loseDeaths>90)fail('lose death rate '+loseDeaths+'/400');
  console.log('ttf 5: Kage death only after a lost fight ('+loseDeaths+'/400), succession logged by the council vote, life ends: OK');}
// 6. old saves / junk state
{const S=kage(40);for(const junk of [null,'x',[],{n:'a',away:'q',scroll:5},{v:1,n:-4,away:[1,2],scroll:{y:'z',rec:9}}]){S.ttf=junk;const t=TT.ensure();if(!(t.n>=0)||!Array.isArray(t.away)||(t.scroll&&![0,1,-1].includes(t.scroll.rec)))fail('junk not repaired '+JSON.stringify(junk));}
  delete S.ttf;TT.year();ctx.warsYear();const t2=life('village_konoha','chunin',40);delete t2.wmap;WF.build(w2,40,[]);
  console.log('ttf 6: missing/junk S.ttf repaired, no crash without it: OK');}
// 7. random Kage lives through wars: no errors
{let opts=0,evs=0;W.spy(m=>{if(/Choose your front/.test(m.title||'')&&m.choices.some(c=>/TAKE THE FIELD/.test(c.text)))opts++;});
  for(let L=0;L<10;L++){const era=[w1,w2,w3][L%3];const S=kage(era.s+1);S.age=30;for(let y=era.s+1;y<=era.e+1&&G.state()===S&&S.alive;y++){S.by=y-S.age;S.health=100;S.rank='kage';WM.ensure(era);if(S.wmap&&S.wmap.s){for(const v of Object.keys(S.wmap.s))if(Math.random()<0.5)S.wmap.s[v]=Math.floor(Math.random()*30);}
    try{ctx.warsYear();}catch(e){fail('warsYear threw '+e.message);}if(S.ttf&&S.ttf.away)evs+=0;}
    if(S.wmap&&S.wmap.s)for(const k of Object.keys(S.wmap.s))if(!(S.wmap.s[k]>=0&&S.wmap.s[k]<=100))fail('strength range');}
  console.log('ttf 7: 10 Kage lives through the wars ran without errors ('+opts+' take-the-field offers): OK');}
console.log('SMOKE TTF OK');
