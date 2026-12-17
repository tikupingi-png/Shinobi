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
console.log('SMOKE-COUNCIL OK');
