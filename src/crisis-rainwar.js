/* The War for the Rain, year 79, in a life where Yahiko lived (AKA.path() === 'peace').
   It takes the place of the Fourth Great Ninja War. Nobody took the beasts, so there is no statue and no moon on the sky.
   The masked man needs one thing that is left: Nagato's eyes. He comes with borrowed faces and Kabuto's dead.
   Who stands beside the player depends on the well, the bridge, the crane letter, and on which hosts are alive.
   Facts: rainwar.played/eyes/mask(home|fell|fled|none)/yahiko/dam/hosts. A dyn event: started from here, for every village. */
var RAINWAR=(function(){
  'use strict';
  var YAH='char_yahiko',KON='char_konan',NAG='char_nagato_uzumaki',HAN='char_hanzo_ame',KAK='char_kakashi_hatake',JI='char_jiraiya',LEAF='village_konoha';
  var HOST=[['matatabi','char_yugito_nii','Yugito','Yugito sets the wet reeds alight, blue. They burn anyway.'],['saiken','char_utakata','Utakata','Utakata blows bubbles over the queue. Around some people they burst.'],
    ['kokuo','char_han_iwa','Han','Han leans his back against the dam. It stops creaking.'],['songoku','char_roshi','Rōshi','Rōshi complains about the damp and mends the wall with lava.'],
    ['gyuki','char_killer_b','Killer B','Killer B has brought eight lines of verse and eight arms.'],['shukaku','char_gaara_kazekage','Gaara','Gaara doesn’t say anything. The mud goes where he looks.']];
  function did(k){return S.arc.f['aka_'+k];}
  function member(){return !!S.arc.f.akatsuki;}
  function obito(){return !(S.arc.f.obitoSaved);} // if he came home from Kannabi, somebody else is wearing the mask
  function rin(){return !!(S.ledger&&S.ledger.flags&&(S.ledger.flags['kannabi.rin_home']||S.ledger.flags['kannabi.obito_lost']));}
  function hosts(X){return HOST.filter(function(h){var w=bjWho(h[0]);return !w.you&&w.cid===h[1]&&X.up(h[1]);});}
  function fact(k,v){WLEDGER.setFlag('rainwar.'+k,v);}
  function low(X){return X.rank<2?'Needs Genin rank or higher.':'';}
  function eyes(X){return !X.up(NAG)?'Nagato isn’t here any more.':X.f.mask?'The stairs are empty.':'';}
  function done(X,how){X.f.mask=how;}
  function late(X){return X.t<5?'It’s quiet up there. For now.':'';}
  CRISIS.register({
    id:'rainwar',dyn:1,village:'village_ame',len:12,fates:[],pay:1.2,honor:'The one who kept the lamp lit',
    title:'The War for the Rain',met:'the soup kitchen in Amegakure',tag:'The Fourth War · time is frozen',
    clock:function(t){var m=20*60+t*50;return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');},
    words:{open:'Roll up your sleeves',aid:'Peel potatoes, carry children',log:'The night so far',late:'The night was decided without you.',
      aidLog:function(X){return X.m.dam<=0?'You carry somebody’s grandmother up to the second floor. She’s holding a birdcage. There’s no bird in it. You don’t ask.':X.t<4?'You peel. Next to you a girl’s peeling faster.':'You hold a door shut with your back until everybody’s through it.';}},
    logStart:'☔ A paper crane comes through your window. This one’s in a hurry.',
    intro:function(X){return (X.up(KON)?'The crane unfolds before it’s even landed. “He has an army and no beasts,” Konan’s written. “So he’s coming for the only thing that’s left. Nagato’s eyes. Tonight.”':'The crane’s badly folded. Whoever made it hasn’t done it often. “They’re coming for Nagato’s eyes. Tonight.”')+
      (X.up(YAH)?' Under it, much bigger: “BRING EVERYBODY! ALSO BOWLS! Y.”':'')+
      '\n\nSo that’s the great war everybody’s been afraid of. It’s got one town in it, one dam, and a queue for soup.'+
      (member()?' You know this queue. You’ve stood at the pot often enough.':'')+'\n\nSomewhere in the queue somebody says thank you, very politely, with a stranger’s mouth.';},
    phases:[
      {from:0,n:'The queue',x:'White Zetsu have come in with the refugees. They’re wearing faces that somebody here loves.'},
      {from:3,n:'The dam',x:'On the lake there are lights. The dead don’t need lamps. Somebody’s given them some, so that you’ll see how many there are.'},
      {from:6,n:'The stairs',x:'Up in the tower a lamp has gone out. Nobody heard the door.'},
      {from:10,n:'Before it gets light',x:'It’s stopped raining. In this town that frightens people.'}],
    meters:{safe:{n:'People in safety',good:1,v:30},dam:{n:'The dam',good:1,v:60},faces:{n:'Borrowed faces',v:60}},
    actors:[
      {id:YAH,n:'Yahiko',doing:function(X){return X.t<3?'Ladling soup and counting':X.m.dam>0?'On the dam, shouting jokes at the dead':'Up to his chest in water, pushing a boat';}},
      {id:KON,n:'Konan',doing:function(X){return X.t<6?'Folding, folding, folding':'Every step of the stairs is paper now';}},
      {id:NAG,n:'Nagato',doing:function(X){return X.f.mask?'Sitting on the top step with his bowl':X.t<6?'Told to stay upstairs. He hates it.':'In the dark, listening';}},
      {id:'masked',sim:1,look:function(){return '';},n:'The masked man',doing:function(X){return X.f.mask==='home'?'Has put the mask down':X.f.mask?'Gone':X.t<6?'Nobody’s seen him':'On the stairs';}}],
    begin:function(X){
      var w=did('well'),b=did('bridge');
      if(w==='spring'||w==='sisters'||w==='guard'){X.f.well=1;X.add('dam',12);X.say(w==='guard'?'The smith’s already on the dam. He’s brought the hoe.':'The two sisters from the well have come with forty people and one rope. They’re quarrelling about how to stack sandbags. The wall’s growing.','good');}
      if(w==='broken')X.say('There’s a gap in the wall of sandbags where the lower village would have stood.','bad');
      if(b==='all'){X.f.goat=1;X.say('A goat pushes past your knee. It knows you.','good');}
      if(b==='paid'){X.add('dam',8);X.say('At the bridge there’s a man with a sword that has a name. “No toll today,” he’s telling people. “Only today.”','good');}
      if(b==='cost')X.say('On the kitchen wall there are three names. Somebody’s put a lamp under them.');
      if(did('host')==='friend')X.f.trust=1;
      if(X.up(JI)&&rainStudent()){X.f.toad=1;X.say('Jiraiya’s sitting in the kitchen with three grown people who’re all calling him “sensei” at once. He’s pretending it’s the onions.','good');}
      if(S.jin&&!bjHid())X.say('“He’ll want what’s in you, too,” somebody says. “So don’t stand near a window.”');
      function rainStudent(){return X.up(YAH)||X.up(NAG)||X.up(KON);}
    },
    tick:function(t,X){
      if(t>=3){var k=hosts(X).length&&X.f.hosts?5:9;if(X.f.han)k-=4;if(X.f.wall)k-=2;X.add('dam',-Math.max(1,k));
        if(X.m.dam<=0&&!X.f.wet){X.f.wet=1;X.add('safe',-20);X.say('The dam goes. It doesn’t crash. It sighs, and then the street’s a river.','bad');}
        else if(X.f.wet)X.add('safe',-4);}
      if(X.m.faces>=45){X.add('safe',-3);
        if(t===5&&X.up(KON)){X.hurtActor(KON,'Stabbed by somebody she’d known as a child. He hadn’t really been that person for a week.');}
        if(t===9&&X.up(YAH)&&X.m.faces>=55){X.f.yahfell=1;X.die(YAH,'Killed in the soup queue by a borrowed face.','unknown','A White Zetsu');X.say('A child holds up its bowl to Yahiko. He bends down to it. He always bends down to them.','bad');}}
      if(t===8&&!X.f.mask&&X.up(NAG)&&!X.A.prog.tower)X.say('A lamp falls down the tower stairs. It takes a long time.','bad');
    },
    over:function(X){return !!X.f.gone;},
    routes:[
      {id:'queue',at:'kitchen',i:'🥣',t:'Find out who isn’t who',place:'The soup queue',from:0,to:11,why:function(X){return X.m.faces<=0?'Everybody here is who they say they are.':'';},stages:[
        {who:YAH,when:function(X){return X.up(YAH);},x:'“Eleven people have come back for seconds,” says Yahiko quietly, and goes on ladling.\n\n“And?”\n\n“Have you tried the soup?”',ch:[
          {id:'salt',t:'Tip the whole salt pot in',ok:function(X){X.add('faces',-22);X.pts(4);return 'The first one spits. The second one swears. An old man asks for the cook’s name, so that he can put a curse on it. The fifth says: “Thank you. That was lovely.” You hit him with the ladle.';}},
          {id:'sense',t:'Go along the queue and feel for what’s underneath',why:function(X){return X.skill('sense')?'':'Requires sensory skill';},ok:function(X){X.add('faces',-34);X.pts(5);return 'Real people are a mess. They’re cold, they’re cross, they’re thinking about shoes. Four of them aren’t thinking about anything.';}},
          {id:'grab',t:'Take the politest one by the collar',fight:{name:'White Zetsu with a baker’s face',tier:'B',lv:46,title:'🥣 The politest man in the queue'},ok:function(X){X.add('faces',-26);X.pts(5);return 'The face slides off. Underneath it’s white, and it’s smiling. The baker’s wife is standing two places behind. She doesn’t scream. She only puts her bowl down.';},bad:function(X){X.wound(10);X.add('faces',-8);return 'It’s stronger than any baker. It goes out through the wall, and now all of them know that you know.';}}]},
        {x:'Behind the pot somebody’s taken over the ladle. It’s you. The same scar, the same way of standing. “Go up to the tower,” you say to yourself. “I’ll manage here.”',ch:[
          {id:'hem',t:'“How long’s our cloak?”',hide:function(){return !member();},ok:function(X){X.add('faces',-30);X.pts(5);return '“Long enough,” says the other one. But it’s a hand’s width too short. Konan took it up while you were standing in it. She’s heard, too. There’s a sound like a page being turned, and then there’s only one of you.';}},
          {id:'self',t:'Fight yourself',fight:{name:'Somebody with your face',tier:'A',lv:62,title:'🎭 The other one of you'},ok:function(X){X.add('faces',-30);X.pts(7);return 'It knows every move you’ve ever made. It doesn’t know the one you’ve been wanting to try. Afterwards you have to sit down for a moment. It isn’t nice to watch.';},bad:function(X){X.wound(16);X.add('faces',10);return 'You go down under your own fist. When you come to, somebody who looks like you has been giving orders for ten minutes.';}},
          {id:'both',t:'Both put your hands on the hot pot',stat:'willpower',dc:40,ok:function(X){X.wound(4);X.add('faces',-28);X.pts(4);return 'You both do it. Only one of you says the word you’re not supposed to say in front of the children. That’s how they know.';},bad:function(X){X.wound(8);return 'You both say the word. “They learn,” somebody whispers. For a while nobody trusts either of you.';}}]},
        {x:'The rest of them have understood. They’re not waiting for soup any more. They’re moving through the queue, from face to face, and every time you look they’re somebody else.',ch:[
          {id:'names',t:'Have everybody call out the name of the person they came with',ok:function(X){X.add('faces',-30);X.add('safe',10);X.pts(5);return 'It gets very loud. Thirty people are shouting for each other through the steam, and answering. Seven are standing there, and nobody’s calling them.';}},
          {id:'bubble',t:'Let Utakata’s bubbles through the queue',hide:function(X){return !X.f.hosts||!hosts(X).some(function(h){return h[2]==='Utakata';});},ok:function(X){X.add('faces',-60);X.pts(5);return 'They drift over the heads and settle on noses. The children are delighted. Around seven people they burst, one after another, very quietly.';}}]}]},
      {id:'boats',at:'kitchen',i:'🛶',t:'Get people out',place:'The kitchen door',from:0,to:12,why:function(X){return X.m.safe>=100?'The streets are empty.':'';},stages:[
        {x:'Three hundred people, nine boats, and a woman who won’t leave without her stove.',ch:[
          {id:'goat',t:'Follow the goat',hide:function(X){return !X.f.goat;},ok:function(X){X.add('safe',34);X.pts(5);return 'It’s got a path nobody’s ever drawn on a map: over the laundry, behind the chapel, up. Two hundred people are following a goat through the night, and none of them ask why.';}},
          {id:'stove',t:'Take the stove',stat:'strength',dc:44,ok:function(X){X.add('safe',26);X.pts(4);return 'It takes you, a smith and a bad word. But now she’s sitting in the bow and rowing like a man possessed, and everybody who was only waiting to see what she’d do gets in after her.';},bad:function(X){X.add('safe',12);X.wound(4);return 'The stove goes to the bottom. She looks after it. “It smoked anyway,” she says at last, and gets in.';}},
          {id:'line',t:'One hand on the rope, one on the person in front',ok:function(X){X.add('safe',18);X.pts(3);return 'It’s slow. But nobody lets go.';}}]},
        {x:function(X){return X.f.wet?'The street’s waist-deep. Somebody’s knocking, on the inside of a cellar door.':'At the last house there’s still a light on. An old couple are sitting at the table. “We’ve been through three of these,” he says. “We’d like to finish our game.”';},ch:[
          {id:'dive',t:'Go in after them',stat:'stamina',dc:44,ok:function(X){X.add('safe',24);X.pts(5);return X.f.wet?'You find the bolt by feel. Six of them come out, and the last one hands you a cat, as if that were the most natural thing in the world.':'You pick up the table. With the game on it. They walk along on both sides, and she makes her move in the boat.';},bad:function(X){X.wound(14);X.add('safe',10);return X.f.wet?'You get the door open on the third try. Four come out. You don’t ask how many there were. They tell you.':'By the time you’ve talked them into it the road’s gone. You bring them back over the roofs. It costs you a rib.';}},
          {id:'space',t:'Mark the doorpost and take them all in one jump',hide:function(X){return !X.skill('space');},ok:function(X){X.add('safe',34);X.pts(5);return 'A blink, and they’re standing on the hill with their hands still out in front of them. “Again,” says the smallest.';}}]},
        {x:'Now it’s only the ones who can’t walk. The doctor’s looking at you, and not saying it.',ch:[
          {id:'heal',t:'Get them ready to be moved',why:function(X){return X.skill('medic')?'':'Requires medical ninjutsu';},ok:function(X){X.add('safe',26);X.pts(6);return 'You do eleven in the time you’d normally need for two. Your hands are green up to the elbows. The doctor’s stopped not saying it.';}},
          {id:'back',t:'On your back. One after another.',ok:function(X){X.wound(6);X.add('safe',18);X.pts(4);return 'Eleven trips. The ninth’s asleep before you’re at the door.';}}]}]},
      {id:'dam',at:'dam',i:'🌊',t:'Hold the dam',place:'The dam',from:3,to:12,why:function(X){return low(X)||(X.m.dam<=0?'There isn’t a dam any more.':'');},stages:[
        {who:function(X){return X.up(YAH)?YAH:null;},x:'They come out of the lake without a splash. Cracked skin, black eyes. They’re walking, not running. They’ve got time.',ch:[
          {id:'line',t:'Go to meet them',fight:{name:'A captain of the dead',tier:'A',lv:64,title:'🌊 The first row'},ok:function(X){X.add('dam',14);X.pts(7);return 'You can’t kill them. But you can take their knees away. Behind you people with sealing tags are running from one to the next, as if they were putting out candles.';},bad:function(X){X.wound(16);X.add('dam',-10);return 'You put him down four times. He puts you down once.';}},
          {id:'earth',t:'Pull the dam up another storey',why:function(X){return X.skill('earth')||X.f.well?'':'Requires Earth Release, or people with sandbags';},ok:function(X){X.f.wall=1;X.add('dam',20);X.pts(5);return X.f.well?'“Crooked,” says the first sister. “It’ll hold,” says the second. It’s the first time in thirty years that they’ve both been right.':'The wall comes up out of the water with a groan, weeds and all. An eel’s hanging over the edge, looking surprised.';}}]},
        {who:HAN,x:function(X){return 'The row opens. He doesn’t need a lamp. Everybody in this town knows that breathing.\n\nHanzō of the Salamander. '+(X.alive(HAN)?'He isn’t even dead. He’s only waited until somebody else opened the door.':'Dead for years, and dragged out of the ground by somebody he’d have had whipped.')+' “Is that boy still talking?” he asks. “The one with the barrel?”';},ch:[
          {id:'fight',excl:'han',t:'Fight Hanzō',fight:{name:'Hanzō of the Salamander',cid:HAN,tier:'S',adj:1,lv:74,title:'🦎 The man who set the trap'},ok:function(X){X.f.han='fought';X.add('dam',18);X.pts(10);return 'He’s on one knee. He looks at his hand. It’s crumbling. “Better than the first time,” he says. You’re not sure which of you he means.';},bad:function(X){X.wound(24);X.add('dam',-14);return 'You wake up at the foot of the dam. He walked past you. He didn’t even step on you. That’s the worst part.';}},
          {id:'yahiko',excl:'han',who:YAH,t:'Let Yahiko talk to him',ok:function(X){X.f.han='talked';X.add('dam',22);X.pts(8);X.relate(YAH,{friendship:10,trust:12},'You let him speak to Hanzō.');return 'Yahiko’s got no weapon on him. He’s got a ladle. “You were right about one thing,” he says. “Soup isn’t enough.” It’s quiet on the dam. “But you never tried any.”\n\nHanzō looks at him for a very long time. Then he turns round, and stands in front of the dam with his back to you, and his face to the lake.';}},
          {id:'mask',excl:'han',t:'“They’ve dug you up to fetch a boy’s eyes.”',stat:'intelligence',dc:46,ok:function(X){X.f.han='shamed';X.add('dam',16);X.pts(6);return 'He says nothing. The breathing stops, one breath, two. “Who?” he asks then. You point at the tower. He can’t disobey. But he can be slow. You’ve never seen anybody be so slow.';},bad:function(X){X.wound(14);X.add('dam',-8);return '“I know what I’ve been dug up for,” says Hanzō.';}}]},
        {x:function(X){return 'The water’s a hand’s width under the edge.'+(X.f.han==='talked'||X.f.han==='shamed'?' Somewhere in the dark somebody’s breathing through a mask, and the dead are going no further.':' And they’re still coming.');},ch:[
          {id:'last',t:'Stand in the gap',fight:{name:'The last row of the dead',tier:'S',lv:70,title:'🌊 A hand’s width'},ok:function(X){X.add('dam',30);X.pts(8);X.f.held=1;return 'At some point you notice that you’ve been hitting at rain for a while. The lake’s empty. The lamps are floating on it.';},bad:function(X){X.wound(18);X.add('dam',-20);return 'You’ve got nothing left. They climb over you, one after another. They weigh hardly anything.';}},
          {id:'open',t:'Open the sluice, before the water does it for you',why:function(X){return X.m.safe>=60?'':'There are still too many people in the lower streets';},ok:function(X){X.f.held=1;X.add('dam',25);X.pts(6);return 'The lower town floods, slowly, with nobody in it. The dead are washed out of the gate backwards, still marching.';}}]}]},
      {id:'hosts',at:'dam',i:'🐾',t:'Meet the ones who’re coming across the lake',place:'The landing stage',from:1,to:9,why:function(X){return X.f.hosts?'They’re here.':!hosts(X).length?'Nobody’s coming.':'';},stages:[
        {x:function(X){var L=hosts(X),n=L.length;return (n>1?n+' people are standing on the landing stage, and there’s an awful lot of room round them.':L[0][2]+'’s standing on the landing stage, and there’s an awful lot of room all round.')+' The ferryman’s jumped overboard, to be on the safe side.\n\n“We’ve heard that somebody’s collecting,” '+(n>1?'says the one in front':'you hear')+'. “And that you lot were asked first. And threw them in the river.”';},ch:[
          {id:'soup',t:'“Have you eaten?”',ok:function(X){X.f.hosts=1;X.add('dam',14);X.add('faces',-8);X.pts(6);hosts(X).forEach(function(h){X.relate(h[1],8,'You asked whether they’d eaten.');});return 'Nobody’s ever asked that first. '+hosts(X).slice(0,3).map(function(h){return h[3];}).join(' ');}},
          {id:'fear',t:'“Stay away from the town. If he gets one of you, it’s all over.”',ok:function(X){X.f.hosts=1;X.f.far=1;X.add('dam',8);X.pts(3);return 'It’s sensible. They look at one another. They’ve heard sensible things all their lives. They take the far shore, by themselves, and hold it.';}}]}]},
      {id:'tower',at:'tower',i:'🗼',t:'Go up to Nagato',place:'The tower',from:4,to:12,why:function(X){return low(X)||eyes(X)||late(X);},stages:[
        {who:function(X){return X.up(KON)?KON:null;},x:function(X){return (X.up(KON)?'The stairs are paper. Konan’s standing where the banister used to be. “I’ve got six hundred billion of these,” she says. “He walks through them.”':'The stairs are wet, and there’s a paper crane on every step. Nobody’s folding any new ones.')+'\n\nAbove you somebody’s walking. You can see him. Orange mask, one hole. He’s walking through the wall, and the wall doesn’t mind.';},ch:[
          {id:'watch',t:'Don’t attack. Watch.',stat:'perception',dc:42,ok:function(X){X.f.trick=1;X.pts(4);return 'Everything goes through him. Paper, knife, rain. But he’s left a wet footprint on the ninth step. To tread on something, he’s got to be there.';},bad:function(X){X.wound(8);return 'You watch so hard that you don’t see the hand coming out of the wall. It’s quite solid.';}},
          {id:'jump',t:'Be where he’s about to be',hide:function(X){return !X.skill('space');},ok:function(X){X.f.trick=1;X.pts(5);return 'Jump against jump. For one blink there are three places, and he’s only thought of two of them. There’s a crack in the mask now. He puts his fingers to it, as if somebody had called him by his name.';}},
          {id:'toad',t:'Let Jiraiya ask him the way',hide:function(X){return !X.f.toad||!X.up(JI);},ok:function(X){X.f.trick=1;X.pts(3);return 'Jiraiya’s very drunk, very loud, and hanging round his neck. Nothing goes through anybody. “See?” says Jiraiya over his shoulder, perfectly sober. “He has to hold on to things too.”';}},
          {id:'rush',t:'Go for him',fight:{name:'The masked man',tier:'S',adj:2,lv:78,title:'🌀 Everything goes through him'},ok:function(X){X.f.trick=1;X.f.crack=1;X.pts(8);return 'You hit air, air, air, and then a chin. You’re both equally surprised.';},bad:function(X){X.wound(20);return 'You run through him, and through the railing. Paper catches you. It takes you a while to get back up.';}}]},
        {who:NAG,x:'He’s sitting on the top step with a bowl in his lap. He’s got his hands over his eyes, like a child who’s counting.\n\n“If I take them out,” says Nagato, “he’ll go. Then they can all stop.” He really means it. He’s had the spoon in his hand for quite some time.',ch:[
          {id:'no',excl:'eyes',t:'Take the spoon away from him',ok:function(X){X.f.guard=1;X.pts(6);X.relate(NAG,{friendship:12,trust:14},'You took the spoon away.');return '“Three people,” you say, “have been cooking you bad soup for thirty years so that you can see it.” He thinks about that. “It is very bad,” he says. And he stands up.';}},
          {id:'yes',excl:'eyes',t:'“One of them. Throw it to him. And when he catches it, he’s solid.”',why:function(X){return X.f.trick?'':'You’d have to know how he does it';},ok:function(X){X.f.guard=1;X.f.one=1;X.f.bait=1;X.pts(7);X.relate(NAG,{trust:10},'He gave one eye, and you used the moment.');return 'It’s quick, and it’s terrible, and he doesn’t make a sound. The masked man puts out his hand. He’s got to be there to catch it. You’ve waited all night for that hand.';}},
          {id:'leave',excl:'eyes',t:'Say nothing, and stand in front of him',ok:function(X){X.f.guard=1;X.pts(4);return 'Behind you it’s quiet for a while. Then you hear a spoon being put into a bowl.';}}]},
        {who:function(X){return X.f.crack&&obito()&&X.up(KAK)?KAK:null;},x:function(X){return 'He’s standing three steps below you. '+(X.f.bait?'In his fist there’s one eye, and it’s no use to him. You can’t end a world with half of it.':'He’s stopped pretending that he’s in a hurry.')+'\n\n“You’ve got soup,” he says. “You’ve got a goat. You really think that’s what a world’s made of.” '+(obito()?'His voice has changed. It’s younger than it was on the stairs.':'His voice comes from the wrong place. From lower down. From the floor.');},ch:[
          {id:'end',excl:'mask',t:'End it',fight:{name:'The man behind the mask',tier:'S',adj:4,lv:84,title:'🌀 One hole in the mask'},ok:function(X){done(X,'fell');X.pts(12);return obito()?'The mask’s lying on the seventh step, in two halves. Under it there was a face, half of it, and it was a good deal younger than you’d thought. “I’d have liked,” he says. He doesn’t get as far as what.':'The mask’s lying on the seventh step. You turn it over. There was nobody in it. Only something black, and it’s already running down between the boards.';},bad:function(X){X.wound(28);X.f.hit=1;if(X.f.guard&&(X.f.hosts||X.f.held||X.up(KON))){done(X,'fled');return 'You can’t get up. But there are others on the stairs now, more and more of them, with ladles and lamps. He looks at all that. Then the air turns round a point, and he’s gone. He hasn’t got the eyes.';}return 'You can’t get up. You hear him go past you, quite calmly, one step after another.';}},
          {id:'rin',excl:'mask',t:'“Obito. Rin would’ve wanted seconds.”',hide:function(X){return !obito();},why:function(X){return !X.f.trick?'You’ve never touched him':rin()||X.up(KAK)&&X.bond(KAK)>=35||X.kin(KAK)?'':'You don’t know who he is. Somebody from Kannabi Bridge would.';},ok:function(X){done(X,'home');X.pts(12);return 'It gets so quiet that you can hear the pot, four floors down.\n\n“She’d have wanted thirds,” says the man behind the mask. His shoulders are shaking. You don’t know whether it’s laughing. He doesn’t either, you think.\n\nHe sits down on the step. After a while he takes the thing off his face and looks for somewhere to put it. Nagato shoves over.';}},
          {id:'floor',excl:'mask',t:'Forget the mask. Hit the floor.',hide:function(){return obito();},why:function(X){return X.f.trick?'':'You don’t know how he does it';},ok:function(X){done(X,'fell');X.pts(11);return 'The boards scream. The cloak folds up with nobody in it, and something black tries to get away down the drain. Konan’s paper’s already in the drain.';}},
          {id:'look',excl:'mask',t:'“Then have a look at it. Go down and get a bowl.”',stat:'willpower',dc:52,ok:function(X){done(X,'fled');X.pts(8);return 'He goes down. He really does go down. He stands in the kitchen door for a long time, and nobody notices him, because they’re all busy. When you get there there’s only the wet footprint. And there’s a bowl missing.';},bad:function(X){X.wound(16);X.f.hit=1;return '“I’ve seen it,” he says, and the wall hits you in the back.';}}]},
        {when:function(X){return X.f.hit&&!X.f.mask;},x:'You’re lying on the stairs. He’s at the top. Nagato’s standing up now, with his back to the wall and his eyes open.',ch:[
          {id:'foot',t:'Take hold of his foot. He needs it for walking.',stat:'willpower',dc:38,ok:function(X){done(X,'fled');X.pts(9);return 'He pulls. You don’t let go. It isn’t a technique, it’s only a hand. And while he’s got a foot, he’s got a back as well, and Nagato’s seen it. The whole staircase moves once. When it’s still again there’s a hole in the roof, and nobody in it.';},bad:function(X){X.wound(14);X.f.lostgrip=1;return 'The foot turns to nothing in your hand.';}},
          {id:'shout',t:'Shout for everybody',ok:function(X){if(X.f.hosts||X.f.held||X.up(KON)){done(X,'fled');X.pts(5);return 'It isn’t a word, it’s only loud. But they’ve been waiting for it all night down there. He hears the stairs begin to thunder, and decides that he’ll live.';}X.f.lostgrip=1;return 'Your voice goes down all four floors. There’s nobody left there who’s got a hand free.';}}]}]},
      {id:'home',at:'*',i:'🚪',t:'Leave',place:'The last ferry',from:0,to:12,stages:[
        {x:'The ferryman’s climbed back into his boat. He’s got one place. He doesn’t look at you when he says it.',ch:[{id:'go',t:'Get in',final:true,ok:function(X){X.f.gone=1;return 'You sit with your back to the town. You can still tell from the ferryman’s face what’s happening there.';}}]}]}
    ],
    resolve:function(X){
      var f=X.f,out=[],mask=f.mask||'none',nag=X.alive(NAG),won=mask!=='none';
      if(!won&&nag){X.die(NAG,'Killed for his eyes in the tower of Amegakure.','unknown','The masked man');
        out.push('In the morning Nagato’s sitting on the top step with the bowl in his lap. Somebody’s closed the lids. The man with the mask has got what he came for, and nobody knows where he’s taken it.');}
      else if(mask==='home')out.push('In the morning there’s a man sitting in the kitchen, peeling potatoes. He’s got scars down half his face, and two guards. He peels very badly. Kakashi Hatake of Konoha has been standing outside the door since five. He isn’t reading. He’s only holding the book.');
      else if(mask==='fell')out.push(obito()?'They bury him behind the kitchen, without a name on it, because nobody’s sure that he’d want one. The next day there’s a pair of old goggles hanging on it. Nobody’s seen who put them there.':'They burn the cloak. The mask doesn’t burn. Konan’s put it on the highest shelf, facing the wall.');
      else if(won)out.push('He’s got away. He hasn’t got the eyes. In the spring somebody puts a clean bowl on the kitchen step, with no name and no note. It’s the one that was missing.');
      else out.push('The tower’s empty. The man with the mask came too late, and stood there for a long time.');
      if(f.one&&nag&&won)out.push('Nagato wears a patch now. Yahiko’s drawn an eye on it, and it squints. He won’t let anybody wash it off.'.replace('Yahiko',X.up(YAH)?'Yahiko':'One of the children'));
      if(f.yahfell)out.push('There’s a barrel at the ferry with flowers on it. Nobody’s allowed to stand on it. Then a girl of about seven climbs up and says: “Point one.”');
      else if(X.alive(YAH))out.push(X.m.safe>=60?'Yahiko’s counted everybody. Then he’s counted them again, because he couldn’t believe it.':'Yahiko’s counted everybody. He reads the names out himself. It takes until noon, and nobody sits down.');
      out.push(X.m.dam>0?'The dam’s still standing. It’s leaking in nineteen places. They’ve given each of them a name.':'The lower town’s under water until May. In summer the children catch fish in the schoolroom.');
      fact('played',true);fact('mask',mask);fact('eyes',!!(nag&&(won)));fact('yahiko',!f.yahfell);fact('dam',X.m.dam>0);fact('hosts',!!f.hosts);fact('safe',X.m.safe);
      if(won&&X.alive(KON)&&!f.gone)X.relate(KON,8,'You stayed until it was light.');
      return {id:mask==='none'?(nag?'eyes':'empty'):mask,title:{home:'Room on the step',fell:'Two halves of a mask',fled:'One bowl missing',none:'The top step'}[mask],text:out};}
  });

  /* ---- when it comes ---- */
  function comes(){mark();return !!S&&AKA.peace()&&!wsDiverged()&&S.wars&&S.wars.ww4&&S.wars.ww4.rain===1&&!CRISIS.past('rainwar');}
  function mark(){ // the Great War is off as soon as it's certain that nobody will take the beasts
    if(!S||!AKA.peace()||wsDiverged())return;var y=curYear(),w=S.war4;if(y<62||y>79||w&&(w.active||w.resolved))return;
    if(!S.wars||typeof S.wars!=='object')S.wars={};if(!S.wars.ww4)S.wars.ww4={e:78,out:'prevented',dy:y,d:[],lines:{},rain:1};}
  var _age=ageUp;ageUp=function(){try{mark();}catch(e){if(window.SL_DEBUG)throw e;}return _age.apply(this,arguments);};
  function begin(){
    var p=CRISIS.plan();if(p&&p.def.id==='pain')CRISIS.start('pain'); // the day without a visitor is told first; it takes no time
    return CRISIS.start('rainwar',1);}
  ST_EV.unshift({id:'rainwar',t:'The War for the Rain',y:[79,79],p:1,pre:function(){return comes()&&S.age>=12;},run:begin});
  ['n_alliance','n_peace'].forEach(function(id){var c=ER_BY[id],p=c&&c.pre;if(c)c.pre=function(){return !(S.wars&&S.wars.ww4&&S.wars.ww4.rain)&&(!p||p.apply(this,arguments));};});
  ST_EV.forEach(function(e){if(e.id!=='ww4_edo')return;var p=e.pre;e.pre=function(){return !(S.wars&&S.wars.ww4&&S.wars.ww4.rain)&&p.apply(this,arguments);};});
  // the headline of the Great War, in the life log and in "World this year"
  function off(fn){return function(){
    mark();
    if(!(S&&S.wars&&S.wars.ww4&&S.wars.ww4.rain))return fn.apply(this,arguments);
    var all=CANON_EV;CANON_EV=all.filter(function(x){return x.k!=='ww4';});try{return fn.apply(this,arguments);}finally{CANON_EV=all;}};}
  yearEvents=off(yearEvents);worldLines=off(worldLines);
  function f(k){return S.ledger&&S.ledger.flags&&S.ledger.flags['rainwar.'+k];}
  var _news=erNewsYear;erNewsYear=function(y){
    if(S&&S.wars&&S.wars.ww4&&S.wars.ww4.rain){
      if(y===79)return comes()&&S.age>=12||CRISIS.active()?null:f('played')?null:'A masked man attacks the Land of Rain with an army of borrowed faces. The town holds for one night. People from five villages help to carry the sandbags.';
      if(y===80)return f('played')&&!f('eyes')?'Nobody knows where the masked man has gone. The five villages sign a pact to look for him together.':'The Five Kage meet in the Land of Rain, because the roof there is new. The only thing they agree on is the soup.';}
    return _news.apply(this,arguments);};

  /* ---- a year later ---- */
  ST_EV.push({id:'rainwar_after',t:'The year after',y:[80,84],p:0.6,
    pre:function(){return !!f('played')&&!(CRISIS.past('rainwar').routes||[]).every(function(r){return r==='home';})&&(WLEDGER.actorStatus(YAH).available||WLEDGER.actorStatus(KON).available);},
    run:function(){var m=f('mask'),id=AKA.head(),h=CHAR[id].name.split(' ')[0];
      if(m==='home')stModal('🥔 The man who peels','He’s still there. He peels better now. There are eleven people who want him hanged, and they’re all standing in the kitchen, and '+h+' has asked you to come, because you were on the stairs.\n\n“Say something about me,” says Obito to you. “I don’t mind what.”',[
        {text:'⚖️ “He should live, and he should know their names.”',fn:function(){fact('obito','names');S.rep+=8;stOk('🥔 It takes him two winters to learn them all. He says them while he’s peeling. One of the eleven comes and sits with him, sometimes. She doesn’t talk.');}},
        {text:'🚪 “He goes back to Konoha. There’s somebody waiting there.”',fn:function(){fact('obito','konoha');S.rep+=4;WLEDGER.relate(KAK,{friendship:14,trust:10},'You sent him home.');stOk('🥔 Kakashi’s come to fetch him, and he’s three hours late. “You’re late,” says Obito. It’s the first joke he’s made in eighteen years.');}},
        {text:'⛓️ “I can’t forgive him. I won’t speak for him.”',fn:function(){fact('obito','cell');S.happiness=clamp(S.happiness+2,0,100);stOk('🥔 He nods, as if you’d given him something. They take him to the cells in the Iron Country. He’s asked whether he may take the knife. They let him have the potatoes.','info');}}]);
      else if(m==='none')stModal('🕯️ Four bowls','At headquarters they still put out '+(f('yahiko')?'three':'two')+' more bowls than they need. '+h+' says that it’s a habit. Then '+h+' puts a map in front of you. Somebody with one hole in his mask’s been seen in the Land of Waves.',[
        {text:'🧭 Follow the trail',fn:function(){stFight('🌀 The one with the mask',stEnemy('The masked man',null,'S',4),'S',function(){fact('mask','fell');S.rep+=25;gainXP(2000,'Akatsuki');stOk('🕯️ You bring back a box. '+h+' doesn’t open it. In the evening they bury it on the hill, where he’s got a view.');},function(){S.health=clamp(S.health-30,1,100);fact('mask','fled');stOk('🕯️ You find his room. It’s empty except for a picture of three children. You lose him in the harbour, and a good deal of blood with him.','bad');});}},
        {text:'🍲 “Not today. Today I’m eating with you.”',fn:function(){S.happiness=clamp(S.happiness+6,0,100);S.trauma=Math.max(0,(S.trauma||0)-10);WLEDGER.relate(id,{friendship:14,trust:8},'You stayed for supper.');stOk('🕯️ You sit down at one of the bowls that nobody’s allowed to sit at. It’s quiet for a moment. Then somebody passes you the salt.');}}]);
      else stModal('🛖 A roof','They’ve built a new kitchen. It’s got a roof that doesn’t leak, and nobody can get used to it. '+h+' wants to hang up a sign, and can’t think what to put on it. You were here that night. So you’re to say.',[
        {text:'🪧 “Open.”',fn:function(){S.rep+=8;S.happiness=clamp(S.happiness+5,0,100);stOk('🛖 One word. You can see it from the ferry. In the first winter four hundred people read it.');}},
        {text:'🪧 The names of the ones who didn’t make it',fn:function(){S.trauma=Math.max(0,(S.trauma||0)-12);S.rep+=6;stOk('🛖 It’s a long sign. '+(f('safe')>=60?'It could have been a good deal longer.':'It goes round the corner.')+' People stop in front of it with their bowls, and read, and then they go in.');}},
        {text:'🪧 A goat',hidden:!did('bridge'),fn:function(){S.happiness=clamp(S.happiness+9,0,100);stOk('🛖 You can’t draw. Everybody thinks it’s a dog. It’s been “The Dog” ever since.');}}].filter(function(c){return !c.hidden;}));}});
  return {comes:comes,mark:mark,start:begin,hosts:HOST};
})();
window.RAINWAR=RAINWAR;
