/* ---------- Your own jutsu: the scenes (invent-scenes.js) ----------
   stage: idea (it's in your head), trial (you try it), flaw (it goes wrong and you want to know why), proof (the last test), teach (somebody learns it from you).
   Every way out needs work: (it moves on) or slip: (it goes wrong). Conditions: idea.fire, idea.blade, idea.hit, idea.B, idea.left (somebody else began it), tries.3.
   Words: {idea}, {aim}, {nth} year, {whose} idea it was, and {jutsu} in teach. The format is in docs/engine.md, section “invention”. */
(function(){
var K={invention:{},lesson:{}};function I(id,title,scenes){K.invention[id]={title:title,scenes:scenes};}

I('own_idea','The idea',[
{id:'soup',stage:'idea',t:'It Was in the Soup',i:'🍜',p:'The noodle stand, last seat',d:'You’ve stopped eating.',b:`
# soup
You’ve been stirring for ten minutes. The noodles go one way, the soup goes the other, and suddenly it’s there: {idea} {aim}. You know exactly what it looks like. You have no idea how it works.
“Is something wrong with it?” asks the cook.
> Draw it on the counter in soy sauce => He looks at it for a long time. “That’ll be extra,” he says, and then he copies it onto the back of the bill for you. -> end ; work:2 ; log:You had an idea in a bowl of soup.
> “No. It’s perfect,” and run => You’ve forgotten to pay. You go back. By then half of it’s gone from your head, but it’s the better half. -> end ; work:1 ; ryo-60 ; log:You had an idea in a bowl of soup.`},
{id:'night',stage:'idea',t:'Four in the Morning',i:'🕯️',p:'Your bed, then the floor',d:'You can’t sleep, and you know why.',b:`
# night
At four in the morning you’re wide awake and know how to make {idea}. By five you’ve covered three sheets of paper. By six you can’t read the first one any more.
> Get everything down before it’s light => On sheet seven it says, in very big letters: “ONLY BACKWARDS!” You’ll have to find out what you meant. -> end ; work:2 ; happy+3
> Go outside and try the first bit at once => In your socks, in the yard. Something happens. It’s small, and it frightens a cat, but it happens. -> end ; work:2 ; hp-3
> Sleep on it => In the morning there’s only one sentence left. It’s a good sentence. -> end ; work:1 ; heal+3`},
{id:'sensei',stage:'idea',t:'“And What’s That For?”',i:'🥋',p:'Training ground, after everybody else has gone',w:{M:'sensei'},d:'{^M} has found your drawing.',b:`
# paper @M
{^M} is holding a piece of paper that fell out of your pocket. There’s a drawing of {idea} on it, with eleven arrows. {^M.he} turns it round. Then round again.
“And what’s that for?”
> “{^aim}.” => {^M} doesn’t laugh. {^M.he} takes a pencil and crosses out seven of the arrows. “Start with four,” {M.he} says. “The rest is showing off.” -> end ; work:2 ; bond:M+4
> “It’s a duck” => “It’s a good duck,” says {M}, and gives it back. “Ducks need strong legs. Think about where it stands before you think about where it flies.” It takes you all evening to notice that this was help. -> end ; work:2 ; bond:M+3 ; happy+4`},
{id:'home',stage:'idea',t:'On the Kitchen Table',i:'🫖',p:'At home',w:{M:'parent'},d:'You need something to show it with.',b:`
# table @M
You want to explain {idea} to {M}, and for that you need the teapot, four cups and the good tablecloth. {^M.he} watches the tablecloth and not you.
“So this cup’s you,” says {M}. “And the teapot?”
> “The teapot’s the enemy” => {^M} pushes the teapot a hand further away. “Now he’s awake,” {M.he} says. You look at it. {^M.he}’s right. Nobody stands as close as that, except a teapot. -> end ; work:2 ; bond:M+4
> “The teapot’s me” => You both look at the teapot. “You’ve always been round,” {M.he} says, and pours. It’s the first time you’ve explained it to anybody, and now it’s a bit more real. -> end ; work:1 ; bond:M+5 ; happy+4`},
{id:'mate',stage:'idea',t:'A Terrible Idea',i:'🪜',p:'The roof of the Academy',a:[8,40],w:{M:'mate'},d:'{^M} wants to know why you’re grinning.',b:`
# roof @M
“That’s a terrible idea,” says {M} when you’ve finished. {^M.he} thinks about it. “When do we start?”
> “Now” => {^M} holds the lantern. You hold everything else. By midnight you’ve worked out what {idea} is not: loud, green, or sticky. -> end ; work:2 ; bond:M+5
> “You really think it’s terrible?” => “Nobody’s ever done it,” says {M}. “Everybody will say it can’t be done. That’s terrible for them.” -> end ; work:1 ; bond:M+4 ; happy+5`},
{id:'minato',stage:'idea',t:'Three Years for a Ball',i:'🌀',p:'The roof of the Hokage building',when:'village.konoha&met.minato_namikaze',w:{T:'minato_namikaze'},d:'He’s the only one who knows how long this takes.',b:`
# roof @T
{^T} has a cup of tea in one hand. In the other one something small and blue is turning, and it doesn’t make a sound. “Three years,” he says. “The first one it only made my hair stand up.” It still does that, but you don’t mention it.
> Show him your notes on {idea} => He reads them twice, the second time very fast. Then he puts his finger on the place where you’ve cheated. “Here you wrote ‘somehow’,” he says. “That ‘somehow’ is your first year.” -> end ; work:2 ; bond:T+4
> Ask what he’d do differently => “Tell somebody earlier,” he says. “I hid it from Kushina for a year. She knew after two days. There were holes in all the pillows.” -> end ; work:1 ; bond:T+6 ; happy+4`},
{id:'jiraiya',stage:'idea',t:'Research',i:'📔',p:'A bench with a view of the bath house',when:'met.jiraiya&age.18',w:{T:'jiraiya'},d:'He says he’s working, too.',b:`
# bench @T
“An inventor!” says {T}, and shuts his notebook very quickly. “Sit down. Not there, you’re blocking the view. Of the mountains.” He listens to {idea} from beginning to end, and at some point he stops pretending.
“And what do you do when it goes wrong in your hands?”
> “Let go?” => “Throw it,” he says. “Away from the bath house. Remember that and you’ll live to be fifty.” He draws you a stance on the last free page, between two chapters. -> end ; work:2 ; bond:T+4
> “It won’t go wrong” => He laughs until he has to hold on to the bench. Then he pays for your dinner. “I need you alive,” he says. “That line’s going in the book.” -> end ; work:1 ; bond:T+6 ; happy+4`},
{id:'mind',stage:'idea',t:'What Does Nobody Look At?',i:'🌀',p:'The market',when:'idea.mind',d:'For an illusion you need people.',b:`
# market
{^idea}: you need to know what people don’t look at. So you sit at the market for a whole day and watch. They look at prices, at fish, at each other’s shoes. Nobody has looked up since this morning.
> Hang a red umbrella over the street => It takes four hours until somebody notices. A child, of course. “It’s been there all day,” you say, and the mother says no, it hasn’t. There’s your jutsu. -> end ; work:2 ; happy+3
> Ask the fishmonger what he never looks at => “The left scale,” he says at once, and goes red. You learn something about people today, and something about fish. -> end ; work:1 ; stat:perception+1`}]);

I('own_trial','Trying it out',[
{id:'wall',stage:'trial',when:'idea.hit/idea.hold/idea.guard',t:'The Neighbour’s Wall',i:'🧱',p:'Behind your house',d:'It’s the {nth} year. It ought to be able to do something by now.',b:`
# wall
You’ve drawn a chalk circle on the back wall of the shed. In front of it you, in your oldest clothes. {^idea}. Breathe in.
> Slowly, step by step -> good / bad ; test:chakra_control|42
> With everything you’ve got -> good / bad ; test:ninjutsu|48
# good
It’s crooked, it hums, and it’s gone after two breaths. But there’s something inside the chalk circle that wasn’t there before: a mark exactly as big as your fist. And you weren’t touching the wall.
> Draw a smaller circle -> end ; work:3 ; log:Your own jutsu left a mark for the first time.
# bad
It works perfectly, only behind you. The shed has a window now. The neighbour leans out of his own. “I’ve wanted one there for years,” he says slowly.
> Pay for the frame => You also buy him the glass. While you’re holding it for him you work out which foot was wrong. -> end ; slip:1 ; ryo-150
> Look for what you did wrong => You find it after dark, with a lantern: it was the breath, not the hands. That’s worth a window. -> end ; work:1 ; hp-6`},
{id:'mate',stage:'trial',t:'{^M} Holds the Bucket',i:'🪣',p:'The river, where nobody lives',a:[8,45],w:{M:'mate'},d:'Somebody has to stand next to it.',b:`
# river @M
“What’s the bucket for?” asks {M}.
“For afterwards,” you say.
{^M.he} looks at the bucket. {^M.he} looks at you. {^M.he} goes and gets a second bucket.
> “Ready?” -> good / wet ; test:intelligence|44
> Let {M} count you in -> good / wet ; test:willpower|44
# good
On “two” it’s there: {idea}, as real as the river. It holds until {M} says “Whoa!”, and then it bursts like a soap bubble. “It heard me!” says {M}.
> Do it again, quietly => {^M} holds {M.his} breath for so long that you have to fetch {M.him} out of the reeds. But it holds longer, too. -> end ; work:3 ; bond:M+5
# wet
Afterwards both buckets are empty and you’re both sitting in the river. {^M} takes a small fish out of {M.his} sleeve. “I think,” {M.he} says, “it’s the left hand. Your left hand always gets there late. With everything, by the way.”
> “With everything?” => It’s true. It’s even true when you eat. You practise with the left hand until it gets dark. -> end ; work:1 ; bond:M+6 ; hp-4
> Throw the fish back and go home => You sneeze for a week. -> end ; slip:1 ; bond:M+3 ; hp-6`},
{id:'fire',stage:'trial',t:'No Eyebrows',i:'🔥',p:'The quarry',when:'idea.fire/idea.lightning',d:'There’s nothing here that can burn. Except you.',b:`
# quarry
The good thing about a quarry is that stone doesn’t burn. You’ve thought about everything: sand, water, short sleeves. You haven’t thought about your eyebrows.
> Small, very small -> good / bad ; test:chakra_control|40
> The way it’s supposed to look -> good / bad ; test:ninjutsu|50
# good
{^idea}. It stands in the air in front of you, and for a moment it’s completely quiet. Then you smell something. That’s you.
> Rub some soot on the gaps and go home => Everybody looks at you as if you were surprised. You are. -> end ; work:3 ; hp-3 ; log:Your own jutsu cost you both eyebrows.
# bad
It comes, it’s far too big, and it’s heading home. To you.
> Drop flat => It passes over you and scorches a line into the rock, as straight as a ruler. You’ll come back and measure that line. Not today. -> end ; work:1 ; wound:singed hands|1|10
> Hold on to it => You hold it. That was the wrong idea, but nobody can say you didn’t finish it. -> end ; slip:1 ; wound:burned hands|1|16`},
{id:'waterwind',stage:'trial',t:'The Weather Was Different',i:'🌬️',p:'The hill with the washing lines',when:'idea.water/idea.wind',d:'Today there’s a breeze.',b:`
# hill
Yesterday it nearly worked. Today it’s windy, and {idea} takes that personally. The washing of half the village is hanging on this hill.
> Work with the breeze, not against it -> good / bad ; test:perception|42
> Wait for the lull, then quickly -> good / bad ; test:speed|44
# good
It leans on the weather like somebody leaning on a door, and the door opens. All the sheets on the hill lift at the same time and lie down again. You could have cried. You did cry a bit. It’s the wind.
> Hang up the two that came down -> end ; work:3 ; happy+4
# bad
The washing of half the village is now hanging in the trees of the other half. In front of you there’s a very small old woman with a peg in her mouth.
> Climb trees until it’s dark => She stands below and points. By the ninth tree she’s told you that wind never comes alone, there’s always a second one behind it. She’s been hanging up washing for sixty years. You write it down. -> end ; work:1 ; standing+1
> Run => You’ll have to do it somewhere else from now on, and begin again with the stance. -> end ; slip:1 ; rep-1`},
{id:'earthbody',stage:'trial',t:'A Hole in the Ground',i:'🕳️',p:'A field that belongs to nobody',when:'idea.earth/idea.body',d:'You’ve brought a shovel, for afterwards.',b:`
# field
A mole is watching you. You’ve been here since six, and so far you’ve impressed neither the field nor the mole.
> Once more, from the hips -> good / bad ; test:taijutsu|44
> Once more, but think first -> good / bad ; test:stamina|42
# good
This time it doesn’t come out of your arms. It comes from below, goes through you as if you were a door, and the ground says “whump”. When the dust has gone there’s a hollow as wide as a cart. The mole’s sitting in the middle of it.
> Bow to the mole => It goes away without a word. You’re sure it was impressed. -> end ; work:3
# bad
It goes through you as if you were a door that was shut.
> Lie there and look at the sky => From down here you can see it: you were leaning back, afraid of your own jutsu. You laugh, and that hurts. -> end ; work:1 ; wound:bruised ribs|1|10
> Up, and again at once => And again. And again. In the evening you can’t lift the shovel. -> end ; slip:1 ; wound:a pulled shoulder|1|12`},
{id:'guinea',stage:'trial',t:'Somebody Has to Hold Still',i:'🐟',p:'The healers’ back room',when:'idea.mend',d:'You can’t learn to heal on a wall.',b:`
# room
You begin with a carp that has a torn fin. It’s the third week. The carp’s name is Boss by now, and he looks at you as if he were paying for this.
> A thin stream, for a long time -> good / bad ; test:chakra_control|42
> Try it on your own finger first -> good / bad ; test:stamina|40
# good
The edges grow towards each other, slowly, like two people who’ve had a quarrel. Then the fin’s whole. Boss swims one lap round the bucket and splashes you in the face.
> Take him back to the river => He doesn’t look round. That’s how you know he’s well. -> end ; work:3 ; happy+4 ; log:You healed a carp called Boss with your own jutsu.
# bad
Now the finger’s asleep. All of it, up to the elbow. Boss blows a bubble.
> Write down exactly what you did => Asleep isn’t healed. But somebody who has to be stitched up would give a lot for an arm that’s asleep. You keep the page. -> end ; work:1 ; hp-3
> Shake it until it comes back => It comes back at supper, all at once, and so does the soup. -> end ; slip:1 ; hp-5`},
{id:'mind',stage:'trial',t:'It’s Raining in Here',i:'🌧️',p:'The common room',when:'idea.mind',w:{M:'friend'},d:'{^M} has said yes. {^M.he} doesn’t know to what.',b:`
# room @M
“Do I have to do anything?” asks {M}.
“Just sit there and tell me what you see.”
> Begin with something small: a drop -> good / bad ; test:genjutsu|44
> Begin with something nice: the sea -> good / bad ; test:intelligence|46
# good
{^M} looks at the ceiling. Then {M.he} holds out {M.his} hand, palm up. Then {M.he} moves {M.his} chair a bit to the left. “You ought to get that looked at,” {M.he} says. There’s nothing wrong with the ceiling.
> Tell {M.him} => {^M} touches {M.his} hair. It’s dry. {^M.he} makes you do it four more times and wants an umbrella for the last one. -> end ; work:3 ; bond:M+4
# bad
“I see you,” says {M} politely. “You’re making a face like somebody with toothache.”
> Ask what the face looks like => {^M} shows you. If you can see it coming, so can everybody else. From now on you practise in front of the mirror. -> end ; work:1 ; bond:M+4
> Try harder => Now you’ve both got a headache. {^M} makes tea. -> end ; slip:1 ; bond:M+2 ; hp-4`},
{id:'dog',stage:'trial',t:'An Old Dog',i:'🐕',p:'Under the bridge',when:'idea.mend',d:'He’s been limping since the spring.',b:`
# bridge
The dog under the bridge belongs to nobody. He lets you come exactly as far as the sausage. While he’s eating you’ve got both hands free, and one sausage lasts about a minute.
> Straight to the paw -> good / bad ; test:speed|42
> Wait until he puts his head on your knee -> good / bad ; test:willpower|42
# good
He stops chewing. He looks at his paw. He puts it down, first a little, then with all his weight. Then he runs three times round the pillar like a very young dog and steals the second sausage.
> Let him => From now on he’s waiting at the bridge every morning. You bring two. -> end ; work:3 ; happy+6 ; log:You healed the old dog under the bridge.
# bad
He licks your hand. That’s what it looks like when somebody feels sorry for you.
> Come back tomorrow, with a bigger sausage => It takes eleven sausages. After the eleventh you know where the pain really sits: in the shoulder. You’d been working on the wrong end. -> end ; work:1 ; ryo-80
> Force it => He yelps and you both jump. He comes back. You’re ashamed for a good deal longer. -> end ; slip:1 ; happy-5`},
{id:'steps',stage:'trial',t:'Against the Milk Boy',i:'🥛',p:'The long steps behind the temple',when:'idea.spur',d:'Two hundred and twelve steps. He does them every morning.',b:`
# steps
The milk boy is nine, carries two cans and has never been overtaken. “Go on, then,” he says. You’ve got {idea}. He’s got milk.
> On the first step -> good / bad ; test:speed|44
> Save it for the last fifty -> good / bad ; test:stamina|42
# good
The steps get slow. All two hundred and twelve of them. You’ve got time to look at each one, and at the top you’ve got time to sit down. When he arrives he hasn’t spilled a drop. “That was cheating,” he says. “Show me.”
> “When you’re older” -> end ; work:3 ; happy+5 ; log:You overtook the milk boy.
# bad
Your legs are faster than you are. They arrive. You come a bit later, mostly on your stomach.
> Lie there and count the steps you missed => Nineteen. All of them on the left. That’s a mistake you can work with. -> end ; work:1 ; wound:grazed knees|1|5
> Drink a glass of milk and give up for today => It’s good milk. -> end ; slip:1 ; hp-4`},
{id:'rainy',stage:'trial',t:'Ninety-Nine Times',i:'🌧️',p:'The shed. It’s raining outside, and a bit inside, too',d:'Today you’re counting.',b:`
# shed
You’ve decided not to go home before you’ve done it a hundred times. Around forty it stopped being fun. Around seventy you began to talk to the rake.
> Sixty more, exactly alike -> good / bad ; test:stamina|44
> Change one tiny thing each time -> good / bad ; test:intelligence|44
# good
The ninety-ninth time you’re thinking about supper, and there it is: {idea}. It just comes, as if it had been waiting for you to stop staring.
> Do the hundredth all the same => A hundred is a hundred. The rake falls over. You take it as applause. -> end ; work:3 ; happy+4
# bad
The hundredth time is worse than the first. The rake says nothing, but you know what it’s thinking.
> Hang up your jacket and look at the list => You made a stroke for every try, and the good ones all have a wet corner: that was when you were standing by the hole in the roof. You need more room above you. -> end ; work:1 ; hp-3
> Kick the rake => It hits back. -> end ; slip:1 ; hp-6`},
{id:'left',stage:'trial',t:'In Somebody Else’s Handwriting',i:'📓',p:'The bottom drawer',when:'idea.left',d:'{whose} never finished it.',b:`
# drawer
The notes are tied up with kitchen string. {^idea}, on forty pages, in {whose}’s handwriting. In the margin it says “no”, “no”, “NO!”, and on the last page, quite small: “perhaps like this.”
> Do exactly what it says on the last page -> good / bad ; test:intelligence|42
> Begin again from page one => You find the mistakes in the same places. After page thirty you know what {whose} looked like while writing this. You’ve got the same crease between your eyebrows. -> end ; work:2 ; heal+4
# good
Perhaps like this. Exactly like this. It stands there for one breath, and you’re the first person who has ever seen it.
> Write “yes” in the margin -> end ; work:3 ; happy+5 ; log:You tried the last page of {whose}’s notes, and it was right.
# bad
Perhaps not like this. But now you know why there’s a burn mark on page forty.
> Write “no” in the margin, right under the others => It looks good there. Like a conversation. -> end ; work:1 ; hp-5`},
{id:'guy',stage:'trial',t:'Louder!',i:'🌅',p:'Training ground nine, sunrise',when:'village.konoha&met.might_guy&idea.body',w:{T:'might_guy'},d:'He has heard you’re inventing something. Everybody has heard that he has heard.',b:`
# ground @T
“A MOVE OF YOUR OWN!” {^T} has tears in his eyes, and you haven’t shown him anything yet. “Show me! No. Show the SUN!”
> Show the sun -> good / bad ; test:taijutsu|46
> Ask him to stand still for once and look => He stands still. It’s almost uncanny. “You think about the end while you’re at the beginning,” he says, very quietly. “Your knee gives it away.” Then he can’t hold it any longer and does a handstand. -> end ; work:2 ; bond:T+5
# good
Something cracks, and it’s the air. {^T} says nothing for a whole second. Then he takes off a leg weight and gives it to you like a flower. You go a hand deep into the ground with it.
> Climb out and say thank you -> end ; work:3 ; bond:T+6
# bad
You fall over your own foot. “MAGNIFICENT!” shouts {T}. “I fell over mine for ELEVEN YEARS!”
> Again => Until noon you fall in the same place. At noon you don’t. -> end ; work:1 ; bond:T+5 ; hp-6`}]);

I('own_flaw','What’s missing',[
{id:'wait',stage:'flaw',t:'Leave It Alone',i:'🎣',p:'The pond',d:'You’ve promised yourself not to think about it.',b:`
# pond
You’ve gone fishing so as not to think about {idea}. The float goes up. The float goes down. The float goes up a tiny bit later than it should. You stop breathing.
> Watch the float => It’s waiting for the line. Of course. Yours isn’t waiting for anything. You leave the rod, the fish and one shoe. -> end ; work:2 ; happy+3
> Really fish, on purpose => You catch two. It’s the first evening in months that you’ve slept through. The answer’s there at breakfast, between the rice and the pickles. -> end ; work:2 ; heal+5`},
{id:'crash',stage:'flaw',t:'It Went off in Your Hands',i:'🩹',p:'The hospital, bed by the window',when:'idea.hurt',d:'You remember the beginning very well.',b:`
# bed
You wake up with both hands in bandages as thick as loaves of bread. “What was it supposed to be?” asks the medic, and writes down “{idea}” without moving a muscle. She’s heard worse.
> Go through it in your head, again and again -> found / tired ; test:intelligence|42
> Heal first, properly => Four weeks without seals. On the last day you notice that you’ve been doing it with your shoulders the whole time, and that you don’t need your shoulders. -> end ; work:1 ; wound:burned palms|1|6
# found
In the third night you’ve got it. You can’t write it down, so you tell it to the medic. She writes it on your bandage. “Then you’ll have to keep that one,” she says.
> Keep the bandage -> end ; work:2 ; wound:burned palms|1|8 ; log:The answer was written on your bandage.
# tired
You go through it so often that in the end you know the mistake by heart, and not the right way.
> Turn over and sleep -> end ; slip:1 ; wound:burned palms|1|10`},
{id:'parent',stage:'flaw',t:'{^M} Has Been Watching',i:'🪟',p:'The yard behind the house',w:{M:'parent'},d:'From the kitchen window, for weeks.',b:`
# yard @M
Nearly. Again only nearly. {^M} comes out with a towel over {M.his} shoulder and sits down on the step. “May I say something, or will you be cross?”
> “Say it” => “You stop just before the end,” says {M}. “You did that when you learned to walk, too. One step before my hands you always sat down.” You try it without sitting down. It’s that. It really is that. -> end ; work:2 ; bond:M+6
> “I’ll be cross” => “Good,” says {M}, and says it all the same. You’re cross until evening. Then you go outside in the dark where nobody can see it, and try. -> end ; work:2 ; bond:M+3
> Do it once more in front of {M.him} -> show / fall ; test:willpower|45
# show @M
It doesn’t quite work, but {M} gets up from the step without noticing it. “Oh,” {M.he} says. That’s the best thing anybody has said about it.
> Bow -> end ; work:2 ; bond:M+4 ; happy+4
# fall @M
The towel’s needed. So is the ointment.
> Hold still => {^M} doesn’t say “I told you so.” {^M.he} says it with the ointment. -> end ; slip:1 ; bond:M+3 ; hp-8`},
{id:'rival',stage:'flaw',t:'Who’s Been Laughing',i:'😏',p:'The fence at the training ground',a:[8,60],w:{M:'foe'},d:'Of all people.',b:`
# fence @M
{^M} is sitting on the fence. How long {M.he}’s been there you don’t know. Long enough. “{^idea},” says {M}. “So that’s what it was meant to be.”
> “Do you know what’s wrong, or do you only want to laugh?” => {^M} thinks about it. “Both,” {M.he} says, and tells you. It’s an insult from beginning to end, and every word of it is right. -> end ; work:2 ; bond:M+4
> Aim it a bit nearer to the fence -> hit / miss ; test:ninjutsu|46
# hit @M
It goes past the fence, and the fence goes with it. {^M} is standing in the grass with {M.his} arms folded. “Better,” {M.he} says. It costs {M.him} a lot.
> “Thanks” -> end ; work:2 ; bond:M+3 ; happy+4
# miss @M
It fizzles out half way like a wet match. {^M} claps, very slowly.
> Go home => You know now what you look like when it doesn’t work. That helps nobody. -> end ; slip:1 ; happy-4`},
{id:'kakashi',stage:'flaw',t:'What You Don’t See',i:'⚡',p:'A tree, about half way up',when:'met.kakashi_hatake&village.konoha',w:{T:'kakashi_hatake'},d:'He invented one, too. It nearly killed him.',b:`
# tree @T
“Mine worked at once,” says {T}. He’s looking at his book. “I was very proud. I ran so fast that I couldn’t see what was coming from the side.” He turns a page that he hasn’t read. “Somebody else had to see it for me.”
> “So what’s wrong with mine?” => “I’ve been standing next to you since you started,” he says. You turn round. He has. “That,” says {T}. You take out half of the strength and put in one look to the side, and suddenly it holds. -> end ; work:2 ; bond:T+5
> Say nothing and sit down on the branch below => He reads you a page aloud. It’s awful. When you go home the thing in your chest is looser, and next morning so are your hands. -> end ; work:1 ; bond:T+7 ; heal+5`},
{id:'medic',stage:'flaw',t:'Who Let You Do This?',i:'💥',p:'Her office. The desk is new',when:'village.konoha&met.tsunade_senju',w:{T:'tsunade_senju'},d:'She’s read your file. It has got thick.',b:`
# desk @T
“Three visits,” says {T}, “and every time it says ‘training accident’.” She takes your wrist, turns it over and presses. You see stars. “There. All of it goes through here. Do that ten more times and you’ll be eating soup with your feet.”
> “How would you do it?” => She takes your pencil and draws your own arm for you, with a road that goes round the wrist. It takes her a minute. You’d been looking for it for a year. -> end ; work:2 ; bond:T+4 ; hp+5
> “It’s nearly finished” => “So’s your wrist.” She sends you home for a month with a bandage that you can’t get off. It turns out that it’s much better with a stiff wrist. You decide not to tell her. -> end ; work:1 ; bond:T+3 ; wound:a sprained wrist|1|3`},
{id:'child',stage:'flaw',t:'Asked by Somebody Small',i:'🧒',p:'At home',a:[20,90],w:{M:'kid'},ages:{M:[4,12]},d:'{^M} has a question.',b:`
# floor @M
“Why do you do the end first?” asks {M}. {^M.he}’s lying on the floor, drawing.
“I don’t do the end first.”
{^M} holds up the drawing. It’s you, with {idea}. You’re doing the end first.
> Look at it for a very long time => You ask whether you may keep the drawing. It costs you two sweets. It’s worth years. -> end ; work:3 ; bond:M+5 ; log:{^M} drew what was wrong with your jutsu.
> “Show me how you’d do it” => {^M} jumps up, waves both arms and makes a noise like a kettle. Everything about it is wrong except the order. -> end ; work:2 ; bond:M+7 ; happy+5`},
{id:'tower',stage:'flaw',t:'Page by Page',i:'📚',p:'The archive, second cellar',d:'Somebody must have tried this before.',b:`
# cellar
Somebody has. A hundred years ago somebody wrote about something very like {idea}. The last sentence is: “Tomorrow I shall try it with the window open.” After that there are only empty pages.
> Find out what happened to them -> found / dust ; test:intelligence|44
> Open the window => A joke, really. But you try it outside, with a lot of air on all sides, and it’s calmer at once. It needed room. -> end ; work:2
# found
They became a baker. The bakery’s still there. Above the oven there’s a round black mark, and the great-granddaughter knows exactly how that got there: “You mustn’t shut it in, he always said.”
> Buy bread and run -> end ; work:3 ; ryo-20 ; log:A baker’s great-grandfather had tried your jutsu before you.
# dust
You sneeze for three days and find a recipe for glue.
> Put the book back -> end ; slip:1`}]);

I('own_proof','The last test',[
{id:'spar',stage:'proof',t:'Against Somebody Who Hits Back',i:'🥊',p:'Training ground, no spectators',a:[8,70],w:{M:'mate'},when:'!idea.mend',d:'{^M} has said that {M.he} won’t hold back.',b:`
# ring @M
“I won’t hold back,” says {M}.
“You mustn’t.”
“I just want you to know that I like you.” Then {M.he} comes.
> Wait until the last moment -> yes / no ; test:perception|46
> Now -> yes / no ; test:speed|48
# yes @M
There’s no moment in which you do it. It’s simply there: {idea}. When it’s over, {M} is sitting on the ground, looking at {M.his} own hands. “I had you,” {M.he} says. “I really had you.” Then {M.he} begins to grin.
> Help {M.him} up -> end ; work:1 ; bond:M+6 ; happy+8 ; log:You did it for the first time against somebody who hit back.
# no @M
It came. Just a bit too late, and by then you were already lying down. {^M} holds out {M.his} hand. “It was there, though,” {M.he} says. “I saw it. It scared me.”
> Take the hand -> end ; slip:1 ; bond:M+5 ; hp-10`},
{id:'road',stage:'proof',t:'The Road by the Mill',i:'🌾',p:'On the way home',a:[13,90],when:'!idea.mend&!village.none',d:'You hadn’t planned it.',b:`
# mill
Three men with sticks, one miller, one cart. They haven’t noticed you yet. You’re tired, it’s getting dark, and you’ve only ever done it on a wall.
> Now or never -> yes / no ; test:willpower|46
> The way you’ve practised it, step by step -> yes / no ; test:chakra_control|46
# yes
You’d thought it would be louder. {^idea}, and then three men are standing in a field without sticks, wondering how that happened. The miller looks at you. “What was that?” he asks. You haven’t got a name for it yet.
> “Mine” => He gives you a sack of flour. You carry it all the way home and don’t notice the weight. -> end ; work:1 ; rep+2 ; happy+6 ; log:Three men at the mill were the first to meet your jutsu.
# no
It doesn’t come. So you do it the old way, with elbows. It works, but afterwards one of your fingers points in the wrong direction.
> Load the miller’s cart with nine fingers -> end ; slip:1 ; rep+1 ; wound:a broken finger|1|8`},
{id:'ward',stage:'proof',t:'Not a Carp',i:'🏥',p:'The ward, late',when:'idea.mend',a:[10,90],d:'This time it’s a person.',b:`
# ward
A boy, perhaps ten, has fallen off a roof. The medics have got three others who are worse. “You there,” says one of them without looking. “You can do something, can’t you?”
> Breathe out, then begin -> yes / no ; test:chakra_control|46
> Ask him what he wanted on the roof, and begin -> yes / no ; test:intelligence|44
# yes
“There was a cat,” he says. And then: “That tickles.” When the medic comes back he’s sitting there, moving his toes. She looks at his leg. She looks at you. She gets a chair and sits down.
> “Can I go now? The cat’s still up there” => You fetch the cat down yourself. -> end ; work:1 ; rep+3 ; happy+8 ; log:The first person you healed with your own jutsu wanted to save a cat.
# no
It won’t come. You hold his hand until somebody has time, and that’s not nothing. But it isn’t what you wanted to do.
> Stay until he’s asleep -> end ; slip:1 ; trauma+2`},
{id:'sensei',stage:'proof',t:'Show Me',i:'🍃',p:'Where you had your very first lesson',w:{M:'sensei'},d:'{^M} has brought nothing. No kunai, no advice.',b:`
# ground @M
“Show me,” says {M}. That’s all. {^M.he} stands where {M.he} stood on the first day, and you stand where you stood. You’ve got taller. Or {M.he}’s got smaller.
> Show {M.him} -> yes / no ; test:ninjutsu|46
> Bow first, then show {M.him} -> yes / no ; test:willpower|46
# yes @M
Afterwards a few leaves come down that had nothing to do with it. {^M} watches them until the last one is on the ground. “I don’t know that one,” {M.he} says. It takes you a moment to understand that nobody has ever said anything nicer to you.
> “Shall I teach it to you?” => “Next year,” says {M}. “Let me be old first.” But {M.he} tries the first seal behind {M.his} back. You can see it. -> end ; work:1 ; bond:M+8 ; happy+8 ; log:You showed {M} something {M.he} didn’t know.
# no @M
It goes out like a candle. {^M} nods. “It’s good,” {M.he} says. “You’re only trying to be good at the same time. One of you is in the way.”
> Sit down and laugh -> end ; slip:1 ; bond:M+4`},
{id:'alone',stage:'proof',t:'Nobody’s Looking',i:'🌄',p:'A clearing, very early',d:'No chalk, no buckets, no witnesses.',b:`
# clearing
It’s the {nth} year. You’ve burned three shirts, got used to being laughed at and filled a drawer. Fog between the trees. You put down the notes. You don’t look at them.
> Do it -> yes / no ; test:willpower|44
> Do it with your eyes shut -> yes / no ; test:chakra_control|46
# yes
{^idea}. It’s there, all of it, and it does what you want. It goes when you want it to go. Then it’s so quiet that you can hear the drops falling from the branches. You say “Ha!” quite softly, and then again, not softly.
> Do it once more, because it’s so beautiful -> end ; work:1 ; happy+10 ; log:On a foggy morning it worked.
# no
Nearly. Nearly’s the worst word there is. You pick up the notes, and one page is missing. It’s stuck to your boot.
> Read what’s on it => “Don’t hurry,” it says. In your own handwriting. -> end ; slip:1 ; hp-6`}]);

I('own_teach','Your jutsu, somebody else’s hands',[
{id:'first',stage:'teach',t:'“How Did You Do That?”',i:'🥋',p:'Your old practice wall',w:{T:'pupil'},d:'You know every mistake that’s possible here. You made them all.',b:`
# wall @T
{^T} is standing in front of the wall where it all began. You can still see the marks. “{jutsu},” says {T}, a bit too carefully, as if it could break. “From the beginning, please.”
> From the beginning, with all the accidents => It takes all day, because {T} wants to hear the one with the shed twice. In the evening {T.he} can do it. Not like you. Like {T.him}. -> end ; work:1 ; bond:T+8 ; happy+5
> Put your hands over {T.his} hands => You don’t explain anything. You just do it slowly, with four hands. The third time you let go, and {T} doesn’t notice. -> end ; work:1 ; bond:T+9 ; happy+4`},
{id:'wrong',stage:'teach',t:'You’re Doing It Wrong',i:'🙃',p:'The training ground',w:{T:'pupil'},d:'{^T} has a suggestion.',b:`
# ground @T
“Why the third seal?” asks {T}.
“Because that’s how it goes.”
“But what’s it for?”
You open your mouth. You invented {jutsu}. You have no idea what the third seal’s for.
> “Leave it out” => {^T.he} leaves it out. It works. You go very quiet, and then you leave it out as well. -> end ; work:1 ; bond:T+7 ; happy+5
> “It’s for luck” => {^T} writes it down: third seal, luck. That’s how it’ll be taught in a hundred years. -> end ; work:1 ; bond:T+6 ; happy+6`},
{id:'slow',stage:'teach',t:'It Doesn’t Work',i:'🌧️',p:'Under the only dry tree',w:{T:'pupil'},d:'It’s the eleventh try.',b:`
# tree @T
“I can’t do it,” says {T}, and sits down in the wet grass. “You can do {jutsu} because you’re you.”
> Show {T.him} the scar => “That’s from the fourth try,” you say. “This one’s from the ninth. And here there used to be an eyebrow.” {^T} gets up. The twelfth time something hums. -> end ; work:1 ; bond:T+8 ; hp-1
> Sit down next to {T.him} => For a while you talk about something quite different, about soup, mostly. Then {T} gets up without a word and does it, just like that, and stares at you. “Soup,” you say. -> end ; work:1 ; bond:T+9 ; happy+4`},
{id:'better',stage:'teach',t:'Oh',i:'😮',p:'The yard, just before supper',w:{T:'pupil'},d:'You’d thought it would take weeks.',b:`
# yard @T
You show {T} {jutsu} once, only so that {T.he} knows what it’s supposed to look like. {^T} nods, wipes {T.his} hands on {T.his} trousers and does it. At the first try. Better than you.
“Like that?” asks {T}.
> “Like that” => You go in and tell nobody for three days. Then you tell everybody. -> end ; work:1 ; bond:T+7 ; happy+7
> “Do that again. Slowly.” => {^T} shows you how your own jutsu goes. You take notes. -> end ; work:1 ; bond:T+9 ; happy+3`},
{id:'promise',stage:'teach',t:'One Condition',i:'🤞',p:'The bench outside your house',w:{T:'pupil'},when:'idea.A/idea.S',d:'This one isn’t for showing off.',b:`
# bench @T
“Before I show you {jutsu},” you say, “you have to tell me what you’ll do with it.” {^T} thinks for so long that the tea gets cold. That’s a good sign.
“Not use it,” says {T}. “As long as I can.”
> Get up and begin => It takes until the lamps are lit. The last time it’s perfect, and {T} is frightened of it. That’s a good sign, too. -> end ; work:1 ; bond:T+9
> “And when you can’t any longer?” => “Then I’ll think of the bench,” says {T}. You begin. -> end ; work:1 ; bond:T+10`}]);
/* and the heirs, who find it: a lesson out of a drawer, or from somebody who was there */
K.lesson.own_notes={title:'Out of the drawer',way:['notes'],scenes:[
{id:'coffee',t:'The Stain on Page Nine',i:'📓',p:'The drawer nobody’s allowed to tidy',d:'It’s all in there. More or less.',b:`
# drawer
{^jutsu}, in {whose}’s handwriting, with a tea stain exactly on the most important sentence. You hold it up to the light. You hold it over a candle. In the end you smell it. Barley tea.
> Work out what’s under the stain => It can only be one of three words. The first one breaks a window, the second one does nothing. The third one’s right, and suddenly somebody’s standing behind you who isn’t there. -> end ; teach:4 ; heal+5
> Do the stain as well => You make barley tea, drink half of it and try it like that, with a warm stomach and no hurry. It works. Perhaps the stain was part of it. -> end ; teach:4 ; happy+5`},
{id:'margin',t:'“For Later”',i:'✉️',p:'The attic, under the roof',d:'There’s an envelope between the pages.',b:`
# attic
Between the pages about {jutsu} there’s an envelope. It says “For later”. Inside there’s one line: “If you’re reading this, you’ve skipped page four. Go back.” It’s {whose}’s writing. You did skip page four.
> Go back to page four => Page four’s about how to stand. Only that. You stand there like that for a while, feet like {whose}’s feet, and then the rest is easy. -> end ; teach:4 ; heal+6 ; log:You learned {jutsu} from page four.
> Look whether there are more envelopes => There’s one more, right at the back. “Well done. Now eat something.” -> end ; teach:3 ; heal+8`}]};
K.lesson.own_pupil={title:'From somebody who was there',way:['pupil'],scenes:[
{id:'wall',t:'You Stand Like {whose}',i:'🗣️',p:'An old practice wall',w:{T:'tutor'},d:'{^T} learned it from the one who invented it.',b:`
# wall @T
“{jutsu},” says {T}, and it’s quiet for a moment. “I had to promise that I’d pass it on, if anybody ever came with that nose.” {^T.he} looks at your nose. “Well, then.”
> “What was it like, back then?” => “Loud,” says {T}. “And something was always burning.” {^T.he} shows you {jutsu} the way it was shown to {T.him}: with all the jokes in the right places. -> end ; teach:4 ; bond:T+5 ; heal+4
> Stand in front of the wall => “Other foot,” says {T}, and then has to look away. “That’s what I was told, too. Exactly like that.” -> end ; teach:4 ; bond:T+6`}]};
ENGINE.pack('your own jutsu',K);
})();
