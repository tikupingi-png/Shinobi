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
assert.equal(ev(`(function(){
 const fighter={hp:40,maxhp:100,ch:42,strain:13,dots:[{id:'burn'}],cds:{'eye:R':5}};
 const c={turn:2,over:false,log:[]}, foe={hp:90};
 const tier={tier:0};
 jikanRecentDamage.set(fighter,{combat:c,turn:1,before:87,lost:47});
 mkuFire(c,fighter,foe,MKU_AB.jikan_rewind,0,false,false);
 const first=fighter.hp;
 mkuFire(c,fighter,foe,MKU_AB.jikan_rewind,0,false,false);
 const repeated=fighter.hp;
 jikanRecentDamage.set(fighter,{combat:c,turn:1,before:87,lost:47});
 c.turn=3;
 mkuFire(c,fighter,foe,MKU_AB.jikan_rewind,0,false,false);
 const expired=fighter.hp;
 jikanRecentDamage.set(fighter,{combat:c,turn:3,before:76,lost:4});
 const small=jikanRewind(c,fighter,tier);
 jikanRecentDamage.set(fighter,{combat:c,turn:3,before:100,lost:30});
 c.over=true;
 const ended=jikanRewind(c,fighter,tier);
 return [first,repeated,expired,small,ended,fighter.ch,fighter.strain,fighter.dots.length,fighter.cds['eye:R'],foe.hp,!!MS_STORY.jikan_rewind].join(',');
})()`),'70,70,70,4,0,42,13,1,5,90,false');
console.log('Jikan only restores recent opposing damage, once per hit, without refunding costs or rewriting story state.');
assert.equal(ev(`(function(){
 const c={turn:2,over:false,log:[]}, fighter={hp:40,maxhp:100,maxch:100,ch:65,cds:{}}, foe={hp:90};
 jikanRecentDamage.set(fighter,{combat:c,turn:2,before:87,lost:47});
 mkuUseNpc(c,fighter,foe,'jikan_rewind');
 return [fighter.hp,fighter.ch,fighter.cds['mku:jikan_rewind'],foe.hp].join(',');
})()`),'70,49,5,90');
