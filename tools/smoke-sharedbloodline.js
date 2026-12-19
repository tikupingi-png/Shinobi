const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../index.html','utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const els={},store={};
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
let seed=17849;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ctx={console,Math:math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;vm.createContext(ctx);
vm.runInContext(sc[0],ctx,{timeout:10000});vm.runInContext(sc[1].replace('boot();\n})();','window.__ev=function(x){return eval(x)};boot();\n})();'),ctx,{timeout:15000});
const G=ctx.ShinobiLife,D=ctx.SHINOBI_DATA,ev=ctx.__ev;


const assert=require('node:assert/strict');
function state(clan){G.newLife({name:'Tree Test',clan,village:'village_konoha',by:62,sex:'m'});return G.state();}
const shared=()=>ctx.SHARED_BLOODLINE.nodes().map(n=>n.id), byId=id=>G.findNode(id);
let S=state('clan_otsutsuki');
delete S.kg.kg_byakugan;delete S.kg.kg_tenseigan;
assert(!shared().includes('st_hyuga_byakugan_sight'));
assert(!byId('st_hyuga_byakugan_sight'));
S.kg.kg_byakugan={stage:3,mastery:80};S.kg.kg_tenseigan={stage:0,mastery:0};
assert(shared().includes('st_hyuga_byakugan_sight'));
assert(shared().includes('st_hyuga_tenseigan_stirring'));
assert(!shared().includes('st_hyuga_chakra_strike'));
assert(!shared().includes('st_hyuga_gf_stance'));
assert(!shared().includes('st_hyuga_tenketsu_seal')); // its prerequisite is a clan-only art
assert.equal(byId('st_hyuga_byakugan_sight').branch,'shared_kg_byakugan');
assert(G.learn('st_hyuga_byakugan_sight'));
assert(G.learn('st_hyuga_byakugan_focus'));
assert(S.learned.st_hyuga_byakugan_focus);
assert.equal(G.learn('st_hyuga_tenseigan_stirring'),false);
assert(byId('st_hyuga_tenseigan_stirring'));
assert(byId('st_hyuga_tenseigan_stirring').requires.includes('st_hyuga_wide_sight'));
assert.equal(shared().length,new Set(shared()).size);
delete S.kg.kg_byakugan;
assert(!shared().includes('st_hyuga_byakugan_sight'));
assert(!shared().includes('st_hyuga_tenseigan_stirring')); // prerequisite not available unless taught
S=state('clan_hyuga');S.kg.kg_byakugan={stage:0,mastery:0};assert(!shared().includes('st_hyuga_byakugan_sight'));
assert.equal(byId('st_hyuga_byakugan_sight').branch,'byakugan');
S=state('clan_uchiha');S.kg.kg_mokuton={stage:0,mastery:0};assert(shared().some(id=>id==='st_senju_mokuton_sprout'||byId(id)&&/Sprout/.test(byId(id).name)));
assert(!shared().includes('st_senju_shadow_clone'));
console.log('PASS: awakened non-native Byakugan/Tenseigan and Mokuton trees, real learn, prerequisite gating, native tree, no duplicated IDs and no unrelated clan-exclusive moves');
