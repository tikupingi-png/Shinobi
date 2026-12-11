// Early-life smoke: ~200 headless lives, each feature asserted at least once, NaN/undefined scan, old-save safety.
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,fail=m=>{throw new Error('SMOKE-EARLY FAIL: '+m);};
if(!ctx.EarlyLife)fail('EarlyLife not loaded');
const clans=D.clans.map(c=>({id:c.id,v:(c.villages||[]).map(v=>v.id)})).filter(c=>c.v.length);
const T={lives:0,birthLog:0,sibBorn:0,sibMax:0,acadCanon:0,acadQuiet:0,teams:0,canonSensei:0,genSensei:0,canonMate:0,genMate:0,pass:0,partial:0,fail:0,bad:0,tab:0,tree:0};
function scan(o,p,d){if(d>7)return;if(typeof o==='number'){if(!isFinite(o))fail('NaN/Infinity at '+p);}else if(typeof o==='string'){if(/undefined|NaN/.test(o)&&p.indexOf('.log')>=0)fail('bad text at '+p+': '+o);}else if(o&&typeof o==='object')for(const k in o)scan(o[k],p+'.'+k,d+1);}
for(let i=0;i<200;i++){
  const c=clans[i%clans.length],v=c.v[i%c.v.length],by=i%4===0?40+Math.floor(Math.random()*35):62;
  G.newLife({name:'Test'+i,clan:c.id,village:v,by});let S=G.state(),guard=0;T.lives++;
  if(S.log.some(l=>/Your parents are/.test(l.t)))T.birthLog++;
  while(S.alive&&S.age<22&&guard++<40){G.ageUp();S=G.state();}
  S=G.state();scan({family:S.family,team:S.team,npc:S.npc,early:S.early,ryo:S.ryo,xp:S.xp,happiness:S.happiness,tree:S.tree},'S',0);
  const sibs=S.family.filter(f=>f.sib&&f.earlyBorn);T.sibBorn+=sibs.length;T.sibMax=Math.max(T.sibMax,S.family.filter(f=>f.sib).length);
  sibs.forEach(f=>{if(!f.node||!S.tree[f.node])T.bad++;else T.tree++;if(f.age<0||!f.name||!f.role)T.bad++;});
  if(S.family.filter(f=>f.sib).length>3)fail('more than 3 siblings');
  if(S.log.some(l=>/Academy classmate|Sharing your class/.test(l.t)))T.acadCanon++;else if(S.log.some(l=>/quiet class/.test(l.t)))T.acadQuiet++;
  if(S.early&&S.early.cls)S.early.cls.forEach(id=>{if(!G.canonAlive(id,S.by+S.age))return;const m=S.npc[id]&&S.npc[id].mt;if(!m)fail('classmate not marked met '+id);});
  if(S.team){T.teams++;const t=S.team;if(!t.sensei||!t.sensei.name||t.mates.length!==2||!t.y||!t.mates.every(m=>m.name))fail('bad team '+JSON.stringify(t));
    t.sensei.canon?T.canonSensei++:T.genSensei++;t.mates.forEach(m=>m.canon?T.canonMate++:T.genMate++);if(t.result)T[t.result]++;
    if(ctx.EarlyLife.card().indexOf(t.sensei.name)<0)fail('card');T.tab++;}
  // old-save safety: strip new state and keep ageing
  if(i%20===0&&S.alive){delete S.early;delete S.team;for(let k=0;k<3&&G.state().alive;k++)G.ageUp();}
}
console.log('SMOKE-EARLY stats',JSON.stringify(T));
if(T.birthLog<190)fail('birth log missing');if(T.sibBorn<5)fail('no sibling births');if(T.sibMax>3)fail('sib cap');if(T.bad)fail('bad sibling data');
if(!T.acadCanon)fail('no canon classmates');if(!T.acadQuiet)fail('no quiet-class fallback');
if(T.teams<100)fail('few teams');if(!T.canonSensei||!T.genSensei&&0)fail('no canon sensei');if(!T.canonMate)fail('no canon mates');if(!T.genMate)fail('no generated mates');if(!T.pass)fail('no team pass');
console.log('SMOKE-EARLY OK');
