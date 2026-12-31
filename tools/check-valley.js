const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const M='char_madara_uchiha',I='char_izuna_uchiha',H='char_hashirama_senju';
function life(cc,by=-18){
 G.newLife({name:'Rin',by,cc,clan:'clan_uchiha',village:'village_konoha',sex:'f'});
 const s=G.state();s.age=1-s.by;s.health=100;s.level=65;s.rank='jonin';
 ev('stS();p4ensure(S)');W.ensure(s);
 return s;
}
function start(){assert(C.start('valley'));if(C.active()){assert(C.html().includes('The last ferry'));assert(!C.html().includes('=&gt;'));}}
function go(r,c,v='win'){
 const result=C.choose(r,c,v);assert(result.ok,c+': '+result.reason);
 ev('S.crisis=JSON.parse(JSON.stringify(S.crisis))');
}
function end(id){
 assert(!C.active());assert.equal(G.state().ledger.flags['valley.outcome'],id);
 assert(!C.start('valley'));
 if(id==='peace'){assert(ev("canonAlive('char_madara_uchiha',2)"));assert.equal(G.state().ledger.flags['family.madara.return'],true);}
}
life();start();while(C.active())C.wait();end('canon');
life();start();go('leave','back');end('withdraw');
life();start();go('boat','splice');go('boat','haul');go('call','row');go('call','together');end('peace');
life();start();go('falls','guard');go('falls','clone');go('falls','fan');end('peace');
life();start();go('falls','guard','lose');assert(!C.choose('falls','clone').ok);go('leave','back');end('withdraw');
life('madara',-9);start();assert(!C.choose('falls','guard').ok);go('kin','home');go('boat','splice');go('boat','haul');go('call','row');go('call','together');end('peace');
const s=life('izuna',-17);s.saved[I]=-3;s.ford={saved:true,stance:'peace'};start();go('call','izuna');go('call','together');end('peace');
life();W.setFlag('story.canon-izuna_uchiha.bridge',true);start();go('call','timber');go('call','together');end('peace');
life();W.setFlag('family.madara.return',true);start();end('peace');
for(const id of [M,H]){life();W.recordDeath(id,{year:0,cause:'test'});start();end('absent');assert(W.getDeath(id));}
life();start();ev("Object.assign(S.crisis.active,{pend:{r:'falls',c:'clone'}});Object.assign(S.crisis.active.f,{hp:35,ch:4})");
assert(ev("(()=>{const p=newCombat({kind:'duel',rank:'A',title:'valley',enemy:stEnemy('Guard',null,'A')}).p;return p.hp===35&&p.ch===4;})()"));
console.log('Valley passed: default, withdrawal, ferry, three fights, defeat, family, bridge, prior peace, deaths, reload and carry-over.');
const day=life();day.age--;G.ageUp();assert.equal(C.active()?.id,'valley');G.ageUp();assert.equal(day.by+day.age,1);go('leave','back');end('withdraw');
life(null,-2);assert(!C.start('valley'),'a three-year-old cannot lead the rescue');
