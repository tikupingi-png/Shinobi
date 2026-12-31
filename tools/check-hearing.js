// Year 70, the night of the Uchiha: every role, every end, and what it leaves behind. Same headless harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const FU='char_fugaku_uchiha',MI='char_mikoto_uchiha',SH='char_shisui_uchiha',IT='char_itachi_uchiha',IZ='char_izumi_uchiha',SA='char_sasuke_uchiha',DA='char_danzo_shimura',HO='char_homura_mitokado';
const {WALK,count}=require('./crisis-walk.js')(C,W,ev);
let S;const deeds={};

function life(o){o=o||{};
  G.newLife({name:'Test',by:o.by||45,clan:'clan_'+(o.clan||'nara'),village:'village_'+(o.village||'konoha'),sex:o.sex||'f'});
  S=G.state();S.age=70-(o.by||45);S.rank=o.rank||'jonin';S.health=100;S.level=o.level||50;S.rep=o.rep==null?80:o.rep;S.anbu=o.anbu?{rank:1}:null;S.posts=[];S.ledger=null;
  ev('stS(); p4ensure(S)');W.ensure(S);return S;}
const start=()=>assert(C.start('massacre'),'the event starts'),past=()=>C.past('massacre');
function go(r,c,v){const x=C.choose(r,c,v||'win');assert(x.ok,r+'/'+c+': '+x.reason);deeds[r+'/'+c]=1;return x;}
function until(t){while(C.active()&&C.active().t<t)assert(C.wait());}
function finish(){until(99);assert(past(),'the night is recorded');}
function load(s){ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();}
const route=r=>C.routes().find(x=>x.id===r),dead=id=>W.actorStatus(id).state==='dead',flag=k=>S.ledger.flags['massacre.'+k];
const verdict=()=>S.ledger.flags['uchiha.itachi'];
function frame(keep='press'){
 life();start();go('ink',keep);go('ink','call');go('ink','conceal');
 assert.equal(verdict(),'framed');assert(flag('in_hiding'));assert(!past().text.join(' ').includes('killed his clan'));assert.equal(flag('occurred'),false);assert.equal(S.saved[IT],70);
 S.age++;assert(C.start('hearing'));assert(C.html().includes('tribunal')||C.html().includes('judges'));
}
life();start();finish();assert.equal(verdict(),'exiled');S.age++;assert(!C.start('hearing'));
life();S.arc.prev[70]=1;start();assert.equal(verdict(),'loyal');assert.equal(S.saved[IT],70);
life();start();go('ink','press');go('ink','call');go('ink','expose');
assert.equal(verdict(),'loyal');S.age++;assert(!C.start('hearing'));
frame();go('witness','cover');assert(!C.choose('bench','present').ok);
load(JSON.stringify(S));go('proof','wax');go('bench','present');assert.equal(verdict(),'cleared');
assert.equal(flag('in_hiding'),false);assert(!C.start('hearing'));assert.equal(C.past('hearing').end,'cleared');
frame('escort');assert(!C.choose('proof','wax').ok);go('proof','archive');go('proof','match');go('witness','cover');go('bench','present');assert.equal(verdict(),'cleared');
frame();until(5);assert.equal(verdict(),'exiled');
frame();go('bench','leave');assert.equal(verdict(),'exiled');
life();W.recordDeath(IT,{year:69,cause:'prior death'});S.arc.prev[70]=1;start();assert(dead(IT));assert(!verdict());
console.log('Truce, exposure, framed, evidence, reload, verdict, withdrawal, prior death passed.');
