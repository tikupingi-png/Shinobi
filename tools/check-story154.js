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
let s=life('clan_senju',29,16,50);s.rank='jonin';s.actions=10;
Object.assign(s.family.find(f=>f.id==='f_father'),{name:'Tobirama Senju',charId:'char_tobirama_senju',alive:false});
delete s.kg.kg_tsunami_release;
ev('heritage154()');assert.ok(s.kg.kg_tsunami_release);
ev('mtEnsure();Object.keys(S.mast).forEach(function(k){S.mast[k].lv=5});Object.keys(S.stats).forEach(function(k){S.stats[k]=95});');
assert.ok(ev("skillsTab().includes('story154')"));
assert.equal(ev('legendAnswer154(legends154[0],0,0)'),false);
assert.equal(ev('legendAnswer154(legends154[0],0,1)'),false);
s.age++;
for(let i=0;i<4;i++){
 let a='legends154['+i+']';
 assert.ok(ev('legendAnswer154('+a+',0,'+a+'.stages[0][3])'));
 ev('S=JSON.parse(JSON.stringify(S))');
 assert.ok(ev('legendAnswer154('+a+',1,'+a+'.stages[1][3])'));
 assert.ok(!ev('legendAnswer154('+a+',1,'+a+'.stages[1][3])'));
 assert.ok(ev('SG_BY_NODE[SG_ROOT['+a+'.key]].n.every(function(x){return nodeVisible(OPEN_BY_ID[x[0]])})'));
}
assert.ok(ev("learn('sg_ftg_core')"));assert.ok(ev("sjHasRaijin(S)"));
assert.ok(ev("playerFighter().moves.some(function(m){return m.name==='Flying Thunder God Technique'})"));
assert.ok(ev("learn('sg_glassbell_1')"));assert.ok(ev("learn('sg_glassbell_2')"));
console.log("Story trials + inheritance OK");
