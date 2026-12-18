/* ---------- v0.5.39 new Mangekyō system (msys.js, last module) — Tiku: "make a new MS system, use the ones already in the game, if something awakens tell me how".
   Your Mangekyō = your god-pair pattern (its 2 eye abilities, kept as Tiku chose) + ONE canon power (Tsukuyomi, Amaterasu, Kamui or Kotoamatsukami, mkuniq.js).
   - Amaterasu holders also shape the flames (Enton: Kagutsuchi) from Adept eye mastery (25).
   - Kotoamatsukami ends a fight once (it is your one fight-ender) and then recharges for 10 years (mkboost.js).
   - Susanoo grows by itself with eye mastery: Ribcage at awakening, Skeletal at 25, Armoured at 50, Perfect with the Eternal Mangekyō.
   - One strain rule: every eye use adds strain, strain fades each year, and above 70 strain each eye use risks blindness ((strain-70)/200).
   - Eternal Mangekyō: a relative's eyes (as before) or the eyes of a Mangekyō user you killed; 50% transplant success; you inherit one of their canon powers.
   - Every awakening says how it happened: the trauma that caused it is remembered (S.mkWhy) from the log line that raised trauma. ---------- */
var MS_EMS='kg_eternal_mangekyo_sharingan';
var MS_SUS=[['st_uchiha_susanoo_ribcage',0,'Ribcage'],['st_uchiha_susanoo_skeletal',25,'Skeletal'],['st_uchiha_susanoo_armoured',50,'Armoured'],['st_uchiha_susanoo_perfect',50,'Perfect',1]];
function msWhyText(){var w=S&&S.mkWhy;if(w&&w.t&&(w.age==null||S.age-w.age<=1))return String(w.t).replace(/<[^>]+>/g,'');return null;}
/* remember what raised trauma (deaths, killings, horrors), so an awakening can name it */
var _msLog=log;log=function(t){var r=_msLog.apply(this,arguments);
  try{if(S&&typeof t==='string'){var tr=+S.trauma||0;if(tr>(+S._trS||0)+0.5&&!/awaken|Mangeky/i.test(t))S.mkWhy={t:t.replace(/^[^A-Za-z<]+/,''),age:S.age};S._trS=tr;}}catch(e){}
  return r;};
function msEyeM(){if(!S||!S.mk)return 0;var m=(S.mk.m||[0,0]).slice();if(S.mk.u)m.push(S.mk.u.m||0);if(S.mk.inh)m.push(S.mk.inh.m||0);return Math.max.apply(null,m.concat([0]));}
function msSusSync(quiet){
  if(!S||!S.mk||!S.learned||!hasKG('kg_mangekyo_sharingan'))return [];var m=msEyeM(),ems=hasKG(MS_EMS),got=[];
  MS_SUS.forEach(function(x){if(S.learned[x[0]]||!findNode(x[0]))return;if(m>=x[1]&&(!x[3]||ems)){S.learned[x[0]]=1;got.push('Susanoo: '+x[2]);}});
  if(got.length&&!quiet){log('🩸 '+got.join(', ')+' unlocked (eye mastery '+m+(ems?', Eternal Mangekyō':'')+').','kg');if(typeof tlAdd==='function')tlAdd('🩸 '+got.join(', ')+' unlocked.','kg');}
  return got;}
function msSusLine(){var m=msEyeM(),ems=hasKG(MS_EMS);
  return '<div class="muted">🛡️ Susanoo: '+MS_SUS.map(function(x){var has=S.learned&&S.learned[x[0]];return (has?'✅ ':'🔒 ')+x[2]+(has?'':x[3]?' (Eternal Mangekyō'+(m<x[1]?' + mastery '+x[1]:'')+')':' (mastery '+x[1]+')');}).join(' · ')+'</div>';}
/* awakening: Ribcage Susanoo at once, and the pop-up already says how (game.js awaken) */
var _msAssign=assignMangekyo;assignMangekyo=function(){var r=_msAssign.apply(this,arguments);try{msSusSync(true);}catch(e){}return r;};
var _msAge=ageUp;ageUp=function(){var r=_msAge.apply(this,arguments);try{if(S&&S.alive)msSusSync(false);}catch(e){}return r;};
if(typeof trainKG==='function'){var _msTK=trainKG;trainKG=function(id){var r=_msTK.apply(this,arguments);try{if(id==='mk')msSusSync(false);}catch(e){}return r;};}
/* combat: Kagutsuchi / inherited power actions, and the one blindness roll per eye use */
function msUse(c,f,o,act){
  var id=act==='eye:k'?'enton':S.mk.u2,a=MKU_AB[id];if(!a)return;var stg=mkuStage(S.mk.u.m),cc=Math.max(1,Math.round(f.maxch*a.cp/100));
  f.ch-=cc;f.cds[act]=a.cd;if(!hasKG(MS_EMS))f.strain=Math.min(120,f.strain+a.vs);
  mkuFire(c,f,o,a,stg,false,true);S.mk.u.m=clamp((S.mk.u.m||0)+1,0,100);}
var _msDo=doAction;doAction=function(c,f,o,act){
  if(f&&f.isP&&S&&S.mk&&S.mk.u&&(act==='eye:k'||act==='eye:i'))msUse(c,f,o,act);
  else var r=_msDo.apply(this,arguments);
  try{if(f&&f.isP&&S&&typeof act==='string'&&act.indexOf('eye:')===0&&!hasKG(MS_EMS)&&!S.blind&&f.strain>70&&R()<(f.strain-70)/200){
    S.blind=true;c.log.push('🌑 Your eyes bleed and go dark. Eye strain '+Math.round(f.strain)+' was too much: the Mangekyō has blinded you.');
    log('🌑 You went blind in a fight: eye strain '+Math.round(f.strain)+' (over 70 every eye use risks your sight).','bad');}}catch(e){}
  return r;};
try{combatAPI.doAction=doAction;}catch(e){}
/* Eternal Mangekyō from the eyes of a Mangekyō user you killed */
if(typeof ksKill==='function'){var _msKK=ksKill;ksKill=function(c,o){
  try{var en=(o&&o.en)||{},kg=(en.kg||[]).slice(),ch=o&&o.cid?CHAR[o.cid]:null;if(ch)kg=kg.concat(ch.kg||[]);
    S._msKill=kg.some(function(k){return /mangekyo/.test(k);})?{n:en.name||(ch&&ch.name)||'your foe',cid:o&&o.cid||null}:null;}catch(e){}
  return _msKK.apply(this,arguments);};}
function msEmsTransplant(d){
  var why='you transplanted the Mangekyō eyes of '+d.n+', whom you killed';
  if(R()<0.5){
    S.kg[MS_EMS]={stage:0,mastery:0};S.strain=0;S.blind=false;
    var pw=(MKU_OWNERS[d.cid]||[]).filter(function(i){return i!=='susanoo'&&MKU_AB[i]&&!(S.mk.u&&S.mk.u.id===i);});
    if(pw.length)S.mk.u2=pw[0];
    var got=msSusSync(true);
    log('♾️ Eternal Mangekyō Sharingan: '+why+'.'+(S.mk.u2?' You inherit '+MKU_AB[S.mk.u2].n+'.':''),'kg');
    if(typeof tlAdd==='function')tlAdd('♾️ Eternal Mangekyō from '+d.n+'’s eyes.','kg');
    queueModal({mk:S.mk.pair,ems:true,title:'♾️ Eternal Mangekyō Sharingan',text:'How it happened (age '+S.age+'): '+why+'. The transplant took (50% chance).\n\nYour own pattern and powers stay. '+(S.mk.u2?'You inherit '+MKU_AB[S.mk.u2].n+' from their eyes. ':'')+'Eye strain and blindness are gone for good'+(got.length?', and '+got.join(', ')+' is unlocked':'; Perfect Susanoo unlocks at eye mastery 50')+'.',choices:[{text:'Continue'}]});
  }else{S.health=clamp(S.health-15,0,100);log('The transplant of '+d.n+'’s eyes failed. Your body rejected them.','bad');
    queueModal({title:'👁️ Transplant failed',text:'You tried to take '+d.n+'’s Mangekyō for an Eternal Mangekyō. Your body rejected the eyes (50% chance). Health −15.',choices:[{text:'Continue'}]});}
  return true;}
if(typeof takeEyes==='function'){var _msTE=takeEyes;takeEyes=function(kg,from){
  var d=S&&S._msKill;if(S)S._msKill=null;
  if(d&&S.mk&&hasKG('kg_mangekyo_sharingan')&&!hasKG(MS_EMS)&&/sharingan/.test(kg||''))return msEmsTransplant(d);
  return _msTE.apply(this,arguments);};}
var _msLoad=MKU.ensure;MKU.ensure=function(s){var r=_msLoad.apply(this,arguments);var keep=S;S=s;try{msSusSync(true);}catch(e){}finally{S=keep;}return r;};
/* v0.5.73 eye-taking fixes (Tiku: "stealing eyes, the skill tree was a bit bugged") */
// 1. a non-Uchiha with a taken Sharingan who awakens a Mangekyō sees the Mangekyō tree too (pattern jutsu, canon power, Susanoo, Eternal Mangekyō)
var _msETN=eyeTreeNodes,MS_TK={};eyeTreeNodes=function(){var out=_msETN.apply(this,arguments);
  try{if(S&&S.eyeTaken&&S.eyeTaken.kg_sharingan&&S.mk&&S.clan!=='clan_uchiha'&&CLAN.clan_uchiha){var u=CLAN.clan_uchiha,key=S.mk.pair+'|'+(S.mk.u&&S.mk.u.id);
    if(!MS_TK[key])MS_TK[key]=u.nodes.filter(function(n){var b=n.branch||'';return b==='susanoo'||b==='ems'||b.indexOf('mangekyo_')===0;});
    MS_TK[key].forEach(function(n){var b=n.branch;if(!OPEN_BR[b])OPEN_BR[b]='👁️ '+(u.branches[b]||b);});
    var have={};out.forEach(function(n){have[n.id]=1;});out=out.concat(MS_TK[key].filter(function(n){return !have[n.id];}));}}catch(e){}
  return out;};
// 2. a transplant gives a blind shinobi their sight back (instead of selling the eyes)
var _msTE2=takeEyes;takeEyes=function(kg,from){
  if(S&&S.blind&&kg){var nm=(D.kgs[kg]||{}).name||kg;if(hasKG(kg)){S.blind=false;S.strain=0;
      log('👁️ You had '+from+'’s '+nm+' transplanted in place of your ruined eyes. You can see again.','kg');if(typeof tlAdd==='function')tlAdd('👁️ Sight restored with '+from+'’s eyes.','kg');
      queueModal({title:'👁️ Sight restored',text:'How it happened: you took '+from+'’s '+nm+' and had them transplanted in place of your blind eyes. Your sight is back and eye strain starts again from 0.',choices:[{text:'Continue'}]});return true;}
    var r=_msTE2.apply(this,arguments);if(r){S.blind=false;S.strain=0;log('👁️ The new eyes also gave you your sight back.','kg');}return r;}
  return _msTE2.apply(this,arguments);};
try{combatAPI.takeEyes=takeEyes;}catch(e){}
// 3. old saves that learned a duplicate jutsu (trees.js TR_DUP) keep the original instead
function msDupFix(s){if(!s||!s.learned||typeof TR_DUP==='undefined')return;Object.keys(TR_DUP).forEach(function(id){if(s.learned[id]){delete s.learned[id];s.learned[TR_DUP[id]]=1;}});}
var _msLoad2=MKU.ensure;MKU.ensure=function(s){msDupFix(s);return _msLoad2.apply(this,arguments);};
var MSYS={log:function(t,c){log(t,c);},why:msWhyText,sus:msSusSync,eyeM:msEyeM,ems:msEmsTransplant,use:msUse};
