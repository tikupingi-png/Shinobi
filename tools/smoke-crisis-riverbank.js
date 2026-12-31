// The Riverbank Standoff (Year -14): canon 3v3, Kawarama+Itama 5v5 scaling, dead Butsuma/Tajima fallbacks,
// Senju/Uchiha/outsider/child routes, family-member choices, permanent deaths, WLEDGER keys, reload & 0 Boruto.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(process.argv[2]||path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const srcText=fs.readFileSync(path.join(APP,'src/crisis-riverbank.js'),'utf8');
const docText=fs.readFileSync(path.join(APP,'docs/warring-ledger-keys.md'),'utf8');

// 0. Zero Boruto gate
const BORUTO=/\b(boruto|kawaki|sarada|mitsuki|isshiki|momoshiki|otsutsuki|karma)\b/i;
assert(!BORUTO.test(srcText),'Zero Boruto references in src/crisis-riverbank.js');
assert(!BORUTO.test(docText),'Zero Boruto references in docs/warring-ledger-keys.md');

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
function startAtYearMinus14(g,opts){
  const {clan='clan_senju',by=-28,level=45,setup}=opts||{};
  g.ShinobiLife.newLife({name:opts?.name||'Smoke',by,clan,village:'village_konoha',sex:'m'});
  const S=g.ShinobiLife.state();
  S.age=-15-by;S.level=level;S.health=100;S.stats.intel=65;S.stats.strength=65;S.stats.dex=65;S.stats.charisma=65;S.stats.stealth=65;
  // Prevent Year -15 Itama from firing on this test setup if not already resolved
  S.itama=S.itama||{resolved:true,saved:false,alive:false};
  S.kawarama=S.kawarama||{resolved:true,saved:false,alive:false};
  g.__ev('stS(); p4ensure(S);');g.WLEDGER.ensure(S);
  if(setup)setup(g,S);
  g.__ev('ageUp()');
  return S;
}

// 1. Canon 3-vs-3 baseline (Kawarama & Itama dead, Butsuma & Tajima alive), Senju adult
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_senju',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
    g.WLEDGER.setFlag('kawarama.alive',false);
    g.WLEDGER.setFlag('itama.alive',false);
  }});
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'riverbank','Senju adult enters Riverbank Standoff in Year -14');
  const rIds=C.routes().map(r=>r.id);
  assert(rIds.includes('senju_bank'),'Senju player gets senju_bank');
  assert(!rIds.includes('uchiha_bank'),'Senju player does not get uchiha_bank');
  assert(!rIds.includes('ferry'),'Senju player does not get ferry');
  assert.equal(C.choose('senju_bank','duel_izuna','win').ok,true,'Senju duels Izuna');
  assert.equal(C.choose('senju_bank','hold_standoff').ok,true,'Senju holds standoff');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.resolved,true,'Riverbank resolved');
  assert.equal(S.riverbank.scale,'3v3','Canon baseline is 3v3');
  assert.equal(S.riverbank.kawaramaPresent,false,'Dead Kawarama absent');
  assert.equal(S.riverbank.itamaPresent,false,'Dead Itama absent');
  assert.equal(S.riverbank.outcome,'canon_break','Canon break recorded');
  assert.equal(S.riverbank.bondState,'broken','Bond state broken');
  assert.equal(S.riverbank.madaraSharingan,true,'Madara Sharingan awakened');
  assert.equal(S.ledger.flags['riverbank.scale'],'3v3','WLEDGER scale 3v3');
  assert.equal(S.ledger.flags['riverbank.outcome'],'canon_break','WLEDGER outcome canon_break');
  assert.equal(S.ledger.flags['warring.riverbank.outcome'],'canon_break','Normalized warring mirror');
  console.log('1/9 PASS: Canon 3v3 baseline & Senju adult route');
}

// 2. Kawarama + Itama alive scaled 5-vs-5 + peace path + player brings living family
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_senju',by:-28,setup(g,S){
    S.kawarama={resolved:true,saved:true,alive:true,sparedByUchiha:false,release:'senju_volcano'};
    S.itama={resolved:true,saved:true,alive:true,peacePath:true,release:'senju_typhoon'};
    S.saved=S.saved||{};S.saved['char_kawarama_senju']=-18;S.saved['char_itama_senju']=-15;
    g.WLEDGER.setFlag('kawarama.alive',true);
    g.WLEDGER.setFlag('itama.alive',true);
    g.WLEDGER.setFlag('itama.peacePath',true);
    S.family=[{name:'Haru Senju',role:'brother',sib:true,alive:true,age:16}];
  }});
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'riverbank','Enters Riverbank with Kawarama & Itama alive');
  S.family=[{name:'Haru Senju',role:'brother',sib:true,alive:true,age:16}];
  assert.equal(C.choose('ridge','bring_family').ok,true,'Brings living family down to bank');
  assert.equal(C.choose('ridge','skip_stone','win').ok,true,'Skips warning stone');
  assert.equal(C.choose('ridge','back_itama','win').ok,true,'Backs Itama peace plea');
  const sb=C.choose('senju_bank','shield_brothers','win');
  assert.equal(sb.ok,true,'Shields younger brothers');
  assert(sb.text.includes('Volcano Release')&&sb.text.includes('Typhoon Release'),'Reuses Kawarama Volcano & Itama Typhoon releases');
  assert.equal(C.choose('senju_bank','seal_truce').ok,true,'Seals fragile secret truce');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.scale,'5v5','Scaled up to 5v5 when both brothers survived');
  assert.equal(S.riverbank.kawaramaPresent,true,'Kawarama present');
  assert.equal(S.riverbank.itamaPresent,true,'Itama present');
  assert.equal(S.riverbank.itamaPeaceAttempt,true,'Itama peace attempt recorded');
  assert.equal(S.riverbank.uchihaReinforcements.length,2,'2 extra Uchiha kin stepped out to match 5v5');
  assert.equal(S.riverbank.familyBrought,true,'Family brought recorded');
  assert.equal(S.riverbank.outcome,'fragile_truce','Fragile truce achieved');
  assert.equal(S.riverbank.bondState,'secret_truce','Bond state secret_truce');
  assert.equal(S.ledger.flags['riverbank.scale'],'5v5','WLEDGER scale 5v5');
  assert.equal(S.ledger.flags['riverbank.familyBrought'],true,'WLEDGER familyBrought');
  console.log('2/9 PASS: Kawarama + Itama alive 5v5 scaling, releases, peace path & family brought');
}

// 3. Dead Tajima fallback (Senju fights Hikaku instead of dead Tajima and kills Hikaku permanently)
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_senju',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
    g.WLEDGER.recordDeath('char_tajima_uchiha',{year:-18,cause:'Slain in Year -18',by:'player',byName:'Smoke'});
  }});
  const C=g.CRISIS;
  assert.equal(C.choose('senju_bank','duel_izuna','win').ok,true);
  const st1Choices=C.choices('senju_bank').map(c=>c.id);
  assert(!st1Choices.includes('duel_tajima'),'Dead Tajima is NEVER offered as an opponent');
  assert(st1Choices.includes('duel_hikaku'),'Living Hikaku steps up as Uchiha commander fallback');
  assert.equal(C.choose('senju_bank','duel_hikaku','win').ok,true,'Duels Hikaku');
  assert.equal(C.choose('senju_bank','kill_ulead').ok,true,'Kills Hikaku permanently');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.hikakuDead,true,'Hikaku dead recorded on S.riverbank');
  assert.equal(S.ledger.flags['hikaku.alive'],false,'WLEDGER hikaku.alive false');
  assert.equal(g.WLEDGER.actorStatus('char_hikaku_uchiha').state,'dead','Hikaku permanently dead in WLEDGER');
  console.log('3/9 PASS: Dead Tajima fallback -> Hikaku permanent death');
}

// 4. Dead Butsuma fallback (Uchiha fights Tōka instead of dead Butsuma)
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_uchiha',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
    g.WLEDGER.recordDeath('char_butsuma_senju',{year:-18,cause:'Slain in Year -18',by:'player',byName:'Smoke'});
  }});
  const C=g.CRISIS;
  assert.equal(C.choose('uchiha_bank','duel_tobirama','win').ok,true);
  const st1Choices=C.choices('uchiha_bank').map(c=>c.id);
  assert(!st1Choices.includes('duel_butsuma'),'Dead Butsuma is NEVER offered as an opponent');
  assert(st1Choices.includes('duel_toka'),'Living Tōka steps up as Senju commander fallback');
  assert.equal(C.choose('uchiha_bank','duel_toka','win').ok,true);
  assert.equal(C.choose('uchiha_bank','spare_slead').ok,true,'Spares Tōka -> reluctant retreat');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.outcome,'reluctant_retreat','Reluctant retreat recorded');
  assert.equal(S.ledger.flags['toka.alive'],true,'Tōka remains alive');
  console.log('4/9 PASS: Dead Butsuma fallback -> Tōka spare & reluctant retreat');
}

// 5. Uchiha adult route + Kawarama Uchiha-rescuer recognition + killing Butsuma permanently
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_uchiha',by:-28,name:'Ren Uchiha',setup(g,S){
    S.kawarama={resolved:true,saved:true,alive:true,sparedByUchiha:true,rescuerName:'Ren Uchiha',release:'senju_volcano'};
    S.saved=S.saved||{};S.saved['char_kawarama_senju']=-18;
    g.WLEDGER.setFlag('kawarama.alive',true);
    g.WLEDGER.setFlag('kawarama.sparedByUchiha',true);
    g.WLEDGER.setFlag('kawarama.rescuerName','Ren Uchiha');
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
  }});
  const C=g.CRISIS;
  const rIds=C.routes().map(r=>r.id);
  assert(rIds.includes('uchiha_bank'),'Uchiha gets uchiha_bank');
  assert(!rIds.includes('senju_bank'),'Uchiha does not get senju_bank');
  assert(!rIds.includes('ferry'),'Uchiha does not get ferry');
  assert.equal(C.choose('uchiha_bank','spare_senju').ok,true,'Uchiha can break ranks to spare younger Senju');
  assert.equal(C.choose('uchiha_bank','duel_butsuma','win').ok,true,'Duels Butsuma');
  assert.equal(C.choose('uchiha_bank','kill_slead').ok,true,'Kills Butsuma permanently');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.scale,'4v4','Kawarama alive scales to 4v4');
  assert.equal(S.riverbank.butsumaDead,true,'Butsuma dead recorded');
  assert.equal(S.ledger.flags['butsuma.alive'],false,'WLEDGER butsuma.alive false');
  assert.equal(g.WLEDGER.actorStatus('char_butsuma_senju').state,'dead','Butsuma permanently dead in WLEDGER');
  console.log('5/9 PASS: Uchiha route, 4v4 scaling & Butsuma permanent death');
}

// 6. Unconnected outsider route (clan_nara): ferry route only, never Senju/Uchiha bank
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_nara',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
  }});
  const C=g.CRISIS;
  assert.equal(C.active()?.id,'riverbank','Outsider enters Riverbank Standoff');
  const rIds=C.routes().map(r=>r.id);
  assert(rIds.includes('ferry'),'Outsider gets ferry route');
  assert(!rIds.includes('senju_bank'),'Outsider never gets senju_bank');
  assert(!rIds.includes('uchiha_bank'),'Outsider never gets uchiha_bank');
  assert.equal(C.choose('ferry','warn_float','win').ok,true);
  assert.equal(C.choose('ferry','force_retreat','win').ok,true);
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.outcome,'reluctant_retreat','Outsider forces reluctant retreat');
  console.log('6/9 PASS: Outsider ferry route (never mislabeled as Senju/Uchiha)');
}

// 7. Child ages 5-11 non-combat route + shelter family on ridge
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_senju',by:-21,level:10,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
    S.family=[{name:'Sora Senju',role:'mother',sib:false,alive:true,age:31}];
  }});
  const C=g.CRISIS;
  assert.equal(S.age,7,'Child is age 7 in Year -14');
  const sb=C.routes().find(r=>r.id==='senju_bank');
  assert.equal(sb.st,'locked','Combat bank route locked for age 7');
  S.family=[{name:'Sora Senju',role:'mother',sib:false,alive:true,age:31}];
  assert.equal(C.choose('ridge','shelter_family').ok,true,'Child shelters family on ridge');
  assert.equal(C.choose('ridge','reed_whisper','win').ok,true,'Child uses non-combat reed whisper');
  assert.equal(C.choose('ridge','child_clapper').ok,true,'Child settles via ferry clapper');
  let guard=0;while(C.active()&&guard++<20)C.wait();
  assert.equal(S.riverbank.resolved,true,'Child route resolves cleanly');
  assert.equal(S.riverbank.familySheltered,true,'Family sheltered recorded');
  assert.equal(S.ledger.flags['riverbank.familySheltered'],true,'WLEDGER familySheltered true');
  console.log('7/9 PASS: Child age 7 non-combat route & shelter family');
}

// 8. Mid-crisis save/reload persistence
{
  const {ctx:g1,store}=boot();
  startAtYearMinus14(g1,{clan:'clan_senju',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
  }});
  if(g1.CRISIS.choices('ridge').some(c=>c.id==='shelter_family'))assert.equal(g1.CRISIS.choose('ridge','shelter_family').ok,true);
  assert.equal(g1.CRISIS.choose('ridge','skip_stone','win').ok,true);
  g1.__ev('save()');
  const {ctx:g2}=boot(store);g2.__ev('S=JSON.parse(localStorage.getItem(SAVE_KEY));WLEDGER.ensure(S);');
  assert.equal(g2.CRISIS.active()?.id,'riverbank','Riverbank persists across reload');
  assert.equal(g2.CRISIS.choose('senju_bank','duel_izuna','win').ok,true);
  assert.equal(g2.CRISIS.choose('senju_bank','hold_standoff').ok,true);
  let guard=0;while(g2.CRISIS.active()&&guard++<20)g2.CRISIS.wait();
  assert.equal(g2.ShinobiLife.state().riverbank.resolved,true,'Resolves cleanly after reload');
  console.log('8/9 PASS: Mid-crisis save/reload persistence');
}

// 9. Heir carryover via WARRING_HISTORY.handoffToHeir
{
  const {ctx:g}=boot();
  const S=startAtYearMinus14(g,{clan:'clan_senju',by:-28,setup(g,S){
    g.WLEDGER.recordDeath('char_kawarama_senju',{year:-18,cause:'Canon fall',by:'uchiha_raiders',byName:'Uchiha raiders'});
    g.WLEDGER.recordDeath('char_itama_senju',{year:-15,cause:'Canon fall',by:'uchiha_hunters',byName:'Uchiha river hunters'});
  }});
  g.CRISIS.choose('senju_bank','duel_izuna','win');
  g.CRISIS.choose('senju_bank','hold_standoff');
  let guard=0;while(g.CRISIS.active()&&guard++<20)g.CRISIS.wait();
  const heir={ledger:{flags:{}}};
  g.WARRING_HISTORY.handoffToHeir(S,heir);
  assert.equal(heir.riverbank?.resolved,true,'Heir inherits S.riverbank');
  assert.equal(heir.riverbank?.outcome,'canon_break','Heir inherits riverbank outcome');
  assert.equal(heir.ledger.flags['riverbank.outcome'],'canon_break','Heir inherits riverbank.* ledger flags');
  console.log('9/9 PASS: Heir carryover of S.riverbank & riverbank.* flags');
}

console.log('ALL 9/9 RIVERBANK SMOKE CHECKS PASSED!');
