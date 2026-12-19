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
let s=life('clan_senju',29,16,47);
s.posts=[];s.name='Takeshi';ev('p4ensure(S)');s.pol.mf=false;
let father=s.family.find(f=>f.id==='f_father');
Object.assign(father,{name:'Tobirama Senju',charId:'char_tobirama_senju',alive:true});
s.log.push({a:0,t:'👨‍👩‍👧 You were born in Konoha. Your parents are Shin Senju and Aya. You have 2 older siblings.'});s.log=s.log.slice(-1);delete s.pol.birthChecked;
ev('p4ensure(S)');
assert.ok(s.pol.mf);
assert.ok(s.log[0].t.includes('Tobirama Senju and '));
assert.ok(ev("mnClanHTML().includes('Tobirama Senju')"));
let names=ev("JSON.stringify(cbRows().map(r=>r.name))"),leader=ev('cbLeader()');
assert.equal(ev('khHeadEnemy().name'),leader);
assert.equal(ev("cbPage='Succession';mnClanHTML().includes(cbLeader())"),true);
assert.equal(ev("cbPage='Chronicle';mnClanHTML().includes('Tobirama')"),true);
assert.ok(ev('ccChoose(ccLife().id,0)'));assert.ok(!ev('ccChoose(ccLife().id,1)'));
s.health=60;assert.ok(ev("cbAct(cbRows().find(r=>r.role==='Medic').id)"));assert.equal(s.health,75);
ev('S=JSON.parse(JSON.stringify(S));p4ensure(S)');
assert.ok(!ev("cbAct(cbRows().find(r=>r.role==='Medic').id)"));
assert.equal(ev('cbLeader()'),leader);assert.equal(ev("JSON.stringify(cbRows().map(r=>r.name))"),names);
for(let i=1;i<9;i++)assert.ok(ev("S.age++;ccChoose(ccLife().id,1)"));
assert.equal(ev("ccLife().book.entries.length"),9);
for(const c of D.clans.filter(c=>c.id!=='clanless'&&c.villages.length)){
 s=life(c.id,30);s.posts=[];
 assert.equal(ev("new Set(cbRows().map(r=>r.name)).size"),50,c.id);
 assert.equal(ev("khHeadEnemy().name"),ev("cbLeader()"),c.id);
 ev("cbPages.forEach(function(p){cbPage=p;mnClanHTML()})");
}
console.log("Clan memory tests passed",D.clans.length);
