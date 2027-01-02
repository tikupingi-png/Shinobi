/* ---------- An eye of your own (godeyes.js), docs/otsutsuki-eyes.md ----------
   Every Ōtsutsuki is born with a dōjutsu nobody else has. Four of its ten levels belong to an ordinary life: birth, childhood,
   about fifteen, and a fight that mattered. At the fourth you choose one of two paths. Level 5 comes with the first chakra fruit (wander.js).
   Levels 6 to 10 aren't in the game yet, so the tree only shows them. No eye has a weakness (the player): they differ in what they can do.
   A child of this clan is born with the family (no village) or is found in a village, alone (the player, 2 January). A foundling knows nothing. Clues come from
   different places, and after three of them you find out. Only a foundling can have the Shūkon: somebody from the main family, stranded here, without any family.
   S.ot = {v, b: 'moon'|'sky', e: eye, l: level 1–4, p: path 0|1 (from level 4), u: fights with it, d: how much the God Tree eye has drunk,
     s: the birth scene has been shown, w4: 1 when the fight that mattered has happened, w and fr: the life among the worlds and the fruits (wander.js), h: 1 the Shūkon, a: 1 nobody of the clan is here (foundlings and their heirs),
     f: {c: [clues], y: year of the last one, t: year of the truth, m: what you made of it} only for a foundling}
   In a fight the eye is one rule of CLANFIGHT ('otsutsuki'): a strip with its own buttons. In fights you don't play yourself it only adds strength. */
var GODEYES=(function(){
  'use strict';
  var CL='clan_otsutsuki',K=CLANFIGHT.kit,LV=['','Birth','Childhood','Fifteen','A fight that mattered','1st chakra fruit','2nd fruit','3rd fruit','5th fruit','10th fruit','25th fruit'],
    GRADE={4:'Divine',3:'Great',2:'Strong',1:'Small'};
  var EYES={
    shinju:{n:'Shinjugan',j:'神樹眼',t:'the God Tree',g:4,w:10,
      r:['You see everybody’s chakra, like roots in the ground.','A root comes up and drinks. What it drinks goes into your store.','Bark swallows a ninjutsu, and that goes into the store, too.','Lightning out of the store, from wherever a root of yours is.','A grove, and a garden of your own','A cloak of bark and lightning','Cocoons in the branches','The whole ground drinks for you','A tree of your garden in the fight','Tenju Kōrin'],
      p:[['Lightning','It hits harder, and a third of the store stays for the next one.'],['Root','Your roots heal you while they drink.']],
      s:['They hold you up to the window, and you don’t look at the garden. You look under it.\n\nYou’ve got one white eye, and it’s quiet. The other one’s green like deep water, and there are black branches in it. {Mum} counts them twice. Then she closes the curtains.',
         'The dog from next door has got you by the sleeve. You only wanted him to let go.\n\nSomething comes up between the paving stones, thin as a finger, and touches his paw. He sits down. He yawns. He sleeps until the next day, and he’s very friendly after that.\n\nYou aren’t tired at all. You run home, and you run round the house eleven times.',
         'You’ve asked {cousin} to throw a fireball at you. He’s asked three times whether you’re sure.\n\nYou were sure. Now it’s coming, and it’s bigger than it was when you talked about it. You put up your hand, and there’s bark on it, up to the shoulder.\n\nIt goes out with a sound like somebody swallowing. He sits down. You can taste his fireball. It’s got pepper in it.',
         'You’re lying awake. It’s all still in there: everything your roots drank in that fight. It hums.\n\nYou go outside and let it out, only to get some sleep. It comes up out of the ground forty steps away, where you’d left a root and forgotten it. White, and so loud that it’s quiet afterwards.\n\nThere’s a hole where the shed was. You’ll have to think of something to say about the shed.']},
    jiku:{n:'Jikūgan',j:'時空眼',t:'space and time',g:4,w:10,
      r:['You see a moment ahead: you know what {they} are about to do.','You swap places with something, and hit from there.','One step to anywhere in sight, and the blow misses.','Time goes slowly round one enemy. They act every other round.','A blow that lands later','Fold space','Time stands still: three free moves','A world in your pocket','Turn the fight back','Jikū Hōkai'],
      p:[['Space','Nothing holds your hand back: neither guard nor shield.'],['Time','Once in a fight, the wound of the last round never happened.']],
      s:['You laugh before anybody’s done anything. A moment later {dad} bumps his head on the lamp.\n\nOne of your eyes is white. The other one’s dark blue, with a black hand in it, like a clock with only one. Sometimes it goes the other way.',
         'The jar’s on the top shelf. You’re looking at it, and it’s looking at you.\n\nThen you’re sitting on the top shelf, and the jar’s standing on the floor where you were. It’s a long way down. You shout for twenty minutes.\n\nNobody believes you about the shelf. They do notice the jar, though.',
         'It’s a practice sword, but he isn’t practising. It’s coming down, and you think: over there by the tree would be good.\n\nIt’s good by the tree. He’s hit the ground where you were, and he’s looking at it as if it owed him something.\n\nYou’ve left one shoe behind. It’ll take you a year to stop doing that.',
         'You keep seeing it again: the moment when it nearly went wrong. You go back to it, every night. And one night you hold on to it.\n\nThe drop on the tap doesn’t fall. It gets longer, and longer. You walk once round it. You’ve never seen a drop from behind.\n\nWhen it lands, you’ve been awake for an hour. The clock says it’s been a second. You believe the drop.']},
    nichirin:{n:'Nichiringan',j:'日輪眼',t:'the sun',g:4,w:10,
      r:['You see warmth, through walls and through lies.','A spark that goes on burning.','A flash, and they don’t see you for a round.','A blade of light. No shield and no guard holds it.','A small sun of your own','Golden chakra mode','An eclipse','It doesn’t get dark where you are','A second sun','Taiyō Rakka'],
      p:[['Noon','What you’ve set on fire burns hotter every round.'],['Morning','The warmth heals you, as long as something’s burning.']],
      s:['You’re born at four in the morning, and the cock crows. He’s looked at you through the window, and he’s made a mistake.\n\nOne eye’s white. The other one’s yellow, with rings like a sun that’s coming up, and nobody can look into it for long. {Gran} does, until the tears run down. She says it was worth it.',
         'You’ve been told to go to bed, and you’ve been told to put the light out. You have put the light out.\n\n“Then what’s that?” says {dad} behind the door.\n\nIt’s a hole in the blanket with a red edge, and it’s getting bigger. You only wanted to finish your page.',
         'There are three of them, and they’ve waited for you behind the bathhouse. You’ve got a towel.\n\nYou’re so angry that you open the eye all the way.\n\nAfterwards there are three people feeling their way along a wall, very politely, and apologising to a barrel. By evening they can see again. They greet you first now, from far away.',
         'You hold your hand out into the sun, as you did when you were small. This time you close it.\n\nIt’s like holding a fish that’s all light. It wants to be straight, so you let it. When you move it, there’s a line in the rock on the other side of the valley.\n\nYou look at the line for a long time. You’re thinking of somebody’s shield, and how sure they’d been of it.']},
    kokugan:{n:'Kokugan',j:'黒眼',t:'big and small',g:4,w:10,
      r:['You see how long everybody’s got, as a flame. Nobody can hide how badly they’re hurt.','Something small shrinks, flies, and isn’t small when it arrives.','You shrink, and the blow goes over you.','You shrink a jutsu in the air and keep it, for later.','A place where nothing gets older','Rods and cubes','A door to your own world','As often as you like','A second Shinjutsu','Everything comes down'],
      p:[['Sukunahikona','You shrink two things at once: what you drop hits harder.'],['Daikokuten','You always start with two things put by from last time.']],
      s:['You don’t cry. You look at everybody in the room, one after the other, at a spot just above their heads.\n\nWith the oldest of them you look for a very short time, and then you hold on to his finger.\n\nOne eye’s white. The other one’s black, with a white spiral in it that gets smaller and smaller.',
         'You’re supposed to tidy up. It’s a lot. You look at it, and you wish it were less.\n\nIt’s less. It fits on a teaspoon.\n\n“That was quick,” says {mum}. You say nothing, and you keep the teaspoon in your pocket. At supper the teaspoon is suddenly a wardrobe again.',
         'You’ve fallen off the roof, and somebody’s thrown a spear after you, to make sure.\n\nYou’re lying in the grass. It’s very tall grass. An ant goes past with a leaf and doesn’t greet you. Far above you somebody’s saying: “I don’t understand it. I hit them.”\n\nYou wait until they’re gone. The ant comes back for another leaf. This time you nod to each other.',
         'They threw everything they had at you, and you can’t stop thinking about it. So much fire, and then it’s just gone. What a waste.\n\nThe next one you look at while it’s still flying. It gets as small as a grain of rice, and you pick it out of the air.\n\nIt’s still warm in your pocket. It’ll be as big as a house when you want it to be. You do up the button, just in case.']},
    sozo:{n:'Sōzōgan',j:'創造眼',t:'creation',g:4,w:10,
      r:['You see what everything’s made of, and who’s made it.','Small things, out of nothing: a blade, a key, a bell.','You take things apart. A sword, for example, while somebody’s holding it.','An animal out of earth and chakra. It fights beside you.','Cliffs and rivers, wherever you want them','A jutsu taken apart, and its chakra’s yours','One touch, and it’s stone','Animals for your whole side','A small world of your own, with one rule','Tenchi Sōzō, heaven and earth'],
      p:[['Maker','Two animals at once.'],['Unmaker','A jutsu you’ve taken apart doesn’t come back in this fight.']],
      s:['There’s a wooden horse by your cradle. Nobody’s carved it.\n\nOne of your eyes is white. The other one’s blue, with a star in it. {Mum} counts the points and gets a different number every time. The horse has got three legs, and you’re looking at it.\n\nIn the morning it’s got four. One of them’s a bit long.',
         'There’s one spoon too few. That’s all it is.\n\nYou look at your empty hand until it isn’t empty any more. It’s a good spoon, with a small star on the handle. Everybody’s stopped eating.\n\n“Can you do forks?” asks {gran}.',
         'It’s his father’s sword. He’s told you that twice, and now he’s swinging it at you.\n\nYou see how it was made: the fire, the folds, the small mistake near the tip. You take it back to the beginning.\n\nSand runs out of his hand. He looks at it, and then he kneels down and tries to pick it all up. You stay until it’s dark, and help him look.',
         'It was close, and you were alone. That’s the part you can’t stop thinking about.\n\nYou sit down in the mud behind the house and make a dog. It’s only earth, and it’s only so that there’s somebody. You’re not very good at ears.\n\nIt gets up. It shakes itself, all over the clean washing. Then it lies down on your feet, and it’s warm.']},
    tengoku:{n:'Tengokugan',j:'天獄眼',t:'gravity',g:3,w:20,
      r:['You see what everything weighs, and what’s thrown at you bends away a little.','You make them twice as heavy and hit. Their next blow is a weak one.','You push everything away from you: the blow as well.','A gravity well: they’re stuck in it.','You fly','They fall into the sky','Crush a jutsu into a ball','Ten times as heavy','A rock as big as a moon','Kokusei, the black star'],
      p:[['Crush','Whoever’s in the well hears their own bones.'],['Float','While they’re stuck, nothing on the ground can touch you.']],
      s:['You’re small, but the midwife has to sit down. “They’re heavy,” she says. “No. Now they aren’t.” She holds you a bit tighter after that.\n\nOne eye’s white. The other one’s violet, ring in ring in ring, and they all fall inwards. It’s hard to look away.',
         'He’s two years older, and he’s holding your ball over his head, where you can’t get at it.\n\nYou look at the ball. He says “Ow”. Then he’s on his knees, and then he’s lying on his front with the ball on top of him, and he’s calling for his mother.\n\nYou take the ball off him. To you it weighs as much as a ball.',
         'It’s raining, and you’re sick of it: of the rain, of the exercise, and of the man who keeps throwing kunai.\n\n“Leave me ALONE,” you say.\n\nThe kunai turn round. The man goes backwards through a hedge. And for about three seconds, all round you, it isn’t raining.',
         'In your dream you’re standing in the middle, and everybody’s falling towards you. Friends and enemies, and the table with the supper on it.\n\nYou wake up because the bed’s creaking. There’s a dent in the floor, and everything in the room’s lying in it: the lamp, your shoes, the cat. The cat’s furious.\n\nYou know how it’s done now. Somewhere else next time, and without the cat.']},
    jogan:{n:'Jōgan',j:'淨眼',t:'purity',g:3,w:20,
      r:['You see everybody’s chakra, down to the smallest point. When somebody means you harm, it opens by itself.','You strike the one weak point. Every time you find it, it gets easier.','A rift in the air: the blow goes in and doesn’t come out at you.','A rift under their feet. They fall, for quite a while.','Drop somebody through for good','Close their chakra points from across the field','Cut a place off from the world','Another world’s rules','Shut a world','Banchi Kaimon, the gate of ten thousand worlds'],
      p:[['Gate','What goes into your rift comes out behind them.'],['Clear sight','At the third weak point their chakra stands still: no jutsu.']],
      s:['You sleep, and only one of your eyes is shut.\n\nOne’s white. The other one’s light blue, quite empty, with black round it. It’s looking at the door. {Mum} looks at the door as well. After a while somebody knocks.\n\nIt’s only the neighbour. But {dad} puts the chain on that evening, and he couldn’t tell you why.',
         'It’s a wooden post, and they’re supposed to hit it a hundred times. The others are at forty.\n\nYou’re still looking at it. There’s a place where it’s tired, a bit to the left, about as high as your chin. You put a finger there and push.\n\nIt falls over. It’s in four pieces, and they’re all the same length. “That’s NOT the exercise,” says the teacher.',
         'You’re running, and there’s a wall. There’s a wall behind you as well, in a way: it’s got swords.\n\nThere’s a crack in the air, thin as a hair. You’ve always thought everybody could see them. You put your fingers in and pull.\n\nYou hear the sword go past. It goes past for a very long time. Somewhere, a long way off, something metal falls into water.',
         'He was faster than you, the whole fight. He was always standing somewhere else already.\n\nNow you can’t sleep, and you go through it again. Here he is. Here he isn’t. And in between there’s a seam, every time. You only ever looked at him, and never at the seam.\n\nYou get up, and you undo the floor. Your bed falls through it. It takes you until noon to get it down from the roof.']},
    senri:{n:'Senrigan',j:'千里眼',t:'a thousand miles',g:3,w:20,
      r:['You look at somebody, and you know what they’ve done all their life. You know what {they} are going to do as well.','You hit them where you’ve seen it work. The longer you’ve watched, the harder.','They don’t want to hurt you. They don’t know why.','Every place in the world. You’ve seen the next two rounds already.','Nobody ordinary raises a hand against you','Some of them stand in front of you','People believe what you say','A village comes over to you','Everything that’s happened since you were born','Zenchi, all-knowing'],
      p:[['Knowing','You’ve watched them for weeks before the fight begins.'],['Voice','Now and then somebody simply lowers their weapon.']],
      s:['You’re very good. You hardly ever cry. You just look.\n\nOne eye’s white. The other one’s bright blue, with a white dot in it and a black crescent round the dot. {Dad}’s been looking for his keys since Tuesday.\n\nYou’re looking at the flour jar. You don’t stop until somebody looks in it.',
         'You’re playing cards with {gran}. You’re seven, and she’s never lost.\n\nYou don’t look at her cards. You look at last winter, and at the winter before that, at how she always touches her ear when she’s got nothing.\n\nShe touches her ear. You win a button, a walnut and, in the end, her good scissors. She says it’s time for bed. It’s half past four.',
         'He’s big, and he’s got a stick, and everybody says he’s hit all of them.\n\nHe lifts the stick. He looks at you, and then at the stick, as if somebody had put it in his hand. “I’m ...,” he says. “Do you want it?”\n\nIt’s a good stick. He walks home with you, two steps behind, and holds the gate open. You don’t like how easy that was.',
         'You know how it nearly ended. You’ve gone back and watched it, eleven times, from everywhere: from the roof, from the ditch, from behind his eyes.\n\nAnd then you go on looking, past him, past the hill. There’s a harbour. There’s a woman hanging out washing on an island you’ve never heard of. There’s snow. There’s everybody.\n\nYou shut the eye and sit there for a while. It’s very quiet in only one place.']},
    kagan:{n:'Kagan',j:'花眼',t:'flowers',g:1,w:40,
      r:['You see what’s growing, and what’s ill.','Pollen. It doesn’t hurt much, but it makes them sleepy.','Petals, everywhere. Hardly anything finds you.','Something blooms under your skin: you heal a little every round.','A field of flowers','Thorns','A flower that knows when somebody’s lying','Heal a deadly wound','A dead field’s green again','Hana no Yo, a world of flowers'],
      p:[['Garden','You heal twice as much, and at home nobody stays ill for long.'],['Poison','The pollen stays in them, and it hurts.']],
      s:['There’s a vase on the table with three dead twigs in it. Nobody’s had the time to throw them away.\n\nIn the morning they’re in blossom. {Dad} says it’s the warm stove. {Mum} looks at you, and at the twigs.\n\nOne eye’s white. The other one’s pink, ring in ring, with small round buds on the rings.',
         'You don’t want to go to the dentist. He’s bending over you, and he’s got something behind his back.\n\nYou sneeze. It’s yellow. It’s everywhere.\n\nThe dentist’s asleep on the floor. So’s his assistant, and so’s {dad} in the waiting room, with a magazine on his face. You sit there for a while with your legs dangling. Then you take a sweet out of the drawer and go home.',
         'You’re hiding, and you aren’t good at it. They’ve always found you, because you giggle.\n\nThis time they walk past you twice. There are petals in the air, pink ones, and it’s November.\n\nYou don’t giggle. You’re standing in the middle of the yard with your mouth open. It’s the most beautiful thing you’ve ever done, and nobody can see who did it.',
         'The medic’s unwrapping the bandage, and then he’s calling another medic.\n\nThere’s a small white flower where the stitches were. You’re both allowed to look at it. Then it lets go and falls off, and there’s only skin underneath.\n\n“Does it hurt?” he asks. It doesn’t. You’re thinking of everybody you’d have liked to have this for, before.']}
  };
  var SHU=[['You feel everybody of the clan, on any world.','At night you feel people, very far up.'],['None of them can raise a hand against you properly.','Some people can’t quite bring themselves to hit you.'],['A dead forebear lends you their eye for a fight.','Somebody old stands behind you in a fight.'],
    ['You take a power back from one of your own.','You could take something away from somebody.'],['A forebear stands beside you.',''],['Two borrowed eyes at once.',''],['A forebear’s Shinjutsu, as if it were yours.',''],['Three of them, at full strength.',''],['An Ōtsutsuki you’ve beaten leaves you their eye.',''],['Senzo Kōrin, the descent of the forebears.','']];
  var IDS=Object.keys(EYES);
  function is(s){return !!(s&&s.clan===CL);}
  function has(s){return !!(is(s)&&s.ot&&EYES[s.ot.e]);}
  function draw(){var t=IDS.reduce(function(a,k){return a+EYES[k].w;},0),r=R()*t,i=0;for(;i<IDS.length-1;i++){r-=EYES[IDS[i]].w;if(r<0)break;}return IDS[i];}
  function byAge(s){return s.age<7?1:s.age<15?2:3;}
  function deal(s,b){var d=s.destiny||{},m=!!d.kg_tenseigan,r=!!d.kg_rinnegan;s.ot={v:1,b:b||(m!==r?(m?'moon':'sky'):R()<.5?'moon':'sky'),e:draw(),l:1,u:0,d:0};settle(s);return s.ot;}
  function settle(s){var d=s.destiny,k=s.ot&&(s.ot.b==='moon'?'kg_rinnegan':'kg_tenseigan');if(d&&d[k]&&!(s.kg&&s.kg[k])&&d[k].per!==0)delete d[k];}   // the moon's people get a Tenseigan, the sky's people a Rinnegan
  function tidy(s){var o=s&&s.ot;if(!o)return;if(typeof o!=='object'||Array.isArray(o)||!EYES[o.e]){delete s.ot;return;}
    if(o.b!=='moon')o.b='sky';o.l=clamp(Math.round(+o.l)||1,1,Array.isArray(o.fr)&&o.fr.length?5:4);o.u=Math.max(0,Math.min(999,+o.u||0));o.d=Math.max(0,Math.min(60,+o.d||0));if(o.l>=4)o.p=o.p===1?1:0;else delete o.p;
    if(o.w===1){o.w4=1;delete o.w;}if(o.n&&!Array.isArray(o.n))delete o.n;if(o.ny!=null&&!isFinite(o.ny))delete o.ny;
    if(o.f){if(typeof o.f!=='object'||Array.isArray(o.f))o.f={c:[]};if(!Array.isArray(o.f.c))o.f.c=[];o.a=1;}}
  function put(t){ // who's around you: your family, or the people at the children's home
    var W=S&&S.ot&&S.ot.a&&S.ot.f?{dad:'the caretaker',mum:'the matron',gran:'the cook',cousin:'the boy from the next bed'}:{dad:'your father',mum:'your mother',gran:'your grandmother',cousin:'your cousin'};
    return String(t).replace('{they} are','they’re').replace(/\{(\w+)\}/g,function(_,k){var w=W[k.toLowerCase()]||'';return /[A-Z]/.test(k)?w.charAt(0).toUpperCase()+w.slice(1):w;});}
  function eye(){return EYES[S.ot.e];}
  function two(){return S.ot.b==='moon'?'Your other eye’s a Byakugan. With the moon’s people it can become a Tenseigan one day.':'Your other eye’s a Byakugan. With the sky’s people it can become a Rinnegan one day.';}

  /* The patterns are the player's pictures (2 January): godeyes/<eye>.webp. The two from the story (jogan, senri) are drawn the way they look there: tools/story-eyes.cjs.
     None of them may look like a Mangekyō (the player) */
  function pic(id){return '<img class="ge-i" src="godeyes/'+id+'.webp" alt="" width="256" height="256" decoding="async">';}

  /* ---- a life with it ---- */
  function scene(l,ch){var x=eye();return {title:'👁️ '+x.n+' · '+(l===1?'born with it':'level '+l),tag:l===1?'Ōtsutsuki':LV[l],html:'<div class="ge-m">'+pic(S.ot.e)+'</div><div class="mt">'+esc(put(x.s[l-1]))+'</div><p class="ge-n"><b>'+esc(x.n)+' '+x.j+'</b> '+esc(put(x.r[l-1]))+'</p>',choices:ch||[{text:'Continue'}]};}
  function birth(){
    if(!has(S)||S.ot.s)return;S.ot.s=1;
    if(S.spun&&S.spun.god){
      var ask=function(){modalQ.unshift({title:'🕯️ The Shūkon as well?',text:'It isn’t an eye. It’s the right of the main family: the dead of your clan hear you, and lend you what they had.\n\nYou’d be somebody from the main family, stranded here without anybody.',choices:[{text:'🕯️ Yes, from the main family',fn:function(){S.ot.h=1;modalQ.unshift(first());}},{text:'No',fn:function(){delete S.ot.h;modalQ.unshift(first());}}]});};
      queueModal({title:'👁️ Which eye?',text:'“God” is on, so you choose. Nobody else in this world has the same one.',choices:IDS.map(function(k){return {text:EYES[k].n+' · '+EYES[k].t+' ('+GRADE[EYES[k].g]+')',fn:function(){S.ot.e=k;if(S.ot.f)ask();else modalQ.unshift(first());}};})});return;}
    queueModal(first());}
  function first(){var m=scene(1),x=eye();
    if(S.ot.f){m.title='🪨 Found';m.tag='';m.html='<div class="mt">'+esc(FOUND)+'</div><div class="ge-m">'+pic(S.ot.e)+'</div><div class="mt">'+esc(put(x.s[0]))+'</div><p class="ge-n"><b>'+esc(x.n)+' '+x.j+'</b> '+esc(put(x.r[0]))+'</p>';
      m.choices=[{text:'Nobody knows where you’re from',fn:function(){log('🪨 You were found in a hollow stone in a field outside '+vname(S.village)+'. Nobody knows who you are. One of your eyes is like no other.','info');}}];return m;}
    m.html+='<p class="ge-n">'+(S.ot.b==='moon'?'🌙 Your family comes from the moon.':'🌌 Your family comes from the sky, from further away than the moon.')+' '+esc(two())+'</p>';
    m.choices=[{text:'Nobody else has an eye like this',fn:function(){log('👁️ You were born with the '+x.n+', the eye of '+x.t+'. Nobody else in the world has it.','good');}}];return m;}
  function grow(l){S.ot.l=l;tlAdd('👁️ '+eye().n+': level '+l,'kg');log('👁️ '+eye().n+', level '+l+': '+put(eye().r[l-1]),'good');
    if(l<4){queueModal(scene(l));return;}
    S.ot.p=S.ot.p===1?1:0;queueModal(scene(4,eye().p.map(function(q,i){return {text:q[0]+': '+q[1],fn:function(){S.ot.p=i;log('👁️ You take the path of '+q[0]+'.','good');}};})));}
  function known(){var o=S.ot,m=scene(o.l),x=eye();m.title='👁️ '+x.n+' · the eye you were born with';
    m.html='<div class="ge-m">'+pic(o.e)+'</div><div class="mt">You’ve always had it: one white eye, and one that nobody else has. You’ve only ever been careful who sees it.</div><p class="ge-n"><b>'+esc(x.n)+' '+x.j+', the eye of '+esc(x.t)+'</b> Level '+o.l+'. Its tree is on the page with your skills.</p>'+(o.h?'<p class="ge-n">🕯️ The Shūkon’s come down to you as well. The dead of your family know your name already.</p>':'');
    if(o.l===4)m.choices=x.p.map(function(q,i){return {text:q[0]+': '+q[1],fn:function(){S.ot.p=i;}};});
    log('👁️ The eye you were born with: '+x.n+', the eye of '+x.t+'.','good');return m;}
  /* Lives from before this release: the eye has always been there, and you say where the family comes from. */
  function late(){var s=S,d=s.kg&&s.kg.kg_tenseigan?'moon':s.kg&&s.kg.kg_rinnegan?'sky':'';deal(s,d);s.ot.l=byAge(s);s.ot.s=1;
    if(d){queueModal(known());return;}
    var fin=function(b){return function(){s.ot.b=b;settle(s);modalQ.unshift(known());};};
    queueModal({title:'🌙 Where does your family come from?',text:'The Ōtsutsuki are two families that haven’t spoken for a thousand years.\n\nOne lived on the moon and watched over the Earth. The other came from further away, and it came to take something.\n\nYour grandmother only told you once, and she whispered.',choices:[{text:'🌙 From the moon',fn:fin('moon')},{text:'🌌 From the sky',fn:fin('sky')}]});}

  /* ---- found: a stone in a field, and nobody to ask ---- */
  var FOUND='There’s a stone in a field, and it wasn’t there yesterday. It’s round and hollow, and as big as a washtub. The farmer puts his hand on it. It’s warm.\n\nYou’re lying inside. Nobody’s with you. There’s no letter and no name, and nobody ever comes to ask.\n\nThey take you to the children’s home. They take the stone along, too, because nobody knows what else to do with it. It stands in the yard, and the children use it as a boat.';
  var CLUES=[
    {id:'stone',ok:function(s){return s.age>=5&&s.age<=12;},t:'The boat',x:'Everybody’s been in the boat today, and now it’s your turn. The others say it’s cold inside.\n\nIt isn’t. The moment you sit down, it gets warm, and there are lines on the wall, thin and bright. They move out of your way like fish.\n\nYou climb out. They’re gone.',
      a:[['Get the others to look','Five heads in a hollow stone. Nothing happens. “You’re making it up,” says one of them, but he doesn’t sit in it again.','perception'],['Keep it to yourself','At night you sneak out in your socks and sit in it until your feet are warm.','willpower']]},
    {id:'bumps',ok:function(s){return s.age>=7;},t:'Head lice',x:'It’s only because of the lice. The nurse is combing everybody, one after the other, and with you the comb gets stuck.\n\nShe feels with her fingers. There are two of them, left and right, under the hair: hard, and quite even. “Did you bump your head?” she asks.\n\n“On both sides?” you say.',
      a:[['Ask her what it is','She looks it up in three books. Then she looks at you, shuts the third one and says that it’s growing pains.','intelligence'],['Wear a hat','You wear a hat until spring. Nobody says anything. Half the class wears hats, because of the lice.','willpower']]},
    {id:'sky',ok:function(s){return s.age>=6;},t:'The wrong homework',x:function(s){return 'You’re supposed to draw where you come from. The others draw houses, and a dog, and a mother who’s bigger than the house.\n\nYou don’t think about it, you just draw. When the bell rings, '+(s.ot.b==='moon'?'there’s a white place without any trees on your sheet, and a blue ball hanging in a black sky.':'there’s a black circle on your sheet with a ring of light round it, and two people standing on the edge, holding hands.')+'\n\nYou’ve never seen that place. You know where the stairs are.';},
      a:[['Hand it in','You get a good mark, and a note for the matron. Nobody tells you what’s in the note.','intelligence'],['Draw a house instead','You draw a house with a dog. You give the dog two little horns, without noticing.','perception']]},
    {id:'pale',ok:function(s){return s.age>=6;},t:'Somebody steps aside',x:function(s){return (s.village==='village_konoha'?'It’s a narrow street, and an old Hyūga’s coming towards you. They never step aside for anybody, the old ones. The veins round his eyes stand out for a moment, out of habit.':'It’s a narrow street, and an old man’s coming towards you with a stick. His eyes are quite white, and you think he’s blind until he looks at you.')+'\n\nHe stops. He goes to the wall, as far as he can, and he bows until his nose nearly touches his knees.\n\n“So there’s one left,” he says to the ground.';},
      a:[['“One what?”','He doesn’t dare to say it. He only points up, with one finger, and he keeps his head down while he does it.','perception'],['Bow back','So you’re both standing there, bowing at each other, and a woman with a handcart has to wait. She’s seen a lot, but not that.','willpower']]},
    {id:'monk',ok:function(s){return s.age>=8;},t:'The picture scroll',x:'A monk’s come to the market with a picture scroll. For one coin he rolls it on a bit further.\n\nThere’s a tree, as high as the clouds. There’s a woman with long white hair, and she’s eating something. Next to her somebody’s left a space, and painted it over.\n\nShe’s got horns. She’s got one eye in her forehead, and it isn’t the same as yours. It’s like an older sister of yours.',
      a:[['Give him another coin','He rolls it back instead of on. “There isn’t any more,” he says. “There’s never any more. Whoever painted it was in a hurry.”','intelligence'],['Ask about the space','“A man who was with her,” he says. “They always came in twos.” Then he’s packing up, though it’s only noon.','perception']]},
    {id:'blood',ok:function(s){return s.age>=10;},t:'The jar on the shelf',x:'They’ve taken blood from everybody, and yours is the last jar on the shelf. It’s been standing there for a week, because nobody wants to have it in the cupboard with the others.\n\n“It doesn’t go off,” says the medic. “It doesn’t even dry. I put it next to a dead fly.” She’s lowering her voice. “I had to open the window for the fly.”',
      a:[['Ask her to throw it away','She promises. Two days later the jar’s gone, and so’s the page about you. She says the wind did it.','willpower'],['Ask what’s in it','“More chakra than in me,” she says. “In the jar, I mean. Not in you. I’d rather not work that one out.”','intelligence']]},
    {id:'night',ok:function(s){return s.age>=7&&s.ot.h;},t:'Counting',x:'Other children count sheep. You count the people.\n\nThey’re very far up. You don’t see them, you only know that they’re there, as you know in the dark that somebody’s in the room. Old ones, and a few young ones, and a lot of them who are quite still.\n\nTonight one of them’s counting as well. They get to you. They stop.',
      a:[['Say good night','Nobody answers. But it feels as if somebody up there had sat down, rather suddenly.','willpower'],['Pull the blanket over your head','It doesn’t help. It’s not that sort of thing. But it’s warm.','perception']]},
    {id:'enemy',ok:function(s){return s.age>=13&&s.ot.u>=1;},t:'Somebody gives up',x:'He’s had the better of you so far, and now he’s got you by the collar. Then your hair falls back, and he sees the eye from close up.\n\nHe lets go. He puts his sword down on the grass, quite carefully, and his purse next to it.\n\n“I’ve got children,” he says. “My grandfather told me about you lot. Please. Not this world.”',
      a:[['“I’m not going to do anything to you”','“That’s what the other one said,” he says. He’s gone before you can ask which other one.','intelligence'],['Ask about the grandfather','He says there was a hole where the village used to be, and that the hole was green inside. He doesn’t want to say any more.','perception']]}
  ];
  function truthText(){var o=S.ot;
    return 'You go back to the stone. You’ve grown, and you only just fit in. You pull your knees up, and you put your hand on the wall.\n\nThis time the lines don’t swim away. They stand still, and you can read them. Nobody’s ever taught you to. The first word’s Ōtsutsuki, and it’s you.\n\n'+
      (o.b==='moon'?'Your people lived up there, on the moon, and watched over the Earth. They quarrelled about it until there was hardly anybody left. Somebody didn’t want you to be one more in that quarrel. So they put you in here, and shut the lid, and aimed at a field.':'Your people go from world to world, always in twos. They plant a tree, and they wait, and when they move on there’s nothing left. One of two can’t come back from that. Somebody was supposed to take you along, for later. Somebody else shut the lid instead, and aimed at a field.')+
      (o.h?'\n\nAnd then everybody you’ve ever counted at night goes quiet, like a room when somebody comes in.\n\nYou aren’t just one of them. You’re from the main family. That’s why the dead lend you their eyes, and why none of the others could ever raise a hand against you. Up there they’ve been counting, too, for all these years. One was always missing.':'')+
      '\n\nOutside they’re calling that supper’s ready.';}
  function truth(){var o=S.ot,f=o.f;f.t=curYear();tlAdd('🪨 You found out where you’re from','kg');
    var end=function(m,st,t){return function(){f.m=m;if(st)S.stats[st]=clamp((S.stats[st]||0)+4,0,100);else{S.villageStanding=clamp((S.villageStanding==null?50:S.villageStanding)+6,0,100);S.happiness=clamp((S.happiness||50)+10,0,100);}log('🪨 You’re an Ōtsutsuki'+(o.h?', from the main family':'')+'. '+t,'kg');};};
    queueModal({title:'🪨 Where you’re from',tag:'Ōtsutsuki',html:'<div class="ge-m">'+pic(o.e)+'</div><div class="mt">'+esc(truthText())+'</div>',choices:[
      {text:'“One day I’m going up there”',fn:end('up','willpower','One day you’re going up there, and somebody’s going to explain this to you.')},
      {text:'“I’m from here”',fn:end('here','','You went in to supper. There was soup. You’re from here.')},
      {text:'Nobody must ever know',fn:end('hide','intelligence','You filled the stone with earth and planted beans in it. Nobody must ever know.')}]});}
  function clue(c){var f=S.ot.f;f.c.push(c.id);f.y=curYear();
    queueModal({title:'🪨 '+c.t,tag:'Where you’re from',text:put(typeof c.x==='function'?c.x(S):c.x),choices:c.a.map(function(q){return {text:q[0],fn:function(){S.stats[q[2]]=clamp((S.stats[q[2]]||0)+1,0,100);log('🪨 '+c.t+'. '+q[1],'info');modalQ.unshift({title:'🪨 '+c.t,text:q[1],choices:[{text:'Continue'}]});}};})});}
  /* One thing at a time: three clues, two years apart, from different places. Then you find out. */
  function foundYear(){var f=S.ot.f;if(!f||f.t||S.age<5)return false;
    if(f.c.length>=3){if(S.age>=14&&curYear()-(f.y||0)>=2){truth();return true;}return false;}
    if(f.y!=null&&curYear()-f.y<2)return false;
    var L=CLUES.filter(function(c){return f.c.indexOf(c.id)<0&&c.ok(S);});if(!L.length||f.c.length===2&&S.age<12||R()<.45)return false;
    var n=S.ot.h&&f.c.length===1&&L.filter(function(c){return c.id==='night';})[0];clue(n||L[Math.floor(R()*L.length)]);return true;}
  /* What some of the eyes do outside a fight: one small scene now and then, each once in a life (S.ot.n).
     People are taken with whoever has the far eye. It can be seen, and that's all: it never leads to courting or marriage, and never touches children. */
  var TALES={
    sozo:[
      {id:'mended',ok:function(s){return s.age>=8;},t:'The cup',x:'It was her husband’s cup, and it’s in eleven pieces. She’s brought them in a cloth, and she doesn’t ask for anything. She only puts the cloth down in front of you.\n\nYou could make it new. You could make it so new that nobody would ever see it.',
        a:[['Make it new','It’s perfect. She turns it round and round. “There used to be a chip,” she says, “where he always bit it.” You put the chip back.','perception'],['Mend it, and leave the lines','You can see every single crack, like a map. She runs her thumb along one of them. “That’s from today,” she says, and she sounds quite pleased.','intelligence']]},
      {id:'bird',ok:function(s){return s.age>=10;},t:'A bird with one wing',x:'You’ve made a bird. You were talking to somebody, and you only gave it one wing.\n\nYou want to take it apart again. It’s looking at you. It hops onto your shoe.\n\nYou didn’t put a heart in. You’re quite sure about that. You can feel it through your shoe, all the same.',
        a:[['Give it the other wing','It flies three times round the house and off over the roof. Every spring there’s an earth-coloured feather on your window sill.','willpower'],['Keep it the way it is','It lives in your sleeve for a year. It can’t fly, and it’s terribly rude to pigeons.','perception']]},
      {id:'money',ok:function(s){return s.age>=14;},t:'A man with an idea',x:'“Gold,” says the man. He’s ordered tea for both of you. “You look at a stone, and it’s gold. We share. I’ve got a cart.”\n\nYou’ve tried it, of course you have. It works. It’s very yellow, and after three days it remembers that it’s a stone.\n\nHe’s already pouring you another cup.',
        a:[['Tell him about the three days','He thinks about it. “How far do you get in three days,” he asks, “with a cart?” You pay for your own tea.','intelligence'],['Make him something else','You make him a good pair of shoes, because his are dreadful. He’s very quiet then. He comes by every New Year, and he’s still wearing them.','willpower']]}],
    senri:[
      {id:'flowers',ok:function(s){return s.age>=18;},t:'Eleven bunches of flowers',x:'The baker won’t take your money. “Not from you,” he says, and he’s as red as his jam. Behind you a grown man’s carrying your bag. You didn’t ask him to.\n\nAt home there are flowers outside the door, from eleven people. Two of the bunches come from the same garden, and it isn’t the garden of either of them.\n\nIt’s the eye. They can’t help it. That’s what’s wrong with it.',
        a:[['Pay all the same','You put the money on the counter and walk away quickly. He runs after you with the change, and with a cake.','willpower'],['Tell them it’s only the eye','“We know,” they say, and they sigh. It doesn’t help at all. But now there’s a box by the door, and on Fridays all the flowers go to the hospital.','intelligence']]},
      {id:'leek',ok:function(s){return s.age>=18;},t:'The woman with the leeks',x:'There’s one person in the market who’s never smiled at you. She’s about seventy, and she sells leeks.\n\n“You’re in the way,” she says. “Do you want something or not?”\n\nYou nearly start crying. It’s the nicest thing anybody’s said to you for weeks.',
        a:[['Buy a leek','You don’t like leeks. You go back every Thursday, for years. She never once asks how you are.','willpower'],['Ask her why it doesn’t work on her','“Why what doesn’t work?” she says. You look into her past, to be sure. There’s a great-grandfather in it with very white eyes, and nobody’s ever told her.','perception']]},
      {id:'first',ok:function(s){return s.age>=12;},t:'The first page',x:function(s){return 'You can see everything that’s ever happened, back to your first day. You’ve put it off for a long time.\n\n'+(s.ot.f?'There’s the field, and the stone. There’s the farmer, and he’s younger than you remember him. He takes off his coat and wraps you up in it, though it’s raining. You never knew that it was raining.\n\nOne second earlier there’s nothing. It’s like a book that somebody’s torn the first page out of.':'There’s the room, and the lamp. Everybody’s there, and they all look so young. Somebody’s saying your name for the first time, to try it out, and then once more, because it fits.\n\nOne second earlier there’s nothing. That’s the only door in the world that’s shut.');},
        a:[['Watch it once more','You watch it once more. Then you make yourself a rule: only on birthdays.','willpower'],['Look for the torn edge','You look at the last second for so long that you know every drop and every thread in it. There’s nothing behind it. There is a smell, though.','perception']]},
      {id:'till',ok:function(s){return s.age>=14;},t:'You know who it was',x:'There’s money missing at the tea house, and they’ve sent the girl away who washes the cups.\n\nYou only had to look. It was the landlord’s own brother, on Sunday, and it wasn’t the first time. He’s ill. He hasn’t told anybody that, either.\n\nNobody’s asked you. Nobody knows that you know.',
        a:[['Tell the landlord','He goes quite pale. The girl’s back the next morning. His brother’s sitting at the corner table, and the medic’s sitting next to him.','intelligence'],['Talk to the brother first','“How long have you known?” he asks. “Since just now,” you say. He goes in by himself. You wait outside, until you hear that they’re both crying.','perception']]}],
    jogan:[
      {id:'soup',ok:function(s){return s.age>=8;},t:'It’s open again',x:'You’re having supper, and your eye opens. Not you. It. It’s looking at the cupboard.\n\n“What’s wrong?” somebody asks.\n\nThere’s nobody by the cupboard. There’s only a bit of chakra, about as tall as a man, and it’s holding its breath.',
        a:[['Throw the soup','Now everybody can see him: he’s got noodles on. He’d come for a list that hung on the wall. He leaves without it, and without his left shoe.','perception'],['“Would you like some, too?”','It’s quiet for a long time. Then the window opens, all by itself, and shuts again very gently. The next day there’s a melon outside the door.','willpower']]},
      {id:'seam',ok:function(s){return s.age>=10;},t:'Behind the washing',x:'Between two sheets, where the wind always gets caught, there’s a thin place. You noticed it weeks ago.\n\nToday it’s as thin as paper. There’s warm air coming through, and it smells of something that doesn’t grow here. You put your hand in, up to the elbow.\n\nSomebody takes it. They shake it, quite politely, and let go.',
        a:[['Wave','You wave. You don’t know whether they’ve got eyes. In spring there’s a blue feather pegged to the line, and it doesn’t belong to any bird.','perception'],['Sew it up','You pull the edges together, as you’ve seen people do it with trousers. It holds. Sometimes you feel sorry about it.','willpower']]},
      {id:'gate',ok:function(s){return s.age>=14;},t:'Two hundred years of monks',x:'The monk’s quite out of breath. “How did you get in here?” he asks.\n\n“Through the gate,” you say. It was open. At least there was a place in it where it was tired.\n\nNobody’s got through that seal for two hundred years. They renew it every morning, eleven men, and they sing. He asks you very quietly not to tell the abbot.',
        a:[['Show them the tired place','Now they sing one note higher at that place. It’s awful. But it holds.','intelligence'],['Ask what’s behind it','He’s never been told. You have a look: it’s a barrel of plums, very old ones. You say it’s something terrible, and he’s happy.','perception']]}]};
  function tale(){var o=S.ot,L=TALES[o.e];if(!L||o.l<2)return false;var n=o.n||[];L=L.filter(function(q){return n.indexOf(q.id)<0&&q.ok(S);});if(!L.length||o.ny!=null&&curYear()-o.ny<3||R()<.6)return false;
    var c=L[Math.floor(R()*L.length)];o.n=n.concat(c.id);o.ny=curYear();
    queueModal({title:'👁️ '+c.t,tag:EYES[o.e].n,text:typeof c.x==='function'?c.x(S):c.x,choices:c.a.map(function(q){return {text:q[0],fn:function(){S.stats[q[2]]=clamp((S.stats[q[2]]||0)+2,0,100);log('👁️ '+c.t+'. '+q[1],'info');modalQ.unshift({title:'👁️ '+c.t,text:q[1],choices:[{text:'Continue'}]});}};})});return true;}
  function secret(){return !!(has(S)&&S.ot.f&&!S.ot.f.t);}

  var ALONE=false,VIL=['village_konoha','village_suna','village_kiri','village_kumo','village_iwa'];
  var _mf=makeFamily;makeFamily=function(){if(ALONE)return;return _mf.apply(this,arguments);};
  var _nl=newLife;newLife=function(o){var q=o,f=!!(o&&o.clan===CL&&VIL.indexOf(o.village)>=0);
    if(f&&o.by!=null&&o.by<1){q=Object.assign({},o,{village:'village_none'});f=false;}                // no villages yet, and nobody to find you
    ALONE=f;var r;try{r=_nl.call(this,q);}finally{ALONE=false;}
    if(!is(S)||S.ot)return r;deal(S);if(!f)return r;
    S.ot.a=1;S.ot.f={c:[]};if(R()<.2)S.ot.h=1;
    var c=CLAN[CL];if(c.rival&&S.rel)S.rel[c.rival.clan]=0;
    (S.log||[]).forEach(function(l){if(l&&typeof l.t==='string')l.t=l.t.replace(/^You were born into the Ōtsutsuki clan in .*? Your name is /,'Somebody found you in a field outside '+vname(S.village)+'. They called you ');});
    S.log=(S.log||[]).filter(function(l){return !(l&&/^(Your clan has a bitter feud|👨‍👩‍👧 You were born in )/.test(l.t||''));});
    return r;};
  var _fe=feudEncounter;feudEncounter=function(){if(has(S)&&S.ot.a)return;return _fe.apply(this,arguments);};                          // no clan, no feud of the clan (and no name for it, either)
  var _pe=pickClanEvent;pickClanEvent=function(){return has(S)&&S.ot.a?null:_pe.apply(this,arguments);};                      // nobody of the clan is here: no hill, no elders, no shrine
  var _ov=p4canOverthrow;p4canOverthrow=function(s){var q=s||S;return has(q)&&q.ot.a?p4chk([{t:'Somebody of your clan to lead',ok:false}]):_ov.apply(this,arguments);};
  var _mi=migrateProg;migrateProg=function(o){var r=_mi.apply(this,arguments);tidy(o);return r;};
  var _ag=ageUp;ageUp=function(){var a=S&&S.age,r=_ag.apply(this,arguments);if(!S||!S.alive||S.age===a||!is(S))return r;
    if(!S.ot){late();return r;}tidy(S);if(!S.ot)return r;settle(S);
    if(!yearly()&&!foundYear())tale();return r;};
  /* the eye itself: birth, and levels 1 to 4. A life among the worlds (wander.js) calls it, too */
  function yearly(){if(!S.ot.s)birth();var l=S.ot.l;if(l<3&&l<byAge(S)){grow(l+1);return true;}if(l===3&&S.age>=16&&S.ot.w4){grow(4);return true;}return false;}
  /* An heir has an eye of their own. The Shūkon is a right: it's handed down. */
  var _co=continueAs;continueAs=function(){var o=S,r=_co.apply(this,arguments);
    if(r&&S&&S!==o&&is(S))try{var p=o.ot||{};deal(S,p.b);S.ot.l=byAge(S);S.ot.s=1;if(p.h)S.ot.h=1;if(p.a)S.ot.a=1;save();if(!HEADLESS)queueModal(known());}catch(x){if(window.SL_DEBUG)throw x;}return r;};
  try{famAPI.continueAs=continueAs;}catch(e){}
  /* the page for a new life: the same clan, but found in a village */
  var _oc=openCreate;openCreate=function(){var r=_oc.apply(this,arguments);if(HEADLESS)return r;
    var c=$('c-clan'),v=$('c-vil'),n=$('c-vnote');if(!c||!v)return r;
    var note=function(){if(c.value===CL&&n)n.textContent=v.value==='village_none'?'You grow up with your family. They hide their horns, and they live far away from any village.':'You’re found here as a baby. You’ve got no family, and nobody knows what you are. You’ll find out. Before the villages were founded, you grow up with the clan.';},
      more=function(){if(c.value!==CL)return;VIL.forEach(function(id){if(!v.querySelector('option[value="'+id+'"]'))v.insertAdjacentHTML('beforeend','<option value="'+id+'">'+VILLAGES[id].e+' '+esc(vname(id))+' (found there, alone)</option>');});v.options[0].textContent='With your family, in no village';note();};
    c.addEventListener('change',more);v.addEventListener('change',note);more();return r;};

  /* ---- in a fight ---- */
  var COST={a:.05,d:.05,g:.12,x:.15},CD={a:0,d:3,g:5,x:7};
  function pay(c,k){c.p.ch=Math.max(0,c.p.ch-Math.round(c.p.maxch*COST[k]));}
  function can(c,st,k){return (st.cd[k]||0)<=0&&c.p.ch>=Math.round(c.p.maxch*COST[k]);}
  function off(c,st,k){return st.cd[k]>0?'Again in '+st.cd[k]+(st.cd[k]===1?' round':' rounds'):c.p.ch<Math.round(c.p.maxch*COST[k])?'Not enough chakra':'';}
  function force(){return (1+.02*Math.min(10,S.ot.u))*(S.ot.l>=4?1.25:S.ot.l>=3?1.1:1);}
  function hit(c,x,type,through){var o=c.e,sh=o.shield,gd=o.guard;if(through){o.shield=0;o.guard=0;}var r=K.sureHit(c,c.p,o,basePow(c.p.lv)*x*force(),type||'ninjutsu');if(through)o.shield=sh;return r.dmg+(r.abs||0);}
  function heal(c,x){var p=c.p,h=Math.min(p.maxhp-p.hp,Math.round(p.maxhp*x));p.hp+=h;return h;}
  function me(c){return c&&c.cf?CLANFIGHT.find(c,'otsutsuki','p'):null;}
  function path(n,c){var st=me(c);return S.ot.l>=4&&S.ot.p===n&&(!st||st.e===S.ot.e);}                     // a borrowed eye has no path
  function kin(c){var en=c.spec.enemy||{},p=CHAR[en.cid||en.id];return (p?p.clan:en.clan||en.wsClan)===CL;}
  var BTN={
    shinju:{a:['🌱 Root','It drinks their chakra and fills the store'],d:['🪵 Bark','Swallows a ninjutsu, softens everything else'],g:['⚡ Lightning','Empties the store. The fuller, the harder']},
    jiku:{a:['🔁 Swap','Hit from where you weren’t'],d:['👣 One step','The blow misses'],g:['⏳ Slow','They act every other round, for 4 rounds']},
    nichirin:{a:['🔥 Spark','A hit that burns for 3 rounds'],d:['☀️ Flash','They don’t see you this round'],g:['🗡️ Blade of light','No shield, no guard']},
    kokugan:{a:['🪨 Drop','Small when it flies, big when it lands'],d:['🐜 Shrink','The blow goes over you'],g:['🍚 Keep','Catch a ninjutsu, or throw back what you’ve kept']},
    sozo:{a:['✨ Make','Something heavy, out of nothing'],d:['🏜️ Sand','What’s coming at you falls apart'],g:['🐕 Animal','A hit, and it stays with you for 4 rounds']},
    tengoku:{a:['⚓ Heavy','A hit, and their next blow is a weak one'],d:['💨 Push','Most of the blow goes home'],g:['🕳️ Gravity well','They’re stuck in it']},
    jogan:{a:['🎯 Weak point','Harder each time you find it, up to three'],d:['🌀 Rift','The blow goes in and is gone'],g:['🕳️ Floor','It opens under them. They fall, then they land']},
    senri:{a:['🔭 Seen before','The longer you’ve watched, the harder'],d:['🤍 They can’t','They don’t want to hurt you'],g:['📖 Two rounds ahead','A hit, and you’re never where theirs lands']},
    kagan:{a:['🌼 Pollen','A small hit. They may doze off'],d:['🌸 Petals','Hardly anything finds you'],g:null}
  };
  var USE={
    shinju:{
      a:function(c,st){var o=c.e,t=Math.min(o.ch,Math.round(o.maxch*.14));o.ch-=t;st.store=Math.min(100,st.store+24);var d=hit(c,.95),h=path(1,c)?heal(c,.035):0;K.say(c,'🌱','A root comes up under {n} and drinks: '+d+', and a good swallow of chakra.'+(h?' You feel better for it: +'+h+'.':''));},
      d:function(c){K.say(c,'🪵','Bark grows over your arms. It smells of rain.');},
      g:function(c,st){var s=st.store,d=hit(c,(1.3+s/100*2.6)*(path(0,c)?1.35:1));st.store=path(0,c)?Math.round(s/3):0;K.say(c,'⚡','You let it go. It comes up out of the ground, right where {n}’s standing: '+d+'.');}},
    jiku:{
      a:function(c){var d=hit(c,1.4,'',path(0,c));K.say(c,'🔁','There’s a stone where you were, and you’re where the stone was: behind {n}. '+d+'.');},
      d:function(c){K.say(c,'👣','One step, and you’re standing over there.');},
      g:function(c,st){st.slow=K.tough(c)?3:4;st.beat=0;var d=hit(c,1.1);K.say(c,'⏳','Round {n} everything gets as slow as honey. Not round you: '+d+'.');}},
    nichirin:{
      a:function(c,st){var d=hit(c,.95);st.burn=3;st.heat=1;K.say(c,'🔥','You only look at {n}’s sleeve. That’s enough: '+d+', and it goes on burning.');},
      d:function(c){K.say(c,'☀️','You open the eye all the way. For a moment there’s nothing but white.');},
      g:function(c){var d=hit(c,2.5,'',true);K.say(c,'🗡️','A line of light, quite quiet. {n} had a guard up. It’s got two halves now: '+d+'.');}},
    kokugan:{
      a:function(c){var d=hit(c,path(0,c)?1.75:1.6);K.say(c,'🪨',K.pick(c,['You flick a pebble. It arrives as a boulder: ','Something tiny comes down over {n}. It isn’t tiny any more: ','A grain of sand, a wink, and a rock as big as a cart: '])+d+'.');},
      d:function(c,st){st.sly=1;K.say(c,'🐜','You’re suddenly as big as a thumb.');},
      g:function(c,st){if(st.kept>0){var k=st.kept,d=hit(c,1.6+1.35*k);st.kept=0;K.say(c,'🍚','You undo the button of your pocket. Everything {n} has thrown comes back at once: '+d+'.');}else{K.say(c,'🍚','You hold your hand open and wait for something to fly.');st.cd.g=0;c.p.ch=Math.min(c.p.maxch,c.p.ch+Math.round(c.p.maxch*COST.g*.7));}}},
    sozo:{
      a:function(c){var d=hit(c,1.55);K.say(c,'✨',K.pick(c,['You think of an anvil. It’s already falling: ','There’s a wall where there wasn’t one, and it’s tipping over onto {n}: ','You draw a spear out of the air, still warm: ','A temple bell, a very big one. It lands round {n} and rings: '])+d+'.');},
      d:function(c){K.say(c,'🏜️','You look at how it’s been put together, and you undo the first knot.');},
      g:function(c,st){st.pets=path(0,c)?2:1;st.pet=4;var d=hit(c,1.35);K.say(c,'🐕',(st.pets>1?'The ground gets up. It’s two animals: a dog with terrible ears, and an ox. ':'The ground gets up, and it’s a dog. The ears aren’t very good. ')+'{n} finds out about the teeth: '+d+'.');}},
    tengoku:{
      a:function(c,st){st.press=2;var d=hit(c,.95);K.say(c,'⚓','{n} suddenly weighs as much as a house: '+d+'. Lifting an arm takes a while now.');},
      d:function(c){var d=hit(c,.55);K.say(c,'💨','You push, and everything goes: dust, stones, {n}. '+d+'.');},
      g:function(c,st){st.well=K.tough(c)?1:2;var d=hit(c,path(0,c)?1.7:1);K.say(c,'🕳️','The ground under {n} turns into a hole that isn’t one. Everything falls into it, and stays: '+d+'.');}},
    jogan:{
      a:function(c,st){var n=st.pt||0,d=hit(c,1.05+.16*n);st.pt=Math.min(3,n+1);K.say(c,'🎯',K.pick(c,['A bit to the left, about as high as the third rib: ','There’s a place where {n}’s tired. You put two fingers on it: ','You don’t hit hard. You only hit there: '])+d+'.');
        if(st.pt===3&&path(1,c)){st.pt=0;K.lose(c);c.e.sts=(c.e.sts||[]).filter(function(q){return q.k!=='seal';});addSts(c.e,{id:'seal',k:'seal',ic:'🔒',lab:'jutsu-sealed',t:K.tough(c)?2:3});K.say(c,'🔒','That was the third one. {n}’s chakra stands still, like a stopped clock.');}},
      d:function(c){K.say(c,'🌀','You pull the air apart, as wide as a window.');},
      g:function(c,st){st.fall=1;var d=hit(c,1.8);K.say(c,'🕳️','The ground under {n}’s feet is a hole, and there’s sky in it. {n} comes back from above: '+d+'.');}},
    senri:{
      a:function(c,st){var d=hit(c,.95+.11*(st.watch||0));K.say(c,'🔭',K.pick(c,['{n} always drops the left shoulder first. You’ve seen it often enough: ','There was somebody, years ago, who got {n} exactly here: ','You know the scar, and how it got there: '])+d+'.');},
      d:function(c){K.say(c,'🤍','You look at {n}, and that’s all you do.');},
      g:function(c,st){st.know=K.tough(c)?1:2;var d=hit(c,1.35);K.say(c,'📖','You’ve watched this already, from up there. You know where you’ll be standing, and where {n} will: '+d+'.');}},
    kagan:{
      a:function(c,st){var d=hit(c,.64);if(path(1,c)){st.burn=3;st.heat=.7;}if(R()<(K.tough(c)?.18:.27)){st.doze=1;K.say(c,'🌼','Yellow dust. {n} sneezes: '+d+'. And yawns.');}else K.say(c,'🌼','Yellow dust. {n} sneezes: '+d+'.');},
      d:function(c){K.say(c,'🌸','There are petals in the air, more and more of them.');}}
  };
  /* Level 5, the great one: it comes with the first chakra fruit (wander.js). b: button, s: the scene, u: what it does. st.gr = {k, t} for what goes on for some rounds */
  var GREAT={
    shinju:{b:['🌳 Grove','A wood out of nowhere. It drinks for 3 rounds'],s:'It starts under your feet, and when you turn round there’s a wood. It’s never stood here before. The branches bow.',u:function(c,st){st.gr={k:'shinju',t:3};var d=hit(c,2.4);K.say(c,'🌳','There’s a wood where there wasn’t one. Three roots have got hold of {n}: '+d+'.');}},
    jiku:{b:['🕰️ Later','A blow that lands in 2 rounds, and can’t be dodged'],s:'You drop a cup, and it doesn’t fall. You go for a walk. In the evening you say “now”, and it breaks.',u:function(c,st){st.gr={k:'jiku',t:2};var d=hit(c,1.3);K.say(c,'🕰️','You hit {n}: '+d+'. And you hit {n} a second time, only that one comes later.');}},
    nichirin:{b:['☀️ A small sun','It circles round you for 5 rounds'],s:'You open your hand, and something rises out of it, as big as an orange. It goes round you, quite calmly. All the cocks in the valley crow.',u:function(c,st){st.gr={k:'nichirin',t:5};var d=hit(c,1.9);K.say(c,'☀️','A sun as big as an orange rises out of your hand: '+d+'. It stays.');}},
    sozo:{b:['🐘 The whole pack','Three animals for 5 rounds'],s:'You only wanted to make a dog. It gets bigger, and then there are three, and one of them’s got a trunk. They look at you as if you were late.',u:function(c,st){st.pets=3;st.pet=5;var d=hit(c,2.2);K.say(c,'🐘','Half the field gets up: a dog, an ox, and something with a trunk. '+d+'.');}},
    kokugan:{b:['⬛ Daikokuten','Everything you’ve ever put away, at once'],s:'There’s a place behind your eye, and it’s full: rocks, a bridge, half a roof. It’s all still warm from the day you put it there. Nothing in it has got any older.',u:function(c){var d=hit(c,4.1);K.say(c,'⬛','It gets dark over {n}. It’s a cube as big as a castle, and it’s coming down: '+d+'.');}},
    tengoku:{b:['🪨 From above','You’re in the air, and so are the rocks'],s:'You let go of the ground. It’s the ground that seems offended. Round you the rocks go up as well, as big as houses, and wait to hear what you want.',u:function(c,st){st.fly=K.tough(c)?1:2;var d=hit(c,3.1);K.say(c,'🪨','You’re standing in the air, and a hillside’s standing next to you. You point: '+d+'.');}},
    jogan:{b:['🕳️ All the doors','They fall through one after the other'],s:'You see them all at once: every door there’s ever been, as thin as scratches in the air. They’d only been waiting for somebody to push.',u:function(c,st){st.fall=K.tough(c)?1:2;var d=hit(c,2.9);K.say(c,'🕳️','{n} falls through the floor, out of the sky, through a lake and into the floor again: '+d+'.');}},
    senri:{b:['🤍 Nobody wants to','They don’t raise a hand for 3 rounds. A strong one holds back'],s:'A whole army’s standing in front of you. You look at them. Somebody at the front takes off his helmet and says that it’s actually a lovely day.',u:function(c,st){st.gr={k:'senri',t:3};var d=hit(c,1.9);K.say(c,'🤍','{n} suddenly can’t remember why you’re enemies. You can: '+d+'.');}},
    kagan:{b:['🌺 A field of flowers','Heals you now, and for 4 more rounds'],s:'You breathe out, and there’s a field. It goes on to the horizon. Something in your chest that you’d had since you were ten isn’t there any more.',u:function(c,st){st.gr={k:'kagan',t:4};var h=heal(c,.34),d=hit(c,1.5);K.say(c,'🌺','There’s a field of flowers, as far as you can see: +'+h+'. {n}’s standing in the middle of it and can’t stop yawning: '+d+'.');}}
  };
  var SIGHT={
    shinju:function(c){return '{n} has '+K.pct(c.e.ch/Math.max(1,c.e.maxch))+'% chakra left. ';},
    jiku:function(c,st){var P=c.plan,m=P&&itMove(c,P.act);return m?'A moment ahead you see '+m.name+'. ':P&&P.act==='guard'?'A moment ahead {n} is waiting. ':'A moment ahead {n} just hits you. ';},
    nichirin:function(c,st){return st.burn>0?'{n} is burning, '+st.burn+(st.burn===1?' more round. ':' more rounds. '):'You see where {n}’s warm, and where {n}’s afraid. ';},
    kokugan:function(c,st){var q=c.e.hp/c.e.maxhp;return '{n}’s flame: '+(q>.75?'tall and steady':q>.45?'flickering':q>.2?'low':'nearly out')+' ('+K.pct(q)+'%). '+(st.kept?'Kept: '+st.kept+'. ':'');},
    sozo:function(c,st){return st.pet>0?(st.pets>1?'Your animals are':'Your animal’s')+' with you for '+st.pet+(st.pet===1?' more round. ':' more rounds. '):'You see what {n}’s made of: mostly water, and a good deal of worry. ';},
    tengoku:function(c,st){return st.well>0?'{n} is stuck in the well. ':st.press>0?'{n} is carrying a house. ':'What’s thrown at you bends away a little. ';},
    jogan:function(c,st){var n=st.pt||0;return n?'Weak points found: '+n+' of 3. ':'You see every point where {n}’s chakra turns a corner. ';},
    senri:function(c,st){var P=c.plan,m=P&&itMove(c,P.act);return (m?'{n} did this once before, and it was '+m.name+'. ':P&&P.act==='guard'?'You know this pause. {n} is waiting. ':'You know this step. {n} just hits you. ')+'Watched: '+(st.watch||0)+' of 5. ';},
    kagan:function(c){var q=c.e.hp/c.e.maxhp;return q<.5?'You see exactly where {n}’s hurt. ':'{n} is in good health. So far. ';}
  };
  CLANFIGHT.rule('otsutsuki',{
    ready:function(c,s){return s==='p'&&has(S)&&S.ot.l>=2&&!S.blind;},
    start:function(){return {e:S.ot.e,cd:{},store:20,kept:S.ot.e==='kokugan'&&S.ot.l>=4&&S.ot.p===1?2:0,watch:S.ot.e==='senri'&&S.ot.l>=4&&S.ot.p===0?4:0};},
    intro:{p:'Your eye’s open. It has buttons of its own here, and it doesn’t cost you your sight.',e:''},
    view:function(c,st){
      var e=st.e,x=EYES[e],B=BTN[e],lent=e!==S.ot.e,say=SIGHT[e](c,st),b=[];
      b.push({k:'a',t:B.a[0],s:B.a[1],off:off(c,st,'a')});
      if(S.ot.l>=3)b.push({k:'d',t:B.d[0],s:B.d[1],off:off(c,st,'d')});
      if(S.ot.l>=4&&B.g)b.push({k:'g',t:e==='kokugan'&&st.kept?'🍚 Throw back':B.g[0],s:e==='kokugan'?(st.kept?'Everything you’ve kept, at once':'Catch the ninjutsu that’s coming'):B.g[1],off:off(c,st,'g')||(e==='shinju'&&st.store<25?'The store’s nearly empty':'')});
      if(S.ot.l>=5)b.push({k:'x',t:GREAT[e].b[0],s:GREAT[e].b[1],off:off(c,st,'x')});var z=window.WANDER&&WANDER.summon(st);if(z)b.push({k:'z',t:z==='desert'?'🦂 The great scorpion':'🐢 The great tortoise',s:z==='desert'?'Goes through every shield, and brings the storm':'Takes every blow for 3 rounds'});
      if(e==='jiku'&&path(1,c)&&!st.undone&&st.last>0)b.push({k:'u',t:'↩️ It didn’t happen',s:'Takes back '+st.last+' damage. Once in a fight',free:1});
      if(S.ot.h&&S.ot.l>=3&&!st.lent)b.push({k:'h',t:secret()?'🕯️ Somebody':'🕯️ A forebear',s:'Somebody dead lends you their eye until the fight’s over',free:1});
      if(S.ot.h&&S.ot.l>=4&&!st.back&&kin(c))b.push({k:'k',t:'🖐️ Take it back',s:'One of your own: no jutsu for 3 rounds'});
      return {t:'👁️ '+x.n+(lent?' · borrowed':' · level '+S.ot.l),bar:e==='shinju'?K.dots(Math.round(st.store/20),5,'Store: '+st.store+' of 100'):'',hot:e==='shinju'&&st.store>=80||e==='kokugan'&&st.kept>1,say:say,b:b};},
    turn:function(c,st,act){
      var m=/^cf:otsutsuki:p:([adgkxz])$/.exec(act);st.now=m&&(m[1]==='z'?!!WANDER.summon(st):m[1]==='x'&&S.ot.l<5?false:m[1]==='k'?S.ot.h&&S.ot.l>=4&&!st.back&&kin(c):can(c,st,m[1]))?m[1]:'';st.got=0;st.soft=1;st.miss=0;st.grab=0;st.used=st.used||!!st.now;var e=st.e;
      if(m&&!st.now)return 'basic';
      if(st.now==='d'){if(/^(jiku|kokugan|nichirin|jogan)$/.test(e))st.miss=1;else st.soft=e==='tengoku'?.25:e==='sozo'?.08:e==='kagan'?.4:e==='senri'?(kin(c)?.5:K.tough(c)?.3:.15):.5;}
      if(st.now==='g'&&e==='kokugan'&&!st.kept)st.grab=1;
      return act;},
    use:function(c,st,k){if(!st.now||st.now!==k)return;
      if(k==='k'){st.back=1;K.lose(c);c.e.sts=(c.e.sts||[]).filter(function(q){return q.k!=='seal';});addSts(c.e,{id:'seal',k:'seal',ic:'🔒',lab:'jutsu-sealed',t:4});K.say(c,'🖐️','You hold out your hand, as you would for a knife that a child’s picked up. {n} gives it back. It isn’t a decision.');return;}
      if(k==='z'){WANDER.call(c,st,hit,K);return;}if(k==='x'){pay(c,k);st.cd.x=CD.x+1;GREAT[st.e].u(c,st);return;}
      if(!USE[st.e][k])return;pay(c,k);st.cd[k]=CD[k]+(CD[k]?1:0);
      if(st.e==='kokugan'&&st.sly&&k!=='d'){st.sly=0;c.p.dmgK=(c.p.dmgK||1)*1.35;try{USE.kokugan[k](c,st);}finally{c.p.dmgK/=1.35;}return;}
      USE[st.e][k](c,st);},
    free:function(c,st,k){
      if(k==='h'){if(!S.ot.h||S.ot.l<3||st.lent)return;var L=IDS.filter(function(q){return q!==S.ot.e;});st.lent=1;st.e=L[Math.floor(R()*L.length)];st.cd={};st.store=Math.max(st.store,60);st.kept=0;
        K.say(c,'🕯️',(secret()?'You don’t know who it is. They’re old, and they’re standing behind you. ':'One of the dead of your family is standing behind you. ')+'You don’t get to choose who comes. It’s the '+EYES[st.e].n+', the eye of '+EYES[st.e].t+', and it’s yours until the fight’s over.');return;}
      if(k!=='u'||st.undone||!(st.last>0)||st.e!=='jiku'||!path(1,c))return;var h=Math.min(st.last,c.p.maxhp-c.p.hp);c.p.hp+=h;st.undone=1;K.say(c,'↩️','You turn the last moment back. The wound’s never happened: +'+h+'. {n} looks at their hand.');},
    meet:function(c,st,f,o,act,m){
      if(f!==c.e||o!==c.p)return false;var t='';
      if(st.now==='d'&&st.e==='sozo'&&m){st.take=m.id;K.say(c,'🏜️',m.name+' comes apart in the air, and it’s only sand and a bit of wind.');}
      if(st.miss)t={jiku:'{n} hits exactly the spot where you were.',kokugan:'It goes over your head. Far over your head.',nichirin:'{n} strikes at something. It’s a tree.',jogan:'It goes into the rift. You hear it for quite a while.'}[st.e];
      else if(st.fall>0)t='{n} is still falling.';
      else if(st.hill>0)t='It hits the hill. The hill says “Hm?”';
      else if(st.fly>0)t='{n} strikes at your feet. They’re much too far up.';
      else if(st.gr&&st.gr.k==='senri'&&!K.tough(c)&&act!=='guard'&&act!=='charge')t='{n} lowers their arm again. It’s such a lovely day.';
      else if(st.dust>0&&act!=='guard'&&act!=='charge'&&R()<(K.tough(c)?.35:.6))t='{n} strikes into the sandstorm, at somebody who isn’t there.';
      else if(st.know>0)t='You take half a step back before {n} has even decided.';
      else if(st.well>0)t='{n} can’t get out of the well.';
      else if(st.doze){st.doze=0;t='{n} has nodded off on their feet.';}
      else if(st.slow>0&&!(st.beat%2))t='{n} is still lifting their arm.';
      else if(st.e==='jiku'&&act!=='guard'&&act!=='charge'&&R()<.18)t='You’ve seen it coming. You lean to one side, and that’s enough.';
      else if(st.e==='jogan'&&!st.woke&&act!=='guard'&&act!=='charge'&&c.p.hp<c.p.maxhp*.4){st.woke=1;t='Your eye opens all the way, by itself. You’ve moved before you’ve understood why.';}
      else if(st.e==='senri'&&path(1,c)&&!kin(c)&&act!=='guard'&&act!=='charge'&&R()<(K.tough(c)?.1:.2))t='“No,” you say. {n} lowers their arm and doesn’t know why.';
      if(!t)return false;K.spend(f,m);K.say(c,'👁️',t);if(st.miss&&st.e==='jogan'&&path(0,c)&&act!=='guard'&&act!=='charge'){var back=hit(c,.55);K.say(c,'🌀','And then it comes out again, right behind {n}: '+back+'.');}return true;},
    after:function(c,st,r){
      Object.keys(st.cd).forEach(function(k){if(st.cd[k]>0)st.cd[k]--;});st.last=Math.round(r.p||0);
      if(st.slow>0){st.slow--;st.beat++;}if(st.well>0)st.well--;if(st.press>0)st.press--;if(st.fall>0)st.fall--;if(st.know>0)st.know--;st.watch=Math.min(5,(st.watch||0)+1);
      ['hill','fly','dust'].forEach(function(k){if(st[k]>0)st[k]--;});
      if(st.gr){var G=st.gr,big=function(x){var v=Math.max(1,Math.round(Math.min(c.e.maxhp*.1,basePow(c.p.lv)*x*(c.p.dmgK||1)*force())*(c.hard?.8:1)));c.e.hp=Math.max(1,c.e.hp-v);return v;};G.t--;
        if(G.k==='shinju'){var dk=Math.min(c.e.ch,Math.round(c.e.maxch*.1));c.e.ch-=dk;st.store=Math.min(100,st.store+12);K.say(c,'🌳','The wood drinks: '+big(.6)+'. You get some of it: +'+heal(c,.04)+'.');}
        else if(G.k==='nichirin')K.say(c,'☀️','The small sun comes round again: '+big(.55)+'.');
        else if(G.k==='jiku'&&G.t<=0)K.say(c,'🕰️','Now it lands. {n} had forgotten all about it: '+hit(c,3.3,'',true)+'.');
        else if(G.k==='kagan')K.say(c,'🌺','The field’s in bloom: +'+heal(c,.08)+'.');
        if(G.t<=0)st.gr=null;}
      if(st.burn>0){st.burn--;var q=Math.max(1,Math.round(Math.min(c.e.maxhp*.06,basePow(c.p.lv)*.32*st.heat)*(c.hard?.7:1)));c.e.hp=Math.max(1,c.e.hp-q);if(st.e==='nichirin'&&path(0,c))st.heat+=1.3;K.say(c,st.e==='kagan'?'🌼':'🔥',st.e==='kagan'?'The pollen’s still in there: '+q+'.':'It’s still burning: '+q+'.');
        if(st.e==='nichirin'&&path(1,c)){var w=heal(c,.022);if(w)K.say(c,'☀️','The warmth does you good: +'+w+'.');}}
      if(st.e==='kagan'&&S.ot.l>=4){var h=heal(c,path(0,c)?.03:.015);if(h)K.say(c,'🌸','Something’s in blossom under your skin: +'+h+'.');}
      if(st.pet>0){st.pet--;var z=Math.max(1,Math.round(Math.min(c.e.maxhp*.08,basePow(c.p.lv)*(st.pets>2?.75*(c.p.dmgK||1):st.pets>1?.4:.34))*(c.hard?.8:1)));c.e.hp=Math.max(1,c.e.hp-z);K.say(c,'🐕',st.pet?(st.pets>2?'The dog bites, the ox pushes, and the one with the trunk sits down: ':st.pets>1?'The dog bites and the ox pushes: ':'The dog’s got hold of {n}’s leg: ')+z+'.':'It bites once more: '+z+'. Then it lies down, and it’s only earth again.');}
      if(st.take){if(path(1,c)&&(st.gone||0)<(K.tough(c)?2:4)&&c.e.moves.length>1&&c.e.moves.some(function(q){return q.id===st.take;})){st.gone=(st.gone||0)+1;c.e.moves=c.e.moves.filter(function(q){return q.id!==st.take;});K.say(c,'🏜️','{n} tries the seals again. Nothing comes. There’s nothing left of that one.');}st.take='';}
      st.now='';st.soft=1;st.miss=0;st.grab=0;},
    end:function(c,st){if(!has(S))return;if(st.used)S.ot.u=Math.min(999,S.ot.u+1);}
  });
  /* what reaches you while the eye's open */
  var _dd=dealDamage;dealDamage=function(c,att,def,power,scale){
    var st=def&&c&&def===c.p&&att!==def&&c.cfIn?me(c):null;if(!st||!has(S))return _dd.apply(this,arguments);
    var e=st.e,A=Array.prototype.slice.call(arguments),k=1;
    if(st.grab&&scale==='ninjutsu'){if(st.kept<2&&!st.got)st.kept++;st.got=1;K.say(c,'🍚','It gets as small as a grain of rice, and you pick it out of the air.');return {dmg:0,dodged:true,phased:true};}
    if(st.soft<1){k=st.soft;if(e==='shinju'&&scale==='ninjutsu'){k=.15;if(!st.ate){st.ate=c.turn+1;}if(st.fed!==c.turn){st.fed=c.turn;st.store=Math.min(100,st.store+30);K.say(c,'🪵','The bark swallows it. It goes into the store.');}}}
    if(S.ot.h&&S.ot.l>=2&&kin(c))k*=.7;                               // none of them can quite bring themselves to do it
    if(st.pet>0&&st.now!=='d')k*=.8;                                     // the animal gets in the way
    if(e==='tengoku'){if(st.press>0)k*=.75;else if(scale==='ninjutsu')k*=.92;if(path(1,c)&&st.well>0)k=0;}
    if(st.gr&&st.gr.k==='senri')k*=.45;
    if(!k)return {dmg:0,dodged:true};A[3]=power*k;return _dd.apply(this,A);};
  try{combatAPI.dealDamage=dealDamage;}catch(e){}
  /* strength that's there in every fight, played or not */
  var _pf=playerFighter;playerFighter=function(){var f=_pf.apply(this,arguments);if(f&&has(S)&&!S.blind){var o=S.ot,x=eye();f.dmgK=(f.dmgK||1)*(1+.02*o.l+.01*x.g);if(o.e==='shinju'&&o.d){var n=Math.round(f.maxch*o.d/100);f.maxch+=n;f.ch+=n;}}return f;};
  try{combatAPI.playerFighter=playerFighter;}catch(e){}
  var _fi=finish;finish=function(c){var was=c&&c.over,r=_fi.apply(this,arguments);
    if(c&&!was&&c.over&&!c.spar&&has(S)&&S.alive){var o=S.ot,won=c.e&&c.e.hp<=0;
      if(o.e==='shinju'&&o.l>=2&&won&&c.e.lv>=c.p.lv-10)o.d=Math.min(60,o.d+1);
      if(o.l===3&&S.age>=16&&(won?(c.hard||c.ratio>=1.05):c.p&&c.p.hp<=c.p.maxhp*.25))o.w4=1;}
    return r;};
  try{combatAPI.finish=finish;}catch(e){}

  /* ---- the tree ---- */
  function tree(){
    var o=S.ot,x=eye(),h='<div class="ge-m">'+pic(o.e)+'<div><b>'+esc(x.n)+' <span lang="ja">'+x.j+'</span></b><p>The eye of '+esc(x.t)+' · '+GRADE[x.g]+' · level '+o.l+' of 10</p></div></div><p class="muted">'+(secret()?'🪨 Nobody can tell you where you’ve got it from.':(o.b==='moon'?'🌙 ':'🌌 ')+esc(two()))+'</p>'+(o.e==='shinju'&&o.d?'<p class="muted">🌳 What your roots have drunk so far: '+o.d+'% more chakra for good.</p>':'')+'<ol class="ge-t">';
    x.r.forEach(function(t,i){var l=i+1,on=l<=o.l;
      h+='<li class="'+(on?'on':l===o.l+1?'next':'')+(l>5&&!on||l===5&&!on?' far':'')+'"><span class="ge-k" aria-hidden="true">'+l+'</span><div><b>'+esc(put(t))+'</b><small>'+(on?'✓ ':'')+esc(LV[l])+(l>5?' · not in the game yet':l===5&&!on?' · out there, among the worlds':'')+'</small>';
      if(l===4)h+='<div class="ge-p">'+x.p.map(function(q,j){return '<div class="'+(o.l>=4?(o.p===j?'on':'no'):'')+'"><b>'+esc(q[0])+'</b><small>'+esc(q[1])+'</small></div>';}).join('')+'</div>';
      h+='</div></li>';});
    h+='</ol>';
    if(o.h){h+='<div class="ge-h"><b>'+(secret()?'🕯️ Something else':'🕯️ Shūkon <span lang="ja">集魂</span>')+'</b><p class="muted">'+(secret()?'You haven’t got a name for it, and you haven’t told anybody.':'The right of the main family. It isn’t an eye, it’s beside your eye, and it grows along with it.')+'</p><ol class="ge-t">';
      SHU.forEach(function(q,i){var l=i+1;h+='<li class="'+(l<=o.l?'on':l===o.l+1?'next':'')+(l>4?' far':'')+'"><span class="ge-k" aria-hidden="true">'+l+'</span><div><b>'+(l>o.l&&secret()?'You don’t know yet':esc(secret()?q[1]:q[0]))+'</b><small>'+(l<=o.l?'✓ ':'')+esc(LV[l])+(l>4?' · not in the game yet':'')+'</small></div></li>';});h+='</ol></div>';}
    return h+(o.l===3?'<p class="muted">'+(o.w4?'Something has changed since that fight. Give it until next year.':S.age<16?'The fourth level comes from sixteen on, after a fight that mattered.':'The fourth level comes after a fight that mattered: a win against somebody stronger, or one you only just got out of.')+'</p>':'');}
  function open(){if(!has(S))return;queueModal({title:'👁️ Your eye',html:tree(),choices:[{text:'Close'}]});}
  function button(){return has(S)?'<button type="button" class="ge-b" data-ge="1" aria-label="'+esc(eye().n)+', level '+S.ot.l+': see its tree">'+pic(S.ot.e)+'<span>'+esc(eye().n)+' '+S.ot.l+'</span></button>':'';}   // skillart.js puts it into the row above the tree
  var _tb=treeBind;treeBind=function(){var r=_tb.apply(this,arguments),m=$('main'),b=m&&m.querySelector&&m.querySelector('[data-ge]');if(b)b.onclick=open;return r;};
  return {EYES:EYES,IDS:IDS,is:is,has:has,deal:deal,draw:draw,tidy:tidy,pic:pic,tree:tree,button:button,open:open,grow:grow,late:late,me:me,BTN:BTN,GREAT:GREAT,yearly:yearly,CLUES:CLUES,USE:USE,secret:secret,foundYear:foundYear,truth:truth,truthText:truthText,TALES:TALES,tale:tale,SHU:SHU,VIL:VIL,put:put};
})();
window.GODEYES=GODEYES;
