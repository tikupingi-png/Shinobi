'use strict';
// Regression checks for the frozen-event edge-case and perspective fixes.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const APP=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){},appendChild(){},remove(){}};}
function boot(){
  const els={},store={};
  const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,
    document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},createElement:()=>mkEl(),body:mkEl(),head:mkEl()},
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}}};
  ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;ctx.SL_DEBUG=true;ctx.SL_CRISIS_MANUAL=true;ctx.SL_ANYONE=true;
  vm.createContext(ctx);
  for(let s of sc){
    if(s.includes('ENGINE.seal();'))s=s.replace('ENGINE.seal();','window.__ev=function(x){return eval(x)};ENGINE.seal();');
    vm.runInContext(s,ctx);
  }
  return ctx;
}
const EVY={kawarama:-18,itama:-15,civilwar:-10,pact:-2};
function startLife(g,ev,clan,age,extra){
  const y=EVY[ev], by=y-age;
  const opts={name:'Regress',by,clan,village:'village_konoha',sex:'m'};
  if(extra&&extra.cc)opts.cc=extra.cc;
  g.ShinobiLife.newLife(opts);
  const S=g.ShinobiLife.state();
  S.age=y-1-by;S.level=age<12?10:70;S.health=100;
  S.stats=Object.assign(S.stats||{},{intel:80,strength:80,speed:80,charisma:80,willpower:80,perception:80,genjutsu:80});
  if(ev==='pact')S.ford={resolved:true,saved:true,tobiramaDead:false};
  if(extra&&extra.ally){S.npc=S.npc||{};S.npc[extra.ally]={rel:40,met:1};}
  g.__ev('stS(); p4ensure(S);');g.WLEDGER.ensure(S);
  if(extra&&extra.kill)for(const id of extra.kill)g.WLEDGER.recordDeath(id,{year:y-2,cause:'regression predeath',source:'regression',killer:'unknown',killerName:'Unknown'});
  g.__ev('ageUp()');
  return S;
}
let pass=0;
function ok(cond,msg){assert.ok(cond,msg);pass++;console.log('PASS',msg);}
const ids=C=>C.routes().map(r=>r.id);
const chIds=(C,r)=>C.choices(r).map(c=>c.id);
function offeredFights(g,rid){
  const A=g.CRISIS.active();
  const def=g.CRISIS.defs[A.id];
  const r=def.routes.find(x=>x.id===rid);
  const offered=new Set(g.CRISIS.choices(rid).map(c=>c.id));
  const out=[];
  if(r)for(const st of r.stages)for(const c of st.ch)if(c.fight&&offered.has(c.id))out.push(c.fight.cid||c.fight.name);
  return out;
}
function finishEvent(C){let n=0;while(C.active()&&n++<40)C.wait();}
function pastText(C,id){return JSON.stringify(C.past(id)||{});}
function stageText(g,rid,idx){
  const A=g.CRISIS.active();
  const r=g.CRISIS.defs[A.id].routes.find(x=>x.id===rid);
  const st=r.stages[idx||0];
  const X={alive:id=>g.WLEDGER.actorStatus(id).state!=='dead'&&g.WLEDGER.actorStatus(id).state!=='unborn',up:id=>g.WLEDGER.actorStatus(id).available,f:A.f,m:A.m};
  return String(typeof st.x==='function'?st.x(X):st.x);
}
function introOf(g,id){
  const d=g.CRISIS.defs[id];
  const A=g.CRISIS.active();
  return String(typeof d.intro==='function'?d.intro({alive:x=>g.WLEDGER.actorStatus(x).state!=='dead'&&g.WLEDGER.actorStatus(x).state!=='unborn',up:x=>g.WLEDGER.actorStatus(x).available,f:A&&A.f||{},m:A&&A.m||{}}):d.intro);
}

// Clan #2 / #3
{
  const g=boot();startLife(g,'kawarama','clan_uzumaki',16);
  ok(g.CRISIS.active()?.id==='kawarama','Uzumaki adult enters Kawarama');
  ok(!ids(g.CRISIS).includes('ambush'),'Clan #2: non-Uchiha ally is not offered the Uchiha ambush line');
}
{
  const g=boot();startLife(g,'kawarama','clan_uchiha',16);
  ok(ids(g.CRISIS).includes('ambush'),'Clan #2: Uchiha adult still sees the ambush line');
}
{
  const g=boot();startLife(g,'itama','clan_uzumaki',16);
  ok(g.CRISIS.active()?.id==='itama','Uzumaki adult enters Itama');
  ok(!ids(g.CRISIS).includes('ridge'),'Clan #3: non-Uchiha ally is not offered Hold Uchiha Ridge');
}
{
  const g=boot();startLife(g,'itama','clan_uchiha',16);
  ok(ids(g.CRISIS).includes('ridge'),'Clan #3: Uchiha adult still sees Uchiha Ridge');
}

// H1 dead opponents
{
  const g=boot();startLife(g,'kawarama','clan_senju',16,{kill:['char_hikaku_uchiha']});
  const C=g.CRISIS;C.choose('clearing','van','win');
  const fights=offeredFights(g,'clearing');
  ok(!fights.includes('char_hikaku_uchiha'),'H1: dead Hikaku is not a Kawarama duel opponent');
  ok(chIds(C,'clearing').includes('flankCaptain'),'H1: flank captain stands in for dead Hikaku');
  ok(!/Hikaku/.test(C.scene('clearing').text),'H1: clearing text does not show dead Hikaku');
}
{
  const g=boot();startLife(g,'kawarama','clan_uchiha',16,{kill:['char_hashirama_senju']});
  const C=g.CRISIS;C.choose('ambush','screen','win');
  ok(!offeredFights(g,'ambush').includes('char_hashirama_senju'),'H1: dead Hashirama is not a Kawarama duel opponent');
  ok(!/Hashirama/.test(C.scene('ambush').text),'H1: ambush text does not show dead Hashirama');
}
{
  const g=boot();startLife(g,'itama','clan_uchiha',16,{kill:['char_tobirama_senju']});
  const C=g.CRISIS;C.choose('ridge','guard','win');
  ok(!offeredFights(g,'ridge').includes('char_tobirama_senju'),'H1: dead Tobirama is not an Itama duel opponent');
  ok(!/Tobirama/.test(C.scene('ridge').text),'H1: ridge text does not show dead Tobirama');
}

// H2 aftermath
{
  const g=boot();const S=startLife(g,'kawarama','clan_senju',16,{kill:['char_tajima_uchiha','char_madara_uchiha','char_hashirama_senju']});
  const C=g.CRISIS;
  ok(C.active()?.id==='kawarama','H2: entered Kawarama with Tajima, Madara and Hashirama already dead');
  finishEvent(C);
  const txt=pastText(C,'kawarama');
  ok(!/Tajima Uchiha does not return/.test(txt),'H2: already-dead Tajima is not reported as falling in this battle');
  ok(!/young Madara/.test(txt),'H2: dead Madara is not named as the Uchiha successor');
  ok(!/Hashirama shouts/.test(txt),'H2: dead Hashirama does not shout in the aftermath');
}
{
  const g=boot();const S=startLife(g,'kawarama','clan_senju',16,{kill:['char_butsuma_senju','char_hashirama_senju','char_tobirama_senju']});
  const C=g.CRISIS;finishEvent(C);
  const txt=pastText(C,'kawarama');
  ok(!/Butsuma Senju is carried back/.test(txt),'H2: already-dead Butsuma is not reported as carried back from this battle');
  ok(!/Hashirama and Tobirama stand/.test(txt),'H2: dead Hashirama and Tobirama do not stand over the clan');
}

// M1 / M2 / M3
{
  const g=boot();startLife(g,'kawarama','clan_uchiha',16,{kill:['char_tajima_uchiha']});
  const C=g.CRISIS;
  const intro=introOf(g,'kawarama');
  ok(!/Both clan heads/.test(intro),'M1: intro does not say both clan heads when Tajima is dead');
  ok(!/Tajima/.test(intro),'M2: Uchiha intro does not name dead Tajima');
  ok(!/Tajima/.test(stageText(g,'camp',0)),'M2: field tent does not bring word from dead Tajima');
}
{
  const g=boot();startLife(g,'kawarama','clan_senju',16,{kill:['char_itama_senju']});
  const C=g.CRISIS;
  ok(!/Itama/.test(stageText(g,'camp',0)),'M3: field tent does not show dead Itama');
}

// H3 / M4 / M5
{
  const g=boot();startLife(g,'itama','clan_senju',16,{kill:['char_tajima_uchiha','char_butsuma_senju','char_hikaku_uchiha','char_toka_senju','char_hashirama_senju','char_tobirama_senju']});
  const C=g.CRISIS;
  ok(C.active()?.id==='itama','H3: entered Itama with leaders already dead');
  const intro=introOf(g,'itama');
  ok(!/Hashirama and Tōka are driving/.test(intro),'M4: intro does not say dead Hashirama and Tōka drive the relief');
  finishEvent(C);
  const txt=pastText(C,'itama');
  ok(!/Tajima Uchiha falls at the river/.test(txt),'H3: already-dead Tajima is not reported as falling at the river');
  ok(!/Butsuma Senju falls in the ford/.test(txt),'H3: already-dead Butsuma is not reported as falling in the ford');
  ok(!/Hikaku Uchiha does not return/.test(txt),'H3: already-dead Hikaku is not reported as lost at the gravel bar');
  ok(!/Tōka Senju falls beneath/.test(txt),'H3: already-dead Tōka is not reported as falling beneath the willows');
  ok(!/Hashirama’s sleeve|Hashirama's sleeve/.test(txt),'H3: dead Hashirama is not holding Itama');
  ok(!/Tobirama stares/.test(txt),'H3: dead Tobirama does not stare across the water');
}
{
  const g=boot();startLife(g,'itama','clan_senju',16,{kill:['char_izuna_uchiha']});
  const C=g.CRISIS;
  C.choose('shingle','hunters','win');
  ok(!/Izuna/.test(C.scene('shingle').text),'M5: shingle does not show dead Izuna');
  ok(!offeredFights(g,'shingle').includes('char_izuna_uchiha'),'M5: dead Izuna is not the shingle duel');
}

// Civil war H1 / H4 / M6 / cousin
function walkCivil(g,route,steps){
  const C=g.CRISIS;
  for(const step of steps){
    const r=C.choose(route,step,'win');
    if(!r||!r.ok)return r;
  }
}
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',16,{kill:['char_naka_uchiha']});
  const C=g.CRISIS;
  ok(C.active()?.id==='civilwar','H4: entered civil war with Naka already dead');
  const intro=introOf(g,'civilwar');
  ok(!/Naka is wiping blood/.test(intro),'H4: intro does not show dead Naka wiping blood');
  C.choose('reform_front','wave1_rai','win');
  if(chIds(C,'reform_front').includes('spare_rai'))C.choose('reform_front','spare_rai');
  if(chIds(C,'reform_front').some(id=>id.startsWith('wave2'))){
    const w2=chIds(C,'reform_front').find(id=>id.startsWith('wave2'));
    C.choose('reform_front',w2,'win');
  }
  if(chIds(C,'reform_front').includes('spare_baru'))C.choose('reform_front','spare_baru');
  const fights=offeredFights(g,'reform_front');
  ok(!fights.includes('char_naka_uchiha'),'H1: dead Naka is not a civil war duel opponent ('+fights.join(',')+')');
  const scene=C.scene('reform_front');
  ok(!scene||!/Naka Uchiha stands/.test(scene.text),'H1: wave 3 text does not show dead Naka standing');
}
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',16,{kill:['char_naori_uchiha']});
  const C=g.CRISIS;
  const intro=introOf(g,'civilwar');
  ok(!/Naori is standing barefoot/.test(intro),'H4: intro does not show dead Naori standing barefoot');
  C.choose('izanagi_front','iz_wave1_elders','win');
  const fights=offeredFights(g,'izanagi_front');
  ok(!fights.includes('char_naori_uchiha'),'H1: dead Naori is not a civil war duel opponent ('+fights.join(',')+')');
  ok(!/Naori Uchiha blocks/.test((C.scene('izanagi_front')||{}).text||''),'H1: wave 2 text does not show dead Naori blocking the tablet');
}
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',16,{kill:['char_rai_uchiha']});
  const C=g.CRISIS;
  const fights=offeredFights(g,'izanagi_front');
  ok(!fights.includes('char_rai_uchiha'),'H1: dead Rai is not offered as the izanagi wave 1 opponent ('+fights.join(',')+')');
}
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',8,{kill:['char_naori_uchiha','char_naka_uchiha']});
  const C=g.CRISIS;
  ok(C.active()?.id==='civilwar','H4: child entered civil war');
  const routes=ids(C);
  if(routes.includes('shrine_shelter')){
    C.choose('shrine_shelter','bar_door','win');
    const txt=(C.scene('shrine_shelter')||{}).text||'';
    ok(!/Naori step/.test(txt),'H4: cellar scene does not show dead Naori stepping into the ash');
  }else ok(false,'H4: child shelter route missing '+routes.join(','));
}

// Clan #4 cousin wording: non-Uchiha ally child
{
  const g=boot();
  const S=startLife(g,'civilwar','clan_senju',8,{ally:'char_naori_uchiha'});
  const C=g.CRISIS;
  if(C.active()?.id!=='civilwar'){
    console.log('NOTE clan4 senju ally did not enter', C.active()&&C.active().id, ids(C).join(','));
  }else{
    const shelter=C.scene('shrine_shelter');
    C.choose('shrine_shelter','ash_chute','lose');
    const alley=C.scene('alley_runner');
    const blob=JSON.stringify([shelter,alley,chIds(C,'alley_runner'),C.choices('alley_runner').map(c=>c.c&&c.c.t)]);
    // advance alley to cousin stage if needed
    ok(!/your cousin|last cousin|A cousin/.test(blob),'Clan #4: non-Uchiha child is not told the wounded child is a cousin');
  }
}

// H5 real combat carry counted once
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',16);
  const C=g.CRISIS;
  const A=C.active();
  ok(A&&A.id==='civilwar','H5: entered civil war');
  const before=JSON.parse(JSON.stringify(A.f.carry||{wave:0,wounds:0}));
  A.pend={r:'reform_front',c:'wave1_rai'};
  g.__ev("(function(){var c=newCombat({kind:'duel',rank:'A',title:'Wave 1',enemy:genEnemy('A',{})}); c.p.hp=Math.round(c.p.maxhp*0.6); c.p.ch=Math.round(c.p.maxch*0.5); finish(c,'win');})()");
  const afterFinish=JSON.parse(JSON.stringify(C.active().f.carry));
  C.settle('win');
  const afterSettle=JSON.parse(JSON.stringify(C.active().f.carry));
  ok(afterFinish.wave===(before.wave||0)+1,'H5: combat finish records the wave once (wave '+(before.wave||0)+' -> '+afterFinish.wave+')');
  ok(afterSettle.wave===afterFinish.wave,'H5: settle does not count the same combat wave again (wave='+afterSettle.wave+')');
  ok(afterSettle.wounds===afterFinish.wounds,'H5: wounds are not doubled ('+afterFinish.wounds+' -> '+afterSettle.wounds+')');
  ok(Math.abs(afterSettle.hpPct-afterFinish.hpPct)<0.001,'H5: HP carry is not dropped again ('+afterFinish.hpPct+' -> '+afterSettle.hpPct+')');
}
{
  const g=boot();startLife(g,'civilwar','clan_uchiha',16);
  const C=g.CRISIS;
  const hb=(C.active().f.carry&&C.active().f.carry.wave)||0;
  C.choose('reform_front','wave1_rai','win');
  const carry=C.active().f.carry;
  ok(carry.wave===hb+1,'H5: headless fight still records the wave once (wave='+carry.wave+')');
}

// L1 pact capitalisation
{
  const g=boot();startLife(g,'pact','clan_senju',16,{kill:['char_hashirama_senju','char_tobirama_senju','char_toka_senju','char_mito_uzumaki','char_ashina_uzumaki']});
  const C=g.CRISIS;
  ok(C.active()?.id==='pact','L1: entered pact');
  const intro=introOf(g,'pact');
  ok(!/\.\s+the /.test(intro)&&!/(^|\n)the /.test(intro),'L1: pact intro does not start a sentence with a lowercase stand-in');
  ok(/The Senju elder|The Uzushio seal-keeper/.test(intro),'L1: capitalised stand-in appears in the pact intro');
}

// L2 / L3 family routes
{
  const g=boot();const S=startLife(g,'kawarama','clan_senju',16);
  S.cc={pair:'butsuma'};
  const intro=introOf(g,'kawarama');
  ok(/wet alder/.test(intro)&&!/pinned on the gravel bar/.test(intro),'L3: Kawarama family opening uses the wet alder');
  ok(/youngest brother/.test(intro),'L3: Butsuma sibling still hears youngest brother');
}
{
  const g=boot();startLife(g,'kawarama','clan_senju',16);
  const intro=introOf(g,'kawarama');
  ok(!/youngest brother/.test(intro),'L3: a Senju who is not Butsuma’s child is not told “your youngest brother”');
  ok(/Kawarama is pinned in the wet alder/.test(intro),'L3: non-sibling Senju opening names Kawarama in the wet alder');
}
{
  const g=boot();startLife(g,'itama','clan_senju',7);
  const C=g.CRISIS;
  const route=ids(C).find(id=>id.startsWith('home_'));
  ok(!!route,'L2: child family route exists in Itama');
  const labels=C.choices(route).map(c=>typeof c.c.t==='function'?c.c.t():c.c.t);
  ok(!labels.some(t=>/blade|break the ring/.test(t)),'L2: age 7 Itama family choices are not blade fights ('+labels.join(' | ')+')');
}
{
  const g=boot();startLife(g,'pact','clan_senju',7);
  const C=g.CRISIS;
  const route=ids(C).find(id=>id.startsWith('home_'));
  ok(!!route,'L2: child family route exists in Pact');
  const labels=C.choices(route).map(c=>typeof c.c.t==='function'?c.c.t():c.c.t);
  ok(!labels.some(t=>/saboteurs on the narrow gangway/.test(t)),'L2: age 7 Pact family choices are not gangway fights ('+labels.join(' | ')+')');
}
{
  const g=boot();startLife(g,'itama','clan_senju',16);
  const C=g.CRISIS;
  const route=ids(C).find(id=>id.startsWith('home_'));
  const labels=C.choices(route).map(c=>typeof c.c.t==='function'?c.c.t():c.c.t);
  ok(labels.some(t=>/break the ring/.test(t)),'L2: adult Itama family route keeps the original choice');
}

console.log('SUMMARY',pass,'passed');
