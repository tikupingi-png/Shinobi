/* ---------- Shinobi World Wars: First (16–21) and Second (tl2: 24–32) ----------
   Inlined into game.js by the bundler (WARS placeholder), like politics.js. Shares S, log, queueModal, promote, fight, genEnemy,
   missionSuccess, injure, die, curYear, eraName, WARS/TL/canonAlive (tl2). Does not touch combat.js, tree.js, People rows, the library or merit.
   Year scale (tl2 KAGE_TERMS, Konoha): First Hokage 0–26, Second 27–32, Third 33–59. tl2's WARS already puts the Second Shinobi War at 24–32,
   so the First Shinobi World War sits before it at 16–21 (late First Hokage era; a short peace 22–23).
   State: S.war {on, squad:[{n,alive}], ev, offer, early, cas}; S.trauma (existing stat, 0–100, now clamped). */
var WW_LIST=(function(){
  var w2=null;if(typeof WARS!=='undefined')WARS.forEach(function(w){if(/^Second Shinobi/.test(w.n))w2=w;});
  var a={id:'ww1',n:'First Shinobi World War',s:16,e:21},b={id:'ww2',n:w2?w2.n:'Second Shinobi World War',s:w2?w2.s:24,e:w2?w2.e:32};
  if(typeof WARS!=='undefined'&&!WARS.some(function(w){return /^First Shinobi/.test(w.n);}))WARS.unshift({n:a.n,s:a.s,e:a.e}); // world lines show it too
  return [a,b];})();
function wWarAt(y){var r=null;WW_LIST.forEach(function(w){if(y>=w.s&&y<=w.e)r=w;});return r;}
if(typeof eraName==='function'&&!eraName.ww){var wEra0=eraName;eraName=function(y){var w=wWarAt(y);return w?w.n:wEra0(y);};eraName.ww=1;} // year header label
function wClamp(n){n=Number(n);return isFinite(n)?Math.max(0,Math.min(100,n)):0;}
function wEnsure(s){s=s||S;if(!s)return s;
  if(!s.war||typeof s.war!=='object')s.war={on:null,squad:[],ev:-1,early:0,cas:0};
  var w=s.war;if(!Array.isArray(w.squad))w.squad=[];if(typeof w.cas!=='number'||!isFinite(w.cas))w.cas=0;if(w.on&&!WW_LIST.some(function(x){return x.n===w.on;}))w.on=null;
  s.trauma=wClamp(s.trauma);return s;}
function wHurt(n){S.trauma=wClamp(S.trauma+n);S.happiness=clamp(S.happiness-Math.round(n/3),0,100);S.war.cas++;}
function wCanonAlive(id,y){var f=window.ShinobiLife&&window.ShinobiLife.canonAlive||(typeof canonAlive==='function'?canonAlive:null);return f?f(id,y):false;}
/* canon shinobi of fighting age (12+) alive this year; own village first */
function wParticipants(y,v){if(typeof TL==='undefined')return [];
  var L=D.chars.filter(function(c){var t=TL[c.id];return t&&y-t[0]>=12&&wCanonAlive(c.id,y);});
  var mine=L.filter(function(c){return c.village===v;}),rest=L.filter(function(c){return c.village!==v&&c.tier==='S';});return mine.concat(rest).slice(0,4);}
function wName(){var c=CLAN[S.clan];return pickA(FIRST)+(c&&S.clan!=='clanless'&&R()<0.5?' '+c.name:'');}
var W_EV=[
  {t:'Border skirmish',x:'Enemy shinobi probe the border at night.',a:'Hold the line',b:'Guard the supply line'},
  {t:'Evacuate the outskirts',x:'A raid is coming. Civilians on the outskirts must be moved behind the walls.',a:'Cover the evacuation',b:'Carry the wounded'},
  {t:'Ambush in the forest',x:'Scouts report an enemy squad moving through the forest toward the village.',a:'Spring the ambush',b:'Report back and wait'},
  {t:'Messenger run',x:'Orders must reach the front before dawn. The roads are watched.',a:'Fight your way through',b:'Take the long way round'}];
function wMission(w){if(typeof addMerit==='function')addMerit(1); // p2d: war missions give merit
  var rk=RANK_IDX[S.rank]>=4?'A':RANK_IDX[S.rank]>=3?'B':'C';var en=genEnemy(rk);
  fight({kind:'mission',title:'⚔️ War mission — '+en.name,enemy:en,lethal:true,deathChance:0.03,onEnd:function(res){
    if(!S.alive)return;
    if(res==='win'){missionSuccess(rk);S.rep+=2;log('⚔️ War mission won for your village ('+w.n+').','good');}
    else{injure(pickA(['deep cut','broken arm','cracked ribs','chakra exhaustion']),1,ri(8,20));wHurt(15);log('⚔️ The war mission went badly. You barely made it back.','bad');}}});}
function wEvent(w,y,ps){if(typeof addMerit==='function')addMerit(1); // p2d: war events give merit
  var e=pickA(W_EV),who=ps.length?' At the front: '+ps.map(function(c){return c.name;}).join(', ')+'.':'';
  queueModal({title:'⚔️ '+e.t,tag:w.n,text:e.x+who,choices:[
    {text:e.a+' (war mission)',fn:function(){wMission(w);}},
    {text:e.b,fn:function(){S.rep+=1;if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+1,0,100);log('🛡️ '+e.t+': you did your part away from the fighting.','info');}}]});}
function wCasualties(w,y){
  S.family.forEach(function(f){if(!f.alive||f.age<16||f.age>60||R()>=0.05)return;f.alive=false;wHurt(Math.max(35,Math.round((f.rel||50)*0.6)));
    log('🕯️ Your '+String(f.role||'relative').toLowerCase()+' '+f.name+' fell in the '+w.n+'.','bad');if(f.mk&&S.mk&&typeof emsOffer==='function')emsOffer(f);});
  if(RANK_IDX[S.rank]>=2){S.war.squad=S.war.squad.filter(function(m){return m.alive;});while(S.war.squad.length<2)S.war.squad.push({n:wName(),alive:1});
    S.war.squad.forEach(function(m){if(R()<0.05){m.alive=0;wHurt(30);log('🕯️ Your squadmate '+m.n+' was killed in the '+w.n+'.','bad');}});}
  Object.keys(S.npc||{}).forEach(function(id){var n=S.npc[id],t=typeof TL!=='undefined'&&TL[id],c=CHAR[id];
    if(!c||!t||t[1]!==y||!(n.st==='friend'||(n.rel||0)>=40))return;wHurt(35);log('🕯️ Your friend '+c.name+' fell during the '+w.n+'.','bad');});
}
function wGraduate(w){if(S.rank!=='student')return false;S.war.early=1;promote('genin','With the '+w.n+' raging, the Academy graduates you early at age '+S.age+'.');S.examTried=0;return true;}
function wEarlyOffer(w,y){S.war.offer=y;queueModal({title:'🏫 Graduate early?',tag:w.n,text:'The '+w.n+' needs every shinobi. The Academy offers to graduate you now, at age '+S.age+', instead of at '+RANK_RULES.genin.age+'.',
  choices:[{text:'Graduate early',fn:function(){wGraduate(w);}},{text:'Stay in the Academy',fn:function(){log('🏫 You stay in the Academy a while longer.','info');}}]});}
function warsYear(){
  if(!S||!S.alive)return;wEnsure(S);var y=curYear(),w=wWarAt(y),st=S.war;
  if(!w){if(st.on){log('🕊️ The '+st.on+' is over.','good');st.on=null;}return;}
  if(st.on!==w.n){st.on=w.n;log('⚔️ Year '+y+': the '+w.n+' breaks out.','bad');}
  else log('⚔️ Year '+y+': the '+w.n+' goes on (year '+(y-w.s+1)+' of '+(w.e-w.s+1)+').','bad');
  if(S.rank==='student'&&S.age>=6&&S.age<RANK_RULES.genin.age&&st.offer!==y)wEarlyOffer(w,y); // spec: during war you can graduate early
  wCasualties(w,y);
  if(S.alive&&RANK_IDX[S.rank]>=2&&st.ev!==y&&R()<0.75){st.ev=y;wEvent(w,y,wParticipants(y,S.village));}
}
window.warsYear=warsYear;
window.SLWars={list:WW_LIST,at:wWarAt,ensure:wEnsure,year:warsYear,participants:wParticipants,casualties:wCasualties,graduate:wGraduate,earlyOffer:wEarlyOffer,event:wEvent,mission:wMission};
