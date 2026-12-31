/* ---------- crisis-kyuubi.js (v0.5.186): the night of the Nine-Tails (Year 62), first event on the crisis engine ----------
   Twelve moments of fifteen minutes. Left alone, the night ends as history tells it: Minato drives the masked man off, carries the fox
   out of the village and dies sealing it with Kushina. Everything the player or a missing actor changes shifts that result.
   The attacker stays "the masked man": nobody in the village knows more. Scenes are original to Shindai. */
(function(){
  'use strict';
  var MI='char_minato_namikaze',KU='char_kushina_uzumaki',HI='char_hiruzen_sarutobi',KA='char_kakashi_hatake',FU='char_fugaku_uchiha',SK='char_shikaku_nara',
    IN='char_inoichi_yamanaka',CH='char_choza_akimichi',TS='char_tsume_inuzuka',SH='char_shibi_aburame',HY='char_hiashi_hyuga',DA='char_danzo_shimura',IR='char_iruka_umino',GU='char_might_guy',NA='char_naruto_uzumaki',KON='village_konoha';
  function lead(X){return X.rank>=6?S.name:X.up(MI)?'Minato':X.up(HI)?'Hiruzen':'the council';}
  function M(k){var q=S.quests&&S.quests.stories&&S.quests.stories['canon-minato_namikaze'];return !!(q&&q[k]);} // what you two have lived through (his book)
  function K(list){var q=S.quests&&S.quests.stories&&S.quests.stories['canon-kushina_uzumaki'];return String(list).split(' ').some(function(k){return !!(q&&q[k]);});} // and what you and she have lived through (hers)
  function told(){return M('secret')&&(M('consent')||M('mother')||M('admit'));} // he asked her first, and then he told you
  function near(X){return X.f.near||told()||X.bond(KU)>=50||X.bond(MI)>=50;}
  function sealer(X){return X.up(MI)?MI:X.up(HI)?HI:null;}
  /* the child of the house (canonchild.js): three to seven years old, at home that night, with places of their own in it */
  function own(){return !!(window.CCHILD&&CCHILD.on()&&CCHILD.fam(KU)&&CCHILD.fam(MI));}
  function did(k){return own()&&CCHILD.is(k);}
  function tiny(){return S.age<=5;}
  function held(X){return X.up(KU)&&X.m.kushina>0;}

  CRISIS.register({
    id:'kyuubi',title:'🦊 The night of the Nine-Tails',village:KON,year:62,len:12,honor:'Shield of the Tenth of October',met:'the night of the Nine-Tails',
    logStart:'🦊 The tenth of October. A masked man has come for the Nine-Tails.',
    words:{aidLog:function(){return own()?'You keep very still and very small. Tonight that is a job too.':'You help where you stand: carrying the wounded, passing messages, digging.';}},
    clock:function(t){var m=21*60+t*15;return ('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2);},
    phases:[{from:0,n:'The birth',x:'In a guarded cave outside the village Kushina is giving birth, and the seal on the fox is at its weakest.'},
      {from:2,n:'The fox in the village',x:'The Nine-Tails stands among the houses. Every squad is fighting, digging or running.'},
      {from:7,n:'Beyond the wall',x:'The fight moves to the forest. What happens there decides who sees the morning.'},
      {from:10,n:'The seal',x:'The fox can be held for minutes, not hours. Someone has to seal it.'}],
    meters:{defence:{n:'🛡️ Defences',v:100,good:1},civ:{n:'🏘️ People safe',v:100,good:1},fox:{n:'🦊 Fox’s strength',v:100},mask:{n:'🌀 Attacker repelled',v:0,good:1},
      kushina:{n:'❤️ Kushina’s strength',v:100,good:1,hide:function(X){return !X.alive(KU)||!X.f.out;}}},

    fates:[MI,KU],news:function(line){ // a life that was not there still lives in its own history
      var kush=S&&WLEDGER.actorStatus(KU,S,61),f=S&&S.arc&&S.arc.f;
      return !S||!f?line:f.obitoSaved||kush&&kush.state==='dead'?null:line;},
    check:function(){
      if(S.age<(own()?3:6)&&!bjWho('kurama',61).you||wsDiverged()||(S.rogue&&S.rogue.active)||(S.arc&&S.arc.done&&S.arc.done.kyuubi))return null;
      var kush=WLEDGER.actorStatus(KU).available,who=bjWho('kurama',61);
      if(!kush||who.cid!==KU)return {title:'🌙 A quiet night in October',
        prevented:'🌙 The tenth of October passes without an attack. The Nine-Tails is not where a masked man was told to look for it, and Konoha never learns how close he came.',
        apply:function(X){settleHost(who);if(X.alive(MI))X.spare(MI,'The night of the Nine-Tails ended differently.');if(X.alive(KU))X.spare(KU,'The night of the Nine-Tails ended differently.');facts({attack:false,minato_alive:X.alive(MI),kushina_alive:X.alive(KU)});if(X.alive(MI))keepHokage(X);}};
      if(S.arc&&S.arc.f&&S.arc.f.obitoSaved)return {title:'🌙 A quiet night in October',
        prevented:'🌙 '+(S.ledger&&S.ledger.flags&&S.ledger.flags['kannabi.no_war']?'Because nobody was ever sent to Kannabi Bridge':'Because Obito came home from Kannabi Bridge')+', no masked man waits outside the birth chamber. Kushina holds her son until sunrise. Minato falls asleep in a chair with his cloak on.',
        apply:function(X){settleHost({host:'Kushina Uzumaki',cid:KU,vil:KON});X.spare(KU,'The night of the Nine-Tails ended differently.');if(X.alive(MI)){X.spare(MI,'The night of the Nine-Tails ended differently.');keepHokage(X);}facts({attack:false,minato_alive:X.alive(MI),kushina_alive:true});}};
      return {run:1};},

    intro:function(X){
      if(own())return 'It is a little after nine. Mrs. Okubo from downstairs is asleep in the chair. On the table there are three bowls with something on top of them.\n\nSomewhere outside the wall your mother is having a baby, in a cave with a bed in it. Your father is with her. You know about the guest in her tummy, or at least you know that there is something nobody wants to talk about.\n\nYou are '+S.age+'. The night has twelve moments. You can’t fight anybody. But you are small, and nobody looks out for somebody small.';
      return 'It is the tenth of October, a little after nine. Somewhere outside the wall Kushina Uzumaki is having a child, and only a few people know what that means for the fox sealed inside her.\n\n'+
        (X.rank>=6?'You are the Hokage. Whatever happens tonight happens on your watch.':X.rank>=5?'You are one of the people the village will look for if anything goes wrong.':X.rank>=2?'You are off duty. The lanterns are still lit in the market street.':'You should be in bed. The air feels wrong, and the dogs will not stop barking.')+
        '\n\nThe night has twelve moments. You cannot be everywhere, and the others will not wait for you.';},
    begin:function(X){X.f.out=0;X.say('Kushina is taken to the hidden chamber. '+(X.up(MI)?'Minato is holding the seal closed with both hands.':'Without Minato there, the seal has no second pair of hands.'));},

    actors:[
      {id:MI,n:'Minato',doing:function(X){var t=X.A.t;return t<2?'Holding Kushina’s seal':X.f.saved_ku===undefined&&t<3?'Racing to reach Kushina':t<4?'Turning the fox’s blast aside':X.m.mask<80&&t<7?'Fighting the masked man':t<7?'Moving the fox out of the village':t<10?'Holding the line beside Kushina':'Preparing the seal';}},
      {id:KU,n:'Kushina',doing:function(X){return !X.f.out?'In labour, guarded by ANBU':X.A.t<7?'Barely alive, away from the fighting':'Binding the fox with her chains';}},
      {id:HI,n:'Hiruzen',doing:function(X){return X.A.t<2?'Awake in his study, uneasy':X.A.t<7?'Driving the fox back with Enma’s staff':'Outside the barrier, looking for a way in';}},
      {id:FU,n:'Fugaku',doing:function(X){return X.A.t<2?'Walking the night patrol':X.f.police?'Leading the police to the shelters':'Held back in his district by council order';}},
      {id:SK,n:'Shikaku',doing:function(X){return X.A.t<2?'Asleep':X.f.command?'Running the defence from your plan':'Pinning debris and claws with shadows';}},
      {id:CH,n:'Chōza',doing:function(X){return X.A.t<2?'Closing his kitchen':'Holding up a collapsing street';}},
      {id:IN,n:'Inoichi',doing:function(X){return X.A.t<2?'At home':'Passing orders from mind to mind';}},
      {id:TS,n:'Tsume',doing:function(X){return X.A.t<2?'Trying to calm the kennels':'Finding people under the rubble';}},
      {id:HY,n:'Hiashi',doing:function(X){return X.A.t<2?'At the Hyūga compound':'Guiding squads around the worst of it';}},
      {id:KA,n:'Kakashi',doing:function(X){return X.A.t<2?'On ANBU duty, sent away from the chamber':'Kept behind a barrier with the younger shinobi';}},
      {id:IR,n:'Iruka',doing:function(X){return X.f.iruka?'Safe, and furious about it':X.A.t<2?'Home with his parents':'Looking for his parents';}},
      {id:DA,n:'Danzō',doing:function(X){return X.A.t<2?'Reading reports':X.f.police?'Taking notes on who disobeyed him':'Keeping the police away from the fox';}}],

    tick:function(t,X){
      if(X.f.subdued||X.f.plan==="sacrifice")return;
      if(t===1&&!(X.f.guard>=2)){ // the chamber falls unless both stands there succeeded
        X.f.out=1;X.m.kushina=X.f.guard?65:50;
        X.say(X.f.guard?'The masked man slips past you at the last moment. The fox is torn free, but Kushina is still breathing.':'The guards at the chamber are dead before anyone hears them. The fox is torn out of Kushina.','bad');
        X.say(X.f.warned?'Bells ring early, thanks to the warning. The first streets are already emptying.':'The Nine-Tails appears between the houses without any warning.','bad');
        X.add('civ',X.f.warned?-3:-12);X.add('defence',-10);return;}
      if(!X.f.out)return;
      if(t<7){ // inside the walls
        if(t===2&&X.up(MI)){X.f.saved_ku=1;X.say('Minato snatches his son and Kushina out of the masked man’s reach.'+(M('thread')?' The kunai he lands on has a red thread wound round its ring.':M('puppy')||M('glove')?' There’s a scrap of wrapping paper with a puppy on it in his sleeve. He hasn’t had time to take it out.':''));}
        if(t===3){
          if(X.up(MI))X.say('The fox gathers a blast at the Hokage monument. Minato makes it vanish and explode far beyond the wall.');
          else{X.add('defence',-22);X.add('civ',-16);X.say('Nobody can stop the blast. The upper terraces are gone.','bad');}}
        if((t===4||t===5)&&X.up(MI)&&X.m.mask<80){X.add('mask',42);X.say('Minato and the masked man trade blows faster than anyone can follow.');}
        var hold=NineDefense.tick(X);[HI,IN,TS,SH].forEach(function(id){if(X.up(id))hold+=id===HI?4:1;});
        X.add('defence',-Math.max(3,18-hold-(X.f.command?4:0)-(X.f.line||0)*3-(X.m.mask>=80?4:0)));
        X.add('civ',-Math.max(1,10-(X.f.police?4:0)-(X.f.evac||0)*2-(X.up(TS)?1:0)-(X.m.defence>40?2:0)));
        if(t===4&&!X.f.police)X.say('The council orders the Uchiha police to stay away from the fox. In the shelters people start asking where they are.','bad');
        if(X.m.defence<45&&X.roll()<0.35){var pool=[SK,CH,IN,TS,HY,SH].filter(X.up);if(pool.length){var id=pool[Math.floor(X.roll()*pool.length)];X.hurtActor(id,X.name(id)+' is carried from the front line.');}}
        if(X.m.mask>=80&&!X.f.free){X.f.free=1;X.add('fox',-15);X.say('The masked man’s hold on the fox is broken. He leaves with a promise to come back.');}
        if(t===6){
          if(X.up(MI)||(X.up(HI)&&X.m.defence>=35)){X.f.outside=1;X.say(X.up(MI)?'Minato drops a giant toad on the fox and vanishes with it. The village is suddenly quiet.':'Hiruzen’s staff throws the fox over the outer wall.');}
          else X.say('Nothing moves the fox out of the village.','bad');}
        if(t===5&&!X.f.iruka&&X.up(IR))X.say('A boy named Iruka is dragged away from the front, shouting for his mother and father.','bad');
        return;}
      if(!X.f.outside){X.add('civ',-7);X.add('defence',-7);}
      if(!X.f.free){X.add('fox',4);if(t===8)X.say('The fox’s eyes still carry the masked man’s pattern. It does not tire.','bad');}
      if(held(X)){X.add('fox',-10);X.add('kushina',X.f.steady?-3:-12);if(t===7)X.say('Kushina binds the fox with golden chains and raises a barrier nobody can cross.');}
      if(X.m.kushina<=0&&!X.f.ku_down&&X.alive(KU)){X.f.ku_down=1;X.say('Kushina’s chains flicker out.','bad');}
      if(t===10)X.say(sealer(X)===MI?'Minato looks at his son, then at his own hands.':sealer(X)===HI?'Hiruzen begins the seals for a technique he swore never to use.':'There is nobody left here who knows how to end this.');
    },
    over:function(X){return X.f.subdued||X.f.plan==='sacrifice'||X.f.guard>=2&&X.A.t>=2;},

    routes:[
      /* ---- the child of the house ---- */
      {id:'cc_kitchen',i:'🍚',t:'Stay up until they come home',place:'The kitchen',from:0,to:3,stages:[
        {x:'Mrs. Okubo is asleep with her knitting on her chest. Every dog in Konoha is barking, and none of them can say why. The soup in the pan has rings in it, although nobody has touched it.',ch:[
          {id:'pans',t:'Bang two pot lids together on the stairs',ok:function(X){X.f.warned=1;X.pts(4);return '“WHAT in the world—” Mrs. Okubo is awake. So is the first floor, and the ground floor, and the house next door. They stand in the street in their nightshirts and are just going to tell you off when the ground begins to shake.';}},
          {id:'knife',t:'Climb on the chair and fetch the knife with three points',ok:function(X){X.f.knife=1;X.pts(2);return 'You aren’t allowed to. You’ve been told so eleven times. It is cold and heavier than usual, and the paper on it is humming, very quietly, like somebody running.';}},
          {id:'okubo',t:'Pull Mrs. Okubo’s sleeve until she wakes up',ok:function(X){X.add('civ',3);X.pts(2);return '“Is it morning?” It isn’t. But she hears the dogs too, and she was young in a war once. She puts her shoes on without tying them, and fills two bottles with water. “Just in case, my duck,” says Mrs. Okubo.';}}]},
        {x:'The window goes red. The whole house jumps. The plates jump off the bowls, and the button rolls across the floor and under the stove.',ch:[
          {id:'button',t:'Crawl after the button',ok:function(X){X.pts(3);return 'You need a long arm for that. You lie on your tummy, right in under the stove, when the window comes in, all of it at once, and lies down on the chair where you were just sitting. You’ve got the button. It’s a good thing to be small.';}},
          {id:'table',t:'Get under the table with Mrs. Okubo',ok:function(X){X.add('civ',2);X.pts(2);return 'There’s only room for half of her. She puts the front half in, with you, and holds the wok over the rest. Something heavy lands on the wok. “Rude,” says Mrs. Okubo.';}},
          {id:'street',t:'Run out into the street. They must be out there',ok:function(X){X.wound(8);X.pts(2);X.f.seen=1;return 'Everybody is running one way, and you are running the other. Over the roofs there is something that you take for a hill at first. Hills don’t have nine tails. Somebody grabs you by the collar, carries you home and is gone again before you can say thank you.';}}]}]},

      {id:'cc_house',i:'🛏️',t:'There was a bang in the kitchen',place:'The kitchen',from:3,to:7,why:function(X){return X.up(MI)&&X.up(KU)&&X.f.saved_ku?'':'Nobody has come home.';},stages:[
        {who:MI,x:function(X){return 'Bang, like a wet towel. Your father is there. He’s carrying your mother in his arms, the way he carries you when you’re pretending to be asleep. She isn’t pretending. On top of her lies something in a blanket, and it’s yelling.\n\nHe lays them both in your bed. “Look who’s here,” says your mother. It’s hardly a voice at all. “It’s half past nine,” you say. “I KNOW,” says your father, and now you see that he’s crying, and that he’s also terribly angry, and that it isn’t about you.';},ch:[
          {id:'hand',t:'Take hold of Mum’s hand and don’t let go',ok:function(X){X.add('kushina',14);X.pts(4);X.relate(KU,{friendship:6,trust:8},'You held her hand while the village burned.');return 'It’s cold. You put it under your shirt, on your tummy, where it’s warmest. “Listen,” she says. “If he’s bad at eating, he’s got to try everything once. You too, you know.” You nod. She’s breathing a bit better. You breathe along with her, so that she won’t forget how it goes.';}},
          {id:'window',t:'“There’s a man on the water tower. He’s only got one eye.”',why:function(X){return did('window10')||X.f.seen?'':'You didn’t look outside';},ok:function(X){X.add('mask',20);X.pts(5);X.relate(MI,{trust:10,respect:8},'You told him where the man with one eye was standing.');return 'Your father turns round very slowly. “Which water tower?” You show him. He bends down and kisses you on the top of your head. “The best guard in Konoha,” he says. He says it to you, and he means it. Then there’s only a bit of yellow in the air.';}},
          {id:'dont',t:'“You mustn’t go away again.”',ok:function(X){X.add('kushina',8);X.add('civ',-3);X.pts(2);X.relate(MI,{friendship:6},'You asked him not to go, and he stayed for one breath.');return 'He stays. He stays for one whole breath, on his knees, with his forehead against yours. Outside a street falls down in that time, and he hears it. “I’ve got to show somebody out,” he says. “He’s broken our house.”';}}]},
        {who:MI,x:'He’s back before Mrs. Okubo has found her other shoe. One of his sleeves is gone. He puts his cloak round your mother, and picks up the bundle.\n\n“I need her once more,” he says to you. “Only she can hold him.” She’s already sitting up. She looks awful. She’s got her chin stuck out. “You stay here. I’ll fetch you at—”\n\nHe always says a time. He stops. He doesn’t say one.',ch:[
          {id:'under',t:'Crawl under the cloak and hold on tight',ok:function(X){X.f.near=1;X.f.inside=1;X.f.there=1;X.pts(6);return tiny()?'It’s dark in there, and it smells of leeks and ink. You hold on to her with your arms and your legs. You weigh about as much as a bag of rice. Neither of them has got time to count bags. Bang.':'You’re almost too big for it. You pull in your feet and make yourself as thin as a coat hook. “You’ve got heavy,” your father says to your mother. “I’ve had a BABY,” she says. Bang.';}},
          {id:'spoon',t:'Give Mum the wooden spoon. “So that you can hit him.”',ok:function(X){X.add('kushina',16);X.pts(4);X.f.stay=1;X.relate(KU,{friendship:10,trust:6},'You gave her the wooden spoon.');return 'She takes it. She looks at it as if it were a sword from an old story, and then she sticks it in her belt. “NOW he’s in for it,” says your mother, and for a moment her voice is as loud as it ought to be. Bang. The bed’s still warm.';}},
          {id:'stay',t:'“I’ll stay here. I’ll look after the pot.”',ok:function(X){X.f.stay=1;X.pts(3);X.relate(MI,{trust:8},'You said that you would look after the pot.');return '“Thank you,” says your father. He says it as he’d say it to a grown-up who’s relieved him at his post. He holds up his hand, and then he doesn’t know how many fingers. So he just leaves it there, open. You put yours against it. Bang.';}}]}]},

      {id:'cc_cellar',i:'🕯️',t:'Go down into the cellar with Mrs. Okubo',place:'The cellar of the house',from:4,to:12,why:function(X){return X.f.there?'You aren’t at home any more.':'';},stages:[
        {x:'Eleven people, a cat and nine jars of pickles. A candle. Whenever there’s a bang above, dust falls into the pickles. A small girl from the ground floor is crying without any noise, with her mouth wide open.',ch:[
          {id:'leek',t:'Sing the song about the leek',ok:function(X){X.add('civ',3);X.pts(3);return 'It’s a very silly song, and you’ve got a very high voice. On the third verse somebody joins in, quite deep, from the corner with the pickles. On the seventh they’re all singing. It has got only four verses. They’re making up the rest.';}},
          {id:'door',t:'Sit on the bottom step, facing the door',ok:function(X){X.pts(3);return 'Somebody’s got to do it. You’ve got nothing in your hand, and you’re '+S.age+', and you look so grim that a grown man with a poker sits down behind you and not in front.';}}]},
        {x:'It’s gone quiet up there. It isn’t the good kind of quiet. Mrs. Okubo has got her arm round you. She hasn’t said for a long time that everything will be all right.',ch:[
          {id:'home',t:'Go upstairs and put the plates back on the bowls',ok:function(X){X.pts(3);X.f.plates=1;return 'There’s glass everywhere. You go on tiptoe. Three bowls, two plates. You put the button on the smallest. There. If anybody comes now, they’ll see at once that somebody’s been waiting.';}},
          {id:'lap',t:'Put your head in her lap',ok:function(X){X.pts(1);return 'She’s soft, and she smells of wool. She hums something that she sang to somebody else a long time ago. You don’t fall asleep. You only shut your eyes so as not to see her face.';}}]}]},

      {id:'cc_forest',i:'🌲',t:'You are in the wet grass, and nobody has seen you',place:'The clearing',from:7,to:11,why:function(X){return !X.f.there?'You aren’t there.':'';},stages:[
        {x:function(X){return 'You let go of the cloak. The grass is wet and up to your chin. In front of you there are golden chains, as thick as trees, and inside them there’s the guest.\n\nYou know him straight away. He’s bigger than the tower. '+(did('kept')||did('told')?'You once drew a picture of him. You got the teeth right.':'So that’s who was growling.')+'\n\nYour mother’s on her knees with her back to you. Your brother’s lying on a flat stone, all on his own, and yelling.';},ch:[
          {id:'altar',t:'Crawl under the chains to the baby',ok:function(X){X.f.claw=1;X.f.moved=1;X.pts(7);if(!tiny())X.wound(8);X.relate(KU,{trust:15},'You took your brother off the stone.');return 'The chains hang a hand’s breadth above the grass. Nobody can get through there. '+(tiny()?'Nobody who’s bigger than you.':'You leave some skin and half your shirt behind, but you get through.')+' You pull him down off the stone by his blanket and roll with him into a hole between two roots, where it smells of mushrooms.\n\nThen the claw comes down. It breaks the stone in two. There’s nobody on it. You hear your father shout your name, and you’ve never heard him shout before.';}},
          {id:'back',t:'Run to Mum and hold her up from behind',ok:function(X){X.f.steady=1;X.add('kushina',26);X.pts(6);X.relate(KU,{friendship:10,trust:15},'You held her up from behind.');return 'When she’s kneeling, you’re exactly as tall as her back. You lean against it with everything you’ve got. She flinches. Then she knows who it is, without turning round. “I’ll shout at you TOMORROW,” says your mother through her teeth. “For a whole HOUR, you know.” The chains turn from yellow to gold.';}},
          {id:'talk',t:'“YOU PROMISED TO BEHAVE!”',why:function(){return did('behave')||did('hungry')||did('knocked')?'':'You two have never been introduced';},ok:function(X){X.add('fox',-16);X.pts(6);return 'Two eyes as big as gates look for you in the grass, and find you. It gets quite quiet. '+(did('hungry')?'“YOU,” says a voice that you hear in your tummy. “YOU ASKED IF I WAS HUNGRY.”':'“YOU,” says a voice that you hear in your tummy. “THE CHEEKY ONE.”')+' Nobody can say afterwards how long he looks at you. But he’s forgotten to pull, and your mother hasn’t forgotten anything. The chains go tight with a crack.';}}]},
        {x:'Now they’ve both seen you. Nobody tells you off. It’s the worst thing that could have happened. Your mother’s breathing as if she’d run up every stair in the tower.',ch:[
          {id:'altar2',t:'Get the baby off that stone',hide:function(X){return !!X.f.claw;},ok:function(X){X.f.claw=1;X.f.moved=1;X.pts(6);return 'He’s slippery, and he’s heavier than Frog. You’ve got him by the blanket. You both fall backwards into the ferns, and the wind of something enormous goes over your heads. “GOT him!” you shout. It’s the first thing that you’ve ever caught.';}},
          {id:'back2',t:'Hold Mum up',hide:function(X){return !!X.f.steady;},ok:function(X){X.f.steady=1;X.add('kushina',22);X.pts(5);return 'You push your shoulder against her back. You’re a very small wall. She leans on you, just a bit, as much as one can lean on something like that. It’s enough for the next breath, and then for the one after it.';}},
          {id:'dowant',t:'“I DO want him! I only said that!”',hide:function(){return !did('badbye');},ok:function(X){X.add('kushina',14);X.pts(4);CCHILD.mark('forgiven0');X.relate(KU,{friendship:14},'You took it back in time.');return 'You didn’t know that it could be this heavy, a thing that you’ve said. Your mother turns her head. There’s blood on her chin. She’s grinning so widely that you can count her teeth. “TOLD you,” she croaks. “Told you, ya KNOW.”';}},
          {id:'sing',t:'Sing to the baby, so that he stops being afraid',ok:function(X){X.add('kushina',8);X.pts(3);return 'The song about the leek. It’s the only one you’ve got. He does stop. Your father, who’s holding eleven seals in his head, joins in on the second verse without noticing.';}}]}]},

      {id:'chamber',i:'🕯️',t:'Guard the birth chamber',place:'A cave outside the wall',from:0,to:2,secret:1,
        why:function(X){return S.age<12?'You are too young to be told.':X.rank>=5||S.anbu||S.clan==='clan_uzumaki'||S.clan==='clan_namikaze'||X.bond(KU)>=40||X.bond(MI)>=40||told()||stTeam(MI)?'':'Only Jōnin, ANBU and people close to Minato or Kushina know where it is.';},
        stages:[
          {x:'The midwife waves you in. The seal on Kushina’s belly crawls like ink in water. Outside, one of the guards has stopped answering.',ch:[
            {id:'names',t:'“SHOUT, Kushina! What did they call you?”',hide:function(){return !K('caughtit roomfortwo prettywhenloud redhothabanero withhername');},ok:function(X){X.f.guard=1;X.pts(4);X.relate(KU,{friendship:10,trust:8},'You let her shout on the night Naruto was born.');return '“TOMATO!” yells Kushina. The lamp has gone out. “VESSEL! HABANERO!” One can hear it through four yards of rock. Out there, somebody who can walk through walls has just wanted to come in without a sound, and he gives such a start that he treads on a guard’s foot. The guard shouts too. “WHO’S there?”';}},
            {id:'sense',t:'Close your eyes and search for who is out there',why:function(X){return X.skill('sense')?'':'Needs a sensory technique or eye bloodline';},ok:function(X){X.f.guard=1;X.pts(3);return 'One presence too many, standing exactly where a wall should be. You shout, and the guards turn in time.';}},
            {id:'seal',t:'Paint a second barrier around the bed',why:function(X){return X.skill('seal')?'':'Needs a sealing technique';},ok:function(X){X.f.guard=1;X.pts(3);X.relate(KU,{friendship:8,trust:10},'You drew a barrier around her bed on the night Naruto was born.');return 'The barrier closes with a sound like a held breath. Kushina grins at you between contractions. “Nice line work, you know.”';}},
            {id:'door',t:'Stand in the doorway',stat:'perception',dc:42,ok:function(X){X.f.guard=1;X.pts(2);return 'You see the air twist before the man steps out of it. Your kunai is already moving.';},bad:function(X){X.wound(15);return 'He walks through you as if you were smoke, and something hits you from behind.';}}]},
          {x:function(X){return X.f.guard?'The masked man stands in the chamber with one red eye fixed on Kushina. He seems surprised to find you still on your feet.':'You wake on the stone floor. The masked man already has the newborn in one hand.';},ch:[
            {id:'fight',t:'Drive him out of the chamber',fight:{name:'The masked man',tier:'S',adj:4,lv:78,title:'🌀 The masked man'},ok:function(X){X.f.guard=(X.f.guard||0)+1;X.m.mask=100;X.f.free=1;X.pts(9);X.relate(MI,{friendship:15,trust:25,respect:20},'You stopped the masked man at the chamber door.');X.relate(KU,{friendship:20,trust:25},'You stopped the masked man at the chamber door.');
              return X.f.guard>=2?'He touches the mask, finds it cracked, and folds away into nothing. Minato’s hands close the seal. The fox stays where it is.':'You beat him back into the dark, but the seal is already open.';},bad:function(X){return NineDefense.result(X,false);}},
            {id:'child',t:'Get the baby out',stat:'speed',dc:45,ok:function(X){X.f.near=1;X.pts(4);X.relate(MI,{friendship:12,trust:18},'You carried his son out of the chamber.');return 'You take the child and do not stop running until Minato appears in front of you.';},bad:function(X){X.f.near=1;X.pts(1);return 'Minato gets there first, in a flash of yellow. “Go,” he says. “Warn them.”';}}]}]},

      {id:'patrol',i:'🏮',t:'Find out why the night feels wrong',place:'The market street',from:0,to:2,stages:[
        {x:'Dogs bark in every kennel. An old woman has stopped sweeping and is staring at the hills.',ch:[
          {id:'alarm',t:'Raise the alarm on instinct',stat:'willpower',dc:32,ok:function(X){X.f.warned=1;X.pts(4);return 'You hammer on doors until people come out to shout at you. When the ground shakes, they are already in the street.';},bad:function(X){X.pts(1);return 'A tired Chūnin sends you home. You keep one family awake, at least.';}},
          {id:'family',t:'Take your own family to the shelter first',ok:function(X){X.f.family=1;X.pts(1);(S.family||[]).forEach(function(f){if(f.alive)f.rel=clamp((f.rel||0)+6,-100,100);});return 'They grumble all the way down the stairs. Later nobody will mention the grumbling.';}},
          {id:'nose',t:'Follow the wrong feeling to its source',why:function(X){return X.skill('sense')?'':'Needs a sensory technique or eye bloodline';},ok:function(X){X.f.warned=1;X.f.near=1;X.pts(5);return 'You find two dead ANBU by the north path and send up a flare. You also know now where the chamber was.';}}]}]},

      {id:'line',i:'⚔️',t:'Hold the line against the fox',place:'The burning quarter',from:2,to:7,
        why:function(X){return X.rank<2?'Only graduated shinobi are allowed near the front.':'';},stages:[
        {x:'A tail as wide as a street comes down where a tea house used to be. Jōnin scatter. Someone has to make it look the other way.',ch:[
          {id:'bait',t:'Draw its eyes and run',stat:'speed',dc:38,ok:function(X){X.f.line=1;X.pts(4);return 'It follows you for six rooftops. Behind you forty people cross the open street.';},bad:function(X){X.f.line=1;X.pts(2);X.wound(22);return 'It follows you for two rooftops. You do not remember the third.';}},
          {id:'wall',t:'Raise walls of earth in its path',why:function(X){return X.skill('earth')?'':'Needs an earth technique';},ok:function(X){X.f.line=2;X.add('defence',6);X.pts(5);return 'The first wall breaks. So does the second. The third one holds long enough.';}},
          {id:'hit',t:'Hit it with everything you have',stat:'ninjutsu',dc:46,ok:function(X){X.f.line=2;X.add('fox',-8);X.pts(5);return 'It turns its head. For a moment the most dangerous creature alive is annoyed with you personally.';},bad:function(X){X.f.line=1;X.pts(2);X.wound(28);return 'It does not even notice. The wind from its claw throws you through a fence.';}}]},
        {x:'Hiruzen lands beside you in old armour, Enma already a staff in his hands. “Together,” he says. “On my count.”',ch:[
          {id:'push',t:'Push with Hiruzen',why:function(X){return X.up(HI)?'':'Hiruzen is not here';},stat:'strength',dc:40,ok:function(X){X.f.line=(X.f.line||0)+1;X.add('defence',8);X.pts(4);X.relate(HI,{friendship:8,respect:15},'You pushed the fox back together.');return 'The staff grows as long as a road. The fox slides backwards through three empty blocks.';},bad:function(X){X.pts(2);X.wound(12);X.relate(HI,{respect:6});return 'You slip. Hiruzen does not. He says nothing about it.';}},
          {id:'carry',t:'Pull the wounded out while others push',ok:function(X){X.add('civ',4);X.pts(3);return 'You go back in four times. On the fourth, somebody pulls you out.';}}]}]},

      {id:'evac',i:'🏠',t:'Get people to the shelters',place:'The eastern streets',from:2,to:9,stages:[
        {x:'The shelter stairs are jammed. People at the back are pushing, and people at the front are falling.',ch:[
          {id:'voice',t:'Take charge of the stairs',stat:'willpower',dc:28,ok:function(X){X.f.evac=1;X.add('civ',5);X.pts(3);return 'You find the voice your mother uses. Two lines, hands on shoulders, children in the middle.';},bad:function(X){X.f.evac=1;X.pts(1);return 'Nobody listens, so you lift people one at a time instead.';}},
          {id:'second',t:'Open a second way in',stat:'intelligence',dc:36,ok:function(X){X.f.evac=2;X.add('civ',6);X.pts(4);return 'The old storm drain comes out behind the shelter. You remember it from a game you once played here.';},bad:function(X){X.f.evac=1;X.pts(1);return 'The drain is flooded. You lose time, and go back to the stairs.';}},
          {id:'sailor',t:'Strike up the rude song about the sailor',hide:function(){return !K('singingsack itwasabear redhothabanero');},ok:function(X){X.f.evac=2;X.add('civ',8);X.pts(5);return 'It’s got a chorus that everybody knows and nobody admits to. By the second line there’s an old woman joining in. By the third one they’re going down the stairs in time to it, left, right, left, and nobody’s falling over anybody any more. There’s a baker right at the back who’s singing second voice.';}},
          {id:'blink',t:'Carry them across yourself, one flicker at a time',why:function(X){return X.skill('swift')||X.skill('space')?'':'Needs a Body Flicker or space-time technique';},ok:function(X){X.f.evac=2;X.add('civ',8);X.pts(5);return 'You stop counting at thirty. Your hands shake so badly that a child holds them still for you.';}}]},
        {x:'A row of houses has come down. Someone is knocking under the beams: three knocks, a pause, three knocks. The front is getting closer.',ch:[
          {id:'dig',t:'Dig, whatever happens',stat:'strength',dc:34,excl:'rubble',ok:function(X){X.f.evac=(X.f.evac||0)+1;X.add('civ',5);X.pts(4);return 'A father, two girls and a very angry cat. The house settles flat a minute later.';},bad:function(X){X.pts(2);X.wound(14);return 'You reach one of them. The knocking stops before you reach the others.';}},
          {id:'leave',t:'Mark the place and take the people you have to safety',excl:'rubble',ok:function(X){X.add('civ',7);X.f.left=1;X.pts(3);return 'Sixty people reach the shelter. You think about the three knocks for a long time.';}}]}]},

      {id:'academy',i:'🎒',t:'Look after the Academy children',place:'The Academy cellar',from:2,to:7,
        why:function(X){return S.age<=16||X.rank<=2||X.post('academy')?'':'The Academy is in the care of younger shinobi. You are needed elsewhere.';},stages:[
        {x:'Forty children in a cellar. The lamp swings with every impact. A boy with a scar across his nose is trying to get past the teacher to the door. “My mum and dad are out there!”',ch:[
          {id:'promise',t:'Promise Iruka you will look for his parents',why:function(X){return X.up(IR)?'':'Iruka is not here';},ok:function(X){X.f.iruka=1;X.pts(3);WLEDGER.promise('kyuubi_iruka',IR,'look for Iruka’s parents on the night of the fox');X.relate(IR,{friendship:10,trust:8},'You promised to look for his parents.');return 'He looks at you for a long time, then sits down with his back against the door. “You promised.”';}},
          {id:'story',t:'Tell them all a story, loudly',stat:'willpower',dc:26,ok:function(X){X.f.iruka=1;X.add('civ',4);X.pts(3);return 'It has a stupid frog in it. By the third impact they are correcting you on the details, and nobody has run.';},bad:function(X){X.pts(1);return 'Your voice cracks halfway. A small girl takes over and does it better.';}}]},
        {x:function(){var L=WLEDGER.ensure(S).promises.kyuubi_iruka;return L?'The impacts are moving away. If you want to keep your promise to Iruka, it has to be now.':'The impacts are moving away. The teacher asks for someone to check the street.';},ch:[
          {id:'search',t:'Go out and look for Iruka’s parents',why:function(){return WLEDGER.ensure(S).promises.kyuubi_iruka?'':'You made no such promise';},ok:function(X){X.f.umino=1;X.pts(4);X.wound(10);return 'You find them where the line was thinnest. They did not run. His mother’s last words were a message, and you repeat them all the way back so you will not lose one.';}},
          {id:'stay',t:'Stay with the children',ok:function(X){X.add('civ',3);X.pts(2);return 'You stay until every one of them has fallen asleep on someone else’s shoulder.';}}]}]},

      {id:'hunt',i:'🌀',t:'Hunt the masked man',place:'The rooftops',from:2,to:7,
        why:function(X){return X.f.free?'He is already gone.':X.rank<3?'Needs Chūnin rank or higher.':S.level<35?'Needs level 35 to face him alone.':'';},stages:[
        {x:'Someone is directing the fox. You can see it in how it moves. On a rooftop a single red eye watches the village burn.',ch:[
          {id:'duel',t:'Attack him head-on',fight:{name:'The masked man',tier:'S',adj:0,lv:72,title:'🌀 The masked man'},ok:function(X){X.add('mask',70);X.pts(7);X.relate(MI,{respect:15,trust:8},'You fought the masked man on the rooftops.');return 'His arm hangs wrong and the fox stumbles. Whatever joins them is close to breaking.'+NineDefense.result(X,true);},bad:function(X){return NineDefense.result(X,false);}},
          {id:'study',t:'Watch him first and learn the trick',stat:'intelligence',dc:44,ok:function(X){X.add('mask',45);X.pts(5);return 'He has to become solid to touch anything. You send the word on, and everyone who meets him tonight will strike second.';},bad:function(X){X.add('mask',8);X.pts(1);return 'He notices you noticing, and is gone.';}}]},
        {x:'He has moved to the water tower, breathing hard. He has not looked back yet.',ch:[
          {id:'break',t:'Break his hold on the fox with a seal',why:function(X){return X.skill('seal')?'':'Needs a sealing technique';},ok:function(X){X.add('mask',60);X.pts(6);return 'The tag lands between his shoulders. Across the village the fox’s eyes turn back to their own colour.';}},
          {id:'press',t:'Give him no time to recover',stat:'speed',dc:44,ok:function(X){X.add('mask',45);X.pts(5);return 'Three exchanges and he is bleeding on somebody’s washing line. He has a schedule, and you are ruining it.';},bad:function(X){X.add('mask',15);X.pts(2);X.wound(16);return 'He lets you tire, then sends you down four floors.';}}]}]},

      {id:'police',i:'👁️',t:'Free the Uchiha police to act',place:'The police headquarters',from:2,to:8,
        why:function(X){return !X.up(FU)?'Fugaku is not there to lead them.':S.clan==='clan_uchiha'||X.rank>=5||X.post('clan_head')||X.bond(FU)>=35?'':'Only Uchiha, Jōnin, clan heads and friends of Fugaku would be let in.';},stages:[
        {x:'Two hundred trained officers stand in a courtyard, watching their village burn. Fugaku holds a council order to protect the district and go nowhere near the fox. “They think it was one of us,” he says. “If I obey, they will be sure of it by morning.”',ch:[
          {id:'defy',t:'“Then don’t obey. I’ll put my name under it.”',excl:'police',ok:function(X){X.f.police=1;X.f.defied=1;X.pts(5);X.relate(FU,{friendship:15,trust:20,loyalty:10},'You signed your name under his refusal.');X.relate(DA,{friendship:-10,resentment:20},'You broke a council order on the night of the fox.');S.rep-=2;return 'He hands you the brush. Then he opens the gate himself, and two hundred pairs of sandals hit the road.';}},
          {id:'council',t:'Make the council change the order',stat:'intelligence',dc:42,excl:'police',ok:function(X){X.f.police=1;X.pts(6);X.relate(FU,{friendship:10,trust:12,respect:10},'You changed the council’s mind.');return 'You ask Danzō to repeat the order in front of the wounded. He does not. Homura signs the new one.';},bad:function(X){X.pts(1);X.relate(FU,{trust:4});return 'They let you finish speaking. The order stands.';}},
          {id:'obey',t:'“Follow the order. Guard your own.”',excl:'police',ok:function(X){X.f.obeyed=1;X.pts(1);X.relate(FU,{trust:-8},'You told him to stay behind the gate.');return 'Fugaku folds the paper into four. The district does not lose a single window, and everyone will notice that.';}}]}]},

      {id:'hospital',i:'🩺',t:'Work at the hospital',place:'Konoha hospital',from:2,to:11,
        why:function(X){return X.skill('medic')||(S.stats.intelligence||0)>=40?'':'Needs a healing technique or intelligence 40.';},stages:[
        {x:'Stretchers line both sides of the corridor. The head nurse gives you a coloured ribbon for each patient. Red goes first. There are not enough hands for red.',ch:[
          {id:'heal',t:'Heal until you drop',why:function(X){return X.skill('medic')?'':'Needs a healing technique';},ok:function(X){X.add('civ',9);X.pts(5);Object.keys(X.A.st).slice(0,1).forEach(function(id){delete X.A.st[id];X.say(X.name(id)+' walks out of the ward again, against advice.');});return 'Eleven red ribbons become yellow. You sit down on the floor and cannot remember sitting down.';}},
          {id:'sort',t:'Sort the wounded',stat:'intelligence',dc:34,ok:function(X){X.add('civ',6);X.pts(4);return 'You tie the ribbons and do not look at faces. Every surgeon has the right patient at the right time.';},bad:function(X){X.add('civ',2);X.pts(1);return 'You give a red ribbon to a boy who only looks bad, and a yellow one to a man who does not wake up.';}}]},
        {x:'A runner has blood to the elbows. “There’s a woman outside the wall, and the fox was torn out of her. Is there anyone here who can do anything at all?”',ch:[
          {id:'kit',t:'Take the surgical kit and go',why:function(X){return !X.alive(KU)?'It is too late for her':X.skill('medic')?'':'Needs a healing technique';},ok:function(X){X.f.steady=1;X.f.near=1;X.add('kushina',30);X.pts(6);X.relate(KU,{friendship:15,trust:20},'You kept her heart beating in the forest.');return 'You work on your knees in the wet leaves. Her pulse is a thread, then a string. “Don’t you dare let go,” she says, as if you were the one dying.';}},
          {id:'teach',t:'Tell the runner exactly what to do',stat:'intelligence',dc:44,ok:function(X){X.f.steady=1;X.add('kushina',12);X.pts(3);return 'You make her repeat it twice. She repeats it all the way to the gate.';},bad:function(X){X.pts(1);return 'She forgets the third step. You find out in the morning.';}}]}]},

      {id:'command',i:'🗺️',t:'Take charge of the defence',place:'The signal tower',from:2,to:7,
        why:function(X){return X.rank>=5||X.post('clan_head')||X.post('council')||X.post('advisor')||S.clan==='clan_nara'&&X.rank>=3?'':'Needs Jōnin rank, a seat of authority, or a Nara Chūnin’s reputation.';},stages:[
        {x:'Six squad leaders are shouting six different things into the same radio. Inoichi looks at you. “I can put one voice in everyone’s head. Give me one voice.”',ch:[
          {id:'ring',t:'Pull back and hold a tight ring around the shelters',excl:'plan',ok:function(X){X.f.command=1;X.add('civ',8);X.add('defence',-6);X.pts(5);return 'You give up nine streets and not one shelter. People will argue about the nine streets for years.';}},
          {id:'push',t:'Throw everything at driving it to the wall',excl:'plan',ok:function(X){X.f.command=1;X.f.line=(X.f.line||0)+1;X.add('defence',10);X.add('civ',-5);X.pts(5);return 'It costs you, block by block. But the fox is moving, and it is moving the right way.';}},
          {id:'trap',t:'Prepare sealing teams along its path',why:function(X){return X.skill('seal')?'':'Needs a sealing technique';},excl:'plan',ok:function(X){X.f.command=1;X.f.teams=1;X.add('fox',-12);X.pts(6);return 'Twenty pairs of hands draw the line you described. The fox walks over it and grows heavier with every step.';}}]}]},

      {id:'forest',i:'🌲',t:'Follow the fox beyond the wall',place:'The northern forest',from:7,to:10,
        why:function(X){return !X.f.outside?'The fox never left the village.':X.rank<3&&!near(X)?'Needs Chūnin rank, or someone who will let you through.':'';},stages:[
        {x:'The barrier is a wall of red light. Inside, golden chains hold the fox to the ground. They come from a woman who is kneeling because she cannot stand.',ch:[
          {id:'knock',t:'Knock on the barrier. Twice',hide:function(X){return !held(X)||!K('somebodysknocked knocklouder knockedonatree ifheknocks');},ok:function(X){X.f.near=1;X.f.inside=1;X.add('kushina',10);X.pts(5);X.relate(KU,{friendship:12,trust:15},'You knocked, that night. She opened.');return 'Tock. Tock. One can hardly hear it, with all that roaring. She’s got her back to you, she’s on her knees, she’s holding on to a mountain with both hands.\n\nHer head’s come up. “Come IN, then!” yells Kushina. There’s a hole in the wall of light, it’s exactly your size. “And take your SHOES off!” She’s laughing. There’s blood on her teeth.';}},
          {id:'in',t:'Call to Kushina to let you in',why:function(X){return held(X)&&near(X)?'':'She does not know you well enough to risk it';},ok:function(X){X.f.near=1;X.f.inside=1;X.pts(4);X.relate(KU,{friendship:8,trust:15},'She opened the barrier for you.');return 'The light parts by the width of one person. “Quick,” she says. “And don’t look at it. It likes that.”';}},
          {id:'read',t:'Read the barrier and slip through',why:function(X){return X.skill('seal')||X.skill('space')?'':'Needs a sealing or space-time technique';},ok:function(X){X.f.near=1;X.f.inside=1;X.pts(4);return 'There is a gap where an Uzumaki barrier always has one. You were told about it once. You never thought you would need it.';}},
          {id:'edge',t:'Weaken the fox from outside',stat:'ninjutsu',dc:40,ok:function(X){X.f.near=1;X.add('fox',-10);X.pts(3);return 'It is like throwing stones at weather. But the weather turns its head, and the chains bite deeper.';},bad:function(X){X.pts(1);X.wound(12);return 'The barrier throws your own technique back at you.';}}]},
        {x:'Kushina is failing. Every breath takes some gold out of the chains. The baby is crying on a small stone altar.',ch:[
          {id:'noise',t:'“Do it with NOISE, Kushina!” Bawl along with her',hide:function(X){return !held(X)||!K('withwhatonesgot takeyourshoesoff threehundrednames sixteenhours thequietestfight');},ok:function(X){X.f.steady=1;X.add('kushina',26);X.pts(5);X.relate(KU,{friendship:14,trust:14},'You bawled along with her that night.');return 'She’s staring at you. Then she’s breathed in, it goes right down to her soles. “AUNT REN!” she’s yelling at the fox. “UNCLE SHIO! YOU TAKE YOUR PAWS OFF MY SON, THERE ARE THREE HUNDRED OF US!” You’re bawling the names with her, you know them all. With every one there’s a new link in the chain. The fox has laid its ears back.';}},
          {id:'give',t:'Give her your own chakra',stat:'chakra_reserve',dc:36,ok:function(X){X.f.steady=1;X.add('kushina',28);X.pts(5);X.wound(15);X.relate(KU,{friendship:15,trust:20},'You gave her your chakra when hers ran out.');return 'It goes out of you like water down a drain. The chains turn from yellow to gold again.';},bad:function(X){X.add('kushina',10);X.pts(2);X.wound(25);return 'She takes a little, then pushes your hand away. “Keep some. You’ll need to walk home.”';}},
          {id:'altar',t:'Stand between the fox and the child',ok:function(X){X.f.claw=1;X.pts(4);X.relate(MI,{friendship:8,trust:15,respect:10},'You stood in front of his son.');return 'You cannot stop that claw. Everyone here knows it, including the claw. You stand there anyway.';}}]}]},

      {id:'rite',i:'🌑',t:'Decide how the fox is sealed',place:'The clearing',from:10,to:12,
        why:function(X){return !X.f.near?'You are not close enough to have a say in this.':'';},stages:[
        {who:MI,when:function(X){return !own()&&sealer(X)===MI&&(M('introduced')||X.bond(MI)>=40);},x:function(X){return 'Minato has laid his son in the grass. He’s got one hand on the seal. '+(M('tap')||M('twoAgain')?'With the other one he’s tapping on his knee, without noticing it.':'The other one doesn’t know where to go.')+'\n\nHe’s humming. '+(M('song')||M('low')||M('gap')||M('privacy')?'Five notes. You know where it stops.':'Five notes, and then he stops, as if there were a stair missing.')+'\n\n“I’m the fastest man in the world,” he says without looking up. “I was still too late tonight.”';},ch:[
          {id:'sixth',free:1,t:'Hum the sixth note',hide:function(){return !(M('low')||M('song')||M('privacy'));},ok:function(X){X.relate(MI,{friendship:14,trust:10},'You gave him the sixth note on the night of the fox.');X.add('kushina',4);return 'The lowest one, once more. The baby stops crying. It’s so quiet for a moment that even the fox pricks up its ears.\n\n“That was it,” says Minato. “It was that EASY?” He laughs, with wet eyes. Then he hums it all the way through, for his son, from the beginning to the end.';}},
          {id:'tap',free:1,t:'Tap twice on the stone. Wait',hide:function(){return !(M('tap')||M('twoAgain'));},ok:function(X){X.f.waited=1;X.add('fox',-6);X.relate(MI,{trust:16},'Two taps. He waited, that night.');return 'His hand stops. All his life he’s only ever stopped for this.\n\nOne breath. Two. Kushina pulls the chains tight again. The fox goes down on one knee. “If I hadn’t waited,” says Minato slowly, “I’d have started too early.” He looks at you. “You’ve been saving that up since the training ground.”';}},
          {id:'name',free:1,t:'“Say her name. You asked me to remind you.”',hide:function(X){return !(M('herName')||M('secret'))||!X.alive(KU);},ok:function(X){X.relate(MI,{friendship:12,trust:12},'You reminded him to say her name.');X.relate(KU,{friendship:10},'You reminded him to say her name.');X.add('kushina',6);return '“Kushina,” says Minato.\n\nShe lifts her head. There’s blood on her chin, and she’s beaming. “TOOK you long enough, you know!” she yells across the clearing. “I thought you were going to count seals at me until I died!”';}},
          {id:'home',free:1,t:'“You weren’t too late. You’re here.”',ok:function(X){X.relate(MI,{friendship:8,trust:6},'You told him that he wasn’t too late.');return 'He doesn’t answer at once. He pulls the blanket up over the small feet, first one and then the other. “'+(M('goHome')?'You once wished me permission to go home before the work is finished,” he says. “I think about that a lot.”':'I’d have liked to find out how much he eats,” he says.');}}]},
        {who:MI,when:function(X){return own()&&sealer(X)===MI;},x:'Your father squats down in front of you. He’s the fastest man in the world, and he does it quite slowly.\n\nHe wipes something off your cheek with his thumb. “You were supposed to stay at home,” he says. “So were you,” you say. He laughs. It sounds as if it hurt somewhere.',ch:[
          {id:'cc_six',free:1,t:'Hold up six fingers. “It isn’t six yet. You’ve still got time.”',ok:function(X){X.relate(MI,{friendship:10,trust:10},'You held up six fingers that night.');X.add('kushina',4);return 'He looks at your fingers. He looks at them as if he had to learn them by heart. Then he takes your hand and holds it against his face, all six of them. “I’m on my way,” says your father into your hand.';}},
          {id:'cc_late',free:1,t:'“You aren’t ALWAYS late. I only said that.”',hide:function(){return !(did('lateword')||did('cruel')||did('shut'));},ok:function(X){X.relate(MI,{friendship:16,trust:8},'You took it back, that night in the clearing.');CCHILD.mark('madeup');return '“I am, though,” he says. “I’m always late. You were always right.” He pulls you in, with one arm, because the other one’s holding up the sky. “It was never because of you. Will you remember that? It’s the only thing you have to remember.”';}},
          {id:'cc_frog',free:1,t:'“Is Frog all right?”',hide:function(){return !did('frogdad');},ok:function(X){X.relate(MI,{friendship:8},'Frog was in his pocket.');return 'He feels in his chest pocket. Frog looks out. It’s still got its one eye. “Not a scratch,” says your father. “He’s been guarding me.” And he puts Frog in the blanket, next to a very small, very red ear.';}},
          {id:'cc_hug',free:1,t:'Hold on to his leg',ok:function(X){X.relate(MI,{friendship:8});return 'It’s still the best leg there is. He lets you. He goes on working out his seals above your head, and the whole time his other hand’s lying on your hair.';}}]},
        {who:KU,when:function(X){return !own()&&X.alive(KU)&&K('theshortone ifheknocks fourhundredandseven');},x:function(X){return 'Kushina’s lying in the grass with her son in her arm. She’s so tired that her hair’s only red at the roots. “I’ve got as far as four hundred and seven,” she whispers. It’s a real whisper. “DON’T BUY THE GREEN FISH. I’d wanted to … that’s so LONG. I’ll never get through that now.”\n\nHe’s got hold of her finger. He isn’t letting go.';},ch:[
          {id:'shortone',free:1,t:'“Then the short one.” Say it for her, and LOUDLY',hide:function(){return !K('theshortone');},ok:function(X){X.relate(KU,{friendship:16,trust:16},'You said the short one for her, so that he could hear it.');X.add('kushina',8);X.add('fox',-4);return 'You know it by heart. You’ve bawled it at her stomach once before. This time you’re bawling it across a clearing, with a fox standing there, and it’s pricking up its ears.\n\nThe baby’s stopped crying. He’s looking in your direction with eyes that can’t see anything yet. “He’s GOT it,” says Kushina. She’s beaming. “Did you see that? He’s got it. He’s going to forget it, you know. But it’s IN there.”';}},
          {id:'ifheknocks',free:1,t:'“If he knocks, I’ll come”',ok:function(X){X.relate(KU,{friendship:14,trust:20},'You told her that you’d come if he knocks.');X.add('kushina',5);return 'She’s shut her eyes. She’s holding on to your sleeve with two fingers, that’s all that she’s got left. “Even if he paints on something?” “Even then.” “He’s going to be so terribly LOUD,” says Kushina.\n\nAnd the baby’s breathed in, right down to his soles, and he’s yelled so that the whole forest’s heard it. She’s laughed. “You KNOW,” she tells him.';}}]},
        {x:function(X){return own()&&sealer(X)?(sealer(X)===MI?'“He has to live in somebody,” says your father.':'“It has to live in somebody,” says the old Hokage.')+' “And that somebody has to hold on to him. A baby can’t hold on to anything yet. So somebody else has to pay for the door, and the price is always the same.”\n\nHe looks at your brother. You understand only half of it. You understand the face.':sealer(X)===MI?'Minato has made the first sign of a technique that is always paid for with one life. He sees your face. “If you have a better idea,” he says, “this is the moment.”':sealer(X)===HI?'Hiruzen has made the first sign of a technique that is always paid for with one life. “I am old,” he says. “It is a fair price.”':'Nobody else is left. The fox strains against its last chain.';},ch:[
          {id:'anchor',t:'Share the weight: split the seal between two anchors',excl:'seal',final:1,hide:own,why:function(X){return !X.skill('seal')?'Needs a sealing technique':!sealer(X)?'Needs Minato or Hiruzen':X.m.fox>(X.f.waited?60:55)?'The fox is still too strong ('+(X.f.waited?60:55)+'% or less)':'';},ok:function(X){X.f.plan='anchor';X.pts(9);return 'Two hands on one seal, his and yours. The mark that should have taken a life takes ten years off your handwriting instead.';}},
          {id:'home',t:function(){return own()?'“He can go back to Mum. He knows the way.”':'Return the fox to Kushina';},excl:'seal',final:1,why:function(X){return !held(X)||X.m.kushina<45?'Kushina is too weak to survive it (45% or more)':X.m.fox>65?'The fox is still too strong (65% or less)':'';},ok:function(X){X.f.plan='home';X.pts(8);X.relate(KU,{friendship:10,trust:10},'You trusted her to hold the fox again.');return '“It knows the way,” says Kushina through her teeth. The fox goes back into the dark it came from, cursing in a voice only she can hear.';}},
          {id:'me',t:function(){return own()?'“He can live with me. I’ve got room.”':'Offer yourself as the vessel';},excl:'seal',final:1,why:function(X){return S.jin?'You already carry a beast':!sealer(X)?'Needs Minato or Hiruzen':X.m.fox>70?'The fox is still too strong (70% or less)':'';},ok:function(X){X.f.plan='me';X.pts(9);if(own())return '“No,” say '+(X.alive(KU)&&sealer(X)===MI?'both your parents at once':'several people at once')+'. Then nobody says anything.\n\nYou look at the baby. You look at the guest. “I can hold on,” you explain. “I’m really good at holding on.” It’s true. Everybody here has had you on their leg.\n\n“Half an Uzumaki,” somebody whispers, “and old boots on top of it.” '+(sealer(X)===MI?'Your father is crying, and he goes on drawing.':'The old man’s hand is shaking, and he goes on drawing.')+' It’s warm. Then it’s hot. Then it’s dark, and somebody in the dark says, very rudely, “THIS IS SMALLER THAN THE LAST ONE.”';return '“You don’t know what you are asking for,” he says. Then he looks at his son, and at you, and draws the seal on your skin instead.';}},
          {id:'let',t:function(){return own()?'Hold the baby’s feet, so that they stay warm':'Let it be done the way it has to be done';},excl:'seal',final:1,ok:function(X){X.f.plan='let';if(own()){X.pts(3);return 'They’re as big as your thumbs. You take one in each hand. He stops kicking and looks in your direction. Somebody is saying long words over your heads. You don’t look up. You’ve been given a job, and you do it until somebody takes you by the shoulders and turns you round.';}X.f.claw=1;X.pts(3);return 'You keep the claw away from the altar while the words are said. Somebody should be there. You are.';}}]}]}
    ],

    resolve:function(X){
      var f=X.f,m=X.m,T=[],end,title,mi=X.up(MI),ku=X.alive(KU),host={host:'Naruto Uzumaki',cid:NA,vil:KON},plan=f.plan,dead=[];
      if(f.guard>=2){end='foiled';title='🌙 The fox never woke';host={host:'Kushina Uzumaki',cid:KU,vil:KON};
        T.push('🌙 The masked man never reached the seal. Naruto was born a little before ten, loudly. By morning most of Konoha had slept through the most dangerous night of its history.');}
      else if(f.subdued){end='subdued';title='🦊 The road north';host={wild:1};T.push('The Nine-Tails fled north on its own feet. No one had to carry it. Naruto slept through the first quiet hour of his life.');}
      else if(plan==='sacrifice'){end='sacrifice';title='The last stroke';T.push('Minato completed the seal. Naruto carries the Nine-Tails. The Fourth lived because you took his place beneath the claw.');}
      else if(plan==='anchor'){end='shared';title='🤝 A seal held by two';T.push('🤝 The seal was split between two pairs of hands, and nobody had to die for it. Naruto carries the fox, and his '+(mi&&ku&&m.kushina>=15?'parents carry':'family carries')+' Naruto.');}
      else if(plan==='home'){end='returned';title='⛓️ The fox goes home';host={host:'Kushina Uzumaki',cid:KU,vil:KON};T.push('⛓️ Kushina took the fox back. She slept for nine days, woke up hungry, and asked who had been feeding her son.');}
      else if(plan==='me'&&!S.jin){end='vessel';title='🫀 The one who carried it';host=null;T.push(own()?'🫀 The guest has moved. Your brother Naruto will grow up without him, as an ordinary, very noisy child. And you wake up two days later with a tummy as hot as a stove, and nobody will quite look you in the eye.':'🫀 The Nine-Tails was sealed into you. Naruto Uzumaki will grow up as an ordinary, very noisy child, and will never know what you took from him.');}
      else if(mi){end='reaper';title='💀 The Fourth’s last night';dead.push([MI,'Gave his life to seal the Nine-Tails']);T.push('💀 Minato Namikaze sealed the fox into his newborn son and paid for it with his life.');}
      else if(X.up(HI)){end='professor';title='💀 The Professor’s last lesson';dead.push([HI,'Gave his life to seal the Nine-Tails']);T.push('💀 Hiruzen Sarutobi sealed the fox into the newborn Naruto and died with his pipe still in his sleeve.');}
      else{end='loose';title='🔥 The fox walks away';host={wild:1};X.add('civ',-20);T.push('🔥 There was nobody left to seal it. Near dawn the Nine-Tails grew tired of the ruins and walked north. It is still out there.');}

      if(ku&&end!=='foiled'&&end!=='returned'){ // torn from the fox, Kushina needs strength left, and someone between her and the claw
        var lives=m.kushina>=(f.steady?15:35)&&(f.claw||end!=='reaper'&&end!=='professor'&&end!=='loose');
        if(!lives)dead.push([KU,end==='loose'?'Killed by the Nine-Tails':'Died protecting her son from the Nine-Tails']);
        T.push(lives?'❤️ Kushina lived. The doctors called it impossible, and she told them what she thought of that word.':dead.length>1?'🕯️ Kushina died beside '+(dead[0][0]===MI?'him':'the seal')+', still talking to her son.':'🕯️ Kushina did not live to see the morning. She talked to her son until the end.');}

      if(end!=='foiled'&&(M('window')||M('jump')||M('ownInk')))T.push(gone0(MI)?'🎐 On your windowsill there’s still a mark in blue ink. You put something heavy down there, so that nobody wipes it off. It never lights up again.':mi?'🎐 At four in the morning the mark on your windowsill lights up. He’s got soot on his face and a child on his arm. “We haven’t got any milk,” says the Fourth Hokage.':'');
      else if(end!=='foiled'&&M('sandwich')&&gone0(MI))T.push('🥪 On the training post there’s a sandwich in a paper pocket, from yesterday. He must have put it down there before he ran. It’s cut in two. He always made too much mustard for one.');
      T=T.filter(Boolean);
      function gone0(id){return dead.some(function(d){return d[0]===id;});}
      var gone={};dead.forEach(function(d){gone[d[0]]=1;});
      [MI,KU].forEach(function(id){if(!gone[id]&&X.alive(id))X.spare(id,'The night of the Nine-Tails ended differently.');});
      dead.forEach(function(d){WLEDGER.recordDeath(d[0],{year:X.year,cause:d[1],source:'crisis',killer:'nine_tails',killerName:'The Nine-Tails'});Shock.mark(X,d[0],true);if(X.bond(d[0])>=40){S.happiness=clamp(S.happiness-12,0,100);S.trauma=(S.trauma||0)+15;}});
      if(end==='vessel'){if(window.BEAST&&BEAST.begin)BEAST.begin('kurama',{how:'night',know:true});else bjMakeHost('kurama','night',15);if(S.bj)S.bj.st.kurama={host:S.name,vil:KON,you:1};}else settleHost(host);

      if(own()){
        if(f.there)CCHILD.mark('n_there');if(f.moved)CCHILD.mark('n_moved');CCHILD.mark('n_'+end);
        if(end!=='foiled')T.push(gone[MI]&&gone[KU]?'🍚 On the kitchen table there are three bowls. '+(f.plates?'The plates are on them. You did that yourself.':'Nobody moves them for three days.')+' There’s a baby in a basket next to them, and he is hungry.':
          gone[MI]?'🍚 Your mother comes home on a stretcher, with a baby on top. There’s a bowl left over on the table.':gone[KU]?'🍚 Your father comes home at six o’clock. It’s the first time ever. He’s got a baby on his arm, and there’s nobody behind him.':'🍚 At six in the morning everybody’s home. You count them. You count them again.');}
      if(f.shelterSaved)T.push('Families from the shelter spent the night together under the awning of the noodle shop.');
      if(f.shelterLost)T.push('The rescue crews were still digging through the shelter roof at dawn.');
      if(f.retreats)T.push('The front gave ground while you fell back. Your squad remembers the cost.');
      var lost=100-m.civ;
      if(end!=='foiled'){
        T.push(lost<=25?'🏘️ The shelters held. Konoha counted its dead on one page.':lost<=55?'🏘️ Whole streets are gone, and the list of names on the memorial stone took a mason eleven days.':'🏘️ Half the village is ash. For months people slept in the Academy, in rows.');
        S.trauma=(S.trauma||0)+Math.round(lost/4);
        if(f.left&&lost>40)T.push('🪵 They found the house with the three knocks on the second day.');}
      var clear=!!(f.police||end==='foiled');
      if(end!=='foiled'&&X.alive(FU)){
        T.push(clear?'👁️ Hundreds of people were pulled out by officers with a fan on their backs. The rumour that an Uchiha called the fox has a hard time finding listeners.':'👁️ “Where were the Uchiha?” people ask in the ration queues. The council does not mention its own order.');
        S.rel=S.rel||{};S.rel.clan_uchiha=clamp((S.rel.clan_uchiha||0)+(clear&&(f.defied||X.A.took.police)?15:0),-100,100);
        if(S.clan==='clan_uchiha'&&typeof S.clanStanding==='number')S.clanStanding=clamp(S.clanStanding+(f.police?10:-4),0,100);}
      if(WLEDGER.ensure(S).promises.kyuubi_iruka&&S.alive){WLEDGER.settlePromise('kyuubi_iruka',!!f.umino);
        T.push(f.umino?'🎒 You told Iruka what his mother said, word for word. He asked you to say it again.':'🎒 You never went to look for Iruka’s parents. He does not ask you about it. He remembers, though.');}

      var leads=!gone[MI]&&X.alive(MI);if(leads)keepHokage(X);
      facts({subdued:!!f.subdued,sacrifice:end==='sacrifice',shelter_lost:!!f.shelterLost,shelter_saved:!!f.shelterSaved,retreated:!!f.retreats,attack:end!=='foiled',minato_alive:leads,kushina_alive:X.alive(KU),hiruzen_alive:X.alive(HI),uchiha_cleared:clear,uchiha_blamed:end!=='foiled'&&!clear&&X.alive(FU),promise_iruka:!!f.umino,village_ruined:lost>55&&end!=='foiled'});
      if(!X.A.absent)[leads?MI:HI,FU,KU].forEach(function(id){if(X.alive(id))X.relate(id,{});});
      return {id:end,title:title,text:T};}
  });

  function facts(o){stS();S.arc.done.kyuubi=62;if(own())cradle();if(o.kushina_alive)S.arc.prev.k62=1;Object.keys(o).forEach(function(k){WLEDGER.setFlag('kyuubi.'+k,!!o[k]);});}
  function cradle(){CCHILD.sibling();CCHILD.sync();} // the youngest one has an entry of his own from the first day
  function settleHost(h){var b=bjS();if(!b||h.you)return;b.st.kurama=h.wild?{wild:1}:{host:h.host,cid:h.cid,vil:h.vil};if(h.wild)delete b.loc.kurama;}
  /* Minato stays in office: the seat follows the saved history instead of the canon list, like any other change of Kage. */
  function keepHokage(X){
    if(S.rank==='kage'||whDiverged(KON)||!X.alive(MI))return;
    p4ensure(S);var w=whStart(S,KON,62,null),seat=whSeatFor(KON,62,{id:MI,n:'Minato Namikaze'},4),cur=w.line[w.line.length-1];
    if(!cur||cur.id!==MI)return void delete S.wh.vil[KON];
    cur.to=null;seat.since=cur.from;seat.until=null;w.seat=JSON.parse(JSON.stringify(seat));S.pol.seat=seat;S.pol.kage=seat.n;
    WLEDGER.recordEvent({type:'leadership',summary:'Minato Namikaze remains Fourth Hokage.',village:KON,dedupKey:'kyuubi_fourth_stays'},{silent:true});}

  /* the places of the child of the house are only there for that child, and the others are not for somebody of three to seven */
  CRISIS.defs.kyuubi.routes.unshift.apply(CRISIS.defs.kyuubi.routes,NineDefense.routes());
  CRISIS.defs.kyuubi.actors.forEach(function(a){
    if(!NineDefense.units.some(function(u){return u.id===a.id;}))return;
    var old=a.doing;
    a.doing=function(X){return X.t>=2&&X.t<7?NineDefense.duty(X,a.id):old(X);};
  });
  CRISIS.defs.kyuubi.routes.forEach(function(r){
    var cc=/^cc_/.test(r.id),why=r.why,sec=r.secret;if(r.id==='rite')return;
    r.why=function(X){return cc?(own()?why?why(X):'':'This belongs to somebody else.'):own()&&!(S.age>=6&&/^(evac|academy)$/.test(r.id)&&!X.f.there)?'You are too small for that.':why?why(X):'';};
    Object.defineProperty(r,'secret',{enumerable:true,get:function(){return cc||own()||sec;}});});

  /* the old one-screen event becomes the doorway into the crisis */
  var ev=ST_EV.filter(function(e){return e.id==='kyuubi';})[0];
  ev.pre=function(){var p=CRISIS.plan();return !!(p&&p.def.id==='kyuubi');};
  ev.run=function(){delete S.arc.done.kyuubi;if(window.CCHILD&&CCHILD.night())return;CRISIS.start('kyuubi');};

  /* what people remember a year later depends on what the police were allowed to do */
  var news=erNewsYear;erNewsYear=function(y){
    if(y===63&&S&&S.ledger&&S.ledger.flags&&S.ledger.flags['kyuubi.attack']!=null){
      if(S.ledger.flags['kyuubi.subdued'])return 'Patrols find the Nine-Tails’ tracks far north of Konoha. The village marks one year since it was driven away.';
      return S.ledger.flags['kyuubi.uchiha_cleared']?'The Uchiha police are thanked in public for the night of the fox. The council thanks them rather briefly.':S.ledger.flags['kyuubi.attack']?news(y):null;}
    return news(y);};

  /* ---- consequence stories: only the ones this world calls for ever appear ---- */
  /* his own child lives through all this at home (canonchild-minato2.js): the friend's versions are not told twice */
  var KIN={flag:'cc.minato_kushina'},F=function(k){return {flag:'kyuubi.'+k};},not=function(r){return {not:r};};
  function c(id,label,next,text,o){return Object.assign({id:id,label:label,nextScene:next,passText:text},o||{});}
  if(window._QUESTS_API&&window._QUESTS_API.registerConsequences)window._QUESTS_API.registerConsequences('after_kyuubi',[
    {id:'AFT-KYU-CHAIR',title:'The Hat on the Table',storyActor:HI,storyName:'Hiruzen Sarutobi',village:KON,landmark:'Hokage office',yearMin:62,yearMax:65,when:{all:[F('attack'),not(F('minato_alive')),F('hiruzen_alive'),not(KIN)]},waitReason:'This story belongs to another history.',
      premise:'The Fourth is dead. An old man looks at a hat he thought he had put down for good.',scenes:[
        {id:'story_office',prompt:'The hat lies between you on the table. Hiruzen has not touched it. “I gave this away once,” he says. “I was so pleased with my choice.” There is a crib in the corner of the office. The council wants it moved.',choices:[
          c('listen','Ask what Minato was like as a student','story_child','He tells you about a boy who failed the same exercise nineteen times and thanked him after each one.',{relDelta:{[HI]:6}}),
          c('duty','“The village needs somebody in that chair by noon.”','story_child','He laughs, briefly. “That is what I told Minato.”',{relDelta:{[HI]:3}})]},
        {id:'story_child',prompt:'“They want his name kept secret, and the fox even more so. They say it will protect him.” He watches the child sleep. “What do you say?”',choices:[
          c('truth','“Tell people what his parents did. Let them be ashamed to hate him.”',null,'He writes one line into the record of the night and seals it in his own hand. It is not enough. It is more than there was.',{flags:{'kyuubi.naruto_known':true},relDelta:{[HI]:8},rewards:{xp:240,qc:4,rep:4}}),
          c('secret','“Keep the secret. But have someone look in on him.”',null,'“Someone,” he repeats, and looks at you until you understand that you have just volunteered.',{flags:{'kyuubi.naruto_watched':true},relDelta:{[HI]:10},rewards:{xp:260,qc:4,ryo:400}})]}]},
    {id:'AFT-KYU-DAWN',title:'The Hokage Who Came Home',storyActor:MI,storyName:'Minato Namikaze',village:KON,landmark:'Hokage office',yearMin:62,yearMax:66,when:{all:[F('minato_alive'),not(KIN)]},waitReason:'This story belongs to another history.',
      premise:'Minato is alive, and is not sure what he owes the village for it.',scenes:[
        {id:'story_roof',prompt:'You find Minato on the office roof with a list of names in his lap. “I keep working out what I could have done with one more minute,” he says. “I am told that is not a useful exercise.”',choices:[
          c('names','Read the list with him','story_mask','You read it aloud, all of it. It takes until the lamps are lit.',{relDelta:{[MI]:8}}),
          c('home','“Go home. Your son is awake at this hour.”','story_mask','He looks at the sky, then at you. “He is always awake at this hour.”',{relDelta:{[MI]:6}})]},
        {id:'story_mask',prompt:'“The masked man knew when, and where,” he says. “Very few people did. I can look for him quietly, or I can tell the village there is somebody to look for.”',choices:[
          c('quiet','“Quietly. Someone close to you talked.”',null,'He gives you a kunai with three prongs. It is not a present. It means he will come when you throw it.',{flags:{'kyuubi.mask_hunt_secret':true},relDelta:{[MI]:10},rewards:{xp:300,qc:5}}),
          c('open','“Tell them. Rumours will choose a culprit if you don’t.”',null,'The notice goes up the next morning. By the evening people have stopped looking at each other quite so hard.',{flags:{'kyuubi.mask_hunt_public':true,'kyuubi.uchiha_cleared':true,'kyuubi.uchiha_blamed':false},relDelta:{[MI]:8,[FU]:6},rewards:{xp:280,qc:4,rep:5}})]}]},
    {id:'AFT-KYU-MAP',title:'A Line on the Map',storyActor:FU,storyName:'Fugaku Uchiha',village:KON,landmark:'Uchiha district',yearMin:62,yearMax:66,when:F('uchiha_blamed'),waitReason:'This story belongs to another history.',
      premise:'The council has drawn a new home for the Uchiha at the edge of the village.',scenes:[
        {id:'story_map',prompt:'Fugaku unrolls the rebuilding plan. The new Uchiha district is a neat square, far from everything, with a wall around it. “For our comfort,” he reads. His voice is quite level.',choices:[
          c('anger','“You were ordered to stay back. Say so out loud.”','story_vote','“With what proof? I handed the order back, as one does.”',{relDelta:{[FU]:6}}),
          c('ask','Ask what his officers are saying','story_vote','“The young ones say it more loudly every evening. I have stopped telling them to be quiet.”',{relDelta:{[FU]:4}})]},
        {id:'story_vote',prompt:'The plan is approved tomorrow. There is one hour in which people may speak.',choices:[
          c('speak','Speak for them in front of everyone',null,'You say what the order said and who signed it. Homura looks at the table. The square on the map loses its wall.',{check:{stat:'intelligence',dc:48},failText:'You speak well. They thank you for your contribution and vote.',flags:{'kyuubi.uchiha_cleared':true,'kyuubi.uchiha_blamed':false},failFlags:{'kyuubi.spoke_for_uchiha':true},relDelta:{[FU]:12},rewards:{xp:300,qc:5,rep:3}}),
          c('help','Help them carry their houses, one box at a time',null,'It takes nine days. On the last evening someone puts a cup of tea in your hand without asking whose friend you are.',{flags:{'kyuubi.helped_uchiha_move':true},relDelta:{[FU]:10},rewards:{xp:240,qc:4}})]}]},
    {id:'AFT-KYU-RAMEN',title:'Things a Mother Knows',storyActor:KU,storyName:'Kushina Uzumaki',village:KON,landmark:'The Uzumaki house',yearMin:63,yearMax:70,when:{all:[F('kushina_alive'),not(KIN)]},waitReason:'This story belongs to another history.',
      premise:'Kushina has a list of things she once thought she would only have a minute to say.',scenes:[
        {id:'story_list',prompt:'Kushina is chasing a very small, very fast child around the kitchen. “I had it all ready, you know. Eat your vegetables. Make friends. Don’t borrow money.” She catches him by the shirt. “Now I have to say it every single day.”',choices:[
          c('cook','Take over the cooking','story_seal','“Who taught you to cut leeks? An enemy?”',{relDelta:{[KU]:6}}),
          c('catch','Help catch the child','story_seal','He bites you. She is very proud and tries to hide it.',{relDelta:{[KU]:6}})]},
        {id:'story_seal',prompt:'When the house is quiet she grows serious. “What my family knew about seals ends with me. I want to teach it to somebody before I need it again.”',choices:[
          c('learn','Ask her to teach you',null,'You draw the same spiral four hundred times. She burns three hundred and ninety-nine of them.',{flags:{'kyuubi.kushina_pupil':true},relDelta:{[KU]:10},rewards:{xp:320,qc:4,tech:'st_uzumaki_seal_basics'}}),
          c('write','Help her write it down for her son',null,'It becomes a book with a great deal of shouting in the margins.',{flags:{'kyuubi.uzumaki_book':true},relDelta:{[KU]:12},rewards:{xp:280,qc:5}})]}]}
  ]);
  CRISIS.install();
})();
