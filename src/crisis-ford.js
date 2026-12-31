/* One crossing, including the view from the signal tent. */
(function(){
  'use strict';
  const I='char_izuna_uchiha',T='char_tobirama_senju',M='char_madara_uchiha',H='char_hashirama_senju';
  const child=()=>S.cc?.pair==='izuna';
  function eligible(){
    return S.age>=5&&(child()||S.quests?.resolved?.['canon-izuna_uchiha-9']?.status==='completed'||S.ford?.warning||S.ford?.pact||['clan_uchiha','clan_senju'].includes(S.clan)||S.cc?.pair==='madara');
  }
  function check(){
    if(!eligible()||S.ford?.resolved||!WLEDGER.actorStatus(I).available)return null;
    if(!WLEDGER.actorStatus(T).available)return {title:'The empty bank',prevented:'The Senju column takes another road. Izuna comes back before the signal fires go out.',
      apply(X){X.spare(I,'No ambush at the ford.');record(X,true);}};
    return {run:1};
  }
  function record(X,saved){
    const f=X.f,d=S.ford??={};
    const leaning=f.truce||f.boats&&X.bond(H)>=20?'peace':f.strike||X.bond(M)>=40?'alliance':'independent';
    Object.assign(d,{saved,tobiramaDead:!X.alive(T),sacrifice:!!f.sacrifice,witness:!!f.witness,
      stance:saved?(f.stance||leaning):null,resolved:true});
    for(const k of ['saved','tobiramaDead','sacrifice','witness','stance'])WLEDGER.setFlag('ford.'+k,d[k]);
    twS().izuna=saved?'saved':'killed';
    if(saved){twRv().izs='ford';if(X.up(M))twBond(M,15);}
  }
  const done=X=>X.f.safe||X.f.fell||X.f.left;
  function saveHim(X){
    X.f.safe=true;X.add('chance',100);X.pts(6);
    return child()?'Your father drops into the skiff. He catches sight of you and lifts three fingers. The old signal.':'Izuna drops into the skiff and lifts three fingers. A kite dips in answer.';
  }
  function lost(X){
    X.f.fell=true;X.add('chance',-100);
    X.f.witness=!!(X.f.near||X.f.tent);
    X.say(X.f.witness?'Izuna tries to raise his hand a third time. His fingers fall still.':'A single grey pennant goes up from the boat. Izuna has fallen.','bad');
  }
  const shield=X=>{
    X.f.sacrifice=true;saveHim(X);X.kill('Gave your life to save Izuna at the Naka River');
    return 'Izuna lands in the boat. You hold the crossing until the last oar clears the stones.';
  };
  const fight=(name,tier,lv,title,cid)=>({name,tier,lv,title,cid});
  const enemy=fight('Tobirama Senju','S',79,'The mark under the water',T);
  const family=k=>!!S.ep?.f?.['cc_izuna.'+k];
  const told=(...k)=>k.some(x=>S.ledger?.flags?.['story.canon-izuna_uchiha.'+x]); // what he remembers from his book
  CRISIS.register({
    id:'ford',year:-3,village:'village_konoha',visiting:eligible,check,len:9,fates:[I,T],title:'The Last Crossing',
    honor:'Keeper of the ford',met:'at the Naka River',clock:t=>'05:'+String(10+5*t).padStart(2,'0'),
    words:{open:'Watch the ford',aid:'Keep the river in sight',aidLog:'Another knot of the towrope passes through the ring.',log:'Dispatches from the bank'},
    intro:X=>(child()?'Dad left before the rice was cooked. The bowl beside yours is still warm.':'The patrol leaves before breakfast. Nobody touches the bowls by the fire.')+
      '\n\nIn the shallows a marked blade shines through the water. A white-haired man on the opposite bank takes one step and disappears.'+
      (S.age<12?'\n\nYou can reach the signal line without leaving camp.':'\n\nYou have time to reach the stones or send a warning from camp.'),
    logStart:'The sentry shouts that the Senju are across. The river is still smooth.',
    phases:[
      {from:0,n:'The warning',x:'Three knots mean danger. The patrol is walking towards the marked stones.'},
      {from:2,n:'The crossing',x:'Smoke spreads over the water. The ferry rope is still taut.'},
      {from:4,n:'The flash',x:'The reeds bend upstream. Watch for the white pennant.'},
      {from:6,n:'The last boat',x:'The ferry pushes off after this moment.'},
      {from:7,n:'Daybreak',x:'The two patrols are counting their people.'}
    ],
    meters:{chance:{n:'Time to reach Izuna',good:1,v:100,hide:done},signal:{n:'Signal received',good:1,v:0,hide:done}},
    actors:[
      {id:I,n:'Izuna',doing:X=>X.f.safe?'Aboard the ferry':X.f.fell?'Fallen at the ford':X.f.hit?'Down by the reeds':'Leading the patrol'},
      {id:T,n:'Tobirama',doing:X=>X.f.strike?'Fallen on the stones':X.f.down?'Disarmed':'Moving between his marks'},
      {id:M,n:'Madara',doing:X=>X.f.heard?'Following the kite':'Searching the smoke'},
      {id:H,n:'Hashirama',doing:X=>X.f.truce?'Calling his patrols back':'Above the opposite bank'}
    ],
    begin(X){
      if(S.ford?.pact||S.saved?.[I]!=null){X.f.safe=true;X.say('The safe passage you secured holds. Izuna has already crossed upstream.','good');}
      else if(S.ford?.warning){X.f.heard=true;X.add('signal',70);X.say('The sentry repeats your earlier warning. The patrol waits for a new crossing.','good');}
      X.f.tent=S.age<12&&child();
    },
    tick(t,X){
      if(done(X))return;
      X.add('chance',t===6?-100:-14);
      if(t===3&&!X.f.down)X.say('A flash at the waterline. The patrol drops to one knee.');
      if(t===5&&!X.f.down)X.say('The pilot casts off the first rope. One moment left.','bad');
      if(t===6){if((X.f.heard||X.f.down||X.m.signal>=100)&&!X.f.hit)X.say(saveHim(X),'good');else lost(X);}
    },
    over:X=>X.f.left||X.f.closed||X.f.sacrifice,
    routes:[
      {id:'signal',at:'bank',t:'Take the signal line',place:'The kite tent',i:'🪁',from:0,to:7,
        why:X=>done(X)||X.f.near?'The patrol has passed the signal post.':'',
        stages:[
          {x:'A gust has wrapped the line round a post. Three knots bite into your wrist. On the other side the sentry is looking straight at you.',ch:[
            {id:'cord',t:'Pull three times for danger',ok:X=>{X.f.code=true;X.add('signal',family('three')||family('feel')?60:40);return family('three')||family('feel')?'The knots fit your hand exactly as they did in the cedar tree. A lookout waves back.':'The sentry feels the tugs. He points left and right. Which bank?';}},
            {id:'bell',t:'Ring the little bell',hide:()=>!family('bell'),ok:X=>{X.f.heard=true;X.add('signal',80);return 'The bell vanishes in the noise. Then, faintly, another answers.';}},
            {id:'clapper',t:'Hang the clapper back in the tower bell and ring it',hide:()=>!told('clapper','underwillow'),ok:X=>{X.f.heard=true;X.add('signal',100);X.pts(3);return 'It hasn’t rung for eight years. The whole patrol stops in midstream and looks round. Izuna is the only one who’s grinning. “A COW,” he shouts, and he turns back.';}},
            {id:'run',t:'Run for the watch captain',ok:X=>{X.add('signal',20);return 'He runs beside you. “Show me exactly where you saw it.”';}}
          ]},
          {x:'Two flags hang from the rail. The white one bears the same dark mark as the blade. Red means a flood. The men are halfway across.',ch:[
            {id:'white',t:'Point the white flag at the blade',ok:X=>{X.f.heard=true;X.add('signal',100);return 'The sentry sees the mark. His whistle cuts through everything. The first pair stop inches short.';}},
            {id:'red',t:'Raise red to send everyone downstream',ok:X=>{X.f.heard=!!(X.f.heard||X.m.signal>=100||family('taught')&&X.f.code);return X.f.heard?'Izuna checks the second signal and turns back.':'They hurry downhill. Right towards the blade. You can still send the ferry.';}}
          ]},
          {x:'There’s a ferryman waiting under the bank. He has enough rope for one pass. “Whose colours?”',ch:[
            {id:'boats',t:'Take the nearest from both sides',ok:X=>{X.f.boats=true;X.f.truce=X.f.heard;if(X.f.heard)return saveHim(X);return 'The first boat comes back with a wounded Senju. Izuna never saw the signal.';}},
            {id:'call',t:'Tell Madara to send the second skiff',who:M,ok:X=>{X.f.called=true;return saveHim(X);}},
            {id:'loop',t:'Lead the pilot along the knotted cord',why:X=>X.f.code?'':'The cord is still tangled',ok:saveHim}
          ]}
        ]},
      {id:'line',at:'bank',t:'Break through to the stones',place:'The east bank',i:'⚔️',from:0,to:7,secret:true,
        why:X=>S.age<12?'Remain with the signal team.':done(X)?'The boat has gone.':'',
        stages:[
          {x:'Two scouts are unrolling wire across the footpath. One has a whistle between his teeth.',ch:[
            {id:'scout',t:'Challenge the wire team',fight:fight('Senju outrider','B',24,'The whistle'),ok:X=>{X.f.near=true;X.pts(3);return 'You pin the wire with your heel. The whistle spins away.';},bad:X=>{X.wound(7);X.f.alert=true;return 'Three sharp notes. The rearguard turns.';}},
            {id:'aoi',t:'Whistle with two fingers, up at the end like a question',hide:()=>!told('whistle'),ok:X=>{X.f.near=true;X.pts(3);return 'One of the two scouts has let go of the wire. He’s grown. He’s holding the other one’s sleeve. “That’s a ghost,” says Aoi loudly. “One doesn’t shoot at those.”';}},
            {id:'flank',t:'Slip through the reeds',stat:'speed',dc:27,ok:X=>{X.f.near=true;return 'Only the tips of the reeds move.';},bad:X=>{X.f.alert=true;X.wound(6);return 'The wire snags your heel. They heard you.';}}
          ]},
          {x:'A water wall rises in sheets. Between them you see the open hand of a Senju officer counting down.',ch:[
            {id:'guard',t:'Drive back the water squad',fight:fight('Senju water specialist','A',46,'Between the sheets of water'),ok:X=>{X.f.near=true;X.pts(4);return 'The wall collapses. You see the entire ford.';},bad:X=>{X.f.near=true;X.wound(12);if(X.f.homeChoice?.id==='gate')return 'The stretcher team from your house pulls you out. Izuna keeps his footing.';X.f.hit=true;return 'You surface beside Izuna. He takes a hit pulling you clear.';}},
            {id:'call',t:'Have the rear rank throw smoke',why:X=>X.rank>=3||X.f.heard?'':'Needs command experience or a warning',ok:X=>{X.f.near=true;return 'The count stops at two. You are across.';}}
          ]},
          {x:'There’s a second mark. One on the knife, another on the underside of Izuna’s shoulder plate.',ch:[
            {id:'ink',t:'Smear both marks with sealing ink',why:X=>X.skill('seal')||X.skill('sense')||X.skill('space')?'':'Requires sealing, perception of chakra or Flying Thunder God',ok:X=>{X.f.traced=true;X.pts(4);return 'The light runs up the ink and stops. A third mark shines in the mud.';}},
            {id:'read',t:'Read the order of the flashes with your Sharingan',hide:()=>!S.kg?.kg_sharingan,why:()=>!S.blind&&S.kg.kg_sharingan.mastery>=55?'':'Requires sight and Sharingan mastery 55',ok:X=>{X.f.traced=true;X.f.read=true;X.pts(4);return 'Heel, shoulder, knife. You catch the rhythm and call the third mark before the light comes.';}},
            {id:'plate',t:'Throw the plate into deep water',ok:X=>{X.f.traced=!X.f.alert;return 'The plate flashes white below the surface. You have a heartbeat to move.';}}
          ]},
          {who:T,x:'Tobirama appears on the third mark. His hand opens. The blade is already gone.',ch:[
            {id:'duel',t:'Face Tobirama Senju',fight:enemy,ok:X=>{X.f.down=true;X.pts(8);return 'Your blade stops at his collar. He turns his empty palms up.';},bad:X=>{X.wound(16);X.f.hit=true;return 'He is past you. Izuna folds against the ferry rail.';}},
            {id:'redirect',t:'Divert him to the empty mark',why:X=>X.f.traced&&X.skill('space')?'':'Trace the marks and learn Flying Thunder God',ok:X=>{X.f.down=true;X.f.truce=true;return 'He lands on the far bank with both feet in the water.';},final:true},
            {id:'break',t:'Call the next step so Izuna can parry',hide:X=>!X.f.read,ok:X=>{X.f.down=true;X.pts(5);return 'Izuna turns before the flash. Tobirama’s blade falls point first into the sand.';}},
            {id:'shield',t:'Shield Izuna at the cost of your life',ok:shield,final:true}
          ]},
          {when:X=>X.f.down,who:T,x:'The last kunai lies between you. Across the ford the Senju have fallen silent.',ch:[
            {id:'spare',t:'Let him lead the wounded back',ok:X=>{X.f.truce=true;X.relate(T,8,'You gave him back his weapons at the ford.');return 'He gathers his patrol. “The river is yours until sundown.”';}},
            {id:'kill',t:'Kill Tobirama',final:true,ok:X=>{X.f.strike=true;return 'The Senju lower their banners. The oars stop beating.';}}
          ]}
        ]},
      {id:'rescue',at:'bank',t:'Get Izuna to the ferry',i:'🩹',place:'The reeds',from:0,to:7,secret:true,
        why:X=>done(X)||!X.f.near||(!X.f.down&&!X.f.hit)?'Reach the ferry rail first.':'',
        stages:[{who:I,x:'The last skiff is pulling away. A thin red thread winds downstream from Izuna’s hand. “That knot,” he whispers. “It slips.”',ch:[
          {id:'heal',t:'Close the wound with medical chakra',why:X=>X.skill('medic')?'':'Requires medical ninjutsu',ok:saveHim},
          {id:'wager',t:'“You’ll come back. One radish. We shook hands on it.”',hide:()=>!told('wager'),ok:X=>{X.pts(5);return '“The yellow kind,” whispers Izuna. He’s got hold of your collar with both hands. He’s never held on to anything so hard, because he’s never wanted to lose anything so much. '+saveHim(X);}},
          {id:'carry',t:'Carry him into the boat',why:X=>X.f.down||X.skill('swift')||S.level>=45?'':'Stop Tobirama, learn Body Flicker or reach level 45',ok:saveHim},
          {id:'rope',t:'Haul him over the rail by the rope',stat:'strength',dc:40,ok:saveHim,bad:X=>{X.wound(12);lost(X);return 'The strand parts in your hand. The next wave lifts the boat beyond your reach.';}},
          {id:'shield',t:'Trade your life for his at the rail',hide:X=>X.f.down,ok:shield}
        ]}]},
      {id:'promise',at:'*',t:'Answer Madara before he rides out',place:'The tether post',i:'🪭',from:0,to:2,secret:true,
        why:X=>!child()||!X.up(M)||done(X)||X.f.near?'The riders have left.':'',
        stages:[{who:M,x:'Your uncle is trying to buckle the bridle by touch. “He asked me to take his eyes if he falls. I told him to ask you first.”',ch:[
          {id:'pledge',final:true,t:'“If he falls, they go to you.”',ok:X=>{X.f.promise='madara';return 'You close the buckle for him. “I heard you,” he says.';}},
          {id:'later',t:'“Ask me when the boat comes back.”',ok:X=>'He puts the key to the case into your palm.'}
        ]}]},
      {id:'retreat',at:'*',t:'Withdraw to camp',place:'The high bank',i:'🛶',from:0,to:7,
        why:X=>done(X)?'The crossing is over.':'',
        stages:[{x:X=>X.f.heard&&!X.f.hit||X.f.down&&!X.f.hit?'Your warning or intervention holds. The patrol has a route back.':'If you pull back now, Izuna will die.',ch:[
          {id:'leave',t:'Give the order to pull out',ok:X=>{if((X.f.heard||X.f.down)&&!X.f.hit)return saveHim(X);lost(X);return 'You let the rope go. One by one the other boats follow.';}}
        ]}]},
      {id:'council',at:'*',t:'Sit beside Izuna',place:'The first fire',i:'🔥',from:0,to:9,secret:true,
        why:X=>!X.f.safe?'He has yet to reach the bank.':'',
        stages:[{who:I,x:X=>child()?'Dad gives you the dry half of his blanket. “I heard you,” he says. “Now the clan wants to hear from me.”':'Izuna takes a stick and draws the river in the ashes. “Where should our sentries stand tomorrow?”',ch:[
          {id:'peace',t:'“On the same bank. Together.”',who:H,why:X=>!X.f.strike&&(X.f.truce||X.bond(H)>=25||X.f.boats)?'':'Requires a truce, a shared ferry or Hashirama’s trust, and sparing Tobirama',ok:X=>{X.f.stance='peace';X.relate(H,10,'You offered a joint river patrol.');return 'He puts a single watch fire between two clan signs.';}},
          {id:'alliance',t:'“Ask Madara to lead them.”',who:M,ok:X=>{X.f.stance='alliance';return 'He hands his brother the knotted rope. “I will take the first watch.”';}},
          {id:'independent',t:'“Let the ferrymen choose.”',ok:X=>{X.f.stance='independent';return 'He calls the pilot over and gives him the stick.';}}
        ]}]},
      {id:'eyes',at:'*',t:'Decide the fate of Izuna’s eyes',place:'The silent tent',i:'👁️',from:0,to:9,secret:true,
        why:X=>!X.f.fell||!X.f.witness?'The ferryman has yet to return.':'',
        stages:[{x:'The medic closes the case. A black cord runs through the clasp. “Once I tie this, whose name do I write?”',ch:FordEyes.choices}]},
      {id:'endford',at:'*',t:'Close the crossing',i:'🌊',place:'Daybreak',from:0,to:9,secret:true,
        why:X=>done(X)?'':'The ferry is still out.',
        stages:[{x:'The mist lifts. Your decisions here will stand.',ch:[
          {id:'finish',t:'Return to camp',ok:X=>{X.f.closed=true;return 'You take down the signal kite.';}}
        ]}]}
    ],
    resolve(X){
      const f=X.f,saved=!!f.safe&&X.alive(I),text=[];
      if(f.strike){X.die(T,'Fell on the marked stones at the ford.','player',S.name);if(X.up(H))X.relate(H,-55,'You killed his brother at the ford.');}
      if(saved){
        X.spare(I,'Escaped the Naka crossing.');X.relate(I,18,'You brought him home from the ford.');
        text.push(f.sacrifice?'Izuna reaches the bank clutching the half of the rope you gave him. The boat has one empty seat.':child()?'By the time you get home the rice is cold. Dad eats every grain.':'Izuna steps onto the bank. The pilot counts again, then laughs.');
      }else{
        X.die(I,'Fell at the crossing of the Naka River.',T,'Tobirama Senju');
        text.push(child()?'Your father’s bowl is still beside yours. You turn it upside down so nobody will fill it again.':'The pilot brings Izuna back wrapped in the sail. The sentry lowers the kite.');
      }
      record(X,saved);
      if(!saved)text.push(...FordEyes.resolve(X));
      if(f.strike)text.push(saved?'Hashirama’s brother has fallen. The Senju call their patrols home.':'Both clans have lost a brother. Two funeral columns leave by different roads.');
      if(saved)text.push(fordDispatch());
      return {id:f.sacrifice?'sacrifice':saved?(f.strike?'izuna':'safe'):(f.strike?'both':'fallen'),
        title:f.sacrifice?'The empty seat':saved?'The ferry returns':f.strike?'Two funeral columns':'The last signal',text};
    },

  });
})();
