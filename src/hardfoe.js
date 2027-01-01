/* ---------- Strong enemies and bosses (hardfoe.js, v0.5.221) ----------
   c.hard: 0 ordinary (nothing changes), 1 strong (S-rank), 2 a Kage or a boss.
   They have at least the staying power their name promises, hit harder, answer you after ONE repetition and feint more often. A boss gets up once more.
   Sparring, lessons and fights you can only survive ("outmatched") stay as they were. A war boss comes in three phases (warmode.js), so each phase gets less. */
var HF={floor:[0,.95,1.3],phase:.72,dmg:[1,1.3,1.5],big:1.05,read:[0,.34,.5],feint:[0,.1,.16],wind:.4,
  train:[0,.034,.05],legend:[0,.12,.2]};   // they haven't been idle either: so much more health for every level of your three best trainings, and as much more damage. legend: so much more health for each of your S-rank jutsu, half of it as damage
function hfLevel(spec,c){var en=spec&&spec.enemy;if(!en||spec.spar||spec.lesson||spec.kind==='feud'||c.outmatched)return 0;
  if(cbIsKage(en))return 2;var T='DCBAS',rk=T.indexOf(en.tier||spec.rank||'C'),at=T.indexOf(spec.rank||en.tier||'C');
  if(en.cid&&c.e.maxhp<c.p.maxhp*.3)return 0;                                      // a child who will be famous one day
  return Math.max(rk,at)===4?1:0;}
var _hfNC=newCombat;newCombat=function(spec){var c=_hfNC.apply(this,arguments);c.hard=0;
  try{var h=c.hard=hfLevel(spec,c),e=c.e;if(!h)return c;
    var ph=!!spec.wm,fl=h===2?Math.round(c.p.maxhp*(ph?HF.phase:HF.floor[h])):0,k=fl/Math.max(1,e.maxhp);
    if(k>1){e.maxhp=fl;e.hp=fl;e.start=fl;e.shield=Math.round(e.shield*k);c.ratio=e.maxhp/c.p.maxhp;e.dmgK=(e.dmgK||1)*Math.min(1.7,Math.pow(k,.85));}   // whoever stands longer hits as hard as they stand
    e.dmgK=(e.dmgK||1)*(h===2&&e.maxhp>c.p.maxhp*1.5?HF.big:ph?1.25:HF.dmg[h]);   // somebody with twice your health doesn't need much more
    var tr=1+HF.train[h]*TRAIN.best();if(tr>1){e.maxhp=Math.round(e.maxhp*tr);e.hp=Math.round(e.hp*tr);e.start=Math.round((e.start||e.maxhp)*tr);c.ratio=e.maxhp/c.p.maxhp;e.dmgK*=tr;}
    var lg=HF.legend[h]*Math.min(3,LEGEND.filled().length);if(lg>0){['maxhp','hp'].forEach(function(q){e[q]=Math.round(e[q]*(1+lg));});e.start=Math.round((e.start||e.maxhp)*(1+lg));c.ratio=e.maxhp/c.p.maxhp;e.dmgK*=1+lg/2;}
    c.log.push(h===2?'👑 '+e.name.split(' (')[0]+' misses nothing. Do the same thing twice and they’ll be waiting for it.':'🎯 A strong opponent. They feint, and they remember what you did last.');
  }catch(x){if(window.SL_DEBUG)throw x;}return c;};
/* one repetition is enough, and more feints */
var _hfPlan=itPlan;itPlan=function(c){var had=c.plan&&c.plan.turn===c.turn,P=_hfPlan.apply(this,arguments);if(had||!P||!P.act||!c.hard||P.read)return P;
  var u=(c.frHab||[]).slice(-1)[0],e=c.e;
  if(u&&FR_AGAINST[u]&&c.hfWas!==c.turn-1&&!/^(mku|eye):/.test(P.act)&&!e.canonLock&&R()<HF.read[c.hard]){
    var L=legal(c,e).filter(function(x){return x.move&&FR_AGAINST[u].indexOf(frUse(x.move))>=0&&!(x.move.cat==='buf'&&hasBuff(e))&&!FIGHT_END_COST[x.move.tid];});
    if(L.length){var m=pickA(L).move;P.act=m.id;P.kind=P.show=itKind(c,m.id);P.use=frUse(m);P.last=u;c.hfWas=c.turn;hfName(c,P,m);return P;}}
  if(P.show===P.kind&&!P.name&&!(c.frSee>=c.turn)&&!(c.p.sharingan>0&&!S.blind)&&R()<HF.feint[c.hard]){P.show=P.kind==='heavy'?'strike':P.kind==='strike'?'heavy':P.kind==='open'?'strike':'open';P.el=null;}
  return P;};
function hfName(c,P,m){P.name=c.frSee>=c.turn||c.p.sharingan>0&&!S.blind||(c.itSeen||{})[P.act]||(c.p.st.perception||0)>=70?m.name:'';P.el=m.el;}
var _hfTx=itText;itText=function(c){var T=_hfTx.apply(this,arguments),A=c.plan&&c.plan.act;if(typeof A==='string'&&A.indexOf('t:')===0&&FIGHT_END[A.slice(2)])T={i:'🔒',t:itName(c)+' begins a seal that ends the fight.',d:'You’re hurt enough for it to hold. Guard, or stop it.'};if(c.plan&&c.plan.last)T.d=itName(c)+' remembers your last move. '+T.d;return T;};
/* the second wind of a boss: once, when it looks as if it were over */
function hfWind(c){var e=c.e;if(c.hard!==2||c.hfWind||c.spec.wm||c.over||c.sealed||e.hp<=0||e.hp>e.maxhp*HF.wind)return;
  c.hfWind=1;e.skip=0;e.sts=Array.isArray(e.sts)?[]:e.sts;e.mods=e.mods.filter(function(m){return m.v>0;});e.ch=e.maxch!=null?e.maxch:e.ch;e.dmgK*=1.12;c.plan=null;
  c.log.push('🔥 '+e.name.split(' (')[0]+' wipes the blood away and stands up straight. Now it’s serious.');}
var _hfStep=step;step=function(c){var r=_hfStep.apply(this,arguments);try{hfWind(c);}catch(x){if(window.SL_DEBUG)throw x;}return r;};
INTENT.plan=itPlan;INTENT.text=itText;try{combatAPI.step=step;combatAPI.newCombat=newCombat;}catch(e){}
window.HARDFOE={level:hfLevel,HF:HF};
