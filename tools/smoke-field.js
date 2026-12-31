const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(APP,'index.html'),'utf8');const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function game(){
  const els={},store={};const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;vm.createContext(ctx);
  for(let s of sc){if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');vm.runInContext(s,ctx);}
  return ctx;}
const g=game(),G=g.ShinobiLife,C=g.CRISIS,ev=g.__ev,W=g.WLEDGER;
G.newLife({name:'Rei',by:40,clan:'clan_senju',village:'village_konoha',sex:'m'});
const s=G.state();Object.assign(s,{age:30,level:80,rank:'kage',rep:95});
const B=g.Field,team=(n,name='Stone')=>Array.from({length:n},(_,i)=>({gen:1,n:name+i,tier:'C',pl:40,v:name==='Stone'?'village_iwa':s.village}));
const spec=()=>({title:'Hill',rank:'C',v:'village_iwa',us:team(6,'Leaf'),them:team(7)});
let b=B.create(spec());
function move(u,el,name,p=100,rank='B'){
 const m={tid:'test'+el,id:'t:test'+el,cost:10,el,rank,name,cat:'off',fx:[{k:'d',p,s:'ninjutsu'}],cd:3};
 u.f.moves=[m];u.f.maxch=u.f.ch=100;
 return B.list(b,u).find(a=>a.id===m.id);
}
assert.equal(B.standing(b,0).length,6);assert.equal(B.standing(b,1).length,6);
let hero=b.units[0];hero.f.speed=500;
B.round(b,move(hero,'water','Great Flood',1500,'S'));
assert.equal(B.standing(b,1).length,1);assert.equal(b.wave[1],2);assert.equal(b.zones[0].ground,'water');
assert.ok(hero.f.ch<100);
let called=0;b.o.onDone=()=>called++;B.auto(b);B.settle(b);assert.equal(called,1);
function setup(){
 b=B.create({...spec(),us:team(1,'Leaf'),them:team(1)});
 for(const u of b.units){
   u.f.hp=u.f.maxhp=12000;u.f.speed=10;u.f.dodge=-100;
   u.intent.a={id:'guard',label:'Guard'};
 }
 return b.units;
}
let [p,m,t]=setup();p.f.speed=m.f.speed=150;
let a=move(p,'wind','Wind knife');move(m,'fire','Flame');
assert.equal(B.pairs(b,a)[0].name,'Firestorm');b.partner=m.i;B.round(b,a);
assert.ok(p.f.ch<100&&m.f.ch<100&&b.fx.includes('joint'));
[p,m,t]=setup();a=move(p,'wind','Wind knife');move(m,'fire','Flame');b.partner=m.i;t.f.speed=300;t.intent={dest:0,target:m.i,a:move(t,'water','Water dart')};
B.round(b,a);assert.ok(!b.fx.includes('joint')&&b.c.log.join(' ').includes('interrupted'));
for(const fast of [true,false]){
 [p,m,t]=setup();p.f.speed=100;m.f.speed=fast?300:5;m.pos=t.pos;B.terrain(b,t,'water');
 B.order(b,m,'clear');B.round(b,move(p,'lightning','Arc',300));
 assert.equal(m.f.hp===12000,fast);assert.notEqual(m.pos,t.pos);
}
[p,m,t]=setup();b.dest=2;B.round(b,move(p,'water','Water dart'));assert.equal(p.pos,2);assert.equal(p.f.ch,100);
b.dest=1;B.order(b,m,'hold');B.round(b,move(p,'water','Water dart'));assert.equal(p.pos,1);assert.ok(p.f.ch<100);
b.zones[t.pos].ground='water';B.terrain(b,t,'earth');assert.equal(b.zones[0].ground,'mud');B.terrain(b,t,'wall');B.terrain(b,t,'blast');assert.equal(b.zones[0].cover,'');
[p,m,t]=setup();p.f.hp=0;m.m.bond=100;B.round(b);assert.ok(p.f.hp>0);
[p,m,t]=setup();p.f.hp=0;m.f.hp=10;B.round(b);assert.equal(b.end,'retreat');
for(const api of [g.SQUAD,g.TM]){
 let done=0;api.battle({...spec(),lethal:false,onDone:r=>{assert.equal(typeof r.win,'boolean');done++;}});assert.equal(done,1);
}
console.log('PASS squad & war, waves, area damage, joint attack, interrupts, water, movement, rescue and retreat');
