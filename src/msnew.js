/* Three more Mangekyō (docs/jutsu-clan-plan.md): Fugaku (Beast Command, Foresight), Kagami (Mirror World, True Face), Tajima (Blood Debt, Father's Shield).
   The data is with the other sets (mkuniq.js, msys.js); here is what the six powers do in a fight, what they do in life, and that eyes run in families. */
var MSNEW=(function(){
var DO={
  // Fugaku L: a tailed beast stands still and turns its claws on itself; without one, something answers from far away
  beastcmd:function(c,f,o,b,hit,T,pl){var be=!!o.beastK;hit(be?1.35:1,'ninjutsu');var n=be?(b.sig?3:2):b.emsPeak?2:1;o.skip=Math.max(o.skip||0,n);if(be)addMod(o,'atk',b.emsPeak?-35:-20,3);
    return be?(pl?'“Stand still.” It does, for '+n+' turns, and the claws were its own':'the beast stands still for '+n+' turns'):'something enormous answers from far away and strikes for one breath ('+(n>1?n+' turns':'1 turn')+' of dread)';},
  // Fugaku R: nearly every attack misses, and every miss is answered
  foresight:function(c,f,o,b,hit){hit(.55,'taijutsu');f.fgs=(b.emsPeak?5:b.sig?4:3)+1;f.fgM=b.emsPeak?.8:b.sig?.65:.5;return 'the next '+(f.fgs-1)+' rounds have already happened (dodge and strike back)';},
  // Kagami L: an image that fights along and copies the last jutsu of the other side
  mirrorworld:function(c,f,o,b,hit){hit(.7,'genjutsu');f.mir=b.emsPeak?5:b.sig?4:3;f.mirM=b.emsPeak?.8:b.sig?.65:.5;f.mirNew=1;return 'a second '+(f.isP?'you':f.name)+' steps out of the mirror ('+f.mir+' rounds)';},
  // Kagami R: things are what they are
  trueface:function(c,f,o,b,hit){var fake=(o.shield>0)||o.phase>0||o.mir>0||o.fgs>0||o.refl>0||o.husk>0||(o.mods||[]).some(function(m){return m.v>0;});
    o.shield=0;o.phase=0;o.mir=0;o.fgs=0;o.refl=0;o.husk=0;o.fateReflect=0;o.fore=false;o.mods=(o.mods||[]).filter(function(m){return !(m.v>0);});hit(fake?(b.sig?1.45:1.25):1,'genjutsu');
    var n=0;f.sts=(f.sts||[]).filter(function(s){if(/^(fum|fear|sleep|blind|charm|conf)/.test(s.k)){n++;return false;}return true;});
    var d=b.emsPeak?-45:b.sig?-35:-25;addMod(o,'def',d,3);addMod(o,'dodge',-20,3);return (fake?'every trick falls off ':'the weak side shows ')+(f.isP?o.name:'you')+' ('+d+'% defence)'+(n?', and what was in '+(f.isP?'your':f.name+'’s')+' head is gone':'');},
  // Tajima L: every wound of this fight, in one blow
  blooddebt:function(c,f,o,b,hit){var d=f.debt||0,q=d/f.maxhp,m=Math.min(b.emsPeak?5.2:b.sig?4.6:4,.35+q*(b.emsPeak?5.4:b.sig?4.8:4.2));hit(m,'ninjutsu',true);f.debt=0;return q<.15?'there is hardly anything to pay back yet':(q<.6?'every wound of this fight goes back where it came from':'the whole debt, in one blow')+' ('+Math.round(d)+' wounds’ worth)';},
  // Tajima R: he stands in front. What it costs counts twice for the debt
  fathershield:function(c,f,o,b,hit){f.fsh=(b.emsPeak?4:3)+1;f.fshM=b.emsPeak?.35:b.sig?.42:.5;var h=Math.round(f.maxhp*(b.sig?.14:.1));f.hp=Math.min(f.maxhp,f.hp+h);return 'nothing gets past '+(f.isP?'you':f.name)+' for '+(f.fsh-1)+' rounds (blows halved, and they count twice for the debt)';}};
var _f=mkuFire;mkuFire=function(c,f,o,a,stg,mast,pl,side){
  var k=a&&DO[a.kind];if(!k)return _f.apply(this,arguments);
  const visual=a.kind==='blooddebt'?{debt:Math.min(1,(f.debt||0)/Math.max(1,f.maxhp))}:undefined;
  var b=pl&&typeof msTreeBonus==='function'?msTreeBonus(a.id):{tier:0,dmg:1,sig:false,emsPeak:false},pw=(a.pw||2400)*(1+.12*(stg||0))*(b.tier>0?b.dmg:mast?1.2:1),txt=[],said=k(c,f,o,b,function(m,type,pierce){
    var sh=o.shield,gd=o.guard;if(pierce){o.shield=0;o.guard=0;}var x=dealDamage(c,f,o,Math.max(1,Math.round(pw*m)),type,true);if(pierce){o.shield=sh;o.guard=gd;}txt.push(x.dodged?'dodged':x.dmg+' damage');},pl?o.name:'you',pl);
  txt.push(said);c.log.push('🩸 '+(pl?'You use ':f.name+' uses ')+a.n+' — '+txt.join(', ')+'.');return visual;};
/* blows: seen before they land, halved by the shield, written down for the debt */
var _dd=dealDamage;dealDamage=function(c,f,o,pw,type,sure){
  if(!o||o===f||!c||c._msn)return _dd.apply(this,arguments);
  if(o.fgs>0&&R()<(sure?.6:.88)){c._msn=1;try{var x=dealDamage(c,o,f,Math.round(basePow(o.lv)*1.5*(o.fgM||.5)),'taijutsu',true);c.log.push('👁️ '+(o.isP?'You were':o.name+' was')+' already standing somewhere else, and hit'+(o.isP?'':'s')+' back for '+x.dmg+'.');}finally{c._msn=0;}return {dmg:0,dodged:true};}
  var a=arguments,sh=o.fsh>0;if(sh){a=[].slice.call(a);a[3]=pw*(o.fshM||.5);}
  var r=_dd.apply(this,a);if(r&&r.dmg>0)o.debt=(o.debt||0)+r.dmg*(sh?2:1);return r;};
/* the image in the mirror strikes after its owner */
function lastJutsu(f,act){var m=(f.moves||[]).filter(function(m){return m.id===act;})[0],d=m&&(m.fx||[]).filter(function(e){return e.k==='d';});if(d&&d.length)f.lastJ={n:m.name,p:d.reduce(function(s,e){return s+e.p;},0),s:d[0].s};}
var _do=doAction;doAction=function(c,f,o,act){var r=_do.apply(this,arguments);try{lastJutsu(f,act);
  if(f.mirNew)f.mirNew=0;else if(f.mir>0&&!c.over&&o&&o.hp>0&&f.hp>0){f.mir--;var j=o.lastJ,x=dealDamage(c,f,o,Math.round(clamp(j?j.p:0,basePow(f.lv),2000)*(f.mirM||.5)),j?j.s:'taijutsu');
    c.log.push('🪞 The image '+(j?'answers with '+(o.isP?'your':o.name+'’s')+' own '+j.n:'strikes when '+(f.isP?'you do':f.name+' does'))+': '+(x.dodged?'dodged':x.dmg+' damage')+(f.mir?'':', and then there’s only glass')+'.');}}catch(e){if(window.SL_DEBUG)throw e;}return r;};
var _et=endTurn;endTurn=function(c,f){var r=_et.apply(this,arguments);if(f.fgs>0)f.fgs--;if(f.fsh>0)f.fsh--;return r;};
var _ef=enemyFighter;enemyFighter=function(en){var f=_ef.apply(this,arguments);try{if(en&&(en.beast||en.cid&&BJ_K.some(function(k){return bjWho(k).jar===en.cid;})))f.beastK=1;}catch(e){}return f;};
try{combatAPI.doAction=doAction;combatAPI.enemyFighter=enemyFighter;}catch(e){}

/* ==== in life ==== */
function has(ab){return !!(S&&S.alive&&S.mk&&!S.blind&&((mkuHasSocket('L')&&S.mk.L.ab===ab)||(mkuHasSocket('R')&&S.mk.R.ab===ab)||msInherited().indexOf(ab)>=0));}
function strain(n){if(!S)return;if(mkuEMS()){S.health=clamp((S.health||80)-Math.ceil(n/4),1,100);return;}S.strain=Math.min(100,(S.strain||0)+n);
  if(S.strain>=100&&!S.blind){S.blind=true;log('🌑 You looked once too often. It’s dark now, and it stays dark.','bad');}}
function took(n){strain(38);S.health=clamp((S.health||80)-14,1,100);S.happiness=clamp((S.happiness||50)+6,0,100);log('🩸 Father’s Shield: the blow was meant for '+n+'. You were standing there first. '+n+' lives.','kg');if(window.ENGINE)try{ENGINE.run(['keep:shielded']);}catch(_){}}
/* somebody of yours is about to die. true: it's being asked, and `die` runs only if you stay where you are */
function shield(n,role,die){if(!has('father_shield')||S.age<14)return false;
  if(HEADLESS){took(n);return true;}
  queueModal({title:'🩸 '+n,text:'You see it a moment before it happens, the way you always see it. '+(role?'Your '+role+' ':'')+n+' is standing in the wrong place. There’s time for one step.\n\nYour right eye would pay for it'+(mkuEMS()?', and the rest of you too.':(S.strain||0)>=62?'. It has already paid for a lot. After this one it may stay dark.':'.'),
    choices:[{text:'Take the step',fn:function(){took(n);}},{text:'Stay where you are',fn:function(){die();S.trauma=clamp((S.trauma||0)+20,0,100);}}]});return true;}
function comrade(o){if(!o||!has('father_shield')||S._fsY===curYear())return false;S._fsY=curYear();took(o.n);return true;}
var _fd=famDeath;famDeath=function(f){var a=arguments,me=this;if(f&&f.alive!==false&&!f.charId&&f.age<=65&&f.age>=0&&shield(f.name,String(f.role||'').toLowerCase(),function(){_fd.apply(me,a);}))return;return _fd.apply(this,a);};

/* eyes run in families: the set of a parent, a brother, a grandmother */
function kin(){var L=[];(S.family||[]).forEach(function(f){var s=MKU_OWNER_SET[f.charId]||(f.mk&&mkuResolveSet(f.mku));if(!s||MKU_SET_IDS.indexOf(s)<0)return;var par=/^(mother|father)$/i.test(f.role||'');L.push({s:s,p:par?.5:.2,n:f.name,r:String(f.role||'').toLowerCase()});});return L.sort(function(a,b){return b.p-a.p;});}
var _roll=mkuRoll;mkuRoll=function(why){var f=window.SL_FORCE_MKU,k=null;if(why==='migrate'||f||!S||!S.mk||S.mk.L||S.mk.R)return _roll.apply(this,arguments);
  kin().some(function(x){if(R()<x.p){k=x;return true;}});if(!k)return _roll.apply(this,arguments);
  window.SL_FORCE_MKU=k.s;var r;try{r=_roll.apply(this,arguments);}finally{window.SL_FORCE_MKU=f;}log('🩸 It’s the pattern of your '+k.r+' '+k.n+'. The same eyes, looking out of another face.','kg');return r;};
MKU.roll=mkuRoll;

/* ==== words for the scripts ==== */
var E=ENGINE;
E.condition('eyepow',{args:'word',say:function(a){return 'the eye power '+((MKU_AB[a[0]]||{}).n||a[0]);},fn:function(a){return has(a[0]);}});
E.condition('strain',{args:'int',say:function(a){return 'eye strain from '+a[0];},fn:function(a){return (S.strain||0)>=+a[0];}});
E.effect('strain',{args:'int',fn:function(a){strain(+a);return '👁️ Your eyes pay for it';}});
E.effect('easeeye',{args:'int',fn:function(a){S.strain=Math.max(0,(S.strain||0)-+a);return '👁️ Your eyes rest';}});
return {has:has,strain:strain,shield:shield,comrade:comrade,kin:kin,DO:DO};
})();
window.MSNEW=MSNEW;
