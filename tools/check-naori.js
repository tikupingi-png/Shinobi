// Play the connected books through the bundled quest engine and reload between decisions.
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
const exposed=scripts[1].replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
assert.notEqual(exposed,scripts[1],'boot hook not found');
vm.runInContext(exposed,ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;
function life(clan,year,age=25,level=40){const db=D.clans.find(c=>c.id===clan);assert.ok(db,clan);G.newLife({name:'QA',clan,village:db.villages[0].id,sex:'m',by:year-age});const S=G.state();S.age=age;S.by=year-age;S.alive=true;S.level=level;return S;}
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API,wl=ctx.WLEDGER;
ev('nextModal=function(){window.item=modalQ.shift()};save=function(){}');
const key='canon-naori_uchiha';
api.registerPack(key,JSON.parse(fs.readFileSync(api.PACK_URLS[key])));
for(const kaw of [false,true])for(const last of [false,true]){
 let s=life(last?'clan_senju':'clan_uchiha',-14,8,22);
 Object.assign(s,{rank:'child',crisis:{past:{}}});
 api.ensure(s);wl.ensure(s);ev('stS();p4ensure(S)');
 const put=(k,v)=>wl.setFlag(k,v,s);
 for(const name of ['itama','kawarama','tajima','butsuma'])put(name+'.alive',!last);
 put("kawarama.alive",kaw);
 for(let i=1;i<=10;i++){
  const id=key+'-'+i,d=api.getQuest(id);
  s.age=d.yearMin-s.by;
  if(i===5){
    for(const n of ['naori','naka'])put(n+'.alive',!last);
    put('izanagi.banned',!last);
    if(last)wl.recordDeath('char_naori_uchiha',{source:'test',silent:true});
  }
  if(i===10)put('pact.success',!last);
  const a=api.accept(id,s);assert(a.ok,id+' '+a.reason);
  ctx.input=JSON.parse(JSON.stringify(s));ev('S=window.input');s=ctx.input;
  const sc=api.liveScene(d,s.quests.active[id],s);assert(sc.choices.length,id+' '+sc.reason);
  assert(!/[{}]|undefined/.test(sc.prompt),sc.prompt);
  if(i===2){assert.equal(sc.prompt.includes("survived the first"),kaw);assert.equal(sc.prompt.includes("Itama died"),last);}
  if(i===5)assert.equal(sc.prompt.includes("Naori died"),last);
  if(i===6)assert.equal(sc.prompt.includes("forbidden"),!last);
  if(i===7){assert.equal(sc.prompt.includes("Kawarama"),kaw);assert.equal(sc.prompt.includes("Itama"),!last);}
  if(i===10)assert.equal(sc.choices.some(c=>c.id==="convoy"),!last);
  const c=sc.choices.at(last?-1:0),r=api.choose(id,c.id,s);assert(r.ok,id+' '+r.reason);
  assert(!api.choose(id,c.id,s).ok);assert.equal(s.quests.resolved[id].status,'completed');
 }
}
for(const [id,el] of [['char_kawarama_senju','earth'],['char_itama_senju','wind']]){
 const s=life('clan_uchiha',-6,16);wl.ensure(s);s.saved={[id]:-19};
 const m=ctx.Growth.brother(id);assert.equal(m.el,el);
 const c=ev("window.river=newCombat({kind:'duel',rank:'B',enemy:{cid:'"+id+"',name:'Senju',tier:'B',lv:20,base:40}})");
 assert(c.e.moves.some(x=>x.id===m.id));
 ev("doAction(river,river.e,river.p,'"+m.id+"')");
 assert(c.e.cds[m.id]);if(el==='wind')assert(c.e.shield>0);
 wl.recordDeath(id,{source:'test',silent:true});assert(!ctx.Growth.brother(id));
}
console.log('Naori, four brother histories, both clans, reloads and Senju casts passed');
