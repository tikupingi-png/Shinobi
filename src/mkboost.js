/* ---------- Stronger Mangekyō Sharingan (8-set rework) + Senju bloodlines (mkboost.js) ----------
   Inlined after dmgrank.js (MKBOOST placeholder).
   All 17 MS abilities hit with high combat damage, distinct mechanics, no NaN, and real consequences.
   Susanoo: Ribcage shield 1500, Skeletal 1400, Armoured 2200, Perfect 3400. Senju: Wood, Tsunami, Vitality boosted, Senju +25% max HP. */
// One opposing move is the three-second window in turn-based combat.
const jikanRecentDamage = new WeakMap();
const actionBeforeJikan = doAction;
doAction = function(c, f, o, act){
  const before = o.hp;
  const result = actionBeforeJikan.apply(this, arguments);
  if(!c.over && Number.isFinite(before) && Number.isFinite(o.hp)){
    jikanRecentDamage.set(o, {combat:c, turn:c.turn, before, lost:Math.max(0, before - o.hp)});
  }
  return result;
};
try{combatAPI.doAction=doAction;}catch(e){}

function jikanRewind(c, fighter, bonus){
  const impact = jikanRecentDamage.get(fighter);
  if(c.over || fighter.hp<=0 || !impact || impact.combat!==c || c.turn<impact.turn || c.turn>impact.turn+1)return 0;
  jikanRecentDamage.delete(fighter);
  const fraction = bonus.emsPeak ? 0.50 : bonus.sig ? 0.40 : bonus.tier>0 ? 0.35 : 0.30;
  const restored = Math.max(0, Math.min(impact.lost, impact.before-fighter.hp, fighter.maxhp-fighter.hp, Math.round(fighter.maxhp*fraction)));
  fighter.hp += restored;
  return restored;
}
mkuFire=function(c,f,o,a,stg,mast,pl,side){
  var b=(pl&&typeof msTreeBonus==='function'&&a&&a.id)?msTreeBonus(a.id):{tier:0,dmg:1,ch:1,strain:1,cdSub:0,sig:false,emsPeak:false};
  var dmgBoost=b.tier>0?b.dmg:(mast?1.2:1);
  var A=pl?'You':f.name,T=pl?o.name:'you',pw=(a.pw||2400)*(1+0.12*(stg||0))*dmgBoost,k=a.kind,txt=[];
  function hit(m,type,pierce){
    var svSh=0,svGd=1;
    if(pierce){svSh=o.shield||0;svGd=o.guard!=null?o.guard:1;o.shield=0;o.guard=1;}
    var x=dealDamage(c,f,o,Math.max(1,Math.round(pw*(m||1))),type||'genjutsu',!pierce);
    if(pierce){o.shield=svSh;o.guard=svGd;}
    txt.push(x.dodged?'dodged':x.dmg+' damage');
    return x;
  }
  if(k==='trance'){
    // Itachi L: Tsukuyomi — massive psychic burst + stun, fight-ender on weak/low-HP foes
    hit(1,'genjutsu',false);
    var stunT=b.emsPeak?3:2;
    o.skip=Math.max(o.skip||0,stunT);
    var fePct=b.emsPeak?0.55:b.sig?0.45:0.35;
    if(o.hp>0&&(o.hp<=o.maxhp*fePct||o.maxhp<=f.maxhp*0.65)&&!f.feUsed){
      f.feUsed=1;o.hp=0;c.sealed=o.isP?'p':'e';
      txt.push('72 hours of torment shatter '+T+' instantly (fight-ender)');
    }else{
      txt.push(T+' '+(pl?'is':'are')+' trapped in Tsukuyomi (stunned '+stunT+' turns)');
    }
  }else if(k==='pyre'){
    // Itachi R / Sasuke L: Amaterasu — huge black-flame hit + unstoppable burn
    if(b.emsPeak){o.shield=0;o.guard=1;}
    hit(1,'ninjutsu',b.emsPeak);
    var bMult=b.emsPeak?1.5:b.sig?1.35:1;
    var pct=Math.min(0.28,Math.max(0.08,(350*bMult)/Math.max(1,o.maxhp)));
    var bTurns=b.emsPeak?6:b.sig?5:4;
    if(o.dots.length>=3)o.dots.shift();
    o.dots.push({id:'black_flame',pct:pct*ampSage154(f),t:bTurns,ic:'⚫',lab:'black flames'});
    txt.push('unstoppable black flames ('+bTurns+' turns'+(b.emsPeak?', guard incinerated':'')+')');
  }else if(k==='shaper'){
    // Sasuke R: Kagutsuchi — flame spikes (+30%/50%/65% vs burning foes) + blazing flame shield
    var burning=(o.dots||[]).some(function(d){return /flame|burn/.test((d.id||'')+(d.lab||''));});
    var burnM=b.emsPeak?1.65:b.sig?1.5:1.3;
    hit(burning?burnM:1,'ninjutsu',false);
    var shM=b.emsPeak?1.45:b.sig?1.25:(mast?1.2:1);
    var sv=Math.round(f.maxhp*(0.18+0.03*(stg||0))*shM);
    var fsT=b.emsPeak?5:b.sig?4:3;
    f.shield=(f.shield||0)+sv;f.shT=Math.max(f.shT||0,fsT);f.flameShield=fsT;
    txt.push((burning?'ignited spikes! ':'')+'+'+sv+' blazing flame shield');
  }else if(k==='warp_snipe'){
    // Obito/Kakashi L: Kamui Long-Range — massive warp-snipe piercing guards/shields
    var execM=(b.emsPeak&&o.hp<=o.maxhp*0.5)?1.25:1.1;
    hit(execM,'ninjutsu',true);
    if(b.sig)addMod(o,'def',b.emsPeak?-40:-25,3);
    txt.push('space tears through guard and shields'+(b.sig?' ('+(b.emsPeak?'-40%':'-25%')+' DEF)':''));
  }else if(k==='phase'){
    // Obito/Kakashi R: Kamui Short-Range — phase dodge (skips statuses too) + lethal warp counter
    hit(1,'ninjutsu',false);
    var phT=b.emsPeak?4:b.sig?3:2;
    f.phase=Math.max(f.phase||0,phT);
    if(b.sig)addMod(f,'spd',15,3);
    if(b.emsPeak)addMod(f,'atk',20,3);
    txt.push('phased into Kamui space ('+phT+' turns)');
  }else if(k==='koto_subtle'){
    // Shisui L: Kotoamatsukami: Subtle — unblockable mind-crush burst + enemy atk debuff
    var kLeftL=pl&&typeof mkuKotoLeft==='function'?mkuKotoLeft('L'):0;
    if(kLeftL>0){
      hit(b.emsPeak?0.85:0.65,'genjutsu',true);addMod(o,'atk',-15,2);
      txt.push('Kotoamatsukami recharging ('+kLeftL+'y left): partial mind-crush');
    }else{
      if(pl&&typeof mkuMarkKoto==='function')mkuMarkKoto('L');
      hit(1.15,'genjutsu',true);
      var atkDeb=b.emsPeak?-55:b.sig?-45:-30;
      addMod(o,'atk',atkDeb,3);
      if(b.emsPeak)addMod(o,'def',-25,3);
      o.skip=Math.max(o.skip||0,b.sig?2:1);
      txt.push('unblockable mind-crush ('+atkDeb+'% enemy attack'+(b.sig?', 2-turn hesitation':', 1-turn hesitation')+')');
    }
  }else if(k==='command'){
    // Shisui R: Kotoamatsukami: Command — instant combat fight-ender
    var kLeftR=pl&&typeof mkuKotoLeft==='function'?mkuKotoLeft('R'):0;
    if(f.kotoUsed||f.feUsed||kLeftR>0){
      hit(b.emsPeak?1.05:0.85,'genjutsu',true);o.skip=Math.max(o.skip||0,b.sig?2:1);
      txt.push(kLeftR>0?'Kotoamatsukami recharging ('+kLeftR+'y left): order only stalls them':'fight-ender already spent: order stuns');
    }else{
      f.kotoUsed=1;f.feUsed=1;
      if(pl&&typeof mkuMarkKoto==='function')mkuMarkKoto('R');
      var bossLim=b.emsPeak?5.0:b.sig?3.5:2.5;
      var huge=o.maxhp>=f.maxhp*bossLim;
      if(huge){hit(1.25,'genjutsu',true);o.skip=Math.max(o.skip||0,b.emsPeak?3:2);txt.push('their will resists full control — staggered');}
      else{o.hp=0;c.sealed=o.isP?'p':'e';txt.push(T+(pl?' surrenders to your':' yields to their')+' command. Fight over');}
    }
  }else if(k==='record'){
    // Madara L: Jikan: Record — piercing counter-burst through clones/guards, strips buffs
    hit(1.05,'genjutsu',true);
    if(Array.isArray(o.mods))o.mods=o.mods.filter(function(m){return (m.v||0)<0;});
    if(b.emsPeak){o.shield=0;o.phase=0;}
    var atkUp=b.emsPeak?45:b.sig?35:20;
    addMod(f,'atk',atkUp,3);
    if(b.sig)addMod(f,'spd',b.emsPeak?30:20,3);
    txt.push('recorded every motion — pierced guards, stripped buffs (+'+atkUp+'% ATK)');
  }else if(k==='rewind'){
    const restored=jikanRewind(c,f,b);
    txt.push(restored>0?'three seconds rewound (+'+restored+' HP)':'no recent damage to rewind');
  }else if(k==='reality'){
    // Naori L: Reality Gaze — heavy shatter-burst, bonus vs illusions/buffs/shields and strips them
    var hasBuffs=(o.shield>0)||(o.phase>0)||((o.mods||[]).some(function(m){return (m.v||0)>0;}));
    var rBonus=b.emsPeak?1.85:b.sig?1.65:1.45;
    hit(hasBuffs?rBonus:1,'genjutsu',true);
    o.shield=0;o.phase=0;
    if(Array.isArray(o.mods))o.mods=o.mods.filter(function(m){return (m.v||0)<0;});
    if(b.sig)o.skip=Math.max(o.skip||0,1);
    if(b.emsPeak)addMod(o,'atk',-25,3);
    txt.push(hasBuffs?'illusions & buffs shattered (+'+Math.round((rBonus-1)*100)+'% bonus)':'truth laid bare');
  }else if(k==='echo_loop'){
    // Naori R: Echo Loop — heavy loop burst + conditional fight-ender
    hit(1,'genjutsu',false);
    var ePct=b.emsPeak?0.60:b.sig?0.50:0.40;
    var lowHp=o.hp>0&&o.hp<=o.maxhp*ePct;
    var lowTier=o.hp>0&&(o.lv||1)<(f.lv||1)-8;
    if((lowHp||lowTier)&&!f.feUsed){
      f.feUsed=1;o.hp=0;c.sealed=o.isP?'p':'e';
      txt.push(T+' locked in an endless loop (fight-ender)');
    }else{
      var eStun=b.emsPeak?2:1;
      o.skip=Math.max(o.skip||0,eStun);
      txt.push('loop closes in (stunned '+eStun+' turn'+(eStun>1?'s':'')+')');
    }
  }else if(k==='false_fate'){
    // Naka L: False Fate — massive armor-ignoring guaranteed crit
    var critM=b.emsPeak?1.65:b.sig?1.45:1.25;
    if(b.emsPeak)o.shield=0;
    hit(critM,'taijutsu',true);
    txt.push('armor-ignoring fatal critical');
  }else if(k==='fate_rev'){
    // Naka R: Fate Reversal — strike + reflection of heavy enemy blows
    hit(0.95,'genjutsu',false);
    var frT=b.sig?3:2;
    f.fateReflect=Math.max(f.fateReflect||0,frT);
    f.fateReflectPct=b.emsPeak?0.90:b.sig?0.75:0.60;
    if(b.emsPeak)addMod(f,'def',20,3);
    txt.push('Fate Reversal active (reflects '+Math.round(f.fateReflectPct*100)+'% of enemy damage for '+frT+' turns)');
  }else if(k==='severance'){
    // Izuna L: Severance Gaze — line-of-sight visual slash piercing shields, massive bleed + armor shred
    hit(1.05,'ninjutsu',true);
    var bp=Math.min(0.24,Math.max(0.07,(b.emsPeak?420:b.sig?370:320)/Math.max(1,o.maxhp)));
    var blT=b.emsPeak?6:b.sig?5:4;
    if(o.dots.length>=3)o.dots.shift();
    o.dots.push({id:'ms_bleed',pct:bp*ampSage154(f),t:blT,ic:'🩸',lab:'deep bleed'});
    var defSh=b.emsPeak?-60:b.sig?-45:-30;
    addMod(o,'def',defSh,3);
    txt.push('shield pierced — massive bleed ('+blT+'t) & '+defSh+'% armor shred');
  }else if(k==='zero_gap'){
    // Izuna R: Zero-Gap — instant speed-compression undodgeable first-strike, strips enemy evasion/speed
    hit(1.1,'taijutsu',true);
    var eSpd=b.emsPeak?-55:b.sig?-45:-35,pSpd=b.emsPeak?45:b.sig?35:25;
    addMod(o,'spd',eSpd,3);addMod(f,'spd',pSpd,3);
    if(b.sig)o.skip=Math.max(o.skip||0,1);
    txt.push('instant speed-compression blitz ('+eSpd+'% enemy speed, +'+pSpd+'% yours)');
  }else if(k==='bulwark'){
    // Shared Dual-MS Susanoo — colossal damage + massive armor shield
    var susMult=(pl&&typeof hasKG==='function'&&hasKG('kg_eternal_mangekyo_sharingan'))?1.2:1;
    hit(susMult,'ninjutsu',false);
    var shBase=b.emsPeak?0.55:b.sig?0.42:b.tier===3?0.36:b.tier===1?0.24:0.30;
    var bs=Math.round(f.maxhp*(shBase+(stg||0)*0.04));
    var sTurns=b.emsPeak?4:3;
    f.shield=(f.shield||0)+bs;f.shT=Math.max(f.shT||0,sTurns);f.guard=Math.max(f.guard>1?0.6:f.guard,0.5);
    txt.push('Susanoo rises (+'+bs+' armor shield)');
  }else{
    hit(1,'genjutsu',false);
  }
  c.log.push('🩸 '+A+' use'+(pl?'':'s')+' '+a.n+' — '+txt.join(', ')+'.');
};

/* Fate Reversal reflection & Kagutsuchi flame shield counter-burn */
var _mkbDD=dealDamage;
dealDamage=function(c,f,o,pw,type,canDodge){
  var r=_mkbDD.apply(this,arguments);
  try{
    if(r&&!r.dodged&&r.dmg>0&&o&&f&&o.hp>0&&f.hp>0&&!c._reflecting){
      if(o.fateReflect>0){
        c._reflecting=1;
        var ref=Math.max(1,Math.round(r.dmg*(o.fateReflectPct||0.60)));
        f.hp=Math.max(0,f.hp-ref);
        o.fateReflect--;
        c.log.push('🪞 Fate Reversal turns the blow back on '+(f.isP?'you':f.name)+' for '+ref+' damage!');
        c._reflecting=0;
      }
      if(o.flameShield>0&&f.hp>0){
        var fb=Math.max(1,Math.round(f.maxhp*0.05));
        f.hp=Math.max(0,f.hp-fb);
        o.flameShield--;
        c.log.push('🔥 Kagutsuchi’s flame shield sears '+(f.isP?'you':f.name)+' for '+fb+' damage!');
      }
    }
  }catch(e){if(c)c._reflecting=0;}
  return r;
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
