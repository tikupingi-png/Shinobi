const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const id='char_itachi_uchiha';
G.newLife({name:'Aki',cc:'fugaku_mikoto',village:'village_konoha',clan:'clan_uchiha',by:57,sex:'m'});
const s=G.state();s.age=13;s.rank='jonin';s.level=45;s.actions=4;
W.ensure(s);W.setFlag('massacre.occurred',false,s);W.setFlag('uchiha.itachi','loyal',s);
assert.equal(ev('uchihaKin()'),'itachiTwin');
s.team={mates:[{id,canon:1,name:'Itachi Uchiha'}],bonds:{}};
const profile=()=>g.getAllyProfile('c',id),family=()=>g.getAllyProfile('f','f_cc_itachi');
const before=profile(),pl=g.TM.pl({cid:id});
assert.equal(g.Growth.read(id).xp,0);
ev('window.oldBattle=sqBattle; sqBattle=function(opts){opts.onDone({win:true});opts.onDone({win:true});}');
for(let i=1;i<=2;i++){
  assert(ev('sqStartMission(SQ_MISSIONS[0].id,{free:true,noMatchup:true})'));
  assert.equal(g.Growth.read(id).missions,i);
  assert.equal(g.Growth.read(id).xp,50*i);
  ev('save();S=JSON.parse(localStorage.getItem(SAVE_KEY))');
  assert.equal(g.Growth.read(id).missions,i);
}
ev('sqBattle=oldBattle');
assert.equal(profile().level,before.level+1);
assert.equal(family().level,profile().level);
assert.equal(family().power,profile().power);
assert.equal(g.TM.pl({cid:id}),pl+3);
assert.equal(profile().power,before.power+3);
assert(!G.state().growth.f_cc_itachi);
const r=g.Growth.read(id);
G.state().team=null;
G.state().age++;
g.Growth.year();g.Growth.year();
assert.equal(r.training,1);assert.equal(r.solo,1);assert(r.xp>100);
W.setStatus(id,'injured',{until:73,why:'resting'});
G.state().age++;g.Growth.year();assert.equal(r.training,1);
W.recordDeath(id,{source:'test',silent:true});G.state().age+=2;g.Growth.year();assert.equal(r.training,1);
for(let i=0;i<24;i++)g.Growth.mission([{id:'mate1',name:'Rei'}],'S',true);
assert.equal(g.Growth.read('mate1').levels,8);
assert.equal(g.Growth.power('mate1',160),145);
console.log('Twin squad, XP, reload, power, family, solo training, injury, death and ceiling passed');
