/* DRAFT, not in tools/bundle.py yet: waits for the player’s answer to docs/otsutsuki-plan.md */
/* ---------- Two Cups: the way to the Sage of Six Paths, and the two souls (texts; rules in twocups.js, notes in docs/two-cups.md) ----------
   sx_dream   only for a life with the soul of Indra (Uchiha) or Ashura (Senju, Uzumaki): three pieces of childhood
   sx_way     six chapters: an invoice a thousand years old, the village that dug a lake, the village that had everything, a toad, a back, a stone for two
   sx_river   the trial: a root in a cave, and then the river. He can say no. The second scene is for whoever comes back
   sx_after   the invoice is taken home, and a dream that ends differently
   sx_button  for an heir
   M: whoever comes along. In a life with a soul it's the one who has the same dream from the other side. M may always be nobody. */
(function(){
var K={role:{},story:{},trial:{},event:{}};

K.role.sx_twin={title:'somebody your age who sleeps badly',from:['mate','friend'],where:'X.peer&!X.canon',maybe:true};
K.role.sx_with={title:'whoever comes along',from:['known'],where:'X.age.16&!X.parent&!X.spouse',best:[['X.otherone',500],['X.peer',6],['X.canon',-4]],maybe:true};

/* ======== childhood ======== */
K.story.sx_dream={title:'Somebody Else’s Dream',icon:'🌊',when:'soul',gap:2,chapters:[
{id:'shoes',t:'Shoes by the River',i:'🩴',a:[4,7],pr:30,p:'Your bed, before it gets light',d:'The same dream again. This time you can remember it.',b:`
# dream
[soul.indra:You’re running, and you’re fast. You’re always fast in this one. Beside the river there’s a pair of sandals, very tidy, and they’re yours. Behind you somebody small is shouting “Wait!” You don’t wait. You never do. You’d like to know why not.|You’re running, and you’re not fast enough. You never are in this one. Beside the river there’s a pair of sandals, very tidy, and they aren’t yours. In front of you there’s a back. You shout “Wait!” at it. It doesn’t. You’ve never seen the front.]
Then there’s the ceiling. You look at your feet. They’re dry. You’d been so sure.
> Wake somebody up and tell them => “What brother?” they ask. You think about it. You know how he laughs, and that he doesn’t like peas, and you don’t know what he’s called. “Go back to sleep,” they say. They’re asleep first. -> end ; happy+2 ; keep:told
> Draw it => The river’s easy. The sandals are quite good. [soul.indra:The small one gets a very big mouth, because of the shouting.|The back takes you all morning, because you don’t know where the arms go.] It hangs in the kitchen for years. Nobody’s ever asked why the clothes are so old-fashioned. -> end ; keep:drawn ; xp+10
> Shut your eyes quickly, to see how it goes on => It doesn’t go on. It’s always just this bit. You lie there and hold on to it with both hands, like a fish. -> end ; stat:willpower+1`},
{id:'half',t:'The Other Half of It',i:'🖍️',a:[8,11],pr:30,w:{M:'~sx_twin'},p:'Behind the school',d:'You’re drawing in the dust with a stick. You’ve drawn this so often that you don’t look any more.',b:`
# dust
A river. A pair of sandals. [soul.indra:Nobody else, because in your dream you don’t turn round.|A back, as usual.]
?M| “That’s wrong,” says somebody. It’s {M}. {^M.he} takes the stick out of your hand and puts in what’s missing: [soul.indra:somebody small, with both arms up|a boy’s face, looking straight ahead, very cross]. Then {M.he} goes red, and then white. “How do you know about the sandals?” {M.he} asks.
?!M| The wind comes round the corner and takes half of it away. What’s left looks like something somebody drew before you. For a moment you have the feeling that there ought to be another person here with another stick.
> ?M| “You’ve got it as well” => {^M} sits down in the dust. {^M.he} has had it since {M.he} was four. [soul.indra:In {M.his} dream there’s a back.|In {M.his} dream there’s somebody behind {M.him}, and {M.he} can hear the feet.] “I always thought he was just horrible,” {M.he} says. “Is he?” -> compare ; as:M=otherone ; bond:M+10
> ?M| “What sandals?” => {^M} looks at the sandals. You look at the sandals. There are only two lines and a dot, really. “Never mind,” says {M}. For three weeks you walk round each other like two cats. -> end ; as:M=otherone ; bond:M+3 ; keep:lied
> Rub it out with your foot => The sandals stay longest. They’re always the last thing. -> end ; stat:perception+1
# compare
You put the two halves together. It takes the whole break. The same river, the same evening, the same supper that somebody’s burnt. At one place it doesn’t fit. [soul.indra:In your half nobody says anything. In {M.his} half he’s called your name the whole way.|In your half you call all the way. In {M.his} half there’s only the wind.]
> “He didn’t hear it” => “Or he did,” says {M}. Neither of you says anything for a bit. Then the bell goes, and you’ve both got dust all over you, and there’s a test on the nine rules of the shinobi. You both fail it. -> end ; bond:M+6 ; keep:heard
> “Let’s not tell anybody” => You shake hands on it, very seriously, the way people do who are nine. It holds. Neither of you has ever told. -> end ; bond:M+8 ; happy+4`},
{id:'again',t:'Always the Same Argument',i:'🌩️',a:[12,15],pr:30,w:{M:'~otherone'},p:'The training ground, in the evening',d:'It began with something silly. You’ve both forgotten what.',b:`
# ground
?M| It was about who goes first. Or who went first last time. {^M} says something, you say something, and then you’re both shouting, and some of the words are words you don’t know. Old ones. They fit in your mouth as if they’d been kept there.
?M| You stop. {^M} has stopped as well. A very long way away, something’s rumbling.
?!M| You’re alone on the training ground, and you’re arguing. You’re arguing with the post. You’ve been doing it for ten minutes, and some of the words are words you don’t know.
?!M| The post has a dent at the height of a face. You look at your hand. A very long way away, something’s rumbling.
[soul.indra:You know what comes now. Now you turn round and walk away, and you’re right, and that’s the end of it. It’s always been the end of it.|You know what comes now. Now there’s a back, and you run after it, and you shout, and it doesn’t help. It’s never helped.]
> ?soul.indra| Turn round => It’s four steps. It’s ridiculous how heavy they are. It’s as if there were somebody hanging on each of your legs, somebody very old who’d rather not. [M:{^M} looks at you as if you’d done a trick. “I didn’t know you could do that,” {M.he} says. “Nor did I,” you say.|You put your hand on the dent and say sorry to a post. It’s a beginning.] -> end ; keep:turned ; stat:willpower+2 ; ?M? bond:M+12 ; log:You had an argument that was much older than you are, and this time you turned round.
> ?soul.ashura| Don’t run after it. Sit down and wait => It’s the hardest thing you’ve ever done, and it looks like somebody sitting on the grass. It gets dark. [M:Then somebody sits down next to you. “You’re supposed to shout,” says {M}. “I know,” you say. {^M.he}’s brought two rice balls, and {M.he} gives you the bigger one, and pretends it was a mistake.|An owl comes, and goes. But you’re still there, and you haven’t shouted, and something inside you sits down as well.] -> end ; keep:turned ; stat:willpower+2 ; ?M? bond:M+12 ; log:You had an argument that was much older than you are, and this time you sat down.
> [soul.indra:Walk away. You’re right, after all|Run after it and shout] => It goes the way it always goes. You lie awake afterwards, and you don’t feel like yourself. You feel like an old story somebody’s reading out. -> end ; stat:ninjutsu+2 ; ?M? bond:M-8 ; trauma+3 ; keep:same`}]};

/* ======== the way ======== */
K.story.sx_way={title:'Two Cups',icon:'🍵',when:'soul&age.17&level.30/age.24&level.50',gap:1,w:{M:'~sx_with'},chapters:[
{id:'invoice',t:'An Invoice',i:'🧾',a:[17,80],now:true,pr:12,p:'The archive, third cellar',d:'Somebody hasn’t paid. For quite some time.',b:`
# cellar
You’re looking for something else. It’s always like that down here. Behind a shelf there’s a box, in the box there’s a tin, and in the tin there’s a letter nobody’s opened, because it isn’t addressed to anybody you could ask. “To the father of the boy with the shovel.”
It’s an invoice.
*One lake. 211 people, 1 year. 340 shovels (broken: 340). Soup. To be paid at your convenience.* Under that there’s the total, and on the total somebody’s put down a bowl. You can’t read it any more.
[soul:And under that, very small, somebody’s drawn a pair of sandals. You’d know them anywhere.|And under that, in another hand: “Reminder”. There are forty of those, each in a different hand, and every one a little politer than the one before.]
> Ask the old archivist how old it is => He holds it up to the lamp. He smells it. Then he sits down, and it’s the first time you’ve ever seen him sit. “They didn’t have villages like ours then,” he says. “They didn’t have shinobi. There was only one man people wrote to like that, and he’s been dead for a thousand years.” -> who ; xp+20
> Put it back. It isn’t yours => You put it back. You go home. You eat. At three in the morning you get up again, because of the word “convenience”. -> who ; keep:late
# who
The archivist gives you a name, and he says it quietly, although there’s nobody in the cellar but the two of you and a beetle. The Sage of Six Paths. [oldvision:You’ve met him, in a way. He asked you to look after nine children. He never mentioned a lake.|You’d thought that was somebody people had made up so that children eat their vegetables.]
“He had two sons,” says the archivist. “Nobody ever talks about that bit. It went badly.” He puts the lid back on the tin and gives it to you. “There’s a place on the back. If it’s still there, they’ve been waiting long enough.”
> ?M| Show it to {M} => “So we’re going to somebody’s village to tell them that a dead man can’t pay,” says {M}. {^M.he}’s already packing. “What does one wear for that?” -> end ; as:M=cupmate ; bond:M+4 ; keep:begun ; log:You found an invoice for a lake. It’s a thousand years old, and nobody’s paid.
> Take the tin and look for the place => It isn’t on any map. But there’s a lake on the old ones where there’s no river to feed it, and mapmakers have been annoyed by it for centuries. -> end ; ?M? as:M=cupmate ; keep:begun ; log:You found an invoice for a lake. It’s a thousand years old, and nobody’s paid.`},
{id:'lake',t:'The Village That Dug a Lake',i:'🥣',a:[17,82],now:true,pr:12,w:{M:'~cupmate'},p:'A lake without a river',d:'Every house has a shovel over the door.',b:`
# shore
It’s a big lake. It’s very nearly round. When you think that somebody dug it, you have to sit down for a moment.
Over every door there’s a shovel, and under every shovel there’s a name. The mayor’s the size of a broom and about as friendly. She looks at the tin, and then at you, and then at the tin.
“You’re from the accounts department,” she says.
> “He’s dead, I’m afraid” => “We’d thought as much,” says the mayor, “after the first six hundred years.” She isn’t angry. She puts a bowl in front of you. It’s the soup from the invoice. They haven’t changed it. -> soup ; rep+2
> “I’m here to pay” => She laughs until she has to hold on to the shovel. “With what?” she says. “You don’t know what it costs. Nobody’s been able to read it since my grandmother’s grandmother put her bowl down.” -> soup ; keep:offered
# soup
She tells it the way other people say a prayer. There were two sons, and their father sent them each to a village that was ill. There was a tree here, a small one, and where it stood everything grew, and everybody who ate what grew got roots under their skin. The boy saw that. He could have cut it down the same evening. “But then we’d have been healthy and dead of thirst,” says the mayor. “So he borrowed a shovel.”
“He dug for three weeks by himself. He was terrible at it. You couldn’t watch. So we stopped watching, and fetched ours.”
[soul.ashura:You know which handle it was. The third from the left, over the door of the baker’s. There’s a knot in it that always got you in the same place, here, under the thumb. You’ve never been to this village.|soul.indra:“And the other one?” you ask, and your voice sounds wrong. The mayor looks at you for a long time. “The other one was finished in a day,” she says.|“And the other son?” you ask. “Finished in a day,” says the mayor, and she takes your bowl away, although there’s something in it.]
Behind the houses, water’s running where no water ought to be running. The dam’s gone soft. It does that every few years.
> Repair it by yourself, tonight, as a surprise -> alone / slip ; test:ninjutsu|52
> Take a shovel => They’ve been waiting for you to ask. It takes eleven days. You’re put next to a boy who’s seven and tells you what you’re doing wrong. [M:{^M} is put next to his grandmother, who does the same.|His grandmother’s on your other side. She does the same.] On the twelfth morning it’s tight, and you can’t lift your arms, and somebody’s painted your name under a shovel. -> total ; hp-6 ; happy+10 ; keep:dug
# alone
In the morning the dam’s as good as new. It’s better than new, it’s beautiful. People come out and look at it. They’re very polite. They look at the shovels in their hands, and then they hang them up again.
“Thank you,” says the mayor. “That was quick.” It doesn’t sound like praise, and you think about it for a long time. -> total ; rep+3 ; keep:quick
> Look for the boy who’s seven => He’s sitting on the dam with his little shovel. “I’d been looking forward to it,” he says. -> total ; rep+3 ; keep:quick
# slip
It holds until four. Then you’re standing up to your chest in the lake, in the dark, with your arms round a beam, and you do the thing you should have done at the beginning. You shout. They come in their nightshirts, all of them, and everybody’s got a shovel.
> Hold the beam => “That’s how it started with him, too,” the mayor calls down to you. She sounds a lot friendlier. -> total ; hp-10 ; happy+6 ; keep:dug
# total
Before you leave, the mayor takes the invoice and holds it against the window. “My grandmother’s grandmother wrote it down somewhere else, because of the bowl,” she says. “So that somebody would know.” She puts her finger on the stain, and she says it to you, quite quietly. You’d expected a number.
*Total: one thank-you.*
“We never got a letter,” says the mayor. “He came and fetched the boy, and he stood here and looked at the lake, and then he had such a lot to do.”
> “I’ll get you one” => “He’s dead,” she reminds you. “I know,” you say. She thinks about that. Then she gives you soup for the journey. “The other village is two days east,” she says. “Go there first. Otherwise you’ll only know the nice half.” -> end ; keep:promise ; log:In a village by a lake that’s been dug by hand, a dead man owes a thank-you. You’ve said you’ll get it.`},
{id:'doors',t:'The Village That Had Everything',i:'🚪',a:[17,84],now:true,pr:12,w:{M:'~cupmate'},p:'Two days further east',d:'The well’s perfect. That’s all there is.',b:`
# well
You’ve never seen such a well. Every stone’s cut to a hair. The water’s clear, and cold, and it’s been exactly this high for a thousand years. He made it in an afternoon.
Round it there are doors. Only the doors, nine hundred of them, flat on the ground, with grass growing through the keyholes. All of them were locked from the inside.
On the rim of the well there’s an old man with a teapot. His hair’s wrapped in white cloth, very carefully, like somebody in an old picture. “You’ve come about my village,” he says.
> “Your village?” => “I was called Indra then,” says the old man. He says it the way other people tell you they used to work at the harbour. “Now it’s Kanbei Tokita. I was told when I was nineteen. Somebody comes at night and sits in the corner of the room. He says I’m special.” He pours you tea. His hands are shaking. “It’s been forty years. He hasn’t said what for.” -> tea
> Look down into the water first => There’s your face. [soul.indra:Then there’s another one, and it’s looking at you as if you’d taken its chair.|Then there’s the old man’s, next to it. He’s been looking down there every day, you can see it from the moss.] “One waits for it to say something,” he says behind you. -> tea ; stat:perception+1
# tea
“What happened here?” you ask, and he tells you. He tells it well. It was all in order when the boy left. There was water, and there were rules. But nobody had dug, so nobody knew whose it was. First they counted the buckets. Then they counted each other’s. Then they locked their doors. “It took them eight weeks,” says Tokita. “He did everything right.”
[soul.indra:He did. You know that he did. You can feel it in your hands, how well those stones fit. And you’d like to lie down between the doors and never get up again.|M:“He didn’t ask anybody anything,” says {M}. Tokita looks at {M.him} as if that were a language from abroad.|You think of the boy on the dam with his little shovel. Nobody here had even been asked to hold a bucket.]
Tokita leans forward. He’s got very clear eyes. “Do you dream?” he asks. “Of a river?”
> ?soul| “Yes” => It’s terrible to watch. He’s waited forty years for somebody who’d say that, and now it’s been said, and it’s about somebody else. “Ah,” he says. He folds up his cloth. He folds it again. “Is it nice?” he asks. -> end ; keep:tokita_knows ; keep:tokita_kind ; trauma+3
> “No. Do you?” => For a while there’s only the water. “I sleep very well,” says Kanbei Tokita. “I’ve never told anybody that.” He gives you the good cup, the one without the chip. When you look round from the hill he’s still sitting there. -> end ; keep:tokita_kind ; heal+2
> “You aren’t him” => You only say what’s true. He stops pouring. “That’s what people said to him as well, in the end,” he says, and after that he doesn’t say anything, and his eyes aren’t clear any more. -> end ; keep:tokita_cross ; stat:willpower+1
> Put one of the doors back up => It takes you an hour. It stands there in the grass, with no house. You knock on it. Tokita laughs, and it surprises him so much that he spills his tea. “Come in,” he says. -> end ; keep:tokita_kind ; happy+4`},
{id:'toad',t:'He Knew Him When He Was Small',i:'🐸',a:[17,86],now:true,pr:12,w:{M:'~cupmate'},p:'Mount Myōboku',d:'A very small toad stands in your kitchen and says that you’re expected. It can’t remember by whom.',b:`
# hall
The Great Toad Sage is as big as a hill and older than most of them. He’s lying on his cushions with his eyes shut. “I’ve had a dream about you,” says Gamamaru. “You’re going to ruin your shoes.” Then there’s a long silence. “Or that was the other one. Who are you?”
> Tell him your name => “That’s nice,” he says. “And who are you?” You do that three times. At the fourth he opens one eye. “You’ve got soup on you from the lake,” he says, and now he’s awake. -> horns
> “I’m here about the Sage of Six Paths” => “Who? Oh, HIM.” The whole mountain shakes, because he’s laughing. “Little Hagoromo! With the horns! He got stuck in a door once.” -> horns ; happy+3
> ?oldvision| “He sends his regards” => “Does he! He could come round himself,” says the toad. “He’s got time now.” -> horns ; happy+3
# horns
He tells you things that aren’t in any book. That the Sage was ill for years and told nobody. That he could split a star and couldn’t cook rice. That he loved his two boys, and didn’t know how you say that to a boy who can do everything, so he said it to the other one. And hoped it would get round.
“It didn’t get round,” says Gamamaru.
A toad brings tea in cups as big as a bath. [M:{^M} falls into {M.his}. Nobody mentions it.|You nearly fall into yours.] 
> “How do I find him?” => “You don’t. He finds you. He’s between,” says the toad, “like the cold bit in the door when you’re neither in nor out. People only get there when they’re nearly dead, and then they never ask him anything sensible.” He shuts his eyes. “There was an old man here with a cloth round his head. I told him that as well. I hope I told him the bit about the NEARLY.” -> end ; keep:nearly ; xp+40 ; log:The Great Toad Sage knew the Sage of Six Paths when he was small. He got stuck in a door once.
> “What was he like when he chose?” => It’s the only time that he looks as old as he is. “He did it at supper,” says Gamamaru. “In front of everybody. With both of them sitting there. He was the wisest man there’s ever been, and he did it at supper.” He shuts his eyes. “There was an old man here with a cloth round his head. He wanted to know where the last root is. I told him. Was that a mistake?” -> end ; keep:supper ; xp+40 ; log:The Great Toad Sage says that the Sage of Six Paths chose between his sons at supper, in front of everybody.`},
{id:'back',t:'A Very Large Back',i:'🌫️',a:[17,88],now:true,pr:12,when:'!year.78.79',w:{M:'~cupmate'},p:'[host:Inside, where it lives|A moor, in the fog]',d:'[host:You ask it at night, when neither of you can sleep.|What you thought was a hill has just breathed in.]',b:`
# fog
?host| You’ve asked it all sorts of things. You’ve never asked it this. “What was he like?” you say into the dark. “Your father.”
?host| It doesn’t answer for so long that you think it’s asleep. Then something enormous turns round, so that you can only see its back.
?!host| You sit down with your back to it, because there’s nowhere else to sit. You don’t know which of the nine it is, and it doesn’t say. It’s warm. After a while it asks, without turning round, what somebody that small wants out here.
?!host| “I’m looking for your father,” you say.
“He said he’d come back,” says the voice. “He said: I’ll only be gone for a little while. We were as big as dogs then. We waited by the temple. There were nine of us, and we took turns to sleep, so that somebody would see him.”
> “How long did you wait?” => “What sort of question is that,” says the voice. And much later, when you’ve stopped expecting anything: “I’m facing the road, aren’t I?” -> message ; trauma+2
> Say nothing, and lean against it => It lets you. You can feel it breathing in and out, slowly, like the tide. You’ve known people who were worse at being sad. -> message ; heal+3
# message
“If you find him,” it says, “tell him we took turns.”
[M:{^M} has turned away and is looking for something in {M.his} bag. {^M.he} goes on looking for quite a while.|You’ve got something in your eye. It’s the fog.]
> Promise it => You do it properly, with your hand on your heart, although it can’t see that. “You’ve got very small hands,” it says. It was watching after all. -> end ; keep:turns ; rep+2 ; log:Nine children took turns to sleep, so that somebody would see their father coming. You’re to tell him that.
> “He asked me to look after you, if I meet any of you” => “Did he?” it says. And then, much too quickly: “You’re lying.” You are. But it was said so nicely that it lets you stay until the morning. -> end ; keep:turns ; keep:fib ; happy+2`},
{id:'hands',t:'A Stone for Two',i:'🤲',a:[17,90],now:true,pr:12,w:{M:'~cupmate',N:'~friend'},p:'A rock face behind a waterfall',d:'There are two hollows in it. One’s for a left hand, and one’s for a right.',b:`
# rock
Everybody knows about the stone under the shrine. You need special eyes for that one, and it’s said that there’s something wrong with it, as if somebody had crossed out a word. This is the other stone. You don’t need any eyes at all for this one.
In the left hollow there’s a sun. In the right one there’s a moon. Over them there’s one line, in a hand you know by now: *Not on your own.*
> Put both your own hands in => It’s worth a try. The rock thinks about it. Then it blows a bit of dust into your face, quite politely. -> both ; keep:tried
> [M:“You take the moon,” you say to {M}|Look round for somebody] -> both
# both
?M| {^M} puts {M.his} hand in, and you put in yours, and nothing happens. “It wants something,” says {M}. You can feel it as well. It’s like standing in a door with somebody, and neither of you goes first.
?!M| There’s only a girl with goats. She’s about ten, and she thinks you’re very odd. “What do I get?” she asks, and then she puts her hand in the moon, because you haven’t got anything she wants. Nothing happens. “It wants you to say something,” she says. “It’s like that with my sister.”
> ?M| Tell {M.him} something you’ve never told {M.him} => It isn’t long. You say it to the rock, because that’s easier. {^M} doesn’t say anything, but {M.his} hand’s still there. Then the rock gets warm. -> text ; bond:M+10 ; keep:said
> ?M| “I’ve always been jealous of you” => “Of ME?” says {M}, so loudly that a bird falls out of the waterfall. “I’ve been jealous of YOU since we met!” You stare at each other. Under your hands the rock gets warm. You could swear that it’s pleased. -> text ; bond:M+8 ; keep:said
> ?!M| Tell the girl the truth about why you’re here => You tell her about the lake, and the doors, and the nine who took turns. She listens to all of it. “So he never said sorry,” she says. Under your hands the rock gets warm. -> text ; heal+4 ; keep:said
> “I can wait” => You wait for two hours. Your hand goes to sleep. [M:So does {M}.|The goats go home by themselves.] At some point you hear yourself say that you’re afraid, and you don’t know whom you’ve said it to. The rock gets warm. -> text ; hp-3
# text
It isn’t a secret jutsu. It isn’t a prophecy either. It’s a letter, and you can only read it as long as neither of you lets go.
*I had two sons, and I gave one of them everything, and I called that a choice. The other one went away with nothing but his anger, and he’s been coming back with it ever since, and so has his brother. I see them born. I see them find each other. I see it begin again. I’m told that I’m wise.*
*If you can read this, there are two of you. That’s further than I ever got.*
*Come and have some tea.*
Under it there are two cups, cut in the stone. They’re full to the brim with water from the fall. One’s got a chip in it.
> Drink => It tastes of river. [M:{^M} pulls a face.|The girl pulls a face.] When you look up again there’s a path behind the waterfall that wasn’t there before. At the end of it there’s a light, and it isn’t a nice one. Somebody’s got there before you. -> end ; keep:read ; log:You read a letter you can only read together. The Sage of Six Paths asks you to tea.`}]};

/* ======== the river ======== */
K.trial.sx_river={title:'The River',icon:'🍵',when:'played.sx_way.hands',again:3,reward:['rep+25'],scenes:[
{id:'root',t:'The Last Root',i:'🌱',when:'!trial.sx_river.fail',now:true,pr:40,w:{M:'~cupmate'},p:'Behind the waterfall',d:'The light at the end of the path is breathing.',auto:['trial:pass','gift:auto'],b:`
# cave
It’s only as thick as an arm. It’s growing out of the floor of the cave, white and wet, and it’s the last bit of a tree that once ate half the world. In front of it, with his sleeves rolled up, Kanbei Tokita is sitting. The root’s grown into both his hands.
“It’s working,” he says. He’s as thin as a coat on a hook. “Can you see it? I’m getting stronger. He said so. He was here last night, he was in such a good mood.”
It isn’t going into him. It’s coming out of him.
> [sx_way.tokita_cross:“Kanbei. I was rude to you|“Kanbei. Your tea’s getting cold].” -> talk / fight ; test:willpower|50
> Cut the root -> fight
# talk
He looks up. For a moment his eyes are as clear as they were at the well. “I slept so well,” he says. “All those years. I ought to have noticed.” He tries to pull his hands out. He really does try.
But the root isn’t finished. It gets him to his feet as if he were a puppet, and it uses his mouth to scream.
> Fight it. Not him -> won / lost ; fight:The Last Root ; keep:soft
# fight
“You want it for yourself!” he shouts. It’s his voice, but there’s something behind it that’s enjoying this. The root tears itself out of the ground, and it brings him along.
> Fight -> won / lost ; fight:The Last Root
# won
It goes grey and falls to pieces like old plaster. Tokita’s lying in it, on his side, and he’s breathing. Then you hear the water. The root had been holding up the hill.
> Go back and fetch him => He weighs nothing at all. [M:You throw him to {M}, and {M} catches him, and then there’s no time left for you.|You throw him through the gap, and then there isn’t a gap any more.] The river comes in, and it’s very quick, and very dark. -> under ; keep:fetched ; deed:me saved M=the hill came down
> Run => You run. You’re outside, and you’re wet, and behind you the hill sits down. You dig all night. [M:{^M} digs next to you.|You dig by yourself.] You find a teapot. -> end ; trial:fail ; trauma+10 ; keep:ran ; log:In the cave behind the waterfall you ran, and Kanbei Tokita didn’t get out.
# lost
You’re lying on your back. He’s standing over you, or it is. And then he sees his own hands, and what’s coming out of them. “That isn’t for me at all, is it?” says Kanbei Tokita, quite calmly. He takes hold of the root and he pulls it out of himself, all of it. It’s the strongest thing anybody’s done in this cave. Then the hill comes down.
> Push him out through the gap => It’s the last thing you do. It’s a good push. The river comes in, and it’s very quick, and very dark. -> under ; keep:fetched ; hp-10
# under
You’ve always thought it would be loud.
It’s like the cold bit in the door, when you’re neither in nor out.
> Stop holding your breath -> river
# river
You’re standing on water, and it holds. It goes on in every direction, and there’s no sky, only more light. [soul:Beside you there’s a pair of sandals, very tidy.|Somewhere somebody’s making tea.]
He’s sitting cross-legged on nothing at all, a hand’s breadth above the water. He’s got horns, and eyes with rings in them, and the face of somebody who’s just remembered that he’s asked people round.
“Ah,” says the Sage of Six Paths. [oldvision:“You again! How are the nine?”|“You’re early. Or I am. It’s difficult to tell in here.”]
> “I’ve got an invoice for you” => He shuts his eyes. He’s defeated the Ten-Tails, and he’s put the moon in the sky, and now he goes red up to the horns. “The lake,” he says. “Oh dear. The LAKE.” -> tea ; happy+4
> ?sx_way.turns| “They took turns to sleep, so that somebody would see you” => He doesn’t say anything. The water’s quite still. “I thought they’d have been angry,” he says at last. “I’d got ready for angry.” It takes a while before he can pour. -> tea ; keep:told_him ; heal+4
> Bow as deeply as you can => “Please don’t,” he says. “The last one did that and fell in.” -> tea
# tea
Two cups are standing on the water. One’s got a chip in it. He gives you that one, and then he notices and wants to change it, and then he leaves it.
“I can’t send people back as often as I’d like to,” he says. “So I ask them something first. You needn’t be clever. They’re always so clever.” He looks at you. “What are you ashamed of?”
> Tell him => [did.me.betrayed.any:You tell him whom you left standing there, and what you told yourself afterwards.|did.me.killed.any:You tell him about the one whose face you still see.|did.me.lied_to.any:You tell him about the lie, and about the second one, that you needed for the first.|You’d thought it would be something big. It’s something quite small, and you were eleven, and you’ve never told anybody.] He listens to the end. He doesn’t say that it wasn’t so bad. “Yes,” he says. “That’s a real one.” -> want ; heal+6 ; keep:honest
> “Nothing” => “Ah,” says the Sage, and he waits. He’s got a lot of time. You drink your tea. It gets rather quiet. “Well,” he says, and it isn’t unfriendly. -> want ; keep:proud
> “What are you ashamed of?” => Nobody’s asked him that for a thousand years. He thinks about it properly. “I did it at supper,” he says. “One of them was so happy that he dropped his bowl. I watched the bowl. I didn’t look at the other one until he’d got up.” He turns his cup round. “You were good at that. Now you.” You tell him. -> want ; heal+4 ; keep:honest
# want
“I’ve got something left,” says the Sage. “It isn’t much, it’s what was in the pot when everybody’d been served. If I gave it to you, what would you do with it?”
> “Look after the people I’ve got” => “All of them?” he asks. “As many as I can reach,” you say. He nods. “That’s how long his arms were, too,” he says. -> answer ; q:promise=look after the people you’ve got ; keep:p_guard
> “Nothing. I’d put it in a drawer” => He laughs, and the whole river laughs with him, all the way to where the horizon would be. “Please do,” he says. “I’d like to see that drawer.” -> answer ; q:promise=put it in a drawer ; keep:p_drawer
> “Win” => “Against whom?” he asks, and he’s really interested. You open your mouth. You’ve got a list, you’ve always had a list. It’s strange how short it is in here. -> answer ; q:promise=win ; keep:p_win
> “I don’t know” => “At last,” says the Sage of Six Paths. “You’re the first.” -> answer ; q:promise=find out what it’s good for ; keep:p_know ; happy+4
# answer
?proud&p_win| He puts down his cup. “No,” he says.
?proud&p_win| It isn’t a punishment. You can see that he’s sorry. “I gave it once to somebody who wasn’t ashamed of anything. He was the best I had. Come back when something’s happened to you,” he says. “I’m always in.”
?!proud/!p_win| “It’s like this,” he says. “My boys come back. Every time. One of each, somewhere, and then they look for each other until it hurts. People think that a soul goes into one child and that’s it.” He holds the pot over the cups. “But somebody has to pour. And I’ve never in my life poured anything without spilling some.”
?soul&!proud/soul&!p_win| He looks at the drop that’s run down the outside of the cup. “That’s you,” he says. “You’re [soul.indra:Indra’s|Ashura’s], as much as the other one is. There are always a few. One of them kept bees.” He’s very gentle about it. “You never had to be him, you know. You were only meant to be wet.”
?!soul&!proud/!soul&!p_win| “You’re not one of mine,” he says. “I’ve looked. You’ve come the whole way on foot.” He sounds as if that were the highest rank there is. “I can’t make you one of them, that’s blood, and it’s decided before anybody’s asked. But tea is tea. You may choose.”
> ?proud&p_win| Put the cup back => You cough up half a river, on a bank, in the sun. [M:{^M} is hitting you on the back much harder than necessary.|The girl with the goats is standing there. “I thought you were dead,” she says. She sounds a bit let down.] Kanbei Tokita’s sitting next to you under a blanket. You’re all alive. You’ve got nothing else. -> end ; trial:fail ; hp-15 ; keep:refused ; log:You met the Sage of Six Paths. He said no. He said it very kindly.
> ?soul.indra&!proud/soul.indra&!p_win| Take the cup with the moon => “He’ll want you to do it alone,” says the Sage. “Don’t let him.” It’s cold, and it goes down like a sword, and then everything’s very clear. In your left palm there’s a moon. -> back ; gift:yin
> ?soul.ashura&!proud/soul.ashura&!p_win| Take the cup with the sun => “He’ll want to help everybody at once,” says the Sage. “Make him sit down sometimes.” It’s warm, and it goes all the way into your toes, and somewhere a seed falls out of your sleeve and starts to grow. In your right palm there’s a sun. -> back ; gift:yang
> ?!soul&!proud/!soul&!p_win| Indra’s cup, with the moon => “He’s never had anybody choose him,” says the Sage. He has to look away. It’s cold, and it goes down like a sword, and then something in you that’s very old and very proud sits up and doesn’t know what to say. In your left palm there’s a moon. -> back ; gift:yin
> ?!soul&!proud/!soul&!p_win| Ashura’s cup, with the sun => “He’ll be pleased,” says the Sage. “He’s always pleased. You’ll get used to it.” It’s warm, and it goes all the way into your toes. In your right palm there’s a sun. -> back ; gift:yang
> ?!proud/!p_win| “No, thank you. I only came about the invoice” => He looks at you for such a long time that the tea gets cold. “Do you know,” says the Sage of Six Paths, “that I’d have needed a third son?” He doesn’t say any more about it. But he pours you another cup, just tea, and it’s the best you’ve ever had. -> back ; gift:none ; stat:willpower+6 ; stat:chakra_control+4 ; happy+15 ; title:The One Who Said No Thank You
# back
“The invoice,” he says, when it’s already getting darker round the edges. He hasn’t got a pen. He puts his thumb on the paper instead, on the stain from the bowl, and he writes two words next to it with his fingernail. His hand isn’t quite steady. “Tell them that it’s a beautiful lake. I stood there. I ought to have said it.”
> “You could write to the other two as well” => “To my sons?” He’s already hard to see. “What would I say?” [told_him:“That you’d got ready for angry,” you say.|“What you’ve just said to me,” you say.] And then you cough up half a river, on a bank, in the sun, and [M:{M} is hitting you on the back much harder than necessary|a girl with goats says, “I thought you were dead”]. -> end ; trial:pass ; hp-10 ; line:cups={S} drank tea with the Sage of Six Paths. He spilled some. ; title:The Sage’s Guest ; log:You drank tea with the Sage of Six Paths. He’s written two words on the invoice. Kanbei Tokita is alive, and he’s asked whether there’s any soup.`},
{id:'again',t:'He’s Always In',i:'🌊',when:'trial.sx_river.fail',now:true,pr:30,w:{M:'~cupmate'},p:'The river, in the early morning',d:'You know where the cold bit in the door is now.',auto:['trial:pass','gift:auto'],b:`
# bank
You’ve found a place where the river’s deep. You don’t need to be nearly dead this time. You only need to be neither in nor out, and you’ve been that for three years.
[refused:“Come back when something’s happened to you,” he said. Something has. It isn’t always something big.|ran:You’ve brought the teapot. You’ve never been able to throw it away.|Something’s happened to you since then. It isn’t always something big.]
> Walk in, slowly -> river
> Not today => You sit on the bank until the sun’s up. Then you go home and do the washing-up. It’s possible that that’s what he meant. -> end ; trial:fail ; heal+4
# river
He’s sitting a hand’s breadth above the water. Two cups are standing there already. “Ah,” says the Sage of Six Paths. “Sit down, sit down.”
He sees the invoice, and he goes red up to the horns. He’d been hoping you’d forgotten it. Then he asks you again. “What are you ashamed of?”
> [ran:Give him the teapot|“I said I wasn’t ashamed of anything”] => [ran:You don’t need to say anything else. He holds it in both hands. “He’d be a hundred and three,” he says. “He came by. He slept very well.”|“I remember,” says the Sage. “You were very straight.” You’re not so straight today. You tell him, and it takes as long as it takes.] He nods. “That’s a real one.” -> want ; heal+8
> “Still nothing” => “Hm,” says the Sage. You drink your tea. He shows you a fish. Then you’re on the bank again, and your sleeves are wet. -> end ; trial:fail
# want
“I’ve got something left,” he says. “What would you do with it?”
> “Look after the people I’ve got” => “That’s how long his arms were, too,” he says. -> answer ; q:promise=look after the people you’ve got ; keep:p_guard
> “I don’t know any more” => “At last,” says the Sage of Six Paths. -> answer ; q:promise=find out what it’s good for ; keep:p_know
> “Put it in a drawer” => “Please do,” he says. “I’d like to see that drawer.” -> answer ; q:promise=put it in a drawer ; keep:p_drawer
# answer
“My boys come back every time,” he says. “One of each. But somebody has to pour, and I’ve never in my life poured anything without spilling some.” [soul:He looks at the drop on the outside of the cup. “That’s you. You’re [soul.indra:Indra’s|Ashura’s], as much as the other one is. You never had to BE him. You were only meant to be wet.”|“You’re not one of mine. You’ve come the whole way on foot. Twice.” He sounds as if that were the highest rank there is. “I can’t make you one of them. But tea is tea. You may choose.”]
> ?soul.indra| Take the cup with the moon => “He’ll want you to do it alone,” says the Sage. “Don’t let him.” In your left palm there’s a moon. -> back ; gift:yin
> ?soul.ashura| Take the cup with the sun => “He’ll want to help everybody at once,” says the Sage. “Make him sit down sometimes.” In your right palm there’s a sun. -> back ; gift:yang
> ?!soul| Indra’s cup, with the moon => “He’s never had anybody choose him,” says the Sage. He has to look away. In your left palm there’s a moon. -> back ; gift:yin
> ?!soul| Ashura’s cup, with the sun => “He’ll be pleased,” says the Sage. “He’s always pleased. You’ll get used to it.” In your right palm there’s a sun. -> back ; gift:yang
> “No, thank you. I only came about the invoice” => “Do you know,” says the Sage of Six Paths, “that I’d have needed a third son?” He pours you another cup, just tea, and it’s the best you’ve ever had. -> back ; gift:none ; stat:willpower+6 ; stat:chakra_control+4 ; happy+15 ; title:The One Who Said No Thank You
# back
He puts his thumb on the stain on the invoice, and he writes two words next to it with his fingernail. “Tell them that it’s a beautiful lake,” he says. “I ought to have said it.”
> Promise it => You walk out of the river on the same side you went in. It’s seven o’clock. [M:{^M} is sitting on the bank with a towel. “I didn’t ask,” {M.he} says.|Somebody’s left a towel there. You never find out who.] -> end ; trial:pass ; line:cups={S} drank tea with the Sage of Six Paths. He spilled some. ; title:The Sage’s Guest ; log:You drank tea with the Sage of Six Paths. He’s written two words on the invoice.`}]};

/* ======== afterwards ======== */
K.story.sx_after={title:'Two Cups',icon:'🧾',when:'trial.sx_river',gap:4,w:{M:'~cupmate'},chapters:[
{id:'paid',t:'Paid',i:'🧾',now:true,pr:25,p:'The village that dug a lake',d:'You’ve got a letter to deliver. It’s a little late.',b:`
# square
The mayor reads it. Then she takes off her glasses, and cleans them, and reads it again. It’s only two words. *Thank you.* And a thumb.
She doesn’t say anything. She goes to the bell, and she rings it, and they come out of all the houses. She holds the paper up. There are old men there who take off their hats. The boy from the dam’s carried on somebody’s shoulders, although he’s much too big for that.
[sx_river.fetched:At the back there’s a thin old man with an apron. Kanbei Tokita does the soup now. He sleeps in the room over the kitchen, and there’s nobody in the corner. They’ve put a shovel over his door.|There’s an empty chair at the soup table. The mayor’s put a teapot on it. She never asked whose it was.]
> “He says that it’s a beautiful lake” => Nobody claps. They all turn round, two hundred of them, and look at it, as if they’d only just been told. It IS a beautiful lake. -> stamp ; happy+10
> Give her the paper and go quietly => You get as far as the third house. “You!” shouts the mayor. “There’s SOUP!” -> stamp ; happy+6
# stamp
She’s got a stamp. It says PAID. It’s been lying in a drawer for a thousand years, and the ink’s dried up, so somebody has to spit on it. Then it’s done, and it’s very quiet.
“What do we do now?” asks the boy from the dam. “In autumn? When we write the reminder?”
You see that none of them had thought of that.
> “Write to the other village” => “There’s nobody there,” says the mayor. “There are nine hundred doors,” you say. They look at each other. Then the first ones go and fetch their shovels. By spring there are eleven houses by the well, and every one’s got its door open. -> end ; rep+15 ; heal+8 ; fact:cups.doors ; line:lake={S} brought the village by the lake its thank-you, and sent it to the other one with shovels. ; log:The invoice is paid. By the old well there are houses again, and every one of them has its door open.
> “Write me one” => They do. It’s presented to you at breakfast. *One repair, one letter, one old man. Total: come back in autumn.* You do. Nearly every year. -> end ; happy+12 ; fact:cups.autumn ; line:lake={S} owes the village by the lake a visit every autumn. It can be inherited. ; log:The invoice is paid. Now you’ve got one yourself: come back in autumn.`},
{id:'turns',t:'He Turns Round',i:'🌅',gap:4,now:true,pr:25,p:'The same river as always',d:'You haven’t had the dream for years. Tonight it’s back.',b:`
# dream
[soul:The river, the evening, the sandals. [soul.indra:You’re running, and behind you somebody small is shouting “Wait!”|You’re running, and in front of you there’s a back.] You know all of it by heart. But somebody’s sitting on the bank with a teapot, and he’s pretending that he’s looking at the fish.|You’ve never had this dream, but you’ve heard so much about it that you find your way. A river, in the evening. A pair of sandals, very tidy. On the bank somebody’s sitting with a teapot.]
“I only wanted to ask about the drawer,” says the Sage of Six Paths, without looking up. [sx_river.p_drawer&giftcalls.1:“It wasn’t a drawer, was it?” “No,” you say. “It never is,” he says, very pleased.|sx_river.p_drawer:“It’s still shut,” you say. He puts down the pot. “Really?” he asks. “REALLY?” You’ve never seen anybody so proud.|sx_river.p_guard:“You said as many as you can reach.” You show him your hands. They’re tired. “Yes,” he says. “They look like that.”|sx_river.p_win:“Have you won?” You think about it. “I’ve stopped counting,” you say, and he fills your cup to the brim.|“Do you know now?” “No,” you say. “But I’ve asked a few people.” He nods for quite a long time.]
[soul:Then he looks past you.|Then he looks up the river. Two boys are coming along the bank, a big one and a small one, and they’re arguing.]
> ?soul.indra| Stop => You stop. It’s only a dream, and your knees are shaking. The feet behind you stop as well. Somebody small runs into your back with both arms full of sandals. “You STOPPED,” he says. “I know,” you say, or he says, the one who’s never said it. And he turns round. -> front ; keep:turned
> ?soul.ashura| Stop running => You stand still. You don’t shout. You only put the sandals down next to the other pair, very tidily. In front of you the back gets slower. It stops. It stands there for a thousand years. And then he turns round. He’s only a boy. He’s been crying. -> front ; keep:turned
> ?!soul| Move over, so that there’s room on the bank => It takes them a while to notice that there are two places free. The small one sits down at once. The big one stands there for a very long time. “There’s tea,” you say. And he sits down. -> front ; keep:turned
# front
Nobody says anything clever. The old man pours. His hand isn’t steady, and it runs over the edge, and down the side, and into the river, and it goes on from there.
“You’ve spilled it again,” says the small one.
“Yes,” says his father.
> Wake up => It’s light. [soul:Your feet are wet.|There’s a wet ring on the table, from a cup.] [M:At breakfast {M} looks as if {M.he}’d slept for a week. “I had it again,” {M.he} says. “It goes on.”|All day long you’ve got the feeling that somebody’s moved over for you.] -> end ; heal+20 ; happy+15 ; fact:cups.turned ; ?M? bond:M+10 ; line:river=Somewhere there’s a river where two brothers have tea. {S} saw it. ; log:In the dream that’s a thousand years old, somebody’s turned round.`}]};

/* ======== an heir ======== */
K.event.sx_button={title:'Two Cups',when:'gen.2&memory.cups',scenes:[
{id:'cup',t:'The Cup With the Chip',i:'🍵',a:[6,40],chance:.35,mood:'soft',p:'The back of the kitchen cupboard',d:'There’s a cup that nobody’s allowed to throw away.',b:`
# kitchen
It’s ugly. It’s got a chip, and it’s never quite dry, and however often you put it at the back, in the morning it’s at the front. “{^lineby:cups} brought it home,” they say. “{line:cups}”
[memory.lake:There’s a letter under it as well. “{line:lake}”|There’s a ring under it on the wood, as old as the cupboard.]
> Drink from it => It’s only water. But you have the feeling that somebody, a very long way off, has just said “Ah”. [memory.river:That night you dream of a river, and it’s a nice dream. You don’t know why that makes you cry.|That night you sleep like a stone.] -> end ; heal+8 ; happy+5 ; stat:willpower+2
> Mend the chip => You do it with gold, the way it’s done. In the morning there’s a new chip, on the other side. You could swear that it’s sorry. -> end ; happy+6 ; xp+20
> ?memory.lake| Go to the lake in autumn => They know who you are before you’ve opened your mouth. There’s a shovel with your family’s name on it. “You’re late,” says the mayor, who’s the size of a broom. “Sit down. There’s soup.” -> end ; happy+10 ; rep+5`}]};

ENGINE.pack('twocups',K);
})();
