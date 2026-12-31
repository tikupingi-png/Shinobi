// The household owns visits and choices. These scenes only read the current life.
// Check all speaking parts now, including siblings who may have left since a rescue.
function familyScenes(X){
  const {year:y,age,role,up,kin,dead,has,done,trust,flags:f,S:s}=X, scenes=[];
  if(age<5)return scenes;
  const choice=(keep,label,result,more)=>({keep,label,result,...more});
  const pledge=(task,text,repair)=>({promise:{task,text,repair}});
  function scene(id,actor,title,text,...choices){
    if(!done(id)&&kin(actor)&&up(actor)&&!dead(actor))
      scenes.push({id,actor,title,text,choices:choices.filter(Boolean)});
  }
  if(role&&s.cc?.pair==='fugaku_mikoto'){
    const I='char_itachi_uchiha',A='char_sasuke_uchiha',F='char_fugaku_uchiha',M='char_mikoto_uchiha';
    const night=f['massacre.occurred'];
    const peace=night===false||(night==null&&(s.arc?.prev?.[70]||s.arc?.f?.uchihaSafe||f['world.uchiha_accord']));
    const before=y<70&&night==null&&!peace;
    const atHome=up(I)&&!dead(I)&&!f['massacre.in_hiding']&&
      (before||f['uchiha.itachi']==='loyal'||(y>=71&&f['uchiha.itachi']==='cleared')||(!f['uchiha.itachi']&&peace));
    const sasuke=up(A)&&!dead(A)&&f['uchiha.sasuke']!=='revenge'&&
      (y<76||f['uchiha.sasuke']==='stay'||(f['uchiha.sasuke']==='return'&&y>=(f['uchiha.returnYear']||76))||
       (peace&&!f['uchiha.sasuke']));
    const place=(oldest,itachiTwin,older,sasukeTwin,younger)=>({oldest,itachiTwin,older,sasukeTwin,younger})[role];
    if(before){
      if(y>=65&&atHome)scene('uSleeve',I,'The wrong hand',
        'Itachi comes back from a mission with a tear under one arm. He has been trying to thread a needle left-handed. '+
        place('“You taught me this. Which end do I wet?”','He offers you his right hand. “Which of us broke this finger the first time?”','“Can I borrow your hands for a minute?”',sasuke?'“Your twin could do this too. But he’d ask where I’ve been.”':'“Could you do this without asking where I’ve been?”','“You’re the only one small enough to get inside the sleeve.”'),
        choice('uCover','Mend the seam and sit with him until the shaking stops.','You put in seven crooked stitches. When he takes the needle back, the eighth is straight. “I was scared the whole way home.”'),
        choice('uSplint','Take him to the night medic.','The medic unwinds the wire he used as a splint. Itachi asks you to come in with him when she sets the finger.',{support:true}));
      if(y>=67&&sasuke&&atHome)scene('uLesson',A,'A whole afternoon',
        'Sasuke has put three cups on the step to measure the rain. “He said we’d practise when it stopped. Why does Itachi always have time for a mission?” '+
        place('He waits for you to take charge.','“When they send him out, do you feel it?”','“You’re older than me. Does he do this to you too?”','He puts his bare foot next to yours. The same size again.','“I can teach you. I remember most of it.”'),
        age>=6&&y>=68&&choice('uCoach','Promise Sasuke the next practice, rain or shine.','He empties two cups. He wants to see how much more falls before you come back.',pledge('train','Practise with Sasuke in the yard.','Train together with Sasuke. Let him choose the first target.')),
        choice('uAsk','Go with him and let him ask Itachi himself.','He rehearses the question all the way down the hall. At the door he manages just one word. “When?” Itachi squats down to answer.'),
        choice('uMeasure','Take a cup out into the rain and throw at it now.','His first pebble jumps clean out. The second stays in the cup. He retrieves it and gives you a turn.'));
      if(y>=65&&atHome)scene('uMarks',F,'The back of the target',
        'Fugaku draws a circle around Itachi’s hits. Yours are farther apart. '+
        place('“You had a year’s start.”','“Same birthday. Same teacher.”','“Your brother was already doing this at your age.”',sasuke?'“Will I get two sets like this today?”':'“You could have asked to move closer.”','“I thought watching the others would save us time.”'),
        choice('uBack','Turn the target around. Show him the split in the wood.','He puts his thumb through the split. “I’ve been making you throw at a moving board.” He holds it steady himself.'),
        choice('uRace','Give him the last three knives and count aloud.','He rushes the third throw and misses. For the rest of the lesson he calls out your time instead of your brother’s.'));
      if(y>=66)scene('uBowls',M,'One extra bowl',
        'Mikoto lifts the lid. The rice has gone hard round the edge. “The men who come here after dark never eat. Who do you think they’re afraid of?”',
        choice('uDoor','Sit outside the kitchen and listen for footsteps.','Sandals on stone. A pause at every lit window. You count the steps for her on the back of her hand.'),
        choice('uTable','Carry the rice out to them.','One takes a bowl. When he starts to speak, his neighbour puts down his chopsticks to listen. Your mother fills another bowl.'));
      if(y>=68&&sasuke)scene('uStones',A,'Seven stones',
        (has('uMeasure')?'The rain cup is back on the step. ':has('uCoach')?'Sasuke lines up the cups from the rainy afternoon. ':'Sasuke borrows a row of chipped teacups. ')+
        'He has seven pebbles and six targets. “Watch the one I keep.”',
        choice('uBell','Stand behind him and ring a cup with the spare stone.','He turns on the sound and catches your wrist. “Again. This time I close my eyes.”'),
        choice('uPocket','Slip the seventh into his pocket. Let him surprise you.','He waits until you’re sweeping up. A stone clicks against the kitchen window. When you look up he is already on the sill.'));
      if(y>=67&&atHome)scene('uBlind',I,'A fold in the cloth',
        (has('uCover')?'Itachi finds your crooked stitches by touch. ':has('uSplint')?'Itachi flexes the finger the medic set. ':'Itachi takes off his headband. ')+
        'He ties the cloth over his eyes. “Get me back to the house without saying a word.”',
        choice('uSignal','Tap his wrist once for a step, twice for danger.','He stops at the last pair of taps. A cart passes close enough to brush his knee. On the doorstep he makes you repeat the signal.',age>=6&&{lesson:'speed'}),
        choice('uGuide','Walk ahead, dragging one heel over the gravel.','On the paving stones your heel goes quiet. He follows the sound of your breathing the rest of the way.',age>=6&&{lesson:'stamina'}));
      if(y>=68)scene('uWatch',F,'The long way home',
        (has('uBack')?'Your father has replaced the split target. ':has('uRace')?'Fugaku still carries the little watch he used to time you. ':'Fugaku meets you by the practice fence. ')+
        'A patrol is looking into the houses across the street. “I know every face behind those screens. Should I tell them we’re watching?”',
        choice('uWarn','Ask him to knock on the nearest door.','An old woman comes out carrying a stool. He spends the next hour on it, answering her questions.'),
        choice('uMap','Show him how much the patrol misses from the street.','You take him through the gap behind the dye shop. At the gate he bends to see which way the footprints lead.'));
      if(y===69)scene('uSpill',M,'Ink on the tatami',
        (has('uDoor')?'You recognise the pause outside the window. ':has('uTable')?'A man who took rice here has left a parcel. ':'A parcel lands on the sill. ')+
        'Mikoto tips the writing box over. Black ink runs under the screen. “Help me see which way the floor slopes.”',
        choice('uDrain','Lift the mat where the ink disappears.','A drain runs under the yard wall. It is just wide enough for a child. Your mother leaves the mat loose.'),
        choice('uCopy','Press a clean sheet against the wet parcel.','A fan, three dots and half a seal come off backwards. Mikoto holds the sheet to the mirror. “I know that desk.”'));
      if(y===69&&sasuke)scene('uWindow',A,'The catch',
        (has('uDrain')?'You show Sasuke the loose mat. The drain smells of ink. ':has('uMap')?'You take Sasuke behind the dye shop. ':'Sasuke finds you counting the steps to the gate. ')+
        '“If the street fills up, where do I wait?”',
        choice('uSill','Show him how to lift the window catch from outside.','He slides it free twice. The third time he puts his hand back through to help you.'),
        choice('uKnock','Agree on a sound at the back gate.',has('uBell')?'He rings the chipped cup once. You tap back.':'He tries three patterns before you can pick his knock out of the street noise.'));
      if(y===69&&atHome){
        const confides=trust(I)>=55&&(has('uCover')||has('uSignal'));
        scene('uSecret',I,'The last lamp',
          (has('uSignal')?'Itachi taps your wrist twice. ':has('uGuide')?'You hear Itachi drag one heel across the gravel. ':'Itachi waits beside the last lamp. ')+
          (confides?'“They want me to report on our family. If I refuse, they’ll say I agreed. Would you stand beside me while I tell them?”':
            'He starts to hand you a folded message, then puts it back. “How many ways are there out of this street?”'),
          confides&&choice('uWitness','Stand beside him. Ask him to say the refusal out loud.','He stumbles over the first word. The second time you hear every syllable. “If they ask you, tell them exactly that.”'),
          choice('uExit','Walk him through the safest way out.',has('uSill')?'He tests the catch with one finger. “Small hands can open it. Good.”':'You count the turns together. At each corner he checks how far back he can still see you.'),
          choice('uStay','Stay until he is ready to go home.','The lamp burns dry. On the walk home he keeps his shoulder against yours.'));
      }
    }
    if(y>=70&&(peace||night===true)&&sasuke){
      const lost=dead(F)&&dead(M)?'He has put both your parents’ sandals by the step.':dead(F)?'He brushes the dust off your father’s sandals.':dead(M)?'He has mended the strap on your mother’s sandal.':'He is sorting the shoes by size.';
      scene('uGate',A,'Outside the gate',
        (peace?'The district is still standing. ': 'Sasuke leads you past the houses that went quiet that night. ')+lost+' '+
        (has('uKnock')?'He knocks the pattern you taught him.':has('uSill')?'He reaches through the window for the catch.':'“Do we still go in this way?”'),
        choice('uHome','Walk in with him. Promise to come back.','He turns your shoes round so the toes point towards the street. “That way I’ll know when you come in.”',pledge('visit','Visit Sasuke at home.','Visit Sasuke yourself and sit down with him.')),
        choice('uKey','Stay outside and let him open the door himself.','He tries three keys. When the latch finally lifts he leaves the door open for you.'),
        choice('uWalk','Take him round the block before you decide.',has('uWarn')?'He stops at the house where your father sat on a stool. He puts his ear to the door.':'He counts windows all the way round. On the second circuit he asks you to count too.'),
        choice('uBench','Sit on the step and tell him what you remember.',has('uWitness')?'You repeat the words you heard under the lamp. He makes you say them again.':'You begin with the sound of the gate. He corrects you. It squeaked twice.',{support:true}));
      if(y>=71&&done('uGate'))scene('uFourth',A,'A place on the mat',
        (has('uHome')?'Sasuke checks the shoes at the door before he opens it. ':has('uWalk')?'Sasuke knows the number of windows on the block now. ':'Sasuke has oiled the hinge. ')+
        (dead(I)?'He lays Itachi’s old headband flat on the mat. “Which one of us keeps it?”':
         atHome?'Itachi has rolled out a third mat. Sasuke moves it until all three touch. “Who goes first?”':
         f['uchiha.itachi']==='framed'?'“They say he gave the order himself.” Sasuke pulls the screen shut. “What do you know?”':
         'Sasuke turns over a photograph of the three of you. “What do you want me to remember?”'),
        choice('uTell','Tell him the part you saw for yourself.',has('uWitness')?'You say the words of the refusal slowly. He repeats them without raising his voice.':has('uSplint')?'You tell him about the finger held together with wire. Sasuke looks down at his own hands.':has('uStay')?'You tell him how long it takes a street lamp to burn dry.':'You tell him about the first time you saw Itachi miss a throw. Sasuke asks you how far off he was.'),
        has('uCopy')&&choice('uSeal','Show him how to read the impression from the parcel.','You put a mirror beside the paper. He finds the half seal. “I’ve seen that mark.” You leave him the copy.',{support:true}),
        choice('uTogether',atHome?'Take the middle mat. Let Sasuke lead the drill.':'Ask Sasuke to teach you one thing he wants to keep.',
          atHome?'Itachi copies the first movement a little too slowly. Sasuke catches him at it. “Properly.”':'He teaches you to turn a blade safely into your palm. “Now let me see you do it.”'));
    }
    return scenes;
  }
  // Warring States sibling lives only. Children of the founders have their own route.
  const H='char_hashirama_senju',T='char_tobirama_senju',K='char_kawarama_senju',I='char_itama_senju',B='char_butsuma_senju';
  if(s.cc||![H,T,K,I].some(id=>kin(id)?.sib))return scenes;
  const brother=id=>kin(id)?.sib&&up(id)&&!dead(id);
  const a=kin(H)?.age;
  const seniority=age>a?'“You’re the eldest. Tell me what you would have done.”':
    age===a?'“We’ve had the same number of winters. How come you’re better at keeping quiet?”':
    '“The older ones are supposed to know what to do. I thought I would by now.”';
  if(y<=-15)scene('sBind',B,'Two lengths of linen',
    'Butsuma pulls a strip of linen tight round his leg. “Your brother goes down on the trail. Show me what you do before you call his name.”',
    choice('sKnot','Tie off the bleeding with the wide strip.','He lets you work until you have used both strips. Then he tells you to untie them with one hand. It takes the whole morning.'),
    choice('sDrag','Use the cloth to pull him out of sight.','It takes all your weight to drag him a foot. He catches the end and shows you how to run it round a tree.'));
  if(brother(K)&&y>=-19&&y<=-4)scene('sVent',K,'The underside of a stone',
    'Kawarama balances a pebble on a slab. The ground hisses. When he lifts the slab, the underside is orange. “I can make it jump. Can you tell me where it’ll land?”',
    choice('sChalk','Mark a safe ring and ask for a short burst.','Fissure Vent sends the pebble up through a spout of molten rock. It lands a thumb outside the chalk. You draw the ring wider.',{fx:'volcano',lesson:'ninjutsu'}),
    choice('sCrack','Find a seam in the rock. Ask him to follow it.','He follows the seam with two fingers. A line of vents opens towards the empty bank. The pebble skips all the way to the water.',{fx:'volcano',lesson:'ninjutsu'}));
  if(brother(I)&&y>=-17&&y<=-4)scene('sWall',I,'Against the wind',
    'Itama has pinned leaves to a straw dummy. His first Turning Wall strips them all off. “That could have been somebody’s skin. Throw the reeds again.”',
    choice('sPocket','Stand the dummy in the still centre.','His wind catches the reeds and folds them round the dummy. A single leaf flutters loose. Itama tucks it back.',{fx:'typhoon',lesson:'chakra_control'}),
    choice('sLane','Leave a gap wide enough to run through.','The wall opens for three breaths. The reeds go spinning over the roof. You reach the dummy before the gap shuts.',{fx:'typhoon',lesson:'chakra_control'}));
  if(brother(K)&&y>-18&&y<=-3)scene('sPaid',K,f['kawarama.sparedByUchiha']?'A single ration':'A milk tooth',
    (f['kawarama.sparedByUchiha']?'“One Uchiha let me go. One.” Kawarama measures rice into a cloth. “That buys a meal for the hand that opened. Nobody else.”':
    'Kawarama empties a pouch taken from an Uchiha scout. A child’s milk tooth rolls across his palm. “I want to send this back. I don’t want their scouts near camp.”')+
    (has('sCrack')?' He traces the seam down to the bank.':' He watches for tracks on the path.'),
    choice('sStone','Leave it under a flat stone by the ford.','You go back at dusk. The parcel is gone. Kawarama turns the stone over to check for a wire.'),
    choice('sCarrier','Give it to a salt trader bound for the other bank.','He follows the cart until it turns the bend. Back at camp he counts the sacks to make sure the trader took only one thing.'));
  if(brother(I)&&y>-15&&y<=-2)scene('sSmoke',I,'One white sleeve',
    (dead(K)?'Itama has cut a white strip from Kawarama’s old sleeve. ':has('sStone')?'Itama has seen the flat stone you used at the ford. ':has('sCarrier')?'Itama has bought a white rag from the salt trader. ':'Itama ties a white strip to a reed. ')+
    (f['itama.sparedByUchiha']?'“An Uchiha gave me time to run. I want to ask for a little longer. For both sides.”':'“If they let us collect our wounded, I’ll take their people across too. Will you stand where they can see you?”'),
    choice('sStand','Stand in the open with your hands empty.',(has('sLane')?'Itama opens a lane through the wind. ':'')+'An Uchiha comes down the gravel with his hands up. They settle on the length of one incense stick. You hold it out of the rain.'),
    choice('sFloat','Send two empty litters across first.',(has('sPocket')?'Itama keeps the litters in the still centre of his wind. ':'')+'One comes back carrying a wounded man. The other carries the boy who held his leg still all the way across.'));
  if(y>-15&&y<=-5&&brother(H)){
    const grief=dead(K)&&dead(I)?'There are two short poles left. Hashirama has peeled the bark down to where each boy’s fingers used to reach.':
      dead(K)?'Hashirama has cut Kawarama’s pole down to the length of a walking stick. He turns the handle towards you.':
      dead(I)?'Hashirama finds the notch Itama made to count the fish he caught. There is only one.':
      'Hashirama comes back from the shallows with an armful of fishing poles. “There used to be enough room for all of us on that rock.”';
    scene('sNames',H,'The fishing poles',grief+' '+seniority,
      choice('sKeep','Carve a name on every handle.','He has to start his own name twice. You can feel the first attempt under your thumb.'),
      choice('sRack','Build a rack low enough for a child to reach.','Hashirama kneels in the mud to judge the height. The first child to borrow one brings back an eel.'));
  }
  if(brother(H)&&y>=-15&&y<=-4){
    const bond=f['riverbank.bondState'];
    scene('sStones',H,'Flat on both sides',
      'Hashirama asks you to pick a stone. “Madara showed me how to skip one all the way across.” '+
      (dead('char_madara_uchiha')?'He lets his arm drop. “I miss him.”':
       bond==='broken'?'“Now even if I got it across, he’d think I was throwing it at him.”':
       bond==='secret_truce'?'“There’s a place we could still meet. I’d have to trust him.”':
       bond==='strained'?'“We both walked away. I keep thinking I should have looked back.”':
       '“When we met, we didn’t know each other’s names. I liked him.”'),
      choice('sSkip','Try the throw as Madara taught it.','The stone sinks on the third bounce. Hashirama gets his feet wet looking for another one the same shape.'),
      choice('sWeight','Ask what he would do if a scout followed him.','“Take the long way back. Keep the scout off our trail.” He puts the stone in your hand. “You sound like a sentry.”'));
  }
  if(brother(T)&&y>=-17&&y<=-4)scene('sMeasure',T,'A pace too far',
    'Tobirama stretches a wet line across a ditch. “I can cross in one jump. You?” '+
    (has('sDrag')?'He has picked the tree you used for your father’s sling.':has('sKnot')?'He has tied the same knot you spent a morning unpicking.':'He loosens the line. “Now do it carrying somebody.”'),
    choice('sPulley','Rig a sling. Make him be the casualty.','He keeps one boot in the water to slow you down. When the sling reaches the bank he asks you to show him the hitch.',{lesson:'stamina'}),
    choice('sFlood','Cut the line and let him show you his crossing.','He raises the water under your feet until you can step across. The far bank caves in. Neither of you can get back dry.',{lesson:'chakra_control'}));
  if(brother(T)&&y>-14&&y<=-2)scene('sBank',T,'The far bank',
    (has('sFlood')?'Tobirama has a plan to shore up the bank you washed away. ':has('sStand')?'Tobirama has measured how far a man can walk while one stick of incense burns. ':has('sFloat')?'Tobirama counts the lashings on a litter. ':'Tobirama draws two banks in the silt with a twig. ')+
    (has('sSkip')?'“So you tried the Uchiha throw. Would you trust the man who taught it to keep watch?”':'“If the Uchiha put a sentry there and we put one here, who wakes the boats?”'),
    choice('sBell','Run a single bell rope between both posts.','Tobirama jerks his end. You feel the tug before you hear the bell. “They could cut it,” he says. He asks for a second rope.'),
    choice('sSeparate','Keep two watches. Trade signals at first light.','He flashes a piece of tin. You answer too early. “Good. You’ve just found the one thing we have to teach both sides.”'));
  if(y>-6&&y<=-1){
    const lead=[K,I,T,H].find(brother);
    if(lead)scene('sCarry',lead,'The shoulder strap',
      (dead(B)?'Your father’s pack has come down from the rafters. ': 'The old patrol pack is coming apart. ')+
      (has('sKeep')?'There are names cut into the buckle too. ':has('sRack')?'Someone has hung it on the low rack. ':'A leather strap has snapped. ')+
      'Your brother has enough hide to mend one strap or make two smaller ones. “How old were you when you first carried this?”',
      choice('sAdult','Cut a strap long enough for an adult.','He fits it over his shoulder. You put the buckles out of a child’s reach.'),
      choice('sSmall','Make two slings for the medicine baskets.','You stitch a red cross into each one. The first basket goes out with clean bandages, the second with food.'));
  }
  if(y>=-2&&y<=1&&(f['pact.resolved']||y>-2)){
    const lead=[H,T,I,K].find(brother);
    if(lead)scene('sPact',lead,'An island light',
      (f['pact.uzushioDefenseGuaranteed']?'The island can call for fighters now. A light comes on across the strait for the first drill.':
       f['pact.success']===false?'The talks broke up. An island boat has come for its last passengers.':
       f['pact.type']==='partial'?'The pact covers trade. The island crew have to man their own watch.':
       'A lamp on an island boat swings through the fog.')+
      ' Your brother finds a child asleep in the coils of rope. “He wants to go with them.”',
      choice('sLanding','Teach him to answer from the landing.',has('sBell')?'The second rope reaches the landing. He pulls until the boat answers.':'You give him a square of polished tin. At dawn a flash comes back.'),
      choice('sShore','Walk him up to the sick tent. Ask where he can help.',has('sSmall')?'He finds the basket with the red cross and runs it down the line.':'The medic hands him the end of a bandage. He holds it very still.'));
  }
  if(y>=0&&y<=12){
    const lead=[T,H,I,K].find(brother);
    if(lead)scene('sSchool',lead,'The first lesson',
      'Your brother has borrowed a room to teach in. '+
      (has('sAdult')?'The old pack hangs high out of reach. ':has('sLanding')?'A child at the window is signalling with both hands. ':has('sShore')?'A child in the front row can already dress a wound. ':'A child has turned an upended bucket into a stool. ')+
      (has('sSeparate')?'Two children from opposite banks have brought the same signal flags. ':'A boy with a fan on his collar waits outside. ')+
      '“You take the first lesson. What do you need?”',
      has('sStand')&&choice('sTime','Light one stick of incense. Give them that long to bring a partner home.','One pair stays behind to help a smaller child. Your brother turns the incense in the bowl so it burns a little slower.',{support:true}),
      choice('sCrossing','Ask for a rope and a volunteer.',has('sPulley')?'The hitch holds. It takes the whole room to pull one pupil over the benches.':'The pupils try three knots before they can lift the bucket without spilling a drop.'),
      choice('sSeats','Have them teach each other the walk home.','The smallest pupil knows a shortcut under the fence. By the time the lesson ends every child has someone to walk with.',{lesson:'speed'}));
  }
  return scenes;
}
