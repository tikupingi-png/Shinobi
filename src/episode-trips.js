/* ---------- Quiet years: trips (episode-trips.js) ----------
   Ten places, each with its own small story and somebody you meet again: there, or at your own gate years later.
   Foreign villages only in peace and only when your village gets on with them (worldmap.js). See episode.js for the script. */
(function(){
var E=EPISODE;
E.folk({momo:{n:'Yuzuki'},bansho:{n:'Bansho'},mio:{n:'Mio'},tatsu:{n:'Tatsu'},gantetsu:{n:'Gantetsu'},lucky:{n:'Lady Lucky'},shiori:{n:'Shiori'},twins:{n:'Kinu and Kane'},ranmaru:{n:'Ranmaru'},botan:{n:'Granny Steam'}});
function abroad(v,from,not){return function(){var y=curYear();
  if(S.village===v||S.village==='village_none'||y<from||E.BASE.war()||(not||[]).some(function(r){return y>=r[0]&&y<=r[1];}))return false;
  return ['Hostile','At war'].indexOf(wdStatus(v)[0])<0;};}

E.add('leaf',{kind:'trip',i:'🍃',gap:5,when:abroad('village_konoha',8,[[78,80]])},[
{t:'The tree that isn’t for climbing',a:[10,70],p:'Konohagakure',d:'You’re off to Konoha with a letter. It’s supposed to be very green there. And very polite.',b:`
# start
Konoha smells of leaves, and of frying. You’ve got a letter for the archive, and an hour to spare.
[kage:Your guards are three trees behind you and think you haven’t noticed.|A gate guard has written your name on a list. He’s spelt it wrong, very neatly.]
In the middle of a small square there’s a crooked old tree with a fence round it. On the fence there’s a sign: THIS TREE IS NOT FOR CLIMBING.
In the tree sits a girl.
> “Can’t you read?” => “I WROTE it,” says the girl. She’s about ten. “It’s so that nobody else comes up.” -> up ; happy+2
> Climb up. => “Finally,” says the girl and moves over. “It’s taken you people years.” -> up ; keep:climbed ; bond:@momo+5
# up
She’s called Yuzuki. She’s got a notebook. In it is a map of Konoha, but only the things that aren’t on any map.
“Bench where Mr. Abe cries on Thursdays. Dog who’s frightened of cats. Hole you can hear the bathhouse through.”
She looks at you. She’s got her pencil ready. “What have you got? At home? It’s got to be REAL.”
> Tell her about the best hiding place in {V}. => You’ve never told anybody that one. She draws it in at the edge of the page, beyond the wall, with an arrow: VERY FAR. -> letter ; keep:hiding ; bond:@momo+8
> “We haven’t got anything like that.” => She shuts the notebook, full of pity. “You’ve just not LOOKED,” says Yuzuki. That hits you harder than it ought to. -> letter ; keep:notlooked
# letter
“What’s that?” asks Yuzuki.
Your letter. You were supposed to be there half an hour ago.
“The archive’s shut on Tuesdays,” she says. “They don’t tell anybody. But I know which window.”
> Through the window. => It’s a very small window. You get stuck. From inside, an old archivist looks at the top half of a guest from {V}. “There’s a door,” he says. “It’s Wednesday.” -> late ; happy+4 ; keep:window
> The door. Properly. => It IS shut. Yuzuki hums a little. Then an old archivist opens it from inside, on a chain, and takes the letter with two fingers. “I heard the humming,” he says. “I’m on her map as well.” -> late ; keep:door ; happy+3
# late
In the evening she walks you to the gate. She tears a page out of her notebook.
It’s Konoha. But there’s only one thing drawn on it: a crooked tree, with two stick people in it.
“So that you find it again,” says Yuzuki.
> “Next time you come to me.” => “How far is it?” She counts on her fingers. “I’ll be thirteen at the earliest,” says Yuzuki. She writes that down as well. -> end ; happy+5 ; bond:@momo+12 ; keep:invited ; item:A map with one tree on it=From Yuzuki, in Konoha. There are two people in the tree. ; log:In Konoha you sat in a tree that isn’t for climbing, with a girl called Yuzuki.
> Draw something in at the edge: yourself, waving. => She looks at it critically. “You’re not that tall,” she says. She folds it up very small and puts it in her shoe, where the important things go. -> end ; happy+5 ; bond:@momo+12 ; keep:drew ; item:A map with one tree on it=From Yuzuki, in Konoha. There are two people in the tree. ; log:In Konoha you sat in a tree that isn’t for climbing, with a girl called Yuzuki.
`},
{t:'Somebody’s in your tree',a:[15,85],p:'{V}',d:'The gate guard’s put out. There’s a visitor from Konoha, and she’s got a list of questions about his hat.',b:`
# start
You find her where nobody else would have looked.
[hiding:In the best hiding place in {V}. The one you only ever told one person.|On the highest roof in {V}. She’s got her legs dangling over the edge and a notebook on her knee.]
“You’re not THAT much taller,” says Yuzuki. She’s grown up in the middle and nowhere else. “I’m a mapmaker now. A real one. With a stamp.”
> “What are you doing here?” => “Looking,” says Yuzuki. “[notlooked:You said you hadn’t got anything. I’ve been cross about that ever since.|I’ve had this corner of the page empty since I was ten.]” -> look ; bond:@momo+4
> Climb up next to her. => She moves over without looking. It’s the same move. You’d know it anywhere. -> look ; bond:@momo+6 ; happy+3
# look
She only wants the real things. So you walk through {V} with her for a whole day, and halfway through you notice something.
You’ve lived here your whole life. And you’ve just gone right past a door you’ve never seen before.
[PAR:“And here?” asks Yuzuki. That’s where {PAR} always waited for you. You’d never thought of it as a place.|“And here?” asks Yuzuki. That’s where you always wait when you don’t want to go home. You’d never thought of it as a place.]
> Show her where you once cried. => She draws it in, very small. She doesn’t write anything next to it. “That’s a good one,” says Yuzuki. -> map ; heal+8 ; bond:@momo+8 ; keep:cried
> Show her where it smells best. => It’s behind the bakery, at four in the morning, by the grating. You sit there until five. The baker gives you the crooked ones. -> map ; happy+6 ; bond:@momo+8 ; keep:bakery
# map
In the evening the page is full. {V}, all of it, and not one single thing on it that would be of any use in a war.
“They’ve asked me to draw the other kind too,” says Yuzuki. “With the gates. I said I couldn’t find any.”
She stamps it. She gives it to you.
> Hang it up at the gate, where everybody can see it. => For weeks people stand in front of it, laughing, and pointing, and going quiet. Then they start writing things in. By autumn you can’t see any paper. -> end ; happy+8 ; rep+3 ; bond:@momo+15 ; log:Yuzuki from Konoha drew {V}: only the things that aren’t on any map. It hangs at the gate now.
> Keep it. Give her yours back, the one with the tree. => She unfolds it. She looks at it for a long time. “I wasn’t any good at trees,” says Yuzuki. But she puts it in her shoe. -> end ; happy+8 ; heal+6 ; bond:@momo+18 ; drop:A map with one tree on it ; item:A map of what matters=Your village, drawn by Yuzuki. No gates on it anywhere. ; log:Yuzuki from Konoha drew {V}: only the things that aren’t on any map.
`}]);

E.add('sand',{kind:'trip',i:'🏜️',gap:5,when:abroad('village_suna',8)},[
{t:'The man who sells shade',a:[10,75],p:'Sunagakure',d:'Suna in high summer. Everybody told you not to. You’ve got a hat. It isn’t going to be enough.',b:`
# start
You last until ten in the morning. Then the street’s gone wavy, and somebody pulls you by the collar under a piece of striped cloth.
“That’ll be two ryō,” says a boy. “For the shade.”
He’s about fourteen, thin as a tent pole, and he’s holding the cloth up himself. With both arms. He’s the shop.
> “You’re selling SHADE?” => “Do you want to give it back?” says the boy. You don’t. -> shade ; happy+2
> Pay ten. => He looks at it. He holds the cloth a bit higher. “That’s the luxury shade,” says the boy. -> shade ; ryo-10 ; bond:@bansho+5 ; keep:paid
# shade
Bansho. He’s got a plan. This is one cloth. With the money he’ll buy a second cloth. And one day the whole street, from the wall to the well, so that his grandmother can walk to the market.
“She hasn’t been out by day for six years,” says Bansho. “She says she’s forgotten what colour it is.”
His arms are shaking. He’s been standing like that since sunrise.
> Take one of the corners. => Now there are two of you. It goes twice as far. By noon you’ve got nine people under it, and a donkey. -> storm ; stat:stamina+1 ; keep:held ; bond:@bansho+8
> “Why don’t you use poles?” => He looks at you. He looks at his arms. “Four YEARS,” says Bansho in a dull voice, “I’ve been doing this.” -> storm ; happy+4 ; stat:intelligence+1 ; keep:poles ; bond:@bansho+8
# storm
Around three the horizon goes brown. Everybody’s running. Shutters bang.
“Sandstorm,” says Bansho. And he runs the wrong way. “She’s on her OWN!”
> Run after him. => You can’t see your own feet. You hold on to each other by the striped cloth, one at each end, and that’s how you find the door: he finds it with his nose. -> granny ; stat:willpower+1
> “Under the cloth! Both of us!” => You go through the storm like a striped caterpillar with four legs. Two of them are yours. Something bites you. It’s the donkey. He’s come too. -> granny ; happy+4 ; keep:donkey
# granny
The grandmother’s sitting in the dark, quite calm, with a pot of tea and a pair of eyes that take you in within one second.
“Guests,” she says. “And you bring them in THIS?” The storm rattles at the shutters for three hours. She tells you about when there was a river here. She’s lying. You don’t mind a bit.
When it’s quiet, the sun’s low. Everything outside is red gold, new, with not one single footprint in it.
“Oh,” says the grandmother in the doorway. “THAT colour.”
> Hold up the cloth. From here to the well. => You and Bansho, one corner each, walking sideways. She goes underneath like a queen, in slippers. It’s ninety steps. It takes half an hour. Nobody charges anybody anything. -> end ; happy+7 ; heal+8 ; bond:@bansho+15 ; keep:queen ; item:A strip of striped cloth=It gives about two ryō’s worth of shade. ; log:In Suna you held up a piece of shade so that somebody’s grandmother could walk to the well.
`},
{t:'From the wall to the well',a:[15,90],p:'Sunagakure',d:'A parcel from Suna. In it there’s a strip of striped cloth and a sentence: “You left your corner.”',b:`
# start
You’ve got your hat on. You don’t need it.
You stop at the wall, because you think you’ve taken a wrong turning. It’s cool here. It’s striped.
The whole street. From wall to well. Blue, red, yellow, sails from one roof to the other, and underneath: children, dogs, a shogi game, a donkey.
“Two ryō!” calls somebody. He’s got a beard now. It doesn’t suit him.
> Hand him two ryō. => He bites one. “You’ve got OLD,” says Bansho, and squeezes you until your hat falls off. -> walk ; ryo-2 ; happy+5 ; bond:@bansho+6
> “I’ve got a corner here.” => “It’s reserved,” says Bansho. He takes you there. There’s a hook in the wall, with nothing hanging on it, and under it there’s your name, spelt wrong. It’s the only gap in the entire street. -> walk ; happy+6 ; bond:@bansho+8 ; keep:corner
# walk
You walk down it together, all ninety steps.
“She went every day,” says Bansho. “To the end. To the market, and back, and she’d complain about the melons. Every single day for [a30:six|three] years.”
You notice he’s saying “went”.
“She sat over there when it stopped. In the shade. She’d got a melon on her lap. She’d just beaten the price down.”
> “What colour was it?” => He knows straight away what you mean. “Red gold,” says Bansho. “It had just rained dust. She’d seen it.” -> table ; heal+8 ; bond:@bansho+8
> Say nothing. Walk slower. => At the well there’s a chair. Nobody’s sitting on it. Somebody’s put a melon there. -> table ; heal+6
# table
You’re given a stool. You’re given tea. You’re given a grandchild to hold, quite without warning.
“That’s Two-Ryō,” says Bansho. “She’s got a proper name too, but nobody uses it.”
She’s got hold of your nose. Above you the sails breathe in and out. The light comes down in stripes, blue, red, yellow, and everybody’s got a different colour face, and nobody’s in a hurry. Out there beyond the wall it’s hot enough to fry a lizard.
[sand.poles:“POLES,” says Bansho suddenly and hits his forehead with his hand. “Four YEARS I stood there!” He tells that to everybody, it turns out. You’re famous here for having once thought of a pole.|sand.held:“Every time I put up a new one,” says Bansho, “I’ve needed somebody for the other corner. I always say: that’s how it began. With a complete stranger.”|“People ask me who had the idea,” says Bansho. “I say, my arms did.”]
> “Do you still charge?” => “Two ryō,” says Bansho. “If you’ve got them.” There’s a bowl by the wall. Some people put something in. Some people take something out. Nobody watches. -> hang ; happy+4 ; heal+4
> Hold up Two-Ryō so that she can touch the cloth. => She gets hold of the blue. She won’t let go again. “That’s hers, then,” says Bansho, and gets out the needle. -> hang ; happy+5
# hang
You’ve still got it. The strip, from the storm. You’d never thrown it away, and you never knew why you hadn’t.
Bansho holds the ladder.
> Hang it up. In the gap. => It’s far too short. It covers about one cat. A cat comes, sits down underneath it, and looks at you both as if it had been waiting for years. -> end ; happy+9 ; heal+10 ; bond:@bansho+18 ; drop:A strip of striped cloth ; log:In Suna there’s shade now from the wall to the well. A cat’s sitting under your corner.
> “It isn’t finished yet, then.” Put it back in your pocket. => Bansho thinks. Then he grins right through that terrible beard. “No,” he says. “Then you’ll have to come again.” The gap’s still there. It’s kept very clean. -> end ; happy+9 ; heal+8 ; bond:@bansho+18 ; keep:gapped ; log:In Suna there’s shade now from the wall to the well. Except for one corner. That one’s yours.
`}]);

E.add('mist',{kind:'trip',i:'🌫️',gap:5,when:abroad('village_kiri',8,[[52,77]])},[
{t:'Lost and found',a:[10,75],p:'Kirigakure, probably',d:'In Kiri’s fog people lose all kinds of things. There’s an office for it. You need the office.',b:`
# start
You’ve lost your bag. And your guide. And, strictly speaking, Kirigakure: you can hear it all round you, but you can’t see it.
A bell rings, ding, and a lantern comes out of the white. Underneath there’s a woman in a very long coat.
“Lost Property,” says the woman. “What have we lost?”
> “My bag.” => “We’ve got nine bags, forty umbrellas, and a groom,” she says. “Come along. Hold on to the string.” -> office
> “I’m not lost. I’m here. Everything ELSE is lost.” => She lifts the lantern and looks at you with interest. “That’s what the groom said,” says the woman. -> office ; happy+3 ; keep:cheeky
# office
The office of Mrs. Mio is as big as a barn. Shelves up to the ceiling. Everything’s got a label. ONE SHOE, LEFT. ONE SHOE, LEFT, OTHER ONE. LETTER, NOT SENT. TROMBONE.
On a bench sits the groom. He’s been there since Tuesday. “I went out for some air,” he says.
Your bag’s on shelf nine. But there’s something next to it. It’s got a label as well. A small jar with nothing in it.
“‘Voice’,” you read. “‘Fisherman’s, Pier 4.’”
> “You can’t lose a VOICE.” => “He did,” says Mio. “He called for his boy in the fog for three days. The boy came back. The voice didn’t.” -> choose ; keep:voice
> “Has anybody ever come to fetch that one?” => “No,” says Mio. “People don’t fetch the big things. They’re embarrassed. They come for umbrellas.” -> choose ; keep:fetch ; bond:@mio+4
# choose
“You could take one of them round,” says Mio. “If you’re walking that way anyway. I’ve only got two legs.”
The jar. The unsent letter. The groom.
> The groom. => His knees are wobbling. You take him by the sleeve through all that white, and there’s a house with a light on, and an old woman opens the door. An OLD woman? “That’s her mother,” breathes the groom. The bride’s sitting behind her in her dress, eating the cake, alone, from Tuesday. “You’ve got ONE sentence,” says the bride. He’s got a good one. You wait outside till you hear a fork being passed. -> back ; happy+6 ; keep:groom
> The letter. => It’s for Pier 2. A man with one gold tooth reads it in the doorway. It’s forty years old. He reads it again. “She said YES,” he says. “I thought she’d never answered.” He’s already got one arm in his coat. -> back ; happy+4 ; heal+5 ; keep:letter
> The jar. => He’s mending nets on Pier 4, and next to him there’s a boy who does the talking. You open the jar. There’s nothing in it, of course. The old man looks inside for a very long time. Then he looks at the boy and opens his mouth, and something comes out, like a gate that’s rusted shut. It’s the boy’s name. -> back ; heal+10 ; keep:jar
# back
“Well?” asks Mio.
You tell her. She takes the label off the shelf, crosses it out and puts it in a box. The box is nearly empty. She looks at the box for a bit.
“And you?” she says. “Have you lost anything else? I’ve got a feeling for that.”
> [mourning:“I don’t sleep.”|“Not that I know of.”] => She gives you a label with nothing written on it. “In case you think of it,” says Mio. “We’re open when it’s foggy.” It’s always foggy. -> end ; happy+3 ; heal+5 ; bond:@mio+15 ; item:An empty label=From Lost Property in Kirigakure. For when you think of it. ; log:In Kirigakure there’s an office for everything people lose in the fog. You did a delivery.
> “I was going to ask YOU that.” => It’s the first time she’s got nothing to say. She goes red under her lantern. “A sister,” says Mio at last. “A long time ago. She’s not on any shelf.” You write her name down on a label. You take it with you. -> end ; bond:@mio+22 ; keep:sister ; item:A label with a name on it=“Nagi.” Mio’s sister. Lost, long ago, in the fog. ; log:In Kirigakure there’s an office for everything people lose in the fog. You took a name along with you.
`},
{t:'Found',a:[15,90],p:'The road outside {V}',d:'It’s foggy in {V}. It’s hardly ever foggy here. And somewhere out there a bell goes: ding.',b:`
# start
You can’t see your own hand. Then there’s a lantern. Then there’s a very long coat.
“Lost Property,” says Mio. “I’m travelling. It’s got too quiet at home. They’re starting to look after their things.”
She’s gone grey. On her back there’s a crate with a label on it: THINGS PEOPLE HAVE STOPPED LOOKING FOR.
> “Have you found the groom’s other shoe?” => “They’ve got four children,” says Mio. “He isn’t allowed out for air.” -> tea ; happy+4
> Hang up your own lantern next to hers. => “That’s how you do it,” says Mio, satisfied. “With two of them people come by themselves.” -> tea ; bond:@mio+6 ; heal+3
# tea
You drink tea by the roadside. People do come. You don’t know where they come from. A man asks for a whistle. She’s got it.
[sister:“I asked about Nagi,” you say. “Everywhere I went. For years.” Mio’s cup stops in mid-air.|“I never told you,” says Mio. “I’m looking for something as well. My sister. Nagi. She went out for water when we were small.”]
[sister:“There’s a woman in the third valley with a ferry. She rings a bell when it’s foggy. Nobody ever told her to.”|You know a ferry in the third valley. The woman there always rings a bell in the fog. Nobody ever told her to. You say so. It goes very quiet.]
> “I’ll come with you.” => It’s a day’s walk. She doesn’t speak. She polishes her lantern with her sleeve the whole way, until there’s nothing left to polish. -> ferry ; bond:@mio+10
> “I’ll mind the crate. You go.” => She’s gone for four days. In that time you give out a whistle, two rings and somebody’s good mood. On the evening of the fourth there are two bells in the fog. -> two ; keep:minded ; happy+4
# ferry
You can hear it before you see it. Ding, across the water.
Mio puts her hand in her coat and takes out her own. Ding.
Over there it’s silent. Then: ding, ding, ding, faster and faster, and the splash of a pole.
> Turn round and look at the reeds for a while. => When you look again there are two old women standing up in a boat, which you’re not supposed to do. They’re wearing the same face. “She was only ever on the other SIDE,” says Mio. -> end ; happy+11 ; heal+14 ; bond:@mio+20 ; log:Mio from Lost Property found her sister. She’d been ringing the other bell all along.
# two
“She was only ever on the other SIDE,” says Mio. Next to her there’s somebody with the same face, dripping, laughing.
They empty out the crate at your table. The whole thing. By midnight there’s only one label left.
> Read it. => ONE AFTERNOON, it says, and your name. “You left it on shelf nine,” says Mio. “I’ve looked after it.” And then you remember it: all the white, the bell, the jar. You’d really lost it. You’d lost it completely. -> end ; happy+11 ; heal+14 ; bond:@mio+20 ; log:Mio from Lost Property found her sister, and gave you back an afternoon.
`}]);

E.add('cloud',{kind:'trip',i:'⚡',gap:5,when:abroad('village_kumo',8)},[
{t:'Two thousand steps',a:[10,70],p:'Kumogakure',d:'Kumo’s on a mountain. There’s a stairway up. Somebody’s waiting at the bottom who’d like a bet.',b:`
# start
“First time?” asks the boy at the foot of the stairs. He’s got arms like an ox and a tray of tea glasses. “Two thousand steps. Nobody does it without a rest. I’ve seen Jōnin cry on number nine hundred.”
[kage:He hasn’t recognised you. You’ve never been so happy.|You’ve got a rucksack, a stitch, and your pride.]
“I’m Tatsu. I carry the tea up. If you’re faster than me I’ll carry you down.”
> “And if you’re faster?” => “Then you carry the tea for a day.” He looks at your arms. He looks sorry already. -> climb ; keep:bet ; happy+2
> “I’ll walk with you. Slowly.” => “SLOWLY?” says Tatsu, as if you’d said something in a foreign language. -> climb ; keep:slow
# climb
At three hundred you’re still chatting. At seven hundred you’ve stopped. At nine hundred there’s a bench, with JŌNIN CRY HERE carved in it.
Tatsu’s got his tray on one hand, not one drop’s spilt. He’s singing. It’s disgusting.
> Sit down on the bench. Cry a bit. It’s tradition. => “Good, isn’t it?” says Tatsu, and sits down next to you. It turns out that he’s never sat here. He’s always only gone past. You can see the whole sea of clouds from here. -> rain ; happy+5 ; heal+4 ; keep:bench ; bond:@tatsu+8
> Keep going. On all fours if you have to. => You pass him at eighteen hundred. On all fours. He’s laughing so hard that the first glass of his life falls off the tray. -> rain ; stat:stamina+2 ; keep:fours ; bond:@tatsu+8
# rain
At fourteen hundred there’s a little shrine, and in the shrine there’s a very old monk with his palm out. “Toll,” he says.
“He’s new,” whispers Tatsu. “He’s only been here thirty years.”
“One true sentence each,” says the monk. “Money’s no use to me, the shop’s down THERE.”
> “I’ve wanted to turn back since step four.” => “Paid,” says the monk. Tatsu gets nervous. He shifts the tray to the other hand. “I count the steps,” he says finally. “Every time. In case they’ve taken one away, and it gets shorter.” The monk looks at him for quite some time. “Paid,” he says. -> top ; happy+4 ; keep:toll
> “I don’t want to go back down afterwards.” => “Nobody does,” says the monk. “That’s why the gong’s so loud. It’s to wake you up.” -> top ; heal+5 ; keep:toll
# top
At the top there’s a gong. Whoever gets here is allowed to hit it.
Tatsu puts down his tray. Now he’s suddenly got nowhere to put his hands. “I’ve never,” he says. “I’m only the tea.”
He’s been up here eleven thousand times.
> Hold out the mallet to him. => He looks round. He takes it. He hits that gong so hard that birds fly up in three countries, and some very important person sticks his head out of a window and shouts “WHO?” “THE TEA!” roars Tatsu. -> end ; happy+8 ; bond:@tatsu+20 ; keep:gong ; log:You climbed the two thousand steps of Kumo. The boy with the tea hit the gong.
> Hit it together. => It’s not a clean note. It wobbles. It’s got a lot of breath in it. They say you can still hear it if you put your ear to it. -> end ; happy+8 ; bond:@tatsu+18 ; keep:gong ; log:You climbed the two thousand steps of Kumo and hit the gong together with the boy who carries the tea.
`},
{t:'A bet’s a bet',a:[15,90],p:'The gate of {V}',d:'There’s a giant at the gate with a tray of tea glasses. He says you know what it’s about.',b:`
# start
He’s twice as wide now. He’s got a bandage on his knee, and a forehead protector on that isn’t from the tea.
“TWO THOUSAND STEPS!” bellows Tatsu by way of a greeting. “I’ve come from up there down to down here! That counts double!”
Not one glass has got broken. He’s carried the tray for nine days.
> “You’re a NINJA?” => “They’d heard the gong,” says Tatsu, and scratches his neck. “They asked who’d got arms like that.” -> knee ; happy+4
> Take the tray from him. => It’s heavier than you’d have thought. He won’t let go at first. Then he does. You see how he’s standing. All on one leg. -> knee ; keep:sawknee ; stat:perception+1 ; bond:@tatsu+5
# knee
In the evening he sits on your step with his leg up.
“It’s finished,” he says. “The knee. They say I can go on doing it with a desk. Or.” He grins, but it’s come off at one corner. “I can’t get up the stairs any more. Me. I’ve got to be carried. I haven’t been home since.”
[bench:“I thought of the bench,” he says. “Number nine hundred. You were the only one who ever sat down with me.”|fours:“I thought of you,” he says. “On all fours. I thought, that one wouldn’t have cared how it LOOKED.”|“You made me hit that gong,” he says.]
> “The bet. If you were faster, I’d have to carry.” => “I WASN’T faster,” says Tatsu. “Oh,” you say. “I wasn’t either. So who’s carrying who?” -> road ; keep:carry
> “Then we’ll go up on our backsides. Backwards. One step at a time.” => He looks at you as though you’d just invented the wheel. -> road ; keep:backwards ; happy+4
# road
You need nine days to get there. He could do it in six, he says, with two knees. He says it only once.
In the evenings he makes tea. He makes it as if somebody important were coming, every time, in the ditch, in the rain, one glass for you, one for him, and one for whoever turns up. Somebody always turns up.
[cloud.bench:“I went and sat there again, you know,” he says. “On nine hundred. After you’d gone. Every day, for the length of a glass. I’d never known what the view was like, and I’d carried tea past it eleven thousand times.”|“Eleven thousand times I’ve been past that bench,” he says. “I’ve never sat on it by choice. Isn’t that stupid?”]
> “What are you afraid of up there?” => “That they’ll be kind,” says Tatsu, straight out. He pours. He doesn’t spill a drop. -> stairs ; bond:@tatsu+6 ; heal+4
> Carry the tray. Just for a day. => After an hour your arm’s on fire. After two you’ve lost three glasses. He doesn’t say a word. He’s having a wonderful time. -> stairs ; stat:strength+1 ; happy+5 ; bond:@tatsu+5
# stairs
Two thousand steps. It takes two days.
At nine hundred there’s a queue at the bench: people have heard. Somebody’s brought soup. Somebody’s brought a drum. At fifteen hundred half of Kumo’s on the stairs, and everybody takes one step sitting down, as a matter of principle.
> At the top, hand him the mallet. => He doesn’t take it. He calls a girl over, about nine, with a tray full of glasses. She’s got nowhere to put her hands. “Go on,” says Tatsu. “You’re not ONLY the tea.” GONG. -> end ; happy+12 ; heal+12 ; bond:@tatsu+22 ; stat:stamina+1 ; log:You climbed the two thousand steps with Tatsu and his ruined knee, sitting down. It took two days and half of Kumo.
`}]);

E.add('rock',{kind:'trip',i:'🪨',gap:5,when:abroad('village_iwa',8)},[
{t:'The strictest man in Iwa',a:[10,75],p:'The border post at Iwagakure',d:'At the Iwa border there’s a customs officer who’s never let anybody through without finding something.',b:`
# start
“Purpose of visit,” says the officer. He’s square. His moustache is square.
“A delivery,” you say.
“Everybody says that.” His name’s Gantetsu, it’s on his chest, in stone. He begins with your left shoe.
> Answer everything. Politely. => It takes two hours. “Do your parents know you own THREE spoons?” he asks at one point. He writes it down. -> bag ; keep:polite
> “What’s the strangest thing you’ve ever found?” => He stops. Nobody’s ever asked him that. “A pelican,” says Gantetsu. “In a hat.” He looks over his shoulder. “The pelican had the right papers. The hat didn’t.” -> bag ; keep:pelican ; happy+4 ; bond:@gantetsu+8
# bag
Right at the bottom of your bag he finds something that isn’t yours. A little stone bird. It’s beautiful. You’ve never seen it before.
“Export of carved stone without a stamp,” says Gantetsu. You can’t tell if he’s pleased or sad. “That’s six weeks.”
> “I’ve never seen that in my life!” => “Everybody says that,” says Gantetsu. But he doesn’t write it down. -> cell
> “It’s beautiful. Who made it?” => The moustache moves. “That’s irrelevant,” says Gantetsu, much too quickly. -> cell ; stat:perception+1 ; keep:who
# cell
There’s one cell. It’s spotless. There’s a stone bird on the window sill. And on the shelf. And eleven more under the bed.
In the evening he brings soup. He stays in the doorway.
You’ve got it all in front of you. The birds. The square hands with the dust under the nails.
> “You put it in there.” => He sits down on the floor, all of him at once. “I can’t export them,” says Gantetsu. “There’s no stamp for it. I’m the one who’d have to apply for it. From me. And I’d have to refuse.” He puts his face in his hands. “I thought, if one of them just FLEW out.” -> bird ; keep:confessed ; bond:@gantetsu+10
> Say nothing. Put the bird on the sill, facing outwards. => He looks at it for a while. “In the evening sun they get a shadow,” says Gantetsu, “and then it looks as if.” He clears his throat. “That’s irrelevant.” -> bird ; keep:faced ; bond:@gantetsu+10
# bird
In the morning the cell’s open. Your bag’s standing there, packed, spoons and all.
Gantetsu’s looking up at the sky. Very hard. As if there were something forbidden up there.
> Take the bird. => “Nothing to declare?” asks Gantetsu, still looking up. “Nothing,” you say. “Everybody says that,” says Gantetsu, and his voice wobbles. On the other side of the barrier you hold it up in the sun. Its shadow flies all the way down the valley. -> end ; happy+7 ; bond:@gantetsu+18 ; keep:took ; item:A stone bird without a stamp=Carved by the strictest man in Iwa. In the evening it gets a shadow. ; log:At the Iwa border you smuggled a stone bird. The customs officer was looking at the sky.
> “I’d like to declare something. One bird. By Gantetsu of Iwa.” => It’s so quiet that you can hear the ink. He takes out a form. He fills it in. His hand trembles. Then he takes the biggest stamp of all, breathes on it, and brings it down. APPROVED. He looks at the word as if he’d never seen it before. -> end ; happy+7 ; bond:@gantetsu+22 ; keep:stamped ; item:A stone bird, stamped=The only thing Gantetsu ever approved. ; log:At the Iwa border a customs officer approved something for the first time in his life. It was his own bird.
`},
{t:'Nothing to declare',a:[15,90],p:'The gate of {V}',d:'A square man’s standing at your gate and insists on being searched.',b:`
# start
“I DEMAND it,” says Gantetsu to the gate guard. “Properly. Shoes too.”
“He’s been here for an hour,” the guard says to you. “He’s corrected my handwriting.”
The moustache has gone white. It’s still square.
> Search him. Properly. => Left shoe. Right shoe. Three spoons. He watches you the whole time like a teacher at an exam. “You’ve forgotten the hat,” he says. -> hat ; happy+4 ; bond:@gantetsu+5
> “Purpose of visit?” => He stands up very straight. He’s been looking forward to that for nine days. “Pleasure,” says Gantetsu. It’s obviously the first time he’s ever said it. -> hat ; happy+5 ; bond:@gantetsu+8
# hat
There’s something under the hat. A bird. This one isn’t made of stone. It’s got a bandage on its wing, and it looks at you as though you owed it something.
“Export of a live crow,” says Gantetsu, “without papers.” He swallows. “I’ve retired. She flew into my window. I can’t. I don’t know how you DO it. They’re not supposed to be soft.”
> “What’s she called?” => “Irrelevant,” says Gantetsu. “That’s her name?” “No,” says Gantetsu. “Yes,” says Gantetsu. -> spoons ; happy+5 ; keep:named
> Show him how to hold her. => His big square hands. He’s broken mountains with those. He’s holding his breath. Irrelevant, he calls her. She bites him. He’s radiant. -> spoons ; bond:@gantetsu+10 ; keep:taught
# spoons
He can’t sit still. On the second day he’s searched your kitchen. On the third he’s given you a receipt for it.
“You’ve got four spoons now,” says Gantetsu. “Before that it was three. I was worried about you.”
[rock.stamped:On his chest, where his name used to be, there’s a stamp. It’s pressed into the cloth, a bit crooked: APPROVED. “I did it on my last day,” he says. “There was nobody there to forbid it.”|rock.took:Your stone bird’s on the window sill. He’s seen it. He hasn’t said a word about it. But towards evening he’s sitting there with his chair pushed round, waiting for the sun, and when the shadow comes, he takes off his hat to it.|On your window sill there’s a stone bird now. You didn’t put it there. “I’ve no idea,” says Gantetsu to the ceiling. “Everybody says that.”]
> “You could stay, you know.” => He stirs his tea for a long time, with the fourth spoon. “I’ll have to look up whether that’s allowed,” says Gantetsu. He hasn’t got a book with him. -> fly ; bond:@gantetsu+8 ; heal+4
> Declare the fourth spoon. Formally. => He’s so touched that he has to go outside for a moment. -> fly ; happy+5 ; bond:@gantetsu+8
# fly
He stays for three weeks. He sorts your spoons. He carves. In the evenings the crow walks up and down on the table and steals his chisel.
And then one day the bandage has to come off.
You’re both standing on the wall. The wind’s good. He’s got her in his hands and he doesn’t open them.
“There’s no stamp for this,” says Gantetsu.
> Breathe on your fist. Bring it down on his arm: “APPROVED.” => He laughs. It sounds like a landslide. And he opens his hands. She flies in one big arc over {V}. She takes his hat with her. -> end ; happy+11 ; heal+12 ; bond:@gantetsu+20 ; log:Gantetsu from Iwa came to visit, for pleasure. He let a crow go. She’s got his hat.
> Look at the sky. Very hard. => He understands. He looks up too. And when neither of you’s looking, it happens. “Nothing to declare,” says Gantetsu after a while, with empty hands. She’s back in time for supper. She was only stretching her legs. -> end ; happy+11 ; heal+12 ; bond:@gantetsu+20 ; log:Gantetsu from Iwa came to visit, for pleasure. He let a crow go. She came back.
`}]);

E.add('dice',{kind:'trip',i:'🎲',gap:4},[
{t:'The luckiest woman in Tanzaku Town',a:[12,80],p:'Tanzaku Town',d:'A town full of lanterns, dice and people who are about to win. You’re only passing through. Of course you are.',b:`
# start
You were only going to change horses. You haven’t even got a horse.
In the biggest gambling hall there’s a crowd round one table. In the middle sits a woman in a gold jacket who’s just won for the thirty-first time in a row.
“Lady Lucky,” whispers somebody. “She’s never lost.”
She looks over the heads of all those people, straight at you. She’s got the saddest eyes you’ve ever seen.
[!a18:“Children aren’t allowed in here,” says the doorman. “That’s my cousin,” says Lady Lucky without looking up.]
> Sit down at her table. => “Bet on something,” says Lady Lucky softly. “Please. Bet on anything. Against me.” -> bet ; keep:sat
> “You don’t look very lucky.” => The whole hall breathes in. She puts down the dice. “Say that again,” says Lady Lucky, and it sounds like hunger. -> bet ; keep:said ; bond:@lucky+8
# bet
She explains it to you in a whisper. It began eight years ago. One evening she won. And since then she’s never stopped.
“Do you know what that’s like? Nobody plays cards with me. Nobody plays ANYTHING with me. My husband played me for who does the washing-up. He washed up for six years. Then he left.”
“I’d so like to be surprised,” says Lady Lucky.
> “Heads or tails.” => “Heads.” It’s heads. Forty times. On the forty-first the coin lands on its edge. She said edge. She lays her head on the table. -> plan ; happy+2
> “Let’s race snails.” => Hers has got a broken shell and is asleep. Yours is an athlete. A starling eats yours. -> plan ; happy+3 ; keep:snails
# plan
You’re sitting on the back steps with a bag of roast chestnuts. She got the bag for free. She always does.
“It isn’t luck,” you say slowly. “It’s only that you always say what’s going to HAPPEN.”
“That’s what luck is.”
“No,” you say. “It’s dull, that’s what it is. You’ve got to play something that nobody can win.”
> “Tell me a story. We’ll take turns. One sentence each.” => “Once upon a time there was a woman,” says Lady Lucky, “who always won.” “And one day,” you say, “she was eaten by a chestnut.” She stares at you. She hadn’t seen THAT coming. She begins to shake. It takes you a while to understand that it’s laughter. It’s been eight years. -> dawn ; keep:story ; happy+5 ; bond:@lucky+12
> Teach her to juggle. => She drops everything. She drops EVERYTHING! Chestnuts in the gutter, chestnuts in her jacket. “I’m TERRIBLE at it!” screams Lady Lucky, with tears running down her cheeks. “Look at me! I’m TERRIBLE!” -> dawn ; keep:juggle ; happy+5 ; bond:@lucky+12
# dawn
At sunrise she’s sitting on the steps in her gold jacket with soot on her nose.
“I could give you some of it,” she says. “Luck. I’ve got so much. Say a number.”
> “No, thanks. I’d like to go on being surprised.” => She nods. She looks at you as if you’d won. -> end ; happy+5 ; stat:willpower+1 ; bond:@lucky+15 ; keep:nothanks ; log:In Tanzaku Town you met a woman who always wins, and found something she’s bad at.
> “Seven.” => On the road out of town you find seven gold coins. Then seven dogs follow you home. Then it rains for seven days. Be careful with that. -> end ; ryo+7000 ; happy+4 ; bond:@lucky+10 ; keep:seven ; log:In Tanzaku Town you said “seven” to a woman who always wins. The dogs were nice.
`},
{t:'Lady Lucky loses',a:[16,92],p:'A small circus tent near {V}',d:'A poster’s hanging at the market: “THE WORST JUGGLER IN THE WORLD. ONE NIGHT ONLY.”',b:`
# start
A very small tent. Eleven people. In the ring stands a woman in a gold jacket, and there’s an egg on her head. It wasn’t meant to be there.
She throws five balls up into the air. None of them comes back. Nobody’ll ever know where they went.
The audience is weeping with laughter. So is she.
[juggle:You taught her that. You’ve never been so proud of anything.|She tells a story while she’s doing it. There’s a chestnut in it that eats people.]
> Clap till your hands hurt. => She sees you. She drops the last ball. It’s the best throw of the evening. -> after ; happy+6 ; bond:@lucky+6
> Shout: “HEADS OR TAILS?” => “NO IDEA!” she shouts back, beaming. “I’ve got NO IDEA!” -> after ; happy+7 ; bond:@lucky+8
# after
You’re sitting behind the tent. She’s picking eggshell out of her hair.
“It stopped,” she says. “A year after you. I woke up and stepped in the cat’s bowl. I LAY there and cried for joy.”
Then, a bit more quietly: “I went to him. My husband. I said, let’s toss for the washing-up. And I lost.”
[seven:“Are the dogs all right?” she asks. They are. There are nineteen of them now.|“How about you?” she asks. “Still being surprised?”]
> “And then?” => “I’m washing up,” says Lady Lucky. She holds up her hands. They’re all wrinkled. She shows them to you like jewels. -> home ; happy+4 ; heal+8
> “One last game?” => She looks at you with her head on one side. She takes out a coin. It’s so worn that you can’t see anything on it any more, on either side. -> home ; keep:last
# home
There’s a man sitting on the steps of the caravan with a bucket and a cloth. He’s mending a plate with tremendous care.
“That’s him,” says Lady Lucky. As if you couldn’t have guessed.
“She’s broken nineteen,” says the husband. “This month.” He looks as if nineteen were the finest number there is.
[dice.story:“Once upon a time,” says the husband, “there was a man who washed up.” “And one day,” says Lady Lucky, “he was eaten by a plate.” They’ve been doing that every evening, it turns out. It’s on chapter four hundred.|“We play cards in the evening,” he says. “I don’t win much either. Yesterday we both lost. I didn’t know that was possible.”]
> “Who’s cooking?” => They both look at the coin. They both look at you. You’re cooking. -> last ; happy+4
> Pick up a cloth. Dry. => You drop one. Nobody says anything. Then Lady Lucky takes the next one from the pile, looks you in the eye, and lets go. It’s an expensive evening. -> last ; happy+7
# last
She presses it into your hand. “That’s the one from the first evening,” she says. “I don’t dare throw it away. I don’t dare throw it at all.”
> Throw it. As high as you can. => It goes up, it flashes, it goes on going up. You both wait. You wait for quite a long time. It never comes down. “Oh,” says Lady Lucky. “I didn’t see THAT coming.” -> end ; happy+10 ; heal+10 ; bond:@lucky+18 ; log:Lady Lucky is the worst juggler in the world now. You’ve never seen anybody so happy.
> Buy two buns with it. => One’s got a hair in it. She insists on having that one. -> end ; happy+10 ; heal+10 ; bond:@lucky+18 ; log:Lady Lucky is the worst juggler in the world now. You bought two buns with the luckiest coin there is.
`}]);

E.add('light',{kind:'trip',i:'🗼',gap:4},[
{t:'The island that’s only there twice a day',a:[10,80],p:'A lighthouse in the Land of Waves',d:'At low tide you can walk across. At high tide you can’t. Nobody told you about the second part.',b:`
# start
You’ve got a sack of oil on your back for the lighthouse. You’ve got seaweed up to your knees. Behind you the path’s just gone. It went blub.
On the rock stands a girl with a lamp. She’s about twelve. She’s got a very big hat on, and it says KEEPER.
“You’re late,” she says. “Now you’ve got to stay till six in the morning.”
> “Where’s the keeper?” => She points at the hat. -> tower ; happy+2
> “Permission to come aboard.” => Something in her very stern face softens by about one centimetre. “Granted,” says the girl. -> tower ; bond:@shiori+6 ; keep:aboard
# tower
Shiori lives here by herself. She says it far too fast, while she’s slicing onions. Her father’s “just out in the boat”. There are two plates in the rack. One of them’s got dust on it.
On the wall there are lines, in fives, in chalk. You count them without meaning to. Two hundred and twelve.
> “Two hundred and twelve days, Shiori?” => The knife stops. “If I tell them, they’ll send somebody else,” says Shiori. “With another hat. And then he won’t find it. He only knows it with ME.” -> night ; keep:counted ; stat:perception+1
> Wash the second plate. Put it on the table. => She looks at it. She looks at it very hard. Then she puts an onion on it. -> night ; keep:plate ; bond:@shiori+8
# night
At night the storm comes. The light has to be turned by hand, every single minute, with an iron crank as long as she is.
She does it standing on a box. She’s been doing it for two hundred and twelve nights. She’s asleep in between, with her eyes open.
> “Lie down. I’ll do it till six.” => “You’ve got to count,” mumbles Shiori, already on the floor. “Sixty. Then turn.” You count to sixty four hundred times. Out there, somewhere in all that black, a ship hoots. Thank you, that means. -> dawn ; stat:stamina+1 ; bond:@shiori+12 ; keep:turned
> Turn it together. One on each side. => “He used to stand THERE,” says Shiori towards three, and nods at you. She’s talked all night long. She hasn’t had anybody to do it with. The gulls are bad listeners. -> dawn ; bond:@shiori+14 ; heal+5 ; keep:together
# dawn
Low tide. The path’s back, all shining, as if nothing had happened.
She’s standing in the doorway with her hat on. She’s got it on straight.
“You’ve GOT to tell them, haven’t you,” says Shiori.
> “I’ll tell them the light’s never gone out once. In two hundred and twelve nights.” => They send somebody. But he hasn’t got a hat. He’s got a cat and two strong arms, and orders from the harbour master: “You’re to do what the keeper tells you.” -> end ; happy+6 ; heal+6 ; bond:@shiori+20 ; keep:told ; log:On an island in the Land of Waves a twelve-year-old keeps the lighthouse alone. She isn’t alone any more.
> “I’ll tell nobody. But I’m coming back on Sunday with a sack of onions.” => You come back on Sunday. And the one after that. In the end half the harbour comes over with the tide, all quite by chance, all with something in a pot. -> end ; happy+6 ; heal+6 ; bond:@shiori+20 ; keep:sundays ; log:On an island in the Land of Waves a twelve-year-old keeps the lighthouse alone. Half the harbour drops in, quite by chance.
`},
{t:'Sixty. Then turn.',a:[15,92],p:'The lighthouse in the Land of Waves',d:'Low tide’s at four. Shiori writes that this time you should bring a coat. And a strong stomach.',b:`
# start
She doesn’t need the box any more. The hat still slips over her eyes.
“You’re LATE,” says Shiori. She can lift you off the ground now. She does.
On the wall the chalk lines go all the way up to the ceiling, in fives. There’s a whole wall of them. Then they stop, in the middle of a five.
> “You’ve stopped counting.” => “I forgot,” says Shiori. “One evening I simply forgot. And in the morning I cried about it all day.” She gives you an onion to slice. It’s a good excuse. -> boat ; heal+5
> Don’t ask. Slice onions. => You slice onions next to each other. You both cry. It’s very practical, with onions. -> boat ; bond:@shiori+6
# boat
Under the lighthouse there’s a cave. In the cave there’s a boat. She’s built it herself. It took her [a30:years|three winters].
“I don’t want to go LOOKING for him,” says Shiori. “I’m not twelve. I only want to see it once, from out there. What he saw. I’ve only ever been the one inside.”
“But somebody’s got to turn it,” she says.
> “Sixty. Then turn. I know.” => “You’ve got to talk to it in between,” says Shiori. “It gets lonely.” She puts the hat on you. It’s too big for you as well. -> before ; bond:@shiori+10
# before
She shows you everything twice. The crank. The oil. The spot where the floor’s rotten. The gull that you mustn’t look in the eye.
“And if I don’t come back,” says Shiori.
“Shiori.”
“You’ve got to have a rule for it,” she says sternly. “The keeper’s got to have a rule. So: if I don’t come back, you go on turning. For one night. And then you go home.” She thinks. “I did it wrong, you see. I didn’t have the second bit.”
[light.together:You think of a girl on a box, on one side of an iron crank. You were standing on the other side. Three in the morning. She’d talked the whole night.|light.turned:You think of a girl asleep on the floor in the middle of a word. You counted to sixty four hundred times. You’ve still got it in your arm.|You look at the lines on the wall. In fives, up to the ceiling.]
> “And you’ve got to have a rule for out there. If it gets too much, you turn round.” => “That’s allowed?” says Shiori. She’s got to write that down. She writes it on the wall, next to the last line. -> out ; heal+6 ; bond:@shiori+6
> Check the boat. Every single nail. => She lets you. At the last one she says: “I’ve done that four times.” “I know,” you say. “This is the fifth.” -> out ; bond:@shiori+6
# out
Night. You’re turning. You talk to a lamp. You tell it things you’ve never told anybody, and it goes round and round and says nothing, and that’s very decent of it.
Out there, there’s one tiny dot. It gets smaller. Then it stops.
It’s there for a long time. Just at the place where the beam ends.
> Turn it. Every sixty. Don’t miss one. => She comes back in with the first light. She’s soaked through, and quite calm. “It’s so BRIGHT,” says Shiori. “You can see it from everywhere. He must have seen it. All the time. He must have seen it the WHOLE time.” -> end ; happy+9 ; heal+16 ; bond:@shiori+22 ; item:A keeper’s hat=“You’re deputy,” says Shiori. It’s too big for everyone. ; log:You kept the light for one night so that Shiori could see it from out there.
`}]);

E.add('line',{kind:'trip',i:'🍚',gap:4,when:function(){return S.village!=='village_none';}},[
{t:'The inn on the line',a:[10,85],p:'The Half and Half, an inn on the border',d:'There’s an inn that’s in two countries at once. The border runs right through the dining room. It’s painted on.',b:`
# start
“This side or that side?” asks the landlady.
“That side’s closed,” says the other landlady.
There are two of them. They’re twins. A thick white line runs across the floor, up the wall, over a table and through the middle of a sleeping dog.
“That’s Kinu,” says the first one. “Tell her her soup’s burning.” “Tell KANE,” says the second one, “that I can smell it myself.” They’re standing one metre apart.
> “She says your soup’s burning.” => You’re the post now. You’ve got the job without applying for it. It’s a lot of work. “Tell her she’s got a big nose.” “She says it’s the same as yours.” -> why ; happy+4 ; keep:post
> Sit down exactly on the line. => It goes quiet. The guests lean forward. Both of them come up to you with a bowl each and stop dead at the same spot. “You can’t DO that,” says one. “Can people do that?” asks the other. It’s the first time they’ve spoken to each other in nine years. -> why ; keep:online ; bond:@twins+8 ; happy+4
# why
You hear the story from a carter. Two countries, one war, one line. A general drew it on the map with a ruler, and there was an inn underneath.
“Then the one on the left had to feed those, and the one on the right had to feed those. And one night one of them didn’t open the door between.”
“Which one?”
“Each of them says it was the other,” says the carter.
> Look at the door. => There’s a bolt on it. No. There are two. One on each side. They’re both rusted shut. They were both only ever shut from fear. -> night ; stat:perception+1 ; keep:bolts
> Ask the dog. => The dog’s called Border. He’s the only one who’s got a bowl on both sides. He’s very fat. -> night ; happy+4 ; keep:dog
# night
At night there’s smoke. Somebody’s soup really was burning.
The left-hand kitchen’s on fire. Kane’s behind the door. On the right Kinu’s standing in her nightdress, with both hands on the bolt.
“It’s STUCK,” screams Kinu. “KANE! It’s STUCK!” It’s the first time she’s said the name herself.
> Kick the door in. => It takes three goes. On the third, somebody’s pushing from the other side as well. The door comes down flat, right across the line, like a bridge, and out of the smoke comes Kane, with the dog in her arms and eyebrows that are only there on one side. -> after ; stat:strength+1 ; keep:kicked
> “Water! A chain! EVERYBODY!” => Carters, soldiers from here, soldiers from there. The buckets go over the line, back and forth, and nobody asks to see any papers. It’s out by three. Everybody’s black. You can’t tell any of them apart now. -> after ; rep+1 ; keep:chain
# after
In the morning the two of them are sitting on the door that’s lying on the floor. One’s got one eyebrow.
“You SHUT it,” says Kinu.
“I heard YOU shut it,” says Kane.
They look at the two bolts.
Neither of them says anything for a good long while. Then Kane says: “Tell her the soup’s ready.”
> Say nothing. Eat. => “I can hear you MYSELF, you silly goose,” says Kinu, and starts to cry into the rice. There’s only one kitchen now. They argue in it from morning till night. It’s the best food in two countries. -> end ; happy+8 ; heal+8 ; bond:@twins+20 ; log:At an inn on the border two sisters are talking to each other again. The door between them burned.
`},
{t:'A general with a ruler',a:[15,92],p:'The Half and Half, an inn on the border',d:'“Come at once,” writes Kinu. “Bring your ears,” writes Kane underneath. “And your appetite,” somebody’s added with a paw.',b:`
# start
The line’s been repainted. It’s fresh. It’s half a metre further to the left. There’s a table standing across it, and at the table sit two generals.
“They want to MOVE it,” hisses Kinu.
“Through the PANTRY,” hisses Kane.
One of the generals has got a ruler. The other one’s got a bigger ruler.
[kage:“The {kagename} of {V},” says Kinu to them, and pushes you into a chair. “Our dishwasher.” Both generals stand up so quickly that the soup slops over.|“This is our expert,” says Kinu, and pushes you into a chair. “On what?” asks the general. “On sitting here,” says Kane.]
> “What’s it about?” => It’s about a hill. There’s nothing on the hill. One of them wants it because the other one’s got it. -> soup
> “First you eat.” => “This is a MILITARY matter,” says the one with the ruler. “It’s dumplings,” says Kane. He sits down. -> soup ; happy+3 ; keep:eat
# soup
Kinu serves from the left. Kane serves from the right. They hand the plates across the line without looking. They haven’t dropped one in years.
The generals are glaring at each other. The dog has laid himself across both their feet. He’s very old now, very heavy, and nobody can get up.
> Tell them about the two bolts. => You tell it simply. The night, the smoke. Both shut, both from fear. When you’ve finished, the older general’s holding his ruler rather loosely. “My brother’s on the other side,” he says to his plate. “I’ve been meaning to write.” -> rule ; heal+6 ; keep:told ; rep+2
> Serve the dumplings. One plate. Between them. One dumpling too few. => They both reach for the last one. They both stop. It’s dreadful. It goes on for minutes. Then the younger one takes his ruler, measures it exactly, and cuts it in half. Somebody begins to laugh. It’s him. -> rule ; happy+6 ; keep:dumpling ; rep+2
# rule
In the end they do sign something. It’s got gravy on it.
The hill belongs to nobody. The line stays where it was. And under “special conditions” it says in Kane’s handwriting: BOTH GENERALS EAT HERE ON THE FIRST OF THE MONTH.
> Paint the line again. In the right place. => You kneel on the floor with the brush. When you get to the dog, you paint very carefully round him. “No,” says Kinu. “Over.” So Border gets his stripe back. He sighs. All’s right with the world again. -> end ; happy+11 ; heal+10 ; rep+3 ; bond:@twins+22 ; log:Two generals wanted to move the border. They come to the inn for dumplings once a month now.
> Leave it. It’s worn away in the middle anyway, where everybody walks. => Kinu looks at the floor. Kane looks at the floor. “I hadn’t noticed,” says Kane. You can only see it at the edges now, where nobody goes. -> end ; happy+11 ; heal+12 ; rep+2 ; bond:@twins+22 ; log:Two generals wanted to move the border. In the middle of the inn you can’t see it any more.
`}]);

E.add('iron',{kind:'trip',i:'🗡️',gap:5},[
{t:'The samurai who couldn’t draw',a:[12,80],p:'The Land of Iron',d:'Snow, black pines, and samurai who don’t say a word. One of them says rather a lot, as it turns out.',b:`
# start
In the Land of Iron nobody talks. They bow. You bow. They bow a bit lower. It takes a quarter of an hour to buy a turnip.
Then somebody’s barring your way on a snowy bridge. Full armour. Hand on his sword.
“Draw,” says the samurai in a hollow voice.
You wait. He waits. Snow falls on his helmet. Quite a lot of it.
“It’s frozen,” he adds, a good deal more quietly. “The sword. In the scabbard. Would you mind very much if we just STOOD here for a moment? My lord’s watching from up there.”
> Stand there. Look menacing. => You do it very well. You both do. “A bit more shoulder,” murmurs the samurai. He’s called Ranmaru. It’s his first day. -> lord ; happy+4 ; keep:posed ; bond:@ranmaru+8
> Breathe on the scabbard. => “That’s very kind,” whispers Ranmaru. From above it must look like some kind of deadly ritual. -> lord ; happy+4 ; keep:breathed ; bond:@ranmaru+8
# lord
“WELL?” booms a voice from the castle wall. “FIGHT!”
“He wants to see it,” whispers Ranmaru. “If I lose I’ve got to shave my head. If I win I’ve got to do this every day.” He thinks. “I actually wanted to be a baker.”
> Fight him. Fair and square. With wooden swords. -> won / lost ; fight:Ranmaru|spar
> “Then we’ll make it a good one.” => You’ve never seen anything like it. You shout. You leap. He falls off the bridge into a snowdrift, twice, once by mistake. Up on the wall somebody’s crying “MAGNIFICENT!” It’s a draw. It’s the greatest draw in the history of the country. -> bread ; happy+6 ; keep:show ; bond:@ranmaru+10
# won
He’s lying in the snow with his helmet on back to front. “That’s that, then,” says Ranmaru, and sounds like somebody whose tooth has finally been pulled.
> Help him up. -> bread ; keep:beat ; stat:taijutsu+1
# lost
You’re lying in the snow. He’s more surprised than you are. “I’m so SORRY,” says Ranmaru. “Oh no. Oh no, I’m GOOD at it.”
> Let him help you up. -> bread ; keep:beaten ; stat:taijutsu+1
# bread
In the evening you’re sitting in the guardroom. He’s got a little oven there, behind the spears. He looks round. Then he takes out a loaf.
It’s round. It’s golden. It crackles. You’ve crossed four countries, and you’ve never eaten anything like it.
Ranmaru’s watching you eat as if it were a matter of life and death.
> “Your lord ought to try that.” => “He’d have my HEAD,” says Ranmaru. But he looks at the loaf. The next morning there’s one lying outside the castle gate, without a name, still warm. -> end ; happy+5 ; bond:@ranmaru+18 ; keep:dared ; log:In the Land of Iron you met a samurai who’d rather be a baker. His sword was frozen in.
> Teach him to say it. “I am a baker.” Out loud. Out there. In the snow. => “I am a baker,” whispers Ranmaru. “Louder.” “I am a BAKER.” “LOUDER!” The whole mountain hears it. Snow slides off the castle roof. Somewhere a window opens. -> end ; happy+7 ; bond:@ranmaru+20 ; keep:shouted ; log:In the Land of Iron you met a samurai who’d rather be a baker. The whole mountain knows about it now.
`},
{t:'Bread for a siege',a:[16,92],p:'A bakery in the snow, the Land of Iron',d:'It smells of bread, three valleys away. Then you see that there’s a samurai standing at every window.',b:`
# start
RANMARU’S, says the sign. Under it stand eleven samurai in full armour, in a queue. They bow. You bow. It’ll be noon before you’re inside.
“They come every day,” whispers Ranmaru. There’s flour in his eyebrows. He’s got wide, and happy, and frightened. “They won’t say what they WANT. They just stand there. I think it’s an arrest.”
> “Have you asked them?” => “You don’t ASK samurai!” says the samurai. -> ask ; happy+3
> Stand in the queue. => It’s very cold and very quiet. The one in front of you turns round after an hour. “Is it true,” he asks out of the corner of his mouth, “about the ones with the walnuts?” -> ask ; happy+4 ; keep:queued
# ask
Then the queue parts. An old man comes through the snow. He hasn’t got a helmet on. Everyone goes down on their knees, clank, clank, clank.
The lord.
“For [a30:eight|three] years,” says the old lord, “there was a loaf outside my gate every morning. No name on it.” He’s looking at Ranmaru. “Then it stopped.”
“I, I opened a shop,” says Ranmaru. “My lord.”
“I noticed,” says the lord. He clears his throat. He looks like a mountain that’s got to say something embarrassing. “One’s got used to it.”
> Push Ranmaru. Very gently. => He stumbles forward. He’s holding out a loaf. His hands are shaking. The old man takes it. He breaks it. It crackles, right across the square. Eleven samurai swallow. -> inside ; bond:@ranmaru+8
> “There’s a queue,” you tell the lord. => There’s a silence you could stand a spoon up in. Then the old man nods. He goes right to the back. He waits. He’s never waited for anything in his life. By the time it’s his turn he’s got snow on his eyebrows and a face like a boy’s. -> inside ; happy+6 ; keep:queue ; stat:willpower+1
# inside
Inside, it’s small and warm. The old lord’s never been in a room where you have to duck. He ducks. He looks round. Sacks, a table, a cat in the flour.
“So here,” he says.
[iron.show/iron.breathed/iron.posed:“You two,” he says suddenly. “On the bridge. That was the finest fight I’ve ever seen.” Ranmaru goes purple. “It was the only thing that kept me in a good mood all winter. Not one blow was real, was it?” “No, my lord.” “I THOUGHT not,” says the lord, deeply satisfied.|“You were the one on the bridge,” he says to you. “That was a dreadful fight.” “Yes, my lord,” you say. “I liked it,” says the lord.]
He takes off his gloves. He’s got very old, very small hands. He looks at the dough.
> Move over. Make room for him at the table. => He pushes one finger into the dough. It pushes back. “Good heavens,” says the lord. In the next quarter of an hour he kneads something that might be a horse. Nobody dares to say anything. It goes into the oven with the others. -> eat ; happy+6
> “Flour’s over there,” you say. => A sound goes through eleven suits of armour, like cutlery. The old lord goes and fetches the flour. -> eat ; happy+5 ; stat:willpower+1
# eat
“Draw,” says the lord hollowly.
Everybody goes stiff. Ranmaru goes white.
“The BREAD,” says the lord. “Out of the oven. It’s burning.”
> Laugh first. => One. Then eleven. Then a mountain. Eleven suits of armour laughing sound like a kitchen falling downstairs. On the wall in the shop hangs a sword. It’s still frozen in. They’ve hung a little sign on it: HERE BEGAN A GOOD THING. -> end ; happy+12 ; heal+10 ; bond:@ranmaru+20 ; item:A walnut loaf, dried=Too good to eat, too old to eat. ; log:Ranmaru has got his bakery. His old lord stands in the queue.
`}]);

E.add('steam',{kind:'trip',i:'♨️',gap:4,pr:-2},[
{t:'No fighting in the hot water',a:[10,90],p:'A hot spring in the Land of Hot Water',d:'You’ve been ordered to rest. For three days. You’re not good at it. There’s an old woman there who’s got a stick for people like that.',b:`
# start
Rule one hangs over the door: NO FIGHTING IN THE HOT WATER. Under it there are two hundred and six more rules. They’re all in different handwriting. Each of them has obviously got a story.
“Rule ninety-four,” you read. “‘No bears.’” “He was very well behaved,” says Granny Steam. “It was the others.”
She taps your shoulder with her stick. It sounds like a plank. “Dear me,” she says. “In you get.”
> Get in. => Hot. HOT. Then something in the back of your neck lets go, something you’d taken for a bone. -> bath ; heal+6
> “I’ve only got ten minutes.” => Rule eleven: “Whoever says ‘only ten minutes’ stays for two hours.” She’s got her stick across the door. -> bath ; happy+3 ; heal+4 ; keep:rule11
# bath
Steam. Somebody’s sitting at the other end. Nothing but a head with a towel on it. Next to him there’s another head.
It takes a while before you see it. They’ve got scars. The one on the left has got a burn that comes from a jutsu they only use in the one place. The one on the right’s got a cut they only teach in the other.
They’ve noticed as well. The water’s gone very quiet.
> “Rule one,” you say. => The left head looks at the right head. “I’d never,” it says. “It’s only that you’re sitting in the good corner.” -> heads ; keep:rule1
> Slide in between them. “Lovely, isn’t it?” => It’s like sitting between two drawn bows. After a quarter of an hour the bows get soft. It’s the heat. -> heads ; keep:between ; stat:willpower+1
# heads
“Hanase Pass,” says the left head after a while. “Were you there?”
“North side,” says the right one.
“South.”
Drip. Drip.
“It was cold,” says the right one.
“I had one glove,” says the left one. “I’d lent the other one to somebody. He never came back for it.”
> “What was his name?” => He says it. The right-hand head repeats it, quite softly, so that it’s been said twice. Then he says one of his own. You go through them like that, to and fro, until your fingers are all wrinkled. You add one or two of yours. -> out ; heal+14 ; keep:names
> Leave them in peace. Go under. => Under water it’s warm and dark, and your heart’s going very slowly. When you come up again, the two of them have got one towel between them and are arguing about noodles. -> out ; heal+10 ; happy+4 ; keep:under
# out
On the third day you’re so soft that you walk into a door.
Granny Steam holds out a brush. “Everybody writes one,” she says and points to the wall. “What went wrong while you were here. So that it won’t happen again.”
> Rule 207: “Nobody sits here alone.” => She reads it. She reads it again. She takes her stick and puts it in the corner, quite far away. -> end ; happy+6 ; heal+10 ; bond:@botan+15 ; keep:r207 ; q:rule=Nobody sits here alone ; log:You rested. By order. There’s a rule of yours on the wall of a hot spring now.
> Rule 207: “Watch out for the door.” => “That’s the first one that’s any USE,” says Granny Steam. -> end ; happy+7 ; heal+8 ; bond:@botan+15 ; keep:r207 ; q:rule=Watch out for the door ; log:You rested. By order. There’s a rule of yours on the wall of a hot spring now.
`},
{t:'Rule two hundred and seven',a:[14,95],p:'A hot spring in the Land of Hot Water',d:'You’re going back to the hot spring. Of your own free will. That alone ought to go on the wall.',b:`
# start
It looks the same. It smells the same, of eggs. Your rule’s still up. “{q:rule}.” There’s a tick next to it.
But Granny Steam isn’t sitting at the door. There’s a stick leaning there.
> Look for her. => She’s sitting in the empty big bath, fully dressed, with her feet in a puddle. “It’s stopped,” she says. “The spring. Since Monday. After three hundred years. It just went ‘pff’.” -> dry
# dry
No steam. You’ve never heard how quiet the place is without it.
“It’s all right,” says Granny Steam. “I’m ninety-one. I’ve got a cousin with a sofa.” She looks at the wall with its two hundred and [a30:sixty|twelve] rules. She isn’t looking at the cousin’s sofa at all.
> Put your ear to the rock. => There. Deep down. A gurgle, like somebody snoring with his mouth full. “It’s only blocked,” you say. -> dig ; stat:perception+1
> “Who’s got shovels?” => You’ve hardly said it when there’s a cough behind you. Two heads. They’ve got bodies this time. They come every year now, it turns out. On the same day. They’ve each got one glove. -> dig ; happy+6 ; keep:heads
# dig
It takes you all day. It’s hot, it’s muddy, and it’s against at least eleven rules.
Right at the bottom there’s a stone. It’s as big as a cow, and it’s sitting in there like a cork.
> Strength. Everything you’ve got. => One. Two. On three something goes in your back, or in the mountain. It’s the mountain. -> burst ; stat:strength+1
> Tickle it. A chisel, here, where it’s already got a crack. => Tock. Tock. The crack runs up, thinks about it, turns left. “Oh dear,” you say. -> burst ; stat:intelligence+1
# burst
PFFFFFFFF.
They could see the fountain in three valleys. It carries off a shovel, two gloves and your left shoe.
When it’s stopped raining hot water, Granny Steam’s sitting in the middle of the bath, up to her neck in it, in all her clothes, with her eyes shut. She’s smiling like a cat.
“Rule two hundred and thirteen, or whatever it is,” she says. “Somebody write it down.”
> “‘If it stops, dig.’” => It’s on the wall in big letters. People copy it out and take it home. They hang it up in kitchens, in workshops, over cradles. Hardly any of them know that it’s about a drain. -> end ; happy+11 ; heal+20 ; bond:@botan+20 ; log:The hot spring had run dry. You dug. “If it stops, dig,” it says on the wall now.
> Get in beside her. Fully dressed. => One after another they all climb in. It’s against rule four, rule nineteen, and rule sixty-three. Nobody says a single word. Granny Steam has thrown her stick away. She’ll need it again tomorrow. -> end ; happy+11 ; heal+22 ; bond:@botan+20 ; log:The hot spring had run dry. You dug, and then you all sat in it in your clothes.
`}]);
})();
