// v0.5.5 smoke: fight-ending list, cripples, Reaper kills user, Seal Breaking, Flying Thunder flee, 40 random fights clean
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..'),fail=m=>{console.error('SMOKE-SEALS FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>delete store[k]}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);sc.forEach(s=>vm.runInContext(s,ctx));
const G=ctx.ShinobiLife,CA=G.combat,D=ctx.SHINOBI_DATA,SE=CA.seals;
for(const k of Object.keys(SE.FE))if(!D.techs[k])fail('missing fight-ender '+k);
for(const k of Object.keys(SE.CRIP))if(!D.techs[k])fail('missing cripple '+k);
G.newLife({name:'T',clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:60});let S=G.state();for(let i=0;i<20;i++)G.ageUp();
const mk=(tid)=>CA.mkMove(tid);
function fight(){return CA.newCombat({kind:'test',rank:'C',title:'Test',enemy:CA.genEnemy('C'),lethal:true});}
// cripple: suppression blocks B+ jutsu
let c=fight();c.e.moves.push(mk('tq_uzumaki_chakra_chains'));SE.cripple(c,c.p,c.e,SE.CRIP.tq_uzumaki_suppression_seal,'Supp');
if(CA.legal(c,c.e).some(x=>x.move&&'BAS'.includes(x.move.rank)))fail('suppression did not block B+');
// taiOnly
SE.cripple(c,c.p,c.e,SE.CRIP.tq_hyuga_palms_128,'128');if(CA.legal(c,c.e).some(x=>x.move&&D.techs[x.move.tid].t!=='taijutsu'))fail('128 palms left non-taijutsu');
// seal breaking removes one
const n0=c.e.crip.length;SE.uncripple(c,c.e);if(c.e.crip.length!==n0-1)fail('uncripple');
console.log('cripples block moves, Seal Breaking removes one: OK');
// Reaper kills the player
let died=0;for(let i=0;i<10&&!died;i++){G.newLife({name:'R',clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:60});S=G.state();for(let y=0;y<20;y++)G.ageUp();if(!S.alive)continue;
  c=fight();const m=mk('tq_uzumaki_reaper_death_seal');m.cost=1;m.cd=0;c.p.ch=Math.max(c.p.ch,5);c.p.moves.push(m);CA.step(c,m.id);if(!c.over)CA.autoResolve(c);if(!S.alive)died=1;}
if(!died)fail('Reaper did not kill the user');console.log('Reaper Death Seal kills the user: OK');
// Flying Thunder flee
G.newLife({name:'F',clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:60});S=G.state();for(let y=0;y<20;y++)G.ageUp();
c=fight();c.ftg=1;CA.step(c,'flee');if(c.res!=='flee')fail('marked flee failed: '+c.res);console.log('Flying Thunder mark flee: OK');
// random fights with crippling moves on both sides
let crip=0,ends=0;for(let i=0;i<40;i++){c=fight();const ids=Object.keys(SE.CRIP).concat(Object.keys(SE.FE));for(let j=0;j<4;j++){const a=mk(ids[(i*4+j)%ids.length]);if(a){a.cost=Math.min(a.cost,20);c.p.moves.push(a);}const b=mk(ids[(i*7+j)%ids.length]);if(b){b.cost=Math.min(b.cost,20);c.e.moves.push(b);}}
  CA.autoResolve(c);if(!c.over)fail('fight did not end');if(c.p.crip||c.e.crip)crip++;if(c.sealed)ends++;if(!S.alive){G.newLife({name:'F',clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:60});S=G.state();for(let y=0;y<20;y++)G.ageUp();}}
console.log('40 random fights: '+crip+' with cripples, '+ends+' ended by a fight-ender: OK');if(!crip)fail('no cripples ever landed');
console.log('SMOKE-SEALS OK');
// one fight-ender per fight
{G.newLife({name:'O',clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:60});S=G.state();for(let y=0;y<20;y++)G.ageUp();
 const c2=CA.newCombat({kind:'test',rank:'C',title:'T',enemy:CA.genEnemy('C')});c2.e.maxhp=c2.e.hp=999999;
 const a=mk('tq_uzumaki_four_symbols_seal'),b=mk('tq_uzumaki_eight_trigrams_seal');[a,b].forEach(m=>{m.cost=1;m.cd=0;c2.p.moves.push(m);});c2.p.ch=Math.max(c2.p.ch,50);
 CA.step(c2,a.id);if(!c2.over&&CA.legal(c2,c2.p).some(x=>x.move&&(x.move.tid==='tq_uzumaki_eight_trigrams_seal'||x.move.tid==='tq_uzumaki_four_symbols_seal')))fail('second fight-ender still usable');console.log('one fight-ender per fight: OK');}
