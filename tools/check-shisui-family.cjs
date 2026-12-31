// Shisui's story: who is blamed for his death, and what it says to his brother or sister.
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
const api=ctx._QUESTS_API,wl=ctx.WLEDGER,KEY='canon-shisui_uchiha',SH='char_shisui_uchiha',DA='char_danzo_shimura';
const pack=JSON.parse(fs.readFileSync('quests/story-shisui_uchiha.json'));api.registerPack(KEY,pack);
const use=s=>{ctx.input=s;ev('S=window.input');return s;},copy=o=>JSON.parse(JSON.stringify(o));
function setup(step,kin){const def=api.getQuest(KEY+'-'+step);const s=life('clan_uchiha',def.yearMin,16,40);
  Object.assign(s,{village:'village_konoha',rank:'jonin',team:null,kg:{kg_sharingan:{stage:3,mastery:50}},partner:null,killed:{},saved:{},passed:{},family:kin?[{name:'Shisui Uchiha',role:'Brother',charId:SH,sex:'m',alive:true,age:16+kin,rel:70}]:[]});
  s.npc={[SH]:{met:true,rel:70,mt:{how:'home',y:50}},char_itachi_uchiha:{met:true,rel:70,st:'friend'}};s.ledger=null;wl.ensure(s);
  const q=api.ensure(s);for(let i=1;i<step;i++)q.resolved[KEY+'-'+i]={status:'completed',year:def.yearMin};return [def,s];}
// 1. His death is Danzō's doing. Nobody swears revenge on the player. (His last chapter is the event of year 69 now, so it is played there.)
ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
for(const kin of [0,2]){const [,s]=setup(10,kin);ev('stS();p4ensure(S)');assert(ctx.CRISIS.start('cliff'));while(ctx.CRISIS.active())ctx.CRISIS.wait();
  const rec=wl.getDeath(SH,s);assert.equal(rec.killer,DA);assert.equal(Object.values(s.ledger.vendettas).filter(v=>v.victimId===SH).length,0,'no vendetta');
  assert(!/You (murdered|killed)/.test(JSON.stringify(s.ledger.reactions)));assert(s.npc.char_itachi_uchiha.rel>=70,'Itachi stays a friend');}
// 2. A life in which the player was already blamed is put right, once, and real kills stay real.
{const [,s]=setup(9,2);wl.recordDeath(SH,{cause:'quest_outcome',year:67,killer:'player',state:s});const low=s.npc.char_itachi_uchiha.rel;assert(low<70&&Object.keys(s.ledger.vendettas).length,'the old mistake');
  api.ensure(s);assert.equal(wl.getDeath(SH,s).killer,DA);assert.equal(Object.values(s.ledger.vendettas).filter(v=>v.victimId===SH).length,0);assert.equal(s.npc.char_itachi_uchiha.rel,70);assert.notEqual(s.npc.char_itachi_uchiha.st,'enemy');
  const once=JSON.stringify([s.npc,s.ledger]);api.ensure(s);assert.equal(JSON.stringify([s.npc,s.ledger]),once);}
{const [,s]=setup(9,0);wl.recordDeath(SH,{cause:'Slain in combat',year:67,killer:'player',state:s});api.ensure(s);assert.equal(wl.getDeath(SH,s).killer,'player');}
// 3. A stranger, a younger and an older sibling hear different words, and each line only appears for the right one.
let changed=0;for(let step=1;step<=9;step++){const said=[0,2,-2].map(k=>{const [d,s]=setup(step,k);const out=[];for(const sc of d.scenes.filter(x=>!x.entry&&!x.needs||(k?x.entry==='sib':x.needs==='!sib')||x.needs==='itachi')){const v=api.liveScene(d,{sceneId:sc.id,awakeningsFired:[]},s);assert(v&&!v.reason,d.id+' '+v?.reason);out.push(v.prompt,...v.choices.map(c=>c.passText));}assert(!/undefined/.test(out.join()));return out;});
  assert.notDeepEqual(said[0],said[1],'step '+step);assert.notDeepEqual(said[0],said[2],'step '+step);if(JSON.stringify(said[1])!==JSON.stringify(said[2]))changed++;
  assert(!/your (older |younger |little )?brother/i.test(said[0].join()),'a stranger is no sibling, step '+step);assert(!/when you were (small|four|five|as small)|hold on to my belt/i.test(said[2].join()),'older, step '+step);}
assert(changed>=3);
console.log('Shisui passed: Danzō is to blame, false vendettas are lifted, and his family is spoken to as family.');
