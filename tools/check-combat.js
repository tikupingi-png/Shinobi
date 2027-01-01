// Cross-feature release checks against the actual bundled index (no browser dependency).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,2,'two original game scripts expected');
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},clientWidth:390,clientHeight:640,scrollHeight:1200,scrollTop:0,scrollLeft:0,classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},setAttribute(){},addEventListener(){},insertAdjacentHTML(){}};}
const store={},els={},math=Object.create(Math);
let seed=74000;
math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,innerWidth:390,
 document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;
vm.createContext(ctx);vm.runInContext(scripts[0],ctx,{timeout:10000});
const exposed=scripts[1].replace(/boot\(\);(\s*\}\)\(\);\s*)$/,'window.__ev=function(x){return eval(x)};boot();$1');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,M=ctx.GW_API,T=ctx.TW,VF=ctx.VF,ev=ctx.__ev;
assert.ok(G&&D&&VF&&T&&M);
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;S.ryo=100000;S.rep=80;S.posts=S.posts||[];if(!S.posts.includes('clan_head'))S.posts.push('clan_head');if(ctx.CDP&&ctx.CDP.kh)ctx.CDP.kh().power=80;return S;}
const state=life('clan_senju',27,23,48);
state.learned.sg_heal_str=1;
state.stats.chakra_control=100;
const c=ev("newCombat({title:'Training',spar:true,enemy:genEnemy('B')})");
ctx.testFight=c;
assert.ok(c.p.impact154);
assert.ok(!c.p.moves.some(m=>m.tid==='tq_sg_strength'));
const test=code=>ev('(function(c,p,e){'+code+'})(window.testFight,window.testFight.p,window.testFight.e)');
const sample=ev("Object.keys(D.techs).find(id=>D.techs[id].r==='D'&&D.techs[id].g==='off'&&ampEligible154(mkMove(id)))");
const m=ev('mkMove('+JSON.stringify(sample)+')');
c.p.moves=[m];c.p.ch=500;
let baseCost=m.cost;
const first=test("return ampDescription154(c,p.moves[0])");
c.channel154=4;
assert.equal(test("return catItems(c).off.find(t=>t.x.move).x.cost"),4*baseCost);
assert.notEqual(first,test("return ampDescription154(c,p.moves[0])"));
c.p.ch=baseCost;
// a charge that cannot be paid falls back to the plain jutsu at its plain price
assert.equal(test("return catItems(c).off.find(t=>t.x.move).ok"),true);
assert.equal(test("return catItems(c).off.find(t=>t.x.move).x.cost"),baseCost);
test("doAction(c,p,e,p.moves[0].id)");
assert.equal(c.p.ch,0);
c.channel154=4;
c.p.ch=500;
test("doAction(c,p,e,p.moves[0].id)");
assert.equal(c.p.ch,500-4*baseCost);
assert.equal(c.channel154,1);assert.equal(m.cost,baseCost);assert.equal(c.p.amp154,undefined);
let hit=scale=>{seed=300;return test("e.hp=e.maxhp; e.shield=0;return dealDamage(c,p,e,1000,'"+scale+"',true).dmg");};
c.p.mode=null;c.p.impact154=false;
const tai=hit('taijutsu'),nin=hit('ninjutsu');
c.p.impact154=true;
assert.equal(hit('ninjutsu'),nin);
assert.ok(Math.abs(hit('taijutsu')-tai*1.3)<1.2);
c.p.mode={k:'sage',all:1.5,t:5,gather:1};
assert.equal(hit('ninjutsu'),nin);
c.p.mode.gather=0;
assert.ok(Math.abs(hit('ninjutsu')-nin*1.5)<1.5);
assert.ok(Math.abs(hit('taijutsu')-tai*1.3*1.5)<1.6);
console.log('PASS · Passive strength, charged cost / preview / reset, Sage Mode 1.5× exactly once');
