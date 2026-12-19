// Cross-feature release checks against the actual bundled index (no browser dependency).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../index.html','utf8');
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
function flush(){for(let k=0;k<8;k++)ev('nextModal()');}
function nodeRequirements(n){return (n.requirements||{}).kekkei_genkai||[];}
console.log('Version',ev('QOL_VER'));
// 1. Runtime picker data and all new trees: references, actual life creation, cross-era progression.
assert.equal(D.clans.length,50,'Exactly 50 playable selection entries including clanless');
assert.equal(D.meta.counts.clans,50,'Clan metadata count not updated');
assert.equal(new Set(D.clans.map(x=>x.id)).size,D.clans.length,'Duplicate clan IDs');
assert.equal(D.clans.filter(c=>c.id==='clanless').length,1);
assert.ok(Array.isArray(ctx.CLAN_EXPANSION_IDS),'Missing expansion ID registry');
assert.equal(ctx.CLAN_EXPANSION_IDS.length,24);
let walked=0;
for(const id of ctx.CLAN_EXPANSION_IDS){
 const cl=D.clans.find(c=>c.id===id);assert.ok(cl,'Missing '+id);
 assert.ok(cl.villages.length,'No village for '+id);assert.ok(cl.nodes.length>=3,'No practical skill tree '+id);
 const nodeIds=new Set(cl.nodes.map(n=>n.id));
 assert.equal(nodeIds.size,cl.nodes.length,'Duplicate tree nodes '+id);
 for(const n of cl.nodes){
  for(const t of n.technique_ids||[])assert.ok(D.techs[t],id+' missing technique '+t);
  for(const kg of nodeRequirements(n))assert.ok(D.kgs[kg],id+' missing Kekkei Genkai '+kg);
 }
 assert.ok(cl.nodes.some(n=>n.type==='technique'),'No learnable technique for '+id);
 for(const year of [-12,55]){
  const s=life(id,year,18,30);assert.equal(s.clan,id,'newLife replaced clan '+id);
  assert.ok(G.clanNodes(id).some(n=>nodeIds.has(n.id)),'Runtime tree lacks added nodes '+id);
  if(year<0){const owner=M.mine(),home=M.build().tiles.filter(t=>M.owner(t.id)===owner);assert.notEqual(owner,'_me','No map faction '+id);assert.ok(home.length,'No home territory '+id);assert.ok(ctx.TERRITORY.sites().some(x=>x.owner===owner&&x.kind==='hq'),'No HQ '+id);}
  G.ageUp();flush();walked++;
  assert.equal(G.state().clan,id,'age-up replaced clan '+id);
  JSON.parse(JSON.stringify(G.state()));
 }
}
console.log('50 unique clan choices, 24 new trees & '+walked+' short lives in two eras: OK');
// 2. Early founding gate and accepted treaty. Old canonical window stays separate.
let S=life('clan_uchiha',-8,25);
assert.equal(M.ws(),true,'pre-founding map era not WS');
assert.equal(typeof VF.earlyBlock,'function');
assert.equal(VF.earlyBlock(),'','Adult head with funds should be eligible');
assert.ok(VF.negotiation&&typeof VF.negotiation.offer==='function');
const candidates=VF.negotiation.candidates();assert.ok(candidates.length>=3,'too few clan candidates');
assert.ok(candidates.every(id=>id!==S.clan),'player clan is a candidate');
const terms={autonomy:2,council:true,land:true,protection:true,alliance:true,contribution:0};
const target=candidates.find(id=>{S.rel[id]=90;return VF.negotiation.preview(id,terms).status==='accepted';});
assert.ok(target,'No clan accepts generous terms at 90 relations');
const result=VF.negotiation.offer(target,terms);
assert.equal(result.status,'accepted','Generous terms to high-rel clan failed: '+JSON.stringify(result));
assert.ok(VF.charter('pay'),'Early charter failure');
assert.ok(VF.foundOwn({n:'Kaze',g:'🌀',ttl:'Fūkage',negotiated:true}),'Early founding failed');
assert.equal(S.village,'vf_own');assert.equal(S.rank,'kage');
assert.ok(VF.s().cl.includes(target),'Accepted member did not join');
assert.ok(VF.negotiation.terms(target),'Terms disappeared after founding');
assert.ok(VF.earlyBlock(),'Duplicate founding allowed');
assert.ok(JSON.parse(JSON.stringify(S)).village==='vf_own');
console.log('Eligible adult founds village pre-year-0, accepted clan & terms persist: OK');
// Reject too-young player and invalid offer.
S=life('clan_hyuga',-10,8,7);assert.ok(VF.earlyBlock(),'Child founding allowed');
console.log('Early founding age gate: OK');

// 3. Borrowed bloodline tree: an awakened eye must unlock its native ability tree,
// not the other clan's unrelated abilities.
S=life('clan_otsutsuki',60,25,60);
S.sp=100;S.rank='jonin';S.kg=S.kg||{};
S.kg.kg_byakugan={stage:3,mastery:80};S.kg.kg_tenseigan={stage:0,mastery:0};
const sight=G.findNode('st_hyuga_byakugan_sight');
assert.ok(sight,'Awakened Byakugan on non-Hyuga missing native tree');
assert.ok(G.learn('st_hyuga_byakugan_sight')||S.learned.st_hyuga_byakugan_sight,
 'Borrowed Byakugan node was not learnable: '+G.nodeBlock(sight));
assert.ok(S.learned.st_hyuga_byakugan_sight,'Byakugan learned state missing');
console.log('Shared bloodline tree unlocks and is learnable by its holder: OK');
// 4. Territorial display data & difficulty rules, then a completed single HQ conquest.
S=life('clan_uchiha',-15,25,60);
assert.ok(ctx.TERRITORY,'Missing map territory API');
const H=ctx.TERRITORY,sites=H.sites(),map=M.build();
assert.ok(sites.some(a=>a.kind==='hq'),'No visible compound markers');
assert.ok(sites.some(a=>a.kind==='strategic'),'No marked strategic tiles');
const marked=new Set(sites.map(a=>a.id));
let ordinary=0,important=0,strong=0;
for(const t of map.tiles){
 const p=H.profile(t.id);assert.ok(p,'Missing defender profile '+t.id);
 if(!marked.has(t.id)){
   ordinary++;assert.ok(['C','B'].includes(p.rank),'Ordinary tile has wrong rank '+JSON.stringify(p));
 }else important++;
 if(p.rank==='S'){
   strong++;assert.ok(marked.has(t.id),'Unmarked S-rank tile '+t.id);
   assert.ok(p.canonId,'S-rank enemy lacks canon ID '+t.id);
   assert.ok(D.chars.some(ch=>ch.id===p.canonId)||G.TL[p.canonId],'S-rank canon ID invalid '+p.canonId);
   assert.equal(G.canonAlive(p.canonId,G.curYear()),true,'Canon defender is not alive in this era');
 }
}
assert.ok(ordinary>0&&important>0,'Missing ordinary/strategic classes');
if(strong===0)console.log('Note: no eligible S-rank defender at year '+G.curYear());
const foe='hyuga',hq=sites.find(x=>x.kind==='hq'&&x.owner===foe);
assert.ok(hq,'Hyūga compound not marked');
const owned=map.tiles.filter(t=>M.owner(t.id)===foe).map(t=>t.id);
assert.ok(owned.includes(hq.id)&&owned.length>1);
const w=T.start(foe,'feud');assert.ok(w);
w.mom=85;T.S().ap=3;
assert.ok(!T.siegeWhy(w),'Compound siege still gated at sufficient level/momentum: '+T.siegeWhy(w));
let encounters=0;T.fight=spec=>{encounters++;spec.onEnd('win');};
assert.ok(T.siege(w.id),'HQ siege failed to start');flush();
assert.equal(encounters,1,'Compound victory required multiple fights');
assert.ok(T.S().fall?.[foe],'HQ victory did not end clan war');
assert.ok(owned.every(id=>M.owner(id)==='uchiha'),'HQ win failed to capture all enemy territory');
assert.ok(!H.sites().some(x=>x.owner===foe&&x.kind==='hq'),'Defeated compound remains marked as enemy');
console.log('Ordinary '+ordinary+', strategic/compound '+important+', canonical S-rank '+strong+'; one compound win transferred all '+owned.length+' tiles: OK');
console.log('SMOKE-INTEGRATED OK');
