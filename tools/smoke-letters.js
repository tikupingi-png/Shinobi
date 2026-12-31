// Earned promotions, command, and a real council vote on the same saved life.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const IT='char_itachi_uchiha',V='village_konoha',N=g.NPCSIM;
G.newLife({name:'Twin',by:57,clan:'clan_uchiha',village:V,sex:'m'});
let S=G.state();S.age=15;S.rank='jonin';S.health=100;S.level=51;S.posts=[];
ev('stS(); p4ensure(S)');W.ensure(S);N.ensure();
const L=g.Letters;
S.age=11;S.cc={pair:'fugaku_mikoto'};L.year();L.year();
const key=S.letters.pending.find(x=>x.id===IT)?.key;
assert(key);assert(!L.decision());assert(L.notice());assert.notEqual(N.get(IT).title,'ANBU');
S.age=12;L.year();assert(L.barred(69));assert(!L.decision());
const saved=JSON.stringify(S);
function load(){ev('S=JSON.parse('+JSON.stringify(saved)+')');S=G.state();}
load();W.setFlag('cliff.danzo_caught',true);assert(L.answer(key,0));assert.equal(L.decision(),'decline');
load();W.setFlag('crow.evidence',4);
assert(L.answer(key,0));assert.equal(L.decision(),'decline');assert(!L.answer(key,0));
assert(L.barred(69));assert(!N.history(IT).some(x=>x.t.includes('ANBU')));
load();assert(L.answer(key,0));assert.equal(L.decision(),'accept');assert.equal(N.get(IT).title,'ANBU');
load();W.recordDeath(IT,{year:69,name:'Itachi',source:'test',silent:true});assert(!L.answer(key,1));
load();
const foreign='char_gaara_kazekage';
S.age=23;S.letters.pending=[];S.family=[];S.partner=null;S.team=null;S.kids=[];
S.npc={[foreign]:{met:true,rel:81}};
S.letters.last=null;
L.year();const m=S.letters.pending.find(x=>x.id===foreign);assert(m);
assert(L.answer(m.key,0));assert.equal(S.letters.plans[foreign].year,81);
g.SL_VOTE_MANUAL=true;
function start(){
  load();L.answer(key,0);S.age=23;S.rep=S.villageStanding=99;
  W.setFlag('uchiha.itachi','loyal');S.saved=S.saved||{};S.saved[IT]=70;
  S.npc[IT]={met:true,rel:81};
  S.growth??={};S.growth[IT]={missions:6,solo:5,levels:8,joninYear:72,commandYear:74};
  ev("p4succeed(curYear(),p4canon(S.village,curYear()),S.pol.seat,'stepped down')");
  act('Stand as candidate');
}
function act(name){
  const v=g.Vote.view(),a=v.choices.find(x=>x.text.startsWith(name));
  assert(a,'Missing '+name+' from '+JSON.stringify(v));a.fn();
}
start();act('Ask Itachi');assert(S.vlead.succ.ballot.endorsed);
assert(!S.vlead.succ.ballot.cands.some(c=>c.id===IT));
act('Let the council');assert(S.vlead.succ.done);
start();W.setFlag('crow.support','back');act('Ask Itachi');assert(!S.vlead.succ.ballot.endorsed);
act('Withdraw and endorse');assert(S.vlead.succ.done);assert(S.npc[IT].rel>81);assert(!S.pol.seat.player);
start();W.setFlag('crow.support','back');act('Vote for yourself');assert(S.npc[IT].rel<81);
// Two people never send the same letter within five years, and nobody sends one twice.
load();S.age=23;S.team=null;S.partner=null;S.kids=[];S.npc={};S.family=[1,2,3].map(i=>({id:'sib'+i,name:'Sibling '+i,role:'Sister',sib:true,age:20+i,sex:'f',alive:true,rel:80}));S.letters=null;
{const all=[];for(let i=0;i<14;i++){L.year();for(const m of S.letters.pending.slice()){all.push([m.name,m.kind,m.y]);L.answer(m.key,2);}S.age++;}
  assert(all.length>=2,'letters still come: '+all.length);
  all.forEach((a,i)=>all.slice(0,i).forEach(b=>{assert(!(a[1]===b[1]&&a[2]-b[2]<5),'the same letter in '+b[2]+' and '+a[2]);assert(!(a[0]===b[0]&&a[1]===b[1]),a[0]+' wrote twice: '+a[1]);}));}
console.log('PASS Private correspondence across villages, waiting and evidence, ANBU service, alternate elections and trust.');
