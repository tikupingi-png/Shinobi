/* ---------- Every clan fights by its own rules (clanfight.js) ----------
   One rule per clan, shown as a small strip under the two fighters. Only in fights you play yourself: like intent.js it needs a plan (c.plan),
   and it's off in auto-resolve, in fights you can only survive ("outmatched"), in lessons and in headless runs (a test sets SL_CLANFIGHT).
   The same rule works for a strong enemy of that clan (tier A or S, or somebody known), and it's shown before it bites.
   A new clan is one entry: CLANFIGHT.rule('hyuga',{…}). What an entry can say (st is its own state, plain data; st.side is 'p' or 'e'):
     ready(c,side)      may it start?                       start(c,side)     the state at the beginning
     intro{p,e}         two sentences, shown once in a life  view(c,st)        what the strip shows: {t,bar,say,b:[{k,t,s,off,free}]}
     plan(c,st,P)       change what the enemy is about to do  text(c,st,T)     … and the words for it
     turn(c,st,act)     before the round; may return another action   use(c,st,k)   one of its buttons, as the action of this round
     free(c,st,k)       a button that doesn't take a round   meet(c,st,f,o,act,m)   somebody acts; return true when that's dealt with
     after(c,st,r)      after the round, r = {act,me,foe,p,e}: both moves and the damage taken      end(c,st)   the price, when it's over
     slip(c,st)         factor for the chance to slip away   mark(c,st,m)      a warning on one of your own jutsu
   c.cf = the states. S.cf = {s: explanations already seen, w: kilos lost to pills, y: in which year}. */
var CLANFIGHT=(function(){
  var RULES={},ORDER=[];
  function rule(id,d){if(!RULES[id])ORDER.push(id);RULES[id]=d;}
  function sv(){if(!S.cf||typeof S.cf!=='object'||Array.isArray(S.cf))S.cf={};if(!S.cf.s||typeof S.cf.s!=='object')S.cf.s={};return S.cf;}
  function nm(c){return itName(c);}
  function pick(c,L,x){return L[(c.turn+(x||0))%L.length];}
  function put(c,t){var n=nm(c);return String(t||'').replace(/\{n\}/g,function(_,at,all){return at&&!/[.!?:“] ?$/.test(all.slice(0,at))?n.replace(/^The /,'the '):n;}).replace(/^./,function(q){return q.toUpperCase();});}
  function say(c,i,t){c.log.push(i+' '+put(c,t));}
  function pct(x){return Math.round(x*100);}
  function short(t){return String(t).replace(/^\w+ Release: /,'').replace(/ (Technique|Jutsu)$/,'');}
  var HARD=.2;                                                       // a hard hit: a fifth of somebody's health in one round
  function hurt(c,s,r){return r[s]>=c[s].maxhp*HARD;}
  function sureHit(c,a,d,pow,sc){return dealDamage(c,a,d,pow,sc||(a.st.taijutsu>=a.st.ninjutsu?'taijutsu':'ninjutsu'),true);}
  function spend(f,m){if(!m)return;f.ch=Math.max(0,f.ch-m.cost);f.cds[m.id]=m.cd;}
  function strain(f,n){if(hasKG('kg_eternal_mangekyo_sharingan')){f.ch=Math.max(0,f.ch-Math.round(f.maxch*n/150));return;}f.strain=Math.min(99,f.strain+n);}

  /* ---- who has which rule ---- */
  function foeClan(c){var en=c.spec.enemy||{},p=CHAR[en.cid||en.id],k=p?p.clan:en.clan||en.wsClan;
    if(!k&&c.spec.kind==='feud'){var m=/\((\w+) shinobi\)/.exec(en.name||'');if(m)k='clan_'+m[1].toLowerCase();}
    return String(k||'').replace(/^clan_/,'');}
  function foeStrong(c){var en=c.spec.enemy||{},id=en.cid||en.id,p=CHAR[id];if(en.beast)return false;
    if(p){var a=charAgeIn(p,curYear());return !(a!=null&&a<12)&&c.e.maxhp>=c.p.maxhp*.3;}return /[AS]/.test(en.tier||c.spec.rank||'');}
  function tough(c){return !!c.hard||c.ratio>=1.8;}                   // strong enemies and bosses tear loose sooner
  function on(c){return !!c&&!c.over&&!c.auto0&&!c.outmatched&&!c.night&&!(c.spar&&c.spec.lesson)&&(!HEADLESS||!!window.SL_CLANFIGHT);}
  function begin(c){
    if(c.cf||!on(c))return c.cf;var L=c.cf=[],seen=sv().s;
    function put1(id,side){var R=RULES[id],st;if(!R||!R.ready(c,side))return false;st=R.start(c,side);st.id=id;st.side=side;
      var k=id+(side==='e'?':e':'');if(!seen[k]){seen[k]=1;st.intro=1+L.filter(function(q){return q.intro;}).length;}L.push(st);return true;}
    playerClans(S).some(function(k){return put1(k.replace(/^clan_/,''),'p');});          // one strip: your own clan first, then the rest of your blood
    if(foeStrong(c))put1(foeClan(c),'e');
    return L;}
  function rows(c){return on(c)&&c.cf||[];}
  function each(c,k,fn){rows(c).forEach(function(st){var R=RULES[st.id];if(R&&R[k])fn(R,st);});}
  function find(c,id,side){return rows(c).filter(function(s){return s.id===id&&s.side===side;})[0]||null;}
  function lose(c){c.cfLost=1;}                                       // the enemy's turn is gone

  /* ---- in the fight ---- */
  var _st=step;step=function(c,act){
    if(!c.plan||c.over||!rows(c).length)return _st.apply(this,arguments);
    var was=act,t0=c.took?{p:c.took.p,e:c.took.e}:{p:0,e:0},r;each(c,'turn',function(R,st){act=R.turn(c,st,act)||act;});
    r=c.cfR={act:was,me:null,foe:null,p:0,e:0};c.cfIn=1;c.cfLost=0;
    try{_st.call(this,c,act);}finally{c.cfIn=0;c.cfLost=0;c.cfR=null;}
    if(c.took){r.p=c.took.p-t0.p;r.e=c.took.e-t0.e;}
    if(!c.over)each(c,'after',function(R,st){R.after(c,st,r);});
    return c;};
  var _ca=cannotAct;cannotAct=function(c,f){if(c&&c.cfIn&&c.cfLost&&f===c.e){f.guard=0;return true;}return _ca.apply(this,arguments);};
  var _do=doAction;doAction=function(c,f,o,act){
    if(typeof act==='string'&&act.indexOf('cf:')===0){var q=act.split(':'),st=find(c,q[1],q[2]);if(st)RULES[st.id].use(c,st,q[3]);return;}
    if(!c.cfIn||f!==c.p&&f!==c.e)return _do.apply(this,arguments);
    var m=frMove(f,act),done=false;if(m&&(!moveReady(f,m)||hasSts(f,'seal')))m=null;
    if(f.isP||!c.itStop)c.cfR[f.isP?'me':'foe']={act:act,m:m,u:m?frUse(m):act==='it:dod'?'move':''};
    if(!f.isP&&(c.itStop||c.itMiss)){each(c,'foiled',function(R,s){R.foiled(c,s);});return _do.apply(this,arguments);}
    each(c,'meet',function(R,s){if(!done)done=!!R.meet(c,s,f,o,act,m);});
    if(!done)return _do.apply(this,arguments);};
  var _pl=itPlan;itPlan=function(c){var had=c.plan&&c.plan.turn===c.turn,P=_pl.apply(this,arguments);if(!had&&P&&P.act)each(c,'plan',function(R,st){R.plan(c,st,P);});return P;};
  function replan(c,P,m){P.act=m?m.id:'basic';P.kind=P.show=itKind(c,P.act);P.use=m?frUse(m):'';P.el=m?m.el:null;P.name='';P.read=P.last=null;if(m&&(c.frSee>=c.turn||c.p.sharingan>0&&!S.blind))P.name=m.name;}
  var _tx=itText;itText=function(c){var T=_tx.apply(this,arguments);each(c,'text',function(R,st){T=R.text(c,st,T)||T;});return T;};
  var _ch=itChance;itChance=function(c,r){var x=_ch.apply(this,arguments);if(r==='dod')each(c,'slip',function(R,st){x*=R.slip(c,st);});return x;};
  var _fi=finish;finish=function(c){var was=c.over,r=_fi.apply(this,arguments);
    if(!was&&c.over&&c.cf&&S&&S.alive)c.cf.forEach(function(st){var R=RULES[st.id];if(R&&R.end)R.end(c,st);});return r;};
  INTENT.plan=itPlan;INTENT.text=itText;INTENT.chance=itChance;
  try{combatAPI.step=step;combatAPI.doAction=doAction;combatAPI.finish=finish;}catch(e){}

  /* ---- the strip ---- */
  function dots(n,max,lab){var h='';for(var i=0;i<max;i++)h+='<i'+(i<n?' class="on"':'')+'></i>';return '<span class="cf-d" role="img" aria-label="'+esc(lab)+'">'+h+'</span>';}
  function html(c){var L=rows(c);if(!L.length||!c.plan)return '';var stun=(c.p.skip||0)>0;
    return '<div class="cf">'+L.map(function(st){var R=RULES[st.id],v=R.view(c,st),b=stun?[]:v.b||[];function t(x){return esc(put(c,x));}
      return '<div class="cf-r cf-'+st.side+(v.hot?' hot':'')+'" role="group" aria-label="'+t(v.t)+'"><div class="cf-h"><b>'+t(v.t)+'</b>'+(v.bar||'')+'</div>'+(st.intro===c.turn+1?'<p class="cf-x">'+t(R.intro[st.side])+'</p>':'<p>'+t(v.say)+'</p>')+
        (b.length?'<div class="cf-b">'+b.map(function(x){return '<button type="button" class="btn cbtn" data-cf="cf:'+st.id+':'+st.side+':'+x.k+'"'+(x.free?' data-free="1"':'')+(x.off?' disabled':'')+' aria-label="'+t(x.t+'. '+(x.off||x.s))+'"><span>'+t(x.t)+'<small>'+t(x.off||x.s)+'</small></span></button>';}).join('')+'</div>':'')+'</div>';}).join('')+'</div>';}
  function press(c,id,free){if(!free){step(c,id);return;}var q=id.split(':'),st=find(c,q[1],q[2]);if(st&&RULES[st.id].free)RULES[st.id].free(c,st,q[3]);}
  var _sh=showCombat;showCombat=function(c){
    var play=!HEADLESS&&!c.over&&!S.autoCombat;if(play)try{begin(c);}catch(e){c.cf=[];if(window.SL_DEBUG)throw e;}
    var r=_sh.apply(this,arguments);if(!play||c.over||!rows(c).length)return r;
    try{var mb=$('mbox'),bars=mb.querySelector('.cb-bars'),h=html(c);if(!bars||!h)return r;bars.insertAdjacentHTML('afterend',h);var lg=mb.querySelector('.cb-log');if(lg)lg.scrollTop=lg.scrollHeight;
      Array.prototype.forEach.call(mb.querySelectorAll('[data-cf]'),function(b){b.onclick=function(){var f=b.getAttribute('data-free'),y=mb.scrollTop;press(c,b.getAttribute('data-cf'),f);showCombat(c);if(f)mb.scrollTop=y;};});
      if(!(c.p.skip>0)&&rows(c).some(function(st){return RULES[st.id].bound&&RULES[st.id].bound(c,st);}))Array.prototype.forEach.call(mb.querySelectorAll('[data-it],[data-cb]:not([data-cb="hold"])'),function(b){b.disabled=true;});
      Array.prototype.forEach.call(mb.querySelectorAll('.fr-row [data-cb]'),function(b){var m=frMove(c.p,b.getAttribute('data-cb')),w='';if(m)each(c,'mark',function(R,st){w=w||R.mark(c,st,m)||'';});var g=w&&b.querySelector('.grow');if(g)g.insertAdjacentHTML('afterbegin','<em class="cf-w">👁️ '+esc(w)+'</em>');});
    }catch(e){if(window.SL_DEBUG)throw e;}return r;};
  return {rule:rule,rules:RULES,order:ORDER,begin:begin,rows:rows,find:find,html:html,press:press,state:sv,on:on,
    kit:{nm:nm,short:short,pick:pick,say:say,pct:pct,hurt:hurt,sureHit:sureHit,spend:spend,strain:strain,tough:tough,lose:lose,replan:replan,dots:dots}};
})();

/* ==== Nara: the shadow creeps closer every round ==== */
(function(K){
  var STEPS=4,COST={hold:.08,neck:.12};
  function shadow(f){return f.moves.filter(function(m){return /^tq_(tr_)?nara_.*(shadow|light)/.test(m.tid||'');});}
  function neck(f){return shadow(f).some(function(m){return /shadow_neck_bind$/.test(m.tid)&&m.pa&&m.pa.v>=2;})||shadow(f).some(function(m){return /[AS]/.test(m.rank);});}   // “It squeezes”: the good level
  function back(c,st){return STEPS+(st.side==='p'&&K.tough(c)?1:0);}
  function light(x){return !!(x&&x.m&&(x.m.el==='fire'||x.m.el==='lightning'));}
  function chance(c){var p=c.p;return clamp(.4+((p.st.willpower||0)+(p.st.strength||0)-100)/400-(c.hard?.08:0),.25,.8);}
  var CREEP=['Your shadow slides one step further. Nobody looks at the ground in a fight.','The shadow creeps on. It isn’t in a hurry, and neither are you.','One step closer. {n} is standing in the wrong light.','Your shadow has found a gap between two stones.'],
    RUN=['You crouch, and let the shadow run.','You stop fighting for a moment. The shadow doesn’t.','Both hands together. The shadow shoots across the ground.','You give up your blow, and the shadow gets longer for it.'],
    LIGHT=['It flares up, and for a moment there aren’t any shadows. Yours has to start again a step back.','Too much light. Your shadow shrinks like a wet cat.','The flash cuts your shadow short. One step back.','Everything’s bright. A shadow hates that. One step back.'],
    HIT=['That one hurt, and the shadow slips away from you. One step back.','You lose your footing, and your shadow loses a step.','Hard to think about shadows while you’re flying backwards. One step back.','The blow shakes your hands apart. The shadow springs back a step.'],
    AWAY=['{n} jumps back. The shadow has to walk that step again.','{n} is suddenly standing further off, with a very long look at the ground.','{n} makes room. One step back for the shadow.','{n} has seen it, and gets their feet out of the way.'],
    THEIRS=['Their shadow is one step closer. It didn’t ask.','Something dark comes creeping between the stones, towards your feet.','{n} hasn’t moved. {n}’s shadow has.','The shadow on the ground is getting longer, and it isn’t evening.'],
    PUSH=['The shadow has to let you have that step back.','You win a step of daylight.','{n}’s shadow pulls back, just a bit.','That buys you a step. The shadow is patient, though.'],
    STUCK=['You want to form seals. Your hands are doing something else.','You stand there like {n} stands there.','Your arms don’t belong to you this round.','You try to jump. {n} doesn’t feel like jumping.'];
  CLANFIGHT.rule('nara',{
    ready:function(c,s){return s==='e'||S.age>=6&&shadow(c.p).length>0;},
    start:function(c,s){return {d:STEPS,held:0};},
    intro:{p:'Your shadow creeps one step closer every round, and when it arrives, {n} has to do what you do. Give up your blow and it runs faster; fire, lightning and a hard hit throw it back.',
      e:'{n} is a Nara: that shadow comes one step closer every round, and when it arrives, you have to do what they do. Fire, lightning, a hard hit or a step aside throw it back.'},
    bound:function(c,st){return st.side==='e'&&st.held>0;},
    turn:function(c,st,act){st.used=0;st.was=st.held;
      if(st.side==='p'){if(st.held>0&&!/^cf:nara:p:(hold|turn|neck)$/.test(act)){st.held=0;st.was=0;st.skip=1;st.d=back(c,st);K.say(c,'🦌','You need your hands for something else, and the shadow lets go of {n}.');}return act;}
      return st.held>0&&!/^cf:nara:e:/.test(act)&&act!=='hold'?'cf:nara:e:stuck':act;},
    use:function(c,st,k){var p=c.p,e=c.e,m,r;
      if(st.side==='e'){st.used=1;
        if(k==='tear'){if(R()<chance(c)){K.lose(c);K.say(c,'💪','You pull, and something tears that isn’t cloth. You’re loose, and {n} has to catch their balance.');}else K.say(c,'🦌','You pull with everything you’ve got. The shadow has got a bit more.');}
        else if(k==='both'){r=K.sureHit(c,p,e,basePow(p.lv)*.9);var q=K.sureHit(c,e,p,basePow(e.lv)*.9);K.lose(c);K.say(c,'🤕','A shadow has two ends. You run at {n}, so {n} has to run at you. You meet in the middle: '+r.dmg+' for them, '+q.dmg+' for you.');}
        else K.say(c,'🦌',K.pick(c,STUCK));return;}
      if(k==='run'){st.run=1;p.guard=Math.max(p.guard||0,.3);K.say(c,'🦌',K.pick(c,RUN));return;}
      if(!(st.held>0))return;st.used=1;e.guard=0;m=c.plan&&itMove(c,c.plan.act);
      if(k==='hold'&&p.ch>=cost(p,'hold')){p.ch-=cost(p,'hold');K.lose(c);c.frOp=c.turn;K.say(c,'🦌','You stand quite still, so {n} stands quite still. You have time to choose where the next one goes.');return;}
      if(k==='neck'&&neck(p)&&p.ch>=cost(p,'neck')){p.ch-=cost(p,'neck');K.lose(c);r=K.sureHit(c,p,e,basePow(p.lv)*1.7,'ninjutsu');K.say(c,'🦌','The shadow climbs up to the neck and closes its hand: '+r.dmg+'.');return;}
      var w=blow(m);K.lose(c);if(w)K.spend(e,m);r=K.sureHit(c,e,e,w?w.p:basePow(e.lv),w?w.s:'taijutsu');
      K.say(c,'🦌',w?'You turn your wrist, and {n} turns theirs. '+K.short(m.name)+' goes straight back home: '+r.dmg+'.':'You make a fist and hit yourself, very gently. {n} doesn’t do it gently: '+r.dmg+'.');},
    after:function(c,st,r){
      if(st.side==='e'){if(st.was>0){st.held=0;st.d=STEPS;return;}
        var pu=light(r.me)||K.hurt(c,'e',r)||r.me&&r.me.u==='move';st.d=clamp(st.d+(pu?1:-1),0,STEPS);
        if(st.d<=0){st.held=1;K.say(c,'🦌','{n}’s shadow has reached yours. Your feet stop.');}else K.say(c,'🦌',K.pick(c,pu?PUSH:THEIRS));return;}
      if(st.skip){st.skip=0;return;}
      if(st.was>0){st.held=st.used?st.held-1:0;if(st.held<=0){st.d=back(c,st);K.say(c,'🦌','{n} tears loose. The shadow comes back to you'+(K.tough(c)?', and with somebody that strong it has a longer way to go.':'.'));}return;}
      var F=r.foe,why=light(F)?LIGHT:K.hurt(c,'p',r)?HIT:F&&F.u==='move'?AWAY:null,n=1+(st.run?1:0),e=r.me&&r.me.m&&r.me.u==='bind'&&c.cfP?frEdgeOf(r.me.m,c.cfP.kind,c.cfP.el0):null;
      if(e&&e.g){n++;K.say(c,'🦌','Your jutsu holds them up, and the shadow uses the time. One step more.');}
      if(why){n-=2;K.say(c,'🦌',K.pick(c,why));}else if(!st.run)K.say(c,'🦌',K.pick(c,CREEP));
      st.run=0;st.d=clamp(st.d-n,0,STEPS+1);
      if(st.d<=0){st.held=K.tough(c)?1:2;K.say(c,'🦌','Caught. Your shadow has reached {n}, and {n} has to do what you do.');}},
    plan:function(c,st,P){c.cfP=P;},
    view:function(c,st){var p=c.p,g=st.d+' step'+(st.d===1?'':'s'),mx=Math.max(STEPS,st.d),n=K.nm(c),mine=st.side==='p',bar='<span class="cf-w2"><small>'+esc(mine?'You':n)+'</small>'+K.dots(mx-st.d,mx,mine?'Your shadow is '+g+' from '+n:'The shadow is '+g+' from you')+'<small>'+esc(mine?n:'You')+'</small></span>';
      if(st.side==='e')return st.held?{t:'🦌 You’re caught',hot:1,say:'{n}’s shadow has got you: seals and jumps are no use now.',b:[{k:'tear',t:'💪 Tear loose',s:K.pct(chance(c))+'% · {n} loses the turn'},{k:'both',t:'🤕 Run at {n}',s:'they have to run at you: both get hurt'}]}:
        {t:'🦌 {n}’s shadow',hot:st.d===1,bar:bar,say:st.d===1?'One step from your feet. Fire, lightning, a hard hit or a step aside.':g+' from your feet. Light throws it back, and so does a hard hit.'};
      if(!st.held)return {t:'🦌 Your shadow',bar:bar,say:st.d===1?'One step from {n}. Next round, if nothing gets in the way.':g+' from {n}.',b:[{k:'run',t:'🦌 Let the shadow run',s:'two steps, no blow · you crouch: −30% damage'}]};
      var m=c.plan&&itMove(c,c.plan.act),w=blow(m),h=cost(p,'hold'),x=cost(p,'neck'),b=[{k:'hold',t:'✋ Hold',s:h+' chakra · your next one +35%',off:p.ch<h?'too little chakra':''},{k:'turn',t:'🪞 Turn it on them',s:w?c.plan.name?K.short(m.name)+', on themselves':'what they had planned, on themselves':'a fist in their own face'}];
      if(neck(p))b.push({k:'neck',t:'🫲 The neck',s:x+' chakra · squeeze',off:p.ch<x?'too little chakra':''});
      return {t:'🦌 {n} is caught',hot:1,say:(st.held>1?'For two rounds':'For one round')+' {n} has to do what you do. Anything else lets them go.',b:b};}});
  function cost(p,k){return Math.max(1,Math.round(p.maxch*COST[k]));}
  function blow(m){if(!m||FIGHT_END[m.tid])return null;var d=(m.fx||[]).filter(function(e){return e.k==='d';});return d.length?{p:d.reduce(function(a,e){return a+e.p;},0),s:d[0].s}:null;}   // their own jutsu, and not a bit more
})(CLANFIGHT.kit);

/* ==== Uchiha: you've seen it before ==== */
(function(K){
  function tomoe(f){return clamp((f.sharingan||0)-1,1,3);}
  function sees(c){return c.p.sharingan>0&&!S.blind&&!hasSts(c.p,'blind');}
  function reads(m){return !!m&&!!m.tid&&!FIGHT_END[m.tid]&&frBlow(frUse(m));}                                    // what comes at you. Fight-ending jutsu stay what they are
  function need(c,st,m){return (st.side==='p'?tomoe(c.p)>=3?1:2:c.hard?1:2)+(m.rank==='S'?1:0);}
  function cost(c){return ({1:10,2:8,3:6})[tomoe(c.p)];}
  function mine(m){var t=D.techs[m.tid]||{};return m.rank!=='S'&&!/kekkei_genkai|dojutsu|mangekyo/.test(t.t||'');}
  function known(st,id){var k=st.k[id];return !!(k&&k.ok&&!k.sp);}
  function spare(c,f){return hasKG('kg_eternal_mangekyo_sharingan')?f.ch>=f.maxch*.1:f.strain+cost(c)<100;}
  var SEEN=['You’ve seen the hands. Once more, and {m} has no secrets left.','{m}. Your eyes take the first half of it home with them.','The left hand first, then the breath. You remember that about {m}.','{m} looked good. It’ll look a bit less good the next time.'],
    KNOWN=['You know {m} now, down to the little finger.','{m}: seen, understood, put away for later.','{m} has just become an old joke.','Your eyes have read {m} to the last line.'],
    THRU=['You walk through {m} as if somebody had told you the way, and hit back: {d}.','{m} goes everywhere except where you are. Your answer: {d}.','You lean to the left, a bit bored. {m} passes, your elbow doesn’t: {d}.','You’ve seen this one. {n} sees your fist: {d}.'],
    SAME=['You do the same thing at the same time. {m} meets {m}, and neither has anything left to say.','Two times {m}, exactly in the middle. {n} stares.','The same seals, the same breath. Both of them go out like candles.','{n} throws {m}. So do you. It’s embarrassing for one of you.'],
    FOE=['{n}’s eyes follow your hands during {m}. All the way to the end.','{n} watches {m} as if it were a play they mean to see again.','{n} has noticed how you begin {m}.','{m} lands somewhere. The red eyes stay on your fingers.'],
    PAST=['{n} has seen {m} before. A step to the side, and a fist where you didn’t expect one: {d}.','{m} goes past {n} without touching a hair. The answer does touch you: {d}.','“That one again,” says {n}, and is standing beside you: {d}.','{n} doesn’t even hurry. {m} misses, {n} doesn’t: {d}.'];
  function fill(t,m,d){return t.split('{m}').join(K.short(m.name)).replace('{d}',d);}
  CLANFIGHT.rule('uchiha',{
    ready:function(c,s){if(s==='p')return c.p.sharingan>0&&!S.blind;return !c.e.eyeWound&&(c.e.kgs||[]).some(function(k){return /sharingan/.test(k);});},
    start:function(c,s){return {k:{},left:s==='e'?(c.hard?3:2):0};},
    intro:{p:'Your eyes read every jutsu {n} throws at you, and what they know, you can answer: go straight through it, or throw the same thing back. Once for each jutsu, and it tires your eyes.',
      e:'{n} reads your hands: a jutsu they know won’t touch them, and they hit back. Change your jutsu, hit hard enough to make them forget, or tire those eyes with something cheap.'},
    meet:function(c,st,f,o,act,m){if(f.isP===(st.side==='p')||!reads(m))return false;
      var k=st.k[act]=st.k[act]||{n:0,t:K.short(m.name)};
      if(st.side==='e'){
        if(known(st,act)&&st.left>0){k.sp=1;st.left--;K.spend(f,m);var h=K.sureHit(c,o,f,basePow(o.lv)*.6);K.say(c,'👁️',fill(K.pick(c,PAST),m,h.dmg));if(!st.left)K.say(c,'👁️','{n} blinks, twice. Those eyes are too tired to read anything else.');return true;}
        if(!st.left||k.sp)return false;}
      else if(!sees(c)||k.sp)return false;
      k.n++;if(!k.ok&&k.n>=need(c,st,m)){k.ok=1;k.at=c.turn;if(st.side==='p')K.say(c,'👁️',fill(K.pick(c,KNOWN),m));else K.say(c,'👁️',fill('{n} knows {m} now. Don’t try it twice.',m));}
      else if(!k.ok)K.say(c,'👁️',fill(K.pick(c,st.side==='p'?SEEN:FOE),m));
      return false;},
    use:function(c,st,k){var p=c.p,e=c.e,P=c.plan,m=P&&itMove(c,P.act);if(st.side!=='p'||!m||!known(st,P.act)||!sees(c)||!spare(c,p))return;
      if(k==='same'){if(!mine(m)||p.ch<m.cost)return;p.ch-=m.cost;K.strain(p,Math.ceil(cost(c)/2));K.spend(e,m);K.lose(c);c.frOp=c.turn;st.k[P.act].sp=1;K.say(c,'👁️',fill(K.pick(c,SAME),m));return;}
      K.strain(p,cost(c));K.spend(e,m);K.lose(c);st.k[P.act].sp=1;var h=K.sureHit(c,p,e,basePow(p.lv)*.8);K.say(c,'👁️',fill(K.pick(c,THRU),m,h.dmg));},
    after:function(c,st,r){if(st.side!=='e'||!K.hurt(c,'e',r))return;var L=Object.keys(st.k).filter(function(i){return known(st,i);}).sort(function(a,b){return st.k[b].at-st.k[a].at;});
      if(L.length){var k=st.k[L[0]];k.ok=0;k.n=0;K.say(c,'👁️',fill('That was hard enough. {n} can’t remember how {m} goes.',{name:k.t}));}},
    plan:function(c,st,P){st.shy='';if(st.side!=='p'||!known(st,P.act)||c.e.canonLock)return;                    // somebody clever leaves it alone, somebody simple walks right into it
      if(!(c.hard||c.e.lv>=50)||R()>=(c.hard>1?.85:.65))return;
      var L=legal(c,c.e).filter(function(x){return x.move&&!known(st,x.id)&&frBlow(frUse(x.move))&&!FIGHT_END[x.move.tid];}).map(function(x){return x.move;});
      if(!L.length)return;                                                                                       // nothing else left: then it has to be that one
      st.shy=st.k[P.act].t;K.replan(c,P,L.sort(function(a,b){return estPower(c.e,b)-estPower(c.e,a);})[0]);},
    mark:function(c,st,m){return st.side==='e'&&st.left>0&&known(st,m.id)?'They’ve read this one':'';},
    view:function(c,st){var ids=Object.keys(st.k),kn=ids.filter(function(i){return known(st,i);}),names=function(L){return L.slice(-2).map(function(i){return st.k[i].t;}).join(', ')+(L.length>2?' and '+(L.length-2)+' more':'');};
      if(st.side==='e')return {t:'👁️ {n} is reading you',hot:kn.length&&st.left>0,bar:K.dots(st.left,c.hard?3:2,'Those eyes can still do it '+st.left+' times'),say:!st.left?'Those eyes are tired. Do what you like.':kn.length?'Has read: '+names(kn)+'. Use something else.':'Hasn’t read anything yet. Doing the same thing twice helps them.'};
      var P=c.plan,m=P&&P.act&&itMove(c,P.act),hit=m&&known(st,P.act),half=ids.filter(function(i){return !st.k[i].ok;}),b=[],q=cost(c),pay=hasKG('kg_eternal_mangekyo_sharingan')?'chakra':'eyes −';
      if(hit){var off=!sees(c)?'you can’t see anything':!spare(c,c.p)?'your eyes can’t take any more':'';
        b=[{k:'thru',t:'👁️ I’ve seen this one',s:'straight through, and hit back · '+(pay==='chakra'?pay:pay+q),off:off},{k:'same',t:'🪞 The same, now',s:'both cancel, your next one +35% · '+m.cost+' chakra'+(pay==='chakra'?'':', '+pay+Math.ceil(q/2)),off:off||(!mine(m)?'not with your hands':c.p.ch<m.cost?'too little chakra':'')}];}
      return {t:'👁️ Seen before',hot:hit,bar:K.dots(tomoe(c.p),3,tomoe(c.p)+' tomoe'),say:!sees(c)?'You can’t see anything just now.':hit?'You know '+K.short(m.name)+' already.':st.shy?'{n} has noticed, and is leaving '+st.shy+' alone.':kn.length?'You know: '+names(kn)+(half.length?'. Seen once: '+names(half):'')+'.':half.length?'Seen once: '+names(half)+'.':'Nothing to know yet. Let {n} show you something.',b:b};}});
})(CLANFIGHT.kit);

/* ==== Akimichi: the more you've eaten ==== */
(function(K){
  var MAX=10,GROW=3;
  /* below: from which health on. b: bowls, hp: health back, atk: for the rest of the fight. The price afterwards: kg, health, and with the red one an injury */
  var PILL=[{k:'green',i:'🟢',t:'Green pill',below:.4,b:3,hp:.03,atk:0,kg:3,cost:4},{k:'yellow',i:'🟡',t:'Yellow pill',below:.25,b:4,hp:.05,atk:8,kg:8,cost:9},{k:'red',i:'🔴',t:'Red pill',below:.15,b:6,hp:.08,atk:20,kg:15,cost:18}];
  var GREW=['You breathe in, and the rice goes to work. A hand as big as a door: {d}.','Your belt creaks, your shadow gets wider, and {n} gets a palm like a table: {d}.','You grow. The ground says something about it. {n} gets the first blow: {d}.','Three bowls for one arm. It’s worth it: {d}.'],
    ALL=['Everything you’ve eaten since breakfast goes into this one: {d}.','You empty the pot. {n} gets the lot, with the lid: {d}.','For a moment you’re as big as a house, and the house falls over: {d}.','All of it. The birds leave three trees at once: {d}.'];
  function kilos(){var q=CLANFIGHT.state(),w=+q.w||0;return Math.max(0,w-8*Math.max(0,curYear()-(+q.y||curYear())));}      // eight kilos a year come back by themselves
  function meal(){return clamp(Math.round(2+clamp(S.health,0,100)/25+S.level/20-kilos()/5),1,MAX);}
  function all(b){return .6+.38*b;}
  function grow(c,f){f.mods=f.mods.filter(function(m){return m.n!=='Grown';});addMod(f,'atk',f.isP?25:18,4,'Grown');setMod(f,'dodge',-12,4,'Grown','🎯 big target');}
  CLANFIGHT.rule('akimichi',{
    ready:function(c,s){return s==='e'||S.age>=6;},
    start:function(c,s){return s==='p'?{b:meal(),big:0,pill:{}}:{b:c.hard?8:6,max:c.hard?8:6,big:0,pill:{},next:''};},
    intro:{p:'What you’ve eaten is your strength: burn some of it to grow, or all of it for one enormous blow. If you’re doing badly there are three pills, and you’ll pay for each of them after the fight.',
      e:'{n} is an Akimichi and has eaten well: watch the bowls. Somebody that big is easy to hit, and before the enormous blow they have to breathe in: then guard, slip away or interrupt.'},
    slip:function(c,st){return st.side==='p'&&st.big>0?.6:1;},
    use:function(c,st,k){if(st.side!=='p')return;var h;
      if(k==='grow'&&st.b>=GROW){st.b-=GROW;st.big=4;grow(c,c.p);h=K.sureHit(c,c.p,c.e,basePow(c.p.lv)*1.6,'taijutsu');K.say(c,'🍚',K.pick(c,GREW).replace('{d}',h.dmg));}
      else if(k==='all'&&st.b>=GROW){h=K.sureHit(c,c.p,c.e,basePow(c.p.lv)*all(st.b),'taijutsu');st.b=0;K.say(c,'🍚',K.pick(c,ALL).replace('{d}',h.dmg));}},
    free:function(c,st,k){var q=PILL.filter(function(x){return x.k===k;})[0],p=c.p;if(!q||!can(c,st,q))return;st.pill[k]=1;st.b=Math.min(MAX,st.b+q.b);p.hp=Math.min(p.maxhp,p.hp+Math.round(p.maxhp*q.hp));if(q.atk)addMod(p,'atk',q.atk,99,q.t);
      K.say(c,q.i,k==='green'?'It tastes of spinach and bad news. Your stomach is full again.':k==='yellow'?'It tastes of curry, and then of fire. Your hands are shaking, and they’re very strong.':'It doesn’t taste of anything. Two wings of light stand on your back, and you’re getting thinner while {n} watches.');},
    foiled:function(c,st){if(st.side==='e'&&st.next==='all'){st.next='';st.b=0;K.say(c,'🍚','All that rice, for nothing. {n} looks very empty.');}},
    meet:function(c,st,f,o,act){if(st.side!=='e'||f.isP)return false;
      if(st.next==='grow'){st.next='';st.b-=GROW;st.big=4;grow(c,f);K.say(c,'🍚','{n} grows. First the hands, then the rest of the horizon.');return false;}
      if(st.next==='all'&&c.plan&&c.plan.cf==='all'){var h=K.sureHit(c,f,o,basePow(f.lv)*all(st.b)*.75*(c.frTake>0?c.frTake:1),'taijutsu');st.next='';st.b=0;st.done=1;K.say(c,'🍚','{n} comes down like a roof: '+h.dmg+'. After that there isn’t a grain of rice left in there.');return true;}
      return false;},
    plan:function(c,st,P){if(st.side==='e'&&st.next==='all'){K.replan(c,P,null);P.kind=P.show='heavy';P.cf='all';}},
    text:function(c,st,T){return c.plan&&c.plan.cf==='all'?{i:'🍚',t:K.nm(c)+' takes a very deep breath.',d:'Everything they’ve eaten goes into the next blow. Guard, slip away, or get there first.'}:T;},
    after:function(c,st,r){if(st.big>0)st.big--;if(st.side!=='e')return;var e=c.e,h=e.hp/e.maxhp;
      if(!st.next&&h<.25&&st.b<GROW&&!st.pill.green){st.pill.green=1;st.b+=4;K.say(c,'🟢','{n} bites on something green and makes a face. The bowls are full again.');}
      if(!st.next&&st.b>=GROW)st.next=h<.4&&!st.done?'all':h<.75&&!st.big&&st.b>=GROW*2?'grow':'';},
    end:function(c,st){if(st.side!=='p')return;var L=PILL.filter(function(q){return st.pill[q.k];});if(!L.length)return;
      var kg=0,hp=0,s=CLANFIGHT.state(),h0=S.health;L.forEach(function(q){kg+=q.kg;hp+=q.cost;});
      s.w=Math.min(40,kilos()+kg);s.y=curYear();S.health=Math.max(Math.min(S.health,22),S.health-hp);                   // a pill never kills you behind your back
      var t='The pills want their money: you’ve lost '+kg+' kilos'+(h0>S.health?' and '+(h0-S.health)+' health':'')+'.';
      if(st.pill.red){injure('chakra burns from the red pill',2,0);t+=' You wake up in the hospital. Your chakra paths need two years, and the soup is thin.';}
      else t+=' Until they’re back on, your meals before a fight are smaller.';
      c.summary=(c.summary?c.summary+' ':'')+t;log('💊 '+t,'bad');},
    view:function(c,st){var bar=K.dots(Math.max(0,st.b),st.side==='p'?MAX:st.max,st.b+' bowls left'),w=st.b+' bowl'+(st.b===1?'':'s');
      if(st.side==='e')return {t:'🍚 {n} has eaten',hot:st.next==='all',bar:bar,say:st.next==='all'?'All of it in one blow, next. Guard, slip away or interrupt.':st.next==='grow'?'About to grow: harder blows, and a much bigger target.':st.big>0?'Grown. Hard to stop, hard to miss.':st.b<GROW?'Nothing left in there. Good.':w+' left to burn.'};
      var no=st.b<GROW?'you’re hungry':'',b=[{k:'grow',t:'🍚 Grow',s:GROW+' bowls · a blow, +25% for 3 rounds, easier to hit',off:st.big>1?'you’re big enough':no},{k:'all',t:'💥 All of it',s:w+' · one enormous blow',off:no}];
      PILL.forEach(function(q){if(can(c,st,q))b.push({k:q.k,free:1,t:q.i+' '+q.t,s:'+'+q.b+' bowls'+(q.atk?', blows +'+q.atk+'%':'')+', then −'+q.kg+' kg, −'+q.cost+' health'+(q.k==='red'?', hospital':'')});});
      var box=b.length>2;if(box)b=b.filter(function(x){return !x.off;});                               // the pills need the room
      return {t:'🍚 You’ve eaten',hot:box,bar:bar,say:box?'The little box with the pills is open. Swallowing takes no time. You pay after the fight.':st.big>0?'You’re big. Everybody can see that, {n} too.':st.b<GROW?'You’re hungry. The rest is up to your fists.':w+' in your stomach. They burn well.',b:b};}});
  function can(c,st,q){var p=c.p,i=PILL.indexOf(q);return !c.spar&&!st.pill[q.k]&&p.hp<p.maxhp*q.below&&(!i||st.pill[PILL[i-1].k]||p.hp<p.maxhp*q.below*.75);}
  CLANFIGHT.meal=meal;CLANFIGHT.PILL=PILL;
})(CLANFIGHT.kit);
window.CLANFIGHT=CLANFIGHT;
