/* ---------- v0.3.0 combat: HP by rank (Kage ~8000, Genin ~1000), outmatched fights (flee / hold off only), fight-ending seals,
   jutsu sanity fixes, and taking the eyes of the people you kill (with that eye's skill tree). ---------- */
var CB_HP_RANK={child:300,student:450,genin:1000,chunin:1500,spjonin:2100,jonin:3000,anbu:3000,kage:8000};
var CB_HP_TIER={D:900,C:1400,B:2200,A:3600,S:5600};
var CB_KAGE_HP=8000, CB_OUTMATCH=3, CB_HOLD=3;
// A life has a stable constitution. Training and injuries modify it without rerolling on each fight.
function cbAgeFactor(age){
  var y=clamp(Number.isFinite(age)?age:30,0,110);
  if(y<12)return .62+.02*y;
  if(y<20)return .86+.0175*(y-12);
  return 1-Math.min(.22,Math.max(0,y-45)*.005);
}
function cbClanFactor(cl,blood){
  function bonus(id){
    if(id==='clan_uzumaki')return .30;
    if(id==='clan_senju')return .25;
    var mods=(CLAN[id]||{}).mods||{};
    return clamp((mods.stamina||0)-3,0,7)*.02;
  }
  var best=bonus(cl);
  Object.keys(blood||{}).forEach(function(id){best=Math.max(best,bonus(id)*clamp(+blood[id]||0,0,100)/100);});
  return 1+best;
}
function cbVitality(){
  var base=CB_HP_RANK[S.rank]||1000,age=cbAgeFactor(S.age),clan=cbClanFactor(S.clan,S.blood);
  var stamina=clamp(.85+(S.stats.stamina??40)/333,.85,1.15),level=clamp(.85+(S.level||1)/300,.85,1.18);
  var body=base*stamina*level*age;
  if(S.rank==='kage')body=Math.max(6200,body);
  var training=1,armor=S.inv&&S.inv.gear&&S.inv.gear.armor;
  Object.keys(S.learned||{}).forEach(function(id){
    var n=findNode(id);if(!n||n.msAb)return;
    (n.effects||[]).forEach(function(e){var m=/\+(\d+)% max HP/i.exec(e.text||'');if(m)training+=+m[1]/100;});
  });
  var boost=training*(1+(kgBonus(Object.keys(S.kg||{}),{}).hp||0))*(1+(armor?armor.v/100:0));
  var max=Math.round(body*clan*boost);
  return {max:max,hp:Math.round(max*(.3+.7*clamp(S.health,0,100)/100)),age:age,clan:clan,boost:boost,base:base,attack:base*stamina*level};
}
function cbPlayerHP(){return cbVitality().max;}
function cbVitalityCard(){
  var v=cbVitality(),pct=x=>Math.round(x*100-100);
  return '<details class="card"><summary>❤️ Combat HP · <b>'+fmt(v.hp)+' / '+fmt(v.max)+'</b></summary><div class="muted">Rank base '+fmt(v.base)+' · Age '+S.age+' ('+pct(v.age)+'%) · Clan +'+pct(v.clan)+'% · Skills, bloodlines and armor +'+pct(v.boost)+'%<br>Stamina and level raise maximum HP. Injuries lower your starting HP.</div></details>';
}
function cbOrdinaryHP(en,e,tier,variation){
  var age=en.age??en.years,cl=en.wsClan||en.clan;
  var base=({D:520,C:1100,B:1900,A:2950,S:3650})[tier]||1100;
  var cap=({D:850,C:1650,B:2750,A:3700,S:4300})[tier]||3700;
  return Math.min(cap,base*variation*cbClanFactor(cl,en.blood)*cbAgeFactor(age)*clamp(.85+e.st.stamina/360,.85,1.1));
}

function cbIsKage(en){if(!en)return false;var cid=en.cid||en.id;if(!cid||!CHAR[cid])return false;if(en.boss||en.kage)return true;
  for(var v in VILLAGES){try{var k=kageOf(v,curYear());if(k&&k.c&&k.c.id===cid)return true;}catch(e){}}return false;}
function cbEnemyHP(en,e){ // only named / canon / boss enemies keep their own rank power; generic foes use tier and fighting style
  var named=!!CHAR[en.cid||en.id];
  if(!named)return null;var base=cbIsKage(en)?CB_KAGE_HP:(CB_HP_TIER[en.tier]||CB_HP_TIER.C),f=1;
  if(en.cid&&window.CA){try{f=CA.fine?CA.fine(en.cid,curYear()):CA.power(en.cid,curYear());}catch(x){f=1;}f=clamp(+f||1,0.25,1);}
  if(en.boss)base*=0.45; // war boss fights come in three phases: each phase is part of the Kage's strength
  var person=CHAR[en.cid||en.id],age=charAgeIn(person,curYear());
  // Canon age tables already account for youth. Apply only the stronger age adjustment.
  return base*Math.min(f,cbAgeFactor(age))*cbClanFactor(person.clan)*clamp(0.85+(e.st.stamina||50)/333,0.85,1.15);}
/* v0.3.3: generic foes are no longer mirror images of you. Their HP depends on the encounter rank
   and on what kind of fighter they are (brutes soak hits, specialists are fragile but hit hard). */
var CB_RANK_TIER={child:'D',student:'D',genin:'C',chunin:'B',spjonin:'B',jonin:'A',anbu:'A',kage:'S'};
var CB_KINDS=[['brute',0.22,1.55,0.72,'🪨 Brute: huge stamina, slow hits'],['veteran',0.2,1.22,0.95,'🎖️ Veteran: tough and steady'],['regular',0.3,1,1,''],['specialist',0.18,0.72,1.12,'🎯 Specialist: fragile but dangerous'],['rookie',0.1,0.6,0.8,'🐣 Rookie: green and frail']];
function cbGenericVar(spec,en,e){if(spec&&(spec.spar||spec.lesson||en.beast))return {hp:1,dmg:1,tag:''};
  var x=R(),k=CB_KINDS[2];for(var i=0;i<CB_KINDS.length;i++){x-=CB_KINDS[i][1];if(x<=0){k=CB_KINDS[i];break;}}
  var j=0.85+R()*0.3;return {hp:clamp(k[2]*j,0.55,1.3),dmg:k[3],tag:k[4]?(en.name||'Enemy')+' — '+k[4]:''};}
var _cbNC=newCombat; newCombat=function(spec){
  var c=_cbNC(spec),p=c.p,e=c.e,en=spec.enemy||{};
  try{var hp=p.maxhp,s=p.rankDamageScale||1;
    p.start=p.hp;p.dmgK=s;
    var he=cbEnemyHP(en,e),r=1;
    // Use the opponent's own baseline for ordinary fights, including event overrides.
    var tier=en.tier||spec.rank||rankOfLevel(e.lv);
    if(!en.beast&&!cbIsKage(en)&&(!he||(!spec.spar&&!spec.lesson))){
      var gv=he?{hp:1,dmg:1}:cbGenericVar(spec,en,e);
      var target=he||cbOrdinaryHP(en,e,tier,gv.hp);
      if(!he&&(spec.spar||spec.lesson))target=Math.min(target,hp);
      var scale=target/Math.max(1,e.maxhp,hpFor(TIER_LV[tier]||1,TIER_STAT[tier]||40)*0.55);
      e.hp=e.maxhp=e.start=Math.round(target);
      e.shield=Math.round(e.shield*scale);
      e.dmgK=scale*gv.dmg*(he?(window.CB_NAMED_K||0.6):0.85);
      if(!he)e.dmgK=Math.min(e.dmgK,({D:6,C:2.8,B:1.55,A:1.1,S:1.05})[tier]||1.1);
      if(gv.tag)c.log.push(gv.tag+' · '+fmt(e.maxhp)+' HP');
      r=e.maxhp/hp;
    }else if(he){r=he/hp;e.maxhp=Math.round(he);e.hp=e.maxhp;e.start=e.hp;e.shield=Math.round(e.shield*s*r);e.dmgK=s*Math.sqrt(Math.max(r,0.3))*clamp(basePow(p.lv)/basePow(e.lv),0.25,4)*(window.CB_NAMED_K||0.6);} // named foes hit by rank class, not by level
    else{var gv=cbGenericVar(spec,en,e);e.maxhp=Math.round(e.maxhp*s*gv.hp);e.hp=e.maxhp;e.start=e.hp;e.shield=Math.round(e.shield*s*gv.hp);e.dmgK=s*gv.dmg;r=e.maxhp/hp;
      if(gv.tag&&c.log)c.log.push(gv.tag+' · '+fmt(e.maxhp)+' HP');}
    c.ratio=r;c.outmatched=!!he&&r>=CB_OUTMATCH&&!spec.spar;c.hold=0;
    if(c.outmatched)c.log.push('⚠️ '+e.name+' is far beyond you ('+fmt(e.maxhp)+' HP vs your '+fmt(p.maxhp)+'). You can only flee or hold them off.');
    else if(he&&r>=1.8&&!spec.spar)c.log.push('⚠️ '+e.name+' outclasses you. Holding them off is an option.');
  }catch(x){}
  return c;};
// damage and shields follow each fighter's scale
var _cbDD=dealDamage; dealDamage=function(c,att,def,power,scale,noDodge){var g=def.guard;if(def.holdG)def.guard=0.88;var r=_cbDD(c,att,def,power*(att.dmgK||1),scale,noDodge);if(def.holdG)def.guard=g;return r;};
/* fight-ending jutsu: a sealing hit ends the fight unless the target is extremely powerful.
   Against you it only takes hold once you're badly hurt (FE_HURT), you can see it coming (itText in hardfoe.js), and a guard helps. */
var FE_HURT=.45,FE_GUARD=.35;
var FIGHT_END={tq_uzumaki_four_symbols_seal:0.85,tq_uzumaki_eight_trigrams_seal:0.9,tq_uzumaki_reaper_death_seal:0.97,tq_sarutobi_reaper_pact:0.95,tq_shimura_cursed_seal_of_sealing:0.8,tq_uzumaki_uzumaki_sealing_method:0.7};
var FIGHT_END_COST={tq_uzumaki_reaper_death_seal:1,tq_sarutobi_reaper_pact:1};
var _cbDo=doAction; doAction=function(c,f,o,act){
  var tid=typeof act==='string'&&act.indexOf('t:')===0?act.slice(2):null,fe=tid&&FIGHT_END[tid],ch0=f.ch,cd0=f.cds[act]||0,sh0=f.shield;
  var r=_cbDo.apply(this,arguments);
  if(f.shield>sh0&&f.dmgK&&f.dmgK!==1)f.shield=Math.round(sh0+(f.shield-sh0)*f.dmgK);
  if(fe&&(f.ch<ch0||(f.cds[act]||0)>cd0)&&o.hp>0){
    var nm=(D.techs[tid]||{}).n||'the seal',huge=o.maxhp>=f.maxhp*2.2||(o===c.e&&cbIsKage(c.spec.enemy)&&c.ratio>=1.5);
    if(o.isP&&o.hp>o.maxhp*FE_HURT){c.log.push('🔒 '+nm+' slides off you. You’ve still got too much fight in you.');}
    else if(huge){var d=Math.round(o.maxhp*0.22);o.hp=Math.max(1,o.hp-d);c.log.push('🔒 '+(o.isP?'You are':o.name+' is')+' far too powerful to seal — '+nm+' only tears away '+d+' HP.');}
    else if(f.feTried&&!f.isP)c.log.push('🔒 '+nm+' fails to take hold a second time.');
    else if((f.feTried=1)&&R()<fe*clamp(Math.pow(f.maxhp/Math.max(1,o.maxhp),1.5),0.15,1)*(o.isP?0.55*(o.guard>0?FE_GUARD:1):1)){o.hp=0;c.sealed=o.isP?'p':'e';c.log.push('🔒 '+nm+'! '+(o.isP?'You are':o.name+' is')+' sealed away. The fight is over.');}
    else c.log.push('🔒 '+(o.isP?'You break':o.name+' breaks')+' free of '+nm+' at the last moment.');
    if(FIGHT_END_COST[tid]&&f.hp>0){f.hp=Math.max(1,Math.round(f.hp*0.15));c.log.push('💀 The Reaper takes its price: '+(f.isP?'your':f.name+'\'s')+' life force drains away.');}
  }
  return r;};
// outmatched: offensive moves are useless; Hold off = guard + survive CB_HOLD turns
var _cbStep=step; step=function(c,act){
  if(act==='hold'&&!c.over){c.hold=(c.hold||0)+1;c.p.holdG=1;var r=_cbStep(c,'guard');c.p.holdG=0;if(!c.over){if(c.hold>=CB_HOLD){c.log.push('🛡️ You held '+c.e.name+' off for '+c.hold+' turns and slip away.');return finish(c,'hold');}}return r;}
  if(c.outmatched&&!c.over&&typeof act==='string'&&(act==='basic'||act.indexOf('eye')===0||act.indexOf('mku:')===0||(act.indexOf('t:')===0&&cbOff(c,act)))){act='guard';c.log.push('⚠️ Your attack cannot reach someone this strong — you brace instead.');}
  return _cbStep(c,act);};
function cbOff(c,id){var m=c.p.moves.filter(function(x){return x.id===id;})[0];return !m||m.cat==='off'||m.cat==='deb'&&!FIGHT_END[m.tid];}
var _cbFin=finish; finish=function(c,res){
  if(res!=='hold')return _cbFin(c,res);
  var r=_cbFin(c,'draw');c.res='hold';S.rep+=c.outmatched?2:1;c.summary='You held them off and got away. '+(c.outmatched?'Surviving someone that strong earns respect (+2 reputation).':'+1 reputation.');
  var L=S.log[S.log.length-1];if(L&&/stalemate/.test(L.t))L.t=L.t.replace('The fight ends in a stalemate.','You held them off.');
  if(S.battles&&S.battles.length)S.battles[S.battles.length-1].res='hold';return r;};
var _cbAI=aiPick; aiPick=function(c,f,o,allowFlee){if(f.isP&&c.outmatched){var hpf=f.hp/f.maxhp;return hpf<0.3&&allowFlee?'flee':'hold';}var a=_cbAI.apply(this,arguments);if(!f.isP&&typeof a==='string'&&FIGHT_END_COST[a.slice(2)]&&f.hp/f.maxhp>0.4)a='basic';return a;};
var _cbLegal=legal; legal=function(c,f){var L=_cbLegal(c,f);if(f.isP&&c.outmatched)L=L.filter(function(x){return !(x.id==='basic'||x.cat==='off'||x.cat==='eye'||(x.cat==='deb'&&!(x.move&&FIGHT_END[x.move.tid])));});if(f.isP)L.push({id:'hold',label:'Hold them off',cost:0,cat:'def'});return L;};
var _cbCat=catItems; catItems=function(c){var g=_cbCat(c);if(c.outmatched)Object.keys(g).forEach(function(k){g[k].forEach(function(it){if(!it.ok&&(k==='off'||k==='eye'||k==='deb'))it.why='too strong for you';});});
  g.def=g.def.filter(function(it){return it.x.id!=='hold';});return g;};
var _cbShow=showCombat; showCombat=function(c){_cbShow(c);if(HEADLESS||!$('mbox').querySelector)return;if(c.over){if(c.res==='hold'){var bb=$('mbox').querySelector('.card b');if(bb)bb.textContent='🛡️ Held off';}return;}var gr=$('mbox').querySelector('.cb-grid');
  if(gr&&!gr.querySelector('[data-cb="hold"]')){gr.insertAdjacentHTML('afterbegin','<button class="btn cbtn'+(c.outmatched?' pri':'')+'" data-cb="hold">🛡️ Hold off '+(c.hold?'('+c.hold+'/'+CB_HOLD+')':'')+'</button>');
    gr.querySelector('[data-cb="hold"]').onclick=function(){step(c,'hold');showCombat(c);};}
  if(c.outmatched){var bars=$('mbox').querySelector('.cb-bars');if(bars&&!$('mbox').querySelector('.cb-om'))bars.insertAdjacentHTML('afterend','<div class="cb-warn cb-om">⚠️ Outmatched: '+esc(c.e.name)+' is far too strong. Flee, or hold them off for '+CB_HOLD+' turns.</div>');}};
var _cbDesc=catDesc; catDesc=function(m){var d=_cbDesc(m);return FIGHT_END[m.tid]?'ENDS THE FIGHT · '+d:d;};
/* kill option only when you are strong enough */
function cbCanKill(x){if(!x)return false;var en={cid:x.id,tier:x.tier||'C',canon:1},he=cbEnemyHP(en,{st:{stamina:60}})||2000;return he/cbPlayerHP()<2;}
if(window.KS&&KS.canDuel){var _cbCD=KS.canDuel;KS.canDuel=function(x){return _cbCD(x)&&cbCanKill(x);};}
/* jutsu sanity check: rank power bands; seals that end fights are debuffs, not shields */
(function(){var band={D:[9,20],C:[36,90],B:[88,300],A:[264,820],S:[704,2700]}; // floors lift under-powered jutsu; ceilings only catch extreme outliers
  Object.keys(D.techs).forEach(function(k){var t=D.techs[k],b=band[t.r];if(!b)return;(t.e||[]).forEach(function(e){if(e.k==='d'&&e.p>0){var p=clamp(e.p,b[0],b[1]);if(p!==e.p){e.p=p;if(t.p)t.p=p;}}});});
  var et=D.techs.tq_uzumaki_eight_trigrams_seal;if(et){et.g='deb';et.e=(et.e||[]).filter(function(e){return e.k!=='s';});}
  Object.keys(FIGHT_END).forEach(function(k){var t=D.techs[k];if(t&&t.d&&t.d.indexOf('Ends the fight')<0)t.d='Ends the fight if it lands, unless the target is extremely powerful. '+t.d;});})();
/* ----- take the eyes of those you kill ----- */
var EYE_KG=['kg_sharingan','kg_byakugan','kg_rinnegan','kg_tenseigan','kg_ketsuryugan','kg_rinne_sharingan'];
var EYE_FROM={kg_mangekyo_sharingan:'kg_sharingan',kg_eternal_mangekyo_sharingan:'kg_sharingan'};
function eyesOf(kgs){var out=[];(kgs||[]).forEach(function(k){k=EYE_FROM[k]||k;if(EYE_KG.indexOf(k)>=0&&out.indexOf(k)<0)out.push(k);});return out;}
function eyeOf(kgs){var out=null;(kgs||[]).forEach(function(k){k=EYE_FROM[k]||k;if(!out&&EYE_KG.indexOf(k)>=0)out=k;});return out;}
function eyeNodes(kg){ // the eye's skill tree: every node (and its branch-mates) that needs this eye, outside Mangekyō branches
  var out=[],seen={};D.clans.forEach(function(c){var brs={};(c.nodes||[]).forEach(function(n){var r=n.requirements||{},k=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);if(k.indexOf(kg)>=0&&(n.branch||'').indexOf('mangekyo')<0)brs[n.branch||'other']=1;});
    (c.nodes||[]).forEach(function(n){if(!brs[n.branch||'other']||seen[n.id]||n.type==='passive'&&!(n.requirements||{}).kekkei_genkai)return;seen[n.id]=1;var cp={};for(var x in n)cp[x]=n[x];cp.branch='eye_'+kg.slice(3);cp.eyeKG=kg;out.push(cp);});});
  return out;}
var EYE_CACHE={};
function eyeTreeNodes(){var out=[];Object.keys((S&&S.eyeTaken)||{}).forEach(function(kg){if(CLAN[S.clan].kg.indexOf(kg)>=0)return;var ns=EYE_CACHE[kg]||(EYE_CACHE[kg]=eyeNodes(kg));OPEN_BR['eye_'+kg.slice(3)]='👁️ '+((D.kgs[kg]||{}).name||kg)+' (taken)';out=out.concat(ns);});return out;}
var _cbCN=clanNodes; clanNodes=function(cid){var r=_cbCN(cid);if(S&&cid===S.clan&&S.eyeTaken){var own={};r.forEach(function(n){own[n.id]=1;});r=r.concat(eyeTreeNodes().filter(function(n){return !own[n.id];}));}return r;};
var _cbFN=findNode; findNode=function(id){var n=_cbFN(id);if(n||!S||!S.eyeTaken)return n;var e=eyeTreeNodes();for(var i=0;i<e.length;i++)if(e[i].id===id)return e[i];return null;};
function takeEyes(kg,from){
  if(!kg||!S)return false;S.eyeTaken=S.eyeTaken||{};var nm=(D.kgs[kg]||{}).name||kg;
  if(hasKG(kg)){S.ryo+=5000;log('👁️ You took '+from+'’s '+nm+' — you already have those eyes, so you seal them away (sold to a collector for 5,000 ryō).','kg');return true;}
  S.kg[kg]={stage:0,mastery:5};firstTomoe(S);S.eyeTaken[kg]=1;mtEnsure();S.mast['eye:'+kg]={lv:1,xp:0};
  S.happiness=clamp(S.happiness-6,0,100);S.trauma=(S.trauma||0)+4;EYE_CACHE={};
  log('👁️ You took '+from+'’s '+nm+' and had them transplanted. A new skill tree opened in the Skills tab (👁️ '+nm+' track starts at mastery 1).','kg');
  if(typeof tlAdd==='function')tlAdd('👁️ Took '+from+'’s '+nm+'.','kg');
  return true;}
if(typeof ksKill==='function'){var _cbKK=ksKill;ksKill=function(c,o){var r=_cbKK.apply(this,arguments);try{if(c&&c._eyHarvestOffered)return r;var en=(o&&o.en)||{},kgs=(en.kg||[]).slice();
  if(o&&o.cid){var ch=CHAR[o.cid];if(ch)kgs=kgs.concat(ch.kg||[]);}var L=eyesOf(kgs),nmK=function(k){return (D.kgs[k]||{}).name||k;},d0=S._eyD,tk=function(k){if(d0)S._eyD={n:d0.n,lv:d0.lv,kgs:d0.kgs,cid:d0.cid};takeEyes(k,en.name);}; // v0.5.87: one choice per eye (the Rinne Sharingan is a third eye on the brow)
  if(L.length&&S.alive){var chs=L.map(function(k){return {text:'👁️ Take their '+nmK(k),fn:function(){tk(k);}};});
    if(L.length>1)chs.push({text:'👁️ Take them all',fn:function(){L.forEach(tk);}});
    chs.push({text:'Leave them'});
    queueModal({title:'👁️ Their eyes',text:en.name+' carried the '+L.map(nmK).join(' and the ')+'. You could take '+(L.length>1?'them':'the eyes')+' before anyone arrives.',choices:chs});}}catch(x){}return r;};}
combatAPI.newCombat=newCombat;combatAPI.finish=finish;combatAPI.step=step;combatAPI.legal=legal;combatAPI.aiPick=aiPick;combatAPI.fightSpec=function(s){return newCombat(s);};combatAPI.takeEyes=takeEyes;combatAPI.eyeOf=eyeOf;combatAPI.eyesOf=eyesOf;combatAPI.canKill=cbCanKill;
