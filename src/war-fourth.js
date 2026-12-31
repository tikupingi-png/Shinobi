/* ---------- Phase 5B: Fourth Great Ninja War — Allied Shinobi Forces Campaign (war-fourth.js) ----------
   Self-contained Year 79 Allied Shinobi Forces campaign.
   - 5 meaningful divisions: Front Line / Mid-Range, Ambush & Surprise Attack, Medical & Logistical Support,
     Sensor & Intel, Commando.
   - 5 interactive beats (Mobilization & Division Assignment -> Day One Edo/Zetsu -> Turning the Tide ->
     Final Push & Sealing -> Canon Peace Aftermath).
   - Hard rule: EVERY modal has >= 2 real interactive choices (zero single-button click-throughs).
   - Strictly Naruto/Shippuden canon only. Old saves safe via lazy S.war4 initialization.
   - Never touches Warring States Codex books or WLEDGER keys. */
(function(){
'use strict';

var W4_DIVISIONS = [
  {
    id: 'frontline',
    name: 'Front Line / Mid-Range',
    shortName: 'Front Line',
    icon: '⚔️',
    unit: 'First & Second Divisions',
    commanderId: 'char_darui',
    commanderAltId: 'char_kitsuchi',
    commanderFallback: 'the First and Second Division commanders',
    statKeys: ['taijutsu', 'strength', 'stamina'],
    statLabel: 'Taijutsu · Strength · Health',
    roleNote: 'Hold the coastal and canyon vanguard against Edo Tensei veterans and White Zetsu columns.',
    medalHigh: 'Allied Vanguard Star',
    medalStd: 'Front Line Service Ribbon',
    enemyName: 'Edo Tensei Cloud-Shatterer',
    enemyTier: 'A'
  },
  {
    id: 'ambush',
    name: 'Ambush & Surprise Attack',
    shortName: 'Ambush',
    icon: '🪤',
    unit: 'Surprise Attack Division',
    commanderId: 'char_kankuro_kazekage',
    commanderFallback: 'the Surprise Attack captain',
    statKeys: ['speed', 'ninjutsu', 'perception'],
    statLabel: 'Speed · Ninjutsu · Perception',
    roleNote: 'Strike ahead of the main line, intercept Edo Tensei scouts, and spring counter-traps.',
    medalHigh: 'Shadow Striker Cross',
    medalStd: 'Surprise Attack Citation',
    enemyName: 'Edo Tensei Vanguard Scout',
    enemyTier: 'A'
  },
  {
    id: 'medical',
    name: 'Medical & Logistical Support',
    shortName: 'Medical',
    icon: '🩺',
    unit: 'Logistical & Medical Division',
    commanderId: null,
    commanderName: 'Shizune',
    commanderFallback: 'the Medical Corps captain',
    statKeys: ['chakra_control', 'intelligence', 'chakra_reserve'],
    statLabel: 'Chakra Control · Intelligence · Chakra',
    roleNote: 'Keep the wounded alive, purge White Zetsu impostors from camp, and channel chakra relays.',
    medalHigh: 'White Lotus Lifesaver',
    medalStd: 'Medical Corps Commendation',
    enemyName: 'White Zetsu Camp Infiltrator',
    enemyTier: 'B'
  },
  {
    id: 'sensor',
    name: 'Sensor & Intel',
    shortName: 'Sensor & Intel',
    icon: '🧭',
    unit: 'Intelligence & Sensor Division',
    commanderId: 'char_ao',
    commanderAltId: 'char_inoichi_yamanaka',
    commanderFallback: 'the Allied HQ Sensor captains',
    statKeys: ['perception', 'intelligence', 'genjutsu'],
    statLabel: 'Perception · Intelligence · Genjutsu',
    roleNote: 'Track subterranean Zetsu tunnels, map Edo signatures, and hold the Allied HQ mind-link.',
    medalHigh: 'Allied Eye of Intel',
    medalStd: 'Sensor Division Citation',
    enemyName: 'Edo Tensei Signal Jammer',
    enemyTier: 'A'
  },
  {
    id: 'commando',
    name: 'Commando',
    shortName: 'Commando',
    icon: '🗡️',
    unit: 'Fifth Special Battle Division',
    commanderId: null,
    commanderName: 'General Mifune',
    commanderFallback: 'the Fifth Division commander',
    statKeys: ['speed', 'willpower', 'taijutsu'],
    statLabel: 'Speed · Willpower · Taijutsu',
    roleNote: 'Rapid-response flank strikes beside Iron Country samurai against Edo commanders and the statue flank.',
    medalHigh: 'Iron Banner Commando Cross',
    medalStd: 'Special Division Distinction',
    enemyName: 'Edo Tensei Blade Commander',
    enemyTier: 'A'
  }
];

function w4DivById(id){
  for(var i=0;i<W4_DIVISIONS.length;i++){
    if(W4_DIVISIONS[i].id===id)return W4_DIVISIONS[i];
  }
  return W4_DIVISIONS[0];
}

function w4Killed(name){
  try{ return typeof hxKilledName==='function' && !!hxKilledName(name); }catch(e){ return false; }
}

function w4AliveCanon(cid, y){
  if(!cid)return false;
  try{
    if(!TL || !TL[cid])return false;
    if(typeof canonAlive==='function' && !canonAlive(cid, y==null?curYear():y))return false;
    var c=CHAR && CHAR[cid];
    if(c && c.name && w4Killed(c.name))return false;
    return true;
  }catch(e){ return false; }
}

function w4CommanderLabel(div){
  var y=curYear();
  if(div.commanderId && w4AliveCanon(div.commanderId, y)){
    var c1=CHAR[div.commanderId];
    var nm1=c1?c1.name:null;
    if(div.commanderAltId && w4AliveCanon(div.commanderAltId, y)){
      var c2=CHAR[div.commanderAltId];
      if(nm1 && c2 && c2.name)return nm1+' and '+c2.name;
    }
    if(nm1)return nm1;
  }
  if(div.commanderAltId && w4AliveCanon(div.commanderAltId, y)){
    var ca=CHAR[div.commanderAltId];
    if(ca && ca.name)return ca.name;
  }
  if(div.commanderName && !w4Killed(div.commanderName))return div.commanderName;
  return div.commanderFallback;
}

function w4StatAvg(div, s){
  s=s||S;
  if(!s || !s.stats)return 30;
  var sum=0, n=0;
  for(var i=0;i<div.statKeys.length;i++){
    var v=s.stats[div.statKeys[i]];
    if(typeof v==='number'){sum+=v;n++;}
  }
  return n?Math.round(sum/n):30;
}

function w4Recommend(s){
  s=s||S;
  var best=W4_DIVISIONS[0], bestScore=-1;
  for(var i=0;i<W4_DIVISIONS.length;i++){
    var sc=w4StatAvg(W4_DIVISIONS[i], s);
    if(sc>bestScore){bestScore=sc;best=W4_DIVISIONS[i];}
  }
  return best.id;
}

function w4Ensure(s){
  s=s||S;
  if(!s || typeof s!=='object')return null;
  if(!s.war4 || typeof s.war4!=='object'){
    s.war4={
      active:false,
      resolved:false,
      year:79,
      beat:0,
      division:null,
      stance:'allied',
      score:0,
      wounds:0,
      bonds:[],
      choices:[],
      lastNote:'',
      medal:null,
      aftermath:null
    };
  }
  var w=s.war4;
  if(!Array.isArray(w.bonds))w.bonds=[];
  if(!Array.isArray(w.choices))w.choices=[];
  if(typeof w.score!=='number')w.score=0;
  if(typeof w.wounds!=='number')w.wounds=0;
  if(typeof w.beat!=='number')w.beat=0;
  if(typeof w.lastNote!=='string')w.lastNote='';
  return w;
}

function w4Eligible(s){
  s=s||S;
  if(!s || !s.alive)return false;
  var y=(typeof curYear==='function')?curYear():((s.by||0)+(s.age||0));
  if(y!==79)return false;
  if((s.age||0)<12)return false;
  if(s===S && window.RAINWAR)RAINWAR.mark();
  if(s.wars && s.wars.ww4 && s.wars.ww4.out==='prevented')return false; // also the life with the War for the Rain (crisis-rainwar.js)
  if(s.war4 && s.war4.resolved)return false;
  return true;
}

function w4IsRogueOrWanderer(s){
  s=s||S;
  return !!(s && (s.village==='village_none' || (s.rogue && s.rogue.active)));
}

function w4AddBond(w, cid, label, relDelta){
  if(label && w.bonds.indexOf(label)<0)w.bonds.push(label);
  if(cid && w4AliveCanon(cid, curYear()) && typeof stAddRel==='function'){
    try{ stAddRel(cid, relDelta||10); }catch(e){}
  }
}

function w4CheckSuccess(div, threshold){
  var avg=w4StatAvg(div, S);
  var rk=(typeof RANK_IDX!=='undefined' && S && RANK_IDX[S.rank])?RANK_IDX[S.rank]:2;
  var lv=(S && S.level)||10;
  var eff=avg + rk*4 + Math.min(20, Math.floor(lv/3));
  return eff >= threshold;
}

function w4QueueNext(m){
  if(!m)return;
  if(modalOn && Array.isArray(modalQ)){
    modalQ.unshift(m);
  }else{
    queueModal(m);
  }
}

function w4Fight(title, enemyName, tier, onDone){
  var en=(typeof stEnemy==='function')?stEnemy(enemyName, null, tier||'A', 2):genEnemy(tier||'A',{generic:1});
  en.name=enemyName;
  var spec={
    kind:'edo',
    rank:tier||'A',
    title:title,
    enemy:en,
    lethal:false,
    noKS:true,
    onEnd:function(res){
      try{
        if(S && S.alive && S.health<10)S.health=10;
        onDone(res==='win');
      }catch(e){
        if(window.SL_DEBUG)throw e;
      }
      save();
    }
  };
  if(modalOn && Array.isArray(modalQ)){
    if(typeof foeName==='function' && typeof worldOpponent==='function'){
      foeName(worldOpponent(spec.enemy, spec.rank), spec);
    }
    modalQ.unshift({combatSpec:spec});
  }else{
    fight(spec);
  }
}

/* ==================== BEAT 1: ALLIED MOBILIZATION & DIVISION ASSIGNMENT ==================== */
function w4BuildBeat1(){
  var w=w4Ensure(S);
  var recId=w4Recommend(S);
  var rogue=w4IsRogueOrWanderer(S);
  w.stance=rogue?'independent':'allied';
  var vLabel=rogue?'the shinobi world':vname(S.village);
  var intro=rogue
    ? 'Year 79. The Masked Man has declared the Fourth Great Ninja War against every living soul. Under an emergency amnesty, the Five Great Nations raise a single Allied Shinobi Forces banner bearing the kanji 忍 (Shinobi). Even a lone shinobi outside the villages must choose where to stand before the Infinite Tsukuyomi swallows the sky.'
    : 'Year 79. The Five Great Nations set aside generations of blood feuds and march beneath one headband bearing the kanji 忍 (Shinobi). Columns from '+vLabel+' muster at the Allied staging grounds as reports flood in of an army of White Zetsu and Kabuto’s Edo Tensei dead. Allied HQ asks which division you will join.';
  var recDiv=w4DivById(recId);
  var text=intro+'\n\nAllied HQ assessment: your build fits '+recDiv.icon+' '+recDiv.name+' best ('+recDiv.statLabel+'), though every division needs seasoned hands.';

  var choices=W4_DIVISIONS.map(function(div){
    var star=(div.id===recId)?' ★ Recommended':'';
    return {
      text: div.icon+' '+div.name+' ('+div.unit+')'+star,
      fn: function(){
        var st=w4Ensure(S);
        st.division=div.id;
        st.beat=2;
        st.choices.push('div:'+div.id);
        var cmd=w4CommanderLabel(div);
        if(div.id===recId)st.score+=1;
        st.lastNote='You tie the Allied 忍 headband across your brow and report to '+div.unit+' under '+cmd+'.';
        log('⚔️ Fourth Great Ninja War: Assigned to '+div.name+' ('+div.unit+').','info');
        save();
        w4QueueNext(w4BuildBeat2());
      }
    };
  });

  return {
    tag:'⚔️ Fourth Great Ninja War · Beat 1 of 5',
    title:'⚔️ The Allied Shinobi Forces Mobilize',
    text:text,
    choices:choices
  };
}

/* ==================== BEAT 2: DAY ONE — EDO TENSEI VANGUARD & WHITE ZETSU NIGHT ==================== */
function w4BuildBeat2(){
  var w=w4Ensure(S);
  var div=w4DivById(w.division);
  var cmd=w4CommanderLabel(div);
  var prefix=w.lastNote?(w.lastNote+'\n\n'):'';

  var scenes={
    frontline:{
      title:'🌊 Day One: The Coastal Vanguard',
      text:prefix+'At dawn, thousands of White Zetsu surge out of the surf while Edo Tensei veterans stride behind them in cracked skin and black eyes. '+cmd+' shouts for the line to hold before the beachhead collapses.',
      c1:{
        label:'⚔️ Charge the Edo Tensei vanguard head-on (Combat)',
        kind:'fight',
        winNote:'You shatter the reanimated vanguard in open combat, buying the sealing squad the seconds they need to lock the coffin.',
        loseNote:'The reanimated veteran’s relentless chakra drives you back with bruised ribs, though your stand keeps the beachhead intact.'
      },
      c2:{
        label:'🧱 Anchor the Earth-Wall & Lightning barrage ('+div.statLabel+')',
        threshold:56,
        okNote:'Your heavy formation breaks the White Zetsu charge in a wall of earth and black lightning. '+cmd+' commends your discipline.',
        failNote:'The Zetsu wave cracks part of your flank, forcing a costly close-quarters rally before nightfall.'
      },
      c3:{
        label:'🛡️ Form a protective wedge around exhausted Genin squads',
        note:'You pull bloodied shinobi from five different villages behind your guard. No one breaks rank under your watch.'
      }
    },
    ambush:{
      title:'🪤 Day One: Forest Canopy Intercept',
      text:prefix+'Deep beyond the Allied perimeter, Kabuto’s Edo Tensei scout squad drops explosive clay and puppet wires into your camp. '+cmd+' signals a counter-ambush from the high branches.',
      c1:{
        label:'⚔️ Intercept the Edo Tensei scout leader in the canopy (Combat)',
        kind:'fight',
        winNote:'You cut through the scout’s barrage and pin them down until the sealing tags snap shut.',
        loseNote:'Detonating clay scorches your cloak and forces a tactical withdrawal, though the enemy loses the element of surprise.'
      },
      c2:{
        label:'🪤 Spring a layered snare and counter-trap ('+div.statLabel+')',
        threshold:56,
        okNote:'Your concealed wire-and-tag web catches the reanimated squad mid-leap, sealing two threats before they can warn Kabuto.',
        failNote:'Half the ambush slips the snare, leaving your squad scrambling through smoke to regroup.'
      },
      c3:{
        label:'🏃 Shadow the enemy column and relay their route to HQ',
        note:'You stay unseen in the treetops and feed exact coordinates back to Allied Command, sparing two neighboring companies.'
      }
    },
    medical:{
      title:'🩺 Night One: White Zetsu in the Compound',
      text:prefix+'After nightfall, the camp tents fill with wounded shinobi — and whispers spread that White Zetsu clones have stolen Allied chakra signatures and slipped past the sentries. '+cmd+' locks down the medical compound.',
      c1:{
        label:'⚔️ Corner and fight the disguised Zetsu infiltrators (Combat)',
        kind:'fight',
        winNote:'You expose the impostors before they can reach the triage beds and cut them down in the lantern light.',
        loseNote:'A Zetsu ambush slashes your shoulder before reinforcements pin the impostor, though every patient survives.'
      },
      c2:{
        label:'🩺 Run a chakra-pulse triage sweep & barrier seal ('+div.statLabel+')',
        threshold:55,
        okNote:'Your precise chakra control isolates three Zetsu spores hidden among the wounded without losing a single patient.',
        failNote:'The sweep takes longer than planned, draining your reserves, though the perimeter holds until dawn.'
      },
      c3:{
        label:'💚 Channel continuous healing chakra to the critical tents',
        note:'You pour steady medical chakra through the night while guards clear the perimeter, pulling dozens back from the brink.'
      }
    },
    sensor:{
      title:'🧭 Night One: Shadows Beneath the Earth',
      text:prefix+'Inside the Sensor HQ Water Sphere, tens of thousands of subterranean chakra signatures suddenly split beneath the Allied lines while an Edo Tensei jammer scrambles your relays. '+cmd+' asks how to answer.',
      c1:{
        label:'⚔️ Lead a hunter-sensor strike on the Edo signal jammer (Combat)',
        kind:'fight',
        winNote:'You track the jammer’s hidden frequency through the fog and seal them, restoring full Allied radar.',
        loseNote:'Genjutsu static rattles your senses in the duel, though your team still forces the jammer to abandon their post.'
      },
      c2:{
        label:'🧠 Synchronize a multi-front mind-transmission counter ('+div.statLabel+')',
        threshold:55,
        okNote:'You thread clear bearings through the Yamanaka mind-link to every division at once, turning an ambush into a slaughter of Zetsu clones.',
        failNote:'Feedback from the mind-link leaves your temples throbbing, yet the front lines still receive enough warning to brace.'
      },
      c3:{
        label:'📡 Map the underground spore tunnels for the sealing corps',
        note:'Your patient tracking exposes every White Zetsu exit shaft before sunrise, saving the logistics road.'
      }
    },
    commando:{
      title:'🗡️ Day One: The Iron Flank Strike',
      text:prefix+'As the battle widens, an Edo Tensei commander column drives toward the Allied supply ridge. '+cmd+' draws steel beside the Iron Country samurai and calls for a lightning flank.',
      c1:{
        label:'⚔️ Cross blades with the Edo commander in the vanguard (Combat)',
        kind:'fight',
        winNote:'Your decisive clash breaks the reanimated commander’s stance long enough for the samurai and sealing shinobi to bind them.',
        loseNote:'The Edo commander’s immortal stamina batters your guard, though your duel stalls their advance until reinforcements arrive.'
      },
      c2:{
        label:'🗡️ Execute a high-speed pincer strike on their flank ('+div.statLabel+')',
        threshold:56,
        okNote:'You slice cleanly through the enemy formation before they can weave hand signs, scattering the column across the valley.',
        failNote:'The terrain slows your charge and costs minor wounds, yet the supply ridge stays firmly in Allied hands.'
      },
      c3:{
        label:'🚩 Rally the mixed samurai-shinobi wing into a tight phalanx',
        note:'Samurai and shinobi fight shoulder-to-shoulder for the first time in memory, holding the ridge without yielding an inch.'
      }
    }
  };

  var sc=scenes[div.id]||scenes.frontline;

  function goBeat3(note, scoreDelta, woundDelta, xp, rep, tag){
    var st=w4Ensure(S);
    st.score+=scoreDelta;
    st.wounds+=woundDelta;
    st.beat=3;
    st.choices.push('b2:'+tag);
    st.lastNote=note;
    if(xp)gainXP(xp,'story');
    if(rep)S.rep=(S.rep||0)+rep;
    if(woundDelta>0)S.health=clamp(S.health-woundDelta*4,10,100);
    w4AddBond(st, div.commanderId, cmd, 8);
    log(div.icon+' Fourth War (Day One): '+note, scoreDelta>=2?'good':'info');
    save();
    w4QueueNext(w4BuildBeat3());
  }

  return {
    tag:'⚔️ Fourth Great Ninja War · Beat 2 of 5 ('+div.shortName+')',
    title:sc.title,
    text:sc.text,
    choices:[
      {
        text:sc.c1.label,
        fn:function(){
          w4Fight(div.icon+' '+div.enemyName, div.enemyName, div.enemyTier, function(won){
            if(won)goBeat3(sc.c1.winNote, 3, 0, 550, 8, 'fight_win');
            else goBeat3(sc.c1.loseNote, 1, 2, 260, 3, 'fight_loss');
          });
        }
      },
      {
        text:sc.c2.label,
        fn:function(){
          if(w4CheckSuccess(div, sc.c2.threshold))goBeat3(sc.c2.okNote, 3, 0, 500, 7, 'spec_ok');
          else goBeat3(sc.c2.failNote, 1, 1, 250, 3, 'spec_fail');
        }
      },
      {
        text:sc.c3.label,
        fn:function(){
          S.happiness=clamp((S.happiness||50)+3,0,100);
          goBeat3(sc.c3.note, 2, 0, 360, 5, 'protect');
        }
      }
    ]
  };
}

/* ==================== BEAT 3: TURNING THE TIDE — ALLIED HQ & KAGE FRONT ==================== */
function w4BuildBeat3(){
  var w=w4Ensure(S);
  var div=w4DivById(w.division);
  var cmd=w4CommanderLabel(div);
  var prefix=w.lastNote?(w.lastNote+'\n\n'):'';

  var textByDiv={
    frontline:prefix+'The sky darkens. On the desert front, Madara’s twin meteors and the awakening roar of the Ten-Tails shake the continent, while the Five Kage fight desperately to keep him from the main battlefield. '+cmd+' orders the Front Line to brace as a shockwave rolls straight toward the crater.',
    ambush:prefix+'The battlefield warps under the Ten-Tails’ awakening. White Zetsu reinforcements surge from the flanks to cut off the Kage front from the main Allied crater. '+cmd+' signals your Ambush unit to decide how to break the encirclement.',
    medical:prefix+'A Ten-Tails Tailed Beast Ball obliterates distant ridges, and the shockwave hits Allied HQ. Wounded commanders pour in from the Kage front as chakra supplies run dangerously thin. '+cmd+' looks to you to steady the Medical Corps.',
    sensor:prefix+'A colossal spike of chakra eclipses the Water Sphere — the Ten-Tails has awakened, and a distant blast threatens Allied HQ itself. '+cmd+' shouts to keep the Allied Shinobi Forces linked before the network collapses.',
    commando:prefix+'Madara’s Susanoo shatters the ridge line while the Ten-Tails’ tails sweep the plain. The Five Kage are pinned down, and the Allied crater needs a break in the enemy barrage. '+cmd+' raises a blade and awaits your move.'
  };

  function goBeat4(note, scoreDelta, woundDelta, xp, rep, tag){
    var st=w4Ensure(S);
    st.score+=scoreDelta;
    st.wounds+=woundDelta;
    st.beat=4;
    st.choices.push('b3:'+tag);
    st.lastNote=note;
    if(xp)gainXP(xp,'story');
    if(rep)S.rep=(S.rep||0)+rep;
    if(woundDelta>0)S.health=clamp(S.health-woundDelta*5,10,100);
    if(w4AliveCanon('char_gaara_kazekage', curYear()))w4AddBond(st, 'char_gaara_kazekage', 'Gaara', 6);
    log('🔥 Fourth War (Turning the Tide): '+note, scoreDelta>=2?'good':'info');
    save();
    if(window.CRATER && CRATER.begin())return; // the last night is played; it takes the place of the fourth part (w4After)
    w4QueueNext(w4BuildBeat4());
  }

  return {
    tag:'⚔️ Fourth Great Ninja War · Beat 3 of 5 ('+div.shortName+')',
    title:'🌋 Turning the Tide: The Kage Front & Ten-Tails',
    text:textByDiv[div.id]||textByDiv.frontline,
    choices:[
      {
        text:'🔥 Heroic Risk: Push forward to reinforce the Kage front & counter the barrage',
        fn:function(){
          if(w4CheckSuccess(div, 62)){
            goBeat4('You throw everything into the breach, deflecting the shockwave and buying the Five Kage critical room to counterattack. Word of your stand sweeps across the crater.', 3, 1, 650, 10, 'heroic_ok');
          }else{
            goBeat4('The Ten-Tails’ shockwave slams you through a stone embankment, leaving heavy bruises, yet your reckless charge still draws fire away from the Kage front.', 2, 2, 420, 6, 'heroic_bruised');
          }
        }
      },
      {
        text:div.icon+' Division Discipline: Execute '+div.shortName+' doctrine to stabilize the Allied line',
        fn:function(){
          if(w4CheckSuccess(div, 54)){
            goBeat4('By the book and without panic, you rally '+div.unit+' into a synchronized counter-formation. The Allied chakra link holds firm.', 3, 0, 560, 8, 'doctrine_ok');
          }else{
            goBeat4('The Ten-Tails’ pressure strains your formation to the limit, but '+div.unit+' refuses to break and regroups in good order.', 2, 1, 380, 5, 'doctrine_hold');
          }
        }
      },
      {
        text:'🤝 Shield Comrades: Pull trapped shinobi into the Allied chakra barrier',
        fn:function(){
          S.happiness=clamp((S.happiness||50)+4,0,100);
          S.trauma=Math.max(0,(S.trauma||0)-6);
          goBeat4('You lock arms with shinobi from Leaf, Sand, Mist, Stone, and Cloud, dragging wounded comrades beneath the barrier until the storm passes.', 2, 0, 440, 7, 'shield');
        }
      }
    ]
  };
}

/* ==================== BEAT 4: FINAL PUSH & SEALING THE WAR ==================== */
function w4BuildBeat4(){
  var w=w4Ensure(S);
  var div=w4DivById(w.division);
  var prefix=w.lastNote?(w.lastNote+'\n\n'):'';

  var text=prefix+'The final night of the Fourth Great Ninja War arrives. Beneath a crimson moon, the Allied Shinobi Forces stand united as one army — every village weaving hand signs in unison while the vanguard presses toward the Masked Man, Madara, and the Ten-Tails’ core. Every shinobi has one last push left to give.';

  function goBeat5(note, scoreDelta, woundDelta, xp, rep, ryo, tag){
    var st=w4Ensure(S);
    st.score+=scoreDelta;
    st.wounds+=woundDelta;
    st.beat=5;
    st.choices.push('b4:'+tag);
    st.lastNote=note;
    st.medal=(st.score>=9)?div.medalHigh:div.medalStd;
    if(xp)gainXP(xp,'story');
    if(rep)S.rep=(S.rep||0)+rep;
    if(ryo)S.ryo=(S.ryo||0)+ryo;
    if(woundDelta>0)S.health=clamp(S.health-woundDelta*4,10,100);
    if(typeof addMerit==='function')addMerit(st.score>=9?5:3);
    log('🏆 Fourth War (Final Push): '+note+' Awarded: '+st.medal+'.','good');
    save();
    w4QueueNext(w4BuildBeat5());
  }

  return {
    tag:'⚔️ Fourth Great Ninja War · Beat 4 of 5 ('+div.shortName+')',
    title:'🌕 Final Push: Breaking the Infinite Tsukuyomi',
    text:text,
    choices:[
      {
        text:div.icon+' Spearhead the '+div.shortName+' decisive assault on the enemy core',
        fn:function(){
          if(w4CheckSuccess(div, 58)){
            goBeat5('You lead '+div.unit+' straight through the shattered earth, tearing open the enemy’s guard as the Allied vanguard seals the Ten-Tails’ threat and ends the war.', 3, 1, 800, 12, 12000, 'assault_ok');
          }else{
            goBeat5('You spend your last drop of chakra pressing the breach alongside your division. You collapse to one knee as the sky finally clears — the war is won.', 2, 2, 550, 8, 8000, 'assault_grit');
          }
        }
      },
      {
        text:'✨ Pour your chakra into the synchronized Allied Shinobi relay',
        fn:function(){
          goBeat5('Your chakra merges with thousands of shinobi across all five nations. One combined wave breaks the enemy barrier and carries the vanguard to victory.', 3, 0, 720, 11, 10000, 'relay');
        }
      },
      {
        text:'🛡️ Hold the evacuation perimeter and protect the sealing barrier',
        fn:function(){
          S.trauma=Math.max(0,(S.trauma||0)-8);
          goBeat5('While the final clash shakes the horizon, you guard the sealing circle and evacuate every fallen comrade from the blast zone. Dawn breaks over a living army.', 2, 0, 620, 10, 9000, 'evac');
        }
      }
    ]
  };
}

/* ==================== BEAT 5: CANON PEACE AFTERMATH ==================== */
function w4BuildBeat5(){
  var w=w4Ensure(S);
  var div=w4DivById(w.division);
  var rogue=w4IsRogueOrWanderer(S);
  var prefix=w.lastNote?(w.lastNote+'\n\n'):'';
  var medal=w.medal||div.medalStd;

  var text=prefix+'Silence settles over the shattered plain. The Edo Tensei souls return to the Pure Land, the White Zetsu wither into roots, and the Five Great Nations sign the Allied Shinobi Armistice. For the first time since the founding of the hidden villages, Leaf, Sand, Mist, Stone, and Cloud stand in lasting peace.\n\n'
    +'Your division ('+div.name+') cites your service with the '+medal+'. As the shinobi world begins to rebuild, how will you mark the end of the war?';

  function finishWar(pathKey, note, applyFn){
    var st=w4Ensure(S);
    st.aftermath=pathKey;
    st.choices.push('b5:'+pathKey);
    st.active=false;
    st.resolved=true;
    st.beat=5;
    st.year=curYear();
    if(!S.wars || typeof S.wars!=='object')S.wars={};
    S.wars.ww4={
      e:79,
      out:'victory',
      dy:79,
      division:div.id,
      medal:medal,
      aftermath:pathKey,
      lines:{79:'The Allied Shinobi Forces won the Fourth Great Ninja War ('+div.name+' — '+medal+').'}
    };
    if(typeof stS==='function'){
      var arc=stS();
      if(arc && arc.f){
        arc.f.alliance=1;
        arc.f.ww4Victory=1;
        arc.f.ww4Division=div.id;
      }
      if(arc && arc.done)arc.done.ww4_edo=79;
    }
    if(applyFn)applyFn();
    log('🕊️ Fourth Great Ninja War Aftermath: '+note,'good');
    save();
    if(!HEADLESS && typeof render==='function'){try{render();}catch(e){}}
  }

  return {
    tag:'🕊️ Fourth Great Ninja War · Peace Aftermath (5 of 5)',
    title:'🕊️ Armistice of the Five Great Nations',
    text:text,
    choices:[
      {
        text:'🕯️ Stand at the Allied Shinobi Memorial to honor the fallen',
        fn:function(){
          finishWar('memorial', 'You lay a white flower at the Allied Shinobi Memorial beside veterans of all five villages, letting the weight of the war finally lift.', function(){
            S.trauma=Math.max(0,(S.trauma||0)-20);
            S.happiness=clamp((S.happiness||50)+14,0,100);
            if(S.stats && typeof S.stats.willpower==='number')S.stats.willpower=clamp(S.stats.willpower+3,0,100);
            S.rep=(S.rep||0)+6;
          });
        }
      },
      {
        text:'🤝 Serve as an Allied Peace Liaison between the Five Great Nations',
        fn:function(){
          finishWar('liaison', 'You help draft the post-war joint patrol accords, carrying the trust forged under the 忍 banner into an era of peace.', function(){
            S.rep=(S.rep||0)+14;
            if(typeof S.villageStanding==='number')S.villageStanding=clamp(S.villageStanding+8,0,100);
            if(typeof addMerit==='function')addMerit(3);
            S.happiness=clamp((S.happiness||50)+8,0,100);
          });
        }
      },
      {
        text:rogue?'🧭 Walk the peaceful roads alone and sharpen your art':'🍃 Return quietly to village duty and train the next generation',
        fn:function(){
          finishWar('duty', rogue
            ? 'You fold the 忍 headband into your pack and take to the open roads, carrying the lessons of the great war in silence.'
            : 'You hang your 忍 headband beside your forehead protector and return to daily duty, passing hard-won lessons to younger shinobi.',
          function(){
            gainXP(500,'story');
            S.health=clamp((S.health||80)+12,1,100);
            if(S.stats && typeof S.stats.chakra_control==='number')S.stats.chakra_control=clamp(S.stats.chakra_control+2,0,100);
            S.rep=(S.rep||0)+5;
          });
        }
      }
    ]
  };
}

function w4BuildBeat(beat){
  if(beat<=1)return w4BuildBeat1();
  if(beat===2)return w4BuildBeat2();
  if(beat===3)return w4BuildBeat3();
  if(beat===4)return w4BuildBeat4();
  return w4BuildBeat5();
}

function w4Start(opts){
  if(!S || !S.alive)return false;
  var force=opts && opts.force;
  if(!force && !w4Eligible(S))return false;
  if(!force && window.CRISIS && CRISIS.active())return false; // Pain's day first
  var w=w4Ensure(S);
  if(w.resolved && !force)return false;
  if(w.active && !force)return w4Resume();
  w.active=true;
  w.resolved=false;
  w.year=curYear();
  w.beat=1;
  w.division=null;
  w.score=0;
  w.wounds=0;
  w.bonds=[];
  w.choices=[];
  w.lastNote='';
  w.medal=null;
  w.aftermath=null;
  if(typeof stS==='function'){
    var arc=stS();
    if(arc && arc.done)arc.done.ww4_edo=curYear();
  }
  save();
  queueModal(w4BuildBeat1());
  return true;
}

/* an event is over (crisis.js): the campaign that waited for it begins, or goes on */
function w4After(){
  try{
    if(!S || !S.alive || window.CRISIS && CRISIS.active())return;
    var st=S.war4,night=window.CRISIS && CRISIS.past('crater');
    if(st && st.active && !st.resolved && st.beat===4 && night){ // the night in the crater was the last night: the next thing is the peace
      var div=w4DivById(st.division),good=(night.pts||0)>=30;
      st.score+=good?3:2;st.beat=5;st.choices.push('b4:crater_'+night.end);
      st.lastNote='You were in the crater until the sun came up.';
      st.medal=(st.score>=9)?div.medalHigh:div.medalStd;
      if(typeof addMerit==='function')addMerit(st.score>=9?5:3);
      log('🏆 Fourth War: '+st.lastNote+' Awarded: '+st.medal+'.','good');save();
    }
    if(st && st.active && !st.resolved)w4Resume();
    else if(w4Eligible(S))w4Start();
  }catch(e){ if(window.SL_DEBUG)throw e; }
}
window.w4After=w4After;

function w4Resume(){
  if(!S || !S.alive || !S.war4 || !S.war4.active || S.war4.resolved)return false;
  if(window.CRISIS && CRISIS.active())return false;
  var b=S.war4.beat||1;
  if(b>=2 && !S.war4.division)b=1;
  queueModal(w4BuildBeat(b));
  return true;
}

/* Coordinate cleanly with story.js: skip the legacy 1-choice ww4_edo pop-up in Year 79 when Phase 5B is eligible */
if(typeof stYear==='function'){
  var _w4StYear=stYear;
  stYear=function(){
    try{
      if(S && S.alive && w4Eligible(S) && typeof stS==='function'){
        var arc=stS();
        if(arc && arc.done && !arc.done.ww4_edo)arc.done.ww4_edo=79;
      }
    }catch(e){}
    return _w4StYear.apply(this, arguments);
  };
}

/* Trigger cleanly on ageUp into Year 79, or resume an in-progress campaign after save/reload */
if(typeof ageUp==='function'){
  var _w4Age=ageUp;
  ageUp=function(){
    var prevAge=S && S.age;
    var r=_w4Age.apply(this, arguments);
    try{
      if(S && S.alive && S.age!==prevAge){
        if(S.war4 && S.war4.active && !S.war4.resolved){
          w4Resume();
        }else if(w4Eligible(S)){
          w4Start();
        }
      }
    }catch(e){
      if(window.SL_DEBUG)throw e;
    }
    return r;
  };
  if(window.ShinobiLife && typeof ShinobiLife.ageUp==='function' && ShinobiLife.ageUp!==ageUp){
    if(ShinobiLife.ageUp===_w4Age) ShinobiLife.ageUp=ageUp;
    else {
      var _w4SlAge=ShinobiLife.ageUp;
      ShinobiLife.ageUp=function(){
        var prevAge=S && S.age;
        var r=_w4SlAge.apply(this, arguments);
        try{
          if(S && S.alive && S.age!==prevAge){
            if(S.war4 && S.war4.active && !S.war4.resolved){
              w4Resume();
            }else if(w4Eligible(S)){
              w4Start();
            }
          }
        }catch(e){
          if(window.SL_DEBUG)throw e;
        }
        return r;
      };
    }
  }
}

/* Auto-resume an unfinished Fourth War campaign cleanly after reload (without touching legacy saves) */
if(typeof boot==='function'){
  var _w4Boot=boot;
  boot=function(){
    var r=_w4Boot.apply(this, arguments);
    try{
      if(S && S.alive && S.war4 && S.war4.active && !S.war4.resolved && !modalOn && !modalQ.length && !HEADLESS){
        w4Resume();
      }
    }catch(e){}
    return r;
  };
}

var api={
  divisions:W4_DIVISIONS,
  ensure:w4Ensure,
  eligible:w4Eligible,
  recommended:w4Recommend,
  start:w4Start,
  resume:w4Resume,
  buildBeat:w4BuildBeat,
  state:function(){return S && S.war4 ? S.war4 : null;}
};
window.SL_WAR_FOURTH=api;
if(window.ShinobiLife)window.ShinobiLife.warFourth=api;
})();
