/* Kawarama's Fall (Year -18): wet alder, pine smoke, and the first empty bowl. */
(function(){
  'use strict';
  const K='char_kawarama_senju',IT='char_itama_senju',B='char_butsuma_senju',
    H='char_hashirama_senju',T='char_tobirama_senju',TJ='char_tajima_uchiha',
    M='char_madara_uchiha',I='char_izuna_uchiha',HK='char_hikaku_uchiha';
  const ALLIED=['clan_senju','clan_uchiha','clan_uzumaki','clan_sarutobi','clan_hyuga','clan_hagoromo'];
  const isUchiha=()=>S.clan==='clan_uchiha';
  const isSenju=()=>S.clan==='clan_senju';
  const bond=(id)=>S.npc&&S.npc[id]?Number(S.npc[id].rel)||0:0;
  function eligible(){
    return S.age>=5&&(ALLIED.includes(S.clan)||S.village==='village_konoha'||
      bond(B)>=15||bond(TJ)>=15||bond(H)>=15||bond(M)>=15);
  }
  function check(){
    if(!eligible()||S.kawarama?.resolved||!WLEDGER.actorStatus(K).available)return null;
    if(S.saved?.[K]!=null){
      return {title:'The spare bowl',prevented:'After last year’s close call Butsuma kept Kawarama off the dawn detail. The wet clearing stays empty until noon.',
        apply(X){X.f.rescuerId=B;X.f.rescuerName='Butsuma Senju';X.f.rescuerClan='clan_senju';X.spare(K,'Kawarama was kept off the Year -18 dawn detail.');record(X,true);}};
    }
    return {run:1};
  }
  function record(X,saved){
    const f=X.f,d=S.kawarama??={};
    const tajimaDead=!X.alive(TJ),butsumaDead=!X.alive(B);
    const sparedByUchiha=!!(saved&&(f.sparedByUchiha||isUchiha()));
    const rescuerId=saved?(f.rescuerId||'player'):null;
    const rescuerName=saved?(f.rescuerName||S.name||null):null;
    const rescuerClan=saved?(f.rescuerClan||S.clan||null):null;
    Object.assign(d,{saved:!!saved,alive:!!saved,tajimaDead,butsumaDead,sacrifice:!!f.sacrifice,
      sparedByUchiha,rescuerId,rescuerName,rescuerClan,release:'senju_volcano',resolved:true,year:-18});
    for(const k of ['saved','alive','tajimaDead','butsumaDead','sacrifice','sparedByUchiha','rescuerId','rescuerName','rescuerClan']){
      WLEDGER.setFlag('kawarama.'+k,d[k]);
    }
    if(!saved&&f.raidWon&&isUchiha())WLEDGER.setFlag('kawarama.ringMine',true);
    WLEDGER.setFlag('butsuma.alive',!butsumaDead);WLEDGER.setFlag('tajima.alive',!tajimaDead);
    try{S.ws=S.ws||{};S.ws.svT=S.ws.svT||{};S.ws.svT[K]=1;}catch(e){}
    if(saved){
      X.spare(K,'Pulled out of the wet clearing in Year -18.');
      if(sparedByUchiha){
        X.relate(K,8,'You are the only Uchiha Kawarama owes a breath to, even while he distrusts your clan.');
      }else{
        X.relate(K,8,'You pulled Kawarama out of the wet clearing.');
      }
      if(X.alive(H))X.relate(H,10,'You kept Kawarama alive in the wet clearing.');
      if(X.alive(T))X.relate(T,6,'Kawarama came home from the dawn patrol.');
    }else{
      X.die(K,'Surrounded and cut down in the wet clearing','uchiha_raiders','Uchiha raiders');
    }
  }
  const done=X=>X.f.safe||X.f.fell||X.f.left;
  // What his book (“Ready or Not”) has taught you about how he hides
  const told=(...k)=>k.some(x=>S.ledger?.flags?.['story.canon-kawarama_senju.'+x]);
  function saveBoy(X){
    if(X.f.safe)return 'Kawarama is already clear of the alder.';
    X.f.safe=true;
    X.f.rescuerId='player';X.f.rescuerName=S.name||null;X.f.rescuerClan=S.clan||null;
    if(isUchiha())X.f.sparedByUchiha=true;
    X.add('ring',100);X.add('warn',100);X.pts(6);
    return isUchiha()
      ?'A sudden hiss of Volcano Release cracks the wet mud beneath a raider’s heel as Kawarama scrambles into the drainage culvert. He looks back once — memorizing your face before vanishing into the reeds.'
      :'A raw spark of Volcano Release splits the wet mud behind your boots as you drag Kawarama into the dry culvert by his collar. He spits mud and keeps running.';
  }
  function spareBoy(X){
    X.f.sparedByUchiha=true;
    if(X.up(TJ))X.relate(TJ,-10,'You let a Senju boy slip through the alder ring.');
    if(X.up(M))X.relate(M,6,'You left a child alive in the wet grass.');
    if(X.up(H))X.relate(H,10,'An Uchiha opened the ring for Kawarama.');
    return saveBoy(X);
  }
  function lost(X){
    if(X.f.fell||X.f.safe)return;
    X.f.fell=true;X.add('ring',-100);
    X.say('The shouting in the wet alder stops all at once. A single straw sandal washes down the creek.','bad');
  }
  function shield(X){
    X.f.sacrifice=true;saveBoy(X);
    X.kill('Held the wet alder crossing at the cost of your life so Kawarama Senju could live');
    return 'Kawarama drops into the culvert. You plant both feet in the mud until the steel closes over you.';
  }
  const fight=(name,tier,lv,title,cid)=>({name,tier,lv,title,cid});
  let PHASES=null;
  function refreshPhases(X){if(PHASES)PHASES[2].x=headsLine(X,'on the ridge')+' The ring is three blades deep.';}
  // Dead-leader guards: snapshot who was alive when the ambush began, and name a living Uchiha commander.
  function snapStart(X){
    if(X.f.aliveAtStart)return;
    X.f.aliveAtStart={};
    [K,IT,B,H,T,TJ,M,I,HK].forEach(id=>{X.f.aliveAtStart[id]=X.alive(id);});
  }
  const diedHere=(X,id)=>!X.alive(id)&&(!X.f.aliveAtStart||X.f.aliveAtStart[id]!==false);
  function uchihaLead(X){
    if(X.alive(TJ))return 'Tajima';
    if(X.alive(M))return 'Madara';
    if(X.alive(I))return 'Izuna';
    if(X.alive(HK))return 'Hikaku';
    return '';
  }
  const uchihaPoss=X=>{const n=uchihaLead(X);return n?n+'’s':'the Uchiha';};
  const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  function headsLine(X,tail){
    const tj=X.alive(TJ),b=X.alive(B);
    if(tj&&b)return 'Both clan heads are '+tail;
    if(tj)return 'Tajima is '+tail+' for the Uchiha, and the Senju captains are moving with him.';
    if(b)return 'Butsuma is '+tail+' for the Senju, and the Uchiha captains are moving with him.';
    return 'Captains from both clans are '+tail+'.';
  }
  const hpNote=X=>X.f.hp!=null?' ('+X.f.hp+' HP · '+X.f.ch+' chakra left from the last bout.)':'';

  // Carry HP and chakra across connected duels inside Kawarama's Fall (saved in A.f for reload persistence).
  const playing=()=>S?.crisis?.active?.id==='kawarama'&&['clearing','ambush'].includes(S.crisis.active.pend?.r)?S.crisis.active.f:null;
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
    id:'kawarama',year:-18,village:'village_konoha',visiting:eligible,check,len:9,fates:[K,B,TJ],
    title:'Kawarama’s Fall',honor:'Keeper of the Wet Alder',met:'in the wet alder',
    clock:t=>'05:'+String(15+6*t).padStart(2,'0'),
    words:{open:'Watch the ridge',aid:'Hold your ground',aidLog:'Wet pine smoke drifts lower across the clearing.',log:'Word from the ridge'},
    intro:X=>(isUchiha()
      ?(X.alive(TJ)?'Tajima’s raiding party moved before first light.':'The Uchiha raiding party moved before first light, under '+(uchihaLead(X)?uchihaLead(X)+'’s command':'its captains')+'.')+' A Senju scouting detail walked straight into the wet alder — three men and a boy of seven.'
      :'Kawarama’s bowl is still half full by the cook-fire. The dawn patrol walked into an Uchiha trap half a ridge above the creek.')+
      '\n\nSteel flashes between the trunks. '+headsLine(X,'already moving on the ridge')+
      (S.age<12?'\n\nYou are too young for the killing ground, but you can work Signal Ridge or the Field Tent.':isUchiha()?'\n\nYou can work Signal Ridge, hold '+uchihaPoss(X)+' ambush line against the Senju relief, or tend the field tent.':'\n\nYou can signal from the ridge, break into the wet clearing, or tend the field tent.'),
    logStart:'A pine-smoke column goes up from the wet alder. Someone screams once and stops.',
    phases:PHASES=[
      {from:0,n:'Dawn patrol',x:'Cold mist over the wet alder. Kawarama’s detail is cut off ahead of the main Senju column.'},
      {from:2,n:'The treeline trap',x:'Uchiha steel closes round the clearing. Wet smoke chokes the creek bed.'},
      {from:4,n:'The broken line',x:'Both clan heads are on the ridge. The ring is three blades deep.'},
      {from:6,n:'The haul back',x:'One drainage culvert stays open to the north. After this moment the ring shuts.'},
      {from:7,n:'Dusk count',x:'Recall horns carry across the valley. Both camps are counting bowls.'}
    ],
    meters:{
      ring:{n:'Time before the clearing shuts',good:1,v:100,hide:done},
      warn:{n:'Escape corridor',good:1,v:0,hide:X=>done(X)||(isUchiha()&&!X.f.sparedHint)}
    },
    actors:[
      {id:K,n:'Kawarama',doing:X=>X.f.safe?'Pulled clear through the culvert':X.f.fell?'Fallen in the wet alder':'Pinned behind a fallen trunk'},
      {id:B,n:'Butsuma',doing:X=>X.f.butsumaDown?'Cut down on the ridge':'Forcing the north treeline'},
      {id:H,n:'Hashirama',doing:X=>X.f.warned?'Driving towards the culvert':'Breaking through the brush'},
      {id:T,n:'Tobirama',doing:X=>X.f.safe?'Guarding the field tent':'Holding the creek flank'},
      {id:TJ,n:'Tajima',doing:X=>X.f.tajimaDown?'Stopped in the clearing':'Closing the ambush ring'},
      {id:M,n:'Madara',doing:X=>X.f.sparedByUchiha?'Watching the culvert in silence':'Screening the east ridge'}
    ],
    begin(X){
      snapStart(X);refreshPhases(X);
      try{S.ws=S.ws||{};S.ws.svT=S.ws.svT||{};S.ws.svT[K]=1;}catch(e){}
      if(X.skill('sense'))X.add('warn',15);
    },
    tick(t,X){
      refreshPhases(X);
      if(done(X))return;
      X.add('ring',t===6?-100:-14);
      if(t===2&&!X.f.broken)X.say('Uchiha kunai pin the alder trunks. Two Senju scouts go down.');
      if(t===4&&!X.f.broken)X.say('The ring tightens around the fallen trunk. One moment before the culvert is cut off.','bad');
      if(t===6){
        if((X.f.broken||X.f.sparedByUchiha||X.m.warn>=100)&&!X.f.raidWon)X.say(saveBoy(X),'good');
        else lost(X);
      }
    },
    over:X=>X.f.left||X.f.sacrifice||X.f.tajimaKilled||X.f.butsumaKilled||X.f.raidWon||X.f.sparedByUchiha,
    routes:[
      {id:'ridge',at:'camp',t:'Work Signal Ridge',place:'Signal Ridge',i:'🔥',from:0,to:7,
        why:X=>done(X)?'The clearing is already settled.':'',
        stages:[
          {x:'Wet pine needles hiss on the ridge brazier. Below the fog you can hear steel ringing in the clearing.',ch:[
            {id:'smoke',t:'Throw wet pine on the brazier for danger smoke',hide:isUchiha,ok:X=>{X.add('warn',45);X.pts(2);return 'Thick grey smoke climbs above the trees. Two Senju outriders turn back towards the creek.';}},
            {id:'runner',t:'Run the low creek trail to alert Hashirama',hide:isUchiha,who:H,ok:X=>{X.f.warned=true;X.add('warn',40);X.pts(3);return 'Hashirama grabs your shoulder, hears two words, and vaults the wet stones towards the alder.';}},
            {id:'count',t:X=>'Stay flat in the fern and count '+uchihaPoss(X)+' flankers',hide:isUchiha,ok:X=>{X.f.scouted=true;X.add('warn',30);X.pts(2);return 'Four men on the south bank, none on the drainage culvert. A child could crawl it.';}},
            {id:'decoy',t:'Send up a false all-clear to stall the Senju column',hide:()=>!isUchiha(),ok:X=>{X.f.deceived=true;X.add('ring',-25);X.pts(3);return 'The Senju reserve halts on the far bend. '+cap(uchihaPoss(X))+' line gets another minute.';}},
            {id:'spotSenju',t:'Count the Senju relief column from the fern',hide:()=>!isUchiha(),ok:X=>{X.f.scouted=true;X.add('ring',-20);X.pts(2);return 'Two outriders and '+(X.alive(B)?'Butsuma’s banner':'the Senju banner')+' behind the bend. You hand the count straight to '+uchihaPoss(X)+' runner.';}},
            {id:'tipoff',t:X=>'Defy '+(uchihaLead(X)||'the order')+': burn green pine to warn the Senju boy',hide:()=>!isUchiha(),ok:X=>{X.f.sparedHint=true;X.add('warn',55);X.pts(2);return 'A grey plume breaks the Uchiha pattern. Down in the trees someone shouts for the culvert.';}}
          ]},
          {x:'A narrow drainage culvert runs under the roots from the clearing to the camp path. Smoke hangs knee-deep over the ditch.',ch:[
            {id:'guide',t:'Lead the stretcher team into the dry culvert',hide:isUchiha,ok:X=>{X.add('warn',45);X.pts(3);return 'Two men crawl in with a rope and a short blade. The northern exit stays clear.';}},
            {id:'drain',t:'Clear the root out of the drain. You know that drain',hide:()=>isUchiha()||!told('thedrain','threeknocks'),ok:X=>{X.f.scouted=true;X.f.warned=true;X.add('warn',60);X.pts(3);return 'He drew it for you once, in the salt. There’s the road. There’s the ditch. You go in here, and you’ve got to breathe out. You’ve got the root out with your bare hands. There’s a cross here. You’re standing on it.';}},
            {id:'horn',t:'Blow a captured Uchiha recall horn from the brush',hide:isUchiha,stat:'intel',dc:34,ok:X=>{X.f.broken=true;X.add('warn',60);X.pts(4);return 'Two blasts cut through the mist. The outer flank hesitates — long enough to crack the ring.';},bad:X=>{X.wound(6);return 'The reed cracks flat. A kunai splits the bark beside your ear.';}},
            {id:'bridge',t:'Cut the Senju runner’s rope bridge over the gully',hide:()=>!isUchiha(),ok:X=>{X.f.cutBridge=true;X.add('ring',-30);X.pts(3);return 'The planks drop into the gorge. Any Senju relief will have to wade.';}},
            {id:'sealCulvert',t:'Roll wet logs across the drainage culvert to seal the trap',hide:()=>!isUchiha(),ok:X=>{X.add('ring',-30);X.pts(3);return 'Heavy alder logs drop over the ditch mouth. Nothing crawls north from the clearing.';}}
          ]},
          {who:K,x:'Kawarama is pressed under a soaked alder root, blood on his cheek, gripping a notched kunai with both hands.',ch:[
            {id:'knock',t:'Knock on the drain. Three times. Then wait',hide:()=>isUchiha()||!told('threeknocks','youvewon','nicewithtwo'),final:true,ok:X=>{const r=saveBoy(X);return 'He isn’t behind the trunk. He’s underneath it, he’s got his eyes shut, he doesn’t know any more which side’s which. Tock, tock, tock. That comes from the right side. He’s crawling. '+r;}},
            {id:'pull',t:'Haul Kawarama through the culvert to safety',hide:isUchiha,why:X=>(X.m.warn>=80||X.f.broken||X.f.sparedHint)?'':'Build the escape corridor to 80% or crack the ring first',final:true,ok:saveBoy},
            {id:'callH',t:'Signal Hashirama to cover the culvert mouth',who:H,hide:isUchiha,why:X=>X.f.warned||X.m.warn>=50?'':'Alert Hashirama or raise the warning first',final:true,ok:saveBoy},
            {id:'closeRing',t:X=>'Signal '+uchihaPoss(X)+' line to close the wet alder',hide:()=>!isUchiha(),final:true,ok:X=>{X.f.raidWon=true;lost(X);return 'Two sharp blasts on the Uchiha horn. The alder ring closes before the Senju column can reach the creek.';}},
            {id:'countfifty',t:'Put your hands over your eyes and count to fifty. Out loud',hide:()=>!isUchiha()||!told('tofifty','turnedyourback','applause','acorns'),final:true,ok:X=>{const r=spareBoy(X);return '“What are you doing?” hisses the man next to you. “One,” you say. “Two.” You aren’t squinting. There’s a rustling in the reeds, and something small and sticky’s tapped you on the forehead. It was there for only a moment. '+r;}},
            {id:'lookaway',t:X=>'Defy '+(uchihaLead(X)||'the order')+': turn your back and let the boy crawl into the reeds',hide:()=>!isUchiha(),final:true,ok:spareBoy}
          ]}
        ]},
      {id:'clearing',at:'field',t:'Break into the Wet Clearing',place:'The Wet Clearing',i:'⚔️',from:0,to:7,family:()=>!isUchiha(),
        why:X=>S.age<12?'Age 12 required for the killing ground. Use Signal Ridge or Field Tent.':done(X)?'The clearing is over.':'',
        stages:[
          {x:X=>'Three Uchiha raiders hold the alder bank with wire and short blades.'+hpNote(X),ch:[
            {id:'van',t:'Cut through the Uchiha vanguard',fight:fight('Uchiha vanguard','B',28,'Steel in the alder'),ok:X=>{X.f.inClearing=true;X.add('warn',35);X.pts(3);return 'Two drop into the mud; the third yields the root-line. You are inside the clearing.';},bad:X=>{X.wound(10);return 'A wire catches your ankle. You roll clear, bleeding from the forearm.';}},
            {id:'flicker',t:'Slip past the wire with Body Flicker',why:X=>X.skill('swift')||X.f.scouted?'':'Learn Body Flicker or scout the flankers from Signal Ridge',ok:X=>{X.f.inClearing=true;X.add('warn',35);X.pts(3);return 'You clear the low wire without a sound and drop behind the inner ring.';}}
          ]},
          {x:X=>(X.up(HK)?'Hikaku’s flank squad':'An Uchiha flank squad')+' seals the ring around Kawarama’s trunk. Every blade is already red.'+hpNote(X),ch:[
            {id:'flank',t:'Duel the Uchiha flank commander',hide:X=>!X.up(HK),fight:fight('Hikaku Uchiha','A',48,'The closing ring',HK),ok:X=>{X.f.broken=true;X.add('warn',55);X.pts(5);return 'His sword skids across wet moss. The inner ring opens wide enough for a boy to bolt.';},bad:X=>{X.wound(14);return 'He drives you back into the creek. The ring holds for another breath.';}},
            {id:'flankCaptain',t:'Duel the Uchiha flank captain',hide:X=>X.up(HK),fight:fight('Uchiha flank captain','A',46,'The closing ring'),ok:X=>{X.f.broken=true;X.add('warn',55);X.pts(5);return 'His sword skids across wet moss. The inner ring opens wide enough for a boy to bolt.';},bad:X=>{X.wound(14);return 'He drives you back into the creek. The ring holds for another breath.';}},
            {id:'shield',t:'Hold the culvert mouth at the cost of your life',final:true,ok:shield}
          ]},
          {when:X=>X.up(TJ),who:TJ,x:X=>'Tajima Uchiha steps out of the pine smoke, Sharingan burning through the grey. “Leave the boy,” he says.'+hpNote(X),ch:[
            {id:'tajima',t:'Face Tajima Uchiha',fight:fight('Tajima Uchiha','S',76,'The clan head in the mist',TJ),ok:X=>{X.f.tajimaDown=true;X.f.broken=true;X.pts(8);return 'Your final strike breaks his guard. Tajima drops to one knee in the wet leaves.';},bad:X=>{X.wound(18);return 'His blade opens your shoulder. You barely keep your feet as smoke swallows the bank.';}},
            {id:'snatch',t:'Grab Kawarama and sprint for the culvert',why:X=>X.f.broken?'':'Break the inner ring first',final:true,ok:saveBoy}
          ]},
          {when:X=>X.f.tajimaDown,who:TJ,x:'Tajima’s sword lies half-buried in mud. His left hand is pressed to his ribs. Behind him the Uchiha line has gone rigid.',ch:[
            {id:'killTJ',t:'Kill Tajima Uchiha',final:true,ok:X=>{X.f.tajimaKilled=true;X.die(TJ,'Slain in the wet alder during Kawarama’s ambush','player',S.name);X.pts(6);saveBoy(X);return 'One clean stroke. Tajima falls forward into the leaves. The Uchiha horn blows immediate retreat, and Kawarama lives.';}},
            {id:'spareTJ',t:'Hold your blade and pull Kawarama clear',final:true,ok:X=>{X.relate(TJ,5,'You beat him in the wet alder and let him keep his life.');saveBoy(X);return 'You kick his sword aside and haul Kawarama into the culvert. Tajima does not rise until you are gone.';}}
          ]}
        ]},
      {id:'ambush',at:'field',t:'Hold the Uchiha Ambush Line',place:'The Uchiha Ambush Line',i:'🪭',from:0,to:7,family:()=>isUchiha(),
        why:X=>S.age<12?'Age 12 required for the ambush line. Use Signal Ridge.':isSenju()?'That is the enemy ambush line.':done(X)?'The raid is over.':'',
        stages:[
          {x:X=>'Senju outriders are crashing down the northern slope to reach the clearing.'+hpNote(X),ch:[
            {id:'screen',t:'Break the Senju relief screen',fight:fight('Senju outrider','B',28,'The northern screen'),ok:X=>{X.f.heldScreen=true;X.add('ring',-30);X.pts(3);return 'The lead rider goes down in the bracken. The northern path clogs.';},bad:X=>{X.wound(10);return 'They force past your flank and shout for the main column.';}}
          ]},
          {who:X=>X.up(H)?H:null,x:X=>(X.up(H)?'Hashirama Senju crashes through the saplings, eyes wild for his brother.':'A Senju relief captain crashes through the saplings, shouting for the trapped boy.')+hpNote(X),ch:[
            {id:'hashi',t:'Hold Hashirama on the slope',hide:X=>!X.up(H),fight:fight('Hashirama Senju','A',52,'Wood over wet stone',H),ok:X=>{X.add('ring',-35);X.pts(5);return 'You turn his rush aside long enough for the clearing behind you to stay sealed.';},bad:X=>{X.wound(14);X.add('warn',35);return 'He slams you into an alder trunk and tears down towards the creek.';}},
            {id:'reliefCaptain',t:'Hold the Senju relief captain on the slope',hide:X=>X.up(H),fight:fight('Senju relief captain','A',48,'Steel over wet stone'),ok:X=>{X.add('ring',-35);X.pts(5);return 'You turn his rush aside long enough for the clearing behind you to stay sealed.';},bad:X=>{X.wound(14);X.add('warn',35);return 'He slams you into an alder trunk and tears down towards the creek.';}},
            {id:'breakoff',t:X=>'Defy '+(uchihaLead(X)||'the order')+': break off the raid and let the boy escape',final:true,ok:spareBoy}
          ]},
          {when:X=>X.up(B),who:B,x:X=>'Butsuma Senju comes through the smoke in iron plates, blade drawn, face like stone.'+hpNote(X),ch:[
            {id:'butsuma',t:'Face Butsuma Senju',fight:fight('Butsuma Senju','S',76,'The father’s steel',B),ok:X=>{X.f.butsumaDown=true;X.pts(8);return 'His armour splits at the seam. Butsuma staggers back against the ridge stones.';},bad:X=>{X.wound(18);X.add('warn',40);return 'He drives you off the ridge and bellows for the culvert.';}}
          ]},
          {when:X=>X.f.butsumaDown,who:B,x:'Butsuma’s sword arm hangs useless. He still tries to stand between you and the clearing.',ch:[
            {id:'killB',t:'Kill Butsuma Senju',final:true,ok:X=>{X.f.butsumaKilled=true;X.f.raidWon=true;X.die(B,'Slain on the wet alder ridge trying to reach Kawarama','player',S.name);X.pts(6);if(!X.f.safe)lost(X);return 'Butsuma drops into the wet fern. Without their patriarch the Senju column breaks back across the creek.';}},
            {id:'spareB',t:'Leave him breathing and close the raid',final:true,ok:X=>{X.f.raidWon=true;if(!X.f.safe)lost(X);return 'You step over his broken blade. The Uchiha horn sounds pull-out as the clearing falls quiet.';}}
          ]}
        ]},
      {id:'camp',at:'camp',t:'Tend the Field Tent',place:'Field Tent',i:'🩹',from:0,to:8,
        why:X=>done(X)?'The count has already begun.':'',
        stages:[
          {x:X=>isUchiha()?'Uchiha scouts are binding cuts behind the ridge rocks. Cold rain hisses over an iron kettle while runners bring word from '+uchihaPoss(X)+' line.':'Wounded scouts are being dragged under the canvas. Water boils over an iron kettle.'+(X.alive(IT)?' Five-year-old Itama keeps staring up the trail.':''),ch:[
            {id:'mend',t:'Bind wounds and steady your own breath',ok:X=>{
              S.health=clamp(S.health+12,1,100);
              if(X.f.hp!=null)X.f.hp+=28;
              if(X.f.ch!=null)X.f.ch+=24;
              if(!isUchiha())X.add('warn',20);X.pts(2);
              return X.skill('medic')?'Your medical chakra closes two deep cuts and steadies your own pulse before the next clash.':'Clean linen, cold water, and a moment out of the smoke.';}},
            {id:'watchItama',t:'Keep Itama away from the trail',hide:isUchiha,who:IT,ok:X=>{X.relate(IT,8,'You kept him out of the mud when Kawarama’s patrol was ambushed.');X.add('warn',20);X.pts(2);return 'You sit him behind the supply sacks with a wooden cup. “He’s fast,” Itama whispers. “He always runs home.”';}}
          ]}
        ]},
      {id:'retreat',at:'*',t:'Withdraw from the valley',place:'High ground',i:'🌫️',from:0,to:8,
        why:X=>done(X)?'The engagement is over.':'',
        stages:[{x:X=>isUchiha()?'If you pull back now, '+uchihaPoss(X)+' raiders will finish the clearing without you.':(X.m.warn>=90||X.f.broken)?'The culvert corridor is open. You can pull out and bring Kawarama with you.':'If you leave now, the ring in the wet alder will shut.',ch:[
          {id:'leave',t:'Sound pull-out and leave the ridge',final:true,ok:X=>{
            X.f.left=true;
            if(X.m.warn>=90||X.f.broken)return saveBoy(X);
            lost(X);return 'You pull back up the wet slope. Behind you, the clearing goes silent.';}}
        ]}]}
    ],
    resolve(X){
      const saved=!!X.f.safe;
      record(X,saved);
      const lines=[];
      if(saved){
        lines.push('Kawarama Senju survives the wet clearing. By dusk he sits wrapped in a dry coat, trembling, both hands around a warm bowl.');
      }else{
        lines.push('Kawarama Senju falls in the wet alder at seven years old. Back in camp his wooden bowl sits untouched beside the ashes'+(X.alive(H)?', and Hashirama shouts at his father until his voice breaks.':'.'));
      }
      if(diedHere(X,TJ)){
        const heir=X.alive(M)?'young Madara’s shoulders':X.alive(I)?'Izuna’s shoulders':X.alive(HK)?'Hikaku’s shoulders':null;
        lines.push('Tajima Uchiha does not return from the ridge. '+(heir?'Leadership of the Uchiha falls onto '+heir+' years before anyone expected.':'Leadership of the Uchiha passes to the clan elders.'));
      }
      if(diedHere(X,B)){
        const kin=[X.alive(H)?'Hashirama':null,X.alive(T)?'Tobirama':null].filter(Boolean);
        lines.push('Butsuma Senju is carried back on a shutter. '+(kin.length?kin.join(' and ')+(kin.length>1?' stand':' stands')+' over a clan suddenly without its patriarch.':'The Senju elders stand over a clan suddenly without its patriarch.'));
      }
      if(saved&&(X.f.sparedByUchiha||isUchiha()))lines.push('Kawarama still distrusts the Uchiha clan, but he remembers '+(S.name||'you')+' by name — the one Uchiha who opened the ring for a seven-year-old.');
      return {id:saved?'saved':'canon',title:saved?'The bowl is not empty':'Kawarama’s Fall',text:lines};
    }
  });
})();
