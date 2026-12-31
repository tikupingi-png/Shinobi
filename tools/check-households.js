const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
const L=g.FamilyLife;
let s;
function life(by=62,clan='clan_uchiha',cc='fugaku_mikoto'){
 G.newLife({name:'Rei',by,cc:cc||undefined,clan,sex:'m',village:'village_konoha'});
 s=G.state();W.ensure(s);
}
function year(y){
 s.age=y-s.by;s.rp=30;s.tp=10;
 ev('CCHILD.sync()');
 L.check();
}
function pick(id,keep){
 const a=L.scenes().find(x=>x.id===id);
 assert(a,id+' missing in '+L.scenes().map(x=>x.id));
 assert(a.choices.length>=2,id);
 const c=keep?a.choices.find(x=>x.keep===keep):a.choices[0];
 assert(c,id+' missing option '+keep);assert(L.choose(a,c));assert(!L.choose(a,c));
}
function reload(){ev('S=JSON.parse(JSON.stringify(S))');s=G.state();}
const A='char_sasuke_uchiha',I='char_itachi_uchiha';
life();year(69);
const first=L.scenes();
assert.equal(first.length,10,first.map(x=>x.id).join(','));
pick('uSleeve','uCover');pick('uSecret','uWitness');pick('uLesson','uCoach');
reload();
assert(L.has('uWitness'));assert.match(L.profile(A),/Train together/);
year(70);W.setFlag('massacre.occurred',false,s);W.setFlag('uchiha.itachi','loyal',s);
pick('uGate','uWalk');year(71);pick('uFourth');year(72);
assert(L.refuses(A));reload();
const sib=s.family.find(f=>f.charId===A);
sib.rel=100;
assert(L.refuses(A));assert(L.train(sib));assert(!L.refuses(A));
assert.match(L.profile(A),/Made amends/);assert(!L.train(sib));
assert(g.Growth.read(A).xp>=35);
W.setStatus(I,'injured',{until:73});assert(!L.available(s.family.find(f=>f.charId===I)));
life();year(69);pick('uLesson','uCoach');
assert(L.train(s.family.find(f=>f.charId===A)));assert.match(L.profile(A),/Kept in Year/);
const seen=new Set();
life(-26,'clan_senju',null);
const K='char_kawarama_senju',T='char_itama_senju';
s.saved={[K]:-18,[T]:-15};
for(let y=-19;y<=4;y++){
 year(y);
 for(const a of L.scenes()){
   assert(a.choices.length>=2,a.id);
   assert(!a.text.includes('undefined'),a.id);
   seen.add(a.id);pick(a.id);
 }
}
assert.equal(seen.size,12,[...seen].join(','));
life(-26,'clan_senju',null);s.saved={[K]:-18};year(-15);
W.recordDeath(T,{source:'test',silent:true});year(-14);reload();
assert(!L.scenes().some(a=>a.actor===T));assert(L.scenes().some(a=>a.actor===K));
W.recordDeath(K,{source:'test',silent:true});reload();assert(!L.scenes().some(a=>a.actor===K));
life(40,'clan_nara',null);year(63);
const one={id:'f_one',name:'Kai',age:19,alive:true,sib:true},two={...one,id:'f_two'};
s.family.push(one,two);
W.recordDeath(one,{source:'test',silent:true});W.syncAllSystems(s);
assert(!W.isDead(two));assert(L.available(two));
s.killed.char_itama_senju=0;W.syncAllSystems(s);
assert.equal(W.getDeath(T).year,0);
console.log('All 24 family encounters, promises, later deaths, same names and Year 0 passed');
