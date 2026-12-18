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
try{combatAPI.takeEyes=takeEyes;}catch(e){}
var EY={s:eyS,donorStage:eyDonorStage};
