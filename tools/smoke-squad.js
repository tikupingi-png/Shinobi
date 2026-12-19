// Smoke test: squad unit in war team battles + the clutch carry rule (team missions, war attacks, all-out battles). ~5 s.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
sc[1]=sc[1].replace(/boot\(\);(\s*\}\)\(\);)/,'window.__ev=function(x){return eval(x)};boot();$1');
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

// Stub fights: every fight ends at once with ctx.__RES (per-call queue), counts calls.
ctx.__fights=[];ctx.__RES=[];
ctx.__ev("fight=function(sp){window.__fights.push(sp.title);var r=window.__RES.length?window.__RES.shift():'win';sp.onEnd(r,{p:{hp:80,maxhp:200,ch:40,maxch:100}});}");

G.newLife({name:'Riku',clan:'clan_uchiha',village:'village_konoha',sex:'m',by:50});
const S=G.state();S.age=20;S.level=40;S.rank='jonin';
const weak=n=>({n:n,pl:1});
const strong=n=>({n:n,pl:5000});
function reset(res){ctx.__fights.length=0;ctx.__RES=res.slice();}

// 1. Team mission: teammates lose, you win your duel → carry beats every survivor in sequence
{
  reset(['win','win','win']);ctx.SL_SQUAD_CHOICE='carry';let out=null;
  const foe={n:'Lead Foe',pl:50};
  SQ.battle({title:'Test op',rank:'B',us:[weak('Ally A'),weak('Ally B')],them:[foe,strong('E1'),strong('E2')],foe,onDone:r=>{out=r;}});
  ok(out,'team mission: no result');
  ok(ctx.__fights.length===3,'team mission carry: expected 3 fights (duel + 2), got '+ctx.__fights.length);
  ok(out.win&&out.carried&&out.soloed.length===2,'team mission carry: not a carried win');
}
// 2. Team mission: retreat instead → no extra fights, not a win, nobody fallen
{
  reset(['win']);ctx.SL_SQUAD_CHOICE='retreat';let out=null;
  const foe={n:'Lead Foe',pl:50};
  SQ.battle({title:'Test op',rank:'B',us:[weak('Ally A')],them:[foe,strong('E1')],foe,onDone:r=>{out=r;}});
  ok(out&&out.retreated&&!out.win&&ctx.__fights.length===1&&out.fallen.length===0,'team mission retreat wrong');
}
// 3. Losing your own duel never offers the clutch
{
  reset(['lose']);ctx.SL_SQUAD_CHOICE='carry';let out=null;
  const foe={n:'Lead Foe',pl:50};
  SQ.battle({title:'Test op',rank:'B',us:[weak('Ally A')],them:[foe,strong('E1')],foe,onDone:r=>{out=r;}});
  ok(out&&!out.win&&!out.carried&&ctx.__fights.length===1,'lost duel should not trigger clutch');
}
// 4. Carry fails midway → battle lost, chain stops
{
  reset(['win','win','lose']);ctx.SL_SQUAD_CHOICE='carry';let out=null;
  const foe={n:'Lead Foe',pl:50};
  SQ.battle({title:'Test op',rank:'B',us:[weak('A'),weak('B'),weak('C')],them:[foe,strong('E1'),strong('E2'),strong('E3')],foe,onDone:r=>{out=r;}});
  ok(out&&!out.win&&out.soloed.length===1&&ctx.__fights.length===3,'failed carry wrong: fights '+ctx.__fights.length);
}
// 5. War team battle: only enemies your squad did NOT beat are left to solo
{
  let tot=0;
  for(let k=0;k<60;k++){
    reset(['win','win','win','win']);ctx.SL_SQUAD_CHOICE='carry';let out=null;
    const lead={n:'Garrison commander',pl:60};
    // allies roughly even with the enemies: some win, some lose. Whoever was beaten must not be in the clutch.
    const us=[{n:'Ally 1',pl:60},{n:'Ally 2',pl:60},{n:'Ally 3',pl:60}];
    const them=[lead,{n:'E1',pl:70},{n:'E2',pl:65},{n:'E3',pl:60}];
    TM.battle({title:'War attack',v:'village_iwa',us,them,foe:lead,rank:'A',onDone:r=>{out=r;}});
    ok(out,'war: no result');
    if(!out.carried)continue;
    ok(out.win,'war carry should win');
    out.soloed.forEach(e=>ok(!out.lines.some(l=>l.indexOf(' beat '+e.n+' (')>=0),'war carry made you fight '+e.n+' whom your squad already beat'));
    ok(ctx.__fights.length===1+out.soloed.length,'fight count off');
    tot+=ctx.__fights.length;
  }
  ok(tot>0,'war carry never started');
}
// 6. War: duel won and every enemy beaten → win even if the score says otherwise
{
  reset(['win']);ctx.SL_SQUAD_CHOICE='carry';let out=null;
  const lead={n:'Garrison commander',pl:1};
  TM.battle({title:'War attack',v:'village_iwa',us:[{n:'Big',pl:1e6}],them:[lead,{n:'E',pl:1}],foe:lead,rank:'A',onDone:r=>{out=r;}});
  ok(out&&out.win&&ctx.__fights.length===1,'all enemies beaten should be a win');
}
// 7. War retreat → lost attack, no deaths
{
  reset(['win']);ctx.SL_SQUAD_CHOICE='retreat';let out=null;
  const lead={n:'Garrison commander',pl:60};
  TM.battle({title:'War attack',v:'village_iwa',us:[weak('S1'),weak('S2')],them:[lead,strong('E2'),strong('E3')],foe:lead,rank:'A',onDone:r=>{out=r;}});
  ok(out&&out.retreated&&!out.win&&out.fallen.length===0,'war retreat wrong');
}
// 8. All-out battle size (8 enemies): at most 3 clutch bouts
{
  reset(Array(10).fill('win'));ctx.SL_SQUAD_CHOICE='carry';let out=null;
  const lead={n:'Enemy champion',pl:60};
  const them=[lead];for(let i=0;i<7;i++)them.push(strong('Soldier '+i));
  TM.battle({title:'All-out',v:'village_iwa',us:[weak('S1')],them,foe:lead,rank:'S',noReport:true,onDone:r=>{out=r;}});
  ok(out&&out.win&&ctx.__fights.length===4,'all-out clutch should be 3 bouts, fights '+ctx.__fights.length);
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
