const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const I='char_itachi_uchiha',D='char_danzo_shimura',B=g.Crow;
function life(publicCase=true,weak=false){
  G.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
  const s=G.state();
  Object.assign(s,{age:17,rank:'jonin',level:40,cc:{pair:'fugaku_mikoto'}});
  W.ensure(s);W.setFlag('uchiha.itachi','loyal');W.setFlag('crow.anbu','accept');
  assert.match(B.panel(),/Two Children/);
  const picks=['home','sign',weak?'runner':'wax',weak?'double':'match','listen','gate','swear',publicCase?'public':'protect','night'];
  if(weak)picks[5]='guard';
  if(weak)picks[6]='beds';
  picks.forEach((v,i)=>assert.ok(B.choose(i,v),i+' '+B.panel()));
  assert.ok(C.active());
  assert.match(C.html(),/The Night Root Moved/);
}
function fight(id,outcome='win'){assert.ok(C.choose(id,'fight',outcome).ok,id);}
life();assert.equal(C.choose('captain','fight','win').ok,false);
fight('sluice');ev('S=JSON.parse(JSON.stringify(S))');fight('escort');fight('captain');
assert.equal(C.past('crow_root').end,'exposed');
assert.equal(W.actorStatus(D).state,'captive');assert.equal(G.state().ledger.flags['crow.reed'],'escaped');
assert.equal(B.choose(8,'night'),false);
G.state().age=20;assert.ok(B.choose(9,'back'));assert.match(B.panel(),/10\/10/);
life(false);fight('sluice');fight('captain');assert.equal(C.past('crow_root').end,'protected');assert.ok(W.actorStatus(D).available);
life();fight('sluice','lose');assert.ok(G.state().ledger.flags['crow.suspended']);assert.equal(G.state().ledger.flags['crow.reed'],'dead');
life();assert.ok(C.choose('withdraw','leave').ok);assert.equal(C.past('crow_root').end,'retreat');
life(true,true);fight('sluice');fight('captain');assert.equal(C.past('crow_root').end,'failed');
console.log('Loyal Crow · ten chapters, alternate outcomes, retreat, suspension, reload and replay guards passed');
G.newLife({name:'Hinoki',clan:'clan_uchiha',sex:'m',by:57,village:'village_konoha'});
const s=G.state();
Object.assign(s,{age:11,rank:'chunin',level:20,cc:{pair:'fugaku_mikoto'}});
assert.ok(B.choose(0,'truth'));B.open();
const offer=s.letters.pending.find(x=>x.kind==='mask');
assert.ok(offer);
assert.equal(B.choose(1,'sign'),false);
assert.ok(g.Letters.answer(offer.key,0));assert.ok(B.choose(1,'sign'));
assert.equal(B.choose(2,'runner'),false);
s.age=14;W.setFlag('uchiha.itachi','framed');assert.equal(B.choose(2,'runner'),false);
W.setFlag('uchiha.itachi','cleared');assert.ok(B.choose(2,'runner'));
W.recordDeath(I,{source:'test'});assert.equal(B.choose(3,'double'),false);
console.log('Loyal Crow · real ANBU advice, framing, hearing and death guards passed');
