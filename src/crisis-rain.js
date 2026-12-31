/* The fifth knock. The last chapter of Jiraiya's book, before Pain's assault. */
(function(){
  'use strict';
  const J='char_jiraiya',N='char_nagato_uzumaki',K='char_konan',LEAF='village_konoha';
  const book=id=>'canon-'+id.slice(5);
  const memory=(id,k)=>!!S.quests?.stories?.[book(id)]?.[k];
  function visiting(){
    return [J,K,N,'char_naruto_uzumaki'].some(id=>{
      const key=book(id)+'-9';
      return S.quests?.active?.[key]||S.quests?.resolved?.[key]?.status==='completed';
    });
  }
  function check(){
    if(wsDiverged()||S.age<7||(!visiting()&&S.rogue?.active)||!WLEDGER.actorStatus(J).available)return null;
    if(stS().prev.pain||S.arc.f.yahiko||!WLEDGER.actorStatus(N).available)
      return {title:'The dry side of the door',prevented:'The toad returns with a shopping list. Jiraiya wants ginger and a change of socks. There is no ambush in the Rain.',
        apply:X=>{X.spare(J,'No ambush in Amegakure.');WLEDGER.setFlag('rain.saved',true);}};
    return {run:1};
  }
  const trusted=X=>X.up(K)&&(memory(K,'trust')||X.bond(K)>=45);
  const close=X=>memory(J,'pupil')||X.kin(J)||X.bond(J)>=45||stSensei(J);
  const fight=(name,lv,title)=>({name:'Pain ('+name+' Path)',lv,tier:'S',adj:lv>70?3:1,title});
  const noContact=X=>X.f.out?'He’s clear of the tower.':!X.m.breath?'The knocking has stopped.':'';
  function extract(X){
    X.f.out=true;X.f.intel=true;X.pts(10);
    X.relate(J,14,'You answered the fifth knock.');
    return 'His sandals slide across the boards of the ferry. “You owe me a pair,” he wheezes. He’s still holding the straps in his teeth. The boat takes him beyond the rain with the secret of the six.';
  }
  function lose(X,n){X.wound(12);X.add('breath',-n);}
  function prevent(why){
    stS().prev.pain=1;
    WLEDGER.setFlag('pain.prevented',true);
    const past=CRISIS.ensure().past;
    if(!past.pain)past.pain={y:79,end:'prevented',title:'The gate stays open',text:[why],pts:0,routes:[]};
  }
  CRISIS.register({
    id:'rain',year:78,village:LEAF,visiting,check,len:10,fates:[J],
    title:'The fifth knock',met:'the flooded pump house in Amegakure',honor:'The one who answered',
    clock:t=>'23:'+String(10+4*t).padStart(2,'0'),
    words:{open:'Answer the pipe',aid:'Listen at the pipe',aidLog:X=>X.f.out?'Water slaps the pilings as the ferry grows smaller.':X.m.breath?'The knocks are getting further apart.':'Only the pump answers now.',log:'Echoes in the pipe'},
    logStart:'🐸 Someone in the Rain is tapping out your name on an iron pipe.',
    intro:X=>(close(X)?'Jiraiya once taught you to signal through a prison wall. Four knocks meant run. A fifth meant take me with you.':'The toad at your collar translates. Four knocks mean run. A fifth means take me with you.')+
      '\n\nFour. You’re halfway to the drain when the fifth comes. The toad’s fingers tighten on your ear. “That’s the first time he’s ever asked.”',
    phases:[
      {from:0,n:'Below the turbines',x:'Get Jiraiya to the ferry before his breath runs out. The pipes carry sound both ways.'},
      {from:3,n:'The floodgate',x:'A bell rings under the water. Three more figures appear in the reflection.'},
      {from:6,n:'Low water',x:'The drain is emptying. A signal in the black rods runs back towards its source.'},
      {from:8,n:'Last crossing',x:'Two whistles from the river. After the third the border closes.'}
    ],
    meters:{breath:{n:'Breath left',good:1,v:60,hide:X=>X.f.out},trace:{n:'Signal traced',good:1,v:0}},
    actors:[
      {id:J,n:'Jiraiya',doing:X=>X.f.out?'On the ferry, breathing':X.m.breath?'Counting beats between the pumps':'No reply from below'},
      {id:K,n:'Konan',doing:X=>trusted(X)?'Holding open a fold of paper':'Listening to the gutters'},
      {id:N,n:'Nagato',doing:X=>X.f.located?'Above the bell tower':'Looking through six pairs of eyes'}
    ],
    begin(X){
      if(S.mountain?.won){X.add('breath',10);X.say('Under the pumps you hear the bell from the mountain. Your old sparring partner is holding Jiraiya above the water.');}
      if(memory(J,'decoy')){X.add('breath',20);X.say('The decoy drew off two bodies. You bought two moments.');}
      if(memory(J,'linked')){X.f.blind=true;X.say('You hang Jiraiya’s cloak over one set of eyes. All six hesitate.');}
      if(memory(J,'receiver'))X.add('trace',40);
      if(memory(N,'tower')){X.add('trace',100);X.f.located=true;X.say('You remember the way to the tower.');}
      if(memory(J,'code')){X.f.intel=true;X.say('Your courier has already crossed the border with the key.');}
      if(S.saved?.[J]!=null){X.f.out=true;X.f.intel=true;X.say('Your earlier rescue stands. Jiraiya is safe.');}
    },
    tick(t,X){
      if(!X.f.out&&X.m.breath){
        X.add('breath',-10);
        if(!X.m.breath)X.say('You press your ear to the iron until it hurts. The answer doesn’t come.','bad');
        else if(X.m.breath<=20)X.say('A fingernail scrapes the iron. He can barely knock.','bad');
      }
    },
    over:X=>X.f.leave||X.f.peace||X.f.struck,
    routes:[
      {id:'pump',at:'canal',i:'⚔️',t:'Break through to Jiraiya',place:'The pump house',from:0,to:10,why:noContact,stages:[
        {x:'A dog fills the passage. As you reach for its collar a second head grows from the first. Behind it someone with orange hair claps his hands.',ch:[
          {id:'animal',t:'Go for the summoner',fight:fight('Animal',63,'A whistle only dogs can hear'),ok:X=>{X.f.blind=true;X.pts(5);X.add('breath',10);return 'The whistle stops halfway through a note. The dogs disappear. One wet paw print remains on your chest.';},bad:X=>{lose(X,10);return 'A jaw closes on your sleeve. You slip out of the jacket and drop through the grating into the next room.';}},
          {id:'mist',t:'Find the blind spot and crawl through',why:X=>X.skill('sense')||X.f.blind||S.clan==='clan_hyuga'?'':'Requires sensory skill or knowledge of the shared vision',ok:X=>{X.pts(4);X.f.blind=true;return 'You move only when the dog shakes the water from its eyes.';}},
          {id:'pipe',t:'Squeeze through the pressure valve',stat:'speed',dc:42,ok:X=>{X.pts(3);return 'The valve clips your sandal. It tumbles away, knocking loudly enough to draw the guard.';},bad:X=>{lose(X,10);return 'You get through. The skin of your shoulder stays behind.';}}
        ]},
        {who:J,x:'“Mind the loose step,” Jiraiya whispers. His back is against the wheel. An arm unfolds from an arm above him, steel fingers reaching for his throat.',ch:[
          {id:'asura',t:'Meet the Asura Path head-on',fight:fight('Asura',72,'The loose step'),ok:X=>{X.f.clear=true;X.add('breath',20);X.pts(6);return 'The extra arm drops into the gears. The step under the other man gives way. “Told you.”';},bad:X=>{lose(X,15);return 'The metal hand catches you under the chin. Jiraiya drops the sluice between you and it, using up his last reserve of chakra.';}},
          {id:'trap',t:'Lead it onto the loose step',why:X=>X.f.blind||X.rank>=5||S.clan==='clan_nara'?'':'Requires a blind spot, Nara tactics or Jōnin command experience',ok:X=>{X.f.clear=true;X.pts(5);return 'You give it your reflection in the water. Its foot breaks through the rust and the turbine takes it under.';}}
        ]},
        {who:J,x:'He tries to stand. You feel all his weight land on your shoulder. The ferry rope is sliding through the last ring.',ch:[
          {id:'carry',t:'Carry him down to the ferry',why:X=>X.f.clear||X.skill('swift')||S.level>=45||memory(J,'tunnel')?'':'Clear the path, prepare the tunnel, learn Body Flicker or reach level 45',ok:extract},
          {id:'heal',t:'Steady his breathing with medical chakra and walk him out',why:X=>X.skill('medic')?'':'Requires medical ninjutsu',ok:extract},
          {id:'trust',t:'Knock once against his palm. Let him summon the way out.',why:X=>close(X)?'':'Requires his trust or apprenticeship',ok:extract},
          {id:'push',t:'Risk the open crossing',stat:'strength',dc:48,ok:extract,bad:X=>{lose(X,20);return 'Your grip slips at the waterline. The ferry swings away. His fingers are an inch beyond yours.';}}
        ]}
      ]},
      {id:'shortcut',at:'canal',i:'🌀',t:'Pull him through a side passage',place:'The spillway',from:0,to:10,
        why:X=>noContact(X)||(!X.skill('space')&&!memory(J,'tunnel')&&!(X.up(K)&&memory(K,'bridge'))?'Requires Flying Thunder God, a prepared tunnel or Konan’s crossing':''),
        stages:[{x:'There’s a narrow strip under the gantry that the six can’t see.',ch:[
          {id:'mark',t:'Send a marked kunai through the grate and teleport',hide:X=>!X.skill('space'),ok:extract},
          {id:'tunnel',t:'Open the escape tunnel you scouted',hide:()=>!memory(J,'tunnel'),ok:extract},
          {id:'paper',t:'Cross on the underside of Konan’s bridge',hide:X=>!X.up(K)||!memory(K,'bridge'),ok:extract}
        ]}]},
      {id:'signal',at:'canal',i:'📡',t:'Follow the black receivers',place:'The water main',from:0,to:10,why:X=>X.f.located?'You know the source.':'',stages:[
        {x:'A broken rod vibrates against your palm. Six ripples run outwards. A seventh travels against the current.',ch:[
          {id:'feel',t:'Let the chakra enter your hand',ok:X=>{X.wound(6);X.add('trace',60);X.f.located=X.m.trace===100;return 'For a second you can see your own back. Somewhere high up a man is looking down at you.';}},
          {id:'read',t:'Read the returning pulse',why:X=>X.skill('sense')?'':'Requires sensory skill',ok:X=>{X.add('trace',100);X.f.located=true;X.pts(4);return 'You follow the seventh ripple straight up the bell tower.';}}
        ]},
        {x:'The pipe forks at a brass joint. One branch rattles each time the bell moves.',ch:[
          {id:'bell',t:'Stop the bell with your shoulder',ok:X=>{X.add('trace',40);X.f.located=true;X.pts(3);return 'The sound stops. The pulse doesn’t. It leads up the stairs to the bell tower.';}}
        ]}
      ]},
      {id:'message',at:'canal',i:'🐸',t:'Send the warning to Konoha',place:'The outflow',from:0,to:10,why:X=>X.f.intel?'The message is on its way.':'',stages:[
        {x:'One small toad offers you its back. There is room for a sentence. Above the open channel, shadows keep passing in pairs.',ch:[
          {id:'send',t:'“Six bodies. One pair of eyes.” Send the toad beneath the grating.',ok:X=>{X.f.intel=true;X.pts(4);return 'You feel the sentence jump out of your hand and into the current.';}},
          {id:'guard',t:'Fight the Preta Path to send the receiver as proof',fight:fight('Preta',65,'Something the Leaf can hold'),ok:X=>{X.f.intel=true;X.add('trace',60);X.f.located=X.m.trace===100;X.pts(6);return 'The toad ties a rod to its belly. The broken half in your hand trembles towards the tower.';},bad:X=>{lose(X,10);X.f.lost=true;return 'A hand closes around the little courier. It vanishes in a puff of smoke, leaving the unsent message behind.';}}
        ]}
      ]},
      {id:'tower',at:'tower',i:'🕊️',t:'Reach the man behind the six',place:'The bell tower',from:0,to:10,
        why:X=>!X.up(N)?'The tower is empty.':!X.f.located&&!trusted(X)?'Trace the signal or win Konan’s trust.':'',stages:[
        {who:X=>X.up(K)?K:null,x:X=>X.up(K)?'Konan folds the stairs flat. “There’s a man up there who still sets three places when he eats. What have you come to take from him?”':'A paper stair spirals up to a room set for three. Through the wall you hear one spoon scraping a bowl.',ch:[
          {id:'witness',t:'Ask Konan to stand beside you',who:K,why:X=>trusted(X)?'':'Requires Konan’s trust',ok:X=>{X.f.witness=true;X.f.located=true;X.add('trace',100);X.pts(5);return 'She folds a fourth place mat, very slowly. Then she opens the stair.';}},
          {id:'word',t:'Call in the promised parley',why:()=>memory(N,'parley')?'':'Requires a promise from Nagato',ok:X=>{X.f.witness=true;X.pts(4);return '“I remember,” a voice says from above. “Five minutes.”';}},
          {id:'drop',t:'Lay down every weapon, including the receiver',ok:X=>{X.f.unarmed=true;return 'You hear something heavy land upstairs. A black rod rolls down to meet yours.';}},
          {id:'climb',t:'Break through the last body',fight:fight('Deva',78,'One flight of stairs'),ok:X=>{X.pts(7);X.f.forced=true;return 'Your shoulder hits the door first. A spoon drops into a bowl.';},bad:X=>{lose(X,12);X.f.leave=true;return 'The bell hits you square in the chest. You wake on the far bank.';}}
        ]},
        {who:N,x:'“My mother died feeding Leaf soldiers. She opened the door to them. Tell me what you would have had her do.” His hand hangs over a cold bowl.',ch:[
          {id:'truce',t:'“She did enough. Let us open our gates first.” Offer a public exchange at the border.',why:X=>X.f.witness||X.f.unarmed&&(X.f.out||X.rank>=6||X.bond(N)>=45)?'':'Bring a witness, or disarm and bring his teacher, his trust or the authority of a Kage',ok:X=>{X.f.peace=true;X.pts(10);X.relate(N,18,'Agreed to meet you at the border.');return '“Tomorrow,” he says. “I want the mothers to go first.” Below you, six pairs of feet turn back from the road.';}},
          {id:'strike',t:'Fight Nagato here and end his command',hide:X=>X.f.unarmed,fight:{name:'Nagato',tier:'S',lv:72,title:'The last receiver'},ok:X=>{X.f.struck=true;X.pts(6);return 'The pulse stops. A long way below you six bodies slump against the railing.';},bad:X=>{X.wound(24);X.f.leave=true;return 'You go through the paper wall and into the canal. Your reflection has rings around its eyes for a long time.';}},
          {id:'return',t:'Leave the bowl untouched and take his position home',ok:X=>{X.f.intel=true;X.f.leave=true;return 'The spoon begins scraping again before you reach the stairs.';}}
        ]}
      ]},
      {id:'retreat',at:'*',i:'🛶',t:'Withdraw across the border',place:'The ferry',from:0,to:10,stages:[
        {x:X=>X.f.out?'Jiraiya is clear. Leave now and the tower stays out of reach.':'The pilot can take you now. If you leave Jiraiya here he will not make it back.',ch:[
          {id:'leave',t:'Take the ferry now',final:true,ok:X=>{X.f.leave=true;return 'You cast off. The city flattens into a line of light.';}}
        ]}
      ]}
    ],
    resolve(X){
      const f=X.f,stopped=!!(f.peace||f.struck);
      const saved=X.alive(J)&&!!(f.out||stopped&&X.m.breath>0);
      // Without interference the last toad escapes, as it does in the original history.
      const intel=!!(f.intel||saved||!f.lost&&!X.A.prog.pump&&!X.A.prog.tower);
      const text=[];
      if(saved){
        X.spare(J,'The fifth knock was answered.');
        text.push('Jiraiya reaches the far bank. He tries to sign his name for the ferryman and has to hold the brush with both hands. The first thing he writes is yours.');
      }else{
        X.die(J,'Fell in the flooded pump house in Amegakure.',N,'Pain');
        text.push('The ferryman waits until dawn. On his way back he ties a pair of sandals to the rail. Nobody takes them down.');
      }
      if(f.peace){
        X.spare(N,'Agreed to meet the Leaf at the border.');
        if(X.up(K))X.spare(K,'The assault was called off.');
        text.push('Nagato calls off the attack. At the border the first delegation is made up of women carrying photographs.');
      }else if(f.struck){
        X.die(N,'Fell in the bell tower in Amegakure.','player',S.name);
        if(X.up(K))X.relate(K,-60,'You killed Nagato in the bell tower.');
        text.push('Nagato is dead. The Six Paths will never reach Konoha.');
      }else text.push(intel?'The Leaf learns that the six bodies share a field of vision.':'No warning reaches Konoha. The defenders will have to learn how the six fight on their own.');
      if(stopped)prevent(text[1]);
      const flags={played:true,saved,intel,located:!!f.located,peace:!!f.peace,struck:!!f.struck};
      for(const k in flags)WLEDGER.setFlag('rain.'+k,flags[k]);
      return {id:f.peace?'peace':f.struck?'struck':saved?'rescued':intel?'message':'silence',
        title:saved?'A signature in wet ink':'The empty crossing',text};
    }
  });
  ST_EV.unshift({id:'rain',t:'The fifth knock',y:[78,78],p:1,
    pre:()=>CRISIS.plan()?.def.id==='rain',run:()=>CRISIS.start('rain')});
})();
