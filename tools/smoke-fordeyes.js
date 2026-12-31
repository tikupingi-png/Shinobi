// The ford. Physical ownership, witnessed grief and an unchanged existing Mangekyō.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const E=ev('FordEyes'),I='char_izuna_uchiha';
function crossing(stage=3,pledge=false){
  G.newLife({name:'Test',by:-9,clan:'clan_uchiha',village:'village_konoha',sex:'f',cc:'izuna'});
  const s=G.state();s.by=-9;s.age=6;s.cc={pair:'izuna'};s.kg.kg_sharingan={stage,mastery:99};
  s.ledger=null;ev('stS();p4ensure(S)');W.ensure(s);
  assert(!E.madaraEMS());assert(C.start('ford'));
  if(pledge)assert(C.choose('promise','pledge').ok);
  while(C.active().t<7)assert(C.wait());
  assert(C.active().f.witness);
  return s;
}
function finish(id){
  assert(C.choose('eyes',id).ok,id);
  while(C.active())assert(C.wait());
  assert(W.isDead(I));
}
let s=crossing();
finish('keep');
assert.equal(s.mk.set,'izuna');
assert.equal(s.mk.L.ab,'severance_gaze');assert.equal(s.mk.R.ab,'zero_gap');
assert.equal(E.owner(),'keep');assert(!E.madaraEMS());
assert.equal(s.ey.jar.filter(j=>j.cid===I).length,1);
ev('eyJarAdd("kg_sharingan","Izuna",{cid:"char_izuna_uchiha"})');
assert.equal(s.ey.jar.filter(j=>j.cid===I).length,1);
s.ey.jar=[];assert.equal(E.owner(),'taken');assert(!E.madaraEMS());
s=crossing(2);finish('madara');assert(!s.mk);assert(E.madaraEMS());
s=crossing();ev("awaken('kg_mangekyo_sharingan','before the crossing')");const mk=JSON.stringify(s.mk);
finish('seal');assert.equal(JSON.stringify(s.mk),mk);assert(!E.madaraEMS());
s=crossing(3,true);
assert(!C.choose('eyes','keep').ok);assert(!C.choose('eyes','seal').ok);
finish('madara');assert(E.madaraEMS());
s=crossing();ev('eySock().L=null');finish('seal');assert(!s.mk.L);assert.equal(s.mk.R.ab,'zero_gap');
console.log('Ford inheritance, possession, promises and awakening checks passed.');
