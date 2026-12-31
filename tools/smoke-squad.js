// Smoke test: squad unit in war team battles + shared last stands (team missions, war attacks, all-out battles). ~5 s.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
function mkEl(){return {innerHTML:'',textContent:'',value:'',clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,innerWidth:390,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);vm.runInContext(sc[0],ctx);vm.runInContext(sc[1],ctx);
const fail=m=>{console.error('SMOKE-SQUAD FAIL: '+m);process.exit(1);};
const ok=(c,m)=>{if(!c)fail(m);};
ok(typeof ctx.__ev==='function','eval hook not injected');
const G=ctx.ShinobiLife,SQ=ctx.SQUAD,TM=ctx.TM;
ok(SQ&&TM,'SQUAD/TM api missing');

G.newLife({name:'Riku',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:50});
const S=G.state();S.age=20;S.level=40;S.rank='jonin';

// Former clutch duels are continuous last stands. Use real actors and both public entry points.
for(const api of [SQ,TM]){
  const F=ctx.Field,original=F.run;
  let done=0;
  F.run=o=>{
    const b=F.create(o),e=F.standing(b,1);
    ok(e.length===6,'six enemies on first wave');
    F.standing(b,0).filter(u=>!u.hero).forEach(u=>u.f.hp=0);
    e[0].f.hp=0;
    b.c.p.hp=b.c.p.maxhp;b.c.p.shield=5000;b.c.p.shT=3;
    F.round(b,{id:'guard',label:'Guard'});
    ok(!b.end&&F.standing(b,1).length===6,'reserves join and last fighter keeps playing');
    ok(!F.standing(b,1).includes(e[0]),'fallen fighter returned');
    F.round(b,{id:'flee'});
    const r=F.settle(b);F.settle(b);
    ok(r.retreated&&!r.win&&!r.fallen.length,'withdrawal');
    ctx.__ev('nextModal()');
  };
  const them=Array.from({length:8},(_,i)=>({gen:1,n:'Guard '+i,tier:'D',pl:25}));
  api.battle({title:'Last stand',v:'village_iwa',rank:'C',us:[{gen:1,n:'Scout',tier:'C',pl:30}],them,foe:them[0],onDone:()=>done++});
  F.run=original;
  ok(done===1,'last stand settled once');
}
// 9. Your real squad deploys in war team battles, with gifted eye bonus
{
  S.rank='genin';S.level=12;
  S.team={sensei:{id:'s_x',name:'Sensei Test',canon:false},mates:[{id:'m_a',name:'Mate Alpha',canon:false},{id:'m_b',name:'Mate Beta',canon:false}],bonds:{m_a:40,m_b:40}};
  const unit=SQ.getUnit();ok(unit&&unit.members.length>=2,'no unit');
  const L=TM.our('village_iwa',5);
  ok(L.length===5,'war team size wrong: '+L.length);
  ok(L[0].squad&&L.slice(0,unit.members.length).every(o=>o.squad),'squad members are not first in the war team');
  ok(L.some(o=>o.n==='Mate Alpha')&&L.some(o=>o.n==='Mate Beta'),'teammates missing from war team');
  const names=L.map(o=>o.n);ok(new Set(names).size===names.length,'duplicate in war team: '+names);
  // gifted eye: give Mate Alpha a jarred Sharingan the way S.giftedEyes stores it
  const before=L.find(o=>o.n==='Mate Alpha').pl;
  S.giftedEyes=S.giftedEyes||{};
  const key=(ctx.NPC_CARD&&ctx.NPC_CARD.keyOf)?ctx.NPC_CARD.keyOf('m','m_a'):'m:m_a';
  S.giftedEyes[key]={slots:[{kg:'kg_sharingan',stage:3,side:'L'}],type:'sharingan',kg:'kg_sharingan',label:'Sharingan',powerBonus:24,hpBonus:0,chakraBonus:0,techniques:[],giftedYear:G.curYear()};
  const L2=TM.our('village_iwa',5),a2=L2.find(o=>o.n==='Mate Alpha');
  ok(a2&&a2.pl>before,'gifted eye did not raise war power ('+before+' → '+(a2&&a2.pl)+')');
}
console.log('SMOKE-SQUAD OK');
