// Konoha Crush. Same VM harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,W=g.WLEDGER,ev=g.__ev;
const HI='char_hiruzen_sarutobi',OR='char_orochimaru',KA='char_kakashi_hatake';
let S,id;
function life(rank='jonin',sand=false){
  G.newLife({name:'Test',by:49,clan:sand?'clan_sabaku':'clan_nara',village:sand?'village_suna':'village_konoha',sex:'f'});
  S=G.state();S.age=25;S.rank=rank;S.level=60;S.health=100;
  ev('stS();p4ensure(S)');W.ensure(S);id=sand?'crush_suna':'crush';
}
function start(){assert(C.start(id),id);}
function go(r,c,v){let x=C.choose(r,c,v);assert(x.ok,r+'/'+c+' '+x.reason);return x;}
function finish(){
  for(let n=0;n<10&&C.active();n++)assert(C.wait());
  assert(!C.active());assert(C.past(id));return C.past(id).end;
}
function load(s){ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();}
const route=r=>C.routes().find(x=>x.id===r)?.st,flag=k=>S.ledger.flags['crush.'+k];
life();S.age--;assert(!C.start(id));ev('ageUp()');assert.equal(C.active()?.id,id);
assert(!S.log.some(e=>/Third Hokage falls/.test(e.t)));assert(C.html().includes('Falling feathers'));
ev('ageUp()');assert.equal(S.age,25);assert(!ev('useAction()'));assert.equal(finish(),'last_seal');
assert.equal(W.actorStatus(HI).state,'dead');assert(flag('arms_sealed'));assert(!C.start(id));
life('student');start();assert.equal(route('arena'),'locked');assert.equal(route('walls'),'locked');
go('evac','count','lose');go('evac','canal');go('hospital','tent','lose');go('hospital','beds');finish();assert(!flag('ward_open'));assert(flag('homes_safe')>0);
life('genin');start();go('arena','release','win');assert.equal(route('roof'),'locked');go('arena','stand','lose');assert.equal(S.health,88);finish();
life('chunin');start();go('walls','signal');go('walls','both','win');go('evac','count','win');go('evac','market');finish();assert(flag('wall_held'));assert(flag('homes_safe')>=60);
life();start();for(let i=0;i<7;i++)C.wait();go('evac','pairs');assert(!C.choose('evac','market').ok);go('evac','canal');assert.equal(finish(),'last_seal');
life();start();go('arena','release','win');go('roof','seam');let snapshot=JSON.stringify(S);
function replay(){load(snapshot);go('roof','duel');finish();return JSON.stringify([C.past(id),S.health,S.ryo,S.qCredits]);}
assert.equal(replay(),replay());load(snapshot);go('roof','duel','win');assert(!C.settle('lose').ok);assert.equal(finish(),'breakthrough');
assert(S.arc.prev[74]);assert(flag('third_alive'));const paid=S.ryo;load(JSON.stringify(S));assert(!C.start(id));assert.equal(S.ryo,paid);S.age++;assert(W.actorStatus(HI).available);
load(snapshot);go('roof','duel','lose');assert.equal(finish(),'last_seal');assert.equal(S.health,75);
life();start();C.wait();C.wait();go('hospital','tent','win');go('hospital','guard');go('roof','force','lose');go('roof','duel','win');finish();assert(flag('ward_open'));assert(flag('roof_open'));
life();S.arc.prev[74]=1;start();assert.equal(finish(),'prevented');assert(flag('prevented'));
for(const st of ['missing','captive','injured']){
  life();W.setStatus(OR,st,{until:75});start();assert.equal(finish(),'prevented');
  life();W.setStatus(HI,st,{until:75});W.setStatus(KA,st,{until:75});start();assert.equal(finish(),'withdrawal');assert.equal(W.actorStatus(HI).state,st);assert.equal(flag('homes_safe'),0);
}
life();W.recordDeath(HI,{year:73,cause:'prior event'});start();finish();assert.equal(W.actorStatus(HI).state,'dead');
life('kage');start();finish();assert(W.actorStatus(HI).available);
life('genin',true);S.age--;ev('ageUp()');assert.equal(C.active()?.id,id);assert(!route('arena'));assert(!route('roof'));
go('station','clear');go('station','signals');go('relay','return');assert(!C.choose('relay','warn').ok);finish();assert(!flag('warning'));
life('jonin',true);start();go('relay','ink','win');go('relay','warn','win');assert.equal(finish(),'breakthrough');assert(W.actorStatus(HI).available);
life('jonin',true);start();go('relay','ink','lose');go('relay','recall');finish();assert(flag('withdrawal'));assert(!flag('warning'));
life();ev("stSave('char_hiruzen_sarutobi')");start();assert.equal(finish(),'withdrawal');assert(W.actorStatus(HI).available);
life();S.level=54;start();C.wait();assert.equal(route('roof'),'locked');finish();
life();start();go('arena','release','lose');go('arena','stand','win');assert(S.npc[KA].met);finish();
life();S.village='village_kiri';assert(!C.plan());
console.log('Year 74 passed — five Leaf routes, two Sand routes, availability, history, replay and rewards.');
