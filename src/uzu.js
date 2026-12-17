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
  if(y===fy){if(u.def>=90){u.saved=y;S.rep+=15;gainXP(300,'Uzushio stands');log('🌀 Seeing Uzushio’s seals, allies and readiness, the three villages call off their attack. Uzushiogakure survives!','good');
      queueModal({title:'🌀 The fleets turn back',text:'The fleets of Kiri, Kumo and Iwa reach the whirlpools, see the barrier seals blazing and Konoha’s banners on the walls, and turn back without a fight. Your years of preparation saved Uzushiogakure.',choices:[{text:'🌀 Uzushio stands'}]});return;}
    uzSiege(u,y,'home');}}
/* ---------- v0.5.20 The siege of Uzushio: a playable event in the fall year (Tiku: "a real Uzu destruction event where you can change the outcome").
   Stages: the fleets arrive (barrier / beacons for Konoha / evacuate) → wave 1 on three fronts (Kiri harbour, Kumo cliffs, Iwa tunnels; you fight on one,
   the others resolve by Uzushio's strength) → the seal tower (hold it, pour your chakra into the seal, or guard the evacuation docks) → Konoha's relief
   (if allied or the beacons were answered) → the result. Hold ≥70: saved. 45-69: a last duel with the enemy commander or a retreat. Below: it falls.
   Falls with an evacuation scatter the survivors (you choose where to go); without one, more of your family die.
   Konoha Jōnin/Kage can sail to help (role 'aid'); Kiri/Kumo/Iwa shinobi can join, betray or skip the attack. State: S.uz.sg={hold,role,...}. ---------- */
function uzHoldTxt(h){return h>=70?'holding strong':h>=45?'wavering':'breaking';}
function uzSgEnemy(rk,name,tough){var e=genEnemy(rk);e.name=name;if(tough&&!e.tough){e.tough=true;e.lv+=3;e.base+=3;}return e;}
function uzSiege(u,y,role){var lead=role==='home'?uzLeader():(S.rank==='kage');
  var g=u.sg={hold:Math.round(Math.min(85,(u.def||0)+(lead?10:0)+(role==='aid'?(S.rank==='kage'?30:20):0))),role:role,y:y,kaid:u.konoha?1:0,log:[]};
  function add(n,why){g.hold=Math.max(0,Math.min(120,g.hold+n));if(why)g.log.push(why);}
  var me=role==='home'?'your village':'Uzushio';
  queueModal({title:'🌀 The siege of Uzushio',text:'Year '+y+'. The fleets of Kiri, Kumo and Iwa surround the island under a black sky. '+(role==='aid'?'You land with Konoha’s relief force as the first ships close in. ':'')+'Uzushio’s defence is '+uzHoldTxt(g.hold)+' ('+g.hold+').'+(u.konoha?' Konoha has sworn to come.':'')+(u.evac?' The scrolls and children are already safe.':'')+' The first hours decide much. What do you do?',choices:[
    {text:'🔰 Raise the great barrier',fn:function(){var ok=R()<0.35+(S.clan==='clan_uzumaki'?0.2:0)+Math.min(0.25,(S.level||1)/200);
      if(ok){add(15,'barrier');log('🔰 The great barrier flares up around the island. The first volleys break against it (defence +15).','good');}else{add(3);log('🔰 The barrier rises only halfway before the enemy sealers tear at it (defence +3).','info');}uzSgWave1(u,g,add);}},
    {text:'🔥 Light the beacons for Konoha',fn:function(){if(u.konoha||R()<0.45){g.kaid=1;log('🔥 The beacon fires burn along the coast. Far away, Konoha sees them.','good');}else log('🔥 Storm clouds hide the beacons. No one may be coming.','bad');uzSgWave1(u,g,add);}},
    {text:'🚢 Start the evacuation at once',fn:function(){u.evac=1;add(-8);log('🚢 Boats carry the children, the elders and the sealing scrolls away through the whirlpools (defence -8).','info');uzSgWave1(u,g,add);}}]});}
function uzSgWave1(u,g,add){
  var F=[['kiri','🌊 Kiri’s fleet at the harbour','Kiri Hunter Squad','Mist swallows the harbour'],['kumo','⚡ Kumo’s landing on the north cliffs','Kumo Assault Team','Lightning splits the cliffs'],['iwa','🪨 Iwa’s tunnels under the walls','Iwa Tunnel Corps','The walls shake from below']];
  function rest(skip,bonus){F.forEach(function(f){if(f[0]===skip)return;var p=Math.min(0.92,g.hold/110+(g.kaid?0.08:0)+(bonus||0));
    if(R()<p){add(4);log('🌀 '+f[1].slice(2)+': the defenders hold.','good');}else{add(-10,f[0]+' broke');log('🔥 '+f[1].slice(2)+': the line breaks (defence -10).','bad');}});uzSgTower(u,g,add);}
  var ch=F.map(function(f){return {text:'Fight at '+f[1],fn:function(){fight({kind:'mission',rank:'A',title:f[1],enemy:uzSgEnemy('A',f[2]),lethal:true,deathChance:0.06,deathCause:'Fell defending Uzushiogakure',
    onEnd:function(r){if(!S.alive)return;if(r==='win'){add(12,f[0]+' held');gainXP(250,'the siege of Uzushio');log('⚔️ You drive back the '+f[2]+' (defence +12).','good');}else{add(-10);log('⚔️ The '+f[2]+' push past you (defence -10).','bad');}rest(f[0]);}});}};});
  if(uzLeader()||(g.role==='aid'&&S.rank==='kage'))ch.push({text:'🧭 Command all three fronts from the seal tower',fn:function(){log('🧭 You send runners and reserves wherever the line bends.','info');rest(null,0.12);}});
  queueModal({title:'🌀 The first wave',text:F.map(function(f){return f[3];}).join('. ')+'. Three fronts at once. Defence: '+uzHoldTxt(g.hold)+' ('+g.hold+'). Where do you fight?',choices:ch});}
function uzSgTower(u,g,add){
  queueModal({title:'🌀 The seal tower',text:'Night falls. An elite squad from all three villages cuts through the town toward the seal tower, the anchor of Uzushio’s barrier. If it falls, the whole island is open. Defence: '+uzHoldTxt(g.hold)+' ('+g.hold+').',choices:[
    {text:'⚔️ Hold the tower against the elite squad',fn:function(){fight({kind:'mission',rank:'S',title:'🌀 The seal tower',enemy:uzSgEnemy('S','Coalition Elite Squad'),lethal:true,deathChance:0.1,deathCause:'Fell defending the seal tower of Uzushio',
      onEnd:function(r){if(!S.alive)return;if(r==='win'){add(18,'tower held');gainXP(400,'holding the seal tower');log('⚔️ The elite squad dies at the tower door. The barrier holds (defence +18).','good');}else{add(-15,'tower lost');log('⚔️ The squad breaks the outer seals of the tower (defence -15).','bad');}uzSgEnd(u,g,add);}});}},
    {text:'🌀 Pour your own chakra into the great seal',fn:function(){var p=0.4+(S.clan==='clan_uzumaki'?0.2:0)+(uzLeader()?0.1:0);
      if(R()<p){add(20,'seal');log('🌀 Your chakra floods the seal. The barrier burns white and the squad is thrown back (defence +20).','good');}
      else{add(-5);injure('Chakra exhaustion from the great seal',2,30);log('🌀 The seal drinks your chakra and still cracks. You collapse (defence -5).','bad');}uzSgEnd(u,g,add);}},
    {text:'🚢 Guard the evacuation docks',fn:function(){u.evac=1;add(-5);log('🚢 You hold the docks while the last boats slip into the whirlpools. Whatever happens, the people are safe.','info');uzSgEnd(u,g,add);}}]});}
function uzSgEnd(u,g,add){if(!S.alive)return;var y=g.y;
  if(g.kaid){add(15,'konoha');log('🍃 At dawn Konoha’s ships appear on the horizon (defence +15).','good');}
  if(g.hold>=70){uzSaved(u,g,'The attackers break against the barrier and your defence and sail away.');return;}
  if(g.hold>=45){queueModal({title:'🌀 Dawn over Uzushio',text:(g.kaid?'Konoha’s ships are coming, but ':'')+'The enemy commander gathers what is left of the coalition for one last push. Defence: '+uzHoldTxt(g.hold)+' ('+g.hold+'). If the commander falls, the coalition breaks.',choices:[
    {text:'⚔️ Challenge the enemy commander',fn:function(){fight({kind:'mission',rank:'S',title:'🌀 Duel with the coalition commander',enemy:uzSgEnemy('S','Coalition Commander',true),lethal:true,deathChance:0.15,deathCause:'Killed by the coalition commander at Uzushio',
      onEnd:function(r){if(!S.alive)return;if(r==='win'){gainXP(500,'slaying the coalition commander');uzSaved(u,g,'You cut down the coalition commander. Leaderless, the three armies fall back to their ships.');}else{u.evac=1;uzFall(u,'scatter');}}});}},
    {text:'🚢 Order the retreat and save who you can',fn:function(){u.evac=1;uzFall(u,'scatter');}}]});return;}
  uzFall(u,u.evac?'scatter':'fall');}
function uzSaved(u,g,why){u.saved=g.y;delete u.fell;S.rep+=20;gainXP(400,'saving Uzushio');
  log('🌀 '+why+' Uzushiogakure survives the war!','good');
  queueModal({title:'🌀 Uzushio survives!',text:why+' Uzushiogakure stands. The red-haired clan will not be scattered, and the village stays on the map for the rest of your life.'+(g.role==='aid'?' The Uzumaki will remember that Konoha came.':''),choices:[{text:'🌀 Uzushio stands'}]});}
function uzFall(u,mode){mode=mode||(u.evac?'scatter':'fall');u.fell=curYear();u.how=mode;
  log('🔥 Uzushiogakure falls to Kiri, Kumo and Iwa.'+(u.evac?' The scrolls and the children were saved.':''),'bad');
  if(S.village!=='village_uzushio'||!S.alive){if(S.alive&&u.sg&&u.sg.role==='aid'){S.rep+=5;log('🍃 You sail home with the survivors you could save.','info');}return;}
  var loss=mode==='scatter'?0.08:0.3;(S.family||[]).forEach(function(f){if(f.alive&&!f.charId&&R()<loss){famDeath(f);log('🔥 '+f.name+' was lost when Uzushio fell.','bad');}});
  S.rep=Math.max(0,S.rep-5);
  function go(v,t){return {text:t,fn:function(){S.village=v;log(v==='village_none'?'🧭 You leave the ruins and wander the world with the last of your clan.':'🏠 You settle in '+VILLAGES[v].n+' with the survivors.','info');}};}
  if(mode==='scatter'){S.village='village_konoha'; // default until a choice is made (old saves)
    queueModal({title:'🔥 Uzushiogakure has fallen',text:'Kiri, Kumo and Iwa destroyed Uzushio in the Second Shinobi World War. But the evacuation worked: the scrolls, the children and most families escaped through the whirlpools. The survivors scatter across the world. Where do you go?',
      choices:[go('village_konoha','🍃 To Konoha, the Uzumaki’s old ally'),go('village_kusa','🌿 To Kusagakure, quiet and far from the war'),go('village_ame','🌧️ To Amegakure, in the rain'),go('village_none','🧭 Wander with the last of your clan')]});
  } else {S.village='village_konoha';log('🍃 You flee with the survivors to Konohagakure, which takes in the Uzumaki.','info');
    queueModal({title:'🔥 Uzushiogakure has fallen',text:'Kiri, Kumo and Iwa destroyed Uzushio in the Second Shinobi World War. There was no time to evacuate: many died in the streets and the sealing scrolls burned. You flee with the few survivors to Konohagakure, which takes in the Uzumaki. From now on you are a shinobi of the Leaf.',choices:[{text:'🍃 Start over in Konoha'}]});}}
/* Other villages in the fall year: Konoha Jōnin+ can sail to help; Kiri, Kumo and Iwa Chūnin+ can join, betray or skip the attack. */
function uzOther(){var u=uzEnsure(),y=curYear(),fy=uzFallYear(),v=S.village,ri_=RANK_IDX[S.rank]||0;if(y!==fy||u.saved||u.fell||u.y===y)return;
  if(v==='village_konoha'&&(ri_>=5||S.rank==='kage')){u.y=y;var kg=S.rank==='kage';
    queueModal({title:'🌀 Uzushio calls for help',text:'Messengers from Uzushiogakure reach Konoha: the fleets of Kiri, Kumo and Iwa are closing in on the island. The Uzumaki are Konoha’s oldest allies, but the Leaf is fighting its own war.',choices:[
      {text:kg?'⛵ Lead Konoha’s fleet to Uzushio yourself':'⛵ Volunteer for the relief force',fn:function(){uzSiege(u,y,'aid');}},
      {text:kg?'🏯 Keep the army home for Konoha’s own fronts':'🏯 Stay at your post',fn:function(){u.fell=y;log('🏯 Konoha stays home. Months later, word comes that Uzushio has fallen.','bad');}}]});return;}
  if(/village_(kiri|kumo|iwa)/.test(v)&&ri_>=3){u.y=y;var k=S.rank==='kage';
    queueModal({title:'🌀 The coalition sails for Uzushio',text:'Kiri, Kumo and Iwa have agreed to destroy Uzushiogakure and its sealing arts together. '+(k?'Your village’s ships wait for your order.':'Your unit is ordered onto the ships.'),choices:[
      {text:'⚔️ Join the assault',fn:function(){fight({kind:'mission',rank:'A',title:'🌀 The assault on Uzushio',enemy:uzSgEnemy('A','Uzushio Seal Guard'),lethal:true,deathChance:0.06,deathCause:'Killed in the assault on Uzushio',
        onEnd:function(r){if(!S.alive)return;u.fell=y;if(r==='win'){S.ryo=(S.ryo||0)+8000;gainXP(300,'the fall of Uzushio');log('🔥 You break through the seal guard. Uzushio burns, and you carry home 8,000 ryō in spoils.','info');}else log('🔥 You are wounded on the beach, but the coalition takes Uzushio anyway.','bad');}});}},
      {text:k?'🛑 Withdraw your village from the coalition':'🕊️ Secretly warn the Uzumaki',fn:function(){var p=k?0.5:0.35;if(R()<p){u.saved=y;log(k?'🛑 Without your ships the other two villages lose their nerve. Uzushiogakure survives.':'🕊️ Your warning reaches Uzushio in time. The coalition finds the island ready and turns back.','good');}
        else{u.fell=y;if(!k&&R()<0.4){S.rep=Math.max(0,S.rep-15);log('🕊️ You are caught passing the warning (reputation -15). Uzushio falls anyway.','bad');}else log('🔥 It is not enough. Uzushio falls.','bad');}}},
      {text:'🚪 Find a reason to stay behind',fn:function(){u.fell=y;log('🚪 You stay behind. The coalition destroys Uzushio without you.','info');}}]});}}
var _uzAge=ageUp; ageUp=function(){var a=S&&S.age;var r=_uzAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{uzYear();if(S.village!=='village_uzushio')uzOther();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
