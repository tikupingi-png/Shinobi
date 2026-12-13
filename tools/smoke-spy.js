// Spy on + story flags smoke. Usage: NODE_PATH=/workspace/shinobi/p4/pw/node_modules node smoke-spy.js [appDir]   (appDir holds a built index.html; default: ./app-spy next to this file)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.argv[2]||process.env.SPY_APP||path.join(__dirname,'app-spy');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
if(scripts.length!==2)throw new Error('expected 2 inline scripts');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
function makeCtx(){const els={},store={};
  const document={getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document,localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);return ctx;}
const fail=m=>{console.log('SPY SMOKE FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
const ctx=makeCtx(),G=ctx.ShinobiLife,SPY=ctx.SPY,KS=ctx.KS,D=ctx.SHINOBI_DATA;ok(SPY,'SPY missing');
const ANBU=()=>({rank:1,codename:'Fox',mask:'fox',missions:5,story:0});
function life(by,clan){G.newLife({name:'Spy',clan:clan||D.clans[1].id,village:'village_konoha',by:by==null?60:by});const S=G.state();
  while(S.age<24&&S.alive){G.ageUp();}S.alive=true;S.health=100;S.rank='jonin';S.level=30;S.villageStanding=70;S.village='village_konoha';S.anbu=null;S.trauma=0;S.rep=20;S.ryo=5000;S.rp=6;S.actions=4;S.stats.speed=60;S.stats.perception=60;S.stats.intelligence=60;delete S.story;SPY.ensure(S);KS.ensure(S);return S;}
function pick(n){const y=G.curYear();const l=D.chars.filter(c=>G.canonAlive(c.id,y)&&G.charMeetable(c,y)&&!KS.protectedId(c.id)&&!G.isVillageKage(c.id)&&c.clan&&c.clan!=='clanless'&&!G.isMet(c)).slice(0,40);return l;}
function meet(S,id){G.meetChar(id,'smoke');return 'c:'+id;}
// 1. hidden below ANBU, shown at ANBU+
let S=life(60);let pool=pick();ok(pool.length>=6,'not enough canon chars alive: '+pool.length);
const ids=pool.map(c=>c.id);const keys=ids.slice(0,6).map(id=>meet(S,id));
ok(!SPY.can(),'can spy below ANBU');ok(!SPY.tab().includes('data-spy='),'Spy chip shown below ANBU');ok(SPY.spy(keys[0])===false,'spy worked below ANBU');
S.anbu=ANBU();ok(SPY.can(),'cannot spy as ANBU');let tab=SPY.tab();ok(tab.includes('data-spy="'+keys[0]+'|spy"'),'Spy chip missing at ANBU');
ok(!/data-spy="c:[^"]*\|spy">🕵️ spy \(agents\)/.test(tab),'agents variant shown for plain ANBU');
console.log('1 hidden below ANBU, shown at ANBU+: OK');
// 2. Kage / Commander variant: better odds
const T0=SPY.target(keys[0]);const oa=SPY.odds(T0);ok(!oa.agents,'ANBU should not use agents');
S.anbu.rank=3;S.posts=(S.posts||[]).concat(['anbu_cmdr']);const oc=SPY.odds(T0);ok(oc.agents&&oc.catch<oa.catch&&oc.reveal>oa.reveal,'commander odds not better: '+JSON.stringify([oa,oc]));
S.anbu=null;S.posts=(S.posts||[]).filter(x=>x!=='anbu_cmdr');S.rank='kage';const ok2=SPY.odds(T0);ok(SPY.can()&&ok2.agents&&ok2.catch<oa.catch,'kage odds not better');ok(SPY.tab().includes('(agents)'),'Kage chip lacks (agents)');
S.rank='jonin';S.anbu=ANBU();
console.log('2 Kage/Commander better odds: OK (catch '+oa.catch.toFixed(2)+' -> '+oc.catch.toFixed(2)+', reveal '+oa.reveal.toFixed(2)+' -> '+oc.reveal.toFixed(2)+')');
// 3. secret revealed, stored on the person, shown on the row with follow-ups
let r=SPY.spy(keys[0],{roll:1,quiet:true,rev:0,kind:'betrayal'});ok(r&&r.sec&&r.sec.k==='betrayal','no secret revealed: '+JSON.stringify(r));
let rec=S.npc[ids[0]];ok(rec.sec&&rec.sec.rev===1&&rec.sec.tx,'secret not stored on the person');tab=SPY.tab();
ok(tab.includes('Secret:')&&tab.includes('data-spy="'+keys[0]+'|expose"')&&tab.includes('|blackmail"')&&tab.includes('|confront"')&&tab.includes('|keep"'),'secret/follow-ups not shown');
ok(!tab.includes('data-spy="'+keys[0]+'|spy"'),'spy chip still shown after reveal');
ok(S.story.flags.spied!=null&&S.story.n.spied===1,'spied flag not set');
console.log('3 secret revealed + follow-ups: OK ('+rec.sec.tx+')');
// 3b. a secret exists for every kind, and every kind's text renders
Object.keys(SPY.kinds).forEach(k=>{const T=SPY.target(keys[5]);const s=SPY.gen(T,k);ok(s.k===k&&s.tx&&s.tx.length>10,'kind '+k+' broken');});
// 4. caught: relationship down a lot, flag set, clan anger possible
const relBefore=(S.npc[ids[1]].rel=30);S.rp=6;r=SPY.spy(keys[1],{roll:0,quiet:true});ok(r&&r.caught,'not caught with roll 0');
ok(S.npc[ids[1]].rel<=relBefore-20,'relationship not lowered a lot: '+S.npc[ids[1]].rel);ok(S.story.flags.caught!=null&&S.story.n.caught===1,'caught flag missing');
let angry=0;for(let i=0;i<60;i++){const T=SPY.target(keys[2]);S.npc[ids[2]].spyY=-1;S.rp=6;S.story.angry={};S.rp=6;SPY.spy(keys[2],{roll:0,quiet:true});if(Object.keys(S.story.angry).length)angry++;}ok(angry>5&&angry<60,'clan anger never/always: '+angry);
S.story.angry={};S.story.n.caught=1;S.story.queue=[];delete S.story.flags.clanAngry;
console.log('4 caught lowers relationship, sets flag, can anger clan: OK (anger '+angry+'/60)');
// 5. expose + blackmail + keep + confront set flags
S.npc[ids[3]].spyY=-1;S.rp=6;SPY.spy(keys[3],{roll:1,quiet:true,rev:0,kind:'betrayal'});const eid=ids[3];S.npc[eid].rel=20;const st0=S.villageStanding;
ok(SPY.act(keys[3],'expose'),'expose failed');ok(S.story.flags.exposed!=null&&S.story.flags.traitorExposed!=null,'expose flags missing');ok(S.villageStanding>st0,'standing not up');
ok(S.story.exl[eid]!=null,'traitor not arrested/exiled');ok(!G.canonAlive(eid)&&!G.peopleLists().known.some(x=>x.id===eid),'exposed traitor still in the world');
ok(S.story.queue.some(q=>q.k==='revenge'),'no revenge queued');ok(S.npc[eid].sec.st==='exposed','secret state');
S.rp=6;SPY.spy(keys[4],{roll:1,quiet:true,rev:0,kind:'affair'});const ry=S.ryo;ok(SPY.act(keys[4],'blackmail',{mode:'ryo',roll:0}),'blackmail failed');ok(S.ryo>ry&&S.story.flags.blackmailed!=null,'blackmail flag/ryo missing');ok(S.story.queue.some(q=>q.k==='retaliate'||q.k==='payagain'),'no blackmail follow-up');
S.rp=6;SPY.spy(keys[5],{roll:1,quiet:true,rev:0,kind:'jutsu'});ok(SPY.act(keys[5],'keep'),'keep failed');ok(S.story.flags.kept!=null&&S.story.queue.some(q=>q.k==='kept'),'keep flag/follow-up missing');
ok(SPY.act(keys[5],'confront'),'confront after keep failed');ok(S.story.flags.confronted!=null,'confront flag');
ok(!SPY.act(keys[3],'blackmail'),'blackmail on a resolved secret allowed');
console.log('5 expose / blackmail / keep / confront flags: OK');
// 5b. the blackmail prompt modal path (no mode) and failure branch
S.rp=6;SPY.spy(keys[2],{roll:1,quiet:true,rev:0,kind:'debt',free:true});S.npc[ids[2]].sec.st='new';ok(SPY.act(keys[2],'blackmail',{mode:'ryo',roll:0.99}),'blackmail fail path');ok(S.story.flags.blackmailFailed!=null,'blackmailFailed flag');
// 6. follow-ups fire within N years
S.health=100;let fired=[];const N=5;for(let i=0;i<N&&G.state().alive;i++){G.state().health=100;G.ageUp();}
fired=S.story.fired.map(f=>f.id);ok(fired.indexOf('revenge')>=0,'revenge event did not fire within '+N+' years: '+fired.join(','));
ok(fired.some(x=>x==='retaliate'||x==='payagain'),'blackmail follow-up did not fire: '+fired.join(','));ok(fired.indexOf('kept')>=0&&fired.indexOf('hero')>=0,'kept/hero did not fire: '+fired.join(','));
console.log('6 flagged follow-ups fired within '+N+' years: OK ['+fired.join(', ')+']');
// 7. each event runs, plus the conditional ones react to flags
const EVK=Object.keys(ctx.SPY.EV);ok(EVK.length+ctx.SPY.COND.length>=10,'fewer than 10 events: '+EVK.length+'+'+ctx.SPY.COND.length);
for(let rep=0;rep<25;rep++){S=G.state();S.alive=true;S.health=100;S.ryo=5000;EVK.forEach(k=>{S.health=100;S.alive=true;SPY.fire({k:k,due:0,id:keys[0],nm:'Test Target',cl:'clan_uchiha',crime:rep%2,ok:rep%3?1:0,sk:['betrayal','affair','jutsu','debt','grudge','root'][rep%6],rel:rep*8-60,lv:30});});}
// rumour after 3 catches
S=G.state();S.story.n.caught=3;S.story.flags.spyRumour=G.curYear();S.story.done={};S.story.fired=[];let f0=0;for(let i=0;i<30&&!S.story.fired.slice(f0).some(f=>f.id==='rumour');i++)SPY.year();ok(S.story.fired.slice(f0).some(f=>f.id==='rumour'),'spy rumour event never fired');
// angry clan -> clanblock, then the block bites a promotion
S.story.angry={clan_uchiha:G.curYear()-2};S.story.block={};S.story.fired=[];f0=0;for(let i=0;i<40&&!S.story.fired.slice(f0).some(f=>f.id==='clanblock');i++){S.story.block.eY=-99;SPY.year();}ok(S.story.fired.slice(f0).some(f=>f.id==='clanblock'),'clan block event never fired');
S.story.block={promo:{clan:'clan_uchiha',until:G.curYear()+2}};S.rank='chunin';S.level=40;G.promote('jonin','test');ok(S.rank==='chunin','block did not stop promotion');S.story.block={};G.promote('jonin','test');ok(S.rank==='jonin','promotion broken after block');
// spared return -> second act (ks flags), ks's own return event untouched
S.ks.sp=[{n:'Old Rival',id:'',y:G.curYear()-3,f:'rival',ret:G.curYear()-2}];S.story.fired=[];f0=0;for(let i=0;i<40&&!S.story.fired.slice(f0).some(f=>f.id==='spared');i++)SPY.year();ok(S.story.fired.slice(f0).some(f=>f.id==='spared')&&S.ks.sp[0].sv,'spared follow-up never fired');
ok(S.story.flags.sparedReturned!=null,'sparedReturned flag');
// agents report (Kage / Commander)
S.rank='kage';S.story.n.spied=3;S.story.done.agentY=-99;S.story.fired=[];f0=0;for(let i=0;i<60&&!S.story.fired.slice(f0).some(f=>f.id==='agents');i++)SPY.year();ok(S.story.fired.slice(f0).some(f=>f.id==='agents'),'agent report never fired');S.rank='jonin';
// kin revenge needs ks kills; family / partner can be spied on too
S.ks.kills=5;S.story.done={};S.story.fired=[];for(let i=0;i<80&&!S.story.fired.some(f=>f.id==='kin');i++){S.story.done.kinY=null;SPY.year();}ok(S.story.fired.some(f=>f.id==='kin'),'kin event never fired');
S.anbu=ANBU();const fam=S.family.filter(f=>f.alive&&f.age>=12)[0];if(fam){S.rp=6;const fr=SPY.spy('f:'+fam.id,{roll:1,quiet:true,rev:0,kind:'affair'});ok(fr&&fr.sec&&fam.sec&&fam.sec.rev,'family secret not stored on the relative');ok(!SPY.act('f:'+fam.id,'blackmail'),'blackmailing family allowed');ok(SPY.act('f:'+fam.id,'confront'),'confront relative');}
console.log('7 '+(EVK.length+ctx.SPY.COND.length)+' events (queued '+EVK.length+' + flag-driven '+ctx.SPY.COND.length+') run, react to flags, block bites: OK');
// 8. old saves load
const t1=life(60);const raw=JSON.parse(JSON.stringify(t1));delete raw.story;delete raw.ks;delete raw.killed;
ctx.localStorage.setItem('shinobiLifeSave_v2',JSON.stringify(raw));const L=G.state();SPY.ensure(L);ok(L.story&&L.story.flags&&Array.isArray(L.story.queue),'ensure on an old save');
['junk',5,null,[],{flags:7,queue:'x',n:3}].forEach(j=>{L.story=j;SPY.ensure(L);ok(Array.isArray(L.story.queue)&&typeof L.story.flags==='object','junk story not repaired: '+JSON.stringify(j));});
L.anbu=ANBU();SPY.year();SPY.tab();SPY.card();console.log('8 old save (no story) loads, junk story repaired: OK');
// 9. 12 random lives, no errors
let errs=0,spies=0,acts=0,fires=0;const clans=D.clans.filter(c=>c.id!=='clanless');
for(let n=0;n<12;n++){G.newLife({name:'R'+n,clan:clans[(n*5)%clans.length].id,village:'village_konoha',by:n%2?60:75});const s=G.state();
  for(let i=0;i<55&&G.state().alive;i++){const q=G.state();try{if(q.age>=14&&Math.random()<0.7){G.mission(['D','C','B'][i%3]);}
    if(q.age>=18){const pl=G.peopleLists();pl.alive.slice(0,25).forEach(c=>{if(Math.random()<0.15)G.meetChar(c.id,'smoke');});}
    if(q.age>=18&&!q.anbu&&q.age<=40&&Math.random()<0.4){q.anbu=ANBU();}if(q.age>=40&&Math.random()<0.2)q.rank='kage';
    if(q.anbu||q.rank==='kage'){q.rp=6;const kn=G.peopleLists().known;for(let j=0;j<3&&kn.length;j++){const c=kn[Math.floor(Math.random()*kn.length)];const rr=SPY.spy('c:'+c.id);if(rr&&rr.sec){spies++;const a=['expose','blackmail','confront','keep'][Math.floor(Math.random()*4)];if(SPY.act('c:'+c.id,a,a==='blackmail'?{mode:Math.random()<0.5?'ryo':'favour'}:undefined))acts++;}}
      SPY.tab();}
    q.health=100;q.alive=true;G.ageUp();fires=q.story?q.story.fired.length:0;}catch(e){errs++;console.log('ERR life '+n+' age '+q.age+': '+(e&&e.stack||e).toString().slice(0,300));}}}
ok(errs===0,errs+' errors in random lives');console.log('9 12 random lives: OK ('+spies+' secrets, '+acts+' actions, last life fired '+fires+' events)');
console.log('SPY SMOKE OK');
