/* Itama's Ambush (Year -15): grey fog on the Naka shingle, reacting to Year -18. */
(function(){
  'use strict';
  const IT='char_itama_senju',K='char_kawarama_senju',B='char_butsuma_senju',
    H='char_hashirama_senju',T='char_tobirama_senju',TK='char_toka_senju',
    TJ='char_tajima_uchiha',M='char_madara_uchiha',I='char_izuna_uchiha',HK='char_hikaku_uchiha';
  const ALLIED=['clan_senju','clan_uchiha','clan_uzumaki','clan_sarutobi','clan_hyuga','clan_hagoromo'];
  const isUchiha=()=>S.clan==='clan_uchiha';
  const isSenju=()=>S.clan==='clan_senju';
  const bond=(id)=>S.npc&&S.npc[id]?Number(S.npc[id].rel)||0:0;
  function eligible(){
    return S.age>=5&&(ALLIED.includes(S.clan)||S.village==='village_konoha'||
      bond(B)>=15||bond(TJ)>=15||bond(H)>=15||bond(M)>=15||bond(T)>=15);
  }
  function check(){
    if(!eligible()||S.itama?.resolved||!WLEDGER.actorStatus(IT).available)return null;
    if(S.saved?.[IT]!=null){
      return {title:'The empty shingle',prevented:'Itama was kept off the river crossing after last year’s brush. The Uchiha hunters find only wet gravel.',
        apply(X){X.f.rescuerId=H;X.f.rescuerName='Hashirama Senju';X.f.rescuerClan='clan_senju';X.spare(IT,'Itama was kept off the Year -15 river crossing.');record(X,true);}};
    }
    return {run:1};
  }
  function record(X,saved){
    const f=X.f,d=S.itama??={};
    const tajimaDead=!X.alive(TJ),butsumaDead=!X.alive(B);
    const hikakuDead=!X.alive(HK),tokaDead=!X.alive(TK);
    const sparedByUchiha=!!(saved&&(f.sparedByUchiha||isUchiha()));
    const peacePath=!!(saved&&(sparedByUchiha||f.sparedFoe||f.peaceGesture));
    const rescuerId=saved?(f.rescuerId||'player'):null;
    const rescuerName=saved?(f.rescuerName||S.name||null):null;
    const rescuerClan=saved?(f.rescuerClan||S.clan||null):null;
    Object.assign(d,{saved:!!saved,alive:!!saved,tajimaDead,butsumaDead,hikakuDead,tokaDead,
      kawaramaAlive:X.alive(K),sacrifice:!!f.sacrifice,sparedByUchiha,peacePath,
      rescuerId,rescuerName,rescuerClan,release:'senju_typhoon',resolved:true,year:-15});
    for(const k of ['saved','alive','tajimaDead','butsumaDead','sparedByUchiha','peacePath','rescuerId','rescuerName','rescuerClan']){
      WLEDGER.setFlag('itama.'+k,d[k]);
    }
    if(!saved&&f.huntWon&&isUchiha())WLEDGER.setFlag('itama.huntMine',true);
    WLEDGER.setFlag('butsuma.alive',!butsumaDead);WLEDGER.setFlag('tajima.alive',!tajimaDead);
    WLEDGER.setFlag('hikaku.alive',!hikakuDead);WLEDGER.setFlag('toka.alive',!tokaDead);
    try{S.ws=S.ws||{};S.ws.svT=S.ws.svT||{};S.ws.svT[IT]=1;}catch(e){}
    if(saved){
      X.spare(IT,'Pulled off the Naka shingle bank in Year -15.');
      if(peacePath)X.relate(IT,10,'He saw restraint on the shingle and began to believe peace with the Uchiha was possible.');
      else X.relate(IT,8,'You brought Itama off the Naka shingle alive.');
      if(X.alive(H))X.relate(H,10,'You brought Itama back across the Naka.');
      if(X.alive(T))X.relate(T,8,'Itama made it off the shingle bank alive.');
      if(X.alive(K))X.relate(K,8,'Both younger Senju brothers survived the war.');
    }else{
      X.die(IT,'Cornered and slain on the Naka shingle bank','uchiha_hunters','Uchiha river hunters');
    }
  }
  const done=X=>X.f.safe||X.f.fell||X.f.left;
  // What his book (“The Bigger Half”) has taught you
  const told=(...k)=>k.some(x=>S.ledger?.flags?.['story.canon-itama_senju.'+x]);
  function saveBoy(X){
    if(X.f.safe)return 'Itama is already on the north shore.';
    X.f.safe=true;
    X.f.rescuerId='player';X.f.rescuerName=S.name||null;X.f.rescuerClan=S.clan||null;
    if(isUchiha())X.f.sparedByUchiha=true;
    X.add('bank',100);X.add('crossing',100);X.pts(6);
    return isUchiha()
      ?'Itama throws up a spinning gust of Typhoon Release · Turning Wall that turns two stray kunai wide, then slips off the gravel bar into the shallows while you hold the line back.'
      :'Itama’s Typhoon Release · Turning Wall whips a rotating curtain of spray across the stones as you haul him to the north shore, teeth chattering but breathing.';
  }
  function spareBoy(X){
    X.f.sparedByUchiha=true;
    if(X.up(TJ))X.relate(TJ,-10,'You let Itama Senju cross the Naka alive.');
    if(X.up(M))X.relate(M,6,'You refused to kill a child on the gravel bar.');
    if(X.up(H))X.relate(H,10,'An Uchiha let Itama cross the shallows.');
    return saveBoy(X);
  }
  function lost(X){
    if(X.f.fell||X.f.safe)return;
    X.f.fell=true;X.add('bank',-100);
    X.say('Five blades rise together on the shingle bank. By the time the fog lifts, only red foam drifts past the willow roots.','bad');
  }
  function shield(X){
    X.f.sacrifice=true;saveBoy(X);
    X.kill('Held the Naka stepping stones at the cost of your life so Itama Senju could cross');
    return 'Itama reaches the willow roots. You turn back into the gravel bar and take the ring on your own blade.';
  }
  const fight=(name,tier,lv,title,cid)=>({name,tier,lv,title,cid});
  // Dead-leader guards: remember who was alive when the ambush began.
  let PHASES=null;
  function snapStart(X){
    if(X.f.aliveAtStart)return;
    X.f.aliveAtStart={};
    [IT,K,B,H,T,TK,TJ,M,I,HK].forEach(id=>{X.f.aliveAtStart[id]=X.alive(id);});
  }
  const diedHere=(X,id)=>!X.alive(id)&&(!X.f.aliveAtStart||X.f.aliveAtStart[id]!==false);
  function refreshPhases(X){
    if(!PHASES)return;
    PHASES[2].x='Steel rings along the willow line. '+(X.alive(T)?'Tobirama is shouting from the north ford.':'The Senju relief is shouting from the north ford.');
  }
  function reliefLeaders(X){
    const names=[X.alive(H)?'Hashirama':null,X.alive(T)?'Tobirama':null,X.alive(TK)?'Tōka':null].filter(Boolean).slice(0,2);
    if(names.length===2)return names[0]+' and '+names[1]+' are driving the relief line themselves.';
    if(names.length===1)return names[0]+' is driving the relief line.';
    return 'the Senju captains are driving the relief line.';
  }
  function huntersLead(X){
    const names=[X.alive(M)?'Madara':null,X.alive(HK)?'Hikaku':null].filter(Boolean);
    if(names.length===2)return 'Madara and Hikaku’s river hunters';
    if(names.length===1)return names[0]+'’s river hunters';
    return 'the Uchiha river hunters';
  }
  const hpNote=X=>X.f.hp!=null?' ('+X.f.hp+' HP · '+X.f.ch+' chakra left from the last bout.)':'';

  // Carry HP and chakra across connected duels inside Itama's Ambush.
  const playing=()=>S?.crisis?.active?.id==='itama'&&['shingle','ridge'].includes(S.crisis.active.pend?.r)?S.crisis.active.f:null;
  const beginCombat=newCombat,endCombat=finish;
  newCombat=function(){
    const c=beginCombat.apply(this,arguments),f=playing();
    if(f?.hp!=null){
      c.p.hp=c.p.start=Math.max(1,Math.min(f.hp,c.p.hp));
      c.p.ch=Math.min(f.ch,c.p.ch);
    }
    return c;
  };
  finish=function(c){
    const f=playing();
    if(f&&c?.p&&!c.over){f.hp=c.p.hp;f.ch=c.p.ch;}
    return endCombat.apply(this,arguments);
  };
  combatAPI.newCombat=newCombat;combatAPI.finish=finish;

  CRISIS.register({
    id:'itama',year:-15,village:'village_konoha',visiting:eligible,check,len:9,fates:[IT,B,TJ,TK,HK],
    title:'Itama’s Ambush',honor:'Watcher of the Shingle',met:'at the Naka shingle',
    clock:t=>'16:'+String(10+7*t).padStart(2,'0'),
    words:{open:'Watch the river',aid:'Hold the shore',aidLog:'Cold fog crawls thicker across the shingle bar.',log:'Dispatches from the Naka'},
    intro:X=>{
      const kAlive=X.alive(K),bAlive=X.alive(B),tjAlive=X.alive(TJ);
      const lf=S?.ledger?.flags||{};
      const kawSparedByMe=kAlive&&(S.kawarama?.sparedByUchiha||lf['kawarama.sparedByUchiha'])&&(S.kawarama?.rescuerId==='player'||lf['kawarama.rescuerId']==='player');
      const lead=isUchiha()
        ?((tjAlive?'Tajima’s river hunters have cut off a Senju courier on the Naka shingle — Itama, eight years old, back to the water.':'Without Tajima, '+huntersLead(X)+' have cornered a Senju boy on the Naka shingle — Itama, eight years old.')
          +(kawSparedByMe?' Across the fog, ten-year-old Kawarama spots your face and shouts above the current: “'+(S.name||'You')+' — you are the only Uchiha I owe a breath to! Keep the rest of your clan off my brother!”':''))
        :(kAlive?'Three years ago Kawarama made it home from the wet alder. Now ten-year-old Kawarama is shouting from the willows — earth and fire rumbling under his heels as Uchiha hunters trap eight-year-old Itama on the Naka shingle.':'Three years after Kawarama’s death, the river has taken another Senju column. Eight-year-old Itama is cut off on the Naka shingle with five Uchiha closing in.');
      const cmd=(!bAlive?'\n\nWith Butsuma already in the ground, '+reliefLeaders(X):'')+
        (S.age<12?'\n\nYou are too young for the gravel bar, but you can work the River Ford or Camp.':isUchiha()?'\n\nYou can work the river ford, hold Uchiha Ridge against the Senju relief, or tend the river camp.':'\n\nYou can work the willow ford, wade onto the shingle bank, or tend the river camp.');
      return lead+cmd;
    },
    logStart:'Lanterns flare through the low river fog. Five blades appear on the shingle bar.',
    phases:PHASES=[
      {from:0,n:'Low fog',x:'Grey mist over the Naka shingle. Itama’s runners were cut off before the stones.'},
      {from:2,n:'The shingle bank',x:'Five Uchiha silhouettes on the gravel bar. The current is too cold to swim in plates.'},
      {from:4,n:'The encirclement',x:'Steel rings along the willow line. Tobirama is shouting from the north ford.'},
      {from:6,n:'Across the shallows',x:'One stepping-stone line holds above the current. After this moment the bank closes.'},
      {from:7,n:'Nightfall',x:'Lanterns burn along both shores. Red foam drifts past the willow roots.'}
    ],
    meters:{
      bank:{n:'Time before the shingle closes',good:1,v:100,hide:done},
      crossing:{n:'Crossing secured',good:1,v:0,hide:X=>done(X)||isUchiha()}
    },
    actors:[
      {id:IT,n:'Itama',doing:X=>X.f.safe?'Safe on the north shore':X.f.fell?'Fallen on the shingle bank':'Backed to the cold current'},
      {id:K,n:'Kawarama',doing:X=>X.f.kawaramaHelped?'Running the lantern code along the willows':'Shouting directions from the north bank'},
      {id:H,n:'Hashirama',doing:X=>X.f.warned?'Forcing the north crossing':'Pushing through the willow line'},
      {id:T,n:'Tobirama',doing:X=>X.f.flooded?'Driving water across the gravel bar':'Covering the stepping stones'},
      {id:B,n:'Butsuma',doing:X=>X.f.senjuDown?'Down on the north bank':'Marching the Senju reserve'},
      {id:TK,n:'Tōka',doing:X=>X.f.senjuDown?'Down by the willows':'Directing the Senju flank'},
      {id:TJ,n:'Tajima',doing:X=>X.f.foeDown?'Down on the gravel bar':'Commanding from Uchiha Ridge'},
      {id:M,n:'Madara',doing:X=>X.f.sparedByUchiha?'Standing silent above the bank':'Watching the far ford'},
      {id:I,n:'Izuna',doing:X=>X.f.broken?'Driven back into the fog':'Holding the shingle lip'},
      {id:HK,n:'Hikaku',doing:X=>X.f.foeDown?'Down on the gravel bar':'Closing the river ring'}
    ],
    begin(X){
      snapStart(X);refreshPhases(X);
      try{S.ws=S.ws||{};S.ws.svT=S.ws.svT||{};S.ws.svT[IT]=1;}catch(e){}
      if(X.alive(K))X.add('crossing',15);
      if(X.skill('sense'))X.add('crossing',10);
    },
    tick(t,X){
      refreshPhases(X);
      if(done(X))return;
      X.add('bank',t===6?-100:-14);
      if(t===2&&!X.f.broken)X.say('Gravel crunches on the bar. Two Uchiha hunters block the upstream stones.');
      if(t===4&&!X.f.broken)X.say('The circle shrinks to ten paces. One moment before the shallows are sealed.','bad');
      if(t===6){
        if((X.f.broken||X.f.sparedByUchiha||X.m.crossing>=100)&&!X.f.huntWon)X.say(saveBoy(X),'good');
        else lost(X);
      }
    },
    over:X=>X.f.left||X.f.sacrifice||X.f.foeKilled||X.f.senjuKilled||X.f.huntWon||X.f.sparedByUchiha,
    routes:[
      {id:'ford',at:'camp',t:'Work the River Ford',place:'River Ford',i:'🏮',from:0,to:7,
        why:X=>done(X)?'The river bank is settled.':'',
        stages:[
          {x:'Fog sits waist-high over the willow roots. A rope ferry line and a driftwood raft lie half-submerged in the reeds.',ch:[
            {id:'kawCode',t:'Send Kawarama with the lantern code to Tobirama',who:K,hide:isUchiha,ok:X=>{X.f.kawaramaHelped=true;X.add('crossing',50);X.pts(4);return 'Kawarama flashes the shuttered lantern to Tobirama and cracks a sharp Volcano Release · Fissure Vent under the near bank, throwing hot gravel that scatters the Uchiha vanguard.';}},
            {id:'towpath',t:'Run the north towpath to reach Hashirama',who:H,hide:isUchiha,ok:X=>{X.f.warned=true;X.add('crossing',35);X.pts(3);return 'Hashirama hears the bank name and sprints straight into the shallows.';}},
            {id:'raft',t:'Cut the driftwood raft loose upstream',hide:isUchiha,ok:X=>{X.f.raft=true;X.add('crossing',35);X.pts(2);return 'The heavy logs swing into the eddy and ground against the downstream stones — a bridge where there was none.';}},
            {id:'douse',t:'Kick cold ash over the Senju signal fire',hide:()=>!isUchiha(),ok:X=>{X.add('bank',-25);X.pts(3);return 'The north bank goes dark. Senju relief slows in the fog.';}},
            {id:'wireTowpath',t:'Stake wire along the north towpath to slow Senju relief',hide:()=>!isUchiha(),ok:X=>{X.add('bank',-20);X.pts(2);return 'Low steel wire disappears into the wet reeds. Any Senju runner coming down the path will lose precious seconds.';}}
          ]},
          {x:'Cold current boils over the stepping stones. You can hear Itama’s sandals slipping on wet gravel.',ch:[
            {id:'rope',t:'Heave the weighted guide-rope across the shallows',hide:isUchiha,stat:'strength',dc:35,ok:X=>{X.add('crossing',45);X.pts(3);return 'The iron hook bites between two stones. Now a runner can cross without losing footing.';},bad:X=>{X.wound(6);return 'The current whips the line back into your ribs.';}},
            {id:'flood',t:'Signal Tobirama to sweep the gravel bar with water',who:T,hide:isUchiha,ok:X=>{X.f.flooded=true;X.add('crossing',50);X.pts(4);return 'A sudden wall of grey river water rolls across the shingle, knocking two hunters off their feet.';}},
            {id:'fish',t:'Hold up your half of the wooden fish',hide:()=>isUchiha()||!told('fishtail','fishhead'),ok:X=>{X.f.warned=true;X.add('crossing',60);X.pts(3);return 'It’s foggy. He’d thought of that. Out there on the stones somebody’s lifted his arm, he’s got something small in his hand, it’s got a jagged edge. Nobody else has got that crack. He’s turned round to you. Now he knows which way.';}},
            {id:'cutRope',t:'Sever the Senju ferry guide-rope before relief can cross',hide:()=>!isUchiha(),ok:X=>{X.add('bank',-30);X.pts(3);return 'The hemp line snaps into the current. The north bank loses its foothold across the stones.';}},
            {id:'letRaft',t:'Defy the order: let the driftwood raft reach the boy’s bank unopposed',hide:()=>!isUchiha(),final:true,ok:spareBoy}
          ]},
          {who:IT,x:'Itama stands knee-deep in freezing water, trembling, staring at the five blades behind him.',ch:[
            {id:'haul',t:'Pull Itama across the stepping stones',hide:isUchiha,why:X=>(X.m.crossing>=80||X.f.broken||(X.f.raft&&X.f.flooded))?'':'Secure the crossing (80%) or break the shingle ring first',final:true,ok:saveBoy},
            {id:'haulPeace',t:'Pull Itama across and lower your steel toward the Uchiha scouts',hide:isUchiha,why:X=>(X.m.crossing>=80||X.f.broken||(X.f.raft&&X.f.flooded))?'':'Secure the crossing (80%) or break the shingle ring first',final:true,ok:X=>{X.f.peaceGesture=true;return saveBoy(X)+' You hold your blade low instead of striking a downed Uchiha scout; Itama watches in silence.';}},
            {id:'wadehalf',t:'Wade out. “I’m here for the other half.”',hide:()=>isUchiha()||!told('biggerhalf','onecuts','cutinthree','halfasbad','toomuchforone','twoleftover'),final:true,ok:X=>{X.f.peaceGesture=true;const r=saveBoy(X);return 'He’s holding out half a rice ball to five men with swords. You’ve gone and stood next to him. You’ve got nothing in your hands. “That’s too much for one,” you say to the five of them. One of them’s lowered his sword. It’s only for a moment. A moment’s enough. '+r;}},
            {id:'takehalf',t:'He’s holding out half a rice ball to you. Take it, and eat it',hide:()=>!isUchiha()||!told('biggerhalf','onecuts','cutinthree','barkboat','likewater','twoheads'),final:true,ok:X=>{const r=spareBoy(X);return 'It’s got too much salt in it. You’ve chewed, and the other four have watched you chewing. One can’t hit somebody with one’s mouth full. That’s the rule. You’ve taken one step to the side, and there was a gap there, exactly as wide as a boy. '+r;}},
            {id:'sealShingle',t:'Signal the river hunters to close the shingle bank',hide:()=>!isUchiha(),final:true,ok:X=>{X.f.huntWon=true;lost(X);return 'A single whistle cuts across the fog. Five Uchiha blades close on the gravel bar before the Senju can cross.';}},
            {id:'letCross',t:'Defy the order: look away while the boy scrambles across the stones',hide:()=>!isUchiha(),final:true,ok:spareBoy}
          ]}
        ]},
      {id:'shingle',at:'river',t:'Wade onto the Shingle Bank',place:'The Shingle Bank',i:'⚔️',from:0,to:7,family:()=>!isUchiha(),
        why:X=>S.age<12?'Age 12 required for the gravel bar. Use the River Ford or Camp.':done(X)?'The shingle bank is quiet.':'',
        stages:[
          {x:X=>'Uchiha river hunters hold the gravel lip with kunai and chain.'+hpNote(X),ch:[
            {id:'hunters',t:'Break the Uchiha river hunters',fight:fight('Uchiha river hunter','B',32,'Gravel and steel'),ok:X=>{X.f.onBar=true;X.add('crossing',35);X.pts(3);return 'One drops into the shallows; the other gives ground up the shingle.';},bad:X=>{X.wound(10);return 'Wet stones betray your footing. A chain opens your cheek.';}},
            {id:'swiftCross',t:'Cross the spray with Body Flicker',why:X=>X.skill('swift')||X.f.flooded?'':'Learn Body Flicker or wait for '+(X.alive(T)?'Tobirama’s surge':'the river surge'),ok:X=>{X.f.onBar=true;X.add('crossing',35);X.pts(3);return 'You skim the stone tops and land between Itama and the inner ring.';}}
          ]},
          {x:X=>(X.up(I)?'Izuna Uchiha steps onto the wet gravel, firelight reflecting off his blade.':'An Uchiha blade captain steps onto the wet gravel, firelight reflecting off his blade.')+hpNote(X),ch:[
            {id:'izuna',t:'Duel Izuna Uchiha at the shingle lip',who:I,fight:fight('Izuna Uchiha','A',56,'Sparks on the current',I),ok:X=>{X.f.broken=true;X.add('crossing',55);X.pts(5);return 'Steam hisses off the river as you knock his blade wide. The path to the stepping stones opens.';},bad:X=>{X.wound(14);return 'A burst of flame scorches your sleeve and forces you back into the shallows.';}},
            {id:'captain',t:'Break the Uchiha blade captain',hide:X=>X.up(I),fight:fight('Uchiha blade captain','A',50,'Red gravel'),ok:X=>{X.f.broken=true;X.add('crossing',55);X.pts(5);return 'The captain goes down in the spray. The ring fractures.';},bad:X=>{X.wound(14);return 'He holds the gravel lip against your charge.';}},
            {id:'shield',t:'Hold the stepping stones at the cost of your life',final:true,ok:shield}
          ]},
          {when:X=>X.up(TJ),who:TJ,x:X=>'Tajima Uchiha comes down the bank through the fog, eyes red over the grey water.'+hpNote(X),ch:[
            {id:'fightTJ',t:'Face Tajima Uchiha on the shingle',fight:fight('Tajima Uchiha','S',78,'Red eyes in the fog',TJ),ok:X=>{X.f.foeDown='tajima';X.f.broken=true;X.pts(8);return 'Tajima’s heel slips on wet stone. Your blade stops an inch from his throat.';},bad:X=>{X.wound(18);return 'He drives you into the current. You barely keep your footing.';}},
            {id:'pullOutTJ',t:'Grab Itama and cross while the ring is open',why:X=>X.f.broken?'':'Break the shingle ring first',final:true,ok:saveBoy}
          ]},
          {when:X=>!X.up(TJ)&&X.up(HK),who:HK,x:X=>'With Tajima gone, Hikaku Uchiha commands the gravel bar himself. “Finish the boy,” he orders.'+hpNote(X),ch:[
            {id:'fightHK',t:'Face Hikaku Uchiha on the shingle',fight:fight('Hikaku Uchiha','A',66,'The acting commander',HK),ok:X=>{X.f.foeDown='hikaku';X.f.broken=true;X.pts(7);return 'Hikaku drops to one knee on the gravel, breathing hard, weapon gone.';},bad:X=>{X.wound(15);return 'Hikaku’s counter cuts deep into your guard.';}},
            {id:'pullOutHK',t:'Grab Itama and cross while the ring is open',why:X=>X.f.broken?'':'Break the shingle ring first',final:true,ok:saveBoy}
          ]},
          {when:X=>!!X.f.foeDown,x:X=>X.f.foeDown==='tajima'?'Tajima Uchiha kneels in the wet gravel. The fog around the river hunters has gone dead still.':'Hikaku Uchiha kneels on the shingle, his sword broken in the shallows.',ch:[
            {id:'killFoe',t:X=>X.f.foeDown==='tajima'?'Kill Tajima Uchiha':'Kill Hikaku Uchiha',final:true,ok:X=>{
              const id=X.f.foeDown==='tajima'?TJ:HK,nm=X.f.foeDown==='tajima'?'Tajima Uchiha':'Hikaku Uchiha';
              X.f.foeKilled=true;X.die(id,'Slain on the Naka shingle bank during Itama’s ambush','player',S.name);X.pts(6);saveBoy(X);
              return nm+' falls across the wet gravel. The Uchiha hunters break into the fog, and Itama crosses alive.';}},
            {id:'spareFoe',t:'Let him live and carry Itama across',final:true,ok:X=>{X.f.sparedFoe=true;saveBoy(X);return 'You leave him kneeling in the current and haul Itama into the willows. Watching you withhold the killing stroke, Itama remembers that mercy can cross the Naka.';}}
          ]}
        ]},
      {id:'ridge',at:'river',t:'Hold Uchiha Ridge',place:'Uchiha Ridge',i:'🪭',from:0,to:7,family:()=>isUchiha(),
        why:X=>S.age<12?'Age 12 required for Uchiha Ridge. Use the River Ford.':isSenju()?'That is the Uchiha high bank.':done(X)?'The hunt is over.':'',
        stages:[
          {x:X=>'Senju river guards are trying to wade across the northern shallows.'+hpNote(X),ch:[
            {id:'guard',t:'Pin the Senju river screen',fight:fight('Senju river guard','B',32,'Cold water'),ok:X=>{X.add('bank',-30);X.pts(3);return 'You drive them back behind the willow roots.';},bad:X=>{X.wound(10);return 'They push a rope line across despite your blades.';}}
          ]},
          {who:X=>X.up(T)?T:null,x:X=>(X.up(T)?'Tobirama Senju breaks through the fog, water rising around his sleeves.':'A Senju river captain breaks through the fog, water rising around his sleeves.')+hpNote(X),ch:[
            {id:'tobi',t:'Clash with Tobirama at the ford',hide:X=>!X.up(T),fight:fight('Tobirama Senju','A',58,'Water wall on the ford',T),ok:X=>{X.add('bank',-35);X.pts(5);return 'You shatter his water wall and hold the north ford shut.';},bad:X=>{X.wound(14);X.add('crossing',35);return 'His current sweeps you up the bank and opens the stepping stones.';}},
            {id:'riverCaptain',t:'Clash with the Senju river captain at the ford',hide:X=>X.up(T),fight:fight('Senju river captain','A',52,'Water on the ford'),ok:X=>{X.add('bank',-35);X.pts(5);return 'You shatter his water wall and hold the north ford shut.';},bad:X=>{X.wound(14);X.add('crossing',35);return 'His current sweeps you up the bank and opens the stepping stones.';}},
            {id:'spareRiver',t:'Hold your blade and let Itama cross',final:true,ok:spareBoy}
          ]},
          {when:X=>X.up(B),who:B,x:X=>'Butsuma Senju wades into the shallows in full plates, determined not to lose another son.'+hpNote(X),ch:[
            {id:'fightB',t:'Face Butsuma Senju in the ford',fight:fight('Butsuma Senju','S',78,'Iron in the current',B),ok:X=>{X.f.senjuDown='butsuma';X.pts(8);return 'Butsuma crashes to one knee in the rushing water, his blade torn loose.';},bad:X=>{X.wound(18);X.add('crossing',40);return 'He drives you off the ridge and clears the stones.';}}
          ]},
          {when:X=>!X.up(B)&&X.up(TK),who:TK,x:X=>'With Butsuma gone, Tōka Senju holds the willow line with cold genjutsu and iron resolve.'+hpNote(X),ch:[
            {id:'fightTK',t:'Face Tōka Senju at the willows',fight:fight('Tōka Senju','A',66,'Mist and iron',TK),ok:X=>{X.f.senjuDown='toka';X.pts(7);return 'Her illusion shatters in the river spray. Tōka drops against the willow trunk.';},bad:X=>{X.wound(15);X.add('crossing',35);return 'Her genjutsu turns your blade aside while the Senju surge forward.';}}
          ]},
          {when:X=>!!X.f.senjuDown,x:X=>X.f.senjuDown==='butsuma'?'Butsuma Senju kneels half-submerged in the ford, breathing iron and cold water.':'Tōka Senju slumps against the willow roots, out of chakra.',ch:[
            {id:'killSenju',t:X=>X.f.senjuDown==='butsuma'?'Kill Butsuma Senju':'Kill Tōka Senju',final:true,ok:X=>{
              const id=X.f.senjuDown==='butsuma'?B:TK,nm=X.f.senjuDown==='butsuma'?'Butsuma Senju':'Tōka Senju';
              X.f.senjuKilled=true;X.f.huntWon=true;X.die(id,'Slain at the Naka ford during Itama’s ambush','player',S.name);X.pts(6);if(!X.f.safe)lost(X);
              return nm+' goes under the grey water. The Senju horn blows frantic retreat.';}},
            {id:'spareSenju',t:'Leave the ford and end the hunt',final:true,ok:X=>{X.f.huntWon=true;if(!X.f.safe)lost(X);return 'You pull your steel back. On the shingle bar, the fog closes in.';}}
          ]}
        ]},
      {id:'camp',at:'camp',t:'Work the River Camp',place:'River Camp',i:'🩹',from:0,to:8,
        why:X=>done(X)?'Nightfall has settled over the camp.':'',
        stages:[
          {x:()=>isUchiha()?'Uchiha scouts are drying bowstrings and binding cuts behind the south bank. Runners come in grey-faced from the shingle.':'Wet stretchers line the dry bank. Horses stamp at the tether rail while runners come in grey-faced from the ford.',ch:[
            {id:'recover',t:'Tend wounds and gather chakra before going back',ok:X=>{
              S.health=clamp(S.health+12,1,100);
              if(X.f.hp!=null)X.f.hp+=28;
              if(X.f.ch!=null)X.f.ch+=24;
              if(!isUchiha())X.add('crossing',20);X.pts(2);
              return X.skill('medic')?'Warm medical chakra knits torn muscle and steadies your hands.':'Dry cloth, hot tea, and a steadier grip on your blade.';}},
            {id:'lanterns',t:'Line the north stones with shuttered lanterns',hide:isUchiha,ok:X=>{X.add('crossing',25);X.pts(2);return 'A low chain of pale lights marks the safe stones through the fog.';}},
            {id:'snuffLanterns',t:'Snuff the north-bank lanterns from across the fog',hide:()=>!isUchiha(),ok:X=>{X.add('bank',-20);X.pts(2);return 'Three well-placed stones shatter the Senju lanterns along the shallows.';}}
          ]}
        ]},
      {id:'retreat',at:'*',t:'Withdraw from the river',place:'High bank',i:'🌫️',from:0,to:8,
        why:X=>done(X)?'The ambush is over.':'',
        stages:[{x:X=>isUchiha()?'If you pull back now, the river hunters will finish it on the shingle without you.':(X.m.crossing>=90||X.f.broken)?'The stepping stones are clear. You can withdraw and bring Itama with you.':'If you pull back now, the hunters will finish it on the shingle.',ch:[
          {id:'leave',t:'Pull back from the Naka',final:true,ok:X=>{
            X.f.left=true;
            if(X.m.crossing>=90||X.f.broken)return saveBoy(X);
            lost(X);return 'You retreat into the trees. Behind you, five silhouettes close on the shingle.';}}
        ]}]}
    ],
    resolve(X){
      const saved=!!X.f.safe;
      record(X,saved);
      const lines=[];
      if(saved){
        lines.push('Itama Senju makes it off the Naka shingle alive. Wrapped in a dry cloak by the camp fire, '+(X.alive(H)?'he does not let go of Hashirama’s sleeve until dawn.':'he does not let go of the dry cloak until dawn.'));
        if(S.itama?.peacePath)lines.push('Having seen restraint on the shingle, Itama begins to believe a lasting peace with the Uchiha is possible.');
        if(X.alive(K))lines.push('Both Kawarama and Itama survive the worst years of the Warring States — a Senju household history never had.');
      }else{
        lines.push('Itama Senju falls on the Naka shingle bank at eight years old.'+(X.alive(T)?' Tobirama stares across the grey water until the lanterns burn out.':' The north bank keeps its lanterns burning until dawn.'));
      }
      if(diedHere(X,TJ))lines.push('Tajima Uchiha falls at the river. The Uchiha bury their patriarch before the fog clears.');
      if(diedHere(X,B))lines.push('Butsuma Senju falls in the ford. '+(X.alive(H)?'Hashirama inherits a grieving clan before he is grown.':X.alive(T)?'Tobirama inherits a grieving clan before he is grown.':'The Senju elders inherit a grieving clan.'));
      if(diedHere(X,HK))lines.push('Hikaku Uchiha does not return from the gravel bar.');
      if(diedHere(X,TK))lines.push('Tōka Senju falls beneath the willows.');
      return {id:saved?'saved':'canon',title:saved?'Across the shallows':'Itama’s Ambush',text:lines};
    }
  });
})();
