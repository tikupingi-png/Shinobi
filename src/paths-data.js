/* ---------- paths-data.js: the paths of the clans (see paths.js and docs/engine.md, "path") ----------
   t: the name of a step or level, x: what it does, in words. What a level doesn't mention stays as in the level before. `with`: older jutsu that come with it. */
(function(){
  var P=function(id,d){ENGINE.define('path',id,d);};
  /* jutsu that a path needed and nobody had written down yet */
  ENGINE.pack('path techniques',{technique:{
    old_stag:{name:'The Old Stag',rank:'S',use:'heal',clan:'nara',heal:45,cost:260,wait:5,text:'The oldest deer in the Nara forest knows every one of you by smell. It comes when you call. It doesn’t come for everybody.'},
    already_seen:{name:'Sharingan: Already Seen',rank:'S',use:'sense',clan:'uchiha',blood:'sharingan',buff:{stat:'speed',pct:40,turns:3},cost:260,wait:5,text:'Three tomoe, wide open. The fight in front of you is one that you’ve already watched.'},
    uchiha_return:{name:'Uchiha Reflection',rank:'S',use:'wall',clan:'uchiha',scale:'taijutsu',shield:1300,power:700,cost:300,wait:5,text:'Uchihagaeshi. The war fan swallows the next jutsu whole and gives it back with thanks. It doesn’t work against fists or genjutsu. (Needs a Gunbai.)'},
    chakra_scalpel:{name:'Chakra Scalpel',rank:'C',use:'attack',clan:'clanless',scale:'taijutsu',power:70,cost:24,wait:1,text:'A blade of chakra as thin as a hair. It was made for operating. The hand decides what for.'},
    nobody_dies:{name:'Nobody Dies Today',rank:'S',use:'heal',clan:'clanless',heal:45,cost:260,wait:5,text:'Every medic says it once, at the wrong moment, much too loudly. You mean it.'}}});

  /* ==== Nara ==== */
  P('nara_shadow',{title:'The Long Shadow',icon:'🌑',clan:'nara',text:'You don’t run after anybody. You wait until the sun does it for you.',
    rule:{is:'creep',x:'Your shadow creeps closer. Every round it’s harder to get away from.',say:'the shadow on the ground is longer than it should be.'},steps:[
    {t:'The rabbit on the wall',art:'nara_shadow_play',x:'Everybody can do the rabbit. Yours turns its head.',levels:[
      {t:'A rabbit',x:'They look at the wall for a moment. A moment is a lot.',use:'bind',status:{is:'slowed',chance:.5,turns:2}},
      {t:'Where the light comes from',x:'You read the light first, and then the feet. Your next attack lands.',with:['nara_light_reading'],does:['mark']},
      {t:'A trace',x:'You leave a thread of shadow on their heel, and it knows where they’re going.',with:['nara_shadow_trace'],weak:{stat:'speed',pct:12,turns:3}}]},
    {t:'You lift your arm',art:'nara_shadow_imitation',x:'The jutsu of the clan. It’s been used for wars, and for getting children to bed.',levels:[
      {t:'One stands still',x:'Your shadow catches one of them, and they can’t move.',status:{is:'bound',chance:.65,turns:3}},
      {t:'One for every way out',x:'It splits. Jumping left doesn’t help, and neither does jumping right.',with:['tr_nara_shadow_imitation_hold'],power:90,does:['sure']},
      {t:'They do what you do',x:'You raise your hand, and so do they. There’s a kunai in theirs.',with:['nara_shadow_tether'],status:{is:'bound',chance:.7,turns:3},does:['turn']}]},
    {t:'Up to the neck',art:'nara_shadow_neck_bind',gift:'nara_p_shadow_patience',x:'The shadow lets go of the ground.',levels:[
      {t:'A cold hand',x:'It climbs from the feet to the throat, slowly enough to think about it.',power:190,status:{is:'bound',chance:.65,turns:3}},
      {t:'It squeezes',x:'Whoever’s already held gets hurt a good deal more.',with:['tr_nara_shadow_strangle'],power:270,does:['bare']},
      {t:'Needles',x:'The shadow stands up and becomes sharp. It goes through walls, shields and good excuses.',with:['nara_shadow_sewing'],power:320,does:['through']}]},
    {t:'No light under the trees',art:'nara_shadow_possession_wave',x:'One shadow is a rope. A hundred of them are weather.',levels:[
      {t:'The net',x:'It comes from all sides at once. There’s no side left to dodge to.',power:470,status:{is:'bound',chance:.75,turns:3},does:['sure']},
      {t:'All the shadows of the place',x:'You borrow those of the trees, the walls, the clouds. Nobody asks for them back.',with:['tr_nara_shadow_gathering'],power:550,does:['snuff']},
      {t:'And close the hand',x:'Whoever’s in the net pulls it tight themselves.',with:['nara_shadow_collapse'],power:620,does:['turn','bare']}]},
    {t:'Noon belongs to you, too',art:'nara_shadow_sovereign',x:'There’s one hour a day without shadows. You’ve got used to it. They haven’t got used to you.',levels:[
      {t:'Sovereign',x:'It holds them and stands in front of you at the same time.',power:880,shield:720,status:{is:'bound',chance:.85,turns:4}},
      {t:'A thousand hands',x:'Their own shadow has changed sides. Every blow of theirs is answered.',with:['tr_nara_shadow_imitation_thousand_hands'],power:1010,does:['riposte:3']},
      {t:'The court',x:'Everything that’s ever thrown a shadow here bows to you. So do they.',with:['nara_living_shadow_court'],power:1140,does:['turn','sure']}]}]});
  P('nara_moves',{title:'Two Hundred Moves',icon:'♟️',clan:'nara',text:'You’re asleep on the porch. You’re also eleven moves ahead.',
    rule:{is:'ahead',x:'You think in threes: in every third round you hit 20% harder.',say:'the lips move, as if they were counting.'},steps:[
    {t:'A board and some clouds',art:'nara_shogi_study',gift:'nara_p_lazy_calm',x:'You lose to your grandfather four hundred times. After that he stops smiling.',levels:[
      {t:'The board',x:'You look twice before you hit, and hit better for it.',buff:{stat:'intelligence',pct:14,turns:4}},
      {t:'The clouds',x:'Lying down helps you think. Some of your chakra comes back.',with:['nara_cloud_watching'],does:['calm:10']},
      {t:'The other side of the board',x:'You turn it round and look at it as they do. One blow in five misses.',does:['read:2']}]},
    {t:'Plan A',art:'nara_plan_ahead',gift:'nara_p_long_view',x:'It’s a good plan. It’s written on a rice-cake wrapper.',levels:[
      {t:'A plan',x:'You hit harder, because you know where.',buff:{stat:'intelligence',pct:20,turns:4}},
      {t:'And plan B',x:'If the first one goes wrong, that was the second one. Your next attack lands.',does:['mark']},
      {t:'They’re part of it',x:'What they’ve prepared to help themselves was in your plan, too. It’s gone.',does:['mark','snuff']}]},
    {t:'With your eyes shut',art:'nara_strategic_mind',x:'Fingertips together, eyes shut. People have learned to be quiet then.',levels:[
      {t:'Fingertips together',x:'You see the whole fight at once, like a board from above.',buff:[{stat:'intelligence',pct:26,turns:4},{stat:'perception',pct:20,turns:4}]},
      {t:'The knight sacrifice',x:'You offer them a gap. Whoever hits you pays for it.',with:['tr_nara_shogi_master_plan'],does:['riposte:3']},
      {t:'Ten moves',x:'They’re still fighting the round before this one.',does:['read:3','mark']}]},
    {t:'Everybody’s in place',art:'nara_grand_strategy',gift:'nara_p_quiet_command',x:'You only say “now”. That’s the whole speech.',levels:[
      {t:'In place',x:'They run where you want them, and take it for their own idea.',buff:{stat:'intelligence',pct:42,turns:6},weak:{stat:'speed',pct:22,turns:4}},
      {t:'Two hundred moves',x:'You’ve played this one before, against yourself. You won narrowly.',with:['tr_nara_two_hundred_moves_ahead'],does:['mark','snuff']},
      {t:'The ambush',x:'The wood behind them was never empty.',with:['nara_ambush_plan'],power:550,use:'attack',does:['sure']}]},
    {t:'Checkmate',art:'nara_war_table',x:'A whole war on one table. You move it with one finger.',levels:[
      {t:'The war table',x:'For the rest of the fight you know better.',buff:[{stat:'intelligence',pct:62,turns:7},{stat:'perception',pct:42,turns:7}]},
      {t:'The king runs',x:'They’re held by nothing but the feeling that every step’s the wrong one.',status:{is:'confused',chance:.8,turns:3},does:['mark']},
      {t:'Mate in one',x:'You’ve been lying in wait for this move since breakfast.',use:'attack',power:1100,does:['sure','through']}]}]});
  P('nara_deer',{title:'The Deer Forest',icon:'🦌',clan:'nara',text:'The clan looks after the deer. The deer have always seen that the other way round.',
    rule:{is:'herbs',x:'Under half your health the herbs begin to work: a little comes back every round.',say:'there’s a smell of herbs, and the wounds close.'},steps:[
    {t:'Brush, bucket, patience',art:'nara_deer_care',x:'Nobody tells a stag to hold still. You ask.',levels:[
      {t:'The brush',x:'A bandage that holds, and a calm hand.',heal:5},
      {t:'The bucket',x:'You know which leaf helps against what. Burns, poison and spells come off.',does:['cleanse']},
      {t:'It holds still',x:'What works for a stag works for you: it’s easier to take a blow.',buff:{stat:'stamina',pct:18,turns:4}}]},
    {t:'It tastes terrible',art:'nara_deer_tonic',x:'If it tastes good, you’ve made soup.',levels:[
      {t:'One spoonful',x:'You heal, and your eyes water.',heal:13},
      {t:'Antler salve',x:'It burns. That’s how you know it’s driving something out.',with:['nara_antler_salve'],heal:14,does:['cleanse']},
      {t:'The whole bottle',x:'You’re wide awake. You’ll be wide awake on Thursday, too.',does:['calm:20'],buff:{stat:'stamina',pct:15,turns:3}}]},
    {t:'What the forest lends',art:'nara_deer_rite_medicine',x:'You bow first. It’s their antlers, after all.',levels:[
      {t:'With a bow',x:'A strong medicine that closes deep wounds.',heal:21},
      {t:'Ground antler',x:'It goes on working when you’ve put the bowl down: blows bounce off for a while.',with:['tr_nara_nara_deer_antler_remedy'],heal:23,shield:210},
      {t:'Before you fall',x:'The medicine waits in your blood. Once a fight it catches you.',does:['endure']}]},
    {t:'The clearing',art:'nara_forest_recovery',x:'There’s a place in there where nothing hurts. You’ve learned to take it along.',levels:[
      {t:'The clearing',x:'For the length of a breath you’re standing on moss.',heal:26,does:['cleanse']},
      {t:'They come to look',x:'Nine deer in a circle. It’s hard to hit anybody through nine deer.',shield:520},
      {t:'Antlers down',x:'They’ve seen who hurt you.',does:['riposte:3','endure']}]},
    {t:'The oldest of them',art:'old_stag',x:'It was here before the village. It lets you know that.',levels:[
      {t:'It comes',x:'It breathes on you once, and you get up.',heal:40,does:['cleanse']},
      {t:'It stays',x:'It stands between you and them, and lowers its head.',shield:720,does:['riposte:3']},
      {t:'It charges',x:'Eight hundred pounds of forest. Nobody dodges that politely.',power:970,use:'attack',does:['endure','sure']}]}]});

  /* ==== Uchiha ==== */
  P('uchiha_eyes',{title:'The Red Eye',icon:'👁️',clan:'uchiha',text:'Every one of these eyes opened on the worst day of somebody’s life. After that they see everything.',
    rule:{is:'seen',x:'What you’ve seen once in a fight does 12% less to you the next time.',say:'the red eyes don’t miss a thing.'},steps:[
    {t:'One tomoe',art:'uchiha_tomoe_sight',x:'The world has slowed down. It’s only waiting for you.',levels:[
      {t:'Slower',x:'You see the fist before it knows where it’s going.',buff:{stat:'perception',pct:18,turns:4}},
      {t:'Around the corner',x:'You see the plan, too. For two rounds one blow in five misses.',does:['read:2']},
      {t:'It isn’t real',x:'Illusions come off you like wet paper.',does:['cleanse']}]},
    {t:'You had that from me',art:'uchiha_sharingan_copy',x:'It took them ten years to learn. It took you one look.',levels:[
      {t:'Not quite',x:'You do what they did last, a bit wrong and a bit weaker.',use:'attack',power:0,does:['echo:55']},
      {t:'The same',x:'You do it as well as they do. They don’t like watching that.',does:['echo:80'],weak:{stat:'willpower',pct:15,turns:3}},
      {t:'And first',x:'Your hands are finished before theirs. It was their jutsu, once.',with:['uchiha_sharingan_mimicry'],does:['echo:105','fast']}]},
    {t:'Look at me',art:'uchiha_binding_gaze',gift:'uchiha_p_eye_endurance',x:'It’s the first thing they teach other villages about you: never look them in the eye.',levels:[
      {t:'Don’t blink',x:'They look at you, and forget to move.',with:['uchiha_sharingan_hypnosis'],status:{is:'paralysed',chance:.6,turns:2}},
      {t:'Back to the sender',x:'A spell that’s meant for you turns round in the doorway.',with:['tr_uchiha_sharingan_genjutsu_reversal'],power:270,use:'illusion',does:['cleanse']},
      {t:'It’s over already',x:'They see themselves winning. They even bow. The kunai goes into their own leg.',power:300,status:{is:'hypnotised',chance:.7,turns:3},does:['turn']}]},
    {t:'Which of us is the mirror?',art:'tr_uchiha_demonic_illusion_mirror_heaven_and_earth_change',gift:'uchiha_p_blood_resolve',x:'They wanted to trap you in a dream. It’s a nice one. They can keep it.',levels:[
      {t:'The mirror',x:'They’re sitting in their own illusion. It’s well made, unfortunately.',with:['uchiha_mind_rend'],power:490,status:{is:'confused',chance:.7,turns:3}},
      {t:'Up is down',x:'They’ve lost the ground, the sky and everything they’d prepared.',power:570,does:['snuff','bare']},
      {t:'Nobody wakes them',x:'They fight on, very bravely, against themselves.',power:630,status:{is:'hypnotised',chance:.75,turns:3},does:['turn']}]},
    {t:'You’ve seen how it ends',art:'already_seen',x:'You could tell them. It wouldn’t help.',levels:[
      {t:'Already seen',x:'Three rounds in which you’re always standing somewhere else.',with:['uchiha_sharingan_foresight','uchiha_sharingan_overdrive'],buff:[{stat:'speed',pct:40,turns:4},{stat:'intelligence',pct:30,turns:4}],does:['read:3']},
      {t:'And answered',x:'Where their blow should have landed, yours has been waiting.',does:['riposte:3']},
      {t:'The last page',x:'You go straight to the blow that ends it.',power:970,use:'attack',scale:'genjutsu',does:['mark','sure']}]}]});
  P('uchiha_fire',{title:'The Lake on Fire',icon:'🔥',clan:'uchiha',text:'There’s a jetty behind the houses where every Uchiha child stands one day and breathes in.',
    rule:{is:'embers',x:'Whoever’s burning gets hurt 10% more by everything you do.',say:'there’s ash in the air.'},steps:[
    {t:'It smokes',art:'uchiha_ember_spark',gift:'uchiha_p_fire_affinity',x:'More smoke than fire. Your eyebrows will grow back.',levels:[
      {t:'A spark',x:'It’s small and it’s hot, and sometimes it catches.',power:16,status:{is:'burning',chance:.25,turns:2}},
      {t:'Three sparks',x:'One to look at, two to feel.',power:[10,10,10],does:['fast']},
      {t:'It sticks',x:'What you light stays lit.',power:[13,13,13],status:{is:'burning',chance:.6,turns:3}}]},
    {t:'The jetty',art:'uchiha_great_fireball',gift:'uchiha_p_clan_discipline',x:'As big as a house, your father said. He didn’t say whose.',levels:[
      {t:'As big as a house',x:'The fireball that makes you one of them.',power:78},
      {t:'Like a phoenix',x:'It breaks into birds. There’s a shuriken in every one of them.',with:['uchiha_phoenix_sage_fire'],power:[38,38,38],does:['burst']},
      {t:'On a line',x:'Wire first, then fire. They can’t get away from either.',with:['uchiha_flame_tether'],power:125,status:{is:'bound',chance:.45,turns:2},does:['burst']}]},
    {t:'The dragon breathes in',art:'uchiha_dragon_fire',x:'It follows the wire. It follows the wire wherever it goes.',levels:[
      {t:'Dragon fire',x:'One straight, white line, and the smell of hot iron.',power:235,status:{is:'burning',chance:.5,turns:3}},
      {t:'It looks round',x:'The dragon has a head now. It turns round for those who jumped aside.',with:['tr_uchiha_fire_release_dragon_flame'],power:310,does:['sure']},
      {t:'It lies down on your fists',x:'You close your hands and the fire stays there.',with:['uchiha_flame_armament'],power:350,buff:{stat:'taijutsu',pct:22,turns:3},does:['burst']}]},
    {t:'The horizon',art:'uchiha_great_fire_annihilation',x:'Madara did it with one breath, and it took a whole squad of water users to put it out.',levels:[
      {t:'A wall of it',x:'You can’t go round it. You can only be somewhere else.',power:530,status:{is:'burning',chance:.7,turns:3}},
      {t:'It turns',x:'The fire begins to spin and takes everything along that they were hiding behind.',with:['uchiha_blaze_vortex'],power:620,does:['through','snuff']},
      {t:'Nothing left to burn',x:'What was already burning goes up all at once.',power:700,does:['burst','sure']}]},
    {t:'What’s left is glass',art:'uchiha_inferno_sovereign',x:'The sand’s still warm the next morning.',levels:[
      {t:'The sun, close up',x:'A single flame that doesn’t need any air.',power:1060,status:{is:'burning',chance:.9,turns:4}},
      {t:'It stands in front of you',x:'It burns for you, too: whoever comes close gets burnt.',power:1140,shield:560,does:['riposte:3']},
      {t:'It knows your name',x:'It goes where you look, through whatever’s standing there.',power:1320,does:['burst','through']}]}]});
  P('uchiha_fan',{title:'The War Fan',icon:'🪭',clan:'uchiha',text:'Not everybody waits for their eyes. Some have been practising with the big fan behind the shed in the meantime.',
    rule:{is:'rebound',x:'When something bounces off you, your next blow hits 20% harder.',say:'the big fan’s only waiting for something to throw back.'},steps:[
    {t:'Six at once',art:'uchiha_shurikenjutsu',gift:'uchiha_p_keen_eyes',x:'Six targets, six shuriken. One target’s behind the rock.',levels:[
      {t:'Six',x:'They all hit. Nearly all of them.',power:16},
      {t:'Off each other',x:'Two of them meet in the air and change their minds.',with:['uchiha_kunai_dance'],power:[14,14],does:['sure']},
      {t:'The one behind the rock',x:'You never saw it. You just heard where it was.',power:[20,20],does:['through']}]},
    {t:'The hand that catches',art:'uchiha_interceptor_fist',gift:'uchiha_p_pride',x:'You don’t block the blow. You accept it like a parcel.',levels:[
      {t:'Caught',x:'You’re faster by the length of a hand, and hit back at once.',power:65,buff:{stat:'speed',pct:12,turns:2}},
      {t:'Not finished',x:'They’re still making seals when it arrives.',power:95,does:['fast']},
      {t:'Return to sender',x:'For two rounds everybody who hits you gets it back by hand.',power:120,does:['riposte:2']}]},
    {t:'Behind the fan',art:'uchiha_gunbai_guard',x:'It’s taller than you. That’s rather the point.',levels:[
      {t:'Behind it',x:'Hardly anything gets past it.',shield:240},
      {t:'And round once',x:'The guard ends in a blow with six feet of wood.',with:['tr_uchiha_uchiha_gunbai_sweep'],shield:260,power:240},
      {t:'It throws back',x:'A part of every blow goes home again.',power:270,does:['reflect:35']}]},
    {t:'The big wind',art:'uchiha_gunbai_flourish',x:'One stroke. Three roofs in the next street need seeing to.',levels:[
      {t:'One stroke',x:'It hits them and covers you in the same movement.',shield:450,power:470},
      {t:'Fire in it',x:'You fan the flames into a wall, and stand behind it with dry eyes.',with:['tr_uchiha_uchiha_flame_formation'],shield:610,status:{is:'burning',chance:.7,turns:3}},
      {t:'Nothing stays up',x:'Everything they’ve put on or up is lying in the pond.',power:550,does:['snuff','reflect:35']}]},
    {t:'With thanks',art:'uchiha_return',x:'They gave everything. You give everything back.',levels:[
      {t:'Swallowed',x:'The fan drinks what comes, and half of it goes back.',shield:1040,power:620,does:['reflect:50']},
      {t:'One more time',x:'You show them their own jutsu, from the front.',use:'wall',does:['echo:100']},
      {t:'With interest',x:'And then the fan itself arrives.',power:880,does:['reflect:70','mark']}]}]});

  /* ==== without a clan ==== */
  P('free_gates',{title:'The Eight Gates',icon:'💢',clan:'clanless',text:'No blood, no secret scroll. Five hundred push-ups, and if you don’t manage that, six hundred.',
    rule:{is:'sweat',x:'Below half your health you’re only just getting started: 12% harder.',say:'a second later, there’s steam coming off the skin.'},steps:[
    {t:'Weights on your ankles',art:'clanless_basic_stance',x:'You can take them off when somebody important is at stake.',levels:[
      {t:'Feet apart',x:'You stand properly. That’s more than most people do.',buff:{stat:'taijutsu',pct:14,turns:4}},
      {t:'Weights off',x:'There’s a hole in the ground where you put them down. And you’re gone.',buff:[{stat:'taijutsu',pct:16,turns:4},{stat:'speed',pct:20,turns:3}]},
      {t:'One more round',x:'You breathe out, and it hurts less.',does:['cleanse','calm:8']}]},
    {t:'The leaf spins',art:'tr_clanless_leaf_hurricane',x:'The first kick goes high. You can forget about the first one.',levels:[
      {t:'High and low',x:'Whoever ducks under the first kick meets the second.',with:['clanless_combination_strike'],power:[50,50]},
      {t:'Hurricane',x:'You turn so fast that seals get mixed up.',power:[62,62],does:['fast']},
      {t:'Through the front door',x:'You come in with both feet, and introduce yourself afterwards.',with:['tr_clanless_strong_fist_dynamic_entry'],power:[75,75],does:['first']}]},
    {t:'The first gate',art:'lib_tai_gate_opening',x:'There’s a lock in your head so that you don’t break. You know where the key is.',levels:[
      {t:'Opening',x:'You’re stronger than your own body allows. It costs something.',with:['clanless_sweeping_turn'],use:'boost',buff:{stat:'strength',pct:32,turns:4},does:['price:3']},
      {t:'The lotus',x:'Up with them, round, and down head first. You let go in time. Mostly.',with:['lib_tai_front_lotus'],use:'attack',power:360,buff:{stat:'strength',pct:20,turns:3},does:['price:4']},
      {t:'Closed again',x:'You’ve learned to shut the gate, too. It costs hardly anything now.',power:390,does:['price:1','bare']}]},
    {t:'Your skin turns red',art:'lib_tai_gate_life',x:'The third gate. Guy cried with pride when he saw it. He cried on the way there, too.',levels:[
      {t:'Life',x:'Everything’s red and very clear, and you’re faster than your own shadow.',with:['clanless_heavy_series'],use:'attack',power:580,buff:{stat:'strength',pct:28,turns:4},does:['price:5']},
      {t:'The lotus, the other way round',x:'They don’t come down until you’ve finished.',with:['lib_tai_reverse_lotus'],power:700,does:['sure']},
      {t:'I’m not done',x:'You ought to be lying down by now. You haven’t been told.',power:760,does:['endure','price:3']}]},
    {t:'The seventh gate',art:'lib_tai_daytime_tiger',x:'Blue steam. It isn’t chakra, it’s sweat. You did that yourself.',levels:[
      {t:'The peacock',x:'So many punches that the air catches fire.',with:['lib_tai_morning_peacock'],power:[280,280,280,280],status:{is:'burning',chance:.7,turns:3},does:['price:8']},
      {t:'The tiger',x:'One single punch. It roars.',power:1320,does:['through']},
      {t:'You walk home',x:'On your own two feet. The doctors want to know how.',with:['clanless_unbreaking_form'],power:1410,shield:480,does:['price:3','endure']}]}]});
  P('free_sword',{title:'One Good Sword',icon:'⚔️',clan:'clanless',text:'It’s got no name and no curse, and there’s no legend about it. There’s only you, and ten thousand cuts at the same post.',
    rule:{is:'draw',x:'The first blow of a fight hits 50% harder: you draw faster than people think.',say:'the hand’s already on the sword.'},steps:[
    {t:'Holding it',art:'clanless_sword_guard',x:'For a year you’re only allowed to hold it. It’s a long year.',levels:[
      {t:'In front of you',x:'A sword between you and them. It’s a start.',shield:28},
      {t:'It slides off',x:'You don’t stop the blow, you show it the way out.',does:['riposte:2']},
      {t:'Where it’s going',x:'You look at the shoulder and not at the blade.',shield:45,does:['mark']}]},
    {t:'Out and back in',art:'clanless_draw_cut',x:'They heard a click. That was it going back in.',levels:[
      {t:'A click',x:'Drawn, cut, put away.',power:85},
      {t:'Before the second seal',x:'Seals take time. This doesn’t.',power:105,does:['fast']},
      {t:'It was the scabbard',x:'They watched your right hand. It was the left one.',power:135,does:['sure']}]},
    {t:'Two steps',art:'clanless_two_step_slash',x:'One for the distance, one for the truth.',levels:[
      {t:'Two steps',x:'Two cuts, and one of them doesn’t stop bleeding.',power:[125,125],status:{is:'bleeding',chance:.5,turns:3}},
      {t:'Without a sound',x:'There was mist, and then there was you.',with:['tr_clanless_silent_killing'],power:[165,165],does:['first']},
      {t:'The post falls over',x:'Ten thousand cuts at the same spot. The post gives in, and so do shields.',power:[185,185],does:['through']}]},
    {t:'Under a thin moon',art:'tr_clanless_crescent_moon_dance',x:'Three of you, one sword. Even you aren’t always sure which.',levels:[
      {t:'The dance',x:'Three shadows jump. The cut comes from the fourth direction.',power:580},
      {t:'It flows',x:'The guard runs into the cut and the cut into the guard.',with:['clanless_flowing_guard'],power:620,shield:340,does:['riposte:2']},
      {t:'One of them was you',x:'They’re already hurt and are looking the wrong way.',power:720,does:['end']}]},
    {t:'There isn’t a better one',art:'clanless_masters_arc',x:'People come from far away to see it. It’s over very quickly.',levels:[
      {t:'The arc',x:'One movement. Afterwards it’s quiet.',power:1100},
      {t:'The pause before it',x:'You wait for as long as it takes. That’s the part nobody else can do.',does:['mark','cleanse']},
      {t:'The name of the sword',x:'It’s got one now. You don’t tell anybody.',power:1320,does:['through','end']}]}]});
  P('free_medicine',{title:'Steady Hands',icon:'🩹',clan:'clanless',text:'Everybody can break something. Try it the other way round.',
    rule:{is:'clean',x:'Burns, poison and bleeding on you are over after one round.',say:'every wound’s bandaged before it’s had time to bleed.'},steps:[
    {t:'Hot water',art:'clanless_field_dressing',x:'And clean cloths, and somebody who sends the relatives out.',levels:[
      {t:'Tight, but not too tight',x:'A bandage in the middle of a fight.',heal:7},
      {t:'Clean',x:'You wash it out first. That stings, and helps against nearly everything.',does:['cleanse']},
      {t:'Drink something',x:'You’ve got a flask with you, and a stern look.',heal:10,does:['calm:10']}]},
    {t:'As thin as a hair',art:'chakra_scalpel',x:'You practise on fish. The cat follows you everywhere now.',levels:[
      {t:'A clean cut',x:'It doesn’t leave a mark. It hurts all the same.',power:80},
      {t:'The right tendon',x:'You know which one the arm hangs on. It hangs lower now.',power:95,weak:{stat:'strength',pct:18,turns:3}},
      {t:'Where the chakra goes through',x:'You press the tap shut.',power:115,status:{is:'chakra_blocked',chance:.6,turns:3},does:['sure']}]},
    {t:'Green light',art:'tr_clanless_mystical_palm_field',x:'It hums. Children stop crying when they see it.',levels:[
      {t:'Laying on hands',x:'Skin closes under your palm.',heal:22},
      {t:'You feel where it hurts',x:'Your hand finds the place by itself, on you and on them.',with:['clanless_pulse_sense'],heal:24,does:['mark']},
      {t:'It goes on by itself',x:'You take your hands away and it goes on glowing.',shield:260,does:['cleanse']}]},
    {t:'Nobody’s left lying here',art:'clanless_squad_recovery',x:'You run where everybody else is running away from.',levels:[
      {t:'Under fire',x:'You heal, and you do it behind something solid.',heal:28,shield:280},
      {t:'Get up',x:'You say it in a voice that legs obey.',buff:{stat:'strength',pct:25,turns:4},does:['cleanse']},
      {t:'Not like this',x:'Once a fight, somebody who should have fallen stays on their feet.',heal:32,does:['endure','calm:15']}]},
    {t:'You said it aloud',art:'nobody_dies',x:'Now you’ve got to keep it.',levels:[
      {t:'Nobody dies today',x:'It isn’t a jutsu so much as a decision.',heal:42,does:['endure','cleanse']},
      {t:'The other hand',x:'One hand heals. The other one knows exactly where everything is.',power:750,scale:'taijutsu',use:'heal'},
      {t:'Not you, either',x:'You stop them as well. They’ll thank you for it one day.',power:840,shield:720,status:{is:'paralysed',chance:.8,turns:2}}]}]});
  /* who can show it to you */
  function teach(who,t){who.forEach(function(p){var K=TC_KNOW['char_'+p]=TC_KNOW['char_'+p]||[],x=ENGINE.tech(t);if(CHAR['char_'+p]&&K.indexOf(x)<0)K.push(x);});}
  teach(['tsunade_senju','sakura_haruno','kabuto_yakushi','rin_nohara'],'tr_clanless_mystical_palm_field');teach(['tsunade_senju','sakura_haruno'],'nobody_dies');teach(['tsunade_senju','sakura_haruno','rin_nohara'],'clanless_squad_recovery');
  teach(['might_guy','rock_lee'],'lib_tai_gate_opening');teach(['sakumo_hatake','killer_b','mangetsu_hozuki','kakashi_hatake'],'clanless_two_step_slash');teach(['sakumo_hatake','killer_b','mangetsu_hozuki'],'tr_clanless_crescent_moon_dance');teach(['sakumo_hatake','killer_b'],'clanless_masters_arc');
  teach(['shikaku_nara'],'nara_shadow_neck_bind');teach(['shikaku_nara'],'nara_strategic_mind');teach(['shikaku_nara'],'nara_forest_recovery');teach(['fugaku_uchiha','shisui_uchiha'],'uchiha_binding_gaze');teach(['madara_uchiha'],'uchiha_return');teach(['izuna_uchiha','fugaku_uchiha','kagami_uchiha'],'uchiha_gunbai_guard');
})();
