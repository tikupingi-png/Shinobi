/* The lessons (learnways.js): every strong jutsu you learn is one of these scenes. {jutsu} is the jutsu, T whoever shows it to you.
   L(id, title, ways, people, scenes): with people it belongs to them alone. Every way out gives the jutsu with teach:N (N times of practice), or botch, or belongs to a no. */
(function(){
var P=['person'],W0={T:null};
function L(id,title,way,by,scenes){var d={title:title,way:way,scenes:scenes};if(by)d.by=by;scenes.forEach(function(s){if(s.w===W0)delete s.w;else s.w={T:'tutor'};if(!s.when)delete s.when;});ENGINE.define('lesson',id,d);}

/* ==== people of the series ==== */
L('kakashi','A lesson with Kakashi',P,['kakashi_hatake'],[
{id:'late',t:'Eight O’Clock Sharp',i:'📖',p:'Training ground three',d:'It is ten past eleven.',b:`
# posts @T
{^T} arrives at ten past eleven. “An old man’s cat was up a tree,” he says. “Then the tree wanted something, too.” He looks at your hands. “You’ve practised while you waited. Good. That was the first half of the lesson.”
> “And the second half?” => He shows you {jutsu}. Once, at full speed. “Tell me what you saw.” -> saw
> “You planned that?” => “No,” he says. “But it sounds better.” Then he shows you {jutsu}, once, at full speed. -> saw
# saw
You saw [art.lightning:a flash, and heard birds|art.clone:two of him, and then a third one leaning on the post|art.dogs:eight dogs, and one of them yawned|art.water:a river stand up where there’s no river|art.earth:the ground open its mouth and shut it again|a blur with one eye].
> Show him the hand signs you caught => You’ve got seven of nine. He fixes the other two with one finger, and by dusk it works. He writes nothing down. He tells everybody. -> end ; teach:4 ; bond:T+4
> Admit that you only saw the blur => “Honest,” he says. “Again. Slower.” He does it eleven times. He never sighs once. -> end ; teach:2 ; bond:T+6`},
{id:'bell',t:'One Bell Left',i:'🔔',p:'Training ground three',d:'He has kept it in his pocket all these years.',b:`
# field @T
{^T} ties one small bell to his belt. “Same rule as always. If you get it, I’ll show you {jutsu}. If you don’t, I’ll show you, too, but I’ll be smug about it.”
> Go for the bell => He dodges without looking up. -> got / smug ; test:speed|50
> Go for his book => For one second he has to choose. He chooses the book. -> got ; bond:T+2
# got
The bell rings in your hand. {^T} looks at his belt, then at you, and one eye goes small and round: he’s smiling. The afternoon belongs to {jutsu}.
> Keep the bell => “That’s village property,” he says and doesn’t ask for it back. -> end ; teach:4 ; bond:T+5
# smug
He shows you {jutsu} in every detail, extremely kindly. It’s unbearable.
> Learn it twice as fast out of spite => “That works, too,” says {T}. -> end ; teach:3 ; bond:T+3`}]);

L('guy','A lesson with Guy',P,['might_guy'],[
{id:'laps',t:'Five Hundred Laps',i:'🌅',p:'Round the village',d:'He says it’s the warm-up.',b:`
# wall @T
“FIVE HUNDRED!” calls {T}. “On your hands! And if we don’t manage it, a thousand squats!” It’s four in the morning. A window opens and somebody throws a shoe. He catches it, bows, and puts it back on the sill.
> Go with him => At lap three hundred he starts to sing. At lap four hundred so do you. -> hill
> Ask what that has to do with {jutsu} => “EVERYTHING,” he says, and his eyes are wet already. -> hill
# hill
The sun comes up. {^T} is suddenly quite calm. [art.gates:“{jutsu} is a door in your own body. There’s a reason it was shut. You only open it for somebody you love. Promise me.”|“Anybody can hit,” he says. “Standing there afterwards, that’s {jutsu}.”]
> [art.gates:Promise|Stand] => He nods and doesn’t shout at all. Then he shows you, and in the next street all the dogs lie down. -> end ; teach:4 ; bond:T+6 ; hp-6
> Ask who he opened it for => He looks at the village for a while. “Ask me again when you’re old,” he says. Then he shows you. -> end ; teach:3 ; bond:T+8 ; hp-6`},
{id:'log',t:'The Log Says Hello',i:'🪵',p:'The clearing behind the river',d:'He has given it a name.',b:`
# log @T
There’s a log in the clearing with a dent in it, exactly as deep as an arm. “This is Goro,” says {T}. “Goro taught me {jutsu}. Goro has never lied to me.”
> Bow to Goro => {^T} is so moved that he has to walk round the clearing once. -> hit ; bond:T+3
> Hit Goro => Goro wins. -> hit ; hp-4
# hit
You work until your knuckles are the same colour as the evening. “Not harder!” shouts {T}. “MORE HONEST!”
> Hit as if nobody was watching => A second dent, right next to his. A shallow one. He measures it with his thumb and gives you a thumbs-up that nearly blinds you. -> end ; teach:4 ; bond:T+5 ; hp-4 ; log:You put a dent in Goro the log, next to Guy’s.`}]);

L('lee','A lesson with Lee',P,['rock_lee'],[
{id:'note',t:'Page 1,412',i:'📓',p:'Training ground nine',d:'He has written everything down.',b:`
# book @T
{^T} brings a notebook as thick as a brick. “{jutsu} took me two years,” he says. “I wrote down every mistake, so that you don’t have to make them!” There are drawings. In all of them he’s crying, and in the last one he’s crying and it works.
> Follow the notebook => You make new mistakes. He writes them down with great joy. “Page 1,413!” -> end ; teach:4 ; bond:T+5 ; hp-4
> “How did you keep going?” => “I counted,” he says. “If I couldn’t do a hundred kicks, I did two hundred.” He thinks about it. “I’m not good at sums.” Then he shows you. -> end ; teach:3 ; bond:T+7`}]);

L('asuma','A lesson with Asuma',P,['asuma_sarutobi'],[
{id:'blade',t:'A Leaf Longer',i:'🍃',p:'The bench by the shōgi house',d:'He says it’s about shoes, really.',b:`
# bench @T
{^T} puts a blade on the table between the shōgi pieces. It looks a hand long. He pushes a leaf along the air behind the tip, and the leaf falls in two. “The end isn’t where you see it,” he says. “With people, too. Remember that one, it’s free.”
> Try it => You cut the table. “That table’s older than me,” says {T}. “It’s seen worse. Smaller.” -> small
> Ask about the shoes => “The man who doesn’t hear your shoes is never cut,” he says. “Nobody has to be. {jutsu} is for when he did hear them.” -> small ; bond:T+2
# small
[art.wind:Two currents of chakra, rubbed against each other until they’re thin as paper.|art.fire:“Breathe out before you breathe fire. Most people forget the first bit. You can tell them by their eyebrows.”|Again and again, each time a little smaller.] When it gets dark you’ve got {jutsu}, and the bench has a shorter leg.
> Pay for dinner => He eats for four and tells the cook that you’re his best mistake. -> end ; teach:4 ; bond:T+6 ; ryo-300
> Repair the bench => You carve until it stands. He sits down on it very carefully, and stays for three hours. -> end ; teach:3 ; bond:T+5`},
{id:'king',t:'Who Is the King?',i:'♟️',p:'The shōgi house',d:'He has set up the board again.',b:`
# board @T
“You get {jutsu} if you can tell me who the king is,” says {T}. Rain runs down the window.
> “The Kage.” => “That’s what I used to say,” says {T}. “My old man laughed for a week.” -> kids
> “The children.” => He says nothing for a while. Then he puts your king back on the board. “Took me about thirty years,” he says. -> kids ; bond:T+4
# kids
Outside three kids are racing leaves down the gutter. {^T} watches them longer than you’d think. “It’s for them,” he says. “If you use it to show off, I’ll know, and I’ll come and get it back.”
> Give him your word => He shakes your hand on it. Then he teaches you out there in the rain until the kids start clapping. -> end ; teach:4 ; bond:T+5`}]);

L('kurenai','A lesson with Kurenai',P,['kurenai_yuhi'],[
{id:'tea',t:'The Third Cup',i:'🍵',p:'Her kitchen',d:'You’ve been here for an hour. Or have you?',b:`
# cup @T
{^T} pours tea. You drink. She pours tea. “When did you come in?” she asks.
> “An hour ago.” => “And how many cups?” Three. There’s only one on the table. It’s still full. -> thread
> Look at the clock => It has fourteen hours and a very satisfied expression. -> thread
> Bite your tongue => It hurts, and the tea is cold, and {T} raises an eyebrow. “Oh,” she says. “Somebody told you.” -> thread ; bond:T+3
# thread
“{jutsu} isn’t about big pictures,” she says. “Never show them a dragon. Show them their own kitchen, with one thing wrong. They’ll do the rest.”
> Try it on her => She sits perfectly still. Then she looks at the window sill and says softly: “The geranium. It died last year.” She’s proud of you and a little sad. -> end ; teach:4 ; bond:T+5
> Try it on the neighbour => He waters the same flower for forty minutes. She makes you go over and apologise. -> end ; teach:3 ; bond:T+3 ; rep-1`}]);

L('jiraiya','A lesson with Jiraiya',P,['jiraiya'],[
{id:'research',t:'Herbs, He Says',i:'🐸',p:'A river, some way outside the village',d:'He says he was looking for herbs.',b:`
# bush @T
{^T} is sitting in a bush with a notebook. There’s a bump on his head the size of an egg. “An innkeeper with no feeling for literature,” he says. “You wanted something?”
> “{jutsu}.” => “The toads want something for that,” he says. “I want something, too. Sit down. Tell me about somebody you’d do it for. And don’t skip the boring bits, that’s where the story is.” -> story
> “You have a leaf on your head.” => “That’s camouflage.” It’s a very small leaf. -> story
# story
You talk until the fire is low. {^T} doesn’t joke once. Then he gets up, cracks his back and shows you {jutsu} above the black river, and for a moment it’s as light as day.
> Try until it works => At the fourth try the frogs applaud. At the ninth they really mean it. -> end ; teach:4 ; bond:T+6
> Ask whether he’s put you in the book => “Third chapter,” he says. “You’re taller there.” -> end ; teach:3 ; bond:T+7`},
{id:'purse',t:'Your Purse, His Dinner',i:'👛',p:'A roadside inn',d:'You’ve worked all day. Your purse is suspiciously light.',b:`
# inn @T
You’ve been practising {jutsu} on a rock since sunrise, as he told you. {^T} is at the inn. In front of him are nine plates and your purse, which is now flat.
> Shout at him => “How long did you hold it, before you got angry?” he asks. You don’t know. All day. “There you are.” -> out ; ryo-400
> Sit down and order two portions => He looks at the bill and goes pale. “I’ve taught you too well,” he says. -> out ; bond:T+4 ; ryo-400
# out
Outside the rock has a hole through it. You can see the moon in it. You must have done that around noon.
> Do it once more => It works at once. He whistles, and somewhere in the reeds a very large voice whistles back. -> end ; teach:4 ; bond:T+4`}]);

L('tsunade','A lesson with Tsunade',P,['tsunade_senju'],[
{id:'bet',t:'She Bets on You',i:'🎲',p:'A back room with a card table',d:'Everybody at the table wants to take that bet.',b:`
# table @T
“I bet a thousand ryō,” says {T}, “that this one here can’t learn {jutsu} by midnight.” All the players put their money against her. She’s known in eleven towns for never having won.
> Learn it by midnight => You do. {^T} has lost again. She looks at the pile of money going the other way and has never been so pleased. -> hand ; bond:T+4
> Ask what that’s supposed to be => “A method,” she says. “I always lose. Think about it.” -> hand
# hand
“Don’t use your strength,” she says. “Everybody’s got strength.” [art.heal:“Listen first. A wound tells you what it wants. Then you use exactly as much as it asked for, and not a drop more.”|“Put it all in one point and let go at the right moment. That’s all it is. That, and not being afraid of breaking your hand.”]
> [art.heal:Put your hand on her cut finger|Hit the wall] => [art.heal:She’s got a paper cut from the cards. When you take your hand away it’s gone. She looks at the finger for a long time.|The wall goes. So does the wall behind it. In the third room a man in a bathtub says good evening.] -> end ; teach:4 ; bond:T+5`}]);

L('sakura','A lesson with Sakura',P,['sakura_haruno'],[
{id:'fish',t:'The Fish Lives',i:'🐟',p:'The hospital, second floor',d:'Between two shifts.',b:`
# table @T
{^T} has forty minutes, two rice balls and a fish. “I’ll say it nicely the first time,” she says. “Only the first time.”
> Do exactly what she says => She corrects your elbow, your breathing and your haircut. -> fish
> Do it your way => She says it the second way. Two nurses leave the corridor. -> fish ; hp-2
# fish
[art.heal:The fish opens its eyes, looks at both of you and jumps into the sink.|She puts the fish away. “That’s for the students. You get the yard.” In the yard there’s a boulder. After that there’s gravel.]
> Take one of her rice balls => “Hey,” she says. Then she pushes the other one over as well. -> end ; teach:4 ; bond:T+5`}]);

L('rin','A lesson with Rin',P,['rin_nohara'],[
{id:'knee',t:'Hold Still',i:'🩹',p:'The river bank',d:'Somebody has scraped a knee again.',b:`
# bank @T
{^T} has a small boy sitting in front of her who has fallen off a wall and is being very brave about it, loudly. “Look,” she says to you. “You don’t begin with the knee. You begin with him.”
> Ask him about the wall => It gets higher while he tells you. At four metres he has forgotten the knee. -> glow
# glow
“Now,” whispers {T}. She puts her hand on yours. The green light comes up between your fingers like something growing.
> Hold it there => The boy looks at his knee, disappointed. He’d wanted to show it to somebody. {^T} paints him a plaster with a pen. -> end ; teach:4 ; bond:T+5 ; heal+2`}]);

L('hiruzen','A lesson with Hiruzen',P,['hiruzen_sarutobi'],[
{id:'pipe',t:'When the Pipe Goes Out',i:'🪈',p:'The roof with the view of the stone faces',d:'You have until then.',b:`
# roof @T
{^T} lights his pipe. “When this goes out I have to go back to the paperwork,” he says. “So until then you’ve got the whole of me. {jutsu}. What do you already know about it?”
> Tell him everything you’ve read => He listens to the end. “All correct,” he says. “Now forget it, and look.” -> look
> “Nothing.” => “Wonderful,” he says. “Then there’s nothing in the way.” -> look ; bond:T+2
# look
He gets up like an old man and does it like a young one. A cloud above the village changes its mind. Then he goes through it with you, step by step, and each step has the name of somebody who taught it to him.
> Learn the names, too => It takes longer. The pipe has been out for an hour. Neither of you mentions it. -> end ; teach:4 ; bond:T+6
> Learn it before the pipe goes out => You make it with one puff to spare. He looks almost disappointed. -> end ; teach:4 ; bond:T+3`}]);

L('minato','A lesson with Minato',P,['minato_namikaze'],[
{id:'name',t:'It Needs a Proper Name',i:'⚡',p:'A field with too many kunai in it',d:'He has made a list.',b:`
# field @T
{^T} has a serious face and a sheet of paper. “Before I show you {jutsu} I’d like to talk about the name,” he says. “I think it’s a little short. I’ve got eleven suggestions.” The shortest one has nineteen syllables.
> Read them all aloud => You run out of breath at number four. He’s delighted. “It has to be said in ONE breath, that’s the training!” -> go ; bond:T+4
> “Please just show me.” => “Of course,” he says and folds the sheet very neatly. You feel terrible. -> go
# go
[art.seal:He puts a small mark on your sleeve. “Now don’t think of going there. Think of being there already.”|“Don’t look at me,” he says. “I’m already behind you.” He is. “Look at where I’m going to be.”]
> Try it => The first time you leave one shoe behind. The tenth time you’ve got both. The twentieth time he claps, from the other end of the field, next to your ear. -> end ; teach:4 ; bond:T+5
> Ask him whether he was ever bad at it => He tells you about a roof, a pigeon and the Third’s best hat. After that it’s much easier. -> end ; teach:3 ; bond:T+7`}]);

L('kushina','A lesson with Kushina',P,['kushina_uzumaki'],[
{id:'knots',t:'Knots, You Know',i:'🧶',p:'Her kitchen, all of it',d:'There’s string everywhere.',b:`
# string @T
“Sealing is just knots, you know!” says {T}. There’s red string round the table, the lamp, a neighbour’s cat and both your ankles. “This is {jutsu}. The string’s the chakra. The cat’s the enemy.”
> Undo your ankles first => “Exactly!” she shouts. “Nobody ever does that first!” -> cat ; bond:T+2
> Go after the cat => You fall over. The cat has seen this before. -> cat ; hp-1
# cat
By noon you know where every knot goes. By evening you can do it with your eyes shut, and the lamp is coming down with you if you sneeze.
> Pull => Everything goes tight at once and stands still in the air, humming. {^T} ruffles your hair and gives you salt ramen in a bowl you could bathe in. -> end ; teach:4 ; bond:T+6 ; happy+3
> Let the cat go first => It’s the right answer, and she’ll never tell you there was a question. -> end ; teach:4 ; bond:T+8`}]);

L('tobirama','A lesson with Tobirama',P,['tobirama_senju'],[
{id:'list',t:'Remarks, One to Forty',i:'📐',p:'A bare room with good light',d:'He has numbered them.',b:`
# room @T
“Do it,” says {T}. You haven’t learned it yet. “I know. I want to see which mistakes you make by yourself.” He writes. He writes for quite a while.
> Ask for the list => Forty remarks. Number twelve is “breathes”. -> again
> Ask what you did right => He turns the sheet over. The back’s empty. “I’ll begin there tomorrow,” he says. From him that’s a hug. -> again ; bond:T+3
# again
He explains {jutsu} as if it were a door hinge: this part moves, that part holds, everything else is vanity. He’s right about all of it, and it’s maddening.
> Work through the list => Thirty-nine. You keep number twelve. He looks at it, and one corner of his mouth moves by a millimetre. -> end ; teach:5 ; bond:T+3
> Suggest an improvement => Long silence. He takes the brush, writes number forty-one and puts your name next to it. -> end ; teach:4 ; bond:T+6 ; log:Tobirama wrote down one of your ideas, with your name next to it.`}]);

L('hashirama','A lesson with Hashirama',P,['hashirama_senju'],[
{id:'seed',t:'He Lost at Dice First',i:'🌳',p:'A hill above the village',d:'He owes you a jutsu. He’d have shown you anyway.',b:`
# hill @T
{^T} has bet {jutsu} on two dice, and lost. He hangs his head for about four seconds. Then he beams. “So I get to teach! Splendid. Did I win?”
> “You did.” => He laughs so loudly that birds go up in the next valley. -> grow ; bond:T+3
> Ask whether his brother knows he’s here => He looks round, very quickly. “Let’s begin,” he says. -> grow
# grow
He puts his palm on the ground and waits, like a man who’s got all day for you. [clan.senju:“It’s in there already,” he says. “You don’t make it. You ask it to come out.”|“Don’t push,” he says. “The world’s much bigger than you. Ask it.”]
> Ask => Something answers. It’s small, it’s crooked, and it’s yours. {^T} has tears in his eyes and shows it to a passing farmer. -> end ; teach:4 ; bond:T+6
> Push anyway => A lot happens at once. When the dust settles, he’s sitting ten metres further away, in a tree that wasn’t there before. “That also works!” he calls. -> end ; teach:3 ; bond:T+4 ; hp-5`}]);

L('mito','A lesson with Mito',P,['mito_uzumaki'],[
{id:'brush',t:'One Stroke',i:'🖌️',p:'Her garden room',d:'She makes you wash your hands twice.',b:`
# paper @T
{^T} puts one sheet of paper in front of you. Only one. “It’s good paper,” she says kindly. “So you’ll be careful.”
> Ask for practice paper => “I don’t think a tailed beast gives you a second sheet,” she says. She’s still smiling. -> ink
> Pick up the brush and wait => You wait until your hand is quiet. She waits, too. Somewhere a carp jumps. -> ink ; bond:T+3
# ink
Then you write {jutsu} in one go, without lifting the brush. The ink sinks in, spreads out like roots and stays.
> Breathe out => She looks at the sheet, then hangs it on the wall between two that are much older than you. -> end ; teach:5 ; bond:T+5`}]);

L('itachi','A lesson with Itachi',P,['itachi_uchiha'],[
{id:'dango',t:'Three Dumplings',i:'🍡',p:'The bench in front of a tea house',d:'He has bought two portions.',b:`
# bench @T
{^T} hands you a stick of dango. “It works best on people who are waiting for something,” he says. “So. {jutsu}. I’ll do it once. Tell me when it begins.”
> Watch his eyes => Nothing happens. You eat your first dumpling. He asks what it tasted of, and you don’t know. -> begun
> Watch his hands => Nothing happens. The stick in your hand has no dumplings on it. His has six. -> begun
# begun
“It began when you sat down,” he says, not unkindly. “You were hungry. That was the door.” He gives you his portion. “Everybody has one. Look for it. And when you’ve found it, consider whether you have to go in.”
> Ask him what his door is => He looks at the street, where a small boy is running after a cat. He doesn’t answer. You pretend not to have seen it. -> end ; teach:4 ; bond:T+7
> Practise until dark => He corrects you three times. The third time he pokes your forehead with two fingers. -> end ; teach:4 ; bond:T+4`}]);

L('shisui','A lesson with Shisui',P,['shisui_uchiha'],[
{id:'race',t:'Once Round the Waterfall',i:'🌊',p:'The cliff above the Naka',d:'He gives you a head start. That’s the insulting part.',b:`
# cliff @T
“If I catch you, you wash my dishes for a week,” says {T}. “If I don’t, I’ll show you {jutsu}.” He turns round and counts. He counts honestly. He’s that kind of person.
> Run => You see him three times: next to you, in front of you and eating an apple. -> rock
> Hide right behind him => He gets to twenty, opens his eyes and looks at the empty wood. Then he laughs. “That’s new,” he says. -> rock ; bond:T+4
# rock
He catches you, of course, and shows you all the same. “I just wanted clean dishes,” he says. He explains {jutsu} with his whole body, as if it was a joke he can’t wait to get to the end of.
> Learn it and wash up => He dries. You talk about what the village might look like if people liked each other more. He really believes it. -> end ; teach:4 ; bond:T+6
> Learn it and run => He finds the note “Do your own dishes” in his own pocket. You’ve no idea how you managed that. Neither has he. -> end ; teach:5 ; bond:T+4`}]);

L('fugaku','A lesson with Fugaku',P,['fugaku_uchiha'],[
{id:'pier',t:'The End of the Pier',i:'🔥',p:'The lake behind the Uchiha quarter',d:'He stands behind you with his arms folded.',b:`
# pier @T
{^T} shows you the hand signs for {jutsu}. Once. Then he folds his arms. It’s the same pier on which every Uchiha child has burned its lip.
> Do it at once => A lot of smoke. He says nothing. A duck coughs. -> weeks
> Ask him to show you again => “You have the time it takes me to walk back to the house,” he says. He walks rather slowly. -> weeks ; bond:T+2
# weeks
You come back every evening. So does he, further back each time, so that you can think you’re alone. On the ninth evening the whole lake lights up.
> Turn round => He’s already going. “As one would expect,” he says over his shoulder. He says it at dinner as well, and to three neighbours. -> end ; teach:4 ; bond:T+6
> Do it again, bigger => This time he stays until it’s gone out. “Mind the jetty,” he says. His voice isn’t quite as usual. -> end ; teach:5 ; bond:T+4 ; hp-3`}]);

L('mikoto','A lesson with Mikoto',P,['mikoto_uchiha'],[
{id:'stove',t:'The Stove Is Out',i:'🍲',p:'The Uchiha kitchen',d:'She has no matches. She has never had matches.',b:`
# stove @T
“People forget that I was a jōnin,” says {T} and chops onions so fast that you can’t see the knife. “{jutsu}. Small. If you burn my curtains, you’ll sew new ones.”
> Aim at the stove => The soup is hot. So is the spoon, and the wall. -> small
> Aim at the stove, holding your breath => A flame like a fingernail jumps under the pot and stays there. She stops chopping. -> small ; bond:T+3
# small
“Anybody can do it big,” she says. “Big is what you do when you’re frightened.” Then she takes you out into the yard, ties up her apron, and shows you big.
> Say nothing for a while => There’s a new black circle in the yard. She sweeps it up, hums and asks whether you’d like seconds. -> end ; teach:4 ; bond:T+6 ; happy+2`}]);

L('kagami','A lesson with Kagami',P,['kagami_uchiha'],[
{id:'mirror',t:'Left Is Right',i:'🪞',p:'A yard with a pond',d:'He stands opposite you and does nothing.',b:`
# pond @T
{^T} does everything you do. You lift your hand, he lifts his. You frown, he frowns. After ten minutes you’re doing the signs for {jutsu}, and you’ve no idea when that began.
> Keep going => He’s been leading for some time. You only thought it was you. -> laugh
> Stop dead => He stops, too, a hair too late. “Caught,” he says, delighted. -> laugh ; bond:T+4
# laugh
“My teacher wrote lists,” he says. “It works, but afterwards all of us jump when somebody opens a notebook. I thought there might be another way.”
> Try it alone => It works, and the pond shows you how you look when something works. -> end ; teach:4 ; bond:T+5`}]);

L('hiashi','A lesson with Hiashi',P,['hiashi_hyuga'],[
{id:'floor',t:'The Polished Floor',i:'⚪',p:'The dōjō of the main house',d:'You’re three minutes early. He’s been waiting.',b:`
# dojo @T
{^T} doesn’t explain {jutsu}. He puts you on the floor. “Again,” he says.
> Get up => Floor. The ceiling of the main house has forty-one beams. -> beams ; hp-4
> Stay down and look at his feet => He notices. He notices everything. “Ah,” he says. -> beams ; bond:T+3
# beams
[art.seal:“This is not a thing to be proud of,” he says quietly, when the servants have gone. “I’m showing you, so that one day somebody will know how to undo it.”|Half a step, a turn of the hip, two fingers. It’s so simple that it takes the rest of the day.]
> Bow => He bows as well, one finger lower than he has to. An aunt who sees it through the door tells the whole house. -> end ; teach:4 ; bond:T+5 ; standing+1`}]);

L('nara_dad','A lesson with Shikaku',P,['shikaku_nara'],[
{id:'wife',t:'Before My Wife Comes Home',i:'♟️',p:'The veranda of the Naras',d:'He promised her he’d mend the roof.',b:`
# veranda @T
“We’ve got until six,” says {T}. “After that I’ll have been on the roof all day. Clear?” The ladder stands there as an alibi. “{jutsu}. Which piece are you, in your own head?”
> “The rook.” => “They always say rook,” he sighs. “Then who’s looking at the board?” -> plan
> “The one who puts the board away afterwards.” => He turns his head and really looks at you, for the first time. -> plan ; bond:T+5
# plan
He explains it with pebbles, a snail and his own shadow. [art.lead:You’re the only one who has to be calm. The rest of them will borrow it from you.|Don’t chase it. It’s always faster than you. Let it come to where you’re already sitting.] It’s four minutes to six.
> Hand him the hammer => The garden gate opens. He’s on the roof. There’s a shadow on the ground holding the ladder, and it’s yours. -> end ; teach:4 ; bond:T+6
> Mend the roof together => You learn it between two shingles. She brings tea for both of you and says that she’s known for years. -> end ; teach:3 ; bond:T+8`}]);

L('inoichi','A lesson with Inoichi',P,['inoichi_yamanaka'],[
{id:'shop',t:'What the Customer Wants',i:'💐',p:'The Yamanaka flower shop',d:'He practises on people who can’t decide.',b:`
# shop @T
A man has been standing in front of the roses for ten minutes. “Don’t go in,” murmurs {T}. “Knock. {jutsu} is a way of visiting somebody. You wipe your feet.”
> Knock => It’s narrow in there and smells of soup. He’s forgotten his wedding day, and he’s forgotten it before. -> out
> Peek through the keyhole => A kitchen. A calendar with a red ring round today. That’s enough. -> out ; bond:T+3
# out
You come back into your own head and your own knees. {^T} holds you by the collar until you’ve got them sorted.
> Hand the man red camellias => He nearly cries. {^T} charges him half. “You leave everything as you found it,” he says. “That’s the whole jutsu.” -> end ; teach:4 ; bond:T+5`}]);

L('choza','A lesson with Chōza',P,['choza_akimichi'],[
{id:'grill',t:'First You Eat',i:'🍖',p:'The grill house',d:'The cook is putting on a second apron.',b:`
# grill @T
“On an empty stomach?” says {T}, horrified. “{jutsu}? Who raised you?” Then plates come. You lose count at nineteen.
> Eat => He watches you as if you were a sunset. -> yard ; ryo-200 ; bond:T+3
> Say you’re full => The whole place goes quiet. A child begins to cry. You eat. -> yard ; ryo-200
# yard
In the yard he shows you. The ground jumps. When he’s finished there’s a hollow you could plant a tree in. “Now with your heart,” he says. “It isn’t about being big. It’s about who’s standing behind you.”
> Think of somebody standing behind you => The second hollow’s smaller than his, but it’s right next to it. The cook wants to put a pond in. -> end ; teach:4 ; bond:T+5 ; hp-3`}]);

L('tsume','A lesson with Tsume',P,['tsume_inuzuka'],[
{id:'howl',t:'Louder',i:'🐺',p:'A hill, much too early',d:'Kuromaru has one eye and no patience.',b:`
# hill @T
“Your sit is wrong, your stand is wrong, and you smell of soap,” says {T}. Next to her a black dog the size of a sofa sighs. “He says he’s seen puppies with more sense. {jutsu}. On all fours!”
> On all fours => It’s undignified for a minute. Then you’re FAST. -> run
> Ask the dog politely => Kuromaru looks at you for a long time. “Finally,” he says, in a deep voice. “One with manners.” -> run ; bond:T+4
# run
Down the hill, through the brook, through somebody’s washing. She’s laughing out loud. You both come out at the other end with a pillowcase each.
> Howl => From six yards somebody howls back. The Inuzuka have accepted your application. -> end ; teach:4 ; bond:T+5 ; hp-3`}]);

L('shibi','A lesson with Shibi',P,['shibi_aburame'],[
{id:'jar',t:'They Have to Like You',i:'🪲',p:'A cellar with a great many jars',d:'He says that it won’t tickle for long.',b:`
# cellar @T
{^T} opens a jar. “You don’t command them,” he says. “Because: you’re a house to them. Nobody obeys a house. One lives in it, if the roof’s good.”
> Hold out your arm => They walk up it, hold a meeting in the crook of your elbow and vote. -> vote
> Say hello to them => He takes off his glasses, wipes them and puts them on again. For an Aburame that’s an outburst. -> vote ; bond:T+5
# vote
It went in your favour. One was against it. {^T} knows which one. You practise {jutsu} until the lamp’s empty, and in the dark it goes even better.
> Thank them before you thank him => “Correct,” he says. -> end ; teach:4 ; bond:T+5`}]);

L('sakumo','A lesson with Sakumo',P,['sakumo_hatake'],[
{id:'grass',t:'The White Line',i:'🗡️',p:'A meadow, high grass',d:'He asks you to bring no weapon.',b:`
# grass @T
{^T} walks through the high grass. That’s all. Then you see that the grass behind him is cut, one straight white line, and his sword is in its sheath. “That’s what comes before {jutsu},” he says, almost as an apology.
> Ask when he drew it => “When you were thinking about whether I would,” he says. -> try
> Look at the grass => Not one ladybird is hurt. They’re sitting on the stalks, a little shorter than before. -> try ; bond:T+4
# try
He puts his own blade into your hand. It’s lighter than it should be. “It isn’t there to win with,” he says. “It’s there so that everybody goes home. If you ever have to choose, choose that.”
> Cut the grass => Your line’s crooked. He walks along it as if it were a road and says it leads somewhere. Then he shows you the rest. -> end ; teach:4 ; bond:T+6
> Ask what happens if everybody blames you for it => He’s quiet for a while. “Then at least they’re alive to do it,” he says. He puts his hand on your shoulder. -> end ; teach:3 ; bond:T+8`}]);

L('danzo','A lesson with Danzō',P,['danzo_shimura'],[
{id:'under',t:'The Root of It',i:'🕯️',p:'A corridor that isn’t on any map',d:'He knew you’d ask. He knew it last week.',b:`
# corridor @T
{^T} doesn’t offer you a seat. “{jutsu},” he says. “I’ll show you. You will owe me nothing.” He lets that hang in the air until it’s the most frightening thing anybody’s ever said to you.
> “What do you want for it?” => “I said nothing.” He makes a note. -> wind
> Say nothing and learn => “Better than most,” he says. -> wind ; bond:T+2
# wind
He does it without a single unnecessary movement. The candle goes out, and only the candle. In the dark he explains the rest, and he explains it well, and that’s the worst part.
> Leave as soon as you’ve got it => You count the steps on the way out. There are two more than on the way in. -> end ; teach:5 ; trauma+3
> Light the candle again before you go => He looks at the flame, then at you. He puts it down as a weakness. You put it down as well. -> end ; teach:4 ; heal+2`}]);

L('anko','A lesson with Anko',P,['anko_mitarashi'],[
{id:'sticks',t:'Forty-Two Sticks',i:'🍡',p:'The forest with the big fence',d:'She’s using them as darts.',b:`
# fence @T
{^T} has eaten forty-two dango, and the sticks are in the tree, in the shape of a rude word. “You want {jutsu}? Go in there and come out on the other side. I’ll be right behind you. Something else might be, too.”
> Go in => Something else is. -> out / bitten ; test:perception|45
> “After you.” => She grins with all her teeth. “I like you,” she says. That doesn’t make it safer. -> out ; bond:T+4
# out
You come out on the other side with twigs in your hair, and {T} is sitting there with a third portion. “You’re late, but you’re whole. That’s two more than the last lot.” Then she shows you, and she’s good at it, and she doesn’t shout at all.
> Learn it => She notices that you’ve noticed. “Tell anybody that I’m nice and I’ll feed you to the centipede,” she says. -> end ; teach:4 ; bond:T+5
# bitten
It’s a small snake. {^T} sucks out the poison, spits it at a tree, and the tree doesn’t look well. “Lesson one,” she says. She stays next to you until your lips are the right colour again. Then she gets to lesson two.
> Learn it, lying down => It works lying down, too. -> end ; teach:3 ; bond:T+7 ; hp-8`}]);

L('ibiki','A lesson with Ibiki',P,['ibiki_morino'],[
{id:'chair',t:'Two Chairs',i:'🪑',p:'A room with no window',d:'One of the chairs wobbles. That’s on purpose.',b:`
# chair @T
{^T} sits down opposite you and says nothing. After four minutes you’ve told him what you broke when you were six. “Good,” he says. “{jutsu}. It works just like that. I only sit here. The rest is your own work.”
> Stop talking => He nods. That makes you say something else. -> hat
> Ask what he broke when he was six => It’s quiet for a very long time. “A vase,” says {T}. “My brother told on me.” -> hat ; bond:T+5
# hat
He shows you how you let a person walk round in their own head until they’re tired. “I don’t like doing it,” he says. “If you ever start to like it, come here and sit down on that chair.”
> Promise => He pushes the good chair over to you. -> end ; teach:4 ; bond:T+4`}]);

L('yamato','A lesson with Yamato',P,['yamato'],[
{id:'house',t:'It Comes with a Veranda',i:'🏡',p:'A clearing that has a house in it now',d:'He only wanted a place to put his bag.',b:`
# house @T
“I thought we’d be comfortable,” says {T}. There was no house here ten minutes ago. There’s a bird table. “{jutsu}. If you don’t concentrate, I’ll look at you.” He looks at you. It’s lit from below. You don’t know how he does that.
> Concentrate => He looks at you all the same, to be on the safe side. -> work
> Look back in the same way => He falls off the veranda. -> work ; bond:T+5
# work
He’s patient. He shows you the same movement from the left, from the right and with little wooden models. Nobody’s ever prepared a lesson for you before. There’s even a sheet with the times on it.
> Keep to the times => You finish at 17:00. He’s so touched that he makes you a stool. -> end ; teach:4 ; bond:T+5
> Go on until midnight => The sheet’s ruined. He writes “very good” on what’s left of it. -> end ; teach:5 ; bond:T+3`}]);

L('iruka','A lesson with Iruka',P,['iruka_umino'],[
{id:'board',t:'After School',i:'📚',p:'A classroom that smells of chalk',d:'The chairs are too small for both of you.',b:`
# class @T
“You look like somebody from the fourth row,” says {T}. He says it to everybody who looks nervous. He draws {jutsu} on the board, with arrows, and a small smiling man who shows where the feet go.
> Ask a question => “That’s a GOOD question,” he says, and he means it, and you’re seven years old for a second. -> try ; bond:T+3
> Draw a hat on the small man => A piece of chalk hits you between the eyes. He hasn’t even turned round. -> try ; bond:T+4
# try
You practise between the desks. Something goes off, the sponge is on the ceiling, and from the corridor somebody asks whether everything’s all right. “Yes!” you both shout.
> Clean up together => He puts a gold star on your sleeve. You forget to take it off, and three people ask about it. You say it’s nothing. You’re so proud. -> end ; teach:4 ; bond:T+5 ; happy+3`}]);

L('naruto','A lesson with Naruto',P,['naruto_uzumaki'],[
{id:'explain',t:'Like, WHOOSH',i:'🍥',p:'Training ground three',d:'He can do it. He can’t explain it.',b:`
# field @T
“Okay! {jutsu}!” says {T}. “So first it’s like NNNGH, and then you kind of go WHOOSH, and then it’s there, believe it!” Forty of him nod.
> “Which part is the NNNGH?” => They argue about it. Two of them start a fight. -> ramen
> Try NNNGH => It’s remarkably close to what the books say. -> ramen ; bond:T+3
# ramen
By the evening nobody has managed to explain it, and you can do it. He failed at things like this for years, he says over the third bowl, and everybody watched. “So nobody’s allowed to laugh at you. I’ll see to that.”
> Pay for the ramen => He looks at you as if you’d saved the world. -> end ; teach:4 ; bond:T+7 ; ryo-200
> Challenge him to a fourth bowl => It’s the only fight of the day you never had a chance in. -> end ; teach:3 ; bond:T+6 ; ryo-300`}]);

L('sasuke','A lesson with Sasuke',P,['sasuke_uchiha'],[
{id:'tomato',t:'He Didn’t Say No',i:'🍅',p:'A rock, high up',d:'He said “Hn.” You took it as a yes.',b:`
# rock @T
{^T} does {jutsu} and splits the rock. Then he sits down and eats a tomato. The lesson seems to be over.
> Do it next to him, wrong => “Hn,” he says. That one meant: elbow. -> hn
> Ask whether that was all => “If you have to ask,” he says. He looks at your elbow, though. -> hn
# hn
You learn eleven kinds of “hn” that afternoon. The ninth means that it was good. After the ninth he gets up and shows you the part he had left out, because now you’d survive it.
> Say thank you => He throws you a tomato without looking. It’s an excellent tomato. -> end ; teach:5 ; bond:T+4
> Say “Hn” => He stops. There’s nearly something in his face. “Don’t do that,” he says. -> end ; teach:4 ; bond:T+6`}]);

L('orochimaru','A lesson with Orochimaru',P,['orochimaru'],[
{id:'jars',t:'Don’t Touch the Left Shelf',i:'🐍',p:'Under a house that looks quite normal',d:'He’s so pleased that somebody asked.',b:`
# lab @T
“{jutsu},” says {T} and tastes the word. “Everybody else asks me what I’ve done. You’re asking me how. How refreshing.” On the left shelf something turns round in its jar to look at you.
> Look only at his hands => They’re quick and clean, and he explains beautifully. You understand all of it. That’s the frightening part. -> price
> Ask what’s in the jar => “A question I hadn’t finished,” he says fondly. -> price ; bond:T+2
# price
“And now you,” he says. He watches you as somebody else might watch a cake rising.
> Do it, and count the exits => Two. One of them’s him. You’ve got what you came for, and he hums as he shows you out. -> end ; teach:5 ; trauma+4
> Do it, and tell him he’s wrong about one detail => It’s dead quiet. Even the jar. Then he writes it down, delighted. You wish he hadn’t asked how you spell your name. -> end ; teach:4 ; bond:T+6 ; trauma+3`}]);

L('konan','A lesson with Konan',P,['konan'],[
{id:'fold',t:'A Thousand and One',i:'🦢',p:'A window seat. Rain, naturally.',d:'She folds while she talks.',b:`
# window @T
{^T} puts a square of paper in front of you. “Fold a crane,” she says. It’s the first thing she’s said in half an hour.
> Fold a crane => It looks like a run-over duck. She puts it carefully next to hers. -> paper ; bond:T+3
> Fold a frog => She stops. “Somebody taught us those, once,” she says. She keeps the frog. -> paper ; bond:T+6
# paper
[art.water:“Water’s the same,” she says. “It wants to be flat. You only show it where the edge is.”|“It isn’t weak,” she says. “It’s a tree that’s learned to bend.”] Then the whole room rises, sheet by sheet, and turns round you without a sound.
> Do the same with {jutsu} => It comes, and sits down on your finger like something tame. Outside it’s still raining, and for a moment neither of you minds. -> end ; teach:4 ; bond:T+5`}]);

L('gaara','A lesson with Gaara',P,['gaara_kazekage'],[
{id:'cactus',t:'He Has Prepared Some Notes',i:'🌵',p:'A roof high above Suna',d:'He asked his sister how one is a good teacher.',b:`
# roof @T
{^T} has a small sheet of paper. “Good morning,” he reads. “I am glad that you are here.” He looks up to see whether it worked.
> “I’m glad, too.” => He crosses out one line on the sheet. He looks relieved. -> sand ; bond:T+4
> Ask whether that’s a cactus => It is. It has a name. He tells you about it for twenty minutes, without the sheet. -> sand ; bond:T+6
# sand
Then he shows you {jutsu}, and the whole square goes quiet. “I used to do this out of hatred,” he says. “It’s the same movement. That surprised me.”
> Try it for somebody, not against somebody => It’s heavier and holds longer. He nods, turns the sheet over and reads: “Well done.” He’d written it down beforehand. -> end ; teach:4 ; bond:T+5`}]);

L('temari','A lesson with Temari',P,['temari_kazekage'],[
{id:'fan',t:'Three Moons',i:'🪭',p:'A dune with nothing on it. Now.',d:'She says you should hold on to something.',b:`
# dune @T
“Stand there,” says {T}. She opens the fan by one moon. Your hat’s gone. “That’s hello.” Two moons: your bag’s gone. “That’s {jutsu}, done wrong. By you, if you’re lazy.”
> “And three?” => “I thought you’d never ask,” she says. -> three ; bond:T+3
> Dig your feet in => You stay where you are. The dune doesn’t. -> three
# three
When you can see again, you’re standing in a circle of clean rock, and it’s very quiet. “The wind doesn’t hit,” she says. “It cuts. Most men think it hits.”
> Cut the next dune => A clean line, corner to corner. She looks at it with her head on one side. “Not completely hopeless,” she says, and she brings your hat back herself. -> end ; teach:4 ; bond:T+5`}]);

L('puppeteers','A lesson with the puppet masters',P,['chiyo','ebizo','kankuro_kazekage','shamon_kazekage'],[
{id:'thumb',t:'It Waves Back',i:'🎭',p:'A workshop full of arms',d:'Mind the left arm. It’s loaded.',b:`
# shop @T
{^T} hands you two threads of chakra and a puppet with one eye. It falls on its face. “{jutsu},” says {T}. “It isn’t you who moves it. It’s the one who believes it’s alive.”
> Make it bow => It bows to {T.him}, and to you, and then to the coat stand. -> dance ; bond:T+3
> Make it hit you => It’s a direct hit. {^T} is satisfied. “At least it’s awake.” -> dance ; hp-3
# dance
[art.puppet:By evening it walks. By night it dances, and there’s a second one, and they don’t tread on each other’s toes.|By evening your threads don’t shake any more. {^T} shows you {jutsu} with the same ten fingers, and suddenly it’s only another kind of thread.]
> Hang it up carefully => {^T} watches how you hold its head. “You may come again,” {T.he} says. -> end ; teach:4 ; bond:T+5`}]);

L('mist','A lesson with the swordsmen of the mist',P,['zabuza_momochi','kisame_hoshigaki','juzo_biwa','jinin_akebino','mangetsu_hozuki'],[
{id:'fog',t:'Eight Places to Stick It',i:'🌫️',p:'A lake in the fog',d:'You can’t see your own feet.',b:`
# fog @T
“Throat, spine, lungs, liver,” says a voice you know, from the left. “Jugular, collarbone,” from the right. “Kidney, heart.” That was right behind you. “Which one shall I take?”
> Shut your eyes => It’s better at once. The water tells you where {T.he} is standing. -> there / wet ; test:perception|45
> “The kidney. I’ve got two.” => A snort. The fog gets a little thinner. -> there ; bond:T+4
# there
You catch {T.his} wrist. It’s like catching a bridge. “Hm,” says {T}, and the fog opens, and there’s {jutsu}, from so close that you’ll dream of it.
> Do it back => Now neither of you moves back. {^T} grins. You’d rather {T.he} didn’t. -> end ; teach:5 ; bond:T+4
# wet
You wake up in the reeds with a frog on your chest. “Dead eight times,” says {T}. “Now I’ll show you {jutsu}, so it’ll be seven tomorrow.”
> Get up => You learn it with chattering teeth. The frog stays until the end. -> end ; teach:3 ; bond:T+3 ; hp-6`}]);

L('mei','A lesson with Mei',P,['mei_terumi'],[
{id:'floor',t:'Mind the Floor',i:'🌋',p:'A terrace with a view of the harbour',d:'There was a table here.',b:`
# terrace @T
“Did you say I look tired?” asks {T}, smiling. You said the table looked tired. There’s no table any more. There’s a warm puddle.
> “I said inspired.” => She laughs so that the tea cups ring. “Now then. {jutsu}.” -> teach ; bond:T+4
> Step back => “Very sensible,” she says. “That’s the first half of {jutsu}.” -> teach
# teach
She shows you with a hand on your wrist, very exact, not a drop wasted. “They were cruel here for so long,” she says to the harbour. “I want people to be able to do this and still be polite.”
> Do it politely => The railing survives. She claps twice, and an old man with a ledger writes down that something here went well. -> end ; teach:4 ; bond:T+5`}]);

L('cloud','A lesson in the clouds',P,['a_yotsuki','third_raikage','dodai','c_kumo','samui','toroi','mabui','omoi'],[
{id:'door',t:'Kumo Has Doors, Too',i:'⚡',p:'A mountain top, well above the birds',d:'The wall has a hole in it. The hole has shoulders.',b:`
# peak @T
[T.fierce/T.proud:“WHO NEEDS DOORS?” roars {T}, and comes through the wall. A clerk behind {T.him} writes down the price of the wall.|{^T} comes in through the hole in the wall. “It’s quicker,” {T.he} says. “We’ve stopped mending it. The Raikage made it.”] Your hair’s standing on end, and nothing’s even begun.
> Stand up straight => “{jutsu},” says {T}. “Don’t blink.” You blink. It’s over. -> spark
> Shake hands => It snaps. You both pretend it didn’t. -> spark ; bond:T+3 ; hp-1
# spark
[art.lightning:“It wants to go down,” says {T}. “All of it, at once. You’re just the shortest way. So be a good one.”|“Up here the air’s thin,” says {T}. “Whoever wastes a movement up here is out of breath. So waste none.”] You try it until the goats have moved to the next mountain.
> One more time => For a tenth of a second you’re the brightest thing in Kumo. {^T} nods. Somebody writes down the price of the rock. -> end ; teach:4 ; bond:T+5 ; hp-3`}]);

L('bee','A lesson with Killer B',P,['killer_b'],[
{id:'rhyme',t:'It Has to Rhyme',i:'🎤',p:'A stage. There’s an audience of one turtle.',d:'He’s written a verse about your haircut.',b:`
# stage @T
“Yo! Want to learn it, then listen up, fool! I teach it in verses, I went to cool school!” says {T}. He holds his fist out. He waits.
> Rhyme back => You rhyme “kunai” with “bye-bye”. The turtle covers its face. He’s in love with it. -> beat ; bond:T+6
> Bump his fist => For a second you feel what he feels: there’s music in there, really, all the time. -> beat ; bond:T+4
# beat
Then he does {jutsu}, and stops rhyming. It’s eight movements in the time of one, and all of them on the beat. That’s when you get it. He never was joking. He was counting.
> Count along => One, and two, and it’s there. He writes it down in his little book, on the page after your haircut. -> end ; teach:5 ; bond:T+4`}]);

L('darui','A lesson with Darui',P,['darui'],[
{id:'sorry',t:'Sorry About the Hill',i:'🌩️',p:'Behind the Raikage’s office',d:'He’d been asked to be loud about it.',b:`
# hill @T
“This is a bit dull, sorry,” says {T}. Then he does {jutsu}, and there used to be a hill. “Sorry,” he says to the hill.
> “Dull?” => “The boss does it with more shouting,” he admits. -> slow ; bond:T+3
> Ask him to go slowly => “Everything I do is slow,” he says. “It only arrives fast.” -> slow
# slow
He’s the most relaxed teacher you’ve ever had. When you do it wrong he says that he did it that way, too, for years, and it was fine, mostly.
> Do it right => “Oh,” he says. “That’s better than mine. Would you mind not telling the boss?” He’s completely serious. -> end ; teach:4 ; bond:T+6`}]);

L('onoki','A lesson with the old men of Iwa',P,['onoki_tsuchikage','mu_tsuchikage'],[
{id:'back',t:'The Stone Has Time',i:'🪨',p:'A ledge that isn’t meant for people',d:'There’s nothing under it. He’s floating.',b:`
# ledge @T
“At your age I’d already done this ten thousand times,” says {T} and hangs in the air next to the ledge as if on a hook. “{jutsu}. Begin. No, not like that. Begin again.”
> Begin again => You begin again thirty times. He never tells you why. At the thirty-first he says nothing at all. -> nothing
> Ask how his back is => A long look. “Nobody asks that,” he growls. Then: “Terrible.” -> nothing ; bond:T+5
# nothing
“A stone doesn’t want to be anywhere else,” he says. “That’s its whole secret. You always want to be somewhere else, all you young people.”
> Want to be here => The ledge hums. For one breath you weigh nothing, or everything, and it’s the same thing. “Hmph,” says {T}. In Iwa they carve that on monuments. -> end ; teach:4 ; bond:T+4`}]);

L('iwa','A lesson in the quarry',P,['kitsuchi','kurotsuchi','akatsuchi','han_iwa','roshi','gari'],[
{id:'lunch',t:'Lunch Is Behind That Boulder',i:'⛏️',p:'The big quarry of Iwa',d:'It’s really behind the boulder.',b:`
# quarry @T
{^T} sits down, unpacks two lunches and puts yours behind a boulder as big as a house. “{jutsu},” says {T}. “It’s dumplings today. They’re best warm.”
> Lift it => The boulder is a boulder. -> eat ; hp-3
> Ask the boulder => {^T} stops chewing. “That’s how my grandmother did it,” {T.he} says. -> eat ; bond:T+4
# eat
[art.earth:You don’t push against it. You find the place where it’s tired and lean there.|You take a run-up, and at the last moment you think of nothing but dumplings.] Something in the ground says yes. A crack runs through the whole quarry, up the crane and stops politely in front of the foreman’s hut.
> Eat => They’re still warm. {^T} gives you two of {T.hers} as well. -> end ; teach:4 ; bond:T+5`}]);

L('pakura','A lesson with Pakura',P,['pakura'],[
{id:'orbs',t:'Dry Season',i:'🔥',p:'A salt pan outside Suna',d:'Bring water, she said. Then bring more.',b:`
# salt @T
Two small suns go round {T}, slowly, like dogs that don’t know you yet. “They smell water,” she says. “You’re mostly water. Stand still.”
> Stand still => One comes and sniffs at you. Your sleeve’s suddenly bone-dry and the wrong size. -> learn ; bond:T+4
> Drink => You drink the whole bottle. She grins. “Now you smell delicious,” she says. -> learn ; hp-2
# learn
“They call me a hero in Suna,” she says while she shows you {jutsu}. “It’s a word people like to use before they ask you for something.” She doesn’t say what they’re going to ask.
> Learn it with dry lips => When it works, the salt under your feet sings. She shares the last bottle with you, exactly half and half. -> end ; teach:4 ; bond:T+6`}]);

L('hanzo','A lesson with Hanzō',P,['hanzo_ame'],[
{id:'breath',t:'Hold Your Breath',i:'🦎',p:'A flooded hall in Ame',d:'His salamander’s asleep. He says.',b:`
# hall @T
“You came here through my rain,” says {T} through the mask. “I’ve had two hours to think about you.” Under the water something very big turns over. “{jutsu}. If you take as long as three breaths, Ibuse wakes up.”
> Take two => One to look, one to do it. The water stands still. -> name
> Take none => You do it with your lungs empty and spots in front of your eyes. He leans forward. -> name ; bond:T+4 ; hp-4
# name
“People come to me for a title,” he says. “They think it’s worth something, because they lived long enough to hear it. You don’t get a title.”
> Bow and go => At the door you hear him say your name once, quietly, to remember it. -> end ; teach:5 ; bond:T+4`}]);

L('hyuga_kids','A lesson at the Hyūga’s',P,['neji_hyuga','hinata_hyuga'],[
{id:'leaf',t:'Ninety-Nine Leaves',i:'🍂',p:'Under the big maple',d:'It’s autumn. That’s the exercise.',b:`
# maple @T
{^T} stands under the maple in October, and not one leaf lands on {T.him}. Ninety-nine lie in a circle round {T.his} feet. “{jutsu},” says {T}, [T.f:very quietly.|as if that explained it.]
> Step into the circle => It’s warm in there, and quite still, like the inside of a bell. -> in
> Count the leaves => “A hundred,” you say. {^T} looks. One’s on {T.his} shoulder. {^T.he} has to laugh. -> in ; bond:T+5
# in
You stand back to back until dark. Leaves on your head, leaves in your collar, one in your ear. Then one that swerves.
> Say nothing and enjoy it => {^T} has seen it. {^T.he} sees everything. {^T.he} smiles all the same, as if it was news. -> end ; teach:4 ; bond:T+5`}]);

L('clan_friends','A lesson with somebody from the old clans',P,['shikamaru_nara','choji_akimichi','ino_yamanaka','shino_aburame','kiba_inuzuka','hana_inuzuka'],[
{id:'secret',t:'My Family Will Kill Me',i:'🤫',p:'A roof, after dark',d:'You weren’t here. Nobody was here.',b:`
# roof @T
“If anybody asks, we were stargazing,” says {T}. It’s cloudy. “{jutsu}. We’re not actually supposed to show anybody.” {^T.he} looks over {T.his} shoulder. Then {T.he} shows you, [T.fierce/T.sunny:far too loudly|with one eye on the stairs].
> Copy it => Upside down at first. Then sideways. Then something happens to a chimney pot. -> feet
> Keep watch on the stairs, and watch {T.him} in the window pane => {^T} thinks that’s so clever that {T.he} forgets to whisper. -> feet ; bond:T+4
# feet
Steps on the stairs. You both lie down flat and stare into the clouds.
> “That’s the Great Bear.” => “Hm,” says somebody’s uncle. “Lovely.” The steps go away. Slowly. He was smiling, you could hear it. -> end ; teach:3 ; bond:T+6`}]);

/* ==== anybody else: by their voice, and by the kind of jutsu ==== */
L('by_voice','A lesson',P,null,[
{id:'gentle',t:'As Slowly as You Need',i:'🤲',when:'T.gentle',p:'A quiet yard',d:'Nobody’s in a hurry here.',b:`
# yard @T
{^T} shows you {jutsu} so slowly that a butterfly sits down on {T.his} thumb halfway through. {^T.he} waits until it’s gone. Then {T.he} goes on, exactly where {T.he} stopped.
> Ask {T.him} to do it again => “As often as you like,” {T.he} says. It’s fourteen times. The fourteenth is as patient as the first. -> end ; teach:4 ; bond:T+5
> Try it at once => It’s crooked. “Everything’s crooked at the beginning,” says {T}, and straightens your little finger. That was all it needed. -> end ; teach:3 ; bond:T+4`},
{id:'fierce',t:'No Breaks',i:'🔥',when:'T.fierce',p:'A yard with holes in the wall',d:'The holes are from the last pupil.',b:`
# yard @T
“Hit me,” says {T}. You wanted to learn {jutsu}. “I KNOW what you want to learn. HIT ME.”
> Hit {T.him} => You’re lying on your back. That was {jutsu}. “Now you know how it feels,” says {T}. “That’s the half nobody ever explains.” -> up ; hp-5
> “With what?” => {^T.he} stares at you. Then {T.he} roars with laughter and has to sit down. -> up ; bond:T+4
# up
You get up eleven times. The twelfth time it’s {T} who’s lying there and looking at the sky.
> Give {T.him} a hand => {^T.he} takes it, and pulls, and you’re both on the ground. “Lesson thirteen,” says {T}. -> end ; teach:4 ; bond:T+5`},
{id:'sunny',t:'And Then It Goes BANG',i:'☀️',when:'T.sunny',p:'A field, plenty of room',d:'“Nothing can happen!” Those were the words.',b:`
# field @T
{^T} is looking forward to this more than you are. “{jutsu}! It’s the BEST one! I couldn’t sleep!” {^T.he} has brought a picnic, for afterwards, in case there is one.
> Join in the good mood => You both count down from ten. At three the picnic’s already flying. -> crumbs ; bond:T+3
> Move the picnic basket => “Good thinking!” says {T}. It was very good thinking. -> crumbs
# crumbs
There’s a round patch without grass, and in the middle of it you, without eyebrows, and it WORKED.
> Again => You go on until you’re out of field. {^T~laugh} -> end ; teach:4 ; bond:T+5 ; happy+3`},
{id:'dry',t:'The Short Version',i:'🥱',when:'T.dry',p:'A wall you can lean on',d:'There’s a long version, too. Nobody has ever heard it.',b:`
# wall @T
“{jutsu},” says {T} and doesn’t get up. “Three hand signs, one thought, and don’t stand downwind. Any questions? No? That makes a change.”
> “What’s the thought?” => {^T} looks at you with something like respect. “Most of them only ask that in hospital,” {T.he} says. -> thought ; bond:T+4
> Stand downwind => “There’s always one,” says {T}. -> thought ; hp-4
# thought
It’s a very simple thought. It takes you the whole afternoon to have it, and nothing else besides.
> Think it => It works. {^T} opens one eye. “Oh dear,” {T.he} says. “Now you’ll want to know the next one.” -> end ; teach:4 ; bond:T+5`},
{id:'shy',t:'Please Don’t Look at Me',i:'🍃',when:'T.shy',p:'Behind the shed',d:'It would be easier through a door.',b:`
# shed @T
“I can do it,” whispers {T}. “I just can’t do it when somebody’s looking.” So you stand back to back, and {T} describes {jutsu}, one movement after the other, to the shed.
> Do what the voice says => You’ve never listened to anybody so closely. -> turn ; bond:T+3
> Look round anyway => Nothing there. {^T} is on the roof. “I said please,” says a very small voice. -> turn
# turn
It works, and the shed door falls off. {^T} turns round out of sheer delight and forgets to be embarrassed.
> “That was all you.” => {^T.he} goes red up to the ears and shows you the whole thing again, facing you this time. It’s magnificent. -> end ; teach:4 ; bond:T+7`},
{id:'proud',t:'Watch and Be Amazed',i:'👑',when:'T.proud',p:'A place with a good view',d:'There’s a right spot to stand. It’s marked.',b:`
# spot @T
“There are perhaps four people alive who do {jutsu} properly,” says {T}. “I’ve met the other three. I’m being polite about them.”
> Be amazed => It IS amazing, that’s the annoying part. {^T} does it again from the left, that’s {T.his} better side. -> your ; bond:T+3
> “Can you do it with one hand?” => {^T.he} can’t. {^T.he} spends an hour finding out, and you learn more in that hour than from the whole performance. -> your ; bond:T+2
# your
Then it’s your turn. You do it. It’s very quiet.
> Wait => “Five,” says {T} in the end. “There are five.” -> end ; teach:4 ; bond:T+5`}]);
L('by_art','A lesson',P,null,[
{id:'fire',t:'The Bucket Is for You',i:'🔥',when:'art.fire',p:'A dry river bed',d:'There’s one bucket of water and two of you.',b:`
# bed @T
{^T} puts the bucket down next to you. “{jutsu},” says {T.he}. “It starts in the belly. If it starts in the mouth, you’ll need the bucket.”
> Start in the belly => Warm. Hot. Then it’s out, and the pebbles are glowing like coals in a stove. -> end ; teach:4 ; bond:T+4
> Start in the mouth => You need the bucket. {^T} has very good aim. Then you start in the belly. -> end ; teach:3 ; bond:T+5 ; hp-4`},
{id:'water',t:'Persuading a Puddle',i:'💧',when:'art.water',p:'A yard after the rain',d:'You begin small.',b:`
# puddle @T
“Any fool can do it at the sea,” says {T}. “Persuade that puddle there.” It’s a small puddle. There’s a sparrow in it, washing.
> Wait for the sparrow => It takes its time. When it’s gone the puddle’s quite ready to talk. -> up ; bond:T+3
> Ask the puddle => It shivers. It lifts one edge, like somebody who isn’t sure they were meant. -> up
# up
By evening it stands as high as a house, with last autumn’s leaves in it, and looks as if it had never been anything else.
> Let it down gently => {^jutsu}, down to the last drop back in its place. {^T} is standing there with dry shoes and is deeply impressed by that. -> end ; teach:4 ; bond:T+4`},
{id:'earth',t:'Barefoot',i:'🪨',when:'art.earth',p:'A field just after the harvest',d:'Shoes off. Socks, too.',b:`
# field @T
{^T} is standing in the field with trouser legs rolled up. “It’s older than all of us,” {T.he} says, “and it has been walked on the whole time. So first of all you say sorry.”
> Say sorry => You feel silly for exactly as long as it takes the ground to answer. -> up ; bond:T+3
> Stamp => The ground stamps back. You sit down. -> up ; hp-2
# up
{^jutsu} comes up from your heels, slowly, and then not slowly at all. A mole looks out of the new hill and goes straight back in.
> Put the field back in order => It takes two hours longer than the jutsu. The farmer brings plums. -> end ; teach:4 ; bond:T+5`},
{id:'wind',t:'Hanging Out the Washing',i:'🍃',when:'art.wind',p:'A roof with six washing lines',d:'It’s somebody’s best shirt.',b:`
# line @T
“Dry them,” says {T} and points to forty shirts. “Without tearing one. When you can do that you can do {jutsu}. The other way round it costs me forty shirts.”
> Very, very gently => The first shirt lifts one arm as if it was greeting you. -> cut
> With a run-up => Thirty-nine shirts. -> cut ; ryo-150
# cut
“That’s how it is when you’re nice,” says {T}. “Now, the same breath, but narrow. Narrow as a letter.” The clothes line falls down in two halves.
> Catch the shirts => All of them. You look like a snowman. {^T} has to hold on to the chimney. -> end ; teach:4 ; bond:T+5`},
{id:'lightning',t:'Don’t Touch the Doorknob',i:'⚡',when:'art.lightning',p:'A shed with a metal roof',d:'You touched the doorknob.',b:`
# shed @T
“That’s number one,” says {T}. “Everybody touches the doorknob.” Your fingers tingle down to your elbow. “{jutsu} is the same thing, only you’re the doorknob.”
> Be the doorknob => A crack, a smell of snow, and all the nails in the shed point at you. -> end ; teach:4 ; bond:T+4 ; hp-3
> Ask what number two is => {^T} smiles and points at the metal roof. It’s beginning to rain. You learn it very, very quickly. -> end ; teach:5 ; bond:T+5 ; hp-5`},
{id:'gen',t:'Which One Is the Real Door?',i:'🌀',when:'art.gen',p:'A corridor with nine doors',d:'There were eight when you came in.',b:`
# doors @T
“One of them’s real,” says {T}. “Behind it there’s lunch. That’s how I learned {jutsu}: hungry.”
> Smell at the keyholes => The fourth. Soup. -> soup ; bond:T+4
> Try them all => Broom, broom, wall, the sea at night, broom. You stay a moment longer at the sea. -> soup
# soup
“You believed in the brooms,” says {T} between two spoonfuls. “Nobody ever doubts a broom. Build yours out of brooms.”
> Build one => {^T} gets up, goes to the door, opens it and stands in front of a brick wall with a dish in {T.his} hand. {^T.he} is quite moved. -> end ; teach:4 ; bond:T+4`},
{id:'sword',t:'Only the Apple',i:'🗡️',when:'art.sword',p:'An orchard',d:'The apple is on somebody’s head.',b:`
# orchard @T
{^T} puts an apple on {T.his} own head and closes {T.his} eyes. “{jutsu},” says {T}. “Only the apple, please.”
> Breathe out and cut => Two halves. One falls to the left, one to the right. {^T} opens one eye and checks {T.his} parting. -> end ; teach:4 ; bond:T+6
> Refuse => “Good,” says {T} and takes a bite. “If you’d said yes without thinking, I’d have gone home.” Then you practise with a cabbage, until it’s coleslaw. -> end ; teach:4 ; bond:T+5`},
{id:'heal',t:'First, Wash Your Hands',i:'💚',when:'art.heal',p:'A back room with clean towels',d:'There’s a queue outside already.',b:`
# room @T
{^T} has let it be known that treatment’s free today. The queue goes round the corner. “You learn {jutsu} on people,” {T.he} says. “With people comes the talking. So, once more: hands.”
> Wash your hands and call the first one => A baker with a burn. Then a child with a bean in its nose. Then a grandfather who only wants to be asked how he is. -> last ; heal+3
# last
At number thirty you’re not thinking about your hands any more. The light comes when you need it, and goes when you don’t.
> Ask {T} how {T.he} is => {^T.he} is so surprised that {T.he} has to sit down. Nobody ever asks the doctor. -> end ; teach:4 ; bond:T+7`},
{id:'seal',t:'Ink on Everything',i:'🖌️',when:'art.seal',p:'A table with a very large sheet',d:'You’ve got ink on your ear.',b:`
# sheet @T
“One smudge, and it seals the wrong thing,” says {T}. {^T.he} has a very nice vase standing there with a cousin’s lunch in it. For three years now.
> Draw slowly => The line goes where you look, not where your hand goes. So you’ve got to look well. -> done
> Ask about the cousin => “He doesn’t talk about it,” says {T}. “He just eats out a lot.” -> done ; bond:T+4
# done
The last stroke closes the circle. The room breathes in, once, and all the ink runs to the middle and is gone.
> Check whether everything’s still there => Everything but the inkpot. “Beautiful,” says {T}, “that’s it,” and orders a new inkpot. {^T.he} orders them by the dozen. -> end ; teach:4 ; bond:T+4`},
{id:'clone',t:'Which of You Pays?',i:'👥',when:'art.clone',p:'A noodle stand',d:'There are nine of you at the counter.',b:`
# stand @T
“The hard part of {jutsu} isn’t making them,” says {T}. “It’s getting them to agree.” Two of you want soup. Three want the other stand. One is being nice to the cook.
> Vote => It’s four to four. The ninth is in the toilet. -> poof
> Be strict => They all look at you in exactly the way you look at other people. That’s instructive. -> poof ; bond:T+2
# poof
They go one after the other, and it all comes back: eight kinds of tired, eight afternoons, and one joke the cook made that only one of you heard.
> Laugh at it => {^T} hasn’t heard it. You tell {T.him}. It’s the first thing you’ve ever learned from yourself. -> end ; teach:4 ; bond:T+4 ; ryo-90`},
{id:'tai',t:'Carry the Bell',i:'🥋',when:'art.tai',p:'Nine hundred steps, uphill',d:'It’s a temple bell. It’s got to go back up.',b:`
# steps @T
“They took it down for cleaning,” says {T}. “I offered our help.” The bell weighs as much as a cow. “{jutsu}, I’ll explain on the way. You’ll be listening with your knees.”
> Carry => At step four hundred your knees begin to understand. At seven hundred they explain it to your back. -> top ; hp-4
> Roll it => It rolls down. All the way from the top, with a sound that people will still be talking about. -> top ; bond:T+4 ; hp-6
# top
Up there {T} shows you the movement once, and it’s the one you’ve been making for nine hundred steps.
> Ring the bell with it => One hit, no hammer. It’s heard as far as the market. The monks take their fingers out of their ears and bow. -> end ; teach:4 ; bond:T+5`},
{id:'any',t:'What It Cost Me',i:'🩹',p:'Two upturned boxes',d:'It begins with a rolled-up sleeve.',b:`
# box @T
{^T} shows you a scar as long as a hand. “That’s from the day I learned {jutsu},” {T.he} says. “And this small one here is from the day I showed off with it. You can skip that one.”
> Ask about the small one => There was a bridge, and a festival, and a mayor in the wrong place. You have to promise not to laugh. You break it. -> show ; bond:T+5
> Look closely at the long one => {^T.he} lets you. “Left foot,” {T.he} says. “I had my weight on the left foot. You won’t.” -> show ; bond:T+2
# show
You don’t. It takes until the lamps are lit, and your weight is on the right foot every single time.
> Thank {T.him} => {^T} rolls the sleeve down again, over both of them. “{T~thanks}” -> end ; teach:4 ; bond:T+4`}]);

/* ==== two years for one jutsu ==== */
L('half','Half a lesson',['half'],null,[
{id:'first',t:'Only the First Half',i:'⏳',p:'Where you always meet',d:'It’s too much for one year.',b:`
# first @T
{^T} shows you {jutsu}, and stops in the middle of it. It hangs there like a sentence without an end. “That’s the first half,” {T.he} says. “Let it get into your bones. We’ll do the second half next year.”
> “What if I need it before then?” => “Then run,” says {T}. {^T.he} isn’t joking. -> end ; bond:T+2
> Practise the first half until you drop => {^T} goes home. When {T.he} comes back in the morning you’re still at it. There’s breakfast in {T.his} bag, for two. -> end ; bond:T+4 ; hp-3`},
{id:'letters',t:'A Sheet of Homework',i:'📝',p:'A bench',d:'You didn’t think there’d be homework.',b:`
# bench @T
“Every morning before you eat,” says {T} and hands you a sheet with seven exercises for {jutsu}. Number six is “stand on one leg and forgive somebody”.
> “Whom?” => “It doesn’t matter,” says {T}. “You’ll notice if it was the wrong one. You’ll fall over.” The rest comes next year. -> end ; bond:T+3 ; heal+2
> Start straight away => You fall over. {^T} makes a small tick on the sheet. Part two is next year. -> end ; bond:T+2`},
{id:'near',t:'Nearly',i:'🌗',p:'A hill with nothing on it that can break',d:'It was there. For half a second.',b:`
# hill @T
For half a second you have it. {^jutsu}, whole and bright and right there. Then it’s gone, and you with it, ten metres down the hill.
> “Did you see that?” => “I saw it,” says {T}. {^T.he} has gone a bit pale. “Same time next year. And until then you don’t do that alone. Your word on it.” -> end ; bond:T+4 ; hp-5
> Climb back up => {^T} is already holding you by the collar. “Next year,” {T.he} says. “It isn’t running away. It’s seen you now.” -> end ; bond:T+3 ; hp-3`}]);

/* ==== your family ==== */
L('family','In the family',['family'],null,[
{id:'box',t:'The Box on Top of the Wardrobe',i:'📦',p:'At home',d:'You were never allowed to ask about it.',b:`
# box @T
{^T} gets the box down from the wardrobe. It’s full of old kunai, dried flowers and one letter that goes back in very quickly. At the bottom there’s a cloth with hand signs embroidered on it. “{jutsu},” says {T.he}. “They did it that way before there was paper in the house.”
> Ask who embroidered it => “Somebody who couldn’t write,” {T.he} says. “But look how careful.” You learn it from the stitches, one after the other. -> end ; teach:4 ; bond:T+5
> Ask about the letter => {^T.he} goes red. You’ve never seen that before. {^T.he} teaches you the jutsu, chiefly to change the subject. -> end ; teach:3 ; bond:T+7`},
{id:'kitchen',t:'Not in the House!',i:'🏠',p:'The kitchen, then the yard',d:'It began in the kitchen.',b:`
# kitchen @T
“I’ll only show you the hand signs,” says {T}. There’s a bang. For a while you both look at the hole where the window was. “That,” {T.he} says, “was the wind.”
> “Which wind?” => “THAT wind.” You practise the sentence together until it sounds natural. Then {jutsu}, outside. -> yard ; bond:T+5
> Get the broom => You sweep, {T.he} explains. It turns out that you can learn {jutsu} very well while sweeping. -> yard ; bond:T+3
# yard
In the yard it goes better. The neighbour’s hens watch over the fence and take notes.
> Show it once, all the way through => {^T} says nothing. {^T.he} puts a hand on the back of your neck and leaves it there for a moment. -> end ; teach:4 ; bond:T+5 ; ryo-120`},
{id:'parent_night',t:'You Should Be Asleep',i:'🌙',when:'T.parent',p:'The veranda, late',d:'The place next to {T.him} is free.',b:`
# veranda @T
“You practise every night when you think I’m asleep,” says {T}. “You breathe in at the wrong moment. I’ve been lying there for three weeks and wanting to call out.”
> “Why didn’t you?” => “Because you’d have stopped.” {^T.he} gets up. “Come on. {jutsu}. Breathe in NOW.” -> end ; teach:5 ; bond:T+7
> “You were listening?” => “I hear it when you turn over,” {T.he} says. “I’ve heard it since you were a day old.” Then you do {jutsu} once together, very quietly, so as not to wake anybody. -> end ; teach:4 ; bond:T+6`},
{id:'sib',t:'Bet You Can’t',i:'🤼',when:'T.sib',p:'Behind the house',d:'It starts the way it always starts.',b:`
# yard @T
“Bet you can’t,” says {T}. {^T.he} has just done {jutsu}, and not even that well.
> “Bet I can.” => An hour later you both have a split lip, and you can. -> even ; hp-3
> “Bet you can’t do it twice.” => {^T.he} can’t. Now it’s two people learning it. -> even ; bond:T+3
# even
You sit on the wall and share the last peach. “I practised it so that I’d be able to show you something,” says {T} to the peach. “Tell anybody and you’re dead.”
> Give {T.him} the bigger half => {^T.he} looks at it as if it was a trap. It isn’t. That’s what’s so eerie. -> end ; teach:4 ; bond:T+7`},
{id:'love',t:'Your Elbow Again',i:'💞',when:'T.spouse',a:[18,99],p:'Your own yard',d:'It’s about your elbow. It’s always about your elbow.',b:`
# yard @T
“I’ve lived with this elbow for some time now,” says {T} and pushes it into place. “It always wants to go out there. {jutsu} needs it in here.”
> Do it wrong again on purpose => {^T} pushes it back. And again. The fourth time {T.he} notices and doesn’t say anything about it. -> end ; teach:3 ; bond:T+8 ; happy+4
> Do it right => It works at once. {^T} is proud and a tiny bit disappointed that it’s over so soon. -> end ; teach:4 ; bond:T+5 ; happy+2`},
{id:'grave',t:'Who Taught You That?',i:'🪦',p:'The family grave',d:'You bring flowers. And a bucket.',b:`
# grave @T
You wash the stone together. “I learned {jutsu} from the one down here,” says {T}. “On this hill. With a slap on the back of the head at every mistake.”
> “Then show me here.” => {^T} looks round to see whether anybody’s there. Then {T.he} shows you, between the stones, and at the first mistake a pine cone falls on your head. You both look up. There’s no pine there. -> end ; teach:4 ; bond:T+6
> Wash the stone until it shines => {^T} watches you and then teaches you all the way home, step by step, in the middle of the road. A cart has to wait. -> end ; teach:4 ; bond:T+5`}]);

/* ==== the sensei ==== */
L('with_sensei','A lesson with your sensei',['sensei'],null,[
{id:'rain',t:'Cancelled for Rain',i:'🌧️',p:'The training ground, under water',d:'The others went home.',b:`
# mud @T
It’s pouring. You’re the only one who’s come. {^T} looks at you, at the puddles and at the sky. “I had something else planned for the whole team,” {T.he} says. “For one I’ve got {jutsu}.”
> Take off your sandals => Nobody can stand up in this mud. That’s the point, says {T}, whoever can do it here can do it anywhere. {^T.he} falls over first. -> end ; teach:4 ; bond:T+6
> Ask whether you should fetch the others => “You could,” says {T}. {^T.he} waits to see what you do. You run. Everybody learns something, and you a little more, because {T} hasn’t forgotten who ran. -> end ; teach:3 ; bond:T+6 ; rep+1`},
{id:'last',t:'The One I Got Wrong',i:'📜',p:'A bench outside the mission office',d:'The scroll has been in that pocket for weeks.',b:`
# bench @T
“I failed at this one when I was your age,” says {T} and gives you a scroll with a burnt corner. {^jutsu}. “In front of everybody. So I thought that you and I could have a look at it together.”
> Have a look together => It turns out that the scroll has a spelling mistake. {^T} says something that sensei aren’t allowed to say. -> try ; bond:T+4
> “Who’s everybody?” => {^T.he} names eleven people. {^T.he} knows what each of them was wearing. Then you find the spelling mistake in the scroll. -> try ; bond:T+3
# try
Without the mistake it’s almost easy. You stand next to each other and do it at the same time.
> Say nothing about the wet eyes => “Smoke,” says {T}. There’s no smoke. -> end ; teach:4 ; bond:T+6`},
{id:'catch',t:'Take It from Me',i:'🥋',p:'The training ground',d:'The scroll is on a belt. The belt is fast.',b:`
# belt @T
“{jutsu},” says {T} and taps the scroll on {T.his} belt. “It’s yours as soon as it’s yours.”
> Try to grab it => {^T} is where you aren’t. For an hour. -> got / later ; test:speed|45
> Sit down and unpack your lunch => {^T} holds out for ten minutes. It’s the good omelette. {^T.he} swaps. -> got ; bond:T+4
# got
“Fair,” says {T}. You unroll it together, and {T.he} knows a trick for every line that isn’t in there.
> Learn the tricks => They’re the best thing about it. You’ll pass them on one day and say that you’ve always done it like that. -> end ; teach:4 ; bond:T+4
# later
When you can’t stand any more, {T} sits down next to you and puts the scroll in your lap. “I only wanted to know when you’d give up,” {T.he} says. “I’ve got to go home some time.”
> Read it lying down => By the time the stars are out you’ve got it. -> end ; teach:3 ; bond:T+5`}]);

/* ==== the elders of the clan ==== */
L('elder','Before the elders',['elder'],null,[
{id:'cushion',t:'The Hard Cushion',i:'⛩️',p:'The room with the family portraits',d:'There are soft ones, too. For others.',b:`
# room @T
You kneel in front of {T}. Your cushion’s stuffed with gravel, or with principles. “{jutsu},” says {T.he}. “Who do you want to hurt with it?”
> “Nobody.” => “Then you don’t need it,” {T.he} says and lets you kneel for a while. “That was the right answer. It just isn’t a reason.” -> reason
> “Whoever comes for my family.” => {^T} looks along the row of portraits. “That’s what he said,” {T.he} says and points at one. “And her. And that one there.” -> reason
# reason
“If I give it to you, you carry it. All your life. Then you’ll sit here and somebody will kneel in front of you.” {^T.he} gets up, with a hand on your shoulder, and it’s surprisingly heavy.
> Carry it => {^T.he} shows you {jutsu} in the yard, in slippers, and nothing in the whole garden moves apart from what {T.he} means to move. -> end ; teach:4 ; standing+2
> Ask who’ll carry {T.him} back in => There’s a pause. Then the oldest laugh you’ve ever heard. -> end ; teach:3 ; standing+3 ; happy+2`},
{id:'vote',t:'Three Old People and a Pot of Tea',i:'🍵',p:'The council room of the clan',d:'You’re waiting in the corridor. The walls are thin.',b:`
# corridor
“Too young.” – “You said that about me, too.” – “And I was right!” Something’s poured out. They’ve been arguing about you and {jutsu} for an hour now. An aunt walks past and presses a sweet into your hand.
> Listen => “…broke my window when {S} was six.” – “It was an ugly window.” -> in
> Walk off a little, on purpose loudly => The voices get quieter. When the door opens, they know that you weren’t listening. -> in ; standing+2
# in @T
{^T} comes out. “Two to one,” {T.he} says. {^T.he} doesn’t say who the one was. All through the lesson {T.he} finds something wrong with your left hand, so you can imagine.
> Do it with the left hand, too => “Hm.” In the evening it’s three to nothing. -> end ; teach:5 ; standing+2
> Bring {T.him} a cup of tea => It was {T.he} who was against it. After the tea it’s only on principle. -> end ; teach:4 ; standing+3`},
{id:'uchiha',t:'Under the Fan',i:'🔥',when:'from.uchiha',pr:30,p:'The hall of the Uchiha',d:'There’s a red and white fan on the wall. It’s dusted every day.',b:`
# hall @T
“A fan only makes a fire bigger,” says {T}. “It doesn’t light one. Remember that when you learn {jutsu}.”
> “What does light it?” => {^T} looks at you for a long time with dark, tired eyes. “With us? Usually love,” {T.he} says. “It’s a great nuisance.” -> learn ; standing+1
> Look at the fan => It’s been mended once, very finely. {^T} sees that you see it and says nothing. -> learn
# learn
{^T.he} lets you do it in front of the whole hall. Forty dark eyes. Nobody claps. Nobody ever claps here. At the door an old man bows to you, though.
> Bow back => Outside children run after you and want to know if it hurt. -> end ; teach:4 ; standing+2`},
{id:'hyuga',t:'Main House, Side Door',i:'⚪',when:'from.hyuga',pr:30,p:'The long corridor of the Hyūga',d:'You can hear who’s coming by the way the others fall silent.',b:`
# corridor @T
“You came in through the side door,” says {T}, back turned. That’s never stopped anybody here from seeing. “{jutsu} was last learned by somebody who came in through the side door as well. He was the best of us. It’s not in the book.”
> “Then write it in.” => The corridor holds its breath. {^T} holds it a little longer. -> floor ; standing+2
> “What was his name?” => {^T} says it. Out loud, in the corridor of the main house. Somewhere a door opens a crack. -> floor ; standing+1
# floor
Then {T.he} teaches you with two fingers and no pity at all, until you can feel your own chakra like a second skeleton.
> Leave by the front door => Nobody stops you. An old servant is smiling at the floor. -> end ; teach:4 ; standing+1 ; hp-3`},
{id:'nara',t:'The Deer Vote, Too',i:'🦌',when:'from.nara',pr:30,p:'The Nara forest',d:'The elders are asleep. One has an ear open.',b:`
# wood @T
{^T} is lying in the grass with a hat over {T.his} face. A stag’s standing next to {T.him}, and he’s looking at you. “If he stays, you can have {jutsu},” says the hat. “If he goes, we both have the afternoon off. I’m for him going.”
> Stand still => The stag takes a step. Your shadow and his touch. He stays. -> shadow
> Lie down, too => The stag lies down. Now it’s three of you. “Oh, very good,” says the hat. -> shadow ; standing+2
# shadow
“What a drag,” says {T} and gets up after all. {^T.he} teaches you the way people here do everything: with as little as possible, and it’s always enough.
> Learn it by sunset, when shadows are long => It’s easiest then. They only tell you that afterwards. -> end ; teach:4 ; standing+1`},
{id:'inuzuka',t:'The Oldest Dog Decides',i:'🐕',when:'from.inuzuka',pr:30,p:'The yard of the Inuzuka',d:'He’s blind in one eye and has never been wrong.',b:`
# yard @T
“I haven’t got a say in it,” says {T}. “He has.” An ancient dog gets up in four instalments, comes over and sniffs at you for a very long time.
> Hold still => He sneezes. That’s a yes. -> go
> Sniff back => The whole yard stops chewing. The dog looks at {T}. {^T} looks at the dog. “Well, I’ll be,” {T.he} says. -> go ; standing+3
# go
You learn {jutsu} with nine dogs running alongside and seven relations shouting advice, all of it different. The old dog lies in the sun and barks once whenever you should listen to somebody.
> Follow the barks => It takes an afternoon. In the evening he puts his head on your foot, and nobody’s allowed to move you until he wakes up. -> end ; teach:4 ; standing+2 ; happy+3`},
{id:'aburame',t:'A Very Quiet Meeting',i:'🪲',when:'from.aburame',pr:30,p:'The assembly room of the Aburame',d:'Twelve people, no sound. It’s going well.',b:`
# room @T
Nobody’s said anything for twenty minutes. Then {T} says: “Yes.” You haven’t asked yet. “It was in your walk,” {T.he} explains. “Because: whoever wants something puts their heels down harder.”
> “Then you know which one, too.” => “{jutsu},” says {T}. Twelve pairs of glasses nod. -> hum
> Put your heels down softly on the way over => One pair of glasses slips. Somebody’s impressed. -> hum ; standing+2
# hum
{^T.he} opens a sleeve. The room fills up with a hum, very deep, the way a cat purrs if the cat’s as big as a house. You find your own hum in it.
> Hum along => It’s a clan’s whole love, and nobody’ll ever mention it. On the way out somebody has put honey in your pocket. -> end ; teach:4 ; standing+2 ; happy+2`},
{id:'akimichi',t:'The Recipe',i:'🍲',when:'from.akimichi',pr:30,p:'The big kitchen of the Akimichi',d:'The scroll’s in the cookbook. Between duck and dumplings.',b:`
# kitchen @T
“Nobody ever looks for it there,” says {T}, delighted, and opens the cookbook. {^jutsu} has a stain of soy sauce on it. “That was my grandmother. She cooked and fought from the same page. Once she mixed them up.”
> “What happened?” => “A very big duck,” says {T}. -> pot ; standing+1
> Wash your hands and tie on an apron => {^T} wipes something out of the corner of {T.his} eye. It’s onions, {T.he} says. -> pot ; standing+2
# pot
You learn it at the stove. Take this much of yourself, let it get hot, and never, ever, use it up completely.
> Taste => The roof lifts by a hand’s breadth and sits down again. “A bit more salt,” says {T}, very satisfied. -> end ; teach:4 ; standing+2`},
{id:'yamanaka',t:'What You’re Not Saying',i:'🌼',when:'from.yamanaka',pr:30,p:'The greenhouse of the Yamanaka',d:'It’s hot, it smells of lilies, and somebody’s already in your head.',b:`
# glass @T
“Sit down,” says {T}, without moving {T.his} lips. “You had a plum for breakfast, you’re afraid of me, and you think that the hat’s ugly.”
> “It IS ugly.” => “It was a present,” sighs {T}, this time aloud. “Good. You don’t lie even when it would be cleverer. {jutsu} is only for people like that.” -> in ; standing+3
> Think of nothing => You think of the hat. -> in
# in
Then you change places. For ten breaths you’re very old, your knees hurt, and you love everybody in this greenhouse so much that it’s hard to bear.
> Come back => You both need a moment. {^T.he} gives you a lily to carry home, so that you’ve got something to hold on to. -> end ; teach:4 ; standing+1 ; heal+3`},
{id:'senju',t:'The Tree Remembers',i:'🌳',when:'from.senju',pr:30,p:'A tree in the middle of the Senju houses',d:'There are names in the bark, and most of them are very high up by now.',b:`
# tree @T
“Everybody who’s learned {jutsu} is up there,” says {T}. The tree has grown. You put your head back and still can’t read the oldest ones.
> Climb up and read them => So many of them died young. {^T} stands below and says each name before you’ve read it out. -> name ; standing+2
> “Where will mine go?” => “At your eye level,” says {T}. “It gets higher by itself.” -> name
# name
Then you learn it, under the tree, and it isn’t gentle. The Senju love the whole world, and they still expect you to be on time.
> Carve your name => It’s crooked. In a hundred years somebody will put their head back because of it. -> end ; teach:4 ; standing+2 ; log:Your name is in the bark of the Senju tree.`},
{id:'uzumaki',t:'Salt Water and Red String',i:'🌀',when:'from.uzumaki',pr:30,p:'A room that smells of the sea',d:'She talks. He talks. They all talk at once.',b:`
# room @T
All the Uzumaki are shouting, and it’s only about where you should sit. {^T} ends it by putting {T.his} own stool in the middle. “{jutsu},” says {T.he}. “We live long. So we can afford to do it properly. Hold this.” It’s one end of a red string.
> Hold it => The other end goes through seven rooms. At every door somebody’s holding it. -> pull ; standing+1
> “Who’s got the other end?” => “That’s the first sensible question in sixty years,” says {T}. -> pull ; standing+2
# pull
When you’ve got {jutsu}, they all feel it, through the string. You hear it go through the house: seven rooms, seven times “HA!”
> Tie it round your wrist => It stays there until it falls off by itself. That takes years. -> end ; teach:4 ; standing+2 ; happy+3`},
{id:'chores',t:'First the Leaves',i:'🍂',p:'The yard of your clan',d:'You asked for a jutsu. You’ve got a broom.',b:`
# leaves @T
“{jutsu}? Certainly,” says {T}. “First the leaves.” There’s a big old tree in this yard, and it isn’t finished yet.
> Sweep => On the third day you notice that {T} comes by every time you change your grip. {^T.he} isn’t looking at the leaves. -> grip
> Ask what the leaves have got to do with it => “Nothing at all,” {T.he} says. “The yard’s full of leaves.” -> grip ; standing+1
# grip
On the seventh day {T.he} takes the broom away from you and puts your hands together in the same grip, empty. There it is. {^jutsu}. It’s been in the broom the whole time.
> “You said it had nothing to do with it!” => “The yard’s clean, isn’t it?” You could swear there was a little skip in that walk, on the way back to the house. -> end ; teach:5 ; standing+2`}]);

/* ==== the head, the clan library, the hidden places ==== */
L('clan_box','The box of the clan',['head'],null,[
{id:'key',t:'The Key Round Your Neck',i:'🗝️',w:W0,p:'Your own study',d:'You’re the one who decides now. It’s very quiet in here.',b:`
# box
There’s nobody you could ask. The box has three locks, and all the keys hang round your neck. Everybody who ever led the clan has written something in the margin next to {jutsu}. The last remark says: “Don’t do it on a full stomach.”
> Read all the remarks first => Eleven people, one jutsu. By morning you’ve got it, and eleven new relatives. -> end ; teach:4 ; standing+1
> Add your own => You do it, you fall over, you write: “True about the stomach.” -> end ; teach:4 ; hp-3 ; happy+2`},
{id:'watch',t:'The Head Has No Teacher',i:'👑',w:W0,p:'The yard, at dawn',d:'Before anybody’s up. Except the cook.',b:`
# yard
You practise {jutsu} at dawn, so that nobody sees the head of the clan falling over. The cook sees it. She’s been cooking here for forty years.
> Ask what she thinks => “The one before you held the hand lower,” she says and goes on peeling. She’s right. She’s seen it a hundred times through that window. -> end ; teach:5 ; happy+2
> Swear her to silence => It costs you a rise in pay. It’s worth it. -> end ; teach:3 ; ryo-250`}]);
L('clan_shelf','In the clan library',['box'],null,[
{id:'dust',t:'Shelf Nine, at the Very Back',i:'📚',w:W0,p:'The library of your clan',d:'You need a ladder, and an apology for the ladder.',b:`
# shelf
The librarian of your clan is asleep on the only chair. The scroll with {jutsu} is on shelf nine, behind three volumes of rice prices. Somebody hid it there. The rice prices have been read more often.
> Let him sleep and read on the ladder => It’s dark by the time you’ve finished. There’s a lamp next to the ladder. He’s still asleep. Officially. -> end ; teach:4 ; standing+1
> Wake him and ask => He knows the scroll by heart, and he knows who hid it, and why, and that she was very beautiful. You learn the jutsu almost by the way. -> end ; teach:3 ; happy+3`},
{id:'child',t:'A Drawing in the Margin',i:'🖍️',w:W0,p:'The library of your clan',d:'It isn’t in the catalogue.',b:`
# margin
Next to the hand signs for {jutsu} a child once painted a dragon. It’s an old scroll, the child must be long dead. The dragon’s smiling. It’s standing exactly where the difficult part comes.
> Do the difficult part smiling => It’s absurd. It works. You wonder whether the child knew. -> end ; teach:4 ; heal+2
> Copy the dragon, too => You’ll put it in the margin of your own scroll one day, at the same place. -> end ; teach:4 ; happy+2`}]);
L('place','What your clan has hidden',['place'],null,[
{id:'naka',t:'The Seventh Mat',i:'⛩️',when:'from.uchiha',w:W0,p:'The Naka Shrine',d:'The seventh mat from the far right. Every Uchiha knows it.',b:`
# mat
Nobody’s been here to sweep. You lift the seventh mat from the far right, and below it the stone steps go down into the cold. Down there somebody’s left a lamp with oil in it. For whoever would come.
> Light it => On the wall stands {jutsu}, and round it, scratched into the stone at child’s height, names. Some you know. -> read
> Stay in the dark for a moment => It doesn’t smell of death. It smells of lamp oil and old paper, as in any house where people used to live. -> read ; heal+3
# read
You read until the lamp gets low. They’ve explained it well. They were good teachers, all of them.
> Fill up the lamp again before you go => For whoever comes. You put the mat back, corner to corner. -> end ; teach:4 ; log:You filled up the lamp in the cellar of the Naka Shrine.
> Scratch your name in next to theirs => It’s the first new one for a long time. The stone’s softer than you’d thought. -> end ; teach:4 ; log:Your name is on the wall under the Naka Shrine.`},
{id:'naka2',t:'Somebody Has Been Here',i:'🕯️',when:'from.uchiha',w:W0,p:'The cellar under the shrine',d:'The lamp’s warm.',b:`
# warm
The lamp’s still warm. On the table lies the scroll with {jutsu}, open at the right place. Next to it a rice ball, wrapped in paper, still fresh. Nobody’s down here. You call out. Nobody answers.
> Eat the rice ball and learn => It’s got a sour plum in the middle, as they used to make them in the Uchiha quarter. You have to stop reading for a while. -> end ; teach:4 ; happy+3 ; trauma+2
> Leave half of it => When you turn round at the top of the steps, somebody down there is chewing. You go. Quite slowly, so that they know that you know. -> end ; teach:4 ; heal+3`},
{id:'mask',t:'Twenty-Six Masks',i:'👺',when:'from.uzumaki',w:W0,p:'The old mask temple outside Konoha',d:'The roof’s gone. The masks are still laughing.',b:`
# temple
There’s grass growing between the floorboards. On the wall hang the masks of the Uzumaki, and rain has given each of them its own face. Behind the seventh from the left there’s a red string.
> Pull it => Something clicks inside the wall. A scroll falls out: {jutsu}, written so big that you could read it from a ship. That was the idea. -> read
> Bow to them first => The wind goes through the mouths. It’s only the wind. It sounds like somebody saying “at last”. Then you pull the string, and a scroll falls out. -> read ; heal+2
# read
At the bottom it says: “For whoever’s left. Don’t be sad for too long, it’s bad for the ink.”
> Laugh, and learn it => You do it there, in the ruin, and all the masks light up from behind. -> end ; teach:4 ; happy+3 ; log:You found an old scroll of the Uzumaki behind a mask.`},
{id:'stone',t:'Older than Writing',i:'🌕',w:W0,p:'A stone in a place without a name',d:'You’ve dreamed of it.',b:`
# stone
The stone’s warm on the side that the moon shines on. There’s nothing written on it. You put your hand there, and your hand remembers something it’s never done.
> Let your hand do it => {^jutsu}. A hare stops in the grass and looks at you as if you were somebody it used to know. -> end ; teach:4
> Pull it back => It’s too late, you know it already. It’s been in there the whole time and was only waiting for you to be quiet. -> end ; teach:4 ; heal+2`}]);

/* ==== scrolls ==== */
L('scroll','A scroll',['scroll','shelf'],null,[
{id:'owner',t:'Property of Tadashi',i:'📜',w:W0,p:'Your table, by the lamp',d:'Tadashi had terrible handwriting.',b:`
# table
On the scroll it says {jutsu}, and under that “PROPERTY OF TADASHI. HANDS OFF, KENTA.” Below that, in another hand: “Too late.” The rest’s partly explanation and partly an argument.
> Follow Tadashi => He’s thorough. He’s got a drawing for every finger. -> end ; teach:4
> Follow Kenta => He leaves out half of it and it’s twice as fast. In the last line Tadashi has written: “All right. His way. But he’s still paying me back for the lamp.” -> end ; teach:4 ; hp-3 ; happy+2`},
{id:'night',t:'Third Attempt, Third Lamp',i:'🕯️',w:W0,p:'Your room',d:'The first two lamps are no more.',b:`
# room
The scroll on {jutsu} says: “Do the fourth step without fear.” It says nothing about how. You’ve got burnt fingertips and one lamp left.
> Do it frightened => Nothing’s written about that. It works all the same. You write it in the margin, for the next one. -> end ; teach:4 ; hp-3
> Go to sleep => In the morning your hands do the fourth step while you’re looking for your socks. -> end ; teach:3 ; happy+2`},
{id:'stain',t:'Read This Side Last',i:'📜',w:W0,p:'A roof with enough light',d:'You read that side first.',b:`
# side
“If you’re reading this side first,” says the scroll, “you’re the kind of person I’ve hidden the trick from.” Then comes the trick. Obviously whoever wrote this about {jutsu} was exactly that kind of person, too.
> Use the trick => It’s shameless and it saves you a week. -> end ; teach:4 ; happy+2
> Turn it over and do it properly => On the last line of the proper side it says: “Oh. Well done.” You’ve seldom been so pleased about anything. -> end ; teach:5`},
{id:'konoha',t:'Old Sadao’s Desk',i:'📚',when:'village.konoha',pr:14,w:W0,p:'The library of Konoha',d:'He stamps so slowly that you can learn something meanwhile.',b:`
# desk
Old Sadao looks at the scroll, at you, at the scroll. “{jutsu}. The last one brought it back with a jam stain,” he says. “I know who it was.”
> “Who?” => Sadao raises one eyebrow by a hair and stamps. He’ll take that to his grave. -> end ; teach:4 ; happy+2
> Show him clean hands => He nods. In the scroll, next to the third sign, really is a jam stain, and it marks exactly the place where you’ve got to be careful. -> end ; teach:4`},
{id:'suna',t:'Shake Before Reading',i:'📚',when:'village.suna',pr:14,w:W0,p:'The archive of Suna',d:'Half the sand in the desert is in the scrolls.',b:`
# archive
The archivist, a tiny woman called Orie, turns the scroll upside down, and a small dune runs out. A scorpion as well. “Morning, Hideo,” she says to it. “{jutsu}. Read it here. The wind outside reads along, and it tells everybody.”
> Read it next to Hideo => He keeps to his side of the table. By evening you know it by heart, and so probably does he. -> end ; teach:4
> Help her with the shaking => It’s forty scrolls. As a thank-you she shows you which line is wrong. It’s always been wrong. -> end ; teach:5`},
{id:'kiri',t:'Hang It Up to Dry',i:'📚',when:'village.kiri',pr:14,w:W0,p:'The archive of Kiri',d:'It’s damp. The whole archive is hanging on lines.',b:`
# lines
The scrolls hang there like fish. An old one-armed keeper called Gendo goes from one to the next with a candle. “{jutsu},” he says. “Row six. The top line has run. The man who wrote it wasn’t good at that bit anyway.”
> Read from below => You begin with what can still be read and work your way up to the blur. When you get there you no longer need it. -> end ; teach:4
> Ask Gendo what stood there => He tells you, and he does the sign with the hand he has. It turns out that you only need one. -> end ; teach:4 ; heal+2`},
{id:'kumo',t:'The Lending Rope',i:'📚',when:'village.kumo',pr:14,w:W0,p:'The archive of Kumo',d:'The archive’s on the next peak. There’s a rope.',b:`
# rope
“You read on the rope,” says the girl at the winch. She’s called Hanae, she’s chewing something, and she isn’t joking. “So that nobody nods off.” You’re hanging in a basket over eight hundred metres of nothing, with a scroll about {jutsu}.
> Read fast => You’ve never concentrated so well. -> end ; teach:4
> Ask for another round => “One of THOSE,” says Hanae and cranks. By the third round you’re doing it in the basket, and a cloud goes round you. -> end ; teach:5 ; hp-2`},
{id:'iwa',t:'It’s Carved into the Wall',i:'📚',when:'village.iwa',pr:14,w:W0,p:'The archive of Iwa',d:'You can’t borrow it. You’d need a crane.',b:`
# wall
In Iwa scrolls are for people who can’t make up their minds. {^jutsu} stands on a wall, chiselled, three metres high. Old Bunta sits in front of it and sells chestnuts and corrections.
> Buy chestnuts => “Fifth sign, thumb inside,” he says and hands you the bag. -> end ; teach:4 ; ryo-60
> Trace the signs with your finger => The grooves are worn smooth from all the fingers before yours. They know the way. You only have to go along. -> end ; teach:4 ; heal+2`}]);

L('abroad','A long way for a scroll',['abroad'],null,[
{id:'suna',t:'The Merchant with Two Camels',i:'🐫',when:'from.suna',w:W0,p:'Suna, the big bazaar',d:'It’s the price for friends. She says that to everybody.',b:`
# bazaar
“{jutsu},” says the woman with the two camels. She’s called Zuya and wears nine rings. “{fee} ryō. An honest copy. The Kazekage knows about it. He gets one of the rings a year.” She unrolls it by a hand’s breadth. You smell spices.
> Try it out on the spot => The awning flies off, and with it the neighbour’s awning. “It’s genuine,” says Zuya to the whole bazaar. “It’s GENUINE!” She sells eleven more that day. -> end ; teach:4 ; happy+2
> Sit out the noon heat with her and read => She corrects you with a camel stick. She was a jōnin once. She doesn’t say why no longer, and the camel looks at you as if you’d better not ask. -> end ; teach:5`},
{id:'kiri',t:'The Ferry Goes at Four',i:'⛴️',when:'from.kiri',w:W0,p:'Kiri, the harbour',d:'You’re allowed to stay until the fog lifts. It never does.',b:`
# harbour
In Kiri a stern man goes everywhere with you. He’s called Rokuro, and he’s got orders to watch you. He watches you read {jutsu}. He watches you fail. At the third time he can’t stand it any longer.
> “Go on, then. Show me.” => He looks round. The fog’s thick. He shows you, it’s wonderful, and then he goes back to watching you with a face like a wall. -> end ; teach:5
> Fail once more, on purpose => “From the HIP,” whispers Rokuro in despair. When the ferry leaves he raises his hand, only as high as his belt. -> end ; teach:4 ; happy+3`},
{id:'kumo',t:'Four Thousand Steps',i:'🏔️',when:'from.kumo',w:W0,p:'Kumo, far too high up',d:'A goat overtakes you. Then a grandmother.',b:`
# steps
The scroll’s at the top. Everything in Kumo is at the top. The grandmother who’s overtaken you is sitting there already, with the scroll on her knees, and wants her {fee} ryō. “{jutsu},” she says. “You breathe like a kettle. Sit.”
> Sit => She lets you do nothing but breathe for an hour. Then you read it once, and it’s as if you’d always known it. -> end ; teach:4 ; heal+2
> Do it now, out of breath => A bolt goes from your hand into the goat bell. The goat’s furious. The grandmother hasn’t laughed like that since her wedding. -> end ; teach:4 ; hp-3 ; happy+2`},
{id:'iwa',t:'Sign Here, and Here, and Here',i:'🪨',when:'from.iwa',w:W0,p:'Iwa, at the gate and then at the next gate',d:'Seven gates, seven stamps.',b:`
# gate
At every gate you’ve got to say why you’re here: {jutsu}. By the sixth you no longer know yourself. The man at the seventh is called Tetsuo. He looks at your seven stamps as if you’d brought him flowers. “Nobody ever has all of them,” he says.
> Give him the sheet as a present => He takes you to the wall with the jutsu personally, holds the lamp and doesn’t look at his watch once. -> end ; teach:5 ; happy+2
> Just learn it, quickly => It’s chiselled in so deeply that you can learn it with your fingers. Tetsuo waits at the gate with an eighth stamp. For the way out. -> end ; teach:4`},
{id:'konoha',t:'The Leaf Wraps It in Paper',i:'🍃',when:'from.konoha',w:W0,p:'Konoha, the market street',d:'Everybody here says hello. It’s uncanny.',b:`
# market
You came to Konoha for a copy of {jutsu}. By noon you’ve been invited to eat three times, a child’s shown you its loose tooth, and somebody’s told you how to do it, for nothing, between two baskets of radishes. The {fee} ryō were for the stamp.
> Ask the child => It can do the hand signs faster than you. It learned them by watching through the fence. You do it together, and the tooth falls out. -> end ; teach:4 ; happy+4
> Ask the radish woman to show you => She wipes her hands and does it, small and neat, over the scales. Then she weighs out your radishes. You’ll never again underrate a radish woman. -> end ; teach:5`},
{id:'border',t:'Anything to Declare?',i:'🧳',w:W0,p:'The border station on the way back',d:'It’s in your left shoe.',b:`
# border
“Anything to declare?” asks the border guard on the road from {fromv}. {^jutsu} is in your left shoe. You’ve got the paper that says you’re allowed to. It’s in the right one.
> Take off both shoes => He reads the paper. He reads the scroll. Then he says shyly that he’s always wanted to see it. You show him, behind the barrier, and it’s the first time that it really works. -> end ; teach:4 ; happy+3
> “Only blisters.” => He laughs and waves you through. You limp until you’re round the bend. That night you learn it by the fire, with one bare foot. -> end ; teach:4`}]);

/* ==== the hunt ==== */
/* say: [what you do instead of fighting, the answer, the stat, how it goes well, what the scroll is like]; won: [the fight, afterwards, the way home]; lost: [how it ends, what stays] */
function hunt(id,t,i,when,p,d,name,intro,say,won,lost){
  return {id:id,t:t,i:i,when:when,w:W0,p:p,d:d,b:'\n# trail\n'+intro+'\n> '+(when==='jrank.A'?'':'?jrank.A| ')+'Fight => '+won[0]+' -> won / lost ; fight:'+name+'||A'+(when==='jrank.A'?'':'\n> ?!jrank.A| Fight => '+won[0]+' -> won / lost ; fight:'+name+'||B')+'\n> '+say[0]+' => '+say[1]+' -> deal / lost ; test:'+say[2]+'|50\n# won\n'+won[1]+
    '\n> Take the scroll home => '+won[2]+' -> end ; teach:4 ; rep+2 ; ryo+300\n# deal\n'+say[3]+'\n> Read it by the fire => '+say[4]+' -> end ; teach:3\n# lost\n'+lost[0]+'\n> Patch yourself up => '+lost[1]+' -> end ; botch ; xp+20'};}
L('hunt','On the trail of a stolen copy',['hunt'],null,[
hunt('ferret','The Ferret of Otafuku','🐾','','The rooftops of Otafuku','He only steals things that belong to somebody.','Goro the Ferret','Goro the Ferret has nine purses, four hats and the only copy of {jutsu} on this side of the river. He’s sitting on a chimney and eating somebody’s cake.',
 ['Offer him a better hat','He’s vain. He leans forward.','intelligence','It’s a very good hat. He puts it on, looks at himself in a puddle and throws you the scroll like a tip.','It’s got cake on it. It works all the same, and smells of vanilla.'],
 ['He’s fast. He stops being fast when you’re standing where he wants to go.','He’s lying between the tiles, wheezing. “The hat,” he says. “Mind the hat.”','He asks you to give the cake back to the widow in Lantern Street. You do. She shows you what the third hand sign means.'],
 ['You see him go over eleven roofs, waving, with a purse in each hand.','He’ll do it again. And now you know how he jumps.']),
hunt('twins','Aiko and Maiko Do Everything Together','👯','','A mill at the edge of the Land of Rivers','One of them can do it. They won’t say which.','Aiko and Maiko','The sisters Aiko and Maiko used to be shinobi and now guard whoever pays. They stole {jutsu} together, and each of them has half the scroll. “Half of you for each of us,” they say.',
 ['Ask which of them is the elder','It goes very quiet in the mill.','willpower','They’re still arguing. It’s about four minutes, thirty years ago. Both halves of the scroll are lying on the flour sack.','You read it to the sound of plates. Before you go you put the two halves side by side, so that they’ve got to talk to each other.'],
 ['They fight like a pair of scissors. You’ve got to be the thing that’s too hard to cut.','Aiko’s holding Maiko’s arm. “All right,” they say at the same time.','You put the halves together on the table, and it’s the sisters who show you where the join is.'],
 ['You come to in the mill pond. It’s dark. They’ve hung your coat up to dry.','They’re not bad people. Next time you’ll go for the join.']),
hunt('ghost','The Dead Man of Willow Ford','👻','','A ferry house in the fog','He’s been dead for six years. He’s frying fish.','Dead Man Jubei','Jubei deserted, had himself buried and took {jutsu} with him. Every autumn he puts flowers on his own grave. “You’re standing on my peace and quiet,” he says and puts the pan down.',
 ['Tell him who else puts flowers there','He goes quite still.','perception','“She still comes?” he asks. He sits down. The fish burns. Then he pushes the scroll over to you. “I never needed it. I only took it so that they’d have a reason.”','You learn it at his table. In spring you hear that there’s a man in the village who looks exactly like somebody who’s dead.'],
 ['For a dead man he’s got a hell of a left hook.','He’s lying on his back, looking up and laughing. “Killed twice,” he says. “That’s more than most people manage.”','You don’t tell anybody that he’s alive. He sends you a smoked fish every autumn. No sender.'],
 ['He holds you by the collar over the water, sighs, and puts you down on the bank.','“Go home,” he says. “Being dead isn’t as nice as it looks.” The door shuts.']),
hunt('collector','Lady Kinuyo Collects','🏺','jrank.A','A villa with a very long drive','She’s got one of everything. She hasn’t got one of you.','Lady Kinuyo’s bodyguard','Lady Kinuyo has {jutsu} behind glass, between a stuffed heron and the sword of somebody who didn’t part with it willingly. “Not for sale,” she says. Behind her stands a man like a cupboard.',
 ['Admire the heron','You admire it for an hour and a half.','willpower','Nobody’s ever been interested in the heron. She tells you all about him. He was called Prince. When she goes to fetch the album, the glass case is open, and she’s calling from next door: “Take your time!”','You copy it on to your sleeve. You also know a great deal about herons now.'],
 ['The cupboard has a very quick right hand and a pleasant voice. He apologises beforehand.','He goes down like a cupboard, in stages. Lady Kinuyo claps. She’s never had such a good afternoon.','You leave the sword with the family it belongs to. They’ve kept its place on the wall free for twelve years.'],
 ['You’re sitting on the drive, with your own shoes in your lap, very neatly tied together.','“Do come again!” calls Lady Kinuyo.']),
hunt('smith','What the Blacksmith Hid','⚒️','art.sword/art.lightning/art.fire','A forge with cold coals','There are no horses here. Why’s there a smith?','Blind Tomoe','Blind Tomoe hears you before you’ve opened the garden gate. “Left shoe’s worn down,” she says. “And you want {jutsu}. They all want it. I took it from a man who’d burned a village with it.”',
 ['Tell her what you want it for','She holds her head on one side and listens to your pulse.','willpower','“That was the truth,” she says, surprised. She gets the scroll out of the cold coals, where nobody’s ever looked, because it would have meant dirty hands.','She makes you read it aloud to her. She corrects the punctuation, and it turns out that the punctuation matters.'],
 ['She fights with a hammer, and she hears every thought you’re about to have.','“Enough,” she says. The hammer’s lying on the ground. “You could have. And you didn’t. That’s all I wanted to hear.”','She gives you the scroll and a horseshoe. She made it herself. “For a horse that you haven’t got yet,” she says.'],
 ['The hammer stops a finger’s breadth in front of your nose. You feel the draught.','“Come back when your heart’s stopped shouting like that,” she says. She lends you her stick for the way home.'])]);

/* ==== alone ==== */
L('alone','Nobody can show you',['alone'],null,[
{id:'cave',t:'Four Walls and an Echo',i:'🌙',w:W0,p:'A cave above the tree line',d:'You’ve told people you’re visiting an aunt.',b:`
# cave
You’ve got {jutsu} in your head, and in your head it’s perfect. In the cave it’s a puff of smoke and an echo that laughs a moment later than you’d like.
> Do it again, a hundred times => At ninety-one it’s suddenly easy. You do it nine times more, because you said a hundred. -> end ; teach:5 ; hp-6
> Lie down and think => Rain, a drip, a drip, a drip. You’ve been doing it against the beat. -> beat / not ; test:intelligence|40
# beat
With the beat. That was all. You laugh, and the echo laughs with you this time.
> Tell the aunt about it => You haven’t got an aunt up here. You tell a marmot. -> end ; teach:4 ; happy+3
# not
You fall asleep. When you wake up there’s snow at the entrance, and your idea was no good.
> Go home => On the way down you have a better one. Next year. -> end ; botch ; xp+25`},
{id:'loser',t:'Eleven Ways Not to Do It',i:'📓',w:W0,p:'Your yard, with a table for the notes',d:'Number seven was rather pretty, though.',b:`
# list
You’ve written down what doesn’t work. It’s a long list. {^jutsu}, number one: nose bleeds. Number four: frightens hens. Number seven: colourful, but no.
> Cross out everything that doesn’t work => There’s one line left on the sheet. You never tried it, because it was too simple. -> end ; teach:4 ; hp-3
> Combine four and seven => The hens have to be looked for in three districts. But it’s THERE. -> end ; teach:4 ; ryo-180 ; happy+3`},
{id:'child',t:'You’re Doing It Wrong',i:'🧒',w:W0,p:'A meadow outside the village',d:'A child’s sitting on the fence. It’s been sitting there for an hour.',b:`
# fence
“You’re doing it wrong,” says the child on the fence. It’s about six and is eating a carrot. You’ve been working on {jutsu} since spring.
> “And how’s it done right?” => “Not so angry,” says the child. -> calm
> “Go home.” => “I live here,” says the child. “It’s my fence.” Then: “And not so angry.” -> calm
# calm
You try it not so angry. The whole meadow lies down flat in a circle and gets up again. The child nods and hands you the rest of the carrot.
> Take it => It’s the best fee you’ve ever paid for a lesson. -> end ; teach:4 ; heal+3 ; log:A child on a fence told you what you were doing wrong. The child was right.`},
{id:'blood',t:'Something in Your Blood Knows It',i:'🩸',when:'art.other/art.eye',w:W0,p:'By the river, at night',d:'Nobody you know can do what you’re trying to do there.',b:`
# river
There’s no teacher for this and no scroll. There’s a warmth in your palms that wasn’t there last year, and it wants to be {jutsu}. You don’t know how you know the name.
> Let it => It comes out sideways and takes a willow with it. Then you’ve got it by the scruff of the neck, and it holds still. -> end ; teach:4 ; hp-6
> Talk to it => You feel silly. It listens, though. You’ve got a whole river as a witness that it purred. -> end ; teach:4 ; happy+2`}]);

/* ==== no ==== */
L('no_person','A no',['no'],null,[
{id:'bond',t:'When’s My Birthday?',i:'🚪',when:'nay.bond',p:'At the door',d:'You asked all the same.',b:`
# door @T
“{jutsu},” repeats {T}. “You’ve got nerve. When’s my birthday?” You don’t know. “There you go. I’ll show that to people who know when my birthday is.”
> “When is it?” => {^T} has to laugh. {^T.he} tells you. You write it on your hand. -> end ; bond:T+5
> “Fair enough.” => You go. At the corner you turn round. {^T} is still standing in the door, wondering whether that was too hard. -> end ; bond:T+2`},
{id:'bond2',t:'Carry These Instead',i:'🧺',when:'nay.bond',p:'Somewhere behind the market',d:'Six bags, two arms, and then you with your question.',b:`
# bags @T
“No,” says {T}. “But you can carry these.” Four of the six bags. They’re all onions.
> Carry them => You talk the whole way, about onions chiefly. At the door {T} says that {T.he} still won’t show you {jutsu}. {^T.he} says “still”, though. -> end ; bond:T+6
> Leave the bags where they are => {^T} carries them alone. You watch. It’s an uncomfortable kind of watching. -> end ; bond:T-2`},
{id:'foe',t:'To My Enemies? Certainly',i:'🗡️',when:'nay.foe',p:'A road with nobody else on it',d:'You asked somebody who’d like to see you fall over.',b:`
# road @T
“You want me to show you {jutsu},” says {T} slowly. “You. Me.” A crow stops in the middle of a caw. “From close up, or from far away?”
> Go backwards. Smiling. => {^T} lets you go. {^T.he} tells it everywhere, and with each telling you’re walking backwards faster. -> end ; rep-1 ; bond:T+2
> “It was worth a try.” => “It wasn’t,” says {T}. But {T.he} shakes {T.his} head all the way home, and one corner of {T.his} mouth is up. -> end ; bond:T+3`},
{id:'dice_soft',t:'I Still Know the Shoes',i:'🌫️',when:'nay.dice&T.gentle/nay.dice&T.shy/nay.dice&T.dry',p:'A bench in the evening',d:'Somebody has thought about it for three days. You can tell.',b:`
# bench @T
“I’ve thought about it for three days,” says {T}. “No. Not because of you. I used {jutsu} once, and I still know what the shoes looked like that were left there.”
> Sit there for a bit longer => You don’t say anything. After a while {T} says: “Ask me again next year. Perhaps I’ll have forgotten the shoes.” -> end ; bond:T+4
> “I’d be careful.” => “That’s what I said,” says {T}. -> end ; bond:T+1`},
{id:'dice_loud',t:'HA! No.',i:'🙅',when:'nay.dice',p:'In the middle of the street',d:'That was quick.',b:`
# no @T
“{jutsu}? HA!” says {T}. “No.” That was the whole answer. {^T.he} seems to have enjoyed it.
> “May I know why?” => “Last week you put your sandals on the wrong feet,” says {T}. “I saw it.” It’s true. -> end ; bond:T+2
> Do ten handstands to prove yourself => You manage seven. {^T} counts aloud and is almost sorry about it now. “Next year,” {T.he} says. -> end ; bond:T+4 ; hp-2`},
{id:'busy',t:'Not This Month',i:'📋',when:'nay.busy',p:'The mission office',d:'Your sensei’s under a pile. You can see one hand.',b:`
# pile @T
“{jutsu}, yes, good, of course,” says {T} out of a pile of mission reports, “just let me –” The pile falls down. You both look at it.
> Help to sort them => It takes until midnight. There’s no jutsu in it, but there’s the report from {T.his} very first mission. You read it out loud, with voices. -> end ; bond:T+6 ; happy+2
> Come back next year => “Definitely!” calls the pile. -> end ; bond:T+1`}]);
L('no_elder','The elders say no',['no'],null,[
{id:'young',t:'And How Old Are We?',i:'⛩️',when:'nay.young',p:'The gate of the elders’ house',d:'You’ve put on your best clothes.',b:`
# gate @T
“{jutsu},” says {T}. “And how old are we?” You say it. {^T.he} counts on {T.his} fingers. “Come back when you’re {want}. Until then there’s the yard to be swept.”
> Sweep the yard => You do it so angrily that it’s never been so clean. {^T} stands at the window and nods to somebody behind {T.him}. -> end ; standing+2
> “I’m older than I look.” => “You’re exactly as old as you look,” says {T}. “It’s {jutsu} that’s older than it looks.” {^T.he} gives you a plum. You eat it on the steps and it’s annoyingly good. -> end ; happy+2`},
{id:'young2',t:'His Name Was Sota',i:'🪦',when:'nay.young',p:'The clan’s graveyard',d:'You wanted a jutsu. You’re given a walk.',b:`
# stones @T
{^T} doesn’t say no. {^T.he} takes you for a walk and stops at a small stone. “Sota,” says {T.he}. “He was just your age. He wanted {jutsu} as well, and I gave it to him, because he was so good.”
> Say nothing => You stand there together until the bell rings. “When you’re {want},” says {T} on the way back. “Not a day earlier. That’s not a punishment.” -> end ; heal+1 ; standing+1
> Pull out the weeds => {^T} kneels down next to you. It takes {T.him} a while to get back up. After that nobody in the clan says that you’re too young for anything else. -> end ; standing+3`},
{id:'standing',t:'Half a Page',i:'📒',when:'nay.standing',p:'The council room',d:'They’ve got a book. You’re in it.',b:`
# book @T
{^T} opens a thick book. “Born,” {T.he} reads. “Broke a window. That’s all.” {^T.he} turns the page over, politely, in case there’s more on the back. “{jutsu} is what we give to people whose page is full.”
> “What would you write in there gladly?” => {^T} takes off {T.his} glasses. “The well in the lower yard’s been leaking since spring,” says {T.he}. You mend it. That evening it’s in the book. -> end ; standing+4 ; hp-2
> “It was an ugly window.” => Somebody at the back of the room coughs so as not to laugh. {^T} writes: “Cheeky.” That’s a line, too. -> end ; standing+1 ; happy+2`},
{id:'vote',t:'Two Against One',i:'🗳️',when:'nay.vote',p:'The council room',d:'You were nearly there.',b:`
# room @T
“I was for you,” says {T} outside in the corridor and looks as if {T.he} had bitten on a stone. “The other two say that {jutsu} stays in the box this year. They’ve been saying that since the flood.”
> “Which flood?” => “Exactly,” says {T}. {^T.he} promises to serve them very bad tea until they give in. -> end ; standing+1
> Thank {T.him} for trying => {^T.he} isn’t used to that. {^T.he} straightens your collar as if you were going on a journey. “Next year,” {T.he} says. “I’ll see to it that they’re in a good mood.” -> end ; standing+2`},
{id:'vote2',t:'The Empty Chair',i:'🪑',when:'nay.vote',p:'The council room',d:'One of them hasn’t come. Without him it doesn’t count.',b:`
# chair @T
Three cushions, two elders. The third has gone fishing. “Without Uncle Hachiro there’s no decision about {jutsu},” says {T}. “He knows that. That’s why he’s gone fishing.”
> Go to the river => Uncle Hachiro’s sitting there. He isn’t catching anything. “I don’t like saying no,” he says. “So I come here.” He gives you the second rod. -> end ; happy+4 ; standing+1
> Wait on the third cushion => {^T} stares at you. Then {T.he} pours you a cup, too, as if by mistake. It’s the first time you’ve sat there. -> end ; standing+2`}]);
})();
