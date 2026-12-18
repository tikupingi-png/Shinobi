/* ---------- Stronger Mangekyō Sharingan + Senju bloodlines (mkboost.js, v0.4.5), Tiku-approved numbers ----------
   Inlined after dmgrank.js (MKBOOST placeholder).
   Canon Mangekyō powers hit with fixed power like jutsu: Tsukuyomi 2600 + 2-turn stun, Amaterasu 2400 + black flames (300 a turn for 4 turns),
   Kagutsuchi 2200 + flame shield, Kamui 2000 counter + next hit passes through, Kotoamatsukami ends the fight (once per fight, 10-year recharge).
   Susanoo: Ribcage shield 1500, Skeletal 1400, Armoured 2200, Perfect 3400. Senju: Wood, Tsunami and Vitality boosted, Senju clan +25% max HP. */
var MKB_POW={trance:2600,pyre:2400,shaper:2200,phase:2000,command:1200,bulwark:2200};
mkuFire=function(c,f,o,a,stg,mast,pl){
  var A=pl?'You':f.name,T=pl?o.name:'you',pw=(MKB_POW[a.kind]||2000)*(1+0.1*(stg||0))*(mast?1.15:1),k=a.kind,txt=[],r;
  function hit(m){var x=dealDamage(c,f,o,pw*m,'genjutsu',true);txt.push(x.dodged?'dodged':x.dmg+' damage');return x;}
  if(k==='trance'){hit(1);o.skip=Math.max(o.skip,2);txt.push(T+' '+(pl?'is':'are')+' trapped in the illusion (stunned 2 turns)');}
  else if(k==='pyre'){hit(1);var pct=Math.min(0.2,300/Math.max(1,o.maxhp));if(o.dots.length>=3)o.dots.shift();o.dots.push({id:'black_flame',pct:pct,t:4,ic:'⚫',lab:'black flames'});txt.push('black flames that cannot be put out');}
  else if(k==='shaper'){hit(1);var sv=Math.round(f.maxhp*(0.15+0.03*stg)*(mast?1.25:1));f.shield+=sv;f.shT=Math.max(f.shT,3);txt.push('+'+sv+' flame shield');}
  else if(k==='phase'){hit(1);f.phase=2;txt.push('the next hit passes through');}
  else if(k==='command'){
    var kRest=pl&&S&&S.mk&&S.mk.u&&S.mk.u.koto!=null&&S.age-S.mk.u.koto<10; // Kotoamatsukami needs 10 years to recharge, and counts as the one fight-ender
    if(f.kotoUsed||f.feUsed||kRest){hit(1);o.skip=Math.max(o.skip,1);txt.push(kRest?'Kotoamatsukami is still recharging (ready at age '+(S.mk.u.koto+10)+'): the order only stalls them':f.feUsed&&!f.kotoUsed?'you already used your fight-ender: the order only stalls them':'the order lands: no action');}
    else{f.kotoUsed=1;f.feUsed=1;if(pl&&S&&S.mk&&S.mk.u)S.mk.u.koto=S.age;var huge=o.maxhp>=f.maxhp*2.2;if(huge){hit(1);o.skip=Math.max(o.skip,1);txt.push('their will is too strong to rewrite');}else{o.hp=0;c.sealed=o.isP?'p':'e';txt.push(T+(pl?' turns':' turn')+' to '+(pl?'your':'their')+' side. The fight is over');}}}
  else if(k==='bulwark'){hit(1);var bs=Math.round(f.maxhp*0.3);f.shield+=bs;f.shT=Math.max(f.shT,3);f.guard=Math.max(f.guard>1?0.6:f.guard,0.5);txt.push('Susanoo rises (+'+bs+' shield)');}
  c.log.push('🩸 '+A+' use'+(pl?'':'s')+' '+a.n+' — '+txt.join(', ')+'.');
};
(function(){var T=D.techs;function setD(id,v){var t=T[id];if(!t)return;var ds=(t.e||[]).filter(function(x){return x.k==='d';});if(ds.length){var s=ds.reduce(function(a,x){return a+x.p;},0);ds.forEach(function(x){x.p=Math.round(x.p*v/s);});if(t.p>0)t.p=ds[0].p;}}
  function setS(id,v){var t=T[id];if(t)(t.e||[]).forEach(function(x){if(x.k==='s')x.v=v;});}
  setS('tq_uchiha_susanoo_ribcage',1500);setD('tq_uchiha_susanoo_skeletal',1400);setD('tq_uchiha_susanoo_armoured',2200);setD('tq_uchiha_susanoo_perfect',3400);
  // Senju bloodlines
  setD('tq_senju_true_thousand_hands',3400);setD('tq_senju_wood_dragon',1600);setD('tq_senju_deep_forest',1500);
  setD('tq_senju_tsu_dominion',2200);setD('tq_senju_tsu_great_tsunami',1800);setD('tq_senju_tsu_breaker_wave',1000);setD('tq_senju_tsu_riptide_bind',400);setD('tq_senju_tsu_ripple',150);
  setD('tq_senju_vit_life_burst',1000);
  Object.keys(T).forEach(function(id){if(id.indexOf('tq_senju_vit_')!==0||id.indexOf('@')>=0)return;(T[id].e||[]).forEach(function(x){if(x.k==='h')x.v=id==='tq_senju_vit_overflow'?100:Math.min(100,x.v*2);});});
  if(T.tq_senju_wood_binding)(T.tq_senju_wood_binding.e||[]).forEach(function(x){if(x.k==='t'){x.c=0.9;x.t=2;}});})();
var MKB_SENJU_ACT={'t:tq_senju_wood_binding':'bind','t:tq_senju_vit_heartwood_body':'heart'};
var _mkbDo=doAction;doAction=function(c,f,o,act){var k=MKB_SENJU_ACT[act],cd0=k?(f.cds[act]||0):0,ch0=f.ch;var r=_mkbDo.apply(this,arguments);
  if(k&&((f.cds[act]||0)>cd0||f.ch<ch0)&&!c.over){if(k==='bind'&&o.hp>0){o.skip=Math.max(o.skip,2);c.log.push('🌳 Wooden roots lock '+(o.isP?'you':o.name)+' in place for 2 turns.');}
    if(k==='heart'){addMod(f,'def',30,5);var sv=Math.round(f.maxhp*0.1);f.shield+=sv;f.shT=Math.max(f.shT,5);c.log.push('🌳 Heartwood Body: about 40% of incoming damage is blocked for 5 turns.');}}
  return r;};
var _mkbPF=playerFighter;playerFighter=function(){var f=_mkbPF.apply(this,arguments);try{if(S&&S.clan==='clan_senju'&&f&&!f.senjuHP){f.senjuHP=1;var fr=f.hp/f.maxhp;f.maxhp=Math.round(f.maxhp*1.25);f.hp=Math.round(f.maxhp*fr);}}catch(e){}return f;};
try{combatAPI.playerFighter=playerFighter;}catch(e){}
