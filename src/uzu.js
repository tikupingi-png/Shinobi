/* ---------- v0.3.8 Uzushiogakure can be saved (Tiku: "Uzu still exists till the second war, and if you play as Uzukage or a high-ranking
   member you can prevent the destruction"). Uzushio stands until 3 years into the Second Shinobi World War (uzFallYear in game.js).
   In the 4 years before, Kiri, Kumo and Iwa plot against it. Leaders of Uzushio (Village Leader, Jōnin and up, or the Uzumaki clan head)
   choose how to prepare: barrier seals, a Konoha alliance, diplomacy, evacuation, a pre-emptive strike. Lower ranks can still help.
   Enough defence and the attack is called off, or beaten back in a last battle: Uzushio survives for the rest of that life (S.uz.saved).
   Otherwise it falls and its people flee to Konoha. State: S.uz={def,warned,saved,fell,evac,y}. ---------- */
function uzEnsure(){if(!S.uz||typeof S.uz!=='object')S.uz={def:0};return S.uz;}
function uzLeader(){return S.village==='village_uzushio'&&((RANK_IDX[S.rank]||0)>=5||S.rank==='kage'||(S.pol&&/head/i.test(S.pol.post||'')));}
function uzPrepChoices(lead){var u=uzEnsure(),fy=uzFallYear(),ch=[];
  function add(t,fn){ch.push({text:t,fn:fn});}
  if(lead){
    add('🔰 Strengthen the barrier seals (10,000 ryō)',function(){if(S.ryo<10000){u.def+=8;log('🔰 Without money the seal masters do what they can (defence +8).','info');return;}S.ryo-=10000;u.def+=25;log('🔰 New barrier seals ring the island (defence +25).','good');});
    add('🍃 Ask Konoha for an alliance',function(){var ok=R()<(S.rep>=40?0.75:0.5);u.def+=ok?22:5;if(ok)u.konoha=1;log(ok?'🍃 Konoha swears to defend its Uzumaki cousins (defence +22).':'🍃 Konoha is busy with its own war and only sends a few teams (defence +5).',ok?'good':'info');});
    add('🕊️ Send envoys to Kiri, Kumo and Iwa',function(){var ok=R()<0.45;u.def+=ok?18:0;log(ok?'🕊️ Your envoys sow doubt among the three villages (defence +18).':'🕊️ Your envoys are turned away at every border.',ok?'good':'bad');});
    add('📦 Evacuate the sealing scrolls and the children',function(){u.evac=1;u.def+=5;log('📦 The scrolls and the children are moved to safety, whatever happens now.','info');});
    add('⚔️ Strike first at the gathering fleet',function(){fight({kind:'mission',rank:'A',title:'⚔️ Pre-emptive strike on the enemy fleet',enemy:genEnemy('A'),lethal:true,deathChance:0.08,deathCause:'Killed striking the fleet that threatened Uzushio',
      onEnd:function(r){if(r==='win'){u.def+=30;log('⚔️ The enemy fleet burns before it can sail (defence +30).','good');}else{u.def+=5;log('⚔️ The strike failed, but it bought a little time (defence +5).','bad');}}});});
  } else {
    add('🔰 Help the seal masters reinforce the barrier',function(){u.def+=8;gainXP(60,'reinforcing Uzushio');log('🔰 You spend the year carving seals with the masters (defence +8).','good');});
    add('🗣️ Warn your superiors about what you have heard',function(){u.def+=4;S.rep+=2;log('🗣️ Your warning reaches the leaders (defence +4).','info');});
    add('🎒 Train for the coming fight',function(){gainXP(90,'training for war');log('🎒 You train hard for the war you know is coming.','info');});
  }
  return ch;}
function uzYear(){if(!S||!S.alive||S.village!=='village_uzushio')return;var u=uzEnsure(),y=curYear(),fy=uzFallYear();if(u.saved||u.fell||u.y===y)return;u.y=y;
  if(y>=fy-4&&y<fy){var lead=uzLeader(),left=fy-y;
    queueModal({title:'🌀 Shadows over Uzushio',text:(u.warned?'':'Spies report that Kiri, Kumo and Iwa fear the Uzumaki sealing arts and are preparing to destroy Uzushiogakure together. ')+'The attack could come in '+left+' year'+(left===1?'':'s')+'. Defence so far: '+Math.round(u.def)+(lead?'. As one of Uzushio’s leaders, how do you prepare?':'. What do you do?'),choices:uzPrepChoices(lead)});
    u.warned=1;return;}
  if(y===fy){var lead2=uzLeader();
    if(u.def>=90){u.saved=y;S.rep+=15;log('🌀 Seeing Uzushio’s seals, allies and readiness, the three villages call off their attack. Uzushiogakure survives!','good');return;}
    if(u.def>=55||(lead2&&u.def>=40)){queueModal({title:'🌀 The siege of Uzushio',text:'The fleets of Kiri, Kumo and Iwa surround the island. Your preparations hold the outer seals. Everything rests on the last battle.',choices:[
      {text:'⚔️ Lead the defence',fn:function(){fight({kind:'mission',rank:'S',title:'🌀 Last stand at Uzushio',enemy:genEnemy('S'),lethal:true,deathChance:0.15,deathCause:'Fell defending Uzushiogakure',
        onEnd:function(r){if(r==='win'||(r!=='lose'&&u.def>=70)){u.saved=y;S.rep+=20;gainXP(400,'saving Uzushio');log('🌀 The attackers break against the seals and your defence. Uzushiogakure survives the war!','good');}else uzFall(u);}});}},
      {text:'🚢 Evacuate everyone instead',fn:function(){u.evac=1;uzFall(u);}}]});return;}
    uzFall(u);}}
function uzFall(u){u.fell=curYear();var y=curYear();
  log('🔥 Uzushiogakure falls to Kiri, Kumo and Iwa.'+(u.evac?' The scrolls and the children were saved.':''),'bad');
  if(S.village==='village_uzushio'&&S.alive){S.village='village_konoha';S.rep=Math.max(0,S.rep-5);if(!u.evac)(S.family||[]).forEach(function(f){if(f.alive&&!f.charId&&R()<0.25){famDeath(f);log('🔥 '+f.name+' was lost when Uzushio fell.','bad');}});
    log('🍃 You flee with the survivors to Konohagakure, which takes in the Uzumaki.','info');
    queueModal({title:'🔥 Uzushiogakure has fallen',text:'Kiri, Kumo and Iwa destroyed Uzushio in the Second Shinobi World War.'+(u.evac?' The scrolls and the children were saved.':'')+' You flee with the survivors to Konohagakure, which takes in the Uzumaki. From now on you are a shinobi of the Leaf.',choices:[{text:'🍃 Start over in Konoha'}]});}}
var _uzAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_uzAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{uzYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
