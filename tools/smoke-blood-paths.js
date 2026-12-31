const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
G.newLife({name:'Rei',by:40,clan:'clan_senju',village:'village_konoha',sex:'f'});
const s=G.state(),P=g.Paths,A=G.combat;
Object.assign(s,{age:30,rank:'jonin',level:65});
let cast=0,count=0;
for(const k of Object.keys(g.SHINOBI_DATA.kgs)){
 assert.equal(P.defs[k]?.length,3,k);count++;
 s.kg={[k]:{stage:0,mastery:0}};
 assert.ok(P.ready(k,0));assert.ok(!P.ready(k,1));assert.ok(P.panel().includes('ULTIMATE'));
 const ms=k.includes('mangekyo');
 if(ms)s.mk={L:{m:100},R:{m:100}};
 s.kg[k]={stage:4,mastery:100,path:[2,2,0]};
 ev("mtGet('clan').lv=5");
 for(let i=0;i<3;i++){
  assert.ok(P.ready(k,i),k);assert.ok(g.PathFX.scene(k,i),k);
  if(ms)continue;
  const c=g.battle=A.newCombat({kind:'test',title:k,rank:'A',enemy:A.genEnemy('A')});
  P.sync(c.p);P.sync(c.p);
  const hits=c.p.moves.filter(x=>x.pathKey===k&&x.pathIndex===i);
  assert.equal(hits.length,1,k+':'+i);
  const m=hits[0];c.p.ch=m.cost;
  assert.ok(A.legal(c,c.p).some(a=>a.id===m.id),k+':'+m.name);
  ev('doAction(battle,battle.p,battle.e,'+JSON.stringify(m.id)+')');
  assert.ok(c.p.cds[m.id]>0,k+':'+m.name);cast++;
 }
 delete s.mk;
}
console.log(count+' runtime paths, '+cast+' distinct casts and every scene passed');
s.kg={kg_sharingan:{stage:3,mastery:100},kg_mangekyo_sharingan:{stage:0,mastery:100,path:[2,2,0]}};
s.mk={};ev("mkuSetSockets('itachi','both');S.mk.L.m=100;S.mk.R.m=100");
const fight=g.pathFight=A.newCombat({kind:'test',title:'Eye test',rank:'S',enemy:A.genEnemy('S')});
assert.equal(fight.p.moves.filter(m=>m.pathKey==='kg_mangekyo_sharingan').length,0);
assert.equal(fight.p.eyes.filter(x=>x.id==='eye:sus').length,1);
fight.p.ch=999;ev("doAction(window.pathFight,window.pathFight.p,window.pathFight.e,'eye:L')");
assert.ok(s.kg.kg_mangekyo_sharingan.path[0]>2);console.log('MS enhancement on existing socket passed');
