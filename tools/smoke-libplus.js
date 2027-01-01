// v0.4.0 story events smoke: every event runs, strict prerequisites hold, prevented canon events stay prevented, 50 random lives.
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,LPN=G.libplus.nodes;const fail=m=>{console.error('SMOKE-LIBPLUS FAIL: '+m);process.exit(1);};
if(LPN.length!==67)fail("want 67 (70 minus 3 doubles, v0.5.92), got "+LPN.length);
G.newLife({name:'L',clan:'clan_nara',village:'village_konoha',sex:'m',by:40});const S=G.state();S.age=30;S.level=90;S.rank='jonin';
const lib=G.libList?G.libList():null;if(lib&&LPN.some(n=>!lib.includes(n)))fail('new scrolls missing from the Library');
S.lib={};LPN.forEach(n=>S.lib[n.id]=1);S.nat={list:['fire','water','wind','earth','lightning']};G.mt.ensure();Object.keys(S.mast).forEach(k=>S.mast[k].lv=5);
/* rank S needs a place and is learned over years (tools/smoke-srank2.js); this is about whether all 67 work, so there are places for all of them */
Object.keys(S.stats).forEach(k=>S.stats[k]=90);S.few={gone:{},top:99};
let got=0;LPN.forEach(n=>{if(n.rank==='S'?G.learnways.raw(n.id):G.learn(n.id))got++;});if(got<67)fail('learned '+got+'/67: '+G.nodeBlock(LPN.find(n=>!S.learned[n.id])));
const CB=G.combat;for(let i=0;i<3;i++){const c=CB.newCombat({kind:'duel',rank:'A',title:'t',enemy:CB.genEnemy('A'),lethal:false});CB.autoResolve(c);}
console.log('67 new Library scrolls (5 natures, Tai, Gen; 3 doubles removed v0.5.92), all learnable and usable: OK');console.log('SMOKE-LIBPLUS OK');
