// combo.js: teammate combo jutsu + fight highlights
const fs=require('fs'),path=require('path'),vm=require('vm');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;vm.createContext(ctx);
const last=sc.length-1;for(let i=0;i<sc.length;i++){let s=sc[i];if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
const G=ctx.ShinobiLife,CJ=ctx.CJ,ev=ctx.__ev;const fail=m=>{console.error('SMOKE-COMBO FAIL: '+m);process.exit(1);};ctx.SL_DEBUG=true;
if(!CJ||!ev)fail('no CJ api / eval hook');
let withCombo=0,used=0,solo=0,N=30,keys={};const DUO=ctx.DUO,unit=()=>{const u=ev('sqGetUnit')();return u&&u.members||[];};
for(let i=0;i<N;i++){G.newLife({name:'Cj'+i,clan:['clan_uchiha','clan_hyuga','clan_nara','clanless'][i%4],village:'village_konoha',sex:'m',by:62});const S=G.state();S.age=13+i%10;S.rank=['genin','chunin','jonin'][i%3];S.level=15+i*2;
  const spec=()=>({kind:'mission',rank:'B',title:'Test mission '+i,enemy:ev("genEnemy('B')")});
  // v0.5.207: a squad alone is no combo any more, you have to have learned one with somebody
  if(ev('newCombat')(spec()).cj)fail('combo that nobody has learned');
  const m=unit()[0];if(!m)continue;const k=m.cid||m.id||m.name;if(m.cid)ev('npc')(m.cid).rel=70;if(!DUO.learn(k,false))fail('cannot learn with '+m.name);
  const c=ev('newCombat')(spec());if(!c.cj)fail('learned, friend in the squad, but no combo in the fight');withCombo++;keys[DUO.S().k[k].n]=1;
  const mv=c.p.moves.find(m=>m.duo);if(!mv||!(mv.fx.find(e=>e.k==='d').p>0))fail('combo move missing/zero power');
  c.p.ch=c.p.maxch;ev('step')(c,mv.id);if(!c.log.some(l=>/^🤝/.test(l)))fail('no combo log line');used++;
  if(ev('legal')(c,c.p).some(x=>x.id===mv.id))fail('combo usable twice');
  // duel stays solo
  const d=ev('newCombat')({kind:'duel',title:'Duel',enemy:ev("genEnemy('B')")});if(d.cj)fail('combo in a duel');solo++;
  if(!c.over)ev('autoResolve')(c);}
if(!withCombo)fail('no fight ever had a combo');
// enemy pools never contain combo techs
if(ev("techPool('S')").some(t=>/^tq_cj_/.test(t)))fail('combo tech in enemy pool');
// highlights
const B={t:'X',a:1,y:1,res:'win',p:['Me',100],e:['Foe',100,10],L:[['start',100,100],['💥 hit',100,70],['ouch',15,70],['🤝 combo',15,20],['end',15,0]]};
const hl=CJ.highlights(B);if(!hl.some(h=>/Big hit/.test(h[1])))fail('big hit not found');if(!hl.some(h=>/Combo/.test(h[1])))fail('combo highlight missing');if(!hl.some(h=>/Comeback/.test(h[1])))fail('comeback missing');
const S=G.state();if(!(S.battles||[]).length)fail('no battles recorded');if(S.battles[S.battles.length-1].hl==null)fail('battle has no highlights field');
console.log('fights with combo '+withCombo+'/'+N+', used '+used+', combos seen: '+Object.keys(keys).join(', '));
console.log('SMOKE-COMBO OK');
