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
    var pw=(typeof MKU_OWNER_SET!=='undefined'&&MKU_OWNER_SET[d.cid])||(MKU_OWNERS[d.cid]||[])[0]||null;window.SL_FORCE_MKU=pw;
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
/* 3. every transplant can be rejected (the Eternal Mangekyō keeps its own 50%). Risk: 25% base, 5% for an eye your clan carries,
   −10% Senju / Uzumaki body, −10% if you know medical ninjutsu, −10% in a hospital (3,000 ryō). Rejected eyes are lost (health −15). */
var EY_HOSP=3000;
function eyMedic(){return Object.keys(S.learned||{}).some(function(id){var n=findNode(id),t=n&&(n.technique_ids||[])[0];return t&&D.techs[t]&&D.techs[t].t==='medical';});}
function eyRisk(kg,hosp){var r=0.25;if((CLAN[S.clan].kg||[]).indexOf(kg)>=0)r=0.05;if(S.clan==='clan_senju'||S.clan==='clan_uzumaki')r-=0.10;if(eyMedic())r-=0.10;if(hosp)r-=0.10;if(S.ey&&S.ey.cells)r-=0.05;return clamp(r,0.03,0.5);}
function eyTransplant(kg,from,d,hosp,ms){ // ms = msys's EMS context, restored for the inner chain
  if(hosp){if(S.ryo<EY_HOSP){toast('Need '+fmt(EY_HOSP)+' ryō');return false;}S.ryo-=EY_HOSP;}
  var risk=window.EY_DIRECT?0:eyRisk(kg,hosp),nm=(D.kgs[kg]||{}).name||kg;
  if(R()<risk){S.health=clamp(S.health-15,0,100);log('👁️ Your body rejected '+from+'’s '+nm+' ('+Math.round(risk*100)+'% risk). The eyes are lost. Health −15.','bad');
    queueModal({title:'👁️ Transplant rejected',text:'How it happened: you had '+from+'’s '+nm+' transplanted'+(hosp?' in a hospital':'')+', and your body rejected them ('+Math.round(risk*100)+'% risk). The eyes are lost. Health −15.',choices:[{text:'Continue'}]});return false;}
  if(d&&d.ent){eyRestore(kg,d);S.blind=false;eySockPlace(kg,from);return true;}
  var had=hasKG(kg),emptySock=EY_SOCK.indexOf(kg)>=0&&(!eySock().L||!eySock().R);if(had&&emptySock&&!S.blind){eySockPlace(kg,from);log('👁️ You had '+from+'’s '+nm+' transplanted into your empty socket.','kg');return true;}
  S._eyD=d;S._msKill=ms;var r=_eyTE3(kg,from);if(r&&(!had||emptySock)&&hasKG(kg))eySockPlace(kg,from);return r;}
function eyTakeMenu(kg,from,d,ms,jarObj){if(window.EY_DIRECT)return eyTransplant(kg,from,d,false,ms);var nm=(D.kgs[kg]||{}).name||kg,ch=[];
  function popJar(){if(!jarObj)return;var e=eyS(),ix=e.jar.indexOf(jarObj);if(ix>=0)e.jar.splice(ix,1);}
  ch.push({text:'🩺 Transplant now ('+Math.round(eyRisk(kg,false)*100)+'% rejection risk)',fn:function(){popJar();eyTransplant(kg,from,d,false,ms);}});
  if(S.ryo>=EY_HOSP)ch.push({text:'🏥 Hospital transplant, '+fmt(EY_HOSP)+' ryō ('+Math.round(eyRisk(kg,true)*100)+'% risk)',fn:function(){if(S.ryo<EY_HOSP){toast('Need '+fmt(EY_HOSP)+' ryō');return;}popJar();eyTransplant(kg,from,d,true,ms);}});
  if(jarObj){ch.push({text:'🫙 Put back in the jar',fn:function(){}});}else{ch.push({text:'🫙 Keep them in a jar',fn:function(){eyJarAdd(kg,from,d);}});
  ch.push({text:'Leave them',fn:function(){log('You left '+from+'’s eyes where they lay.','info');}});}
  queueModal({title:'👁️ '+from+'’s '+nm,text:'A transplant can fail: your body may reject the eyes. Medical ninjutsu, a hospital, or a Senju or Uzumaki body lower the risk.',choices:ch});}
var _eyTE3=takeEyes;takeEyes=function(kg,from){
  var d=S&&S._eyD,ms=S&&S._msKill;
  var emsCase=ms&&S.mk&&hasKG('kg_mangekyo_sharingan')&&!hasKG('kg_eternal_mangekyo_sharingan')&&/sharingan/.test(kg||'');
  var emptySock=EY_SOCK.indexOf(kg)>=0&&(!eySock().L||!eySock().R);
  var sell=hasKG(kg)&&!S.blind&&!emptySock&&!(d&&(d.kgs||[]).some(function(k){return /mangekyo/.test(k);})&&!hasKG('kg_mangekyo_sharingan'));
  if(window.EY_DIRECT||emsCase||sell||!S||!S.alive){var had=S&&hasKG(kg),r=_eyTE3.apply(this,arguments);try{if(r&&!had&&hasKG(kg))eySockPlace(kg,from);}catch(e){}return r;}
  S._eyD=null;S._msKill=null;eyTakeMenu(kg,from,d,ms);return true;};
/* 5. eye jars: keep taken eyes, transplant later, give them to your clan, or plant Sharingan in your arm like Danzō (no black market yet: Tiku, later) */
var EY_ARM_MAX=10;
function eyJarAdd(kg,from,d){var e=eyS(),j={kg:kg,from:from,lv:(d&&d.lv)||1,kgs:(d&&d.kgs)||[kg],cid:(d&&d.cid)||null,y:curYear()};
  if(d&&d.ent){j.ent=d.ent;j.taken=d.taken;j.mast=d.mast;if(d.ms)j.ms=d.ms;if(d.ems)j.ems=d.ems;if(d.mk)j.mk=d.mk;}
  e.jar.push(j);log('🫙 You sealed '+from+'’s '+((D.kgs[kg]||{}).name||kg)+' in a jar (Clan → Bloodline tab).','kg');}
function eyArmRisk(){return (S.ey&&S.ey.cells)||S.clan==='clan_senju'?0.05:0.30;}
function eyJarAct(i,a){var e=eyS(),j=e.jar[i];if(!j||!S.alive)return;var nm=(D.kgs[j.kg]||{}).name||j.kg,d={n:j.from,lv:j.lv,kgs:j.kgs,cid:j.cid,ent:j.ent,taken:j.taken,mast:j.mast,ms:j.ms,ems:j.ems,mk:j.mk};
  if(a==='t'){if(window.EY_DIRECT){e.jar.splice(i,1);eyTransplant(j.kg,j.from,d,false,null);}else eyTakeMenu(j.kg,j.from,d,null,j);}
  else if(a==='g'){e.jar.splice(i,1);S.clanStanding=clamp((S.clanStanding||0)+8,0,100);S.rep+=3;log('🫙 You gave '+j.from+'’s '+nm+' to your clan. Clan standing +8, reputation +3.','good');}
  else if(a==='a'){if(j.kg!=='kg_sharingan'||(e.arm||0)>=EY_ARM_MAX)return;e.jar.splice(i,1);var rk=eyArmRisk();
    if(R()<rk){S.health=clamp(S.health-10,0,100);log('🦾 The Sharingan in your arm rotted away ('+Math.round(rk*100)+'% risk without Hashirama cells). Health −10.','bad');}
    else{e.arm=(e.arm||0)+1;log('🦾 You planted '+j.from+'’s Sharingan in your arm ('+e.arm+'/'+EY_ARM_MAX+'). +2% attack each in fights'+(e.arm===1?'; each one can also pay for Izanagi':'')+'.','kg');if(typeof tlAdd==='function')tlAdd('🦾 Sharingan planted in your arm ('+e.arm+').','kg');}}
  save();render();}
var _eyPF2=playerFighter;playerFighter=function(){var f=_eyPF2.apply(this,arguments);try{var a=S&&S.ey&&S.ey.arm;if(f&&a&&!f.eyArm){f.eyArm=1;f.kgAtk=(f.kgAtk||0)+0.02*a;}}catch(e){}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(e){}
function eyHTML(){var e=eyS(),h=eySockHTML()+(e.stolen?'<div class="muted">🔎 '+esc(e.thief||'Eye hunters')+' still has your '+esc(eyNm(e.stolen.kg))+'</div>':'');
  if(e.jar.length){h+='<div class="muted" style="margin-top:6px"><b>🫙 Eye jars</b></div>';e.jar.forEach(function(j,i){var nm=(D.kgs[j.kg]||{}).name||j.kg;
    h+='<div class="muted">'+esc(j.from)+'’s '+esc(nm)+' (taken '+j.y+')</div>'+act('eyj',i+':t','🩺 Transplant','risk '+Math.round(eyRisk(j.kg,false)*100)+'%')+act('eyj',i+':g','🏯 Give to your clan','+8 clan standing')+
      (j.kg==='kg_sharingan'&&!j.ent&&(e.arm||0)<EY_ARM_MAX?act('eyj',i+':a','🦾 Plant in your arm','+2% attack · '+Math.round(eyArmRisk()*100)+'% it rots'):'');});}
  if(e.arm)h+='<div class="muted">🦾 Sharingan in your arm: '+e.arm+'/'+EY_ARM_MAX+' (+'+(2*e.arm)+'% attack)</div>';
  return h?'<h3>👁️ Eyes</h3><div class="card">'+h+'</div>':'';}
var _eyBT=bloodTab;bloodTab=function(){var h=_eyBT.apply(this,arguments);try{h+=eyHTML();}catch(e){}return h;};
if(typeof treeAction==='function'){var _eyTA=treeAction;treeAction=function(a,g){if(a==='eyj'){var p=String(g).split(':');eyJarAct(+p[0],p[1]);return;}return _eyTA.apply(this,arguments);};}
/* 4. two eye sockets: you choose which eye goes left and which right (e.g. one Sharingan + one Byakugan). An eye pushed out of both sockets goes to a jar;
   putting it back is surgery (jar → Transplant). Old saves fill the sockets from the eyes they have; extra old eyes stay. */
var EY_SOCK=['kg_sharingan','kg_byakugan','kg_rinnegan','kg_tenseigan','kg_ketsuryugan'];
function eySock(){var e=eyS();if(!e.sock){var o=EY_SOCK.filter(function(k){return hasKG(k);});e.sock={L:o[0]||null,R:o[1]||o[0]||null};}return e.sock;}
function eyNm(kg){return kg?((D.kgs[kg]||{}).name||kg):'empty';}
function eySockPlace(kg,from){if(EY_SOCK.indexOf(kg)<0)return;var sk=eySock();if(sk.L===kg&&sk.R===kg)return;
  if(sk.L===kg){if(!sk.R)sk.R=kg;return;}if(sk.R===kg){if(!sk.L)sk.L=kg;return;}
  if(!sk.L&&!sk.R){sk.L=sk.R=kg;return;}if(!sk.L){sk.L=kg;return;}if(!sk.R){sk.R=kg;return;}
  if(sk.L===sk.R){sk.R=kg;log('👁️ '+from+'’s '+eyNm(kg)+' now sits in your right eye; your left eye keeps the '+eyNm(sk.L)+'.','kg');return;}
  queueModal({title:'👁️ Which eye?',text:'You have two eyes: left '+eyNm(sk.L)+', right '+eyNm(sk.R)+'. Where does '+from+'’s '+eyNm(kg)+' go? The eye it replaces goes into a jar.',choices:[
    {text:'Left (replaces '+eyNm(sk.L)+')',fn:function(){eySwap('L',kg);}},{text:'Right (replaces '+eyNm(sk.R)+')',fn:function(){eySwap('R',kg);}}]});}
function eySwap(side,kg){var sk=eySock(),old=sk[side],other=sk[side==='L'?'R':'L'];sk[side]=kg;if(old&&old!==other&&old!==kg)eyRemove(old);}
function eyRemove(kg){if(!hasKG(kg))return;var e=eyS(),j={kg:kg,from:S.eyeTaken&&S.eyeTaken[kg]?'Transplanted':'Your own',lv:S.level,kgs:[kg],cid:null,y:curYear(),ent:S.kg[kg],taken:!!(S.eyeTaken&&S.eyeTaken[kg]),mast:S.mast&&S.mast['eye:'+kg]};
  if(kg==='kg_sharingan'){j.ms=S.kg.kg_mangekyo_sharingan||null;j.ems=S.kg.kg_eternal_mangekyo_sharingan||null;j.mk=S.mk||null;delete S.kg.kg_mangekyo_sharingan;delete S.kg.kg_eternal_mangekyo_sharingan;S.mk=null;}
  delete S.kg[kg];if(S.eyeTaken)delete S.eyeTaken[kg];EYE_CACHE={};e.jar.push(j);log('🫙 Your '+eyNm(kg)+' went into a jar. You can put it back with surgery (Bloodline tab).','kg');}
function eyRestore(kg,j){S.kg[kg]=j.ent;if(j.taken){S.eyeTaken=S.eyeTaken||{};S.eyeTaken[kg]=1;if(j.mast){try{mtEnsure();S.mast['eye:'+kg]=j.mast;}catch(e){}}}
  if(kg==='kg_sharingan'){if(j.ms)S.kg.kg_mangekyo_sharingan=j.ms;if(j.ems)S.kg.kg_eternal_mangekyo_sharingan=j.ems;if(j.mk)S.mk=j.mk;}
  EYE_CACHE={};log('👁️ Surgery done: your '+eyNm(kg)+' is back.','kg');}
function eySockSideHTML(side,kg){var ms=typeof mkuHasSocket==='function'&&mkuHasSocket(side)&&S.mk&&S.mk[side],ems=typeof mkuEMS==='function'&&mkuEMS();if(ms){var ab=MKU_AB[ms.ab],ico=mkuEyeIconHTML(ms.set,'ms-eye-sock',ems,ab?ab.n:'Mangekyō');return '<span class="ms-sock-chip">'+ico+'<span><b>'+esc(side==='L'?'Left':'Right')+':</b> '+esc(ab?ab.n:eyNm(kg))+'</span></span>';}return '<span class="ms-sock-chip"><span><b>'+esc(side==='L'?'Left':'Right')+':</b> '+esc(eyNm(kg))+'</span></span>';}
function eySockHTML(){var sk=eySock();if(!sk.L&&!sk.R)return '';return '<div class="ms-sock-row">'+eySockSideHTML('L',sk.L)+eySockSideHTML('R',sk.R)+'</div>';}
/* 6. eye hunters: famous eyes draw hunters. Lose a lethal fight to them and they take your eyes (you go blind if those were both your eyes),
   then you escape, wait for rescue, or fight your way out; later a lead lets you hunt them down and take your eyes back. */
function eyBest(){var o=['kg_rinnegan','kg_sharingan','kg_tenseigan','kg_byakugan','kg_ketsuryugan'];for(var i=0;i<o.length;i++)if(hasKG(o[i]))return o[i];return null;}
function eyHuntChance(){var b=eyBest();if(!b||S.age<16)return 0;var p=0.03;if(hasKG('kg_mangekyo_sharingan')||b==='kg_rinnegan')p+=0.03;if(RANK_IDX[S.rank]>=4)p+=0.01;return p;}
function eyHunt(){var e=eyS(),rk=rankOfLevel(Math.min(99,S.level+5)),en=genEnemy(rk),kg=eyBest();en.name='Eye hunter '+en.name;
  log('👁️ Eye hunters came for your '+eyNm(kg)+'.','bad');
  fight({kind:'hunt',rank:rk,title:'👁️ Eye hunters want your '+eyNm(kg),enemy:en,lethal:true,deathChance:0.10,deathCause:'Killed by eye hunters',
    onEnd:function(res){if(!S.alive)return;if(res==='win'){log('👁️ You drove off the eye hunters. Your '+eyNm(kg)+' stays yours.','good');S.rep+=2;}
      else if(res==='lose')eyCaptured(kg,en.name);else log('👁️ You escaped the eye hunters.','info');}});}
function eyCaptured(kg,who){if(!hasKG(kg))return;var e=eyS(),sk=eySock(),both=sk.L===kg&&sk.R===kg||!(sk.L||sk.R);
  eyRemove(kg);var j=e.jar.pop();j.from='Stolen';e.stolen=j;e.thief=who;if(sk.L===kg)sk.L=null;if(sk.R===kg)sk.R=null;if(both)S.blind=true;
  S.trauma=clamp((S.trauma||0)+20,0,100);S.health=clamp(S.health-20,0,100);if(typeof tlAdd==='function')tlAdd('👁️ Eye hunters took your '+eyNm(kg)+'.','bad');
  queueModal({title:'👁️ Captured',text:'How it happened: you lost to '+who+'. You woke up in a cell, and your '+eyNm(kg)+' was gone'+(both?'. You cannot see.':'.')+'\n\nHow do you get out?',choices:[
    {text:'🌙 Slip out at night',fn:function(){if(R()<0.35+S.stats.speed/250)eyFree('You slipped out at night.');else{S.health=clamp(S.health-15,0,100);eyFree('They caught you twice. The third night you made it out, badly hurt (health −15).');}}},
    {text:'⏳ Wait for your village to find you',fn:function(){if(R()<0.4+(S.villageStanding||0)/200)eyFree('Your village sent a team. They got you out.');else{S.happiness=clamp(S.happiness-15,0,100);eyFree('Nobody came. After months you broke out on your own.');}}},
    {text:'⚔️ Fight your way out',fn:function(){var en2=genEnemy(rankOfLevel(S.level));fight({kind:'hunt',rank:rankOfLevel(S.level),title:'⚔️ Break out: '+en2.name,enemy:en2,lethal:true,deathChance:0.15,deathCause:'Killed escaping eye hunters',onEnd:function(r){if(!S.alive)return;eyFree(r==='win'?'You fought your way out.':'You barely got out alive.');}});}}]});}
function eyFree(t){var e=eyS();e.lead=1;log('🏃 '+t+' One day you will find '+(e.thief||'them')+' and take your eyes back.','info');}
function eyLead(){var e=eyS();if(!e.stolen||!e.lead)return;var en=genEnemy(rankOfLevel(Math.min(99,S.level+3)));en.name=e.thief||en.name;
  log('🔎 A lead: '+en.name+' was seen near the border with your '+eyNm(e.stolen.kg)+'.','info');
  fight({kind:'hunt',rank:rankOfLevel(en.lv||S.level),title:'🔎 Take back your '+eyNm(e.stolen.kg),enemy:en,lethal:true,deathChance:0.08,deathCause:'Killed hunting the eye thieves',
    onEnd:function(res){if(!S.alive||res!=='win')return;var j=e.stolen;e.stolen=null;e.lead=0;eyRestore(j.kg,j);eySockPlace(j.kg,'your own');S.blind=false;
      log('👁️ You took your '+eyNm(j.kg)+' back from '+en.name+'.','good');queueModal({title:'👁️ Your eyes are back',text:'How it happened: you hunted down '+en.name+', who stole your '+eyNm(j.kg)+', and had it put back. You can see again.',choices:[{text:'Continue'}]});}});}
var _eyY0=eyYear;eyYear=function(){_eyY0();if(!S.alive)return;var e=eyS();if(e.stolen&&e.lead&&R()<0.25){eyLead();return;}if(!e.stolen&&R()<eyHuntChance())eyHunt();};
/* 7. Rinnegan path (Madara / Sasuke): an Eternal Mangekyō plus Hashirama cells (a Senju body, or cells taken from a Wood Release / Senju foe you killed)
   awakens the Rinnegan (6% a year), in one eye like Sasuke; old EMS users near the end (age 50+, eye mastery 90) can awaken it from Indra and Asura's chakra (2%). */
var _eyKK2=ksKill;ksKill=function(c,o){var r=_eyKK2.apply(this,arguments);
  try{var en=(o&&o.en)||{},ch=o&&o.cid?CHAR[o.cid]:null,kg=(en.kg||[]).concat(ch?(ch.kg||[]):[]),e=eyS();
    if(S&&S.alive&&!e.cells&&S.clan!=='clan_senju'&&(kg.indexOf('kg_mokuton')>=0||(ch&&ch.clan==='clan_senju')))
      queueModal({title:'🌳 Hashirama cells',text:(en.name||'They')+' carried the Senju life force. You could take some of their cells. Cells make transplants safer and, with an Eternal Mangekyō, can awaken the Rinnegan.',choices:[
        {text:'🌳 Take the cells',fn:function(){e.cells=1;S.health=clamp(S.health-5,0,100);log('🌳 You had '+(en.name||'their')+'’s cells grafted into your body.','kg');if(typeof tlAdd==='function')tlAdd('🌳 Took Hashirama cells from '+(en.name||'a Senju')+'.','kg');}},{text:'Leave them'}]});}catch(x){}
  return r;};
function eyCells(){return !!((S.ey&&S.ey.cells)||S.clan==='clan_senju');}
function eyRinnePath(){if(hasKG('kg_rinnegan')||!hasKG('kg_eternal_mangekyo_sharingan'))return;var why=null;
  if(eyCells()&&R()<0.06)why='Your Eternal Mangekyō and '+(S.clan==='clan_senju'?'your Senju body':'the Hashirama cells in your body')+' fused: one eye turned into the Rinnegan.';
  else if(S.age>=50&&msEyeM()>=90&&R()<0.02)why='Near the end of your road, Indra’s and Asura’s chakra met inside you: one eye turned into the Rinnegan.';
  if(why&&awaken('kg_rinnegan',why)){var sk=eySock();if(sk.R&&sk.R!=='kg_sharingan'&&sk.R!=='kg_rinnegan'&&sk.R!==sk.L)eySwap('R','kg_rinnegan');else sk.R='kg_rinnegan';if(!sk.L)sk.L='kg_sharingan';}}
var _eyY1=eyYear;eyYear=function(){_eyY1();if(S.alive)eyRinnePath();};
/* 8. Tenseigan story path: no random roll any more. A Byakugan at stage 4+ may hear Hamura's call (4% a year, 8% for Hyūga / Ōtsutsuki);
   win the trial on the moon and the Byakugan becomes the Tenseigan. */
KG_REQ.kg_tenseigan=function(){return !!(S.ey&&S.ey.moon)&&kgStage('kg_byakugan')>=3;};
function eyMoon(){var e=eyS();if(hasKG('kg_tenseigan')||kgStage('kg_byakugan')<3||e.moon||(e.moonY&&curYear()-e.moonY<3))return;
  var p=(S.clan==='clan_hyuga'||S.clan==='clan_otsutsuki')?0.08:0.04;if(R()>=p)return;e.moonY=curYear();
  queueModal({title:'🌕 Hamura’s call',text:'Your Byakugan sees a light no one else sees, high above the moon. A voice, old as the Sage, asks if you are worthy of what Hamura left behind.',choices:[
    {text:'🌕 Answer the call (a trial on the moon)',fn:function(){var mr=rankOfLevel(Math.min(99,S.level+5)),en=genEnemy(mr);en.name='Moon guardian';
      fight({kind:'moon',rank:mr,title:'🌕 The trial on the moon',enemy:en,lethal:false,onEnd:function(res){if(!S.alive)return;
        if(res==='win')eyMoonWin();
        else log('🌕 The moon guardian sent you back. The light will call again in a few years.','info');}});}},
    {text:'Look away',fn:function(){log('You looked away from the moon.','info');}}]});}
function eyMoonWin(){var e=eyS();e.moon=1;if(awaken('kg_tenseigan','You passed Hamura’s trial on the moon, and his chakra turned your Byakugan into the Tenseigan.')){var sk=eySock();if(sk.L==='kg_byakugan')sk.L='kg_tenseigan';if(sk.R==='kg_byakugan')sk.R='kg_tenseigan';}}
var _eyY2=eyYear;eyYear=function(){_eyY2();if(S.alive)eyMoon();};
/* 9. every eye stage-up gets its own "how it happened" pop-up (2nd tomoe in a near-death fight, Byakugan Far-Seeing from training, Mangekyō Master...) */
var EY_STG=['kg_sharingan','kg_byakugan','kg_rinnegan','kg_tenseigan','kg_ketsuryugan','kg_rinne_sharingan'];
function eySnap(){var o={};if(!S||!S.kg)return o;EY_STG.forEach(function(k){if(S.kg[k])o[k]=S.kg[k].stage;});if(S.mk&&S.mk.u&&typeof mkuStage==='function')o.mku=mkuStage(S.mk.u.m);return o;}
function eyStageCheck(b,how){if(!S||!S.alive)return;var a=eySnap();var e=eyS();e.rep=e.rep||{};Object.keys(a).forEach(function(k){if(b[k]==null||a[k]<=b[k]||(e.rep[k]!=null&&e.rep[k]>=a[k]))return;e.rep[k]=a[k];var nm,st;
    if(k==='mku'){nm='Mangekyō: '+MKU_AB[S.mk.u.id].n;st=MKU_STAGES[a[k]];}else{nm=D.kgs[k].name;st=(D.kgs[k].stages[a[k]]||{}).name;}
    var txt='Your '+nm+' grew: '+st+'.';if(typeof tlAdd==='function')tlAdd('👁️ '+nm+' → '+st+' ('+how+').','kg');
    queueModal({title:'👁️ '+nm+': '+st,text:'How it happened: '+how+'.\n\n'+txt+(k==='kg_sharingan'&&a[k]===3?' Three tomoe: the Mangekyō can now awaken from grief.':'')+(k==='mku'&&a[k]===1&&S.mk.u.id==='amaterasu'?' You can now shape the black flames: Enton: Kagutsuchi.':''),choices:[{text:'Continue'}]});});}
function eyWatch(fn,how){return function(){var b=eySnap(),r=fn.apply(this,arguments);try{eyStageCheck(b,typeof how==='function'?how.apply(this,arguments):how);}catch(e){}return r;};}
doAction=eyWatch(doAction,function(c,f,o){return f&&f.isP?(f.hp/f.maxhp<0.3?'a near-death moment in your fight against '+o.name:'your fight against '+o.name):'a fight';});
try{combatAPI.doAction=doAction;}catch(e){}
trainKG=eyWatch(trainKG,'hard training with your eyes');
ageUp=eyWatch(ageUp,'a year of using your eyes on missions and in training');
learn=eyWatch(learn,'learning a new eye jutsu');
practise=eyWatch(practise,'practising an eye jutsu');
if(typeof aoFight==='function')aoFight=eyWatch(aoFight,'the all-out battle of the war');
/* 10. clearer Byakugan stages: each stage (Byakugan or Tenseigan) adds +4% team power in war battles; the War tab shows what your eyes see
   (stage 3+: the enemy's surviving key shinobi); Gentle Fist hits +5% per stage. */
function eyByaSt(){var a=hasKG('kg_byakugan')?S.kg.kg_byakugan.stage:-1,b=hasKG('kg_tenseigan')?S.kg.kg_tenseigan.stage:-1;return Math.max(a,b);}
if(typeof tmMyPL==='function'){var _eyPL=tmMyPL;tmMyPL=function(){var r=_eyPL.apply(this,arguments);try{var st=eyByaSt();if(st>0)r=Math.round(r*(1+0.04*st));}catch(e){}return r;};}
if(typeof wtHTML==='function'){var _eyWH=wtHTML;wtHTML=function(){var h=_eyWH.apply(this,arguments);try{var st=eyByaSt(),p=wtPost();if(st>0&&p){var k=hasKG('kg_tenseigan')?'kg_tenseigan':'kg_byakugan',nm=D.kgs[k].name+' ('+D.kgs[k].stages[S.kg[k].stage].name+')';
      var x='<div class="card"><b>👁️ '+esc(nm)+' scouting</b><div class="muted">You see the whole battlefield: your team fights +'+(4*st)+'% stronger.</div>';
      if(st>=3){var ks=wtKeys(p.war).filter(function(q){return !q.dead;});x+='<div class="muted">You can see their key shinobi: '+(ks.length?esc(ks.map(wtKeyName).join(', ')):'none left')+'.</div>';}
      else x+='<div class="muted">At stage 4 your eyes will pick out their key shinobi.</div>';
      h=h.replace('<h2>⚔️ War</h2>','<h2>⚔️ War</h2>'+x+'</div>');}}catch(e){}return h;};}
var EY_GF={};try{(CLAN.clan_hyuga.nodes||[]).forEach(function(n){if(n.branch==='gentle_fist')(n.technique_ids||[]).forEach(function(t){EY_GF[t]=1;});});}catch(e){}
var EY_GFON=0;
var _eyDA2=doAction;doAction=function(c,f,o,act){var on=f&&f.isP&&typeof act==='string'&&act.indexOf('t:')===0&&EY_GF[act.slice(2)]&&eyByaSt()>0;if(on)EY_GFON=eyByaSt();try{return _eyDA2.apply(this,arguments);}finally{if(on)EY_GFON=0;}};
try{combatAPI.doAction=doAction;}catch(e){}
var _eyDD=dealDamage;dealDamage=function(c,att,def,power){if(EY_GFON&&att&&att.isP){var a=Array.prototype.slice.call(arguments);a[3]=power*(1+0.05*EY_GFON);return _eyDD.apply(this,a);}return _eyDD.apply(this,arguments);};
try{combatAPI.dealDamage=dealDamage;}catch(e){}
/* 11. cleaner taken-eye trees: only the jutsu that need the eye (no Hyūga footwork with a taken Byakugan). Jutsu an old save already learned there stay. */
var _eyEN=eyeNodes;eyeNodes=function(kg){var all=_eyEN.apply(this,arguments);
  var keep=all.filter(function(n){var r=n.requirements||{},k=(r.kekkei_genkai||[]).concat(r.kg?[r.kg]:[]);return k.indexOf(kg)>=0||(S&&S.learned&&S.learned[n.id]);}),ids={};
  keep.forEach(function(n){ids[n.id]=1;});keep.forEach(function(n){if(n.requires)n.requires=n.requires.filter(function(q){return ids[q]||(S&&S.learned&&S.learned[q]);});});
  return keep;};
EYE_CACHE={};
try{combatAPI.takeEyes=takeEyes;}catch(e){}
var EY={s:eyS,donorStage:eyDonorStage,risk:eyRisk,transplant:eyTransplant,jarAdd:eyJarAdd,jarAct:eyJarAct,sock:eySock,swap:eySwap,place:eySockPlace,html:eyHTML,hunt:eyHunt,captured:eyCaptured,lead:eyLead,rinne:eyRinnePath,moon:eyMoon,moonWin:eyMoonWin,snap:eySnap,check:eyStageCheck,byaSt:eyByaSt};
/* 14. other blindness cures (Tiku approved): besides an Eternal Mangekyō, a transplant, or taking your stolen eyes back.
   🩺 Medical-ninja treatment (1 action): each session adds healing progress (you with medical ninjutsu +15, village medics +20 plus Hospital funding,
   Tsunade in Konoha +35); at 100 your sight returns. 🏥 Hospital stay (takes the rest of the year): 50% cure (+5% per Hospital funding level, max 80%),
   otherwise big progress. Empty sockets (eyes stolen) cannot be healed: the hospital gives you ordinary donor eyes instead (sight back, no dōjutsu). */
var EY_MED=1500,EY_TSU=4000,EY_STAY=6000;
function eyEmpty(){return !EY_SOCK.some(function(k){return hasKG(k);});}
function eyHosLv(){try{var t=cvTr();return Math.max(0,Math.min(5,(t&&t.bud&&t.bud.hospital)||0));}catch(e){return 0;}}
function eyTsunade(){return S.village==='village_konoha'&&canonAlive('char_tsunade_senju')&&!(S.killed&&S.killed.char_tsunade_senju)&&!(S.hx&&S.hx.kn&&S.hx.kn['Tsunade']);}
function eyHealers(){var o=[];if(eyMedic())o.push({k:'self',n:'Treat yourself (you know medical ninjutsu)',c:0,p:15});
  o.push({k:'vil',n:'Village medical ninja',c:EY_MED,p:20+3*eyHosLv()});if(eyTsunade())o.push({k:'tsu',n:'Ask Tsunade',c:EY_TSU,p:35});return o;}
function eyCured(how){var e=eyS();S.blind=false;e.cure=0;S.strain=Math.min(S.strain||0,50);
  log('👁️ You can see again: '+how+'.','good');if(typeof tlAdd==='function')tlAdd('👁️ Sight restored: '+how+'.','good');
  queueModal({title:'👁️ Sight restored',text:'How it happened: '+how+'.'+(hasKG('kg_sharingan')&&!hasKG('kg_eternal_mangekyo_sharingan')?' Eye strain is down to '+S.strain+'/100, but overusing your eyes again can blind you again.':''),choices:[{text:'Continue'}]});}
function eyTreat(k){var e=eyS();if(!S.blind||!S.alive)return false;if(eyEmpty()){toast('Your eyes are gone. Only donor eyes can help (hospital stay).');return false;}
  var h=eyHealers().filter(function(x){return x.k===k;})[0];if(!h)return false;if(S.ryo<h.c){toast('Need '+fmt(h.c)+' ryō');return false;}if(!useAction())return false;
  S.ryo-=h.c;e.cure=Math.min(100,(e.cure||0)+h.p+ri(0,10));
  if(e.cure>=100)eyCured(k==='self'?'you healed your own eyes with medical ninjutsu, session by session':k==='tsu'?'Tsunade worked on your eyes until the damage was gone':'the village medical ninja healed your eyes over many sessions');
  else log('🩺 Eye treatment ('+(k==='self'?'yourself':k==='tsu'?'Tsunade':'village medics')+'): healing '+e.cure+'/100.','info');
  save();render();return true;}
function eyStayCost(){return Math.max(2000,EY_STAY-500*eyHosLv());}
function eyStay(){var e=eyS();if(!S.blind||!S.alive)return false;var c=eyStayCost();if(S.ryo<c){toast('Need '+fmt(c)+' ryō');return false;}if(!useAction())return false;
  S.ryo-=c;S.actions=0;S.health=clamp(S.health+20,0,100);
  if(eyEmpty()){eyCured('a long hospital stay; the medics gave you ordinary donor eyes (no dōjutsu)');}
  else{var p=Math.min(0.8,0.5+0.05*eyHosLv());if(R()<p)eyCured('a long hospital stay healed the damage behind your eyes');
    else{e.cure=Math.min(95,(e.cure||0)+40);log('🏥 A long hospital stay did not bring your sight back yet. Healing '+e.cure+'/100.','info');}}
  save();render();return true;}
function eyCureHTML(){if(!S||!S.blind)return '';var e=eyS(),h='',em=eyEmpty();
  h+='<div class="muted">You are blind'+(em?': your eyes are gone. Only new eyes can help: a hospital stay (ordinary donor eyes), a transplant, or taking your own eyes back.':'. Medical ninja can heal it over several sessions, or try a long hospital stay.')+(e.cure&&!em?' Healing: <b>'+e.cure+'/100</b>':'')+'</div>';
  if(S.alive){if(!em)eyHealers().forEach(function(x){h+=act('eyc',x.k,'🩺 '+x.n,(x.c?fmt(x.c)+' ryō · ':'free · ')+'1 action · +'+x.p+' healing');});
    h+=act('eyc','stay','🏥 Hospital stay, '+fmt(eyStayCost())+' ryō',(em?'ordinary donor eyes: sight back, no dōjutsu':Math.round(Math.min(0.8,0.5+0.05*eyHosLv())*100)+'% cure')+' · takes the rest of the year');}
  return '<h3>🕶️ Blindness</h3><div class="card">'+h+'</div>';}
var _eyBT2=bloodTab;bloodTab=function(){var h=_eyBT2.apply(this,arguments);try{h+=eyCureHTML();}catch(e){}return h;};
if(typeof treeAction==='function'){var _eyTA2=treeAction;treeAction=function(a,g){if(a==='eyc'){if(g==='stay')eyStay();else eyTreat(g);return;}return _eyTA2.apply(this,arguments);};}
var _eyY3=eyYear;eyYear=function(){_eyY3();var e=eyS();if(S.alive&&S.blind&&!e.hint){e.hint=1;log('🕶️ You are blind. Medical ninja or a hospital stay can help (Bloodline tab → Blindness).','info');}};
EY.treat=eyTreat;EY.stay=eyStay;EY.healers=eyHealers;EY.cureHTML=eyCureHTML;

/* 12. Izanagi and Izanami: forbidden Uchiha genjutsu paid for with a Sharingan eye. The eye goes dark for good.
   Izanagi: when you would die in a fight or on a mission, a ready Sharingan rewrites reality and you live (health 40). It is paid with an arm Sharingan first,
   otherwise one of your own 3-tomoe Sharingan eyes. On by default; the Bloodline tab can switch it off. Not for old age, illness or the Reaper's price.
   Izanami: a combat move with a 3-tomoe Sharingan you can see with. Traps the foe in a loop and ends the fight (90%, extremely powerful foes resist), and costs the eye. */
var IZ_CAUSE=/^(Killed|Died of wounds after|Fell on the field)/;
function izEyes(){if(S.blind||kgStage('kg_sharingan')<3)return 0;var sk=eySock();return (sk.L==='kg_sharingan'?1:0)+(sk.R==='kg_sharingan'?1:0)||(hasKG('kg_sharingan')?1:0);}
function izUses(){return ((S.ey&&S.ey.arm)||0)+izEyes();}
function izSpendOwn(why){var e=eyS(),sk=eySock(),both=sk.L==='kg_sharingan'&&sk.R==='kg_sharingan';e.dark=(e.dark||0)+1;
  if(both){sk.R=null;log('🌑 Your right Sharingan went dark for good ('+why+'). Your left eye still has it.','kg');return;}
  var side=sk.L==='kg_sharingan'?'L':sk.R==='kg_sharingan'?'R':null;eyRemove('kg_sharingan');e.jar.pop();if(side)sk[side]=null;
  if(!sk.L&&!sk.R)S.blind=true;log('🌑 Your Sharingan went dark for good ('+why+')'+(S.blind?'. You cannot see.':'. Your other eye remains.'),'kg');}
function izPay(why){var e=eyS();if(e.arm>0){e.arm--;e.dark=(e.dark||0)+1;log('🦾 One Sharingan in your arm closed for good ('+why+'). '+e.arm+' left.','kg');return 'arm';}
  if(izEyes()){izSpendOwn(why);return 'eye';}return null;}
var _izDie=die;die=function(cause){
  try{var e=S&&S.alive&&eyS();if(e&&!e.izOff&&IZ_CAUSE.test(String(cause||''))&&izUses()){var how=izPay('Izanagi');
    if(how){S.health=40;S.ey.iz=(S.ey.iz||0)+1;S.injuries=[];if(typeof tlAdd==='function')tlAdd('🌀 Izanagi undid your death ('+cause+').','kg');
      log('🌀 Izanagi! You were dead ('+cause+'), and then you were not. Health 40.','good');
      queueModal({title:'🌀 Izanagi',text:'How it happened: '+cause+'. As you fell, '+(how==='arm'?'a Sharingan in your arm':'your Sharingan')+' turned what happened into a dream. You stand up unhurt (health 40). '+(how==='arm'?'That arm eye is closed for good.':'That eye is dark for good.')+'\n\nIzanagi uses left: '+izUses()+'.',choices:[{text:'Continue'}]});
      return;}}}catch(x){}
  return _izDie.apply(this,arguments);};
if(!D.techs.tq_izanami)D.techs.tq_izanami={n:'Izanami',r:'S',t:'genjutsu',na:null,c:0,cd:99,e:[{k:'t',s:'genjutsu',c:1,t:2}],p:0,g:'deb',cl:'canon',o:0,x:1,
  d:'Forbidden Uchiha genjutsu: traps the foe in an endless loop. Costs one of your Sharingan eyes for good.'};
FIGHT_END.tq_izanami=0.9;try{if(typeof SL_KIND!=='undefined')SL_KIND.tq_izanami='mind';}catch(x){}
var _izPF=playerFighter;playerFighter=function(){var f=_izPF.apply(this,arguments);try{if(f&&izEyes()&&!f.moves.some(function(m){return m.tid==='tq_izanami';})){var m=mkMove('tq_izanami');if(m)f.moves.push(m);}}catch(x){}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(x){}
var _izDo=doAction;doAction=function(c,f,o,act){var r=_izDo.apply(this,arguments);
  try{if(f&&f.isP&&act==='t:tq_izanami'&&!c.izPaid){c.izPaid=1;f.moves=f.moves.filter(function(m){return m.tid!=='tq_izanami';});if(!c.spar){izSpendOwn('Izanami');eyS().izm=(eyS().izm||0)+1;c.log.push('🌑 Izanami took the price: one Sharingan eye.');}}}catch(x){}
  return r;};
try{combatAPI.doAction=doAction;}catch(x){}
var _izAI=aiPick;aiPick=function(c,f){var a=_izAI.apply(this,arguments);if(a==='t:tq_izanami'&&f&&f.isP)a='basic';return a;}; // auto-resolve never spends your eye
try{combatAPI.aiPick=aiPick;}catch(x){}
var _izNT=techPool;techPool=function(){return _izNT.apply(this,arguments).filter(function(id){return id!=='tq_izanami';});};
var _izHTML=eyHTML;eyHTML=function(){var h=_izHTML(),e=eyS(),n=izUses();if(!n&&!e.iz&&!e.izm)return h;
  var t='<div class="muted">🌀 <b>Izanagi</b>: '+(n?n+' use'+(n>1?'s':'')+' left ('+(e.arm||0)+' arm eye'+((e.arm||0)===1?'':'s')+', '+izEyes()+' of your own). Undoes a death in a fight or on a mission.':'no Sharingan left to pay with.')+(e.iz?' Used '+e.iz+'×.':'')+'</div>'+
    (n?act('eyiz','x',e.izOff?'🌀 Izanagi is OFF: turn it on':'🌀 Izanagi is ON: turn it off',e.izOff?'You will die like anyone else':'Spends an eye when you would die'):'')+
    (izEyes()?'<div class="muted">🌑 <b>Izanami</b> is in your fight moves: ends the fight, costs one Sharingan eye.</div>':'');
  return h?h.replace(/<\/div>$/,t+'</div>'):'<h3>👁️ Eyes</h3><div class="card">'+t+'</div>';};
if(typeof treeAction==='function'){var _izTA=treeAction;treeAction=function(a,g){if(a==='eyiz'){var e=eyS();e.izOff=!e.izOff;save();render();return;}return _izTA.apply(this,arguments);};}
EY.izUses=izUses;EY.izEyes=izEyes;EY.izPay=izPay;
/* 13. the Rinne Sharingan can be taken too (a third eye on the brow, no socket). Kill someone who carries it and you get the choice, one button per eye.
   A strong foe (level 60+) with both a Rinnegan and a Sharingan has opened it, like Madara. Its transplant is harder (+15% rejection, not for Ōtsutsuki or with Hashirama cells).
   The Ketsuryūgan stays out: it is Boruto-only and was removed in v0.3.6 (Tiku: no Boruto content). */
var _rsKK=ksKill;ksKill=function(c,o){
  try{var en=o&&o.en,ch=o&&o.cid?CHAR[o.cid]:null,kg=((en&&en.kg)||[]).concat(ch?(ch.kg||[]):[]);
    if(en&&(en.lv||0)>=60&&kg.indexOf('kg_rinnegan')>=0&&kg.some(function(k){return /sharingan/.test(k);})&&kg.indexOf('kg_rinne_sharingan')<0)en.kg=(en.kg||[]).concat(['kg_rinne_sharingan']);}catch(x){}
  return _rsKK.apply(this,arguments);};
var _rsRisk=eyRisk;eyRisk=function(kg,hosp){var r=_rsRisk.apply(this,arguments);if(kg==='kg_rinne_sharingan'&&S.clan!=='clan_otsutsuki'&&!eyCells())r=clamp(r+0.15,0.03,0.5);return r;};
var _rsTE=takeEyes;takeEyes=function(kg,from){var had=S&&hasKG('kg_rinne_sharingan'),r=_rsTE.apply(this,arguments);
  try{if(kg==='kg_rinne_sharingan'&&!had&&hasKG('kg_rinne_sharingan')){log('🔴 '+from+'’s Rinne Sharingan now opens on your brow, a third eye above your own two.','kg');if(typeof tlAdd==='function')tlAdd('🔴 Took '+from+'’s Rinne Sharingan.','kg');}}catch(x){}return r;};
try{combatAPI.takeEyes=takeEyes;}catch(x){}EY.risk=eyRisk;
