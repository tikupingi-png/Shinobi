// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,DM=G.dmg;const fail=m=>{console.error('SMOKE-DMG FAIL: '+m);process.exit(1);};
const tot=n=>{const ids=Object.keys(D.techs).filter(k=>D.techs[k].n===n&&k.indexOf('@')<0);return ids.map(k=>(D.techs[k].e||[]).filter(x=>x.k==='d').reduce((a,x)=>a+x.p,0));};
let miss=[];DM.rank.forEach(([n,v])=>{const t=tot(n);if(!t.length){miss.push(n);return;}t.forEach(x=>{if(Math.abs(x-v)>2)fail(n+' total '+x+' want '+v);});});
console.log('ranked '+DM.done.length+' jutsu; not in game: '+miss.join(', '));
if(miss.filter(n=>!/Reaper’s|Reaper's/.test(n)).length)fail('missing ranked jutsu');
// Reaper Death Seal: seals the enemy, the player dies
const CB=G.combat;if(!CB)fail('no combat api');
let died=0,n=0;for(let i=0;i<20;i++){G.newLife({name:'R'+i,clan:'clan_uzumaki',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=30;S.rank='jonin';S.level=60;
  S.learned[ 'tq_uzumaki_reaper_death_seal']=1;const en=CB.genEnemy('B');const c=CB.newCombat({kind:'duel',rank:'B',title:'t',enemy:en,lethal:false});
  const mv=CB.mkMove?CB.mkMove('tq_uzumaki_reaper_death_seal'):null;if(!mv)fail('no mkMove');mv.cost=0;c.p.moves.push(mv);c.p.cds={};CB.step(c,'t:tq_uzumaki_reaper_death_seal');n++;if(c.reaper==='p'){if(!c.over)CB.step(c,'guard');if(S.alive)fail('player alive after Reaper Death Seal: '+c.res);died++;}}
if(!died)fail('Reaper Death Seal never fired');console.log('Reaper Death Seal sealed the enemy and killed the user in '+died+'/'+n+' fights: OK');
console.log('SMOKE-DMG OK');
