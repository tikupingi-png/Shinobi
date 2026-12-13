// Team bonds smoke: 200 headless lives, every action used, bonds 0-100, no NaN/undefined, old saves fine.
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},scrollTop:0,scrollHeight:0,classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},getAttribute(){return null;},set onclick(f){},set onchange(f){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);vm.runInContext(scripts[0],ctx);vm.runInContext(scripts[1],ctx);
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,TB=ctx.TeamBond,fail=m=>{throw new Error('SMOKE-TEAMBOND FAIL: '+m);};
if(!TB)fail('TeamBond not loaded');
const clans=D.clans.map(c=>({id:c.id,v:(c.villages||[]).map(v=>v.id)})).filter(c=>c.v.length);
const acts={talk:0,spar:0,train:0,hang:0,bond:0,strain:0,advice:0,mission:0},T={lives:0,teams:0,cards:0,miles:0,limited:0,chunin:0,gone:0,oldsave:0,maxBond:0};
function scan(o,p,d){if(d>8)return;if(typeof o==='number'){if(!isFinite(o))fail('NaN at '+p);}else if(typeof o==='string'){if(/undefined|NaN/.test(o))fail('bad text at '+p+': '+o);}else if(o&&typeof o==='object')for(const k in o)scan(o[k],p+'.'+k,d+1);}
function bonds(S){const t=S.team,out=[];[t.sensei].concat(t.mates).forEach(p=>{let v;if(p.canon){v=S.npc[p.id]?S.npc[p.id].rel:0;}else v=t.bonds?t.bonds[p.id]:0;if(v==null)v=0;if(typeof v!=='number'||!isFinite(v)||v<0||v>100)fail('bond out of range '+p.id+' '+v);out.push(v);});return out;}
for(let i=0;i<200;i++){
  const c=clans[i%clans.length],v=c.v[i%c.v.length];T.lives++;
  G.newLife({name:'TB'+i,clan:c.id,village:v,by:i%3===0?45+Math.floor(Math.random()*20):62});let S=G.state(),g=0;
  while(S.alive&&!S.team&&g++<20){G.ageUp();S=G.state();}
  if(!S.team)continue;T.teams++;
  if(i%17===0){delete S.tb;delete S.team.bonds;T.oldsave++;} // old save without new state
  let years=0;
  while(S.alive&&S.team&&(S.rank==='genin'||S.rank==='chunin')&&years<6){
    if(i%5===0&&S.rank==='genin')S.rank='chunin';if(S.rank==='chunin'){T.chunin++;}
    S.actions=4;S.rp=3;
    const keys=S.team.mates.map(m=>'m:'+m.id),sk='s:'+S.team.sensei.id;
    for(const k of keys)for(const a of ['talk','spar','train','hang','bond']){if(!S.alive)break;const before=JSON.stringify(S.tb&&S.tb.used||{});TB.act(a,k);acts[a]++;S=G.state();}
    for(const a of ['train','advice','mission']){if(!S.alive)break;TB.act(a,sk);acts[a==='train'?'strain':a]++;S=G.state();}
    // spam check: a 4th interaction with the same person this year must not change bonds
    if(S.alive&&S.team){const b0=bonds(S).join(',');TB.act('talk',keys[0]);if(bonds(S).join(',')!==b0)fail('yearly limit not enforced');T.limited++;}
    if(!S.alive)break;
    const bs=bonds(S);T.maxBond=Math.max(T.maxBond,...bs);
    const card=ctx.earlyCard();if(/data-tb=/.test(card))T.cards++;scan(card,'card',0);
    if(/undefined|NaN/.test(card))fail('card text');
    scan({team:S.team,tb:S.tb,npc:S.npc,stats:S.stats,happiness:S.happiness,ryo:S.ryo,xp:S.xp,health:S.health},'S',0);
    G.ageUp();S=G.state();years++;
  }
  if(S.tb&&S.tb.mile)T.miles+=Object.keys(S.tb.mile).length;
  // dead teammate / retired sensei: graceful
  if(S.alive&&S.team&&(S.rank==='genin'||S.rank==='chunin')){S.team.mates[0].dead=1;S.team.sensei.retired=1;const b0=bonds(S).join(',');TB.act('talk','m:'+S.team.mates[0].id);TB.act('train','s:'+S.team.sensei.id);if(bonds(S).join(',')!==b0)fail('acted on dead/retired');const card=ctx.earlyCard();if(!/has died/.test(card)||!/has retired|has died/.test(card))fail('dead/retired not shown '+S.rank+' '+card.replace(/s+/g,' ').slice(0,600));T.gone++;}
  // team gone / wrong rank: no buttons, no throw
  if(S.team){const keep=S.team;S.team=null;if(/data-tb/.test(ctx.earlyCard()))fail('buttons without team');S.team=keep;}
}
console.log('SMOKE-TEAMBOND stats',JSON.stringify({T,acts}));
for(const k in acts)if(!acts[k])fail('action unused '+k);
if(T.teams<150||!T.cards||!T.miles||!T.limited||!T.gone||!T.oldsave)fail('coverage '+JSON.stringify(T));
console.log('SMOKE-TEAMBOND OK');
