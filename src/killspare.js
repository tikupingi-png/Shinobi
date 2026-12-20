/* ---------- Kill or Spare + ANBU entrance mission ----------
   Inlined into game.js by the bundler (KS placeholder, after MKU). Shares S, log, queueModal, fight, genEnemy, gainXP, addMerit, canonAlive, charMeetable, TL, CHAR, npc, curYear.
   After a won, non-spar fight against a person, combat.finish() calls KS.after(c), which queues a Kill / Spare modal.
   State (all optional, old saves load as-is): S.killed {canonId: year of death}, S.ks {mercy, kills, crimes, sp:[{n,id,y,f,ret}], ent:{next,inv,invY,tries,pass}}.
   Killed canon characters are hidden by wrapping canonAlive / charMeetable / worldLines (no edits to politics, wars, mkuniq or the buff code). */
function ksN(v,d){v=Number(v);return isFinite(v)?v:d;}
function ksEnsure(s){s=s||S;if(!s)return s;
  if(!s.killed||typeof s.killed!=='object'||Array.isArray(s.killed))s.killed={};
  if(!s.ks||typeof s.ks!=='object'||Array.isArray(s.ks))s.ks={};
  var k=s.ks;k.mercy=Math.max(0,ksN(k.mercy,0));k.kills=Math.max(0,ksN(k.kills,0));k.crimes=Math.max(0,ksN(k.crimes,0));if(!Array.isArray(k.sp))k.sp=[];
  if(!k.ent||typeof k.ent!=='object')k.ent={};var e=k.ent;e.next=ksN(e.next,0);e.invY=ksN(e.invY,-99);e.tries=Math.max(0,ksN(e.tries,0));e.pass=e.pass?1:0;
  s.trauma=clamp(ksN(s.trauma,0),0,100);return s;}
function ksTr(n){S.trauma=clamp(ksN(S.trauma,0)+n,0,100);}
function ksSt(n){if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+n,0,100);}
function ksRep(n){S.rep=Math.max(0,ksN(S.rep,0)+n);}
/* canon characters who must survive a canon event stay spare-only: anyone who dies later in canon, S-tier survivors before the Fourth War, and the sitting Kage */
function ksProt(cid){if(!cid)return false;var t=TL[cid],c=CHAR[cid],y=curYear();if(!t)return false;
  if(t[1]<999&&y<t[1])return true;if(t[1]>=999&&c&&c.tier==='S'&&y<80)return true;try{if(isVillageKage(cid))return true;}catch(e){}return false;}
function ksInfo(c){var sp=c.spec||{},en=sp.enemy||{},ko=sp.ko||null,cid=en.cid||sp.srk||null;
  var ctx=ko?'ko':/War mission/.test(sp.title||'')?'war':sp.kind==='feud'?'feud':sp.kind==='duel'?'duel':'mission';
  return {en:en,cid:cid,ko:ko,ctx:ctx,vic:en.civ?'civ':en.ally?'ally':'foe',rk:en.tier||rankOfLevel(en.lv||1),only:!!(sp.spareOnly||(cid&&isVillageKage(cid))||((en.civ||en.ally)&&ksProt(cid)))};}
function ksAfter(c){
  if(!S||!S.alive||S.health<=0||!c||c.spar||c.res!=='win')return;var sp=c.spec||{},en=sp.enemy;if(!en||en.beast||sp.noKS)return;
  ksEnsure();var o=ksInfo(c);if(c.outcomeQueued||ksUnavailable(o.cid))return;
  c.outcomeQueued=true;queueModal(ksModal(c,o));}
function ksUnavailable(id){return !!(id&&((S.killed&&S.killed[id]!=null)||(S.hx&&S.hx.dead&&S.hx.dead[id]!=null)||(S.npc&&S.npc[id]&&S.npc[id].dead!=null&&S.npc[id].dead!==false)||(S.captives||[]).some(function(p){return !p.gone&&(p.id===id||p.cid===id);}))); }
function ksModal(c,o){
  var en=o.en,txt=en.name+' lies beaten at your feet.',ch=[];
  if(o.ko)txt+='\n📜 Kill order: killing completes the mission. Sparing counts as failure.';
  else if(S.anbu)txt+='\n🎭 In the ANBU, killing is expected. No penalty.';
  else if(o.vic!=='foe')txt+='\n⚠️ '+(o.vic==='civ'?'A civilian.':'An ally.')+' Killing is a crime with a heavy penalty.';
  else if(o.ctx==='war')txt+='\n⚔️ War: your village expects results.';
  else txt+='\nKilling weighs on you (trauma). Mercy raises your name as merciful.';
  if(o.only)txt+='\n🔒 '+en.name+' must survive for now. Only mercy is possible.';
  if(!o.only)ch.push({text:'🗡️ Kill',k:'kill',fn:function(){ksKill(c,o);}});
  ch.push({text:'🕊️ Spare',k:'spare',fn:function(){ksSpare(c,o);}});
  if(!o.only&&!o.ko&&o.vic==='foe'&&o.cid&&srkIsEnemy(CHAR[o.cid])){
    ch.splice(1,0,{text:'⛓️ Take prisoner',k:'capture',fn:function(){srkCapture(o.cid);if(c.lethal)S.kills=Math.max(0,S.kills-1);}});
  }
  ch.forEach(function(x){var run=x.fn;x.fn=function(){if(c.finalOutcome||ksUnavailable(o.cid))return;c.finalOutcome=x.k;run();save();};});
  if((HEADLESS||window.SL_AUTO)&&window.SL_KS){var f=ch.filter(function(x){return x.k===window.SL_KS;});if(f.length)ch=f;}
  return {title:'⚔️ '+en.name+' is beaten',tag:'Kill or Spare',text:txt,choices:ch};}
function ksKill(c,o){
  var en=o.en,lv=en.lv||1,y=curYear(),k=S.ks,a=S.anbu,out='';k.kills++;if(!c.lethal)S.kills++;
  if(o.cid){S.killed[o.cid]=y;var n=npc(o.cid);if(!n.mt){n.met=1;n.mt={how:'slain in battle',y:y};}n.dead=y;if(S.partner&&S.partner.charId===o.cid)S.partner.alive=false;}
  if(o.vic!=='foe'){k.crimes++;ksSt(-15);ksRep(-12);ksTr(12);S.happiness=clamp(S.happiness-15,0,100);S.flags.ksCrime=y;out='A crime: standing -15, reputation -12, trauma +12.';}
  else if(o.ko||a){
    if(o.ko){var ent=o.ko.type==='entrance';gainXP(ent?80:60+lv*3,'Kill order');addMerit(2);ksSt(ent?5:3);if(!ent){S.ryo+=800+lv*40;}out='Kill order completed: bonus XP, merit and standing'+(ent?'.':', +'+fmt(800+lv*40)+' ryō.');}
    else{gainXP(6+lv,'ANBU kill');ksSt(1);out='Sanctioned kill. No penalty.';}}
  else{var bad=o.ctx==='war'?0:o.ctx==='feud'?-1:o.ctx==='duel'?-2:('AS'.indexOf(o.rk)>=0?1:-1);
    if(o.ctx==='war'){ksSt(2);ksRep(1);ksTr(3);}else{ksSt(bad);ksTr(o.ctx==='duel'?6:4);}
    gainXP(6+lv,'Kill');addMerit(1);out='Trauma +'+(o.ctx==='war'?3:o.ctx==='duel'?6:4)+', standing '+(o.ctx==='war'?'+2':(bad>0?'+':'')+bad)+', +1 merit.';}
  log('🗡️ You killed '+en.name+(o.cid?' (dead from year '+y+')':'')+'. '+out,o.vic!=='foe'?'bad':'info');
  if(o.ko&&o.ko.type==='entrance')ksAdmit();}
function ksSpare(c,o){
  var en=o.en,y=curYear(),k=S.ks,r=R(),f=r<0.4?'rival':r<0.7?'ally':r<0.9?'grudge':'';k.mercy++;if(c.lethal)S.kills=Math.max(0,S.kills-1);
  S.happiness=clamp(S.happiness+2,0,100);
  if(o.cid){var kn=npc(o.cid);if(!kn.mt){kn.met=1;kn.mt={how:'spared in battle',y:y};}kn.rel=clamp(kn.rel+8,-100,100);}
  k.sp.push({n:en.name,id:o.cid||'',y:y,f:f,ret:0});if(k.sp.length>20)k.sp.shift();
  if(o.ko){ksRep(-2);ksSt(-4);if(o.ko.type==='entrance')ksReject('You spared the target');
    else{if(S.anbu)S.anbu.missions=Math.max(0,S.anbu.missions-1);log('🎭 You spared '+en.name+' on a kill order. Mission failed: standing -4.','bad');}}
  else{ksRep(1);log('🕊️ You spared '+en.name+'. Mercy +1 ('+k.mercy+').'+(f?' You have not seen the last of them.':''),'good');}}
function ksReject(why){var e=S.ks.ent,y=curYear(),w=ri(1,3);e.next=y+w;e.tries++;ksSt(-1);log('🎭 ANBU entrance mission failed: '+why+'. They will look at you again in '+w+' year'+(w>1?'s':'')+'.','bad');}
function ksAdmit(){var e=S.ks.ent;e.pass=1;if(S.anbu)return;log('🎭 You passed the ANBU entrance mission.','good');if(window.P4&&P4.pickMask)P4.pickMask();}
function ksEligible(){return !!(S&&S.alive&&!S.anbu&&S.age<=40&&window.P4&&P4.canAnbu&&P4.canAnbu(S).ok);}
function ksEntrance(opt){
  if(!S||!S.alive)return false;ksEnsure();var e=S.ks.ent,y=curYear();
  if(!ksEligible()){toast('You do not meet the ANBU requirements.');return false;}
  if(e.next>y){toast('Rejected. Try again in '+(e.next-y)+' year'+(e.next-y>1?'s':'')+'.');return false;}
  var en=(opt&&opt.en)||genEnemy(RANK_IDX[S.rank]>=5?'A':'B');if(!(opt&&opt.en)){en.tough=false;if(!en.canon)en.name=pickA(['Traitor chūnin','Defector','Rogue informant','Missing-nin spy']);}
  fight({kind:'anbu_entrance',title:'🎭 ANBU entrance mission — '+en.name,enemy:en,lethal:true,deathChance:0.02,deathCause:'Killed on the ANBU entrance mission',ko:{type:'entrance'},
    onEnd:function(res){if(res!=='win')ksReject(res==='lose'?'You were beaten':'You did not finish the target');}});
  return true;}
function ksKillOrder(){var a=S&&S.anbu;if(!a||!S.alive)return;var rk=a.rank>=2?'S':'A',en=genEnemy(rk);
  fight({kind:'anbu',title:'🎭 Kill order — '+en.name,enemy:en,lethal:true,deathChance:0.02,deathCause:'Killed carrying out an ANBU kill order',ko:{type:'squad'},
    onEnd:function(res){if(res!=='win')log('🎭 The kill order target slipped away.','info');}});}
function ksDuel(c,n){ksEnsure();var lv=Math.max(1,Math.round(TIER_LV[c.tier||'C']*0.8+S.level*0.2));
  var en={name:c.name,lv:lv,base:TIER_STAT[c.tier||'C'],techs:(c.techs||[]).filter(function(t){return D.techs[t];}),kg:c.kg||[],mku:MKU.canon(c.id),cid:c.id,ally:n.st==='friend'};
  fight({kind:'duel',rank:c.tier||'C',title:'Duel to the death: '+c.name,enemy:en,lethal:true,deathChance:0.1,deathCause:'Killed in a duel with '+c.name,
    onEnd:function(res){n.rel=clamp(n.rel+(res==='win'?-10:-5),-100,100);}});}
function ksCanDuel(x){return !!(S&&S.alive&&(S.age>=12||(RANK_IDX[S.rank]||0)>=2)&&x&&!ksProt(x.id)&&!(S.killed&&S.killed[x.id]!=null));}
function ksNameId(n){n=String(n||'');var h=D.chars.filter(function(c){return n===c.name||n.indexOf(c.name+' (')===0;})[0];return h?h.id:'';} // war missions name canon foes without an id
function ksYear(){
  if(!S||!S.alive)return;ksEnsure();var y=curYear(),k=S.ks,e=k.ent;
  k.sp.forEach(function(s){if(!s.f||s.ret||s.dead||y<s.y+2||R()>=0.07)return;var sid=s.id||ksNameId(s.n);if(sid&&((S.killed&&S.killed[sid]!=null)||(TL[sid]&&!canonAlive(sid,y)))){s.ret=y;s.dead=1;return;} /* v0.2.30: a spared canon foe who has died by now does not return */ s.ret=y;var n=s.id&&CHAR[s.id]&&S.killed[s.id]==null?npc(s.id):null;
    if(s.f==='rival'){if(n){n.st='rival';}log('🔥 '+s.n+', whom you spared, returns as your rival.','info');S.stats.willpower=clamp(S.stats.willpower+1,0,100);}
    else if(s.f==='ally'){if(n){n.st='friend';n.rel=clamp(n.rel+15,-100,100);}log('🤝 '+s.n+' repays your mercy and stands with you.','good');ksRep(1);gainXP(25,'Mercy repaid');}
    else{log('😠 '+s.n+' still holds a grudge against you.','bad');S.happiness=clamp(S.happiness-3,0,100);}});
  if(ksEligible()&&!S.anbuDeclined&&e.next<=y&&y>=e.invY+3&&R()<0.3){e.invY=y;
    queueModal({title:'A white mask is offered',tag:'ANBU',text:'An ANBU officer finds you. Prove yourself: a target under a kill order. Kill it and you are in. Fail or show mercy and you are turned away for a year or more.',
      choices:[{text:'Take the entrance mission',fn:function(){ksEntrance();}},{text:'Not now',fn:function(){S.anbuDeclined=curYear();log('🎭 You turn the officer away. The ANBU will not invite you again. You can still take the entrance mission yourself.','info');}}]});}}
function ksPanelBlock(){
  if(!ksEligible())return '';ksEnsure();var e=S.ks.ent,y=curYear(),cool=e.next>y;
  return '<div class="anbu-ks"><button class="btn" data-ks="entrance"'+(cool?' disabled':'')+'><span>🎭 Take the entrance mission<small>'+(cool?'Rejected. Try again in '+(e.next-y)+' year'+(e.next-y>1?'s':''):'Fight a target under a kill order. Kill it to be admitted. Spare it or lose and you are rejected.')+'</small></span></button></div>';}
/* wiring: wrappers, so politics.js / combat.js bodies stay untouched */
if(typeof canonAlive==='function'&&!canonAlive.ks){var ksCA=canonAlive;canonAlive=function(id,y){var r=ksCA(id,y);if(r&&S&&S.killed){var i=id&&id.id?id.id:id,d=S.killed[i];if(d!=null&&(y==null?curYear():y)>=d)return false;}return r;};canonAlive.ks=1;}
if(typeof charMeetable==='function'&&!charMeetable.ks){var ksCM=charMeetable;charMeetable=function(c,y){var r=ksCM(c,y);if(r&&S&&S.killed){var d=S.killed[c&&c.id||c];if(d!=null&&(y==null?curYear():y)>=d)return false;}return r;};charMeetable.ks=1;}
if(typeof worldLines==='function'&&!worldLines.ks){var ksWL=worldLines;worldLines=function(y){var L=ksWL(y);try{if(S&&S.killed)Object.keys(S.killed).forEach(function(id){if(S.killed[id]===y&&CHAR[id])L.push('🗡️ '+CHAR[id].name+' was killed by you.');});}catch(e){}return L;};worldLines.ks=1;}
if(typeof anbuPanel==='function'&&!anbuPanel.ks){var ksAP=anbuPanel;anbuPanel=function(){var h=ksAP.apply(this,arguments),b=ksPanelBlock();if(b){h=h.replace('You cannot apply — if chosen, a mask is left on your table each year.','Take the entrance mission below, or wait for a mask on your table.');var i=h.lastIndexOf('</section>');h=i>=0?h.slice(0,i)+b+h.slice(i):h+b;}return h;};anbuPanel.ks=1;window.anbuPanel=anbuPanel;}
if(typeof p4anbuRank==='function'&&!p4anbuRank.ks){var ksAR=p4anbuRank;p4anbuRank=function(){var r=ksAR.apply(this,arguments);try{ksKillOrder();}catch(e){}return r;};p4anbuRank.ks=1;} // runs only when an ANBU squad mission succeeded
if(typeof continueAs==='function'&&!continueAs.ks){var ksCO=continueAs;continueAs=function(){var old=S&&S.killed?JSON.parse(JSON.stringify(S.killed)):null,prev=S,r=ksCO.apply(this,arguments);if(old&&S&&S!==prev&&r!==false){S.killed=old;}return r;};continueAs.ks=1;} // the world remembers who you killed
if(!HEADLESS&&typeof document!=='undefined'&&document.addEventListener){document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('[data-ks]'):null;if(!t||!S)return;
  if(t.getAttribute('data-ks')==='entrance'){if(ksEntrance()){save();render();}}});}
window.ksYear=ksYear;
window.KS={ensure:ksEnsure,after:ksAfter,kill:ksKill,spare:ksSpare,info:ksInfo,protectedId:ksProt,canDuel:ksCanDuel,duel:ksDuel,entrance:ksEntrance,eligible:ksEligible,killOrder:ksKillOrder,year:ksYear,admit:ksAdmit,reject:ksReject,panel:ksPanelBlock};
