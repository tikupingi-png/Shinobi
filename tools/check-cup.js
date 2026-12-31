const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const I='char_itachi_uchiha',B='char_sasuke_uchiha';
function life(status='loyal',support=2,fallen=false){
 G.newLife({name:'Rin',by:56,clan:'clan_uchiha',village:'village_konoha',sex:'f'});
 let s=G.state();s.age=24;s.health=100;s.level=65;s.rank='jonin';
 ev('stS();p4ensure(S)');W.ensure(s);
 (s.saved??={})[I]=70;
 W.setFlag('massacre.occurred',fallen);W.setFlag('uchiha.itachi',status);W.setFlag('uchiha.support',support);
 assert.equal(C.start('succession'),!fallen);
 if(!fallen)assert(C.html().includes('The red cord'));
 return s;
}
function go(choice,r='ring',outcome='win'){
 const result=C.choose(r,choice,outcome);assert(result.ok,result.reason||choice);
 ev('S.crisis=JSON.parse(JSON.stringify(S.crisis))');
}
function winner(id){
 assert(!C.active());assert.equal(C.past('succession').end,id);
 assert.equal(G.state().ledger.flags['uchiha.head'],id);
 assert(!C.start('succession'));
 if(id==='player')assert(ev('khIsHead()'));
 else if(id!=='local')assert.equal(ev('khHeadChar()?.id'),id);
}
life('loyal',1,true);
life();go('captain');go('sasuke');go('itachi');winner('player');
life();go('captain');go('bow');winner(I);
life('cleared',5);go('heel','corner');go('back','corner');winner(B);
life('framed',8);go('captain');go('sasuke');winner('player');
life('cleared',9);go('captain');go('sasuke','ring','lose');winner(B);
life();W.recordDeath(B,{year:79,cause:'test'});go('captain');go('itachi');winner('player');
life();ev("Object.assign(S.crisis.active,{pend:{r:'ring',c:'captain'}});Object.assign(S.crisis.active.f,{hp:35,ch:4})");
assert(ev("(()=>{const p=newCombat({kind:'duel',rank:'A',title:'cup',enemy:stEnemy('Guard',null,'A')}).p;return p.hp===35&&p.ch===4;})()"));
console.log('Uchiha succession passed: prevention, player, brothers, training, withdrawal, loss, death, reload and carry-over.');
