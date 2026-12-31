/* ---------- Quiet years: your own story (episode-arcs.js) ----------
   One of four arcs runs through a life. What you follow on a wet market day decides which one:
     twin  "The other shoe"     somebody leaves one sandal on your doorstep every birthday, and somebody walks around with your face
     fly   "The sheet"          a dream the village sings rude songs about: to fly
     box   "Tell her"           a promise to a stranger, a day's walk away, that takes half a life
     point "One point short"    a girl who always comes second behind you, by exactly one point, on purpose
   See episode.js for the script. */
(function(){
var E=EPISODE,noKin=function(){return !E.BASE.canonkin();};
E.folk({asahi:{n:'Asahi'},tane:{n:'Old Tane'},koume:{n:'Koume'},genba:{n:'Genba'},jubei:{n:'Jubei'},fuyu:{n:'Fuyu'},ritsu:{n:'Ritsu'},dosan:{n:'Dosan'}});
E.hook('arcTwin',function(C,e){E.pickArc(e,'twin');});E.hook('arcFly',function(C,e){E.pickArc(e,'fly');});E.hook('arcBox',function(C,e){E.pickArc(e,'box');});E.hook('arcPoint',function(C,e){E.pickArc(e,'point');});

/* ================= the wet market day ================= */
E.add('start',{kind:'start',i:'🌧️'},[
{t:'A wet market day',a:[5,80],p:'The market in {V}',d:'[late:A day you haven’t thought about in years. It all began there.|It’s raining, you have one coin, and nobody is watching you.]',b:`
# start
?late| Rain on an awning, and suddenly you’re five years old again. The same smell. The same coin in your fist.
Rain. The good kind, the kind that makes grown-ups run.
You’re under the awning of the noodle stall. [PAR:{^PAR} has gone to get radishes and told you to stay exactly here, “and by here I mean HERE”.|The noodle woman is supposed to be watching you. The noodle woman is watching her noodles.]
You have one coin. Beside you sits a very wet dog.
“Well?” says the noodle woman. “Buying, or decorating?”
> One dumpling, please. => It’s too hot, and you eat it at once anyway. The dog watches every single bite as if it were a play. -> see ; happy+2 ; keep:ate
> One dumpling. For the dog. => The dog eats it in one go, thinks it over, and sits down on your foot. You have a dog now, for about ten minutes. -> see ; happy+3 ; keep:dog
> Keep the coin. Something better might come. => “A saver,” says the noodle woman, and makes it sound like an illness. But she pushes you a cup of broth, on the house. -> see ; ryo+50 ; keep:coin
# see
Nothing to do now but look. You’re good at that. When you’re small, nobody looks back.
?o_twin| An old woman with a tray of straw sandals has stopped in the middle of the rain. She isn’t looking at your face. She’s looking at your feet. She holds up her thumb and one eye, the way you measure something.
?o_fly| On the roof of the bathhouse, the wind takes a bedsheet off the line. It doesn’t fall. It goes UP. Over the roofs, slowly, like it knows the way. Not one other person sees it.
?o_box| A man with a bandaged hand sits on the temple steps, out in the rain, though there’s a dry place right behind him. There’s a small box on his knees. He holds it like a full cup.
?o_point| Behind the fish stall some children are playing marbles. A girl your age is losing to boys twice her size. She’s losing on purpose. You can see it, because she winces BEFORE she misses.
You could reach one of them before the radishes come back. One.
>?o_twin| Go up to the sandal woman. -> twin ; do:arcTwin
>?o_fly| Run after the sheet! -> fly ; do:arcFly
>?o_box| Go and ask the man why he’s sitting in the wet. -> box ; do:arcBox
>?o_point| Go and watch the girl lose. -> point ; do:arcPoint
# twin
She doesn’t run. She crouches, and her knees crack like twigs.
“Straw stretches,” she says, instead of hello. “You always make it a thumb too big. Then they can grow into it.”
“Who’s they?” you ask.
The old woman looks at you for so long that rain runs off her eyebrows. “How big you get,” she says. “Nobody ever says how big.”
Then she’s gone, tray and all, and you’re standing there in your wet shoes.
> “Wait! Which of them can grow into it?” => No answer. Only rain. But you’re quite sure you saw her count to two on her fingers. -> back ; keep:asked
> Look down at your feet. What’s wrong with them? => Nothing. Two feet. Ten toes. You check twice. -> back ; keep:looked
# fly
You run. Past the fish, over the ditch, up the outside steps of the bathhouse, where children absolutely aren’t allowed.
From up there you can see it properly. It’s already past the wall. It turns over once, white against the dark clouds, like somebody turning in bed.
And then it’s simply somewhere else, where you can’t go.
Your chest hurts. It’s not from running.
> “I want to go with it.” => You say it out loud, to a chimney. It’s the first time you’ve said it. It won’t be the last. -> back ; keep:said
> Jump off the last three steps with your arms out. => For a moment you don’t weigh anything. Then you weigh exactly as much as a child in a puddle. -> back ; hp-2 ; keep:jumped
# box
“You’re getting wet,” you tell him.
“Yes,” says the man. He thinks about it. “That’s true.”
He has a kind face with something missing in it, like a house where the lamp is out. When you sit down beside him, he moves the box to his other knee so that it doesn’t get near you.
“Is there a present in there?”
“There’s a day’s walk in there,” he says. “I’ve been carrying it for a long time.”
> “Is it heavy?” => “Only when I stop,” he says. And then, because you’re still sitting there: “Thanks for asking. Nobody asks a box.” -> back ; keep:heavy
> Offer him half of whatever you’ve got left. => He takes it with his good hand and chews for a long time. “I had one your size,” he says. “She never shared anything.” It’s the nicest thing he’s said about anybody. -> back ; keep:shared
# point
Her last marble rolls past the hole by the width of a hair. The big boys cheer and march off with everything she had.
She wipes her hands. She isn’t sad at all.
“You missed on purpose,” you say.
The girl turns round. For one second there’s something in her face that’s not a child’s. Then it’s gone and she’s just a girl with a wet fringe. “No I didn’t.”
“You winced first.”
> “Why would you want to lose?” => “They stop looking at you when you lose,” she says. “Try it some time.” And off she goes, hopping over puddles, landing in none of them. -> back ; keep:why
> “Play me. Properly.” => She looks at you, then at the sky. “It’s raining,” she says. But she’s smiling. At the corner she calls back: “You’d have won by one.” -> back ; keep:dared
# back
?PAR| “I said HERE.” {^PAR} is standing over you with the radishes and that eyebrow. “This is not here. This is there. Where have you been?”
?!PAR| “Oi!” The noodle woman has noticed after all. “I said I’d watch you, and now there’s nobody to watch! Where have you been?”
> Tell all of it, very fast, without breathing. => [PAR.hot:“That,” says {PAR}, “is the most ridiculous thing I’ve heard all week.” And then, two streets later: “And what happened then?”|PAR.soft:{^PAR} listens to every word and holds the umbrella over you, not over the radishes.|PAR:“Uh-huh,” says {PAR}. “And the part where you stayed HERE, when does that come?” But {PAR.he} wants to hear the end.|She listens with the ladle in the air. “Well,” she says. “You’re going to be one of THOSE.” She doesn’t say those what.] -> end ; bond:PAR+3 ; happy+3 ; keep:told ; log:You told everybody what you had seen in the rain.
> “Nowhere.” => It’s the first real secret you’ve ever had. It’s warm. You carry it home like an egg. -> end ; stat:willpower+1 ; keep:secret ; log:You saw something in the rain and kept it to yourself.
`}]);

/* ================= THE OTHER SHOE ================= */
E.add('twin',{kind:'arc',i:'🩴',gap:3,fit:noKin,lean:function(){return (S.stats.perception||0)/3+(S.clan!=='clanless'?8:0);}},[
{t:'One sandal',a:[6,80],p:'Your doorstep',d:'[late:You were small, and it was your birthday. There was something on the doorstep.|It’s your birthday, and something is lying on the doorstep.]',b:`
# start
?late| You were little then. But you remember the straw, how new it smelled.
Your birthday. You’re the first one awake, because you’re always the first one awake on your birthday.
On the doorstep lies a sandal. New, hand-woven, the straw still green at the edges. Child’s size.
One. The left one.
You look under the step. You look behind the rain barrel. There’s no right one.
> Try it on. => It fits, with one thumb’s width to spare. Whoever made this knows how fast you grow. -> par ; keep:tried
> Sniff it. => Straw, smoke, and something like the river. Not your street. Not anybody’s you know. -> par ; keep:sniffed
# par
?PAR| You hop into the kitchen on one new sandal. “Look what I got! Where’s the other one?”
?PAR| {^PAR} turns round, and all the colour goes out of {PAR.his} face. You’ve seen {PAR.him} angry. You’ve seen {PAR.him} tired. You have never seen this one.
?PAR| “Take that off,” says {PAR}, very quietly. “Now, please.” The stove door is already open.
?!PAR| You hop over to the neighbour’s on one new sandal. She’s known you since you were a loud blanket. “Look! Where’s the other one?”
?!PAR| All the colour goes out of her face. “It’s bad luck,” she says. “One shoe is for the dead. Give it here, child.” Her stove door is already open.
> Give it up. => The straw goes up with a whoosh, much too fast. It’s only a sandal. So why does [PAR:{PAR}|she] keep watching until the very last bit is gone? -> night ; keep:burnt
> “No! It’s mine!” Run. => You’re small and you know every hole in the fence. By evening the sandal is under your floorboard, and nobody has mentioned it again. That’s the strange part. Nobody even shouts. -> night ; stat:speed+1 ; keep:saved ; item:The first sandal=Left foot, child’s size. It was on your doorstep on your birthday.
> “Why are you scared of a shoe?” => “I’m not,” says [PAR:{PAR}|the neighbour], too fast. Then [PAR:{PAR.he} sits|she sits] down on the floor beside you, which grown-ups don’t do. “Some doors,” [PAR:{PAR.he} says|she says], “we shut because it’s cold behind them. Do you understand?” You don’t. The sandal burns anyway. -> night ; keep:burnt askedfear ; bond:PAR+2
# night
You can’t sleep. Somebody walked up to your house in the dark. They might still be out there.
You climb onto the sill and look down. Dew on the path, silver in the moonlight. And in the dew, footprints.
An old person’s, short and heavy. They come to your door, stop for a long while, and go away again.
And beside them, a second pair. Small. Barefoot.
> Climb out and follow them. => The old feet go straight. The small ones don’t. They jump over the puddle. They walk along the top of the low wall, for no reason. You’d have done that too. You HAVE done that. -> wall ; keep:followed
> Put your own bare foot into one of the small ones. => It fits. Not nearly. Not almost. It fits like a lid on its pot. -> wall ; keep:fitted
# wall
The prints end at the village wall. The old ones go through the little gate. The small ones went up and over, and right at the top, in the moss, there are five round toe marks.
Somebody sat up here with their feet hanging down. Looking at your window.
You sit down in the same place. From here you can see your bed.
> Leave something for them. => You haven’t got much. You leave the last sweet from your birthday, on the moss, where you’d find it if you were them. In the morning it’s gone, and there’s a very neat little stone in its place. -> end ; happy+4 ; keep:sweet ; item:A very neat stone=Somebody your size swapped it for a sweet. ; log:Somebody left you one sandal. Somebody your size sat on the wall.
> “I can see you!” you shout into the dark. (You can’t.) => A dog barks. Nothing else. But when you climb down, you hear it, quite clearly, on the other side of the wall. Somebody giggles. -> end ; keep:shouted ; stat:perception+1 ; log:Somebody left you one sandal, and somebody laughed behind the wall.
`},
{t:'You were seen',a:[10,80],p:'All over {V}',d:'The baker says you owe him for three melon buns. You haven’t been near the baker’s.',b:`
# start
?miss1| Every birthday there’s a single new straw sandal on your doorstep, left foot. Nobody will talk about it. By now you just step over it.
?!miss1| Every birthday, one new sandal. Always the left. Always a thumb too big. Nobody will talk about it.[saved: Under your floorboard there’s quite a collection now.]
“Three melon buns,” says the baker, holding out his hand. “From Tuesday.”
“I wasn’t here on Tuesday.”
“You stood there. In that spot. You said ‘put it on my name’, and you did a little bow.”
You have never done a little bow in your life.
> Pay. It’s easier. => “Thank you,” says the baker. “You were much more charming on Tuesday.” -> more ; ryo-120 ; keep:paid
> “Then arrest Tuesday’s me, not today’s.” => He laughs, but he writes it down. Under your name. It’s quite a long list, when you look at it upside down. -> more ; keep:refused
# more
It goes on like that all day.
A little girl thanks you for fishing her ball out of the river. You ask her when. “When you did the handstand,” she says.
An old man won’t talk to you at all, and won’t say why, but he points at his moustache and his eyes fill with tears.
[ninja:A Chūnin|A teacher] warns you that if you’re ever caught on the storehouse roof again, there’ll be trouble. “And stop WAVING at us.”
Somebody’s walking around with your face. And the worst thing is, people like them.
> Set a trap at the baker’s. => Buns are a proven weakness. You buy the best one there is, put it on the wall like a jewel, and hide in the flour store. -> trap ; stat:intelligence+1 ; keep:trap
> Go up on the storehouse roof and wait. => If they like it up there, then you know the way. You’d have picked it too. It has the best view and a warm chimney. -> trap ; stat:perception+1 ; keep:roof
?PAR| (You did ask {PAR}. {^PAR} dropped a bowl.)
# trap
Dusk. You’ve got a cramp in one leg. Then a hand appears.
You jump! They jump faster! Over the wall, along the gutter, across the washing. You know this chase: you turn where you’d turn, and they’re already turning there.
At the glassmaker’s you skid round the corner, and there you are. In the big window. You, out of breath, hair in your eyes.
Only you haven’t got a bun in your mouth.
> “Release!” Make the sign. Break the illusion. => Nothing breaks. They look down at themselves, look at you, and shrug. “Nope,” they say round the bun. “That’s just how it comes.” -> face ; keep:release
> Stick out your tongue. => They stick out theirs. At exactly the same moment. Then you both get frightened. -> face ; happy+2 ; keep:tongue
> Go for them! => You roll through eleven flower pots. They fight like you, dirty and with elbows. It’s like trying to win against your own shadow, and it ends the same way: nobody’s on top. -> face ; hp-4 ; stat:taijutsu+1 ; keep:brawl
# face
There’s a scar on their chin that you don’t have. Their clothes are patched three times over. On their right foot is a new straw sandal. The left foot is bare.
They look at your feet. For a moment they aren’t cheeky at all.
“So you’ve got the lefts,” they say. “She said a bird took them.”
“Who? Who said?”
A whistle, far off, from over the wall. An old person’s whistle. They’re already moving backwards.
> “What’s your name?” => “Asahi!” It comes from the top of the wall. “What’s yours? No, wait. I know that one. I’ve been using it.” -> end ; bond:@asahi+10 ; keep:named ; log:You met somebody with your own face. The name is Asahi.
> “Take the bun. And stop owing people money.” => They catch it without looking. “I pay everybody back,” they say, quite offended. “Only I do it in handstands.” And then, from the top of the wall: “I’m Asahi, by the way.” -> end ; bond:@asahi+14 ; keep:named kind ; log:You met somebody with your own face, and bought them a bun.
> “Who ARE you?” => They think about it longer than you expected. “Asahi,” they say. “I don’t know the rest. Do you?” Then the wall’s empty. -> end ; bond:@asahi+8 ; keep:named who ; log:You met somebody with your own face, who knew no more than you did.
`},
{t:'What the sandal woman took',a:[14,80],p:'A hut by the river, outside {V}',d:'You’ve found the hand that weaves the sandals. It belongs to an old woman, and she’s been expecting you.',b:`
# start
Straw is a thing you can follow, if you know what you’re looking for. This straw grows at one bend of the river. At that bend there’s a hut.
The old woman doesn’t get up. On her loom is a pair of sandals. A real pair, both sides. Your size.
?miss2| There’s somebody in {V} with your face. Half the market has met them, and it says the name is Asahi. You’ve only ever found the crumbs.
?trap/roof| “I hear you caught your own face,” she says, “[trap:with a melon bun|on a warm chimney]. Good. It was time one of you did.”
“That’s how I always make them,” says Old Tane. “Two. And then I carry one away.”
[start.asked:She held up two fingers once, in the rain. You were small. You never forgot it.|start.looked:You know her. She measured your feet once, with her thumb, in the rain.|You’re sure you’ve never met. She looks at you as if you’d never been out of her sight.]
> “Who is Asahi?” => “Sit down,” she says. “It’s a short story. It’s only me that made it long.” -> tell
> Say nothing. Sit down across from her. => She nods, as if that was the right answer. Her hands keep weaving. They’ll keep weaving through all of it. -> tell ; stat:willpower+1
# tell
“The night you were born there was a storm. I was the one they sent for when the midwife couldn’t get through.”
“You came first and you screamed the roof off. And then there was another one. And that one didn’t scream.”
“I held it by the feet. I blew in its mouth. Nothing. So I wrapped it up and I said, I’ll take care of this. That’s what you say. Your people had the one child and they were crying already.”
“And on the bridge,” says Tane, “it hiccupped.”
The loom stops after all.
> “And you turned round.” => “I turned round,” she says. “I did. I stood outside your door till it got light.” She can’t look at you. “My own had died that winter. It was still warm in my arms, you see. I thought: tomorrow. I’ll bring it back tomorrow.” -> tomorrow
> “You stole a child.” => “Yes,” says Tane. She doesn’t dress it up. “I’ve never said the word. You say it very clearly.” -> tomorrow ; keep:hard
# tomorrow
“I went back every year. With both shoes. And every year I put down one, and went home, and told Asahi a bird had taken it. I wanted you both to be missing the same thing. That’s all the honesty I had.”
[PAR:So that was it. That was the white face over the stove. {^PAR} thinks there’s a grave somewhere, and that somebody kept putting a dead child’s shoe on the step.|So that was it. A shoe for the dead, the neighbour said. She wasn’t so far off.]
“Now you’ll want to tell them,” says Old Tane. “I’ve got my good coat on. I put it on every day, in case it’s today.”
>?PAR| “I’m telling {PAR}.” => “Good,” she says at once, and lets out a breath that’s [a16:half a life|fourteen years] old. “Good. I’d never have had the courage.” -> gone ; keep:tellpar ; bond:@tane-4
> “I’m telling the guards.” => She holds out both wrists, as if you had the rope with you. They’re very thin. You notice you haven’t moved. -> gone ; keep:guards ; bond:@tane-10
> “I’m telling nobody. Not yet.” => “Don’t do that,” she says, really frightened. “Child, don’t do that. Look what it does. It starts with one night.” -> gone ; keep:silent ; bond:@tane+6 ; stat:willpower+1
# gone
“Where’s Asahi?”
“That’s the other thing.” Tane looks at the empty hook by the door. “Three days. I told Asahi the truth on Sunday. All of it. There wasn’t any shouting. Asahi only asked one question. ‘What do they eat for supper?’”
You stand up so fast that the stool falls over.
You run home. It’s dark when you get there, and there’s light in the window. Somebody’s laughing.
You look in. And there you are, sitting at your own [PAR:table, with {PAR}|neighbour’s table], telling a story with both hands.
> Knock on the glass. => Asahi looks up. All the colour goes. Then, very slowly, with [PAR:{PAR} still laughing|the neighbour still laughing], Asahi pushes the last dumpling to the side of the plate. Your side. -> end ; bond:@asahi+8 ; keep:knocked ; log:Asahi is your twin, taken the night you were born. You found your twin at your own table.
> Watch. Just this once, let them have it. => You stand out there until your fingers go numb. They eat with their left hand. They ask for more. Nobody’s ever asked for more so politely. When Asahi climbs out of the back window, you’re sitting on the wall. “Good supper,” says Asahi, and starts to cry. -> end ; bond:@asahi+18 ; keep:watched ; log:Asahi is your twin, taken the night you were born. You let your twin have one supper at home.
> Go in. Sit down next to yourself. => [PAR:{^PAR} looks at you. Looks at Asahi. The bowl goes down very, very carefully, as if the whole house were made of it. “I counted two,” says {PAR}. “I always said I heard two.”|The neighbour looks at you both, puts down the teapot, and says: “I’ll need a bigger pot.”] -> end ; bond:@asahi+14 ; keep:walkedin tellpar ; bond:PAR+6 ; log:Asahi is your twin, taken the night you were born. You sat down next to each other.
`},
{t:'A day as you',a:[18,80],p:'{V}, and the ferry',d:'Asahi has an idea. It’s a terrible idea. You’d have had it yourself.',b:`
# start
“One day,” says Asahi. “Sunrise to sunrise. You be me. I be you.”
?miss3| That’s how you know your twin: from a letter, badly spelled, pushed under your door. Taken the night you were born, raised by the sandal woman, and “sorry about the buns”.
You’re sitting on the wall, on the old spot. There are two dents in the moss by now.
[tellpar&PAR:At home there’s a third bowl on the shelf these days. {^PAR} still sometimes looks at the two of you and has to go and chop wood.|Nobody at home knows. It sits between you like a third person.]
“I’ve got a [kage:council to run|ninja:squad to turn up for|life to run],” you say.
“And I’ve got a ferry. How hard can yours be?”
> “Deal. What do I need to know?” => “The dog doesn’t like hats. Don’t lend Yasuke money. That’s all.” That is not all. That is so very far from all. -> me ; keep:swap ; happy+3
> “Deal. But you’re to touch nothing and sign nothing.” => “Sign,” Asahi repeats, delighted. “You get to SIGN things?” -> me ; keep:swap
> “Only if we both say afterwards how it really was.” => That makes Asahi quiet. “All right,” says Asahi. “Really really.” You shake on it. It’s an odd feeling, like clapping. -> me ; keep:swap truth ; bond:@asahi+4
# me
By noon you’ve learned this about being Asahi:
The rope burns your hands. The passengers don’t see you, they see a rope with somebody on it. Yasuke is enormous and wants his money back. The dog takes one look, sits down, and howls.
“You’re not Asahi,” says a small boy on the ferry, very matter-of-fact. “Asahi sings.”
> Sing. => You don’t know the song. You make one up, about a dog who hates hats. By the far bank the whole ferry has got the chorus. The dog forgives you. -> crate ; happy+4 ; keep:sang
> “Asahi’s got a cold.” => “Asahi never has a cold,” says the boy. “Asahi can’t afford one.” He says it like it’s a joke he’s heard. You think about it all afternoon. -> crate ; stat:intelligence+1 ; keep:heard
# crate
At dusk two men bring a crate. “Usual thing,” says one of them, and winks at you. “Through the gate on your pretty face. They never look inside.”
YOUR face. Of course they never look. The guards at the gate have known that face all your life.
The crate rattles like steel.
> Open it. Right here. => Kunai. New ones, no maker’s mark. Enough for forty people. “Since when do you ask?” says the man, and his hand goes to his belt. -> fight1 ; keep:opened
> Take the money, say nothing, drop the crate in the river. => It sinks beautifully. You’ll be hearing about that. Or rather, Asahi will. -> report ; ryo+800 ; keep:sunk
# fight1
“You’re not Asahi,” says the man. It’s getting tiresome, how many people notice.
> Fight. -> won / lost ; fight:The man with the crate
> Kick the crate off the jetty and jump on the ferry. => He stands on the jetty shouting until he’s very small. The dog barks back on your behalf. -> report ; keep:sunk ; stat:speed+1
# won
He goes into the water, and so does his friend, who only wanted to help. You sit down on the crate and look at your rope-burned hands.
> Wait for Asahi. -> report ; keep:beat ; stat:taijutsu+1
# lost
You wake up on the jetty with a wet dog on your chest. The crate’s gone. So’s the money. The dog, it turns out, bit somebody quite badly.
> Wait for Asahi. -> report ; keep:beaten
# report
Sunrise. Asahi comes along the bank in your clothes, slower than usual.
“They ask you things,” says Asahi. “All day. And then they WAIT for the answer. A man thanked me for something you did three years ago, and he was shaking. How do you stand it?”
?kage| “And there’s a chair. Nobody told me how lonely the chair is.”
Then Asahi sees your face. And the empty jetty. “Oh,” says Asahi. “It was Thursday. The crate. I forgot it was Thursday.”
> “With MY face, Asahi.” => “It’s the only thing I’ve got that’s worth anything,” says Asahi. No excuse in it. That’s the worst part. “I thought, you wouldn’t miss it. You’ve got so much with it.” -> end ; bond:@asahi-6 ; keep:angry ; log:You swapped lives for a day. Asahi had been smuggling steel on your face.
> “How much do you owe them?” => Asahi names a sum. It’s so small that you could cry. You’ve spent that on noodles. “Then that stops today,” you say, and Asahi nods, and goes on nodding for quite a while. -> end ; bond:@asahi+12 ; ryo-1500 ; keep:paidoff ; log:You swapped lives for a day, and bought Asahi out of a bad business.
> Say it like it really was: “The boy on the ferry says you can’t afford a cold.” => Asahi laughs. Then doesn’t. “Yours was hard too,” says Asahi. “I didn’t think it would be. Really really.” You go and have breakfast. You order the same thing at the same time. -> end ; bond:@asahi+14 ; keep:honest ; happy+3 ; log:You swapped lives for a day and told each other how it really was.
`},
{t:'The wrong one',a:[23,80],p:'An old brickworks, two days north',d:'A letter says they have you, and what they want for you. But you’re standing right here.',b:`
# start
“WE HAVE YOU,” says the letter. No, that’s not it. You read it again.
“We have {S}. Forty thousand by the new moon, or we send back pieces.”
It’s addressed to [PAR:{PAR}|the office of the {kagename}]. You’re reading it over breakfast, in one piece.
Somewhere two days north, somebody’s sitting on a chair with a rope around them. And they haven’t said: you’ve got the wrong one.
[angry:You haven’t talked much since the crate. That’s what you think of first.|honest/paidoff:You think of breakfast on the morning after the swap. The same order, at the same time.|You think of an empty jetty, and a dog that howled.]
> Go. Now. Alone. => You’re at the gate before the tea’s cold. -> road ; keep:alone
>?MATE| Get {MATE}. => {MATE~worry} You explain it in four words. [MATE.hot:“And why are we still STANDING here?”|MATE.soft:{^MATE} is already tying {MATE.his} sandals.|“You’ve got a twin,” says {MATE}. “And there are two of these faces to feed. All right. Lead on.”] -> road ; bond:MATE+5 ; keep:mate
> Send the money. => You scrape it together. Then you sit there and look at the pile, and you know exactly what people like that do once they’ve been paid. You put half of it back and take your knife instead. -> road ; keep:alone thought
# road
The brickworks has two chimneys and one door. Through a hole in the wall you can see Asahi. A split lip. Tied to a kiln. Talking.
“...and THAT’S the technique I’ll use on you,” Asahi’s saying. “It’s called the, the Nine-Fold Something. You’ll hate it. I’m very famous.”
“[she:She|He]’s lying,” says one of them. “That’s not a ninja. Ninja don’t have rope hands.”
“All right,” says the boss, and gets up. “Then it’s nobody. Then we don’t need it.”
> Walk in through the front door. “Good evening. I believe you’re looking for me.” => Four heads turn. Four heads turn back. Asahi beams with a bloody mouth. “SEE?” -> two ; keep:front ; stat:willpower+1
> Get in through the chimney and untie Asahi first. => Soot, bricks, and one very surprised twin. “You came down the CHIMNEY,” whispers Asahi. “I was going to be so brave.” -> two ; keep:chimney ; stat:speed+1
# two
Here’s a thing nobody tells you about having a twin. It’s a jutsu. A perfect clone that talks back, and doesn’t burst when you hit it.
You look at each other. You don’t have to say it.
You run left. You also run right.
“Which one, which one—” shouts the boss.
> Take the boss yourself. -> win / lose ; fight:The boss of the brickworks
> Let Asahi play you, and hit him from behind. => “The Nine-Fold Something!” yells Asahi, arms wide. The boss flinches. That’s all you need. It’s not an elegant jutsu, but it does have nine folds. -> win ; stat:ninjutsu+1 ; keep:nine
# win
Then it’s quiet. Brick dust drifts through the lamplight.
“You didn’t tell them,” you say. “You could have said it in the first minute.”
Asahi works on the knots as if they were very interesting. “They’d have gone and got the right one,” says Asahi. “And I’ve done it for buns, so.”
> Hug them. Hard. => It’s like hugging and being hugged from the wrong side. You’re both terrible at it. You both hold on. -> end ; bond:@asahi+22 ; keep:saved5 ; happy+4 ; log:Kidnappers took Asahi and thought it was you. Asahi never told them.
> “You idiot. You absolute idiot.” => “Same face,” says Asahi. Then your twin’s knees give out, and you carry your own weight home, two days, on your back. -> end ; bond:@asahi+20 ; keep:saved5 carried ; stat:strength+1 ; log:Kidnappers took Asahi and thought it was you. You carried your twin home.
# lose
You go down. The boss stands over you with a brick in his hand and looks from you to Asahi and back, and in that second of not knowing, Asahi, still tied to half a chair, jumps on his back.
When you can see again, there’s nobody left standing but one of you. It isn’t you.
“They got my side,” says Asahi, surprised, looking at the red on both hands. “It’s fine. It’s only, it’s only the wrong one.”
> “There IS no wrong one.” => You say it all the way home. Two days. By the second day Asahi is saying it back, to make you stop. The healer says it’ll be a scar like a crescent moon. Now anybody can tell you apart. -> end ; bond:@asahi+24 ; hp-8 ; trauma+15 ; keep:saved5 scar ; log:Kidnappers took Asahi and thought it was you. Asahi took a blade that was meant for you.
`},
{t:'A pair',a:[28,80],p:'The hut by the river',d:'For the first time in your life there’s no sandal on the doorstep on your birthday.',b:`
# start
Your birthday. You’re the first one awake, even now.
You open the door and look down. The step is empty.
You stand there with your hand on the doorframe. You’ve known all year that it would come one day. It’s astonishing how much space one sandal can take up when it isn’t there.
?miss5| There’s a scar on Asahi’s lip that you never asked about. “Some people wanted you,” was all Asahi ever said. “I told them you were busy.”
Asahi’s already coming up the path, one foot in straw, one bare. “Nothing by me either,” says your twin.
> “Come on.” => You don’t run. Neither of you says why you aren’t running. -> hut
# hut
Old Tane’s in her chair by the loom, with her good coat on.
Her hands are still on the straw. They’ve stopped halfway through a row.
On the bench stands the last pair. Both of them. She’s tied them together with red thread, left and right, so that nobody could carry off just one.
[guards:You told her once you’d fetch the guards. You never did. She kept the coat on for you the whole time.|silent:You kept her secret longer than she wanted you to.|hard:“You say it very clearly,” she said to you once. Asahi never could.]
> Let Asahi say something. => “She sang,” says Asahi. “When I had a fever. She made it out of nothing, the song. It had my name in it eleven times.” A long breath. “What do you do with somebody who stole you, and then stayed up all night?” -> bury ; bond:@asahi+5
> “She was a thief. And she’s the reason you were warm.” => Asahi looks at you with your own eyes. “Both,” says Asahi. “Yes. I’d been trying to pick one.” -> bury ; bond:@asahi+7 ; heal+10
# bury
You bury her at the bend, where the straw grows. Asahi puts one of the last pair in with her. After a while you see why, and you laugh, and then you both have to sit down.
“Now she’s the one who’s missing one,” says Asahi.
[tellpar&PAR:{^PAR} has come. Nobody asked {PAR.him} to. {^PAR} stands a little apart with a hat in {PAR.his} hands, looks at the grave of the woman who took a child from {PAR.him}, and says at last: “You did the scarf well. In winter. You always did the scarf up right.” That’s all. It takes {PAR.him} three tries.|The river goes by. It was at a bridge over there that somebody hiccupped.]
“So,” says Asahi. “The hut’s empty. What am I now?”
> “Come home. Properly. With a bed.” => Asahi opens a mouth to make a joke and none comes out. -> homeend
> “Whatever you like. That’s the point.” => Asahi looks down the river. You know that look. It’s how you look at gates. -> roadend
> “Take my name for a while. I’ve got more of it than I need.” => “I’ve been doing that since the buns,” says Asahi. Then: “You mean it.” -> nameend
>?angry| “I don’t know. I still see that crate, you know.” => It’s out before you can stop it. Asahi nods slowly, the way you nod when something’s been decided. -> apart
# homeend
[PAR:{^PAR} built the bed. It’s crooked. {PAR.He} built it in the first year and never said a word, and there’s been laundry on it ever since.|You carry the bed in together, and get it stuck in the door, and each of you says “left” at the same time and means the other left.]
It’s strange, the first weeks. You reach for the last dumpling and your own hand’s already there.
And then it’s not strange. Then it’s Tuesday.
> Put two pairs of sandals on the step. => Four shoes in a row. You count them every evening. It’s not that you don’t trust it. You just like the number. -> end ; end:home ; do:twinHome ; happy+12 ; heal+20 ; bond:PAR+8 ; item:A sandal with a red thread=The last one Old Tane made. The other is with her. ; log:Asahi came home. There are two pairs of sandals on the step now.
# roadend
Asahi leaves on a morning without wind, with the dog, a rope, and your second-best coat.
“I’m going to see where the river ends up,” says your twin. “Somebody has to. If I like it, I’ll write. If I don’t like it, I’ll write worse.”
At the gate the guards look at Asahi, and at you, and at Asahi again. Neither of you explains anything.
> “Left or right?” Hold out the last pair. => Asahi takes the right one, of course. You keep the left. Every year on your birthday, a letter comes from further away. In every one of them there’s a bit of straw. -> end ; end:road ; happy+8 ; heal+10 ; bond:@asahi+15 ; item:The last left sandal=Asahi has the right one, wherever the river ends up. ; log:Asahi went to see where the river ends. A letter comes every birthday.
# nameend
So that’s how it’s done. [kage:The {kagename} is suddenly seen in two places at once, and three assassins retire in despair.|In {V} people start to say you never sleep.] When you’re ill, you’re at the market, juggling. When you’re [ninja:on a mission|away], you’re on the ferry, singing.
Only a small boy, who’s a tall boy now, always knows. “Hello, Asahi,” he says. “Hello, not Asahi.”
“It’s a bit much for one,” Asahi says one evening on the wall. “This life of yours. For two it’s just right.”
> Shuffle over and make room on the moss. => There are two dents up there, side by side. From the wall you can see both your beds. -> end ; end:name ; happy+10 ; rep+4 ; bond:@asahi+15 ; item:A sandal with a red thread=The last one Old Tane made. The other is with her. ; log:You and Asahi share one name now, and nobody can prove it.
# apart
“That’s fair,” says Asahi. “I’d see it too.”
They tie up the boat. They untie it again. They look at you, and it’s the look from the shop window all those years ago, with the glass in between.
“You had the lefts and I had the rights,” says Asahi. “Maybe we were only ever meant to be a pair for her.”
> Say something. Anything. => You’ve got your mouth open when the boat’s already too far away. You had seven good sentences, and all seven come to you that night. In the morning there’s one sandal on the step. The right one. -> end ; end:apart ; happy-8 ; trauma+15 ; item:A right sandal=The only right one that was ever on your step. ; log:Asahi left, and you let it happen.
> “Wait! WAIT, you idiot!” Jump. => It’s much too far. You go under like a stone. When you come up, two hands have got you by the collar, and a voice says “Look at that, it can’t even swim,” and it’s crying. Asahi leaves anyway, in spring. But not like that. -> end ; end:road ; hp-3 ; happy+7 ; bond:@asahi+20 ; item:The last left sandal=Asahi has the right one, wherever the river ends up. ; log:You jumped in after Asahi. Now a letter comes every birthday.
`}]);
/* Asahi moves in: a real member of the family from here on */
E.hook('twinHome',function(){
  if((S.family||[]).some(function(f){return f.id==='f_twin';}))return '';
  var f={id:'f_twin',sex:S.sex,name:'Asahi'+(S.clan==='clanless'?'':' '+surname()),role:'Twin '+PN(S).bro,age:S.age,alive:true,rel:80,sib:true},p=(S.family||[]).filter(function(x){return !x.sib&&x.node&&S.tree[x.node];});
  S.family.push(f);if(S.tree){f.node='n_'+uid();S.tree[f.node]={id:f.node,name:f.name,clan:S.clan,gen:S.gen,parents:p.map(function(x){return x.node;}),spouse:null,kids:[],alive:true,age:f.age};p.forEach(function(x){(S.tree[x.node].kids=S.tree[x.node].kids||[]).push(f.node);});}
  WLEDGER.relate(f.id,{friendship:80,trust:60},'You were born on the same night and met on a wall.');return '👥 Asahi belongs to your family now';});

/* ================= THE SHEET THAT WENT UP ================= */
E.add('fly',{kind:'arc',i:'🪁',gap:3,lean:function(){return (S.stats.intelligence||0)/3+(S.clan==='clanless'?14:0);}},[
{t:'Off the bathhouse roof',a:[6,80],p:'The bathhouse, {V}',d:'[late:Every village has a story about somebody and a bedsheet. In {V} it’s about you.|You’ve got a sheet, four strings and a roof. What else would you need?]',b:`
# start
?late| They still tell it. They get most of it wrong. This is how it really was.
You’re standing on the roof of the bathhouse with a bedsheet tied to your wrists and ankles.
Down in the yard there are eleven people, because you made an announcement. That was maybe a mistake.
“What’s [she:she|he] doing?”
“Flying, [she:she|he] says.”
Somebody laughs. It isn’t a mean laugh yet. It’s still waiting to see.
> “I’m going to fly over the wall!” => It gets very quiet. Then it gets very loud. Some of them have to hold on to each other. -> jump ; keep:said ; stat:willpower+1
> Say nothing. Check the knots again. => Four knots. Good ones. In the front row a girl with sawdust in her hair is checking them too, with narrowed eyes. She holds up two fingers and shakes her head. You’ve no idea what it means. -> jump ; keep:quiet
# jump
You bend your knees.
For a second the sheet goes CRACK and there’s air in it, real air, it’s pulling you UP by the wrists, and the whole yard opens its mouth—
And then you’re in the pickle barrel.
It belongs to Genba. Genba’s the biggest man in the street and he’s been working on that barrel since autumn. He lifts you out by the sheet. You’ve got a radish behind your ear.
> “Did you see it? I was UP!” => “I saw it,” says Genba slowly. He measures the roof, the yard, the barrel. “By rights you should have landed by the wall, you know. You went six feet too far.” He scratches his head. “Huh.” -> laugh ; keep:up
> “I’m sorry about the pickles.” => “They were too mild anyway,” says Genba. He tries the radish from behind your ear. He chews. “Hm,” says Genba. “Better.” -> laugh ; bond:@genba+8 ; keep:pickles
# laugh
They’re all laughing now. By evening it’ll be all over {V}: the {kid} who tried to fly and got pickled.
[SIB:{^SIB} is laughing too, until {SIB.he} sees your face. Then {SIB.he} throws a radish at the loudest one.|A dog comes and licks your elbow. It’s on your side, or it likes brine.]
Only the girl with the sawdust isn’t laughing. She picks up a corner of the wet sheet.
“Your left side was longer,” she says. “By two fingers. That’s why it tipped. I SHOWED you.”
> “You’re not laughing.” => “It isn’t funny,” she says, really annoyed. “It nearly WORKED.” Her name’s Koume. Her father’s the carpenter. She has a pencil behind each ear and is looking for a third place. -> end ; bond:@koume+15 ; keep:friend ; happy+4 ; log:You flew for one second and landed in a pickle barrel. Koume said it nearly worked.
> “Then you do it.” => “I can’t jump,” she says. “I’m scared of heights. I can only count.” She looks at the sheet and then at you, and you can see it happen: two halves of something. -> end ; bond:@koume+14 ; keep:friend scared ; log:You flew for one second. Koume can’t jump and you can’t count. That makes one whole.
> Bow. To everybody. With a radish. => It gets the biggest laugh of the day, but it’s YOURS now, that laugh. Koume rolls her eyes and starts folding the sheet. She’s keeping it. She has ideas. -> end ; bond:@koume+10 ; keep:friend bow ; happy+5 ; rep+1 ; log:You flew for one second, landed in the pickles and took a bow.
`},
{t:'The Pickle Eagle',a:[10,80],p:'Festival day, {V}',d:'Machine number two. Genba paid for the cloth. There’s only one small condition.',b:`
# start
Machine number two has bamboo ribs, waxed cloth, and on both wings, in letters as tall as you: GENBA’S PICKLES. CRISP.
“That’s the condition,” says Genba. “I pay, I’m on it.”
“The letters weigh as much as a cat,” Koume says bitterly.
[miss1:You’ve known Koume since she turned up with your old bedsheet, folded, with notes on it.|You’ve got four years of drawings on her father’s shed wall. The bathhouse is at the bottom, with a small drawing of a radish.]
?pickles| “They’ve been getting better since you fell in,” Genba tells everybody. “It’s the radish behind the ear. I can’t get it right without it.”
?bow| Somebody in the crowd’s already bowing, with a radish. They haven’t forgotten that either.
It’s the summer festival. The whole of {V} is here. [kage:You’re supposed to be giving a speech afterwards. You haven’t told anybody what sort.|Even the {kagename}’s chair is set up at the front.]
> “We should test it first.” => “We should,” says Koume. “But they’ve just announced us.” They have. There’s a drum. -> tail ; keep:sense
> “What could go wrong?” => Koume takes a piece of paper from her sleeve. It’s folded eight times. She starts to read it out. -> tail ; keep:bold ; happy+2
# tail
“One thing,” Koume says, very fast, while they push you up the ramp. “I’d make the tail longer. By an arm. It’ll look stupid. But it’d be steadier.”
“And if we don’t?”
“It’ll look MAGNIFICENT,” says Genba.
> Longer tail. => It looks like an eagle that’s swallowed a ladder. Somebody in the crowd starts tittering before you’ve even begun. Koume breathes out. -> run ; keep:tail ; bond:@koume+6
> Leave it. It’s a festival. => It does look magnificent. For a moment, with the lanterns behind it, everybody actually goes “ohh”. You’ll remember that “ohh” all your life. -> run ; keep:show ; bond:@genba+6
# run
The drum. The ramp. You run.
?tail| It lifts! It carries! For three whole seconds, four, you’re sailing over the first row, steady as a tray, and see their upturned faces like plates.
?tail| Then the tail catches in the lanterns.
?show| It lifts! It bucks like a goat! For one second you’re looking at the sky, and for one second at a flute player.
Then you’re in the orchestra. Not near it. In it. Your head’s gone through the big drum and it’s the best sound you’ve made all day.
Silence. Then, somewhere at the back, a voice starts to sing. It fits to the tune of the harvest song. It rhymes “eagle” with “seagull” and “crisp” with something worse.
The whole square joins in.
> Sing along. Louder than them. => You’ve got a drum round your neck and you conduct. By the third verse you’ve added a better rhyme. It’s still a song about you being ridiculous. But you’ve signed it. -> after ; keep:sang ; happy+4 ; rep+1
> Climb out and go for the one who started it. => He’s bigger than you and there are three of him. Koume hits one with a rib of the left wing. It’s a very good rib. -> after ; keep:fought ; hp-4 ; bond:@koume+4
> Walk away, drum and all. => They make way for you. The song follows you down the whole street and turns the corner with you. It’ll be there in the morning as well. -> after ; keep:walked ; happy-4 ; stat:willpower+1
# after
Late. The three of you are sitting on what’s left. Genba’s eating a bent radish.
“I sold everything,” he says, dazed. “Every single barrel. They all wanted to know what crisp was.”
[PAR:{^PAR} comes by with a lantern and a needle, sits down without a word and starts sewing up the wing. Nobody asked. {^PAR} can’t even sew.|Somebody has left a bowl of soup on the wall for you. You never find out who.]
Koume’s staring into the dark. “Four seconds,” she says. “The barrel was one. That’s four times as much.”
> “Then the next one’s sixteen.” => “That’s not how it works,” says Koume. But she’s written it down. -> end ; bond:@koume+8 ; keep:four ; happy+3 ; log:Machine two flew for four seconds and went through a drum. There’s a song about it.
> “They’re never going to stop singing that.” => “No,” says Koume. “So it had better have a good last verse.” -> end ; bond:@koume+8 ; keep:verse ; log:Machine two went through a drum. There’s a song about it, and it still needs a last verse.
`},
{t:'Forty seconds',a:[14,80],p:'The cliff above the reservoir',d:'No crowd this time. Dawn, a cliff, and a machine with room for one.',b:`
# start
No crowd. No letters on the wings. Just a cliff, the first light, and the thing you’ve built.
It’s beautiful. It wasn’t meant to be. It just is, the way a knife is.
There’s a harness for one. There’s a long rope and a winch, so that the one on the ground can bring the other one home.
Neither of you says it for quite a while.
“I’ve done the sums,” says Koume. “It’d carry me as well. I’m lighter.” She’s gone grey. [scared:You know what heights do to her. She told you so on the first day.|She’s never liked heights. She’s never said so. You’ve seen how she holds a ladder.]
> “It’s yours as much as mine. You go.” => Koume opens her mouth, and for once there isn’t a number in it. -> she ; keep:koumeflew ; bond:@koume+12
> “I’ll go. You’re the only one who can work the winch.” => It’s true. It’s also what you wanted. She looks at you and knows both. “Knots,” she says, and checks every one of them twice. -> you ; keep:iflew
> Draw straws. => You hold them. You can feel which one’s shorter. -> straws
# straws
Koume’s looking at your hand, not at your face.
You could push the long one forward a tiny bit. In either direction. She’d never know.
> Push the long one towards her. => She draws it. She looks at it. “You did that,” says Koume. “No,” you say. She doesn’t believe you and she puts on the harness. -> she ; keep:koumeflew gave ; bond:@koume+14
> Hold them still. => She draws the short one. She doesn’t say anything. She goes to the winch and wipes her hands dry, one after the other. -> you ; keep:iflew fair
# you
Three steps. Four. The edge.
And nothing.
No fall. No wind, even, because you ARE the wind. The reservoir slides away under your belly like a tablecloth, and there’s {V}, small enough to put in your pocket, and one thread of smoke going up from the baker’s.
You hear your own voice. You’re laughing, or something close to it.
Forty seconds. Then, from below, a noise like a whip.
> Look down. -> rope
# she
Three steps. Koume makes a sound like a kettle, and then she’s gone over the edge, and then she’s UP.
You’re paying out the rope and you’re shouting and you’ve no idea what. She’s a small dark cross against the sunrise. And then you hear it, from very high up, thin and clear. She’s singing the song. The rude one. All the verses.
Forty seconds. Then the winch goes CRACK.
> Hold on to the rope! -> rope
# rope
?iflew| The rope has jumped the winch. Down on the cliff Koume’s got it wrapped round her own arm, and it’s dragging her towards the edge, and she won’t let go, because if she lets go you haven’t got anybody.
?iflew| You turn the thing into the rock on purpose. It takes a long time to stop.
?koumeflew| It tears through your hands. You get it round your body and lean back, and it holds, it nearly holds, and you bring her in too fast, much too fast, towards the rock.
Then it’s dusty and quiet. A bird starts up again.
Koume’s lying quite still, looking at her left leg. It’s got a corner in it where there shouldn’t be one.
“Forty,” she says. “Did you count too? I got forty.”
> Carry her down. Don’t stop to think. => It’s three miles. She recites numbers the whole way so as not to scream. You’ve never heard anybody be so brave in arithmetic. -> bed ; stat:strength+1 ; keep:carried ; trauma+15
> “Forty. I counted too. Don’t move. I’m here.” => You splint it with a rib of the left wing. Your hands do it by themselves. Only when somebody comes with a stretcher do they start shaking. -> bed ; keep:splint ; trauma+12
# bed
The healer shuts the door behind her. “She’ll walk,” she says. “With a brace. Not far, and never fast.”
Koume’s father looks at you and doesn’t say anything. He’s got a pencil behind his ear, just like her.
She’s asleep. On her blanket there’s a sheet of paper. A new drawing. She must have made it with the fever already in her. In the corner it says: SEAT FOR TWO.
> “We’re stopping. I’m stopping.” => One eye opens. “If you stop,” says Koume, “then I’ve got this leg for nothing. Don’t you dare.” The eye shuts again. -> end ; keep:stop dare ; bond:@koume+8 ; log:Forty seconds in the air. Then the rope went, and Koume’s leg with it.
> Sharpen her pencil and put it back. => In the morning it’s been used. -> end ; keep:pencil ; bond:@koume+12 ; log:Forty seconds in the air. Then the rope went, and Koume’s leg with it. She was drawing again by morning.
> Sit there until she wakes up. Say sorry. => “You should be,” says Koume. “You turned too late.” Then, after a while: “What did it look like from [iflew:up there|down there]?” You tell her. It takes all day. -> end ; keep:sorry ; bond:@koume+12 ; heal+5 ; log:Forty seconds in the air. Then the rope went, and Koume’s leg with it. You told her what it looked like.
`},
{t:'The man with clean boots',a:[18,80],p:'Koume’s workshop',d:'Somebody wants to buy your dream. Thirty of them, actually.',b:`
# start
He’s wearing boots without a speck of mud on them, in a workshop where there’s glue on the ceiling.
“Forty seconds,” he says. “That’s what’s in the file. I’d like to know what you’ve got now.”
What you’ve got now is four minutes. Koume built it round her leg: levers, pulleys, a seat for two. She walks with a brace that squeaks. She calls it Genba.
?miss3| (You weren’t there at the reservoir. Forty seconds in the air, she says, and then the rope went. She says it was worth it. She says it a bit too often.)
?koumeflew| On the wall hangs a drawing of a small dark cross against a sunrise. You drew it. She said the wings were wrong and framed it.
?iflew| On the wall hangs a drawing of {V}, small enough to put in your pocket. She drew it, from what you told her. It’s right down to the baker’s smoke.
[kage:“War office,” he says, and then he recognises you and stands up very straight. “I didn’t know the {kagename} was, ah. Personally.”|“War office,” he says pleasantly. “{V} is very proud of you.” That’s new. {V} still sings the song.]
> “Four minutes.” => Koume kicks you under the table with her good foot. But it’s out. He writes it down with a very nice pen. -> offer ; keep:told
> “It’s a kite. For children.” => “Mm,” says the man, looking up at the seat for two. “Large children.” -> offer ; stat:intelligence+1
# offer
“Thirty of them,” says the man with the clean boots. “You’d have a proper hall. Forty workers. And the best healer in the country would have a look at that knee.”
Koume’s hand stops on the brace. She’s never once asked for it. That’s how you know.
“What are they supposed to carry?” you ask.
“Paper,” he says. Then, because you keep looking at him: “Tags. A boy could take two hundred up with him. From above, nobody’s got a wall.”
It’s quiet in the workshop. Through the window you can see {V}, from the side.
> “What do YOU want, Koume?” => She takes her time. “I want to be able to run,” she says. “And I don’t want to know what I ran on.” She wipes her nose with a gluey sleeve. “So there. That’s two things. They don’t go together.” -> choose ; bond:@koume+8 ; keep:asked
> “From above nobody’s got a wall.” Say it again, aloud. => It sounds even worse the second time. The man nods, pleased that you’ve understood. -> choose ; keep:repeated ; stat:willpower+1
# choose
He’s put a paper on the table. There’s a number on it with a great many zeros, and next to it a space for two names.
He takes the cap off the nice pen for you.
> Sign. If you don’t, somebody else will build them worse. => It’s a good argument. You tell it to yourself all the way home, and again in the night. Koume’s knee is operated on in spring. She doesn’t run. She walks very quietly now, and the brace only squeaks when it rains. -> hall ; keep:sold ; ryo+30000 ; bond:@koume-4
> “No.” => He isn’t angry. He puts the cap back on. “It’ll be flown,” he says, “with you or without you.” When he’s gone, Koume picks up the hammer and looks at the wall with all the drawings on it. “Then without any help from this wall,” she says. -> burn ; keep:refused ; bond:@koume+8
> Sell him the drawing. With the left side two fingers longer. => Koume looks at it. Her face doesn’t move at all. “Yes,” she says. “That’s the one. That’s our very best.” It’ll fly beautifully. In circles. Into pickles, if need be. -> hall ; keep:tricked ; ryo+12000 ; bond:@koume+12 ; stat:intelligence+1
# burn
You take the drawings off the wall, one after another, down to the bathhouse with its radish.
It’s a big fire. It’s [a25:half your lives|all your years] in there.
Koume’s holding the last sheet. SEAT FOR TWO. She holds it over the flames until her fingers get hot.
> “Keep that one.” => She folds it eight times and puts it in the brace, between the leather and the leg. “Now he’ll have to frisk me,” she says. -> end ; keep:kept ; bond:@koume+6 ; happy+3 ; log:The war office wanted thirty of your machines. You burned the drawings, except one.
> “All of it. It’s in our heads anyway.” => She lets go. It curls up and rises, the paper, all by itself, glowing, higher and higher. You both watch it until it’s out. Of course it flew. -> end ; keep:burnt ; heal+5 ; log:The war office wanted thirty of your machines. You burned every drawing you had.
# hall
A year later you stand in a hall as big as a harvest.
?sold| Thirty of them, in rows. No radish anywhere. No Koume either. She sent a note. It says: “The left sides are all exactly right.” You can’t work out whether that’s praise.
?tricked| Thirty of them, in rows. On test day the first takes off, magnificently, tips to the left, and flies in one perfect circle back into the hall, through the wall. The man’s boots will never be the same.
?tricked| “I don’t understand it,” he says, white with plaster. “It worked on paper.”
> Go to Koume. -> koumeend
# koumeend
?sold| She’s sitting on the bathhouse steps. “I’m not cross,” says Koume. “I counted it through. I’d just like not to talk for a bit.” So you don’t. You sit there. The steps are cold. That’s allowed as well.
?tricked| She’s laughing so hard that she’s got hiccups, on the bathhouse steps, with both hands over her mouth. “In a CIRCLE,” says Koume. “Two fingers! TWO FINGERS!” It’s the first thing you ever learned from her.
> Get two bowls of noodles and come back. -> end ; keep:noodles ; bond:@koume+5 ; log:The war office wanted thirty of your machines, and it got them.
`},
{t:'The valley without a bridge',a:[23,80],p:'North of {V}, in a storm',d:'A hillside has come down. There’s a valley full of sick children behind it, and no way in except one.',b:`
# start
It’s been raining for nine days. On the tenth, half a mountain sat down on the only road to the valley of Oda.
There are two hundred people behind it. There’s also a fever. The medicine’s here, in a crate, in {V}, and it’s perfectly dry.
“Two days to dig,” says the captain. “Four for the climb. By then...” He turns his cap round and round.
In the doorway, something squeaks. Koume’s soaked to the skin. She has a very old bedsheet over her arm.
[sold:She hasn’t set foot in the hall in all these years. “I want one of the thirty,” she says. “With the seat put back.”|tricked:“They’ve still got the one with the hole in it,” she says. “I’ve just put the left side right.”|kept:She unties her brace, takes out a piece of paper folded eight times, and puts it on the captain’s table.|miss4:“Somebody came once to buy it,” she says. “I said no for both of us. I never told you.”|“It’s in our heads,” says Koume. “You said so. How fast can you build?”]
> “In THIS wind?” => “It’s a dreadful wind,” says Koume. “It’s going exactly the right way.” -> weight
> You’re already rolling up your sleeves. => You build through the night. Half of {V} turns up. They hold lanterns and boards and each other’s ladders. Somebody’s humming the harvest tune and then stops, embarrassed. “Go on,” you say. “It’s got a good beat.” -> weight ; keep:sleeves ; happy+3
# weight
Dawn. The cliff. The old cliff.
“It’s too heavy,” says Koume. “By this much.” She shows you with her hands. It’s about as much as a person.
Two on board: one to steer, one to work the levers. Or one and all the medicine.
You look at each other. The wind’s tearing at the wax.
> “Then I’ll fly alone.” => “You can’t count,” Koume shouts over the wind. “I’ll count for you! From here! Watch the LANTERN! Once is left, twice is right!” She’s already limping up to the highest rock. -> air ; keep:alone
> “Take out the seat, the brake and my boots. We’re both going.” => Koume laughs, a bit too high. She unstraps the brace and lets it fall. “That’s four pounds,” she says. She puts her bare, crooked leg over the edge, and holds your hand so hard that something cracks. -> air ; keep:both ; bond:@koume+10
> Leave half the medicine. Fly twice. => “Twice,” says Koume. “In this.” You both know the machine won’t do twice. She doesn’t say so. She packs the first half in as if there were no second. -> air ; keep:half
# air
It isn’t like that morning. It’s like riding a door down a waterfall.
Rain in your teeth. The mountain, much too near. The left wing’s singing on a note it shouldn’t know.
?alone| Down there a light: once. Left! Twice. Right! It’s so small. You’ve never trusted anything more than that small light.
?both| “NOW!” yells Koume, and pulls, and you lean, and the rock goes by so close that you could have signed it. She’s got her eyes shut. She’s been flying with her eyes shut the whole time. She’s counting.
?half| Lighter, you’re faster. That’s good. The gust that comes round the mountain doesn’t think so.
And under you there’s suddenly a valley, and roofs, and in front of them small figures who’ve all got their heads back.
> The square! Put it down in the square! -> land ; stat:speed+1
> The hay barn. Aim for the soft part. -> land ; stat:intelligence+1 ; keep:barn
# land
[barn:Hay is a lot like pickles, only drier.|You take a washing line with you, and somebody’s sign, and stop with your nose against a well.]
Nobody laughs. It’s so quiet that you can hear the wax dripping.
Then hands take the crate out of your arms. An old woman kisses you on both ears.
?half| That evening the children stop shivering. Not all of them. The wing’s broken in three places. There’s no twice. You sit on the edge of the well and count, and it comes out wrong every time.
A small girl has crept up. She’s looking at the machine, and at you, with her mouth open.
“You’re the one from the SONG,” she says.
> “Which verse do you know?” => She sings it for you, very politely, with the rude word and everything. It comes out hoarse, and it’s the finest thing you’ve ever heard. -> end ; happy+10 ; rep+6 ; keep:valley ; bond:@koume+8 ; log:You flew medicine through a storm into a valley with no road. A child there knew the song.
> “There’s a new verse. It’s about you lot.” => You don’t have one yet. Koume does, when you tell her. It rhymes “fever” with “believe her”. By autumn all of {V} is singing it. -> end ; happy+10 ; rep+7 ; keep:valley verse2 ; bond:@koume+10 ; log:You flew medicine through a storm into a valley with no road. The song has a new last verse.
`},
{t:'Children jumping off things',a:[28,80],p:'The bathhouse roof',d:'There’s somebody small standing up there with a sheet. You know exactly what comes next.',b:`
# start
You’re walking past the bathhouse and look up, out of habit.
There’s a child on the roof. Sheet on wrists and ankles. In the yard, eleven people.
“What’s that one doing?” says somebody.
“Flying, he says.”
?miss5| (You weren’t there that time in the storm, when Koume got the medicine to Oda with a boy from the harbour at the levers. She’s never brought it up. Other people have.)
It’s waiting to see, that laugh. You know it so well.
> “Your left side’s too long!” => The child looks down. Looks left. Goes red. Starts again on the knot. Beside you something squeaks: “By two fingers,” says Koume. “How do they ALWAYS do that?” -> hill ; bond:@koume+5 ; keep:corrected
> Move the pickle barrel six feet further. => Genba’s grandson does the pickles now. He doesn’t ask. He takes the other handle. “To the left a bit,” he says. “It’s in the family notes.” -> hill ; keep:barrel ; happy+3
# hill
Afterwards you both sit on the wall, watching the children argue over whose turn it is. There are seven sheets by now.
[sold:Over the hall on the hill, one of the thirty is circling. Then a second. They’re practising in formation. The children don’t look up any more when they pass. That’s what bothers you.|tricked:Nobody’s ever got one of the thirty to go straight. They keep chickens in the hall.|The sky over {V} is empty and enormous.]
“I’ve built something,” says Koume. “In the shed. I’ve done the sums eleven times.” She doesn’t look at you. “It could go over the sea. It’s only that you’d have to not come back for quite a while.”
She’s grey at the temples from the sawdust, or it isn’t sawdust.
> “For how many?” => “That’s the thing,” she says. -> shed
# shed
It’s hanging from the beams on four ropes, breathing a little in the draught. There isn’t one letter on it. Low down, next to the lever, she’s burnt a very small radish into the wood.
There are two seats.
“Or one,” says Koume quickly. “It’d go further with one. I only put two because. It was on the drawing.”
> “Two. It was always two.” => She nods about nine times. -> sky
> “You go. You’ve earned it. I’ll hold the rope.” => “I’m scared of heights,” says Koume. “I know,” you say. She looks at the machine like a person looks at a door. -> rope
> “Let’s not. Let’s teach them instead.” Nod at the yard. => Koume listens to the shrieking out there. She puts her hand on the radish. “It’s the best thing I’ve ever made,” she says. “And you want to take it to bits, for seven children.” She’s already got the pliers. -> ground
>?sold| “First we get those thirty out of the sky.” => “I’ve been waiting,” says Koume, “for you to say that for years.” From behind the workbench she pulls a crowbar. It’s been oiled. -> army
# sky
You don’t announce it. So of course everybody’s there.
Somebody hits the big drum. It still has the patch. And {V} sings, the whole square, all the verses, the bad ones as well.
Three steps. Four. Koume’s got her eyes shut. “Tell me when,” she says.
And then there’s nothing under you, and you say: “Now.” And she opens them.
> Look back once. => {V}, small enough to put in your pocket. You’re gone for a summer. You come back brown and thin with eleven new words and a goat, and nobody’s ever sung that song as a joke again. -> end ; end:sky ; happy+15 ; heal+20 ; rep+8 ; bond:@koume+20 ; item:A small wooden radish=Koume burnt it into the lever of the machine that went over the sea. ; log:You and Koume flew over the sea in a seat for two.
> Don’t look back. => Ahead there’s a line where the water turns into sky, and you’re going to find out about it. You’re gone for a summer. When you come home, Koume’s stopped holding on to ladders. -> end ; end:sky ; happy+15 ; heal+20 ; rep+8 ; bond:@koume+20 ; item:A small wooden radish=Koume burnt it into the lever of the machine that went over the sea. ; log:You and Koume flew over the sea in a seat for two.
# rope
She goes at first light, without a drum. Only you, and Genba’s grandson with a packed lunch.
“If I scream,” says Koume, “don’t pull.”
She does scream. You don’t pull. The rope runs through your hands. There are old scars there, it knows the way.
Then it’s all paid out. There’s only a knot left, and the weight of her, tugging, very far up.
> Undo the knot. => It weighs nothing. That’s the terrible thing about it. She gets smaller and smaller and she’s SINGING, and you stand there with your empty hands up in the air for a long time after you can’t see her any more. A letter comes in autumn. It says: “Forty DAYS. Did you count too?” -> end ; end:koume ; happy+8 ; heal+15 ; bond:@koume+25 ; item:The end of a rope=The other end flew over the sea. ; log:Koume flew over the sea alone. You untied the knot.
# ground
It takes a week. Out of the finest flying machine in the world you make nineteen kites, two gliders for beginners, and a very good chicken ladder.
On festival day the hill’s black with children. Every one of them has a sheet, and every one of them’s been told about the left side.
“Eleven hundred seconds,” says Koume in the evening. She’s added it all up. “If you count them together.”
> “How many were you hoping for?” => She watches the smallest one, who’s just come out of a haystack, spitting straw, roaring: “AGAIN!” “Forty-one,” says Koume. -> end ; end:ground ; happy+13 ; heal+20 ; rep+6 ; bond:@koume+15 ; item:A chicken ladder=It was nearly a flying machine. ; log:You and Koume took the machine apart and taught {V}’s children to fly.
# army
You know the hall. You built it. You also know where the lamp oil’s kept.
Only that there’s a guard now, and he’s young, and he recognises you. “You’re the one from the song,” he says. He sounds as if he’s going to be sick. “Please don’t make me.”
> Fight your way in. -> armywin / armylose ; fight:The guard at the hall
> “Two hundred tags. Have you ever thought about who’s underneath?” => He has. You can see that he has, every night. He puts his keys on the floor, turns round, and begins to whistle. The harvest tune. -> armywin ; stat:willpower+1
# armywin
Waxed cloth burns with a sound like applause. Thirty of them. You and Koume stand on the hill and watch all of it go up, higher than any of them ever flew.
“There’ll be trouble,” says Koume. [kage:“You’re the {kagename}. You’ll have to be very angry with yourself.”|She sounds quite cheerful.]
> “They laughed at us for the right reasons, back then.” => “It WAS funny,” Koume admits, at long last. “The radish.” You laugh till the guards come. The next morning, seven children are standing in front of the workshop with sheets. -> end ; end:fire ; happy+8 ; heal+15 ; rep-4 ; ryo-8000 ; bond:@koume+25 ; log:You burned the thirty machines you’d sold to the war office.
# armylose
You wake up in a cell with a view of the hall. It’s dark in there. Then there’s a small light in one of the windows, moving. It squeaks a bit as it walks.
Once. Twice. Left, right.
And then it isn’t a small light any more.
> Count the seconds. => You get to forty before the roof falls in. They let you out in the morning. “It can’t have been you,” says the captain, “you were in here.” Koume’s sitting on the bathhouse steps with black hands and a bag of dumplings. -> end ; end:fire ; happy+8 ; heal+12 ; rep-2 ; bond:@koume+25 ; log:Koume burned the thirty machines while you sat in a cell. You counted for her.
`}]);

/* ================= TELL HER ================= */
E.add('box',{kind:'arc',i:'📦',gap:3,lean:function(){return (S.stats.willpower||0)/3+(E.cands('parent').length?0:18);}},[
{t:'The man on the temple steps',a:[6,80],p:'The temple of {V}',d:'[late:A man gave you a box once. You were far too small to say yes.|There’s a man on the temple steps with a bandaged hand. He looks worse than yesterday.]',b:`
# start
?late| It begins with a lamp and a stolen blanket. You were small. He was the first person who ever asked you for something that mattered.
He’s still sitting there. Three days now. Today he’s leaning on the pillar, and he isn’t doing it to be comfortable.
“You again,” he says. [start.shared:“The one who shares.”|start.heavy:“The one who asks boxes how they are.”|“You’ve got sharp eyes for somebody that short.”]
His bandage has gone a bad colour. His teeth are chattering, and it’s warm.
> Get him a blanket. => You borrow it. Borrowing is when you’re going to say so later. -> shed ; keep:blanket
> Get a grown-up. => “No grown-ups,” he says, and for the first time he sounds like one himself. “They’ll ask for my name. You haven’t. That’s been lovely.” -> shed ; keep:adult
> Ask him his name. => He takes so long about it that you think he’s forgotten. “Jubei,” he says at last. “I haven’t said that out loud since spring. Sounds like somebody I used to know.” -> shed ; keep:name ; bond:@jubei+5
# shed
Behind the temple there’s a shed for the lanterns. You get him in there. It takes a long time. He’s very polite about it and says “sorry” to every step.
At night you climb out of the window with water and a rice ball. He’s hot like a stove. He’s got the box in his arms.
“There’s a town,” says Jubei. “Akane. A day’s walk, over the hill and always along the river. There’s a girl there. Fuyu. She’s about your size.”
“This is hers.”
> “Then why don’t YOU take it?” => He laughs, and it turns into coughing. “Good question,” he says. “That’s a very good question. I’ve been asking it for four years.” -> promise ; keep:asked
> “What’s in it?” => “Everything I’ve got to say,” says Jubei. “Don’t open it. If you open it you’ll have to carry it, too.” -> promise ; keep:curious
# promise
He puts it in your lap. It’s heavier than it looks. Around it goes a blue cord with a knot like a little fist.
“Tell her,” says Jubei. “Tell her I was coming home.”
His eyes are very bright. Outside it’s started raining again.
> “I promise.” => You say it the way you say things when you’re small, with your whole body. He shuts his eyes. “There,” he says. “Now it’s only a day’s walk.” -> gone ; keep:promised ; do:boxPromise
> “I’ll try.” => “No,” says Jubei. “No, that’s what I said.” He holds on to your sleeve until you say the other thing. So you say it. -> gone ; keep:tried ; do:boxPromise
> Swear on something. On the best thing you’ve got. => [PAR:You swear on {PAR}. It’s out before you can take it back, and you’re frightened all the way home.|You swear on your own two feet. You’ve got nothing else yet, and they’re good ones.] -> gone ; keep:promised swore ; stat:willpower+1 ; do:boxPromise
# gone
In the morning the shed’s empty. The blanket’s folded, corner on corner.
At noon two woodcutters come up from the river. They’ve found a coat on the bank, they say, and a bandage, and nothing else. The river’s high.
The grown-ups take off their hats. Nobody asks you anything. Why should they?
Under your bed there’s a box.
> Hide it well. => You’ll go when you’re big. When you can walk a whole day. You try it out that very evening. You get as far as the bridge. -> end ; trauma+5 ; item:Jubei’s box=For a girl called Fuyu, in the town of Akane. Don’t open it. ; log:A stranger gave you a box for his daughter. The river took him that same night.
>?PAR| Show {PAR}. => {^PAR} weighs it in {PAR.his} hands and doesn’t touch the knot. “That’s a big thing to give a small person,” says {PAR}, and sounds almost angry. Then: “When you’re ten. I’ll make you sandwiches.” -> end ; bond:PAR+5 ; keep:parknows ; item:Jubei’s box=For a girl called Fuyu, in the town of Akane. Don’t open it. ; log:A stranger gave you a box for his daughter. The river took him that same night.
`},
{t:'A day’s walk',a:[10,80],p:'The river road to Akane',d:'You’re finally big enough. One day over the hill, hand over the box, done.',b:`
# start
?miss1| There’s a box under your bed. A stranger with a fever pushed it into your arms, years ago, and by the next morning the river had taken him. “For Fuyu, in Akane. Tell her I was coming home.”
A day’s walk. Over the hill and always along the river.
[parknows&PAR:{^PAR} has made sandwiches. Far too many. {^PAR} stands at the gate and pretends to be looking at the weather.|You’ve got the box on your back, two rice balls, and a sentence. You practise the sentence: “He was coming home.”]
It’s a beautiful day. You feel about three metres tall.
> Say it out loud while you walk, so that it sounds right. => “He was COMING home.” “He WAS coming home.” By the second bridge it’s stopped meaning anything at all. -> town ; keep:practised
> Shake the box. Just once. => Something rattles, small and hard. Something rustles. And something heavy slides very slowly from one side to the other. -> town ; keep:shook
# town
Akane has a new wall and old burn marks. The gate’s huge. It’s much too big for such a small town.
You ask a woman at the well about Fuyu. She smiles. “Which Fuyu, sweetheart?”
“Jubei’s Fuyu.”
The bucket goes back down the well, all by itself, the whole way. She’s let go of the rope.
> “He gave me something for her.” => “Did he,” says the woman. She wipes her hands on her apron, as if the name had got on them. -> gate ; keep:said
> Say quickly that you never met him. => It doesn’t help. She’s looking at the blue cord. Everybody at the well is looking at the blue cord. -> gate ; keep:denied
# gate
“That one had the gate,” says an old man. “It was his watch. Raiders came down the river, and somebody opened up for them.”
“It didn’t break,” the woman says. “You understand? It was OPENED. From inside. With the key.”
“Thirty-one,” says the old man. He doesn’t say what of.
And then he spits. Not at you. At the box.
> “Maybe he didn’t do it.” => “He ran,” says the woman. “That’s an answer, too.” She isn’t being nasty. She’s only been tired for a very long time. -> aunt ; keep:defended ; bond:@jubei+3
> “And Fuyu? She was little. She didn’t open anything.” => It goes quiet. The old man looks at his shoes. “No,” he says. “That’s so. We could have thought of that a bit sooner.” -> aunt ; keep:forher ; bond:@fuyu+3
> Pick up the box and hold it tight. => It’s only been a day. When did it start being YOUR box? -> aunt ; stat:willpower+1 ; keep:held
# aunt
The house at the end of the lane is empty. There’s a swing in the yard with one rope.
“Gone,” says a boy on the fence. “With her aunt. Long ago. South, somewhere. They used to throw things.” He considers you. “I threw something once. It was a plum. It was quite soft.”
A day’s walk. That’s what the man said. He’d been carrying it for four years, and he KNEW.
> Take it home again. => The way back’s longer. That can’t be right, but it is. The sentence is still in your mouth, unused. -> end ; keep:tookhome ; stat:stamina+1 ; log:You walked to Akane with the box. The girl was gone, and nobody would say her father’s name.
> Write on the wall, small, where a child would write: SOMEBODY IS LOOKING FOR YOU. => You use a bit of burnt wood. There’s plenty of that here. You put {V} underneath, and your name. -> end ; keep:wrote ; bond:@fuyu+5 ; log:You walked to Akane with the box. The girl was gone. You left your name on her wall.
> “Tell me about the plum.” => The boy goes red. He tells you all of it. At the end he climbs down from the fence and mends the swing. He says he’s been meaning to. -> end ; keep:plum ; happy+3 ; log:You walked to Akane with the box. The girl was gone. A boy mended her swing.
`},
{t:'The blue knot',a:[14,80],p:'An inn on the south road',d:'Somebody’s offering a lot of money for a box with a blue cord. Your box.',b:`
# start
?wrote| Your name’s still on a wall in Akane, in burnt wood. Nobody’s ever written back.
?plum| A boy in Akane once told you about a plum. You’ve kept your eyes open for that boy in every town, too. He’d know what to ask.
You’ve asked in eleven towns. In the twelfth, somebody asks back.
“Blue cord?” says the man at your table. “Knot like a fist?” He’s got very clean fingers and rings on all of them. “I’d pay for that. Without looking inside. Shall we say five thousand?”
People who don’t want to look inside know what’s in there.
> “Who wants to know?” => “A friend of old Jubei’s,” he says. “A business friend. From the night with the gate.” He smiles as if it had been a good party. -> knot ; keep:askedring
> “Ten.” => “Ten,” he says at once. Much too fast. Oh. So that’s how it is. -> knot ; stat:intelligence+1 ; keep:haggled
> Get up and leave. => He puts one clean finger on your sleeve. “You’ve got till I’ve finished my tea,” he says, and pours himself some more. -> knot ; keep:left
# knot
Upstairs you put the box on the bed. You’ve had it for years. You know every scratch on it.
“Don’t open it. If you open it you’ll have to carry it, too.”
There are footsteps on the stairs. More than two feet’s worth. Whatever’s in there, in a minute it’ll belong to them.
> Open it. => The knot comes undone at once, as if it had only been waiting to be asked. -> open ; keep:opened
> Don’t open it. A promise is a promise. => You stuff it down your shirt. It’s ice cold against your ribs. The door flies open. -> fightw ; keep:sealed ; stat:willpower+1
# open
A child’s milk tooth. A big old iron key.
And a sheet of paper, in careful writing. Names. You count them. You know before you’ve finished how many there’ll be.
Thirty-one. Nine are crossed out. Next to each of the nine: “Roof mended.” “Dug the well.” “Listened.” “She threw me out. Went again.” “She threw me out. Went again. He let me chop the wood.”
He wasn’t hiding. He was going from door to door.
> Read the back too. => One line. “The man with the rings had her on his arm, with a knife, and she was laughing, she thought it was a game. I’d do it again. That is the worst of it.” -> fightw ; keep:back ; trauma+6
> Learn the twenty-two names that are left. => You’ve got a minute. It’s enough. You’ll never get rid of them again. -> fightw ; keep:names ; stat:intelligence+1
# fightw
The one with the rings is standing in the doorway with his tea in his hand. “Finished,” he says.
> Fight. -> after / robbed ; fight:The man with the rings
> Out of the window, over the roof, box and all. => There’s a stable underneath. There’s a mule in it. You and the mule reach an agreement very quickly. -> after ; stat:speed+1 ; keep:mule
# after
Two hours later you’re sitting in a ditch and your heart’s still going.
The box is here. You’re here.
[opened:So he opened the gate. And so he had a reason. And the thirty-one are just as dead. You try adding it up. It won’t come out.|Whatever’s in there, somebody was ready to kill for it with a cup of tea in his hand. And Jubei gave it to a child.]
An old woman with a handcart stops on the road. She’s staring at the cord.
“I know that knot,” she says. “He tied up my shutters with it, last spring.”
> “That can’t be. He’s dead. He’s been dead since I was little.” => “Then he’s very good with a hammer,” says the old woman, “for a dead man.” -> end ; keep:heardalive ; stat:perception+1 ; log:Somebody tried to take the box. And an old woman says the dead man mended her shutters last spring.
> Hold on to the edge of the ditch. => LAST spring. The rain keeps falling. The coat on the bank. The folded blanket, corner on corner. Somebody who’s drowning doesn’t fold a blanket. -> end ; keep:heardalive ; trauma+6 ; log:Somebody tried to take the box. And an old woman says the dead man mended her shutters last spring.
# robbed
They don’t get far with it. You lie in the yard spitting straw, and hear a crash, and swearing, and a mule.
The box is lying in the road. The mule’s standing on the man with the rings. It’s got an air of having waited a long time for this.
“That knot,” says the old woman the mule belongs to. She helps you up. “He tied up my shutters with it. Last spring.”
> “Last SPRING?” => “Lovely work,” she says. “Didn’t want any money. Cried a bit. Went on again.” The rain, the coat on the bank, the folded blanket. You sit down in the road. -> end ; keep:heardalive ; hp-5 ; log:You were beaten and robbed and saved by a mule. And the dead man mended shutters last spring.
`},
{t:'Good work with a hammer',a:[18,80],p:'A farm at the end of a valley',d:'You’ve found the man you’ve been mourning since you were small. He’s on a roof.',b:`
# start
?miss3| It took you years to hear it, and then you heard it from three people in one week: a man with a blue cord, very polite, mends things, cries a bit. He should have been dead since you were small.
You hear him before you see him. Tock, tock, tock. Then a pause, as if he were apologising to the nail.
He’s gone grey. He’s got the same hand, the bad one, wrapped in a clean cloth.
You’re standing in the farmyard with his box on your back. You’ve had it on your back longer than you haven’t.
> “JUBEI!” => The hammer comes down off the roof. Then a man does, much more slowly. -> yard ; keep:shouted
> Climb up the ladder and sit down beside him. => He moves over to make room without looking. “Watch the third row,” he says, “it’s rotten.” Then he sees the cord. He holds on to the ridge with both hands. -> yard ; keep:satdown
# yard
“You were so SMALL,” says Jubei. That’s all he can think of.
“You were dead.”
“Yes,” he says. “I’m sorry about that. It was the only thing I could think of that wouldn’t need explaining.”
> “I was a child! Why did you give it to a CHILD?” => He looks at you, and he doesn’t duck. “Because a child would lose it,” says Jubei. “In a week. Under a bed. And then I’d have sent it, and it would have got lost, and it’d be nobody’s fault. That was the idea.” It’s so quiet that you can hear the hens. “I never thought you’d be the kind that WALKS.” -> hit ; keep:askedwhy
> Hold out the box. “A day’s walk, you said.” => He doesn’t take it. He puts his hands behind his back like a boy. “I got as far as the bridge,” says Jubei. “Every year. You can see the swing from there.” -> hit ; keep:heldout
# hit
There it is, then. All those years, the eleven towns, the ditch, the sentence. You were supposed to lose it.
[opened:You think of the list. “She threw me out. Went again.” Thirty-one doors he could knock on. Just not the thirty-second.|“What’s it to you, anyway?” you say. “All these years you’ve been running.” “I haven’t been running,” says Jubei. “I’ve been going from door to door. There were thirty-one. I’ve been to twenty-six. It’s only hers I can’t...”]
He waits. He’d let you hit him. He’d say sorry to your fist.
> Hit him. => He falls over a hen. He stays sitting there with a split lip and nods. “Thank you,” he says. It’s so unbearable that you nearly do it again. -> deal ; keep:hit
> “You’re a coward.” => “Yes,” says Jubei. “I’m very reliable at it.” -> deal ; keep:coward
> Pick up the hammer. Hand it to him. “The third row’s rotten.” => You mend the roof together. It takes till evening. Neither of you says one word. By the last nail you’re less angry, which is annoying. -> deal ; keep:roof ; bond:@jubei+12 ; heal+5
# deal
“Is she well?” he asks at supper. He asks it of his soup. “Fuyu. Do you know?”
You know something. You heard it on the way. There’s a new captain of the watch in Akane, the youngest ever. She’s got her own way of doing the gate: nobody holds the key alone.
“They let her come back?” says Jubei.
“They ASKED her.”
He puts down his spoon, very carefully, and then his whole face comes apart.
> “You’re coming with me. Now. Tomorrow.” => “Yes,” he says. In the morning the bed’s empty, and the blanket’s folded, corner on corner. But the hammer’s gone from its nail, and the footprints go down the valley, not up. That’s something. That’s half a step. -> end ; keep:dragged ; bond:@jubei+4 ; log:Jubei is alive. He gave the box to a child so that it would get lost.
> “I’ll take her the box. After that it’s up to you.” => He ties the knot again. His fingers know it by heart. “Tell her,” he begins. “No,” you say. “That bit you can say yourself.” -> end ; keep:yourself ; bond:@jubei+8 ; log:Jubei is alive. You’ll deliver the box, but not the sentence.
> “Do the last five doors. Then I’ll come and fetch you.” => He looks at you as if you’d given him a map. “Five,” he says. “Five I can do.” He shakes your hand with the bad one. -> end ; keep:five ; bond:@jubei+12 ; log:Jubei is alive. There are five doors left on his list, and he’s promised to do them.
`},
{t:'The captain of the gate',a:[23,80],p:'Akane',d:'Fuyu is making a speech today. It’s about her father. She thinks he was a hero.',b:`
# start
Flags on the wall. The whole of Akane’s in the square. Today’s the day it burned.
She’s standing on the steps by the gate. She’s your age, short hair, three keys on her belt. She’s got his chin.
?miss4| (You know he’s alive. You found him on a roof, some winters ago, by the sound of the hammer. You turned round at the farm gate. You’ve never known why.)
“They’ve told you all sorts of things,” says Captain Fuyu, with her loud, clear voice. “My aunt told me the truth on her deathbed. My father didn’t open the gate. He held it. Alone, until they cut him down. That’s why I do this.”
Behind you, an old man looks at his shoes. A woman looks into a well.
They know. They all know. Nobody’s ever told her.
> Clap with the others. => It’s the loudest silence you’ve ever clapped in. -> meet ; keep:clapped
> Go up to the front, so that she sees the box. => She sees the cord. She goes on speaking to the end, not one word wobbles. But afterwards she comes straight through the crowd to you. -> meet ; keep:front ; stat:willpower+1
# meet
You’re sitting in the guardroom. She’s made tea. She’s bad at it.
[wrote:“SOMEBODY IS LOOKING FOR YOU,” says Fuyu. “I found that on our wall when I was fourteen. I’ve kept the plaster. I never dared to write back.”|“There’s a child with a box, they said. Every few years,” says Fuyu. “I thought it was a story. Like the river spirit.”]
[plum:There’s a new swing in the yard. “My husband,” she says, going a bit pink. “He’s got a thing about swings. And about plums.”|She turns her cup round and round. Three keys clink.]
“So,” says the captain of the watch. “What did he say? At the end?”
You’ve been carrying the sentence for so long that it’s gone quite smooth.
> “He said: tell her I was coming home.” => She puts her hand over her eyes. Her shoulders shake. It’s true. Every word of it’s true. It’s just not all of it, and now you’re the one who knows that. -> truth ; keep:saidit
> “Open it first.” => She doesn’t need a knife. She pulls on the one right end. “He taught me that,” she says. “When I was three. It’s the only thing I’ve still got of him.” -> truth ; keep:openfirst
# truth
Tooth. Key. Paper.
She holds the tooth for a long time. She looks at the key for even longer. It’s got a number stamped on it. She’s got the lock for it, out there, in a glass case.
“If he held the gate,” says Fuyu slowly, “why has he got the key?”
She reads the list. She’s good at her job. You can see her getting there, step by step, as if she were climbing down into a cellar.
> “They had you, Fuyu. With a knife. You thought it was a game.” => She’s quite still. “I remember that,” she says. “A man with rings. He smelled of tea. I thought: what a nice man.” -> alive ; keep:toldwhy
> Let her get there by herself. Stay sitting there. => It gets dark. Nobody lights the lamp. “Oh,” says Fuyu at some point. Only that. You’ve never heard anything so big in so small a word. -> alive ; keep:stayed ; bond:@fuyu+8
> “It’s only a key. Keep the speech.” => She looks at you. She’d like to. You can see how very much she’d like to. “You’re a kind person,” says the captain of the gate, “and a terrible liar.” -> alive ; keep:lied
# alive
“Thirty-one,” she says. “And I’ve been standing on those steps.”
Outside they’re singing. She’s got to go back out in a minute. They’ll want her to light the lantern.
There’s one more thing. It’s on the tip of your tongue. He’s got grey hair and he’s good with a hammer.
> “He’s alive.” => She’s on her feet so fast that the tea goes over. Her hand’s on her sword. Then she notices, and takes it off again, and doesn’t know where to put it. “If he comes through my gate,” says Fuyu, “I’ll have to arrest him. Tell him that.” And at the door: “Tell him the gate’s open till ten.” -> end ; keep:toldalive ; bond:@fuyu+6 ; log:You gave Fuyu the box and all of the truth. The gate is open till ten.
> Keep that to yourself. It isn’t yours to say. => You drink the cold tea. She lights the lantern. She doesn’t make the speech again, not that year or any other. She just reads out thirty-one names. At one of them she looks at you: there’s a thirty-second on her sheet, and she doesn’t know where to put it. -> end ; keep:hidalive ; stat:willpower+1 ; trauma+6 ; log:You gave Fuyu the box. You didn’t tell her that he’s alive.
`},
{t:'Open till ten',a:[28,80],p:'The gate of Akane, at night',d:'An old man is standing on the bridge. You can see the swing from there.',b:`
# start
You know the way by heart. Over the hill, and always along the river. A day’s walk.
He’s standing on the bridge. He’s got a hammer in his belt and his good jacket on, buttoned up wrong.
“That’s as far as I ever get,” says Jubei. [five:“I did the five. The last one gave me a pear.” He’s still got it with him. He hasn’t dared to eat it.|hit:“You could hit me again. That was quite helpful.”|“There’s the swing. Somebody’s mended it.”]
The gate’s two hundred steps away. There’s a light on in the guardroom. The bell strikes nine.
?miss5| (You never took her the box. You told yourself there’d be time. It’s on your back.)
> “Two hundred steps. I’ll count.” => You count out loud. At sixty he stops. At sixty-one he goes on. “You’re worse than my conscience,” says Jubei. “You’ve got shoes on.” -> smell ; keep:counted
> Stand next to him and say nothing. => The river goes by. After a while he does up the top button. Then he takes the first step, as if there might not be anything there. -> smell ; bond:@jubei+8
# smell
Halfway there, he stops. Not because of the gate.
“Tea,” says Jubei. He’s gone white.
Now you can smell it as well. In the reeds below the wall there are boats. Dark ones. Eight, ten. And men, sitting quite still, with their paddles across their knees. In front, somebody’s got rings on.
They’re waiting for something. They’re waiting for ten.
“Nobody’s got the key alone,” whispers Jubei. “She thought of that. But the bar. The bar’s only wood.”
> “You go up and warn them. I’ll take the boats.” => “No,” says Jubei. “I’ve run past this gate once.” He’s already got the hammer in his hand. “YOU go up. You she’ll believe.” -> gate ; keep:sent
> “Together. You left, I’ll go right.” => “I’m not a fighter,” says Jubei. “I’m a carpenter who had a bad night.” But he goes left. -> gate ; keep:together ; bond:@jubei+8
# gate
And then everything happens at once. Shouts. Torches. The bell. The big gate, half open, much too heavy, and eight men with their shoulders against it.
And in the gap stands an old man with his arms spread out and his back against the wood, and he’s pushing.
“NOT THIS TIME!” bellows Jubei. You’ve never heard him be loud. “NOT! THIS! TIME!”
The man with the rings laughs and lifts a knife.
> Get in between. -> held / fell ; fight:The man with the rings
> Throw yourself at the gate, next to Jubei. Push. => Your shoulder beside his. Something cracks, in you or in the wood. Above you on the wall somebody’s roaring orders in a loud, clear voice, and then there are twenty shoulders. The gate shuts. It sounds like the end of a very long sentence. -> held ; stat:strength+1 ; hp-6
> “FUYU! It’s your FATHER!” => She looks down from the wall. One second. Then she jumps. It’s four metres. She lands in front of the old man with her sword out, facing the river. -> held ; keep:called ; bond:@fuyu+8
# fell
You go down. You see it from below: the knife, and the old man, who’s stopped pushing. He’s standing in front of it instead. In front of YOU.
Then the gate slams shut behind you both, and Fuyu’s watch comes over the wall like a flood.
“Well now,” says Jubei, quite astonished, and sits down.
> Hold him. -> hero
# held
Quiet. The boats are drifting off downstream, empty. The man with the rings is sitting tied to a post, asking for tea. He isn’t getting any.
The captain of the watch walks up to the old man. Three keys on her belt. The same chin twice.
He’s got splinters in both hands. He opens his mouth. He’s been carrying it for so long. You’ve been carrying it for so long. And he looks at YOU, in terror. He’s forgotten it.
> Help him. Move your lips: “I was...” => “I was,” says Jubei. “I was coming.” And then he can’t get any further, because she’s standing there, and she’s grown up, and it was only ever a day’s walk. -> judge ; keep:helped
> Leave him alone with it. This one’s his. => It takes for ever. A frog gives up. “I was coming home,” says the old man, hoarsely. “I was just very slow.” -> judge ; keep:alone6
# judge
Fuyu doesn’t cry. She takes a deep breath, the way she does before a speech.
“It’s ten past ten,” she says. “The gate’s shut. You’ll have to be arrested.”
Then she stands there with the rope in her hand and doesn’t move.
She looks at you. It’s odd. She’s the captain. But you’re the one who’s walked the whole way.
> “He held it tonight.” => “Tonight,” says Fuyu. “Yes.” She thinks of thirty-one names. He’s thinking of them too, you can see his lips. -> homeend
> “It’s not for me to say. Ask the ones on the list.” => So they’re asked. All of them, the very same night, in slippers and coats, thirty-one doors. It takes until the sun comes up. -> doors
> “Let him go. He’s good at that.” => It’s harder than you meant it. Jubei nods. He even smiles a bit. “That’s so,” he says. -> roadend
# hero
“Is it shut?” asks Jubei.
“It’s shut,” you say.
“Good. Listen, tell her.” He’s got hold of your sleeve, the way he did in the shed. “Tell her...”
“I’m here,” says Fuyu. She’s kneeling in the mud with three keys and no helmet. “Tell me yourself.”
And he does. It’s four words long. He’s been practising. He gets every single one of them right.
> Fold his blanket. Corner on corner. => On the anniversary the captain makes a speech again. It’s much shorter. “My father opened this gate once,” says Fuyu, “and once he shut it.” There’s a new pear tree by the bridge. It’s just two hundred steps away. -> end ; end:hero ; trauma+18 ; rep+5 ; bond:@fuyu+20 ; do:boxKept ; drop:Jubei’s box ; item:A big iron key=It opened the gate of Akane once. It never will again. ; log:Jubei died in front of the gate he had once opened. He said his sentence himself.
# homeend
“Six in the morning,” says Fuyu. “Every day. Somebody has to open the gate. It’s heavy, it sticks, and nobody wants to do it.” Her voice gives a little jump. “You know how.”
“I can’t forgive you,” she says. “I don’t know how that’s done.”
“No,” says Jubei. “I wouldn’t know either.”
“But you’re to be there at six.”
> Come back in a year and look. => He’s there at six. He’s been there at six every day. People don’t greet him. Then a few do. Then somebody grumbles that it’s sticking again, Jubei, and he fetches the hammer, and he’s so happy that he drops it. On the bench sits the captain with two cups of dreadful tea. -> end ; end:home ; happy+13 ; heal+15 ; bond:@fuyu+15 ; bond:@jubei+15 ; do:boxKept ; drop:Jubei’s box ; item:A blue cord=The knot only opens if you pull the one right end. Fuyu showed you. ; log:You brought Jubei home. He opens the gate of Akane every morning at six.
# doors
Some shut the door. One spits. Two don’t live any more.
But the old woman says: “He mended my roof.” And one says: “He listened. He was the only one who ever asked what my boy’s name was.” And a man with one arm says: “I’d have opened it. I’d have opened it for mine. I’ve known that for [a30:twenty years|years] and I’ve hated him for it.”
At sunrise it’s sixteen to thirteen.
> “For what?” => “We didn’t decide for what,” says the old man from the well. “Only sixteen to thirteen. He can sit on the bench.” So he sits on the bench. Fuyu sits down at the other end of it. Between them there’s room for about one box. Every week it’s a little bit less. -> end ; end:doors ; happy+11 ; heal+15 ; rep+4 ; bond:@fuyu+15 ; bond:@jubei+10 ; do:boxKept ; drop:Jubei’s box ; item:Thirty-one names=In Jubei’s careful writing. All of them have a line beside them now. ; log:You asked all thirty-one doors about Jubei. Sixteen to thirteen: he may sit on the bench.
# roadend
She lets the rope sink. He goes over the bridge, in the wrong direction, with his good jacket buttoned up crooked.
In the middle he stops. You think: now. Turn round.
He looks at the swing. And he goes on.
“He was coming home,” says Fuyu after a while. “That’s what he told you to say.”
> “He was.” => “Yes,” she says. “He just never came.” She takes the key, walks out to the middle of the bridge, and throws it so far that you don’t hear the splash. From then on she reads out thirty-two names. -> end ; end:road ; happy-4 ; heal+5 ; bond:@fuyu+12 ; bond:@jubei-10 ; do:boxKept ; drop:Jubei’s box ; item:A blue cord=It was tied round a box for most of your life. ; log:You brought Jubei to the gate, and he walked on.
> Run after him. => You catch him at the second bend. “TWO HUNDRED STEPS!” you yell, and you’re crying with rage, you haven’t cried like that since you were small. He looks at you. He’s never seen what it cost you. He turns round. It’s Fuyu who opens the gate. It sticks. -> end ; end:home ; happy+9 ; heal+15 ; bond:@fuyu+12 ; bond:@jubei+18 ; do:boxKept ; drop:Jubei’s box ; item:A blue cord=The knot only opens if you pull the one right end. Fuyu showed you. ; log:Jubei ran one last time, and you ran faster. Fuyu opened the gate for him.
`}]);
E.hook('boxPromise',function(){WLEDGER.promise('ep.box','ep:jubei','to tell Fuyu that her father was coming home');return '🤙 You gave your word';});
E.hook('boxKept',function(){WLEDGER.settlePromise('ep.box',true);return '🤙 You kept your word';});

/* ================= ONE POINT SHORT ================= */
E.add('point',{kind:'arc',i:'☂️',gap:3,fit:function(){return S.village!=='village_none';},lean:function(){return ((S.stats.speed||0)+(S.stats.taijutsu||0))/6+(CLAN[S.clan]&&CLAN[S.clan].rival?8:0);}},[
{t:'Forty-nine out of fifty',a:[6,80],p:'The Academy of {V}',d:'[late:At the Academy you came first in everything, by one point. It was years before you knew what that meant.|You came first again. By one point again. Ritsu came second again.]',b:`
# start
?late| It hangs in an old drawer somewhere, the class list. Your name at the top. And under it, always the same one.
The results are up on the classroom door. You push your way to the front.
{S}: fifty out of fifty. First!
Ritsu: forty-nine.
Last week you had thirty-one. Ritsu had thirty. The week before, you were ill and wrote eleven. Ritsu had ten.
“Well done,” says Ritsu politely. She’s got an umbrella with her. It isn’t raining.
> “You too! That was close!” => “Yes,” says Ritsu. “It’s always very close.” There isn’t anything at all in her face. It’s like a very clean window. -> watch ; keep:nice
> “One point. AGAIN?” => For the length of a blink she looks delighted, as if you’d found a present she’d hidden. Then it’s gone. -> watch ; stat:perception+1 ; keep:noticed
# watch
At the next test you don’t look at your own paper. You look at hers.
She writes quickly. She’s finished before anybody else. All of it’s right, even the question the teacher got wrong himself.
Then she looks up. She counts something, with her eyes, in your direction. And she takes the rubber and rubs out number seven.
> Rub out one of yours. => She sees it. Her eyes narrow. She rubs out another. So do you. By the time the bell goes you’ve both got nearly nothing left on your papers, and you’re having the time of your life. -> race ; keep:rubbed ; happy+3
> Pull her out into the yard at break. “You do that ON PURPOSE.” => “Not so loud,” says Ritsu. Not angry. Frightened. She looks over at the fence, where the man who sells umbrellas is standing. -> race ; keep:caughther
> Write on a scrap of paper: WHY? Push it over. => It comes back. Under your word there’s a tiny drawing: a nail sticking out of a board, and a hammer. -> race ; keep:note
# race
Then there’s sports day. Once round the lake. Everybody runs.
You and Ritsu run side by side. You slow down. So does she. You walk. She walks.
“Go on, then,” says Ritsu.
“You go on.”
All the others have been back for ages. The teacher’s calling something. You’re both standing one step in front of the line, with your arms folded.
> Push her over it. => She trips, she’s over, she’s WON, and she looks at the line behind her as if it were a cliff. Then she starts to laugh. It sounds rusty. It’s the first real sound you’ve ever heard her make. -> umbrella ; keep:pushed ; bond:@ritsu+10
> “Together. On three.” => One, two, three. You both cheat. You both hop on the spot and stay behind the line. The teacher sends you both home. -> umbrella ; keep:hopped ; bond:@ritsu+9 ; happy+3
> Sit down. => She sits down too. You share your apple. She takes the smaller half, of course. You swap them back. -> umbrella ; keep:sat ; bond:@ritsu+9
# umbrella
The man with the umbrellas is waiting at the gate. He’s got a friendly face. It’s the same friendly face as yesterday.
“My uncle,” says Ritsu, and the window’s back, clean and empty. “We’ve got to go home now.”
“Ritsu tells me you’re the best in the class,” says Uncle Dosan to you. “How splendid. And what do your parents do?”
> Tell him. => You tell him all sorts of things. He’s a very good listener. Only later, in bed, do you notice that Ritsu was standing on your foot the whole time. -> end ; keep:talked ; log:A girl called Ritsu always comes second behind you, by one point, on purpose.
> “They sell hammers.” => Ritsu drops her umbrella. When she picks it up again her ears are red, and she’s biting the inside of her cheek so hard that she’s got a dimple. -> end ; keep:hammers ; bond:@ritsu+6 ; stat:intelligence+1 ; log:A girl called Ritsu always comes second behind you, by one point, on purpose. She can laugh, too.
`},
{t:'Supper at the umbrella shop',a:[10,80],p:'Dosan’s shop, {V}',d:'Ritsu has invited you to supper. She doesn’t look as though it was her idea.',b:`
# start
?miss1| At the Academy, Ritsu’s always been second behind you, by exactly one point. For years. You noticed that quite late.
“My uncle says you’re to come to supper,” says Ritsu. “My uncle says it would be NICE.”
She says it the way you’d read out a sign.
?pushed/hopped/sat| You’ve been friends since that sports day, more or less, when [pushed:you shoved her over the finishing line|hopped:neither of you would cross the line|sat:you both sat down in front of the line and shared an apple]. At school you both pretend you aren’t. That was her idea.
?hammers| “Ah,” says Uncle Dosan at the door, with his friendly face. “The hammer family.” He’s checked. You can see that he’s checked.
The shop’s full of umbrellas, hanging from the ceiling with their points down. You have to duck. Not one has got a price on it.
> Bring a present. Pickled plums. => “How thoughtful,” says Uncle Dosan. Ritsu looks at the jar as if nobody had ever brought anything into this house before. -> table ; keep:plums ; bond:@ritsu+4
> Look round properly. => No toys. No pictures. By the door, three pairs of shoes and three bags, packed. There’s dust on nothing. -> table ; stat:perception+1 ; keep:bags
# table
“Eat, eat,” says Uncle Dosan. “So. Who’s got the watch at the east gate these days? One worries, as a father.”
“I thought you were her uncle,” you say.
The chopsticks stop for a moment. “As an uncle,” says Dosan.
Something kicks you in the shin, hard. Ritsu’s looking into her bowl. She’s eating at your speed. When you take a bite, she takes one.
> “East gate? No idea. They change every day.” => They don’t. The kick doesn’t come this time. Instead, under the table, a foot is put very lightly on top of yours. Well done. -> roof ; keep:covered ; bond:@ritsu+6 ; stat:intelligence+1
> “Old Hatta. He always falls asleep at two.” => It’s funny, and it’s true. Dosan laughs. Ritsu doesn’t. A week later somebody gets in through the east gate at two and steals the plans for the waterworks, and old Hatta sells chestnuts now. -> roof ; keep:hatta ; trauma+6
> Eat VERY fast. => She’s got to keep up. She’s got a dumpling in each cheek and her eyes are watering. She’s going to murder you. She’s happy. -> roof ; keep:faster ; happy+3 ; bond:@ritsu+7
# roof
Afterwards she shows you the roof. You sit there between the chimneys.
“Race you to the water tower,” you say. “And don’t you dare.”
“Dare what?”
“You KNOW what.”
She looks over at the shop window. It’s dark. She takes off her shoes and puts them down next to each other, very neatly.
> Run. => You run as you’ve never run before. It doesn’t matter. She goes past you as if you’d been painted there. She takes the gap at the tannery, the big one, without slowing down. By the time you get to the tower she’s been sitting up there a while. She isn’t even out of breath. -> tower ; stat:speed+1
# tower
“So that’s what it looks like,” you pant. “First.”
Ritsu looks out over {V}. All the lights. “It’s windy,” she says, puzzled. “Nobody told me it’s windy.”
Then: “You mustn’t tell anybody. Please. Not anybody. If they look at me I have to go away again. We always have to go away again.”
> “I won’t tell.” => She holds out her little finger. She’s read about that somewhere, she explains. She isn’t sure if it works. -> end ; keep:sworn ; bond:@ritsu+12 ; q:tower=I won’t tell ; log:You saw Ritsu run for real, once, at night. You swore to keep quiet about it.
> “Who’s ‘they’?” => It’s a long time before she answers. “I sell umbrellas,” says Ritsu. She’s quoting. “I’m quite good at school. I like dumplings.” She counts on her fingers. “That’s all I’ve got. Would you like to know anything else about me?” You’d like to know everything else. -> end ; keep:asked2 ; bond:@ritsu+10 ; q:tower=Who are they? ; log:You saw Ritsu run for real, once, at night. She’s afraid of somebody.
> “Then next time I’ll be the one behind YOU.” => “By one?” says Ritsu. “By a hundred. You saw.” She laughs out loud, up there, in the wind, where nobody can hear it. -> end ; keep:behind ; bond:@ritsu+14 ; happy+4 ; q:tower=Then I’ll be the one behind you ; log:You saw Ritsu run for real, once, at night. It was glorious.
`},
{t:'For real',a:[14,80],p:'The old practice ground, in the rain',d:'A note under your door: “Tonight. No points. R.”',b:`
# start
It’s pouring. She’s standing in the middle of the practice ground with no umbrella. You’ve never seen her without one.
[ninja:You’ve been on the same missions for years. She’s always hit the target just after you did.|You’ve been in the same class for years. She’s always hit the target just after you did.]
?behind| “You said you’d be the one behind me,” says Ritsu. “I’ve been thinking about that. For ages. I’d like to see it.”
?sworn| You’ve never told a soul about the water tower. She knows. She looked at your little finger first, just now, as if it might have worn out.
“We’re leaving,” says Ritsu. “Maybe. He’s got the bags by the door again. I wanted, before that. Once.”
She doesn’t finish the sentence. She takes off her shoes and puts them next to each other.
> “No points?” => “No points,” says Ritsu. She’s shaking. It’s not the cold. -> fight0 ; keep:nopoints
> “You could just say you’re going to miss me.” => “I don’t know how that’s done,” says Ritsu seriously. “This I can do.” -> fight0 ; bond:@ritsu+5
# fight0
You’ve thought for years about what’s behind the window. Now it opens.
> Fight as you’ve never fought. -> won / lost ; fight:Ritsu|spar
> Put down your weapons. “Teach me instead.” => She stares. Nobody’s ever asked her that. She steps behind you and moves your elbow by one finger’s width, and all at once your whole arm makes sense. You practise until it gets light. -> dawn ; keep:taught ; stat:taijutsu+2 ; bond:@ritsu+10
# won
You’re kneeling on her shoulders with your fist in the air, and you’re both gasping, and you look at her face.
There’s nothing there. No wince. She didn’t miss on purpose. You really...
“You really won,” says Ritsu from down in the mud. She sounds as if somebody had given her a kitten. “That was REAL. Do it again!”
> Help her up. -> dawn ; keep:beat ; stat:taijutsu+1 ; happy+4 ; bond:@ritsu+10
# lost
You’re lying in a puddle. You didn’t even see it coming. Two fingers are resting on your throat, quite lightly.
Then she sees what her hand’s doing there. She pulls it back as if it had burned her.
“That’s the wrong one,” Ritsu whispers. “I’m sorry. That’s the one I’m not allowed to know in front of people.”
> “That was AMAZING.” -> dawn ; keep:beaten ; bond:@ritsu+12
> “Who taught you that one?” => She looks at the two fingers. “Somebody who sells umbrellas,” she says. -> dawn ; keep:beaten suspects ; stat:perception+1
# dawn
Grey light. You’re sitting under the eaves with your backs against each other, because then you’ve each got one dry side.
“When I was four,” says Ritsu, “somebody asked me what my name was, and I got it wrong. So we practised.”
“What was the wrong one?”
She breathes in. You can feel it, in your own back. She doesn’t say it. She shakes her head, and her wet hair hits you in the ear.
> “Then don’t. I like Ritsu.” => “Yes,” she says. “I like her too. I’ve tried to do her properly.” When you look round, she’s fallen asleep. In the morning the bags are gone from the door. Unpacked. She doesn’t know why. You don’t ask. -> end ; keep:likes ; bond:@ritsu+12 ; log:You and Ritsu fought once without counting points.
> “When you want to tell me, I’m here.” => “How long?” asks Ritsu. As if it were a real question, with a number. “Always,” you say. She’s quiet for a while. “That’s longer than any of our houses,” says Ritsu. -> end ; keep:always ; bond:@ritsu+14 ; log:You and Ritsu fought once without counting points. You promised her “always”.
`},
{t:'Subject likes dumplings',a:[18,80],p:'Your room, long after midnight',d:'Somebody’s been writing letters about you. For years. Tonight you get to read them.',b:`
# start
You wake up because it’s raining on you. Your window’s open.
On the sill sits Ritsu, quite still, with a knife in one hand and a bundle of letters in the other.
“I’m supposed to use one of these,” she says. “I thought I’d show you both.”
?miss3| (You know what she can do. You saw her run once, over the roofs. You never talked about it again.)
> “Come in. You’re getting wet.” => She climbs down off the sill. She takes off her shoes, even now. Next to each other. -> letters ; keep:calm ; bond:@ritsu+6
> Reach under your pillow. => “I know,” says Ritsu. “It’s been in the drawer since Tuesday. I moved it.” She sounds dreadfully tired. “I know everything in here. That’s the point.” -> letters ; keep:wary
# letters
You light the lamp. The letters are copies, in tiny writing. The oldest was written by a child.
“SUBJECT IS FIRST IN CLASS BUT ONLY BY LUCK. SUBJECT LIKES DUMPLINGS.”
“Subject has no special gifts. Subject snores.”
“Subject knows nothing about the gates. Subject was kind to a goat.”
Year after year. Every page a lie. [covered/hammers:You remember the kick under the table.|You remember every single thing you were proud of. She’s got it all down as nothing.] Somebody wanted to know if you were worth the trouble, and for years a girl’s been writing: no, no, no, no.
> “I don’t SNORE.” => It’s out before you’ve thought. Ritsu makes that rusty sound, and then she’s got both hands in front of her face and it isn’t laughing any more. -> order ; keep:snore ; bond:@ritsu+10
> “You came second, so nobody would look at you. And you made me first, so...” => “No,” says Ritsu. “Nobody was to look at me. That was the order. But YOU were so awfully good, and I was so frightened they’d notice. So I wrote.” -> order ; keep:understood ; stat:intelligence+1
# order
“Now there’s a new one,” says Ritsu. “They’ve worked it out. Nobody can be THAT ordinary for years and [kage:become {kagename}|jonin:make Jōnin|get this far].”
She holds it out to you. There’s only one line on it. She’s to bring your head, or the plans of the [kage:{kagename}’s office|village seals], by Sunday. Uncle Dosan isn’t her uncle. There’s a house, far away, with a lot of children in it who all got their names wrong at first.
“I’ve been trying for three days to miss,” says Ritsu. “I can’t find a way to do it by one point.”
> “Then we’ll give them something. By one point.” => You copy out plans all night. They’re magnificent. If you follow them exactly, you’ll come out in the Academy’s toilets. Ritsu draws in a door that doesn’t exist and giggles until four in the morning. -> dosan ; keep:faked ; bond:@ritsu+14 ; stat:intelligence+1
> “We’re going to the {kagename}. Now. Both of us.” => [kage:“You ARE the {kagename},” says Ritsu. “I know,” you say. “It’s going to be a difficult conversation. Sit down.” You write until morning, and at the bottom you put a seal.|She goes white. But she comes. She has to be asked four times what her name is. The fourth time she says: “Ritsu. I’d like it to be Ritsu.”] -> dosan ; keep:reported ; bond:@ritsu+6
> “Get out. Before I call somebody.” => She nods. She’s expected it all along, that’s the terrible thing. She leaves the knife there, and the letters, and the shoes. When it gets light they’re still standing under your window, next to each other. -> alone ; keep:threwout ; bond:@ritsu-8 ; trauma+12
# dosan
On Sunday the umbrella shop’s empty. The hooks are still swinging.
Only one umbrella’s left, a small red one, a child’s. There’s a note on it in Dosan’s friendly writing: “She was always one short. Ask yourself of what.”
Ritsu reads it. She opens the umbrella, indoors, which is bad luck, and holds it over the two of you.
> “Of a house without packed bags?” => “I’ve got a drawer now,” says Ritsu a few weeks later. She says it as if it were a palace. “I’ve put a sock in it.” -> end ; keep:stays ; bond:@ritsu+10 ; happy+4 ; item:A pile of letters=“Subject has no special gifts. Subject likes dumplings.” Ritsu wrote them to keep you safe. ; log:Ritsu was sent to spy on you. For years she wrote that you were nothing special, to keep you safe.
> “He’ll come back.” => “Yes,” says Ritsu. “I know how he walks.” She doesn’t shut her window at night any more. You start sleeping badly, both of you, and playing cards at three. She lets you win by one. You throw the cards at her. -> end ; keep:stays warned ; bond:@ritsu+10 ; stat:perception+1 ; item:A pile of letters=“Subject has no special gifts. Subject likes dumplings.” Ritsu wrote them to keep you safe. ; log:Ritsu was sent to spy on you. For years she wrote that you were nothing special, to keep you safe.
# alone
You read all of it, alone. It takes until noon.
The last letter hasn’t been sent. It’s not a lie, for once. “Subject said ‘always’,” it says. “I don’t know what to write about that.” [always:You remember. It was raining then as well.|You never said that. Did you? You must have. She’d have written it down exactly.]
> Take the shoes in, out of the rain. => They fit nobody you know. You put them by the door, next to each other. They stay there. -> end ; keep:shoes ; trauma+5 ; item:A pile of letters=“Subject has no special gifts. Subject likes dumplings.” Ritsu wrote them to keep you safe. ; log:Ritsu was sent to spy on you, and lied for you for years. You threw her out before you’d read it.
`},
{t:'The bridge at Hanase',a:[23,80],p:'A rope bridge in the fog',d:'They’ve found Ritsu. Everybody who can run is running. You’re the fastest, so you get there first.',b:`
# start
Somebody’s talked. By noon it’s hanging on every wall in {V}: a spy, in the heart of the village, for [a30:half a lifetime|years]. RITSU, it says. SELLS UMBRELLAS.
[reported:You reported it yourself, back then. There was a seal on it. “A misunderstanding,” somebody says and doesn’t look at you. “New people. Nobody read the old file.”|stays:She’s had a drawer here, with a sock in it. She helped at the Academy on Thursdays.|threwout:You haven’t seen her since that night. Her shoes are standing by your door.|You always knew there was something. You never asked.]
[kage:Your own people are waiting for the order. They look at you. All of them.|“You know how she thinks,” says the captain. “You go ahead.”]
You do know how she thinks. That’s why you’re running north, when everybody else runs south.
> Run. -> bridge ; stat:speed+1
# bridge
The bridge at Hanase. Fog above, fog below. In the middle, a small figure with an umbrella.
“You’re one minute early,” calls Ritsu. “I’d counted on two.”
Behind you there are dogs. Quite far off still.
On the other bank, somebody steps out of the trees, with a friendly face. The same friendly face as yesterday, as always. “Come along, child,” calls Dosan. “It’s over. You did it almost well.”
> “Who’s it going to be, Ritsu?” => She looks at the one bank and at the other. “I’ve never had to choose,” she says. “I’ve always looked how YOU’D do it, and then one less.” -> middle ; keep:asked5
> Step onto the bridge. It sways. => One step. One more. She doesn’t move back. “Don’t,” says Ritsu. “It’s only good for one and a half.” -> middle ; keep:stepped ; bond:@ritsu+6
# middle
The dogs are getting louder. Dosan’s got a knife on the rope. He’s smiling.
“If I go with him, I’m nobody again,” says Ritsu. “If I go with you, I’m a rope.” She’s got her head on one side, as if it were a sum. “It’s odd. I’ve been here longer than anywhere.”
> “Then stay. I’ll stand in front of you.” => “You’d do that,” she says. “You really would. You’d come second. For me.” And she shuts the umbrella. -> standend
> “Run. Now. I never saw you.” => For a moment she doesn’t understand. Then she does. It’s the first time that anybody’s let HER win. -> letgo
> “I’m sorry. I have to take you in.” => “I know,” says Ritsu. “I’d have thought less of you.” She puts down the umbrella and holds out her wrists. She’s shaking so hard that the whole bridge hums. -> arrest
> Go for Dosan. Over the bridge, past her. -> dosanwin / dosanlose ; fight:Dosan
# dosanwin
He fights like her. No, she fights like him, and you’ve been practising against that since you were small.
When it’s over he’s hanging by one hand from the bridge he was going to cut. “One short,” pants Dosan. “She was always.”
“Of what?” you say. It’s been bothering you for years.
He looks up at Ritsu. “Of being any good at it,” he says. He sounds almost proud. Then he lets go.
> Hold on to Ritsu. -> standend ; keep:dosandead ; trauma+8
# dosanlose
You don’t see the knife. You see the fog, from much too close. Then a hand’s got you by the collar.
“That’s mine,” says Ritsu to the man who taught her everything. She’s never said it about anything before. And she does the one with the two fingers.
It’s very quiet on the bridge after that. She’s looking at her hand.
> “It’s over. It’s over, Ritsu.” -> standend ; keep:dosandead ritsukilled ; trauma+10 ; bond:@ritsu+10
# standend
The dogs come. The men come. Thirty of them, with ropes and lanterns. You’re standing in the middle of a bridge that’s only good for one and a half, and you’ve got your arms spread out.
“Move,” says the captain.
[kage:“I’m the {kagename},” you say. “I don’t think I will.”|“No,” you say. It’s a short word. It’s holding quite a lot.]
> “She lied for years. For me. Read this!” => You’ve got the letters under your shirt. You read them out, in the fog, all of them. By “Subject was kind to a goat” one of the dog handlers is crying. By “Subject snores” somebody’s laughing. It takes an hour. Then the captain rolls up his rope. “Thursdays,” he grumbles. “My girl’s at that Academy on Thursdays.” -> end ; keep:pardoned ; rep-3 ; bond:@ritsu+20 ; happy+6 ; log:They hunted Ritsu as a spy. You stood on a rope bridge and read out her letters until they went home.
> Say nothing at all. Just stay there. => An hour. Two. It starts to rain. At some point an umbrella opens over your head from behind. At some point the first of them goes home. The case comes before the council, and it’s a hard winter. But she’s allowed to stay, on Thursdays and on all the other days. -> end ; keep:pardoned ; stat:willpower+2 ; rep-5 ; bond:@ritsu+22 ; log:They hunted Ritsu as a spy. You stood in front of her in the rain until they went home.
# letgo
She doesn’t run to Dosan. She doesn’t run to you. She climbs up on the rope, and looks down into the fog.
“It’s windy,” says Ritsu, and beams.
And jumps. There’s a river down there somewhere. It’s a long time before you hear anything. It’s only a small splash, quite a tidy one.
> “She got away. By one minute,” you tell the captain. => He looks at you. He looks at the umbrella in your hand. “One minute,” he says slowly, and writes it down. -> end ; keep:escaped ; rep-4 ; bond:@ritsu+20 ; happy+3 ; item:Ritsu’s umbrella=She left it on the bridge. It still smells of rain. ; log:They hunted Ritsu as a spy. You got there first and let her go.
# arrest
You tie the knot yourself, so that nobody else does it too tight.
On the way back she walks next to you, in step. When you slow down, she slows down. You don’t say anything. In the village they throw things. She doesn’t duck. You know exactly how easily she could.
> “I’ll come. Every week.” => “Always?” says Ritsu. It isn’t mean. She’d really like to know. -> end ; keep:jailed visits ; bond:@ritsu-5 ; trauma+12 ; rep+6 ; log:They hunted Ritsu as a spy. You brought her in yourself.
> Say nothing. => The door shuts. There’s a small window in it. In the evening you find that you’ve been standing outside it since noon. -> end ; keep:jailed ; bond:@ritsu-12 ; trauma+15 ; rep+6 ; log:They hunted Ritsu as a spy. You brought her in yourself.
`},
{t:'Fifty out of fifty',a:[28,80],p:'',d:'[pardoned:Ritsu’s got something to show you. She’s nervous, and she’s got chalk on her nose.|jailed:Today’s visiting day. Ritsu has asked for a shogi board.|A red umbrella is lying on your doorstep. It’s a child’s size, and there’s a note in it.]',b:`
# start
?pardoned| The Academy. An empty classroom, it smells the way it did then. On the blackboard it says: MISS RITSU.
?pardoned| “I start tomorrow,” says Ritsu. “They ASKED me. Thirty children. I’ve got chalk.” She shows you the chalk.
?jailed| Four walls, one window, one table. She’s got thinner. She’s put her shoes next to each other under the bed.
?jailed| “I’ve worked it out,” says Ritsu. “You brought me here {ago:jailed}. You’ve missed [visits:two weeks. You had the flu|most of them. I kept count. I thought somebody should].”
?escaped| Red, a child’s size. Inside, in tiny writing: “Border stone at Kitano. Full moon. No points. R.”
?!pardoned&!jailed&!escaped| Red, a child’s size. You haven’t thought of her for years. That’s not true. Inside, in tiny writing: “I got away, in case you wondered. Border stone at Kitano. Full moon. No points. R.”
>?pardoned| “What are you afraid of?” -> school
>?jailed| Sit down across from her and set up the pieces. -> visitroom
>?!pardoned&!jailed| Go. Of course you’ll go. -> stone
# school
“That there’s one sitting there,” says Ritsu. “In the back row. With forty-nine.”
She holds up a stack of papers. The entrance test. She’s marked it already, of course she has, all night. One’s lying on top.
Forty-nine out of fifty. Number seven’s been rubbed out. You can still see it, if you hold it up to the light. It was right.
“A boy,” says Ritsu. “He’s got a very friendly aunt.”
It’s not over, then. It’s never been over. There’s still that house, with all the children.
> “What did you need, back then? In the back row?” => She doesn’t have to think. “Somebody who’d push me over the line,” says Ritsu. -> teach
> “Then we’ll go and get them. All of them. The whole house.” => She puts down the chalk very slowly. “I know where it is,” says Ritsu. “I’ve always known. I’ve never had two people for it.” -> house
# teach
The next morning you stand outside the window like an idiot, with your nose on the glass.
Thirty children. She writes one single question on the board. It isn’t about chakra. WHAT DO YOU LIKE?
In the back row there’s a boy with a very clean face. He writes something. He looks up, counts, takes the rubber.
Miss Ritsu’s standing beside him. She puts her hand on the rubber. Just lightly. And shakes her head.
> Go before she sees you crying. => “I saw you,” says Ritsu in the evening. “You’ve got chalk dust on your forehead.” The boy likes frogs. It’s on the paper. It’s the only thing on the paper, in very small writing, and it’s underlined twice. She’s given him fifty. -> end ; end:home ; happy+14 ; heal+20 ; rep+3 ; bond:@ritsu+20 ; item:A test paper=Fifty out of fifty. “Frogs.” Marked by Miss Ritsu. ; log:Ritsu teaches at the Academy. Nobody in her class has to come second.
# house
It’s a big, clean house by a lake. There are nineteen beds in the dormitory, and beside every bed there’s a packed bag.
The two of you come at night. You’ve been practising that for as long as you can remember, against each other.
> Take on the guard at the door. -> housein / housein2 ; fight:The keeper of the house
> Ring the bell. => A friendly face opens. It looks at Ritsu. It looks at her for quite a while. “I got my name wrong,” says Ritsu. “I’ve come to tell you the right one.” You don’t know what she whispers. The keeper steps back, white as a sheet, and doesn’t stop until there’s lake behind her. -> housein ; stat:willpower+1
# housein2
You’re on the floor, and there’s a boot on your chest. Then the boot’s gone. In its place is Ritsu’s hand. “Up,” says Ritsu. “We’re not finished. And you’re AHEAD of me.”
> Get up. -> housein ; hp-4
# housein
Nineteen children are sitting bolt upright in nineteen beds. Not one of them screams. That’s the worst of it.
Ritsu sits down on the floor, takes off her shoes, puts them next to each other.
“Hello,” she says. “I used to sleep in the one by the window. What are you all called? You’re allowed to get it wrong.”
> Unpack the bags. All nineteen. => It takes until morning. Then one little one says a name, very quietly, and waits for it to hurt. Nothing happens. By breakfast you’ve got nineteen, all shouting at once, and one of them wants to know if you snore. -> end ; end:house ; happy+15 ; heal+20 ; rep+8 ; xp+40 ; bond:@ritsu+25 ; item:A red child’s umbrella=It was one short, for a while. It isn’t any more. ; log:You and Ritsu emptied the house she came from. Nineteen children got their names back.
# visitroom
“She’s no trouble,” the guard told you on the way in. He carries the keys as if they were made of glass. “She’s teaching my little one to read. Through the hatch.” He looked at his boots. “I’m not supposed to say that.”
She’s folded something out of paper. It’s an umbrella. There are eleven more on the window sill, in a row, getting smaller and smaller. You’d need tweezers for the last one.
“They haven’t got prices on,” says Ritsu.
You’ve brought dumplings. You’ve brought them every time. Neither of you has ever said what that’s about.
> “Subject likes dumplings.” => For a moment she’s quite still. Then comes that rusty sound. “Subject,” says Ritsu with her mouth full, “is still kind to goats.” -> cell ; happy+4 ; bond:@ritsu+6
> “Do you ever think about the bridge?” => “I think about the wind,” says Ritsu. She holds a paper umbrella up to the gap under the window. It turns, a little. -> cell ; trauma+3 ; bond:@ritsu+4
# cell
You play. You’ve never beaten her at this, and she’s never let you believe you could.
“You’re letting me win,” you say after an hour.
“By one,” says Ritsu. “Habit.” She moves the pieces about a bit. “It’s warm in here. I’ve got a drawer. They’re quite nice. I want you to know that. You mustn’t always look like that when you come in.”
Outside there’s rain on the tin roof. You think of a practice ground, two backs, one dry side each.
> Leave the door open when you go. => You don’t say anything. You just don’t pull it shut. She looks at the gap. It’s about as wide as a hand. -> gap ; keep:opened6
> “I was wrong. On the bridge.” => She doesn’t look up from the board. “Say it once more,” says Ritsu. “I’d like to write it down.” -> petition ; bond:@ritsu+15 ; heal+10
> Play it out to the end. For real. => It’s dark when she wins. Really wins. By a mile. She looks at the board as if somebody had opened a window. “It’s windy,” says Ritsu quietly. You come back next week. And the next. You’ve lost four hundred and eleven times now. You’ve never missed another week. -> end ; end:cell ; happy+3 ; heal+8 ; bond:@ritsu+15 ; stat:intelligence+2 ; log:Ritsu is still behind that door. Once a week she beats you at shogi, for real.
# gap
The next morning the cell’s empty. The board’s standing on the bed. She’s made her last move: she’s knocked over her own king.
And on the table, a scrap of paper. SUBJECT FORGOT TO SHUT THE DOOR. SUBJECT HAS NO SPECIAL GIFTS.
> Eat the scrap of paper before the guard comes. => Every spring, at the border stone, somebody leaves a red umbrella. You go there, you wait a while. Sometimes there’s a pair of shoes there, too, next to each other, and somebody laughing in the trees. -> end ; end:free ; happy+10 ; heal+12 ; rep-3 ; bond:@ritsu+22 ; log:You forgot to shut a door. Ritsu is out there somewhere.
# petition
It takes a year. Nobody likes being told they were wrong, least of all by the one who was. You read the letters out before the council, one after another, and you don’t leave out the goat.
On the day she comes out it’s raining. She stops in the doorway and puts out her hand, into it.
You’ve brought her shoes.
> Put them down for her, next to each other. => She looks at them. Then she steps over them, barefoot, right into the biggest puddle there is. “First,” says Ritsu. -> end ; end:home ; happy+13 ; heal+18 ; bond:@ritsu+20 ; rep+1 ; item:A pile of letters, read aloud=“Subject was kind to a goat.” It’s in the council’s books now. ; log:You got Ritsu out again. It took a year and every one of her letters.
# stone
Full moon. The border stone’s as high as your chest. On top of it, two shoes, next to each other.
“You’re one minute early,” says a voice from the tree.
She’s got grey in her fringe, and a hat you’d never have believed of her. She jumps down. She lands like she always landed.
“I sell umbrellas now,” says Ritsu. “REAL ones. With prices on them. I’m dreadful at it.”
> “No points?” Take off your shoes. -> duel
> “Come home.” => “I’ve looked it up,” says Ritsu. “In the dictionary. It says, the place where they’d notice.” She looks at you with her head on one side. “So it’s about as big as this stone.” -> duel ; bond:@ritsu+10
# duel
You fight till the moon’s over the trees. It isn’t about anything. It’s the most serious thing you’ve done in years.
You can’t find the one with the two fingers anywhere. She must have thrown it away.
> Give it everything. -> stonewon / stonelost ; fight:Ritsu|spar
> Miss. By one. On purpose. => She stops in mid-air. She’s seen it. “You WINCED,” says Ritsu, outraged, and then she laughs so loudly that a night watch wakes up in two countries. -> end ; end:free ; happy+13 ; heal+15 ; bond:@ritsu+22 ; item:An umbrella with a price tag=From Ritsu. She charged you one coin too little. ; log:Once a year, at a border stone, you and Ritsu fight without counting points.
# stonewon
“Forty-nine,” gasps Ritsu, on her back in the grass. “You’ve got fifty. I haven’t cheated. I swear I haven’t cheated.”
> “Same time next year?” => “Always,” says Ritsu. It’s a word she’s been practising. -> end ; end:free ; happy+13 ; heal+15 ; bond:@ritsu+22 ; item:An umbrella with a price tag=From Ritsu. She charged you one coin too little. ; log:Once a year, at a border stone, you and Ritsu fight without counting points.
# stonelost
“FIRST!” yells Ritsu, with both arms in the air, on top of the border stone, and it echoes in two countries. Then she claps her hand over her mouth. Then she takes it away again.
> Clap. => She takes a bow. She practised it in front of a mirror, she admits later. For years. Just in case. -> end ; end:free ; happy+14 ; heal+15 ; bond:@ritsu+24 ; item:An umbrella with a price tag=From Ritsu. She charged you one coin too little. ; log:Once a year, at a border stone, Ritsu comes first.
`}]);
})();
