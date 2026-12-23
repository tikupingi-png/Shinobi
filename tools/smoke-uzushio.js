// v0.2.28: Uzumaki events must not talk about Uzushio's fall before it happens (v0.3.8: fall = 3 years into the Second Shinobi World War).
// Usage: node tools/smoke-uzushio.js   (reads ../index.html)
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;}};}
const els={},store={},ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA;const fail=m=>{console.error('SMOKE-UZUSHIO FAIL: '+m);process.exit(1);};
const FALL=/fall|survivor|fallen|burn Uzushio|homeland|memorial/i;
const fy=G.uzFallYear();const ww2=ctx.SLWars&&ctx.SLWars.list?ctx.SLWars.list[1]:null;
if(!(fy===47&&(!ww2||ww2.s+3===fy)))fail('fall year '+fy+' vs WW2 start+3 '+(ww2&&ww2.s)); // v0.3.8: Uzushio falls during the Second War
const uz=D.clans.find(c=>c.id==='clan_uzumaki');const orig=uz.events.find(e=>e.id==='ev_uzumaki_02_whirlpool_oath');
if(!/Uzushio's fall/.test(orig.desc))fail('data.js oath text changed?');
// 1. founding-era Uzushio Uzumaki child: every year before the fall, no post-fall text in any picked event
let seenPre=0,picks=0;
for(let life=0;life<40;life++){G.newLife({name:'U'+life,clan:'clan_uzumaki',village:'village_uzushio',by:8+life%6,sex:life%2?'m':'f'});const S=G.state();
  for(let age=S.age;age<=fy;age++){S.age=age;const y=G.curYear();S.done={};
    for(let k=0;k<30;k++){const e=G.pickClanEvent();if(!e)continue;picks++;const txt=e.name+' '+e.desc;
      if(y<=fy&&FALL.test(txt))fail('year '+y+' (before/at the fall '+fy+') shows post-fall text: '+e.id+': '+e.desc);
      if(e.id==='ev_uzumaki_02_whirlpool_oath'&&y<=fy){seenPre++;if(!/protect Uzushio/.test(e.desc)||e.name!=='The Whirlpool Oath'||e.choices.length!==orig.choices.length)fail('pre-fall oath variant wrong: '+JSON.stringify(e));}}}
  // play the years through too (runClanEvent path), no crash
  for(let i=0;i<5&&S.alive;i++)G.ageUp();}
if(!seenPre)fail('pre-fall oath never offered');
console.log('uzushio 1: founding-era Uzushio Uzumaki, years 0-'+fy+': no post-fall text in '+picks+' picked events; pre-fall oath offered '+seenPre+'x: OK');
// 2. after the fall: original text
let seenPost=0;
G.newLife({name:'P',clan:'clan_uzumaki',village:'village_konoha',by:fy-11,sex:'m'});const S=G.state();S.age=12;S.done={};
if(G.curYear()<=fy)fail('setup year');
for(let k=0;k<200;k++){const e=G.pickClanEvent();if(e&&e.id==='ev_uzumaki_02_whirlpool_oath'){seenPost++;if(e.desc!==orig.desc)fail('post-fall oath not the original text');}}
if(!seenPost)fail('post-fall oath never offered');
console.log('uzushio 2: after year '+fy+' the original Whirlpool Oath ('+seenPost+'x) is shown: OK');
console.log('SMOKE-UZUSHIO OK');
