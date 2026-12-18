/* ---------- Stronger Mangekyō Sharingan (8-set rework) + Senju bloodlines (mkboost.js) ----------
   Inlined after dmgrank.js (MKBOOST placeholder).
   All 17 MS abilities hit with high combat damage, distinct mechanics, no NaN, and real consequences.
   Susanoo: Ribcage shield 1500, Skeletal 1400, Armoured 2200, Perfect 3400. Senju: Wood, Tsunami, Vitality boosted, Senju +25% max HP. */
mkuFire=function(c,f,o,a,stg,mast,pl,side){
  var A=pl?'You':f.name,T=pl?o.name:'you',pw=(a.pw||2400)*(1+0.12*(stg||0))*(mast?1.2:1),k=a.kind,txt=[];
  function hit(m,type,pierce){
    var svSh=0,svGd=1;
    if(pierce){svSh=o.shield||0;svGd=o.guard!=null?o.guard:1;o.shield=0;o.guard=1;}
    var x=dealDamage(c,f,o,Math.max(1,Math.round(pw*(m||1))),type||'genjutsu',!pierce);
    if(pierce){o.shield=svSh;o.guard=svGd;}
    txt.push(x.dodged?'dodged':x.dmg+' damage');
    return x;
  }
  if(k==='trance'){
    // Itachi L: Tsukuyomi — massive psychic burst + 2-turn stun, fight-ender on weak/low-HP foes
    hit(1,'genjutsu',false);
    o.skip=Math.max(o.skip||0,2);
    if(o.hp>0&&(o.hp<=o.maxhp*0.35||o.maxhp<=f.maxhp*0.65)&&!f.feUsed){
      f.feUsed=1;o.hp=0;c.sealed=o.isP?'p':'e';
      txt.push('72 hours of torment shatter '+T+' instantly (fight-ender)');
    }else{
      txt.push(T+' '+(pl?'is':'are')+' trapped in Tsukuyomi (stunned 2 turns)');
    }
  }else if(k==='pyre'){
    // Itachi R / Sasuke L: Amaterasu — huge black-flame hit + unstoppable burn
    hit(1,'ninjutsu',false);
    var pct=Math.min(0.22,Math.max(0.08,350/Math.max(1,o.maxhp)));
    if(o.dots.length>=3)o.dots.shift();
    o.dots.push({id:'black_flame',pct:pct,t:4,ic:'⚫',lab:'black flames'});
    txt.push('unstoppable black flames (4 turns)');
  }else if(k==='shaper'){
    // Sasuke R: Kagutsuchi — flame spikes (+30% vs burning foes) + blazing flame shield
    var burning=(o.dots||[]).some(function(d){return /flame|burn/.test((d.id||'')+(d.lab||''));});
    hit(burning?1.3:1,'ninjutsu',false);
    var sv=Math.round(f.maxhp*(0.18+0.03*(stg||0))*(mast?1.2:1));
    f.shield=(f.shield||0)+sv;f.shT=Math.max(f.shT||0,3);f.flameShield=3;
    txt.push((burning?'ignited spikes! ':'')+'+'+sv+' blazing flame shield');
  }else if(k==='warp_snipe'){
    // Obito/Kakashi L: Kamui Long-Range — massive warp-snipe piercing guards/shields
    hit(1.1,'ninjutsu',true);
    txt.push('space tears through guard and shields');
  }else if(k==='phase'){
    // Obito/Kakashi R: Kamui Short-Range — phase dodge (skips statuses too) + lethal warp counter
    hit(1,'ninjutsu',false);
    f.phase=2;
    txt.push('phased into Kamui space — incoming strikes and statuses pass through');
  }else if(k==='koto_subtle'){
    // Shisui L: Kotoamatsukami: Subtle — unblockable mind-crush burst + -30% enemy atk, 10y CD (1y with Hashirama cells)
    var kLeftL=pl&&typeof mkuKotoLeft==='function'?mkuKotoLeft('L'):0;
    if(kLeftL>0){
      hit(0.65,'genjutsu',true);addMod(o,'atk',-15,2);
      txt.push('Kotoamatsukami recharging ('+kLeftL+'y left): partial mind-crush');
    }else{
      if(pl&&typeof mkuMarkKoto==='function')mkuMarkKoto('L');
      hit(1.15,'genjutsu',true);addMod(o,'atk',-30,3);o.skip=Math.max(o.skip||0,1);
      txt.push('unblockable mind-crush (-30% enemy attack, 1-turn hesitation)');
    }
  }else if(k==='command'){
    // Shisui R: Kotoamatsukami: Command — instant combat fight-ender, 10y CD (1y with Hashirama cells)
    var kLeftR=pl&&typeof mkuKotoLeft==='function'?mkuKotoLeft('R'):0;
    if(f.kotoUsed||f.feUsed||kLeftR>0){
      hit(0.85,'genjutsu',true);o.skip=Math.max(o.skip||0,1);
      txt.push(kLeftR>0?'Kotoamatsukami recharging ('+kLeftR+'y left): order only stalls them':'fight-ender already spent: order stuns 1 turn');
    }else{
      f.kotoUsed=1;f.feUsed=1;
      if(pl&&typeof mkuMarkKoto==='function')mkuMarkKoto('R');
      var huge=o.maxhp>=f.maxhp*2.5;
      if(huge){hit(1.2,'genjutsu',true);o.skip=Math.max(o.skip||0,2);txt.push('their will resists full control — staggered 2 turns');}
      else{o.hp=0;c.sealed=o.isP?'p':'e';txt.push(T+(pl?' surrenders to your':' yields to their')+' command. Fight over');}
    }
  }else if(k==='record'){
    // Madara L: Jikan: Record — piercing counter-burst through clones/guards, strips buffs
    hit(1.05,'genjutsu',true);
    if(Array.isArray(o.mods))o.mods=o.mods.filter(function(m){return (m.v||0)<0;});
    addMod(f,'atk',20,3);
    txt.push('recorded every motion — pierced guards, stripped buffs (+20% ATK)');
  }else if(k==='rewind'){
    // Madara R: Jikan: Rewind — rewind 1-2 turns restoring HP/chakra, clearing debuffs/DoTs + burst
    var heal=Math.round(f.maxhp*0.30),chGain=Math.round(f.maxch*0.20);
    f.hp=Math.min(f.maxhp,f.hp+heal);
    f.ch=Math.min(f.maxch,f.ch+chGain);
    f.dots=[];
    if(Array.isArray(f.mods))f.mods=f.mods.filter(function(m){return (m.v||0)>=0;});
    hit(0.95,'genjutsu',false);
    txt.push('time rewound (+'+heal+' HP, +'+chGain+' chakra, debuffs cleared)');
  }else if(k==='reality'){
    // Naori L: Reality Gaze — heavy shatter-burst, +45% bonus vs illusions/buffs/shields and strips them
    var hasBuffs=(o.shield>0)||(o.phase>0)||((o.mods||[]).some(function(m){return (m.v||0)>0;}));
    hit(hasBuffs?1.45:1,'genjutsu',true);
    o.shield=0;o.phase=0;
    if(Array.isArray(o.mods))o.mods=o.mods.filter(function(m){return (m.v||0)<0;});
    txt.push(hasBuffs?'illusions & buffs shattered (+45% bonus)':'truth laid bare');
  }else if(k==='echo_loop'){
    // Naori R: Echo Loop — heavy loop burst + conditional fight-ender under 40% HP or lower tier
    hit(1,'genjutsu',false);
    var lowHp=o.hp>0&&o.hp<=o.maxhp*0.40;
    var lowTier=o.hp>0&&(o.lv||1)<(f.lv||1)-8;
    if((lowHp||lowTier)&&!f.feUsed){
      f.feUsed=1;o.hp=0;c.sealed=o.isP?'p':'e';
      txt.push(T+' locked in an endless loop (fight-ender)');
    }else{
      o.skip=Math.max(o.skip||0,1);
      txt.push('loop closes in (stunned 1 turn)');
    }
  }else if(k==='false_fate'){
    // Naka L: False Fate — massive armor-ignoring guaranteed crit
    hit(1.25,'taijutsu',true);
    txt.push('armor-ignoring fatal critical');
  }else if(k==='fate_rev'){
    // Naka R: Fate Reversal — strike + 2-turn reflection of 60% of heavy enemy blows
    hit(0.95,'genjutsu',false);
    f.fateReflect=2;
    txt.push('Fate Reversal active (reflects 60% of enemy damage for 2 turns)');
  }else if(k==='severance'){
    // Izuna L: Severance Gaze — line-of-sight visual slash piercing shields, massive bleed + armor shred
    hit(1.05,'ninjutsu',true);
    var bp=Math.min(0.20,Math.max(0.07,320/Math.max(1,o.maxhp)));
    if(o.dots.length>=3)o.dots.shift();
    o.dots.push({id:'ms_bleed',pct:bp,t:4,ic:'🩸',lab:'deep bleed'});
    addMod(o,'def',-30,3);
    txt.push('shield pierced — massive bleed & -30% armor shred');
  }else if(k==='zero_gap'){
    // Izuna R: Zero-Gap — instant speed-compression undodgeable first-strike, strips enemy evasion/speed
    hit(1.1,'taijutsu',true);
    addMod(o,'spd',-35,3);addMod(f,'spd',25,3);
    txt.push('instant speed-compression blitz (-35% enemy speed, +25% yours)');
  }else if(k==='bulwark'){
    // Shared Dual-MS Susanoo — colossal damage + massive armor shield
    var susMult=(pl&&typeof hasKG==='function'&&hasKG('kg_eternal_mangekyo_sharingan'))?1.2:1;
    hit(susMult,'ninjutsu',false);
    var bs=Math.round(f.maxhp*(0.30+(stg||0)*0.04));
    f.shield=(f.shield||0)+bs;f.shT=Math.max(f.shT||0,3);f.guard=Math.max(f.guard>1?0.6:f.guard,0.5);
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
        var ref=Math.max(1,Math.round(r.dmg*0.60));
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
