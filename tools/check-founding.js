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
ctx.document.createElement=mkEl;ctx.document.getElementById("hd-quests").appendChild=()=>{};
const api=ctx._QUESTS_API,wl=ctx.WLEDGER;
ev('nextModal=function(){window.item=modalQ.shift()};save=function(){}');
const C=ctx.CRISIS;
ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
const keys=['kawarama_senju','itama_senju','hashirama_senju','mito_uzumaki'].map(x=>'canon-'+x);
function load(k){
 const pack=JSON.parse(fs.readFileSync(api.PACK_URLS[k]));
 api.registerPack(k,pack);
 assert.equal(api.getPack(k).quests.length,11); // the four books have been told anew: check-kawarama-story.cjs, check-itama-story.cjs, check-hashirama-story.cjs and check-mito-story.cjs play every way through them
}
let s;
function start(clan='clan_uchiha',by=-30,cc){
 G.newLife({name:'Rei',by,cc,clan,village:'village_konoha',sex:'m'});
 s=G.state();s.rank='jonin';s.level=65;s.health=100;
 ev('stS();p4ensure(S)');api.ensure(s);wl.ensure(s);
}
function chapter(k,i,last=false,choice){
 const id=k+'-'+i,d=api.getQuest(id);
 s.age=d.yearMin-s.by;
 const a=api.accept(id,s);assert(a.ok,id+' '+a.reason);
 ctx.input=JSON.parse(JSON.stringify(s));ev('S=window.input');s=ctx.input;
 const sc=api.liveScene(d,s.quests.active[id],s);
 assert(sc.choices.length>=2,id+' '+sc.reason);
 assert(!/[{}]|undefined/.test(sc.prompt),sc.prompt);
 const c=choice?sc.choices.find(x=>x.id===choice):sc.choices.at(last?-1:0);
 assert(c,id+' '+choice);const r=api.choose(id,c.id,s);assert(r.ok,id+' '+r.reason);
 for(let n=0;s.quests.active[id]&&n<9;n++){const v=api.liveScene(d,s.quests.active[id],s);assert(api.choose(id,v.choices.find(x=>!x.battle).id,s).ok);}
 assert(!api.choose(id,c.id,s).ok);assert.equal(s.quests.resolved[id].status,'completed');
 return sc.prompt;
}
function go(r,c,v){let a=C.choose(r,c,v);assert(a.ok,r+' '+c+' '+a.reason)}
function finish(){for(let i=0;C.active()&&i<20;i++)C.wait();assert(!C.active());}
load(keys[0]);start();chapter(keys[0],1);s.age=-18-s.by;assert(C.start('kawarama'));assert(C.active().f.childhood);
go('ambush','screen','win');go('ambush','breakoff');finish();
assert.equal(s.ledger.flags['kawarama.rescuerId'],'player');
console.log('Kawarama spared',chapter(keys[0],5).slice(0,90));
load(keys[2]);
load(keys[1]);
start();chapter(keys[1],1);s.age=-15-s.by;assert(C.start('itama'));assert(C.active().f.childhood);
go('ford','douse');go('ford','letRaft');finish();assert(s.itama.saved);
assert.equal(s.ledger.flags['itama.rescuerId'],'player');
for(let i=6;i<=11;i++)chapter(keys[1],i);
console.log('Real ambush links passed');
// Mito's own demand from the ink cart reaches the real talks, with her as wife, as sweetheart and as a friend who marries Hashirama.
load(keys[3]);
for(const status of ['married','dating',null]){
 start('clan_senju',-30);if(status)s.partner={name:'Mito Uzumaki',charId:'char_mito_uzumaki',status,alive:true,rel:92};
 const k=keys[3];
 for(let i=1;i<=4;i++)chapter(k,i);
 s.age=-4-s.by;const id=k+'-5',d=api.getQuest(id);assert(api.accept(id,s).ok);ctx.input=JSON.parse(JSON.stringify(s));ev('S=window.input');s=ctx.input;
 assert.equal(api.liveScene(d,s.quests.active[id],s).id,status?'story_theletter':'story_letter');
 for(let n=0;s.quests.active[id]&&n<9;n++){const v=api.liveScene(d,s.quests.active[id],s);assert(api.choose(id,(v.choices.find(c=>/Six people/.test(c.label))||v.choices.find(x=>!x.battle)).id,s).ok);}
 assert(s.quests.stories[k].defense);
 s.ford={resolved:true,saved:true,tobiramaDead:false};s.age=-2-s.by;
 assert(C.start('pact'));assert(C.active().f.defenseOffer);
 go('landing','wave1_fight','win');go('landing','wave2_fight','win');go('landing','wave3_warlord','win');go('landing','spare_warlord');go('mediate','present_proof');go('mediate',status==='married'?'sixwhocome':'terms_military');go('endpact','finish');
 assert.equal(s.pact.type,'military_defense');assert(s.pact.uzushioDefenseGuaranteed);if(status){assert(s.pact.hashiramaLoyalFriend);assert.equal(s.partner.status,status);}
 for(let i=7;i<=9;i++)chapter(k,i);
 console.log('Mito',status||'friend','defense passed');
}
