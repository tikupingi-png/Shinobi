/* ---------- Shinobi World Wars (tl3): First (16–21), Second (44–50), Third (52–61) ----------
   Inlined into game.js by the bundler (WARS placeholder). Shares S, log, queueModal, promote, fight, genEnemy, missionSuccess, injure,
   curYear, eraName, warLines, fixTimeline, WARS/TL/canonAlive/CHAR/D (game.js). Does not touch combat.js, tree.js, politics.js, the library or merit rules.
   Year scale (Konoha): First Hokage 0–26, Second 27–32, Third 33–60, Fourth 61–62. First War 16–21 (Hashirama/Tobirama era), Second War 44–50
   (Hiruzen's early reign; the Sannin earn their name), Third War 52–61 (Kannabi Bridge, Minato's rise). No pre-founding era.
   State: S.war {on, squad, ev, offer, early, cas, mu}; S.trauma (0–100, clamped); S.wars[id] = Hokage-changed outcome {e,out,dy,d[],lines{}} (only exists
   once a player Hokage decided something, so every other life keeps the canon years). */
var WW_LIST=(function(){var ids={'First Shinobi World War':'ww1','Second Shinobi World War':'ww2','Third Shinobi World War':'ww3'},L=[];
  WARS.forEach(function(w){if(ids[w.n])L.push({id:ids[w.n],n:w.n,s:w.s,e:w.e,ce:w.e});});return L;})();
var WW_CAST={ww2:['char_onoki_tsuchikage','char_chiyo','char_hanzo_ame','char_jiraiya','char_tsunade_senju','char_orochimaru','char_sakumo_hatake'],
  ww3:['char_minato_namikaze','char_onoki_tsuchikage','char_kitsuchi','char_third_raikage','char_a_yotsuki','char_sakumo_hatake','char_kakashi_hatake','char_obito_uchiha','char_rin_nohara']};
var WW1_FOES=['Kumo battalion commander','Iwa raider','Kiri raider','Suna scout captain','Raider band leader','Kusa saboteur','Rain-country mercenary','Mist swordsman'];
var WW_FOES={ww2:['Suna puppeteer','Iwa vanguard soldier','Kumo lightning raider','Ame partisan','Kiri marauder'],ww3:['Iwa bridge-guard','Kumo lightning raider','Iwa explosives specialist','Kumo assault ninja']};
/* flavour for "World this year": only while the war is on and every named person is alive */
var WW_YLINES=[
 {w:'ww1',y:16,t:'Raiders from Iwa, a Kumo battalion and Kiri raiders test the young villages. Nobody is sure who started it.'},
 {w:'ww1',y:19,t:'Leaderless raider bands and unnamed commanders keep the borders burning.'},
 {w:'ww1',y:21,t:'Exhausted villages count their dead and eye each other warily.'},
 {w:'ww2',y:44,t:'Konoha under the Third Hokage is attacked from several sides.'},
 {w:'ww2',y:45,ids:['char_onoki_tsuchikage'],t:'Ōnoki’s Iwagakure presses against Konoha’s border.'},
 {w:'ww2',y:46,ids:['char_chiyo'],t:'Chiyo of Suna answers every new Konoha antidote with a new poison.'},
 {w:'ww2',y:47,ids:['char_sakumo_hatake'],t:'Sakumo Hatake, the White Fang, is already a name enemy scouts fear.'},
 {w:'ww2',y:49,ids:['char_hanzo_ame'],t:'Hanzō of the Salamander holds Amegakure against all comers.'},
 {w:'ww2',y:50,ids:['char_hanzo_ame','char_jiraiya','char_tsunade_senju','char_orochimaru'],t:'Hanzō spares three young Konoha fighters and names them the Sannin: Jiraiya, Tsunade and Orochimaru.'},
 {w:'ww3',y:53,ids:['char_third_raikage'],t:'The Third Raikage’s Kumo sends lightning-fast raiders across the border.'},
 {w:'ww3',y:56,ids:['char_onoki_tsuchikage'],t:'Ōnoki’s Iwagakure sends column after column through the Land of Grass.'},
 {w:'ww3',y:58,ids:['char_minato_namikaze'],t:'Minato Namikaze’s speed earns him the name the Yellow Flash.'},
 {w:'ww3',y:60,ids:['char_minato_namikaze'],t:'Iwa’s field orders gain a line: if you see the Yellow Flash, run.'},
 {w:'ww3',y:61,ids:['char_minato_namikaze','char_obito_uchiha','char_rin_nohara','char_kakashi_hatake'],t:'Minato’s team, Kakashi, Obito and Rin, is sent to cut Iwa’s supply route at Kannabi Bridge.'}];
function wOv(id,s){s=s||S;var o=s&&s.wars&&typeof s.wars==='object'?s.wars[id]:null;return o&&typeof o==='object'&&isFinite(o.e)?o:null;}
function wBase(id){var r=null;WW_LIST.forEach(function(w){if(w.id===id)r=w;});return r;}
function wCap(w){var n=null;WW_LIST.forEach(function(x){if(x.s>w.s&&(!n||x.s<n.s))n=x;});var c=w.ce+2;if(n)c=Math.min(c,n.s-1);return c;}
function wEff(w){var o=wOv(w.id);if(!o)return w;var e=Math.round(o.e);e=Math.max(w.s,Math.min(e,wCap(w)));return {id:w.id,n:w.n,s:w.s,e:e,ce:w.ce,out:o.out||'canon'};}
function wWarAt(y){if(y>=0&&wsDiverged())return null;var r=null;WW_LIST.forEach(function(w){var x=wEff(w);if(x.out==='peace'&&y>=x.e)return;if(y>=x.s&&y<=x.e)r=x;});return r;}
if(typeof eraName==='function'&&!eraName.ww){var wEra0=eraName;eraName=function(y){var w=wWarAt(y);if(w)return w.n;var b=wEra0(y);return /Shinobi World War/.test(b)?'Interwar peace':b;};eraName.ww=1;} // year header label
var wSpy=null; // smoke hook: SLWars.spy(fn) sees every modal / fight the wars code queues
function wQ(m){if(wSpy)wSpy(m);queueModal(m);}
function wFight(sp){if(wSpy)wSpy({combatSpec:sp});fight(sp);}
function wClamp(n){n=Number(n);return isFinite(n)?Math.max(0,Math.min(100,n)):0;}
/* old saves: the pre-founding era is gone; a life that would still be before year 0 moves to year 0 (Founding era). Wrapped round fixTimeline so every load/age-up passes here. */
function wMapEra(s){if(!s||typeof s!=='object')return s;var by=Number(s.by),age=Number(s.age);if(!isFinite(age))age=0;
  if(s.by!=null&&(!isFinite(by)||(by+age<0&&!(s.ws&&s.ws.on&&by>=-60)))){s.by=-age;{if(Array.isArray(s.log))s.log.push({a:s.age,t:'📅 The era before Konoha no longer exists; your life now begins in the Founding era (year 0).',c:'info'});}}
  return s;}
if(typeof fixTimeline==='function'&&!fixTimeline.ww){var wFix0=fixTimeline;fixTimeline=function(s){wMapEra(s);return wFix0(s);};fixTimeline.ww=1;}
function wEnsure(s){s=s||S;if(!s)return s;
  if(!s.war||typeof s.war!=='object')s.war={on:null,squad:[],ev:-1,early:0,cas:0};
  var w=s.war;if(!Array.isArray(w.squad))w.squad=[];if(typeof w.cas!=='number'||!isFinite(w.cas))w.cas=0;if(w.on&&!WW_LIST.some(function(x){return x.n===w.on;}))w.on=null;
  if(s.wars&&typeof s.wars==='object'&&!Array.isArray(s.wars)){Object.keys(s.wars).forEach(function(k){var b=wBase(k),o=s.wars[k];
    if(k==='ww4'&&o&&typeof o==='object'&&isFinite(o.e))return; // the Fourth War has no row in WARS; its record belongs to war-fourth.js and crisis-rainwar.js
    if(!b||!o||typeof o!=='object'||!isFinite(o.e)){delete s.wars[k];return;}o.e=Math.max(b.s,Math.min(Math.round(o.e),wCap(b)));if(!Array.isArray(o.d))o.d=[];if(!o.lines||typeof o.lines!=='object')o.lines={};if(typeof o.out!=='string')o.out='canon';});}
  else if(s.wars!=null)delete s.wars;
  s.trauma=wClamp(s.trauma);return s;}
function wHurt(n){S.trauma=wClamp(S.trauma+n);S.happiness=clamp(S.happiness-Math.round(n/3),0,100);S.war.cas++;}
function wCanonAlive(id,y){var f=window.ShinobiLife&&window.ShinobiLife.canonAlive||(typeof canonAlive==='function'?canonAlive:null);return f?f(id,y):false;}
/* canon shinobi of fighting age (12+) alive this year; own village first (kept for the old callers) */
function wParticipants(y,v){if(typeof TL==='undefined')return [];
  var L=D.chars.filter(function(c){var t=TL[c.id];return t&&y-t[0]>=12&&wCanonAlive(c.id,y);});
  var mine=L.filter(function(c){return c.village===v;}),rest=L.filter(function(c){return c.village!==v&&c.tier==='S';});return mine.concat(rest).slice(0,4);}
function wFighter(id,y){var t=TL[id];return !!(t&&CHAR[id]&&y-t[0]>=12&&wCanonAlive(id,y));}
/* named cast for a war year: ww1 has none (vague, generic enemies); ww2/ww3 use only people alive and of fighting age that year */
function wAllies(w,y,v){var ids=WW_CAST[w.id]||[];return ids.filter(function(i){return wFighter(i,y)&&CHAR[i].village===v;}).map(function(i){return CHAR[i];}).slice(0,3);}
function wFoes(w,y,v){var ids=WW_CAST[w.id]||[];return ids.filter(function(i){return wFighter(i,y)&&CHAR[i].village!==v;}).map(function(i){return CHAR[i];});}
function wName(ex){
  if(typeof pickCanon==='function'&&S&&S.village&&S.village!=='village_none'){
    var pc=pickCanon({village:S.village,minAge:14,maxAge:62,allowKage:false,excludeIds:ex||[]});
    if(pc)return pc.name;
  }
  var c=CLAN[S.clan];return pickA(FIRST)+(c&&S.clan!=='clanless'&&R()<0.5?' '+c.name:'');}
var W_EV=[
  {t:'Border skirmish',x:'Enemy shinobi probe the border at night.',a:'Hold the line',b:'Guard the supply line'},
  {t:'Evacuate the outskirts',x:'A raid is coming. Civilians on the outskirts must be moved behind the walls.',a:'Cover the evacuation',b:'Carry the wounded'},
  {t:'Ambush in the forest',x:'Scouts report an enemy squad moving through the forest toward the village.',a:'Spring the ambush',b:'Report back and wait'},
  {t:'Messenger run',x:'Orders must reach the front before dawn. The roads are watched.',a:'Fight your way through',b:'Take the long way round'}];
var W_EV1=[
  {t:'Iwa raiders at the pass',x:'Iwa raiders slip across the mountain border.',foe:'Iwa raider',a:'Hold the pass',b:'Guard the supply line'},
  {t:'A Kumo battalion',x:'A Kumo battalion commander pushes toward the river crossing.',foe:'Kumo battalion commander',a:'Ambush the column',b:'Fall back and warn the village'},
  {t:'Hunter-nin in the mist',x:'A Kiri hunter-nin is picking off scouts along the coast road.',foe:'Kiri hunter-nin',a:'Hunt the hunter',b:'Pull the scouts back'}];
function wFoeText(c,y){var m={char_onoki_tsuchikage:'Ōnoki of Iwa hovers over the border, turning outposts to dust.',char_kitsuchi:'Kitsuchi, Ōnoki’s son, leads an Iwa earth-style raid.',
  char_hanzo_ame:'Hanzō of the Salamander blocks the Rain-country road with his poison and his name.',char_third_raikage:'The Third Raikage’s lightning-clad vanguard hits the line.',
  char_minato_namikaze:'Minato Namikaze, the Yellow Flash, appears and vanishes among the lines.',char_a_yotsuki:'A of Kumo crashes through the defenders like a thunderclap.',
  char_jiraiya:'Jiraiya of the toads opens a gap in the line.',char_tsunade_senju:'Tsunade’s fists crack the earth.',char_orochimaru:'Orochimaru’s snakes slither through the camp.',
  char_sakumo_hatake:'Sakumo Hatake’s white blade flashes through the night.',char_kakashi_hatake:'Kakashi, the young genius, takes the lead.',char_obito_uchiha:'Obito Uchiha charges in with unexpected courage.',char_rin_nohara:'Rin Nohara’s medical field unit trails the strike team.'};
  return m[c.id]||(c.name+' of '+vname(c.village)+' leads the attack.');}
function wMission(w,foe){if(typeof addMerit==='function')addMerit(1); // p2d: war missions give merit
  var rk=RANK_IDX[S.rank]>=4?'A':RANK_IDX[S.rank]>=3?'B':'C';
  var en=(foe&&foe.id&&CHAR[foe.id]&&typeof stEnemy==='function')?stEnemy(foe.name,foe.id,rk):genEnemy(rk);
  if(foe&&foe.name){en.name=foe.name+' ('+vname(foe.village)+')';}
  else if(!en.canon||w.id==='ww1'){if(w.id==='ww1'&&en.canon){en.canon=0;delete en.cid;}var nm=typeof foe==='string'?foe:pickA(w.id==='ww1'?WW1_FOES:(WW_FOES[w.id]||WW1_FOES));en.name=(en.tough?'Veteran ':'')+nm;}
  wFight({kind:'mission',title:'⚔️ War mission — '+en.name,enemy:en,lethal:true,deathChance:0.03,onEnd:function(res){
    if(!S.alive)return;
    if(res==='win'){missionSuccess(rk);S.rep+=2;log('⚔️ War mission won for your village ('+w.n+').','good');}
    else{injure(pickA(['deep cut','broken arm','cracked ribs','chakra exhaustion']),1,ri(8,20));wHurt(15);log('⚔️ The war mission went badly. You barely made it back.','bad');}}});}
function wPickEvent(w,y){var v=S.village,fs=wFoes(w,y,v),al=wAllies(w,y,v);
  if(w.id==='ww1'){var e1=pickA(W_EV1.concat(W_EV));return {e:e1,foe:e1.foe||null,who:''};}
  var named=fs.length&&R()<0.6?pickA(fs):null;
  if(named)return {e:{t:'Facing '+named.name,x:wFoeText(named,y),a:'Meet them head-on',b:'Guard the supply line'},foe:named,who:al.length?' On our side: '+al.map(function(c){return c.name;}).join(', ')+'.':''};
  var e2=pickA(W_EV);return {e:e2,foe:null,who:al.length?' On our side: '+al.map(function(c){return c.name;}).join(', ')+'.':''};}
function wCurrentOrder(w,y){
  return S?.alive&&curYear()===y&&wWarAt(y)?.id===w.id&&
    S.village!=='village_none'&&!(typeof wpPrevented==='function'&&wpPrevented(w.id));
}
function wEvent(w,y,ps){if(typeof addMerit==='function')addMerit(1); // p2d: war events give merit
  var pk=wPickEvent(w,y),e=pk.e,who=pk.who||'';if(ps&&ps.length&&!pk.who&&w.id!=='ww1')who=' At the front: '+ps.map(function(c){return c.name;}).join(', ')+'.';
  wQ({stillValid:()=>wCurrentOrder(w,y)&&wtCanAct()&&(!pk.foe?.id||!TL[pk.foe.id]||WLEDGER.actorStatus(pk.foe.id,S,y).available),title:'⚔️ '+e.t,tag:w.n,text:e.x+who,choices:[
    {text:e.a+' (war mission)',fn:function(){wMission(w,pk.foe);}},
    {text:e.b,fn:function(){S.rep+=1;if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+1,0,100);log('🛡️ '+e.t+': you did your part away from the fighting.','info');}}]});}
function wCasualties(w,y){var mu=S.war.mu&&S.war.mu.y===y?S.war.mu.m:1,pc=0.05*mu; // Hokage choices scale this year's losses
  S.family.forEach(function(f){if(!f.alive||f.cc||f.age<16||f.age>60||R()>=pc)return;f.alive=false;wHurt(Math.max(35,Math.round((f.rel||50)*0.6)));
    log('🕯️ Your '+String(f.role||'relative').toLowerCase()+' '+f.name+' fell in the '+w.n+'.','bad');if(f.mk&&S.mk&&typeof emsOffer==='function')emsOffer(f);});
  if(RANK_IDX[S.rank]>=2){S.war.squad=S.war.squad.filter(function(m){return m.alive;});
    var sqEx=(S.family||[]).map(function(f){return f.charId;}).filter(Boolean).concat(S.war.squad.map(function(m){return m.cid;}).filter(Boolean));
    if(S.partner&&S.partner.charId)sqEx.push(S.partner.charId);
    while(S.war.squad.length<2){
      var sc=typeof pickCanon==='function'&&S.village!=='village_none'?pickCanon({village:S.village,minAge:14,maxAge:62,allowKage:false,excludeIds:sqEx}):null;
      if(sc){sqEx.push(sc.id);S.war.squad.push({n:sc.name,cid:sc.id,alive:1});}
      else S.war.squad.push({n:wName(sqEx),alive:1});
    }
    S.war.squad.forEach(function(m){if(R()<pc){m.alive=0;wHurt(30);log('🕯️ Your squadmate '+m.n+' was killed in the '+w.n+'.','bad');}});}
  Object.keys(S.npc||{}).forEach(function(id){var n=S.npc[id],t=typeof TL!=='undefined'&&TL[id],c=CHAR[id];
    if(!c||!t||t[1]!==y||!(n.st==='friend'||(n.rel||0)>=40))return;if(S.saved&&S.saved[id]!=null)return;if(S.killed&&S.killed[id]!=null&&S.killed[id]<y)return;wHurt(35);log('🕯️ Your friend '+c.name+' fell during the '+w.n+'.','bad');});
}
function wGraduate(w){if(S.rank!=='student'||(typeof isGraduated==='function'&&isGraduated(S)))return false;if(typeof graduatePlayer==='function')return graduatePlayer({reason:'war',warEarly:true,why:'With the '+w.n+' raging, the Academy graduates you early at age '+S.age+'.'});S.war.early=1;promote('genin','With the '+w.n+' raging, the Academy graduates you early at age '+S.age+'.');S.examTried=0;return true;}
function wEarlyOffer(w,y){S.war.offer=y;wQ({stillValid:()=>wCurrentOrder(w,y)&&S.rank==='student'&&!isGraduated(S)&&S.age>=6&&S.age<RANK_RULES.genin.age,title:'🏫 Graduate early?',tag:w.n,text:'The '+w.n+' needs every shinobi. The Academy offers to graduate you now, at age '+S.age+', instead of at '+RANK_RULES.genin.age+'.',
  choices:[{text:'Graduate early',fn:function(){wGraduate(w);}},{text:'Stay in the Academy',fn:function(){log('🏫 You stay in the Academy a while longer.','info');}}]});}
/* ---- Kage decisions: any player holding their village's Kage seat; saved in S.wars[id] ---- */
function wKageTitle(v){v=v||(S&&S.village);return (VILLAGES[v]&&VILLAGES[v].kage)||'Kage';}
function wVShort(v){v=v||(S&&S.village);return v==='village_konoha'?'Konoha':vname(v);}
function wIsHokage(){return !!(S&&S.alive&&S.village&&S.village!=='village_none'&&window.P4&&P4.playerKage&&P4.playerKage(S.village));}
function wRec(w){if(!S.wars||typeof S.wars!=='object'||Array.isArray(S.wars))S.wars={};var b=wBase(w.id);
  if(!S.wars[w.id])S.wars[w.id]={e:b.ce,out:'canon',dy:-1,d:[],lines:{}};return S.wars[w.id];}
var W_OUT={peace:'in a peace negotiated by the Hokage',victory:'in a Konoha victory',prolonged:'after dragging on longer than expected'};
function wOutText(o){if(!o||!o.out)return '';if(o.out==='peace')return 'in a peace negotiated by the '+(o.kt||'Hokage');if(o.out==='victory')return 'in a '+(o.vn||'Konoha')+' victory';return W_OUT[o.out]||'';}
function wStanding(n){if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+n,0,100);}
/* kind: peace | offensive | strike | defend. Returns the outcome record (rec.e = new end year). Randomness only via R(). */
function wDecide(id,kind,y){var b=wBase(id);if(!b||!S||!S.alive)return null;y=y==null?curYear():y;wEnsure(S);
  var rec=wRec(b),cur=wEff(b),cap=wCap(b),oldE=cur.e,kt=wKageTitle(),vn=wVShort(),txt='',ok;rec.dy=y;rec.kt=kt;rec.vn=vn;rec.d.push({y:y,k:kind});
  function say(t,c){rec.lines[y]=t;log(t,c||'info');}
  if(kind==='peace'){ok=R()<clamp(0.3+Math.min(0.3,(S.rep||0)/300)+(oldE-y<=1?0.2:0),0.2,0.85);
    if(ok){rec.e=y;rec.out='peace';S.rep+=5;wStanding(4);say('🏛️ As '+kt+' you negotiate peace: the '+b.n+' ends this year'+(oldE>y?', '+(oldE-y)+' year(s) early.':'.'),'good');}
    else{S.rep=Math.max(0,S.rep-2);say('🏛️ The peace talks of the '+b.n+' collapse. The fighting goes on.','bad');}
    S.war.mu={y:y,m:1};}
  else if(kind==='offensive'){ok=R()<clamp(0.45+(S.level||1)/200,0.4,0.7);S.war.mu={y:y,m:2};
    if(ok){rec.e=Math.max(y,oldE-ri(1,2));rec.out=rec.e<oldE?'victory':rec.out;S.rep+=4;wStanding(3);wHurt(6);say('🏛️ Your offensive breaks the enemy line; the '+b.n+(rec.e<oldE?' will end '+(oldE-rec.e)+' year(s) sooner.':' turns in your favour.'),'good');}
    else{rec.e=Math.min(cap,oldE+1);rec.out=rec.e>oldE?'prolonged':rec.out;wHurt(12);wStanding(-3);say('🏛️ The offensive stalls with heavy losses; the '+b.n+(rec.e>oldE?' drags on another year.':' continues.'),'bad');}}
  else if(kind==='strike'){ok=R()<0.55;S.war.mu={y:y,m:1};
    if(ok){rec.e=Math.max(y,oldE-1);rec.out=rec.e<oldE?'victory':rec.out;S.rep+=3;say('🏛️ Your strike team hits the enemy command'+(rec.e<oldE?'; the '+b.n+' ends a year sooner.':'.'),'good');}
    else{S.rep=Math.max(0,S.rep-1);wHurt(8);say('🏛️ The strike team is caught deep in enemy ground and few return.','bad');}}
  else{S.war.mu={y:y,m:0.3};S.rep+=1;wStanding(2);say('🏛️ You pull the defences tight around the village. Losses stay low this year.','info');}
  rec.e=Math.max(y,Math.min(rec.e,cap));
  if(rec.e===b.ce&&rec.out!=='peace')rec.out='canon';
  return rec;}
function wOfferDecision(w,y){var left=w.e-y,rec=wRec(w),kt=wKageTitle(),vn=wVShort();rec.dy=y;
  wQ({stillValid:()=>wCurrentOrder(w,y)&&wIsHokage()&&kt===wKageTitle(),title:'🏛️ '+kt+' decision',tag:w.n,text:'Year '+y+' of the '+w.n+'. As '+kt+' you set '+vn+'’s course. '+(left>0?'The war could last '+left+' more year'+(left===1?'':'s')+'.':'This is the war’s last year.')+' Your choice may change how, and when, it ends.',choices:[
    {text:'Negotiate peace',fn:function(){wDecide(w.id,'peace',y);}},
    {text:'Push an offensive',fn:function(){wDecide(w.id,'offensive',y);}},
    {text:'Send a strike team',fn:function(){wDecide(w.id,'strike',y);}},
    {text:'Defend the village',fn:function(){wDecide(w.id,'defend',y);}}]});}
function warsYear(){
  if(!S||!S.alive)return;wEnsure(S);var y=curYear(),w=wWarAt(y),st=S.war;
  if(!w){if(st.on){log('🕊️ The '+st.on+' is over.','good');st.on=null;}return;}
  if(st.on!==w.n){st.on=w.n;log('⚔️ Year '+y+': the '+w.n+' breaks out.','bad');}
  else log('⚔️ Year '+y+': the '+w.n+' goes on (year '+(y-w.s+1)+' of '+(w.e-w.s+1)+').','bad');
  if(wIsHokage()){var o=wOv(w.id);if(!o||o.dy!==y)wOfferDecision(w,y);w=wWarAt(y)||w;} // a headless pick may already have changed the end year
  if(S.rank==='student'&&!(typeof isGraduated==='function'&&isGraduated(S))&&S.age>=6&&S.age<RANK_RULES.genin.age&&st.offer!==y)wEarlyOffer(w,y); // spec: during war you can graduate early
  wCasualties(w,y);
  if(S.alive&&RANK_IDX[S.rank]>=2&&st.ev!==y&&R()<0.75*(typeof wyBoost==='function'?wyBoost():1)){st.ev=y;wEvent(w,y,wParticipants(y,S.village));}
}
/* "World this year": war start/end (with the Hokage's changed outcome), ongoing, the player Hokage's decision, canon-cast flavour */
warLines=function(y){var L=[],ws=WARS.map(function(w){var b=null;WW_LIST.forEach(function(x){if(x.n===w.n)b=x;});return b?wEff(b):w;}),war=null;
  ws.forEach(function(w){if(y>=w.s&&y<=w.e)war=w;});
  ws.forEach(function(w){if(y===w.s)L.push('⚔️ '+w.n+' breaks out.');if(y===w.e){var o=w.id?wOv(w.id):null,why=o&&wOutText(o);L.push('🕊️ '+w.n+' ends'+(why?' '+why:'')+'.');}});
  if(war&&y!==war.s&&y!==war.e)L.push('⚔️ '+war.n+': ongoing.');if(!war)L.push('☮️ No great war is being fought.');
  if(war&&war.id){var o2=wOv(war.id);if(o2&&o2.lines&&o2.lines[y])L.push(o2.lines[y]);
    WW_YLINES.forEach(function(l){if(l.w===war.id&&l.y===y&&(!l.ids||l.ids.every(function(i){return wCanonAlive(i,y);})))L.push('📰 '+l.t);});}
  return L;};
window.warsYear=warsYear;
window.SLWars={list:WW_LIST,at:wWarAt,ensure:wEnsure,year:warsYear,participants:wParticipants,casualties:wCasualties,graduate:wGraduate,earlyOffer:wEarlyOffer,event:wEvent,mission:wMission,
  spy:function(f){wSpy=f||null;},decide:wDecide,offer:wOfferDecision,isHokage:wIsHokage,allies:wAllies,foes:wFoes,cap:wCap,mapEra:wMapEra,foeNames:{ww1:WW1_FOES,ww2:WW_FOES.ww2,ww3:WW_FOES.ww3},cast:WW_CAST};
