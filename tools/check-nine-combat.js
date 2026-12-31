const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
function duel(specialist=false,route='hunt'){
 G.newLife({name:'Rei',by:36,clan:'clan_nara',village:'village_konoha',sex:'f'});
 const s=G.state();s.age=26;s.health=100;s.level=90;s.rank='kage';s.kg={};s.learned=specialist?{sg_ftg_core:1}:{};
 ev('stS();p4ensure(S)');W.ensure(s);
 assert(C.start('kyuubi'));assert(C.active());
 C.wait();C.wait();
 C.active().pend={r:route,c:route==='hunt'?'duel':'overpower'};
 return enter();
}
function enter(){
 return ev(`window.c9=newCombat({kind:"duel",rank:"S",title:"Attack",enemy:stEnemy("The masked man",null,"S",0),lethal:false,noKS:1,onEnd:r=>CRISIS.settle(r)})`);
}
const cue=()=>ev('NineCombat.cue(c9)');
const respond=kind=>ev(`NineCombat.answer(c9,"${kind}",NineDefense.available(CRISIS.ctx())[0]?.id)`);
let c=duel();
assert.match(cue(),/Rain/);
const hp=c.e.hp;
ev('step(c9,"basic")');assert.equal(c.e.hp,hp);
assert(C.active().pend.alert);assert.match(cue(),/Solid/);
const card=ev('NineCombat.alertCard(CRISIS.ctx())');
for(const k of ['withdraw','send','delay'])assert(card.includes('data-aid="'+k+'"'));
ev('step(c9,"basic")');assert.equal(c.turn,1);
ev('S.crisis=JSON.parse(JSON.stringify(S.crisis))');
const resumed=enter();
assert.equal(resumed.turn,1);assert.equal(resumed.p.hp,c.p.hp);assert.equal(resumed.e.hp,c.e.hp);assert.equal(resumed.p.ch,c.p.ch);
assert(C.active().pend.alert);
assert(respond('send'));assert(!respond('withdraw'));
ev('c9.e.shield=0;c9.p.skip=0;c9.p.sts=[];step(c9,"basic")');
assert(resumed.e.hp<hp);
if(!resumed.over)ev('finish(c9,"win")');
assert(C.active().f.shelterSaved);assert(!C.active().pend);
c=duel(true);assert.match(cue(),/Phasing/);
ev('autoResolve(c9)');assert(C.active().pend.alert);
assert(respond('withdraw'));assert.equal(c.res,'flee');
assert(C.active().f.shelterSaved);assert(C.active().f.retreats);
c=duel(false,'subdue');assert.equal(cue(),'');assert.equal(c.spec.enemy.beast,'kurama');assert(c.e.moves.some(m=>m.tid==='tq_bijuu_bomb'));
ev('step(c9,"guard")');assert(respond('delay'));
ev('finish(c9,"lose")');
assert(C.active().f.shelterLost);assert(C.active().f.retreats);
assert(G.state().alive);
console.log('Nine-Tails combat OK · phase timing, both warnings, reload, auto pause, send, withdraw and delay');
