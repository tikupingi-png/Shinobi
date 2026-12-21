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
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const s=life('clan_namikaze',52);
assert.equal(s.clan,'clan_namikaze');
assert.equal(s.village,'village_konoha');
assert([0,1].includes(s.nz.aff));
s.partner={name:'QA partner',blood:{clan_namikaze:100},stats:s.stats,kg:[]};
ev('birth()');
const aff=s.kids.at(-1).nzAff;
assert([0,1].includes(aff),'birth must set nzAff before the family screen opens');
ev('nzKidsSync();nzKidsSync()');
assert.equal(s.kids.at(-1).nzAff,aff);
assert.equal(JSON.parse(JSON.stringify(s)).kids.at(-1).nzAff,aff);
console.log('Namikaze creation and affinity persistence passed');
const tool=ctx.nzRelayTest;
assert(tool.panel().includes('Runner'));assert(!tool.study());
for(let i=1;i<=4;i++){
 s.age++;s.tp=2;
 assert(tool.run('speed'));assert(!tool.run('speed'));assert.equal(s.tp,1);assert.equal(s.nz.relay,i);
 if(i===1)assert(tool.study());
}
assert(tool.panel().includes('Relay captain'));s.age++;assert(!tool.run('speed'));assert(!s.learned.sg_ftg_core);
life('clan_uchiha',52);assert(!tool.panel());assert(!tool.run('speed'));
console.log('relay tests passed')
