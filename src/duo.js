/* ---------- Friend combo jutsu (duo.js, v0.5.207): a combo is something two people have learned together ----------
   - From 60 bond you can work one out with a friend (once a year): a short training scene with a question about how that friend fights.
     The right answer makes the combo click (15% stronger); a wrong one costs you a bruise and a laugh, and you get there anyway.
   - Friends with a name in the story have their own combo (DU_F). Everybody else gets one from both your natures (CJ_COMBO).
   - It is only there when that person is in the fight with you: your squad, the names on your side of a battle (spec.allies), or the people
     standing at your front (FRONTB.ally). Once per fight each, at most two friends, cannot be dodged, very strong.
   State S.duo={k:{key:{n,w,c,y,u,s}},y,ask:{key:year}}. Prefix du*, api window.DUO. Uses the fight hook in combo.js. */
/* strength = share of the health of somebody of your level */
var DU_BOND=60,DU_POW=.36,DU_FPOW=.48;
/* id: {n name, i icon, a the friend's youngest age for it, el, sc, t status, h heal %, s shield %, m power factor, o opening, q question, r right [say, reply], w wrong [[say, reply], ...], c what they call in the fight, d description} */
var DU_F={
 char_tobirama_senju:{n:'Flying Thunder Swap',i:'⚡🌊',a:18,el:'water',t:['stunned',.8,1],
  o:'Tobirama drives a marked kunai into a tree without looking at it. “I throw. You vanish. You arrive where nobody expects you, with a river behind you. If you arrive late, it is my river that hits you.”',
  q:'He lifts the next kunai. When do you move?',r:['Before he throws.','“Hm.” He looks at you for a full second, which from him is a parade. “You were watching my shoulder. Good. Everybody else watches the knife.”'],
  w:[['When the knife lands.','You land in the pond. “Late,” says Tobirama. He gives you a towel. He had brought two, which tells you what he expected.'],['When he gives the signal.','“There is no signal. A signal is a letter to the enemy.” The water that follows is very cold.']],
  c:'“Now,” says Tobirama, and the kunai is already past you.',d:'He throws, you vanish, and the wave arrives with you.'},
 char_hashirama_senju:{n:'Forest of Two',i:'🌳✊',a:18,el:'earth',t:['bound',.9,2],h:12,
  o:'Hashirama has brought lunch, a pack of cards and no plan at all. “I make a forest,” he says happily. “You run through it. We’ll see what happens!”',
  q:'Branches shoot up on every side. Where do you put your feet?',r:['Anywhere. He’ll put a branch there.','He laughs so loudly that birds leave the forest he has just made. “Yes! That’s it! That’s the whole secret of everything!”'],
  w:[['On the thickest branches.','The thickest branch turns out to be a bud. Hashirama catches you with a tree and then loses eleven coins to you at cards, as an apology.'],['On the ground, to be safe.','“The ground is the one thing I need!” A root takes you up by the collar, quite gently.']],
  c:'“Run!” calls Hashirama. “I’ll grow the way!”',d:'He grows the path, you run it, and the forest closes behind you.'},
 char_izuna_uchiha:{n:'Crossed Flames',i:'🔥🗡️',a:16,el:'fire',t:['burning',.9,4],
  o:'Izuna draws a cross in the sand with the tip of the sword. “My brother and I do this one. He burns from the left. You’ll be him today. Try to look more offended.”',
  q:'Two fires, one enemy. What do you aim at?',r:['The gap between the fires.','“He took a month to see that.” Izuna wipes out the cross with one foot. “Don’t tell him. Or do, and let me watch.”'],
  w:[['The enemy.','“Everybody dodges a fire that’s meant for them.” Izuna shows you. Your sleeve will never be the same.'],['Your fire. So that they melt together.','They do melt together. You both sit in the stream afterwards, and Izuna’s eyebrow is a little shorter.']],
  c:'“Left is yours,” says Izuna.',d:'Two fires leave exactly one way out, and a sword is waiting there.'},
 char_hiruzen_sarutobi:{n:'Five Dragons, One Road',i:'🐉🔥',a:16,el:'fire',t:['burning',.8,3],m:1.05,
  o:'Hiruzen has put five stones on the ground: fire, water, wind, earth, lightning. “I can do them all,” he says, “and that’s my trouble. While I choose, somebody hits me.”',
  q:'What does he need you for?',r:['To choose for him.','He sweeps up four of the stones and gives you the last. “You call it, I throw it. Do you know how restful that is?”'],
  w:[['To do the sixth.','“There is no sixth.” You try for an hour anyway. There isn’t, but there’s now a hole.'],['To shield him while he thinks.','“Then we’re both standing still.” He knocks you over with a stone the size of a plum, to make the point.']],
  c:'“Call it!” shouts Hiruzen.',d:'You read the enemy, Hiruzen answers with exactly the right element.'},
 char_kagami_uchiha:{n:'Mirror Step',i:'👁️🍃',a:16,el:'fire',t:['confused',.9,3],
  o:'Kagami wants to walk behind you all day and copy how you walk. At the noodle stall the cook asks whether you’re twins.',
  q:'Now you should fool somebody. What do you do that Kagami can’t?',r:['Stumble on purpose.','“Oh, that’s mean,” says Kagami, delighted. “They’ll believe the one who stumbles is the real one.”'],
  w:[['Move faster.','Kagami keeps up, smiling, and even swallows the same fly.'],['Stand completely still.','You both stand still until it’s dark. Kagami wins, but politely.']],
  c:'Suddenly there are two of you, and one of them is Kagami.',d:'The enemy sees two of you and hits the wrong one.'},
 char_sakumo_hatake:{n:'White Fang, Second Tooth',i:'🐺⚪',a:18,sc:'taijutsu',t:['bleeding',.9,4],
  o:'Sakumo wants to practise it slowly. So slowly that a snail overtakes you both. “Fast is only slow without mistakes,” he says, and greets the snail.',
  q:'His blade is short and pale. Where is your place?',r:['Where the light of the blade isn’t.','“People look at the white,” says Sakumo. “That’s why it is white.” He puts the sword away and pays for dinner.'],
  w:[['Right beside him.','“Then they only need one good cut for the two of us.” He taps you both on the chest with a chopstick.'],['In front, to protect him.','He goes quiet for a moment. “No,” says Sakumo, “never that. We go home together or it wasn’t a good plan.”']],
  c:'A white line, and Sakumo says calmly: “Your turn.”',d:'Everyone looks at the white blade. That’s what it’s for.'},
 char_tsunade_senju:{n:'Heaven Falls Twice',i:'👊💥',a:16,sc:'taijutsu',t:['stunned',.8,1],h:10,m:1.05,
  o:'Tsunade cracks her knuckles. “It’s simple. I hit the ground, everything flies up, you hit what’s flying.” She bets lunch that you’ll miss.',
  q:'The earth bursts. What are you standing on?',r:['On a piece that’s flying.','You come down with the rubble and hit first time. Tsunade pays, counts her money, and accuses the restaurant.'],
  w:[['On solid ground, further back.','By the time you get there, everything has landed. “Lunch,” says Tsunade, and orders for four.'],['On her shoulders.','“You WHAT?” It nearly works. Nobody is ever to know how nearly.']],
  c:'“Jump, idiot!” yells Tsunade, and hits the ground.',d:'She throws the ground into the air. You choose where it comes down.'},
 char_jiraiya:{n:'Toad Oil Bonfire',i:'🐸🔥',a:16,el:'fire',t:['burning',1,5],
  o:'Jiraiya performs an entrance dance first. It takes a while. A toad the size of a cart watches it with the face of somebody who has seen it before.',
  q:'The toad spits oil. The oil is not burning yet. Now?',r:['Wait till the enemy laughs at it.','“HA!” Jiraiya slaps your back so hard you swallow a mosquito. “You understand comedy! It’s all in the pause!”'],
  w:[['Light it immediately.','The oil burns, the toad burns a little, and Jiraiya’s hair is on fire. He runs very beautifully.'],['Do the dance too.','You do the dance too. It adds nothing at all, but the toad applauds.']],
  c:'“Behold!” cries Jiraiya. The toad sighs and spits.',d:'First they laugh about the oil. Then you bring the fire.'},
 char_orochimaru:{n:'Snake in the Sleeve',i:'🐍🌑',a:16,t:['poisoned',.9,4],
  o:'Orochimaru lets a small white snake climb up your sleeve. “Don’t twitch. It dislikes liars and cold hands.” It seems to like you.',
  q:'You’re supposed to shake hands with an enemy. What does the snake do?',r:['Nothing, until they feel safe.','“How delicious,” says Orochimaru softly. “You have patience. Hardly anyone does. They all have so much less time than they think.”'],
  w:[['Bite at once.','“Crude,” says Orochimaru, and the snake, offended, moves into the other sleeve.'],['It’s only a distraction.','“She is not a distraction. She is Manda’s niece.” You apologise to the snake.']],
  c:'“Shake hands,” whispers Orochimaru.',d:'You are the hand. Orochimaru is what comes out of the sleeve.'},
 char_minato_namikaze:{n:'Yellow Flash Relay',i:'⚡🟡',a:17,t:['stunned',.9,1],m:1.1,
  o:'Minato has given the technique a name. It’s eleven words long, has “Blazing” in it twice, and he looks at you hopefully.',
  q:'He taps your shoulder and leaves a mark there. What are you now?',r:['The place he comes back to.','Minato is suddenly beside you, and then he’s embarrassed about how pleased he is. “Kushina said you’d get it.”'],
  w:[['A target.','“No, no, no,” says Minato from behind you, in front of you, and up in the tree. “Well. Technically.”'],['Faster than before.','You run into a fence. Minato has caught your lunch, but not you.']],
  c:'A yellow light. Minato is standing exactly where you were.',d:'You carry his mark into the enemy, and he arrives.'},
 char_kushina_uzumaki:{n:'Red Chain Whirlpool',i:'⛓️🌀',a:16,el:'water',t:['bound',1,3],h:10,
  o:'“Hold this,” says Kushina, and presses a glowing chain into your hand. “And if you let go I’ll be mad, ya know! Not at you. All right, at you.”',
  q:'The chain pulls like a whole river. What do you do?',r:['Run with it.','“YES!” You race round the clearing twice, the chain sings, and in the middle a tree trunk gives up.'],
  w:[['Hold on as hard as I can.','You are pulled through a hedge, a second hedge, and somebody’s laundry. Kushina laughs until she has to sit down.'],['Tie it to a tree.','“To a TREE?!” The tree isn’t there any more. Neither is the shed.']],
  c:'“Don’t you dare let go, ya know!” yells Kushina.',d:'Her chains, your legs. Whoever stands inside doesn’t stand for long.'},
 char_kakashi_hatake:{n:'Thousand Birds, One Shadow',i:'⚡🐕',a:14,el:'lightning',t:['paralysed',.8,1],
  o:'Kakashi is three hours late. The excuse has a black cat, an old lady and a ladder in it. The book’s bookmark has moved on by sixty pages.',
  q:'Everybody can hear his lightning coming. So what do you have to be?',r:['The one nobody hears.','The book closes. It actually closes. “Hm,” says Kakashi. “You’d have got a bell, back then.”'],
  w:[['Louder.','You’re very loud. Dogs bark in three districts. Kakashi says he’ll take it as a no.'],['Three hours late.','There’s a pause. “Funny,” says Kakashi, and you’re buried up to the neck in the ground.']],
  c:'A thousand birds scream. Nobody looks where you are.',d:'The lightning screams so that nobody hears you.'},
 char_obito_uchiha:{n:'Out of Nowhere',i:'🌀👁️',a:12,el:'fire',t:['confused',.9,3],
  o:'Obito arrives out of breath with a cut on his chin and somebody else’s shopping. “It was a really steep hill! And she had really a lot of radishes!”',
  q:'He wants a grand entrance. When does he come in?',r:['When they’ve stopped waiting for him.','“So… late?” Obito grins from ear to ear. “My whole life was training for this!”'],
  w:[['First, with a battle cry.','The battle cry breaks in the middle. He falls over a radish. The two of you never talk about it.'],['At exactly the same moment as you.','You collide. You have matching bruises for a week, and Obito is a little proud of it.']],
  c:'“Sorry I’m late!” Obito drops out of nowhere.',d:'He comes too late, exactly on time.'},
 char_rin_nohara:{n:'Second Wind',i:'🌸💚',a:12,el:'water',h:35,m:.7,
  o:'Rin puts a hand on your back and says that you should attack the post. “I’m not going to hold you back. I’m going to push.”',
  q:'Her chakra is warm and a bit ticklish. What do you do with it?',r:['Let it in and breathe out.','“That was brave,” says Rin. “Most people clench. They think help is something that hurts.”'],
  w:[['Save it for later.','“It isn’t rice!” says Rin, and has to laugh. It has long since gone.'],['Push back.','You both sneeze green for a minute. It’s medically unexplained.']],
  c:'A warm hand on your back. “Go on,” says Rin. “I’ve got you.”',d:'She heals you in the middle of your own attack.'},
 char_might_guy:{n:'Double Leaf Youth Hurricane',i:'🌪️💚',a:14,sc:'taijutsu',t:['stunned',.7,1],m:1.08,
  o:'Guy is already doing five hundred squats. “I started early, so that you wouldn’t feel alone when you do yours!” His teeth gleam.',
  q:'Two whirlwinds, one enemy. How do you turn?',r:['In opposite directions.','“LIKE THE SUN AND THE MOON!” He’s crying. You’re crying too, but only because of the squats.'],
  w:[['In the same direction, faster.','You both drill yourselves into the ground. Guy calls it a trench of friendship.'],['I don’t turn. I kick.','“HONEST!” shouts Guy, who’s been kicked. “I love it! Once more from the front! Five hundred!”']],
  c:'“WITH ALL OUR YOUTH!” The ground begins to turn.',d:'Two whirlwinds against each other. In the middle it’s very unpleasant.'},
 char_itachi_uchiha:{n:'Crow’s Second Truth',i:'🐦👁️',a:13,sc:'genjutsu',t:['confused',1,3],
  o:'Itachi has brought dango and eats first, in peace. Then a crow sits down on your head. “If you move, it’s real,” he says. “If you don’t, also.”',
  q:'The enemy sees a hundred crows. What do they never look for?',r:['A person who isn’t hiding.','“Yes.” He gives you the last stick of dango. You know by now how big that is.'],
  w:[['The real crow.','“They’re all real,” says Itachi. You look up. That was a mistake, with a hundred crows.'],['Me, behind them.','“Everyone looks behind them.” A finger taps your forehead. From behind.']],
  c:'“Don’t blink,” says Itachi. Then there are only crows.',d:'The enemy fights a hundred crows, and you simply walk up.'},
 char_shisui_uchiha:{n:'Flicker Tag',i:'💨👁️',a:14,el:'fire',t:['confused',.8,2],m:1.05,
  o:'“You’re it,” says Shisui, touches your nose, and is on the roof. That was the whole introduction.',
  q:'You can’t catch him. How do you win?',r:['Be standing where he wants to go.','He lands right in front of you and says “oh”. Then he laughs so much he nearly falls off the roof. “Again! No, really, again!”'],
  w:[['Run faster.','You run until sunset. Shisui brings you water. He also takes the opportunity to touch your nose.'],['Refuse to play.','“Also a strategy,” says Shisui from upside down, and lets a leaf fall on your head every ten seconds until you give in.']],
  c:'“You’re it!” Shisui claps the enemy on the shoulder and is gone.',d:'Shisui is everywhere, and you’re where he’ll be next.'},
 char_naruto_uzumaki:{n:'Whole Village Barrage',i:'🍥🌀',a:13,el:'wind',t:['stunned',.7,1],m:1.08,
  o:'There are forty Narutos in the clearing. Thirty-nine explain the plan at the same time. One has fallen asleep.',
  q:'Which one is the real one?',r:['Doesn’t matter. They all mean it.','It’s quiet for the first time today. Then forty people rub their noses. “…You’re the best, ya know that?”'],
  w:[['The one who’s sleeping.','Poof. “HEY! He was on break!” You’re buried under thirty-nine offended Narutos.'],['The loudest.','They’ve all heard that. It gets very, very loud.']],
  c:'“Believe it!” — forty times.',d:'Forty Narutos make a mess, and you come out of the mess.'},
 char_sasuke_uchiha:{n:'Hawk and Lightning',i:'⚡🦅',a:13,el:'lightning',t:['paralysed',.8,1],
  o:'Sasuke says he doesn’t need a combination. He says it in the training ground where he asked you to come, at the time he picked.',
  q:'He charges off without a word. What do you do?',r:['Cover the side he never looks at.','“…Tch.” Ten steps later, without turning round: “Tomorrow. Same time.”'],
  w:[['Overtake him.','It turns into a race, then a fight, then dinner. Nobody says that it was fun.'],['Shout that he should wait.','“Don’t shout my name in the forest.” He has waited, though.']],
  c:'“Don’t get in my way,” says Sasuke. He leaves room for you.',d:'He goes in through the front, and you’re the side he never looks at.'},
 char_sakura_haruno:{n:'Cherry Blossom Quake',i:'🌸👊',a:13,sc:'taijutsu',t:['stunned',.8,1],h:12,
  o:'Sakura has written a plan with three colours and a list of your old injuries. “Left knee,” she says sternly. “You thought I didn’t notice.”',
  q:'She’s about to hit the ground. Which knee do you land on?',r:['The right one.','“You LISTENED!” She’s so happy that she hits a second hole.'],
  w:[['The left one.','You hear a crack and Sakura’s sigh at the same moment. She heals and scolds in one go, that’s real talent.'],['Neither. I roll.','You roll. Down the whole hill. It’s quite a long hill.']],
  c:'“Mind your knee!” Sakura shouts, and the ground bursts.',d:'She breaks the ground and patches you up in the same breath.'},
 char_hinata_hyuga:{n:'Twin Lion Path',i:'🦁👁️',a:14,sc:'taijutsu',t:['stunned',.7,1],
  o:'Hinata has made cinnamon rolls and apologises for them, for the weather, and for a training post that she broke in two.',
  q:'She sees the gap before you do. How should she tell you?',r:['One quiet word is enough. I’m listening.','She says “left”, very quietly, and you go left. When the second post falls, Hinata forgets to apologise.'],
  w:[['Shout!','She tries. It’s the politest shout in the history of the Leaf. A squirrel looks up.'],['Point at it.','She points at it, you look at her finger, and the post hits you in the back.']],
  c:'“Left,” says Hinata softly. You go left.',d:'She sees the gap, says one word, and you’re there.'},
 char_neji_hyuga:{n:'Sixty-Four and One',i:'☯️👁️',a:14,sc:'taijutsu',t:['stunned',.9,1],
  o:'Neji has calculated that you’ll make a mistake on the third step. He tells you so before the first.',
  q:'Sixty-four strikes, and the enemy is still standing. What’s your part?',r:['The sixty-fifth.','Neji is silent. “I had not counted on that,” he says finally, and it sounds as if he’d been given something.'],
  w:[['Count along.','You get to nineteen. “Twenty-two,” says Neji. “And that was the third step.”'],['Distract them before.','“There is no before.” He’s right. There is a bruise, though.']],
  c:'“Sixty-four,” says Neji, and steps aside.',d:'Neji closes every gate. You knock down the door.'},
 char_rock_lee:{n:'Lotus for Two',i:'🍃🪷',a:14,sc:'taijutsu',t:['stunned',.7,1],m:1.05,
  o:'Lee has got up at four, run round the village on his hands and written you a poem about it. It rhymes “effort” with “effort”.',
  q:'He kicks the enemy straight up in the air. And you?',r:['I’m already up there.','“THAT IS HARD WORK AND TRUST!” Lee bows so low that he hits the ground with his forehead. There’s a dent.'],
  w:[['Catch them when they come down.','“With your FACE?” It wasn’t planned like that. Lee carries you home, running, on principle.'],['Read out the poem.','The post is moved. So is Lee. The enemy would presumably have run away.']],
  c:'“GO!” Lee kicks, and somebody flies up towards you.',d:'He sends them up, and you bring them down.'},
 char_shikamaru_nara:{n:'Checkmate in Two',i:'🌑♟️',a:13,t:['bound',1,3],
  o:'Shikamaru is lying on his back. “I’ve got it worked out already. It’s eleven steps. I’ll tell you two, the rest is a drag.”',
  q:'His shadow is holding the enemy. For how long?',r:['Long enough, if I don’t ask.','“See,” he says to a cloud. “That’s why I put up with this one.”'],
  w:[['Five seconds?','“Four. You used one for asking.” The enemy, played by a pumpkin, wins.'],['As long as he likes.','“Do you know how tiring that is?” He lies back down. You get another two steps for free.']],
  c:'“Shadow’s got ’em,” yawns Shikamaru. “Your move.”',d:'His shadow holds them still. The rest is your move.'},
 char_choji_akimichi:{n:'Rolling Banquet',i:'🥔🌀',a:13,sc:'taijutsu',t:['stunned',.8,1],h:10,
  o:'Chōji shares his crisps. He puts the bag in the middle, and he lets you have the last one. You should be aware of what is happening here.',
  q:'He becomes a giant ball and rolls. Where are you?',r:['On top, steering.','“LEFT! LEFT! YOUR OTHER LEFT!” Afterwards you both eat for six, and Chōji says it was his best day this month.'],
  w:[['Behind him, pushing.','He doesn’t need pushing. He needs brakes. There’s now a second gate in the fence.'],['Far away.','“That’s what everybody says,” says Chōji sadly. You take it back right away and get on.']],
  c:'“Hold tight!” The ground trembles, and Chōji rolls.',d:'He rolls, you steer. Mostly.'},
 char_gaara_kazekage:{n:'Desert’s Open Hand',i:'🏜️✋',a:14,el:'earth',t:['bound',1,3],s:35,
  o:'Gaara stands in the sun and has nothing to say for a long time. The sand moves round your feet like a curious animal.',
  q:'The sand rises to your chest. What do you do?',r:['Nothing. I trust it.','The sand stops. “It has never done that,” Gaara says. You think he means the sand. He doesn’t only mean the sand.'],
  w:[['Jump out.','The sand catches you in the air. “It only wanted to shake hands,” says Gaara, deeply serious.'],['Attack it.','You lose against a dune. Gaara considers for a while whether that was a joke, and then smiles about it the following day.']],
  c:'The sand parts for you, and for nobody else.',d:'The sand holds them and shields you.'},
 char_temari_kazekage:{n:'Three Stars Gale',i:'🌪️⭐',a:14,el:'wind',t:['bleeding',.8,3],
  o:'“Three stars on the fan,” says Temari. “At the first I’m warning them. At the second I’m annoyed. Guess what the third is for.”',
  q:'The storm breaks loose. How do you get through?',r:['I don’t get through. I ride it.','“Finally, somebody who doesn’t just hold on to their hat.” She grins and snaps the fan shut.'],
  w:[['I duck.','You duck, and your bag doesn’t. It is found two villages further on.'],['I wait for the first star.','“That was the second.” You learn to fly, briefly.']],
  c:'“Third star!” calls Temari. You’re already in the air.',d:'She lets the storm loose, and you’re riding it.'},
 char_kankuro_kazekage:{n:'The Third Puppet',i:'🎭🧵',a:14,t:['poisoned',.9,4],
  o:'“They are NOT dolls,” says Kankurō before you’ve said anything at all.',
  q:'Two puppets and you. What does he want you to play?',r:['A third puppet.','You let your head hang and rattle. Kankurō nearly drops the strings. “That’s creepy. That’s so good. Do the arm again.”'],
  w:[['The puppeteer.','“Oh, YOU want the strings?” Four minutes later you’re tied to a crow with six arms.'],['The doll-collector.','“THEY ARE NOT—” The training takes a lot longer than planned.']],
  c:'“Three puppets,” says Kankurō and grins. The enemy counts again.',d:'The enemy breaks the wrong puppet. One of them was you.'},
 char_killer_b:{n:'Eight-Beat Drop',i:'🐙🎤',a:16,el:'lightning',t:['paralysed',.8,1],m:1.08,
  o:'“Yo, you and me, a two-man band, one hits the beat, one hits the man!” B holds out a fist and is waiting for something.',
  q:'He has stopped in the middle of the rhyme. Everything stops. What now?',r:['Finish the rhyme.','You rhyme “thunder” with “under”. B takes off his sunglasses for the first time today, wipes them, and says very quietly: “Fool. That was good.”'],
  w:[['Bump his fist and attack.','“Off the beat, sit back down in your seat!” The octopus arm is quite friendly about it.'],['Clap politely.','Somewhere inside B something huge sighs. It has been hearing this for years, and now it has company.']],
  c:'“Drop it, ya fool, ya fool!” and the beat lands on the enemy.',d:'He gives you the beat. You hit on the eighth.'},
 char_a_yotsuki:{n:'Double Lariat of the Cloud',i:'⚡💪',a:16,el:'lightning',sc:'taijutsu',t:['stunned',.9,1],m:1.1,
  o:'A walks in through the wall, because the door was further away. “I come from the right. You come from the left. What’s in the middle has bad luck!”',
  q:'He’s charging at you, arm out, shining like a storm. And?',r:['Charge back.','It’s the loudest noise of the year. When you can hear again, A is laughing. “AGAIN!”'],
  w:[['Dodge.','“DODGE? In MY combination?” There’s a second hole in the wall now, in your shape.'],['Ask whether he’s sure.','“I’M ALWAYS SURE!” He is. The table wasn’t.']],
  c:'“FROM BOTH SIDES!” roars A.',d:'He from the right, you from the left. In the middle it gets tight.'},
 char_darui:{n:'Dull Black Storm',i:'⛈️🐆',a:15,el:'lightning',t:['paralysed',.8,1],
  o:'“Sorry about this,” says Darui, “it’s a bit dull.” Behind him a black panther made of lightning is scratching its ear.',
  q:'The panther looks at you. What does one do with it?',r:['Apologise and get on.','“Heh.” Darui rubs his neck. “You’re the first who’s apologised to him, too. He likes that. Sorry, I should’ve said.”'],
  w:[['Hold still.','It sits down on you. “Sorry,” says Darui. He’s really very sorry. The panther isn’t.'],['Give it orders.','“Sorry, he doesn’t really do that.” Your hair will stay like this until Thursday.']],
  c:'“Sorry,” says Darui to the enemy. He means it, too.',d:'He says sorry, the panther jumps, and you’re right behind it.'},
 char_yugito_nii:{n:'Two Tails, Three Shadows',i:'🐈🔵',a:16,el:'fire',t:['burning',.9,4],
  o:'Yugito is feeding a stray cat and says you should sit down and shut up. The cat decides who trains here, not she.',
  q:'The blue fire runs around you both. Where does the third shadow come from?',r:['That’s the Two-Tails. She’s playing too.','Yugito turns away quickly. “Nobody ever counts her,” she says. The blue fire purrs.'],
  w:[['It’s mine, twice.','“You have one shadow, and it’s standing in the food bowl.” The cat isn’t amused.'],['An enemy!','You attack your own shadow. The cat, Yugito and something with two tails all watch you do it.']],
  c:'“We’re three,” says Yugito, and the fire turns blue.',d:'Two people and one cat. Never forget the cat.'},
 char_mei_terumi:{n:'Boiling Bow',i:'🌋🌫️',a:16,el:'fire',t:['burning',1,4],
  o:'Mei smiles charmingly and melts a rock. “I make the mist, dear. It’s lovely and warm. You just mustn’t breathe in.”',
  q:'The mist eats through steel. How do you get in?',r:['Low, where it’s thin.','“Clever and still in one piece,” says Mei happily. “You have no idea how rare that is.”'],
  w:[['Quickly, straight through.','You’re quick. Your trousers weren’t. Mei looks away, almost straight away.'],['I wait until it’s gone.','“Then the party’s over, too.” She says it with a smile, and the second rock melts.']],
  c:'“Don’t breathe in, dear,” says Mei.',d:'Her mist takes their armour, and you come in from below.'},
 char_haku_yuki:{n:'Two Faces in the Ice',i:'❄️🪞',a:13,el:'water',t:['frozen',.9,1],
  o:'Haku asks whether you’re cold and gives you a scarf before the first mirror grows out of the ground. That’s how you know that it’s about to get cold.',
  q:'There’s a Haku in every mirror. Where should you be?',r:['In one of them, beside you.','“There was never anyone beside me in there,” says Haku. The mirror gets a little bit bigger.'],
  w:[['Outside, on guard.','“You’d be safe there,” says Haku politely. “But I’d be alone again.” You go back in.'],['In the middle, as bait.','Haku simply lets the needles fall. “I can’t practise that one.”']],
  c:'“Beside me,” says Haku, and the ice opens.',d:'A mirror for each of you, and no way out for anybody else.'},
 char_zabuza_momochi:{n:'Silent Mist Double',i:'🌫️🗡️',a:16,el:'water',t:['blind',1,3],
  o:'“Eight places to cut a person,” says Zabuza from the mist. “Tell me one I haven’t tried, and I’ll teach you.” You hope it’s a joke.',
  q:'You see nothing. How do you know where he is?',r:['I don’t. I know where he isn’t.','A long silence. Then a sword the size of a door is put down beside you, almost gently. “Hn. You’ll live.”'],
  w:[['By his breathing.','“I’m not breathing,” says the mist right by your ear.'],['I call his name.','You hear a tired sigh. The flat of the sword finds you straight away.']],
  c:'The mist closes. “Mine’s the left half,” says Zabuza.',d:'In the mist you hear one of you. It’s the other one who comes.'},
 char_pakura:{n:'Scorched Halo',i:'☀️🔥',a:16,el:'fire',t:['burning',1,5],
  o:'Pakura lets three small suns circle round her and sends one over to you. “It takes the water out of whatever it touches. So drink something first.”',
  q:'The sun follows you. How do you get rid of it?',r:['Lead it round to the enemy.','“Exactly.” She throws you a second water bottle. For Suna that’s practically a medal.'],
  w:[['Run away from it.','“You can’t run from the sun, you’re in the desert,” says Pakura. You come back very dry.'],['Throw water at it.','It hisses. “That was today’s ration,” says Pakura. You’re not friends again until supper.']],
  c:'Three suns rise. Pakura calls: “Take one along!”',d:'Her suns follow you, right into the enemy.'},
 char_sasori:{n:'Red Strings',i:'🦂🧵',a:14,t:['poisoned',1,5],
  o:'“You’re two minutes late,” says Sasori. You’re three minutes early. You decide not to discuss it.',
  q:'His strings are fastened to your wrists. What do you do with your hands?',r:['Give in a little, then lead.','The string goes slack, and then it goes with you. “A material with a will of its own,” says Sasori. “Interesting.” From him that’s a declaration of love.'],
  w:[['Let them hang.','“If I’d wanted something limp, I’d have built it.” You box your own ear.'],['Rip myself free.','The strings are longer than you thought. The scorpion is too.']],
  c:'“Don’t make me wait,” says Sasori, and the strings tighten.',d:'His strings make your blow come from where no arm is.'},
 char_onoki_tsuchikage:{n:'Weightless Mountain',i:'🪨🎈',a:16,el:'earth',t:['stunned',.9,1],m:1.1,
  o:'Ōnoki taps a boulder, and it floats up like a balloon. Then he taps you. “Don’t make such a face. I’m the one whose back hurts.”',
  q:'You both float, and so does the boulder. When does it get its weight back?',r:['When it’s over the enemy.','“HA! And when it’s ten times heavier!” He’s rubbing his hands and suddenly looks about nine.'],
  w:[['When I throw it.','It’s heavy as a mountain at once. So is your arm. Ōnoki lets you lie there for a bit, for the learning effect.'],['Never. It’s beautiful.','“Beautiful!” he snorts. But he lets it float for a minute longer.']],
  c:'“Light!” barks Ōnoki. Then: “HEAVY!”',d:'Light as a feather on the way there, heavy as a mountain on arrival.'},
 char_kurotsuchi:{n:'Quicklime Trap',i:'🌋🪤',a:13,el:'earth',t:['bound',1,3],
  o:'“Grandpa calls it a childish prank,” says Kurotsuchi, stirring quicklime. “So I know it’s good.”',
  q:'The floor is wet lime. How do you get them to walk in?',r:['Laugh at them from the other side.','“You’re mean! I love it!” She practises laughing with you. Yours needs work.'],
  w:[['Push them.','You push, you slip, and it sets. Kurotsuchi fetches a hammer. She isn’t in a hurry.'],['Put up a sign.','“‘Please enter’?” She laughs until she falls in herself.']],
  c:'“Come on then, if you dare!” calls Kurotsuchi sweetly.',d:'She stirs the floor, and you do the inviting.'},
 char_konan:{n:'Paper Wings',i:'📄🕊️',a:14,el:'wind',t:['bleeding',.8,3],s:25,
  o:'Konan folds a flower and puts it in your hair without asking. Then the flower unfolds, and it doesn’t stop unfolding.',
  q:'You’ve got wings made of paper. It’s raining. What do you do?',r:['Fly between the drops.','“You can’t,” says Konan. Then she watches you for a while. “But nobody has ever wanted to try.”'],
  w:[['Wait for the rain to stop.','“In Ame?” She nearly laughs. You see it quite clearly.'],['Fly under a roof.','The roof was lower than you thought. Konan refolds you.']],
  c:'A thousand sheets rise up. “Fly,” says Konan.',d:'Her paper carries you and cuts everything else.'},
 char_yahiko:{n:'Sun over Ame',i:'☀️🌧️',a:13,el:'water',t:['stunned',.7,1],h:12,
  o:'Yahiko stands on a barrel and explains how the two of you will save the country. The technique is point nine. He’s at point two.',
  q:'It’s his turn first. He looks round for you. What does he need?',r:['Somebody who’s already running.','“SEE?!” he shouts, to nobody in particular. “SEE, that’s what I MEAN!” The barrel breaks.'],
  w:[['A better plan.','“Point ten,” he says at once. “We improve the plan!” You get home when it’s dark.'],['Applause.','You clap. He bows. He falls off the barrel. All in all it’s a successful evening.']],
  c:'“Follow me!” Yahiko doesn’t check. He knows you’re there.',d:'He runs first, because he knows that you’re running too.'},
 char_asuma_sarutobi:{n:'Ash and Edge',i:'🚬🔪',a:16,el:'wind',t:['burning',.9,4],
  o:'Asuma blows out a cloud of ash and stands there chewing on nothing. “I’ve given up,” he says. “Since this morning. Don’t light anything.”',
  q:'The ash hangs in the air. Who strikes the spark?',r:['The enemy, when they parry.','“Shikamaru needed a whole game of shōgi for that one.” He looks for a cigarette, remembers, and swears.'],
  w:[['I do, with fire.','You’re standing in the ash yourself. You both look like chimneys, and Kurenai laughs for a week.'],['He does.','“I’ve given up,” Asuma repeats, with dignity, and then lights it all the same.']],
  c:'Asuma breathes out. “Now make them parry.”',d:'They parry your blade, and the spark does the rest.'},
 char_deidara:{n:'Art for Two',i:'💥🕊️',a:14,el:'earth',t:['stunned',.9,1],m:1.12,
  o:'“You’re my canvas today, hm.” Deidara sticks a small clay bird on your back. You’d like to know how small.',
  q:'The bird begins to glow. What is art?',r:['The moment just before.','He stares at you. “The moment JUST BEFORE,” he repeats slowly. “…I’ll have to think about everything again, hm!”'],
  w:[['Something that lasts.','“WHAT?” It wasn’t a big bang. It was a heartfelt one.'],['Is it dangerous?','“Is it DANGEROUS, hm!” He’s so offended that he makes a second one.']],
  c:'“Art is a BANG!” You let go just in time.',d:'You bring the bird over. Deidara says goodbye to it.'},
 char_nagato_uzumaki:{n:'Pull and Break',i:'🌀⚫',a:14,t:['stunned',1,1],m:1.1,
  o:'Nagato apologises before he even starts. “It pulls everything here. You too. I can’t choose very well yet.”',
  q:'You feel the pull in your bones. What do you do?',r:['Go with it, faster than it pulls.','You fly past the target together with the target. Nagato catches you. “You weren’t afraid,” he says in amazement.'],
  w:[['Hold on to a tree.','The tree comes along. Nagato apologises to you and then to the tree.'],['Tell him to choose better.','He tries so hard that his nose bleeds. You both take a break, and you share your bread.']],
  c:'“Come,” says Nagato, and everything comes.',d:'He pulls them in, and you’re waiting there.'}
};
/* everybody else: how you find your combo. {n} their name, {c} the combo */
var DU_G=[
 {o:'{n} suggests the old quarry, because nobody complains there if something breaks. By noon a lot is broken, but nothing at the same time.',q:'You’re always half a second apart. What do you do?',r:['Listen to {n}’s steps instead of counting.','It fits at the next try. You both stand there in the dust and say nothing for a moment, so as not to scare it away.'],w:[['Count to three, loudly.','You go on three, {n} on “three-and”. Nobody has ever cleared up why.'],['Tell {n} to be faster.','“Tell YOUR half to be slower.” You argue until lunch and then share it.']]},
 {o:'You’ve been watching {n} for weeks and drawn a plan in the dirt. {n} walks across it, says “sorry”, and then: “Oh. Was that us?”',q:'In the plan, who goes first?',r:['Whoever has the better opening that day.','“So not a plan,” says {n}, “but a question.” It works on the third try, and the fourth, and in the rain.'],w:[['Me.','You go first. {n} is still tying a shoelace. The post wins.'],['{n}.','{n} goes first and stops to see whether you’re coming. The two of you collide like two very polite people in a doorway.']]},
 {o:'It starts with an accident. {n} slips, you duck, and behind you a tree falls over. You look at the tree. {n} looks at you. “Can we do that again?”',q:'What was it that made it work?',r:['That neither of us was thinking.','You practise not thinking all afternoon. It’s much harder than it sounds, and {n} giggles the whole time.'],w:[['The slipping.','{n} slips another nineteen times, now on purpose. It’s never the same.'],['The tree was rotten.','You try the next tree. It wasn’t rotten. Your hand will tell you about it for days.']]},
 {o:'{n} has never shown this to anybody, and wants you to turn round first. Then you’re allowed to look after all.',q:'It’s good, but there’s a hole in the middle. What do you say?',r:['“There’s room for me there.”','{n} breathes out. “I was hoping you’d say that. I left it there for months.”'],w:[['“There’s a hole in it.”','“I KNOW,” says {n}, and then you both have to laugh. It takes a while until you can go on.'],['“It’s perfect.”','“You’re a terrible liar.” {n} throws a pine cone at you and shows it to you again, slower.']]},
 {o:'You bet that {n} can’t hit your mark, and {n} bets you can’t hit the one behind. You both lose. The two attacks met in the middle, and that hole is really very big.',q:'Whose hole is it?',r:['Ours.','“Then we’ll need a name for it,” says {n}. You try eleven. The last one stays.'],w:[['Mine, clearly.','{n} measures it with their feet. You measure as well. You have different feet.'],['The owner of the field will want to know that, too.','You fill it in till evening. {n} hums. The next hole you make somewhere else.']]}
];
/* the two move slots a fight can hold (hidden from every pool by cjIsT) */
[0,1].forEach(function(i){D.techs['tq_cj_duo'+i]={n:'Combo jutsu',r:'S',t:'ninjutsu',na:null,c:0,cd:99,e:[{k:'d',p:100,s:'ninjutsu'}],p:100,g:'off',cl:'canon',o:1,x:1,d:'Something you and a friend worked out.'};});
function duS(){if(!S)return null;if(!S.duo||typeof S.duo!=='object'||Array.isArray(S.duo))S.duo={};var d=S.duo;if(!d.k||typeof d.k!=='object')d.k={};if(!d.ask||typeof d.ask!=='object')d.ask={};return d;}
function duHero(id){return DU_F[id]&&CHAR[id]?DU_F[id]:null;}
function duAge(id){return CHAR[id]?charAgeIn(CHAR[id],curYear()):null;}
/* the person behind a key: canon id, or the id/name of a team mate */
function duWho(k){if(CHAR[k])return {k:k,cid:k,name:CHAR[k].name,bond:S.npc&&S.npc[k]?S.npc[k].rel||0:0};
  var u=duUnit().filter(function(m){return duKey(m)===k;})[0];return u?{k:k,name:duNm(u.name),bond:cjBond(u),m:u}:null;}
function duNm(n){return String(n||'').split(/ \(| “/)[0];}
function duKey(m){return m.cid||m.id||m.name;}
function duUnit(){try{var u=typeof sqGetUnit==='function'?sqGetUnit():null;return u&&u.members||[];}catch(e){return [];}}
/* why you cannot work one out with them (null = you can) */
function duBlock(k){var d=duS(),w=duWho(k);if(!w)return 'Not around';if(d.k[k])return 'You already have one';if((RANK_IDX[S.rank]||0)<2||S.age<12)return 'After the Academy';
  if(w.cid){var a=duAge(k),h=duHero(k);if(!canonAlive(k)||window.WLEDGER&&!WLEDGER.actorStatus(k).available)return 'Not around this year';if(a==null||a<(h?h.a:13))return 'Still too young for it';}
  if(w.bond<DU_BOND)return DU_BOND+' bond needed ('+Math.round(w.bond)+')';if(d.y===curYear())return 'One new combo a year';return null;}
function duFriends(){var seen={},L=[];function add(k){if(!k||seen[k])return;seen[k]=1;var w=duWho(k);if(w&&w.bond>=40)L.push(w);}
  Object.keys(S.npc||{}).forEach(function(id){if(CHAR[id]&&(S.npc[id].rel||0)>=40&&canonAlive(id))add(id);});duUnit().forEach(function(m){add(duKey(m));});
  return L.sort(function(a,b){return b.bond-a.bond;});}
/* the nature combo for people without their own */
function duNat(w){var mine=[];try{mine=(playerNat()||[]).filter(function(e){return EL_LIST.indexOf(e)>=0;});}catch(e){}
  var th=cjMateNat(w.m||{cid:w.cid,name:w.name}),best=null;mine.forEach(function(a){th.forEach(function(b){var c=cjKey(a,b);if(CJ_COMBO[c]&&(!best||(a!==b?1:0)+CJ_COMBO[c].m>best.v))best={c:c,v:(a!==b?1:0)+CJ_COMBO[c].m};});});return best?best.c:'tai';}
function duDef(c,k){var h=duHero(k);return h||CJ_COMBO[c]||CJ_COMBO.tai;}
function duLearn(k,sync){var d=duS(),w=duWho(k);if(!w||d.k[k])return null;var h=duHero(k),c=h?'':duNat(w),D0=h||CJ_COMBO[c];
  d.k[k]={n:D0.n,w:w.name,c:c,y:curYear(),u:0,s:sync?1:0};d.y=curYear();if(w.cid&&S.npc[k])S.npc[k].rel=Math.min(100,(S.npc[k].rel||0)+5);
  log('🤝 You and '+w.name+' worked out a combo jutsu: '+D0.i+' '+D0.n+'.','good');
  if(w.cid&&window.WLEDGER&&WLEDGER.relate)try{WLEDGER.relate(k,{},'You worked out '+D0.n+' together.');}catch(e){if(window.SL_DEBUG)throw e;}
  save();return d.k[k];}
function duTrain(k){var no=duBlock(k);if(no){if(typeof toast==='function')toast(no);return false;}
  var w=duWho(k),h=duHero(k),sc=h||DU_G[cjHash(k)%DU_G.length],first=w.name.split(' ')[0],D0=h||CJ_COMBO[duNat(w)];
  function f(s){return s.replace(/\{n\}/g,first).replace(/\{c\}/g,D0.n);}
  var L=[{t:sc.r,ok:1}].concat(sc.w.map(function(x){return {t:x};})),off=cjHash(k+curYear())%L.length;L=L.slice(off).concat(L.slice(0,off));
  queueModal({title:D0.i+' '+(h?'Something with '+first:'An afternoon with '+first),tag:'Combo jutsu',text:f(sc.o)+'\n\n'+f(sc.q),choices:L.map(function(x){return {text:f(x.t[0]),fn:function(){
    var r=duLearn(k,x.ok);if(!r)return;
    queueModal({title:D0.i+' '+D0.n,tag:w.name,text:f(x.t[1])+(x.ok?'':'\n\nIt works in the end, and by then it’s getting dark.')+'\n\n'+D0.d+'\nWhen '+first+' fights beside you, you can use it once per fight.'+(x.ok?' It clicked straight away: 15% stronger.':''),choices:[{text:'“Again tomorrow?”'}]});if(!modalOn)nextModal();}};})
    .concat([{text:'Not today',fn:function(){}}])});return true;}
/* who is really there: names given for this battle, or your squad; plus the people of the battle you are standing in */
function duPresent(spec){var P={};function add(k,n,m){if(k)P[k]=m||1;if(n)P['='+duNm(n)]=m||1;}
  if(spec&&Array.isArray(spec.allies))spec.allies.forEach(function(a){if(typeof a==='string')add(a);else if(a)add(a.cid||a.id,a.n||a.name);});else duUnit().forEach(function(m){add(duKey(m),m.name);});
  try{if(window.FRONTB&&FRONTB.ally)(FRONTB.ally()||[]).forEach(function(id){add(id);});}catch(e){if(window.SL_DEBUG)throw e;}return P;}
function duPick(spec){var d=duS(),P=duPresent(spec),L=[];Object.keys(d.k).forEach(function(k){var r=d.k[k];if(!P[k]&&!(!CHAR[k]&&P['='+r.w]))return;if(CHAR[k]&&!canonAlive(k))return;var bond=S.npc&&S.npc[k]?S.npc[k].rel||0:DU_BOND;if(CHAR[k]&&bond<20)return;L.push({k:k,r:r,bond:bond,h:!!duHero(k)});});
  return L.sort(function(a,b){return (b.h-a.h)||b.bond-a.bond;}).slice(0,2);}
function duPower(lv,k,r,bond){var D0=duDef(r.c,k),h=duHero(k);return Math.round(hpFor(lv,55)*(h?DU_FPOW*(h.m||1):DU_POW*(D0.m||1)/1.2)*(r.s?1.15:1)*(0.85+Math.max(0,Math.min(100,bond))*0.0015));}
/* what the fight screen gets */
function duMoves(c,spec){return duPick(spec).map(function(x,i){var D0=duDef(x.r.c,x.k),t=Array.isArray(D0.t)?{s:D0.t[0],c:D0.t[1],t:D0.t[2]}:D0.t,sc=D0.sc||'ninjutsu',p=duPower(c.p.lv,x.k,x.r,x.bond),fx=[{k:'d',p:p,s:sc}];
  if(t)fx.push({k:'t',s:t.s,c:t.c,t:t.t});if(D0.h)fx.push({k:'h',v:D0.h});if(D0.s)fx.push({k:'s',v:Math.round(c.p.maxhp*D0.s/100),t:3});
  return {id:'t:tq_cj_duo'+i,tid:'tq_cj_duo'+i,name:D0.n+' (with '+x.r.w.split(' ')[0]+')',rank:'S',cat:'off',cost:Math.round(c.p.maxch*0.15),cd:99,fx:fx,desc:D0.d,el:D0.el||(x.r.c&&x.r.c!=='tai'?x.r.c.split('+')[0]:null),duo:x.k,cj:x.r.c||x.k};});}
function duUsed(k){var d=duS(),r=d.k[k];if(!r)return;r.u++;if(S.npc&&S.npc[k]&&typeof S.npc[k].rel==='number')S.npc[k].rel=Math.min(100,S.npc[k].rel+2);}
function duCall(k){var h=duHero(k),r=duS().k[k];return h?h.c:r.w.split(' ')[0]+' is already moving. You don’t need to say anything.';}
/* once a year a close friend may bring it up themselves */
function duYear(){if(HEADLESS||!S||!S.alive)return;var d=duS(),y=curYear();if(d.y===y)return;
  var L=duFriends().filter(function(w){return w.bond>=DU_BOND&&d.ask[w.k]==null&&!duBlock(w.k);}).sort(function(a,b){return (duHero(b.k)?1:0)-(duHero(a.k)?1:0)||b.bond-a.bond;});
  if(!L.length)return;var w=L[0],n=w.name.split(' ')[0];d.ask[w.k]=y;
  queueModal({title:'🤝 '+n+' has an idea',tag:'Combo jutsu',text:n+' waits for you at the gate. “The way you fight and the way I fight, I think that would fit together. Do you want to try something?”',choices:[{text:'“Show me.”',fn:function(){duTrain(w.k);}},{text:'“Another time.”',fn:function(){}}]});}
var _duAge=ageUp;ageUp=function(){var a=S&&S.age,r=_duAge.apply(this,arguments);if(S&&S.alive&&S.age!==a){try{duYear();}catch(e){if(window.SL_DEBUG)throw e;}}return r;};
function duModal(){var d=duS(),K=Object.keys(d.k),P=duPresent(null),h='<div class="muted" style="margin-bottom:8px">A combo jutsu belongs to two people. Work one out with a close friend (from '+DU_BOND+' bond, one a year). You can use it once per fight, but only when that friend is really at your side.</div>';
  h+='<h3>Yours</h3>'+(K.length?K.map(function(k){var r=d.k[k],D0=duDef(r.c,k),dead=CHAR[k]&&!canonAlive(k);return '<div class="card">'+D0.i+' <b>'+esc(r.n)+'</b> <span class="muted">with '+esc(r.w)+'</span>'+(P[k]||P['='+r.w]?' <span class="chip ok">in your squad</span>':'')+'<div class="muted">'+(dead?'Nobody else can do the other half. It ended with '+esc(r.w.split(' ')[0])+'.':esc(D0.d))+(r.u?' · used '+r.u+'×':'')+(r.s?' · clicked straight away':'')+'</div></div>';}).join(''):'<div class="card muted">None yet.</div>');
  var L=duFriends().filter(function(w){return !d.k[w.k];}).slice(0,12);
  h+='<h3>Your friends</h3>'+(L.length?L.map(function(w){var no=duBlock(w.k),x=duHero(w.k);return '<div class="card"><b>'+esc(w.name)+'</b> <span class="muted">bond '+Math.round(w.bond)+(x?' · has something of their own':'')+'</span><div>'+(no?'<span class="muted">'+esc(no)+'</span>':'<button class="chip actchip" data-duo="'+esc(w.k)+'">🤝 Work something out</button>')+'</div></div>';}).join(''):'<div class="card muted">Nobody close enough yet. Spend time with people: it starts at '+DU_BOND+' bond.</div>');
  queueModal({title:'🤝 Combo jutsu',html:h,choices:[{text:'Close'}],bind:function(){Array.prototype.forEach.call($('mbox').querySelectorAll('[data-duo]'),function(b){b.onclick=function(){var k=b.getAttribute('data-duo');modalOn=false;$('modal').classList.remove('on');duTrain(k);if(!modalOn)nextModal();};});}});}
window.DUO={S:duS,F:DU_F,G:DU_G,block:duBlock,learn:duLearn,train:duTrain,pick:duPick,present:duPresent,moves:duMoves,friends:duFriends,power:duPower,year:duYear,modal:duModal};
