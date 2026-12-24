/* The five Kage at one table: the scripts for summit.js. Four ways to be there, and the summit of the year 79.
   A Kage speaks. An envoy carries sentences through a corridor. A guard isn't allowed to speak and has to look. A spy isn't there. */
ENGINE.pack('the table',{part:{
/* the three arguments of a round: what you say, never what they think of it (that's in summit-kage.js) */
words:{b:`
> ?say.favour| “You owe me something, {seat:F.addr}.” -> $1 ; argue:favour
> ?say.proof| Put what you’ve found on the table => You push it into the middle, where everybody can see it. {proofline} -> $1 ; argue:proof
> ?say.truth| [culprit.us&proof.1:“It was one of ours.”|“We don’t know that it wasn’t us.”] => It’s one short sentence. Your secretary behind you stops writing. [culprit.us&proof.1:“We’ve known for a while,” you say. “I should have written to you on the same day.”|“I’ve looked everywhere,” you say, “except in my own house. I’ll do that when I get home. You may send somebody who watches me do it.”] -> $1 ; argue:truth
> ?say.people| Talk about {victim} => [cause.courier:“{^victim} always went the long way round by the river, because of the ducks,” you say. “That’s why nobody noticed until evening.”|cause.envoy:“{^victim} had packed a present for the innkeeper’s daughter,” you say. “It was still lying on the bed.”|cause.child:“{^victim} is eight,” you say. “And was building a dam. It’s still holding.”|cause.scroll:“{^victim} guarded that door for thirty years,” you say. “And now sits outside it and says sorry to everybody who comes past.”|cause.well:“{^victim} was thirsty,” you say. “That’s the whole story. Everything else, we’ve added.”|cause.patrol:“Four went in,” you say. “{^victim} still lays the table for four.”|cause.couple:“{^victim} left a letter,” you say. “It says: ‘Don’t look for us. We’re not running away from you. We’re running.’”|“{^victim} counted sacks,” you say. “Somebody’s eating less this winter because of that number. {^victim} knows them by name.”] -> $1 ; argue:people
> ?say.gold| Put a sum on the table => You write a number on a piece of paper and turn it round. It’s an honest number. It’ll hurt you. -> $1 ; argue:gold
> ?say.steel| Say how many shinobi are standing at the border => You say the number. You say it slowly, and you don’t round it down. -> $1 ; argue:steel
> ?say.past| Read out the names of the last war => You’ve brought the list. It’s the short one. You need four minutes for the first page. -> $1 ; argue:past
> ?say.joke| “A Kage, a goat and a customs officer walk into an inn …” => You tell it to the end. It’s got a goat in it that signs treaties. It takes courage to tell a story like that in here. -> $1 ; argue:joke
> Say nothing. Let it be quiet. => You fold your hands. Somewhere a shutter’s knocking. It goes on for so long that everybody can hear what they were just about to say. -> $1 ; argue:quiet`},
/* what they answer: the loudest first */
answers:{b:`
{heard:1}
{heard:2}
{heard:3}
{heard:4}`},
/* the last page: everybody signs, or doesn't */
signing:{b:`
{undersign:F}
{undersign:A}
{undersign:B}
{undersign:C}`}},

summit:{
/* ================================================================== you are the Kage ================================================================== */
as_kage:{title:'The table of the five Kage',icon:'🪑',role:'kage',scenes:[{id:'table',t:'Five Hats',i:'🪑',now:true,asks:1,again:7,p:'{^site}',d:'You’ve got one night and one day. After that there’s a treaty, or there isn’t.',b:`
# road
[site.ship:The ship’s lying exactly between five countries, and it’s been painted grey so that it doesn’t belong to anybody. Everybody’s a little seasick. That helps, actually.|site.fort:The old fort’s been empty for sixty years. The samurai who look after it have swept it for you. They’ve put a vase in every room that’s got a bloodstain on the floor. There are many vases.|The monastery’s above the snow line. The monks have hidden the knives, including the ones for bread. For two days everybody will be breaking their food with their hands.]
Five Kage, because of {victim}. [cause.child:An eight-year-old has done what no letter has managed in ten years: you’re all in one house.|You’ve got the file under your arm. It’s got thicker since spring. The person in it hasn’t.]
> Look who’s already there -> seats
# seats
{look:F}
{look:A}
{look:B}
{look:C}
The table’s round, so that nobody sits at the top. It took the monks three weeks to agree on that. Now everybody’s arguing about who sits next to the door.
?remembers.F| {memo:F}
> Take the chair opposite {seat:F} => {^seat:F} looks at you, and at the file, and at you again. “Tomorrow,” says {seat:F}. “Tonight I’m still allowed to dislike you.” -> night
# night
[nightwalk:[unseen.F&unseen.A&unseen.B&unseen.C:The talks begin tomorrow. The decisions, as everybody knows, are made tonight, in slippers. Your candle’s long enough for two visits.|There’s a finger’s breadth of candle left. That’s one more door.]|The candle’s down. Under all four doors there’s still light.]
[facts.folder&nightwalk:On your bed there’s a folder. Your ANBU have put it there, without a word, the way a cat puts something on your pillow.|]
> ?nightwalk&unseen.F| Knock at {seat:F}’s door => A guard looks at your empty hands for a long time. Then the door opens. -> foe ; visit:F
> ?nightwalk&unseen.A| Go and see {seat:A} of {seat:A.v} -> door ; visit:A
> ?nightwalk&unseen.B| Go and see {seat:B} of {seat:B.v} -> door ; visit:B
> ?nightwalk&unseen.C| Go and see {seat:C} of {seat:C.v} -> door ; visit:C
> ?nightwalk&facts.folder| Open the folder => It’s thin. The thin ones are worse. -> folder
> Go to bed => You lie awake and win the whole discussion. Three times. In the morning you can’t remember a word of it. -> open
# foe
{^seat:F} is sitting on the floor with bare feet. Without the hat {seat:F.he} looks like somebody who’s come a long way.
“Off the record,” says {seat:F}, “I’d like to go home, too.” {hint:F}
> “What do you need, so that you can go home?” => It’s quiet for a while. {wants:F} -> need
> “Did you do it?” => [culprit.them:{^seat:F} looks at the wall. “I’ve asked that myself,” {seat:F.he} says. “Everybody who answered me answered very fast.”|“No,” says {seat:F}. “And you?” The two of you look at each other. It would be easier if somebody were lying.] -> need ; sway:F+1
> Say nothing. Sit down next to {seat:F.him}. => The two of you share a bowl of nuts. You’ve never sat on the same side of anything before. -> need ; sway:F+1
# need
“You’ll hear something else from me tomorrow,” says {seat:F}. “I’ve got a council at home as well.”
> “You’ll get it. In writing, tomorrow.” => You shake hands. {^seat:F.his} hand’s colder than you thought. -> night ; grant:F
> “Tomorrow, then.” => “Tomorrow,” says {seat:F}. “Shut the door. There’s a draught, and somebody’s listening.” -> night
# door
{^seat:X} opens the door {seat:X.himself}. {talks:X}
Under the door there’s the shadow of two feet. It’s the adviser. They’re always there.
?remembers.X| {memo:X}
> “What do you want out of this, {seat:X.addr}?” => {wants:X} -> want
> Put a purse on the table for the adviser -> coin ; bribe
> Ask about {seat:F} => “Oh, {seat:F.him},” says {seat:X}, and then you hear a good deal that’s not in any file. {hint:F} -> want
# want
{^seat:X} waits. {hint:X}
[lean.X.1:You’ve got the feeling that you’re welcome here.|You’re being offered a chair, but not the good one.]
> Promise it: “{term}. It’ll be in the paper.” => “I’ll remember that,” says {seat:X}. It sounds like thanks. It’s also meant exactly as it’s said. -> night ; grant:X
> “I can’t promise you that. I’d only be lying.” => {^seat:X} raises an eyebrow. “You’re the first one tonight who’s said that,” says {seat:X}. “The others have all promised me something.” -> night ; sway:X+1
> “We’ll see.” => “Yes,” says {seat:X}. “That’s what I’ll say tomorrow, too.” -> night
# coin
{heard:1}
> Go back to your room => Halfway down the corridor you wipe your hands on your coat. -> night
# folder
There’s one name on it: {seat:D} of {seat:D.v}. Inside there’s {dirt:D}.
That’s one vote, if you go over there now and put it on the table. It’s that simple. It weighs nothing at all.
> Take it to {seat:D}. Open it. => You don’t say much. You don’t have to. {^seat:D} reads it to the end and then says, very politely, which way you’ll be voting. No: which way {seat:D.he}’ll be voting. It comes to the same thing. -> after_use ; visit:D ; folder:use
> Take it to {seat:D} and burn it at the candle in front of {seat:D.him} => It takes a while. It’s good paper. {^seat:D} watches until the last corner’s gone. “There’s a copy,” says {seat:D}. “Of course,” you say. “It’s in the stove at home.” -> after_burn ; visit:D ; folder:burn
> Put it back and lie down on top of it => You sleep like somebody lying on a folder. -> open
# after_use
You’ve got {seat:D.v}’s vote. You’ve also got the feeling that you’ve just taught somebody something about you.
> Back to the corridor -> night
# after_burn
{^seat:D} pours two cups of tea. Neither of you mentions it. Neither of you ever will.
> Back to the corridor -> night
# open
Morning. Five hats on five hooks. Without them you’re only five people who’ve slept badly.
{opens:F}
“{^cause}” That’s the file. {^seat:F} reads it out as though every word had cost something. [culprit.us&proof.1:You look at your hands. You know something about this that nobody else in the room knows. Nobody except perhaps {seat:A}, who’s looking at you.|“I’d like to hear,” says {seat:F}, “what the other side of the table has got to say.”]
Now it’s very quiet, and everybody’s looking at you.
+ words t1
# t1
+ answers
[lean.F.1:{^seat:F} has put down the pen {seat:F.he} had been holding like a knife.|lean.F.m1:{^seat:F}’s arms are crossed. They’re not crossed very tightly any more.|{^seat:F} has pushed {seat:F.his} chair back a little. From there you can get up faster.]
> Let the others speak, too -> ask
# ask
“If we’re all sitting here anyway,” says {seat:A}, and you know what’s coming. It always comes. Nobody travels for nine days for somebody else’s problem.
{wants:A}
> “Agreed. Write it down.” => The clerk writes it down. Two people at the table lean over to see how it’s spelled. -> asked ; grant:A
> “First {victim}. Then everything else.” => “Of course,” says {seat:A}, and writes something down. It’s a small note. It’s about you. -> asked ; sway:A-1
> “Good idea. And you, {seat:F.addr}? What do you think of it?” => {^seat:F} looks surprised. Nobody’s asked {seat:F.him} what {seat:F.he} thinks for quite some time. They’ve only been asking what {seat:F.he}’s done. -> asked ; sway:F+1
# asked
{heard:1}
{heard:2}
Tea comes. It’s the kind of tea people drink when they’d rather be drinking something else.
{talks:B}
[lean.B.0:{^seat:B} is looking at you while {seat:B.he} says it.|{^seat:B} is looking at the window while {seat:B.he} says it.]
+ words t2
# t2
+ answers
It’s noon. You can hear the guards outside comparing their lunch.
> Go on -> [trouble.coin:tr_coin|trouble.knife:tr_knife|trouble.walk:tr_walk|tr_bridge]
# tr_coin
“A question,” says {seat:C}, very gently. “What does a vote cost at the moment? I only ask because one was [facts.bought:paid for|collected] last night. My guard’s got such good ears.”
Nobody moves. It’s so quiet that you can hear the adviser under the table of history putting his feet together.
> “It’s true. I did that.” => You say it to the whole table, and you don’t make it any shorter than it was. “I was afraid that I’d lose,” you say. “That’s the entire reason.” {^seat:C} looks at you for a long time. “So am I,” says {seat:C}. “All the time.” -> t3 ; sway:F+1 ; log:You bought a vote, and said so in front of all five.
> “Who says so? Your guard?” => It’s a good answer. It works, too. But something has gone out of the room, and it won’t come back today. -> t3 ; sway:all-1 ; hush
> “You’re welcome to have some of it. There’s plenty left.” => [lean.C.0:Somebody laughs. It’s the wrong person, but it helps.|Nobody laughs.] -> t3 ; sway:C-1 ; happy+1
# tr_walk
{^seat:F} gets up. {leaves:F}
The chair falls over. Four Kage look at the door, and then they look at you.
> Go after {seat:F.him} => Outside it’s [site.ship:wet, and there’s nowhere to go. {^seat:F}’s standing at the rail|cold enough to hurt your teeth. {^seat:F}’s standing in the snow] without a coat. -> snow
> “Let {seat:F.him} go.” Pick up the chair. Put it back at the table. => You put it back exactly where it was, and put {seat:F.his} cup in front of it. Then you all wait. After a quarter of an hour the tea’s cold, the door opens, and somebody sits down without a word. -> t3 ; sway:F+1
> “Then we’ll do it without {seat:F.him}.” => The others look at the empty place. Nobody picks up a pen. When {seat:F} comes back for {seat:F.his} gloves, {seat:F.he} hears that sentence from the corridor. -> t3 ; sway:F-1 ; sway:F-1
# snow
“They’re sitting at home waiting for me to come back with something,” says {seat:F}. {^seat:F.he} isn’t looking at you. “Do you know what’ll happen if I come back with nothing?”
> “Yes. The same as with me.” => {^seat:F} laughs, once, and it makes a small cloud. “Then we’re both idiots,” says {seat:F}. You go back in together. The others see it. That’s nearly the most important thing that happens today. -> t3 ; sway:F+2
> Give {seat:F.him} your coat => {^seat:F} puts it on. It’s got your village’s sign on the back. “If anybody sees this, there’ll be a war,” says {seat:F}, and keeps it on until the stairs. -> t3 ; sway:F+2 ; keep:coat
> “What would you have to come back with?” => {wants:F} “That,” says {seat:F}. “Something I can hold up.” -> t3 ; sway:F+1
# tr_knife
The servant with the teapot has got very clean hands. It’s only a thought. Then you see that the tea isn’t steaming.
Somebody wants a war out of this. It was somebody else’s idea from the beginning, and now they’re standing behind {seat:F}.
> Go across the table => Cups, ink, the file, and then you’ve got hold of a sleeve. There’s a knife in it. -> kn_won / kn_lost ; fight:The man with the teapot||A
> Shout {seat:F}’s name => {^seat:F} doesn’t turn round. {^seat:F.he} ducks, and the blade goes into the hat on the hook. Four sets of guards come through four doors. It’s over before the lid of the teapot has stopped spinning. -> kn_won ; hp-4
# kn_won
There’s a purse in his coat, with coins from neither village. {^seat:F} picks up one of them and turns it over, for a long time.
“So that’s it,” says {seat:F}. “We’ve been doing somebody else’s work.” It’s the first “we” of the day.
> “Shall we go on?” => {^seat:F} sits down again. This time {seat:F.he} doesn’t push the chair back. -> t3 ; foil:all ; proof:+1 ; log:Somebody wanted to kill {seat:F} at the table, and you were faster.
# kn_lost
He’s good. You wake up on the table, among the cups. {^seat:F} has got a bandage round one hand and is holding the man’s empty coat. He’s gone through the window.
“You went for him,” says {seat:F}. “Over the table. Because of me.” It sounds as if {seat:F.he} had to try out the sentence first.
> “I’d have liked it to look better.” => “So would I,” says {seat:F}, and has somebody bring you a new cup. -> t3 ; foil:F ; hp-12 ; log:You were beaten at the table of the five Kage, in front of everybody, for {seat:F}.
# tr_bridge
A bird has come from the border. You can tell by the clerk’s face. “They were shooting this morning,” he whispers into your ear. “Two hurt. One of theirs, one of ours. Nobody knows who began it.”
Everybody has seen that he whispered.
> Read it out => You read all of it out, including the bit that doesn’t make you look good. {^seat:F} gets a bird at the same moment. {^seat:F} compares the two letters. They say the same thing. It’s the first time in this whole affair that two letters have said the same thing. -> t3 ; sway:F+1
> Push the letter across to {seat:F} without a word => {^seat:F} reads it. Then {seat:F.he} writes something underneath and pushes it back. It says: “All of ours are to put down their weapons until we’re home.” There’s room for a second signature. -> t3 ; sway:F+2 ; log:You and {seat:F} stopped a fight with one letter and two names.
> “Nothing important.” => “Good,” says {seat:C}. Ten minutes later {seat:F}’s bird arrives. {^seat:F} reads it. Then {seat:F.he} looks up at you, and says nothing at all. -> t3 ; sway:F-2 ; hush
# t3
{heard:1}
The lamps are being lit. You’ve been sitting here for nine hours. {^seat:F} leans forward.
[lean.F.1:“Say one more thing to me,” says {seat:F}. “Something I can repeat at home.”|lean.F.m1:“You’re not making it easy for me to go on being angry,” says {seat:F}. “But I’m managing.”|“One more sentence,” says {seat:F}. “And think about which one.”]
+ words t4
# t4
+ answers
The clerk puts a clean sheet in the middle of the table. It’s frightening how white it is.
> Pull the paper over -> paper ; turn
# paper
{heard:1}
{heard:2}
In the paper so far: {deal}.
?offer.1| [seq:Something’s got to be in it that’s still true when the five of you are dead.|A treaty’s like a tent. One pole’s not enough, and too many tear the cloth.|It’s getting full.]
> ?offer.1| {term:1}: {termx:1} => {price:1} You read it out loud, slowly, so that everybody can be against it. -> paper ; offer:1
> ?offer.2| {term:2}: {termx:2} => {price:2} The pens scratch. -> paper ; offer:2
> ?offer.3| {term:3}: {termx:3} => {price:3} Somebody coughs. -> paper ; offer:3
> ?dealt| Cross something out again => The clerk’s got a special pen for that. It’s nearly empty. -> paper ; strike
> “That’s it. Whoever wants to sign, signs.” => You put the pen in the middle of the table. It rolls a bit. Everybody watches where it’s going to stop. -> end9 ; settle
# end9
+ signing
[came.treaty:It’s only ink. But nobody’s leaving, although they could. {^seat:F} blows on the paper and says, without looking at you: “{^victim}. We should have written the name on it.” So you do that, too, right at the top.|came.thin:There are too few names under it for a treaty and too many for the stove. “Next spring,” says {seat:F}. It isn’t peace. It’s a date.|came.war:The chair’s lying there with its legs in the air. {^seat:A} picks it up at last, because somebody has to.|Five people fold up their papers. It makes a noise like something very small burning.]
> ?came.treaty| Take the paper home yourself -> home ; rep+8 ; stat:willpower+1
> ?!came.treaty| Go home -> home ; rep+2
# home
[came.treaty:At the gate everybody’s standing and shouting your name. You go past them, up the narrow street, to the door you’ve been thinking of for nine days. You read it out there, aloud, in the kitchen: {deal}. [victim.ours:“And that’s all because of {victim}?” they ask. “Yes,” you say. “All of it.”|It isn’t {victim}’s kitchen, that’s in {foe}. But everybody here has got somebody who goes to the border.]|came.thin:“Well?” asks the man at the gate. “They’re talking,” you say. He thinks about it. “My wife and I do that, too,” he says. “It’s not nothing.”|came.war:You had nine days to think about how you’d say it. At the gate you see that they already know. They’re not shouting. They’re carrying water to the walls.|“Nothing?” asks your secretary at the gate. “Nothing,” you say. She takes the file from you. It’s a great deal heavier than it looks.]
> ?facts.lie&came.treaty| Take the other file, the one nobody saw, and lock it in the lowest drawer => The key’s warm from your hand. You know now where it is, always, also at night. -> end ; trauma+5 ; log:You brought home a treaty about {victim}, and a drawer that has to stay shut.
> ?came.treaty| Hang the hat on its hook => It’s only a hat again. You sleep for eleven hours. -> end ; happy+10 ; heal+6 ; log:You sat at the table of the five Kage, and came home with a treaty about {victim}.
> ?!came.treaty| Hang the hat on its hook and sit down at your desk => There’s one year. You take a clean sheet. “Dear {seat:F.addr},” you write. -> end ; happy-4 ; log:You sat at the table of the five Kage because of {victim}. [came.thin:They’re still talking.|It wasn’t enough.]`}]},

/* ================================================================== you are the envoy ================================================================== */
as_envoy:{title:'The table of the five Kage',icon:'🚪',role:'envoy',scenes:[{id:'doors',t:'Two Doors and a Corridor',i:'🚪',now:true,asks:1,p:'{^site}',d:'{^seat:L} and {seat:F} don’t speak to each other any more. They speak to you.',b:`
# road
They made it through nineteen minutes in one room. Then {seat:L} said something about {seat:F.v}, and {seat:F} said something about {seat:L}’s mother. Now each of them is sitting in a room of their own, at the two ends of a corridor of forty-one steps.
In between there’s you.
“You know the case,” says {seat:L}. “You’ve met the people. Go over there and say what I say.” {hint:L}
> “And if they ask me something?” => “Then you come back and ask me,” says {seat:L}. You look down the corridor. You should have worn other shoes. -> first
> “Shall I say it the way you say it?” => {^seat:L} looks at you as if you’d asked whether water should be wet. -> first ; keep:asked
# first
{^seat:L} has dictated the first message. You’re holding it in your hand. It says: “I’m not the one who’s got something to explain. If you want an apology for {victim}, you can wait until stones flower.”
You’re at step twenty. Nobody can see you here.
> Take it over word for word => {^seat:F} listens. A vein comes out on {seat:F.his} forehead. But it’s {seat:L} {seat:F.he}’s angry with. You {seat:F.he} gives a chair. -> f1 ; keep:exact ; sway:F-1
> Turn it round: “{^seat:L} would like to hear your side first.” => It’s not even a lie. It’s what the sentence would have been, if it had slept. {^seat:F} is quiet for a moment. “Did {seat:L.he} really say that?” {seat:F.he} asks. -> f1_soft ; keep:polished ; sway:F+1
> Tear it up: “{^seat:L}’s angry. But {seat:L.he}’s still here.” => {^seat:F} looks at the scraps in your hand. “That’s the first piece of news today,” says {seat:F}. -> f1 ; keep:own_words ; sway:F+1
# f1_soft
You’ve got about one second.
> “More or less.” => “Aha,” says {seat:F}. “More or less.” -> f1 ; keep:soft1
> “In {seat:L.his} way, yes.” => {^seat:F} nearly smiles. “I know {seat:L.his} way,” says {seat:F}. -> f1 ; keep:soft1
> “No. It was much ruder.” => {^seat:F} stares at you. Then {seat:F.he} laughs, a short bark of a laugh, and pushes the nuts over to you. “How much ruder?” -> f1 ; sway:F+1 ; keep:own_words
# f1
{look:F} Up close you can see something else: {seat:F.he} hasn’t slept, either.
“Tell {seat:L} this,” says {seat:F}. “{^victim}’s got a family. They ask me every week what I’m doing. And I’ve got to say: I’m walking up and down a corridor. Through somebody else.”
> Write it down exactly => You ask twice about one of the words. {^seat:F} notices that. -> back ; keep:careful ; sway:F+1
> “May I say something myself?” => “You?” says {seat:F}. “You’re the corridor.” Then {seat:F.he} waves a hand: go on. -> self
> Go. Remember it as well as you can. => On step twelve you’ve still got all of it. On step thirty you’ve got the gist. -> back
# self
Nobody’s ever going to put it in a protocol. You’ve got one sentence, and it’s yours.
> “I was there. At {spot}.” => You tell it the way it was: the weather, the grass, what was lying there. {^seat:F} doesn’t interrupt you a single time. -> back ; argue:people ; keep:careful
> ?proof.1| “I’ve found something, and nobody in either room knows it yet.” => {proofline} You put it into {seat:F.his} hand before you’ve shown it to your own Kage. You can be hanged for that sort of thing. -> back ; argue:proof ; keep:first
> “With respect: you two are the same person. Down to the slippers.” => It gets dangerously quiet. {^seat:F} looks at {seat:F.his} feet. -> back ; argue:joke
# back
{heard:1}
Forty-one steps. {^seat:L} has moved all the furniture in the meantime.
“Well?” asks {seat:L}. “Is {seat:F.he} sorry?”
> “{^seat:F.he} asked about the family.” => {^seat:L} stops in the middle of the room, with a chair in {seat:L.his} hands. “About which family?” asks {seat:L}. “About ours?” {^seat:L.he} puts the chair down. -> stage ; sway:F+1 ; keep:warm
> “{^seat:F.he}’s nearly there.” => That’s what you’d say to a child in the back of a cart, too. {^seat:L} likes it. {^seat:L} likes it so much that {seat:F} has to wait for another hour. -> stage ; keep:soft2
> “No. And neither are you.” => It’s so quiet that you can hear the other Kage two rooms away playing cards. {^seat:L} looks at you. “Close the door,” {seat:L.he} says. Then, when it’s shut: “You’re right. Don’t tell anybody.” -> stage ; keep:straight ; sway:F+1
# stage
Night. In the kitchen {seat:B}’s sitting at the servants’ table, eating cold rice from the pot. {look:B}
“You’re the most important person in this house, do you know that?” says {seat:B}. “Those two would believe anything that comes out of your mouth. Now, if it happened to occur to you that {seat:F} would never sign without this: {term:B}. How would that be?”
> “That’s a lie.” => “It’s a suggestion,” says {seat:B}. “I’ve got more of them.” {^seat:B.he} puts a purse next to the rice. It’s the sum your parents paid for their house. -> purse
> “Tell me why you want it.” => {wants:B} That isn’t stupid at all. That’s what’s annoying about it. -> why
> Help yourself to some rice. Say nothing. => {^seat:B} waits. You chew. In the end {seat:B} laughs and moves the pot into the middle. “Pity,” says {seat:B}. “You’d have been good.” -> quarter ; sway:B+1
# purse
The candle’s reflected in the coins. Nobody’s here but you, a Kage and a pot of rice.
> Push it back => “I’d have thrown you out if you’d taken it,” says {seat:B}. You’ll never find out whether that’s true. -> quarter ; sway:B+1 ; rep+2
> Take it. Carry the sentence. => It’s only one sentence. You’ve carried so many today. This one’s the heaviest, though you wouldn’t think so to look at it. -> quarter ; ryo+6000 ; keep:bought ; grant:B ; trauma+5
# why
{^seat:B} pushes the spoon round the pot, slowly, and waits.
> “Then say it at the table yourself. I’ll hold the door open for you.” => {^seat:B} looks at you, surprised. Then {seat:B.he} puts the lid on the pot. “All right,” says {seat:B}. “But YOU’LL knock.” -> quarter ; sway:B+2 ; keep:door
> “I’ll think about it.” => “People who think about it have usually already done it,” says {seat:B}. -> quarter
# quarter
You’ve been up and down the corridor sixteen times since. {^seat:L} has given in on one point, and {seat:F} on one and a half. You’ve got both versions in your head, and they’re so close now that you could put them into the same envelope.
It’s nearly four in the morning. {^seat:F} opens {seat:F.his} door before you’ve knocked.
“One question,” says {seat:F}. “No message. I want to know it from you. If I go in there tomorrow and hold out my hand: will {seat:L} take it?”
> “I don’t know.” => {^seat:F} nods slowly. “Good,” says {seat:F}. “If you’d said yes, I’d have stayed in bed.” -> morning ; sway:F+1 ; keep:careful
> “Yes.” => You’ve got no idea. You walk back to the other end. You sit down in front of {seat:L}’s door until it’s light, so that you’ll be the first one {seat:L.he} sees. “You’ll take it,” you say. “When {seat:F} holds out {seat:F.his} hand. You’ll take it.” {^seat:L} looks at your shoes. They’ve got holes in them. “All right,” says {seat:L}. -> morning ; sway:F+2 ; keep:pledge
> “Ask me something easier.” => “Everything else I can ask the others,” says {seat:F} and shuts the door. -> morning
# morning
They’re sitting in one room again. It’s the bravest thing either of them has done this week. The clerk has got two sheets of paper, one from each end of the corridor, and now he’s reading them out, first one, then the other.
[soft1&soft2:You hear it before the others do. They aren’t the same. In one of them {seat:L} asks for forgiveness. In the other one {seat:F} does. You’ve been so kind to both of them that each of them thinks that they’ve won.|bought:In the second one there’s a sentence that nobody’s ever said. Only you know that. And {seat:B}, who’s looking into {seat:B.his} tea.|soft1/soft2:There’s one line that isn’t the same. It’s a very nice line. You wrote it yourself, at step twenty.|They’re the same. Word for word. The clerk checks it twice. He’s been doing this job for thirty years, and it’s never happened to him before.]
> ?soft1/soft2/bought| Stand up: “That’s not what they said. That’s what I made of it.” => It’s the longest sentence of your life. You take the sheet and read out what they really said: the stones, the mother, the slippers, all of it. When you’ve finished, nobody’s breathing. {^seat:F} looks at {seat:L}. “Until stones flower?” asks {seat:F}. “I was angry,” says {seat:L}. “I could tell,” says {seat:F}. “It’s a good one.” -> seat ; sway:F+1 ; keep:owned ; blame
> [soft1/soft2/bought:Say nothing and pray|Lean against the wall. Breathe out.] => [soft1/soft2/bought:The clerk hesitates. Then he reads on. {^seat:L} frowns, {seat:F} frowns, and each of them thinks that the other one’s being difficult again.|{^seat:F} holds out {seat:F.his} hand. It hangs there over the table. It’s a wide table. {^seat:L} looks at it. Then [pledge:{seat:L.he} looks at you. Then ]{seat:L.he} takes it.] -> seat ; ?soft1/soft2/bought? sway:F-1 ; ?!soft1&!soft2&!bought? sway:F+1 ; ?soft1/soft2/bought? hush
# seat
“My voice has gone,” says {seat:L}, quite clearly. {^seat:L.he} gets up, and points at {seat:L.his} own chair. “You’ve been doing the talking for two days anyway.”
You sit down at the table of the five Kage. The chair’s still warm. They’re all looking at you: {seat:F}, {seat:A}, {seat:B}, {seat:C}.
+ words said
# said
+ answers
{^seat:L} is standing behind you. {^seat:L.he} hasn’t corrected you a single time.
> “That’s all I’ve got to say. The rest is in the paper.” => The clerk pushes the sheet over to you, of all people, so that you can read it out. -> sheet ; paper
> One more thing -> more
# more
You ought to stop now. Everybody who’s ever talked themselves out of a treaty said one more thing.
+ words more2
# more2
+ answers
> “Now I’ve finished.” => “Thank heavens,” says {seat:L} softly. -> sheet ; paper
# sheet
{heard:1}
In the paper: {deal}.
> Hand round the pen => You go from one chair to the next. It’s the shortest walk of these three days. -> signed ; settle
# signed
+ signing
[came.treaty:At the very bottom there’s a line for whoever carried the messages. Nobody’s ever filled it in before. {^seat:F} pushes the paper over to you.|came.thin:“Next spring,” says {seat:F}. {^seat:F.he} says it to you, not to {seat:L}. “And send the same one.”|came.war:You’re standing in the corridor. Forty-one steps in one direction, forty-one in the other. For the first time there’s nobody at the one end.|{^seat:F} stops next to you on {seat:F.his} way out. “It wasn’t the corridor’s fault,” says {seat:F}.]
> ?came.treaty| Sign, very small => Next to the seals of five villages it looks like a fly. It’ll be in every history book. -> end ; rep+10 ; happy+8 ; stat:willpower+2 ; ?owned? stat:intelligence+1 ; log:You carried a peace through a corridor of forty-one steps, and signed at the very bottom.
> ?!came.treaty| Take off your shoes and carry them home => Two villages’ messengers greet you on the way, one from each. They’ve heard about the shoes. -> end ; rep+4 ; stat:willpower+1 ; log:You went back and forth between {seat:L} and {seat:F} until your shoes had holes in them. [came.thin:They’ll meet again.|It wasn’t enough.]`}]},

/* ================================================================== you are the guard ================================================================== */
as_guard:{title:'The table of the five Kage',icon:'🛡️',role:'guard',scenes:[{id:'chair',t:'Behind the Chair',i:'🛡️',now:true,asks:1,p:'{^site}',d:'Three rules: don’t speak, don’t sit, don’t blink. You’re standing behind {seat:L}.',b:`
# post
You get the rules from {seat:L} on the stairs. “You don’t speak. You don’t sit. If you’ve got an itch, you haven’t got an itch.”
Everybody’s allowed two guards. Behind {seat:F}, exactly opposite you, there’s somebody of about your age with a scar on the chin. For the next two days you’ll be looking at that face more than anybody’s ever looked at a face. If it goes wrong in here, you’re the one who has to go for that throat. And the other way round.
> Look at the hands => They’re calm. The left one’s missing the tip of a finger. The thumb’s got ink on it. Somebody who writes letters. -> day1 ; keep:hands
> Look at the exits => Two doors, one window, a trapdoor for the wood. The other one’s doing the same thing, in the same order. At the trapdoor your eyes meet. -> day1 ; keep:exits
> Nod => It’s a very small nod. After a while you get one back. It’s even smaller. -> day1 ; keep:nod
# day1
{opens:F}
{talks:L}
It goes on like that for four hours. From up here you see the part of the Kage that nobody ever paints: {seat:A}’s folding a boat under the table, {seat:B} has taken off one shoe, and {seat:C} has been writing the same word for an hour. It’s “lunch”.
You can only watch one thing at a time.
> Watch the servants => There are five of them. There were four this morning. The fifth one pours well. Too well: he’s never once looked at the cup. -> night ; keep:servant
> Watch the other guards => Eight statues. One of them’s sweating, and it’s not warm. He’s one of yours, a chūnin from the second platoon. He was put on the list the day before you left. -> night ; keep:sweat
> Watch {seat:F} => {^seat:F.his} face doesn’t give anything away. {^seat:F.his} foot does: it’s tapping. When {victim}’s name comes up, it stops. {^seat:F.he} isn’t play-acting. You didn’t expect that. -> night ; keep:foot
> Listen. For once somebody ought to. => {^seat:L} has said the same sentence three times, a bit louder each time. {^seat:F} has given the same answer three times. Neither has noticed. You could scream. You’ve got an itch. -> night ; keep:listened
# night
Night watch, in the corridor. It’s the one place where guards are allowed to sit down, because nobody’s ever admitted it.
The one with the scar’s sitting opposite you. Between you there’s a tray with two bowls. The soup’s for both sides. There’s only one spoon.
[nod:“You nodded,” says the scar. “Twelve years I’ve been doing this. Nobody nods.”|“I’d go for your left knee,” says the scar after a while. “Just so you know. You’re putting your weight on the other one.”]
> Push the spoon over => “After you,” says the scar. It goes back and forth like that for a while. You’re worse than the Kage. In the end you drink from the bowls. -> talk ; keep:soup
> “And I’d go for the hand with the missing finger.” => “Everybody does,” says the scar, pleased. “That’s why I’ve got something up that sleeve.” -> talk ; keep:shop
> Stay standing. Say nothing. => The scar shrugs, eats both bowls, and is watching you a little more closely now. -> round
# talk
“Did you know {victim}?” asks the scar. You both look at the door behind which nobody’s sleeping.
> Tell the truth => You talk for ten minutes. That’s more than you’ve said in the last three weeks. When you’ve finished, the scar says: “They told us a different story at home.” And then: “I think I like yours less. It’s got nobody in it I can hit.” -> share ; keep:friend
> “We’re not allowed to talk about that.” => “No,” says the scar. “We’re only allowed to die of it.” -> share
# share
“Listen,” says the scar. “I don’t like something here. I can’t say what. It’s like a tooth.”
> ?servant| “The fifth servant.” => The scar puts down the bowl. “He was humming this morning,” the scar says slowly. “In a corridor with ten guards in it. Who hums there?” Now there are two of you who know. -> round ; keep:warned
> ?sweat| Tell the scar about your own man, the one who’s sweating => It’s hard to say. He’s got your forehead protector on. The scar doesn’t gloat. “I’ve got one like that, too,” the scar says. “I’ll look after mine. You look after yours.” -> round ; keep:warned
> “Then we’ll both keep our eyes open tomorrow.” => “Yours on my side,” says the scar. “Mine on yours. That’s the wrong way round, but it’s better.” -> round ; keep:pact
> Say nothing about it => The tooth goes on hurting, on both sides. -> round
# round
Second day. The candles are lower, and so are the voices. That’s not better.
{^seat:L} leans forward. You can only see {seat:L.his} neck, and you see it turn red.
> Keep your eyes on the back of {seat:L.his} neck -> round2 ; argue:own
# round2
+ answers
Then it’s very quiet. In this quiet you hear it: a small, wet click. It’s the sound a blade makes when it’s been kept in tea.
[culprit.third:It’s the fifth servant. He’s standing behind {seat:F}, with the teapot in one hand.|culprit.us:It’s your own man, the one from the second platoon. He’s taken one step forward, and he’s looking at {seat:F}’s back.|It’s one of theirs. It’s the second guard behind {seat:F}, and he’s looking at {seat:L}.]
You’ve got one breath.
> ?warned/pact| Look at the scar => That’s all it takes. The scar’s already moving, and so are you, each of you to the wrong side. You take [culprit.them:theirs|culprit.us:yours, you’re nearer|the arm with the knife], and the scar takes the floor out from under him. It makes about as much noise as a book falling down. {^seat:A} doesn’t even look up from the paper boat. -> quiet_end ; foil:all ; proof:+1
> Jump -> won / lost ; fight:The one with the blade||B
> Shout => You break rule one. It’s one word, and it’s so loud that dust comes down. -> loud
# loud
Everybody’s on their feet, and everybody’s got something in their hand. Five Kage, ten guards, and in the middle a man with a blade who suddenly looks very lonely.
Then, one after the other, they look at you.
> Point at the blade => {^seat:F} looks at it. {^seat:F} looks at how far it was from {seat:F.his} back[culprit.them:, or rather, from {seat:L}’s. “Mine,” says {seat:F}, and turns grey. “That’s one of mine.”|. As far as a hand is long.] -> speak ; foil:F
# won
He’s lying under you, and the blade’s sticking in the leg of the table. It’s humming a bit. The scar’s kneeling next to you and is holding his feet. Neither of you had to go for anybody’s throat. You notice that you’d been afraid of that for two days.
> Get up. Go back to your place behind the chair. => You stand there as though nothing had happened. There’s tea dripping from your ear. -> speak ; foil:all ; proof:+1
# lost
He’s faster. There’s something hot across your ribs, and then he’s past you. It’s the scar who gets him, and it’s {seat:L} the blade was pointing at in the end.
A guard from {foe} has just saved your Kage. Everybody in the room understands at the same time how strange that is.
> Get up as well as you can. Bow to the scar. => It hurts a great deal. The scar bows, too, and then holds you up by the belt so that nobody sees that you can’t stand. -> speak ; hp-15 ; foil:F ; wound:a cut across the ribs|1|10
# quiet_end
You’re standing behind the chairs again. Under the table there’s somebody who’s asleep, and will be for a while. Nobody’s noticed anything. Only {seat:L} says quietly, without turning round: “Was that you?”
> Don’t speak. That’s the rule. => {^seat:L} pushes something back to you under the chair. It’s a biscuit. -> speak
# speak
{^seat:F} puts down {seat:F.his} pen. “That one there,” says {seat:F}, and means you. “Behind your chair. What does that one think of all this?”
Nobody’s ever asked a guard anything. {^seat:L} turns round slowly. Then {seat:L} nods.
> ?friend/soup| “We’ve got one spoon between us, and we managed.” => Nobody understands it except the one with the scar, who has to look at the ceiling for quite some time. Then somebody explains it. Then it’s quiet in quite a different way. -> last ; argue:people
> ?listened/foot| “You’ve both been saying the same thing since yesterday.” => You say what it was. You’ve got it by heart, you’ve heard it nine times. {^seat:L} opens {seat:L.his} mouth. {^seat:F} opens {seat:F.his} mouth. They both shut them again. -> last ; sway:F+2
> “I’m not allowed to speak.” => “No,” says {seat:F}. “But you’re the only one in here who’s DONE anything today.” -> last ; sway:F+1
> “With respect: I’d like to go home.” => Somebody laughs. Then they notice that ten guards are nodding. -> last ; argue:truth
# last
+ answers
The rest isn’t your job. It’s about commas. {^seat:L} pulls the paper over. You stand, you don’t sit, you don’t blink.
> Look straight ahead => It takes until the lamps are lit. -> signed ; paper ; settle
# signed
?dealt| In the end it says: {deal}. You can read it upside down.
+ signing
[came.treaty:You’ve got tears in your eyes. It’s because you haven’t blinked for two days.|came.thin:It isn’t a treaty. But they’re putting their hats on slowly. People who are going to war put them on fast.|came.war:{^seat:F}’s chair is lying on the floor. The scar picks it up, puts it back neatly at the table, and doesn’t look at you.|Nobody shakes hands. The guards have to step back from the door to make room for all the silence.]
> Look at the scar one last time -> bye
# bye
On the stairs you go down side by side, because there’s only one staircase.
[came.treaty/came.thin:“My sister’s getting married in spring,” says the scar. “In {foe}. There’ll be soup.” A pause. “We’ve got more spoons at home.”|“Left knee,” says the scar softly. “If it comes to that. I’ll go for the left knee, and you stay down. Promise me.”]
> ?facts.talking| “I’ll bring my own.” => The scar laughs. It’s a horrible laugh, like a gate. You’d recognise it anywhere now. -> end ; rep+6 ; happy+6 ; heal+5 ; stat:intelligence+2 ; log:You stood behind a chair for two days, and shared a bowl of soup with {foe}.
> ?!facts.talking| “You, too. Stay down.” => You give each other your hands, quickly, where nobody can see it. -> end ; rep+4 ; trauma+4 ; stat:intelligence+2 ; log:You stood behind a chair for two days. You and a guard from {foe} promised each other something on the stairs.`}]},

/* ================================================================== you are the spy ================================================================== */
as_spy:{title:'The table of the five Kage',icon:'🕯️',role:'spy',scenes:[{id:'walls',t:'You Aren’t Here',i:'🕯️',now:true,asks:1,p:'Inside the wall',d:'There are fourteen people in {site} who aren’t on any list. You’re one of them.',b:`
# wall
There’s a gap between the inner wall and the outer wall. It’s as wide as a person who’s breathed out. You’ve been in it since the day before yesterday. {^seat:L} knows about it. If anybody asks, {seat:L.he} doesn’t.
“Find out what they’d really sign,” {seat:L.he} said. “And find out who did it. Even if you don’t like it.” Then {seat:L.he} added: “Above all then.”
It’s the night before the talks. You’ve got time for two rooms. After that the monks will be up.
> {^seat:F}’s study -> study ; visit:F
> The messengers’ room -> birds
> The cellar with the luggage -> trunk
# study
{^seat:F} isn’t asleep. {^seat:F.he}’s sitting at the desk with {seat:F.his} back to you, and writes, and crosses it out, and writes. There’s a hole in the panel, exactly as big as an eye.
“Dear council,” it says. “I shall demand everything, as agreed.” And underneath, on another sheet that nobody’s ever going to get: “If they only give me one thing, let it be: {term:F}.”
> Memorise it. Go. => You’ve got what you came for. {^seat:F}’s still sitting there. {^seat:F.he}’s drawing small circles in the margin. -> corridor ; keep:floor
> Stay a moment longer => {^seat:F} puts down the pen. “If you’re going to stand there all night,” says {seat:F} to the wall, very quietly, “you might at least tell me whether it’s spelled right.” -> caught
# caught
You don’t breathe. {^seat:F} doesn’t turn round.
“I used to do your job,” says {seat:F}. “I was in the wall when they decided about my brother. It’s a bad place for hearing the truth. You can’t ask any questions.”
> Ask one. => “Do you want this war?” you ask through a hole as big as an eye. It takes a long time. “No,” says {seat:F}. “You can tell {seat:L.him} that. Tell {seat:L.him} that you stole it. Otherwise nobody will believe it.” -> corridor ; keep:floor talked ; sway:F+1
> Say nothing. Go away as slowly as you can. => “Two ‘t’s,” murmurs {seat:F} behind you. “I think it’s two ‘t’s.” -> corridor ; keep:floor
> Knock once. That means yes. => {^seat:F} looks at the letter again. “It’s spelled right?” One knock. “Good,” says {seat:F}. “Good night, wall.” -> corridor ; keep:floor talked ; sway:F+1
# birds
Four cages, four villages. The birds know you, you’ve been bringing them crumbs for two days. In one of the message tubes there’s a letter that hasn’t been sent yet.
[culprit.third:It’s addressed to a merchant. “They’re all here,” it says. “If the old men make peace, our nails will rust. Send the man with the teapot.”|culprit.us:It’s in your own code. It’s from somebody in your own village, and it’s about {victim}. “Nobody will find out that it was us,” it says. “{^seat:L} doesn’t know. Better leave it like that.”|It’s in {foe}’s code. You broke that code last year, on a rainy Sunday. “The business with {victim} was ours,” it says. “The old one doesn’t know it yet. Keep it that way.”]
> Copy it, and put the original back => Your copy’s so good that you briefly don’t know which one you’ve got. -> corridor ; proof:+1 ; keep:letter
> Take it => An empty tube. In the morning somebody’s going to notice that. They’ll look for whoever it was. They’ll look on the wrong side of the wall. -> corridor ; proof:+1 ; keep:letter missing
# trunk
Forty trunks. Kage pack exactly like other people: too many socks, and right at the bottom something that nobody’s supposed to see.
In {seat:C}’s there’s {dirt:C}.
And behind the trunks there’s somebody. You’ve got a knife at your throat, and somebody else has got yours. You both know straight away what the other one is, because neither of you’s made a sound.
> “Which wall are you in?” => “East,” whispers the other one. “You?” “North.” A pause. “How’s the north?” “Damp.” The knives go down. You divide up the cellar like two people sharing a blanket. -> corridor ; keep:east
> Go for it => It’s the quietest fight of your life. Nobody’s allowed to win it, because a body makes a noise. After four minutes you’re both lying among the socks and can’t go on. -> corridor ; hp-8 ; keep:east
> Leave. Forget the trunks. => Backwards, one step after the other, and so does the other one. It looks like a dance. -> corridor
# corridor
[saw.birds&saw.trunk/saw.study&saw.birds/saw.study&saw.trunk:That’s two rooms. A door opens somewhere. A monk’s yawning.|There’s time for one more. The candle in the corridor has got two fingers left.]
> ?!saw.study| {^seat:F}’s study -> [saw.birds&saw.trunk:dawn|study] ; visit:F
> ?!saw.birds| The messengers’ room -> [saw.study&saw.trunk:dawn|birds]
> ?!saw.trunk| The cellar with the luggage -> [saw.birds&saw.study:dawn|trunk]
> Back into the gap, before it gets light => You breathe out and push yourself in. -> dawn
# dawn
{^seat:L} is standing at the washbasin. The mirror’s got a crack in it, and behind the crack there’s you.
“Well?” says {seat:L}, with foam on {seat:L.his} face. {^seat:L.he} doesn’t look into the mirror. {^seat:L.he} never does.
> ?floor| “They’ll sign, if they get: {term:F}.” => {^seat:L} stops washing. “That’s all?” {seat:L.he} asks. “That’s ALL?” {^seat:L.he} looks ten years younger, and then ashamed of it. -> gallery ; grant:F ; keep:told_floor
> ?letter&culprit.us| “It was us.” => The water runs. {^seat:L} holds on to the edge of the basin with both hands. “Who else knows it?” asks {seat:L}. -> ours
> ?letter&!culprit.us| Push the letter through the crack => {^seat:L} reads it with one eye shut because of the soap. “[culprit.third:Nails,” says {seat:L}. “All of this because of nails.”|So it was them,” says {seat:L}. “And {seat:F} doesn’t know it. Good grief. What do I do with that?”] -> gallery ; keep:told_letter
> “{^seat:F}’s tired. I don’t think {seat:F.he} wants this.” => “You don’t think,” says {seat:L}. “I’ve got forty reports. Not one of them says that somebody’s tired.” {^seat:L.he} dries {seat:L.his} face for quite a long time. -> gallery ; sway:F+1
# ours
“You. Me. The mirror,” you say.
{^seat:L} looks into it for the first time.
> “Say it to them. Today. Yourself.” => “They’ll eat me alive,” says {seat:L}. “Yes,” you say. “But at least it’ll be you they’re eating.” {^seat:L} laughs, not very loudly. Then {seat:L.he} combs {seat:L.his} hair, very carefully, like somebody going to a funeral. -> gallery ; keep:confess
> “Nobody has to find out.” => “No,” says {seat:L}. {^seat:L.he} burns the letter over the basin and washes the ash down. Now it’s only in two heads. One of them’s in the wall. -> gallery ; hush ; trauma+5
> Say nothing. It isn’t your decision. => “No,” says {seat:L}. “It isn’t. I’d so much like it to be somebody’s.” -> gallery
# gallery
You’re lying above the ceiling, over the lamp. From up here the table looks like a clock with five numbers. {^seat:L} can see your hand if {seat:L.he} drinks. You’ve got four signs: GO ON. STOP. LIE. NOW.
{opens:F}
{^seat:L} drinks.
> ?confess| Sign: NOW => {^seat:L} puts down the cup. “It was us,” says {seat:L}. -> ceiling ; argue:truth
> ?told_letter/letter&!culprit.us| Sign: GO ON => {^seat:L} pulls a piece of paper from {seat:L.his} sleeve. It’s a bit damp from the washing. {proofline} -> ceiling ; argue:proof
> Sign: STOP => {^seat:L} had already opened {seat:L.his} mouth. {^seat:L.he} shuts it again. It gets quiet. -> ceiling ; argue:quiet
> No sign. {^seat:L.he} can do this without you. => {^seat:L} looks up a little too long. Then {seat:L.he} does it {seat:L.his} own way. -> ceiling ; argue:own
# ceiling
+ answers
[missing:Down there somebody whispers something to {seat:F}: an empty tube, a missing letter. All of a sudden five Kage are looking at the walls.|Your left leg’s gone to sleep. A drop of sweat’s hanging on your nose, and right under it there’s {seat:A}’s tea.]
> ?missing| Let the letter fall on the table => It sails down, turns twice, and lands in the middle. Everybody looks up. You’re not there any more. {^seat:F} is the first to begin to read. -> eyes ; argue:proof
> ?missing| Hold your breath => Ten guards knock on the walls. They knock on yours, too. You knock back, from the inside, in the same rhythm, like an echo. They go on. -> eyes ; sway:all-1
> ?!missing| Catch the drop => You’ve never been so fast. -> eyes ; stat:speed+1
> ?!missing&east| Look over to the east wall => There’s an eye there. It winks. Then a finger comes out of a knothole and points at the servant with the teapot. -> pot
# pot
You follow the finger. The servant’s hands are very clean. [culprit.third:He’s got a wire in his sleeve.|He’s got a paper in his sleeve, he’s writing down everything that’s said, and he works for a newspaper.]
> Drop something on him => It’s only a roof tile. He falls asleep standing up. “This house is falling apart,” says {seat:A}. The eye in the east wall closes and opens again. That’s applause. -> eyes ; ?culprit.third? foil:all
> Leave him to the east => A moment later there’s a hole in the floor where he was, and then there’s a floor again. {^seat:B} picks up the teapot and pours for everybody. -> eyes ; sway:all+1
# eyes
?missing| {heard:1}
It’s evening. {^seat:L} drinks one last time. The cup’s been empty for an hour. {^seat:L.he} looks up. {^seat:L.he}’s only asking one thing now: whether you’d believe {seat:F}.
> Sign: GO ON => {^seat:L} takes a deep breath, and pushes the paper across the table. -> signed ; sway:F+1 ; paper ; settle
> Sign: LIE => {^seat:L} goes on talking, but {seat:L.he} takes {seat:L.his} hand off the paper. {^seat:F} sees the hand. [talked:“Good night, wall,” you think. You’re sorry already.|] -> signed ; sway:F-1 ; paper ; settle
> Put your hand away. Let {seat:L.him} look for {seat:L.himself}. => {^seat:L} looks at the ceiling. Then {seat:L.he} looks at {seat:F}, for the first time really at {seat:F}. “Do you want this war?” asks {seat:L}. “No,” says {seat:F}. It was that easy. -> signed ; sway:F+2 ; paper ; settle
# signed
?dealt| In the end it says: {deal}. From above you can read all of it.
+ signing
[came.treaty:Below you five people are shaking hands. From above it looks like a knot being tied.|came.thin:Below you people are putting on their coats, slowly. Someone’s left half a page on the table. There are names on it. Not enough of them.|came.war:A chair falls over. You could fall with it, that’s how it feels up here.|Below you five people are leaving through five doors. Nobody turns off the lamp.]
In the chronicle it’ll say that fourteen people were in the house. That’s wrong. You counted eleven, and the one in the east wall.
> Wait until they’ve all gone. Then climb down and sit at the table for a moment. => You try out all five chairs. {^seat:F}’s is the hardest. In the wood under the table somebody’s carved two ‘t’s. -> end ; rep+3 ; xp+60 ; stat:intelligence+2 ; happy+4 ; log:There was a summit of the five Kage. You weren’t there.
> Leave the way you came => For a week you walk sideways out of habit. -> end ; rep+3 ; xp+60 ; stat:speed+1 ; stat:intelligence+1 ; log:There was a summit of the five Kage. You weren’t there.`}]},

/* ================================================================== the year 79 ================================================================== */
as_iron:{title:'The Five Kage Summit',icon:'🏔️',role:'iron',scenes:[{id:'iron',t:'The Land of Iron',i:'🏔️',now:true,asks:1,p:'The Land of Iron, in the snow',d:'Akatsuki is taking the beasts, one by one. Five Kage who can’t stand each other are sitting down at one table.',b:`
# hall
The Land of Iron belongs to the samurai, and it’s never taken anybody’s side. General Mifune is sitting at the head of the table. He’s the only one here who hasn’t wanted to kill any of the others at some time.
“Take off your hats,” he says, “and put them on the table. In front of you, where everybody can see them.”
[kage:Yours is lying there, too. It looks smaller than at home.|You’re standing behind {seat:L}. {look:L}]
{look:F}
{look:A}
{look:B}
{look:C}
> Listen -> open
# open
{opens:F}
“Akatsuki’s full of people from your villages,” says {seat:F}. “Yours, and yours. All of you have paid them for something at some time.” {^seat:A} looks at the ceiling.
“I’d be willing to forgive everybody everything,” says {seat:B}, “if somebody were at least to say that it’s true.”
The question’s lying on the table between the hats: will five armies march under one flag, or will Akatsuki get the last two beasts, too?
> [kage:Speak|Bend down to {seat:L}: “May I?”] => [kage:Mifune raises one hand, and it gets quiet.|{^seat:L} looks at you for a moment. Then {seat:L} makes room. The others can’t believe it.] -> speak
> Watch first who’s looking at whom => Everybody’s looking at everybody. Only one of them’s looking at Mifune. -> speak ; keep:watched
# speak
You’ve got one sentence before somebody shouts.
> “Everybody in this room has lost somebody to them. Say the names.” => You begin with yours. It’s quiet for a moment. Then somebody else says one, and it isn’t the one you’d have expected. -> sp2 ; argue:people
> “My village has paid them, too. I’m saying it first.” => Pens stop. Mifune raises his eyebrows by the width of a hair. -> sp2 ; argue:truth
> “Alone each of us can stand it for a week. I’ve worked it out.” => You put the numbers on the table: beasts taken, shinobi left. It’s not a threat. It’s worse. It’s arithmetic. -> sp2 ; argue:proof
> “If anybody here’s afraid, say so now.” => Three chairs scrape. -> sp2 ; argue:steel
# sp2
+ answers
“One army needs one commander,” says Mifune. “You won’t agree on that by yourselves. So I’ll say a name, if you’ll allow me.” He sounds strange. He sounds as though somebody were speaking through him from a long way off.
> [watched:Look at the one who’s been looking at him the whole time|Look at Mifune’s eyes] => [facts.danzo:Danzō’s sitting there with a bandage over one eye, and under the bandage something’s moving.|There’s nothing in them. Nothing at all.] -> [facts.danzo:danzo|cold]
> Say nothing. A commander would be good. => A guard from Kiri, a man with an eyepatch, suddenly shouts: “GENJUTSU! Look at his eyes!” -> [facts.danzo:danzo|cold]
# danzo
It’s Shisui Uchiha’s eye. It was stolen out of a dead boy’s face, and now it’s sitting under a bandage at a peace conference, and moves the general who’s in charge of the talks like a glove.
Danzō sees that you’ve seen it. There’s no expression on his face. It’s almost as if he were waiting for you to be sensible.
> Say it out loud, in front of all of them => “You’re wearing somebody else’s eye,” you say, “and somebody else’s sentence is coming out of the general’s mouth.” It’s like a lamp falling into straw. Danzō gets up. “I did it for peace,” he says. The worst thing is that he believes it. -> alarm ; slip ; foil:all ; rep+10 ; rel:danzo_shimura-30 ; keep:exposed
> Give Mifune a push => He blinks. He looks at his own hand, and then, very slowly, at Danzō. A samurai doesn’t forget who’s used him. You didn’t say a word, and nobody but Danzō knows that it was you. -> alarm ; slip ; sway:all+1 ; rel:danzo_shimura-15
> Leave it. He wants an alliance, too. => You keep quiet. A guard from Kiri with an eyepatch doesn’t. It comes out a minute later, without you. Afterwards {seat:B} looks at you as if you’d known. -> alarm ; slip ; sway:all-1 ; trauma+4
# cold
Then the cold comes in, or something like it.
> Turn round -> alarm ; slip
# alarm
The door’s open. The samurai who were standing in front of it are lying in front of it. In the snow behind them there’s a boy with a sword. He’s perhaps sixteen. He’s got the eyes of the last Uchiha, and he’s looking past all of you, as if the room were empty.
[facts.danzo_here:“Danzō,” says Sasuke. Danzō’s chair is empty. He’s been faster than all of you at one thing: leaving.|“Where’s Danzō?” asks Sasuke.]
> Step into his way => “Move,” he says. There’s lightning on his hands. He doesn’t even sound angry. -> f_won / f_lost ; fight:sasuke_uchiha||A
> “Sasuke. Your brother wouldn’t have wanted this.” => For one breath he’s a boy with a sword that’s too heavy. Then black fire runs over the wall. “Don’t you say his name,” he whispers. {^seat:B} pulls you back by the collar, just in time. -> after ; hp-8 ; keep:spoke ; sway:B+1
> Get the others out => You count hats, not heads, that’s quicker. When the roof comes down, nobody’s under it. -> after ; foil:all
# f_won
He’s on one knee, and he’s smiling, and that’s the bad thing about it. Then the air behind him twists like water going down a drain. There’s a man in an orange mask, and the boy’s gone.
> Stay where you are. Breathe. => Your hands only begin to shake now. {^seat:F} sees it and puts {seat:F.his} own behind {seat:F.his} back. They’re shaking, too. -> after ; foil:all ; rep+12
# f_lost
You’re lying in the snow with half a wall on your leg. {^seat:F} is standing over you, roaring, and takes blow after blow that was meant for you. Until this morning you’d never exchanged a friendly word.
> Get up. Somehow. => “STAY DOWN!” shouts {seat:F}. It’s the nicest thing anybody’s said to you today. -> after ; hp-15 ; foil:F
# after
{heard:1}
The hall’s got no roof any more. It’s snowing on the table. The man in the orange mask is sitting on the wall, dangling his legs, and says that his name is Madara Uchiha. He tells you quite calmly what he’s going to do with the moon.
“Give me the last two beasts,” he says. “Then it won’t hurt. Otherwise it’s war. I thought I’d ask.”
Nobody says anything. For the first time all day five villages are thinking the same thing.
> “No.” => It’s only one word, but you were the first. After that they all say it, one after the other, in five different accents. -> flag ; sway:all+1
> Look at {seat:B} => {^seat:B} gets up, very slowly. “I won’t give away anybody who’s eaten at my table,” says {seat:B}. And then you’re all standing. -> flag ; sway:B+1 ; sway:F+1
> “War against whom? There are five of us. Count again.” => It isn’t true yet. You’ve simply said it. {^seat:A} turns {seat:A.his} head and looks at you, and then {seat:A.he} looks at the others, and counts. -> flag ; sway:A+1 ; sway:F+1
# flag
He’s gone. There are only the five of you, a general, and snow. Mifune wipes the table clean with his sleeve.
“Well?” he asks. “One flag?”
[lean.F.1:{^seat:F} is the first to put {seat:F.his} hand on the table.|{^seat:F} looks at {seat:F.his} hands. They’ve never held anybody else’s flag.]
> Put your hand on the table => [lean.A.1:One hand after the other comes down on yours.|There’s a pause. It’s a long one.] -> iron_end ; allied
# iron_end
[came.treaty:They’re very different hands. One’s hot, one’s sandy, one’s covered in ink and one hasn’t been held by anybody for sixty years. On the way home a single forehead protector gets designed. It says only one word: “Shinobi”.|came.thin:Three hands aren’t enough for a flag. They go home and call it “thinking it over”. A few weeks later Madara declares war on all of them together, in the same letter, and after that it’s all quite quick. They’d have liked to have done it of their own accord.]
> ?came.treaty| Put your hat back on => It’s wet, and it’s frozen a bit. You’ve never worn it so gladly. -> end ; happy+6 ; line:allied={S} was there when five villages became one army. ; log:You were at the table in the Land of Iron, and five villages put their hands on it.
> ?!came.treaty| Go home through the snow => There are five sets of tracks. For quite a while they run side by side. -> end ; line:allied={S} was at the table in the Land of Iron. ; log:You were at the table in the Land of Iron. They needed one more push.`}]}},

/* ================================================================== what comes of it, years later ================================================================== */
event:{after_summit:{title:'What was signed',icon:'📜',scenes:[
{id:'pupil',t:'The Child from {partnerv}',i:'🎒',a:[7,80],when:'treaty.students',pr:70,d:'It’s standing in the yard with a bag that’s bigger than it is.',p:'The Academy of {V}',b:`
# yard
The treaty says: two children from each village, every year. It doesn’t say that one of them would be called Nene, that she’s nine, and that she’s been standing next to the same tree for three days because somebody told her to wait there.
“Is it true that you’ve all got tails?” she asks you.
> “Only on weekdays.” => She looks behind you, very thoroughly. Then she writes something in a small book. That evening it goes off to {partnerv}: “They’ve got jokes here.” -> end ; happy+5 ; log:You explained to a child from {partnerv} about the tails.
> [a18:Show her the way to the noodle shop|Swap your lunch with her] => She eats something she’s never seen before, and pulls a face, and eats it up. “At home I’ll say that it was poison,” she says, “and that I’m immune.” -> end ; happy+4 ; rep+1 ; log:You had lunch with a child from {partnerv}. She’s immune now.
> “Who told you to wait here?” => It was the headmaster. He’d only meant for a moment. He’s so sorry that he carries her bag for a week. -> end ; rep+2 ; heal+3 ; log:A child from {partnerv} waited next to a tree for three days, and you were the one who asked why.`},
{id:'fire',t:'One Fire, Two Guards',i:'🔥',a:[14,75],when:'treaty.watch&ninja&!kage',pr:74,d:'It’s your week at the border. You’re not alone there.',p:'The border',b:`
# fire
The treaty says one fire. It doesn’t say who gets the wood.
On the other side of it there’s a man from {partnerv}, as broad as a door. He hasn’t said a word for two nights. On the third one he unpacks a board and small round stones.
> Play => You lose eleven times. The twelfth time he’s looking at the moon when he moves. You’ll never know whether it was on purpose. -> game ; happy+3
> “Are you spying on us?” => “Yes,” he says. “And you?” “Yes.” “Good,” he says. “Then we can stop pretending that we’re cold because of the view.” -> game
> Get the wood => When you come back, he’s got the wood, too. Now it’s a very big fire. They can see it in both villages, and in both somebody gets a fright. -> game
# game
Towards morning there’s something moving in the bushes. You’re both on your feet. It’s a boy with a cart, a smuggler, perhaps fourteen. The cart’s full of onions.
The big man looks at you. It’s his side. It’s also yours.
> “I didn’t see anything.” => “I saw a badger,” says the big man. The badger leaves you six onions. -> end ; happy+4 ; quarrel:-3 ; log:At the border you and a man from {partnerv} saw a badger with a cart.
> Write a report. Both of you, the same one. => It takes until noon, because he spells differently. It’s the first report that’s ever been signed by both villages. It’s about onions. -> end ; rep+4 ; log:You and a guard from {partnerv} wrote the first joint report in history. It was about onions.`},
{id:'halves',t:'In Two Halves',i:'✂️',a:[16,100],when:'tornup&kage',now:true,pr:160,mood:'hard',d:'The treaty with {partnerv} has come back. It’s been torn down the middle, very neatly.',p:'Your office',b:`
# desk
They’ve sent you both halves. It’s so that you’ll know that they haven’t simply lost it.
“We could burn it,” says your secretary, “and say that it never got here.”
> Get some glue => You sit there until midnight with a brush, like a child. It’s crooked in the end. You send it back like that, with a letter: “I’ve still got my half of it.” -> glue ; quarrel:-16
> Send a copy of the first page back, and nothing else => On the first page there’s a name. It’s the reason you all travelled there. They won’t answer. But for a few months it’s quieter at the border. -> end ; quarrel:-8 ; log:The treaty came back torn. You sent the name back to them.
> “Then we don’t need to keep to it, either.” => It’s logical. Everything that follows is quite logical as well. -> end ; quarrel:+14 ; rep+2 ; log:The treaty with {partnerv} was torn, and you threw your half away, too.
# glue
Weeks later a parcel arrives. Inside there’s a jar of better glue.
> Put it on the shelf where you can see it => Whoever asks about it is told the whole story. It takes an hour. You’ve got the time. -> end ; quarrel:-8 ; happy+4 ; log:The treaty with {partnerv} was torn. You glued it, and they sent you better glue.`},
{id:'debt',t:'A Promise in Slippers',i:'🤝',a:[16,100],when:'owing&kage',now:true,pr:150,d:'{^debtor} has written to you. It’s about a certain night.',p:'Your office',b:`
# desk
“You were standing in my doorway,” writes {debtor}, “with a candle, in slippers, and you promised me something: {debt}. The paper never came to anything. I’d like to know whether the sentence did.”
You remember the slippers. You remember the sentence, too.
> Keep it, without a treaty and without a summit => Your council needs three weeks to understand it. “But nobody can force you to!” they say. “That’s right,” you say. -> end ; honour ; ryo-3000 ; rep+4 ; log:You kept a promise to {debtor} that nobody could have held you to.
> “That was meant for a signature that never came.” => It’s correct. You read the letter through again and find no mistake in it. That’s exactly what’s wrong with it. -> end ; renege ; log:You explained to {debtor} why a promise wasn’t one.`},
{id:'stone_tale',t:'What They Tell about the Table',i:'🍵',a:[8,100],when:'treaty',chance:.25,mood:'soft',d:'In the teahouse somebody’s telling the story of the summit. He wasn’t there.',p:'A teahouse in {V}',b:`
# tea
In his version there were seven Kage, a dragon, and the treaty was written in blood. The whole teahouse is hanging on his every word. In {partnerv}, somebody’s surely telling it as well at this moment, with another dragon.
> “How big was the dragon?” => He shows you. He needs to stand on a table for it. -> end ; happy+5 ; log:You heard how the summit really was. There was a dragon.
> Tell him that it was mostly about commas => He thinks about it. “Nobody would pay for my tea for that,” he says. -> end ; happy+3
> Pay for his tea => As long as they tell stories about the table, nobody’s telling any about the border. -> end ; happy+4 ; heal+3 ; ryo-50 ; log:You paid for the tea of a man who made the summit bigger than it was.`}]}}
});
