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
for(const c of D.clans){
  assert.ok(ev('Homes154['+JSON.stringify(c.id)+']'),c.id);
}
for(const key of ev('Object.keys(Paths154)')){
 const s=life('clan_senju',29,18,40);s.actions=10;
 assert.equal(ev('pathHome154()'),'slug');
 assert.ok(ev('pathSign154("'+key+'")'));assert.ok(!ev('pathSign154("toad")'));
 assert.ok(ev("skillsTab().includes('data-sage154')"));
 assert.ok(ev("mnClanHTML().includes('data-sage154')"));
 assert.ok(ev('pathResolve154(pathState154().key,0,false)'));
 for(let i=0;i<3;i++){
   assert.ok(ev('pathResolve154(pathState154().key,'+i+',true)'));
   assert.ok(!ev('pathResolve154(pathState154().key,'+(i+1)+',true)'));
   ev('S=JSON.parse(JSON.stringify(S));S.age++');
 }
 assert.ok(ev('S.learned.st_mode_sage && S.modes.sage'));
 ev('window.q154=playerFighter();window.en154=playerFighter();en154.isP=false;window.cc154={log:[],p:q154,e:en154,over:false}');
 assert.ok(ev("q154.moves.some(m=>m.id==='t:tq_mode_sage')"));
 assert.ok(ev("legal(cc154,q154).some(m=>m.id==='t:tq_summon154_'+pathState154().key)"));
 ev("doAction(cc154,q154,en154,'t:tq_mode_sage')");
 for(let i=0;i<5;i++){
   assert.ok(ev('sgActive154(q154)'));
   ev("doAction(cc154,q154,en154,'charge')");
 }
 assert.ok(!ev('sgActive154(q154)'));
 assert.ok(!ev("legal(cc154,q154).some(m=>m.id==='t:tq_mode_sage')"));
}
life('clan_uchiha',25);assert.equal(ev('pathHome154()'),'cat');
ev('S.modes={train:{n:2,where:"Mount Myōboku with the toads"}}');
assert.equal(ev('pathState154().stage'),2);assert.equal(ev('pathState154().key'),'toad');
console.log('10 contracts, all introductions, trials, migration, Sage timing passed');
