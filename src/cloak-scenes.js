/* Akatsuki from the inside, from the other side, and from the kitchen (kind `cloak`, cloak.js).
   red: the cloak with the clouds. blue: you stand beside the host they're after. host: they've got you. peace: Yahiko's road crews.
   `if` says when a scene may come; the first one that may is the next one. K is the partner, Q the host of this hunt. */
ENGINE.pack('Akatsuki',{cloak:{
red:{title:'Akatsuki',icon:'☁️',scenes:[
{id:'ring',if:'!saidring',t:'Ten Fingers',p:'A cave that nobody’s supposed to know',b:`
# cave
Ten shapes are standing on ten stone fingers. Most of them flicker, because they aren’t really here. Pain’s voice comes from everywhere: “We bring the world a pain it won’t forget. After that there’ll be peace.” Somebody yawns.
A ring lies in your hand. It’s too big for every finger but one.
> Put it on => It gets warm. Now you hear all of them breathing. -> pair
> “Whose was it before?” => “Somebody who asked a lot,” says a deep voice. A few of them laugh. Konan doesn’t. -> pair ; esteem:-2 ; keep:asked
# pair
“Nobody walks alone here,” says Pain. “One acts, the other sees that it’s done.” He leaves it to you whom you walk with. Perhaps he wants to know what sort of person you are.
> ?open.kisame| Kisame. He’s the only one who said good evening => “Good choice,” says Kisame. “The sword doesn’t bite people it’s been introduced to.” He introduces you. -> end ; mate:kisame ; keep:saidring
> ?open.kakuzu| Kakuzu. He’s counting something => “You’ll pay for your own meals,” says Kakuzu, and with that it’s settled. -> end ; mate:kakuzu ; keep:saidring
> ?open.sasori| Sasori. He’s been ready since yesterday => “Don’t keep me waiting,” says a voice out of the hunched figure. You haven’t moved yet. You’re already late. -> end ; mate:sasori ; keep:saidring
> ?open.deidara| Deidara. He’s moulding a bird under his cloak => “You’ve got an eye for art, hm!” says Deidara. The bird sneezes. Something small explodes. -> end ; mate:deidara ; keep:saidring
> ?open.itachi| Itachi. He’s looking at the exit, like you => Itachi nods. It’s ten minutes before you notice that this was a whole conversation. -> end ; mate:itachi ; keep:saidring
> “Give me whoever’s left over.” => It’s quiet. Then paper rustles. “That’d be me,” says Konan. -> end ; mate:konan ; keep:saidring ; log:You put on Akatsuki’s ring.`},

{id:'bill',if:'saidring&!saidbill&matehere',w:{K:'cellmate'},t:'The First Bill',p:'A road, two cloaks',b:`
# road @K
It’s your first job together: a warlord in the north won’t pay for a battle that Akatsuki won for him. Forty men are sitting in his house, and all of them know that you’re coming.
[mate.kisame:“We could knock,” says Kisame. “It surprises people.”|mate.kakuzu:“Twelve per cent interest,” says Kakuzu. “Per day. He’s had it in writing.”|mate.sasori:“You’ve got until the tea’s ready,” says Sasori. There isn’t any tea on.|mate.deidara:“I’ve only got to breathe on the roof, hm,” says Deidara. “Say something! It’s got such an ugly roof.”|mate.itachi:Itachi’s looking at a window on the second floor. There’s a child’s drawing stuck to it.|Konan folds a letter for the warlord. It’s got very sharp edges.]
> Go in by the front door, and collect -> paid / mess ; test:ninjutsu|46
> Find the one he’s afraid of. It isn’t you -> wife / mess ; test:perception|44
> “What’s the most he can pay without his people starving?” -> sum
# paid
Thirty-eight of them run. Two have fallen asleep standing up. The warlord counts it out for you, and then he counts it again, because your partner’s looking at him like that.
> Take exactly what he owes => {^K} looks at what you’ve left lying there, and then at you. {^K.he} doesn’t say what {K.he} thinks of it. -> end ; esteem:+4 ; ryo+6000 ; mates:+4 ; keep:saidbill
> Take everything => It’s heavy. Behind you somebody’s crying, quietly, so that you won’t come back. -> end ; esteem:+8 ; ryo+15000 ; rep-6 ; trauma+3 ; keep:saidbill ; keep:greedy
# wife
It’s his mother. She’s small, she’s eighty, and she had no idea that he owes anybody anything. She takes off a slipper.
Ten minutes later you’ve got the money, a bag of dried plums and an apology in his very best handwriting.
> Share the plums on the way home => {^K} eats them without a word and keeps the stones. In the evening you find one of them in your bag, polished. -> end ; esteem:+6 ; ryo+6000 ; mates:+10 ; happy+3 ; keep:saidbill ; log:You collected a debt for Akatsuki with the help of a slipper.
# sum
You sit down with his books. It’s two in the morning before you’ve got a number, and it’s an honest one. The warlord stares at it as if it was a miracle.
“You’re strange,” {K} tells you outside.
> “He’ll still be paying next year. A dead man won’t.” => [mate.kakuzu:Kakuzu stands still. “That,” he says slowly, “is the most beautiful thing I’ve heard for forty years.”|{^K} thinks about it for a mile. “That’s true,” {K.he} says then, and {K.he} sounds annoyed.] -> end ; esteem:+5 ; ryo+4000 ; mates:+8 ; keep:saidbill
# mess
It goes wrong, and then it goes up in flames. You’re lying in a ditch with one sleeve. {^K} lies down next to you, so as not to be seen.
> “Whose idea was that?” => “Yours,” says {K}. After a while there’s a noise. You think that {K.he}’s laughing. -> end ; hp-10 ; esteem:-3 ; mates:+6 ; keep:saidbill
> Go back in, on your own => You come out at dawn, with the money and a black eye. {^K} has waited. {^K.he} needn’t have. -> end ; hp-15 ; esteem:+7 ; ryo+6000 ; mates:+5 ; keep:saidbill`},

{id:'statue',if:'caught',w:{Q:'quarry'},t:'Three Days',p:'The cave with the statue',b:`
# day1 @Q
The statue’s got nine eyes, and one of them is waiting. {^Q}’s lying underneath. You’re sitting on your finger of stone and giving your chakra, along with the others, and it’ll take three days. “Don’t look,” somebody advises you. “It’s easier.”
> Look => {^Q} is looking back. {^Q.he} doesn’t say anything. {^Q.he}’s learned your face by heart by now. -> night ; trauma+4
> Don’t look => You look at your hands instead. The ring’s glowing. That’s no better. -> night
# night
In the second night the others doze off, one by one. The chain round {Q.his} wrists is within your reach. It’d take ten breaths. On the finger next to you one eye’s still open, or it’s only the light.
> Cut the chain -> run / seen ; test:speed|52
> ?mate.itachi| Look at Itachi => He’s awake. He looks at you, he looks at the chain, and then he closes his eyes, very slowly. For ten breaths. -> run
> ?plotkonan| Look at Konan => A single sheet of paper slides over the ground and lies down on the lock. It’s sharper than it looks. -> run
> Hold out until the third day => At the end it’s quiet. One eye of the statue has opened. Somebody carries {Q} out, and there isn’t any hurry about it any more. -> end ; drain ; esteem:+15 ; trauma+12 ; rep-10 ; log:The beast is in the statue. {^Q} didn’t live through it.
# run
You carry {Q} further than you’d have thought you could. At the river {Q.he} pushes you away and stands on {Q.his} own feet, swaying.
“Why?” asks {Q}. {^Q.he} really can’t explain it to {Q.himself}.
> “I looked.” => {^Q} nods. “If they ask, you hit me,” {Q.he} says, and then {Q.he} hits you, so that it’ll look right. It looks very right. -> end ; loose ; hp-8 ; heal+6
> “Go. Before I think about it.” => {^Q.he} goes. By the time they find the chain, you’re back on your finger and snoring as loudly as you can. -> end ; loose ; heal+4
# seen
“Oh dear,” somebody says very politely behind you. It isn’t a dream. You’re standing there with half a chain in your hand, and eight pairs of eyes open.
> Throw the half to {Q} and draw your weapon -> away / beaten ; fight:Akatsuki’s sentry||S
> “I wanted to see if it holds.” => It’s so silent that you hear the statue. “It holds,” says Pain. He knows. You’ll sit on that finger until the third day, with a guard. -> end ; drain ; esteem:-25 ; trauma+10 ; log:You were caught at {Q}’s chain, a night too late.
# away
You don’t win. You only need long enough, and you’ve got that. At the entrance to the cave {Q} has broken off a piece of the mountain. It’s holding.
> Tear off the cloak and run => It floats down the river behind you for a while, as if it wanted to come along. -> end ; loose ; out:thrown ; hp-20 ; log:You freed {Q} and ran from Akatsuki.
# beaten
When you wake up, it’s over. Nobody’s killed you. That was Konan’s doing, and it was all that she could do. You’ve got a scar where the ring was.
> Go, while you still can => Nobody stops you. That’s the worst thing about it: they aren’t afraid of you. -> end ; drain ; out:thrown ; hp-30 ; trauma+10 ; log:You tried to free {Q}, and couldn’t.`},

{id:'yugito',host:'yugito_nii',if:'hunting',w:{Q:'quarry',K:'~cellmate'},t:'She Locked the Door Herself',p:'The tunnels under a Kumo border town',b:`
# tunnel @Q
You’ve been following her for three hours. Then there’s a bang at both ends of the tunnel, and it’s dark. “Good,” says a voice. “Now I’ve got you.” Two eyes light up, one green, one yellow.
She’s the one who was hunting.
> “Clever. I’d have done it the same way.” => “I know,” says Yugito Nii. “I’ve been reading your tracks since Tuesday. You limp a little, on the left.” It’s true. -> talk
> Attack before the blue fire gets here -> down / burnt ; fight:yugito_nii||S
# talk
“There’s a school up there,” she says. “I could’ve had this out in the open, but there’s a school up there.” Your ring’s glowing. So are her hands.
> Fight her, down here -> down / burnt ; fight:yugito_nii||S
> “The others are coming in the autumn. Not me. They’ll come at night, and there’ll be two of them.” => It’s quiet for a long time. Then she kicks a hole into the wall she’s built. “Left leg,” she says. “Have it seen to.” -> end ; warned ; esteem:-8 ; heal+3 ; log:You told Yugito Nii when they’d come.
# down
She’s lying in the ashes of her own trap. She’s still got her hand on the wall, so that it doesn’t come down on the school.
> Prop the wall up first. Then take her along => It costs you an hour. “What took you so long?” [K:asks {K}|somebody asks later]. You say that it was the dust. -> end ; catch ; esteem:+10 ; trauma+3
> Leave her lying there. “She got away.” => [mate.kakuzu:“That’s coming off your share,” says Kakuzu.|Nobody believes you. Nobody says so.] A blue spark’s still glowing on your sleeve. You let it. -> end ; warned ; esteem:-12 ; heal+4
# burnt
You find the way out because you’re on fire, and it’s got something to do with light. Behind you, she’s holding the wall up and swearing. The school’s still standing.
> Get away => For weeks everything you eat tastes of smoke. -> end ; missed ; hp-22 ; esteem:-6`},

{id:'roshi',host:'roshi',if:'hunting',w:{Q:'quarry',K:'~cellmate'},t:'The Old Man Doesn’t Stop',p:'A field of black stone, still warm',b:`
# lava @Q
Rōshi’s been walking for forty years. He’s got a hat, a stick and a face like a slammed door. “You’re the third lot this month,” he says without turning round. “You can carry the bag.”
> Carry the bag => It’s got a teapot in it, a spare pair of socks, and a picture of a monkey, drawn by a child or by him. -> walk
> Stand in his way -> down / melted ; fight:roshi||S
# walk
“He’s called Son Gokū,” Rōshi says after a while. He’s talking about the beast. “Forty years, and I found out last winter. I never asked. Do you know what that’s like? You live with somebody for forty years, and you never ask.”
> “What did he say, when you asked?” => “‘Finally,’” says Rōshi. He walks a bit faster for a while, so that you can’t see his face. -> choose ; heal+3
> “I’ve got to take you with me.” => “I know,” he says. “Tea first.” -> choose
# choose
The pot’s boiling on a crack in the ground. He pours you the first cup. [K:{^K}’s waiting at the edge of the stones|They’re waiting for you in the west], and it’s getting dark.
> Now -> down / melted ; fight:roshi||S
> “Walk north. We’re looking in the south.” => Rōshi drinks up. “You’ve got a bad job,” he says, takes his bag back, and gives you the socks. They’re warm. -> end ; warned ; esteem:-8 ; item:Rōshi’s socks=Knitted by himself. They stay warm for some reason. ; log:You sent Akatsuki south, and Rōshi north.
# down
“Hm,” says Rōshi from the ground. “I’d have liked to talk to him for another year.” He means the monkey.
> Take him along => He walks by himself. He asks you twice whether you’ve got the teapot. -> end ; catch ; esteem:+10 ; trauma+6
> Give him the year => “That’s not how it works,” says Rōshi. “Yes, it is,” you say. “Go on. Before I count to ten.” You count very slowly. -> end ; warned ; esteem:-12 ; heal+4
# melted
The ground isn’t ground any more. You jump from stone to stone, and then there’s one stone too few.
> Hold on to the stick he’s holding out to you => He pulls you out, sits you down on something solid, and walks on. He’s kept the bag this time. -> end ; missed ; hp-25 ; esteem:-6`},

{id:'han',host:'han_iwa',if:'hunting',w:{Q:'quarry',K:'~cellmate'},t:'Steam',p:'A bathhouse in the mountains, closed',b:`
# bath @Q
Everybody’s left the bathhouse, because the big man in the red armour came. He’s sitting in the empty hall with his feet in the water. He’s used to it.
“You’re not running,” says Han. It sounds as if he was asking what’s wrong with you.
> Sit down on the edge and put your feet in, too => He moves over. It’s a very big bath. He moves over all the same. -> talk
> Lock the door behind you -> down / boiled ; fight:han_iwa||S
# talk
“When I was six, they told the other children not to throw stones at me,” says Han. “Because it might make me angry. Not because it hurts.” The steam’s coming out of his armour in small, regular puffs. “And what does Akatsuki want me for?”
> “The beast. You don’t survive it.” => “That’s the first honest thing anybody from outside’s ever said to me,” says Han. He thinks. “I’d still rather live.” -> choose
> “You’d be somebody there.” => He looks at you for a while. “I’ve heard that one before,” he says. “From Iwa.” -> choose
# choose
Outside [K:{K} knocks|somebody knocks] on the wall. Twice. That means now.
> Do it -> down / boiled ; fight:han_iwa||S
> “There’s a back way out, through the boiler room.” => He hardly fits through. Somebody has to push. When he’s outside, he stands in the snow for a moment, and steam’s rising from him as if from a good soup. “My name’s Han,” he says. “In case you’d like to know.” -> end ; warned ; esteem:-8 ; heal+4 ; log:You pushed Han out through a boiler room.
# down
The hall’s full of white. He’s sitting in it as before, only the armour isn’t puffing any more. “Did I hurt anybody?” he asks.
> “No.” Take him along => It takes four people to carry him. He apologises for that. -> end ; catch ; esteem:+10 ; trauma+8
> “No. Go home.” => “I haven’t got one,” says Han. “Then somewhere else,” you say. You tell [K:{K}|the others] that he’s evaporated. It’s the worst lie of your life. -> end ; warned ; esteem:-12 ; heal+4
# boiled
You’re as red as a crab, and you’re lying in the snow. That was the wall you came through. Han’s looking through the hole. “Sorry,” he says. He means it, too.
> Lie there for a bit => It hisses. [K:{^K} waits till it stops hissing.|It takes quite a while to stop.] -> end ; missed ; hp-24 ; esteem:-6`},

{id:'utakata',host:'utakata',if:'hunting',w:{Q:'quarry',K:'~cellmate'},t:'A Pipe and a Pupil',p:'A jetty on a very quiet lake',b:`
# lake @Q
A man in a blue kimono’s sitting on the jetty and blowing soap bubbles. In each of them there’s a tiny lake. Behind him a girl’s practising the same hand sign over and over again. “She isn’t my pupil,” says Utakata. “She only thinks she is.”
> Wait until the girl’s gone => She won’t go. She’s seen your cloak. She goes and stands in front of him, and her knees are shaking. -> girl
> Attack from the water -> down / popped ; fight:utakata||S
# girl
“My master once wanted to take the thing out of me,” says Utakata quietly. “I thought he wanted to kill me. So I killed him. Since then I’ve been on the road.” He looks at the girl. “She doesn’t know that yet.” She does now.
“I don’t care!” she shouts. “Stand up straight!”
> “Take her and go across the lake. Don’t stop in Kiri.” => He holds out a bubble to you. It’s got you in it, very small, without the cloak. It bursts on the way home. You’ve still seen it. -> end ; warned ; esteem:-8 ; heal+5 ; log:You let Utakata go, and his pupil who isn’t one.
> “Then send her away. It’s you I’m here for.” => He puts the girl into the biggest bubble that he’s ever blown, and she floats off over the lake, drumming on it with her fists. You both wait until one can’t hear it any more. -> duel
# duel
“Thank you,” says Utakata and puts his pipe away. “Now.”
> Now -> down / popped ; fight:utakata||S
# down
He’s lying on the jetty, and the pipe has rolled into the water. “Tell her that I was a bad teacher,” he says. “Then it’ll be easier for her.”
> Fish the pipe out, and take him along => You carry the pipe about with you for a week. You don’t find anybody who wants it. -> end ; catch ; esteem:+10 ; trauma+8
> “Tell her yourself.” => You leave him lying there. When you look back from the hill, a bubble’s coming back over the lake, much too fast, and it’s shouting. -> end ; warned ; esteem:-12 ; heal+5
# popped
You wake up in a bubble in the middle of the lake. It’s quite comfortable. You can’t get out, that’s the only thing.
> Wait => It bursts in the evening. The jetty’s empty. Somebody’s left you a towel. -> end ; missed ; hp-14 ; esteem:-6`},

{id:'doubt',if:'saidbill&!saiddoubt&matehere',w:{K:'cellmate'},t:'What You’re Here For',p:'An inn, one room, rain',b:`
# inn @K
There’s only one room left, and the roof leaks. You’re both sitting next to the bucket. Sooner or later somebody says something in a night like that.
[mate.kisame:“I used to kill my own people, so that they couldn’t talk,” says Kisame. “That was my job. Once a girl gave me half her lunch first.” He watches the drops. “I’d like to see a world without lies. Even if it’s only a dream.”|mate.kakuzu:“They sent me to kill the First Hokage,” says Kakuzu. “I came back alive, and for that they put me in prison. My own village. Since then I’ve only trusted money. It’s never pretended to like me.”|mate.sasori:“I once built my parents again,” says Sasori. “They could hug. I’d made a mistake with the hands. They always let go too soon.” It’s the longest sentence you’ve ever heard from him.|mate.deidara:“They didn’t ask me, hm,” says Deidara. “He looked at me with those red eyes, and I’d lost. And do you know what the worst thing was? It was BEAUTIFUL.” He crushes a clay spider.|mate.itachi:“I’ve got a brother,” says Itachi. That’s all. After quite some time he adds: “He likes tomatoes.”|“We were three,” says Konan. “We shared a fish. One of us always said he wasn’t hungry. That was him.” She folds something very small. It’s a fish.]
> Tell {K.him} why you are here => You haven’t told anybody else. {^K} listens to the end. The bucket’s nearly full by then. -> end ; mates:+12 ; heal+6 ; keep:saiddoubt ; keep:with
> “And that’s what the beasts are for?” => {^K} looks at the door before {K.he} answers. “Don’t ask that out loud,” {K.he} says. {^K.he} doesn’t say “no”. -> end ; mates:+5 ; keep:saiddoubt ; keep:wonder
> Empty the bucket and say nothing => When you come back, {K} has gone to sleep, or {K.he}’s decided to look like it. -> end ; esteem:+3 ; keep:saiddoubt`},

{id:'mask',if:'saiddoubt&!saidmask&open.konan&!mate.konan',w:{N:'konan'},t:'The Eleventh Voice',p:'A stairwell in the tower of Ame',b:`
# stairs @N
You’ve counted. There are ten rings. In the last meeting there were eleven people breathing. A crane made of paper leads you up the stairs, and there’s Konan, and she looks as if she hadn’t slept.
“He wears a mask,” she says. “He tells Pain what to say. Before every meeting. I’ve been standing at that door for ten years, and tonight I heard: ‘When it’s done, we won’t need the two of them any more.’”
> “Then we’ll stop him.” => She lays a sheet of paper in your hand. It’s blank. “If it catches fire,” she says, “come at once.” -> end ; keep:saidmask ; keep:plotkonan ; bond:N+15
> “Does Pain know what you’ve told me?” => “If he knew, he’d have to do something about it,” says Konan. “He never does anything about it.” -> end ; keep:saidmask ; keep:plotkonan ; bond:N+8
> Go to Pain with it => He listens to you with six faces. “I know what he is,” he says. “I need him.” Then all six of them look at the door behind which Konan’s standing. You haven’t done her any good. -> end ; keep:saidmask ; esteem:+10 ; bond:N-25
> Go to the man with the mask => He’s sitting on a railing and dangling his legs. “Ooh, a secret!” he says in a funny voice. Then in another one: “You’ll go far.” You feel cold for days. -> end ; keep:saidmask ; keep:masked ; esteem:+15 ; bond:N-30 ; trauma+4`},

{id:'throne',if:'saidring&saiddoubt&!saidthrone&open.nagato_uzumaki&year.72',w:{N:'nagato_uzumaki',K:'~cellmate'},t:'The Machine at the Top',p:'The highest room in Ame',b:`
# top @N
Behind the last door there’s no god. There’s a thin man in a machine with too many legs, and he’s got rods in his back. He looks at you out of eyes with rings in them.
“So you’ve found me,” says Nagato. “What do you want? They all want something, when they get this far.”
> “To take your place.” => He doesn’t laugh. “Do you know what it’s like up here?” he asks. “It rains, and everybody thinks that it’s you.” -> duel
> “To ask you what Yahiko would say to it.” => Something in the machine stops ticking. -> talk
> “Nothing. I only wanted to see your face.” => “Now you’ve seen it,” says Nagato. He seems to be ashamed of it. “Close the door. There’s a draught.” -> end ; keep:saidthrone ; esteem:+4 ; log:You saw who Pain really is, and closed the door again.
# talk
“He’d say: it’s only one more war,” says Nagato. “After that nobody’ll want one any more.”
“He never said anything like that,” says somebody. [open.konan:Konan’s in the doorway. She’s holding a pot. It’s dented, there’s still soot on it, and it’s big enough for a whole country.|There’s a dented pot on the shelf. It’s been washed, over and over again, and it’s never been used again. That’s what said it.]
> ?plotkonan| “Tell him what you heard on the stairs.” => Konan tells him. All of it. About the mask, and about “the two of them”. By the end she’s holding on to the pot with both hands. -> turn
> “One more war’s what everybody says who starts one.” -> turn / no ; test:willpower|54
> “He said that you’d change the world. He didn’t say what into.” -> turn / no ; test:intelligence|54
# turn
It takes until it’s light. He pulls the rods out one by one, and [open.konan:Konan|you] counts along quietly. Six faces fall over in the yard, and nobody’ll need them any more.
“What do we do now?” asks Nagato. He’s smaller than you thought.
> Fill the pot => The first soup’s terrible. By noon there are two hundred people standing in the queue. Outside it’s stopped raining, and the whole town’s looking up, worried. -> end ; keep:saidthrone ; reform ; rep+20 ; heal+12 ; log:You talked Pain down from his tower. There’s soup now.
# no
“You didn’t know him,” says Nagato. The machine begins to tick again, faster than before. You’re out in the corridor and you don’t remember the way.
> Go => You’re still alive. You think about it for weeks, and why. -> end ; keep:saidthrone ; esteem:-15 ; hp-15 ; keep:nagatono
# duel
“Then take it,” he says. All six of them are standing behind you. [K:{^K} has come with you after all, without a word, and takes up position at your back.|You’re alone, and the room’s very small.]
> Now -> won / lost ; fight:nagato_uzumaki|spar|S
> ?K&with| “Two against six,” says [K:{K}|somebody]. “I’ve had worse.” -> won / lost ; test:ninjutsu|56
# won
The last of the six is lying on the stairs. Nagato’s lifted his hands. They’re like twigs. “Good,” he says. “Then it’s your rain now.” [open.konan:Konan looks from him to you and takes a step to the side. She doesn’t bow.|]
All of them are waiting for you to say something. They’re standing on their fingers, and they’re quite real this time.
> “It goes on. But nobody lies to anybody any more.” => It’s quiet, then Kisame begins to clap, all by himself. The man with the mask isn’t clapping. He’s got his head on one side. -> end ; keep:saidthrone ; lead ; esteem:+30 ; log:You lead Akatsuki.
> “It’s over. Go home, all of you.” => “We haven’t got one,” somebody says. “Then we’ll start with that,” you say. You find the pot on Nagato’s shelf. -> end ; keep:saidthrone ; lead ; reform ; rep+20 ; heal+8 ; log:You took over Akatsuki, and ended the hunt.
# lost
You wake up in the yard, in the rain. Somebody’s put a paper umbrella over you. It won’t hold for long, but it was meant kindly.
> Go back to your finger => Nobody mentions it. That’s how you know that all of them know. -> end ; keep:saidthrone ; hp-30 ; esteem:-10
> Leave the ring under the umbrella => It’s your finger, but it takes three days until it feels like yours again. -> end ; keep:saidthrone ; hp-30 ; out:left ; log:You lost to Pain, and left Akatsuki.`},

{id:'newmate',if:'saidring&nomate&!year.80',t:'An Empty Half of the Road',p:'The cave',b:`
# cave
You’ve come alone. On the finger beside yours there’s nobody. “There’ll be a replacement,” says Pain. That’s how it’s said here.
> ?open.kisame| Look at Kisame => “I’m free,” he says. “Mine only ever talked to crows.” -> end ; mate:kisame
> ?open.kakuzu| Look at Kakuzu => “I’ve worn out several,” says Kakuzu. “I’m only saying.” -> end ; mate:kakuzu
> ?open.sasori| Look at Sasori => “You’re punctual,” says Sasori. From him that’s a declaration of love. -> end ; mate:sasori
> ?open.konan| Look at Konan => A paper crane settles on the empty stone. -> end ; mate:konan
> “I’ll walk alone.” => “Nobody walks alone here,” says Pain. Nobody comes along all the same. -> end ; keep:solo ; trauma+3 ; esteem:-3`},

{id:'ashes',if:'saidring&year.80',t:'Ten Rings, One Table',p:'The cave, no flickering any more',b:`
# cave
The war’s over. Nobody’s called you. You’ve come all the same, to look. The statue’s gone, and the fingers have been broken off. On one of the stumps somebody’s laid out rings, seven of them, in a row, neatly.
[mateback:“I thought you’d come,” says a voice. It’s your partner.|The space beside you stays empty. You catch yourself leaving room for somebody.]
> Put yours down next to them => It makes the same small sound as the other seven must have made. You stand there for a moment. Then you go out, and it’s an ordinary day. -> end ; out:end ; heal+8 ; log:You laid your ring down with the others. Akatsuki is over.
> Bury them. All of them => You don’t know any prayers for that. So you say what each of them liked. One liked counting, one liked swimming, one liked noise. -> end ; out:end ; heal+10 ; rep+4 ; log:You buried Akatsuki’s rings, and said what each of them had liked.
> Take them to the nearest gate, and say who you are => The guard’s about nineteen. He looks at the seven rings, then at the eighth, on your finger, and he forgets the regulations. “Would you like to sit down?” he asks. They write until morning. -> end ; out:end ; rep+15 ; heal+4 ; log:You brought the rings to the gate, and told them everything.`},

{id:'price',if:'gone.1&matehere&!saidprice',w:{K:'cellmate'},t:'One Acts, the Other Sees That It’s Done',p:'Your door, evening',b:`
# door @K
There’s a cloak hanging on your garden fence, black, with red clouds. {^K}’s sitting beside it on the step. {^K.he} could have come in at night. {^K.he}’s waited until you’d eaten.
“You know why I’m here,” says {K}.
> “Because he sent you. Do you want some tea?” => {^K} looks at the cup for a very long time. [with:“You told me why you’d joined, that night with the bucket,” {K.he} says. “I’ve been thinking about it all the way here. It’s a long way.”|“You make it difficult,” {K.he} says.] -> tea
> Go out into the yard, away from the house -> held / fell ; fight:K||S
# tea
{^K} turns the cup round once, so that the handle’s on the left. You’ve never told {K.him} that you noticed that.
> ?with| “Then you know why I left.” => “Yes,” says {K}. {^K.he} drinks up, takes the cloak off the fence, and tears it down the middle. “I found this,” {K.he} says. “In a river. You were still in it.” {^K.he} doesn’t come back. -> end ; keep:saidprice ; mates:+10 ; heal+6 ; log:Your old partner told Akatsuki that you’re dead.
> “Finish your tea first.” => {^K.he} finishes the tea. Then {K.he} washes the cup. Then there isn’t anything else to do. -> yard
> “Come in for good. There’s a second room.” -> stay / yard ; test:willpower|60
# stay
{^K} laughs out loud. It’s frightening, and then it isn’t any more. “You’d really do it,” {K.he} says. {^K.he} can’t. But {K.he} goes, and {K.he} takes the cloak along, and in spring there’s a bag of dried plums on your step.
> Leave the light on => It burns the whole winter. -> end ; keep:saidprice ; mates:+15 ; heal+8 ; log:Your old partner came to kill you, and left with an invitation.
# yard
The yard isn’t big. You both know how the other one starts.
> Now -> held / fell ; fight:K||S
# held
{^K}’s sitting against the wall and holding {K.his} side. “Good,” {K.he} says. “I’ll say there were ten of you.”
> Bandage {K.him} up => Neither of you says anything. In the morning the step’s empty, and it’s been swept. -> end ; keep:saidprice ; mates:+8 ; hp-10 ; log:Akatsuki sent your old partner. You both survived it.
# fell
It’s cold on the ground. {^K}’s standing over you. {^K.he} raises {K.his} hand, and then somewhere in the house a light goes on.
“That’s what it looks like when it’s done,” {K} says loudly, to nobody, and {K.he} lets {K.his} hand drop.
> Lie still until the steps have gone => You lie still for a very long time. It’s the best thing you’ve ever acted. -> end ; keep:saidprice ; hp-35 ; trauma+6 ; log:Akatsuki believes that you’re dead.`}
]},

blue:{title:'They’re Coming for the Host',icon:'🐾',scenes:[
{id:'yugito',host:'yugito_nii',if:'guarding',w:{Q:'quarry'},t:'The Trap Has Two Doors',p:'The tunnels under a Kumo border town',b:`
# tunnel @Q
“I’m going to lock them in with me,” says Yugito Nii. She’s laid wire on both ends of the tunnel. “They think I’m running away. I need somebody at the second door.”
“What if it goes wrong?” “Then you lock it all the same,” she says.
> “No. Then I’ll come in.” => She looks at you for a moment. Then she draws a small arrow on the wall. “That stone’s loose,” she says. “Only if you mean it.” -> dark ; bond:Q+12
> “All right.” => “Good,” she says. She doesn’t look as if she thought it was good. -> dark ; bond:Q+3
# dark
Two men in black cloaks go past you, so close that you smell the blood on one of them. The first one’s praying loudly. The other one’s complaining about the price of the inn. Then there’s a bang, and it turns blue in there. It stays blue for a long time. Then it goes out.
> Through the loose stone, into the smoke -> out / late ; test:ninjutsu|50
> Bring the first door down on the two of them -> out / late ; test:strength|50
# out
You’ve got her by the collar, and she’s got the wall with her foot, and the three of you, with the cat, fall out into the street in front of the school. Behind you the tunnel falls in. Somebody’s still swearing down there. He’s swearing about money.
> “You kicked that wall.” => “It was in the way,” says Yugito. Then she sits down on the kerb and laughs till the children look out of the windows. -> end ; shield ; rep+10 ; bond:Q+15 ; log:You got Yugito Nii out of her own trap.
# late
When the smoke’s gone, both doors are still locked. There are three holes in the ceiling, and nobody’s there any more. On the wall there’s a small arrow.
> Follow the blood => It leads west. It’s fresh. They’ll need three days for it, you’ve read that somewhere. -> end ; nabbed ; trauma+5`},

{id:'roshi',host:'roshi',if:'guarding',w:{Q:'quarry'},t:'I Don’t Need Anybody',p:'A road in the Land of Earth',b:`
# road @Q
“Go home,” says Rōshi. He’s said it eleven times today. The Tsuchikage’s sent you to protect him, and he hasn’t asked anybody to.
“Two people in black cloaks have asked for you in the last village,” you say. “Then they’ll have been told that I’m unbearable,” says Rōshi.
> Walk ten steps behind him => At night there are two cups by the fire. He says that he miscounted. -> camp ; bond:Q+8
> Walk beside him and complain, too => You complain about the weather, your boots, and the Tsuchikage’s handwriting. He joins in. It’s the best day he’s had for years. -> camp ; bond:Q+14
# camp
He wakes you before it’s light. “They’re here,” he says. “The big one with the shark face and one more. I’ll walk on. You stay lying there.” He’s put his hat on you, so that you wouldn’t get cold.
> Put on his coat, too, and walk the other way -> fooled / seen ; test:intelligence|50
> “We’ll do it together, you old mule.” -> fooled / seen ; fight:kisame_hoshigaki|spar|S
# fooled
It’s a whole morning before they notice whose hat that is. By then the ground behind you is lava, and in front of you there’s a border. Rōshi’s already sitting there and looking at the sun, as if you were late.
> Give him the hat back => “Keep it,” he says. “It makes you look as if you’d understood something.” -> end ; shield ; rep+10 ; bond:Q+15 ; item:Rōshi’s hat=It smells of smoke and bad temper. ; log:You walked away in Rōshi’s hat, and Akatsuki followed the hat.
# seen
You find the stick first. It’s been put down neatly at the side of the road. He’d never have done that.
> Take the stick and run => A trail of wet footprints leads into the hills, and it hasn’t rained. -> end ; nabbed ; trauma+5`},

{id:'han',host:'han_iwa',if:'guarding',w:{Q:'quarry'},t:'Guarded',p:'A house with bars on the inside',b:`
# house @Q
“You’re to guard him,” they told you in Iwa. Only when you’re there do you see which side of the door the bolt’s on.
Han’s sitting at a table that’s much too small for him, and doing a jigsaw puzzle. There’s one piece missing. “It’s always been missing,” he says. “They come every autumn and count me. Are you the counting?”
> “I’m here because somebody wants to take you away.” => “Take me away,” Han repeats slowly. “From here.” He’s got to think about whether that’s bad news. -> night
> Pull the bolt out of the door and throw it into the well => It’s quiet for a long time. “Now it won’t shut,” says Han. “No,” you say. -> night ; bond:Q+15
# night
They come at night, and they don’t need a door. The wall’s gone, clay birds are sitting on the roof beam, and Han’s standing there between you and the hole as if it was his job.
“They’ll have to go through me,” he says. It’s the first time that he’s been glad to be so wide.
> “They’ll have to go through US.” -> stood / blown ; test:taijutsu|50
> “The boiler, Han! All of it!” -> stood / blown ; test:ninjutsu|50
# stood
There’s so much steam that it’s snowing in the next valley. When it clears, there’s nobody left on the roof, only a clay bird with a wet bottom, sulking. The house is gone. Han looks at it.
> “Where would you like to live?” => Nobody’s ever asked him that. He asks for time until Thursday. On Thursday he says: “Somewhere with neighbours.” -> end ; shield ; rep+8 ; bond:Q+18 ; log:Han wasn’t guarded any more after that. He got neighbours.
# blown
Between the bricks you find the puzzle. You find the missing piece as well. It had been under the floor the whole time.
> Put it in your pocket and go after them => They’ve dragged something heavy. It isn’t hard to see where to. -> end ; nabbed ; trauma+6`},

{id:'utakata',host:'utakata',if:'guarding',w:{Q:'quarry'},t:'Not My Teacher',p:'An empty temple by the lake',b:`
# temple @Q
Kiri’s hunters are looking for Utakata, because he’s run away. Akatsuki’s looking for him, because of what’s in him. And a girl called Hotaru’s looking for him, because he promised her a lesson on Wednesday. She’s found him first.
“I’m not her teacher,” says Utakata. “Yes, he is,” says Hotaru. Both of them look at you, as if you had to decide it.
> “It’s Wednesday.” => Utakata closes his eyes. Then he gets out his pipe. “Straight back,” he says to her. “From the stomach.” -> two ; bond:Q+12
> “The hunters will be here in an hour. The others sooner.” => “Then we’ve got time for half a lesson,” says Hotaru. -> two ; bond:Q+5
# two
There are two groups in the reeds. On the left four men with Kiri’s masks, on the right two cloaks. They haven’t seen each other yet.
> Show the left ones where the right ones are -> clash / caught ; test:intelligence|48
> Fill the whole temple with bubbles, all three of you, and go out at the back -> clash / caught ; test:chakra_control|50
# clash
It gets very loud in the reeds. You’re sitting in a bubble with two people who aren’t teacher and pupil, and floating over the lake. Down there somebody’s being hit with a shark sword and shouting something about Kiri’s honour.
> “And now?” => “Now she’ll learn how to land,” says Utakata. Hotaru turns pale. It’s his first joke for ten years. -> end ; shield ; rep+8 ; bond:Q+16 ; happy+4 ; log:You floated away over a lake with Utakata and his pupil.
# caught
“Take her,” says Utakata. He pushes Hotaru into your arms and walks out into the reeds, with raised hands, to the right ones. The left ones are already lying there.
> Hold her. Then go after him together => She’s stopped crying before you have. “It’s still Wednesday,” she says. -> end ; nabbed ; trauma+6`},

{id:'lair',if:'nabbedone',w:{Q:'quarry'},t:'The Second Night',p:'A cave with a seal on the rock',b:`
# rock @Q
You’re lying in the wet grass above the cave. Behind the rock there’s a glow, on and off, like breathing. That’s {Q}. The breaths are getting further apart.
There’s a seal stuck to the rock, and there are four more of them somewhere in the area. Somebody’s waiting at each.
> Tear all five off at once, with everybody who owes you something -> in / shut ; test:willpower|52
> Dig. From above, where nobody’s watching -> in / shut ; test:strength|52
> ?host| “What’s in you wants out,” you tell the statue, and you put your own hand on the rock => It turns its head. All of its eyes look at YOU now. For one breath nobody’s holding {Q}. -> in ; hp-15
# in
There are shapes on stone fingers, and a voice says, quite friendly: “You’re early.” {^Q}’s hanging in the light. {^Q.he} lifts {Q.his} head. {^Q.he} hadn’t thought that anybody would come. One can see that.
> Go through the light and catch {Q.him} -> home / burnt ; test:stamina|52
> Fight whoever’s in the way -> home / burnt ; fight:Akatsuki’s sentry||S
# home
You carry {Q} out on your back. It gets light. {^Q.he} weighs almost nothing, and then {Q.he} gets heavier with every step, and that’s good, that’s how it ought to be.
“You’re snoring,” you say at some point. “I’m not,” says {Q}.
> Carry {Q.him} home => They’re standing at the gate. Nobody throws a stone. Somebody’s made soup. -> end ; shield ; rep+18 ; bond:Q+25 ; heal+6 ; log:You carried {Q} out of Akatsuki’s cave.
# burnt
You’ve got {Q.his} hand. You’ve really got it. It’s warm. And then the last of the nine lights goes out, and it’s only a hand.
> Bring {Q.him} home all the same => You walk for four days. You don’t let anybody help. -> end ; drain ; trauma+12 ; rep+4 ; log:You reached {Q} too late, and brought {Q.him} home.
# shut
The rock doesn’t move. You hit it until somebody holds your arms. In there the glow comes once more, and then you wait for the next one.
> Wait => It gets light, but not in there. -> end ; drain ; trauma+14 ; log:The rock didn’t open. {^Q} died behind it.`}
]},

statue:{title:'They’ve Got You',icon:'🌧️',scenes:[
{id:'statue',if:'never',w:{F:'~friend'},t:'Nine Eyes',p:'You can’t feel your hands',b:`
# dark
You wake up because something’s pulling. It isn’t pulling at your arms. It’s pulling behind your ribs, where the other one lives. Above you there’s a face with nine eyes, and one of them’s turning towards you.
“It’ll take three days,” says somebody. “Shout if you like.”
> Hold on to it, with everything you’ve got -> grip / slack ; test:chakra_reserve|50
> Talk to it, in there => “I haven’t always been nice to you,” you say. It’s quiet. Then it’s warm. -> grip / slack ; test:willpower|46
> Count the breaths of the others. One of them’s tired -> grip / slack ; test:perception|50
# grip
A day. Perhaps two. You’re holding on inside, and something’s holding on to you. The nine eyes are flickering. “What’s taking so long?” somebody asks, and then the rock bursts.
[F:“FOUND YOU!” shouts {F}. {^F.he}’s got dust in {F.his} hair and half of your village behind {F.him}.|It’s people from your village. You don’t know half of them. They’ve come all the same.]
> Let go now. They’ve got you => You fall, and somebody catches you. In you it’s still warm. -> end ; kept ; ?F? bond:F+12 ; hp-20 ; heal+4 ; log:Akatsuki had you for two days. You held on, and so did the beast.
# slack
It’s slipping. You feel it going, like a tooth, like somebody in a doorway who turns round once more.
> Shout its name -> grip2 / gone ; test:willpower|54
> Let it go, so that you’ll live => “Look after yourself,” you think. You don’t know which of you thought it. -> gone
# grip2
Something heavy turns round in the doorway. It comes back. It bites its way in and slams the door, and the statue SCREAMS.
> Hold it => When they find you, you’re lying alone in the cave, in a circle of burnt stone. You’re smiling. They tell you that later. -> end ; kept ; hp-35 ; trauma+4 ; log:The statue had the beast already. It came back to you.
# gone
It’s so quiet. You hadn’t known how loud it always was. [F:“Breathe,” somebody’s saying, over and over again. It’s {F}. “Come on. Breathe.”|Somebody’s left you lying there. They thought that you were dead, and it was a fair guess.]
> Breathe => It works, on the third try. There’s a lot of room in you now. -> end ; torn ; hp-45 ; trauma+12 ; log:Akatsuki took the beast out of you. You’re alive.`}
]},

peace:{title:'Akatsuki, the soup and the roads',icon:'🍲',scenes:[
{id:'pot',if:'!saidpot',t:'Who Carries the Pot',p:'The kitchen in Ame',b:`
# kitchen
Akatsuki’s headquarters is a kitchen. On the wall there’s a map, and on the map there are onion skins. [open.yahiko:“Every skin’s a place where somebody’s hitting somebody,” says Yahiko. “We’re running out of onions.”|“Every skin’s a place where somebody’s hitting somebody,” it says underneath, in Yahiko’s writing.] Nobody goes out alone, that’s the only rule. It’s about the pot. It’s got two handles.
> ?open.yahiko| Take one handle. Yahiko’s got the other => He talks the whole way. By evening you know his plan for the world, up to point nine, and you’ve got a blister. -> end ; mate:yahiko ; keep:saidpot
> ?open.konan| Take one handle. Konan’s got the other => She walks so evenly that not one drop’s spilled. “You’re stomping,” she says. -> end ; mate:konan ; keep:saidpot
> ?open.nagato_uzumaki| Take one handle. Nagato’s got the other => He lets the rain fall to the left and the right of you. He thinks that you haven’t noticed. -> end ; mate:nagato_uzumaki ; keep:saidpot
> Carry it alone. It’s only a pot => After a mile you know why it’s got two handles. A smith from the ferry takes the other one without being asked. -> end ; keep:saidpot ; stat:strength+1 ; keep:solo ; happy+2`},

{id:'hire',if:'saidpot&!saidhire',t:'Three People at the Door',p:'The kitchen, morning',b:`
# door
You need one more person for the roads. There’s money for exactly one. Three are waiting outside, and they’re all looking at their feet.
> Ask them what they’ve done before => “Guard,” says the old one, Doroku. “For Hanzō. I opened a gate that I shouldn’t have opened.” “Stealing,” says a girl called Sen. “I’m good at it.” The third one, Kaji, has bandaged hands. “I ran away,” he says. “From a battle. I’d do it again.” -> choose
> Put three bowls on the table and watch them eat => Doroku waits until the others have begun. Kaji eats as if somebody was going to take it away from him. Sen’s bowl’s empty at once, and so’s the bread basket, and so’s your pocket. -> choose
# choose
[open.yahiko:“We could take all three, and eat less,” says Yahiko. “We’ve tried that,” says a voice from the stove.|The map’s hanging there with all its onion skins.] You’ve got to say a name.
> Doroku, who opened the gate => He stands to attention. Then he remembers where he is, and he takes a broom. -> end ; crew:Doroku ; keep:saidhire ; log:You took Doroku into Akatsuki. He’d once been Hanzō’s guard.
> Sen, who’s good at stealing => She gives you your purse back. “It was a test,” she says. You don’t ask who was being tested. -> end ; crew:Sen ; keep:saidhire ; log:You took Sen into Akatsuki. She gave you your purse back.
> Kaji, who ran away => “Why me?” he asks. “Because you know when it’s time to,” you say. He looks at his hands for a long time. -> end ; crew:Kaji ; keep:saidhire ; log:You took Kaji into Akatsuki. He knows when it’s time to run.`},

{id:'convoy',if:'saidhire&!saidconvoy',w:{K:'~cellmate'},t:'The Most Hated Man in the Valley',p:'A pass, one cart',b:`
# cart
You’re to take somebody across the pass alive. It’s Lord Tobei, the tax collector. He took the seed grain from the valley last winter, and eleven people didn’t see the spring. Now a court in the capital wants to hear him. And the whole valley’s sitting up there in the rocks with stones.
“You’ve got to protect me!” says Tobei. “That’s what you’re paid for!” Nobody’s paid you.
> “You’re going to be judged. Not stoned. That’s the difference between them and you.” => He doesn’t understand it. {^crew} does. “I’ll walk on the left,” {crew} says. That’s where the stones will come from. -> pass
> Let him walk, in front, where everybody can see him => It’s a long way, and he’s got thin shoes. After an hour he’s stopped saying “that’s what you’re paid for”. -> pass ; keep:tobeiwalks
# pass
The first stone hits the cart. Then there’s a woman standing in the road. She’s got a sickle and nothing else. “Go to one side,” she says to you. “I know who you are. You brought us soup. Go to one side.”
> Stay where you are, and ask her what they were called -> names / stones ; test:willpower|46
> Take her along to the capital. As a witness -> names / stones ; test:intelligence|46
> Go to one side => It doesn’t take long. {^crew} is sick behind the cart. When you bring them their soup in winter, nobody in the valley looks at you, and nobody’s hungry. You don’t know what you’ve done. -> end ; keep:saidconvoy ; keep:tobeidead ; trauma+10 ; rep-4 ; log:You went to one side. The valley judged Lord Tobei itself.
# names
She says eleven names. Up in the rocks others say them along with her. Tobei’s got to stand there and listen, and at the seventh one he sits down in the road.
“That one was four,” he says. He sounds surprised. He’d only ever seen the sacks.
> Go on, all together => A hundred and forty people walk into the capital behind one cart. They still talk about it there. He gets nineteen years, and the valley gets its grain. -> end ; keep:saidconvoy ; keep:tobeijudged ; rep+14 ; heal+5 ; log:A whole valley walked to the court behind Akatsuki’s cart.
# stones
You hold your arms over a man you can’t stand, and it hurts just as much. {^crew} is holding a pot lid over the two of you. In the end they run out of stones, or out of strength.
> Deliver him => He’s got a scratch. You’ve got two broken ribs. “I’ll recommend you,” says Tobei. {^crew} has to be held back. -> end ; keep:saidconvoy ; keep:tobeijudged ; hp-20 ; rep+6 ; log:You took the stones that were meant for Lord Tobei.`},

{id:'salt',if:'saidconvoy&!saidsalt',w:{K:'~cellmate'},t:'The Salt Lake',p:'A white plain between Suna and Iwa',b:`
# lake
The lake’s dried up, and what’s left is salt, and it’s worth a war. Eighty people from Suna are standing on the one side, eighty from Iwa on the other. Both captains have got a very old map. In both of them the line’s in a different place.
You’re standing in the middle with a pot.
> Taste the salt => It’s bitter. You ask who’s ever sold any of it. Nobody answers. Nobody’s ever tried it. -> bitter
> Lay the two maps on top of each other => They’re the same map. It’s only that one of them was drawn in summer and the other in winter. The lake moved. -> maps
> Cook. For a hundred and sixty => It needs salt. Somebody from Suna brings some. Somebody from Iwa says that it’s too much. For the first time today they’re quarrelling about something sensible. -> soup / shot ; test:willpower|46
# bitter
“It’ll kill the soil,” says an old woman with Iwa’s headband. “My grandfather could’ve told you that.” “Mine too,” somebody calls over from the other side.
> “Then what are you fighting for?” -> soup / shot ; test:intelligence|44
# maps
“So who does it belong to?” asks the captain from Suna. Everybody’s looking at you. That’s the moment when most people make a mistake.
> “In summer you. In winter you.” -> soup / shot ; test:intelligence|48
> “To the lake.” -> soup / shot ; test:willpower|50
# soup
In the evening a hundred and sixty people are sitting on the salt and eating. The captains have put the maps under the pot, because it was wobbling. It’s the best use they’ve ever been put to.
> Leave them the pot => You need a new one. [open.yahiko:Yahiko hugs you when you tell him, and then he asks what it cost.|In the kitchen they put an onion skin less on the map.] -> end ; keep:saidsalt ; keep:saltpeace ; rep+12 ; happy+5 ; log:You stopped a war for salt with a pot of soup.
# shot
It’s one boy, and he’s only sixteen, and he’s been holding the bow bent for two hours. His arm gives out. After that nobody can hear you any more.
> Get as many as you can off the lake => Thirty-one. You count them over and over again. The salt’s pink for a week. -> end ; keep:saidsalt ; keep:saltwar ; hp-18 ; trauma+8 ; log:The war for the salt began right beside you.`},

{id:'spy',if:'saidsalt&crewed&!saidspy',w:{K:'~cellmate'},t:'Somebody’s Selling the Roads',p:'The kitchen, at night',b:`
# table
Three carts have been robbed this month. Each time the robbers knew the road, the hour and which wheel squeaked. Only five people in the kitchen know that. “It’s {crew},” somebody says. “Who else? Look where {crew} comes from.”
{^crew} isn’t defending anybody. {^crew} has already packed.
> “Unpack.” => It’s very quiet. The bag’s put back under the bench. “So who is it?” somebody asks. That’s a good question. -> trap ; crewtie:+10
> “Tell me where you were on Tuesday.” => {^crew} tells you. It was the graveyard. There’s nothing in it to be proud of, asking that. -> trap ; crewtie:-4
> Let {crew} go => The door closes very softly. On Thursday the fourth cart’s robbed. -> ledger ; crewgone ; trauma+5
# trap
You tell five people about five different roads, and a mouse about none.
> Lie in wait at all five => It rains. At the fourth road there’s somebody coming, and he’s got a lamp. -> ledger
# ledger
It’s Ryohei, who does the accounts. He’s been here since the first soup. He’s got a son in Hanzō’s old prison, and somebody writes to him what a day more or less costs.
“I counted it out,” he says. “It was always only things. Never people.” Then he looks at the floor. In the last cart there was a driver.
> “You’ll write to them once more. And we’ll be there.” -> son / cold ; test:perception|48
> Give him a day’s start => He uses it to clean up the accounts. They balance to the last coin. Then he goes, and you never hear of him again, and never of the son. -> end ; keep:saidspy ; keep:ryogone ; trauma+3 ; log:Ryohei sold the roads, and you gave him a day’s start.
> Tell the driver’s widow. She’s to decide => She comes into the kitchen. She looks at him for a long time. “He can do my accounts,” she says at last. “Every evening. Until I’ve had enough.” It takes years. -> end ; keep:saidspy ; keep:ryostays ; rep+4 ; heal+3 ; log:The driver’s widow decided about Ryohei, not you.
# son
The prison’s got a kitchen, too. That’s your way in. When you come back, there’s a thin young man on the cart who can’t stop looking at the sky. Ryohei can’t say a single word. He’s holding the lamp the wrong way up.
> Put out one more bowl => He goes on doing the accounts. Somebody always stands behind him now. It’s his son, and he’s learning how to count. -> end ; keep:saidspy ; keep:ryostays ; rep+8 ; heal+6 ; log:You fetched Ryohei’s son out of prison.
# cold
They’ve noticed. There’s nobody at the meeting place, only a shoe. It’s a young man’s shoe.
> Take it back to him => He holds it on his knees. You sit beside him. It’s all that you can do for each other tonight. -> end ; keep:saidspy ; keep:ryogone ; trauma+8 ; log:You came too late for Ryohei’s son.`},

{id:'chair',if:'saidspy&!saidchair/saidsalt&!crewed&!saidchair',w:{K:'~cellmate'},t:'The Barrel’s Free',p:'The ferry where it all began',b:`
# ferry
[open.yahiko:Yahiko’s standing beside the barrel, not on it. “I’m getting loud,” he says. “I only notice when everybody’s nodding. That’s dangerous. Somebody else ought to get up there.”|Nobody’s standing on the barrel. It’s been like that since Yahiko’s been gone, and they’ve simply gone on working round it. That can’t go on for ever.] Four hundred people are standing in the rain and waiting.
A broad man called Gozu pushes his way forward. “I’ll do it,” he says. “With me nobody’ll rob a cart twice. Give me fifty men with swords, and there’ll be peace here by the autumn.” A lot of them are nodding.
> Get up on the barrel yourself => It wobbles. You’d forgotten that. -> speech
> ?open.konan| “Konan.” => It’s quiet. She turns red. It’s the first time that anybody’s seen that. -> konan
> “Nobody. Take the barrel away.” => “And who decides?” shouts Gozu. “Whoever’s holding the pot,” you say. “And that’s somebody else every day.” -> many / gozu ; test:intelligence|50
# speech
Four hundred faces. [saltpeace:At the back somebody from Suna’s standing next to somebody from Iwa. They’ve brought their pot.|saltwar:You think of the lake, and that you won’t promise anything you can’t keep.|You haven’t prepared anything.]
> “I’ve carried this pot for years. It’s heavier with a sword in the other hand.” -> led / gozu ; test:willpower|50
> “I once made a mistake.” Tell them which => [tobeidead:You tell them about the woman with the sickle, and that you went to one side.|You tell them about the ones you didn’t get off the road in time.] When you’ve finished, nobody’s nodding. They’re listening. -> led / gozu ; test:willpower|44
# led
It isn’t a cheer. One after another they come and put something on the barrel, an onion, a nail, a button. That’s how one votes here. In front of Gozu there’s a small heap. In front of you there’s a mountain of onions.
> “Gozu. I need somebody for the gate. Without a sword.” => He’s furious for three weeks. Then he’s the best gatekeeper that they’ve ever had. -> end ; keep:saidchair ; lead ; rep+15 ; heal+4 ; log:You lead Akatsuki. They voted with onions.
# konan
“I can’t talk,” says Konan. “No,” somebody calls. “That’s why.” She gets up on the barrel. She says four words: “Carts leave at six.” It’s the best speech that’s ever been made there.
> Hold the barrel for her => It doesn’t wobble. Gozu waits for somebody to ask him. In the end he loads carts, at six. -> end ; keep:saidchair ; heads:konan ; rep+8 ; heal+4 ; log:Konan leads Akatsuki. Her speech had four words.
# many
They try it out. It’s awful. Everything takes twice as long, and everybody’s offended. And after a year somebody notices that not one cart’s been robbed, because everybody knows everybody now.
> Do your day with the pot => It’s Tuesday. It’s always Tuesday that you get. -> end ; keep:saidchair ; heads:all ; rep+10 ; happy+4 ; log:Nobody leads Akatsuki any more. Whoever holds the pot decides.
# gozu
Gozu gets his fifty men. They’re polite at first. In the spring there’s a toll at the ferry, only a small one. In the summer somebody’s hanging from the bridge with a sign round the neck: “Thief”.
> Take the pot off the stove. Then everybody will see => No soup. For the first time in all these years. By the evening four hundred people are standing in front of Gozu’s door and asking him, quite calmly, what there’ll be to eat. He hasn’t got an answer. -> end ; keep:saidchair ; heads:all ; hp-8 ; rep+8 ; log:Gozu had the swords. Then you took the pot off the stove.
> Leave, with everybody who wants to => A hundred and twenty come with you. You start again, on the other side of the lake, with a borrowed pot. There are two Akatsukis now, and they don’t greet each other. -> end ; keep:saidchair ; lead ; keep:split ; trauma+6 ; log:Akatsuki has broken in two. You lead the smaller half.`},

{id:'lastpot',if:'saidchair&!ended_on&year.86/saidchair&!ended_on&age.50',w:{K:'~cellmate'},t:'No More Onion Skins',p:'The kitchen in Ame',b:`
# kitchen
You’re standing in front of the map. There isn’t one onion skin left on it. You look behind it, and under the table. It’s the first time since the beginning.
“What do we do now?” asks a young cook. [split:Gozu’s old half has written. They haven’t got any either.|crewed:{^crew} has gone quite grey, and hasn’t got an answer either.|Nobody’s got an answer to that. Nobody was prepared for it.]
> “We’ll stop. It worked.” => You put out the stove. It’s been burning for so long that the wall behind it’s got a shape of its own. Everybody gets something to take home. You get the pot. -> end ; out:end ; keep:ended_done ; heal+15 ; happy+8 ; rep+10 ; item:The dented pot=Two handles. It’s fed half a country. ; line:pot={S} put out Akatsuki’s stove, because nobody needed it any more. ; log:Akatsuki has ended, because it had finished.
> “We’ll keep the stove warm. There’ll be a next time.” => You give the spoon to the young cook. She’s fourteen, she’s got burns on both hands, and she’s got a lot of opinions about onions. -> end ; out:end ; keep:ended_heir ; heal+10 ; rep+12 ; line:pot={S} gave Akatsuki’s spoon to a girl with a lot of opinions. ; log:You handed Akatsuki on. The stove’s still warm.
> Put a new onion skin on the map yourself. There, where nobody ever looks => “That’s far away,” says the young cook. “Yes,” you say, and you pick up one handle. She picks up the other. -> end ; keep:ended_on ; heal+5 ; happy+4 ; log:The map was empty, so you got a bigger map.`}
]}
}});
