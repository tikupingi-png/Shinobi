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
const N=g.NPCSIM,R=g.Growth;
R.year();
for(const v of ['konoha','suna','kiri','kumo','iwa']){
 const people=Object.keys(s.growth).filter(k=>k.startsWith('sim:'+v+':'));
 assert(people.length>30,v);
 assert(people.every(k=>R.read(k).training===1));
}
const k=Object.keys(s.growth).find(k=>k.startsWith('sim:')&&N.rank(k)==='genin'&&N.get(k).age>=18&&N.get(k).age<40);
assert(k);
for(let i=0;i<12;i++)R.mission([{id:k,name:'Sand'}],'S',true);
assert.equal(N.rank(k),'jonin');
assert.equal(R.read(k).levels,8);
assert(N.get(k).lv<=44);
ev('save();S=JSON.parse(localStorage.getItem(SAVE_KEY))');
R.year();
assert.equal(R.read(k).training,1);
assert.equal(N.rank(k),'jonin');
console.log(Object.keys(s.growth).length,'records across villages, earned promotions and reload passed');
