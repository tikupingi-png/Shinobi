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
let s=life('clan_senju',21,15,35);s.actions=3;
assert.ok(ev("skillsTab().includes('id=\"invent\"')"));
assert.ok(!ev("INVENT.begin({na:'body',sh:'thread',aim:'hit',r:'S'})"),'too soon');
assert.ok(ev("INVENT.begin({na:'body',sh:'thread',aim:'hit',r:'D'})"));
assert.ok(!ev("INVENT.begin({na:'body',sh:'thread',aim:'hit',r:'D'})"),'one at a time');
assert.ok(!ev("INVENT.name('Silent Ember')"),'no name before it works');
assert.ok(ev("INVENT.work()"));assert.equal(s.actions,2);assert.ok(!ev("INVENT.work()"),'once a year');
for(let i=0;i<30&&!ev("INVENT.now().ok");i++){s.age++;s.actions=3;ev("INVENT.work()");}
assert.ok(!ev("INVENT.name('<a>')"));assert.ok(ev("INVENT.name('Silent Ember')"));
ev('S=JSON.parse(JSON.stringify(S));var test160=playerFighter()');
assert.ok(ev("playerFighter().moves.some(a=>a.name==='Silent Ember'&&a.cost===6)"));
assert.ok(ev("INVENT.draw().includes('Silent Ember')&&PATHS.html(findNode(nodeForTech(INVENT.TPRE+INVENT.made()[0].id).id)).includes('6 chakra')"));
ev("var c=newCombat({title:'Training',spar:true,enemy:genEnemy('B')}); c.p.ch=300; doAction(c,c.p,c.e,'t:'+INVENT.TPRE+INVENT.made()[0].id);if(c.p.ch!==294)throw Error('cost '+c.p.ch)");
life('clan_uchiha',20);assert.ok(!ev("playerFighter().moves.some(a=>a.name==='Silent Ember')"));
console.log("Invention, cooldown, calculator, combat moves, reload and isolation passed");
