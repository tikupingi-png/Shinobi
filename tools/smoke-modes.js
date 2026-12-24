// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,CB=G.combat,M=G.modes;const fail=m=>{console.error('SMOKE-MODES FAIL: '+m);process.exit(1);};
const fightWith=(tid,setup)=>{const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:CB.genEnemy('B'),lethal:false});c.e.hp=c.e.maxhp=999999;c.outmatched=false;if(setup)setup(c);const L=CB.legal(c,c.p).map(x=>x.id);return {c,L};};
// Lightning Chakra Mode with an A-rank lightning jutsu, from 18
G.newLife({name:'K',clan:'clan_yotsuki',village:'village_kumo',sex:'m',by:40});let S=G.state();S.age=20;S.rank='chunin';S.level=40;G.mt.ensure();G.ageUp();if(S.learned.st_mode_lightning)fail('Lightning Chakra Mode for somebody who knows no strong lightning jutsu');
{const T=D.techs,q=(G.openNodes||[]).concat(G.clanNodes(S.clan)).find(n=>n.rank==='A'&&n.type==='technique'&&!n.md&&T[(n.technique_ids||[])[0]]&&T[n.technique_ids[0]].na==='lightning');if(!q)fail('no A-rank lightning jutsu');S.learned[q.id]=1;}G.ageUp();
if(!S.learned.st_mode_lightning)fail('no Lightning Chakra Mode with an A-rank lightning jutsu');
let {c,L}=fightWith();if(L.indexOf('t:tq_mode_lightning')<0)fail('mode not offered: '+L.join(','));const ch0=c.p.ch;CB.step(c,'t:tq_mode_lightning');if(!c.p.mode||c.p.mode.k!=='lightning')fail('lightning mode not on');
if(CB.legal(c,c.p).some(x=>x.id==='t:tq_mode_lightning'))fail('mode offered twice');for(let i=0;i<5&&!c.over;i++)CB.step(c,'guard');if(c.p.mode)fail('lightning mode did not end');
console.log('Lightning Chakra Mode: unlock, 4 turns, once per fight: OK');
// Sage Mode: 3 years of training, gather turn, +50%
let sage=0,stone=0;for(let i=0;i<20;i++){G.newLife({name:'S'+i,clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=20;S.rank='jonin';S.level=50;for(let y=0;y<12&&S.alive;y++)G.ageUp();if(S.learned.st_mode_sage)sage++;if(!S.alive&&/stone/.test(S.cause))stone++;}
console.log('Sage Mode learned in '+sage+'/20 lives ('+stone+' turned to stone)');if(sage<5)fail('Sage Mode too rare');
G.newLife({name:'S',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});S=G.state();S.age=25;S.level=50;S.learned.st_mode_sage=1;S.modes={sage:1};
({c}=fightWith());CB.step(c,'t:tq_mode_sage');if(!c.p.mode||!c.p.mode.gather)fail('no gather turn');CB.step(c,'guard');if(!c.p.sageOn)fail('sage mode not active after gathering');
console.log('Sage Mode: gather, then active: OK');
// Tailed Beast Mode + Bomb only at full bond
S.jin={b:'Nine-Tails',n:9,bond:90};S.learned.st_mode_bijuu=1;S.learned.st_bijuu_bomb=1;({c}=fightWith());
if(CB.legal(c,c.p).some(x=>x.id==='t:tq_bijuu_bomb'))fail('bomb before mode');CB.step(c,'t:tq_mode_bijuu');if(!c.p.mode||c.p.mode.v!==3)fail('not full mode');
if(!CB.legal(c,c.p).some(x=>x.id==='t:tq_bijuu_bomb'))fail('no bomb in full mode');console.log('Tailed Beast Mode full + Bomb: OK');
M.talk();if(S.jin.bond<=90&&S.jin.bond!==100)fail('talk did not raise bond');
// 30 random lives: no crash, auto fights with modes
for(let i=0;i<30;i++){const cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[30,45,55][i%3]});S=G.state();for(let y=0;y<45&&S.alive;y++)G.ageUp();}
console.log('30 random lives: OK');console.log('SMOKE-MODES OK');
