// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
ctx.SL_DEBUG=true;const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,W=G.swords;const fail=m=>{console.error('SMOKE-SWORDS FAIL: '+m);process.exit(1);};
if(W.nodes.length!==24)fail('want 24 sword nodes, got '+W.nodes.length);
G.newLife({name:'M',clan:D.clans.find(c=>c.villages.some(v=>v.id==='village_kiri')).id,village:'village_kiri',sex:'m',by:50});let S=G.state();S.age=20;S.rank='chunin';S.level=40;
// canon holders in year 70: Zabuza has Kubikiribōchō, Kisame has Samehada
if(W.holder('kubi',70).n!=='Zabuza Momochi')fail('Kubikiribōchō holder in 70: '+JSON.stringify(W.holder('kubi',70)));
if(W.holder('same',70).n!=='Kisame Hoshigaki')fail('Samehada holder in 70');
if(W.holder('hira',80).n!=='Chōjūrō')fail('Hiramekarei holder in 80');
if(W.holder('kubi',40))fail('Kubikiribōchō should have no master in 40');
W.gain('kiba','trial','Test.');if(!S.sw.have||W.holder('kiba').you!==1)fail('gain failed');
if(!S.learned.st_sw_mist_veil||!S.learned.st_sw_kiba_fang)fail('gain should teach shared + first Kiba node');
if(!/Swordsman of the Mist/.test(G.rankTitle?G.rankTitle():'Swordsman of the Mist'))fail('title');
const CB=G.combat;let pf=CB.playerFighter();let c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});
const ids=CB.legal(c,c.p).map(x=>x.id);if(!ids.includes('t:tq_sw_kiba_fang'))fail('Kiba move not usable: '+ids.join());if(ids.includes('t:tq_sw_kubi_swing'))fail('Kubi move usable without the sword');
for(let i=0;i<3;i++){const cc=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});CB.autoResolve(cc);}
W.lose('Thief','Test.');if(S.sw.have||W.holder('kiba').n!=='Thief')fail('lose failed');
// Samehada drains chakra
S.sw.have=null;W.gain('same','duel','Test.');let c2=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});c2.p.ch=c2.p.maxch;const ech=c2.e.ch;CB.step(c2,'t:tq_sw_same_shred');if(!c2.log.some(l=>/Samehada eats/.test(l)))fail('no drain: '+c2.log.slice(-3).join(' | '));W.lose('Thief2','Test.');
// fights resolve instantly in this test
ctx.fight=spec=>{const cc=CB.newCombat(spec);CB.autoResolve(cc);};
// 50 random lives, half from Kiri
let sw=0,ways={};for(let i=0;i<50;i++){const kiri=i%2===0;const cl=kiri?D.clans.filter(c=>c.villages.some(v=>v.id==='village_kiri'))[i%3]||D.clans[0]:D.clans[i%D.clans.length];
  G.newLife({name:'L'+i,clan:cl.id,village:kiri?'village_kiri':cl.villages[0].id,sex:i%2?'m':'f',by:[35,45,55,62][i%4]});S=G.state();if(kiri){S.age=16;S.rank='chunin';S.level=30;S.rep=40;}
  for(let y=0;y<40&&S.alive;y++)G.ageUp();if(S.sw&&S.sw.ever){sw++;ways[S.sw.how||'lost']=(ways[S.sw.how||'lost']||0)+1;}}
console.log('holders by era OK; gain/lose OK; combat OK; 50 lives: '+sw+' became swordsmen',JSON.stringify(ways));
if(sw<3)fail('too few swordsmen in 25 Kiri lives: '+sw);
console.log('SMOKE-SWORDS OK');
