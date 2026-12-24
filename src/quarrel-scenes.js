/* The scenes of the quarrels between villages (quarrel.js). One a year at most, and only while a quarrel is going on: who you are decides which one.
   A Kage writes the letters, a jōnin finds the witnesses, a genin stands at the gate, and a child hears that salt has become expensive. */
ENGINE.define('event','between',{title:'Between two villages',icon:'⚖️',scenes:[

/* ==== 1: the incident ==== */
{id:'spot',t:'Where It Happened',i:'🔎',a:[13,75],again:24,when:'quarrel.1&genin/quarrel.1&chunin&!kage',now:true,pr:60,p:'{^spot}',d:'You’re sent to look at the place before the rain does.',b:`
# place
{^cause}
That’s what the report says. You’re standing at {spot} with the report in your hand, and the place looks like any other place. That’s what’s bad about it.
[cause.courier:The grass is flat where somebody lay. A bird has already moved into the empty letter bag.|cause.envoy:The bed is made. Nobody who’s been dragged out of a window makes the bed first.|cause.child:Somebody has built a little dam in the stream here. It isn’t finished. It’s still holding.|cause.scroll:There’s the kunai, on a cloth, with a number on it. It’s one of yours. It’s also blunt.|cause.well:The border stone is standing very straight. Everything else here has been leaning for a hundred years.|cause.patrol:Four pairs of footprints go into the fog. You count the ones that come out, and then you count again.|cause.couple:On the table there’s a bowl with a mended crack. It’s been mended beautifully.|The ash is up to your ankles. It smells of wood. It ought to smell of burnt rice.]
> Get down on your knees and look properly => You look until your back hurts. -> found / nothing ; test:perception|50
> Ask the old man who’s been watching you the whole time => “I was wondering when somebody would,” he says. -> oldman
> Write down what everybody wants to hear and go home => It’s a neat report. It’s got a guilty party in it, and no question marks. -> end ; quarrel:+12 ; ryo+300 ; keep:neat ; log:You wrote the report about {victim} that everybody wanted.
# found
[culprit.third:There’s a third kind of print. Boots with nails, the kind that merchants’ guards wear. Neither of the two villages buys nails like that.|culprit.us:You find it, and you’d rather not have. It’s a button. You’ve got five of the same kind on your own coat.|There’s a bit of cloth on a thorn, and it’s from {foe}. That would be simple. But it’s been cut off with a knife, very neatly. Somebody was in a hurry to leave, or in a hurry to leave this.]
> Pack it up and take it to the right person => That night two more people know, and neither of them sleeps. -> end ; proof:+1 ; quarrel:-6 ; xp+60 ; log:You found something at {spot} that doesn’t fit.
> ?culprit.us| Put it in your pocket. Say nothing. => It weighs nothing at all. You feel it with every step. -> end ; keep:button ; quarrel:+4 ; trauma+3
# oldman
He’s been mending nets here since before there were villages. “They were in a hurry,” he says. “People who’ve done something they’re proud of aren’t in a hurry.”
> Sit down and help with the net => You’re bad at it. After an hour he tells you which way they went, mostly to get rid of you. -> end ; proof:+1 ; quarrel:-6 ; log:An old man at {spot} told you more than the report did.
> “Which village were they from?” => “They ran like people,” he says, and that’s all you get. -> end ; quarrel:-3
# nothing
Mud. Your own footprints. Then the rain comes, and now it’s only a place.
> Go home and say so => “We don’t know” is a short sentence. It’s surprising how angry it makes people. -> end ; quarrel:-3
> Ask the old man after all => He looks at your knees. “At least you got down on them,” he says. -> oldman`},

{id:'desk1',t:'A Name on Your Desk',i:'📜',a:[16,110],again:9,when:'quarrel.1&kage',now:true,pr:80,p:'Your office',d:'It’s a thin file. The thin ones are worse.',b:`
# desk
{^cause}
Three people are standing in front of your desk, and each of them has got a plan. The first one wants to send flowers, the second one fifty shinobi. The third one hasn’t said anything yet.
> Look at the third one => “I’d like to go there first,” she says. “Before anybody has decided what I’ll find.” -> look
> “Fifty shinobi. To the border. Where they can be seen.” => They can be seen. That works in both directions. -> end ; quarrel:+16 ; rep+2 ; log:You answered {victim}’s case with fifty shinobi at the border.
> Write to {foekage} yourself, tonight => You throw away four beginnings. The fifth is: “I don’t know what happened. Do you?” -> letter
# look
She’s away for nine days. She comes back with a cold and a small box.
> Open the box => [culprit.third:A receipt. Somebody paid for this, in coins from neither village.|culprit.us:A forehead protector. It’s one of yours, and somebody has scratched the sign out of it.|A glove from {foe}. “They dropped it,” she says. “Then they came back for it. Then they saw me.”] -> end ; proof:+1 ; quarrel:-8 ; log:You sent somebody who asked first and found out afterwards.
# letter
The answer comes after three weeks, by an ordinary bird. It’s four words long: “No. But I’m asking.”
> Put it in the drawer with the important things => It’s a start. Wars have been stopped with less, and begun with much less. -> end ; quarrel:-14 ; log:You and {foekage} asked each other the same question.
> Read it to the council => They discuss the handwriting for two hours. -> end ; quarrel:-7 ; rep+1`},

{id:'family',t:'Somebody Has to Tell Them',i:'🚪',a:[14,80],again:24,when:'quarrel.1&victim.ours&ninja&!cause.well&!cause.rice',now:true,pr:62,mood:'hard',p:'A door in {V}',d:'It’s {victim}’s door. You’ve been given an envelope.',b:`
# door
There’s a pair of shoes outside, and next to it a gap where another pair would go. You’ve got an envelope from the office. It says everything that’s known. It’s a very thin envelope.
A woman opens the door before you knock. She’s been standing behind it, you think, for quite some time.
> Give her the envelope => She doesn’t open it. She holds it by one corner, like something wet. -> ask
> “I’m not here with good news. May I sit down with you?” => She makes tea. She takes out one cup too many, looks at it, and puts it on the table anyway. -> ask ; happy-3 ; rep+1
# ask
“Was it {foe}?” she asks. “The whole street says it was. My brother’s already sharpening something.”
> “I don’t know. Nobody does yet.” => “Then why does everybody else?” she says. It’s the best question anybody will ask this year. -> end ; quarrel:-9 ; log:You told {victim}’s family the truth: that nobody knows it yet.
> “Yes.” => She nods. In the evening there’s a crowd in the street, and it’s got torches. You gave it a direction. -> end ; quarrel:+14 ; trauma+4 ; log:You told {victim}’s family what they expected to hear.
> “I’ll find out. I promise.” => She writes your name on the envelope, so that she won’t forget whom to ask. She’ll ask every single week. -> end ; quarrel:-6 ; keep:promised ; log:You promised {victim}’s family an answer.`},

{id:'yard',t:'You’re {foe}',i:'🪵',a:[6,12],again:24,when:'quarrel.1.2',now:true,pr:55,w:{M:'mate'},p:'Behind the Academy',d:'It’s a new game. Everybody wants to be on the same side.',b:`
# yard @M
It’s called “Village and {foe}”, it’s brand new, and nobody wants to be {foe}. So far they’ve picked the two smallest, a boy with a cold, and you.
“It’s only a game,” says {M}, who’s got the good stick.
> Be {foe}. Win. => You put the smallest ones behind the shed and the boy with the cold in front. His sneeze is the signal. -> won / after ; test:intelligence|18
> “What did {foe} do?” => Everybody starts talking at once. There are nine answers. In one of them there’s a giant. -> nine
> Swap: “I’ll be {foe} if you come, too.” => {^M} looks at the good stick, and then at you. {M.He} brings the stick. -> after ; bond:M+6 ; happy+3
# won
It works. It works so well that {M}’s lying on {M.his} back in the grass, laughing, with the good stick somewhere under {M.him}. “That wasn’t FAIR,” says {M}, full of admiration.
> Help {M.him} up => Now everybody wants to be {foe}. -> after ; happy+4 ; bond:M+3
# nine
“My father says they took {victim},” says {M}. “In the night. With a sack.”
[cause.child:Nobody says anything for a moment. Somebody’s kunai pouch falls down, and everybody jumps.|You’ve all heard the name so often that it sounds like somebody from a story.]
> “Has your father seen the sack?” => {^M} thinks about it. “No,” {M.he} says slowly. “He just always says it with his hands.” -> end ; bond:M+3 ; stat:intelligence+1 ; log:You asked who had actually seen the sack.
> Play on. With a sack. => It’s a very good game. You dream about it for a week. -> end ; happy+2 ; trauma+2
# after
The bell rings. All of you have grass in your hair, on both sides.
> “Tomorrow you’re {foe}.” => “Tomorrow EVERYBODY is {foe},” says {M}, and that’s how the game ends, because then there’s nobody left to fight. -> end ; bond:M+4 ; log:You won a war against {V} behind the Academy.`},

/* ==== 2: the accusation ==== */
{id:'envoy',t:'The Most Hated Umbrella',i:'☂️',a:[14,70],again:24,when:'quarrel.2&ninja&!kage',now:true,pr:62,p:'The main street of {V}',d:'An envoy from {foe} has to get from the gate to the office. That’s four hundred steps.',b:`
# gate
The envoy from {foe} is about sixty, has got a green umbrella, and says good morning to everybody. Nobody answers. The street’s full of people who’ve got nothing to do there.
“Is it always so quiet?” he asks you.
> Walk on the side where the crowd’s thicker => You feel the first tomato before you see it. It wasn’t meant for you. It was a good throw. -> tomato ; hp-2
> Take the back streets => “I’d prefer the main street,” he says politely. “Otherwise I’ll have to write that I had to take the back streets.” -> tomato
# tomato
By step two hundred it’s stones. A boy’s standing on a barrel. He’s ten perhaps, he’s got the next one in his hand, and he’s shouting {victim}’s name.
> Catch the stone => -> caught / hit ; test:speed|50
> Go to the boy. Get down so you’re as tall as he is. => “Did you know {victim}?” you ask. He nods. He isn’t shouting now. Behind you the envoy closes the umbrella, comes over, and bows to a boy on a barrel. The whole street sees it. -> end ; quarrel:-14 ; rep+2 ; log:You brought an envoy from {foe} through four hundred steps of hatred.
> Shout back => It gets loud. Then it gets louder. You reach the office with one umbrella less. -> end ; quarrel:+8 ; hp-5
# caught
You’ve got it. It’s warm from his hand. For a moment nobody does anything, because nobody knows what comes after that.
> Give it to the envoy => He weighs it in his hand. “May I keep this?” he asks the boy. “I’d like to show it to {foekage}. So that they know how heavy it is.” -> end ; quarrel:-12 ; rep+2 ; log:You caught a stone, and an envoy took it home with him.
# hit
It hits him over the eye. He sits down on the kerb, as though he’d meant to have a rest there anyway.
> Hold the umbrella over him => “I’ll write that it rained,” he says. -> end ; quarrel:-4 ; rep+1 ; log:An envoy from {foe} was hit by a stone and wrote that it rained.
> Go after the one who threw it => You catch a ten-year-old. Congratulations. When you come back, the envoy has gone home. -> end ; quarrel:+10`},

{id:'answer',t:'A Letter with Teeth',i:'✒️',a:[16,110],again:9,when:'quarrel.2&kage',now:true,pr:80,p:'Your office',d:'{^foekage} has written to you. In public.',b:`
# letter
It’s hanging on every wall between here and {foe}. “We ask {V}, before all the world,” writes {foekage}, “what has been done about {victim}, and whether it’s ashamed.”
“We could hang one up, too,” says your secretary. “I’ve got one here. It rhymes.”
> Hang up the one that rhymes => It’s very funny. Children sing it. In {foe} they sing it, too, with other words. -> end ; quarrel:+15 ; happy+3 ; log:Your answer to {foe} rhymed.
> ?proof.1| Hang up what you’ve found so far. All of it. Without a word of your own. => A crowd stands in front of it for a whole day, and it’s quiet. People are reading. In {foe} somebody’s copying it. -> end ; quarrel:-20 ; rep+4 ; log:You answered {foe} with what you knew, and with nothing else.
> Take theirs down, and answer in private => “Between the two of us,” you write, “yes. A bit. And you?” -> private
> Say nothing at all => By the third week it says everywhere that you had no answer. -> end ; quarrel:+7
# private
The reply’s written in another ink, and in a much smaller hand. “My council wrote the big one,” it says. “I wanted to ask how {victim}’s family is.”
> Tell the truth about that => You write two pages. You’ve never written two pages to an enemy before. -> end ; quarrel:-18 ; log:You and {foekage} have been writing to each other, in small letters.
> Read the small letter out loud in the square => It gets you a lot of applause at home. You’ll never get a small letter again. -> end ; quarrel:+18 ; rep+4 ; keep:readout`},

{id:'noodles',t:'The Noodle Shop',i:'🍜',a:[8,90],again:24,when:'quarrel.2.3',now:true,pr:56,w:{M:'~mate'},p:'The corner by the bridge',d:'The best noodles in {V} are made by somebody from {foe}.',b:`
# shop
She came from {foe} thirty years ago because of a man and stayed because of the stove. Tonight somebody’s written a word on her shutter. It’s been spelled wrong.
There are eight people standing outside, and one of them’s got a crowbar. Inside the light’s still on.
[M:“We could just go home,” says {M}, and doesn’t.|You could just go home. Your feet don’t.]
> Go in. Sit down. Order. => “You’ve got courage,” she says, and gives you the big bowl. Outside they’re watching you eat. It’s hard to be angry at somebody who’s blowing on noodles. -> bowl ; keep:sat
> ?a14| Stand in front of the door => -> held / pushed ; test:willpower|52
> Correct the spelling => You ask for the paint. You put the missing letter in. Somebody laughs, and it’s the wrong kind of laugh for a mob. -> bowl ; keep:spelled
> Go home => You hear it from the second corner. It isn’t loud. Shutters aren’t loud. -> end ; quarrel:+8 ; trauma+3 ; keep:noodlesgone ; log:The noodle shop by the bridge is closed.
# held
Nobody says a word for a long time. Then the one with the crowbar says: “I used to eat here.” “I know,” you say. “Table by the window.”
> Hold the door open for him => He leaves the crowbar outside, with the umbrellas. -> bowl
# pushed
You’re on the ground quite quickly. But you’re lying in front of the door, and nobody’s willing to step over you. That turns out to be enough.
> Stay there => At midnight she brings you a bowl, and a cushion. -> bowl ; hp-4
# bowl
“{victim},” she says, while she’s scrubbing. “I don’t know that person. But everybody asks me.”
> “What do you say?” => “That I make noodles,” she says. The next day there’s a queue. Not everybody in it’s hungry. -> end ; quarrel:-8 ; happy+5 ; rep+1 ; log:You stayed for noodles on the right evening.`},

{id:'witness',t:'Somebody Saw It',i:'🕯️',a:[17,75],again:24,when:'quarrel.2.3&jonin&!proof.2&!kage/quarrel.2.3&chunin&!proof.2&!kage',now:true,pr:66,p:'A cellar on the border',d:'A witness. He’ll talk to one person, for as long as one candle lasts.',b:`
# cellar
He’s a mule driver. He’s got big hands and he can’t keep them still. “I only saw it because of the mule,” he says. “She stopped. She never stops.”
Outside somebody’s walking up and down. It isn’t one of yours.
> Let him talk about the mule first => Her name’s Duchess. She doesn’t like bridges. The candle’s half gone when he says, all by himself, what he saw. -> told
> “The names. Quickly.” => He gives you names. Quickly. Three of them are kings from an old song. -> end ; quarrel:+3 ; log:A witness told you the names of three kings from a song.
> Go outside first and see who’s there => -> outside / late ; fight:The man in front of the cellar||B
# outside
He’s got two purses on him. One’s full of {foe}’s money, the other one’s full of yours. [culprit.third:And a third, heavier than both.|He’d been listening for whoever pays.]
> Go back down => “Is he gone?” asks the mule driver, and then he talks without stopping. -> told ; xp+80
# late
When you get back up, the cellar’s empty, and the candle’s still burning. He’s taken the mule. That’s something. It means that he left by himself.
> Blow the candle out => -> end ; quarrel:+4 ; hp-5
# told
[culprit.third:“They changed coats,” he says. “Behind the shed. First they had yours on, then theirs. And then they laughed, and put their own on. They’ve got a wagon full of coats.”|culprit.us:“It was your people,” he says. “I’m sorry. I thought that you knew. I thought that was why you’d come.”|“It was theirs,” he says. “But the young one was crying. I’d like you to write that down, too, that the young one was crying.”]
> Write it down exactly like that => He signs with a drawing of a mule. It’s the best signature in the whole archive. -> end ; proof:+1 ; quarrel:-6 ; xp+60 ; log:A mule driver told you what he’d seen.
> ?culprit.us| Tell him to forget it => He looks at you for a long time. “She won’t,” he says, and he means the mule. -> end ; quarrel:+5 ; trauma+5 ; keep:hushed ; log:You told a witness to forget what he’d seen.`},

/* ==== 3: the closed border ==== */
{id:'gate',t:'Thirty Steps',i:'🚧',a:[13,70],again:24,when:'quarrel.3&ninja&!kage',now:true,pr:64,p:'The gate towards {foe}',d:'You’ve got guard duty at a gate that nobody’s allowed through.',b:`
# gate
Between your gate and theirs there are thirty steps of road. Grass has started growing on it. On the other side there’s somebody on guard, too, about your age, every night. You’ve never said a word to each other. You’ve been yawning at the same time for two weeks.
At midnight a woman comes running from their side. She’s got a bag, and she’s out of breath. “I’m a midwife,” she says. “There’s a farm on your side. It’s twins, and it’s the wrong way round.”
> “Papers?” => She holds up both her hands. “These,” she says. -> papers
> Open the gate => You do it quietly. It’s got an oil can standing next to it. You’ve never wondered why before. -> open ; keep:opened
> Look over at the other guard => {foe}’s guard has turned round and is studying the moon with great interest. There’s no moon tonight. -> open ; keep:moon
# papers
The order says nobody. It doesn’t say anything about twins.
> Follow the order => She runs back. You hear her running for a long time. In the morning you’re praised for it. -> end ; quarrel:+6 ; trauma+8 ; rep+2 ; keep:closed ; log:You kept the gate shut.
> Go with her => “Then I’m not letting anybody in,” you say. “I’m escorting somebody.” -> open
# open
At sunrise she comes back, slower, with blood on her sleeves and flour on her nose. “Two,” she says. “Both loud.”
Your commander’s standing next to you by now. He looks at her. He looks at the grass on the road, where somebody’s been walking.
> “That was me.” => He’s silent for exactly as long as the regulations demand. “There was fog,” he says then. The sky’s blue from end to end. -> end ; quarrel:-12 ; standing+2 ; happy+6 ; log:You opened a gate for a midwife. It was twins.
> “What woman?” => “Exactly,” he says, and he goes to write his report about nothing. -> end ; quarrel:-9 ; happy+4 ; log:Nobody came through the gate that night. It was twins.`},

{id:'salt',t:'What Salt Costs',i:'🧂',a:[5,14],again:24,when:'quarrel.3.4',now:true,pr:55,w:{P:'parent'},p:'Your kitchen',d:'The soup tastes of nothing. Nobody mentions it.',b:`
# soup @P
Salt used to come from {foe}. Now it doesn’t come. {^P} says that it’s healthier like this, and {P.he} says it in the voice for injections.
Under the table you’ve got four coins. You were saving them for something else.
> Go and buy salt => For four coins you get a pinch, in a twist of paper. The merchant looks left and right first, as though you two were robbing somebody. -> pinch ; ryo-20
> “Why can’t we just ask them?” => {^P} puts the spoon down. “That,” {P.he} says, “is what the grown-ups are trying to find out.” -> end ; bond:P+3 ; stat:intelligence+1
> Eat it up. All of it. => {^P} watches you. Then {P.he} gives you half of {P.his}. You both keep a straight face, right to the bottom of the bowl. -> end ; bond:P+5 ; happy+2
# pinch
You put it in while nobody’s looking. {^P} tastes, stops, and looks at you. {P.His} eyes are wet. It can’t be the salt. It was only a pinch.
> “It’s healthier like this.” => {^P} laughs so hard that the neighbours knock on the wall. -> end ; bond:P+7 ; happy+6 ; log:You bought a pinch of salt for four coins, in the year of the closed border.`},

{id:'pigeon',t:'The Boy with the Pigeon',i:'🕊️',a:[18,80],again:24,when:'quarrel.3&chunin',now:true,pr:63,p:'The cells under the office',d:'They’ve caught a spy from {foe}. He’s asked whether somebody could feed his bird.',b:`
# cell
He’s thirteen. The pigeon’s got a name, and it’s Captain. There was a note on its leg: how many guards, at which gate, at what hour. It’s all correct. It’s also in very careful handwriting, with a ruler line under it.
“Are you going to hurt Captain?” he asks.
> “Who sent you?” => “Nobody sends me,” he says. “My sister’s one of your patrol’s prisoners. I wanted to know when it’s quiet.” -> sister
> Bring the bird some corn first => He watches every single grain. Then he tells you, without being asked, what he’d wanted with the guards. -> sister ; keep:corn
> ?kage| Trade him. Tonight. For one of yours. => At the rope between the two borders somebody comes towards you, thinner than on the photograph. The boy goes the other way with a cage under his arm. Neither of them looks round. -> end ; quarrel:-13 ; rep+3 ; log:You traded a boy and a pigeon for one of your own.
# sister
There really is a sister. She’s sitting two cells down the corridor. Nobody’s told him, and nobody’s told her.
> Let them have five minutes => It turns into an hour. The guard’s got something in his eye. -> decide
> Write it in the report and leave the decision to others => It’s decided within three weeks. That’s quick, for a decision. It’s long, for thirteen. -> end ; quarrel:+3
# decide
“If I let you go,” you say, “what are you going to tell them about the guards?”
He thinks about it honestly. You can see that he’s doing it honestly. “That one of them had corn,” he says.
> Leave a door open => In the morning there’s an outcry about two empty cells. A week later a pigeon’s sitting on your window. No note. It only wants corn. -> end ; quarrel:-10 ; keep:captain ; happy+5 ; log:Two prisoners from {foe} got away. So did a pigeon.
> Keep them. Together. => They get the big cell with the window. It isn’t freedom. It isn’t nothing either. -> end ; quarrel:-3`},

{id:'coats',t:'A Wagon Full of Coats',i:'🧥',a:[17,75],again:9,when:'quarrel.2.4&proof.1&culprit.third&!proof.2&ninja&!kage',now:true,pr:75,p:'A barn between the borders',d:'Somebody’s selling swords to {V}. Somebody’s selling swords to {foe}. It’s the same somebody.',b:`
# barn
Through a gap in the boards you see lanterns, crates, and a rail with coats on it. {V}’s on the left, {foe}’s on the right, all brushed. A man with a very friendly face is counting money and humming.
“When does it start?” somebody asks him.
“Soon,” he says. “They only need one more push. They’re nearly doing it by themselves.”
> Jump in => -> won / lost ; fight:The merchant’s guard||B
> Steal the ledger and nothing else => -> ledger / lost ; test:speed|45
> Go to {foe}’s guards and fetch THEM => They nearly arrest you. Then one of them recognises his own coat. -> both ; keep:fetched
# won
The friendly man keeps on smiling, even with his face in the straw. “They won’t believe you,” he says. “Nobody likes it when it was only about money.”
> Take the ledger, the coats and him => It’s a long way back with a wagon. The coats swing on the rail as though somebody was in them. -> end ; proof:+2 ; quarrel:-22 ; xp+200 ; rep+5 ; log:You found the wagon full of coats.
# ledger
Page eleven. “{victim},” it says, in the same neat hand as the turnips. And next to it a price.
> Run => You run until morning, with the smallest price you’ve ever read under your shirt. -> end ; proof:+2 ; quarrel:-18 ; xp+150 ; rep+4 ; log:You found {victim}’s name in a merchant’s ledger, between the turnips.
# both
Five of them and you, at the same barn door. Nobody’s in charge. It works better than anything with somebody in charge.
> “After you.” “No, after YOU.” => The friendly man looks from one forehead protector to the other. It’s the first time that he’s stopped smiling. Afterwards you share a flask. None of you will ever mention it. -> end ; proof:+2 ; quarrel:-30 ; xp+200 ; rep+4 ; log:You and five shinobi of {foe} opened the same door together.
# lost
You wake up in a ditch without your shoes. The barn’s empty and it’s been swept. One coat has been left hanging there, in your size.
> Walk home barefoot => At least you know now that there was a barn. -> end ; wound:cracked ribs|1|8 ; quarrel:+4 ; log:Somebody beat you up in a barn full of coats.`},

{id:'bridge',t:'Halfway',i:'🌉',a:[16,110],again:9,when:'quarrel.3&kage',now:true,pr:82,p:'A bridge with a line of paint across the middle',d:'{^foekage} will come alone, if you’ll come alone. Both of you are lying about that.',b:`
# bridge
You’ve left your guards at the bend. So has the other side: you can see an elbow behind a tree. {^foekage}’s standing on the far side of the painted line with a thermos flask.
“I’ve brought tea,” says {foekage}. “My people say you’ll think that it’s poisoned.”
> Drink => It’s too sweet. {^foekage} drinks out of the same cup afterwards, without wiping it. That’s been noted behind both trees. -> talk ; keep:drank
> “Mine say that, too.” => You put the cup on the painted line, and there it stays, steaming, the whole time. -> talk
# talk
“{victim},” says {foekage}. “I’ve had the name read out to me every morning for [quarrel.3:months|a long time]. I’d like to be able to stop.”
> ?proof.2| Put everything you know on the railing => {^foekage} reads it twice. Then there’s a long look over the water. “I’ve got a speech for if you were lying,” says {foekage}. “I haven’t got one for this.” -> end ; quarrel:-60 ; rep+6 ; log:On a bridge, you and {foekage} put an end to it.
> ?proof.1| “Something about it doesn’t fit. I’ll show you what.” => You look at it together, heads close. Anybody painting the picture would’ve called it peace. It’s only two people who don’t understand the same thing. -> end ; quarrel:-22 ; log:You showed {foekage} what doesn’t fit.
> “What do you need, to be able to go home?” => “One sentence,” says {foekage}. “That you’re sorry. Not that it was you. Only that you’re sorry.” -> sorry
> “I want {victim} answered for. Or I’ll fetch the answer.” => {^foekage} screws the lid back on the flask, very slowly. “Then I’ll have the bridge watched from tomorrow,” you hear. “It was a nice bridge.” -> end ; quarrel:+18 ; rep+3 ; log:You threatened {foekage} on a bridge.
# sorry
It’s a small sentence. At home they’ll say that you gave it away for nothing.
> Say it => {^foekage} says it, too, at almost the same moment. It sounds as though you’d practised. -> end ; quarrel:-26 ; rep-3 ; heal+4 ; log:You said that you were sorry, in the middle of a bridge.
> “After you.” => Neither of you says it. You drink up. The elbow behind the tree goes to sleep. -> end ; quarrel:-5`},

/* ==== 4: the ultimatum ==== */
{id:'candle',t:'Until the Candle’s Down',i:'⏳',a:[16,110],again:9,when:'quarrel.4&kage',now:true,pr:95,big:false,mood:'hard',p:'Your office, at night',d:'{^foe} wants an answer by sunrise. It’s your answer, and nobody else’s.',b:`
# night
Their messenger’s sitting on the bench outside your office. He’s got orders to wait for the answer. He’s fallen asleep with his hat in his lap, and he looks about nineteen.
On your desk there’s the paper: an answer about {victim}, by sunrise, or war. Next to it lies the list of everybody you’d be sending. It’s in alphabetical order. You know what they all like to eat.
> ?proof.2| Send back the whole truth, with every piece of evidence => You wake the messenger yourself. “Run,” you say. “And if they don’t read it, read it to them.” -> end ; quarrel:-70 ; rep+8 ; log:You sent {foe} the truth, and it got there before the war did.
> Go through the list one more time => You read it aloud, each name. It takes until two in the morning. -> names
> Sign. War. => It takes one second. The pen scratches a bit. The boy outside wakes up from it. -> end ; quarrel:+30 ; rep+2 ; trauma+4 ; log:You answered the ultimatum with one signature.
> Ask {foe} for one thing: a table => “Not peace,” you write. “A table, five chairs, and whoever wants to listen.” -> table
# names
At the letter M there’s somebody you taught to swim.
> “I’ll pay.” => You pay, with money and with pride. The pride’s more expensive. In the market they whisper that you’re weak. The swimmer buys a fish there and has got no idea. -> end ; quarrel:-45 ; ryo-15000 ; rep-6 ; log:You paid {foe} so that nobody on the list had to go.
> “They’ll have to come and get their answer.” => You send the boy back with your compliments and a warm scarf. Then you wake up everybody from A to Z. -> end ; quarrel:+22 ; rep+4 ; log:You let the ultimatum run out.
> Ask for a table after all => -> table
# table
The boy runs. At noon he’s back, without his hat. “They want to know who brings the table,” he says.
> “I do.” => You carry it yourself, with three clerks and a carpenter, right up to the painted line. It wobbles. {^foekage} folds up the ultimatum and puts it under the short leg. -> end ; quarrel:-34 ; happy+5 ; rep+3 ; log:The ultimatum ended up under the leg of a table.
> “They do.” => It takes three weeks until it’s settled who brings the table. Nobody dies in those three weeks. -> end ; quarrel:-15 ; log:You and {foe} argued about a table for three weeks, and about nothing else.`},

{id:'runner',t:'The Answer',i:'✉️',a:[15,65],again:24,when:'quarrel.4&ninja&!kage',now:true,pr:88,big:false,mood:'hard',p:'The road to {foe}',d:'Your Kage’s answer has to be there by sunrise. You’re the fastest one who’s still in the village.',b:`
# road
The seal’s still soft when you put the letter under your shirt. “Don’t read it,” you’ve been told, “and don’t stop.”
At {spot} there are six shinobi of {foe}, sitting round a fire that’s much too big. They want to be seen. Their captain stands up. She’s got a scar that goes right through her eyebrow.
“That’s {V}’s answer?” she asks. “I’ll take it from here.”
> “Into the hand of {foekage}. Nobody else’s.” => “It’s eleven miles,” she says. “My people are tired. They make mistakes when they’re tired.” -> captain
> Run straight past them => -> through / caught ; test:speed|50
> ?proof.1| Sit down by the fire and tell her what you know => -> told
# told
[proof.2:You tell her all of it. When you’ve finished, the fire’s burnt down. “I knew {victim},” she says. “Not well. We once argued about a hat.” She takes off her glove and gives you her hand.|You tell her what doesn’t fit. She keeps on asking. They’re the right questions. “Damn,” she says at the end. “Now I’m not sure any more. I was so nicely sure.”]
> “Then come with me.” => The two of you run the eleven miles next to each other. At the gate of {foe} they’ve got their weapons out already, and then they see who’s with you. -> end ; quarrel:-28 ; ?proof.2? quarrel:-40 ; xp+150 ; rep+5 ; log:You ran to {foe} beside one of their captains.
# captain
Nobody’s drawn anything. Everybody’s thinking about where their hands are.
> Give her the letter => She weighs it. Then she breaks the seal in front of everybody. That’s against every rule there is. “It says that they don’t know either,” she says to the fire. -> end ; quarrel:-8 ; rep-2 ; log:The answer to {foe} was read by a campfire.
> Fight => -> through / caught ; fight:The captain with the scar||A
> “I’m tired, too.” => It’s so true that somebody laughs. She moves over. For ten minutes seven people sit round a fire that’s much too big. Then she says: “Run. We didn’t see you.” -> through ; happy+3
# through
You get there as the sky’s turning grey. {^foekage} reads it standing up, and reads it a second time. You try to breathe quietly.
> Wait => “Tell them,” says {foekage}, “that I’ll sleep on it.” That’s the best sentence you’ve ever carried home. -> end ; quarrel:-20 ; xp+150 ; rep+3 ; log:You carried the answer to {foe} before sunrise.
# caught
You see the stars, and then the captain’s face, upside down. She takes the letter out of your shirt quite carefully.
> “It has to get there.” => “It’ll get there,” she says. She keeps her word. But it gets there at noon, and noon is late. -> end ; wound:a torn shoulder|1|12 ; quarrel:+6 ; log:The answer to {foe} got there at noon.`},

{id:'bags',t:'Forty Bags',i:'🎒',a:[6,14],again:9,when:'quarrel.4',now:true,pr:70,big:false,w:{M:'mate'},p:'The Academy',d:'Everybody has to bring a bag tomorrow. The teacher says it’s an exercise.',b:`
# class @M
Forty bags are standing along the wall, by size. In each one there’s bread, a blanket, and a piece of paper with a name and a street on it. The teacher’s tying on the labels herself. She does every knot twice.
“If it’s an exercise,” says {M} quietly, “why’s she crying?”
> Tell {M} what you’ve heard at home => You say it into {M.his} ear. {^foe}, until sunrise, {victim}. {^M} nods as though you’d told {M.him} a sum. -> swap
> “She’s got a cold.” => “Oh,” says {M}, and takes your hand. {M.He} isn’t stupid. Neither are you. -> swap ; bond:M+4
# swap
“What have you got in yours?” asks {M}.
> Show it => Bread, blanket, and the wooden frog you’re really too old for. {^M} has got a wooden frog, too. You look at each other for quite a while. -> end ; bond:M+8 ; happy+3 ; log:You packed a bag with a wooden frog in it.
> Put your own address in {M.his} bag => “In case yours is gone,” you say. {^M} writes one for you, too. Her knots, your streets. The bags stay by the wall until spring. -> end ; bond:M+10 ; mem:M={S} put {S}’s own address in {M.his} bag. ; log:You and {M} swapped addresses, in case.`},

/* ==== afterwards ==== */
{id:'stone',t:'The First Cart of Salt',i:'🧂',a:[6,90],again:8,when:'quarrelled.peace/quarrelled.truth',mood:'soft',pr:30,p:'The gate towards {foe}',d:'The border’s open. Somebody’s hung up a lantern.',b:`
# gate
The first cart in years comes through, and people are clapping for a load of salt. The driver’s so embarrassed that he waves with his hat, then with both hands, and nearly drives into the gatepost.
Next to the road there’s a new stone. It says {victim}, and a year. It’s got two kinds of flowers on it: some from here, and some that only grow in {foe}.
> Straighten the flowers => Somebody else is already doing it, from the other side, in the wrong uniform. You each do half. -> end ; heal+5 ; happy+3 ; log:You and somebody from {foe} put {victim}’s flowers straight.
> Buy a bag of salt and carry it to the noodle shop => [noodlesgone:The shutters are closed. You put the bag in front of the door anyway. Two days later it’s gone, and there’s a light on.|“Too much salt,” she says, tastes it, and pours in more.] -> end ; happy+6 ; ryo-50
> ?promised| Go to the door with the one pair of shoes => She’s been waiting for an answer from you every week. Now you’ve got one. She reads it out to the empty cup. Then she puts the cup away. -> end ; heal+8 ; rep+2 ; log:You kept your promise to {victim}’s family.
> ?closed| Look at the thirty steps => The grass on the road is quite flat already. You think of somebody running. You’ll never find out how it went. -> end ; trauma+4`},

/* ==== you kept it from getting worse: something different at each step ==== */
{id:'plums',t:'A Jar of Plums',i:'🫙',a:[13,95],again:12,when:'settled.1',now:true,mood:'soft',pr:64,p:'Your doorstep',d:'It has been standing there since the morning.',b:`
# jar
Salted plums, a big jar, with a cloth over it. Under the string there’s a note by somebody who doesn’t write often. “They wanted to shout. You went and looked. That’s all we wanted.” There’s no name, only a drawing of {spot}, with a bird in it that’s much too big.
Nobody else will ever hear about it. There’s no medal for a thing that didn’t happen.
> Eat one => So sour that your ears move. You eat another one. By the evening you’ve told the neighbours that you don’t know who they’re from, and given away half. -> end ; happy+7 ; heal+6 ; rep+2 ; log:Somebody at {spot} thanked you with a jar of plums.
> Walk to {spot} and bring the empty jar back => It takes you a day. You put it on the wall. When you turn round at the bend it’s gone, and somebody’s holding up a hand. -> end ; happy+4 ; heal+8 ; rep+3 ; log:You brought an empty jar back to {spot}.`},

{id:'clerk',t:'The Loudest Letter',i:'✉️',a:[14,95],again:12,when:'settled.2',now:true,mood:'soft',pr:66,p:'The tea house at the gate',d:'A clerk from {foe} wants to say sorry. He has practised.',b:`
# table
He’s small, his collar’s too big, and he has ink up to the elbow. “{contact},” he says. “I wrote them. The letters. ‘Murderers’ was mine. ‘Dogs’ was my superior’s, but I found the adjective.” He pushes the sugar from left to right. “And then somebody over here simply went and asked what had happened. I’ve never been so ashamed of an adjective.”
> “Which one was it?” => He tells you. It really is a good one. You both laugh, and then for a while you don’t. -> offer
> Say nothing, and pour him some tea => He drinks it far too hot, out of politeness. -> offer
# offer
“Everything goes over my desk,” he says. “Before it gets loud, I mean. While it’s still a small piece of paper.” He looks at the door. “If there’s one like that again, I could write to you first. I wouldn’t be betraying anybody. I’d only be quicker.”
> “Write to me.” => He bows so low that his collar stays up there without him. -> end ; contact ; rep+2 ; log:{contact} from {foe} will write to you before it gets loud.
> “Write to your own people. In small letters.” => He thinks about that for a long time. Years later they say {foe} has become strangely polite. -> end ; rep+5 ; happy+3 ; log:You gave a clerk from {foe} some advice about letters.`},

{id:'carts',t:'What the Carters Think',i:'🛒',a:[13,95],again:12,when:'settled.3',now:true,mood:'soft',pr:68,p:'The gate towards {foe}',d:'Forty carts are waiting, and all of them want to go first.',b:`
# gate
The bar goes up. Nobody moves. The carters have agreed on something, and they’re very bad at keeping it secret: all of them are looking at you.
“You first,” says the oldest one. She’s got a whip that she’s never used and a mule that knows it. “We lost a winter at this gate. Without you it would’ve been three.”
> Walk through => Thirty steps. Behind you forty carts start to roll at once, and it sounds like applause made of wood. -> purse
> Get up on her cart and drive through with her => The mule looks round at you once and decides to put up with it. -> purse ; happy+3
# purse
On the other side she holds out a purse. Everybody’s put something in. There’s a button in it, too.
> Take it => “The button’s from my brother,” she says. “He hadn’t got any money. He said it had to be in there.” -> end ; ryo+4000 ; rep+4 ; log:The carters of the border gave you a purse with a button in it.
> Take only the button => She closes the purse, slowly. From then on you never pay on that road again, not for a bed and not for a bowl of soup, and nobody tells you why. -> end ; ryo+600 ; rep+7 ; heal+6 ; log:You took a button from the carters, and nothing else.`},

{id:'owed',t:'Owed',i:'🤝',a:[14,110],again:12,when:'settled.4',now:true,big:false,pr:92,p:'A mountain hut, no guards in sight',d:'{^foekage} has asked for you. Alone, and by name.',b:`
# hut
There’s a fire, a pot, and {foekage} on an upturned bucket, without the hat. “I’d already signed,” you hear. “The order. It was lying there to dry. Ink takes about as long as a cup of tea.”
The pot boils over. Neither of you gets up.
> “What stopped you?” => “You did. Your answer came before the ink was dry.” A look into the fire. “I counted afterwards how many names were on the first list. I don’t recommend it.” -> owed
> Take the pot off the fire => “Thank you,” says {foekage}, and it isn’t about the pot. -> owed
# owed
“I don’t like owing anybody anything. So listen. One time. When it gets that far again between us, you send me word, and I’ll stop, whatever’s lying on my desk. One time only. Then we’re even.”
> Shake hands on it => It’s a hard hand, and it’s cold. On the way down it starts to snow, and nobody’s following you. -> end ; favour ; rep+6 ; xp+200 ; log:{^foekage} of {foe} owes you a favour.
> “Give me the list instead.” => For a long time only the fire can be heard. Then you’re holding a sheet of paper. A hundred and twelve names, in good handwriting. All of them are at home tonight, having dinner. -> end ; heal+15 ; rep+8 ; happy+6 ; xp+200 ; item:The first list=A hundred and twelve names from {foe}. None of them had to go. ; log:You were given a list of a hundred and twelve people who are still alive.`},

{id:'button',t:'What You’ve Still Got in Your Pocket',i:'🧷',a:[16,95],again:99,when:'button/hushed',chance:.35,mood:'hard',pr:20,p:'Your own hallway',d:'You’re looking for a coin, and you find something else.',b:`
# hall
It was lying in the grass, back then. It was one of yours. You’ve moved house since, and changed your coat, and somehow it’s always moved with you.
{^victim}. You hadn’t thought about the name for a whole week. That was the longest so far.
> Take it to the archive => The clerk puts a number on it and asks for the date. It’s the date that makes you sit down. It takes a few weeks. Then {V} writes a letter that it should’ve written much earlier. -> end ; rep-4 ; heal+14 ; later:1-3=quarrel:-10 ; log:You brought back what you’d found, years late.
> Put it back => It goes back into its old place, and the pocket closes over it. It’s good at that. -> end ; trauma+6`}
]});
