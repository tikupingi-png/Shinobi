/* ---------- eyes.js (v0.5.74+): taken eyes, sockets, jars, eye hunters, evolution paths. Tiku approved all 14 eye ideas (Dec 18); built one version per idea.
   Prefix ey*, state S.ey. Taking eyes: combat2 takeEyes ← msys (EMS / blind) ← this module. ---------- */
function eyS(){if(!S)return {};if(!S.ey||typeof S.ey!=='object')S.ey={};var e=S.ey;e.jar=e.jar||[];return e;}
/* 1. taken eyes keep the donor's strength (a 3-tomoe owner gives 3 tomoe) */
var _eyKK=ksKill;ksKill=function(c,o){
  try{var en=(o&&o.en)||{},ch=o&&o.cid?CHAR[o.cid]:null;S._eyD={n:en.name||(ch&&ch.name)||'your foe',lv:en.lv||S.level,kgs:(en.kg||[]).concat(ch?(ch.kg||[]):[]),cid:(o&&o.cid)||null};}catch(e){}
  return _eyKK.apply(this,arguments);};
function eyDonorStage(kg,d){var K=D.kgs[kg];if(!K||!d)return 0;var lv=d.lv||1,st=lv>=60?4:lv>=40?3:lv>=25?2:lv>=12?1:0;
  if(kg==='kg_sharingan'){st=Math.min(3,st);if((d.kgs||[]).some(function(k){return /mangekyo/.test(k);}))st=3;}
  return Math.min(st,(K.stages||[]).length-1);}
function eyApplyDonor(kg,d){var k=S.kg[kg],K=D.kgs[kg];if(!k||!K||!d)return 0;var st=eyDonorStage(kg,d);if(st<=k.stage)return 0;
  k.stage=st;k.mastery=Math.max(k.mastery,(K.stages[st]&&K.stages[st].th)||0);
  var m=S.mast&&S.mast['eye:'+kg];if(m&&typeof mtCap==='function')m.lv=Math.max(m.lv,Math.min(mtCap(),1+st));
  log('👁️ '+d.n+'’s '+K.name+' was already strong: it starts at '+K.stages[st].name+'.','kg');return st;}
var _eyTE=takeEyes;takeEyes=function(kg,from){var d=S&&S._eyD,had=S&&hasKG(kg);if(S)S._eyD=null;var r=_eyTE.apply(this,arguments);
  try{if(r&&!had&&hasKG(kg))eyApplyDonor(kg,d);}catch(e){}return r;};
/* 2. Kakashi-style: take a Mangekyō without having one and you get their Mangekyō (their canon power if they had one).
   A non-Uchiha body cannot switch it off: it keeps straining (+12 strain a year) and drains 10% chakra at the start of each fight. */
var _eyTE2=takeEyes;takeEyes=function(kg,from){
  var d=S&&S._eyD;
  if(d&&/sharingan/.test(kg||'')&&(d.kgs||[]).some(function(k){return /mangekyo/.test(k);})&&!hasKG('kg_mangekyo_sharingan')){
    if(S)S._eyD=null;if(S)S._msKill=null;
    if(!hasKG('kg_sharingan')){S.kg.kg_sharingan={stage:0,mastery:5};S.eyeTaken=S.eyeTaken||{};S.eyeTaken.kg_sharingan=1;try{mtEnsure();S.mast['eye:kg_sharingan']=S.mast['eye:kg_sharingan']||{lv:1,xp:0};}catch(e){}EYE_CACHE={};}
    var k=S.kg.kg_sharingan;k.stage=3;k.mastery=Math.max(k.mastery,75);S.blind=false;
    var pw=(MKU_OWNERS[d.cid]||[]).filter(function(i){return MKU_POOL.indexOf(i)>=0;})[0];window.SL_FORCE_MKU=pw||null;
    try{awaken('kg_mangekyo_sharingan','You took '+d.n+'’s Mangekyō Sharingan and had it transplanted.');}finally{window.SL_FORCE_MKU=null;}
    if(S.mk){S.mk.borrowed={n:d.n,own:S.clan==='clan_uchiha'};
      if(!S.mk.borrowed.own)queueModal({title:'👁️ A Mangekyō that is not yours',text:'Your body was not born for '+d.n+'’s eyes. You cannot switch the Mangekyō off: it strains you every year (+12 eye strain) and drains 10% of your chakra at the start of every fight. An Eternal Mangekyō ends the strain.',choices:[{text:'Continue'}]});}
    S.happiness=clamp(S.happiness-6,0,100);S.trauma=(S.trauma||0)+4;if(typeof tlAdd==='function')tlAdd('👁️ Took '+d.n+'’s Mangekyō.','kg');
    return true;}
  return _eyTE2.apply(this,arguments);};
function eyBorrowed(){return !!(S&&S.mk&&S.mk.borrowed&&!S.mk.borrowed.own&&!hasKG('kg_eternal_mangekyo_sharingan'));}
var _eyAge=ageUp;ageUp=function(){var a=S&&S.age,r=_eyAge.apply(this,arguments);try{if(S&&S.alive&&S.age!==a)eyYear();}catch(e){}return r;};
function eyYear(){if(eyBorrowed()){S.strain=Math.min(100,(S.strain||0)+12);if(S.strain>=90&&!S.blind)log('👁️ '+S.mk.borrowed.n+'’s Mangekyō burns in your skull. Eye strain '+S.strain+'/100.','bad');}}
var _eyPF=playerFighter;playerFighter=function(){var f=_eyPF.apply(this,arguments);try{if(f&&eyBorrowed()&&!f.eyDrain){f.eyDrain=1;f.ch=Math.max(0,f.ch-Math.round(f.maxch*0.1));}}catch(e){}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(e){}
try{combatAPI.takeEyes=takeEyes;}catch(e){}
var EY={s:eyS,donorStage:eyDonorStage};
