/* ---------- The Nine-Tails (beast-kurama.js): the first beast with a story of its own ----------
   From the cage to a partner, or to open war. The fox tests, lies and mocks; being nice is not enough.
   What belongs to this story and to no other: a game. Three things, one of them is a lie. In the game exactly one is a lie; outside of it, work it out yourself.
   See beast.js for the words, conditions and effects of the scripts. */
(function(){
'use strict';
var B=BEAST,K='kurama';
EPISODE.folk({suzu:{n:'Suzu',s:'f'},gohei:{n:'Old Gohei',s:'m'},renge:{n:'Master Renge',s:'f'},hisae:{n:'Hisae',s:'f'}});
B.hook('?ownplace',function(){return S.village==='village_konoha';});
B.define(K,{order:['c1','c2','c3','c4','c5','c6','c7','c8','c9','c10'],heir:['h1','c8','c10'],fork:'c7',naming:'c5',
  pow:['','Cuts close while you look at them. It says it isn’t doing this for you.','A cloak of red chakra. It burns a little. So does everybody who touches you.','Tails of chakra, and arms that reach where yours don’t.','Bones and claws and a head made of light, down to the waist.','The whole fox, from the ears to the ninth tail.','A black ball the size of a house. It asks you every time if you’re sure.'],
  place:{dark:'You dream of water.',cold:'A corridor under water, up to the ankles. At the end of it bars as thick as trees, and behind them two red eyes that don’t blink.',warm:'The corridor is still wet, but somebody has pushed the leaves into one corner. Behind the bars a very large animal pretends that it wasn’t waiting.',war:'Chains from wall to wall, humming. It lies in the middle of them with its face turned away.',partner:'The door lies flat in the water. The fox uses it to put its chin on.'},
  mood:{dark:'',cold:'It calls you “jailer”, when it calls you anything.',warm:'It would never say so, but it has started to finish your sentences.',war:'It hasn’t said a word to you in a long time. You can feel it counting.',partner:'It complains about your posture, your friends and your breakfast. It would burn down a country for you.'},
  talk:{
    cold:['“You’re back. How dull. Did they run out of doors outside?”','“You breathe through your mouth when you’re thinking. I thought you should know. It’s disgusting.”','“Sit there if you like. Everybody is somewhere.”','You say good evening. It says nothing for an hour. As you go, it says, “It’s morning.”','“I bit a general in half once. He had your ears.”','“If you’re waiting for me to be sorry about something, bring food.”'],
    warm:['“You had an argument today. You were right. You were also very stupid about it.”','“Tell me what snow smells like this year. No, not cold. Cold isn’t a smell. Try again.”','You sit with your back against the bars. After a while there’s a warm wind on your neck, in and out. You don’t mention it.','“Three things,” it says. “Your left shoe has a hole. You miss somebody. I’m bored.” You look at your shoe. There’s no hole. “Ha,” says the fox.','“You laughed in your sleep. It woke me up. Do it more quietly.”','“That person you like. They smell of soap and honest work. It’s revolting. You could do worse.”'],
    war:['It doesn’t turn its head.','You say its name. The chains hum. That is all.','You stay until your feet are numb. Nobody counts anything out loud any more.'],
    partner:['“We were good today,” it says. “I was very good. You were there.”','You bring it the taste of grilled fish. It makes you eat a second one, slowly, and shut up while you do it.','“Three things. I’m old. I’m tired. I’d do it all again.” You wait for the lie. “I’m never tired,” says Kurama.','“Lift your elbow when you throw. I’ve been watching it for years. I couldn’t stand it any longer.”']},
  warYear:['You wake up with your hands round your own wrists. The chains were humming again.','You haven’t dreamed of anything but iron for a year.','Somebody asks who you’re talking to. You weren’t talking to anybody. That’s the point.'],
  inner:{
    fall:{dark:['You’re standing in warm water in the dark. You know this place from somewhere.','Something in front of you is very big and very pleased. “Finally,” it says. “Sit down, little one. I’ll do this.”'],cold:['Water up to your ankles. The bars are red hot.','“You’re losing,” says the Nine-Tails, and it doesn’t even sound pleased. “Give me your hands. I know what they’re for.”'],warm:['Water up to your ankles. It’s boiling at the edges.','“I can’t hold it,” it says. For once that isn’t a threat. It’s pulling back with all its weight, and it’s sliding. “It’s your anger. It’s MY anger. {S}. Do something!”'],war:['The chains have come out of the wall. Two of them, then a third.','It gets up. It hasn’t got up for years. It says nothing. It just smiles with all of its teeth.']},
    argueY:{dark:['“Those are my hands!” you shout. It’s so surprised that it takes a step back.','“What’s your name?” you ask the dark. There’s a very long silence. Nobody has ever asked that in the middle of a fight.'],cold:['“If I die here, you’ll be stuck in a dead child of this village for a hundred years,” you say. “And you know what they do with bodies.” It snorts. But it lets go of your left hand.','“You told me once that you despise anybody who needs help to win.” The ears go flat. “I hate it when they listen,” it says.'],warm:['“It’s us two,” you say. “You and me in here, and one idiot out there.” It breathes out. The water goes down a little.','“Three things,” you gasp. “I’m scared. I’m here. I’m leaving you alone with this.” It finds the lie at once, of course. It always does. It stops sliding.'],war:['“You’ll have to wake up next to it, too,” you say. “Whatever you do with my hands.” Something crosses its face. It’s gone again at once, but it was there.']},
    argueN:{dark:['“Shh,” says the voice, quite kindly. It’s the worst thing you’ve ever heard.'],cold:['“Yes, yes,” it says and yawns, and you can see all the way down.','“Did you practise that?” asks the Nine-Tails. “In front of a mirror?”'],warm:['“Not NOW!” it roars. It isn’t listening. It can’t even hear you over itself.'],war:['It laughs. It’s been saving that laugh.']},
    holdY:{dark:['There’s something in the water. A chain. You don’t know how you know what to do with it.','You pull. Somewhere behind you a door that you never saw falls shut.'],cold:['You wrap the chain round your arm, once, twice, and lean back until your shoulders crack. The door closes by a hand.','The paper on the lock glows. The fox snatches its claw away and licks it. “Barbarian,” it says.'],warm:['“Hold on to me!” it yells, and you do. You hold a chain and a fistful of red fur, and for a moment you can’t tell who’s holding whom.'],war:['You know every link by now. You break its stance with one pull, as you’d fold a shirt. It’s terrible how good you’ve got at this.']},
    holdN:{dark:['The chain burns, and you let go. You’re a child. You’ve never held anything this heavy.'],cold:['The chain runs through your hands and takes the skin with it. “Butterfingers,” says the Nine-Tails.'],warm:['The links tear. It reaches for you, and it isn’t sure itself if that’s to catch you or to get past you.'],war:['One chain bursts, then the next. You kept them tight for so long that they’ve gone thin.']},
    deal:{dark:['“One minute,” you say. “Two,” says the voice. You don’t know what you’ve agreed to. It does.'],cold:['“One minute,” you say. “One minute,” it agrees at once, much too politely. “And you owe me. I write these things down.”'],warm:['“One minute, and not a scratch on anybody I like.” “I don’t know who you like,” says the fox. “You like EVERYBODY.” But it takes the minute.'],war:['“One minute.” It holds up a claw. One. Then it puts up a second one, and looks at you, and waits. You nod.']},
    out:{dark:['You let go. It’s so easy. It’s like falling asleep with somebody else’s teeth.'],cold:['You open your hands. “There,” says the Nine-Tails softly. “Was that so hard?”'],warm:['“Then go!” you shout. It goes through you like a train of fire. On the way it looks back once, and it looks sorry.'],war:['You let go of the chains. It doesn’t run. It strolls.']},
    callP:['You think of {n}. Of what {n} looks like when nobody’s watching. Suddenly there’s a floor under your feet again.','You hear {n} from very far above you. Not the words. Only that {he} hasn’t run away.'],
    callM:['You think of {P} on an ordinary day. A cup, a coat on a hook, somebody humming. The red goes a shade paler.','You think of the last thing that {P} said to you. It wasn’t even anything important. You hold on to it with both hands.'],
    callN:['You think of the first person who ever moved over on a bench for you. You never knew their name. It’s enough. It’s just enough.'],
    outBad:['Outside, your hands are doing something, and they aren’t asking you.','Outside, a wall falls over. You hear it as if through a pillow.','Outside, {n} calls your name again. Closer this time. Much too close.'],
    outGood:['Outside, your body stands quite still and swallows a blow that would have felled a tree.','Outside, red smoke curls off your shoulders, and for one breath nobody dares to move.','Outside, you’re still on your feet. That’s all you can say about it.'],
    back:{dark:'You come up as if from the bottom of a lake. The first thing you see is your own hands. They’re yours.',cold:'“Next time,” it says behind you. You open your eyes. What’s left of its chakra is running down your arms, and this time it does what YOU want.',warm:'“Go,” says the fox. “I’ve got this end.” You open your eyes with its chakra round your shoulders like a borrowed coat.',war:'The door shuts. You open your eyes. You’ve won against it again. It gets a little lonelier every time.'},
    cost:{dark:'You crawl back into yourself. Everything hurts, and some of it hurts in places you don’t have.',cold:'You get back in at the last moment, like somebody getting a foot in a door. Your arms are burned to the elbow.',warm:'You drag each other back. You both look dreadful. “We’re not telling anybody about this,” says the fox.',war:'You get the last chain round its neck. It leaves its claw marks down the whole length of your back. On the inside.'},
    lost:{dark:'Then there’s nothing for a while. When you wake up, the grass is black around you in a very neat circle.',cold:'Then there’s nothing for a while. When you wake up, somebody is crying, and it takes you a moment to notice that it isn’t you.',warm:'Then there’s nothing for a while. “I tried,” says a very small voice from a very big animal. “I did try.”',war:'It takes what it wants, and it takes its time. When it’s finished, it gives you back like an empty bowl.'}}});

/* ================= before you know ================= */
B.add(K,'clue','k_saucer',{t:'The saucer',i:'🪙',a:[4,11],p:'The tofu stall',d:'You’ve got four coins and a very clear order: one block of tofu, the firm kind.',b:`
# start
Old Gohei’s tofu is the best in the street. He says so himself, loudly, to everybody.
He chats with the woman in front of you. He pats a dog. He gives a small boy a bit of fried skin for nothing.
Then it’s your turn, and the talking stops as if somebody had put a lid on it.
He pushes a saucer across the counter. A small white one, with a chip in it.
“In there,” he says. He means the money.
The woman before you put her coins into his hand. You saw it. So did the boy.
> Put the coins in the saucer. => He tips them into a bowl of water and leaves them lying there. You get your tofu. It’s the firm kind. It’s a very big piece, too big for four coins, and he doesn’t look at you when he hands it over. -> after ; keep:saucer ; bond:@gohei+2
> Hold them out to him in your hand. => You hold out your hand. He looks at it. You’ve washed it, you’ve checked. Your arm gets tired before he does. In the end you put the coins on the wood. -> after ; happy-3
# after
On the way home you try to think what’s wrong with your hands.
You smell them. You hold them up against the light. They’re small, a bit sticky, ten fingers.
The saucer, you notice next time, isn’t there for anybody else. He keeps it under the counter. It’s yours.
> Ask at home what it means. => [PAR:{^PAR} stops stirring. “Some people have funny habits,” {PAR.he} says, and stirs again, much too fast. The soup goes everywhere.|There’s nobody to ask. You put the question on the windowsill with the others. It’s getting full there.] -> end ; log:Old Gohei keeps a saucer under the counter, only for you.
> Draw a face on the bottom of the saucer. => The next time he turns it over to wash it, he sees it. You’re watching from behind the barrel. He looks at it for a long time. He doesn’t wash it off. -> end ; happy+3 ; keep:saucerface ; bond:@gohei+6 ; log:Old Gohei keeps a saucer under the counter, only for you. Now it’s got a face.
`});
B.add(K,'clue','k_water',{t:'Water',i:'💧',a:[3,11],p:'A dream',d:'It’s the third night in a row that you’ve woken up with wet feet. The bed is dry.',b:`
# start
Drip.
You’re standing in a corridor. It has no windows, and the ceiling is so high that it’s only an idea.
The water comes up to your ankles. It’s warm. Dream water is usually cold, you think, and you’re proud of the thought.
Drip.
Far down on the left, something is breathing. In, for as long as it takes to count to nine. Out, for as long as it takes to count to nine.
> Go left. Towards it. => You wade. It takes hours, or a second. The breathing doesn’t get louder. It gets LOWER, until you feel it in your teeth. Then somebody shakes you by the shoulder, and it’s morning. -> end ; keep:left ; log:You keep dreaming of a corridor under water. Somebody is breathing down there.
> Go right. Away from it. => You run to the right. After a hundred steps you see something ahead of you in the water. It’s your own back, running. You wake up out of breath. -> end ; keep:right ; log:You keep dreaming of a corridor under water. All the ways lead left.
> Shout: “Is anybody there?” => The breathing stops. It stops for so long that you stop, too. Then somebody very big, very far away, says politely: “No.” -> end ; happy+1 ; keep:shout ; log:In a dream you asked if anybody was there. Somebody said no.
`});
B.add(K,'clue','k_scratch',{t:'A very good fall',i:'🩹',a:[4,11],p:'The wall behind the bathhouse',d:'The wall is too high to jump off. Everybody says so. Well, then.',b:`
# start
It is too high. They were right.
You land on your knee, on the one stone in the whole yard that’s pointing upwards.
It’s a very good cut. You can see something white in it. Blood runs into your sock, and your sock is a light one.
You sit there with your mouth open and wait for it to hurt.
It hurts. And then it tickles.
You look. The edges are moving towards each other, quite slowly, like two people who’ve had an argument.
> Watch it to the end. => It takes about as long as eating an apple. Then there’s a pink line, and then there’s a knee. You press on it. Nothing. Your sock’s still soaked with blood, so you haven’t dreamed it. -> after ; keep:watched
> Run home and show somebody! => You run. With every step it hurts less, and that ought to be good news. When you roll up your trousers, there’s a perfectly good knee inside. -> after ; keep:showed
# after
[PAR:{^PAR} looks at the knee, and at the sock, and at the knee. Then {PAR.he} washes the sock, right away, in the dark, without a lamp, and hangs it up where nobody can see it from the street.|You wash the sock yourself. You’re good at that. The water in the bucket goes red, then pink, and you pour it away behind the shed, though you couldn’t say why it has to be a secret.]
Other children have scabs. They compare them. You’ve never had one.
> Tell the others you’re just lucky. => “Nobody’s THAT lucky,” says a girl with two scabs and a missing tooth. She looks at you as if you’d cheated. -> end ; stat:chakra_control+1 ; log:You cut your knee to the bone. By supper there was nothing to see.
> Tell nobody. => You keep the sock. There’s a brown mark on it that never quite goes. It’s nice to have proof, even if you don’t know what of. -> end ; keep:sock ; log:You cut your knee to the bone. By supper there was nothing to see.
`});
B.add(K,'clue','k_play',{t:'Everybody has to go home',i:'🪁',a:[5,10],pr:5,p:'The square with the well',d:'Seven children, one ball, and they’re one short. You could be the eighth.',b:`
# start
“Can I play?”
They look at each other. You’ve seen that look. It’s the one that goes round a circle and comes back with a no.
But they’re one short, and the ball’s a good one. “You’re in goal,” says the biggest.
It’s the best quarter of an hour of the whole summer.
Then a window opens. “Kenta! Inside! NOW!” Another window. A door. A father comes across the square, quite fast, and takes his girl by the wrist. He smiles at you. It’s the kind of smile that you put in front of something.
After a minute the ball’s still rolling, and there’s nobody left to kick it.
> Call after them: “What did I do?” => Nobody answers. A curtain moves. The youngest one waves at you from behind it, till somebody pulls her away. -> stay ; happy-4 ; trauma+3
> Go on playing on your own. Loudly. => You shoot. You’re in goal, too, so you have to be quick. You keep the score out loud. You’re losing nine to nine when somebody behind you says, “That was in.” -> stay ; happy-1
# stay
There’s a girl sitting on the edge of the well. She’s got a plaster on her chin and a snail on her arm. She hasn’t gone home.
“They say you mustn’t touch {S},” she says. “They don’t say why. I asked four people.” She counts on her fingers. “One said ‘because’. One said ‘you’ll see’. One said ‘ask your father’, and that WAS my father.”
She jumps down, walks up to you and puts one finger on your forehead. She waits. She looks at the finger.
“Nothing,” she says, quite disappointed. “I’m Suzu. I only believe things when I’ve tried them.”
> “Want to try the ball?” => “In a minute,” says Suzu. “I’ll do the other hand first. You have to do everything twice, or it doesn’t count.” She plays like a goat. You don’t go home until it’s dark. -> end ; happy+10 ; bond:@suzu+15 ; keep:stay ; log:Everybody had to go home. Suzu didn’t.
> “You’d better go. You’ll get into trouble.” => “I’m always in trouble,” says Suzu. “This would at least be INTERESTING trouble.” She comes back the next day, and the next, with the snail. -> end ; happy+7 ; bond:@suzu+12 ; keep:stay ; log:Everybody had to go home. Suzu didn’t.
`});
B.add(K,'clue','k_roof',{t:'The one on the roof',i:'🎭',a:[5,11],p:'Your street, any evening',d:'There’s somebody up there again. The same as yesterday. The same as always.',b:`
# start
You’ve tested it. If you go to the river, there’s somebody on the mill. If you go to the woods, a branch moves without any wind.
It’s always the same mask. White, with a chipped ear.
Other children get watched by their grandmothers.
Tonight it’s raining. The one with the chipped ear is sitting on the ridge across the road, without an umbrella, looking at everything except you.
> Put a rice ball on the windowsill. => In the morning it’s gone. In its place is a stone, quite an ordinary one, but washed. You start a collection. By winter you’ve got nineteen. -> end ; happy+4 ; keep:mask ; log:Somebody in a mask sits on the roof across from you every night. You swap rice balls for stones.
> Wave. => Nothing. You wave harder. You wave with both arms, till you nearly fall out of the window, and suddenly there’s a hand on your collar. It puts you back on the floor and is gone. It was shaking, that hand. -> end ; keep:masktouch ; log:Somebody in a mask sits on the roof across from you every night. You found out how fast they are.
> Climb out and run, to see what happens. => You get four streets. Then the one with the chipped ear is standing in front of you, and next to them two more whom you’d never noticed. “Home,” says one. Not nastily. As you’d speak to something that could go off. -> end ; stat:speed+1 ; keep:three ; log:Somebody in a mask sits on the roof across from you every night. There are three of them.
`});
B.add(K,'clue','k_voice',{t:'Somebody laughed',i:'👂',a:[6,11],p:'Behind the storehouse',d:'Three big boys have got your shoes. It isn’t about the shoes.',b:`
# start
They’re throwing your shoes to each other over your head. You jump. You’re too small. You’ve always been too small for this, and they know it.
“Say please,” says the one with the big ears.
You can feel it coming up from your stomach, hot, like soup that you’ve drunk too fast.
And then somebody laughs. Not one of the three. Closer. So close that it’s almost behind your own teeth.
“Well?” it says. “Bite him.”
> “Who’s that?” you ask, out loud. => The three of them look at each other. “Who’s what?” says Big Ears. You turn all the way round. There’s nobody there. When you turn back, they’ve put your shoes on the ground. Neatly. And they’ve gone. -> end ; happy-2 ; keep:asked ; log:Somebody laughed right behind your teeth. It wasn’t you.
> Take a step towards Big Ears. => You only take one step. He sees something in your face that you can’t see. He’s two heads taller than you, and he starts to cry. “Your EYES,” he says. In the rain barrel they look quite normal. -> end ; happy-3 ; trauma+3 ; rep-1 ; keep:eyes ; log:A big boy looked into your eyes and cried. Something inside you thought that was funny.
> Hold your breath and count to twenty. => At eleven the heat goes down. At fifteen something sighs, bored, and turns over, like somebody going back to sleep. At twenty you’ve got no shoes, but you’ve got yourself. -> end ; stat:willpower+1 ; keep:count ; log:Somebody told you to bite. You counted to twenty instead.
`});
B.add(K,'clue','k_folder',{t:'Two folders',i:'🗂️',a:[6,11],p:'The health check at the Academy',d:'Weight, height, say aah. Every child has a folder. You’ve got two.',b:`
# start
It’s a long queue in your underwear. Everybody’s cold and everybody’s giggling.
“Next,” says the medic. She doesn’t look up. She weighs you, she measures you. She writes. Then she reads the name, and her pen stops.
She goes to the cupboard, unlocks it, and takes out a second folder. It’s got a red stamp across the front, and a string round it with a knot.
She lays her hand on your stomach. It’s warm there. It’s always warm there. She counts under her breath.
“Aah,” you say, to help.
> “Why have I got two?” => “Because you’re twice as healthy,” says the medic. She’s a very bad liar. She even goes red. She gives you a sweet, and then, after a moment, the whole jar. -> end ; happy+2 ; keep:jar ; log:At the health check you’ve got two folders. One of them has a string round it.
> Read the stamp upside down. => You’ve been practising reading upside down. NOT TO BE TOLD, it says. You don’t know who isn’t to be told. You go through everybody you know. It takes you till evening to think of yourself. -> end ; stat:intelligence+1 ; keep:stamp ; log:There’s a folder about you with a stamp on it: NOT TO BE TOLD.
`});
B.add(K,'clue','k_dog',{t:'The dog that bites everybody',i:'🐕',a:[4,11],p:'The yard with the green gate',d:'The gate is open. The gate must never, never be open.',b:`
# start
It’s called General. It has bitten two postmen, a tax collector, and once a cart.
Now it’s standing in the middle of the road, and the chain’s hanging from its neck, and there’s nothing on the other end.
You stand quite still. You know you aren’t supposed to run.
General lifts his lip. Then he gets your smell.
He goes down flat on his belly as if somebody had cut his strings. He makes a noise like a very old door. He’s shaking so hard that the chain rattles.
> Crouch down and hold out your hand. => He looks at your hand as if it were a well with no bottom. Then he shuts his eyes and licks it, once, very politely. He’s wet himself. You don’t tell anybody that part. -> end ; happy+2 ; keep:general ; log:The worst dog in the village lay down flat in front of you.
> Walk past. Slowly. => He doesn’t lift his head until you’re round the corner. Then he howls. All over the village the others start, one after another, and they don’t stop until you’re in bed with the pillow over your ears. -> end ; keep:howl ; log:The worst dog in the village lay down flat in front of you.
`});
B.add(K,'clue','k_steam',{t:'Rain that doesn’t get you wet',i:'♨️',a:[6,11],p:'The steps of the shrine',d:'You want to be on your own today. It’s pouring, so you will be.',b:`
# start
It was a birthday party. The whole class was invited. “Oh,” said the mother at the door when she saw you, and she counted the plates, and somehow there was one too few.
So now you’re sitting on the shrine steps in the rain, with the present. You wrapped it yourself.
You aren’t crying. You’re only breathing in a special way.
It takes you quite a while to notice that you’re dry.
The rain falls towards you. A hand’s breadth above your hair it goes “tss” and turns into a small white cloud.
> Put out your tongue. => Tss. It tastes of a frying pan. You laugh before you can stop yourself. And as soon as you laugh, you get wet, from one moment to the next, right down to your socks. -> end ; happy+4 ; keep:tongue ; log:You were so sad that the rain couldn’t reach you.
> Look at your hands. => There’s something red round your fingers, as thin as breath. You shake your hands, and it’s gone. The ribbon on the present has turned black. Only on the side where you were holding it. -> end ; trauma+2 ; keep:ribbon ; log:You were so sad that the rain couldn’t reach you, and the ribbon in your hand went black.
`});
B.add(K,'clue','k_gift',{t:'A parcel with no name on it',i:'🎁',a:[5,11],p:'Your doorstep, on your birthday',d:'Somebody knocked. There’s nobody there. There’s something there, though.',b:`
# start
It’s wrapped in brown paper. Inside there’s a winter coat, a good one, a size too big so that you can grow into it.
There was one last year as well. It fits you now.
There’s a slip of paper in the pocket. The writing is old-fashioned, with a shaky line at the end.
“Eat properly,” it says. “I am sorry.”
> Sorry for what? Keep the paper. => You lay it next to last year’s. That one only said “Eat properly.” So something has got worse, or somebody has got braver. -> end ; keep:sorry ; happy+2 ; log:Every birthday somebody leaves you a coat. This year there was an apology in the pocket.
> Watch the {kagename}’s tower from the window. => There’s a light on up there. A figure’s standing at the window with a pipe or a pen, too far off to tell. When you put the coat on and turn round once, so that it can be seen, the light goes out. -> end ; keep:tower ; happy+3 ; log:Every birthday somebody leaves you a coat. You think you know from which window they look to see if it fits.
`});

/* ================= finding out: three ways ================= */
B.add(K,'find','f_folder',{t:'The string round the folder',i:'🗝️',a:[7,60],need:'did_k_folder/did_k_gift',p:'The records room, at night',d:'You know where the cupboard is. You know when the guard goes for his soup. You want to know the rest.',b:`
# start
[stay:Suzu’s keeping watch. “If somebody comes, I’ll hoot like an owl,” she says. “Can you do an owl?” “We’ll find out.”|You’re alone. That’s all right. You’ve planned it for a month, and you’ve got a candle.]
The lock’s a joke. Somebody ought to tell them.
There’s your name. Two folders, one thin, one thick. You blow the dust off the string and pick at the knot. It’s an odd knot. It bites your finger, you suck the blood off, and then it simply falls open, as if it had been waiting to taste who it was.
> Read. => You read slowly. You move your lips. It’s written the way grown-ups write when they don’t want to have said it. -> read
# read
“...was selected as the vessel within the first hour of life. The seal is on the stomach. The child is not to be told. The village is not to speak of it. Any person who...”
Vessel. You think of a jug.
You turn the page. There’s a drawing. Somebody’s been over it again and again, till the paper’s nearly gone through. Nine tails. Teeth. A small house, to show how big it is.
Under it, in red, is one line. “NINE-TAILS. SEALED IN:” and then your name, with your birthday, and even spelled right.
> Put your hand on your stomach. => It’s warm there. It’s always been warm there. You thought everybody was. -> caught ; trauma+6
> Look at the date again. There must be some mistake. => It’s your birthday. It’s your name. You look for another child who’s called that. You go through the whole drawer, quite carefully, right to the end. -> caught ; trauma+4 ; stat:intelligence+1
# caught
[stay:From outside comes the worst owl in the world.|A floorboard creaks.] There’s somebody in the doorway with a lamp.
It isn’t the guard. It’s the {Kage}’s old secretary, in slippers. She looks at the open folder. She looks at you, on the floor, with your candle.
You wait for the shouting.
She puts down the lamp, holds on to the cupboard with one hand and lowers herself to the floor beside you, with a groan at every joint. It takes a while.
“I typed that,” she says. “I was the one with the neatest hand. I’ve wanted somebody to steal it for years.”
> “Am I it?” => “No,” she says, so fast and so loud that the candle jumps. “You’re the lock, child. You’re not what’s behind the door. You mustn’t let anybody get those two mixed up. They will, though.” -> home ; heal+4
> “Does everybody know?” => “Everybody over twenty.” She smooths the page flat. “They were told to say nothing. So they’ve been saying it with their faces.” Gohei’s saucer. The windows. The plates. It all falls into place, click, click, click. -> home ; trauma+3
> “Who did it before me?” => [old:“{old},” says the secretary. “Then they needed somebody else, somebody new. It had to be quick. They drew it on you before you’d opened your eyes.” She blows her nose. “{old} never asked them to.”|“That’s a longer night than this one,” says the secretary. “Ask it yourself, one day. I believe it’s got a good memory.”] -> home
# home
She walks you to the door. She lets you keep the string.
Outside the village looks just as it always does. Roofs. Lamps. Somebody’s frying onions. Everybody in there knew.
You lay your hand flat on your stomach, and for the first time you say something to it.
> “Hello?” => For a while there’s nothing. Then, from very far down, as if from the bottom of a flooded house: “...Took you long enough.” -> end ; know:folder ; keep:hello ; item:A bitten string=It was round a folder with your name on. ; log:You stole your own secret. The Nine-Tails is sealed inside you.
> “I know about you now.” => Something turns over in there, slowly, like a ship. It doesn’t answer. But it’s stopped pretending to be asleep. -> end ; know:folder ; stat:willpower+1 ; item:A bitten string=It was round a folder with your name on. ; log:You stole your own secret. The Nine-Tails is sealed inside you.
`});
B.add(K,'find','f_water',{t:'All the way down',i:'🌊',a:[7,60],need:'did_k_water',p:'The corridor',d:'The dream again. This time you won’t wake up until you’ve seen it.',b:`
# start
You’ve prepared. You’ve gone to bed in your boots.
Drip.
“Right,” you say to the corridor. It’s got the same high ceiling, the same warm water. [left:Last time you went left and woke up too soon. So, left again, and this time you count.|right:Last time you ran to the right, and met your own back. So, left.|You know the way. You’ve always known the way. That’s what was so frightening about it.]
You wade past doors. Behind one of them somebody is singing you a song you’d forgotten. Behind another it smells of the storehouse. This isn’t a house, you think. These are all MINE.
> Go on. => You go on. The water gets warmer. The breathing gets lower. In, count to nine. Out, count to nine. -> bars
# bars
The corridor ends in a gate. The bars are as thick as trees, and they go up into the dark. In the middle, where the lock should be, there’s a scrap of paper with one word on it: SEAL.
Behind the bars it’s so black that it looks solid.
Then the black opens its eyes.
Each of them is taller than you are. Red, with a slit down the middle. They don’t blink. They look at you the way you look at a spot on your sleeve.
“In boots,” says the dark. “It’s come in BOOTS.”
> “Who are you?” => “I’m why the tofu man keeps a saucer for you,” it says. “I’m why there’s always one plate too few. I’m why the dogs lie down. Think, small one. You’ve been so good at counting.” -> tell
> Don’t run. Whatever happens, don’t run. => Your knees want to. You talk to them. The eyes come closer, and there’s a warm gust that smells of iron and old forest. “Hm,” it says. “The last three ran.” -> tell ; stat:willpower+1 ; keep:stood
> Run! => You run, and the corridor lets you run, and after a hundred steps you’re standing in front of the bars again. “It’s YOUR head,” says the dark, terribly bored. “Where did you want to go?” -> tell ; happy-2 ; keep:ran
# tell
A claw comes out between the bars. It’s only one. It’s as long as a boat. It taps on the paper, and the paper hisses, and the claw goes back.
“They put me in here. Not you in with me. Me in YOU. Before you could hold up your own head.” Behind the eyes something moves in the dark, once, twice, nine times. “They call me the Nine-Tails. When they’re brave. The whole village knows about it, you see. It’s only you they forgot to mention it to.”
You’ve heard of the Nine-Tails. It’s in the story that they tell to children who don’t go to bed.
> “That isn’t true.” => “Go and ask,” it says. “Watch their faces when you do. I would so like to see that. Oh. I WILL see it. I’ve got the best seat there is.” -> wake ; trauma+5
> “Then you’ve been alone all this time, too.” => There’s a very long silence. Drip. Drip. “Get out,” says the Nine-Tails, quite softly, and the whole corridor folds up like a paper boat. -> wake ; keep:alone ; tr+2
# wake
You wake up with your boots on. The sheet’s soaked. This time it’s real water.
It’s still dark. [PAR:You hear {PAR} in the next room, and all of a sudden you know that {PAR.he} knows, too. {PAR.He}’s always known.|The mask with the chipped ear is sitting on the roof across the road. You used to wonder what you were being protected from. Wrong way round.]
You roll up your shirt. There’s your stomach. You breathe out, slowly, and count to nine, and there, for the length of a breath, is a spiral, as black as ink.
> Trace it with your finger. => It’s warm. It tickles. Somewhere behind it, somebody very large is annoyed about being tickled. -> end ; know:water ; keep:spiral ; log:At the end of the corridor there was a cage. The Nine-Tails is sealed inside you.
> [PAR:Go next door and stand in the doorway.|Sit there until it gets light.] => [PAR:{^PAR} takes one look at you and knows. {PAR.He} holds up the edge of the blanket. You don’t say anything, either of you, until the birds start. “We should have told you,” says {PAR}. “Every single day we were going to tell you tomorrow.”|The sun comes up over the roofs, just as if nothing had happened. You think that’s a bit much.] -> end ; know:water ; heal+3 ; log:At the end of the corridor there was a cage. The Nine-Tails is sealed inside you.
`});
B.add(K,'find','f_said',{t:'Somebody says it',i:'🗯️',a:[5,99],p:'In the middle of the street',d:'It’s market day, and there’s a man in front of the sake shop who’s been staring at you for a while.',b:`
# start
He’s got a black armband, and he’s been drinking since the morning. He isn’t a bad man. People keep telling him to go home, and they say it nicely.
You only wanted to get past. You bump into his crate. A bottle falls over, rolls, and breaks.
“Sorry,” you say.
He looks at the wet patch. Then he looks at you, and his face comes apart.
“It says SORRY,” he says to the whole market. “Did you hear that? It wrecks the place, and it says sorry!”
> “It was only a bottle.” => “My brother!” he shouts. “My brother wasn’t only a bottle!” -> said
> Pick up the pieces. => You kneel down and pick up the glass. You cut your thumb. A drop falls. And then everybody round you sees the cut close, quite calmly, in the middle of market day. Somebody pulls a child away. -> said ; keep:thumb
# said
“Hush, man,” somebody says. “It’s forbidden.” Somebody else holds him by the sleeve.
“FORBIDDEN! Everybody knows it, and nobody’s allowed to say it!” There are tears in his beard. He points at you, and his finger’s shaking. “That’s the Nine-Tails! That’s the fox! They put it in THAT, and they let it buy radishes!”
Then there’s a silence the like of which the market has never heard. Even the chickens stop.
You wait for somebody to laugh. You look from one face to the next. Gohei’s looking at his counter. The medic’s looking at her shoes.
Nobody laughs. So it’s true.
> “Is that why?” you ask. Nobody in particular. => It’s a small question. It goes all the way round the square. Gohei opens his mouth and shuts it again. “Yes,” he says at last, into his tofu. “Yes. That’s why.” -> after ; bond:@gohei+4 ; trauma+6
> Turn round and walk away. Don’t run. => The crowd opens in front of you, much wider than it needs to be. You keep your back straight as far as the corner. As far as the corner is a long way. -> after ; stat:willpower+2 ; trauma+6
> Go up to the man with the armband. => He puts up his arm in front of his face. He’s afraid of you. He’s three times your size. “What was he called, your brother?” you ask. His mouth moves. “Tetsuo,” he says, and then he sits down on his crate and cries like a child. -> after ; heal+3 ; rep+4 ; keep:tetsuo
# after
[PAR:{^PAR} finds you behind the shrine. {PAR.He}’s run the whole way, in {PAR.his} house shoes. “Who said it?” {PAR.he} asks, and then, “No. It doesn’t matter. It should have been me.”|SEN:{^SEN} finds you behind the shrine and sits down next to you without a word. After a while {SEN.he} takes out a lunch box and puts it between you. “I was ordered not to tell you,” says {SEN}. “I’ve never been so ashamed of following an order.”|The mask with the chipped ear drops down from the shrine roof and sits next to you, a bit stiffly. It takes the mask off. Underneath there’s just a tired face with a cold. “I was forbidden to talk to you,” says the face. “Well. There goes that.”]
“Is it still in there?” you ask.
“Yes.”
“Does it know me?”
You get no answer to that, not from outside. But deep down, where you’ve always been a little too warm, somebody laughs. Quite quietly. You know that laugh. You’ve known it all your life.
> “What do you want?” you ask it. => “Out,” says the Nine-Tails. -> end ; know:said ; log:A drunk man said it out loud in the market. The Nine-Tails is sealed inside you.
> “Shut up,” you tell it. “I’m having a bad day.” => There’s a pause. You have the feeling that nobody has ever said that to it. “...Rude,” says the Nine-Tails. -> end ; know:said ; happy+3 ; keep:rude ; tr+2 ; log:A drunk man said it out loud in the market. The Nine-Tails is sealed inside you.
`});

/* ================= the chapters ================= */
B.add(K,'ch','c1',{t:'Three things',i:'👁️',a:[5,95],p:'The corridor',d:'It’s awake, you’re awake, and neither of you can leave. You might as well introduce yourselves.',b:`
# start
?how_path&!lostit| Nobody told you about the noise. You drew the seal yourself, you closed it yourself, you were proud of your work. Now it’s the third night, and something’s walking up and down behind your ribs, and it’s heavy.
?how_night| They’re still clearing the streets out there. In here it’s quiet. You’ve got a new mark on your stomach, and since that night you’ve been dreaming somebody else’s anger.
?how_birth| So now you know. You’ve known for a while, and the odd thing is that breakfast still tastes the same. You’ve decided to go down there on purpose. It seems only polite.
You shut your eyes, breathe out for as long as you can, and there it is: water up to your ankles, a corridor, bars.
The Nine-Tails is lying with its back to you. It’s a very large back.
“No,” it says.
You haven’t said anything yet.
“You were about to. No to whatever it was. No, I don’t want to be friends. No, I won’t lend you anything. No, I’m not sorry. Shut the door on your way out. Ha. That was a joke. I haven’t got a door.”
> “I only wanted to see you.” => One ear turns round. The rest of it doesn’t. “Well, now you’ve seen me. From my best side.” -> turn ; tr+1
> “You’re in MY head. I’ll come and go as I like.” => It rolls over. That takes a while, and it makes waves. “YOUR head,” it says. “I’ve seen stables with more in them.” -> turn ; ch+1
> Say nothing. Sit down in the water. => You sit down. It’s warm, and your trousers fill up. After a quarter of an hour it can’t stand it any longer. “What are you DOING?” “Sitting.” “Well, stop it!” -> turn ; tr+3 ; keep:sat
# turn
Now you see it from the front. You’ve heard it described. That didn’t help.
It’s the teeth, mostly. And the fact that behind them there’s somebody.
“I smell fear,” it says with relish. “It runs down you like rain. That’s what I live on in here, you know. Fear, and spite, and whatever you had for supper. What was that supposed to be, by the way? Turnip?”
?how_path| “And I smell your ink,” it adds, quieter. “You hunted me down, and you were pleased with yourself. I’ll remember that for longer than there’ll be a you.”
?how_night&meant| “And I smell a baby,” it adds. “It was meant to be him. Little {old}. Then somebody stuck their hand up. Why? No, don’t tell me. I’ll find out. I’ve got time.”
> “I’m not afraid.” => “I SMELL it,” says the fox, almost pityingly. “It isn’t an opinion. Never lie to somebody who lives in your blood, small one. It’s like hiding behind a window.” -> doors ; keep:liedfirst
> “Yes. A lot, actually.” => It was already breathing in for the next remark. Now it breathes out again. “Hm,” it says. “Most of them say no.” -> doors ; tr+3 ; keep:truefirst
> “And I smell wet dog.” => It’s so quiet that you can hear the drops. Then the bars shake, all of them at once, and you’re under water, and when you come up again you’re coughing, and it’s STILL laughing or roaring, you can’t tell. -> doors ; hp-3 ; tr+1 ; keep:wetdog
# doors
“Since you’re here,” it says, “you might as well hear the complaints.”
There are complaints. It’s got them in order.
“The third door on the left. That’s where you keep the things that you’re ashamed of. It sticks. It creaks all night. Oil it, or do fewer stupid things.” A claw points into the dark. “Opposite is where you put songs. You’ve got eleven songs. ELEVEN! I’ve been listening to eleven songs for years, and you only know the first verse of any of them.”
You look along the corridor. You’d never noticed that these were doors. There’s light under some of them.
“That one there I like,” it says before it can stop itself.
It’s a small door, quite low. You open it a crack. It smells of rain on warm stone, and somebody’s calling you in for supper. You must have been about three. You’d forgotten all about it.
“You sit there?” you ask.
“I can’t get there,” says the Nine-Tails. “Obviously. I’m behind bars. I only hear it, if you leave it open.” It’s looking straight ahead. “It doesn’t interest me in the least.”
> Leave the small door open a crack. => You act as if you’d forgotten to shut it. It acts as if it hadn’t noticed. So you’ve both told your first lie of the evening, and you’re quits. -> game ; tr+4 ; keep:doorajar
> Shut it. That one’s yours. => It clicks. One of its ears gives a twitch. “As I said,” says the fox. “Not in the least.” -> game ; tr-2
> “What’s behind the big one at the end?” => “That’s mine,” it says. All the jokes have gone out of its voice. “You’ll keep your fingers off it.” There’s green light coming through the keyhole. -> game ; keep:greendoor
# game
“I’m bored,” it says finally. “Do you know what that means, to be bored for years, with ears like these? I know every one of your heartbeats. The one yesterday at noon was nice.”
It puts its chin down on its paws, right up against the bars. The gust nearly knocks you over.
“So we’ll play. It’s an old game. I say three things. One of them’s a lie. Exactly one. If you find it, I’ll tell you something that’s true. If you don’t, you go away and leave me in peace for a year.”
“And outside the game?”
“Outside the game,” says the Nine-Tails, “I lie whenever I like.”
It holds up a claw. “One. I ate a mountain once.” A second. “Two. I never dream.” A third. “Three. I could kill you from in here. I’ve only got to stop keeping us warm.”
> “The mountain. Nobody eats a mountain.” => “It was a small one,” says the fox. “But it had been very rude.” It turns its back on you. The water starts to run backwards. “A YEAR!” it calls after you. It sounds as if it’s in an extremely good mood. -> lost
> “You do dream.” => The tails stop. All nine. Slowly it lifts its head, and for the first time it really looks at you. As one looks at a mouse that has just said good evening. -> won ; tr+3 ; keep:won1
> “Three. You can’t kill me.” => “Oh, I can,” it says quite calmly, and all at once the water’s cold. Your heart misses a beat. It misses a second. Then it’s warm again. “But then I’d be lying in a dead child of man until somebody dug it up. I’m proud. I’m not stupid. Wrong, by the way.” -> lost ; hp-4 ; keep:cold1
# won
“How?” it asks.
?truefirst| “When you said it, you looked away,” you say. “Yesterday I looked away, too, when somebody asked if I was all right.”
?!truefirst| “It was the only one you said fast,” you say.
It thinks about that. It doesn’t like it at all.
“Something true,” it says at last. “A promise is a promise. Very well.” It puts a claw through the bars, only one, and draws something in the water. A circle. “When you cut yourself, that’s me. Every time. I’ve closed your knees since you could walk. Not for you! If you bleed to death, I go down with you. I’m only mending the roof over my own head.”
> “Thank you anyway.” => “DON’T,” says the Nine-Tails, truly horrified. “Don’t say that. That’s disgusting. Out! Out with you!” -> hand ; tr+3
> “Then you’d better go on doing it properly.” => One corner of its mouth goes up. There are a great many teeth there. “Look at that. It’s got a tongue.” -> hand ; tr+1 ; ch+1
# lost
You don’t go. You ought to, you’ve lost. But at the end of the corridor you stop.
There’s something you’ve just noticed. In the wall beside the bars there are lines. Small ones, scratched with a claw, in bundles of nine. They go up the wall, they go along it, they go round the corner, and there’s no end to them.
It’s been counting the days. Not yours. All of them.
> Say so. “You count, too.” => “Out,” it says. But not loudly. And as you wade off, you hear behind you a small scratching noise. One more line. -> hand ; tr+3 ; keep:lines
> Keep it to yourself. That might be useful one day. => You remember it, the way you remember where somebody’s got a bad tooth. “I can SMELL that,” says a voice behind you. -> hand ; ch+1 ; keep:lines
# hand
You wake up. It’s light. You haven’t been eaten.
On your forearm, where you banged yourself yesterday, there’s only a pink stripe left. While you’re looking at it, it goes as well.
You wait. You know that it’s listening.
“Three things,” you say into the empty room. “I’m hungry. I’m coming back. I wasn’t scared.”
From far down comes a snort. It’s found the lie. That wasn’t difficult.
> Get up and have breakfast. => It’s turnip. “NO,” says something in your head. You eat it very slowly, every single bite. -> end ; happy+4 ; tr+2 ; stat:chakra_control+1 ; log:You went down to the cage on purpose. It plays a game: three things, and one’s a lie.
> Write it down. Everything it said, word for word. => You put a cross by the lies and a circle by the truths. In the end there are more circles than you’d have thought. -> end ; stat:intelligence+2 ; keep:notebook ; log:You went down to the cage on purpose. It plays a game: three things, and one’s a lie.
`});

B.add(K,'ch','c2',{t:'Fever',i:'🌡️',a:[6,95],pw:1,p:'Your bed, and the other place',d:'You’re ill. You’re never ill. That ought to have made you suspicious.',b:`
# start
It’s the second day. The ceiling’s breathing.
You’ve never had a fever in your life. You didn’t know that it makes the blanket heavy, and that the voices next door turn into birds.
Somebody puts a cold cloth on your forehead. [PAR:It’s {PAR}. {PAR.He} hasn’t slept. You can tell by the way {PAR.he} puts things down, terribly carefully.|LOVE:It’s {LOVE}. {LOVE.He} hasn’t slept. You can tell by the way {LOVE.he} puts things down, terribly carefully.|SEN:It’s {SEN}, of all people. {SEN.He} holds the cloth as if it were a weapon, but {SEN.he} holds it.|It’s the old medic from the health checks. She’s brought her knitting. She says she was in the area. She’s said so for two days.]
You close your eyes. It doesn’t get dark. It gets wet.
> Go down there. => You can hardly wade. The water’s boiling. The Nine-Tails is sitting quite upright behind its bars, with its tails round its feet, like a cat in front of a fish shop. “There you are,” it says. “You look DREADFUL.” -> drift
# drift
You don’t get to the bars straight away. The corridor’s full of things.
They’re floating towards you on the hot water, everything the fever’s torn loose. A school bench. A kite you lost. Somebody’s birthday, with the candles still burning. A frog in a hat that explains the tax system to you, very patiently, until it goes under.
Then a boat made of folded paper comes along. You’re sitting in it yourself, quite small, asleep, with your thumb in your mouth.
“Don’t touch that one,” says a voice from the front, very sharply.
“Why not?”
“If you tip it over, you’ll forget how to breathe. That’s the bit of you that does the breathing.” There’s a pause. “I’ve been blowing it back to the middle since yesterday. It’s a nuisance. It keeps on drifting to the edge.”
The little boat turns in the current. It really does come very close to the wall, there, where the water boils. Then there’s a puff of warm air from far down the corridor, and it bobs back into the middle.
You stand there up to your hips in the hot water, and you think about that. If it wanted you to die, it would only have to stop blowing.
> Push the little boat along in front of you, very gently, away from the wall. => You find a place for it in an alcove where the water’s calm. You take off your belt and tie it up. The small one in the boat smacks its lips and goes on sleeping. -> offer ; stat:chakra_control+1 ; keep:boat
> “So you’re looking after me.” => “I’m looking after the FURNITURE,” says the voice. “Come here. I want to talk to you.” It sounds friendly all of a sudden. You ought to have noticed that. -> offer ; tr+1
# offer
“Is that you?” you ask. “Are you doing that?”
“I?” It lays a paw on its chest. “I’m suffering, too. It’s like living in an oven. No, that’s simply what happens when a small jug has a large sea inside it. It cracks. That happens to all of you, sooner or later.” It tilts its head. “By tomorrow night, I’d say.”
You sit down in the hot water, because your legs have decided to.
“I could take it from you,” says the fox. It says it to its claws. “It’s only heat. Heat is mine. But I can’t reach you. There’s that silly bit of paper. If somebody were to lift just the corner... Only the bottom one. I’d get two claws through. Two claws, and you’d be well.”
It doesn’t look at you. It’s never not looked at you before.
> “Three things. Play first, then I’ll lift it.” => It’s only a tiny pause. “I’m ill, you’re ill, this is no time for GAMES,” it says. And now you know. In the game it would have had to tell you. -> refuse ; tr+2 ; keep:sawlie ; stat:intelligence+1
> Lift the corner. You’re so tired. => It’s only paper. It comes up as easily as the skin on hot milk. -> burn ; keep:lifted
> “No. I’d rather crack.” => “Suit yourself,” says the fox. It lies down. It looks at the ceiling. After a while its tail starts to twitch. -> refuse ; stat:willpower+2
> “What did the others do when they had this?” => “They died,” it says quickly. Too quickly. You’ve got a fever, you haven’t got straw in your head. If they’d died of it, it wouldn’t be able to say so in such a good mood: it would have been lying there with them. -> refuse ; tr+1 ; keep:sawlie
# burn
It’s fast. You’d forgotten that, because it’s always lying down.
It isn’t two claws. It’s an arm, to the elbow, and it isn’t reaching for the fever. It’s reaching past you, along the corridor, to where it’s light.
In your room, your own hand shoots up out of the blanket. It’s red, and it’s steaming, and it closes round the arm with the cold cloth.
You hear the scream in both places.
> Throw yourself on the paper! => You don’t press it down with your hands. You haven’t got the strength. You simply fall on it, with all your weight, face first. The paper hisses. The arm goes back. Then the only sound is the water. -> after1 ; hp-8 ; ch+1
> Bite it. => You sink your teeth into a finger as thick as you are. The fox is so astonished that it lets go. “You BIT me,” it says. “You bit ME!” You push the corner down with your shoulder. -> after1 ; hp-6 ; stat:strength+1 ; keep:bit
# after1
When you come round, it’s evening. The fever’s gone. It was gone the moment the paper was down. It had been the fox’s fever, from the start. It had stoked it like an oven.
[PAR:{^PAR} is sitting by the bed with a bandage up to the elbow, telling you about the neighbour’s cat. {PAR.He} doesn’t say a word about it. When you start to cry, {PAR.he} says, “It’s nothing. I touched the pot.”|LOVE:{^LOVE} is sitting by the bed with a bandage up to the elbow, telling you about the neighbour’s cat. When you look at it, {LOVE.he} pulls down the sleeve. “I touched the pot,” says {LOVE.he}.|SEN:{^SEN} is sitting by the bed with a bandage up to the elbow. “I’ve had worse from a teapot,” {SEN.he} says. {SEN.He} has moved the chair a bit. Only a hand’s breadth. You see it all the same.|The old medic is knitting with one hand. The other’s bandaged up to the elbow. “I touched the kettle,” she says. “Silly of me.” Her needles are shaking.]
> Go down and tell it what you think of it. => You shout until your voice breaks. It lets you. “You opened it,” it says when you’ve finished. “I’m a fox. What did you think I was? You ask what I AM next time, before you ask what I want.” -> last1 ; tr-6 ; trauma+6 ; keep:burned ; keep:shouted
> Don’t go down. Not today, not this month. => You don’t say a word to it. It’s the first time that you’re the one with your back turned. It takes eleven days. “It was a TEST,” says a voice then, rather loud. “You failed.” You say nothing. “...That’s not what I meant to hit,” says the voice. -> last1 ; tr-2 ; trauma+4 ; keep:burned ; keep:silent
# last1
The scar on the arm in the cold cloth will stay. You see it at every meal.
But you’ve learned something: how the heat moves. You know the way it takes, from down there into your fingers. You held it back with your face.
A week later you slip with the kitchen knife. You look at the cut, and this time you’re the one who says “close”. It closes.
“That’s MINE,” says the Nine-Tails.
> “It’s rent.” => It opens its mouth. It shuts it again. It’s been in there a long time, and that word has never been used to it before. -> end ; ch+2 ; stat:chakra_control+2 ; log:You lifted the paper on the cage because you were ill. Somebody who was looking after you got burned.
> “You owe somebody an arm. This is where you start.” => There’s no answer. But from that day on, cuts heal faster. Nobody mentions it. -> end ; tr+3 ; stat:chakra_control+2 ; keep:owes ; log:You lifted the paper on the cage because you were ill. Somebody who was looking after you got burned.
# refuse
“You’re doing it yourself,” you say. “You’re making the fever.”
The water stops boiling. Just like that. As when somebody’s caught humming.
“Prove it,” says the Nine-Tails.
“I don’t have to. It’s my head. It’s just got cooler.”
It looks down at you for a long time. You’re sitting there in your nightshirt with your teeth chattering, and it’s as tall as a temple, and somehow, quite slowly, it’s the fox that’s turning red.
“The one before the last one,” it says finally, “lifted the paper after four hours. Four! A grown woman, and she cried for her mother.” It scratches itself. “You’ve been in here for two days.”
> “Was that another lie?” => “Work it out yourself,” it says. But its ears are a bit too upright. You’re almost sure. Nobody ever lifted it. It’s been hoping for a very long time that somebody would. -> deal ; tr+3 ; keep:sawthrough
> “I’m really angry with you.” => “I know. It smells of pepper.” It breathes in through its nose. “Not bad. Better than the turnips.” -> deal ; tr+1
> “I thought I was going to die.” => It doesn’t answer that. It looks to one side, where there’s only wall. “You’d have needed three more days for that,” it says at last. “I was counting.” -> deal ; tr+4 ; keep:counting
# deal
“So. You’ve won,” it says. “I don’t like it when somebody wins and then only sits there. What do you want?”
You think about it. It’s hard to think in here. It’s warm now, properly warm, like the bath after a day in the snow.
> “When I’m hurt, you heal it. Because I say so. Not only when it suits you.” => “Rent,” growls the fox. “You want RENT.” It thinks it over for as long as other people take over a house. “All right. But I decide how it feels.” It always feels as if somebody had licked you with a tongue like a file. -> bed ; tr+2 ; ch+1
> “The person with the cold cloth. If they catch something, you heal that as well.” => “I can’t get out as far as that.” “Then learn it.” It stares at you. “You could have asked for ANYTHING,” it says. “Flying. Gold. You could have asked me to spit on your enemies.” It’s almost offended. -> bed ; tr+6 ; heal+3 ; keep:cloth
> “That you never do that again.” => “I don’t promise that,” it says at once. “I’m going to do it again. I’ll do it better.” It scratches one more line in the wall. “But I’ll tell you afterwards.” -> bed ; tr+3 ; keep:afterwards
# bed
You open your eyes. The ceiling has stopped breathing. The cloth on your forehead is cold and wet and wonderful.
[PAR:{^PAR} has fallen asleep on the edge of the bed, sitting up, with one hand on your blanket.|LOVE:{^LOVE} has fallen asleep on the edge of the bed, sitting up, with one hand on your blanket.|SEN:{^SEN} is asleep in the chair with {SEN.his} arms crossed and one eye half open.|The old medic is asleep over her knitting. It’s going to be a sock. It’s got your size.]
You look at the hand for a while. Then you nick your thumb on the edge of the bowl, just a little, to try it out. You think, please.
“Say it properly,” says the voice.
“Close,” you say. It closes.
> Stay awake for a while and look after the one who looked after you. => You take the cloth, wring it out and lay it on the other forehead. Down there somebody makes a noise as if he’d bitten a lemon. -> end ; happy+5 ; heal+4 ; tr+2 ; stat:chakra_control+2 ; log:The fox gave you a fever and offered to cure it. You didn’t lift the paper.
> Ask it: “Would you really have let me crack?” => “Three things,” it says. “I would. I wouldn’t. I don’t know.” You lie there until morning and try to work out which of them it is. -> end ; tr+2 ; stat:willpower+1 ; keep:crackq ; log:The fox gave you a fever and offered to cure it. You didn’t lift the paper.
`});

B.add(K,'ch','c3',{t:'What does it cost?',i:'🧾',a:[8,95],pw:2,p:'The road below the dam',d:'A cart has gone over the edge with somebody underneath, and you’re the only one here. Well. Not quite the only one.',b:`
# start
It’s the road below the dam, just after the rain. You hear it before you see it: wood, a horse, and then somebody calling, not even loudly.
The cart’s on its back in the ditch. Two hundredweight of roof tiles. Under them there’s an arm with a rolled-up sleeve, and beside the arm the water’s rising.
“Is there anybody there?” says the ditch. “I don’t want to be any trouble.”
You know that voice. It’s Old Gohei, from the tofu stall. [saucer:The one with the saucer.|He’s the one who never takes a coin from your hand.]
You pull at the cart. [ninja:You use everything they’ve taught you. The cart lifts by a finger, and the bank slides, and it’s heavier than before.|It doesn’t even notice you.] The water’s up to his elbow.
> Shut your eyes. “Fox! Are you there?” => “Where else?” says the Nine-Tails. “I’ve got a wonderful view. Oh, him. I know that one. He boils his coins when you’ve touched them.” -> alone3
# alone3
“Wait,” you say to it. “I’ll try it without you first.”
“By all means,” says the Nine-Tails. “I’ll keep count for you.”
You find a plank and push it underneath. It breaks. “One,” it says.
You throw the tiles off, one by one, as fast as you can. There are four hundred of them. For every two that you throw off, another one slides down from the top, and your fingers are bleeding, and they stop bleeding, and start again. “Nineteen. Twenty. You’ve got a lovely rhythm.”
You run up to the road and shout. The road’s empty in both directions. There’s only the rain and a crow.
When you get back, Old Gohei’s got his chin stretched up, so as to keep it out of the water. He sees that it’s you. You can tell by the way his face changes. He doesn’t say, “Oh, no.” He’s too polite for that. It’s just that his good hand, the free one, creeps a little way back.
“You’d better go, child,” he says. “It’s going to get slippery here.”
He’s afraid of you, and he’s worried about you. Both at the same time. You hadn’t known that people could do that.
“Forty-one tiles,” says {B}. “He’ll be under by sixty.”
> “Then stop counting and help me!” => “Ah,” it says. “Now we’re getting to the business side of it.” -> price
> Take hold of the hand that crept back. => He goes quite stiff. His hand is cold and rough, and it smells of soya. You hold on to it. After three breaths it stops pulling. After five it holds on, too. “I see,” says a voice deep inside you, in an odd sort of way. “Come in. We’ll talk about the price.” -> price ; tr+3 ; bond:@gohei+6 ; keep:heldhand
# price
Down there it’s set itself up properly. It’s lying behind its bars like a dealer behind a counter.
“So you’d like some power,” it says. “Everybody wants some. Let’s see. What have we got? For a finger’s breadth of strength I’ll take a year of silence. For a fist, your sense of taste. Turnips, I couldn’t bear it any more. For enough to lift THAT...” It looks up, as if it could see the cart through the ceiling. It can. “That’s expensive.”
Up there the water’s at his shoulder.
“He gave me a saucer,” you say. “He’s going to drown.”
“Yes,” says the fox. “And?”
> “Take whatever you want. Hurry!” => “Never say that,” says the fox sharply. “Never say that to ANYBODY. Do you hear me? Not to me, and to the others even less.” It sounds quite odd. It sounds like somebody pulling you back from a road. “I’ll take one evening.” -> evening ; tr+3 ; keep:whatever
> Haggle. “One evening. You may look out through my eyes. From sunset until I fall asleep.” => It had its mouth open to say something else. It leaves it open. “Look out,” it repeats. “The way YOU look? With sky?” You’ve offered too much, you think. Then you see its face, and you think, no. -> evening ; tr+6 ; stat:intelligence+1 ; keep:offered
> “You’ll pay ME. If he dies because of you, I won’t say a word to you for a year. You’ll be all on your own with the dripping.” => It’s a very small smile, and very sharp. “Look at that,” says the Nine-Tails. “It bites.” It pushes a paw against the bars. “One evening looking out. And you shut up.” -> evening ; ch+2 ; keep:pressed
# evening
“Done,” it says. “Now hold still. It’ll hurt. It always hurts.”
It does hurt. It comes up from your stomach like hot water up a cold pipe. There’s red on your hands, on your arms, over your head. There’s a sort of ear. Behind you something swishes, and you turn round to look at it, and it turns round with you.
You’ve got a tail.
You put your hands under the cart.
> Lift. => It’s like lifting a chair. The cart goes up and over, it lands in the meadow, and roof tiles rain down for quite a while. And there lies Old Gohei, wet, blue in the face, with his eyes wide open. He’s looking at you. -> gohei
> Lift, carefully. There’s somebody underneath. => You feel the strength wanting to throw it. You don’t let it. You lift that cart like a sleeping child and put it down in the grass, and there isn’t a single tile broken. “Show-off,” says the fox. It sounds impressed, and annoyed to be. -> gohei ; stat:chakra_control+2 ; tr+2 ; keep:careful
# gohei
Three people are coming down the road with ropes. They stop.
You see yourself in their faces. Red light, a tail, and steam coming off the wet grass wherever you’re standing. One of them has dropped his rope. “It’s out,” he says. “It’s got the tofu man!”
Old Gohei gets up on his elbows. He coughs out half the ditch.
You pull your hands back at once. You know what he’s going to do. He’ll look for something to put between you.
> Hold out your hand to him anyway. -> hand ; keep:handout
> Step back, so that he isn’t frightened. -> hand2
# hand
The red’s still on your fingers. It hisses in the rain.
He looks at the hand. He looks at it for as long as he did then. Then he takes hold of it, and it burns him, you can hear it, and he doesn’t let go until he’s standing up.
“That,” says Old Gohei to the three with the ropes, and his voice is shaking, “is a CUSTOMER of mine.”
> Say nothing. You can’t, anyway. => At home you hold the hand under the pump for a long time. Not because it hurts. The next time you buy tofu, there’s no saucer on the counter. There’s his hand, with a bandage round it, and it’s open. -> dusk ; happy+10 ; heal+5 ; bond:@gohei+25 ; rep+3 ; keep:goheihand
# hand2
You step back, and back again, till you’re standing in the ditch up to your knees.
“Wait,” says Old Gohei. He’s got a tile stuck to his forehead. “Wait a minute, you.” But the others have already got him under the arms and are pulling him up the bank, away from you, and one of them holds a pitchfork out in front of him the whole time.
You hear him scolding them till they’re round the corner.
> Go home by the river. => On your doorstep the next morning there’s a block of tofu. The firm kind. Underneath it there’s a saucer. You turn it over. On the bottom, in very bad handwriting, it says: Thank you. You can keep it. -> dusk ; happy+3 ; bond:@gohei+14 ; keep:goheisaucer
# dusk
And then the evening comes. A promise is a promise.
You sit on the roof. You feel it moving up behind your eyes, quite slowly, like somebody coming to a window they aren’t sure they’re allowed to go to.
“Don’t say anything,” says the fox.
The sun goes down behind the roofs. It’s an ordinary one, a bit cloudy. There are swallows. Somebody’s beating a carpet. A child’s arguing with a goat.
It doesn’t say a word. For an hour. For two. You’ve never known it not to have anything to complain about.
Then you notice that your face is wet, and that it isn’t you.
> Pretend that you haven’t noticed. => You look at the swallows. You look at them very thoroughly. “Dust,” says the fox after a while. “This village is full of DUST.” -> end ; tr+6 ; heal+3 ; keep:dust ; log:You bought the fox’s strength to lift a cart off Old Gohei. The price was one evening of looking at the sky.
> “How long since you last saw one?” => “I stopped counting at thirty thousand,” it says. You think of the lines on the wall. That’s a lie, then. It’s never stopped. -> end ; tr+4 ; keep:thirty ; log:You bought the fox’s strength to lift a cart off Old Gohei. The price was one evening of looking at the sky.
> Shut your eyes. It’s had enough. => It gets dark. There’s a pause. “I see,” says the Nine-Tails very quietly. “I’ll remember that. That you can do that.” For weeks afterwards it speaks only when it’s spoken to. -> end ; tr-9 ; ch+2 ; keep:shuteyes ; log:You bought the fox’s strength to lift a cart. You didn’t pay the whole price.
`});

B.add(K,'ch','c4',{t:'The one before you',i:'🪞',a:[10,95],p:'A door you’ve been walking past',d:'“I ate the last one,” says the fox. It says so rather often. You’d like to see for yourself.',b:`
# start
“I ate the last one,” says the Nine-Tails. It’s said so a dozen times. It says it when you’re late, and it says it when there’s turnip.
“That wasn’t in the game,” you say.
“No,” it agrees contentedly. “It wasn’t.”
[burned:You’ve learned your lesson from the fever.|You’ve learned a bit about it by now.] It lies like other people whistle. But when it whistles this particular tune, all nine tails lie perfectly still.
?oldnaruto| And there’s a name in this village that people say in the same funny way as yours. A loud name. {old}. When he goes past, grown-ups sometimes start counting on their fingers, and then they look over at you.
?oldkushina| And there’s a woman in this village who drops things when you come round the corner. A cup, once. A whole basket of washing. {old}. You’ve never exchanged a word with her.
?oldmito| And at the end of the long garden behind the Hokage’s house there lives an old lady to whom everybody bows. {old}. She once sent you a hat. Nobody could tell you why.
?!old| And there’s nobody you could ask. You’ve looked. Whoever knew what it was like before you is dead, or gone, or never was.
> [old:Go there. Today.|Then it’ll have to tell you itself.] -> way4
# way4
You’ve got questions with you. You’ve written them on your arm so that you won’t lose your nerve. Did it hurt? Did it talk to you as well? How did you stand the turnip remarks?
“That’s a waste of time,” says the Nine-Tails. It’s been talking since you laced up your shoes. “It was delicious. It was years ago. There’s nothing left. A button, perhaps.”
You walk past the old wall. There are three kinds of stone in it. The dark ones are from before, the light ones are from after, and in between there’s a long crooked line. You know now what made that line. It’s about as long as a tail.
“That wasn’t so bad,” it says. “I’ve seen worse walls.”
“Who were you with before, then? When you hit that wall?”
“With nobody! I was... It was...” It’s quiet for four houses. “It’s got cold. Aren’t you cold? I think you’re getting ill. We should turn round.”
You’ve never known it to worry about your health.
You go on. And with every step it gets faster and louder: that it’s hungry, that you’ve left something on the stove, that there was somebody behind you just now, that it knows a much better street.
It isn’t trying to scare you away. It takes you until the last corner to understand what it’s doing. It’s scared itself.
> “We’re only going to look,” you tell it. => “I don’t have to look,” it says. “I’ve got a good memory.” But it stops shouting. It’s come right up to the front, behind your eyes, and it’s holding its breath. -> [oldnaruto:naruto|oldkushina:kushina|oldmito:mito|nobody] ; tr+3
> “I promise I won’t tell anybody that you ate a button.” => “It was a very GOOD button,” it mutters. You’ve never been so sure of anything in your life: there wasn’t any button. -> [oldnaruto:naruto|oldkushina:kushina|oldmito:mito|nobody] ; tr+1 ; happy+2
# naruto
You find {old} [oldkid:on a swing|behind the training ground]. He’s talking to himself, so you needn’t start a conversation. It’s already going on.
“...and THEN I’ll be Hokage, and they’ll ALL have to... Oh. Hi!” He looks at you with his head on one side. There are three thin lines on each of his cheeks, like a cat somebody drew in a hurry. “I know you! You’re the one nobody plays with. Me neither! Well, they play. But then their mums come.”
“Why?” you ask.
“Dunno.” He shrugs, right up to his ears. “Because I’m loud? I’m not even THAT loud!” Three streets away a dog starts barking.
Down in your stomach something’s got to its feet. “He smells of me,” it says hoarsely. “Only a bit. At the edges. Like a coat that’s been lent to somebody.”
It hasn’t eaten him. He’s eating a noodle off his own sleeve.
> “What’s it like?” you ask. “Inside. When it’s quiet.” => He thinks about it. For him, that’s hard work. “Big,” says {old} finally. “Like when you’ve moved out, and there’s still a bit where the cupboard was. Weird, right?” He grins. “I thought everybody had that.” -> nose4 ; keep:askedold
> Share your lunch with him. => He looks at it as if it might be a trick. Then he eats it all, and then he’s so sorry about it that he gives you his frog. It’s a purse. It’s empty. “You can have it for a week,” he says. “After that I need it. For when I’m rich.” -> nose4 ; happy+7 ; keep:sharedold
> Watch him for a while. Don’t say anything about it. => He tells you about eleven plans. In every one of them somebody’s waving to him at the end. You carry the thing that ought to be in there. And there’s STILL nobody who waves. So it wasn’t all because of the fox. That thought keeps you awake for quite some time. -> nose4 ; trauma+3 ; keep:watchedold
# kushina
She’s hanging up washing. When she sees you at the garden gate, she’s got a peg in her mouth, and it falls out.
“Oh,” says {old}. “Oh no. I had a whole speech, ya know.”
She’s got hair like a red flag. She comes to the fence and stops, one pace too early, as if there were a line drawn there.
“They took it out of me and put it in you. I’d said I’d carry it. I’d carried it, I was FINE! They said the seal was tearing. They said a new one would hold better in somebody new.” She twists a wet sock in her hands till it’s dry. “I woke up, and it was so quiet in there. And next door somebody was crying who’d just been born.”
Down in your stomach something has got to its feet. “She talked,” it says hoarsely. “She talked ALL DAY. About soup.”
> “It says it ate you.” => For a second she looks at you quite blankly. Then she laughs so loudly that a sheet falls off the line. “Did it? The big LIAR!” She wipes her eyes. She goes on wiping them for rather a long time. -> nose4 ; happy+6 ; keep:askedold
> “Do you miss it?” => “That grump? NO!” She pegs up the sock. It’s crooked. She takes it down again. “Sometimes I lay the table for one too many,” says {old}. “In my head. Isn’t that silly?” -> nose4 ; heal+3 ; keep:missedold
> “You could have come sooner.” => It’s gone quiet on the other side of the fence. “Yes,” says {old}. “I could have.” She doesn’t say any more than that. She doesn’t make it any smaller. You find that you can live with it better than with a speech. -> nose4 ; keep:soonerold ; trauma+2
# mito
She’s sitting on the veranda with her back very straight, as if somebody had nailed it to the sky. There are two cushions. There are two cups. The tea’s still hot.
“You took your time,” says {old}. “I’ve been putting that second cup out since you learned to walk.”
Her hands are like old paper. She pours without spilling a drop.
“I carried it before there was a word for what I was,” she says. “When my heart grew weak, they told me it had to go to somebody with a long life ahead. I said, not to a child. They bowed very low, and did it.” She puts down the pot. “I ought to have stood up. I could still stand up then. I’ve thought about that on a great many afternoons.”
Down in your stomach something has got to its feet. “Forty years,” it says hoarsely. “For forty years she called me ‘it’.”
> “It says it ate you.” => “Does it?” Her mouth doesn’t move, but round her eyes there’s suddenly a girl. “I’ve been called many things. Never tasty.” -> nose4 ; happy+5 ; keep:askedold
> “Did you ever ask what it was called?” => The cup stops on its way to her lips. She sits like that for so long that a sparrow comes and takes a crumb. “No,” says {old}. “No, I never did.” You can see that she’s just put something very heavy down in front of herself, and that she’ll be looking at it for the rest of her days. -> nose4 ; keep:missedold ; tr+3
> Drink the tea. Sit with her for a while. => You don’t have to explain anything. It’s the first time. She doesn’t ask you how it is. She knows how it is. When the sun’s gone, she puts the hat straight on your head. It doesn’t fit you. You never take it off again. -> nose4 ; heal+6 ; keep:hat
# nobody
“Then you’ll tell me,” you say. You’ve sat down right in front of the bars. “I haven’t got anybody else to ask.”
“There’s a red one,” says the Nine-Tails. “There was. She sat about there.” It doesn’t even point. “She came once a year, on the first day of spring, and checked the lock. She rattled it. Then she left. She always brought a lamp, and she always took it away again.”
Drip.
“In the beginning I roared at her,” it says. “Then I stopped. I wanted the lamp to stay a bit longer.”
> “And did it?” => “No,” says the fox. “She was very punctual.” -> nose4 ; tr+4 ; keep:lamp
> Bring it a lamp. Think of one, with all your might. => You’ve never made anything down here before. It turns out crooked, and it smokes. It’s a lamp. The Nine-Tails looks at it as if it were an animal that it doesn’t know. “It’ll go out,” it says. It’s still alight when you leave. It’s still alight the next time. -> nose4 ; tr+7 ; keep:lamp ; stat:chakra_control+1
# nose4
Afterwards you walk home by way of the river. You sit down on the landing stage and let your feet hang in the water. It’s cold. It’s nice, for once, to have cold water round your feet.
It hasn’t said a word since. That’s how you know that it’s still thinking.
You think as well. You’ve got a picture in your head that won’t go away: a very long corridor, and at the end of it somebody very big who’s listening to footsteps going away. And after that nothing. And then, at some point, quite different footsteps. Smaller ones. And nobody’s told it why.
You try to work out how often. Once. Twice. You’re the third.
“It isn’t as if I’d waited,” says the Nine-Tails suddenly.
You haven’t asked.
“You just get used to a smell. That’s all. It’s like with a coat. And then there’s another coat.”
> “What do I smell of?” => It breathes in. It takes its time. “Of ink,” it says. “Of river. Of somebody who’s always a bit late.” It breathes out. “One can get used to it.” -> truth ; tr+4 ; keep:smell
> Splash your feet a bit. So that it gets some of it. => “That’s COLD,” it complains. You stop. “I didn’t say you should stop,” it says. -> truth ; tr+4 ; happy+3
# truth
You wade down the corridor. You aren’t in a hurry.
?old| “You didn’t eat anybody,” you say.
?!old| “So you didn’t eat anybody,” you say.
It’s got its back to you. That very large back.
“I could have,” it says to the wall.
“But you told me that you had.”
“If they’re dead, then they aren’t living up there without me,” says the Nine-Tails. “With the windows open. Do you understand that? No. You’re small.” It scratches one line into the wall, then it scratches it out again. “They always get over it. That’s what I can’t stand about you people. You put me in, you take me out, you close the hole. And I’m the only one who remembers all of you.”
> “I won’t get over you.” => “In the game or outside the game?” it asks at once. You think about it properly. “In the game,” you say. It doesn’t turn round. But the tails have started to move again, one after another, like people who’ve been told that they may sit down. -> close ; tr+7 ; keep:ingame
> “You lied to me so that I’d be afraid of you.” => “Of course. Fear’s warm.” After a while it adds, “It doesn’t work as well on you as it used to. That’s a nuisance.” -> close ; tr+3
> “You’re jealous.” => It turns round so fast that the wave throws you against the wall. “Say that AGAIN!” You say it again. It hurts, when you’re thrown against the wall twice. But it’s stopped lying about it. -> close ; hp-6 ; tr+1 ; ch+1 ; keep:jealous
# close
You wake up with a stiff neck. [goheihand:On the table there’s tofu from Old Gohei. He says you’re too thin.|Outside somebody’s sweeping the street.]
Up to now you’ve always thought: I’m the one who’s got something inside. You’ve never thought: it’s the one that’s inside somebody. Again and again. Without being asked, not even once.
“Three things,” you say to the ceiling. “I didn’t choose you. You didn’t choose me. I’m sorry about that.”
It takes so long that you think it’s asleep.
“There’s no lie in it,” says the Nine-Tails at last. It’s annoyed. “You’re playing it wrong.”
> “I know.” -> end ; tr+3 ; stat:willpower+1 ; happy+2 ; log:“I ate the last one,” said the fox. That was a lie. It only misses the lamps.
> “It was the second one. I’m not sorry for you. You’ve hurt people.” => “Yes,” it says. “That’s better. That’s a proper game.” And after a while, much lower: “I have.” -> end ; tr+1 ; ch+1 ; stat:willpower+2 ; keep:notsorry ; log:“I ate the last one,” said the fox. That was a lie. You told it the truth back.
`});

B.add(K,'ch','c5',{t:'Nine bowls',i:'🥣',a:[11,95],pw:3,p:'A dream that isn’t yours',d:'It said it never dreams. Tonight you’ve taken a wrong turn, and you’re standing in the middle of one.',b:`
# start
You only wanted to go down for a moment. But there aren’t any bars. There isn’t any water, either.
There’s grass. It’s so green that you can hear it.
On the grass there’s a long, low table, as a very patient person might make one with a blunt axe. Nine bowls are standing on it. They’re all different sizes. The first one’s as small as a thimble. The last one’s a bucket.
It isn’t your dream. You’d never think up grass like that.
So it does dream. [won1:You told it so, that very first time.|That was the lie, then, back in the very first game.]
> Stay very quiet and look for somewhere to hide. => There’s a bush. It’s got berries on it that don’t exist any more. You crouch down behind it. -> table ; keep:hid
> Leave. Nobody asked you in. => You turn round and look for a door. That takes a moment. A moment’s enough: behind you a bowl clatters, and somebody laughs. It’s so happy, that laugh, that you turn round again before you’ve decided to. -> table ; tr+3 ; keep:triedleave
# table
They come over the hill, one after another, tumbling and shoving. They’re tiny. A raccoon thing made of sand, already arguing. A cat that’s on fire and very neat about it. Something with one eye and a shell, last in every queue. An ape. A foal. A slug that leaves a trail and says sorry for it. A beetle doing loops. A little bull with too many legs.
And right at the back, tripping over nine tails that are much too long for it, a fox cub. It isn’t any bigger than a dog. It’s the youngest. You can see that from the way it doesn’t want to be.
An old man’s sitting at the end of the table with a ladle. He’s got a voice like a warm wall.
“Wait for the little one,” he says.
“I’m NOT little!” shouts the cub. “I’ve got the most tails!”
“You’ve got the biggest bowl,” says the old man. “That isn’t the same. Sit down, Kurama.”
> Kurama. It’s got a name. => You hold your breath. You’ve lived with it all this time, and you never asked. Or you asked, and it changed the subject. -> parting ; name
# parting
He goes round with the ladle and says something to every one of them, and he says all their names. It’s soup. It’s only soup. The cub with the biggest bowl looks into everybody else’s, to see if they’ve got something better.
“When I’m gone,” says the old man, “you’ll go far away from each other. There won’t be room for nine of you in one place. But you’ll be nine all the same. You’ll be able to hear each other if you listen.”
“For how long?” asks the cub.
“Until somebody comes along who’ll sit down with you without wanting anything.”
“Is that long?”
The old man looks straight at the bush. He can’t see you. It’s only a dream, and an old one. “Eat your soup, Kurama,” he says.
> Go on watching. => The sky changes colour. You’d rather it hadn’t. -> eyes
> Shut your eyes. This isn’t meant for you. => You shut your eyes. But it’s its dream, and it isn’t asking you. Behind your lids it’s suddenly red. -> eyes ; tr+4 ; keep:lookedaway
# eyes
The table’s gone. The hill’s bare. The cub’s as big as a mountain now, and quite alone, and it’s asleep.
A man’s standing on its muzzle. He doesn’t even look brave. He looks like somebody getting into a cart. He opens his eyes. They’re red, there’s a wheel in them, and the wheel turns.
And the fox gets up. It doesn’t want to. You feel in your own knees how much it doesn’t want to. Its legs do it, and its teeth do it, and it’s in there, behind its own eyes, hammering on the glass.
It burns down a forest. Then another. Nobody asked it.
Afterwards a red-haired woman comes with a rope of light, and she says, “It’s for the good of all.” Then it gets dark, and it starts to drip.
> Run to it. => You’re already running. You’re shouting its name, over and over, across a burned field, and you’re far too small. It hears you anyway. -> soup5 ; tr+5 ; keep:ran5
> Look at the wheel. Very closely. So THAT’S how it’s done. => You look as you’d look at a lock. How he stands. Where he looks. What he does with his hands. A part of you is ashamed of it. The other part is learning it by heart. -> soup5 ; ch+4 ; keep:leash
> Stay where you are. You can’t help it here. This has all happened already. => You stand and you don’t look away. It’s the only thing you can do for it: that somebody saw. -> soup5 ; tr+3 ; keep:witness
# soup5
There’s one more thing before it tears. It’s only short. You nearly miss it.
It’s dark, and it drips, and somebody’s brought a bowl. A guard, perhaps, or a cook. Somebody who’d been told: go in there and see if it’s still tied up. He’s put his supper down outside the bars because he needed both hands for the lamp. Then he forgot it.
It’s soup.
The huge red thing behind the bars looks at it. It’s out of reach by one arm’s length. It doesn’t roar. It lies down flat, puts its nose as close to the gap as it can, and breathes in, very slowly, until there’s no steam left.
It lies there like that until long after it’s gone cold.
> Remember that. => You couldn’t forget it if you tried. -> caught ; tr+2
# caught
The dream tears. Water, bars, dark. And in the dark two eyes that you’ve never seen so wide open.
“How LONG?” asks the Nine-Tails.
“Since the soup,” you say.
It makes a noise. It isn’t a roar. You’d have preferred a roar.
“Say it to nobody,” it says. “If you say it to a single person, I’ll boil you from the inside. Not the forest. They can know about the forest. The SOUP.” Its claws open and close. “And that name isn’t yours. It isn’t for you. Forget it.”
> “I never heard it.” => It smells the lie, naturally. A thing like that fills the whole room. You both stand there and let it hang. After a very long time it says, “...That was badly done.” And then, “Thank you.” It sounds as if it had pulled out a tooth. -> tails ; tr+9 ; keep:kept
> “Kurama. It’s a good name. You ought to be called by it.” => It flinches as if you’d thrown something. Nobody’s said it for a thousand years, not awake. “Say it again,” says the fox. You say it again. It lies down very carefully, as though there were something on its back that mustn’t fall off. -> tails ; tr+8 ; keep:said
> “Kurama. Sit.” => You’ve copied the voice from the man on its muzzle. And it works, that’s the terrible thing. For half a heartbeat its legs bend. Then it understands. It doesn’t roar. It only looks at you, and something shuts, right at the back, that had been open a hand’s breadth. -> tails2 ; tr-25 ; ch+5 ; keep:sit5
# tails
You sit there till it gets light, one in front of the bars and one behind.
“There were nine bowls,” you say at some point. “Where are the others now?”
“In people,” it says. “Like me. Or in jars. Sometimes I hear one of them. It’s like somebody moving a chair two houses down.” It turns its head away. “I’ve no idea why I’m telling you this. It’s the hour. It’s a stupid hour.”
When you get up, you notice that the red is already there, round your hands, quite without shouting. There isn’t one tail. There are three. They feel their way along the wall, a bit clumsily, like puppies.
“Those are only on loan,” says Kurama. “And stand up STRAIGHT. You’re wearing them like washing.”
> Stand up straight. => “Better,” it says. “You look like an umbrella now. That’s an improvement.” -> end ; tr+4 ; happy+6 ; stat:ninjutsu+2 ; log:You walked into a dream of soup and eight brothers and sisters. The Nine-Tails has a name: Kurama.
> “I’ll find out who’s still there. Of the others.” => “Don’t promise me that,” says Kurama. And then nothing for days. But when a stranger’s standing at the gate, you feel it lift its head and listen. -> end ; tr+6 ; stat:ninjutsu+1 ; keep:findothers ; log:You walked into a dream of soup and eight brothers and sisters. The Nine-Tails has a name: Kurama.
# tails2
It gives you what you want. That’s how you find out that it’s no gift.
Three tails, four. They pour out of you, they claw the plaster off the wall, and you’ve got them in your grip, as tight as reins. You’ve never been so strong.
“You’ve got his voice,” says Kurama. “I’ll give you that. I didn’t think it would come out of somebody so small.”
And as you go, it adds, without any anger at all, “I’d just been thinking about it, you know. Whether you might be the one with the soup.”
> “I’m sorry.” => “In the game or outside it?” it asks. You don’t know what to say. That’s an answer, too. -> end ; tr+3 ; trauma+6 ; stat:ninjutsu+2 ; log:You learned its name in a dream, and used it as a leash.
> Say nothing. It has to learn who’s in charge. => The corridor’s very long today. Your hands are shaking all the way, and you tell yourself that it’s the power. -> end ; ch+2 ; trauma+3 ; stat:ninjutsu+3 ; log:You learned its name in a dream, and used it as a leash.
`});

B.add(K,'ch','c6',{t:'What the paper says',i:'🖌️',a:[12,95],skip:'!home',p:'A room without windows',d:'[kage:The council has invited you to a room without windows. You’re the {Kage}. They’ve still put a stool there, not a chair.|You’ve been summoned to a room without windows. There’s a stool in the middle. It’s for you.]',b:`
# start
There’s a circle painted on the floor. It’s still wet.
At the edge of it kneels a woman with ink up to her elbows. She’s perhaps seventy, and she’s got a brush behind each ear. “Renge,” she says. “I do seals. Shirt up, please. My hands are cold, I’m sorry, they’ve been cold since the war.”
Behind her stand three people from the council. They don’t kneel. They don’t say their names, either.
“The seal has worn thin,” says the one in the middle. “People have seen tails. People have asked questions.”
[goheihand:“People have also seen it lift a cart off a tofu seller,” says Master Renge to her brush.|“People ask questions about the weather, too,” says Master Renge to her brush.]
“We want it tightened,” says the one in the middle. “So that the power comes when WE call. Not when the thing feels like it.”
> “It isn’t a thing.” => Three pairs of eyes. You’ve just said something that’s going to be written down somewhere. Master Renge has stopped stirring her ink. “Go on,” she says quietly. -> wait6 ; tr+3 ; rep-1
> “What would change for me?” => “You’d sleep better,” says the one on the left. He really means it kindly. You can see that he’s never once asked himself what would change for the other one. -> wait6
> [kage:“And who called this meeting, in my own tower?”|Keep quiet and pull up your shirt.] => [kage:“It concerns you,” says the one in the middle. “We could hardly ask you to chair it.” That’s so cheeky that for a moment you’ve got nothing to say.|You breathe out. The spiral comes up black. All three of them take a step back at the same time. They must have practised it.] -> wait6
# wait6
They want to discuss the wording. It takes them some time. You’re left on your stool, in the middle of the wet circle, with your shirt half up.
Master Renge’s mixing ink. She does it like somebody making a sauce: a pinch, a taste with the tip of her little finger, a shake of the head. “I knew the man who drew yours,” she says without looking up. “We were in the same class. I was better at circles. He was better at people.”
“Is that important? For a seal?”
“It’s the only thing that is.” She draws a small one on the floor, just for you, no bigger than a plate. She puts a beetle in it. The beetle walks up to the line and turns round. “That’s a bad seal. It holds because the beetle’s stupid.” She draws a second one, and this time she leaves a gap. She puts a crumb in the middle. The beetle walks in, finds the crumb, and stays. The gap’s as wide as a barn door.
“That’s a good one,” says Master Renge.
Inside you somebody’s got up to have a better look. “Is it comparing me to a BEETLE?” asks the Nine-Tails.
> “It says you’re comparing it to a beetle.” => Her brush stops. In fifty years, you think, nobody’s ever told her what the other side has to say. “Tell it I’m sorry,” says Master Renge. “Tell it it’s a very fine beetle.” -> read ; tr+3 ; happy+4 ; keep:beetle
> “And what am I? The circle or the crumb?” => She looks up at you for the first time, properly, over the top of her glasses. “Oh, child,” she says. “That’s what I’d been hoping you’d ask.” She doesn’t give you an answer. The council’s finished. -> read ; stat:intelligence+2 ; keep:crumb
# read
Master Renge puts on a pair of glasses and leans in till her nose is nearly on your stomach. She reads. She actually reads you, with her finger under the line.
“That’s good work,” she mumbles. “Oh, that’s clever. Oh. Oh dear.”
“What does it say?” you ask.
“Most people think it’s a lock.” She sits back on her heels. “It’s a sentence. It says: ‘Until the two of them agree.’” She takes off the glasses. “Somebody left the end open. On purpose. I’ve got a seal here that would close it for good. Four more strokes. Then it’ll never agree to anything again. It’ll be a well with a bucket.”
You feel it. It’s got to its feet. It doesn’t growl. It’s terribly quiet in there.
“So,” it says. “Four strokes. Well, go on. They always do.”
> Go in to it first. You’re not deciding this without it. => “One moment,” you tell the council, and shut your eyes. You hear the one on the left ask if that’s allowed. -> inside ; tr+4 ; keep:asked6
> “Do it,” you say. => You say it fast, before you can hear yourself. Master Renge looks at you for a long time. “It’s your skin,” she says. -> tight
> “Can you do it so that it only LOOKS tight?” you whisper. => Master Renge’s eyebrows go up. Then her mouth does. She bends down as if to look at the seal again. “I’m seventy-one,” she breathes. “I’ve got a bad back and a pension. What are they going to do to me?” -> trick
# inside
It’s sitting with its back very straight. It’s combed its tails. You’ve never seen that before.
“If I beg,” says Kurama, “you’ll have won. So I’m not begging. I only want to say something about the arithmetic. A well with a bucket. You’ll have more power than you do now. You won’t have to put up with me. No remarks about turnips.” It looks past you. “It’s a good offer. In your place I’d take it.”
“Is this the game?” you ask.
“No,” it says. “It isn’t the game.”
> “Outside the game you lie whenever you like.” => Slowly it turns its head. There’s something in its eyes that you’ve only ever seen in people at stations. “Yes,” it says. -> choose6 ; tr+4 ; stat:intelligence+1
> “Would you miss me?” => “You SMELL,” says Kurama at once. “You snore. You sing in the bath, always the same three lines, and the third one’s wrong.” It breathes in. “Go up there. They’re waiting.” That was a yes. You’re almost sure that was a yes. -> choose6 ; tr+5 ; keep:missme
# choose6
You open your eyes. The brush is hanging over your stomach. A drop is gathering at the tip.
> “No,” you say. “It stays open.” => It gets loud. The one in the middle speaks about duty, the one on the right about the dead, and he’s got a right to, that’s the worst of it. You let them finish. “No,” you say again, and pull down your shirt. -> refuse
> Look at Master Renge. Wink. => She winks back. It’s a frightful wink. She has to use her whole face for it. -> trick
> “Four strokes. I’m sorry.” => You don’t say the second part to the council. -> tight ; keep:sorry6
# refuse
“Then we’ll have to draw our own conclusions,” says the one in the middle.
“Do,” says Master Renge. She’s screwing the lid on her ink. “I’m not doing it on somebody who says no. I did that once. I was young, and it was wartime, and she was four.” She gets up. It takes her three goes. “I still draw it at night with my finger, on the blanket. But without the last stroke.”
Outside two guards walk behind you from now on, everywhere. They don’t even hide. [kage:You’re their {Kage}, and they still do it. That’s how you know how frightened everybody is.|People who’d just got used to you cross the road again.]
> Go home the long way round. Through the middle of the market. => You buy radishes. You pay with your hand. You say good evening to everybody, loudly, by name. In the end one of the guards is carrying your radishes. -> out6 ; happy+4 ; rep-2 ; tr+6 ; keep:refused6
> “You owe me one,” you say to it. => “I know,” says Kurama. That’s all. It’s never known that before. -> out6 ; tr+4 ; rep-2 ; ch+1 ; keep:refused6
# trick
She paints four strokes. They tickle. She groans while she does it and wipes her forehead and says, “A master’s work! Very strenuous!” The ink’s made of soot and plum juice.
“Now show us that it’s working,” says the one in the middle.
You hadn’t thought of that. Neither had Master Renge. You can tell by the way she drops her brush.
“KURAMA,” you think as loudly as you can. “Play dead!”
“I’ve NEVER in my LIFE,” it begins, outraged. And then red light creeps up your arm, very meekly, sits down on your palm, and stays there. It even bows.
> “Heel,” you say, for the look of the thing. => The light rolls over on its back. “I’ll make you pay for that,” says Kurama between its teeth. “For YEARS.” The one on the left claps. -> out6 ; tr+7 ; happy+8 ; keep:tricked6 ; rep+2
> Bow as well. As you’d bow to a partner. => The council thinks you’re bowing to them. They bow back. In there it’s gone quiet. “Hm,” says Kurama. -> out6 ; tr+9 ; keep:tricked6 ; rep+2
# tight
The first stroke is cold. The second’s colder.
At the third it says your name. Not loudly. It’s never used your name before. You didn’t know that it knew it.
At the fourth it’s quiet.
You raise your hand, and the red’s there. At once, as much as you want, as smooth as water from a tap. It doesn’t burn. It doesn’t mutter. The council nods. The one on the left has actually got tears in his eyes with relief.
“Congratulations,” says Master Renge. She washes her hands. She washes them for a very long time.
> Go down there. => It’s lying where it always lies. There are chains now, thin ones, across its muzzle, across every paw. Its eyes are open. It looks at you as you’d look at the weather. -> out6b ; tr-30 ; ch+6 ; keep:tight6 ; trauma+6
> Don’t go down there. => You sleep very well. That’s what you tell everybody. You sleep like a stone at the bottom of something. -> out6b ; tr-34 ; ch+6 ; keep:tight6 ; trauma+4
# out6
In the evening there’s a knock. Nobody’s there. On the step lies a brush, an old one, the handle quite black with fingers, and beside it a slip of paper.
“In case you ever want to write the end of the sentence yourselves. You need two for it. R.”
You turn the brush over in your hand. You feel somebody looking at it with you.
“‘Until the two of them agree,’” says Kurama thoughtfully. “And who’s going to agree with YOU about anything?”
> “We’ve just done it.” => It opens its mouth. It shuts it. “That was an exception,” says the Nine-Tails with great dignity. -> end ; tr+4 ; item:Renge’s brush=For the end of a sentence. It takes two. ; keep:brush ; log:They wanted to turn the fox into a well with a bucket. You said no, in your own way.
> Put the brush away. It isn’t time yet. => You put it in the drawer with the string and the stones and the good coat. It’s turning into quite an odd drawer. -> end ; tr+3 ; stat:willpower+2 ; item:Renge’s brush=For the end of a sentence. It takes two. ; keep:brush ; log:They wanted to turn the fox into a well with a bucket. You said no, in your own way.
# out6b
In the evening there’s a knock. Nobody’s there. On the step lies a brush with a black handle, and beside it a slip of paper.
“It can be taken off again. Not by me. The two of you would have to do it. I ought to have told you that before the fourth stroke. I’m a coward. R.”
You wait for a remark. About cowards, about old women, about your socks.
Nothing comes.
> Say its name. => The chains hum a little. That’s all. You sit there for quite a time with the brush in your hand. -> end ; tr+3 ; item:Renge’s brush=For the end of a sentence. It takes two. ; keep:brush ; log:Four strokes of ink. The power comes when you call now. The voice doesn’t.
> Throw the brush in the drawer and shut it. => It’s only wood and hair. All the same, for the rest of the evening you know exactly which drawer it’s in. -> end ; ch+2 ; stat:ninjutsu+2 ; item:Renge’s brush=For the end of a sentence. It takes two. ; keep:brush ; log:Four strokes of ink. The power comes when you call now. The voice doesn’t.
`});

B.add(K,'ch','c7',{t:'Eleven minutes',i:'🕰️',a:[13,95],pw:4,p:'The north gate, just before dawn',d:'You’re standing at the north gate in your nightclothes. You don’t know how you got here. The gate’s lying down.',b:`
# start
You’re standing up. That’s the first thing. You went to bed, and now you’re standing.
It’s cold. You’ve got earth between your toes. The north gate of {v}, which has stood through two wars, is lying on its back in the grass.
The clock on the watchtower says eleven minutes past four. The last thing you remember is that it struck four.
There’s somebody sitting against the wall. It’s Hisae, from the night watch. She’s got two boys and a laugh that can be heard across the river. She’s holding her leg with both hands, and between her fingers it’s dark.
“Don’t come any closer,” she says. She isn’t laughing. “Please. Is it you again? Please say something only you would say.”
> “It’s me. Hisae, you owe me a dumpling. Since New Year.” => She starts to cry. “It was TWO dumplings,” she says. You tie up her leg with your sleeve. It’s broken in two places, and there are burns. She’ll walk again. Not as she did before. -> ask
> Look at your hands. => They’re red. It isn’t light, this time. There’s wood under your nails, too, a great deal of it. The gate was three fingers thick. -> ask ; trauma+5
# ask
All along the street behind you there are doors open, and people in them, with lamps, in their nightshirts. Nobody’s coming any closer. There’s a line of footprints running down the middle of the road from your house to here. They start out as yours. After the third house they’ve got claws.
Whistles. Running feet. You’ve got perhaps five minutes before they’re all here.
You don’t have to shut your eyes any more. You only have to blink, and there’s the water.
It’s standing at the bars. It isn’t lying down. That’s bad.
“I can explain it,” says Kurama.
[tight6:It’s the first sentence in ages. The chains lie on the ground in front of it, burst. So they held for just as long as it wanted them to.|It’s never said that before. It normally says “And?”]
“Eleven minutes,” you say. “What did you do with my hands?”
> “In the game,” you say. “Three things. Now.” => Its ears go flat. “This is no time for...” “NOW, Kurama.” -> game7 ; keep:ingame7
> “Did you do that to Hisae?” => “It wasn’t me,” says Kurama. It’s come like a shot. Outside the game. You both hear it. -> lie7
> [leash:You know how it’s done. The voice. The eyes. The man on the muzzle.|Seize the chains. Ask afterwards.] => It’s down before it’s finished the word. The bars hum. “LISTEN to me,” it roars, with its chin on the ground, “you stupid, stupid... there was somebody in the ROOM!” -> room ; ch+3 ; tr-12 ; keep:first7
# lie7
“Outside the game you lie whenever you like,” you say.
It looks at the ceiling. It looks at its claws. There’s something you’ve learned over the years: when it’s lying, it holds its tails quite still.
[b40:They’re quite still. And then, one after another, they start to move, as if it were pulling itself together by force. “It was me,” says Kurama. It’s talking to the wall. “All right. It WAS me. But not the way you think.”|They’re quite still. They stay still. “It wasn’t me,” it says once more. That’s twice. It never says anything twice.]
> [b40:“Then how?”|“Then who was in the room?”] -> room
> “That’s all I need to know.” => You turn round. “WAIT,” it says behind you. You’ve never heard it say that. -> room ; tr-4
# game7
It takes a breath. It holds up a claw, and the claw isn’t quite steady.
“One. There was somebody in your room. He had a needle, and it was already in your neck. Two. I took your body, and I carried it out of there, right through everything that was in the way. Three.” It stops. “Three. I saw the woman at the gate, and I couldn’t have stopped in time.”
You feel your neck. There’s a tiny spot, and it hurts.
So that’s true. And your bed must be empty, so that’s true as well.
Which leaves the third.
> “You could have stopped.” => “Yes,” says Kurama. It’s the smallest word that’s ever come out of it. -> room2 ; tr+4 ; keep:truth7
# room
“There was a man in your room,” it says. It’s talking fast. “At four. No smell, no footsteps, a professional. He had a needle, and it was in your neck before you’d turned over. You were GONE. I called you! I called you eleven times!” It hits the bars. “So I took over. Me. With those ridiculous little arms. I got us out. Straight through. There was a wall, there was a gate. There was a woman with a lantern who said halt.”
You feel your neck. There’s a tiny spot, and it hurts.
“And you didn’t halt.”
“I could have gone round her,” says Kurama. “I didn’t want to. She was in the way. They’re ALWAYS in the way.” It’s staring at you as if that surprised it as well. “I’m telling you the truth, and it isn’t doing me any good. Do you notice that?”
> Say nothing for a moment. -> room2
# room2
So. It saved your life. And it broke Hisae’s leg because it was too much trouble to go round her.
Both of them are true. Neither makes the other one any smaller.
The whistles are quite close now. In a minute they’ll ask you what happened, and whatever you say is what’ll have happened.
And in here it’s waiting. It’s got its head down low, so that its eyes are level with yours. It’s never done that before. Or it’s about to jump. You can’t tell. You can never quite tell. That’s the thing you’ve got to live with.
> “You saved me. And you’ll never do that to anybody again who’s only standing there.” => “Or?” it asks. “There’s no ‘or’. I’m asking you.” It thinks about it so hard that the water trembles. “Nobody’s ever left out the ‘or’,” it says. -> stand7 ; tr+12 ; keep:noor
> “You’re going to help me put it right. You owe Hisae a leg.” => “I don’t owe...” Then it hears the clock strike a quarter past, and it hears Hisae trying not to scream. “A LEG,” it says. “All right. One leg.” -> stand7 ; tr+9 ; keep:leg7
> “You could take my body at any time. All those years. And you never told me.” => “I was saving it up,” it says. “For something good.” And because you don’t laugh, it says, “It was a JOKE.” -> decide7 ; tr-3
> “That’s the last time. Never again.” Take hold of the chains. => It sees your hands. It understands before you do. “Don’t,” says Kurama. “{S}. Don’t. I TOLD you. I told you the truth!” -> war7
# decide7
You could be somebody who sleeps from now on with one hand on the chain. A great many people would understand that. Hisae would.
Or you could be somebody who sleeps.
> “Next time you wake me. I don’t care how. Bite me.” => It looks at you, very long. “With pleasure,” says Kurama. -> stand7 ; tr+9 ; keep:biteme
> No. You can’t live like that. Take the chains. => They’re heavier than last time. Or you’re holding them properly for the first time. -> war7
# war7
You don’t need any help with it. That’s what frightens you afterwards. The chains come when you hold out your hands, as though they’d only been waiting for somebody to mean it.
Round the neck. Round every leg. Round each tail singly, and there are nine, and by the seventh it’s stopped fighting.
“There was a man in your room,” it says. Its voice is quite flat. “I could have let him. I’d have been free by breakfast. Think about that sometimes. You’ve got a lot of nights left.”
Then it turns its face to the wall.
> Pull the last one tight. => It’s done. You’ve got everything now. You can feel it, right down to your fingertips: all that strength, and nobody in between who’s got an opinion. -> gate7w ; keep:war ; tr-40 ; ch+6 ; trauma+8
> Let go. At the last one. You can’t do it. => It lies there, half in chains, and breathes. You breathe as well. “You nearly did it,” says Kurama. “Yes.” “I nearly killed that woman.” “Yes.” It’s an odd sort of peace. It holds, though. -> stand7 ; tr-4 ; ch+2 ; keep:nearly7
# gate7w
They find you beside the gate with your hands hanging down. They find a man in your room, too: no name, no papers, and a needle. He’s swallowed something. He won’t be telling anybody who sent him.
“And the Nine-Tails?” somebody asks.
“It won’t happen again,” you say.
They believe you at once. It’s the voice, you think. You’d have believed it yourself.
> Take Hisae to the hospital. => You carry her. She lets you. “It’s got very quiet,” she says after a while, with her head on your shoulder. “You used to mutter all the time.” -> end ; stat:ninjutsu+3 ; rep+3 ; log:It saved your life and broke a woman’s leg. You put it in chains for that.
> Go home and mend the wall. => You don’t need a hammer. You’ve got claws now, made of light, and arms like tree trunks. They do exactly as they’re told. It’s ready before the sun’s up. -> end ; stat:ninjutsu+4 ; happy-5 ; log:It saved your life and broke a woman’s leg. You put it in chains for that.
# stand7
They come round the corner with lamps and spears. They see the gate. They see Hisae. They see you.
“It was me,” you say. “There was a man in my room. The Nine-Tails got me out of there. And we ran her over. That was wrong. We’re sorry.”
“‘We’,” repeats somebody.
You kneel down beside Hisae and lay your hand on the break. You don’t have to ask. It comes of its own accord, quite carefully, as a very big animal might carry an egg. She hisses through her teeth. Then she looks down. The bone’s straight.
[burned:You think of another arm, in a cold cloth, a long time ago. You couldn’t do it then. Neither of you could.|“That tickles,” says Hisae, stunned.]
“It isn’t FINISHED,” says Kurama irritably. “She’s not to dance on it. Six weeks! Tell her!”
> Tell her. Word for word. => “It says six weeks,” you say. “And no dancing.” Hisae looks at you, and at your stomach. “Tell it I’ll limp to its door every single day,” she says, “and complain.” For a while she really does. It’s always in a very good mood on those days. -> end ; tr+6 ; bond:@hisae+15 ; happy+5 ; stat:ninjutsu+3 ; log:It took over your body for eleven minutes. It saved your life. You stood up for what the two of you had done.
> “Thank you,” you tell it. “For the needle.” => This time it isn’t disgusted. It scratches its ear. When you put the gate up again, there are two more hands at it, big ones, made of light, and nobody’s holding a chain. -> end ; tr+7 ; stat:ninjutsu+3 ; heal+4 ; log:It took over your body for eleven minutes. It saved your life. You stood up for what the two of you had done.
`});

B.add(K,'ch','c8',{t:'Both hands',i:'🐾',a:[15,95],pw:5,p:'The old quarry, at night',d:'[war:You’ve got chains. You’ve got power. Tonight you want all of it.|“You’re driving me like a cart,” says the fox. “Get down. I’ll show you how it’s done.”]',b:`
# start
Nobody’s worked in the old quarry for twenty years. There’s a crane without a rope, and a hut without a roof, and nothing far and wide that could be broken any further. That’s why you’re here.
?!war| “So,” says Kurama. “Half of me you can do. Down to the belt. It looks like a man in a fox’s bath. The other half has got LEGS in it.”
?!war| “I’ve got legs,” you say.
?!war| “You’ve got two sticks that you fall over less often than you might.” It’s been in a splendid mood all day. It’s been looking forward to this. It’d sooner bite off its tongue than say so. All nine tongues, if it had them.
?!war&sit5| There’s one thing that it says first, though, and it doesn’t look at you. “If you ever say ‘sit’ again, we’re finished. I’m only saying it once.”
?war| It hasn’t spoken for a long time. You’ve got used to that. You haven’t got used to the way it breathes.
?war| Half of it you can already do. Head, claws, shoulders. But at the belt it stops, every time, as if somebody were digging in his heels. Somebody is.
?war| “All of it,” you say to the dark. “Tonight.”
?war| The chains hum. That’s a no.
> [war:Go in and fetch it.|“Then show me.”] -> [war:down8|train]
# train
“First mistake,” says Kurama. “You do everything alone. You call me like a waiter. A bit more of this, a bit more of that. And then you do the rest with your own silly little muscles.”
“How else?”
“You take the front. I take the back.”
It takes you half the night to understand that it means this literally.
You run. Four legs, two heads that each want to go somewhere else, nine tails that nobody’s in charge of. You fall over the crane. You fall over the hut. You fall over nothing at all, terribly thoroughly, and slide forty paces on your joint chin.
“LEFT!” roars Kurama.
“Your left or mine?”
“There’s only one left! It’s in the SAME PLACE for everybody!”
> “We need a word. For when we go.” => It thinks. “Soup,” it says finally, extremely unwillingly. [kept:You act as though that were a perfectly ordinary word.|You very nearly say something. You don’t.] “On soup we jump.” -> break8 ; tr+4 ; keep:soupword
> Laugh. You can’t help it. You’re lying on your back and laughing. => It’s furious for exactly four breaths. Then the whole quarry starts to shake. It’s a very rusty laugh. It hasn’t been used since there were nine bowls on a table. -> break8 ; tr+6 ; happy+8 ; keep:laughed8
> Get up again. And again. And again. => At the eleventh time it doesn’t say anything nasty. At the fourteenth it says, “Weight further back. Further. There.” At the nineteenth you don’t fall down. -> break8 ; tr+3 ; stat:stamina+2
# break8
Some time after midnight you both need a rest. You’ve got rice balls with you. You eat them on the arm of the crane, thirty feet up, with your legs dangling.
“When I was little,” says Kurama, and then it stops. It’s never started a sentence like that.
You go on chewing. You’ve learned not to look.
“I couldn’t do it, either. With the tails. I had nine of them, and the others had one or three or five, and they all said how lucky I was. And I fell over them. Every day. The one with the shell always waited for me. He was so slow himself that nobody noticed he was waiting.” It’s talking down into the quarry. “I told him that I didn’t need it. I told him so every day.”
“Did he believe you?”
“He said, ‘Then I’ll just rest a bit.’”
The wind’s turning the crane, very slowly. Down there are all the tracks you’ve made tonight. From up here you can see that they’re getting straighter.
> “I’m still a bit tired,” you say. “I’d like to sit here for another minute.” => It turns its eye to you. It looks at you for a long time. It’s noticed, of course. “Then I’ll just rest a bit as well,” says Kurama. -> soup8 ; tr+7 ; keep:rested8
> Save the last rice ball. Think very hard about how it tastes. => “With plum,” it says after a while. Its eyes are shut. “It’s got plum in it. That wasn’t there in my day.” -> soup8 ; tr+5 ; happy+3
# soup8
Then, some time after three, it happens. You don’t think, and it doesn’t think either, and there’s no seam any more.
The quarry’s very small. The moon’s very close. You’ve got paws. Every blade of grass on the hill opposite has a smell of its own, and you know all their names, and they aren’t names in any human language.
“Well?” says a voice, and for the first time it isn’t behind you. It’s beside you.
Then it hesitates. “Now against each other,” says Kurama. “I want to know if you can stop me. You ought to want to know it as well. If I ever...” It doesn’t finish the sentence. “Friends should know a thing like that.”
It said “friends”. It hasn’t noticed.
> “All right. Don’t hold back.” => “I never hold back,” it lies. All its tails keep still. -> won8 / lost8 ; fight:@beast|spar
> “I don’t want to know. If it happens, I’ll wake you up. You’ve got a biting place, too.” => It looks at you for a very long time out of an eye as big as a cartwheel. “Ear,” it says then. “The left one. If you bite me there I’ll wake up from anything.” That’s the most valuable thing that anybody’s ever told you. -> end8 ; tr+10 ; keep:ear
# won8
It’s lying on its back in the gravel. You’re standing on its chest, about the size of a crumb, and you’ve got the wind knocked out of you.
“Hm,” it says. It goes on lying there. A bit of the quarry wall comes down, and it doesn’t even twitch an ear.
“You could do it, then,” it says to the moon. It sounds relieved. You’d expected anything but that. “Good. That’s good. Get off, you’re standing on a rib.”
> “You did hold back.” => “A LITTLE,” says Kurama. “At the back. On the left. You wouldn’t have noticed.” -> end8 ; tr+6 ; rep+1
# lost8
You’re lying on your back in the gravel. There’s a claw on your chest, as light as a leaf. There’s a mountain behind it.
It could. It’s only got to let its weight down. You look at each other, and you both know it, and it’s known it for longer.
It takes the claw away. “Dead,” it says in a bored voice. “Again tomorrow. You drop your left shoulder.”
> “Tomorrow,” you say. => It’s light when you walk home. You’ve got gravel in every pocket. “Three things,” says Kurama. “That was dreadful. You’re hopeless. I’m busy tomorrow.” You count. In the game only one of them’s a lie. You take the third. -> end8 ; tr+7 ; happy+4
# end8
You walk home when the birds start. You’ve got one shoe. It’s telling you everything that you did wrong, in order, with examples, and it takes all the way from the crane to the first houses, and somewhere along the way you notice that it’s been saying “we”. We were too slow on the left. We’ll have to eat something first, next time.
You don’t point it out. It’d only stop.
In the morning Old Kaji, who keeps bees above the quarry, reports to the watch that he’s seen a fox as big as a hill. It was sitting on the edge of the pit, with all of its tails in the air, and something small was sitting on its head. They were looking at the sunrise.
“What was it doing?” asks the watch.
Old Kaji thinks about it. “Complaining,” he says.
> Bring Old Kaji a jar for his honey. => He fills it up to the brim, and he won’t take any money. “It said good morning,” he says. “Nobody’s ever said that to me up there.” -> end ; happy+5 ; tr+3 ; stat:ninjutsu+4 ; rep+2 ; log:You learned to run on four legs, in a quarry, in the dark. It takes the back. You take the front.
> Sleep. For two whole days. => You dream of grass. It’s a very green dream, and you aren’t quite sure which of the two of you is having it. -> end ; heal+5 ; tr+3 ; stat:ninjutsu+4 ; log:You learned to run on four legs, in a quarry, in the dark. It takes the back. You take the front.
# down8
You take the long way down. You’ve hung lamps in the corridor, so that you can see where you’re putting your feet. It looks tidy. It looks like an office.
You used to be able to hear it from here. It used to start complaining before you’d got round the first corner: about your boots, about your breathing, about the eleven songs. You’d sometimes stood here for a moment on purpose, so that it could get up a bit of steam.
Now there’s only the dripping.
On the left there’s that small door that it used to like. It’s shut. You can’t remember which of you shut it.
You’ve worked it all out. You’ve told yourself the reasons, and they’re good ones. There’s Hisae’s leg. There’s everybody it’s trodden on. There are people out there who’d tear it out of you if you’re too weak. You could recite them to anybody who asks.
Nobody asks. That’s the thing about being right down here. There’s nobody to be right at.
> Go on to the end. => The last lamp’s gone out. You don’t light it again. It’d only show you its face. -> chains
> Open the small door a crack, as you go past. => It smells of rain on warm stone. At the end of the corridor a chain clinks, very softly, as if somebody had lifted his head. -> chains ; tr+3 ; keep:doorajar
# chains
It’s lying in the middle of the chains with its face to the wall.
“Get up,” you say.
“You do that very well,” it says. It’s the first thing it’s said in months, and it’s as rough as if somebody had dragged it over gravel. “The voice. Do you practise it, or do you just have it now?”
[sit5:“You had it early on,” it adds. “I remember that. With the soup.”|You don’t answer. You’ve wound the chain round your fist.]
“You want my legs. My heart. The ninth tail. For that you’ll have to go further in. Right in here with me, where it’s dark.” It turns its head. “Nobody’s ever come out of there as they went in. The man with the wheel didn’t, either. He never slept again. Did you know that? He told me. He hadn’t got anybody else, by then.”
> Step over the bars. => The bars are cold. On this side there’s no light at all. There’s only it. -> inside8w
> “Then he was as lonely as you are.” => “As WE are,” says the Nine-Tails. It’s the first time in ages that it’s used that word. It hits you like a thrown stone. You stand there with the chain in your hand. -> pause9 ; tr+4
# inside8w
Behind the bars it’s bigger than you’d thought. From outside you’d only ever seen the front.
There’s a wall back there. It’s covered with lines, in bundles of nine. You hold up your hand, and the red on it gives some light. There are thousands. And then, about level with your eyes, there’s something else among them. It’s scratched very small, as though it had been a bit ashamed of it. It’s a bowl. Beside it there’s a stick figure with a big head. It’s wearing your shoes.
It’s been crossed out.
Next to it the lines go on. They’re all the same depth now.
“That was boredom,” says the voice behind you. “Don’t get any ideas.”
You can hear how it breathes. It’s been able to get at your back for quite a while now.
> Turn round. => It’s closer than you’d thought. There’s a chain lying between you, right across the floor, and neither of you is holding it. -> won9w / lost9w ; fight:@beast
> Touch the crossed-out picture. => “DON’T,” it says. It isn’t a threat. It’s got a crack in it, right through the middle. -> pause9 ; tr+5 ; keep:picture
# pause9
You could go home. You could say that it was only a stupid night, and that there’s still time.
You could also remember that there are people out there who want the fox, and that they won’t ask politely, and that all you’ll have then is what you’ve taken tonight.
> Do it. Quickly. => “Yes,” says the fox. “I thought so.” It gets to its feet. The chains fall off it by themselves. It’s got no wish to be helped. -> won9w / lost9w ; fight:@beast
> Take a chain off. Only one. The one across its muzzle. => It doesn’t thank you. It works its jaw. It’s got a sore there that’s as long as you are. You never looked. “That changes nothing,” it says. But then it stands up, of its own accord, and lets you have the legs. “Because I’m stiff,” it says. “Not because of you.” -> end9w ; tr+16 ; heal+3 ; keep:muzzle
# won9w
You’ve got it on the ground, with its throat under your knee. You’ve got its own chakra round your fists. It burns you down to the bone, and you don’t let go.
Its chest goes up and down. One eye’s swollen shut.
“There,” it says. “Now you’ve got all of it. Is it nice?”
> Don’t answer. Get up. => You turn round and go. You leave red footprints. It takes you a while to see that they’re your own. -> end9w ; ch+4 ; tr-8 ; trauma+5
# lost9w
It throws you against the bars from the wrong side. You hear something crack. It’s standing over you, and you think, so this is how it ends, in a quarry.
Then the chains snap tight, all by themselves. You made them so well that they don’t need you any more. They drag it backwards across the floor, by the neck. It digs in its claws, all of them, and it doesn’t help.
“Look at that,” it pants. “They’d even do it without you. What do you still need YOU for?”
> Get up. Take what you came for. => You take it. It’s like taking something from somebody who’s lying down. -> end9w ; ch+4 ; tr-8 ; trauma+8 ; hp-10
# end9w
A fox as big as a hill is standing in the quarry. It moves its paws the way you want. It moves them a tiny bit late. As though it were reading each command first, with distaste.
Every step hurts. The chains run through your own arms now.
In the morning Old Kaji, who keeps bees above the quarry, sells his house. He doesn’t want to say why. “It looked at me,” he says at last. “It looked at me as if it wanted to ask me something.”
> [muzzle:Go down there again in the evening. Without wanting anything.|Tell the council that you’re ready.] => [muzzle:You sit there for an hour. It doesn’t say anything, and you don’t, either. There’s one chain less. It’s a very small difference, and you can hear it.|There’s applause. Somebody shakes your hand, and lets go of it quickly. It’s hot.] -> end ; stat:ninjutsu+5 ; log:You went over the bars and fetched the whole fox. It’s yours now. It let you feel what that means.
`});

B.add(K,'ch','c9',{t:'The hill with the rice',i:'🍚',a:[16,95],pw:6,p:'A hill, four days on foot from anywhere',d:'[war:The council wants to see what a Tailed Beast Bomb can do. They’ve picked out an empty hill.|“I know a hill,” says the fox out of nowhere. “It’s nothing special. It isn’t far. We needn’t go.”]',b:`
# start
?!war| It takes four days. “It isn’t far,” it says on every one of them.
?!war| You’ve given up asking. You’ve learned that it starts talking when you’re looking for something in your bag, or tying a shoe.
?!war| “There used to be people there,” it says while you’re tying your shoe. “Before I was a disaster. I slept up there. They thought I was the hill. A child climbed about on me and picked berries out of my fur.” You tie the shoe again. “When they noticed, they didn’t scream. They put out rice. A bowl, every evening. For the hill, they said. So that it would go on lying nicely still.”
?war| It’s a green hill with a crooked tree on top. The council’s set up folding chairs, half a day’s walk away, and somebody’s handing round tea.
?war| “There’s nobody there,” says the one in the middle. “We’ve checked. We’d just like to see it. Once. So that others hear about it.”
?war| You go in to fetch it. It’s on its feet. It’s looking out through your eyes, without being asked, and it’s shaking.
?war| “Not that one,” says the Nine-Tails.
> [war:“Why not that one?”|“And then?” you ask your shoe.] -> [war:whyhill|hill]
# hill
“Then a man with a wheel in his eyes came along,” says Kurama. “He got me out of bed. I trod on them. All of them. It was the first thing he made me do. To see if it worked.”
The last hour you walk without talking.
The hill’s still there. There’s grass on it, and a crooked tree. At the foot of it stands a house, only one, with smoke coming out of it, and before the house there’s a very old woman with a bowl.
She climbs up to the tree. She puts the bowl down. She pats the hill, twice, like a cow. Then she sees you.
“Evening,” she says. “Don’t mind me. It’s for the hill.”
> “Why do you do that?” => “No idea,” she says cheerfully. “My mother did it. And her mother. There’s got to have been somebody who got away and went on with it. One puts out rice, and it lies nicely still.” She holds her back. “It’s lain nicely still for as long as I’ve lived. So it works.” -> house9 ; keep:askedrice
> Say nothing. You can’t, because somebody’s using your throat. => “Is it...” says your mouth, much too low. Then it clears itself. “Is it always rice?” “Millet, in bad years,” says the old woman. She isn’t at all surprised by the voice. “It never complained.” -> house9 ; tr+4 ; keep:spokerice
# house9
She asks you in. It’s going to be a cold night, she says, and the goat likes company.
It’s one room. There’s a stove, a bed, a goat. On a shelf there are bowls standing in a row, all of them chipped, and each one a bit older than the one next to it. The last one’s nearly black.
“That was my great-great-something’s,” says the old woman. “She was the one who got away. She was six. She’d been up there picking berries when it woke up.” She stirs the pot. “It set her down first. That’s what she always said. It got up, and it was howling dreadfully, and all of it was on fire, but it picked her off its back with its teeth and put her down on the other side of the brook. Nobody believed her. But she did put out rice for the rest of her life.”
You daren’t move. There’s nothing moving in you, either.
“I’d forgotten that,” whispers Kurama. It’s so quiet that you hardly hear it. “I’d forgotten the berry child. I thought that I’d got all of them.”
> “I believe her,” you tell the old woman. => “Do you?” She looks at you, and at the odd red shimmer round your eyes. She’s old. She isn’t stupid. “Well,” she says, and gives you the full bowl. “Then YOU take it up there tonight. My knees would thank you.” -> rice ; tr+8 ; heal+4 ; keep:berrychild
> Say nothing. Go outside, so that it can be alone with that. => You stand outside by the brook. It’s narrow. A child could jump it. You stay until somebody inside you has stopped shaking. Then the old woman comes out with a bowl and puts it in your hands. “Up you go,” she says. -> rice ; tr+10 ; keep:berrychild
# rice
She leaves. She’s got a goat to milk.
You sit down under the tree beside the bowl. It’s an ordinary bowl. It’s chipped. The rice steams.
It doesn’t say anything for so long that the first stars come out.
“They went on putting it out,” says Kurama. “I trod on them. And they went on putting it out.”
You feel it take a breath, from the very bottom, and it’s got a wobble in it.
“Eat it,” it says. “Go on. I can’t get at it. Slowly. And don’t think about anything else while you do.”
> Eat it. Slowly. All of it. => It’s a bit burned at the bottom. It’s the best rice that anybody’s eaten for a thousand years. When the bowl’s empty, you wash it in the grass and put it back upside down, as you do when you’d like some more. -> listen9 ; tr+9 ; heal+6 ; keep:aterice
> Eat half. Leave the other half. For the ones it trod on. => You didn’t ask it first. You’re afraid that was a mistake. Then something warm rubs against you, along your whole side, only once, as cats do. It’s got no body to do that with. It did it anyway. -> listen9 ; tr+12 ; keep:halfrice
# listen9
It’s completely dark by now. You’re lying on your back.
“Be quiet a minute,” says Kurama, though you haven’t said anything. “Properly quiet. Inside.”
You try. And then you hear it too. It’s very faint. Like somebody moving a chair, two houses down. Like somebody arguing with the sand. A crackle. A gurgle, and right after it something that might be “sorry”.
“The others,” you whisper.
“Six,” says Kurama. “Seven. I can’t find... there. Eight.” It’s counting them the way you count children after a day by the water. “They’re all still there. The old goat was right. If you’re listening.”
Then it says, a bit too casually, “I’d like to say good evening to them. It’d be loud. You’d have to hold on tight.”
> “How loud?” => “They’ll hear it in the desert,” says Kurama, and it’s eight years old and tripping over its own tails. -> bomb9
> “The old woman. And the goat.” => “They’ll be fine. I’m aiming UP.” It’s offended. “I’ve never trodden on a hill twice.” -> bomb9 ; tr+3
# bomb9
You stand on the hilltop. There’s black and there’s red, eight parts to two, and it goes round in front of you and gets bigger and bigger and heavier and heavier. The grass lies flat. The tree holds on to its leaves with all its might.
“Are you sure?” asks Kurama. It’ll ask you that every time from now on. It’s never been asked it.
“Yes,” you say.
You throw it at the sky.
For a moment there’s a second moon up there. Then it bursts. There’s no thunder, first of all there’s only light, white and red, right out to every edge of the world. The clouds have got a hole in them that’s perfectly round.
And then, very far away, in the west, a tiny flash of yellow. In the north a blue one.
“They’ve answered,” says Kurama. It sits down on its behind. “They’ve ANSWERED, the idiots!”
> Cry. You both do. => It’s quite impossible to say whose tears they are. You share them. Down below a door opens. “Is it lying still?” shouts the old woman. “YES!” shout the two of you. -> end ; tr+6 ; happy+15 ; stat:ninjutsu+4 ; keep:answered ; log:There’s a hill where they still put out rice for it. From up there you said good evening to the other eight.
> Count along. => Yellow. Blue. Something greenish over the sea. You get to five. “The others are asleep,” says Kurama. “Or they can’t.” It looks at the dark places for a very long time. “We’ll go and see,” it says. “Some day. You and me.” -> end ; tr+7 ; happy+9 ; stat:ninjutsu+4 ; keep:answered ; log:There’s a hill where they still put out rice for it. From up there you said good evening to the other eight.
# whyhill
“Why not that one?”
“Because.” You’ve never seen it look for a word. “There used to be people there. They put out rice for me. Before. I slept up there, and they thought that I was the hill.” It’s talking fast, and it isn’t looking at you, and all of its tails are moving. “Then the one with the wheel came along. I trod on them. That was the first thing he had me do. To see if it worked.”
Outside somebody coughs politely. The tea’s getting cold.
“Any other hill,” says the Nine-Tails. “I’ll do it WITHOUT the chains. I’ll do it nicely. Any other one.”
And after a while, very low: “Please.”
> “They’re all sitting there. They’re waiting.” => “Let them wait,” it says. “They’ve got tea.” -> chairs9
> “Do you give me your word? About the people?” => “In the game,” says the Nine-Tails. “Outside it. Wherever you like.” -> chairs9 ; tr+3
# chairs9
You turn round once more. Over there are the folding chairs. Somebody’s got out a telescope. Somebody’s got out a sandwich.
You know their arguments. You could say them in your sleep. If they see it, then they’ll be afraid of it. If they’re afraid of it, nobody will come. If nobody comes, nobody dies. It’s a good calculation. There’s only one thing that isn’t in it, and it’s standing behind your eyes and has just said please.
“How long have you known about this hill?” you ask it.
“Always.”
“And you’re only telling me now.”
“You haven’t asked me anything for years,” says the Nine-Tails. It isn’t a reproach. It’s just an answer.
You feel for the chains. They’re there. They’re always there. You’d only have to close your hand.
A bit of smoke’s rising at the foot of the hill, quite thin. Mist, probably. They did say that they’d checked.
> Close your hand. => It doesn’t say please again. It’s only got the one. -> shot9 ; tr-20 ; ch+4
> Open your hand. Go to the folding chairs. => “Not today,” you tell them. “Not this one. Not ever, just to look at.” They’re speechless. The one on the left has his sandwich halfway to his mouth. -> peace9 ; keep:sparedhill ; rep-2
# shot9
It’s eight parts black and two parts red, and it goes round in front of you. It doesn’t ask you if you’re sure.
There’s light. Then there’s wind. Then for a very long time there’s thunder.
When the dust has settled, there isn’t a hill there any longer. There’s a hole, and it’s already filling up with water. There’s applause behind you.
At the edge of the hole there’s something lying in the grass. You go and look. It’s half of a bowl.
It’s an old one. There was still rice in it. Somebody must have come up here only this morning.
> Pick it up. => It’s an ordinary bowl. It’s chipped. You put it in your pocket, and it’s in there for the rest of your life, whichever coat you’re wearing. In there nobody says anything. Nobody ever will again, you think. -> end ; trauma+15 ; stat:ninjutsu+5 ; keep:halfbowl ; rep+4 ; item:Half a bowl=From a hill that isn’t there any more. ; log:They wanted to see a Tailed Beast Bomb. It asked you for a different hill. It said please.
> Leave it there. Bow to the folding chairs. => You bow. They’ll be telling people about it for years, and nobody will dare to attack {v} so soon. That’s true as well. You tell yourself so, every night at about four. -> end ; trauma+10 ; ch+2 ; stat:ninjutsu+5 ; rep+8 ; keep:bowed9 ; log:They wanted to see a Tailed Beast Bomb. It asked you for a different hill. It said please.
# peace9
When you come back in, it’s still standing there. It hasn’t moved.
“You said no to them,” it says. “For a HILL.”
“You said please.”
It looks at you. It looks at the chains, which run from its neck to your wrists. You look at them, too. You can’t remember any more what it’s like when nothing pulls.
[brush:You’ve got Renge’s brush with you. You couldn’t say why you packed it.|You haven’t got any tools. You’ve only got your hands.]
> Take them off. All of them. => It takes the whole night. Some of them have grown in. It hisses, and it doesn’t bite. At the last one it says, “You know that I could kill you now.” “Yes.” “Good. I only wanted you to know that I know it.” Then it lies down next to you, not close, and goes to sleep. It snores. You’d forgotten that. -> free9 ; do:peace ; heal+10
> Leave them on. But no more bombs on hills. => “That’s something,” says the Nine-Tails. It sounds tired. It isn’t nothing. It’s only a good deal less than it was hoping for. You saw that it was hoping. -> free9 ; tr+6
# free9
At the foot of the hill stands a house with smoke coming out of it. Nobody had put that in the report. A very old woman’s coming up the path with a bowl.
“Evening,” she says. “Don’t mind me. It’s for the hill. So that it lies nicely still.”
“And does it?” asks your mouth. It isn’t your voice.
“It’s as good as gold,” says the old woman.
At night, when the chairs are gone, the two of you fire one into the sky, straight up, a small one. It’s hardly bigger than a house. Far away in the west something flashes back.
> Sit there until morning. => Neither of you says anything. But it isn’t the old silence. It’s one that’s got two people in it. -> end ; tr+5 ; happy+6 ; stat:ninjutsu+4 ; keep:answered ; log:They wanted to see a bomb hit a hill. It said please. You sent the folding chairs home.
`});

B.add(K,'ch','c10',{t:'Three things, and the door',i:'🚪',a:[17,99],p:'The end of the corridor',d:'It’s been scratching something into the wall for weeks, and it won’t let you see it. Today it says, “Come here.”',b:`
# start
You know the way in your sleep. You’ve always walked it in your sleep.
Water, corridor, bars. The scrap of paper’s still there. It’s turned yellow. In one corner it’s been licked at by fire, and in another there are tooth marks. You’d rather not know when that was.
?how_heir| {^from} walked along here before you. There are still footprints in the mud. They fit you now.
?!war| It’s sitting right behind the bars. It’s got its tails round its feet. It’s nervous. You’ve known it far too long for it to hide that from you.
?war| It’s lying in the middle of the chains. But it’s got its face turned towards you. For the first time in years.
You’ve brought nothing along this time. No plan, no request, no wound. You’ve got older, both of you, although only one of you shows it. You can remember when those bars went up into the dark and you couldn’t see the top of them. You can see it now. It isn’t all that high.
“You’re late,” it says.
“We hadn’t fixed a time.”
“You’re always late. I allow for it.” It’s an old line. It’s said it a hundred times. Today it says it as if it were checking that the line still holds its weight.
On the wall behind it are the lines. Thousands of them, in bundles of nine. Under the last bundle something’s been smoothed out with a claw, quite cleanly, and nothing’s been scratched there since.
“I’ve stopped,” it says. “I got bored with counting. Don’t read anything into it.”
> Sit down in front of the bars. As always. => You sit down. There’s a dent in the floor by now. It’s exactly your size. -> wall10
# wall10
You look at the wall while it’s clearing its throat. You’ve never had so much time to read it.
It isn’t only lines. If you’ve got good eyes, there are little things scratched in between. It must have done them when you weren’t there.
[goheihand:There’s a cart, and under it a man with a block of tofu.|goheisaucer:There’s a saucer with something written underneath it.|There’s a radish with a crown on. You don’t ask.] [stay:Next to it there’s a snail. It’s labelled GERALD, with an arrow.|Next to it there’s a very small figure on a roof, looking at a very big sun.]
[burned:Further along there’s an arm. Only an arm. It’s gone over that one again and again, until the stone was nearly through.|sawlie:Further along there’s a thermometer with a rude face.|Further along somebody’s tried to draw a turnip, and stabbed it.]
[sit5:Then there’s a gap. For as long as your arm there isn’t anything at all.|berrychild:Then there’s a brook, and a child on the far side of it.|Then there’s a row of bowls. You count them. There are nine. And then, a little to one side, a tenth.]
“That’s private,” says the Nine-Tails.
“It’s in my head.”
“It’s on MY wall.”
You look at it. It looks at you. You’ve been having this argument for years, and neither of you wants to win it any more.
> “You’ve got a good eye for people.” => “I’ve had nothing else to do,” it says. But it shifts a bit, so that you can see the snail better. -> three10 ; tr+3
> Look for yourself on it. => You’re down at the bottom, where it’s got to lie down to reach. You’re quite small, and your mouth’s open. You’re sitting in water. Under it there’s only one word: SITTING. -> three10 ; tr+3 ; heal+3
# three10
“We’re going to play,” says the Nine-Tails. “One last time. But different.”
It holds up a claw.
[war:“One. I hated you from the very first day.”|“One. I was afraid of you on the very first day.”]
A second.
[war:“Two. There was one evening when I nearly didn’t.”|“Two. I could have gone. That time with the gate. I had your legs, I had your hands, it was dark. I got as far as the wood. And then I came back.”]
A third. It takes a long time over that one.
[war:“Three. I’d have stayed.”|“Three,” it says to the floor. “I don’t want to be alone in here any more when you’re dead.”]
You go through them as you’ve always done. The ears. The tails. The one that came out too fast. The one it can’t look at you with.
You start again at the beginning.
You look up.
> “There isn’t a lie in it.” => “No,” says the Nine-Tails. “You’re playing it wrong, too.” [ingame:Once you said something like that to each other the other way round.|It tries to grin. It doesn’t quite work.] -> [war:last10w|door10] ; tr+4 ; stat:intelligence+1
> “The second one,” you say. You know better. You only want to see its face. => “WRONG!” it crows. For a second it’s simply pleased. Then it remembers that this means that they’re all true, and that you know it now. “...You did that on purpose,” it says. -> [war:last10w|door10] ; tr+3
# door10
It’s a while before either of you says anything. The water’s dripping, but it’s dripping more slowly than it used to. As if somebody up there were gradually turning off a tap.
“And now?” you ask.
“Now there’s the door,” says Kurama.
[brush:You’ve brought Renge’s brush. You’ve had it with you for years. ‘Until the two of them agree.’|The paper says only one word. But an old master of seals once wrote down for you what’s hidden in it: it’s a sentence, and the end of it is still open.] It puts a claw through the bars, only one. You lay your hand on it. You could write now, both of you, with one stroke. The only question is what.
“I could stay,” says Kurama. “With the door open. That would be... I could do that.” It’s looking somewhere else. “Or I could go. There’s a sky up there. I’ve seen it through you. It’s a bit small, through you.”
“And what happens to me if you go?”
“They die. The ones before. When you’re pulled out, you take everything with you. But if I went slowly. Backwards. If I left something behind.” It scratches its ear. “I’ve been thinking about it. For quite a while. For a friend, I mean. If somebody had one.”
> ?b60| “Stay. But without a door.” => You write it together. It’s got dreadful handwriting. -> partner10
> ?b45| “Go. Go and look at your sky.” => It stares at you as though you’d hit it. “You’re throwing me out,” it says. “No,” you say. “I’m letting you go. That’s the opposite.” -> free10
> ?!b60| “Stay. But without a door.” => It lays its claw on the paper beside your hand. You both wait. The ink stays wet. It won’t take. “The paper doesn’t believe you,” says Kurama quietly. “Or it doesn’t believe me.” -> notyet10
> “I can’t open it. I’m afraid of you. I still am.” => It’s very quiet. “In the game?” it asks. “No,” you say. “Outside.” It nods, very slowly. It takes its claw back. -> fear10 ; tr-6
# notyet10
“What’s missing?” you ask.
It thinks about it for a long time. It doesn’t make fun of you. That’s how you know that it’s serious.
[shuteyes:“You shut your eyes once,” it says. “When I was looking at the evening. You’d promised me it until you fell asleep. I’ve never told you how much I...” It breaks off.|burned:“There’s an arm,” it says. “In a cold cloth. I’ve never said anything about it. It’s in the way, I think.”|sit5:“You once said ‘sit’,” it says. “With his voice. I still hear that in the evenings.”|“We haven’t quarrelled enough,” it says. “I mean it. You’re always so careful. I’m not a hot stove. Well, I AM one. But all the same.”]
> “Then we’ll do that first. The door can wait a year.” => “A YEAR,” it groans. It lies down. It’s smiling with a great many teeth. “Then come tomorrow. And bring something to eat. Not turnip.” -> end ; do:again ; tr+16 ; keep:again10 ; log:You both signed. The ink didn’t take. Something still has to be said first.
> ?b45| “Then go. You oughtn’t to have to wait for that.” => It lifts its head. “You’d do that,” it says. “Without getting anything for it.” “I’m getting something,” you say. “I’ll know that you’re out there.” -> free10
# fear10
“Then leave it shut,” says Kurama. “Better an honest door than a lying hole.”
You sit there, one in front and one behind, as you did on the first evening. It’s got very cold.
“You could make it tighter,” it says at some point, to nobody. “If you’re afraid. They always do, in the end. I won’t hold it against you. Yes, I will.”
> “No. Give me time. Another year.” => It snorts. “I’ve got time,” it says. “You’re the one who’s always dying.” But it scratches a line in the wall, the first one for a long while. It’s counting to you. -> end ; do:again ; tr+8 ; log:The door was open for one evening. You didn’t dare. It said it would wait.
> Take the chains. So that there’s an end to being afraid. => It watches you pick them up. “I’d have told you something else tonight,” it says. “It doesn’t matter now.” It doesn’t even fight. That’s the worst part. -> end ; keep:war ; end:war ; ch+6 ; tr-60 ; trauma+15 ; log:Three things, and none of them was a lie. You put it in chains all the same.
# partner10
Until the two of them agree. And then your two names. That’s all.
The paper turns to ash. The bars creak, for the first time in all those years, and then the whole gate tips over, quite slowly, and falls into the water. The wave’s up to your chin.
And there it is. There’s nothing left between you. It’s HUGE. You’d got used to it in stripes.
It puts out a paw. It puts it down on your side. It waits. Nothing happens. It puts down the second one.
“The floor’s just the same over here,” says Kurama, bitterly disappointed.
> Lay your forehead against its muzzle. => It holds its breath. It holds very still, as if a bird had landed on it. “If you tell anybody,” it murmurs into your hair. It doesn’t finish the threat. It never will again. -> out10p ; heal+15
> “Race you to the end of the corridor.” => It’s past you before you’ve said “corridor”. You hear it cheat all the way. It’s the loudest noise that this place has ever heard, and most of it is laughing. -> out10p ; happy+15
# out10p
You wake up. It’s an ordinary morning. Somebody’s beating a carpet. The light’s falling through the window on to your hands, and round your fingers there’s a glow. It isn’t red. It’s gold, like the edge of a cloud, and it’s quite warm.
[stay:Suzu’s at the window. She looks at the glow. She puts one finger on it, waits, and looks at the finger. Then she does the other hand. “Nothing,” she says, very satisfied.|You hold them up against the light. Ten fingers. There’s nothing wrong with your hands. There never was.]
“Three things,” says a voice, and it isn’t behind you, or below you. It’s exactly where you are. “It’s breakfast. It’s turnip. I’m staying.”
> “It’s bean soup,” you say. => “THERE you are,” says Kurama. “I’m glad that’s settled.” -> end ; end:partner ; tr+20 ; happy+12 ; log:Until the two of them agree. The door’s lying in the water. Kurama uses it as a pillow.
# free10
You go up the hill behind {v} at night. You don’t tell anybody. [stay:Only Suzu. She’s brought a blanket and her very serious face.|You’ve put on a warm coat. You don’t know what it’ll be like without.]
It does it slowly. It does it backwards. It lets go of you one thread at a time, and at every one it asks, “Does that hurt?” It does. You say no. It smells the lie, and it goes on more slowly still.
It leaves something behind. In your bones, in your heart, like the warmth in a bed when somebody’s just got up. “That’ll last you a lifetime,” it says. “A small one. A human one. Don’t waste it on turnips.”
Then it’s standing there. In front of you. With wind in its fur. Real wind.
It turns up its nose and smells the snow, and it doesn’t say a word.
> “Well? What does it smell of?” => It thinks about it, for a long time and with its eyes shut. “Of more,” says Kurama. -> out10f ; heal+8
> Say nothing. If you say anything now, you’ll ask it to stay. => It knows. It always knows. It bends down until its breath fogs up your whole face. “I’ll come by,” it says gruffly. “Somebody’s got to check that you’re standing up straight.” -> out10f ; happy-4 ; heal+10
# out10f
It goes. It doesn’t look round. After three leaps it does look round after all, falls over its own tails, and acts as if it had meant to.
You lie awake the whole night. It’s so quiet in there. You can hear your own heart, only the one. You’d never noticed how loudly it had been breathing.
[oldkushina:In the morning {old} is standing at your garden gate. She’s got two bowls with her. “I know,” she says. “The first day’s the worst. I’ve brought soup, ya know.”|oldnaruto:In the morning {old} is at your door. He’s got two bowls of noodles with him, and he doesn’t know why, he says. He just thought so.|In the morning you lay the table. You’ve put out one bowl too many. You leave it there.]
> Put it out on the step in the evening. With rice. => In the morning it’s empty, and washed, and it’s lying upside down. -> end ; end:free ; happy+10 ; keep:ricestep ; log:You wrote the last word together. You opened the door, and Kurama went, slowly and backwards, so that you would live.
# last10w
You’ve been hit by all sorts of things in your life. You’d always thought that you’d hear it coming.
You think of the gate. You think of how sure you were. You’d been so afraid that it was lying to you, and it had been telling you the truth, the whole time, as badly as it could.
“‘I’d have stayed,’” you repeat.
“Yes. Funny, isn’t it?” The chains hum. “I’m not telling you so that you’ll be sorry. I’m telling you so that you’ll KNOW it. I want you to have it with you when you’re old. That’s all I’ve got left to hit you with.”
[halfbowl:You feel in your pocket for half a bowl.|You look for something to say. It’s like looking for a light in a house you’ve sold.]
> ?b25| “It’s late. But I’d like to take them off.” => It doesn’t move. It’s waiting for the joke. There isn’t one. You start with the neck. Your hands know every link. It’s nearly morning when the last one falls in the water, and neither of you knows what comes next. “A year,” it says hoarsely. “Give me a year. I’ve got to find out first if I still want to bite you.” -> end ; do:peace ; do:again ; heal+8 ; log:You took off the chains, very late. It’s thinking about whether it still wants to bite you.
> “I can’t take them off any more. You’d kill me.” => “Yes,” says the Nine-Tails. “Probably. And then I’d howl for a hundred years.” It turns its face to the wall. That was the last conversation. You both know it. -> end ; end:war ; ch+4 ; trauma+15 ; log:Three things, and none of them was a lie. It would have stayed. The chains hold.
> “You’re a weapon. Weapons don’t talk.” Pull them tight. => “There it is,” it says. “There’s the voice. Now you’ve got it perfectly.” It’s the strongest you’ve ever been. They’ll sing songs about you. You’ll be alone in every single one. -> end ; end:war ; ch+6 ; tr-10 ; stat:ninjutsu+5 ; rep+5 ; log:Three things, and none of them was a lie. It would have stayed. The chains hold.
`});

/* ================= passed on ================= */
B.add(K,'pass','pass',{t:'Who comes after you?',i:'🫂',a:[30,99],need:'canheir',p:'Under the crooked tree',d:'You’re not getting any younger. It is the first to mention it. It mentions it daily.',b:`
# start
“Your knee cracks,” says {B}. “The left one. It never used to crack.”
“I’m old,” you say.
“Yes,” it says. “I’ve noticed. I don’t like it.”
When a host dies, it dies as well, for a while. It’s explained that to you. It’s like being blown out. Then years of nothing, and then waking up somewhere, alone, not knowing which way is up. It’s done it before. It told you so with its back to you.
There’s another way. It’s got to be somebody who’ll say yes. Not a baby with a drawing on its stomach. Somebody you can ASK.
You both think of the same person at the same time. That’s one of the disadvantages.
> Go to {HEIR}. => {^HEIR}’s mending a fence. Or is sitting on it, with the hammer. “You’ve got the face,” says {HEIR}. “The one where it’s talking to you.” -> ask11
# ask11
You tell {HEIR.him} everything. You begin with the saucer. You don’t leave out the bad parts. You tell {HEIR.him} about the tofu, and about the fever, and about what they shout. You say that you could go on for hours.
“You ARE going on for hours,” says {B}.
{HEIR.He} listens. {HEIR.He} doesn’t say anything for a long time. {HEIR.He} knows that it’s not a present. [HEIR.kid:{HEIR.He}’s still small. You’d feared it would look at that and lick its lips. It’s gone terribly polite instead.|{HEIR.He}’s old enough to know what a no would cost you, and that you’d take it.]
“Will it be nice to me?” asks {HEIR}.
> “No. But it’ll be there.” => {^HEIR} thinks that over. “That’s more than most people,” {HEIR.he} says. -> meet11 ; keep:honest11
> “It’s going to lie to you. All the time. You have to learn how to listen.” => “Like Grandpa’s goat,” says {HEIR}, which nobody understands. But {HEIR.he} is nodding. -> meet11 ; keep:honest11
> “You don’t have to. I mean that. If you say no, I’ll go home and we’ll have supper.” => {^HEIR} looks at you to see if it’s true. It’s true. “Can I see it first?” asks {HEIR}. -> meet11 ; heal+3 ; keep:choice11
# meet11
You take {HEIR.him} by the hand and shut your eyes.
?war| It’s lying among the chains. When it hears a second pair of feet in the water, it lifts its head. You haven’t seen that in years. “Who’s THAT?” it says hoarsely.
?!war| It’s brushed itself. It’s sitting bolt upright, and it’s trying to look smaller. It isn’t succeeding.
“You’ve got a big nose,” says {HEIR}.
There’s an awful silence.
“I like this one,” says {B}.
Then it lays its chin on the ground and holds up a claw in front of {HEIR}. “I’ll tell you three things,” it says. “One of them’s a lie.”
> Let go of the hand. Take one step back. => It’s the hardest step of your life. You hear them whispering. You hear {HEIR} laugh. You don’t belong to this conversation any more, and that’s just as it should be. -> give11 ; heal+4
> [war:Take the chains off first. It oughtn’t to inherit those.|Listen to which three things it picks.] => [war:They come off much more easily than you’d thought. You could have done that at any time. You’ll be thinking about that for a long while. It rubs its neck. It says nothing to you. But it doesn’t look at the wall.|“One. I ate a mountain once.” You have to turn away.] -> give11 ; do:unchain
# give11
[HEIR.kid:“And you can still say no,” you tell {HEIR}. “Even now.” “I KNOW,” says {HEIR}. “I’m saying yes. Loudly.”|“Last chance,” you tell {HEIR}. “I’ve already moved the furniture,” says {HEIR}. “Inside. To make room.”]
“And you?” you ask {B}. “Do you want to?”
It looks at you for quite some time. “In all those years,” it says, “that’s the second time that somebody’s asked me that. The first time, it was you as well.”
> “Then take good care of each other.” => It goes slowly, it goes backwards, it leaves you warmth for the rest of the way. At the very end there’s a last thread, and neither of you lets go of it first. In the end you count to three. You both cheat. -> end ; end:heir ; heal+8 ; happy+6 ; log:You asked, and somebody said yes. {^B} has moved. It’s left you some warmth.
> “Not today, after all. A bit longer.” => “COWARD,” says {B}, tremendously relieved. The three of you go and have supper. There’s bean soup. {^HEIR} asks if it’d like some, too. -> end ; do:notpassed ; tr+3 ; happy+6 ; log:You nearly passed it on today. Then you all had supper instead.
`});

B.add(K,'ch','h1',{t:'The second one who said yes',i:'🧒',a:[7,95],pw:3,p:'A corridor that somebody lived in before you',d:'It’s been inside {from}. Now it’s inside you. It doesn’t call you by the right name yet.',b:`
# start
?fromwar| You know the stories. {^from} never told them. Other people did: about the chains, and the quiet, and the hill that isn’t there any more. Now it’s inside you.
?!fromwar| You know all the stories. {^from} told them so often that you can join in. The tofu man. The turnips. The eleven minutes. Only, now they’re breathing.
You go down there in the first night. You’re wearing your good shoes, out of respect. The water runs straight in.
There’s a dent in the floor in front of the bars. Somebody’s sat there for years. You try it. It’s too big for you.
“That isn’t yours,” says the dark.
> Get up at once and sit down next to it. => “Hm,” says the dark. It’s got red eyes, and they aren’t looking at you. They’re looking at the dent. -> room12 ; tr+5
> “It isn’t anybody’s now. Move up.” => The bars shake. Then it’s quiet. “...Same nose,” it growls. “Same cheek. Doubtful whether there’s anything behind it.” -> room12 ; tr+3 ; stat:willpower+1
# room12
You look round. It’s your head, but somebody’s lived here before. Not in this one. In one just like it. It’s brought things along.
There’s a lamp that doesn’t go out. There’s half a song hanging in the air. In the corner there’s a heap of odd socks that you don’t remember ever having thought of.
“Those stay there,” says the dark. “I’ve got used to them.”
On the wall it’s already started again. There are three lines, quite fresh. It’s been counting since you said yes.
You think about how {from} looked, on the evenings when the two of them were quarrelling about something. You used to lie in bed and hear only the one half of it. “No, I did NOT.” Silence. “Because it was RAINING!” Silence. Laughter. As a small child you’d believed that all grown-ups did that.
“You were the one who listened behind the door,” it says suddenly. “I always knew. You breathe through your mouth.”
> “I always wanted to know what you’d answered.” => “Something clever,” says {B}. “Always.” It scratches its ear. “You could have knocked.” -> talk12 ; tr+4
> “I was afraid of you.” => “And now?” “Now, too.” It nods, as if you’d passed something. “{^from} said that as well. In the first week.” -> talk12 ; tr+4 ; stat:willpower+1
# talk12
“Let’s get this straight,” says {B}. “You aren’t {from}. You’ll never be {from}. If you tell me what {from} would have done, I’ll boil you.”
“All right,” you say.
“{^from} would have argued.”
You wait for it to notice. It takes a moment. Then it lays its paw over its eyes.
?fromwar| There are marks on its neck, all the way round. The fur doesn’t grow there any more. It sees you looking. “A family heirloom,” it says. “Do you want to put them on again? You’ve only got to hold out your hands. It runs in the blood.”
?!fromwar| “It’s too quiet,” it says from under the paw. “{^from} hummed. Always the same three lines, and the third one was wrong. I’ve complained about it for forty years. Now nobody’s doing it.”
> ?fromwar| Hold out your hands. Show it that they’re empty. => It looks at them for so long that they start to shake. “They were empty the last time, too,” it says. “At the beginning.” But it comes a step closer to look at them properly. -> three12 ; tr+14 ; heal+3
> ?fromwar| “I’m sorry about what {from} did.” => “You can’t be sorry about that. You can only not do it.” It turns its neck so that you can see it better. “That takes longer,” it says. -> three12 ; tr+9
> ?!fromwar| Hum the three lines. With the third one wrong. => It doesn’t say a word. All nine tails lie quite still. When you’ve finished, it says, “Again.” -> three12 ; tr+14 ; heal+4
> ?!fromwar| “I miss {from}, too. In there, I mean. How it was with the two of you.” => “Nobody asked you,” it says. And then, “Tell me something that I don’t know. From outside. When I wasn’t looking.” You talk till it gets light. -> three12 ; tr+12
# three12
“Do you know the game?” asks {B} at last.
“Everybody in my family knows the game.”
“Then listen. One. I liked the last one better. Two. I’m going to make your life very difficult. Three. I don’t care what becomes of you.”
You think about it. You’ve been preparing for this since you were small.
You remember what you’ve been taught: look at the tails.
> “Three.” => Its eyes go quite narrow. “That was too fast,” it says. “You’ve been COACHED.” But a warmth goes up your arms, and there are tails, one, two, three of them, a bit clumsy, and somebody’s pushing you upright from behind. “Shoulders BACK,” says {B}. “Honestly. It really does run in the family.” -> end ; tr+8 ; happy+6 ; stat:ninjutsu+3 ; log:It lived in {from}, and now it lives in you. You’ve got the same nose. It says you’ll have to do for now.
> “One.” You’d like it to be one. => It’s quiet for a moment. “No,” says {B}, and it isn’t even nasty about it. “That one’s true. Give it some time.” It pushes the dent in the floor a bit smaller with its paw, so that you’ll fit. -> end ; tr+7 ; stat:ninjutsu+3 ; heal+2 ; log:It lived in {from}, and now it lives in you. It liked the last one better. It’s giving you time.
`});

/* ================= the men in the black cloaks ================= */
B.add(K,'hunt','h77',{t:'Two strangers and a bell',i:'🔔',a:[9,99],yr:[77,77],p:'The noodle stand by the west road',d:'Somebody’s been asking for you. Nobody knows who. They were terribly polite.',b:`
# start
“There were two of them,” says the noodle cook. He’s wiping the same spot over and over. “Black cloaks with red clouds on them. Straw hats. There was a little bell on one of the hats.”
“What did they want?”
“Soup.” He swallows. “And to know when you usually come here. I said I didn’t know. They said thank you. One of them left a tip.”
He shows you the coin. It’s been [pair1:squashed as flat as paper, with a clay thumbprint on it|pair2:cut in two, and the edge is quite brown|sliced clean through, by something very wide]. He hasn’t dared to touch it since.
Inside you {B} has stopped in the middle of a sentence. “I’ve heard one of them already,” it says. “Two houses down. And then not any more.” It means the others. It means that somebody’s chair isn’t moving any longer.
> “Who are they?” => “Akatsuki,” says {B}. “They’re collecting us. They pull us out. It takes three days, and the host doesn’t need the fourth one.” It says it quite matter-of-factly. Its fur’s standing on end. -> plan77
# plan77
So now you know. They won’t come today. People like that drink their soup first, and look at the paths.
You’ve got some time, then. Not much. You could use it.
> Tell the people who are close to you. All of it. => You don’t find it easy. You don’t like asking for anything. [MATE:{^MATE} listens to the end, and then says only one thing: “When?” Not “if”.|SEN:{^SEN} listens to the end, and then says only one thing: “When?” Not “if”.|PAR:{^PAR} listens to the end, and then says only one thing: “When?” Not “if”.|The noodle cook listens to the end. “I’ve got a very big pot,” he says. “And a whistle.”] You agree on a signal: a red thread. If it’s hanging at the west road, and you aren’t there, then they should run. -> end ; keep:watch ; heal+3 ; log:Two strangers in black cloaks have asked about you. You’ve told your people. There’s a red thread now.
> Practise with it. Every night. If they pull, it’s got to hold on. => “With what?” asks {B}. “With everything,” you say. You do it like two people learning to hold hands on ice. By the autumn it’s got the hang of it: one claw in every one of your ribs. It hurts. It’s meant to. -> end ; tr+6 ; keep:hold77 ; stat:willpower+2 ; log:Two strangers in black cloaks have asked about you. The two of you practise holding on.
> Tell nobody. You don’t want anybody else to get hurt. => It’s a noble thought. {^B} says so, too. “How noble,” it says. “They’ll put it on the stone.” For weeks you look round at every bell. -> end ; tr-2 ; stat:speed+2 ; keep:alone77 ; log:Two strangers in black cloaks have asked about you. You haven’t told a soul.
`});
B.add(K,'hunt','h78',{t:'The bell again',i:'🌧️',a:[9,99],yr:[78,79],p:'The west road, in the rain',d:'It’s raining, there’s nobody on the road, and somewhere there’s a very small bell.',b:`
# start
Ting.
You stop. There’s only one thing on this road that doesn’t belong here, and it’s the silence behind the rain.
They’re standing under the big cedar as if they were waiting for a coach. Two black cloaks. Two hats. {^h1} and {h2}.
[pair1:“You’re late, yeah,” says {h1}. There’s a mouth in the palm of his hand, and it’s chewing.|pair2:“Do you pray?” asks {h1} in a friendly way. He’s leaning on a scythe with three blades. “You’ve got a moment. I’m generous today.” “We haven’t got a moment,” says {h2}. “Time is money.”|{^h2} grins. He’s got the teeth for it. On his back something huge moves under its bandages. {^h1} doesn’t grin. He looks at you as though you were a sum that he’d already worked out, and that he didn’t like the answer to.]
“You know why we’re here,” says {h1}.
“RUN,” says {B}.
> [watch:Tie the red thread to the fence while you step back.|Run. It’s right for once.] => [watch:Your fingers do it behind your back. It’s only a thread. It’s red, and it’s wet, and it’s the most important thing you’ve ever tied.|You get as far as the bend. There’s one of them in front of you, and the other’s behind you. They’ve done this before. They’ve done it seven times.] -> fight78
> Stay where you are. Ask them what they need nine of us for. => “Us,” repeats {h1}. He seems to turn the word over. “Peace,” he says then. He even believes it. That’s the most frightening thing about them. -> fight78 ; stat:willpower+1
# fight78
You don’t have to beat them. You’ve only got to be too expensive.
> Fight {h1}. => It isn’t a fight like in the stories. There’s nobody watching, and nobody says anything clever. -> away78 / taken78 ; fight:@h1
> Fight {h2}. => He’s the one who’s laughing or the one who’s counting. Either way, he’s in front of you now. -> away78 / taken78 ; fight:@h2
> [hold77:Don’t fight. Hold on to it, and let it hold on to you.|Hide in the river, right at the bottom, with your mouth full of reeds.] => [hold77:You sit down in the mud and shut your eyes. You’ve practised it a hundred times. One claw in every rib.|You hold out for four minutes. It lends you two more. Then a hand comes down through the water. It’s very patient, that hand.] -> taken78
# away78
Mud, rain, one torn-off sleeve with a red cloud on it. Your ears are ringing.
{^h1} holds his arm. He looks over at {h2}, and there’s a whole conversation in it.
“Too loud,” says one of them. “They’ll have heard that all the way to the wall.”
“Another time,” says the other.
Ting. Ting. Then there’s only the rain.
> Sit down in the road. Just for a minute. => “We did it,” you say. “We weren’t caught,” says {B}. “That isn’t the same. But it’s nice.” It’s trembling. You both are. You tremble in time with one another. -> end ; tr+6 ; xp+30 ; rep+6 ; hp-10 ; keep:escaped ; log:The Akatsuki came for you on the west road. You were too expensive.
# taken78
You wake up on stone.
It’s a cave. You can’t feel your hands. Over you there are fingers, enormous ones, made of rock, and on some of them there’s somebody standing. They’re only shadows, like a bad picture. They’re humming.
Then they start pulling.
It’s as if somebody were drawing out a thread that you’re sewn together with. You hear {B} roar. You didn’t know that it could be afraid. It’s got a voice like a cub.
“{S},” it says. “{S}. Where are you? I can’t SEE you.”
> “I’m here! Hold on!” => You shout it. No sound comes out. You shout it again. -> dark78 ; do:rescue ; tr+2
> Think of the way home. Think it as loudly as you can. => The west road. The bend. A fence. [watch:A thread.|Somebody who might be wondering by now why you’re late.] -> dark78 ; do:rescue
# dark78
The first day goes by. You know that because one of the shadows says so. He sounds bored.
You can only see a little now, at the edges. It’s got quite warm. That’s a bad sign.
> Don’t shut your eyes. => You don’t shut them. -> [r_friends:friends78|r_beast:beast78|r_back:back78|end78]
# friends78
There’s a crash. Dust. Light, real light, daylight, coming in where there used to be a wall.
{^RES}’s standing in the hole. {RES.He}’s soaked through, {RES.he}’s got blood in {RES.his} hair, and there’s a red thread round {RES.his} fist. [watch:Yours.|{RES.He} found it on the road. It’s from your sleeve.] Behind {RES.him} there are more people. You’d never have thought that there were so many.
“That one’s ours,” says {RES}. {RES.He} isn’t even shouting.
The shadows go out one after another. They hate being disturbed.
> Take the hand that’s being held out to you. => You weigh nothing at all. {^RES} carries you, and curses all the way home, softly, so as not to wake you. You aren’t asleep. You’re only listening. In there somebody’s listening, too. “We’ll put out rice for that one,” says {B}. -> end ; bond:RES+20 ; hp-35 ; tr+6 ; heal+5 ; keep:rescued ; mem:RES=Came through the wall of the cave for {S} ; log:The Akatsuki had you for a day. Then {RES} came through the wall.
# beast78
And then they stop.
“What’s that?” says one of the shadows. “It’s stuck.”
“Pull harder.”
It IS stuck. It’s got one claw in every one of your ribs. It’s wrapped all of its tails round your heart, one after the other, and it’s got its eyes screwed shut, and it’s swearing in languages that nobody’s spoken for a thousand years.
“This one’s MINE,” roars {B}, and it comes out of your mouth, and the stone fingers crack.
> Roar with it. => Two voices, one throat. The cave comes down. Afterwards you crawl out over the rubble on six legs, two of yours and four of its, and nobody follows you. “I was only holding on to my flat,” it says, a good while later. “Three things,” you whisper. “Oh, shut UP,” says {B}. -> end ; tr+12 ; hp-40 ; keep:heldon ; rep+8 ; log:The Akatsuki pulled for a day. It wouldn’t come out. It was holding on to you.
# back78
It gives. You feel the last thread, and it’s got hold of the one end, and you’ve got hold of the other. “It was never boring,” it says. Then there’s only you.
There’s nothing left to breathe with. That’s how it goes, they said. The host doesn’t need the fourth day.
But somebody’s there. It’s an old woman with ink up to her elbows, or it’s a dream of one. She’s kneeling on the stone, and she’s got her hands on your heart, and she’s saying, “Not this one. I’ve still got something to put right. I’m seventy-one, what are they going to do to me?”
And something goes from her to you. It’s warm. She lies down beside you as if she were tired.
> Breathe in. => It hurts. It’s the loneliest breath in the world. You’ll never find out how she got there. You’ll be putting flowers on that grave for as long as you live. -> end ; end:taken ; trauma+20 ; keep:renge_gone ; log:They took it. You died for a moment. Somebody gave you her life, because she had something to put right.
# end78
It doesn’t give. It holds on. You hold on. It simply isn’t enough. You always thought that there would be a moment when it’s enough.
“{S},” it says. It’s already quite far away. “Three things.”
“Yes,” you say.
“You weren’t boring. You weren’t a cage.” There’s a long pause. “I’m not afraid.”
> “The third one,” you say. “That was the lie.” => “Yes,” says {B}. You hold on until there’s nothing left to hold on with. Then it’s quiet, and it isn’t even dark. -> end ; end:dead ; log:They pulled for three days. You held on to each other for as long as it went.
`});

/* ================= afterwards ================= */
B.add(K,'after','a_visit',{t:'Somebody’s on the roof',i:'🏔️',a:[17,120],need:'end_free',p:'Your roof',d:'The whole house is leaning a little to the left. There’s a very big tail hanging in front of your window.',b:`
# start
“You’ve got fat,” says the roof.
You climb up. It takes up the whole sky. It smells of snow and of somewhere else.
“You’ve got moss on you,” you say.
“That’s how they wear it now.”
You sit there side by side. It tells you about a lake with an island turtle in it that’s STILL in a sulk. It tells you about sand. It tells you that it was with the others, and that they talked all at once for nine days, and that it was dreadful, and that they’re doing it again in spring.
“And at night?” it asks after a while. “Is it quiet?”
> “Yes.” => “Here too,” says Kurama. Neither of you says that it’s nice. -> bowl13 ; heal+4
> “I hum. The third line’s still wrong.” => “I know,” it says. “I can hear that as far as the lake.” -> bowl13 ; happy+6
# bowl13
It’s brought something with it. It’s carried it in its mouth, extremely carefully, for a hundred miles. It’s a bowl. It’s only as big as a bucket.
“That was mine,” it says. “From before. I found it. I thought. Well. You always put yours out for me.”
> Put it next to your own on the shelf. => It takes up the whole shelf. You put the other things on the floor. Every autumn the house leans to the left for a night, and in {v} they’ve stopped reporting it to the watch. -> end ; happy+14 ; heal+8 ; item:A bowl as big as a bucket=It belonged to the youngest of nine. ; log:Kurama came to visit. The roof will have to be done again.
`});
B.add(K,'after','a_quiet',{t:'One bowl too many',i:'🥣',a:[9,120],need:'end_taken/end_heir',p:'Your kitchen',d:'You’ve laid the table wrong again.',b:`
# start
You’ve done it again. There’s one bowl too many on the table.
?end_taken| You look at it for a while. They told you that you’d get used to it. You’ve got used to a lot of things. You haven’t got used to the fact that nobody makes a remark about turnips.
?end_heir| You can hear {q:to} next door, arguing with somebody. There’s only one voice. You know the other one’s lines by heart.
“Three things,” you say into the kitchen. “I’m old. I’m fine. It’s only soup.”
Nobody finds the lie.
> ?end_taken| Fill the bowl anyway. => You put it out on the step. In the morning the soup’s cold and there’s a sparrow in it. But that night you dream of grass, terribly green grass, and very far off somebody small’s shouting, “I’m NOT little!” So it’s still there, somewhere. You go back to bed and sleep till noon. -> end ; heal+10 ; happy+6 ; log:You still lay the table for one too many.
> ?end_heir| Take the soup next door. => “It says you’ve put too much salt in,” says {q:to}, listening. “It says you ALWAYS put too much salt in.” Another pause. “It says to come again tomorrow.” -> end ; heal+8 ; happy+12 ; log:It lives next door now. It still complains about your soup.
> Wash it up and put it away. Tomorrow you’ll lay the table properly. => You don’t, of course. After a year you stop correcting it. It’s simply the way that you lay a table. -> end ; heal+5 ; log:You still lay the table for one too many.
`});

B.hook('peace',function(e){delete e.f[K+'.war'];e.f[K+'.peace']=curYear();e.fw=Math.max(0,e.fw-8);B.bond(30);return '⛓️ The chains are off';});
B.hook('again',function(e){e.again=1;return '';});
B.hook('unchain',function(e){if(e.f[K+'.war']!=null){delete e.f[K+'.war'];B.bond(15);return '⛓️ The chains are off';}return '';});
B.hook('notpassed',function(e){e.hr=null;return '';});
B.hook('rescue',function(e,C,c){
  if(e.f[K+'.hold77']!=null&&S.jin.bond>=35&&!B.atWar()&&R()<0.8){e.f[K+'.r_beast']=curYear();return '';}
  var r=B.rescue(e);e.f[K+'.r_'+(r.how||'none')]=curYear();if(r.how==='friends')c.w=Object.assign({},c.w,{RES:r.p.ref});return '';});
['partner','free','war','taken','heir'].forEach(function(x){B.hook('?end_'+x,function(e){return e.end===x;});});
B.hook('?oldkid',function(e,C){var p=e.old&&CHAR[e.old.cid];return !!p&&charAgeIn(p,curYear())<13;});
})();
