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
W.setFlag('uchiha.itachi','loyal');S.saved=S.saved||{};S.saved[IT]=70;
const job=()=>N.candidates(V,'anbu_cmdr').some(p=>p.id===IT);
const ballot=()=>ev("whPick(S.village,curYear(),7,[]).some(x=>x.id==='char_itachi_uchiha')");
assert.equal(N.rank(IT),'chunin');
assert(!job()&&!ballot());
function progress(year,levels,solo){
  S.age=year-57;
  S.growth??={};const r=S.growth[IT]??={};Object.assign(r,{xp:levels*100,levels,missions:1,solo,training:6});g.Growth.promote(IT,r,year);
}
progress(72,2,2);
assert.equal(N.rank(IT),'jonin');
assert(!job());assert(N.history(IT).some(x=>x.t.includes('Jōnin')));
progress(74,5,6);
assert(job());assert(N.appoint(V,'anbu_cmdr',IT));
assert.equal(N.holder(V,'anbu_cmdr')?.id,IT);
assert.equal(ev("Growth.title('char_itachi_uchiha')"),'ANBU Commander');
assert(!ballot());
progress(77,7,9);
assert(ballot());assert.notEqual(S.pol.seat?.id,IT);
const saved=JSON.stringify(S);
function load(){ev('S=JSON.parse('+JSON.stringify(saved)+')');S=G.state();}
for(const state of ['framed','exiled']){
  W.setFlag('uchiha.itachi',state);assert(!ballot()&&!job());assert.equal(N.holder(V,'anbu_cmdr'),null);
}
load();W.setFlag('uchiha.itachi','cleared');assert(ballot());
W.recordDeath(IT,{year:77,name:'Itachi Uchiha',source:'test',silent:true});assert(!ballot()&&!job());
load();S.age=23;assert(ballot());
// A council strongly backing the alternate candidate can actually seat him.
ev("const restoreR=R;try{R=()=>0.999;p4succeed(curYear(),p4canon(S.village,curYear()),S.pol.seat,'stepped down');}finally{R=restoreR;}");
assert.equal(S.pol.seat.id,IT);assert.equal(N.rank(IT),'kage');
assert.equal(N.holder(V,'anbu_cmdr'),null);
console.log('PASS Itachi earns Jōnin, ANBU command and council nomination. Exiled, framed and dead variants excluded.');
