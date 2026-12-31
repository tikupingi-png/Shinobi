const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
function life(clan='clan_senju'){
 G.newLife({name:'Rei',by:40,clan,sex:'m',village:'village_konoha'});
 const s=G.state();Object.assign(s,{age:40,rank:'jonin',level:85,rep:100,villageStanding:95,ryo:5000});
 g.P4.ensure(s);W.ensure(s);return s;
}
let s=life(); const api=g.Scars,me=api.key(s), k='char_kakashi_hatake';
assert.ok(me);
s.stats.taijutsu=80;
s.ryo=12000;s.actions=9;s.kg.kg_vitality_release={stage:0,mastery:0};
for(const n of ['broken arm','chakra burns','leg injury','concussion','deep cut'])ev('injure('+JSON.stringify(n)+',2,0)');
assert.ok(api.blocked());assert.match(api.self(),/deep cut/);
let f=ev('playerFighter()');const old=f.maxch,sp=f.speed;
api.start({p:f,spec:{enemy:{}}});
assert.ok(f.speed<sp&&f.maxch<old&&api.eyeBlocked(f));
assert.equal(s.stats.taijutsu,80);
assert.ok(api.treatment(me,false));assert.equal(s.injuries.length,0);assert.ok(!api.blocked());
assert.ok(api.self().includes('Field scar'));
assert.ok(W.setStatus(k,'injured',{until:81,why:'Offscreen battle'}));assert.ok(s.ledger.wounds[k]);
assert.equal(ev('fieldAvailable("'+k+'")'),false);assert.match(api.roster(true),/Kakashi/);
ev('S=JSON.parse(JSON.stringify(S))');s=G.state();assert.equal(W.actorStatus(k).state,'injured');
assert.equal(W.actorStatus(k,s,82).state,'available');
assert.ok(api.treatment(k,false));assert.equal(W.actorStatus(k).state,'available');
assert.ok(W.setStatus(k,'captive',{until:82}));
assert.equal(W.setStatus(k,'injured',{until:82}),false);
assert.ok(!api.treatment(k,false));assert.equal(W.actorStatus(k).state,'captive');
W.setStatus(k,null);
const ally={id:k,cid:k,n:'Kakashi',canon:true};
api.squad({matchups:[{ally,enemy:{id:'temp'},allyWon:false}],lines:[]});
assert.equal(W.actorStatus(k).state,'injured');assert.ok(!s.ledger.wounds[me].arm);
g.SL_AUTO=false;ev('HEADLESS=false');let carried=0;
const rescue=api.shield({downedAllies:[ally]},()=>carried++);
ev('HEADLESS=true');g.SL_AUTO=true;
assert.match(rescue.text,/Permanent/);rescue.fn();assert.equal(carried,1);
assert.ok(s.ledger.wounds[me].arm);assert.equal(W.actorStatus(k).state,'available');
assert.ok(api.treatment(me,true));assert.ok(s.ledger.wounds[me].arm&&s.ledger.wounds[me].fitted);
assert.ok(!api.treatment(me,true));
console.log('Scars passed: battle penalties, identity, offscreen recovery, captivity, warned rescue and prosthetic.');
const npc=g.NPCSIM.pool('village_konoha')[0];assert.ok(npc?.id?.startsWith('sim:'));
assert.ok(W.setStatus(npc.id,'injured',{until:80,why:'Patrol'}));
const kind=s.ledger.wounds[npc.id].kind;
ev('S=JSON.parse(JSON.stringify(S))');s=G.state();
assert.equal(g.NPCSIM.can(npc.id).ok,false);
assert.equal(s.ledger.wounds[npc.id].kind,kind);
assert.equal(W.actorStatus(npc.id,s,81).state,'available');
assert.ok(api.roster(true).includes(npc.name));
console.log('Generated NPC persistence passed');
