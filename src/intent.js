/* ---------- See it coming (intent.js, v0.5.207): in a fight you play yourself, the enemy shows what they are about to do ----------
   Each turn the enemy decides first (c.plan) and you see it: by name if you know the jutsu or your eyes are good enough, otherwise what it looks like.
   Then you can react instead of attacking: ⚡ interrupt (stops seals, a guard or a breather, bad against somebody already running at you) or
   💨 slip away (lets blows and tricks go past and answers a blow; useless when they do nothing). Repeating yourself gets read. An enemy who is
   catching their breath is open: your attack does 30% more. Strong enemies sometimes feint. Auto-resolve and headless fights do not use any of it. */
var IT_CH={int:{heavy:.72,eye:.55,guard:.9,open:.95,strike:.2,trick:.35},dod:{heavy:.5,eye:.45,strike:.78,trick:.78,guard:0,open:0}};
var IT_ELN={fire:'The air gets hot.',water:'It smells of rain.',wind:'Leaves start to turn.',earth:'The ground hums.',lightning:'Your hair stands on end.'};
function itKind(c,act){if(act==='basic')return 'strike';if(act==='guard')return 'guard';if(act==='charge')return 'open';if(/^mku:/.test(act)||act==='eye:u')return 'eye';
  var m=(c.e.moves||[]).filter(function(x){return x.id===act;})[0];if(!m)return 'strike';if(m.cat==='buf'||m.cat==='hea')return 'open';if(m.cat==='def')return 'guard';if(m.cat==='deb')return 'trick';
  return estPower(c.e,m)>c.p.maxhp*0.16||m.rank==='S'||m.rank==='A'?'heavy':'strike';}
function itMove(c,act){return (c.e.moves||[]).filter(function(x){return x.id===act;})[0]||null;}
function itPlan(c){if(c.over||c.spar&&c.spec.lesson)return null;if(c.plan&&c.plan.turn===c.turn)return c.plan;
  if((c.e.skip||0)>0){c.plan={turn:c.turn,act:null,kind:'stun'};return c.plan;}
  var act=aiPick(c,c.e,c.p,false),k=itKind(c,act),sharp=c.p.sharingan>0&&!S.blind,m=itMove(c,act),seen=c.itSeen&&c.itSeen[act],P=c.plan={turn:c.turn,act:act,kind:k,show:k};
  if(!sharp&&!seen&&c.e.lv>=30&&R()<0.12)P.show=k==='heavy'?'strike':k==='strike'?'heavy':k==='open'?'strike':'open';   // a feint
  P.name=m&&P.show===k&&(sharp||seen||(c.p.st.perception||0)>=70)?m.name:'';P.el=m&&P.show===k?m.el:null;return P;}
/* first name for people, the whole thing for "Stone Jōnin" */
function itName(c){var n=c.e.name.split(' (')[0];return /(jōnin|chūnin|genin|captain|commander|guard|shinobi|elite|ninja|bandit|nin)$/i.test(n)?'The '+n.replace(/^the /i,''):n.split(' ')[0];}
var IT_SAY={stun:[['💫','{n} can’t move.','Now. As hard as you can.']],
 strike:[['🏃','{n} comes straight at you.','Fast. Too fast to interrupt.'],['🏃','{n} shifts their weight to the front foot.','A blow, and it’s already on its way.'],['🏃','{n} is suddenly much closer.','You only have time to get out of the way.'],['🏃','{n} feints left and comes from the right.','Quick and direct.']],
 heavy:[['🤲','{n} forms seals, one after another.','{el}'],['🤲','{n}’s chakra rises so high that you can feel it on your skin.','{el}'],['🤲','{n} plants both feet and brings their hands together.','{el}']],
 eye:[['👁️','{n}’s eyes change.','Don’t let them finish.']],
 trick:[['🌀','{n}’s hand disappears for a moment.','That isn’t a blow. It’s a trick.'],['🌀','{n} looks past you, a bit too calmly.','Something is being prepared.']],
 guard:[['🛡️','{n} pulls back behind a guard.','Your next hit will hurt less.'],['🛡️','{n} raises both arms and waits.','They want you to run into it.']],
 open:[['💤','{n} takes a breath and gathers strength.','Open. An attack does 30% more now.'],['💤','{n} steps back and concentrates.','For a moment nobody is defending. 30% more damage.']]};
function itText(c){var P=c.plan,k=P.kind==='stun'?'stun':P.show,L=IT_SAY[k],x=L[c.turn%L.length],n=itName(c);
  if(P.name)return {i:x[0],t:'You know this one: '+P.name+'.',d:k==='heavy'?IT_ELN[P.el]||'Something big is coming.':x[2]};
  return {i:x[0],t:x[1].replace('{n}',n),d:x[2].replace('{el}',IT_ELN[P.el]||'Something big is coming.')};}
function itChance(c,r){var P=c.plan,ch=IT_CH[r][P.kind]||0;ch+=clamp((c.p.speed-c.e.speed)/250,-.15,.1);if(c.itLast===r)ch*=.6;if(r==='dod'&&(itMove(c,P.act)||{}).sure)ch*=.4;if(c.p.sharingan>0&&!S.blind&&ch>0)ch+=.05;return IT_CH[r][P.kind]?clamp(ch,.05,.95):0;}
function itReact(c,r){var P=c.plan,p=c.p,e=c.e,n=e.name.split(' (')[0],ok=!!P&&P.act&&R()<itChance(c,r);c.itLast2=r;
  if(r==='int'){var h=dealDamage(c,p,e,basePow(p.lv)*.45,'taijutsu',ok);
    if(ok){c.itStop=1;c.log.push('⚡ You’re there before '+n+' is finished'+(h.dmg?' — '+h.dmg:'')+'.');}
    else{c.itHurt=P&&P.kind==='strike'?1.25:0;c.log.push(P&&P.kind==='strike'?'⚡ You run right into it.':'⚡ Too late'+(h.dodged?'.':', though you do hit something — '+h.dmg+'.'));}}
  else{if(ok)c.itMiss=1;else c.log.push(P&&(P.kind==='guard'||P.kind==='open')?'💨 You jump aside. Nothing was coming.':'💨 You move the wrong way.');}}
var _itAI=aiPick;aiPick=function(c,f,o,allowFlee){if(f&&!f.isP&&c.plan&&c.inStep&&c.plan.turn===c.turn-1&&c.plan.act){var a=c.plan.act,m=itMove(c,a);if(!m||moveReady(f,m)&&!hasSts(f,'seal'))return a;}return _itAI.apply(this,arguments);};
var _itDo=doAction;doAction=function(c,f,o,act){
  if(f&&f.isP&&(act==='it:int'||act==='it:dod')){itReact(c,act.slice(3));return;}
  if(f&&f.isP&&c.plan&&c.inStep&&c.plan.kind==='open'&&c.plan.turn===c.turn-1){var k0=f.kgAtk,r;f.kgAtk=(1+k0)*1.3-1;try{r=_itDo.apply(this,arguments);}finally{f.kgAtk=f.kgAtk-((1+k0)*1.3-1)+k0;}return r;}
  if(f&&!f.isP&&c.plan&&c.inStep){var m=itMove(c,act),n=f.name.split(' (')[0];(c.itSeen=c.itSeen||{})[act]=1;
    if(c.itStop||c.itMiss){if(m){f.ch=Math.max(0,f.ch-m.cost);f.cds[m.id]=m.cd;}
      if(c.itStop)c.log.push('💢 '+(m?n+'’s '+m.name+' falls apart.':n+' has to start again.'));
      else{var kd=itKind(c,act);if(kd==='strike'){var h=dealDamage(c,o,f,basePow(o.lv)*.6,'taijutsu',true);c.log.push('💨 '+(m?m.name+' goes':'The blow goes')+' past you, and you’re behind '+n+' — '+h.dmg+'.');}else c.log.push('💨 '+(m?m.name+' hits':n+' hits')+' the place where you were just standing.');}
      return;}
    if(c.itHurt){var k1=f.kgAtk,q;f.kgAtk=(1+k1)*c.itHurt-1;try{q=_itDo.apply(this,arguments);}finally{f.kgAtk=f.kgAtk-((1+k1)*c.itHurt-1)+k1;}return q;}}
  return _itDo.apply(this,arguments);};
var _itStep=step;step=function(c,act){if(!c.plan||c.auto0)return _itStep.apply(this,arguments);c.inStep=1;c.itStop=c.itMiss=c.itHurt=0;c.itLast2=null;try{return _itStep.apply(this,arguments);}finally{c.inStep=0;c.itStop=c.itMiss=c.itHurt=0;c.itLast=c.itLast2;}};
var _itAuto=autoResolve;autoResolve=function(c){c.plan=null;c.auto0=1;return _itAuto.apply(this,arguments);};
var _itShow=showCombat;showCombat=function(c){if(HEADLESS||c.over||S.autoCombat||c.outmatched&&!c.e.moves)return _itShow.apply(this,arguments);
  try{itPlan(c);}catch(e){c.plan=null;if(window.SL_DEBUG)throw e;}var r=_itShow.apply(this,arguments);
  try{var mb=$('mbox'),lg=mb.querySelector('.cb-log');if(c.plan&&lg){var T=itText(c),st=(c.p.skip||0)>0,box=document.createElement('div');box.className='it-box';
    box.innerHTML='<div class="it-t"><span>'+T.i+'</span><div><b>'+esc(T.t)+'</b><small>'+esc(T.d)+'</small></div></div>'+(st||c.plan.kind==='stun'?'':'<div class="it-b"><button class="btn cbtn" data-it="int">⚡ Interrupt</button><button class="btn cbtn" data-it="dod">💨 Slip away</button><button class="btn cbtn" data-it="guard">🛡️ Guard</button></div>'+(c.itLast?'<small class="muted">'+esc(itName(c))+' has just seen you '+(c.itLast==='int'?'interrupt':'slip away')+' and expects it again.</small>':''));
    lg.insertAdjacentElement('afterend',box);Array.prototype.forEach.call(box.querySelectorAll('[data-it]'),function(b){b.onclick=function(){var k=b.getAttribute('data-it');step(c,k==='guard'?'guard':'it:'+k);showCombat(c);};});
    if(lg.scrollTo)lg.scrollTop=lg.scrollHeight;}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
window.INTENT={plan:itPlan,kind:itKind,chance:itChance,text:itText};
