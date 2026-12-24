/* What Fugaku's, Kagami's and Tajima's eyes do to a life. Foresight shows a piece of the future, and looking has a price: you may stop it, or cause exactly what you saw. */
ENGINE.define('event','eyelife',{title:'What your eyes see',icon:'🩸',scenes:[

/* ==== Foresight ==== */
{id:'rail',t:'The Red Railing',i:'🌉',a:[16,80],when:'eyepow.foresight',w:{M:'friend'},now:true,pr:66,mood:'hard',p:'Your kitchen',d:'You’re drying a cup. Then you’re somewhere else.',b:`
# see
A bridge. A railing, freshly painted, red. {^M} is leaning on it and laughing about something. The railing gives way. There’s no scream. You’ve got a cup in your hand again, and it’s still wet.
> Look again. Longer. => It’s like holding your eyes open in smoke. -> longer ; strain:16
> Go and find {M}. Now. => You run. You’ve still got the tea towel over your shoulder. -> tell
> It was a dream. You’ve been working too much. => You put the cup away. You take it out again and dry it a second time. -> end ; as:M=seen ; later:1-2=soon:event|eyelife|fell ; keep:rail_silent ; trauma+4
# longer
This time you see the paint pot. You see a carpenter’s mark on the wood: a small fish. And you see the hand on {M.his} shoulder, a moment before. It’s a friendly hand. You know the towel.
> The hand is yours. => If you run to the bridge to save {M.him}, then you’ll be the one who leans over and says “Come away from there.” So that’s how it goes. -> knows
# tell
{^M} is at home, peeling a pear. “A bridge,” {M.he} says slowly. “I wasn’t going anywhere near a bridge.” {^M.he} thinks about it. “There’s one? With a new railing? Where?”
> “Promise me you won’t go there.” => {^M.he} promises. {^M.he} promises the way people do who’ve just become curious. -> end ; as:M=seen ; bond:M+2 ; later:1=soon:event|eyelife|fell ; keep:rail_told
> Stay for the whole afternoon and talk about pears => {^M} doesn’t ask again. {^M.he} looks at you differently, though, as if you were made of thin glass. -> end ; as:M=seen ; bond:M+6 ; strain:4 ; keep:rail_safe ; later:1=soon:event|eyelife|carpenter
# knows
So you don’t go to {M}. You go to the carpenter whose mark is a fish.
> Buy the whole railing => “All of it?” says the carpenter. You carry it home in four trips. The bridge gets a rope. -> end ; ryo-600 ; as:M=seen ; keep:rail_safe ; heal+4 ; log:You bought a red railing and told nobody why. ; later:1=soon:event|eyelife|carpenter
> Tell him the wood is rotten => He’s insulted for a week. Then he saws one post through, and it’s hollow as a flute. -> end ; as:M=seen ; keep:rail_safe ; rep+2 ; log:A carpenter found rot in a new railing because you’d seen it break. ; later:1=soon:event|eyelife|carpenter`},

{id:'fell',t:'Come Away from There',i:'🌉',call:true,a:[16,95],w:{D:'seen'},big:true,mood:'hard',p:'The bridge',d:'The paint is still sticky.',b:`
# bridge
[rail_told:“I had to see it,” {D} calls. {^D.he}’s standing right in the middle. “It’s just a bridge!”|{^D} is leaning on a red railing and laughing about something. You know this picture. You’ve dried a cup to it.]
> Stand perfectly still. Say it quietly. => “{D}. Don’t turn round. One step towards my voice.” It takes a year. -> still / shout ; test:willpower|45
> Run and grab {D.him} => You see your own hand on {D.his} shoulder. You’ve seen it before. Then the wood says something. -> grab
# still
{^D.he} takes the step. Behind {D.him} the railing leans out over the water, very politely, and goes.
Neither of you says anything until the splash.
> “How did you know?” => You tell {D.him}. It’s the first time you’ve told anybody what it’s like. -> end ; bond:D+12 ; heal+4 ; deed:me saved D=a railing gave way ; log:You called {D} back from a railing before it broke.
# shout
Your voice isn’t quiet. It’s a shout, and {D} turns round with {D.his} whole weight.
> Jump => You get a sleeve. A sleeve is enough, but the rocks get something, too. -> end ; wound:a broken collarbone|1|14 ; bond:D+8 ; log:You pulled {D} out of the river under the red railing.
# grab
Both of you go through it. It’s exactly what you saw, except for one thing: you’d only watched {D.him}. You never looked at who was holding on.
> Hold on => You don’t let go in the air, and you don’t let go in the water. Later somebody has to open your fingers. -> end ; wound:cracked ribs and a cold that stays|1|16 ; away:D=injured|1|Fell from a bridge ; bond:D+8 ; trauma+6 ; keep:caused ; log:You saw {D} fall. Then you ran, and that’s how it happened.`},

{id:'carpenter',t:'Nothing Happened',i:'🐟',call:true,a:[16,95],w:{D:'seen'},mood:'soft',p:'The market',d:'It’s the day. You’ve counted.',b:`
# day
It’s the day you saw. The light is right, and {D} is laughing about something, with {D.his} back against a wall. It’s a good wall. You’ve looked at it.
> Laugh, too => You don’t know the joke. It doesn’t matter. The hour goes by like any other hour, and only you hear it. -> end ; bond:D+5 ; heal+6 ; happy+6
> Tell {D.him} what today is => {^D.he} doesn’t say anything. Then {D.he} buys two pears and gives you the bigger one. -> end ; bond:D+9 ; deed:me saved D=something that never happened ; log:On the day {D} should have fallen, you ate a pear together.`},

{id:'gate',t:'Smoke at the Gate',i:'🔥',a:[16,90],again:30,when:'eyepow.foresight&quarrel.2',now:true,pr:74,mood:'hard',p:'The street outside your door',d:'You smell it before you see it, and nobody else smells anything.',b:`
# see
The gate of {V} is burning. Somebody has stuck the banner of {foe} into the ash. A child is collecting arrowheads in a bucket. Then it’s Tuesday again, and a woman asks if you’re all right.
> Look for what happened just before => You push. It pushes back. -> before ; strain:20
> ?kage| Send a letter to {foekage} this minute => You describe the bucket. You don’t say how you know. The answer comes after nine days: “I’ve got a child of that age.” -> end ; quarrel:-22 ; strain:4 ; log:You wrote to {foekage} about a child with a bucket.
> ?!kage| Tell the office above the gate. All of it. => Three people write it down. Two of them look at your eyes and not at you. -> office
> Strike first. Then it can’t happen. => It sounds so reasonable. -> first
# before
You see a night, and a small group with covered faces. They’re coming out of the gate, not in. They’re yours. This is the answer to something [kage:you’re going to order|somebody here is going to order], and the fire is the answer to that.
> So the first stone has to stay where it is => You find the captain with the covered faces. You tell him about the bucket. He sits down on a box of masks and doesn’t get up for a while. -> end ; quarrel:-24 ; rep+3 ; heal+3 ; log:You saw the gate burn, and then you found out who’d begin it.
# office
“And can it be prevented?” asks the oldest one.
> “If nobody does anything clever.” => They don’t like it. They do nothing clever for a whole month. It’s harder than it sounds. -> end ; quarrel:-14 ; standing+3
> “Double the guards.” => The guards are doubled. {^foe} sees the doubled guards, and doubles its own. You know where this road goes. You’ve smelled it. -> end ; quarrel:+10 ; keep:caused
# first
You go with six others. It’s a small fire, only a storehouse, only a warning. On the way home the wind turns, and you smell it. It’s the same smell. It’s the first time you understand that you’ve been looking at an answer.
> Go home => Nobody blames you. Nobody knows. -> end ; quarrel:+30 ; trauma+8 ; keep:caused ; log:You saw a war coming and struck first. That was the first blow.`},

{id:'cellar',t:'Nine Candles',i:'🕯️',a:[18,85],when:'eyepow.foresight&ninja&!kage',now:true,pr:62,mood:'hard',p:'A cellar you’ve never been in',d:'Nine candles, nine people, and one empty chair.',b:`
# see
They’re talking quietly about who’ll have to die on the first night. You don’t know the cellar. You know three of the voices. The chair with nobody in it has a coat over it, and the coat is yours.
> Look at the faces => One after another. It feels as if somebody were ironing the inside of your head. -> faces ; strain:18
> Report it. Three voices. Three names. => By evening they’ve been fetched. All three of them ask you the same question with their eyes. -> report
> Go and look for the cellar => It takes you two weeks. It’s under a dyer’s shop. There aren’t any candles in it. There are nine new ones in a box. -> box
# faces
The ninth face is old and very tired, and it belongs to somebody who’s been passed over for eleven years. He isn’t evil. He’s been waiting for one person to ask him how he is.
> Ask him how he is => You bring dumplings. He talks until midnight. The candles stay in their box, as far as you know. As far as you can see. -> end ; heal+4 ; standing+4 ; rep+2 ; log:You talked an old man out of a conspiracy that he hadn’t started yet.
# report
They hadn’t done anything. They didn’t even know each other. They get to know each other in the cell, and when they’re let out after a month they’ve got a lot to talk about. One of them has a cellar.
> Say you were wrong => It’s true and it isn’t. They nod. None of them believes you. -> end ; keep:caused ; rep-4 ; trauma+6 ; log:You reported three people for something they hadn’t done. Now they might.
> Keep watching them => You watch for years. That’s a price, too. -> end ; keep:caused ; strain:12 ; standing-3
# box
The box is under the stairs. Whoever bought it has folded the receipt neatly and put it back in.
> Take the candles => It’s childish. It’s also the only thing you can think of. In the morning there’s a new box. But the dyer has seen your face, and there’s one chair less. -> end ; xp+70 ; rep+2
> Put a tenth candle in, and a note: “I’d like to talk first.” => Somebody comes. It’s a girl with a list of what’s wrong in {V}. It’s a good list. You take it to the right desk yourself. -> end ; standing+5 ; rep+4 ; heal+3 ; log:You answered a conspiracy with a tenth candle.`},

{id:'cup',t:'Before It Falls',i:'🍵',a:[16,95],when:'eyepow.foresight',chance:.5,mood:'soft',p:'A tea house',d:'You put out your hand. Nobody knows why yet.',b:`
# cup
The cup slides off the tray and lands in your palm. It isn’t even empty. The waitress stares at you. “You had your hand there BEFORE,” she says.
> “Lucky.” => “Nobody’s that lucky,” she says, and gives you the cake with the crooked slice. -> end ; happy+3
> “I’ve already seen you cry about it.” => She sits down. It’s been that kind of week, and it wasn’t about the cup. You stay until closing time. -> end ; happy+4 ; heal+4
> Let the next one fall => The next day you see one coming, and you put your hands in your lap. It breaks. It’s a wonderful noise. You’d forgotten what it’s like not to know. -> end ; heal+6 ; happy+3 ; log:You let a cup fall, on purpose, to be surprised.`},

/* ==== Beast Command ==== */
{id:'boar',t:'Lie Down',i:'🐗',a:[16,80],when:'eyepow.beast_command',now:true,pr:52,p:'A field outside {V}',d:'It’s as big as a house, and it’s standing in the beans.',b:`
# field
Nobody knows whose summon it is. Its rider is dead, or it’s run away from him. Four farmers are holding pitchforks, and they’re holding them wrong.
> Look it in the eye => It’s like leaning against a door with somebody leaning on the other side. Then the door gives. The boar lies down in the beans, very carefully, like an old man getting into a bath. -> down ; strain:14
> Walk up with an apple => It smells your eyes. It doesn’t like them. It likes the apple. -> apple / push ; test:willpower|45
# down
The farmers cheer. A small girl doesn’t. “It didn’t want to,” she says.
> “No. It didn’t.” => You let go. It gets up, looks at you for a long time and leaves through the hedge. It takes the hedge with it. -> end ; heal+3 ; rep+2 ; log:You let a giant boar go after a girl had told you something true.
> “It would have trampled you.” => “Maybe,” she says. She’s about six. You’ll think of her the next time. -> end ; rep+4 ; ryo+400 ; trauma+2
# apple
It eats the apple, and your sleeve. Then it follows you to the edge of the wood, and there it remembers that it’s free.
> Wave => It doesn’t wave back. The farmers do. -> end ; happy+6 ; rep+3 ; log:You led a giant boar out of the beans with an apple.
# push
It likes the apple. It also likes the direction you’re standing in.
> Now use the eye => It stops with its nose against your chest. You can hear its heart. It’s more frightened than you are. -> end ; strain:14 ; wound:two bruised ribs|1|7 ; rep+2`},

/* ==== Mirror World ==== */
{id:'glass',t:'A Little Too Late',i:'🪞',a:[16,85],when:'eyepow.mirror_world',now:true,pr:50,p:'The washbasin',d:'You’ve stopped brushing your teeth. The other one hasn’t.',b:`
# glass
It’s only half a second. The one in the mirror finishes, rinses, and then looks up as if you were the one who’s late.
> Raise your left hand => So does the image. Its left hand. That’s the wrong one. -> hand
> Hang a towel over it => For a week you shave by feel. You look like a hedge. On the eighth day the towel is folded. You didn’t fold it. -> end ; strain:3 ; trauma+3 ; keep:towel
# hand
“You look tired,” it says, without a sound. You can read your own lips.
> “So do you.” => It thinks about that. Then it does what you do again, exactly, on time. It winks, though. -> end ; heal+5 ; happy+3 ; log:You came to an arrangement with your mirror image.
> “What do you do when I’m not here?” => It turns round and looks at the room behind it. It’s your room, but somebody has tidied up. It shrugs. It’s got nobody to fight beside, over there. -> end ; heal+3 ; xp+40 ; log:Your mirror image keeps its room tidier than you do.`},

/* ==== True Face ==== */
{id:'buns',t:'The Woman Who Sells Buns',i:'🥟',a:[16,80],when:'eyepow.true_face&ninja',now:true,pr:62,p:'The corner by the well',d:'You only wanted a bun.',b:`
# stall
She’s been selling buns here for nine years. Everybody calls her Auntie. Your right eye itches, and you rub it, and for one breath she’s got another face: narrower, twenty years younger, and frightened. She sees that you’ve seen it. “With bean paste?” she asks. Her hand is under the counter.
> “With bean paste, please.” => Her hand comes up again. There’s a bun in it. You eat it standing up, and neither of you looks away. -> bun
> Take hold of her wrist => There’s a knife, of course. It’s got flour on it. -> knife / slow ; test:speed|45
> Walk on, and report it => When they come for her the oven’s still warm. She’s gone. There’s a bun on the counter with your name on the paper. -> end ; standing+4 ; rep+2 ; quarrel:+6 ; keep:bun ; log:You exposed a spy who’d sold buns for nine years. She got away.
# bun
“They stopped writing to me six years ago,” she says quietly. “I still count your patrols. I can’t help it. Then I throw the paper into the oven.”
> “Then go on selling buns.” => The queue behind you has got long. “NEXT!” she shouts, in Auntie’s voice, and it shakes only a little. -> end ; heal+4 ; happy+4 ; log:You know who the bun woman is, and you still buy buns from her.
> “Who did you use to write to?” => She tells you three names. One of them’s still sitting in an office in {V}. -> names
# names
An honest man with an honest office. You’ve signed things at his desk.
> Look at him with your right eye => He’s shaking your hand while you do it. Under the smile there’s nothing at all, like a house with the furniture gone. -> end ; proof:+1 ; standing+8 ; xp+90 ; strain:6 ; log:You found the man in the office. The bun woman had written to him for three years.
# knife
You’re faster. The customers think you’re helping her with the tray. “Please,” she says. “Not in front of the children.”
> Wait until closing time => She closes up. She cleans the counter. Then she goes with you and doesn’t run. In the corridor she asks who’ll feed the cat. -> end ; standing+6 ; trauma+3 ; q:cat=Who’ll feed the cat? ; log:You arrested a spy after closing time. You’ve got a cat now.
> Let go => “Be gone by morning.” The next day the corner is empty. Everybody asks where Auntie went. You ask it, too, and quite loudly. -> end ; heal+2 ; keep:bun
# slow
You aren’t faster. It’s a small cut, and she looks more shocked than you do. She drops everything and runs, nine years of buns behind her.
> Let her run => You press a warm bun against the cut. It helps, oddly. -> end ; wound:a cut across the palm|1|5 ; keep:bun`},

{id:'fine',t:'“I’m Fine”',i:'🎭',a:[16,90],when:'eyepow.true_face',w:{M:'friend'},chance:.7,mood:'soft',p:'On the way home',d:'{^M} is telling a really good story.',b:`
# story
Everybody’s laughing, and {M} most of all. You don’t want to look. Your eye does it by itself, like a dog that’s heard something. Under the laughing face there’s one that hasn’t slept since autumn.
> Walk {M.him} home => At {M.his} door you say nothing at all. “How long have you known?” {M.he} asks after a while. -> door
> “Which one of you is telling the story?” => The laughing stops. “That’s a horrible thing to do with that eye,” says {M}. {^M.he}’s right. -> end ; bond:M-6 ; keep:pried
> Laugh along => You laugh along. It’s what {M.he} wanted. On the way home you hate your eye a little. -> end ; trauma+3 ; strain:2
# door
The key’s in {M.his} hand, and {M.he} isn’t using it.
> “Since the soup.” => It takes until midnight, and it isn’t one big thing. It’s eleven small ones. You write them down. You cross out two of them together, the same night. -> end ; bond:M+10 ; heal+5 ; deed:me helped M=somebody noticed ; log:You saw through {M}’s good mood, and stayed.
> “I don’t look at friends with it. Not again.” => “Then how did you–” “I know you,” you say. That’s the part {M.he}’ll remember. -> end ; bond:M+8 ; mem:M=You said you’d never look at me with that eye again`},

/* ==== Blood Debt ==== */
{id:'debtor',t:'The One Who Gave You That Scar',i:'🩹',a:[22,85],when:'eyepow.blood_debt',now:true,pr:60,mood:'hard',p:'An inn, two days from {V}',d:'All your old scars begin to ache at once, and they all point at the door.',b:`
# inn
He’s old now. He’s carrying soup. He’s got a limp, and an apron with a duck on it. Fifteen years ago he put a blade between your ribs in the rain, and your left eye remembers it to the minute. He doesn’t recognise you. “The soup’s hot,” he says.
> Pay him back => It would be easy. The eye has kept it warm for you all this time. -> pay
> “You’ve got a duck on your apron.” => “My granddaughter,” he says. Then he sees your eye, and puts the tray down very slowly, because he doesn’t want to spill anything. -> duck
> Eat the soup => It’s good soup. Your rib hurts with every spoonful. -> soup
# pay
You see him feel it: the rain, the blade, all of it, from the inside. He goes down on one knee between the tables. “Ah,” he says. “That one.” He’s known for fifteen years that somebody would come.
> That’s enough => You leave money for the soup. Your rib doesn’t hurt any more. That’s the worst thing about it. -> end ; strain:14 ; trauma+6 ; xp+40 ; log:You gave an old innkeeper his own blade back.
> Not enough => Somebody small is standing in the kitchen door with a wooden duck. You stop. You’ll never know what you’d have done otherwise. -> end ; strain:20 ; trauma+12 ; rep-3 ; keep:duck
# duck
“Which one are you?” he asks. “I’m sorry. There were a lot of us, and it was dark.”
> “The bridge at Kusa. In the rain.” => He nods for a long time. Then he turns his chair round and lifts his shirt, and shows you a scar as long as your hand. “You were quick, too,” he says. -> even
# even
Now both of your eyes are wet, and only one of them’s bleeding.
> Drink something with him => He tells you their names, the ones from his side. You tell him yours. By the end there’s nobody left at the table to be angry with. -> end ; heal+12 ; happy+4 ; log:You drank with the man who nearly killed you. It came out even.
# soup
He’s watching you eat, from the kitchen door, the way cooks do. There’s no fear in it. He simply wants you to like it.
> Leave a tip, and a note: “The bridge at Kusa. We’re even.” => You’re already on the road when you hear somebody running behind you, badly, with a limp. He doesn’t catch up. He bows, far away, with the apron on. -> end ; heal+9 ; ryo-100 ; log:You paid for a bowl of soup and wrote off a debt.`},

/* ==== Father's Shield ==== */
{id:'patch',t:'Why Is It Red?',i:'👁️',a:[20,95],when:'eyepow.father_shield&strain.30',w:{K:'kid'},chance:.8,mood:'soft',p:'Bedtime',d:'{^K} has climbed onto your knee and is looking at you from very close up.',b:`
# knee
“That one’s red,” says {K}. “And it’s looking a bit past me.”
> “It’s been working hard.” => “What does it do?” “It watches out that nothing happens to you.” {^K} thinks about it. “Then it should go to bed, too.” -> bed
> “It doesn’t see so well any more.” => {^K} holds up fingers. You guess. You guess wrong. {^K} says “Right!” all the same, and looks quickly at the wall. -> guess
# bed
A small hand is put over your right eye. It’s warm, and it smells of soap.
> Leave it there => You fall asleep first. That’s not how it was meant to go. -> end ; bond:K+8 ; easeeye:14 ; heal+6 ; log:{^K} put your right eye to bed.
# guess
You’ve seen that quick look at the wall. That much you can still see.
> “How many was it really?” => “Doesn’t matter,” says {K}. “I’ll do the counting now.” -> end ; bond:K+10 ; heal+5 ; q:count=I’ll do the counting now. ; log:Since tonight {K} has done the counting.`}
]});
