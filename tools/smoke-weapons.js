// v0.5.53 weapons: arsenal, grades, weapon/tool moves in fights, loot. ~1 min.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,WN=ctx.WN;const fail=m=>{console.error('SMOKE-WEAPONS FAIL: '+m);process.exit(1);};
if(!WN)fail('no WN api');
// 1. graduation gives a starter kit
G.newLife({name:'A',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:40});let S=G.state();
for(let i=0;i<14&&S.alive;i++){G.ageUp();S.health=100;}
let w=WN.ensure();if(S.rank==='child'||S.rank==='student'){S.rank='genin';w=WN.ensure();}
if(!w.own.length||!WN.eq())fail('no starter weapon');if(!(w.tl.shuriken>0))fail('no shuriken');
console.log('starter: '+WN.eq().n+' +'+WN.eq().atk+'% · tools '+JSON.stringify(w.tl)+' carried '+w.ts);
// 2. fighter gets weapon move + tool moves + perks
let it=WN.make('fan',3);WN.gain(it,true);if(WN.eq().id!==it.id)fail('better weapon not equipped');
let f=WN._t.pf();const names=f.moves.map(m=>m.name);
if(!names.some(n=>/Gale Swat/.test(n)))fail('no weapon move: '+names.slice(-4));if(!names.some(n=>/Shuriken Volley/.test(n)))fail('no tool move');if(f.wnNin!==0.08)fail('fan perk missing');
console.log('moves added: '+names.filter(n=>/Gale|Shuriken|Smoke/.test(n)).join(', '));
// 3. enemies never get weapon moves
for(const r of 'DCBAS'){if(WN._t.pool(r).some(id=>/^tq_wn/.test(id)))fail('weapon move in enemy pool '+r);}
// 4. tool use consumes the pouch; with none left the move is not legal
S.wn.tl.shuriken=1;const c={log:[],spec:{}};f=WN._t.pf();const e=WN._t.enemy('C');
WN._t.act(c,f,e,'t:tq_wntl_shuriken');if(S.wn.tl.shuriken!==0)fail('shuriken not consumed');
if(WN._t.legal(c,f).some(x=>x.id==='t:tq_wntl_shuriken'))fail('tool still legal with empty pouch');
// 5. old save with gear.weapon migrates
S.wn=null;S.inv.gear.weapon={n:'Chakra-steel tantō',v:7,r:'B'};w=WN.ensure();if(!WN.eq()||WN.eq().t!=='tanto'||WN.eq().atk!==7)fail('old gear not migrated: '+JSON.stringify(WN.eq()));
// 6. mythical can't be sold; 40 random lives run clean with fights
if(WN.sell(WN.make('katana',4))!==0)fail('mythical sells');
let drops=0,wins=0;for(let i=0;i<40;i++){const D=ctx.SHINOBI_DATA,cl=D.clans[i%D.clans.length];G.newLife({name:'L'+i,clan:cl.id,village:cl.villages[0].id,sex:i%2?'m':'f',by:[10,25,40,45][i%4]});S=G.state();
  for(let y=0;y<30&&S.alive;y++){G.ageUp();}if(S.wn){drops+=S.wn.own.filter(x=>/loot|all-out/.test(x.from)).length;}wins+=S.combats?S.combats.w:0;}
console.log('40 lives: '+wins+' fights won, '+drops+' weapons looted (kept)');
console.log('SMOKE-WEAPONS OK');
