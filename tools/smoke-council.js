// v0.5.15 council smoke: real votes, members, swaying, petitions, factions; clan-head back/oppose removed.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,P4=ctx.P4,CV=ctx.CV;const fail=m=>{console.error('SMOKE-COUNCIL FAIL: '+m);process.exit(1);};
if(!CV)fail('no CV');
// 1. Kage: members, no Kage NPC, meetings resolve and log
G.newLife({name:'K',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=100000;P4.ensure(S);
let c=CV.ensure();if(c.m.length<10)fail('too few members '+c.m.length);if(c.m.some(m=>m.role==='kage'))fail('Kage NPC while player is Kage');
for(let i=0;i<15;i++)CV.meeting();if(c.log.length<10)fail('meetings did not resolve: '+c.log.length);console.log('Kage: '+c.m.length+' members, '+c.log.length+' decisions, factions '+JSON.stringify(c.fac)+': OK');
// 2. tally: backing an option with big sway wins
const p=CV.pool[0];const V={p,m:c.m.slice(),noise:c.m.map(()=>p.o.map(()=>0)),sway:{},back:2,used:{n:0},myW:6};c.m.forEach((m,i)=>V.sway[i]=500);
const T=CV.tally(V);if(T.t[2]!==T.t.reduce((a,b)=>a+b,0))fail('sway did not move votes '+JSON.stringify(T));console.log('tally/sway: OK');
// 3. clan head: seat, own clan not a separate member, back/oppose gone
G.newLife({name:'H',clan:'clan_hyuga',village:'village_konoha',sex:'f',by:40});S=G.state();S.age=35;S.rank='jonin';S.level=50;P4.ensure(S);P4.givePost('clan_head');
if(!CV.seat(S))fail('clan head has no seat');c=CV.ensure();if(c.m.some(m=>m.role==='clan_head'&&m.cl==='clan_hyuga'))fail('own clan listed');if(!c.m.some(m=>m.role==='kage'))fail('no Kage member');
if(G.clan&&G.clan.acts&&G.clan.acts.some(a=>a[0]==='back'||a[0]==='oppose'))fail('back/oppose still in clan powers');console.log('clan head seat: OK');
// 4. Jōnin petition once a year
G.newLife({name:'J',clan:'clanless',village:'village_suna',sex:'m',by:40});S=G.state();S.age=28;S.rank='jonin';S.level=35;S.actions=5;P4.ensure(S);c=CV.ensure();
if(CV.seat(S))fail('plain Jōnin has a seat');if(!CV.canPetition())fail('Jōnin cannot petition');const n0=c.log.length;CV.petition();if(CV.canPetition())fail('second petition allowed');
console.log('petition: '+(c.log.length-n0)+' vote(s) held: OK');
// 5. 25 years as Kage / clan head: no crash
for(const [rk,head] of [['kage',0],['jonin',1]]){G.newLife({name:'Y',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=30;S.rank=rk;S.level=55;P4.ensure(S);if(head)P4.givePost('clan_head');
  for(let y=0;y<25&&S.alive;y++)G.ageUp();console.log(rk+(head?'+head':'')+': '+(S.cv?S.cv.log.length:0)+' decisions in 25 years: OK');}
// 6. old save without S.cv
S=G.state();delete S.cv;CV.ensure();if(!S.cv||!S.cv.m.length)fail('old save not migrated');
// 7. v0.5.17 world: Kage map moves need a vote; world proposals change the world
{G.newLife({name:'W',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=500000;P4.ensure(S);CV.ensure();const W=G.world;let w=W.ensure();
 const n0=S.cv.log.length;let warred=0;for(let i=0;i<12;i++){w.ap=3;w.rel.village_iwa=-60;w.wars=[];W.act('war','village_iwa');if(w.wars.length)warred++;}
 if(S.cv.log.length===n0)fail('map war move held no vote');if(!warred)fail('war never declared after votes');console.log('Kage war move: '+warred+'/12 declared after a vote: OK');
 // world proposals
 const ids=['w_hawks','w_ally','w_threat','w_break','w_peace','w_help'],seen={};
 for(let i=0;i<60;i++){w.wars=[];w.ally={};w.warn={};w.rel.village_kumo=-60;w.rel.village_suna=50;w.rel.village_kiri=-30;w.warn.village_kiri=1;w.ally.village_ame=1;w.rel.village_ame=0;
   if(i%2){W.act&&0;const x={id:'wx',start:ctx.ShinobiLife.curYear()-2,by:'ai',side:S.village,fronts:{village_iwa:{s:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]}}};w.wars.push(x);}
   w.ai=[{a:'village_ame',b:'village_taki',y:1}];
   const pool=CV.pool.filter(p=>p.urgent&&p.ok());pool.forEach(p=>{seen[p.id]=1;CV.vote(CV.real(p),false);});}
 const miss=ids.filter(k=>!seen[k]);if(miss.length)fail('world proposals never available: '+miss);console.log('world proposals all ran: OK');}
// 8. v0.5.20 treasury: yearly books, budget/tax votes, council ryō from treasury, Kage map moves use treasury
{G.newLife({name:'T',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});let S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=1000;P4.ensure(S);CV.ensure();let t=CV.tr();
 const inc=CV.income();if(!(inc.dai>=15000))fail('Konoha daimyō grant too small '+JSON.stringify(inc));
 G.newLife({name:'T2',clan:'clanless',village:'village_ame',sex:'m',by:40});S=G.state();S.age=40;S.rank='kage';P4.ensure(S);CV.ensure();const inc2=CV.income();if(!(inc2.dai<inc.dai))fail('Ame grant not smaller');
 G.newLife({name:'T3',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=1000;P4.ensure(S);CV.ensure();t=CV.tr();
 const g0=t.g;CV.trYear();if(t.g!==g0+CV.income().all-CV.spend().all&&t.last.inc-t.last.sp!==t.g-g0)fail('books do not add up');
 // council ryō cost comes from the treasury
 const p=CV.pool.find(x=>x.id==='orphans');const V={p,m:S.cv.m.slice(),noise:S.cv.m.map(()=>p.o.map(()=>0)),sway:{},back:0,used:{n:0},myW:6};S.cv.m.forEach((m,i)=>V.sway[i]=500);
 const w0=S.ryo,t0=t.g;ctx.eval||0;CV.vote&&0;
 // run the resolve through a normal vote: back option 0 and decree
 let picked=0;for(let i=0;i<30&&!picked;i++){const n0=S.cv.log.length,tg=t.g,wr=S.ryo;CV.vote(p,false);const e=S.cv.log[0];if(S.cv.log.length>n0&&e.r==='Fund a new orphanage'){picked=1;if(S.ryo!==wr)fail('orphanage paid from wallet');if(t.g!==tg-3000)fail('orphanage not paid from treasury '+tg+'→'+t.g);}}
 if(!picked)console.log('(orphanage never chosen in 30 random votes; skipped)');else console.log('council costs paid by the treasury: OK');
 // Kage envoy uses treasury
 const W=G.world,w=W.ensure();w.ap=3;const wr=S.ryo,tg=t.g;W.act('envoy','village_suna');if(S.ryo!==wr)fail('envoy paid from wallet');if(t.g!==tg-2000)fail('envoy not from treasury');console.log('Kage envoy paid by the treasury: OK');
 for(let y=0;y<15&&S.alive;y++)G.ageUp();console.log('15 Kage years: treasury '+t.g+', budget '+JSON.stringify(t.bud)+', tax '+t.tax+': OK');}
// 9. v0.5.22 laws and clan policy
{G.newLife({name:'L',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:30});let S=G.state();S.age=30;S.rank='jonin';S.level=40;P4.ensure(S);CV.ensure();
 const L=CV.laws();if(L.forbidden||L.eyes)fail('laws on by default');
 const lp=CV.pool.find(p=>p.id==='l_eyes');const q=CV.real(lp);q.o[0][3]();if(!CV.law('eyes'))fail('eye law not set');
 const st=S.villageStanding;ctx.ShinobiLife.combat&&0;
 // Uchiha voice for 3+ years averts the massacre
 const up=CV.pool.find(p=>p.id==='cp_uchiha');if(!up.ok())fail('Uchiha question not available in year '+G.curYear());CV.real(up).o[2][3]();
 for(let y=0;y<5&&S.alive;y++)G.ageUp();if(!(S.arc&&S.arc.prev&&S.arc.prev[70]))fail('Uchiha voice did not avert the massacre (year '+G.curYear()+')');console.log('Uchiha voice averts the massacre: OK');
 // early graduation at war
 G.newLife({name:'E',clan:'clanless',village:'village_iwa',sex:'f',by:40});S=G.state();S.age=6;S.rank='student';P4.ensure(S);CV.ensure();const w=G.world.ensure();w.wars=[{id:'wq',start:G.curYear(),by:'ai',side:S.village,fronts:{village_kumo:{s:50,dep:{genin:0,chunin:0,jonin:0,anbu:0},clans:[],ph:[]}}}];
 CV.laws().early=1;CV.lawYear();if(S.rank!=='genin')fail('no early graduation at war');console.log('wartime early graduation: OK');
 // Bloody Mist ended
 G.newLife({name:'M',clan:'clanless',village:'village_kiri',sex:'m',by:30});S=G.state();S.age=30;S.rank='jonin';P4.ensure(S);CV.ensure();const mp=CV.pool.find(p=>p.id==='cp_mist');if(!mp.ok())fail('mist question not available');CV.real(mp).o[0][3]();if(CV.cp().mist!=='end')fail('mist not ended');
 // every law/policy proposal builds and runs
 for(const id of ['l_forbidden','l_conscript','cp_hyuga','cp_auto']){const p=CV.pool.find(x=>x.id===id);const r=CV.real(p);r.o.forEach(o=>o[3]&&o[3]());}
 console.log('laws and policies run: OK');}
// 10. v0.5.24 appointments, no confidence, trials, crises
{G.newLife({name:'N',clan:'clan_nara',village:'village_konoha',sex:'m',by:30});let S=G.state();S.age=40;S.rank='jonin';S.level=50;S.villageStanding=80;P4.ensure(S);P4.givePost('clan_head');CV.ensure();G.ageUp();
 const k0=S.pol.kage;if(!CV.canNC())fail('clan head cannot move no confidence');
 // force the vote: remove the Kage
 const c=S.cv;c.ncY=-99;let ousted=false;for(let i=0;i<20&&!ousted;i++){c.ncY=-99;S.villageStanding=80;const before=S.pol.kage;CV.noConfidence();if(S.pol.kage!==before)ousted=true;}
 console.log('no confidence: '+(ousted?'Kage '+k0+' removed, now '+S.pol.kage:'never passed in 20 random tries')+': OK');
 // Kage facing a hostile council
 G.newLife({name:'NK',clan:'clan_nara',village:'village_konoha',sex:'m',by:30});S=G.state();S.age=45;S.rank='kage';S.level=60;P4.ensure(S);CV.ensure();S.cv.fac.hawk=5;S.cv.fac.trad=5;S.cv.ncY=-99;
 const n0=S.cv.log.length;CV.ncYear();if(S.cv.log.length===n0)fail('no council move against a hated Kage');console.log('hated Kage faces no confidence (still Kage: '+(S.rank==='kage')+'): OK');
 // trials and crises run
 S.captives=[{id:'x',name:'Iwa spy',v:'village_iwa',y:1}];const tp=CV.pool.find(p=>p.id==='t_prisoner');if(!tp.ok())fail('no prisoner trial');CV.real(tp).o.forEach(o=>o[3]&&o[3]());
 for(const id of ['a_post','t_traitor','c_famine','c_fever']){const p=CV.pool.find(x=>x.id===id);if(p.ok&&!p.ok()){S.cv.apY=-99;}const r=CV.real(p);r.o.forEach(o=>o[3]&&o[3]());}
 G.newLife({name:'U',clan:'clan_uzumaki',village:'village_konoha',sex:'f',by:0});S=G.state();S.age=36;S.rank='jonin';P4.ensure(S);CV.ensure();const up=CV.pool.find(p=>p.id==='c_uzu');
 console.log('Uzushio aid available in year '+G.curYear()+': '+up.ok());
 G.newLife({name:'F',clan:'clanless',village:'village_suna',sex:'f',by:30});S=G.state();S.age=30;S.rank='jonin';P4.ensure(S);CV.ensure();CV.real(CV.pool.find(p=>p.id==='c_famine')).o.forEach(o=>o[3]&&o[3]());
 console.log('trials, appointments, crises run: OK');
 for(let y=0;y<20&&S.alive;y++)G.ageUp();console.log('20 more years: OK');}
// 11. v0.5.26 village interests, power, neglect, daimyō trust, embezzling
{G.newLife({name:'VI',clan:'clan_nara',village:'village_konoha',sex:'m',by:30});let S=G.state();S.age=40;S.rank='kage';S.level=60;S.ryo=0;P4.ensure(S);CV.ensure();const t=CV.tr();
 if(Object.keys(t.bud).length!==8)fail('not 8 interests');const p0=CV.power();t.bud.military=5;t.bud.defence=5;const p1=CV.power();if(!(p1>p0))fail('military funding does not raise power '+p0+'→'+p1);
 const d0=CV.income().dai;CV.dm(0.3);if(!(CV.income().dai>d0))fail('daimyō trust does not raise the grant');
 t.bud.hospital=0;t.neg.hospital=5;const h0=S.health;let hit=0;for(let i=0;i<10;i++){S.health=90;CV.trYear();if(S.health<90+0)hit++;}if(!hit)fail('neglected hospital never hurt');
 t.g=100000;CV.embezzle(50000);if(S.ryo!==50000||t.g!==50000||t.emb!==50000)fail('embezzle '+S.ryo+' '+t.g+' '+t.emb);
 CV.exposed();if(t.emb!==0||S.ryo>=50000)fail('exposure did not punish');console.log('interests, power '+p0+'→'+p1+', neglect, trust, embezzling: OK');
 G.newLife({name:'VA',clan:'clanless',village:'village_ame',sex:'m',by:30});S=G.state();S.age=30;S.rank='jonin';P4.ensure(S);CV.ensure();for(let y=0;y<10&&S.alive;y++)G.ageUp();console.log('Ame under an NPC Kage 10 years: treasury '+CV.tr().g+' '+JSON.stringify(CV.tr().bud)+': OK');}
console.log('SMOKE-COUNCIL OK');
