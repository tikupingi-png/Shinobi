// The Last Crossing. Use real age-up and the bundled crisis engine.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const I='char_izuna_uchiha',T='char_tobirama_senju';
let S;
function life(by=-17){
  G.newLife({name:'Test',by,cc:'izuna',clan:'clan_uchiha',village:'village_konoha',sex:'f'});
  S=G.state();S.age=-4-by;S.health=100;S.level=60;S.rank=S.age<10?'child':'jonin';
  ev('stS();p4ensure(S)');W.ensure(S);
}
function start(){
  ev('ageUp()');
  assert.equal(C.active()?.id,'ford');
  assert.equal(S.age+S.by,-3);
  assert(C.html().includes('data-crisis="ford"'));
  ev('ageUp()');assert.equal(S.age+S.by,-3);
}
function go(r,c,v='win'){
  const x=C.choose(r,c,v);assert(x.ok,r+'/'+c+': '+x.reason);
  if(C.active()){S.crisis=JSON.parse(JSON.stringify(S.crisis));assert(C.html().includes('data-crisis="ford"'));}
}
function finish(){
  let n=12;while(C.active()){assert(n-->0);assert(C.wait());}
  assert(C.past('ford'));assert(!C.start('ford'));
  assert.equal(S.ford.saved,W.actorStatus(I).available);
  assert.equal(S.ford.tobiramaDead,!!W.getDeath(T));
  assert.equal(S.ford.saved,S.family.find(f=>f.charId===I).alive);
}
function fight(){
  start();go('line','scout');go('line','guard');go('line','plate');
}
for(const by of [-9,-8]){
  life(by);start();assert(!C.choose('line','scout','win').ok);
  go('signal','cord');go('signal','white');go('signal','boats');go('council','peace');finish();
  assert(S.ford.saved);assert.equal(S.ford.stance,'peace');ev('ageUp()');assert(W.actorStatus(I).available);
  assert(!ev('erNewsYear(-2)').includes('badly wounded'));
  life(by);start();go('signal','run');go('signal','red');go('signal','boats');finish();assert(W.getDeath(I));
}
life();S.ford={warning:true};start();finish();assert(S.ford.saved);
life();fight();go('line','duel');go('line','kill');go('rescue','carry');finish();assert(S.ford.saved&&W.getDeath(T));
assert(!ev('erNewsYear(11)').includes('Tobirama'));assert.equal(ev('erNewsYear(32)'),null);
S.ford.stance='alliance';assert.equal(ev('fordVote(true)'),'m');S.ford.stance='peace';assert.equal(ev('fordVote(true)'),'h');
delete S.pol;ev('p4seatTick()');assert(S.pol);
life();start();go('line','scout');go('line','guard','lose');go('line','plate');go('line','duel');go('line','kill');finish();assert(W.getDeath(T)&&W.getDeath(I));
life();fight();go('line','duel');go('line','spare');go('rescue','carry');finish();assert(S.ford.saved&&!W.getDeath(T));
life();fight();go('line','shield');finish();assert(S.ford.sacrifice&&!S.alive&&S.ford.saved);
life();W.recordDeath(T,{year:-4,cause:'test'});ev('ageUp()');assert.equal(C.past('ford')?.end,'prevented');assert(S.ford.saved);
console.log('Ford passed: both camp birthdays, successful and failed warning, duel, both deaths, survival, sacrifice, prevention and resume.');
