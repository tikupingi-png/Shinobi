/* ---------- warmode.js (release 1): enemy Kage boss fights in the Shinobi World Wars ----------
   Inlined by the bundler (WARMODE placeholder, after the last module). Shares S, D, CHAR, VILLAGES, RANK_IDX, log, queueModal, fight, die, injure,
   curYear, kageOf, vname, clamp, ri, R, pickA, avgStat, MKU (game.js / combat.js). Does not edit combat.js, wars.js, politics.js or jutsu data.
   During a war, a high-rank player (Special Jōnin+) or a Kage leading from the front may face the enemy Kage (canon holder via kageOf, scaled by
   window.CA if present): 3 phases, a scene between each, retreat or press on, real death risk. Outcomes: kill (legendary title, enemy revenge
   raids later), capture (S.captives, handled by release 2), escape (lifelong rival in S.rivals with later encounters).
   State (lazy, old saves fine): S.wm={by:lastBossYear,rev:{village:year},revY,rivY,score:{warName:n},n}, S.titles:[str], S.rivals:[{id,name,title,v,y,n,last,done}], S.captives:[{id,name,title,v,y,war}].
   window.WM = API for Tum's war map / Kage take-the-field. */
var WM_FOES={ww1:['village_iwa','village_kumo','village_kiri','village_suna'],ww2:['village_iwa','village_kumo','village_kiri','village_suna'],ww3:['village_iwa','village_kumo']};
var WM_STAT={offer:0,boss:0,kill:0,capture:0,escape:0,retreat:0,death:0,revenge:0,rival:0,rivalEnd:0};
var wmSpy=null;function wmQ(m){if(wmSpy)wmSpy(m);queueModal(m);}
function wmN(x,d){x=Number(x);return isFinite(x)?x:d;}
function wmoEnsure(s){s=s||S;if(!s||typeof s!=='object')return s;
  var w=s.wm;if(!w||typeof w!=='object'||Array.isArray(w))w=s.wm={};
  w.by=wmN(w.by,-999);w.revY=wmN(w.revY,-999);w.rivY=wmN(w.rivY,-999);w.n=wmN(w.n,0);
  if(!w.rev||typeof w.rev!=='object'||Array.isArray(w.rev))w.rev={};Object.keys(w.rev).forEach(function(k){if(!isFinite(Number(w.rev[k])))delete w.rev[k];else w.rev[k]=Number(w.rev[k]);});
  if(!w.score||typeof w.score!=='object'||Array.isArray(w.score))w.score={};Object.keys(w.score).forEach(function(k){w.score[k]=wmN(w.score[k],0);});
  if(!Array.isArray(s.titles))s.titles=[];s.titles=s.titles.filter(function(t){return typeof t==='string';});
  if(!Array.isArray(s.rivals))s.rivals=[];s.rivals=s.rivals.filter(function(r){return r&&typeof r==='object'&&typeof r.name==='string';});
  s.rivals.forEach(function(r){r.n=wmN(r.n,0);r.y=wmN(r.y,0);r.last=wmN(r.last,r.y);});
  if(!Array.isArray(s.captives))s.captives=[];s.captives=s.captives.filter(function(c){return c&&typeof c==='object'&&typeof c.name==='string';});
  return s;}
function wmWar(y){return window.SLWars&&SLWars.at?SLWars.at(y==null?curYear():y):null;}
function wmIsKage(){return !!(S&&window.P4&&P4.playerKage&&P4.playerKage(S.village));}
function wmEligible(){return !!(S&&S.alive&&S.age>=14&&(wmIsKage()||(RANK_IDX[S.rank]||0)>=4));}
function wmScore(n){var w=wmWar();if(!w)return;S.wm.score[w.n]=wmN(S.wm.score[w.n],0)+n;}
function wmFoes(w){var L=(w&&WM_FOES[w.id])||WM_FOES.ww1;return L.filter(function(v){return v!==S.village&&VILLAGES[v];});}
/* the enemy leader: the canon Kage of that village this year (kageOf), else a nameless Kage; one the player already killed is replaced */
function wmBossOf(v,y){y=y==null?curYear():y;var V=VILLAGES[v]||{n:v,kage:'Kage'},k=null;try{k=typeof kageOf==='function'?kageOf(v,y):null;}catch(e){k=null;}
  var c=k&&k.c,killed=c&&S.killed&&typeof S.killed==='object'&&S.killed[c.id]!=null;
  if(c&&!killed)return {id:c.id,name:c.name,title:k.title||V.kage,v:v,tier:c.tier||'S',techs:(c.techs||[]).filter(function(t){return D.techs[t];}),kg:c.kg||[]};
  var sub=typeof pickCanon==='function'?(pickCanon({village:v,minTier:'A',minAge:22,allowKage:false,year:y})||pickCanon({village:v,minAge:20,allowKage:false,year:y})):null;
  if(sub)return {id:sub.id,name:sub.name,title:V.kage||'Kage',v:v,tier:sub.tier||'S',techs:(sub.techs||[]).filter(function(t){return D.techs[t];}),kg:sub.kg||[]};
  return {id:null,name:'The '+(V.kage||'Kage')+' of '+(V.n||v),title:V.kage||'Kage',v:v,tier:'S',techs:[],kg:[]};}
function wmPow(b,y){var f=1;if(b.id&&window.CA){try{f=CA.fine?CA.fine(b.id,y):CA.power(b.id,y);}catch(e){f=1;}}f=wmN(f,1);return clamp(f,0.4,1);}
function wmEnemy(b,ph){var y=curYear(),f=wmPow(b,y),av=S.stats&&typeof avgStat==='function'?wmN(avgStat(),50):50;
  var en={name:b.name+' ('+b.title+')',lv:Math.max(1,Math.round((wmN(S.level,1)-4+ph)*f)),tier:'S',base:clamp(Math.round((av-8+2*ph)*f),10,100),techs:b.techs.slice(),kg:b.kg.slice(),dmgBonus:-0.45+0.05*ph,boss:1};
  if(b.id&&typeof MKU!=='undefined'&&MKU.canon){try{var m=MKU.canon(b.id);if(m&&m.length)en.mku=m;}catch(e){}}
  return en;}
var WM_SCENE=[
  function(b){return b.name+' steps onto the battlefield. The air goes still; even veterans back away. "So '+vname(S.village)+' sends you."';},
  function(b){return 'Bloodied but standing, '+b.name+' discards restraint. Chakra floods the field and the ground cracks under you both.';},
  function(b){return b.name+' is breathing hard, one arm useless. "Finish it, then — if you can." This is the last exchange.';}];
/* the boss fight: phase 1..3. opts.from = 'event' | 'field' (Tum's take-the-field) | 'smoke'. Returns false if no fight can start. */
function wmBoss(v,opts){if(!S||!S.alive)return false;wmoEnsure(S);opts=opts||{};var y=curYear(),w=wmWar(y);
  if(!opts.force&&(!w||!wmEligible()))return false;var vs=v&&VILLAGES[v]&&v!==S.village?v:pickA(wmFoes(w).length?wmFoes(w):['village_iwa']);
  if(vs===S.village)return false;var b=wmBossOf(vs,y),war=w?w.n:'war';S.wm.by=y;S.wm.n++;WM_STAT.boss++;
  log('👑 You face '+b.name+', '+b.title+' of '+vname(vs)+', on the battlefield ('+war+').','bad');
  function phase(ph){if(!S.alive)return;
    var ch=ph===1?[{text:'⚔️ Face '+b.name,fn:function(){go(ph);}},{text:'🏃 Fall back before it starts',fn:function(){wmRetreat(b,0);}}]
                 :[{text:'⚔️ Press on (phase '+ph+'/3)',fn:function(){go(ph);}},{text:'🏃 Retreat while you can',fn:function(){wmRetreat(b,ph-1);}}];
    wmQ({title:'👑 '+b.title+' — phase '+ph+'/3',tag:war,text:WM_SCENE[ph-1](b)+(ph>1?'\n\nHealth: '+Math.round(wmN(S.health,0))+'/100. Pressing on risks your life.':''),choices:ch});}
  function go(ph){var en=wmEnemy(b,ph),sp={kind:'duel',rank:'S',title:'👑 '+b.title+' — phase '+ph+'/3: '+b.name,enemy:en,lethal:true,deathChance:0,noKS:true,wm:{ph:ph,b:b},
      onEnd:function(res){if(!S.alive)return;
        if(res==='win'){wmScore(1);if(ph<3)return phase(ph+1);return wmFinal(b);}
        if(res==='lose'){var dc=0.12+0.08*ph;if(R()<dc){WM_STAT.death++;die('Killed by '+b.name+', '+b.title+' of '+vname(b.v)+', in the '+war);return;}
          injure(pickA(['shattered ribs','chakra burns','crushed arm','deep sword wound']),ri(1,3),ri(10,25));if(S.trauma!=null)S.trauma=clamp(wmN(S.trauma,0)+10,0,100);
          log('👑 '+b.name+' beats you down and leaves you for dead. You crawl back to your lines.','bad');wmScore(-1);return wmEscape(b,'beat you and withdrew');}
        wmRetreat(b,ph);}};
    if(wmSpy)wmSpy({combatSpec:sp});fight(sp);}
  phase(1);return b;}
function wmRetreat(b,ph){WM_STAT.retreat++;wmScore(-1);log('🏃 You pull back from '+b.name+(ph?' after '+ph+' phase(s).':' before the clash.'),'info');
  if(ph>0)wmEscape(b,'survived your duel');}
function wmFinal(b){wmQ({title:'👑 '+b.name+' is beaten',tag:b.title+' of '+vname(b.v),text:b.name+' kneels in the mud, unable to stand. Every shinobi on the field is watching you.',choices:[
  {text:'🗡️ Kill the '+b.title,fn:function(){if(R()<0.85)wmOutcome('kill',b);else{log('💨 At the last instant '+b.name+' vanishes in a substitution.','bad');wmOutcome('escape',b);}}},
  {text:'⛓️ Take the '+b.title+' prisoner',fn:function(){if(R()<0.75)wmOutcome('capture',b);else{log('💨 '+b.name+'’s guards break through and drag their Kage away.','bad');wmOutcome('escape',b);}}}]});}
function wmEscape(b,why){return wmOutcome('escape',b,why);}
/* kind: kill | capture | escape. Public so the war map / tests can resolve a boss directly. */
function wmOutcome(kind,b,why){if(!S)return null;wmoEnsure(S);var y=curYear(),w=wmWar(y),war=w?w.n:'war';b=b||wmBossOf(pickA(wmFoes(w)),y);var vn=vname(b.v);
  if(kind==='kill'){WM_STAT.kill++;var t='Kage-slayer — Bane of '+vn;if(S.titles.indexOf(t)<0)S.titles.push(t);S.rep=wmN(S.rep,0)+15;
    if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+6,0,100);S.wm.rev[b.v]=y;wmScore(4);
    if(b.id){if(!S.killed||typeof S.killed!=='object')S.killed={};S.killed[b.id]=y;if(S.npc&&S.npc[b.id])S.npc[b.id].dead=y;}
    log('🏆 You killed '+b.name+', '+b.title+' of '+vn+'. Your name becomes legend: “'+t+'”. '+vn+' will want revenge.','good');}
  else if(kind==='capture'){WM_STAT.capture++;S.captives.push({id:b.id,name:b.name,title:b.title,v:b.v,y:y,war:war});S.rep=wmN(S.rep,0)+10;
    if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+4,0,100);wmScore(3);
    log('⛓️ You captured '+b.name+', '+b.title+' of '+vn+', alive. '+(wmIsKage()?'Their fate is yours to decide.':'They are handed over to your Kage.'),'good');}
  else{WM_STAT.escape++;var r=S.rivals.filter(function(x){return x.name===b.name&&!x.done;})[0];
    if(!r){r={id:b.id,name:b.name,title:b.title,v:b.v,y:y,n:0,last:y};S.rivals.push(r);}
    log('😠 '+b.name+' '+(why||'escaped')+'. From now on, the '+b.title+' of '+vn+' is your lifelong rival.','bad');}
  return kind;}
/* yearly: boss offer in wartime, revenge raids after a Kage kill, rival encounters */
function wmYear(){if(!S||!S.alive)return;wmoEnsure(S);var y=curYear(),w=wmWar(y);
  if(w&&wmEligible()&&S.wm.by!==y&&R()<(wmIsKage()?0.3:0.18)){var vs=pickA(wmFoes(w)),b=wmBossOf(vs,y);WM_STAT.offer++;S.wm.by=y;
    wmQ({title:'👑 The enemy Kage takes the field',tag:w.n,text:(wmIsKage()?'Your scouts report '+b.name+' leading '+vname(vs)+'’s main force in person. As Kage you could meet them yourself.':b.name+', '+b.title+' of '+vname(vs)+', has broken through the front. Only someone of your rank can stop them.'),choices:[
      {text:'⚔️ Challenge '+b.name,fn:function(){S.wm.by=-999;wmBoss(vs);}},{text:'🛡️ Hold your position',fn:function(){log('🛡️ You let '+b.name+' pass and hold your sector.','info');}}]});return;}
  var rv=Object.keys(S.wm.rev).filter(function(v){return y-S.wm.rev[v]>=1&&y-S.wm.rev[v]<=12;});
  if(rv.length&&S.wm.revY!==y&&S.age>=14&&R()<0.12){var v=pickA(rv),en=typeof canonEnemy==='function'?canonEnemy('A',{strict:1,village:v,minTier:'A',minAge:18,allowKage:false}):(typeof genEnemy==='function'?genEnemy('A'):{name:'Assassin',lv:S.level,base:50});S.wm.revY=y;WM_STAT.revenge++;
    en.name=en.canon?(en.name+' ('+vname(v)+')'):(vname(v)+' avenger: '+en.name);var sp={kind:'mission',title:'🗡️ Revenge raid from '+vname(v),enemy:en,lethal:true,deathChance:0.05,deathCause:'Killed by '+vname(v)+' avengers',noKS:true,
      onEnd:function(res){if(!S.alive)return;if(res==='win'){S.rep=wmN(S.rep,0)+2;log('🗡️ You cut down the '+vname(v)+' avengers sent for the Kage-slayer.','good');}else log('🗡️ '+vname(v)+' avengers nearly had you. They will be back.','bad');}};
    wmQ({title:'🗡️ '+vname(v)+' wants revenge',text:'Shinobi from '+vname(v)+' have come for the one who killed their Kage.',choices:[{text:'Fight them',fn:function(){if(wmSpy)wmSpy({combatSpec:sp});fight(sp);}},{text:'Go into hiding for a while',fn:function(){S.happiness=clamp(wmN(S.happiness,50)-5,0,100);log('🗡️ You lie low until the '+vname(v)+' hunters move on.','info');}}]});return;}
  var live=S.rivals.filter(function(r){if(r.done)return false;if(r.id&&typeof canonAlive==='function'&&!canonAlive(r.id,y)){r.done='died';log('🕯️ Your rival '+r.name+' has died. The feud dies with them.','info');return false;}return y-r.last>=1;});
  if(live.length&&S.wm.rivY!==y&&S.age>=14&&R()<0.05){var r=pickA(live);S.wm.rivY=y;r.last=y;WM_STAT.rival++;var b=wmBossOf(r.v,y);if(b.name!==r.name)b={id:r.id,name:r.name,title:r.title,v:r.v,tier:'S',techs:[],kg:[]};
    var en2=wmEnemy(b,2);var sp2={kind:'duel',rank:'S',title:'😠 Rival: '+r.name,enemy:en2,lethal:true,deathChance:0.06,deathCause:'Killed by your lifelong rival '+r.name,noKS:true,
      onEnd:function(res){if(!S.alive)return;if(res==='win'){r.n++;S.rep=wmN(S.rep,0)+3;if(r.n>=3){r.done='beaten';WM_STAT.rivalEnd++;log('😠 You beat '+r.name+' for the third time. They finally bow out of your life.','good');}else log('😠 You win this round against your rival '+r.name+' ('+r.n+'/3).','good');}
        else log('😠 Your rival '+r.name+' gets the better of you this time.','bad');}};
    wmQ({title:'😠 '+r.name+' returns',text:'Your lifelong rival, the '+r.title+' of '+vname(r.v)+', has tracked you down. "We have unfinished business."',choices:[{text:'⚔️ Fight',fn:function(){if(wmSpy)wmSpy({combatSpec:sp2});fight(sp2);}},{text:'Walk away',fn:function(){S.rep=Math.max(0,wmN(S.rep,0)-1);log('😠 You refuse '+r.name+'’s challenge. They will be back.','info');}}]});}
}
if(typeof warsYear==='function'&&!warsYear.wmo){var wmWY0=warsYear;warsYear=function(){wmWY0();try{wmYear();}catch(e){if(window.WM_DEBUG)throw e;}};warsYear.wmo=1;window.warsYear=warsYear;}
window.WM={ensure:wmoEnsure,eligible:wmEligible,isKage:wmIsKage,bossOf:wmBossOf,enemy:wmEnemy,kageBoss:wmBoss,outcome:wmOutcome,
  capture:function(b){return wmOutcome('capture',b);},year:wmYear,foes:wmFoes,stat:WM_STAT,spy:function(f){wmSpy=f||null;}};
/* v0.2.33 adapter: war map (warfoes.js) calls WM.kageBoss(village,{f,p},{war,year}); warmode's form is kageBoss(village,{force}).
   Map the war-map call: the enemy Kage takes the field only when that front is Collapsing (strength < 20). Guarded: any other call goes straight through. */
if(window.WM&&WM.kageBoss&&!WM.kageBoss.wmapAdapter){var wmKB0=WM.kageBoss;
  WM.kageBoss=function(v,a,b){
    if(a&&(a.f||a.p)&&!a.force){try{var n=S&&S.wmap&&S.wmap.s?S.wmap.s[v]:null;if(typeof n==='number'&&n<20&&S.alive&&(!S.wm||S.wm.by!==curYear()))return wmKB0(v,{});}catch(e){}return false;}
    return wmKB0.apply(this,arguments);};
  WM.kageBoss.wmapAdapter=1;}
