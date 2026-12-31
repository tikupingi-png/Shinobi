// Kawarama's Fall (Year -18): Senju & Uchiha entry, child vs 12+ combat, saving Kawarama, killing Tajima/Butsuma, and mid-crisis reload.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const srcText=fs.readFileSync(path.join(APP,'src/crisis-kawarama.js'),'utf8');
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
function startLife(g,clan,by,level){
  g.ShinobiLife.newLife({name:'Smoke',by,clan,village:'village_konoha',sex:'m'});
  const S=g.ShinobiLife.state();
  S.age=-19-by;S.level=level||30;S.health=100;S.stats.intel=60;S.stats.strength=60;
  g.__ev('stS(); p4ensure(S);');g.WLEDGER.ensure(S);
  g.__ev('ageUp()');
  return S;
}

// 1. Senju child (age 7 in Year -18): combat locked, Signal Ridge saves Kawarama
{
  const {ctx:g}=boot();
  const S=startLife(g,'clan_senju',-25,10);
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'kawarama','Senju child enters Kawarama in Year -18');
  const clearing=C.routes().find(r=>r.id==='clearing');
  assert.equal(clearing.st,'locked','Combat route locked for age 7');
  assert.equal(C.choose('ridge','runner').ok,true);
  assert.equal(C.choose('ridge','guide').ok,true);
  assert.equal(C.choose('ridge','pull').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,true,'Child route saves Kawarama');
  assert(S.saved['char_kawarama_senju']!=null,'Kawarama marked in S.saved');
  assert.equal(g.WLEDGER.actorStatus('char_kawarama_senju').available,true,'Kawarama available in WLEDGER');
}

// 2. Senju adult (age 14 in Year -18): 3 duels on Wet Clearing + kill Tajima + save Kawarama
{
  const {ctx:g}=boot();
  const S=startLife(g,'clan_senju',-30,80);
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'kawarama');
  assert.equal(C.choose('clearing','van','win').ok,true);
  assert.equal(C.choose('clearing','flank','win').ok,true);
  assert.equal(C.choose('clearing','tajima','win').ok,true);
  assert.equal(C.choose('clearing','killTJ').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,true,'Adult combat saves Kawarama');
  assert.equal(S.kawarama.tajimaDead,true,'Tajima recorded dead');
  assert.equal(g.WLEDGER.actorStatus('char_tajima_uchiha').state,'dead','Tajima dead in WLEDGER');
}

// 3. Uchiha adult (age 14 in Year -18): Ambush line + kill Butsuma + Kawarama falls
{
  const {ctx:g}=boot();
  const S=startLife(g,'clan_uchiha',-30,80);
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'kawarama','Uchiha adult enters Kawarama in Year -18');
  assert.equal(C.choose('ambush','screen','win').ok,true);
  assert.equal(C.choose('ambush','hashi','win').ok,true);
  assert.equal(C.choose('ambush','butsuma','win').ok,true);
  assert.equal(C.choose('ambush','killB').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,false,'Kawarama falls when Uchiha raid succeeds');
  assert.equal(S.kawarama.butsumaDead,true,'Butsuma recorded dead');
  assert.equal(g.WLEDGER.actorStatus('char_butsuma_senju').state,'dead','Butsuma dead in WLEDGER');
}

// 4. Uchiha spare route
{
  const {ctx:g}=boot();
  const S=startLife(g,'clan_uchiha',-30,50);
  const C=g.CRISIS;
  assert.equal(C.choose('ambush','screen','win').ok,true);
  assert.equal(C.choose('ambush','breakoff').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,true,'Uchiha break-off saves Kawarama');
  assert.equal(S.kawarama.sparedByUchiha,true,'sparedByUchiha flag set');
}

// 5. Save/reload mid-crisis persistence
{
  const store={};
  const {ctx:g1}=boot(store);
  startLife(g1,'clan_senju',-30,60);
  assert.equal(g1.CRISIS.choose('ridge','runner').ok,true);
  const savedTick=g1.CRISIS.active().t;
  g1.__ev('save()');

  const {ctx:g2}=boot(store);g2.__ev('S=JSON.parse(localStorage.getItem(SAVE_KEY));WLEDGER.ensure(S);');
  assert.equal(g2.CRISIS.active()?.id,'kawarama','Reload keeps Kawarama active');
  assert.equal(g2.CRISIS.active().t,savedTick,'Reload preserves crisis clock');
  assert.equal(g2.CRISIS.active().prog.ridge,1,'Reload preserves route stage');
  assert.equal(g2.CRISIS.choose('ridge','guide').ok,true);
  assert.equal(g2.CRISIS.choose('ridge','pull').ok,true);
  let guard=0;while(g2.CRISIS.active()&&guard++<20)g2.CRISIS.wait();
  assert.equal(g2.ShinobiLife.state().kawarama.saved,true,'Resumed crisis resolves cleanly');
}

// 6. Clan-perspective check: Uchiha age 12+ must NOT see Senju 'clearing' route or 'Uchiha raiders'
{
  const {ctx:g}=boot();
  startLife(g,'clan_uchiha',-30,50);
  const C=g.CRISIS;
  const rids=C.routes().map(r=>r.id);
  assert(!rids.includes('clearing'),'Uchiha must NOT see Senju clearing route');
  assert(rids.includes('ambush'),'Uchiha sees Tajima ambush line');
  assert(!C.html().includes('Break into the Wet Clearing'),'Uchiha HTML must not show Senju clearing route');
  const ambushChoices=C.choices('ambush').map(c=>c.c.t);
  assert(ambushChoices.some(t=>/Senju/i.test(t)),'Uchiha ambush fights Senju');
  const ridgeChoices=C.choices('ridge').map(c=>c.id);
  assert(!ridgeChoices.includes('count')&&ridgeChoices.includes('decoy'),'Uchiha ridge has Uchiha options');
}
// 7. Codex coordination: Uchiha rescuer identity, kawarama.alive, Volcano Release reference
{
  const {ctx:g}=boot();
  startLife(g,'clan_uchiha',-26,50);
  const C=g.CRISIS,W=g.WLEDGER,S=g.ShinobiLife.state();
  assert.equal(C.choose('ridge','tipoff').ok,true);
  assert.equal(C.choose('ridge','bridge').ok,true);
  assert.equal(C.choose('ridge','lookaway').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.kawarama.saved,true,'Uchiha spare saves Kawarama');
  assert.equal(S.kawarama.alive,true,'kawarama.alive set true');
  assert.equal(S.kawarama.sparedByUchiha,true,'sparedByUchiha set true');
  assert.equal(S.kawarama.rescuerId,'player','rescuerId recorded as player');
  assert.equal(S.kawarama.rescuerName,S.name,'rescuerName matches player name');
  assert.equal(S.kawarama.rescuerClan,'clan_uchiha','rescuerClan recorded as clan_uchiha');
  assert.equal(S.ledger.flags['kawarama.alive'],true,'WLEDGER kawarama.alive true');
  assert.equal(S.ledger.flags['kawarama.rescuerId'],'player','WLEDGER kawarama.rescuerId');
  assert.equal(S.ledger.flags['kawarama.rescuerName'],S.name,'WLEDGER kawarama.rescuerName');
  assert.equal(S.ledger.flags['kawarama.rescuerClan'],'clan_uchiha','WLEDGER kawarama.rescuerClan');
  const rec=C.past('kawarama');
  assert(rec&&rec.text.join(' ').includes(S.name),'Resolve text notes Kawarama remembers the specific Uchiha by name');
}
console.log('smoke-crisis-kawarama: ALL 7 SCENARIOS PASS');
