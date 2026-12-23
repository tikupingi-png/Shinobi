// Year 70 crisis. Use the same headless game harness as smoke-crisis.js.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('boot();\n})();'))s=s.replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const FU='char_fugaku_uchiha',MI='char_mikoto_uchiha',SH='char_shisui_uchiha',IT='char_itachi_uchiha';
let S;
function life(clan='nara',village='konoha'){
  G.newLife({name:'Test',by:45,clan:'clan_'+clan,village:'village_'+village,sex:'f'});
  S=G.state();S.age=25;S.rank='jonin';S.health=100;S.level=50;S.rep=80;S.anbu=null;S.posts=[];
  ev('stS(); p4ensure(S)');W.ensure(S);
}
const start=()=>assert(C.start('massacre')),past=()=>C.past('massacre');
function go(r,c,v){let x=C.choose(r,c,v);assert(x.ok,r+'/'+c+' '+x.reason);return x;}
function finish(){for(let i=0;i<9&&C.active();i++)assert(C.wait());assert(past());}
function load(s){ev('S=JSON.parse('+JSON.stringify(s)+')');S=G.state();}
const route=r=>C.routes().find(x=>x.id===r).st;
life('uchiha');S.age--;ev('ageUp()');assert.equal(C.active()?.id,'massacre');assert(C.html().includes('The last patrol'));
ev('ageUp()');assert.equal(S.age,25);assert(!ev('useAction()'));finish();assert.equal(past().end,'massacre');
for(const id of [FU,MI])assert.equal(W.actorStatus(id).state,'dead');
assert(!C.start('massacre'));assert(!ev("ST_EV.some(e=>['massacre','massacre_head'].includes(e.id))"));
life('nara','suna');assert(!C.start('massacre'));
life();S.age=24;assert(!C.start('massacre'));
for(const set of [()=>S.arc.prev[70]=1,()=>W.setFlag('world.uchiha_accord',true),()=>S.arc.f.uchihaSafe=1]){
  life();set();start();assert(!C.active());assert.equal(past().end,'prevented');assert(S.arc.prev[70]);assert.equal(W.actorStatus(SH).state,'dead');
  S.age++;assert(W.actorStatus(FU).available);assert(W.actorStatus(MI).available);
}
life();S.rank='genin';S.rep=0;start();assert.equal(route('police'),'locked');assert.equal(route('clan'),'locked');assert.equal(route('anbu'),'locked');
go('street','knock');go('street','cart');finish();assert.equal(past().end,'refuge');assert.equal(S.ledger.flags['massacre.homes_warned'],60);
life('uchiha');S.clanStanding=70;start();go('clan','vote');go('clan','escort');assert(!C.choose('council','inquiry').ok);go('police','trace','win');
go('council','inquiry');go('council','accord');assert.equal(past().end,'accord');assert(S.arc.prev[70]);assert(S.ledger.flags['world.uchiha_accord']);
const paid=S.ryo;load(JSON.stringify(S));assert(!C.start('massacre'));assert.equal(S.ryo,paid);S.age++;assert(W.actorStatus(FU).available);
life();start();assert.equal(route('shisui'),'locked');C.wait();assert.equal(route('itachi'),'open');assert(!C.choose('itachi','hold').ok);finish();
life();S.rep=0;ev("stSave('char_shisui_uchiha')");for(const id of [SH,IT])S.npc[id]={met:1,rel:60};
start();go('shisui','witness');go('itachi','hold');go('council','inquiry');go('council','accord');assert.equal(past().end,'accord');
for(const state of ['missing','captive','injured']){
  life();W.setStatus(IT,state,{until:71});start();C.wait();assert.equal(route('itachi'),'locked');finish();assert(!past().text.join(' ').includes('Itachi'));
}
life();S.anbu={rank:1};start();const snap=JSON.stringify(S);
function replay(){load(snap);go('anbu','duel');finish();return JSON.stringify([past(),S.ryo,S.health]);}
assert.equal(replay(),replay());load(snap);go('anbu','duel','lose');assert.equal(S.health,82);assert(!C.settle('win').ok);finish();
life();start();go('police','trace','lose');assert(!C.choose('police','trace').ok);finish();assert.equal(past().end,'massacre');
life();W.recordDeath(FU,{year:69,cause:'prior event'});W.setFlag('world.uchiha_accord',true);start();assert.equal(W.actorStatus(FU).state,'dead');
life();S.rank='anbu';start();go('anbu','shadow','win');go('itachi','hold');go('council','inquiry');go('council','appeal','lose');finish();assert.equal(past().end,'massacre');
console.log('Year 70 passed — seven routes, prevention, availability, travel, failure, replay and rewards.');
