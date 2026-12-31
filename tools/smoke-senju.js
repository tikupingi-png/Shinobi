// Senju Clan Rework smoke test: equal 1/5 guaranteed KGs (360 lives), Wood Release buff & suppression, 3 signature paths, all story events, Nawaki & Mito Uzumaki, zero dangling IDs.
const fs=require('fs'),path=require('path'),vm=require('vm');
const APP=process.env.APPDIR||path.join(__dirname,'..');
const fail=m=>{console.error('SMOKE-SENJU FAIL: '+m);process.exit(1);};
const html=fs.readFileSync(path.join(APP,'index.html'),'utf8');
const sc=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function mkEl(){return {innerHTML:'',textContent:'',value:'',style:{},classList:{add(){},remove(){},toggle(){}},querySelectorAll(){return [];},querySelector(){return null;},getAttribute(){return null;},insertAdjacentHTML(){}};}
const els={},store={};
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,confirm:()=>true,document:{getElementById:id=>els[id]||(els[id]=mkEl()),querySelectorAll:()=>[]},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>delete store[k]}};
ctx.window=ctx;ctx.SL_HEADLESS=true;ctx.SL_AUTO=true;ctx.SL_NO_NEWLIFE=true;
vm.createContext(ctx);
sc.forEach(s=>vm.runInContext(s,ctx));

const G=ctx.ShinobiLife,CA=G.combat,D=ctx.SHINOBI_DATA,SJ=G.senju;
if(!SJ)fail('ShinobiLife.senju missing');

// 1. Multi-life Senju KG roll test (360 fresh Senju lives aged to 15)
const N=360;
const counts={kg_mokuton:0,kg_tsunami_release:0,kg_vitality_release:0,kg_volcano_release:0,kg_typhoon_release:0};
let zeroAwakened=0,zeroDestiny=0,reached12=0;const destCounts={kg_mokuton:0,kg_tsunami_release:0,kg_vitality_release:0,kg_volcano_release:0,kg_typhoon_release:0};
for(let i=0;i<N;i++){
  G.newLife({name:'S'+i,clan:'clan_senju',village:'village_konoha',sex:i%2?'f':'m',by:40});
  const S=G.state();
  const destKgs=SJ.KGS.filter(k=>!!S.destiny[k]);
  if(destKgs.length<1)zeroDestiny++;
  destKgs.forEach(k=>{destCounts[k]++;});
  for(let y=0;y<15&&S.alive;y++)G.ageUp();
  if(S.age>=12){
    reached12++;
    const awKgs=SJ.KGS.filter(k=>!!S.kg[k]);
    if(awKgs.length<1)zeroAwakened++;
    awKgs.forEach(k=>{counts[k]++;});
  }
}
if(zeroDestiny>0)fail(zeroDestiny+'/'+N+' Senju lives had 0 Senju KG in destiny');
if(zeroAwakened>0)fail(zeroAwakened+'/'+reached12+' Senju lives reaching age 12 awakened 0 Senju KGs');
for(const k of SJ.KGS){
  const dpct=destCounts[k]/N*100;
  if(dpct<11||dpct>29)fail(k+' destiny distribution skewed: '+destCounts[k]+'/'+N+' ('+dpct.toFixed(1)+'%)');
}
console.log('1. 360-life Senju KG roll: 100% destiny ('+SJ.KGS.map(k=>k+':'+destCounts[k]+' ('+(destCounts[k]/N*100).toFixed(1)+'%)').join(', ')+') & 100% ('+reached12+'/'+reached12+') awakened by age 12: OK');

// 2. Wood Release buff: no weak-to-Fire + Chakra/Tailed-Beast Suppression
G.newLife({name:'Hashirama',clan:'clan_senju',village:'village_konoha',sex:'m',by:10});
let S=G.state();
S.age=25;S.level=50;S.rank='jonin';S.kg.kg_mokuton={stage:3,mastery:80};
// Verify KG_VULN no longer marks kg_mokuton weak to fire
const fireEnemy=CA.genEnemy('A');
fireEnemy.kgs=['kg_mokuton']; fireEnemy.nat=[];
const cVuln=CA.newCombat({kind:'test',rank:'A',title:'Fire vs Wood',enemy:fireEnemy,lethal:false});
cVuln.e.kgs=['kg_mokuton']; cVuln.e.nat=[];
const fireMove=CA.mkMove('tq_uchiha_great_fireball')||{id:'t:fire',tid:'t_fire',name:'Fire Release: Great Fireball',rank:'C',cost:10,cd:0,cat:'off',el:'fire',fx:[{k:'d',p:500,s:'ninjutsu'}]};
fireMove.el='fire'; fireMove.cost=1; cVuln.p.moves.push(fireMove); cVuln.p.ch=999;
const resFire=CA.step(cVuln,fireMove.id);
if(cVuln.log.some(l=>/Weak to Fire.*Wood/i.test(l)))fail('Wood Release is still weak to Fire!');

// Verify Chakra / Tailed-Beast Suppression
const bijuuFoe=CA.genEnemy('S');
bijuuFoe.name='Rampaging Jinchūriki'; bijuuFoe.maxch=1200; bijuuFoe.ch=1200; bijuuFoe.maxhp=6000; bijuuFoe.hp=6000;
const cWood=CA.newCombat({kind:'test',rank:'S',title:'Wood Suppression',enemy:bijuuFoe,lethal:false});
cWood.e.mode={k:'bijuu',v:3,t:4,all:1.6}; cWood.e.shield=800; cWood.e.maxch=1200; cWood.e.ch=1200;
const golemMove=CA.mkMove('tq_senju_wood_golem');
if(!golemMove)fail('tq_senju_wood_golem move missing');
golemMove.cost=1; cWood.p.moves.push(golemMove); cWood.p.ch=999;
const chBefore=cWood.e.ch, hpBefore=cWood.e.hp, shBefore=cWood.e.shield;
CA.step(cWood,golemMove.id);
if(cWood.e.ch>=chBefore)fail('Wood Release did not drain enemy chakra ('+chBefore+' -> '+cWood.e.ch+')');
if(!cWood.log.some(l=>/Wood Release suppresses/i.test(l)))fail('Missing Wood Release suppression combat log');
console.log('2. Wood Release buff (no Fire weakness + drained '+(chBefore-cWood.e.ch)+' chakra & suppressed Bijū foe): OK');

// 3a. Hashirama Path: Wood Golem, Shinsū Senju, Wood Sage Mode
const senjuClan=D.clans.find(c=>c.id==='clan_senju');
['st_senju_wood_golem','st_senju_true_thousand_hands','st_senju_sage_mode'].forEach(nid=>{
  if(!senjuClan.nodes.some(n=>n.id===nid))fail('Missing Hashirama node: '+nid);
});
const cSage=CA.newCombat({kind:'test',rank:'A',title:'Wood Sage',enemy:CA.genEnemy('A'),lethal:false});
const sageMove=CA.mkMove('tq_mode_sage');
if(!sageMove)fail('tq_mode_sage missing');
cSage.p.moves.push(sageMove); cSage.p.ch=999; cSage.p.hp=Math.round(cSage.p.maxhp*0.5);
CA.step(cSage,sageMove.id);
if(!cSage.p.mode||!cSage.p.mode.woodSage)fail('Wood Sage Mode did not activate for Mokuton Senju');
console.log('3a. Hashirama path (Wood Golem, Shinsū Senju, Wood Sage Mode): OK');

// 3b. Tobirama Path: Clan Lab + Water Severing + Edo Tensei dark consequences
G.newLife({name:'Tobirama',clan:'clan_senju',village:'village_konoha',sex:'m',by:10});
S=G.state(); S.age=20; S.level=45; S.rank='jonin'; S.rep=50; S.clanStanding=80;
const int0=S.stats.intelligence, nin0=S.stats.ninjutsu;
if(!SJ.labResearch())fail('SJ.labResearch failed');
if(S.stats.intelligence<=int0||S.stats.ninjutsu<=nin0||S.sj.labCount!==1)fail('Clan Lab did not boost stats/labCount');
if(!D.techs.tq_senju_water_severing||!D.techs.tq_senju_edo_tensei)fail('Tobirama techs missing');
const cEdo=CA.newCombat({kind:'test',rank:'A',title:'Edo Test',enemy:CA.genEnemy('A'),lethal:false});
const edoMove=CA.mkMove('tq_senju_edo_tensei'); edoMove.cost=1; cEdo.p.moves.push(edoMove); cEdo.p.ch=999;
CA.step(cEdo,edoMove.id);
if(S.sj.edoUses<1||S.sj.suspicion<18)fail('Edo Tensei did not record dark consequences');
console.log('3b. Tobirama path (Clan Lab #' + S.sj.labCount + ', Water Severing, Edo Tensei suspicion '+S.sj.suspicion+'): OK');

// 3c. Tsunade Path: Byakugō charge, combat activation, lethal auto-save, Konoha Hospital leadership
G.newLife({name:'Tsunade',clan:'clan_senju',village:'village_konoha',sex:'f',by:30});
S=G.state(); S.age=22; S.level=45; S.rank='jonin'; S.learned.st_senju_mystical_palm=1; S.learned.st_senju_strength_of_hundred=1;
if(!SJ.chargeByakugo())fail('SJ.chargeByakugo failed');
if(S.sj.byakugo<20)fail('Byakugō charge did not increase');
S.sj.byakugo=80;
const cBya=CA.newCombat({kind:'test',rank:'A',title:'Byakugō Manual',enemy:CA.genEnemy('A'),lethal:true});
if(!CA.legal(cBya,cBya.p).some(x=>x.id==='sj:byakugo'))fail('sj:byakugo missing from legal actions');
cBya.p.hp=Math.round(cBya.p.maxhp*0.5);
CA.step(cBya,'sj:byakugo');
if(!cBya.p.sjByakugoUsed||cBya.p.sjByakugoT<=0)fail('Manual Byakugō activation failed');

// Test lethal fight auto-save!
S.sj.byakugo=70; S.sj.byakugoAuto=1;
const killer=CA.genEnemy('S'); killer.lv=99;
const cAuto=CA.newCombat({kind:'test',rank:'S',title:'Lethal Auto-Save',enemy:killer,lethal:true});
cAuto.p.hp=1; // 1 HP -> enemy strike drops to 0, Byakugō auto-save must intercept!
CA.step(cAuto,'guard');
if(!cAuto.p.sjByakugoUsed||cAuto.p.hp<=0||cAuto.res==='lose')fail('Byakugō lethal auto-save did not save player (used='+cAuto.p.sjByakugoUsed+', hp='+cAuto.p.hp+', res='+cAuto.res+')');

// Konoha Hospital leadership + War-Front Triage
if(!SJ.hospitalAction()||!S.sj.hospitalChief)fail('Konoha Hospital appointment failed');
S.age++; S.health=60;
if(!SJ.hospitalAction()||S.health<=60)fail('Konoha Hospital triage failed');
console.log('3c. Tsunade path (Byakugō charge/pop/lethal auto-save + Konoha Hospital Chief & triage): OK');

// 4. All Senju Story Events
G.newLife({name:'StorySenju',clan:'clan_senju',village:'village_konoha',sex:'m',by:40});
S=G.state(); S.age=20; S.level=40; S.rank='jonin';
S.kg.kg_mokuton={stage:2,mastery:50}; S.learned.st_senju_flying_thunder_god=1; S.learned.st_senju_strength_of_hundred=1; S.sj.byakugo=80;
if(!SJ.triggerEvent('sj_ev_wood_choice',0))fail('sj_ev_wood_choice failed');
if(!SJ.triggerEvent('sj_ev_raijin_choice',0))fail('sj_ev_raijin_choice failed');
if(!SJ.triggerEvent('sj_ev_byakugo_choice',0))fail('sj_ev_byakugo_choice failed');
if(!SJ.triggerEvent('sj_ev_cell_hunters',0))fail('sj_ev_cell_hunters fight failed');
if(!SJ.triggerEvent('sj_ev_cell_hunters',1))fail('sj_ev_cell_hunters dark deal failed');
if(!SJ.triggerEvent('sj_ev_cell_hunters',2))fail('sj_ev_cell_hunters vitality failed');
if(!SJ.triggerEvent('sj_ev_clan_fate',0)||S.sj.fate!=='separate')fail('sj_ev_clan_fate separate failed');
if(!SJ.triggerEvent('sj_ev_clan_fate',1)||S.sj.fate!=='blend')fail('sj_ev_clan_fate blend failed');
if(!SJ.triggerEvent('sj_ev_uchiha_diplomacy',0)||S.sj.uchiha!=='peace')fail('sj_ev_uchiha_diplomacy peace failed');
if(!SJ.triggerEvent('sj_ev_uchiha_diplomacy',1)||S.sj.uchiha!=='hardline')fail('sj_ev_uchiha_diplomacy hardline failed');
if(!SJ.triggerEvent('sj_ev_edo_consequence',0))fail('sj_ev_edo_consequence failed');
console.log('4. All 7 Senju story events & choices (Wood, Raijin, Byakugō, Cell Hunters x3, Clan Fate x2, Uchiha Diplomacy x2, Edo Consequence): OK');

// 5. Canon NPCs: Nawaki & Mito Uzumaki
const nawaki=D.chars.find(c=>c.id==='char_nawaki_senju');
const mito=D.chars.find(c=>c.id==='char_mito_uzumaki');
if(!nawaki||nawaki.clan!=='clan_senju'||nawaki.village!=='village_konoha')fail('Nawaki missing or invalid');
if(!mito||mito.clan!=='clan_uzumaki'||mito.village!=='village_konoha')fail('Mito Uzumaki missing or invalid');
if(!G.TL.char_nawaki_senju||!G.TL.char_mito_uzumaki)fail('TL entries missing for Nawaki or Mito');
for(const ch of [nawaki,mito]){
  for(const tid of ch.techs)if(!D.techs[tid])fail('Invalid tech on '+ch.id+': '+tid);
}
console.log('5. Canon NPCs Nawaki & Mito Uzumaki (schema, TL, 100% valid techs): OK');

// 6. Zero dangling references across Senju nodes & all chars
for(const n of senjuClan.nodes){
  for(const tid of (n.technique_ids||[]))if(!D.techs[tid])fail('Dangling tech on Senju node '+n.id+': '+tid);
}
for(const ch of D.chars){
  for(const tid of (ch.techs||[]))if(!D.techs[tid])fail('Dangling tech on char '+ch.id+': '+tid);
}
console.log('6. Zero dangling references across Senju nodes & all '+D.chars.length+' chars: OK');
console.log('SMOKE-SENJU OK');
