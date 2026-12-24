/* Stories of people from the series, first batch (docs/character-quests-plan.md): Naruto and Gaara.
   Each of them is built on something of its own. Naruto: a festival that he takes for his birthday party, and a name in a school book.
   Gaara: always the same roof, and how many steps away from him you sit. */
ENGINE.define('story','naruto_lanterns',{title:'The Boy Who Counts Lanterns',icon:'🏮',when:'village.konoha&dead.minato_namikaze&!kin.naruto_uzumaki&!host.kurama',gap:1,w:{N:'naruto_uzumaki'},chapters:[
{id:'river',t:'Ninety-Two Lanterns',i:'🏮',a:[6,75],yr:[67,71],pr:30,p:'The Naka bridge, in October',d:'Once a year Konoha puts lanterns on the river, and everybody’s quiet. Except for one boy.',asks:99,b:`
# bridge @N
On this evening the whole village puts lanterns on the water, one for everybody who died in the night of the fox. Nobody talks much. It’s the kind of quiet you get in a house where somebody’s finally fallen asleep.
“EIGHTY-NINE! NINETY!”
There’s a boy hanging over the railing of the bridge, so far that only his feet are still on this side. Yellow hair, a jumper with a hole in it. People are walking round him as if he were a puddle.
“Ninety-two!” He’s noticed that you’ve stopped. That seems to surprise him more than the lanterns. “That’s more than last year! They do it every time, you know. Because it’s my birthday!”
[a18:You know who he is. Everybody of your age does, and there’s a law against saying it out loud.|You know him from a distance. When he comes down the street, some hand always pulls you over to the other side.]
> “Happy birthday.” => His mouth stays open. No sound comes out, and with him that must be rare. -> wish ; rel:naruto_uzumaki+8 ; keep:wished
> “Those aren’t for you. They’re for the dead.” => You say it quietly. It still lands like a slap. -> truth ; keep:toldhim
> “Who told you that they’re for your birthday?” => “Nobody,” he says. “But it’s the same day. It’s ALWAYS the same day. So who else would it be?” -> logic
> Look at the water, and walk on => Behind you he starts again from the beginning. One. Two. He’s counting more quietly now. -> end ; trauma+2 ; keep:walkedon ; log:On the evening of the lanterns you walked past a boy who was counting them.
# logic @N
He’s got it all worked out. There’s no cake, because so many people couldn’t agree on one. Nobody says anything, because it’s supposed to be a surprise. And nobody looks at him, because otherwise they’d give it away.
“They’re really bad at secrets, though,” he says. “I found out when I was four.”
> Let him keep it. “Then happy birthday.” => You can see him putting the words away somewhere safe. -> wish ; rel:naruto_uzumaki+8 ; keep:wished
> Tell him the truth, sitting down => You sit down on the boards first, so that you’re the same height. -> truth ; keep:toldhim ; rel:naruto_uzumaki+2
# truth @N
You tell him about the night. Not all of it. A big fox, a lot of people who stood in its way, and that there’s a lantern for every one of them.
He looks at the river for a long time. You wait for him to shout. He seems to be waiting for that himself.
“All of them?” he says. “On MY birthday?” And then, in a very small voice: “Did somebody do that on purpose?”
> “No. It’s only a day. It got two things at once.” => “Stupid day,” he says, and wipes his nose on his sleeve. But he comes half a step closer. -> shop ; rel:naruto_uzumaki+6
> “Nobody knows. But it wasn’t you.” => [a18:You hear yourself say it, and you notice that you’re the first one who ever has.|He looks at you as if you’d answered a question he hasn’t asked anybody yet.] -> shop ; rel:naruto_uzumaki+8 ; keep:notyou
# wish @N
“So what do I say now?” he asks. “When somebody says that. What do you have to say?”
He means it. He’s about [year.67.68:five or six|seven or eight], and this is a word he’s never needed.
> “You say thank you. And then you get a present.” => “A PRESENT?” Three people turn round, see who it is, and turn back. -> shop ; rel:naruto_uzumaki+4
> “You say thank you. That’s all.” => “Thank you,” he says very carefully, as if it could break. Then he says it again, because it was fun. -> shop ; rel:naruto_uzumaki+3
# shop @N
He wants to put one in the water, too. The woman with the lanterns sees him coming, and her hand goes over the box.
“Sold out,” she says. There are eleven left. You can count them from here.
> Buy one yourself, and hand it to him in front of her => She takes your money. She doesn’t look at either of you. The boy holds the lantern with both hands, as if it were full to the brim. -> whom ; ryo-40 ; rel:naruto_uzumaki+6
> “There are eleven. I can count, and so can he.” => It goes very quiet round the stall. [a18:“You of all people ought to know,” the woman says. “I do,” you say. “Eleven.”|“Your parents should have a word with you,” says the woman.] In the end she pushes one over the table with one finger. -> whom ; rel:naruto_uzumaki+8 ; rep-1 ; keep:spokeup
> Build one with him, out of what’s lying about => A noodle box, a chopstick, and the end of a candle. It’s crooked, it says “Extra Pork” on the side, and he thinks it’s the best one on the whole river. -> whom ; rel:naruto_uzumaki+9 ; keep:noodlebox ; happy+3
# whom @N
[noodlebox:He kneels down by the water. “Extra Pork” is ready to sail.|He kneels down by the water with his lantern, and then he doesn’t let go of it.]
“You’re supposed to say who it’s for,” he says. “Everybody’s got somebody. I heard them.” He thinks. It’s hard work, you can see that. “I don’t know who mine were. But I must have had some. Right? You can’t come from nobody.”
> “No. Nobody comes from nobody.” => “Then it’s for them,” he decides. “Whoever they are. HEY! THIS ONE’S FROM ME!” It goes under the bridge, comes out again on the other side, and doesn’t sink. He runs along with it as far as the bank goes. -> home ; rel:naruto_uzumaki+6 ; keep:forthem
> ?a18| You knew their faces. You can’t say so. => “They’d be glad about it,” you say. He turns round so fast that he nearly falls in. “How do you know that?” You don’t know what to say, and he sees it. He sees far more than people think. -> law ; keep:nearly
> “Then say it’s for you.” => “For me? I’m not dead!” “No,” you say. “That’s the good thing about it.” He laughs until he’s got the hiccups, and the lantern goes off in zigzags. -> home ; rel:naruto_uzumaki+5
# law @N
“Everybody does that,” he says. “They start something, and then they look like you just did. Why does everybody look at me like that? What did I DO?”
There’s a law. The Third made it so that this boy could have a normal childhood. You think about how well that’s worked out.
> “There’s something that I’m not allowed to tell you. It isn’t your fault.” => He nods slowly. It isn’t an answer. But it’s the first time that anybody has told him there is one. -> home ; keep:notallowed ; rel:naruto_uzumaki+7
> “I don’t know what you mean.” => “Okay,” he says. It’s a very short word, and you’ll remember it for years. -> home ; keep:lied ; trauma+2
> “You did nothing. They’re afraid, and they’ve picked the wrong one.” => He thinks about that all the way over the bridge. “Then I’ll just have to get so good that they stop,” he says. -> home ; rel:naruto_uzumaki+9 ; keep:notallowed
# home @N
You walk along with him for a bit. He lives alone, on the top floor, and he tells you that as if it were an advantage. “I can go to bed whenever I want! I can have noodles for BREAKFAST!”
At the door he stops with the key in his hand.
“So, next year,” he says to the key. “It’s on the same day again. In case you forget.”
> “I won’t forget.” => He slams the door because he’s so happy, and you hear him say sorry to it. -> end ; keep:promised ; rel:naruto_uzumaki+6 ; happy+4 ; tell:naruto_uzumaki={S} wished me a happy birthday, on the bridge. ; log:You met a boy who thought that the lanterns for the dead were for his birthday.
> Give him something out of your pocket: a little purse shaped like a frog => “It’s empty,” you say. “You’ve got to feed it yourself.” He looks into its mouth. He gives it a name on the spot. You can’t remember afterwards whether he said goodbye. -> end ; keep:frog ; rel:naruto_uzumaki+8 ; tell:naruto_uzumaki={S} gave me Gama. He was very thin then. ; log:A boy got his first birthday present from you: a purse shaped like a frog.
> “Good night, Naruto.” => It’s only a name. But he stands there in the door until you’re round the corner, and probably a bit longer. -> end ; rel:naruto_uzumaki+4 ; tell:naruto_uzumaki={S} knew my name and said it in a normal voice. ; log:You took a boy home who had been counting lanterns.`},

{id:'paint',t:'Eleven Minutes',i:'🪣',a:[7,78],yr:[69,73],pr:26,p:'Konoha, half past four in the morning',d:'Somebody’s on the roofs with a rope and four buckets of paint. He isn’t quiet about it.',b:`
# roof @N
Something orange falls past your window. Then a rope. Then a voice says “ow” three times.
On the roof next door sits Naruto with paint in his hair. He’s [walkedon:the one from the bridge, the one you walked past. He doesn’t seem to remember. You do.|grown. The jumper’s still the same one, only the hole’s got company.] Next to him are four full buckets, and a notebook.
“You didn’t see anything,” he says. Then he sees who you are[promised:, and his face goes on like a lamp|frog:, and he holds up the frog purse. It’s got fat|]. “Or did you? Do you want to?”
> “What’s in the notebook?” => He hides it. Then he gives it to you anyway. He’s been waiting for a long time for somebody to ask. -> book
> “What are the buckets for?” => He points with his whole arm at the mountain with the Hokages on it. “They’ve been looking so SERIOUS,” he says. -> book
> [a18:“Down. Now.”|“You’ll get into so much trouble.”] => “I know!” he says happily, and it takes you a moment to see that this is the plan. -> book ; rel:naruto_uzumaki-1
# book @N
It’s a list. Every prank’s got a line, and behind it there’s a number.
‘Chalk dust over the door: 2 minutes. Bucket: 3. Fishmonger’s sign: 7. Swapped all the shoes at the bath house: ELEVEN!!!’
“Is that how long it took?” you ask.
“That’s how long they shouted at me,” says Naruto. “Eleven’s the record. The man knew my whole name.”
> Say nothing for a moment => He takes the book back. “It’s not sad,” he says, although you haven’t said that. “It’s a RECORD.” -> plan ; keep:sawbook ; rel:naruto_uzumaki+4
> “And how long do people talk to you when you haven’t done anything?” => He turns the page over. The back’s empty. He’s never thought of making a list for that. -> plan ; keep:sawbook ; rel:naruto_uzumaki+6
> “I can beat eleven.” => “What? How?” “By not shouting.” You start to talk to him about this and that, the paint, the rope, the weather. After a while he looks at the clock on the tower, and then he looks at you. It’s been fourteen. He writes it down with his tongue between his teeth. -> plan ; keep:fourteen ; rel:naruto_uzumaki+10 ; happy+4
# plan @N
The sky’s getting grey. The rope is much too short, one of the knots is a bow, and at the other end of it he’s planning to hang over a drop of forty metres.
“So,” he says. “You could hold it.”
> Tie a proper knot, and hold the rope => “One word about this to anybody,” you say. “And I’ll deny it, too,” he says, delighted, as if you’d given him a present. -> rock ; keep:accomplice ; rel:naruto_uzumaki+8
> “Not the faces. I’ve got something better.” => You talk him out of the mountain, and into something else. -> better ; keep:better
> Take the buckets away from him => He fights for them like a badger. There’s paint on you, there’s paint on the roof, there’s paint on a cat. -> caught ; keep:tookbuckets ; rel:naruto_uzumaki-3
# better @N
Two streets on lives the old man who repairs umbrellas. His fence has been grey since his wife died, and he’s told the whole street that he doesn’t have the time.
“That’s not a prank,” says Naruto.
“He’ll come out in the morning,” you say, “and he won’t know who it was. All day long he’ll be asking people. He’ll never find out. It’ll drive him mad.”
You can watch it getting through to him.
> Paint the fence with him, before the sun comes up => It’s orange. It was the only colour that was left. The old man comes out at seven, stands in front of it for a very long time, and goes in to fetch a chair. Behind the wall Naruto’s got both hands over his mouth. “He’s not shouting,” he whispers. “Why isn’t he shouting?” -> caught ; rel:naruto_uzumaki+10 ; happy+6 ; keep:fence
> Only show him the house. He should do it alone. => You hear him talking to the fence for an hour. When you pass by later, there’s an old man on a chair in front of it, eating an orange. He looks as if he’d just been told a joke. -> caught ; rel:naruto_uzumaki+6 ; keep:fence
# rock @N
He’s hanging in front of the Second’s nose, singing. From up here you can see the whole village waking up: a lamp, a chimney, a dog. Then the first shout.
“THEY’VE SEEN IT!” he yells up to you. He sounds as if it were good news. Down there more and more people are coming together, and all of them are looking up at him. All of them.
Two chūnin are coming over the roofs.
> Haul him up, and run => He weighs next to nothing. The buckets weigh more. -> ran / caught ; test:speed|28
> “Jump! I’ve got the other end!” => You have, too. For about two seconds. -> ran / caught ; test:strength|30
> Stay where you are, and take half of the blame => “We did it,” you say. We. He looks at you from the side as if you’d said something in a foreign language. -> caught ; keep:halfblame ; rel:naruto_uzumaki+12 ; rep-3
# ran @N
Four roofs, one laundry line, one very surprised lady in a bath. Then you’re both lying behind a chimney, and neither of you can breathe because you’re laughing so much.
“We could’ve got away,” Naruto says after a while. He looks back at the mountain, where the crowd’s already going home. The laughing’s got stuck somewhere. “I never do, normally.”
“Why not? You’re fast.”
“If I get away,” he says, “it’s only zero minutes.”
> “Then come along, we’ll go back. I’ll come with you.” => You go and get shouted at together. It’s half an hour. The Third himself comes, and behind his pipe he’s doing something with his mouth that he shouldn’t be doing. Naruto forgets to look at the clock. -> caught ; keep:halfblame ; rel:naruto_uzumaki+9
> “You can come by without having done anything, you know.” => “Just like that?” he asks. “Just like that,” you say. He writes it down in the notebook, so that he’s got it in writing. -> caught ; keep:justcome ; rel:naruto_uzumaki+9
# caught
[tookbuckets:The noise has woken up the whole street, and with it|fence:On the way home you both walk straight into|In the end he’s standing in front of the mountain with a brush and a sponge, and on the ladder below him sits] a young teacher from the Academy with a scar across his nose. Iruka. He looks like somebody who’s been running since five.
[fence:“I’ve seen the fence,” he says to Naruto. That’s all he says. Then he has to look the other way.|“Every nose,” he says to Naruto. “Into the corners.” It doesn’t sound as angry as he’d like it to.]
Later he’s standing next to you, a bit apart. “He’s in my class,” he says. “I lost my parents in that night, you know. In my first year with him I couldn’t even look at him.” He looks at him. “And then I saw that he’d noticed.”
> “What did you do then?” => “Nothing clever,” says Iruka. “I shouted at him. And then I bought him noodles.” Down there Naruto’s begun to sing again. “It turned out that he’s mostly hungry.” -> end ; rel:iruka_umino+10 ; keep:iruka ; xp+20 ; log:Naruto painted, somebody shouted, and Iruka told you why he stays.
> “He keeps a list of how long you all shout at him.” => Iruka doesn’t say anything for a long time. Next week, you hear, he keeps Naruto in after class and does his sums with him. It takes two hours. Nobody shouts. -> end ; rel:iruka_umino+12 ; keep:iruka ; rel:naruto_uzumaki+4 ; log:You told Iruka about a notebook with minutes in it.
> “He’ll never sit still. You should give up on him.” => “Yes,” says Iruka, “that’s what they said about me, too.” He says it politely. He doesn’t say anything else to you that day. -> end ; rel:iruka_umino-6 ; keep:doubted ; log:Iruka didn’t give up on Naruto, although you told him to.`},

{id:'chair',t:'The Empty Chair',i:'🪑',a:[8,80],yr:[71,74],pr:28,p:'The Academy, on parents’ day',d:'There’s a chair at the back for every family. One of them is always free.',b:`
# room @N
Once a year the parents come and sit at the back of the classroom on chairs which are much too small for them. [student:Yours have come, or they’ve sent somebody, and you’re trying to look clever from behind.|You’re here because somebody asked you to come, and you’ve said yes before you thought about it.]
In the third row sits Naruto, very straight. The chair behind him is the only one that’s empty.
Then the door opens, and in comes a very old man with a stick. He’s got a white beard, a hat, and three thin lines on each cheek. He sits down on the empty chair, and it’s only now that you notice that there’s nobody in the third row any more.
> Look at the old man’s shoes => They’re sandals, size small, and there’s orange paint on them. -> grandpa ; keep:sawgrandpa
> Sit down next to him => “Good day,” croaks the old man. “I’m the grandfather. Of Naruto. He’s the best in the class.” -> grandpa ; rel:naruto_uzumaki+3
> ?!a18| Put up your hand and tell => Everybody turns round. There’s a small bang, some smoke, and Naruto’s sitting on the big chair with his feet not reaching the floor. Everybody laughs. He laughs, too, the loudest of all. It’s the worst laugh you’ve ever heard. -> outside ; keep:told ; rel:naruto_uzumaki-8 ; trauma+2
# grandpa @N
Iruka’s seen it, of course. You can see that he has, because for a moment he forgets what he’s been writing on the board. Then he turns round and says in a perfectly normal voice: “Good day, sir. We’re glad that you could come.”
The old man sits up a little. “I’ve had a long journey,” he says.
A woman in the row in front of you whispers something to her husband. It isn’t a nice word, and it’s loud enough.
> “My compliments, sir. You must be proud of the boy.” => The old man’s eyes get very shiny. “Yes,” he says. “He’s... he does his best. Nobody ever sees that, but I have.” -> clone ; rel:naruto_uzumaki+10 ; keep:proud
> Lean forward, and say to the woman: “That’s his grandfather you’re talking about.” => She goes red up to her ears. The old man looks straight ahead, but his stick has stopped shaking. -> clone ; rel:naruto_uzumaki+9 ; rep-1 ; keep:spokeup
> Whisper: “You’ve forgotten the whiskers.” => A small, terrified silence. “Runs in the family,” the old man whispers back. -> clone ; rel:naruto_uzumaki+7 ; happy+3
# clone @N
Then everybody has to come to the front and show something: a clone of themselves, the easiest thing there is.
The old man’s suddenly in a great hurry to get to the toilet. A minute later Naruto comes in, out of breath. He puts his hands together, there’s smoke, and next to him on the floor lies something that looks like him after three weeks of flu.
It’s quiet. Then somebody giggles.
> Clap => You’re the only one. It sounds terribly loud. Naruto looks for whoever it is, and finds you. -> outside ; rel:naruto_uzumaki+8 ; keep:clapped
> Watch his hands => It isn’t his hands. The seals are right. It’s that he puts in ten times too much, like somebody who’s watering a flower with a river. -> outside / outside ; test:perception|32 ; keep:toomuch
> Look out of the window until it’s over => It’s over very slowly. -> outside
# outside @N
Afterwards the yard’s full of families. There’s a swing under the tree, and on it sits somebody who’s pretending that he’s only tying his shoe.
[told:He doesn’t look up. “Now you can laugh again,” he says.|“He had to leave early,” Naruto says when you come. “My grandpa. Important business.”]
> [told:“I’m sorry. That was mean of me.”|“He’s welcome to come again next year.”] => [told:He kicks a stone. It takes a long time until it’s stopped rolling. “Okay,” he says then. He’s not good at staying angry. It’s one of the most unfair things about him.|He grins at the ground. “He’ll think about it.”] -> noodles ; rel:naruto_uzumaki+7
> Push the swing => He says that he’s much too old for that. He says it on the way up, and on the way down, and on the way up again. -> noodles ; rel:naruto_uzumaki+6 ; happy+2
# noodles @N
You end up at Ichiraku’s. He eats four bowls, and between the third and the fourth he tells you that he’s going to be Hokage.
“Everybody laughs when I say that,” he says. “But think about it! It’s your JOB to look at the Hokage. They can’t walk round him.”
[clapped:He looks into his bowl. “You clapped,” he says to the noodles. “That was a really bad clone.”|The old cook puts an egg into his bowl, and it isn’t on the bill.]
> “Then you’ll need a better clone.” => [toomuch:You tell him about the flower and the river. He’s never heard that he’s got too MUCH of something. He asks you to say it again.|You practise behind the shop until it’s dark. The clones look better. The last one’s only got the flu for one week.] -> form ; rel:naruto_uzumaki+8 ; keep:helped ; xp+30
> “And if they still don’t look at you when you’re Hokage?” => He puts down the chopsticks. It takes a while. “Then I’ll look at THEM,” he says. “And I’ll know what it’s like. The others wouldn’t.” You think that over for a long time on the way home. -> form ; rel:naruto_uzumaki+7 ; keep:lookback
> “Hokage. You?” => “ME!” he says with his mouth full. It hits the menu on the wall. -> form ; rel:naruto_uzumaki+2
# form @N
When he’s paying, a crumpled piece of paper falls out of [frog:the frog’s mouth|his pocket]. It’s from the Academy. ‘Person to be told, if anything happens:’ and then an empty line.
“That’s nothing,” he says quickly. “I always leave that free. Then they put a stroke there.”
> Write your name on the line => You need three seconds for it. He folds up the paper as if it were made of glass, and he forgets to put his change away. -> end ; keep:signed ; rel:naruto_uzumaki+15 ; tell:naruto_uzumaki={S} wrote a name on the empty line. ; log:On Naruto’s school paper your name is now on the line that was always empty.
> “Ask Iruka. I think that he’d like to.” => “Do you think so?” He runs off at once. The next day he tells you that Iruka had something in his eye for a while. -> end ; keep:irukasigned ; rel:naruto_uzumaki+8 ; rel:iruka_umino+6 ; log:Iruka’s name is on Naruto’s school paper, and it was your idea.
> Give it back to him, and say nothing => He puts it away. “See,” he says. “A stroke’s all right. A stroke looks like a one.” -> end ; keep:stroke ; trauma+2 ; log:There’s still a stroke on Naruto’s school paper.`},

{id:'scroll',t:'The Night of the Big Scroll',i:'📜',a:[9,85],yr:[74,75],now:true,pr:70,when:'!kage',p:'Konoha, after midnight',d:'Half the village is out hunting for one boy, and some of them don’t want to find him alive.',miss:['rel:naruto_uzumaki-3'],b:`
# knock
[signed:It’s hammering at your door in the middle of the night. A chūnin with a list. “It says here that you’re to be told if anything happens.” He clears his throat. “Something’s happened.”|irukasigned:Iruka’s standing in front of your door without his jacket. “He listens to you,” he says. “Help me.”|There are steps on the roofs, a lot of them. Then a voice in the street: “The fox brat! He’s got the Scroll of Seals!”]
Today was the exam. Naruto failed it for the third time, because of the clones. And tonight he walked into the Hokage’s house and out again with the most dangerous scroll in the village under his arm.
Down in the street they’re giving out torches. One of the men says what they’re all thinking: “We should have done it years ago.”
> Stand in their way first => “He’s a child,” you say. “He’s a [year.74:twelve|thirteen]-year-old child who’s failed an exam.” Two of them put out their torches. It’s not many. It’s two. -> where ; rep+2 ; keep:stoodup
> Go off on your own, quickly => They’ll look for a monster. You’re looking for a boy who wants to pass an exam. That’s a different place. -> where
# where
Where does he go when he doesn’t want to be found, but would like to be?
> To the bridge with the lanterns => Nobody. But on the railing, scratched into the wood, there are small strokes in rows, very old ones and new ones. He’s been counting for a long time. And there’s fresh mud, going north. -> forest
> ?justcome/fourteen/fence/halfblame| He wrote it down for you once: he can always come by => You turn round and run home. There’s something on your doorstep: a note with a drawing of a hut in the forest. ‘BIG SURPRISE!!! COME AND LOOK!!!’ He’s written the direction on it. He’s the worst thief in the history of the village. -> forest ; keep:note
> Follow the trail through the forest => He’s broken every single twig on the way. -> forest / late ; test:perception|35
# late
You lose an hour in the wrong valley. When you hear the voices, somebody’s already shouting.
> Run => You come out between the trees, and the first thing you see is that Iruka’s bleeding. -> mizuki ; keep:latecomer
# forest @N
A hut, a clearing, moonlight. Naruto’s sitting on the ground next to the scroll, and it’s bigger than he is. His hands are raw. He must have been making the same seal for hours.
“You came!” He beams. He’s so tired that he’s swaying. “I’ve only managed one. But Mizuki-sensei says that if I can do ONE from this, I’ve passed! It’s a secret exam. For special cases!”
> “Naruto. There is no secret exam.” => You can see it working in him. The scroll. The guards who were so easy to pass. The kind teacher. “But he bought me an ice cream,” he says. -> mizuki ; rel:naruto_uzumaki+4 ; keep:warned
> “Show me what you’ve learned.” => He puts his fingers together, and for a moment the whole clearing holds its breath. There isn’t one Naruto. There are a dozen, and every one of them’s solid, and all of them are grinning. [toomuch:The river’s found something big enough to water.|“That one isn’t in the exam,” you say, when you can speak again.] -> mizuki ; rel:naruto_uzumaki+6 ; keep:sawclones ; xp+30
> Roll up the scroll before anybody comes => You’ve got it half shut when somebody behind you starts to clap, slowly. -> mizuki
# mizuki @N
Mizuki’s standing on a branch. He’s got a friendly face. He’s had it for years. On his back there are two throwing stars as big as cartwheels.
“How touching,” he says. “Has anybody told you why they all hate you, Naruto? There’s a law against it. Iruka knows. The old man knows. Everybody knows except you.” He’s enjoying every word. “You ARE the fox. You killed Iruka’s parents. It’s inside you, and it’s you, and that’s why nobody ever sat on that chair.”
There’s no wind at all. Naruto’s looking at his own hands. Then he looks at you, and not at Iruka.
“Did you know?” he asks.
> ?lied| “Yes. And I lied to you, on the bridge.” => “I know,” says Naruto after a while. “You went red.” It isn’t forgiven. But he hasn’t stepped back. -> star ; rel:naruto_uzumaki+3 ; keep:confessed
> ?notallowed| “I told you that there was something. I wasn’t allowed to.” => “That it isn’t my fault,” he says. He’s remembered it, word for word, all these years. -> star ; rel:naruto_uzumaki+10 ; keep:kept
> ?a24| “Yes. All of us did. And not one of us told you. That’s on us, not on you.” => He’s breathing very fast. It’s the first time that anybody has put it that way round. -> star ; rel:naruto_uzumaki+6
> ?!a24| “No. But now I know why you can do a dozen at once.” => It’s such a stupid thing to say. For half a second there’s something like a hiccup, and it could almost have been a laugh. -> star ; rel:naruto_uzumaki+8
> “He’s right about one thing. It’s in you. He’s wrong about the rest.” => “How do you know?” “Because it can’t [fence:paint fences|count lanterns],” you say, or something like that. You don’t remember it exactly later. He does. -> star ; rel:naruto_uzumaki+8
# star
Mizuki’s finished talking. He takes the big star off his back, and he throws it. Not at you. It’s turning quite slowly, or that’s how it seems to you, and Naruto’s sitting on the ground and hasn’t even put his arms up.
Iruka’s already running.
> Run, too => You both get there. That’s the only reason why it isn’t the end of anybody: it’s got two backs to go through and doesn’t manage either. “Why?” says Naruto underneath you both. “Because it was a rotten day for you,” Iruka gets out, “and nobody was there.” -> clones ; wound:a deep cut across the back|2|22 ; keep:shield ; rel:naruto_uzumaki+15 ; rel:iruka_umino+12
> Go for Mizuki. Iruka will manage the star. => You trust him to, and he does manage it. It costs him the skin of his back. And you’ve got your hands on Mizuki. -> won / lost ; fight:Mizuki
> Shout: “NARUTO! ALL OF THEM!” => He hears you. You don’t know from how far away. But his fingers find each other by themselves. -> clones ; keep:called ; rel:naruto_uzumaki+8 ; rel:iruka_umino+3
# won @N
Mizuki’s lying on his face, and his friendly expression is somewhere underneath. “You’d risk your neck for THAT?” he spits.
“That,” you say, “has got a name.”
Behind you it’s got light. No, not light: orange.
> Turn round => There are hundreds of them. -> clones ; rep+3 ; keep:beatmizuki ; rel:naruto_uzumaki+8
# lost @N
Mizuki’s good. He’s been hiding for years how good he is. You’re lying in the leaves, he’s standing over you with the second star, and he takes his time.
“Touch them,” says a voice, “and I’ll kill you.”
It’s quite a quiet voice. You’ve never heard Naruto speak quietly before.
> Lift your head => There are hundreds of them. -> clones ; hp-12 ; rel:naruto_uzumaki+6
# clones @N
They’re sitting on every branch. They’re standing between the trees as far back as you can see, with raw hands and wet faces, and all of them are looking at one single man.
All his life nobody’s wanted to look at Naruto. Now Mizuki’s got to look at all of him.
It takes a good deal longer than eleven minutes.
> Hold Iruka upright, so that he can see it => “I taught him that,” says Iruka. “No, I didn’t.” He’s laughing and crying, and it makes his back bleed. -> dawn ; rel:iruka_umino+8
> ?a12&!student| Watch his fingers. You want to be able to do that, too. => It’s one seal, and a great deal of courage. By the time it’s light you can do two of yourself. He shows you how, and he’s unbearably proud of it. -> dawn ; learn:tq_senju_shadow_clone ; rel:naruto_uzumaki+6
# dawn @N
It’s getting light. Naruto’s got to shut his eyes, Iruka’s said so. There’s a rustling. Then there’s something cool on his forehead, a bit too big, and tied by somebody whose fingers are shaking.
“You’ve passed,” says Iruka.
[shield:You’re leaning against a tree and have to be careful when you laugh. It hurts in the back.|signed:You think of a line on a piece of paper. You’d write on it again.|You look the other way for a moment, so that they’ve got it for themselves.]
> “Noodles. I’m paying.” => He doesn’t shout. He just nods, very often, one after the other. Then he does shout. They hear it as far as the gate. -> october ; ryo-120 ; rel:naruto_uzumaki+8 ; happy+6
> Walk back through the main street with him. Not round it. => It’s morning, the shops are opening, and everybody sees the three of you: the teacher, you, and in the middle the boy with the headband. [fence:One old man, on a chair in front of an orange fence, stands up.|Nobody shouts. One shopkeeper takes off his cap, and then looks as if he didn’t know why.] -> october ; rel:naruto_uzumaki+10 ; keep:mainstreet ; rep+2
# october @N
In October there are lanterns again. You’ve come late. He’s already on the bridge, and he isn’t counting.
“Now I know who they’re for,” he says. “I’ve thought about whether I’m still allowed to come.”
He’s got something behind his back. [noodlebox:It’s a noodle box with a chopstick for a mast. “Extra Pork the Second,” he says.|It’s a lantern that he’s made himself, and it’s crooked.]
> “You more than anybody. You’ve lost somebody in that night, too.” => He thinks about it, and it’s like watching somebody find a door in his own house. “Yes,” he says. “That’s true.” He puts it on the water. After that he turns round to you and puts out his hand, palm up. “So! Birthday! Where’s my present?” -> end ; keep:october ; end:friend ; rel:naruto_uzumaki+12 ; happy+8 ; line:lanterns=Somebody in our family stood on the bridge with Naruto Uzumaki when nobody else would. ; tell:naruto_uzumaki={S} was there in the night with the scroll, and in October as well. ; log:Naruto passed after all, and in October he put his own lantern on the river.
> Put yours next to his, and don’t say anything => Two lights go under the bridge. They bump into each other, and they come out on the other side still side by side. “Ninety-three,” says Naruto after a while, and he’s quite calm about it. -> end ; keep:october ; end:friend ; rel:naruto_uzumaki+10 ; heal+6 ; line:lanterns=Somebody in our family stood on the bridge with Naruto Uzumaki when nobody else would. ; tell:naruto_uzumaki={S} was there in the night with the scroll, and in October as well. ; log:Naruto passed after all, and in October there were two lanterns side by side.`}
]});

ENGINE.define('story','gaara_steps',{title:'Ten Steps from Gaara',icon:'🏜️',when:'village.suna&!kin.gaara_kazekage&!host.shukaku',gap:1,w:{G:'gaara_kazekage'},chapters:[
{id:'ten',t:'Ten Steps',i:'🌙',a:[6,75],yr:[69,72],pr:30,asks:99,p:'The highest roof in Suna, long after midnight',d:'Somebody’s sitting up there every night. The whole street has got used to not looking up.',b:`
# stairs @G
It’s the hottest night of the year, and you can’t sleep. Other people take their mats up to the roof. In your street nobody does, and nobody says why. You’ve only wanted some air.
At the other end of the roof sits a small boy with red hair. He’s got a bear on his knees, a cloth one, and it’s missing an eye. The sand on the tiles is moving, although there’s no wind.
He doesn’t turn round. “How much are they paying you?” he asks.
> “Nobody’s paying me. It’s hot downstairs.” => He thinks about whether that could be a trick. You can hear him thinking. “It’s hot up here, too,” he says then. -> line ; rel:gaara_kazekage+4
> “Paying me for what?” => “The last one got a house,” says the boy. “He’d have got one.” -> line ; keep:asked
> Go back down again, slowly and backwards => The sand follows you as far as the first step. It stays there all night. You know that because you lie awake, and hear it. -> end ; keep:backed ; trauma+3 ; log:On a hot night you met Gaara on the roof, and you went down again.
# line @G
The sand runs over the tiles and draws a line. It’s very straight. It’s about ten steps away from him.
“You can sit there,” says Gaara. “Up to there nothing’s ever happened to anybody.”
He says it like somebody who’s measured it.
[a16:You know that this is the Kazekage’s son. You know about the uncle who looked after him, too. The whole village knows about that night, and nobody knows anything exact.|At school they’ve told you what to do if you meet him: run, and don’t scream. You’ve forgotten what comes after that.]
> Sit down exactly behind the line => He looks at your feet, and then at the line. You’ve got the feeling that you’ve passed something. -> bear ; rel:gaara_kazekage+6 ; keep:respected
> Sit down on the line => The sand twitches as if somebody had stepped on its tail. Gaara’s got up. “Not THERE,” he says, and he sounds frightened. It takes you a moment to understand that he’s afraid for you. -> bear ; rel:gaara_kazekage+4 ; keep:afraidforyou
> “And how far’s the nearest that somebody’s sat?” => He’s quiet for a long time. “My uncle sat next to me,” he says. -> uncle ; rel:gaara_kazekage+2
# uncle @G
“He cut his finger once,” Gaara tells you. “So that I’d see that everybody’s made of the same thing. And he said that I was loved. And afterwards he said that I wasn’t.” He says it as if he were reading it from a wall. On his forehead there’s a red sign, and it isn’t old. “One of them must be a lie. I’m still working out which.”
> “People say terrible things when they’re told to.” => “Who told him?” asks Gaara. Then he answers it himself, and you wish that you’d kept your mouth shut. -> bear ; keep:father ; rel:gaara_kazekage+4
> “Maybe both were true.” => “That’s not possible,” he says. But he lets the sand lie down, so that he can think better. -> bear ; keep:both ; rel:gaara_kazekage+7
> Don’t say anything. Stay sitting. => It’s a long silence. It’s not a bad one. A dog barks, a lamp goes out. You’re both still there. -> bear ; rel:gaara_kazekage+6
# bear @G
“What’s your bear called?”
“Bear,” says Gaara. Then: “Why aren’t you asleep?”
[mourning:You tell him the truth: that you see things when you shut your eyes. He nods like an old man.|“Too hot,” you say. “And you?”]
“I’m not allowed to,” he says. “If I sleep, it comes out. It eats me from the inside, a bit each time. So I don’t.” He strokes the bear with one finger. “Not ever.”
You count back how old he is. You try to imagine that many nights.
> “What do you do all night?” => He’s never been asked. “I count the lamps,” he says. “I know when everybody goes to bed. The baker’s always the last one. The woman in the yellow house cries on Thursdays.” He’s watching over a whole village that locks its doors against him. -> eye ; rel:gaara_kazekage+7 ; keep:lamps
> Tell him a story, a really long one => It’s about a lizard who wants to be a dragon. You make it up as you go along, and it gets worse and worse. He listens without moving. “The lizard should have stayed under the stone,” he says at the end. “Then there’d be no story,” you say. He’s got to think about that. -> eye ; rel:gaara_kazekage+9 ; keep:lizard ; happy+3
> “I’ve got to go down now.” => “Yes,” says Gaara. “They all do.” It isn’t a reproach. It’s worse. -> eye ; keep:left
# eye @G
It’s getting light behind the wall. The bear has fallen over. One of its seams is open, and it’s losing its stuffing. The sand’s tried to push it back in, and you can see that it’s tried often.
> [a13:You’ve always got a needle with you, for sails and for skin.|You’ve got a button in your pocket. It’s blue.] Offer to mend it => He’s got to hand it over the line. For that he’s got to let go of it. It takes until the sun’s over the wall. Then the bear comes, carried on a very small wave of sand, as carefully as an egg. You sew. When you send it back it’s got two eyes, and they don’t match. -> end ; keep:bear ; rel:gaara_kazekage+14 ; tell:gaara_kazekage={S} sewed an eye on Bear. It is blue. ; log:You sat on a roof ten steps away from Gaara, and you mended his bear.
> “I’ll come up again.” => “When?” he asks at once, and then he tries to look as if he didn’t care. “When it’s hot,” you say. In Suna it’s always hot. He works that out after you’ve gone. -> end ; keep:again ; rel:gaara_kazekage+9 ; tell:gaara_kazekage={S} sat behind the line until morning. ; log:You sat on a roof ten steps away from Gaara until it got light.
> Get up and go => On the stairs you hear him talking. He’s telling somebody that the lizard, or the lamp, or you, wasn’t so bad. The bear doesn’t answer. -> end ; rel:gaara_kazekage+3 ; log:You spent half a night on a roof with Gaara.`},

{id:'seven',t:'Seven Steps',i:'🩸',a:[8,78],yr:[72,75],pr:30,mood:'hard',when:'!kage',p:'The same roof',d:'A man in a good coat asks you whether the boy’s upstairs tonight.',miss:['rel:gaara_kazekage-3'],b:`
# order
[ninja:You’ve been called to the Kazekage’s house, by the back door. Rasa’s standing at the window. He doesn’t offer you a chair.|A man in a good coat is standing in your doorway. He’s got a Kazekage’s seal on his glove, and he smiles as if his teeth had been counted.]
“[backed:You’ve been up there, and you came down again on your own feet|You’ve sat up there with him. He lets you come nearer than the others],” [ninja:says Rasa|says the man]. “That’s useful.” On the table there’s a small bottle. “In tea. He won’t taste it. It would be a kindness, for the village and for him.”
[dead.rasa_kazekage:The order’s old. Whoever gave it is dead, and somebody’s still carrying it out.|You think: that’s his father’s seal.] You think of a small boy who asked you how much you were getting.
> “No.” Just that. => [ninja:“You know what it means to refuse an order,” says Rasa. He doesn’t sound angry. He sounds like somebody who’d half hoped for it.|The man goes on smiling. “Then somebody else will,” he says.] -> up ; keep:refused ; rel:rasa_kazekage-6
> Take the bottle => It’s quite cold in your hand. You go up the stairs, and you don’t know yet yourself what you’re going to do with it. -> up ; keep:bottle
> “And how many have you already sent?” => [ninja:“Five,” says Rasa, and he looks out of the window. “Six, with his uncle.”|“Five,” says the man. “Six, with the uncle. You’d be the first with any prospects.”] -> up ; keep:refused ; keep:number
# up @G
He’s bigger. The bear’s gone, or he’s hidden it. The gourd on his back’s nearly as tall as he is, and the sand up here isn’t yellow any more. It’s got brown patches, and you know what they are.
The line’s there, too. It’s nearer than before: seven steps. You don’t think that that’s a kindness. He’s got better at it.
“Don’t sit down,” says Gaara. “Tonight I want to know something. When I kill somebody I can feel that I’m there. The rest of the time I’m not so sure.” He looks at you with interest. “How do YOU do it?”
> ?bottle| Put the bottle down on the line => “That’s from your father,” you say. “It’s for your tea. I thought that you ought to know.” -> bottle ; rel:gaara_kazekage+12 ; keep:honest
> “I’m there when somebody knows my name and says it. Gaara.” => The sand’s already lifted off the tiles. At the last word it stays where it is, in the air, like a held breath. -> name ; rel:gaara_kazekage+6
> “I get hungry. I get cold. Dead people don’t do that.” => “I don’t get cold,” he says. “Then come down in winter,” you say, “and I’ll show you how it’s done.” He doesn’t know what to do with that. -> name ; rel:gaara_kazekage+5
> ?bottle| Pour him tea => Your hand’s quite steady. That’s the worst part. The cup goes over the line on a wave of sand. -> tea ; keep:poured
> Go for him, before he goes for you => You think: it’ll never be easier than now. -> beat / crushed ; fight:Gaara of the Sand ; keep:attacked
# tea @G
He lifts the cup. He looks into it. Then he looks at you over the rim, for quite a long time, and you can see the little boy with the bear in there, very far down, like somebody at the bottom of a well.
“The sand won’t let me,” he says. “It always knows. It closes the cup.” The cup breaks. “You’re number seven.”
> “Then do it. I’ve earned it.” => You shut your eyes. Nothing comes. When you open them again there’s nobody on the roof but you, and there’s a circle of sand round your feet. It’s not even scratched your skin. You sit there until midday. -> end ; keep:betrayed ; rel:gaara_kazekage-25 ; trauma+12 ; tell:gaara_kazekage={S} poured me the tea. ; log:You brought Gaara the poison. He let you live, and you don’t know why.
> Run => The stairs are full of sand. Something closes round your leg and squeezes, only once. -> end ; keep:betrayed ; wound:a crushed leg|3|25 ; rel:gaara_kazekage-30 ; trauma+8 ; tell:gaara_kazekage={S} poured me the tea, and ran. ; log:You brought Gaara the poison. The sand remembers your leg.
# bottle @G
He turns the bottle round in the light. The sand climbs over his shoulder to have a look, too, like a curious cat.
“He could have come up himself,” says Gaara. “It’s only four flights.”
And that’s the first time that you hear something in his voice, only a hair, and it isn’t cold.
> “Come away from the edge. Sit down.” => He sits down where he’s standing. He puts the bottle between you both like a chess piece. “You were number seven,” he says, “and you’ve told me.” He repeats it a few times in different ways, to see if it holds. -> stay ; rel:gaara_kazekage+8
> “I’ll take it back to him. And I’ll tell him what I think.” => You really do that, in the morning. It’s a short conversation, and it costs you a good deal. But Gaara’s seen from up there which door you went through. -> stay ; rel:gaara_kazekage+12 ; rep-3 ; keep:wentback ; rel:rasa_kazekage-8
# beat @G
You’re through. You don’t know how. Your blade’s at his neck, and all the sand of the roof’s standing in the air around you both like a wave that’s forgotten how to break.
He isn’t afraid. That’s what’s so terrible. He’s looking at you with relief.
> Lower the blade => “Why?” he asks. He honestly doesn’t know. “Because you’re [year.72:nine|ten], more or less,” you say, and you’ve got to sit down. -> stay ; rel:gaara_kazekage+6 ; keep:lowered ; trauma+4
> Hold it there a moment too long => The wave remembers. -> crushed ; keep:hesitated
# crushed @G
It’s got you by the arm. It gets tight, and then tighter, and then something cracks, and it’s you.
“There,” whispers Gaara. “Now I can feel it.” And then, much more quietly, puzzled: “It isn’t nice at all.”
The sand lets you fall.
> Stay there, on your knees => “Why don’t you run away?” he asks. “My legs don’t want to,” you say through your teeth. It’s the truth. He seems to like that you’ve told it. -> stay ; wound:a crushed arm|2|22 ; rel:gaara_kazekage+4
> Crawl to the stairs => He doesn’t come after you. He never comes after anybody. That’s what you think about at night, later on. -> end ; wound:a crushed arm|3|25 ; rel:gaara_kazekage-8 ; trauma+6 ; log:On the roof Gaara’s sand broke your arm. He seemed surprised by it.
# name @G
“Say it again,” says Gaara.
You say it again. The sand’s trembling. In his face there are two people pulling at one rope, and the one that’s stronger has got yellow eyes.
“It wants me to do it,” he says between his teeth. “It always wants it. It’s very loud today. Talk. Say something. Quickly.”
> ?lizard/again| [lizard:“Do you remember the lizard?”|“I’ll tell you a story. There was once a lizard.”] => [lizard:You take up the story where it stopped.|You’ve never told anybody a story so fast.] The lizard’s now in the dragon’s house, and it’s much too big for him, and all the cups are on the top shelf. You talk until your voice has gone. When you look up, his eyes are green again. -> stay ; rel:gaara_kazekage+12
> “The baker’s lamp. Is it still on?” => [lamps:He told you once that it’s always the last one.|It’s the only thing that you can see from here, and it comes into your head just like that.] He’s got to turn his head to look. “Yes,” he says after a while. “And the yellow house?” “Dark. It’s Monday.” Lamp by lamp you go through the whole village together, and at some point the sand’s lying on the tiles again and is only sand. -> stay ; rel:gaara_kazekage+12
> ?bear/again/respected| “[bear:Has Bear still got both eyes?|Where’s Bear?]” => It’s quite quiet. Then a bit of sand opens, down in the gourd, where nobody ever gets to look. There’s [bear:something blue shining|an ear made of cloth] in there. “He’s asleep,” says Gaara hoarsely. “One of us should be.” -> stay ; rel:gaara_kazekage+14 ; keep:bearsafe
> Talk about anything. Loudly. Without a pause. => About goats. About your aunt’s teeth. You’ve no idea afterwards what you said, only that you didn’t stop. -> stay / crushed ; test:intelligence|34
# stay @G
Morning. The two of you are sitting there, and between you there are seven steps and a great many things that have nearly happened.
“In Konoha there’s going to be an exam,” says Gaara. “They’re sending me. They think that I don’t know what for.” He looks at his hands. “A lot of people will be there. I’ll find out who’s real.”
> “Come back. That’s all I’m asking.” => “Nobody’s ever asked for that,” he says. He says it like a fact about the weather. -> end ; keep:comeback ; rel:gaara_kazekage+8 ; tell:gaara_kazekage={S} asked me to come back. ; log:After a bad night on the roof you asked Gaara to come back from Konoha.
> “And if you meet somebody there who doesn’t run away?” => He’s never considered that. “Then I’ll kill him,” he says slowly. “Or ask him how he does it.” -> end ; keep:question ; rel:gaara_kazekage+6 ; tell:gaara_kazekage={S} stayed at seven steps, and talked. ; log:You gave Gaara a question to take with him to Konoha.
> Move one step nearer before you go => Six. The sand looks at him. He looks at the sand. Nothing happens, and it’s the loudest nothing you’ve ever heard. -> end ; keep:six ; rel:gaara_kazekage+9 ; tell:gaara_kazekage={S} came one step nearer. ; log:On a roof in Suna you took one step towards Gaara.`},

{id:'three',t:'Three Doors',i:'🚪',a:[9,80],yr:[75,77],gap:1,pr:34,p:'Your own door, at breakfast time',d:'For the first time he’s come down from the roof. He wants to know how something’s done.',b:`
# door @G
It’s knocking. It’s a very polite knock, three times, with the same pause each time. Outside is Gaara.
You’ve never seen him by daylight, down here. He’s got a graze on his cheek and he’s standing three steps away from your doorstep. The street’s empty. Every shutter’s closed.
“In Konoha somebody beat me,” he says. “He was crawling on the ground, and he still came nearer. He’s got one like mine inside him. And he said that he does it for his friends.” He stops. “I want to say sorry to some people. I don’t know how it goes. You’re the only one I could ask.”
[betrayed:He looks at your hands, only for a moment. “I know that you brought the tea,” he says. “I’m asking you all the same. You know what it’s like to have done something.”|attacked:He looks at your arm. “I’ll begin with that,” he says. “Sorry.” It sounds as though he’d practised it on a wall.|]
> “Come in. Have you had breakfast?” => He’s never been in anybody’s kitchen. He sits on the very edge of the chair, and holds the bread like a document. “It’s warm,” he says. -> list ; rel:gaara_kazekage+8 ; keep:breakfast
> “You don’t say it for yourself. You say it for them.” => He nods. He’s brought something to write with. He writes it down. -> list ; rel:gaara_kazekage+5
> ?betrayed| “I’ll have to begin, then. I’m sorry about the tea.” => It takes a while. “It works,” says Gaara, astonished, and puts a hand on his own chest, as if he’d heard something in there. -> list ; rel:gaara_kazekage+18 ; heal+8 ; keep:forgiven
# list @G
There’s a list. It’s long. He hasn’t left anybody out, and next to some of the names there’s only: ‘a man with a brown coat’.
“I can’t bring anybody back,” he says. “Should I leave it, then?”
> “No. But start with three. Not with all of them.” => He folds the paper so that three names are on top. -> doors ; keep:list
> “They won’t forgive you. Not all of them. Go anyway.” => “I know,” says Gaara. “I wouldn’t, either.” He’s already standing. -> doors ; keep:list ; rel:gaara_kazekage+4
# doors @G
[seq:Three doors, then. You walk next to him, and the distance has got so small that you’ve stopped counting. Behind the shutters people are holding their breath.|He’s standing in the street and looking at the next name. His ears are red. He’s still here.|The sun’s going down. There’s only one door left, or none, depending on how brave you both still are.]
>* The yellow house. The woman who cries on Thursdays. => She opens the door, she sees him, and she shuts it again. He stands there. Then he bows to the door, very low, and says it to the wood. All of it. It takes a quarter of an hour. When you’re already at the corner, you hear the bolt. She doesn’t come out. But she’s listening whether you’re really going. -> doors ; rel:gaara_kazekage+6 ; trauma+2 ; keep:yellow
>* The tailor’s boy who hasn’t walked properly since that summer => He’s about Gaara’s age, he’s got pins in his mouth, and he doesn’t scream. “You broke my leg,” he says. “Yes,” says Gaara. “Hold this,” says the boy, and pushes a sleeve into his hand. The sand holds the thread, the needle, the lamp, and eleven buttons at once. They don’t talk for two hours. “Come back tomorrow,” says the boy. “I’ve got trousers, too.” -> doors ; rel:gaara_kazekage+8 ; happy+4 ; keep:tailor
>* His own house. Temari and Kankurō. => They’re both standing in the kitchen with their backs to the wall, as always when he comes in. “I’d like to eat with you,” says Gaara. “If that’s all right.” Kankurō drops a plate. It doesn’t break: the sand’s caught it, half a hand above the floor, and lifts it up to him. Temari’s the first who starts to laugh. It’s a rather wet laugh. -> doors ; rel:gaara_kazekage+9 ; rel:temari_kazekage+8 ; rel:kankuro_kazekage+8 ; keep:family
> That’s enough for one day => “Tomorrow the next three,” says Gaara. He means it. You know him by now. -> hill
# hill @G
In the evening he doesn’t want to go on to the roof. He wants to go to the graves. Behind the wall, where the wind’s strongest, there’s a stone without a visitor. ‘Yashamaru.’
“I’ve worked something out,” he says. “Whether he loved me, or not.” [both:He looks at you. “You said that maybe both were true. It took me a few years.”|He pushes the sand from the stone with his hand. Not with the other sand, but with his hand.]
“He cried while he said it. People don’t cry when they’re only telling the truth.”
> Put your hand on his shoulder => The sand rises. He says “no” to it, quite calmly, as you’d talk to a dog. And it lies down. Your hand’s on his shoulder. He stands very, very still, so that it won’t fly away. -> what ; keep:touched ; rel:gaara_kazekage+15 ; happy+5
> “Then you’ve got one more on the list who should have said sorry to you.” => “My father,” says Gaara. The wind blows for a while. “He’s [dead.rasa_kazekage:dead. I’ve crossed him out. Not because it’s settled. Because it’s mine now.|still alive. I’ve left a space.]” -> what ; rel:gaara_kazekage+9
# what @G
“Somebody has to look after the lamps,” he says on the way back. “I’ve been counting them for so long. I’d like to do it from the inside.” And because you don’t understand it at once: “I want to be Kazekage.”
He waits for you to laugh. Somewhere in Konoha there’s a boy to whom exactly the same thing keeps happening.
> “Then you’d better learn how to knock at doors. You’ll have to do it often.” => “I’ve begun,” says Gaara. -> end ; keep:backs ; rel:gaara_kazekage+8 ; tell:gaara_kazekage={S} went with me from door to door. ; log:You went from door to door with Gaara, and he said sorry.
> “They’ll never let you.” => “No,” says Gaara. “Will you be there when they don’t?” It’s the first joke that you’ve heard from him, and he isn’t sure himself whether it is one. -> end ; keep:backs ; rel:gaara_kazekage+6 ; tell:gaara_kazekage={S} told me the truth about my chances. ; log:Gaara told you that he’d like to be Kazekage. You didn’t laugh.
> Laugh, and then see his face => It’s too late. He nods politely, as he’s learned today. “Good night,” he says. You stand there for a long time with your stupid laugh. -> end ; keep:laughed ; rel:gaara_kazekage-6 ; log:Gaara told you that he’d like to be Kazekage, and you laughed.`},

{id:'none',t:'The Square Without a Middle',i:'👑',a:[10,82],yr:[76,79],now:true,pr:60,when:'!kage',p:'Suna, on the day of the hat',d:'Tomorrow Gaara gets the hat of the Kazekage. Half the village will be there, and nobody wants to stand in the front row.',b:`
# before @G
The last night before it. Of course he’s on the roof. The hat’s lying next to him, blue and white and much too big.
[alive.rasa_kazekage:“My father took it off himself,” says Gaara. “He couldn’t look at me while he did it. But he did it.”|“It still smells of my father,” says Gaara.]
“Four of the council have voted for me,” he goes on, “and three against. The three have asked for something. While I’m taking the oath, the sand has to stay in the gourd. All of it. So that people needn’t be afraid.”
You hear what that means. In his whole life the sand’s never been in the gourd when something came flying at him.
> “That’s a trap.” => “Perhaps,” says Gaara. “But they’re right as well. A Kazekage that you can only look at from behind a wall is no use to anybody.” -> watch ; keep:trap ; rel:gaara_kazekage+4
> “Then I’ll stand where the sand normally stands.” => He looks at you for a long time. “You don’t close by yourself,” he says. “You’d have to want to.” “Yes,” you say. “That’s the difference.” -> watch ; keep:sworn ; rel:gaara_kazekage+12
> “And what does the one in your belly say about it?” => “That I’m a fool.” He listens inside himself. “It says so more quietly than before.” -> watch ; rel:gaara_kazekage+5
# watch @G
There’s nothing more to say, so you count lamps. The baker. The tailor’s [tailor:. “He’s sewing the coat for tomorrow,” says Gaara. “He says that it’ll have a crooked hem, for the leg.”|. The yellow house.] One after the other they go out.
“I still can’t sleep,” he says. “But I could shut my eyes for a while. If somebody else is counting.”
> Count for him => He lies down on the tiles. It isn’t sleep. But his face gets younger by years. You count every lamp in Suna three times over, and you’ve never been so careful with anything in your life. -> square ; rel:gaara_kazekage+12 ; keep:counted ; happy+4
> Use the night: go round the square, and look at every window => You know the square now better than the pigeons do. There are two windows that shouldn’t have a view, and one that’s newly got one. -> square ; keep:windows ; xp+30
# square @G
Midday. The square’s full, up to the roofs. And it’s got a hole in the middle.
Nobody’s arranged it. They’re all just standing where they feel safe. Round the steps with Gaara on them there’s an empty circle, and you don’t have to count to know how wide it is. It’s ten steps.
He’s standing there in a coat that’s a bit too long. He sees it, too. He’s got the first sentence of the oath in his mouth, and it’s not coming out.
> Walk across the empty circle, and stop in front of him => It’s ten steps. You’ve needed years for them. Your sandals are the only sound in the whole village. [touched:You put your hand on his shoulder, and thousands of people breathe in at the same time.|You stop so near that you could straighten his hat. You do straighten it.] -> second ; keep:crossed ; rel:gaara_kazekage+15 ; rep+4
> ?tailor/yellow| Look for a certain face in the crowd => You find it. You don’t say anything. You only nod towards the steps. [tailor:The tailor’s boy sighs, takes his crutch, and sets off. Click, click, click, over the empty stones. “The hem,” he says loudly, up on the steps, and kneels down in front of the Kazekage with a needle.|The woman from the yellow house stands there with her arms crossed. Then she walks. She stops at five steps, not nearer. “I’m listening,” she says.] -> second ; keep:theycame ; rel:gaara_kazekage+14
> Keep your place, and watch the windows => Somebody else will have to do that. In your corner of the roof something’s just flashed. -> second ; keep:watching
# second @G
“I was born as a weapon,” says Gaara. It isn’t the text. The council’s looking at each other. “Then for a long time I thought that I was only there when somebody was afraid of me. I’ve been wrong. I’d like to...”
[windows:The third window, the new one. The curtain’s moving, and there’s no wind.|Something at the edge of your eye. A light that jumps, up there, where there shouldn’t be any glass.]
An arrow. And in the gourd the sand throws itself against the stopper, and Gaara, white in the face, holds it shut with both hands. He’s given his word.
> Get in between => You don’t close by yourself. You’ve got to want to. -> between ; wound:an arrow in the shoulder|2|20 ; keep:took ; rel:gaara_kazekage+15
> Catch it => You’ve got one single try. -> caught / between ; test:speed|44
> Go for the window, over the heads and the awnings => You’re faster than his second arrow. That’s what counts. -> archer / between ; fight:The archer in the window
# between @G
It’s hit you, and you’re still standing, more or less. It’s dead quiet. Everybody’s seen it. They’ve seen the arrow. They’ve seen you. And they’ve seen a boy who could have buried the whole square, and who’s got both hands on the stopper, and hasn’t let out one grain.
“Is anybody else hurt?” asks Gaara. That’s the first sentence that he says as Kazekage.
> “Go on. You haven’t finished.” => He holds you up with one arm while he says the rest. It’s a short oath. You could feel every word of it in his ribs. -> crowd ; keep:oath
# caught @G
You’ve got it. The point is a hand’s width away from the crooked hem. It’s still trembling, and so are you.
There’s a sound like wind going through the square. It’s people breathing out.
“Thank you,” says Gaara. He turns to the window. He doesn’t raise his voice. “Come down. You’ve got a reason. I’d like to hear it.” After a while a man really comes down, with empty hands, and he’s got a name that was on the list.
> Lay the arrow on the steps => Gaara puts it next to the hat. He keeps both of them all his life, you’ll see. -> crowd ; keep:caughtit ; rel:gaara_kazekage+12 ; rep+6
# archer @G
He’s an old man. He isn’t even good. He had a son with a brown coat, and he’s been waiting for this window for seven years.
Two minutes later he’s standing down there, in the empty circle, and you’re holding him by the collar. The three from the council look at the sky.
“What was his name?” asks Gaara. “I only had the coat.”
The old man tells him. Gaara says it after him, twice, so that he won’t ever lose it again.
> Let go of the collar => The old man could go. He stays there and cries. Nobody knows what to do. Then Gaara comes down the steps, without the hat. -> crowd ; keep:archer ; rel:gaara_kazekage+12
# crowd @G
It begins quite small. Somebody’s child, three years old perhaps, hasn’t understood any of it. It’s seen a big hat. It runs across the empty stones, and before the mother can scream it’s got hold of the Kazekage’s coat.
Gaara doesn’t move. He looks at you, over the child’s head, and you can see that he’s asking you something.
> Nod => He bends down, and very carefully puts the hat on the child’s head. It goes down to its chin. Somebody laughs. Then the first ones start to walk. Then all of them. After a minute you can’t see the steps any more, and nowhere in Suna is there an empty place. -> night ; rel:gaara_kazekage+8 ; happy+8
> “Say hello. That’s all.” => “Hello,” says the Kazekage of Suna. “Hello,” says the hat. After that it’s easy. -> night ; rel:gaara_kazekage+8 ; happy+6
# night @G
Late in the evening there’s light on the roof. Somebody’s brought mats up. The baker’s there, and Kankurō’s got a drum. In your street people are sleeping on the roofs again, because it’s hot.
“Come up here,” says Gaara. He’s sitting where he always sits. He draws a line in the sand with his finger. Then he wipes it away again.
> Sit down next to him => No steps at all. “I’ve written to the other villages,” he says after a while. “None of the letters says anything about war. They’ll think that there’s a mistake in it.” Below you the lamps are going out, and there’s nobody left up here who’s got to count them alone. -> end ; end:friend ; rel:gaara_kazekage+15 ; happy+8 ; heal+8 ; fact:suna.gaara_trusted ; line:steps=Somebody in our family crossed the empty square to Gaara, when it was still ten steps wide. ; tell:gaara_kazekage={S} sat next to me. No steps. ; log:Gaara became Kazekage, and the empty circle round him closed.
> ?laughed/betrayed| “I once thought very badly of you.” => “I know,” says Gaara. “So did I.” He moves over a bit so that there’s room. -> end ; end:friend ; rel:gaara_kazekage+15 ; heal+10 ; fact:suna.gaara_trusted ; line:steps=Somebody in our family was wrong about Gaara, and said so. ; tell:gaara_kazekage={S} was wrong about me, and said so. ; log:Gaara became Kazekage, and the two of you forgave each other a good deal.`}
]});
