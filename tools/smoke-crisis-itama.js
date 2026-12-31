// Itama's Ambush (Year -15): child vs 12+ combat, Year -18 continuity (Kawarama alive, Tajima/Butsuma dead with zero resurrection), and mid-crisis reload.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const srcText=fs.readFileSync(path.join(APP,'src/crisis-itama.js'),'utf8');
assert(!/\b(boruto|kawaki|sarada|mitsuki|isshiki|momoshiki|otsutsuki|karma)\b/i.test(srcText),'Zero Boruto references');

function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function boot(store){
  const els={};store=store||{};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,
    document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
  vm.createContext(ctx);
  for(let s of sc){
    if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
    vm.runInContext(s,ctx);
  }
  return {ctx,store};
}
function startAtYear(g,clan,by,targetYear,level){
  g.ShinobiLife.newLife({name:'Smoke',by,clan,village:'village_konoha',sex:'m'});
  const S=g.ShinobiLife.state();
  S.age=(targetYear-1)-by;S.level=level||30;S.health=100;S.stats.intel=60;S.stats.strength=60;
  g.__ev('stS(); p4ensure(S);');g.WLEDGER.ensure(S);
  g.__ev('ageUp()');
  return S;
}

// 1. Senju child (age 7 in Year -15): combat locked, River Ford saves Itama
{
  const {ctx:g}=boot();
  const S=startAtYear(g,'clan_senju',-22,-15,10);
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'itama','Senju child enters Itama in Year -15');
  assert.equal(C.routes().find(r=>r.id==='shingle').st,'locked','Shingle combat locked for age 7');
  assert.equal(C.choose('ford','towpath').ok,true);
  assert.equal(C.choose('ford','flood').ok,true);
  assert.equal(C.choose('ford','haul').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.itama.saved,true,'Child route saves Itama');
  assert(S.saved['char_itama_senju']!=null,'Itama marked in S.saved');
}

// 2. Year -18 -> Year -15 Continuity: Save Kawarama & kill Tajima in -18; verify Kawarama helps and Tajima stays dead in -15
{
  const {ctx:g}=boot();
  const S=startAtYear(g,'clan_senju',-30,-18,85);
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'kawarama');
  assert.equal(C.choose('clearing','van','win').ok,true);
  assert.equal(C.choose('clearing','flank','win').ok,true);
  assert.equal(C.choose('clearing','tajima','win').ok,true);
  assert.equal(C.choose('clearing','killTJ').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,true);
  assert.equal(S.kawarama.tajimaDead,true);

  // Advance 3 years from -18 to -15
  for(let y=0;y<3;y++){S.health=100;g.__ev('ageUp()');}
  assert.equal(g.__ev('curYear()'),-15,'Reached Year -15');
  assert.equal(C.active()?.id,'itama','Entered Itama in Year -15');
  assert.equal(g.WLEDGER.actorStatus('char_kawarama_senju').available,true,'Kawarama still alive in Year -15');
  assert.equal(g.WLEDGER.actorStatus('char_tajima_uchiha').state,'dead','Tajima NOT resurrected in Year -15');

  // Verify Kawarama choice is available on ford
  const fordChoices=C.choices('ford').map(c=>c.id);
  assert(fordChoices.includes('kawCode'),'Kawarama lantern code choice unlocked when Kawarama survived');

  // Play shingle combat route: Hikaku steps in instead of dead Tajima
  assert.equal(C.choose('shingle','hunters','win').ok,true);
  assert.equal(C.choose('shingle','izuna','win').ok,true);
  const bossChoices=C.choices('shingle').map(c=>c.id);
  assert(!bossChoices.includes('fightTJ'),'Dead Tajima does NOT appear as boss');
  assert(bossChoices.includes('fightHK'),'Hikaku steps in when Tajima is dead');
  assert.equal(C.choose('shingle','fightHK','win').ok,true);
  assert.equal(C.choose('shingle','spareFoe').ok,true);
  guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.itama.saved,true,'Itama saved');
  assert.equal(S.itama.kawaramaAlive,true,'Both brothers recorded alive');
}

// 3. Year -18 -> Year -15 Continuity (Uchiha): kill Butsuma in -18; verify Butsuma stays dead and Toka steps in for -15
{
  const {ctx:g}=boot();
  const S=startAtYear(g,'clan_uchiha',-30,-18,85);
  const C=g.CRISIS;
  assert.equal(C.choose('ambush','screen','win').ok,true);
  assert.equal(C.choose('ambush','hashi','win').ok,true);
  assert.equal(C.choose('ambush','butsuma','win').ok,true);
  assert.equal(C.choose('ambush','killB').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();

  for(let y=0;y<3;y++){S.health=100;g.__ev('ageUp()');}
  assert.equal(C.active()?.id,'itama');
  assert.equal(g.WLEDGER.actorStatus('char_butsuma_senju').state,'dead','Butsuma NOT resurrected in Year -15');
  assert.equal(C.choose('ridge','guard','win').ok,true);
  assert.equal(C.choose('ridge','tobi','win').ok,true);
  const senjuBosses=C.choices('ridge').map(c=>c.id);
  assert(!senjuBosses.includes('fightB'),'Dead Butsuma does NOT appear');
  assert(senjuBosses.includes('fightTK'),'Toka steps in when Butsuma is dead');
  assert.equal(C.choose('ridge','fightTK','win').ok,true);
  assert.equal(C.choose('ridge','killSenju').ok,true);
  guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.itama.saved,false,'Itama falls when Uchiha hunt succeeds');
  assert.equal(S.itama.tokaDead,true,'Toka recorded dead');
}

// 4. Save/reload mid-crisis persistence in Year -15
{
  const store={};
  const {ctx:g1}=boot(store);
  startAtYear(g1,'clan_senju',-30,-15,60);
  assert.equal(g1.CRISIS.choose('ford','towpath').ok,true);
  const savedTick=g1.CRISIS.active().t;
  g1.__ev('save()');

  const {ctx:g2}=boot(store);g2.__ev('S=JSON.parse(localStorage.getItem(SAVE_KEY));WLEDGER.ensure(S);');
  assert.equal(g2.CRISIS.active()?.id,'itama','Reload keeps Itama active');
  assert.equal(g2.CRISIS.active().t,savedTick,'Reload preserves clock');
  assert.equal(g2.CRISIS.choose('ford','flood').ok,true);
  assert.equal(g2.CRISIS.choose('ford','haul').ok,true);
  let guard=0;while(g2.CRISIS.active()&&guard++<20)g2.CRISIS.wait();
  assert.equal(g2.ShinobiLife.state().itama.saved,true,'Resumed Itama crisis resolves cleanly');
}

// 5. Clan-perspective check: Uchiha age 12+ must NOT see Senju 'shingle' route
{
  const {ctx:g}=boot();
  startAtYear(g,'clan_uchiha',-27,-15,50);
  const C=g.CRISIS;
  const rids=C.routes().map(r=>r.id);
  assert(!rids.includes('shingle'),'Uchiha must NOT see Senju shingle route');
  assert(rids.includes('ridge'),'Uchiha sees Uchiha Ridge route');
  assert(!C.html().includes('Wade onto the Shingle Bank'),'Uchiha HTML must not show Senju shingle route');
  const ridgeChoices=C.choices('ridge').map(c=>c.c.t);
  assert(ridgeChoices.some(t=>/Senju/i.test(t)),'Uchiha ridge fights Senju');
  const fordChoices=C.choices('ford').map(c=>c.id);
  assert(!fordChoices.includes('raft')&&fordChoices.includes('douse'),'Uchiha ford has Uchiha options');
}
// 6. Codex coordination: Kawarama remembers Uchiha rescuer, Itama peacePath, rescuer identity & Typhoon Release
{
  const {ctx:g}=boot();
  startAtYear(g,'clan_uchiha',-26,-15,50);
  const C=g.CRISIS,W=g.WLEDGER,S=g.ShinobiLife.state();
  // Simulate Year -18 Uchiha spare of Kawarama (saved in -18 so Kawarama is alive in -15)
  S.saved=S.saved||{};S.saved['char_kawarama_senju']=-18;
  if(S.killed)delete S.killed['char_kawarama_senju'];
  if(S.ledger&&S.ledger.deaths)delete S.ledger.deaths['char_kawarama_senju'];
  S.kawarama={saved:true,alive:true,sparedByUchiha:true,rescuerId:'player',rescuerName:S.name,rescuerClan:'clan_uchiha',resolved:true,year:-18};
  W.setFlag('kawarama.saved',true);W.setFlag('kawarama.alive',true);W.setFlag('kawarama.sparedByUchiha',true);
  W.setFlag('kawarama.rescuerId','player');W.setFlag('kawarama.rescuerName',S.name);
  const introText=C.defs.itama.intro(C.ctx());
  assert(introText.includes('only Uchiha I owe a breath to'),'Kawarama remembers the specific Uchiha rescuer while distrusting the clan');
  assert.equal(C.choose('ford','douse').ok,true);
  assert.equal(C.choose('ford','letRaft').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.itama.saved,true,'Uchiha spare saves Itama');
  assert.equal(S.itama.alive,true,'itama.alive true');
  assert.equal(S.itama.sparedByUchiha,true,'itama.sparedByUchiha true');
  assert.equal(S.itama.peacePath,true,'itama.peacePath true after Uchiha mercy');
  assert.equal(S.itama.rescuerId,'player','itama.rescuerId recorded');
  assert.equal(S.itama.rescuerName,S.name,'itama.rescuerName recorded');
  assert.equal(S.itama.rescuerClan,'clan_uchiha','itama.rescuerClan recorded');
  assert.equal(S.ledger.flags['itama.alive'],true,'WLEDGER itama.alive');
  assert.equal(S.ledger.flags['itama.peacePath'],true,'WLEDGER itama.peacePath');
  assert.equal(S.ledger.flags['itama.rescuerId'],'player','WLEDGER itama.rescuerId');
  const rec=C.past('itama');
  assert(rec&&rec.text.join(' ').includes('peace with the Uchiha'),'Resolve text reflects Itama peace path');
}
console.log('smoke-crisis-itama: ALL 6 SCENARIOS PASS');
