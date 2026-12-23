/* ---------- The world of a host (beast-world.js): for every beast with a story ----------
   Years in which the story with the beast rests: people who keep away and the few who don't, orders with a red stamp, other hosts, the one whose place you took.
   Written with {B} for the beast, so nothing in here may belong to one beast only. Scripts as in beast.js. */
(function(){
'use strict';
var B=BEAST;
B.hook('?fu',function(){var w=bjWho('chomei');return !w.you&&w.host==='Fū';});
B.hook('?sameage',function(){return S.age<20;});

/* ---- fear, and the ones who stay ---- */
B.add('*','world','w_suzu',{t:'Suzu asks four people',i:'🐌',a:[7,14],pr:4,p:'The well',d:'Now that you know, there’s somebody you’ll have to tell. You’ve been walking round the well for an hour.',b:`
# start
?stay| Suzu’s on the edge of the well with her snail. It’s the third snail. They’re all called Gerald.
?!stay| There’s a girl sitting on the edge of the well with a snail on her arm. Everybody else went home when you came round the corner. She didn’t. “I’m Suzu,” she says. “I only believe things when I’ve tried them.”
“I’ve got to tell you something,” you say. “I’ve got a monster in me.”
She doesn’t run away. She frowns. “What sort?”
You tell her. She thinks about it for the time that a snail needs to get from the wrist to the elbow.
“Does it hurt you?”
> “Sometimes.” => “Then it’s got bad manners,” says Suzu. She leans forward till her mouth’s nearly on your shirt. “HELLO,” she shouts at your stomach. “YOU’VE GOT BAD MANNERS.” Nothing like that has ever happened to {B}. It’s speechless till the evening. -> dad ; happy+6 ; keep:stay ; bond:@suzu+8
> “You can go if you like. Everybody does.” => “I KNOW I can go,” says Suzu. “I’ve got legs.” She stays where she is and swings them. -> dad ; keep:stay ; bond:@suzu+10
# dad
Then a man comes across the square. Her father. He’s quite white in the face. “Suzu. Come here. Slowly.”
“I’ve tested it,” says Suzu. “I’ve touched {S} thirty-one times. With both hands. I’ve written it down.” She really has. She holds up the piece of paper.
“Come here NOW.”
> Say, “Go with him. It’s all right.” => She goes, backwards, and doesn’t take her eyes off you. In the evening something hits your shutter. It’s a snail shell with a note in it: THIRTY-TWO TOMORROW. -> end ; happy+4 ; bond:@suzu+10 ; log:You told Suzu what’s inside you. She shouted at it because it’s got bad manners.
> Get up and bow to him. “I’d never hurt her.” => He looks at you, at a child with grazed knees who’s bowing far too low. His mouth works. “I had a sister,” he says at last. “That night.” Then he takes Suzu by the hand. But he does it slowly, and he nods to you before they go. -> end ; rep+2 ; bond:@suzu+8 ; log:You told Suzu what’s inside you. Her father had a sister, once.
> Show your teeth. Let him be scared, if that’s what he wants. => He snatches her up and runs. She doesn’t cry. She looks at you over his shoulder, and she’s disappointed, and that’s much worse. It’s eleven days until the next snail. {^B} thinks it was very funny. -> end ; tr+2 ; happy-6 ; rep-3 ; bond:@suzu-8 ; log:You told Suzu what’s inside you. Then you frightened her father.
`});
B.add('*','world','w_scar',{t:'Long sleeves',i:'🧣',a:[8,30],need:'suzuscar',pr:6,p:'The well',d:'It’s the hottest day of the year. Suzu is wearing long sleeves.',b:`
# start
She’s got a book on her knees and isn’t reading it.
“You don’t have to hide it from me,” you say.
“I’m not hiding it from you. I’m hiding it from Dad.” She pushes the sleeve up. From the wrist to the elbow, shiny and pink. It’s got the shape of a hand. Yours. “He’d never let me out again.”
She isn’t angry. You’d prepared yourself for angry.
“I’ve tested it a hundred and nine times,” says Suzu. “One hundred and eight times, it was nothing. I just want to know what was different.”
> Tell her exactly. Even the part where it felt good. => It takes a long time. She writes some of it down. “So it’s when you’re losing,” she says. “Then I’ll stand further away when you’re losing. And nearer when you’re not.” She shuts the book. “That’s science.” -> end ; bond:@suzu+14 ; heal+5 ; log:Suzu’s got a scar in the shape of your hand. She asked what was different that time.
> “You shouldn’t come any more.” => “That isn’t an answer to my question,” says Suzu. She stands there for a bit. Then she goes. She comes back after a month, with a ruler. She’s worked out how far away she has to stand: four paces. You sit there and talk to each other across four paces. It’s the kindest thing in the world, and you can hardly bear it. -> end ; bond:@suzu-2 ; trauma+4 ; log:Suzu’s got a scar in the shape of your hand. She now sits four paces away.
> Ask {B} to say something about it. => You didn’t expect it to. “...Tell the snail girl,” it growls, “that it wasn’t meant for her.” You pass it on. She thinks about it. “Tell it that’s not an apology,” she says. “But it’s a start.” -> end ; tr+3 ; bond:@suzu+8 ; heal+3 ; log:Suzu’s got a scar in the shape of your hand. The beast said something that was almost sorry.
`});
B.add('*','world','w_small',{t:'The one on the wall',i:'🧱',a:[13,90],p:'The school yard',d:'Six children are playing. A seventh is sitting on the wall, and you know exactly how that wall feels.',b:`
# start
You only wanted to take a short cut.
It’s a small boy. He’s peeling the bark off a stick as if it had done something to him. “They won’t let me,” he says without looking up. “My father’s in prison.”
Then he does look up, and he sees who you are. Everybody knows who you are. He starts to slide along the wall. Then he stops.
“They don’t let you, either,” he says. “Do they?”
> Sit down on the wall next to him. => You peel bark together. It’s very good bark. After a while a ball comes flying over, and nobody dares to fetch it, because you’re there. “Now you’ve got a ball,” you say to him. He looks at it. He looks at the six of them. “Do you want it back?” he shouts. “Then I’m in!” -> end ; happy+7 ; rep+2 ; heal+3 ; keep:wallboy ; log:There’s a boy on the wall whom nobody plays with. You showed him how to get hold of a ball.
> Ask {B}: “What would you have wanted? Back then?” => It’s surprised. “That somebody gets the others into trouble,” it says. You think about that. Then you go over to the six of them, quite slowly, with your nicest smile. “I need a seventh for hide and seek,” you say. “Who’s good at counting?” They all point to the boy on the wall. You’ve never been so good at hiding. -> end ; happy+9 ; tr+4 ; keep:wallboy ; log:There’s a boy on the wall whom nobody plays with. You played hide and seek with all seven.
> Go on. You can’t save every wall. => It’s true. It’s perfectly true. You take the long way round for a month, so that you don’t have to walk past it. -> end ; happy-3 ; log:There’s a boy on the wall whom nobody plays with. You know that wall.
`});
B.add('*','world','w_guests',{t:'Table nineteen',i:'🎎',a:[16,90],p:'Somebody’s wedding',d:'You’ve been invited. In writing! You’ve read it three times to see if there’s a mistake in it.',b:`
# start
There’s no mistake. There’s a table nineteen. It stands behind a pillar, by the door to the kitchen, and there’s one chair at it.
They’ve been very nice about it. “So that you’re undisturbed,” says the bride’s mother.
“Oh, look,” says {B}. “They’ve given us a fire bucket, too.”
There really is one. It’s got a bow on it.
> Sit down and enjoy the food. => From here you’re the first to get every dish. The cook’s noticed you. He sends out the crispy bits first. By midnight three aunts and a drummer have moved to table nineteen, “because of the draught”. It’s the loudest table in the hall. -> end ; happy+9 ; heal+3 ; rep+2 ; log:They put you behind a pillar at a wedding, with a fire bucket. By midnight it was the best table.
> Take the chair and put it down at table three. => It goes quiet. You sit down between an uncle and a cousin. “Good evening,” you say. “I’m {S}. I’m told I’m dangerous. Would you pass the pickles?” The uncle passes them. His hand’s shaking. You talk to him about pickles for an hour, with everything you’ve got, and at the end he says, “Well, I’ll be damned.” -> end ; rep+3 ; happy+4 ; stat:willpower+1 ; log:They put you behind a pillar at a wedding. You moved your chair.
> Leave the present there and go home. => You put it on the chair. On the way home you hear the music for a long time. “I didn’t like the look of the fish, anyway,” says {B}. That’s its way of holding a door open for you. -> end ; happy-5 ; tr+4 ; log:They put you behind a pillar at a wedding. You left the present on the chair and went home.
`});

/* ---- the village's weapon ---- */
B.add('*','world','w_order1',{t:'An order with a red stamp',i:'📜',a:[12,60],need:'home&ninja&!kage',pr:3,p:'The {Kage}’s office',d:'You’re to go and sit on a hill for three days. You aren’t supposed to do anything. That’s what’s wrong with it.',b:`
# start
“There are negotiations at the border,” says {boss}. “They want our well. It’s OUR well. I’d like you to sit on the hill above the tent. For three days. Where they can see you.”
“And what do I do there?”
“Nothing.”
“In a cloak?” you ask. “Or in the other cloak?”
There’s a pause. {^boss} at least has the decency to look out of the window. “If the wind happened to blow a little red,” says {boss}, “I wouldn’t mind.”
“A scarecrow,” says {B}. “We’re a SCARECROW.”
> Obey. It’s only sitting. => You sit. You let it glow a bit. Down there you can see their hands shake when they sign. {^v} keeps its well. Nobody was hurt. On the way home a boy on the other side of the border sees you and wets himself. You think about that for longer than about the well. -> end ; rep+6 ; ryo+3000 ; tr-3 ; happy-3 ; keep:obeyed ; log:You sat on a hill for three days, so that somebody down there would sign.
> “I’ll go. But I’ll sit IN the tent. At the table. With a name card.” => {^boss} looks at you for a long time. Then there’s a rustle of paper, and somebody actually writes a name card. In the tent they stare at you for an hour. Then their clerk asks if you play chess. You lose badly. On the third day they share the well. “You cheated at losing,” says {B}. -> end ; rep+5 ; tr+4 ; stat:intelligence+1 ; happy+5 ; keep:bargained ; log:They wanted you on a hill as a scarecrow. You sat at the table instead and lost at chess.
> “No. I’m not a flag that you hang out.” => It gets very quiet. “It wasn’t a question,” says {boss}. “I know,” you say. “It was an answer.” You’re taken off the mission list for half a year. You repair roofs. You’re really good at it, by the end. Down at the border there’s a scuffle, and two people get broken arms. Nobody says that it’s your fault. They tell you about it, though. -> end ; rep-5 ; tr+6 ; stat:willpower+2 ; keep:resisted ; log:They wanted you on a hill as a scarecrow. You said no and mended roofs for half a year.
`});
B.add('*','world','w_order2',{t:'The bridge at Kōri Pass',i:'🌉',a:[14,60],need:'home&chunin&!kage&did_w_order1&pw2',pr:2,p:'A tent with maps',d:'There’s a red cross on the map, and next to it a number. Two hundred. You’re the pencil.',b:`
# start
“There’s a bridge,” says {boss}. “There are two hundred of them on the other side. They’ll come over tomorrow morning. If the bridge weren’t there...” The pencil taps on the cross. “...and if whoever’s on it weren’t there, either, that’d be a month’s peace.”
“Without me there’d be a fight.”
“Without you I’d lose sixty people. I’ve got the list here. I know all of their names.” {^boss} isn’t a monster. There are dark rings under those eyes. That’s what makes it so difficult.
[obeyed:“You’ve always been reasonable,” says {boss}.|resisted:“I know that you can say no,” says {boss}. “I’m asking all the same.”|“I’d go myself,” says {boss}. “If it would help.”]
> Go at night, while it’s empty. Take the bridge, not the people. => You’re alone with it, and with a hundred feet of good old wood. “Shall we?” “We shall.” It makes a splendid noise. In the morning two hundred people are standing on the other side, looking at the river. One of them takes off his boots and starts to fish. {^boss} counts the list three times. It’s all still there. -> end ; rep+7 ; tr+5 ; heal+4 ; keep:bridge_empty ; log:They wanted the bridge and everybody on it. You took the bridge. At night, when it was empty.
> Do as you were told. In the morning. => There’s fog. You don’t see them. You only see the bridge, and then you don’t see that any more, either. You do hear them. Sixty names stay on the list. Afterwards you’re given a medal, and the box closes with a very soft click. You hear that click for years. “I’ve done that, too,” says {B}. “Because I had to.” It doesn’t say it to hurt you. -> end ; rep+10 ; ryo+12000 ; trauma+22 ; happy-12 ; tr-4 ; keep:bridge_done ; log:There was a bridge in the fog. You did as you were told.
> “I’m taking the beast off the table. I’ll go as one of the sixty.” => “That’s idiotic,” says {boss}. “Yes,” you say. You stand in the front row, with a number like everybody else. It’s a long, wet, miserable morning. In the end it’s eleven, not sixty. You carry four of them back yourself. Somebody next to you whose name you don’t know offers you half a pear. He doesn’t look to see if he’s touching you. -> end ; rep+3 ; tr+2 ; hp-15 ; stat:willpower+2 ; happy+2 ; keep:bridge_row ; log:They wanted you as a weapon. You stood in the front row like the others.
`});
B.add('*','world','w_order3',{t:'A question from the council',i:'🪑',a:[18,99],need:'kage',pr:3,p:'Your office',d:'You’re the {Kage}, and you’re the village’s weapon as well. Today somebody’s noticed that that’s practical.',b:`
# start
“It would only be a signal,” says the oldest one on the council. “You’d stand at the border. In your hat. And then you’d... be yourself a little.”
“You want me to threaten them with me,” you say.
“You’d have to give yourself the order, of course,” says the oldest. He’s brought the form.
Inside you {B} is laughing so hard that your tea’s shaking.
> Sign it. And then refuse it, in writing, as your own subordinate. => You fill in both parts. You stamp both parts. You give yourself a warning. The oldest one takes the whole pile and files it, because everything’s in order. He never asks again. -> end ; happy+9 ; tr+5 ; rep+2 ; log:The council wanted you to use yourself as a weapon. You refused your own order in writing.
> Go to the border. In your hat. With a picnic. => Their leader’s so taken aback that he sits down. You eat rice balls. You say who you are, and what you’ve got inside you, and that you’d prefer never to need it. “Me too,” he says with his mouth full. That’s the entire treaty. It holds. -> end ; rep+8 ; tr+3 ; happy+5 ; log:The council wanted a threat at the border. You took a picnic.
> Do it. A bit red, on the horizon. => It works at once. It always does. There’s a very quiet letter with a very polite signature. You keep it in a drawer. You notice that, since then, your own guards have been standing half a pace further away. -> end ; rep+5 ; ryo+8000 ; tr-4 ; happy-5 ; log:The council wanted a threat at the border. You were the threat.
`});

/* ---- the others who carry one ---- */
B.add('*','world','w_gaara',{t:'Somebody who doesn’t sleep',i:'⏳',a:[8,40],yr:[70,77],need:'host_shukaku',pr:5,p:'A roof in the desert',d:'You’re in Suna on an errand, and you can’t sleep. There’s somebody up there who can’t, either.',b:`
# start
He’s sitting on the edge of the roof with his arms folded. He’s got red hair and dark rings round his eyes. There’s sand creeping round his feet like a cat.
Inside you {B} has lifted its head. “Oh, no,” it says. “Not HIM.” It doesn’t mean the boy.
?!y75| “Go away,” says Gaara. “Or don’t. It tells me to kill you either way.”
?y75| “You’re up late,” says Gaara. There’s a big hat lying next to him. He looks at your stomach, not rudely. “Both of you.”
> Sit down. Not too close. => For an hour neither of you says anything. Then he says, “What does yours say to you?” Nobody’s ever asked you that. Nobody else could have. -> talk20
> “Mine says yours is an idiot.” => The sand stops. For a moment you think that you’re about to die. Then something happens at the corner of his mouth that hasn’t had much practice. “Mine’s said something about yours, too,” says Gaara. “I won’t repeat it.” -> talk20 ; happy+4
# talk20
“Mostly it complains,” you say. “And yours?”
?!y75| “It says my mother’s name.” He looks out over the dunes. “When I sleep, it eats a piece of me. So I don’t sleep.” He says it the way other people tell you about their homework. [stay:You tell him about Suzu. How she tested you with one finger. He listens as if you were telling him about the moon.|“Is there anybody who isn’t afraid of you?” he asks. You think about it. You say a name. He repeats it, to find out how it tastes.]
?y75| “It used to say terrible things. It still does. But now I’ve got so many people who say something else.” He looks down at his town. It’s asleep. “It’s hard to hear it over them.”
> Offer to keep watch for an hour. So that he can shut his eyes. => He stares at you. He doesn’t trust it. He doesn’t trust it for so long that it’s nearly light. Then his head falls forward, only for a few minutes, and the sand lies down round both of you like a wall. When he wakes up, he’s more frightened than you’ve ever seen anybody be. And then, slowly, he isn’t. -> end ; heal+5 ; happy+5 ; tr+2 ; keep:metgaara ; do:metgaara ; log:On a roof in Suna you met somebody who carries one as well. You kept watch for him for an hour.
> Swap addresses. => You write to each other. His letters are very short. The first one says: “Today somebody gave me a cactus. What does one do.” You send back two pages. -> end ; happy+7 ; keep:metgaara ; do:metgaara ; log:On a roof in Suna you met somebody who carries one as well. He writes very short letters.
`});
B.add('*','world','w_b',{t:'The man with eight swords',i:'🎤',a:[12,80],yr:[63,99],need:'host_gyuki',pr:4,p:'A waterfall in the clouds',d:'You heard him before you saw him. So did everybody else within three miles.',b:`
# start
“Yo! Who’s that on the mountain trail? Walking so stiff with a nine-foot... frail... no. Wait.” He licks his pencil. “Whale. Snail.”
That’s Killer B. Everybody’s told you that he’s the best there is. Best at being two.
“DON’T encourage him,” says a very deep voice, which isn’t yours, and isn’t his either. You hear it in your bones.
“Oh,” says {B}. “It’s the octopus.”
“OX,” says the deep voice.
B looks at you over his sunglasses. All at once he isn’t funny at all. “You’re holding it like a hot pan,” he says. “Yo.”
> “How did you do it? The two of you?” => “Same as with anybody,” says B. “Showed it my worst first. Then it showed me its.” He holds out his fist. “Everybody wants to win against their beast. You want to win against your brother, too? You’d have to sit next to him at dinner.” -> end ; tr+7 ; stat:willpower+2 ; keep:metb ; log:Killer B says you’re holding it like a hot pan.
> Bump his fist. => It hits you like a wave: a small boy in the rain, a pair of horns, somebody he loved with a knife in his hand. And he’s seen yours. The well, or the road, or whatever you never tell anybody about. He takes off his glasses and wipes them for a long time. “Heavy,” he says. He doesn’t rhyme it with anything. -> end ; tr+5 ; heal+8 ; keep:metb ; log:You bumped fists with Killer B. Now each of you knows the other’s worst day.
> Answer him in rhyme. => You give it everything you’ve got. There’s an awful silence. A goat walks off. “That was TERRIBLE,” says {B}. “That was TERRIBLE,” says the ox. B’s got tears in his eyes. “Finally,” he says, “somebody who UNDERSTANDS.” -> end ; happy+12 ; tr+4 ; keep:metb ; log:You rhymed with Killer B. The goat left.
`});
B.add('*','world','w_yugito',{t:'Blue fire',i:'🔵',a:[12,60],yr:[62,77],need:'host_matatabi',pr:4,p:'An inn in the mountains',d:'There’s one free seat, and the woman next to it has got a cat on her lap that isn’t quite there.',b:`
# start
“That seat’s taken,” says the woman. She’s got a long fair plait and a very straight back. Then she looks at your stomach, and puts her bag on the floor. “No. It isn’t.”
Yugito Nii eats her soup as if it were a report.
“How old were you?” she asks after a while.
?how_birth| “I hadn’t got a name yet.”
?!how_birth| “Older than you, I suppose.”
“Two,” says Yugito. “They locked me up with her until one of us gave in.” She scratches the cat that isn’t there behind the ear. Blue sparks fly. “It took years. She likes good manners. I had to learn how to knock.”
> “How do you knock?” => She shows you. You don’t go in and call out. You stand at the door, and you say who you are, and you wait. You try it that very evening. There’s a long silence down there. “...Who IS that?” asks {B}, quite confused. “It’s me.” “Since when do you KNOCK?” But it says come in. -> end ; tr+8 ; keep:metyugito ; log:Yugito Nii has taught you to knock before you go in.
> “Doesn’t it make you angry?” => “Every day at six,” she says. “For ten minutes. Then I’ve got things to do.” She really does mean it. She lends you her place by the window at six, and the two of you are angry together for ten minutes, side by side, with tea. It does you an enormous amount of good. -> end ; heal+8 ; keep:metyugito ; log:Every day at six Yugito Nii is angry for ten minutes. You joined her.
`});
B.add('*','world','w_fu',{t:'A hundred friends',i:'🪲',a:[10,40],yr:[72,77],need:'fu',pr:4,p:'A waterfall near Taki',d:'Somebody’s just jumped off it. Now she’s flying.',b:`
# start
“Hi! I’m Fū! Are you a friend? I’ve got eleven. I want a hundred!”
She’s got green hair and orange eyes, and two wings that weren’t there a moment ago. She lands on your foot.
“You’ve got one, too!” she shouts. “I can SMELL it! What’s it called? Is it nice? Mine’s nice. It calls me Lucky Number. They never let me out, I’ve climbed over the wall, don’t tell anybody. Are you twelve?”
“Twelve what?”
“Number twelve!”
“She’s LOUD,” says {B}. It sounds as if it were looking for a cushion. But it’s come right to the front to hear better.
> “I’m twelve.” => She’s got a list. It’s quite greasy. She writes you down, with a star, because you’re the first one who’s got one, too. Then she takes you by the wrists and jumps off the waterfall again. You scream all the way down. So does {B}. -> end ; happy+14 ; keep:metfu ; log:You’re number twelve on Fū’s list of a hundred friends.
> “Aren’t they afraid of you?” => “Of course,” says Fū. “They’ll get over it! I just stay until they do.” She thinks. “The longest took three years. He’s number four.” You’ve never thought of it like that: that you could simply stay longer than the fear does. -> end ; happy+8 ; stat:willpower+2 ; keep:metfu ; log:Fū wants a hundred friends. She just stays until they stop being afraid.
`});
B.add('*','world','w_utakata',{t:'Bubbles',i:'🫧',a:[12,60],yr:[70,77],need:'host_saiken',pr:3,p:'A riverbank, nobody’s country',d:'There’s a soap bubble floating over the road. It’s as big as a cow, and it’s not in any hurry.',b:`
# start
He’s lying on the bank in a blue robe, blowing them out of a pipe. He doesn’t get up.
“If they’ve sent you from Kiri, I’m not here,” says Utakata. “If they haven’t, I’m still not here.”
“I’ve only got a stone in my shoe,” you say.
He looks at you. He looks a bit more closely. “Oh, dear,” he says. “You’re one as well.”
“Tell him sorry from me,” says something soft and slippery in the background. “What for?” asks {B}. “I don’t know,” says the voice. “Just in case.”
> “Why did you run away?” => He blows one for a long time. You can see the river in it, upside down. “My master tried to take it out of me,” he says. “I thought that he wanted me dead. Now I’m not sure any more. I think that he may have wanted me free.” It bursts. “You ought to ask people such things while they’re alive.” -> end ; keep:metutakata ; stat:intelligence+1 ; heal+3 ; log:Utakata lies by a river and blows bubbles. He once didn’t ask somebody something in time.
> Lie down in the grass as well. => You lie there till the evening. Not a single sensible sentence is spoken. It’s the first afternoon in years on which nobody wants anything from you. “Same time next year,” says Utakata. “I won’t be here.” -> end ; happy+9 ; heal+5 ; keep:metutakata ; log:You spent a whole afternoon doing nothing, with Utakata, who wasn’t there.
`});
B.add('*','world','w_iwa',{t:'Two old men and one road',i:'♨️',a:[12,60],yr:[62,77],need:'host_kokuo&host_songoku',pr:3,p:'The mountain road',d:'There are two old men walking along it, a hundred paces apart. They haven’t spoken to each other since the war.',b:`
# start
The one in front is short and red-bearded, and he’s cross. The one at the back is a giant in red armour, with steam coming out of it.
“Tell HIM,” says Rōshi, “that he’s walking too close.”
You go back a hundred paces. “You’re walking too close,” you say.
“Tell him,” says Han, “that he’s walking too slowly.”
“They’re in love,” says {B}. “No,” you say. “They’re just the only ones who’ve got one, in their village.” “That’s what I said,” says {B}.
> Go back and forth. All day. => You walk that road eleven times over. At some point you start to change the messages a little. “He says it’s a nice evening.” “...Tell him he’s right.” When it gets dark, there are fifty paces between them. “You’re a liar,” says Rōshi to you in parting. “Come again.” -> end ; happy+9 ; stat:stamina+1 ; keep:metiwa ; tr+2 ; log:You carried messages between Rōshi and Han for a whole day. You didn’t get all of them right.
> “What happened between you?” => They both answer at the same time, a hundred paces apart. “He knows!” “He KNOWS!” Then there’s silence. “Do you know what it was?” Han asks after a while, quite softly, through all that steam. “I’ve forgotten.” You don’t dare to tell him that you saw it in Rōshi’s face: so has he. -> end ; heal+4 ; keep:metiwa ; stat:intelligence+1 ; log:Rōshi and Han haven’t spoken since the war. Neither of them remembers why.
`});
B.add('*','world','w_yagura',{t:'Nobody at home',i:'🌫️',a:[12,60],yr:[53,72],need:'host_isobu',pr:3,p:'The harbour in the mist',d:'The Mizukage’s the size of a child. He’s got a flower on his staff. He’s looking right through you.',b:`
# start
You’re carrying a letter. You’re led through a hall in which nobody’s talking. Yagura’s sitting on a chair that’s far too big for him.
“Thank you,” he says. His voice is friendly. Everything about him is friendly. It’s like a lamp in a house where nobody lives.
Inside you {B} takes a step back. “Don’t look at his eyes,” it says. You’ve never heard it whisper before. “There’s a light on in there. But the one who’s switched it on isn’t him.”
Yagura takes the letter. His hand touches yours, and for a moment there’s something there. Very far down. Somebody hammering on glass.
“Is there anything else?” asks the friendly voice.
> Hold on to the hand. Just for a moment longer. => “I heard you,” you say, very quietly. Nothing moves in that face. But a single tear runs down it, quite by itself, past the friendly smile, and he doesn’t notice it. Then the guards take you out. You write down everything that you saw, and send it to three different people. One of them believes you. -> end ; trauma+5 ; rep+3 ; tr+4 ; keep:metyagura ; log:Yagura smiled at you in a friendly way. Somebody was hammering on the glass behind it.
> Bow. Leave. As fast as you can. => You only breathe out when you’re on the ship. “That’s what it’s like,” says {B} after a long time, “when somebody else is driving.” You’ve often argued with it about who’s in charge. You don’t argue about it that evening. -> end ; tr+6 ; trauma+3 ; keep:metyagura ; log:Yagura smiled at you in a friendly way. There was a light on, and nobody was at home.
`});

/* ---- whose place you took ---- */
B.add('*','world','w_oldnaruto',{t:'“You’ve got what I’d have had”',i:'🍜',a:[12,60],yr:[73,99],need:'oldnaruto&meant',pr:6,p:'The noodle stand',d:'Somebody told {old}. He’s been sitting there for an hour with a full bowl. He’s NEVER got a full bowl.',b:`
# start
“So it was supposed to be me,” says {old}.
He’s not shouting. That’s how you know that it’s serious.
“My dad, or somebody, they had it all set up. And then you got it. And I ran round the village for years going LOOK AT ME, and it was YOU they should’ve looked at. But they did look at you. Like that.” He pokes his noodles. “I saw it. I was too busy being loud.”
“I never knew if I ought to tell you,” you say.
“It kind of stinks,” says {old}. “I’d have been super strong, you know?”
> “You’d have been super lonely.” => He puts down his chopsticks. “I WAS super lonely,” says {old}. “So we both got that bit.” He pushes his bowl into the middle. He’s never shared a bowl before with anybody in his life. “I’m still going to beat you to Hokage,” he says with his mouth full. “WITHOUT one.” -> end ; happy+10 ; heal+5 ; bond:OLD+15 ; log:The one who should have been the host shared his noodles with you.
> “Do you want it?” => He thinks about it. Properly. You can hear it working. “No,” says {old} finally. “It’d be like taking somebody’s dog.” In there somebody’s gone up like a rocket. “DOG?!” “Did it say something?” asks {old}. “It says thank you,” you say. -> end ; happy+9 ; tr+3 ; bond:OLD+12 ; log:You offered it to the one who should have had it. He said it’d be like taking somebody’s dog.
> “You’ve got no idea what it’s like.” => “Then TELL me!” shouts {old}, and now he does stand up, and his stool falls over. “I’ve been sitting here for an HOUR so that you’ll tell me!” You’ve been prepared for everything but that. You tell him until they put the chairs up. -> end ; heal+9 ; bond:OLD+14 ; log:The one who should have been the host sat there for an hour so that you’d tell him what it’s like.
`});
B.add('*','world','w_oldkushina',{t:'What to do about the hiccups',i:'🧺',a:[8,60],yr:[62,99],need:'oldkushina&did_c4',pr:6,p:'{old}’s kitchen',d:'She carried it for fourteen years. There are things that aren’t in any scroll.',b:`
# start
“Sit,” says {old}. “Eat. I’ve made a list.”
It’s a very long list. It’s got soup on it.
“One. When it’s in a mood, sing. Badly. It can’t concentrate on being evil when somebody’s singing badly, ya know. Two. Hiccups. Do you get those? With the sparks? Drink something upside down. Three.” She’s lost her place. “Three is just ‘hug’. I don’t know if I meant you or it.”
“What is this WOMAN doing?” asks {B}. It sounds panicky.
> Ask her what she was most afraid of. => She turns off the stove. “That one day I’d hurt somebody small,” says {old}. “And that everybody’d say, well, what did you expect.” She pushes the bowl over to you. “So I decided that everybody should expect SOUP from me. It takes about ten years. Start early.” -> end ; heal+8 ; stat:willpower+1 ; bond:OLD+12 ; log:The one who carried it before you has made a list. Number three is “hug”.
> “Three. Both, I think.” => She’s round the table before you’ve finished the sentence. She smells of leeks and washing powder. It’s a hug that you can’t get out of, and you do try, for the look of the thing. In there nobody says a word. But it’s got very warm. -> end ; happy+12 ; heal+6 ; tr+3 ; bond:OLD+14 ; log:The one who carried it before you has made a list. Number three is “hug”.
`});
B.hook('metgaara',function(){var n=npc('char_gaara_kazekage');n.met=n.met||1;if(!n.mt)n.mt={how:'on a roof at night',y:curYear()};n.rel=clamp((n.rel||0)+20,-100,100);return '';});
})();
