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
const g1=g.Growth,N=g.NPCSIM;
for(let i=0;i<10;i++)g1.mission([{id,name:'Itachi'}],'S',true);
assert(g1.path(id).signature);
assert.equal(g1.path(id).gift,'Sharingan');
const f=ev("enemyFighter({cid:'char_itachi_uchiha',name:'Itachi',tier:'S',lv:45,base:60})");
assert(f.moves.some(m=>m.id==='t:signature:'+id));
assert(N.cardHTML(id).includes('Training'));
W.recordDeath('char_shisui_uchiha',{source:'test',silent:true});
g1.mission([{id,name:'Itachi'}],'A',true);
assert.equal(g1.path(id).gift,'Mangekyō Sharingan');
ev("window.duelTest=newCombat({kind:'duel',rank:'S',enemy:{cid:'char_itachi_uchiha',name:'Itachi',tier:'S',lv:45,base:60}})");
const enemy=g.duelTest.e, ch=enemy.ch;
ev("doAction(duelTest,duelTest.e,duelTest.p,'t:signature:char_itachi_uchiha')");
assert(enemy.ch<ch);assert(enemy.cds['t:signature:'+id]);
assert(g1.path('char_naruto_uzumaki').bond===0);
for(let i=0;i<16;i++)g1.mission([{id:'char_naruto_uzumaki',name:'Naruto'}],'S',true);
assert(g1.path('char_naruto_uzumaki').bond>=75);
assert(g1.details(id).includes('Mangekyō'));
for(let i=0;i<100;i++){s.age=13+i;g1.year();}
console.log('world records',Object.keys(s.growth).length,JSON.stringify(s.growth).length);
