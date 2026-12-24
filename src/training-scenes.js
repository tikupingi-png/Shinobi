/* ---------- Scenes for training (training-scenes.js) ----------
   Kind "training" (training.js, docs/engine.md). stage: trip (a few months away, {when: focus.X}), leave, road and back (a journey with a master, w: {T: 'guide'}), spark (something clicks).
   Every way out of a trip, a road year or a spark needs grow:1 to 3 (half a year's worth, a whole one, one and a half). */
(function(){
function T(id,title,L){ENGINE.define('training',id,{title:title,scenes:L});}

T('tr_away','A few months away',[
{id:'fall',stage:'trip',t:'Under the Waterfall',i:'💦',p:'Three valleys north',when:'focus.body',d:'It’s louder than you’d thought. And colder.',b:`
# fall
The idea was to stand under it. The first day you stand under it for as long as it takes to say “cold”.
By the third week you’ve got a place for your feet and one for your thoughts. The otters have stopped looking up.
> Stay until you can hear something besides the water => On day sixty you hear a bird. It’s been there the whole time. You go home with shoulders that need a new shirt. -> end ; grow:2 ; heal+4
> Climb it => Everybody stands UNDER waterfalls. You go up, hand over hand. -> top / pool ; test:strength|58
# top
There’s a second waterfall up there. Of course there is. You laugh so hard that you nearly lose your grip.
> Come down slowly, and do it again tomorrow => Forty times up. By the end you’re carrying lunch. -> end ; grow:3
# pool
The pool’s deep, luckily. An otter gives you the look you give genin.
> Again => You never get to the top. You get very, very good at nearly. -> end ; grow:2 ; hp-4`},
{id:'rice',stage:'trip',t:'Nine Hundred Steps',i:'🍚',p:'A temple with no road',when:'focus.body',d:'The monks don’t take money. They take rice, upstairs.',b:`
# steps
Nine hundred and four steps, two sacks. The oldest monk goes up beside you with three and tells you about his sister.
“You carry with your arms,” he says at step six hundred. “Why?”
> “What else is there?” => He puts one finger in the small of your back and pushes. Suddenly half of the rice is gone. It isn’t, of course. You’ve just found out where to carry it. -> end ; grow:2 ; stat:willpower+1
> Race him => You lose by two hundred steps. You lose every day for ten weeks, a bit less each time. On the last day he lets you win, and you both know it. -> end ; grow:3 ; hp-5`},
{id:'kiln',stage:'trip',t:'The Potter’s Fire',i:'🏺',p:'A village that smells of smoke',when:'focus.nature',d:'She’s never thrown a kunai. She knows more about this than you do.',b:`
# kiln
“You’re shouting at it,” says the potter. She means your jutsu. You’ve just blown the door off her kiln. “It’s {nature}. It isn’t deaf.”
She makes you sit in front of the kiln for a night. Listening. You feel silly until about three.
> Do it her way, all summer => Quietly, then. By autumn you can hold it as small as a thumbnail, and it stays exactly where you put it. She gives you a cup that’s only a bit crooked. -> end ; grow:3 ; item:A crooked cup=From a potter who told you not to shout.
> Show her how loud it can be => The second door goes further than the first. She hands you a hammer. You learn carpentry, too. -> end ; grow:2 ; happy+3 ; ryo-60`},
{id:'cape',stage:'trip',t:'The Last House Before the Sea',i:'🌊',p:'A cape with one tree',when:'focus.nature',d:'There’s so much weather here that you can take what you need.',b:`
# cape
The lighthouse keeper hasn’t talked to anybody since the spring, and now he can’t stop. In between you train on the rocks: wind from the left, spray from below, and in the evening everything at once.
“My wife could tell the weather by smelling the cat,” he says.
> Smell the cat => It smells of fish. But then you stop thinking, just for a second, and your chakra turns with the wind by itself. You run out on to the rocks without shoes. -> end ; grow:3 ; happy+3
> Train through the storm => For one night you’re the only two things out there. In the morning your jutsu goes twice as far, and the tree’s gone. -> end ; grow:2 ; hp-6`},
{id:'ice',stage:'trip',t:'Thin Ice, on Purpose',i:'🧊',p:'A lake in the far north',when:'focus.chakra',d:'Water is easy. Water that’s making up its mind is something else.',b:`
# lake
Walking on water: every genin can do that. Walking on ice that would hold a duck, but not you, is a question of being exactly as heavy as the duck.
You’ve been in twice already today.
> Close your eyes => You stop looking for the thin places and feel them with your feet. Like a hum. -> far / splash ; test:chakra_control|56
> Follow the duck => The duck knows. For weeks you walk behind a duck, and nobody will ever hear about it from you. -> end ; grow:2 ; happy+4
# far
You open your eyes in the middle of the lake. It’s very quiet. You’re standing on something no thicker than a plate.
> Walk back the same way, slowly => Step by step. That evening you hold a cup of tea on the back of your hand, full to the brim, all through supper. -> end ; grow:3
# splash
Three times today, then.
> Dry your socks. Go again => The stove, the socks, the lake. By spring you know every fish by name, and your chakra does what it’s told. -> end ; grow:2 ; hp-4`},
{id:'noodles',stage:'trip',t:'The Blind Cook',i:'🍜',p:'A noodle bar by the harbour',when:'focus.chakra',d:'He asked if you wanted to wash up. You said yes before you’d seen the kitchen.',b:`
# bar
The cook can’t see. He knows who’s come in, how they’ve slept, and that you’ve just put the wrong bowl on the wrong shelf.
“You send out your chakra like somebody throwing out a bucket,” he says. “Try a teaspoon.”
> Wash up with your eyes shut => You break eleven bowls. Then four. Then you know where the cat is, two rooms away, and what it’s planning. -> end ; grow:3 ; ryo-40 ; stat:perception+1
> Ask who taught him => “A war,” he says, and cuts the spring onions. That evening he shows you how to breathe so that your chakra lasts for a night. He never says which war. -> end ; grow:2 ; heal+3`},
{id:'barn',stage:'trip',t:'A Thousand Times',i:'🌾',p:'An empty barn',when:'focus.jutsu',d:'Nobody here but you and an owl.',b:`
# barn
Always the same jutsu. In the morning, after lunch, in the dark. You keep count with chalk on the beam. At three hundred it gets worse. At five hundred you’ve forgotten how it goes.
The owl’s seen it all and turns its head right round.
> Go on to the thousandth => At eight hundred and twelve your hands do it on their own while you’re thinking about soup. You stop. You do it again. Soup. -> end ; grow:3
> Take it apart instead, seal by seal => One evening for each seal. The third one’s been sloppy for years, and nobody’s ever told you. The owl might have. -> end ; grow:2 ; stat:intelligence+1`},
{id:'stage',stage:'trip',t:'Twice a Day, and Three Times on Sundays',i:'🎭',p:'With a travelling theatre',when:'focus.jutsu',d:'They need somebody for the thunder.',b:`
# wagon
The theatre plays “The Moon Princess”, and you’re the thunder, the smoke, the dragon and, since Tuesday, a tree. All with real jutsu. All exactly on time.
“Not when you’re ready,” says the director. “When SHE’S ready.”
> Learn everybody’s cue by heart => After forty shows you can start a jutsu in the middle of a word and stop it in the middle of a breath. In a fight that’ll be worth more than the applause. -> end ; grow:3 ; ryo+120
> Make the dragon bigger => The dragon takes the curtain with it, the curtain takes the roof, and the audience gets up and cheers. They play without a roof from then on. It’s good for ticket sales. -> end ; grow:2 ; ryo+260 ; happy+4`},
{id:'cousin',stage:'trip',t:'Somebody’s Great-Aunt',i:'👵',p:'A farm in the hills',when:'focus.path&clan',d:'Your family has been saying for years that somebody ought to visit her.',b:`
# farm
She’s ninety or so, and she looks at your stance as if you’d come in with muddy shoes.
“Who’s taught you THAT?” says your great-aunt. “That’s how they did it in town. We did it like this.” She puts down the egg basket. For three seconds she’s twenty-five.
> “Again. Please.” => She shows you. Then she has to sit down, and then she shows you again. You feed the chickens for ten weeks and get your whole clan’s art for it, the way it was before anybody tidied it up. -> end ; grow:3 ; heal+3
> Show her how it’s done today => She watches it to the end. “Hm,” she says. “The bit in the middle’s better.” You spend the summer putting the two together. The chickens are frightened of both of you. -> end ; grow:2 ; happy+4 ; standing+2`},
{id:'innkeep',stage:'trip',t:'The Man Who Doesn’t Do That Any More',i:'🛏️',p:'An inn at a crossroads',when:'focus.path',d:'You notice how he puts down a tray. Nobody puts down a tray like that.',b:`
# inn
“I don’t know what you mean,” says the innkeeper. A glass falls off the counter behind his back. He’s already caught it.
You take a room. You take it for ten weeks.
> Ask nothing, and watch => He notices. From the second week on he does everything half as fast when you’re in the room. That’s his way of teaching. You don’t ever talk about it. -> end ; grow:3 ; stat:perception+1
> Throw something at him => It’s a bread roll. It comes back with butter on. “Fine,” he sighs. “Mornings. Before the guests are up.” -> end ; grow:2 ; happy+5`},
{id:'snowed',stage:'trip',t:'Snowed In',i:'❄️',p:'A pass, or what’s left of it',a:[10,70],d:'It should have been two weeks. You’ve got soup for three.',b:`
# hut
The hut has one window, and that’s white now. Inside there’s you, a stove and a merchant with nineteen cuckoo clocks for sale.
You train between the table and the bed. There’s exactly room for one step. Every hour nineteen cuckoos count along.
> One step, then. The best one there is => When the snow melts you can do one single step. Nobody’s ever going to do it better. You take a clock with you, out of friendship. -> end ; grow:3 ; ryo-30
> Dig yourselves out => Eleven days, two shovels, one of them a cuckoo clock. You’ve never been this strong, or this tired. -> end ; grow:2 ; hp-5 ; stat:stamina+1`},
{id:'map',stage:'trip',t:'The Wrong Valley',i:'🗺️',p:'Not where you wanted to be',a:[8,70],d:'You held the map the wrong way round. For four days.',b:`
# valley
There’s no famous training ground here. There’s a meadow, a stream, and a goat who thinks that it’s all hers.
> Stay anyway => Nobody’s watching. Nobody’s better than you, except the goat. After a few weeks you notice that you’ve stopped comparing, and that everything’s going much better since. -> end ; grow:2 ; heal+5 ; happy+4
> Take the goat seriously => She attacks without warning, from above, and never twice the same way. You’ve had worse teachers. You leave with bruises and excellent reflexes. -> end ; grow:3 ; hp-5 ; stat:speed+1`},
{id:'kidhelp',stage:'trip',t:'Three Small Shadows',i:'🧒',p:'A village with a dry riverbed',a:[14,70],d:'Every morning there are three children sitting on the wall. Then five.',b:`
# wall
They don’t say anything. They copy you. When you fall over, eleven children fall over.
> Slow down, so they can see it => You have to know why you’re doing it if you do it slowly. About half of it you can’t explain, so you change it. By the end you’re better, and so are they. -> end ; grow:3 ; happy+4
> Train at night instead => The first night you’re alone. The second night there’s a row of blankets on the wall. You give in and make cocoa. -> end ; grow:2 ; happy+5 ; rep+1`}]);

T('tr_leave','Setting off',[
{id:'gate',stage:'leave',t:'Seven in the Morning, at the Gate',i:'⛩️',p:'The gate',w:{T:'guide'},d:'{^T} travels light. You don’t.',b:`
# gate @T
{^T} looks at your rucksack for a while. Then {T.he} opens it and puts things on the wall, one after the other. The second pillow. The third pan.
“We’re going for {roadtime},” says {T}. “We’re not moving house.”
> Leave it all there => You go through the gate with a blanket, a knife and a strange feeling of having forgotten something. It goes away at the first bend. -> end ; bond:T+3
> Keep the pan => “The pan,” says {T}, “you’re carrying.” By evening {T.he}’s eating fried eggs out of it and says nothing more about pans. -> end ; bond:T+4 ; happy+2`},
{id:'goodbye',stage:'leave',t:'Not Looking Back',i:'🍂',p:'The road out of the village',w:{T:'guide',M:'parent'},d:'{^M} has packed you something to eat. For about forty people.',b:`
# road @M
“You’ve got your scarf,” says {M}. It isn’t a question. {^M.he} knows, because {M.he} put it on you.
{^T} is waiting under a tree, looking very hard at a leaf.
> Hug {M.him} => Longer than you’d planned. {^T} gets to know every vein of that leaf. -> end ; bond:M+5 ; happy+3
> “It’s only {roadtime}.” => “Yes,” says {M}. “Only.” At the bend you do look back, after all. {^M.he}’s still standing there, and waves with a dishcloth. -> end ; bond:M+3 ; heal+2`},
{id:'first',stage:'leave',t:'The First Rule',i:'👣',p:'The first milestone',w:{T:'guide'},d:'You’ve got a hundred questions. {^T} allows one.',b:`
# mile @T
“One question a day,” says {T}. “Otherwise I’ll be deaf before we’re at the border.”
> “When do we start?” => “This morning,” says {T}. “You’ve been walking wrong for four hours. I wanted to see if you’d notice.” -> end ; bond:T+3 ; keep:asked
> Save it up => {^T} looks at you from the side. At supper {T.he} can’t stand it any more. “WHAT?” You shake your head. You’ve got two now. -> end ; bond:T+5 ; happy+3`},
{id:'toad',stage:'leave',when:'guided.jiraiya',t:'He’s Brought His Notebook',i:'🐸',p:'A bridge, an hour late',w:{T:'jiraiya'},d:'You were going to leave at sunrise. It’s ten.',b:`
# bridge @T
“A hero,” says {T}, “always arrives when it’s most dramatic.” There’s nobody on the bridge but you and a man with a fishing rod.
He puts a toad the size of a melon on your rucksack. “That’s Gamao. He’s coming with us. He gets homesick, so talk to him.”
> Talk to the toad => “Finally,” says Gamao in a deep voice, “somebody with manners.” You’ve learned the first thing about chakra from toads before you’ve even left the village: they never waste any. -> end ; bond:T+5 ; happy+4
> “Does he have to sit THERE?” => He has to sit there. For {roadtime}. Your shoulders are going to be magnificent. -> end ; bond:T+3 ; stat:strength+1`},
{id:'sunrise',stage:'leave',when:'guided.might_guy',t:'On Our Hands!',i:'🌅',p:'The gate, before the sun’s up',w:{T:'might_guy'},d:'He’s been there since three. He was looking forward to it.',b:`
# gate @T
“THE FIRST THOUSAND STEPS,” calls {T}, “ON OUR HANDS!” Behind you somewhere a window opens, and somebody throws a shoe.
> On your hands => At two hundred your arms are shaking. At four hundred you see that he’s crying, upside down. The tears are running into his eyebrows. “SO YOUNG!” he sobs. -> end ; bond:T+7 ; stat:strength+1
> “Couldn’t we just … walk?” => “WALK!” He thinks about it. “BACKWARDS! A brilliant idea!” You didn’t say that. You’re quite sure you didn’t say that. -> end ; bond:T+4 ; happy+4`}]);

T('tr_road','On the road',[
{id:'market',stage:'road',t:'Without a Single Jutsu',i:'🧺',p:'A market town',w:{T:'guide'},d:'Today {T} has tied your hands together. With a bow.',b:`
# town @T
“You reach for a jutsu whenever you can’t think of anything else,” says {T}. “So today there aren’t any. Bring back lunch. No money, either.”
It smells of grilled eel everywhere.
> Carry crates for the eel man, somehow => With your elbows and your chin. He laughs so much that you get two eels. You notice how much you can do when you can’t do anything. -> end ; grow:3 ; happy+3 ; bond:T+3
> Undo the bow => It takes until four. It was no ordinary bow. When you come back {T.he}’s already eaten. “And?” Now you can do a knot that nobody gets out of. -> end ; grow:2 ; stat:intelligence+1`},
{id:'rain',stage:'road',t:'Rain Since Tuesday',i:'🌧️',p:'Under a cart',w:{T:'guide'},d:'You can’t train in this. That’s what you think.',b:`
# cart @T
It’s dripping through the cart on to your neck. {^T} is sitting next to you, bone dry.
“How are you DOING that?”
“Doing what?”
> Watch {T.him} until you’ve got it => It’s chakra, as thin as breath, all over the skin. It takes you nine days of rain. On the tenth the sun’s shining and you’re furious. -> end ; grow:3 ; stat:chakra_control+1
> Go out and train in the mud => After an hour {T} comes out, too. You both look like something out of a pond. It’s the best afternoon of the whole journey. -> end ; grow:2 ; bond:T+6 ; hp-3`},
{id:'letter',stage:'road',t:'A Hawk with Bad News',i:'🦅',p:'A hill with a view of nothing',w:{T:'guide',M:'~parent'},d:'The hawk’s tired. The letter’s been folded very small.',b:`
# hill @T
Somebody at home is ill. Not badly, it says. It says so three times, and that’s what you don’t like about it.
{^T} reads your face instead of the letter. “It’s four days, if we hurry,” {T.he} says. “I won’t be cross.”
> Write back, a long letter => You write until the candle’s finished. The answer comes two weeks later: soup, sleep, all well again, and a drawing of the cat. You train as if somebody had taken a stone off your chest. -> end ; grow:2 ; letterhome ; heal+3
> Go home => You’re already packing. “Good,” says {T}. Nothing else. But {T.he} carries your rucksack for you, all the way. -> end ; grow:1 ; turnback ; bond:T+5 ; happy+3`},
{id:'post',stage:'road',t:'The Drawer Full of Letters',i:'✉️',p:'A post office at the edge of the world',a:[18,70],w:{T:'guide',M:'partner'},d:'{^M} has written. Every week. You’ve only just got here.',b:`
# office @T
The postmistress puts eleven letters on the counter. All in {M}’s handwriting. The first one’s cheerful. The last one’s short.
“I’ll be over there,” says {T}, “looking at stamps.” There aren’t any stamps over there.
> Answer every single one => It takes two days. {^T} trains without you, in front of the window, very slowly, so that you can see it. You learn that move at a desk. -> end ; grow:2 ; bond:M+10 ; letterhome
> One letter, with everything in it => Four sentences. You cross out three. You’d like to see {M.his} face when {M.he} gets it. -> end ; grow:3 ; bond:M+6 ; letterhome`},
{id:'kidletter',stage:'road',t:'A Drawing of You',i:'🖍️',p:'An inn, second floor',a:[20,70],w:{T:'guide',M:'kid'},ages:{M:[3,12]},d:'It’s from {M}. You’re the one with the big hands.',b:`
# room @T
It’s you, with a sun and a rucksack. Next to you there’s a small figure, and between the two of you a lot of white paper.
{^T} looks at it over your shoulder. “Nice hands,” {T.he} says after a while.
> Write “I’ll be back for your birthday” => And then you keep to it: you train so hard that {T} has to tell you to sleep. On the birthday you’re standing at the door with a paper kite. You have to go again on Monday. -> end ; grow:3 ; bond:M+10 ; letterhome ; hp-4
> Draw something back => You draw {T} with a very long nose. The answer’s a whole roll of paper. You’ve got it on every wall of every inn from then on. -> end ; grow:2 ; bond:M+8 ; letterhome ; happy+4`},
{id:'spar',stage:'road',t:'Once Without Holding Back',i:'🥊',p:'A dry riverbed',w:{T:'guide'},a:[13,70],when:'roadyear.2',d:'You’ve asked for it. You’re not sure any more why.',b:`
# bed @T
“All right,” says {T} and takes off {T.his} coat. {^T.he} folds it. That’s the moment you begin to worry.
> Attack first => It lasts eleven seconds. You were on your feet for nine of them. -> down ; hp-6
> Wait => {^T} waits, too. A heron flies past. Another one. -> hit / down ; test:perception|60
# hit
You see it coming. For the first time you see it coming, and you’re not there any more.
> Don’t grin => You grin. Then you’re lying on your back, but you were grinning. “THERE,” says {T}. “That was it. Remember what that felt like.” -> end ; grow:3 ; bond:T+5
# down
The sky’s very blue from down here.
> “Again.” => Every evening, for a month. Eleven seconds, twelve, twenty. You’ve never been so proud of twenty seconds. -> end ; grow:2 ; bond:T+4`},
{id:'bandit',stage:'road',t:'The Toll',i:'🪓',p:'A bridge that doesn’t belong to anybody',w:{T:'guide'},a:[13,70],d:'Six men, one bridge, and a sign with spelling mistakes.',b:`
# bridge @T
“‘Tole’,” reads {T}. “With one l and no idea.” {^T.he} sits down on a stone. “They’re yours.”
> Take on all six => You remember what you’ve been practising. -> won / wet ; fight:The man with the axe||C
> Correct the sign => You ask for the brush. The one with the axe can’t read, it turns out, and he’d like to. Two hours later six men know the alphabet as far as K, and nobody has to pay. {^T} has fallen asleep. -> end ; grow:2 ; happy+4 ; rep+2
# won
“Not bad,” says {T}. “You were thinking with your feet for once.”
> Ask what was wrong with it => {^T.he} tells you. All the way to the next town. It’s a long way, and it helps. -> end ; grow:3
# wet
The river isn’t deep. {^T} gets up, sighs, and is finished before you’re back on the bank.
> “Show me that again.” => {^T.he} does, slowly, with the man with the axe holding still for it. He’s very polite by now. -> end ; grow:2`},
{id:'quiet',stage:'road',t:'The Day Off',i:'🍡',p:'A town with a festival',w:{T:'guide'},d:'{^T} says that today there’s no training. It must be a trap.',b:`
# fair @T
You look for the trap in the goldfish stall. You look for it behind the drums. {^T} buys a stick of dumplings and eats it.
“Sit DOWN,” says {T}. “You haven’t put your shoulders down since spring.”
> Put them down => They come down about a hand’s width. You hadn’t known. The next morning everything that’s been stuck for weeks just works. -> end ; grow:3 ; heal+6 ; happy+5
> Train secretly behind the drums => {^T} finds you there and doesn’t say a word. {^T.he} puts a dumpling on your head. If it falls off, you lose. It doesn’t fall off. -> end ; grow:2 ; bond:T+4`},
{id:'grave',stage:'road',t:'Where {T} Stops',i:'🪦',p:'A field with stones in it',w:{T:'guide'},a:[13,70],when:'roadyear.2',d:'You’ve taken a detour of three days. {^T} hasn’t said why.',b:`
# field @T
There are names on the stones. {^T} knows where to go. {^T.he} pulls up a bit of grass that doesn’t need pulling up.
“I was as old as you are,” {T.he} says. “I was very good. It wasn’t enough.”
> Ask who it was => {^T.he} tells you. It’s a funny story, really, with a stolen boat in it. At the end nobody says anything. That evening {T.he} shows you the thing {T.he} never shows anybody. -> end ; grow:3 ; bond:T+8
> Pull up grass on the other side => You work your way towards each other. When you meet in the middle, {T.he} nods. From then on {T.he} trains you harder. You understand why. -> end ; grow:2 ; bond:T+6 ; stat:willpower+1`},
{id:'wrongway',stage:'road',t:'Your Turn to Lead',i:'🧭',p:'Somewhere',w:{T:'guide'},d:'From today {T} walks behind you. That’s harder than it sounds.',b:`
# fork @T
Left there’s a road, right there’s a path, and straight on there’s a nettle field. Behind you {T} is humming.
> Left => It’s the right way. You wait all day for praise. In the evening {T.he} says, “You looked at the birds,” and you did, without noticing it. -> end ; grow:2 ; stat:perception+1
> Straight on => You come out on the other side four hours later, red from top to toe. {^T} has gone round. “And what have we learned?” Quite a lot. How to send chakra through your shins, for one thing. -> end ; grow:3 ; hp-4 ; happy+2`},
{id:'warhawk',stage:'road',t:'Smoke on the Horizon',i:'🔥',p:'The border',w:{T:'guide'},a:[13,70],when:'war',d:'The road’s full of people with handcarts, and they’re all going the other way.',b:`
# border @T
“It’s begun, then,” says {T}. A woman is pushing a cart with a grandfather clock and two children on it. One of the wheels is wobbling.
> Mend the wheel. Then the next one => You mend wheels for eleven days. {^T} makes sure that nobody disturbs you at it, and at night {T.he} teaches you by the light of other people’s fires. -> end ; grow:2 ; rep+3 ; bond:T+4
> “They’ll need us at home.” => {^T} looks at the smoke. “Yes,” says {T}. You walk through the night. You learn more on those four nights than in the whole summer. -> end ; grow:1 ; turnback ; rep+2`},
{id:'jir_words',stage:'road',when:'guided.jiraiya',t:'Chapter Nine',i:'📔',p:'The only inn for miles',w:{T:'jiraiya'},d:'He’s writing. You’re blowing up balloons.',b:`
# inn @T
There are forty water balloons in the bath tub, and you’re supposed to burst them without touching them with anything but your chakra. So far you’ve got wet twice.
“Which sounds better?” calls {T} from the next room. “‘He never gave up’ or ‘Giving up had never occurred to him’?”
> “The second one.” => It’s quiet for a moment. The pen scratches. “Yes,” he says in quite another voice. And then, by the way: “You’re only turning it one way. A cat bats a ball from all sides.” All forty of them, before supper. -> end ; grow:3 ; bond:T+6
> “Is there a balloon in the book?” => “There is now,” says {T}. He comes in, sits down on the edge of the tub and bursts one with one finger. He shows you eleven times. He gets wet eleven times. -> end ; grow:2 ; bond:T+7 ; happy+5`},
{id:'jir_net',stage:'road',when:'guided.jiraiya',t:'Everybody Knows Him Here',i:'🐸',p:'A tea house, back room',w:{T:'jiraiya'},d:'He’s called Mr. Toad here. Nobody’s laughing.',b:`
# tea @T
The woman who’s bringing the tea puts down three cups for two people. Under the third there’s a slip of paper. {^T} reads it and eats it.
“People think I do research,” he says and grins. The grin’s a bit late. “Well. I do.”
> “What was on it?” => “That a small village is still there,” he says. “That’s the best kind of news.” That night he explains how to listen with your chakra: to a room, to a house, to a whole street. -> end ; grow:3 ; stat:perception+1
> Drink the third cup => He laughs so loudly that the door opens. “You’ve got NERVE,” says {T}. He tells you things that evening he hasn’t put into any of his books. -> end ; grow:2 ; bond:T+8`},
{id:'tsu_dice',stage:'road',when:'guided.tsunade_senju',t:'Double or Nothing',i:'🎲',p:'A gambling hall, very early',w:{T:'tsunade_senju'},d:'She’s lost the money for the room. And yours.',b:`
# hall @T
“It’s a system,” says {T}. A man in the corner carries your coats away.
“Right.” She stands up and cracks her knuckles. “There’s somebody in this town with a broken leg. There always is. We’ll earn it back.”
> Hold the lamp for her => Her hands are quite different when she’s healing: slow, warm, without one unnecessary movement. She puts yours on top and lets you feel what the chakra does. By noon you’ve mended a leg, a cow and a roofer. -> end ; grow:3 ; bond:T+4 ; ryo+150
> Bet on the opposite of what she says => You win. Four times. She looks at you as if you were the stranger thing of the two. “You’re coming with me EVERYWHERE,” says {T}, and that afternoon she teaches you how to put your whole strength into one finger. -> end ; grow:2 ; ryo+400 ; happy+4`},
{id:'kak_late',stage:'road',when:'guided.kakashi_hatake',t:'Two Bells',i:'🔔',p:'A clearing, three hours late',w:{T:'kakashi_hatake'},d:'“I met a black cat,” he says. You’ve been standing here since six.',b:`
# clearing @T
There are two bells on his belt. You know the game. Everybody knows the game.
“This time,” says {T}, turning a page, “you’re allowed to use everything I’ve shown you. And I’m allowed to be surprised.”
> Don’t go for the bells. Go for the book => For the first time his eye goes wide. The page tears. So does your sleeve. -> end ; grow:3 ; bond:T+5 ; happy+4
> Do exactly what he always does => You read a book, too. You lean against a tree, too. After an hour he unties one of the bells and throws it to you. “Somebody taught me that,” he says. “It took me too long.” -> end ; grow:2 ; bond:T+7`},
{id:'guy_road',stage:'road',when:'guided.might_guy',t:'If Not Five Hundred, Then a Thousand',i:'🔥',p:'A mountain with no reason to climb it',w:{T:'might_guy'},d:'“IF WE’RE NOT UP THERE BY NOON,” calls {T}, “WE’LL DO IT TWICE!”',b:`
# mountain @T
It’s eleven o’clock. You can’t see the top. He’s got you a branch as a walking stick and told you that it’s cheating.
> Throw the branch away and run => At two minutes past twelve you’re lying on the top like a wet flag. “TWO MINUTES!” cries {T}. He looks down, he looks at you. “… Our watches are fast,” he says, and sets his back. -> end ; grow:3 ; hp-5 ; bond:T+6
> “Then we’ll do it twice.” => He has to turn away. He needs a handkerchief. You do it three times, because you both lost count. -> end ; grow:3 ; hp-8 ; bond:T+8 ; stat:willpower+1`},
{id:'guy_night',stage:'road',when:'guided.might_guy&roadyear.2',t:'He Can Talk Quietly, Too',i:'🌙',p:'A fire that’s nearly out',w:{T:'might_guy'},d:'He isn’t smiling. You’ve never seen that.',b:`
# fire @T
“My father was a genin all his life,” says {T}. “They laughed at him. He laughed with them.” He puts a branch on. “He could do one thing. One single thing, and he only did it once.”
> “What was it?” => “He protected something precious,” he says. After that he shows you how to breathe when it hurts. It’s so simple that you’d never have thought of it. -> end ; grow:3 ; bond:T+8
> Put on another branch => It burns for a long time. In the morning he’s doing his press-ups and singing. Yours go better than ever before. -> end ; grow:2 ; bond:T+6 ; heal+4`},
{id:'oro_lamp',stage:'road',when:'guided.orochimaru',t:'Ask Me Something Difficult',i:'🐍',p:'A library that ought to be closed',w:{T:'orochimaru'},d:'He never gets tired of questions. Only of boring ones.',b:`
# library @T
“Why does a jutsu need seals?” asks {T}. You say what you learned at the Academy. He yawns. It’s a polite yawn.
“And if you didn’t have any hands?”
> Think about it until morning => At four you’ve found an answer, and it’s wrong, but he puts down his book. “Now THAT,” says {T} softly, “was worth staying up for.” You go on until noon. -> end ; grow:3 ; stat:intelligence+1
> “Then I’d ask somebody who has.” => He’s silent. For a moment he looks at you like at something he’s forgotten. “Hiruzen would have said that,” he says at last. He explains everything to you that night, patiently, and looks at the lamp the whole time. -> end ; grow:2 ; bond:T+4 ; happy+2`},
{id:'min_kunai',stage:'road',when:'guided.minato_namikaze',t:'He’s Already There',i:'⚡',p:'A road with a lot of dust',w:{T:'minato_namikaze'},d:'He says he’ll wait for you at the next bend. He’s been waiting there since before he said it.',b:`
# bend @T
“I’m not quick,” says {T}. “I only decide earlier.” He says it kindly, as if he were telling you where the bread is.
He throws a kunai in the air. “When do you catch it?”
> “When it comes down.” => “I’ve been holding it for a while now,” he says, a bit embarrassed. He is. You practise deciding for months: before breakfast, in the rain, over soup. One day it’s your hand. -> end ; grow:3 ; stat:speed+1
> “Never. It’s yours.” => He laughs, surprised, and gives it to you. There’s writing on the handle. “In case you get lost,” says {T}. “I’ll find it.” -> end ; grow:2 ; bond:T+7 ; happy+4`},
{id:'tob_list',stage:'road',when:'guided.tobirama_senju',t:'In Order of Importance',i:'📋',p:'A river at half past four',w:{T:'tobirama_senju'},d:'He has written down your mistakes. He has numbered them.',b:`
# river @T
There are thirty-one. {^T} reads them out without raising his voice. Number nineteen is “sings”.
“We’ll do one a week,” he says.
> Begin with number one => It’s your breathing. In summer you’re at number twelve, and you notice that he’s been crossing them out himself, very neatly. “Sings” is still there. He’s put a question mark after it. -> end ; grow:3 ; stat:intelligence+1
> “And what are yours?” => It gets very quiet. The river goes past. “… I’m told I don’t laugh,” says {T}, and writes it down. Number thirty-two. You work on that one together, without much success. -> end ; grow:2 ; bond:T+7 ; happy+4`},
{id:'sak_blade',stage:'road',when:'guided.sakumo_hatake',t:'The Knife That Stays in Its Sheath',i:'🗡️',p:'A fisherman’s hut',w:{T:'sakumo_hatake'},d:'They call him the White Fang. He’s peeling potatoes.',b:`
# hut @T
“People run away when they hear my name,” says {T}. “That’s very practical. Then nobody has to get hurt.” The peel comes off in one long piece.
He gives you the knife. “One potato, one peel. Then we’ll talk about swords.”
> Peel => It takes you two sacks. When it works, he nods and holds out a stick to you, and your hand already knows everything. -> end ; grow:3 ; stat:speed+1
> “Do you have children?” => “A boy,” he says, and suddenly he’s got a completely different face. “He corrects my grip. He’s FOUR.” You hear about that boy all evening. In between, by the way, you learn how to fight. -> end ; grow:2 ; bond:T+7 ; happy+4`},
{id:'bee_rhyme',stage:'road',when:'guided.killer_b',t:'It Has to Rhyme',i:'🎤',p:'A canyon with an echo',w:{T:'killer_b'},d:'“You hit on the one,” he says. “Fool, ya fool. That’s where everyone’s expecting you.”',b:`
# canyon @T
He’s got seven swords and a notebook. Whoever wants to spar has to rhyme. The echo laughs at you.
> Rhyme => “I came up here to learn to fight, now I’m rhyming day and night.” He holds out his fist to you, quite seriously. When yours touches it you know what he means: hit where the beat ISN’T. -> end ; grow:3 ; bond:T+8 ; happy+4
> Refuse, and hit on the two => His head goes back a finger’s width. The echo’s silent. “… THAT,” says {T}, “was a rhyme.” -> end ; grow:3 ; stat:speed+1 ; bond:T+4`},
{id:'chi_string',stage:'road',when:'guided.chiyo',t:'Playing Dead',i:'🧵',p:'A bench in the shade',w:{T:'chiyo'},d:'She hasn’t moved for ten minutes. You’re getting nervous.',b:`
# bench @T
You hold a hand in front of her mouth.
“BOO,” says {T}. Then she laughs until she really does have to cough. “I’ve been doing that for thirty years! Everybody falls for it.” There’s a thread on your little finger. You’ve no idea since when.
> Follow the thread => It’s chakra, thinner than hair, and it goes through your sleeve, round the bench and to a wooden sparrow, which bows. You need four months until you can make it blink. -> end ; grow:3 ; stat:chakra_control+1
> Play dead yourself => She waits. She holds a hand in front of your mouth. She fetches a shovel. You give in. “Too EARLY,” says {T}. “I hadn’t even started digging.” She teaches you patience, and the rest is thread. -> end ; grow:2 ; bond:T+7 ; happy+5`},
{id:'yam_house',stage:'road',when:'guided.yamato',t:'A Roof over Your Head',i:'🏠',p:'A meadow, until a minute ago',w:{T:'yamato'},d:'He’s made a house. With stairs. For one night.',b:`
# house @T
“Two rooms,” says {T}. “One’s for training.” You’d thought that you’d sleep in the open and look at the stars. He looks a bit hurt.
> Ask him for a window in the roof => He makes one, very exactly, and lies down underneath it, too. “Hm,” he says after a while. You learn that night how he breathes: in for as long as a tree does. -> end ; grow:3 ; bond:T+6
> Train in the training room => The floor moves. The walls, too. He’s sitting in the corner with a torch under his chin and says in a hollow voice, “Again.” You’ve never learned anything so fast. -> end ; grow:3 ; hp-3`}]);

T('tr_back','Home again',[
{id:'small',stage:'back',t:'Smaller Than You Remember',i:'🏘️',p:'The gate',w:{T:'guide'},d:'You can see the gate from here. It’s shrunk.',b:`
# gate @T
It isn’t the gate, of course. It’s you. The guard asks for your name, and then he looks again.
“Well,” says {T}. {^T.he} isn’t good at this bit.
> Bow => As low as you can. When you come up again, there’s only dust on the road, and on the wall there’s something {T.he} has left there for you. The pillow. -> end ; bond:T+5 ; happy+4
> “Same time tomorrow?” => {^T.he} laughs. You’ve waited for that for {roadtime}. “Go HOME,” says {T}, and gives you a push that would have knocked you over before. -> end ; bond:T+7 ; happy+5`},
{id:'soup',stage:'back',t:'They’ve Kept Your Bowl',i:'🥣',p:'At home',w:{T:'guide',M:'parent'},d:'There’s a light on in the kitchen.',b:`
# kitchen @M
{^M} is standing at the stove and doesn’t turn round. “Wash your hands,” says {M}. Then the spoon falls into the soup.
> Fish out the spoon => You catch it before it goes under. You weren’t able to do that before you left. {^M} saw it. {^M.he} doesn’t say anything, only gives you more than you can eat. -> end ; bond:M+8 ; heal+6
> Wash your hands => {^M.he}’s crying a little when you come back, and says that it’s the onions. There aren’t any onions in it. -> end ; bond:M+8 ; happy+6`},
{id:'test',stage:'back',t:'The Last Lesson',i:'🎓',p:'A hill, an hour from home',w:{T:'guide'},d:'{^T} puts down {T.his} bag in the middle of the road.',b:`
# hill @T
“If you get past me,” says {T}, “we’re finished.”
> Go straight at {T.him} => It takes a lot longer than eleven seconds. It takes until the sun’s low. In the end you’re standing on the other side, and neither of you knows exactly how. “There you are, then,” says {T}. -> end ; bond:T+6 ; stat:speed+1
> Pick up {T.his} bag and carry it past => {^T} opens {T.his} mouth. {^T} shuts it again. “Three people have done that,” says {T.he} finally. “The others are all rather famous.” -> end ; bond:T+8 ; happy+5 ; stat:intelligence+1`},
{id:'jir_back',stage:'back',when:'guided.jiraiya',t:'For the Next Book',i:'📔',p:'The bridge where it began',w:{T:'jiraiya'},d:'The man with the fishing rod’s still sitting there.',b:`
# bridge @T
“You’re in it,” says {T}. “Page two hundred. I’ve changed the name.” He gives you a notebook, tied up with a piece of string. “It hasn’t got an ending yet. I hate endings.”
> Untie the string => It’s full of drawings: your stance, your mistakes, your stance again, better. On the last page there’s only a question mark. -> end ; bond:T+8 ; item:Jiraiya’s notebook=You on every page. It hasn’t got an ending yet. ; happy+5
> “Then come back and write it.” => “I always come back,” says {T}. He waves without turning round. The toad waves, too. -> end ; bond:T+8 ; heal+4`},
{id:'guy_back',stage:'back',when:'guided.might_guy',t:'The Sunset',i:'🌅',p:'The cliff above the village',w:{T:'might_guy'},d:'He’s chosen the time of day. He’s chosen the cliff.',b:`
# cliff @T
There’s nothing you could say that he isn’t already crying about. “YOU,” sobs {T}. Down in the village they’re closing the shutters.
> Hug him => A wave breaks behind you. You’re four days from the sea. You decide not to ask. -> end ; bond:T+10 ; happy+6
> Hold up your thumb. Smile => For a second there’s a flash on your teeth. You’ll never find out how he does that. But now you can do it, too. -> end ; bond:T+8 ; happy+7`}]);

T('tr_spark','Something clicks',[
{id:'cup',stage:'spark',when:'focus.body',t:'The Cup That Didn’t Break',i:'🍵',p:'The kitchen',d:'It fell off the table. You were on the other side of the room.',b:`
# kitchen
The cup’s in your hand. There’s even still tea in it. You look at the table. You look at the cup. Between the two there are five steps, and you can’t remember any of them.
> Put it back and push it off again => And again. And with your eyes shut. In the end nobody in the house has a cup any more, but you know exactly what your feet did. -> end ; grow:2 ; ryo-15
> Finish the tea => You drink it standing up, very still, and feel in your legs where it came from. So that’s it. That’s what all those years were for. -> end ; grow:2 ; heal+3`},
{id:'wall',stage:'spark',when:'focus.body',t:'It Doesn’t Hurt Any More',i:'🧱',p:'The training post',d:'The same post for years. Today there’s something wrong with it.',b:`
# post
You hit it as you always do. It sounds different. You look, and there’s your fist, as deep as your wrist in the wood.
> Hit it a second time, just as calmly => It comes down slowly, like a tree that’s had enough. You catch it, out of politeness. -> end ; grow:3
> Set up a new post => You dig the hole yourself. The new one’s twice as thick. You pat it. “Until next year,” you say. -> end ; grow:2 ; happy+3`},
{id:'leaf',stage:'spark',when:'focus.nature',t:'The Leaf',i:'🍃',p:'A tree you’ve known since you were small',d:'You weren’t even trying.',b:`
# tree
There’s a leaf on your palm, and you were thinking about something quite different. Now there’s {nature} in it, right to the tips, and it isn’t falling apart.
> Hold it as long as you can => You sit there until the street lamps go on. When you let go, it lies on your hand, unharmed. You’ve never been so careful with something so strong. -> end ; grow:3
> Now with the whole tree => The whole tree rustles, without any wind. A squirrel moves out. You say sorry. -> end ; grow:2 ; happy+4`},
{id:'puddle',stage:'spark',when:'focus.nature',t:'What It Really Wants',i:'🌦️',p:'On the way home',d:'Years of pushing. And now it’s pulling you.',b:`
# street
You’ve always forced your chakra into {nature}, like a foot into a shoe that’s too small. Today you’re too tired for that. You just open your hand.
And there it is. By itself. As if it’d been waiting for you to stop.
> Follow it => It takes you round three corners and up on to a roof. You learn more in that one evening than in the whole winter. -> end ; grow:3
> Ask it what it wants => That’s silly, of course. But it does get warmer. From now on you ask first. -> end ; grow:2 ; stat:chakra_control+1`},
{id:'sleep',stage:'spark',when:'focus.jutsu',t:'In Your Sleep',i:'😴',p:'Your bed, half past three',d:'There’s a noise. It’s you.',b:`
# bed
You wake up sitting. Your hands are just finishing a seal, and the curtain’s gone.
You didn’t dream it, then: you left out two seals, and it still worked.
> Try it again at once => With a pillowcase over your head, so nobody recognises you, in the garden. Two seals fewer! The neighbour’s light goes on. -> end ; grow:3 ; happy+3
> Write it down before it’s gone => In the morning there’s a page full of scribble, and right at the bottom, underlined three times: “the thumb”. It really is the thumb. -> end ; grow:2 ; stat:intelligence+1`},
{id:'late',stage:'spark',when:'focus.jutsu',t:'Before You’d Thought of It',i:'⚡',p:'A narrow street',d:'The flowerpot came from the third floor.',b:`
# street
You look up. There are bits of flowerpot everywhere, only not where you’re standing. Your hands are still up. You hadn’t even decided to do anything.
> “Sorry!” calls somebody. “Could you do that again?” => It’s a small girl with a second flowerpot. You do it again. You do it eleven times. The geraniums have to be replaced. -> end ; grow:3 ; ryo-40 ; happy+4
> Stay standing there and go through it once more => So THAT’S how it feels when you don’t think. You carry it home like a full bowl. -> end ; grow:2`},
{id:'candle',stage:'spark',when:'focus.chakra',t:'One Drop',i:'🕯️',p:'Your room, after midnight',d:'You’ve been filling the same bowl for years. Tonight it’s bigger.',b:`
# room
You’re used to where your chakra ends. You know the place like the last step on the stairs in the dark. Tonight you put your foot down, and there’s another stair.
> Go down it => And another. It’s cool down there, and very calm, and it’s all you. When you come up again, it’s light outside. -> end ; grow:3 ; heal+3
> Use only one drop => One single drop, exactly in the right place. The candle on the other side of the room goes out. You light it again. The same way. -> end ; grow:2 ; stat:chakra_control+1`},
{id:'crowd',stage:'spark',when:'focus.chakra',t:'Everybody at Once',i:'👣',p:'The market, Saturday',d:'It’s as if somebody had taken cotton wool out of your ears.',b:`
# market
All of a sudden you feel them: the fishmonger who’s in love, the thief behind you, the old woman with more chakra than the whole guard. Nobody knows. She winks.
> Wink back => She presses an apple into your hand and says, “About time.” You never see her again. But from now on you know who’s standing behind you. -> end ; grow:3 ; stat:perception+1
> Catch the thief’s hand => Without turning round. He’s as surprised as you are. You let him keep the apple. -> end ; grow:2 ; rep+1`},
{id:'same',stage:'spark',when:'focus.path',t:'Like the Ones Before You',i:'⛰️',p:'A training ground in the fog',d:'Your shadow does it before you do.',b:`
# fog
You do the step you’ve done ten thousand times, and for one breath you aren’t alone in it. As if somebody had stood exactly here, exactly like this, a hundred years ago, with the same cold feet.
> Leave them room => You go through it together, whoever that is. At the end you know how it goes on. Nobody’s shown you that. -> end ; grow:3 ; heal+4
> Say good morning => It’s only fog. But your next step’s so clean that you say thank you, too, to be on the safe side. -> end ; grow:2 ; happy+3`},
{id:'crooked',stage:'spark',when:'focus.path',t:'Your Own Way of Doing It',i:'🪞',p:'In front of a shop window',d:'You’ve always thought that it was a mistake.',b:`
# window
You see yourself in the glass, doing it: a bit crooked, as always. Your left shoulder’s too low. It’s been too low for years. And that’s exactly why nobody sees it coming.
> Let it be too low => You stop correcting it. The rest falls into place around it like a cat that’s finally found the right cushion. -> end ; grow:3
> Try it the proper way once more => It’s beautiful. And useless. You bow to the window and go back to crooked. A customer inside bows as well. -> end ; grow:2 ; happy+4`},
{id:'lostmove',stage:'spark',when:'clicked.fight',t:'That One Second',i:'🩹',p:'Awake, staring at the ceiling',d:'The fight’s over. Not in your head.',b:`
# ceiling
It’s always the same second. Your enemy’s left foot turns outwards. It turned BEFORE the attack. You saw it, and you only know now that you did.
> Get up and act it out => You play both of you, in your nightclothes, until dawn. In the end you win. In the end you win every time. -> end ; grow:3
> Tell somebody about it => Halfway through the telling you stop. “The foot,” you say. “It was the foot.” They nod kindly. They didn’t get a word. You did. -> end ; grow:2 ; heal+4`},
{id:'scar',stage:'spark',when:'clicked.fight',t:'What the Bandage Knows',i:'🩹',p:'The hospital roof',d:'You’ve got to keep still. That’s what gives you the idea.',b:`
# roof
You can’t lift your arm. So you do it without the arm. It’s only meant as a joke, to pass the time between two spoons of soup.
It works better.
> Practise it until the nurse comes => She stands in the door with the tray. “I never saw that,” says the nurse. “Do it again.” -> end ; grow:3 ; happy+3
> Keep still, and do it only in your head => Three weeks, just thinking. When the bandage comes off, your arm already knows. -> end ; grow:2 ; hp+6`},
{id:'gift',stage:'spark',when:'gifted.body/gifted.nature/gifted.chakra/gifted.jutsu/gifted.path',t:'Too Easy',i:'✨',p:'The edge of the training ground',a:[8,40],w:{M:'mate'},d:'{^M} has been working on this for a year. You’ve just done it in passing.',b:`
# edge @M
It’s very quiet. {^M} looks at the spot where it happened, and then at you. “How,” says {M}, “did you do that?”
You don’t know. That’s the awful thing about it.
> Find out, together => You take it apart, very slowly, until you understand it yourself. {^M} can do it by evening. And you can do it twice as well. -> end ; grow:3 ; bond:M+6
> “Luck,” you say => {^M} knows it isn’t. But {M.he} grins and punches you on the arm. “Then be lucky again,” says {M}. You are. -> end ; grow:2 ; bond:M+3`}]);
})();
