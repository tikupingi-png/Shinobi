/* ---------- Everything you know, and what it is good for (fightread.js) ----------
   In a fight you play yourself, every jutsu you know is there, sorted by what it does (use): attack, wall, bind, illusion, move, sense, boost, heal.
   A star keeps one at the top. And jutsu work against each other: the enemy shows a plan (intent.js), and the right kind of jutsu answers it.
   One table for both sides (frEdge): what helps you against their plan helps them against yours. Auto-resolve and headless fights do not use it.
   A technique says its use itself (D.techs[id].use), otherwise it is read from its effects; FR_USE corrects single ones.
   FR.power(tid,{use,hurt,turn}) is for abilities that last several rounds: see the end of the file. */
var FR_KINDS={
 attack:['⚔️','Attack','Fast ones (D, C and taijutsu) can stop somebody who is still forming seals. Strong ones do the damage. Fire beats wind, wind beats lightning, lightning beats earth, earth beats water, water beats fire.'],
 wall:['🧱','Wall','Stops a big jutsu, best of all with the nature that beats it. A trick simply goes around it.'],
 bind:['⛓️','Bind','Catches somebody who runs at you, or who is standing still. Slows, holds or seals them.'],
 illusion:['🌀','Illusion','For somebody who stands behind a guard or gathers strength. Somebody at full speed hardly looks at you.'],
 move:['💨','Move','Be somewhere else when it lands: blows, jutsu and tricks go past you.'],
 sense:['👁️','Sense','Sees through tricks and feints, and for three rounds you know their next jutsu by name.'],
 boost:['💪','Boost','Takes a quiet moment. Used while they hesitate it lasts longer, used while they attack you get hit harder.'],
 heal:['💚','Heal','In a quiet moment it heals a lot more. With somebody at your throat, only half.'],
 eye:['👁️‍🗨️','Eyes','The power of your own eyes.']};
var FR_ORDER=['attack','wall','bind','illusion','move','sense','boost','heal','eye'];
var FR_USE={};
var FR_MIND=/trance|confuse/;
function frStat(e,re){return e.k==='b'&&re.test(e.st);}
/* what a technique is for */
function frUse(m){if(!m)return 'attack';var t=m.tid&&D.techs[m.tid]||{},k=m.tid||m.id;if(m.fr)return m.fr;var u=t.use||FR_USE[k];if(u)return m.fr=u;
  var fx=m.fx||[],sts=fx.filter(function(e){return e.k==='t';}).map(function(e){return stsId(e.s);}),dmg=fx.some(function(e){return e.k==='d';}),cat=m.cat||'off',nm=m.name||'';
  var hold=sts.some(function(s){return (STS[s]||{}).k==='ctl';}),mind=t.t==='genjutsu'||sts.some(function(s){return FR_MIND.test(s);});
  if(cat==='hea')u='heal';
  else if(cat==='def')u=/step|flicker|blink|substitut|slip|teleport|marked kunai|thunder god|clone|double|smoke/i.test(nm)?'move':'wall';
  else if(cat==='deb')u=mind&&!/bind|chain|cage|prison|tether|root/i.test(nm)?'illusion':'bind';
  else if(cat==='buf')u=/step|flicker|blink|afterimage|swift|teleport|flying thunder|shunshin/i.test(nm)||fx.some(function(e){return frStat(e,/speed/);})?'move':t.t==='sensory'||t.t==='dojutsu'||fx.some(function(e){return frStat(e,/perception/);})?'sense':'boost';
  else u=t.t==='genjutsu'?'illusion':hold&&/bind|prison|trap|tether|possess|imitation|coffin|restrain|snare|cage|shackle|web|neck|sewing|chain|roots/i.test(nm)||m.rank!=='S'&&fx.some(function(e){return e.k==='t'&&stsId(e.s)==='bound'&&e.c>=.5;})||!dmg&&sts.length?'bind':'attack';
  return m.fr=u;}
function frFast(m){return !m||m.quick||/[DC]/.test(m.rank||'D')||(m.fx||[]).some(function(e){return e.k==='d'&&e.s==='taijutsu';})&&!/[AS]/.test(m.rank);}
/* what somebody is doing this round, for the other one */
function frKind(f,act){if(act==='basic'||act==='it:int')return 'strike';if(act==='guard'||act==='hold')return 'guard';if(act==='charge'||act==='sj:byakugo')return 'open';if(act==='fore'||act==='it:dod'||act==='flee')return 'away';if(/^(eye|mku):/.test(act))return 'eye';
  var m=(f.moves||[]).filter(function(x){return x.id===act;})[0];if(!m)return 'strike';
  return {attack:frFast(m)?'strike':'heavy',wall:'guard',bind:'trick',illusion:'trick',move:'away',sense:'open',boost:'open',heal:'open'}[frUse(m)]||'strike';}
/* the one table. use/fast/el: what I do. k/el2: what the other one is doing. hit: my damage, take: theirs, sts: my chance to hold or confuse them,
   stop/miss: chance that their action never happens or goes past me, long: rounds more for a boost, mend: my healing. w: why, for the button. */
function frEdge(use,fast,el,k,el2){
  if(k==='stun')return use==='attack'?{hit:1,g:1,w:'Now'}:null;
  if(use==='attack'){
    if(k==='heavy'&&el&&el2&&EL_BEATS[el]===el2)return {take:.35,g:1,w:EL_NAME[el]+' beats '+EL_NAME[el2].toLowerCase()};
    if(k==='heavy'&&el&&el2&&EL_BEATS[el2]===el)return {hit:.75,take:1.1,b:1,w:EL_NAME[el2]+' beats '+EL_NAME[el].toLowerCase()};
    if(fast&&(k==='heavy'||k==='eye'))return {stop:.42,g:1,w:'Faster than the seals'};
    if(k==='open')return {g:1,w:'Nobody is defending'};return null;}
  if(use==='wall')return k==='heavy'?(el&&el2&&EL_BEATS[el]===el2?{take:.1,shut:1,g:1,w:EL_NAME[el]+' stops '+EL_NAME[el2].toLowerCase()}:{take:.6,shut:1,g:1,w:'Holds a big jutsu'}):k==='strike'?{take:.7,shut:1,g:1,w:'They run into it'}:k==='trick'?{b:1,w:'A trick goes around it'}:null;
  if(use==='bind')return k==='strike'?{sts:1.8,g:1,w:'They run right into it'}:k==='open'||k==='guard'?{sts:1.4,g:1,w:'They are standing still'}:k==='eye'?{sts:.6,b:1,w:'Those eyes see it coming'}:null;
  if(use==='illusion')return k==='guard'||k==='open'?{sts:1.8,hit:1.15,g:1,w:'A guard protects the body, not the head'}:k==='strike'?{sts:.6,hit:.9,b:1,w:'Too fast to look at you'}:k==='eye'?{sts:.5,hit:.8,b:1,w:'Those eyes see through it'}:null;
  if(use==='move')return k==='strike'||k==='trick'?{miss:.6,g:1,w:'You are already gone'}:k==='heavy'?{miss:.45,g:1,w:'Out of the way in time'}:null;
  if(use==='sense')return k==='trick'?{stop:.7,g:1,w:'Sees through it'}:k==='eye'?{take:.7,g:1,w:'Sees it coming'}:null;
  if(use==='boost')return k==='guard'||k==='open'?{long:2,g:1,w:'A quiet moment'}:k==='heavy'||k==='strike'?{take:1.1,b:1,w:'They won’t wait for you'}:null;
  if(use==='heal')return k==='guard'||k==='open'?{mend:1.4,g:1,w:'A quiet moment'}:k==='strike'||k==='heavy'?{mend:.6,b:1,w:'No time to do it well'}:null;
  return null;}
function frMove(f,act){return (f.moves||[]).filter(function(x){return x.id===act;})[0]||null;}
function frEdgeOf(m,k,el2){return m?frEdge(frUse(m),frFast(m),m.el,k,el2):null;}
function frAct(f,act,k,el2){return frEdgeOf(frMove(f,act),k,el2);}
function frN(f){return f.name.split(' (')[0];}
/* ---- in the fight ---- */
var FR_OPEN=1.35; // whoever answered right with a wall, a step aside, a sharp eye or a reaction (intent.js) has an opening in the next round
function frBlow(u){return u==='attack'||u==='bind'||u==='illusion';}
var FR_NOW=null; // {a: who acts, x: their edge}
var _frSts=dbvStatus;dbvStatus=function(c,att,def,fx){
  if(c.frShut&&def===c.frShut&&att!==def&&!def.phaseHold)return;            // the wall holds: nothing gets through to you
  if(FR_NOW&&FR_NOW.a===att&&FR_NOW.x.sts){var y={};for(var k in fx)y[k]=fx[k];y.c=Math.min(1.4,(fx.c||.3)*FR_NOW.x.sts);return _frSts.call(this,c,att,def,y);}
  return _frSts.apply(this,arguments);};
function frHit(f,k,fn){if(!k||k===1)return fn();var k0=f.kgAtk;f.kgAtk=(1+k0)*k-1;try{return fn();}finally{f.kgAtk=f.kgAtk-((1+k0)*k-1)+k0;}}
function frRun(c,f,o,act,x,fn){ // one action with its edge: damage, chance to hold, healing, length of a boost
  var hp=f.hp,n=f.mods.length,m=frMove(f,act),old=FR_NOW,fx=m&&m.fx;if(!x)return fn();
  if(x.mend&&m)m.fx=fx.map(function(e){if(e.k!=='h')return e;var y={};for(var k in e)y[k]=e[k];y.v=e.v*x.mend;return y;});
  FR_NOW={a:f,x:x};var r;try{r=frHit(f,x.hit,fn);}finally{FR_NOW=old;if(m)m.fx=fx;}
  if(x.long)f.mods.slice(n).forEach(function(q){if(q.v>0)q.t+=x.long;});return r;}
var FR_SAY={shut:['🧱','{w}. Your wall takes the worst of it.'],beat:['🌊','Your jutsu meets theirs in the middle, and theirs is the weaker one: {w}.'],stop:['⚡','You are faster: {n} has to let go of the seals.'],see:['👁️','You see what {n} is really doing, and step out of it.'],miss:['💨','When it lands, you are standing somewhere else.']};
function frLog(c,k,x){var L=FR_SAY[k];c.log.push(L[0]+' '+L[1].replace('{n}',frN(c.e)).replace('{w}',x.w));}
var _frDo=doAction;doAction=function(c,f,o,act){var me=this,ar=arguments,go=function(){return _frDo.apply(me,ar);};
  frNote(c,f,act);if(!c.frIn)return go();
  var P=c.frP;
  if(f.isP){c.frK=frKind(f,act);c.frEl=(frMove(f,act)||{}).el||null;var m=frMove(f,act),x=m&&P&&P.act&&moveReady(f,m)&&!hasSts(f,'seal')?frAct(f,act,P.kind,P.el0):null;
    var u=m?frUse(m):act==='basic'?'attack':'';if(c.frOp===c.turn-1&&frBlow(u)){x=x||{};var x1={};for(var j in x)x1[j]=x[j];x=x1;x.hit=(x.hit||1)*FR_OPEN;}
    if(!x){var r0=go();if(/^it:/.test(act)&&(c.itStop||c.itMiss))c.frOp=c.turn;return r0;}var r=frRun(c,f,o,act,x,go);if(o.hp<=0||c.over)return r;
    if(x.stop){if(R()<clamp(x.stop+(f.speed-o.speed)/300,.1,.75)){c.itStop=1;if(u==='sense')c.frOp=c.turn;frLog(c,u==='sense'?'see':'stop',x);}}
    else if(x.miss){if(R()<clamp(x.miss*((frMove(o,P.act)||{}).sure?.35:1)+(f.speed-o.speed)/300,.15,.8)){c.itMiss=1;c.frOp=c.turn;frLog(c,'miss',x);}}
    else if(x.take){c.frTake=x.take;c.frWhy=x;if(x.shut){c.frShut=f;c.frOp=c.turn;}}
    if(u==='sense')c.frSee=c.turn+3;
    return r;}
  /* the enemy, by the same table: what you did this round is what they meet */
  var k=c.frTake;c.frTake=0;
  if(!P||act!==P.act){c.frShut=null;return go();}
  if(c.itStop||c.itMiss)return go();
  if(k&&k<1&&c.frWhy)frLog(c,c.frWhy.shut?'shut':'beat',c.frWhy);
  var y=c.frK?frAct(f,act,c.frK,c.frEl):null,z={};if(y)for(var q in y)z[q]=y[q];z.hit=(z.hit||1)*(k||1)*(c.frOpE===c.turn-1?1.15:1);
  if(y&&(y.stop||y.miss||y.take))z.hit*=1.06;                                // they were ready for it: a little harder, because your action is already done
  if(y&&y.g&&frMove(f,act)&&!frBlow(frUse(frMove(f,act)))||y&&y.g&&y.sts){c.frOpE=c.turn;c.log.push('↪️ '+frN(f)+' has the right answer: '+y.w.charAt(0).toLowerCase()+y.w.slice(1).replace(/\bthey run\b/i,'you run').replace(/\bthey are\b/i,'you are').replace(/they won/i,'you won').replace(/at you\b/,'at them')+'.');}
  try{return frRun(c,f,o,act,z,go);}finally{c.frShut=null;}};
var _frStep=step;step=function(c,act){if(!c.plan||c.auto0||c.over)return _frStep.apply(this,arguments);
  c.frIn=1;c.frP=c.plan;c.frTake=0;c.frShut=null;c.frWhy=null;c.frK=null;c.frEl=null;c.frP.el0=(itMove(c,c.plan.act)||{}).el||null;
  var m=frMove(c.p,act),u=m?frUse(m):act==='basic'?'attack':'';if(m)frUsed(m.id);c.frHab=(c.frHab||[]).concat(u).slice(-2);
  try{return _frStep.apply(this,arguments);}finally{c.frIn=0;c.frTake=0;c.frShut=null;c.frP=null;}};
/* ---- the enemy plans: their tricks are shown as tricks, and somebody who has watched you do the same twice looks for the answer ---- */
var _frKd=itKind;itKind=function(c,act){var m=itMove(c,act),u=m&&frUse(m);return u==='bind'||u==='illusion'?'trick':_frKd.apply(this,arguments);};
var FR_AGAINST={attack:['wall','bind','move'],wall:['illusion','bind','boost','heal'],bind:['move','attack'],illusion:['attack','sense'],move:['bind','boost'],sense:['attack'],boost:['attack'],heal:['attack']};
var _frPlan=itPlan;itPlan=function(c){var had=c.plan&&c.plan.turn===c.turn,P=_frPlan.apply(this,arguments);if(had||!P||!P.act)return P;
  var H=c.frHab||[],e=c.e;
  if(H.length>1&&H[0]&&H[0]===H[1]&&!/^(mku|eye):/.test(P.act)&&!e.canonLock&&R()<clamp(.1+e.lv/220,.1,.42)){var W=FR_AGAINST[H[0]]||[],L=legal(c,e).filter(function(x){return x.move&&W.indexOf(frUse(x.move))>=0&&!(x.move.cat==='buf'&&hasBuff(e))&&!FIGHT_END_COST[x.move.tid];}).map(function(x){return x.move;});
    if(L.length){var m=pickA(L);P.act=m.id;P.kind=P.show=itKind(c,m.id);P.name='';P.read=H[0];}}
  var mv=itMove(c,P.act);P.use=mv?frUse(mv):'';
  if(c.frSee>=c.turn||c.p.sharingan>0&&!S.blind){P.show=P.kind;if(mv)P.name=mv.name;}
  P.el=mv&&P.show===P.kind?mv.el:null;
  if(!P.name&&P.show===P.kind&&mv&&((c.itSeen||{})[P.act]||(c.p.st.perception||0)>=70))P.name=mv.name;
  return P;};
var FR_TXT={bind:[['🕸️','{n}’s fingers draw something along the ground.','They want to catch you. Don’t stand still.'],['🕸️','{n} lets you come closer, and smiles.','That is where the trap is.']],
 illusion:[['🌀','{n} looks past you, a bit too calmly.','Don’t trust what you see next.'],['🌀','For a moment there are two of {n}.','One of them isn’t real.']],
 heal:[['💤','{n} presses a hand on the wound.','Green light. Nobody is defending. 30% more damage.']]};
var _frTx=itText;itText=function(c){var P=c.plan,T=_frTx.apply(this,arguments),L=P&&!P.name&&P.show===P.kind&&FR_TXT[P.use];
  if(L){var x=L[c.turn%L.length];T={i:x[0],t:x[1].replace('{n}',itName(c)),d:x[2]};}
  if(P&&P.name&&/^(bind|illusion)$/.test(P.use))T.d=P.use==='bind'?'It is meant to hold you.':'An illusion. Don’t trust your eyes.';
  if(P&&P.read)T.d=itName(c)+' has watched you do the same thing twice. '+T.d;return T;};
/* ---- what fits right now, by what you can see (a feint fools the buttons too) ---- */
function frFits(c,m){var P=c.plan,u=m&&frUse(m),p=c.p;if(!P||!m||c.auto0)return null;
  if(c.frOp&&c.frOp===c.turn&&frBlow(u))return {g:1,w:'You have an opening: +35%'};
  if(u==='sense'&&c.frSee>=c.turn||u==='boost'&&hasBuff(p)||u==='heal'&&p.hp>p.maxhp*.85)return null;
  return frEdgeOf(m,P.kind==='stun'?'stun':P.show,P.show===P.kind&&(P.name||P.show==='heavy')?P.el:null);}
/* ---- favourites: a star, or what you use most ---- */
function frS(){if(!S.fr||typeof S.fr!=='object')S.fr={};S.fr.s=S.fr.s||{};S.fr.n=S.fr.n||{};return S.fr;}
function frUsed(id){var n=frS().n;n[id]=(n[id]||0)+1;}
function frStar(id){var s=frS().s;if(s[id])delete s[id];else s[id]=1;return !!s[id];}
/* ---- the screen ---- */
function frList(c){var g=catItems(c),L=[];Object.keys(g).forEach(function(k){g[k].forEach(function(it){if(it.base)return;var m=it.x.move;it.use=m?frUse(m):it.x.eye?'eye':it.x.id==='fore'?'sense':/byakugo/.test(it.x.id)?'heal':{hea:'heal',def:'wall',deb:'bind',buf:'boost',eye:'eye'}[k]||'attack';it.fit=m?frFits(c,m):null;it.pw=m?estPower(c.p,m):it.x.eye?1e6:0;L.push(it);});});
  var s=frS().s;function v(it){return (s[it.x.id]?8:0)+(it.ok?4:0)+(it.fit&&it.fit.g?2:it.fit&&it.fit.b?-1:0);}
  return L.sort(function(a,b){return v(b)-v(a)||b.pw-a.pw;});}
function frTop(L){var F=frS(),st=L.filter(function(i){return F.s[i.x.id];});if(st.length>=6)return st;
  var rest=L.filter(function(i){return !F.s[i.x.id];}),used=rest.filter(function(i){return F.n[i.x.id];}).sort(function(a,b){return F.n[b.x.id]-F.n[a.x.id];}).slice(0,6-st.length),out=st.concat(used);
  FR_ORDER.concat(FR_ORDER).forEach(function(u){if(out.length>=6)return;var i=rest.filter(function(q){return q.use===u&&out.indexOf(q)<0;})[0];if(i)out.push(i);});return out;}   // nothing used yet: one of each kind
function frRow(c,it){var x=it.x,m=x.move,on=frS().s[x.id],f=it.fit,ey=x.eye&&x.eye.img,K=FR_KINDS[it.use]||FR_KINDS.attack;
  var d=m?ampDescription154(c,m):x.eye&&x.sg?((MKU_AB[x.eye.abId]||{}).d||'')+' Strain '+x.sg.vs+'.':x.id==='fore'?'reads the next strike':'',el=m&&m.el?EL_ICON[m.el]+' ':'';
  return '<div class="fr-row'+(f&&f.g?' fit':'')+(it.ok?'':' no')+'"><button class="btn cbtn'+(ey?' ms-cbtn':'')+'" '+(it.ok?'data-cb="'+x.id+'"':'disabled')+'>'+(ey?'<img class="ms-eye-ico ms-eye-btn" src="'+ey+'" alt="'+esc(x.eye.name)+'">':'<i class="fr-ic">'+K[0]+'</i>')+
    '<div class="grow">'+el+esc(x.label)+(f&&it.ok?'<em class="'+(f.g?'g':'b')+'">'+(f.g?'✓ ':'✗ ')+esc(f.w)+'</em>':'')+'<small>'+(m?m.rank+' · ':'')+(x.cost?x.cost+' chakra':'free')+(it.baseSpend?' · 1× (boost too costly)':'')+(m&&m.duo?' · once per fight':m&&m.cd?' · every '+(m.cd+1)+' rounds':'')+(d?' · '+esc(d):'')+(m&&m.pa?'<br>'+esc(PATHS.row(m)):'')+(it.ok?'':' · <b>'+esc(String(it.why||'').replace(/^cooldown (\d+)$/,function(_,n){return 'ready in '+n;}))+'</b>')+'</small></div></button>'+
    '<button class="fr-star'+(on?' on':'')+'" data-fr="'+x.id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+(on?'Remove from favourites':'Keep at the top')+'">'+(on?'★':'☆')+'</button></div>';}
function frBody(c){var L=frList(c),by={},all=FR_ORDER.filter(function(u){by[u]=L.filter(function(i){return i.use===u;});return by[u].length;}),tabs=(L.length?['fav']:[]).concat(all);
  c.ui=c.ui||{};if(tabs.indexOf(c.ui.fr)<0)c.ui.fr=tabs[0];var T=c.ui.fr,R1=T==='fav'?frTop(L):by[T]||[];
  function lit(u){return (by[u]||[]).some(function(i){return i.ok&&i.fit&&i.fit.g;});}
  var ready=legal(c,c.p),has=function(id){return ready.some(function(x){return x.id===id;});};
  function act(id,ic,t,o){return '<button class="btn cbtn'+(o||'')+'" data-cb="'+id+'"><span>'+ic+'</span>'+t+'</button>';}
  var shown=c.plan&&c.plan.kind!=='stun'&&!((c.p.skip||0)>0)&&!c.outmatched;                 // then Guard stands in the box above
  return '<div class="cb-grid fr-acts">'+(has('basic')?act('basic','👊','Strike'):'')+(shown?'':act('guard','🛡️','Guard'))+act('charge','🔵','Gather')+act('hold','✋','Hold off'+(c.hold?' '+c.hold+'/'+CB_HOLD:''),c.outmatched?' pri':'')+act('flee','🏃','Flee')+'<button class="btn cbtn" id="cb-auto"><span>⏩</span>Auto</button></div>'+
    (L.length?'<div class="cb-tabs fr-tabs">'+tabs.map(function(u){var K=u==='fav'?['⭐','Favourites']:FR_KINDS[u];return '<button class="cb-tab'+(T===u?' on':'')+(u!=='fav'&&lit(u)?' lit':'')+'" data-ct="'+u+'"><span>'+K[0]+'</span>'+K[1]+(u==='fav'?'':'<i>'+by[u].length+'</i>')+'</button>';}).join('')+'</div>'+(T==='fav'&&ampRate154(c)===1?'':frBlow(T)||T==='fav'?ampBar154(c):'')+
    '<p class="fr-say">'+(T==='fav'?(Object.keys(frS().s).length?'':'Tap a ☆ and that jutsu always stays at the top.'):esc(FR_KINDS[T][2]))+'</p>':'')+
    '<div class="cb-tech fr-list">'+R1.map(function(i){return frRow(c,i);}).join('')+'</div>'+(T==='fav'&&ampRate154(c)===1?ampBar154(c):'');}
function frBind(c){var mb=$('mbox');if(!mb||!mb.querySelectorAll)return;Array.prototype.forEach.call(mb.querySelectorAll('[data-fr]'),function(b){b.onclick=function(){frStar(b.getAttribute('data-fr'));var y=mb.scrollTop;showCombat(c);mb.scrollTop=y;};});}
var _frShow=showCombat;showCombat=function(c){var r=_frShow.apply(this,arguments);if(!HEADLESS&&!c.over){var mb=$('mbox');if(mb&&c.frTurn!==c.turn){c.frTurn=c.turn;mb.scrollTop=0;}}return r;};   // after an action you see what it did
/* ---- abilities that last: a mirror image, a debt of wounds, eyes that see three rounds ahead ----
   FR.power('tq_x',{use:function(c,f,o){…},hurt:function(c,f,o,power,dodge){…},hit:…,turn:…}). use runs when the jutsu is used and returns how many rounds it lasts, this one included.
   While it lasts, hurt runs for every blow against its owner: return 0 to let it miss, a number to change it, nothing to leave it alone. turn runs once a round.
   Every fight, played or not, keeps c.last.p / c.last.e (the last jutsu of each side) and c.took.p / c.took.e (all damage taken so far). */
var FR_POW={};
function frNote(c,f,act){var m=typeof act==='string'&&act.indexOf('t:')===0?frMove(f,act):null;if(m&&moveReady(f,m)){c.last=c.last||{};c.last[f.isP?'p':'e']=m;}}
var _frPw=doAction;doAction=function(c,f,o,act){var tid=typeof act==='string'&&act.indexOf('t:')===0?act.slice(2):'',W=FR_POW[tid],cd=W?f.cds[act]||0:0,ch=f.ch,r=_frPw.apply(this,arguments);
  if(W&&((f.cds[act]||0)>cd||f.ch<ch)){var n=W.use?W.use(c,f,o):W.rounds;if(n>0){f.pw=f.pw||{};f.pw[tid]=n;}}return r;};
var _frDD=dealDamage;dealDamage=function(c,att,def,power,scale,noDodge){var s=def&&def.isP?'p':'e',p=power;
  if(def&&def.pw&&att!==def)for(var t in def.pw){var W=FR_POW[t];if(W&&W.hurt){var k=W.hurt(c,def,att,p);if(k===0)return {dmg:0,dodged:true};if(k>0)p=k;}}
  var r=_frDD.call(this,c,att,def,p,scale,noDodge);if(r&&r.dmg){c.took=c.took||{p:0,e:0};c.took[s]+=r.dmg;}return r;};
var _frET=endTurn;endTurn=function(c,f,o){if(f.pw)Object.keys(f.pw).forEach(function(t){var W=FR_POW[t];if(W&&W.turn&&f.hp>0&&o.hp>0)W.turn(c,f,o);if(--f.pw[t]<=0){delete f.pw[t];if(W&&W.end)W.end(c,f,o);}});return _frET.apply(this,arguments);};
INTENT.plan=itPlan;INTENT.kind=itKind;INTENT.text=itText;
window.FR={use:frUse,fast:frFast,kind:frKind,edge:frEdge,fits:frFits,list:frList,body:frBody,star:frStar,KINDS:FR_KINDS,ORDER:FR_ORDER,power:function(t,d){FR_POW[t]=d;}};
try{combatAPI.step=step;combatAPI.doAction=doAction;}catch(e){}
