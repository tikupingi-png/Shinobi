/* ---------- S-rank jutsu: the stories (legend-scenes.js) ----------
   One entry of the kind 'legend' for each jutsu that has a story of its own: why you want it, who can do it, what it costs, a test that can go wrong,
   and what comes afterwards. One chapter a year (src/legend.js). A test ends in "mastered" or "flunk"; after a failed one the same test comes again ({flop}).
   Every chapter needs one scene that always fits. The format is in docs/engine.md, section “legend”. */
(function(){
var K={person:{},legend:{},price:{},event:{}};function L(id,o,scenes){o.scenes=scenes;K.legend[id]=o;}

K.person.might_duy={name:'Might Duy',sex:'m',village:'konoha',born:15,dies:56,tier:'C',role:'The eternal genin',traits:['tireless'],hello:'Good morning! What a morning! Did you see the morning?',
  text:'Has been a genin for more than twenty years, and shouts about youth at five in the morning. People laugh. He laughs with them. He’s got a son.'};

/* ======== the nine paths: Nara ======== */
L('noon',{title:'An Hour Without Shadows',icon:'🌑',techs:['nara_shadow_sovereign'],who:'Shikaku Nara can do it. Before him, few could',toll:['hp-10','wound:cold hands|1|6'],
  text:'Every Nara is afraid of one hour of the day. There’s supposed to have been somebody who wasn’t.'},[
{id:'noon',stage:'why',t:'Twelve o’Clock',i:'☀️',p:'A salt field at the border',d:'The sun’s exactly overhead.',b:`
# field
The plan was good. Then the bridge was gone, you had to go round, and now it’s twelve. Your shadow’s the size of a plate. The other two have understood that as well. They’ve stopped running away.
> Run, and carry Kenta => You make it to the first trees with Kenta on your back and an arrow in his bag. The arrow’s gone right through his lunch. “That was the good rice,” he says, and then he passes out. He lives. All the way home you think about the plate. -> end ; hp-8
> Hide in the salt and wait => You lie there for an hour and watch your own shadow grow. A finger. A hand. An arm. By one o’clock it’s long enough, and nobody gets away. Kenta’s leg will always be stiff when it rains. One hour. -> end ; trauma+2`},
{id:'shikaku',stage:'who',t:'What a Drag',i:'🚬',yr:[58,79],w:{T:'shikaku_nara'},p:'The porch of the clan head',d:'He knows why you’ve come. He’d hoped you wouldn’t.',b:`
# porch @T
“No,” says {T}, before you’ve sat down. He pushes a cushion over to you with his foot all the same. “It’s a lot of work. And afterwards people want you to use it.”
Then he gets up, sighs, and goes out into the yard. It’s noon. He hasn’t got a shadow. He holds out his hand to the well, and the well’s shadow comes to him like a dog.
> “How?” => “You think it’s yours,” says {T}. “Your shadow. That’s the mistake. You only ever borrow them. If you ask politely, you can borrow others.” He lets go of the well. “Come back when you’ve understood that. No hurry. Please.” -> end ; rel:shikaku_nara+4
> Say nothing and bow to the well => {^T} looks at you for a long time. “Oh no,” he says. “You’re good at this.” He makes tea for both of you, and that’s how you know that it’s begun. -> end ; rel:shikaku_nara+6 ; standing+2`},
{id:'wall',stage:'who',t:'The Cellar Wall',i:'🕯️',p:'Under the oldest house of the Nara',d:'There’s a wall that nobody paints over.',b:`
# cellar
In the cellar of the oldest house there’s a shadow on the wall. A woman with a bun. She’s been dead for ninety years. “She stood there once at noon,” says the old man with the lantern. “And it liked her so much that it stayed.”
He holds the lantern up. All the other shadows swing round. Hers doesn’t.
> Put your hand on hers => It’s cold, and then it isn’t. She raises one finger. You raise one. She shows you how it goes, very slowly, and she only stops when the oil runs out. -> end ; heal+3
> Ask the old man who she was => “She was called Yone, and she cheated at cards,” he says. “Look at her left hand.” There are two fingers crossed behind her back, and that’s the seal. It was there all the time. -> end ; happy+3`},
{id:'lamp',stage:'price',t:'It Doesn’t Want to Come Along',i:'🌘',p:'Your room, at night',d:'You borrow so many shadows that yours is insulted.',b:`
# room
You’ve practised every day for months. You’ve borrowed the well, the crane, eleven neighbours and a cow. This morning you get up, and your shadow stays in bed.
It’s bitterly cold without it. People stand a little further away from you, and they don’t know why.
> Sit down next to it and apologise => It takes three nights. You tell it everything you’ve done together. When you get to the time with the wasps, it moves. In the morning you’re both frozen through, and it’s holding your hand. -> end ; hp-10 ; wound:cold hands|1|6 ; heal+4
> Go out without it => You last five days. Then a child asks its mother why that {kid} isn’t there. You go home and beg. It comes, but it’s one step behind you now, and it stays there. -> end ; hp-14 ; trauma+3 ; happy-4`},
{id:'test',stage:'test',t:'Six at Noon',i:'⛰️',p:'The white quarry',d:'No tree, no cloud, no excuse.',b:`
# quarry
[flop:The same quarry, the same hour. The six of them wave at you. Somebody’s brought plums.|A white quarry in midsummer, twelve o’clock. Six jōnin of the clan stand around you in a circle. “If one of us can still lift a foot at five past,” says the oldest, “you’ve lost.”]
You look down. A plate. Not even a plate, a saucer.
> Ask for all of them at once -> hold / slip ; test:ninjutsu|66
> Wait until they all breathe out -> hold / slip ; test:willpower|64
# hold
You ask politely. And under every stone in this quarry, under every sandal, in every sleeve there’s a scrap of dark, and it gets up. Six jōnin can’t so much as blink. At five past twelve, a small bird lands on the oldest one’s head. He can’t do a thing about it.
> Leave them there for one more minute => It’s the best minute of the year. Then you let go, and they’re so proud that they throw plums at you. -> end ; learnt ; happy+6 ; standing+4 ; log:At noon, in a white quarry, you held six jōnin.
# slip
Five of them stand like trees. The sixth, a small woman with glasses, lifts her heel, looks at it with interest, and puts it down again. “Sorry,” she says.
> Fall over => You wake up in the shade. That’s exactly what was missing before. They’ve covered you with all six jackets. -> end ; flunk ; hp-8`},
{id:'after',stage:'after',t:'The Children Come at Noon',i:'🧒',p:'The clan’s practice yard',d:'You’re not alone in the yard.',b:`
# yard
They used to be called in at noon, the little ones. There’s no point in practising then. Today nine children are standing in the yard in the blazing sun, looking at their feet and then at you.
“Is it true that it’s only borrowed?” asks the smallest.
> Lend them yours => They pass it round. It lets them do it, it even bows. The smallest one gives it back very carefully, with both hands. -> end ; heal+6 ; standing+4 ; line:noon=The Nara children stay in the yard at noon now. {S} began that.
> “Who says so?” => “The well,” says the smallest, and points at it. You look at the well. It would say something like that. -> end ; happy+8 ; standing+3`}]);

L('table',{title:'The Whole War on One Table',icon:'♟️',techs:['nara_war_table'],who:'Shikaku Nara plays it in his head. The notebooks in the clan’s archive are older',toll:['trauma+4'],
  text:'Anybody can plan a mission. Somebody has to be able to see the whole of it, with everybody in it, and still be able to sleep.'},[
{id:'lost',stage:'why',t:'Eleven Names',i:'📋',p:'The corridor in front of the mission room',d:'It was a good plan. It wasn’t yours.',b:`
# corridor
On the board there are eleven names. In the evening there are nine. Everybody did what they’d been told. The plan had one gap, as wide as a cart, and you’d seen it at breakfast. You’d thought: they’ll have noticed.
> Go in and say so, now => The room’s full of tired people. You put your finger on the map. Nobody says anything for a while. “Next time say it at breakfast,” says the one at the head of the table. He isn’t angry. That’s the worst thing about it. -> end ; trauma+2 ; rep+2
> Learn the two names by heart => Hisae and Goro. She collected tea tins. He owed you a meal. You’ll never sit in a corridor again and think that somebody’s noticed. -> end ; trauma+3 ; q:names=Hisae and Goro ; keep:names`},
{id:'shikaku',stage:'who',t:'You’ve Lost Already',i:'♟️',yr:[58,79],w:{T:'shikaku_nara'},p:'The porch, a board, two cushions',d:'He lets you begin. That isn’t kind of him.',b:`
# board @T
You lose in thirty moves. You lose in twenty. In the third game {T} is lying on his back with his eyes shut, and tells you your moves before you make them.
“You’re playing against me,” he says. “Stop that. I’m only one of the pieces. So are you. Who’s bringing the rice? What’s the weather doing? Which of them had a row with his wife this morning?”
> “How do you keep it all in your head?” => “I don’t,” says {T}. “I leave the table standing in there and just go and look.” He opens one eye. “Mind the stairs.” You go home and begin to build a room in your head. The stairs really are steep. -> end ; rel:shikaku_nara+4
> Take his king off the board and put it in your pocket => It’s very quiet on the porch. “Huh,” says {T}, and sits up for the first time today. “Now you’ve begun.” -> end ; rel:shikaku_nara+7 ; happy+5`},
{id:'books',stage:'who',t:'Forty Notebooks',i:'📓',p:'The archive of the Nara',d:'All in the same small handwriting.',b:`
# archive
Forty notebooks. A woman called Shiho sat in a tent for three wars and wrote down everything: how much rice, who had a cough, where the crows went. On the last page of each one there’s a drawing of a table with everything on it. It fits. It always fits, a day too late.
> Look for the day => On the shelf there’s a forty-first. In it, she’s done it the other way round: table first, then the day. She only got twelve pages. On the thirteenth it says: “Your turn.” -> end ; heal+3
> Begin with the coughs => It takes you all winter, but you notice it: whoever has a cough gets sent to the back, so the front’s thin on the left. Every time. It’s all in there. You only have to stand far enough away. -> end ; stat:intelligence+1`},
{id:'letters',stage:'price',t:'The Other Side of the Table',i:'✉️',p:'A tent, by lamplight',d:'You’re allowed to move the pieces now. All of them.',b:`
# tent
They let you plan. It’s a small thing, a ford and forty people. You see it all in front of you, and you see as well that it only works if somebody holds the ford until the very end. You know them all by name. You have to put one there.
> Put yourself there => You hold it. It costs you two ribs, and afterwards the commander says quietly: “And who’d have moved the others, if you’d fallen?” You haven’t got an answer. That’s the price, and you’ve only paid half of it. -> end ; hp-14 ; wound:two broken ribs|1|10 ; rep+3
> Put Tetsuo there. He’s the best => He is the best. He holds it, and he comes back on a stretcher and raises his thumb. He never asks why it was him. You tell him anyway, and he says: “I’d have been offended otherwise.” You don’t sleep much that month. -> end ; trauma+5 ; heal+2 ; rep+3`},
{id:'test',stage:'test',t:'Three Days, Two Armies',i:'🗺️',p:'The summer exercise',d:'Two hundred people, and you on a camp stool.',b:`
# stool
[flop:The summer exercise, a second time. They’ve kept the stool for you. There’s a cushion on it now.|Two hundred shinobi play war for three days. You’ve got the smaller half, the worse hill and a camp stool. Opposite you sits a commander who’s won three real ones.]
You close your eyes. The stairs. The room. The table.
> Move everything at once -> mate / gap ; test:intelligence|68
> Find the one who had a row this morning -> mate / gap ; test:perception|64
# mate
It isn’t a battle. It’s a tidying up. People turn up where they were always going to be, and you’re there already. On the second day at eleven the other commander comes across the meadow on foot, by himself, with two bowls of noodles. “I’d like to know,” he says, “when I lost.” “Yesterday,” you say. “At breakfast.”
> Eat the noodles together => He wants to see the table. You draw it in the sand for him. He looks at it for so long that his noodles go cold. -> end ; learnt ; rep+5 ; happy+5 ; log:You won the summer exercise from a camp stool.
# gap
There’s a gap on the left. As wide as a cart. You see it at the same moment as he does, and he’s nearer.
> Get up and shake his hand => “You looked at me too much,” he says. “I’m only one of the pieces.” You’ve heard that before somewhere. -> end ; flunk ; happy-3`},
{id:'after',stage:'after',t:'At Breakfast',i:'🍚',p:'The mission room, early',d:'Somebody’s waiting for you to sit down.',b:`
# room
They used to begin at eight. Now they begin when you’ve had breakfast. There’s a new map on the table, eleven new names, and somebody very young is standing in the corridor who doesn’t dare to come in.
> “What have you seen?” => “Nothing,” says the young one. Then: “There’s a gap. On the left. But you’ll have noticed.” You hadn’t. You move your chair, and there’s room for two. -> end ; heal+6 ; rep+5 ; ?names? log:Eleven went out, and eleven came back.
> Count the names in the evening => Eleven. You go home, lie down on the porch and look at clouds. You can do that now. -> end ; heal+8 ; happy+4`}]);

L('stag',{title:'Eight Hundred Pounds of Forest',icon:'🦌',techs:['old_stag'],who:'Nobody teaches it. The forest’s keeper can take you there',toll:['ryo-800','hp-8'],
  text:'The clan’s got a contract with the deer. The deer have got one with somebody else, and he’s older than the clan.'},[
{id:'fence',stage:'why',t:'Behind the Third Fence',i:'🌲',p:'The Nara forest, where the paths stop',d:'You’ve known this forest since you could walk. Not this part.',b:`
# fence
A fawn’s missing. You go after it, past the first fence, past the second, and at the third one there’s no gate. The fawn’s on the other side. It isn’t alone. What’s standing next to it you take for a tree at first, until the tree turns its head.
> Stand still => It looks at you for as long as it takes to go through everything you’ve ever done. Then it gives the fawn a push with its nose, in your direction. When you look up, there’s only forest. There’s moss on your shoulder that wasn’t there before. -> end ; heal+4
> Bow => It doesn’t bow back. Later you hear that it did, a bit, with one ear, and that this has happened twice in two hundred years. The fawn eats your sleeve all the way home. -> end ; happy+4 ; ryo-40`},
{id:'keeper',stage:'who',t:'The Woman with the Salt',i:'🧂',p:'A hut between two oaks',d:'She smells of hay, and she doesn’t like visitors.',b:`
# hut
Old Fumi looks after the forest. She’s got a bucket of salt, three teeth and no patience. “He’s got no name,” she says. “We’ve got one, for him: The One Who Was Here. You want something from him. They all do. What does he get?”
> “What does he like?” => “At last,” says Fumi, and moves up on the bench. He likes salt from the sea, pears when they’re nearly bad, and quiet. He doesn’t like the smell of steel. You take off everything that’s made of steel. It’s a surprising amount. -> end ; ryo-120 ; standing+2
> “I don’t know” => “That’s the first sensible answer in thirty years,” says Fumi, and gives you the bucket. “You’ll carry this. Every morning. Until you do know.” -> end ; standing+3`},
{id:'shikaku',stage:'who',t:'He Pretends to Be Asleep',i:'🍃',yr:[58,79],w:{T:'shikaku_nara'},p:'The forest, on the bank of the stream',d:'The clan head’s lying in the grass. There’s a deer lying on him.',b:`
# bank @T
“Don’t wake her,” says {T}. He means the deer. She’s got her chin on his stomach and she’s snoring. “You’ve been behind the third fence. He told Fumi. Fumi told everybody.”
“Can you call him?” you ask. {^T} is quiet for a while.
> Wait => “Once,” he says. “When my grandmother was dying. I didn’t want any help. She only wanted to see him once more.” He scratches the deer behind the ear. “Take salt. Take time. Leave the knife at home.” -> end ; rel:shikaku_nara+5 ; heal+2
> Lie down, too => A second deer comes and lies down on you. She’s heavy, and she smells of rain. “There,” says {T}. “That’s the whole secret. The rest is walking.” -> end ; rel:shikaku_nara+6 ; happy+5`},
{id:'winter',stage:'price',t:'The Hungry Winter',i:'❄️',p:'The Nara forest, in deep snow',d:'It’s snowed for nineteen days. The deer are standing at the fence.',b:`
# snow
The hay’s gone. The deer stand at the fence and don’t complain, and that’s hard to look at. In the storehouse there’s rice for the clan, and in your drawer there’s what you’ve saved up.
> Buy hay with everything you’ve got => You pull the cart yourself, because the ox doesn’t want to. Eleven trips. On the eleventh there’s somebody walking in front of you, breaking the snow. You only see a back, as wide as a door. -> end ; ryo-900 ; hp-6 ; heal+5
> Go out and dig for moss with your hands => Under the snow there’s moss, and under your fingernails there’s blood. You dig for a week, next to the hinds, who show you where. You lose the feeling in two fingers. It comes back in April. Something in this forest has noticed. -> end ; hp-14 ; wound:frostbitten fingers|1|8 ; standing+3`},
{id:'test',stage:'test',t:'The Call',i:'🌫️',p:'Behind the third fence, before sunrise',d:'No steel, no salt, no noise.',b:`
# fog
[flop:Fog again. You’re standing where you stood last time; the grass there hasn’t got up since.|Fog between the trunks. You’ve left everything at home that clinks. Fumi’s come along as far as the fence, and she’s knitting so as not to look.]
You’re supposed to call him. Nobody’s told you how. “If you’ve got to ask, he won’t come,” says Fumi.
> Breathe the way the forest does -> comes / silence ; test:chakra_control|65
> Say what you need him for, and mean it -> comes / silence ; test:willpower|63
# comes
First it’s only a smell: rain, bark, old leather. Then the fog’s got a shape and a warm nose, and it’s against your forehead. He breathes out once. A scar on your arm that you’ve had for years goes pale, and is gone.
Behind the fence the knitting’s stopped.
> Thank him => He’s gone before you’ve finished. On the ground there’s a bit of antler as big as your hand. Fumi blows her nose. “Smoke,” she says. There isn’t any smoke. -> end ; learnt ; heal+8 ; hp+20 ; standing+5 ; log:The oldest stag in the forest came when you called.
# silence
Nothing. The fog goes up, it gets light, and it’s a perfectly ordinary Tuesday. A squirrel looks at you with pity.
> Stay for the rest of the day => “You wanted it,” says Fumi in the evening. “He can smell that. Come back when you need it.” -> end ; flunk ; heal+2`},
{id:'after',stage:'after',t:'He Comes by Himself',i:'🍐',p:'Your garden',d:'You didn’t call.',b:`
# garden
There’s a very big stag in your garden, eating the pears. The neighbours are standing at their windows in their nightshirts. Nobody’s breathing. He looks up, chews, and looks at you as if you’d kept him waiting.
> Bring him the pears from the kitchen, too => He takes them one by one, very politely. Then he puts his head on your shoulder for a moment. It’s like being leaned on by a house. In the morning, the whole street’s got no pears left, and nobody minds. -> end ; heal+8 ; standing+4 ; line:stag=The oldest stag came into {S}’s garden and ate the pears. The tree’s been left standing for him ever since.
> “I didn’t call you” => He knows. He goes on eating. After a while you understand: this isn’t about you. He was hungry, and he’s got friends. -> end ; heal+7 ; happy+7`}]);

/* ======== the nine paths: Uchiha ======== */
L('seen',{title:'The Last Page First',icon:'👁️',only:'clan.uchiha',techs:['already_seen'],who:'Fugaku and Shisui Uchiha know how. So does the tablet under the shrine, more or less',toll:['trauma+4','happy-4'],
  text:'Three tomoe see what a hand’s about to do. It’s said that there were a few who saw what came after that, and after that.'},[
{id:'cup',stage:'why',t:'The Cup',i:'🍵',p:'At home, breakfast',d:'You put your hand out before it falls.',b:`
# kitchen
You catch the cup. That’s nothing special, you’ve got quick hands. But you had your hand there before anybody knocked against it. You’d been holding it there for a while, open, next to the table, and wondering why.
> Try it again on purpose => You stare at the teapot until your eyes water. The teapot does nothing. In the evening somebody sneezes, and you say “Bless you” two seconds too early. -> end ; happy+3
> Tell nobody => At night you see it again, with your eyes shut: the cup on its way down. Only that this time you see it lying in pieces, and the pieces being swept up, and somebody saying that it was the good one. It goes on for a long way, if you let it. -> end ; trauma+2`},
{id:'shisui',stage:'who',t:'Shisui Is Already There',i:'🐦‍⬛',yr:[66,69],w:{T:'shisui_uchiha'},p:'The cliff above the Naka',d:'You wanted to get there first.',b:`
# cliff @T
You run up to the cliff to be there before {T}. He’s sitting at the top, dangling his legs. He’s got two rice balls, and one of them’s your favourite kind.
“You always take the left path when you want to win,” he says. “That’s not my eyes. That’s because I like you.”
> “And with your eyes?” => His eyes turn. “With them I see that you’re going to push me in a moment.” You push him. He’s sitting on your other side, with your rice ball. “It isn’t about seeing,” says {T}. “It’s about not looking away once you know.” -> end ; rel:shisui_uchiha+6 ; happy+4
> Eat the rice ball and think => “Do you ever see something you don’t want to?” you ask. {^T} looks down at the river. “Yes,” he says. “Then you’ve got to walk there all the same.” He gives you his rice ball as well. -> end ; rel:shisui_uchiha+6 ; heal+3`},
{id:'fugaku',stage:'who',t:'The Captain Looks at the Clock',i:'🕰️',yr:[61,70],w:{T:'fugaku_uchiha'},p:'The police station, after closing time',d:'He sends the others home first.',b:`
# station @T
{^T} turns the clock to the wall. “In a moment there’ll be a knock,” he says. There’s a knock. “A drunk who’s lost his shoe.” It’s a drunk who’s lost his shoe.
“That’s experience,” says {T}, when the man’s been given a sandal and has gone. “What you want is worse. I know what it costs, and I use it as rarely as I can.”
> “Teach me all the same” => He makes you sit opposite him. For an hour he raises one finger or another, and you have to say which, earlier and earlier. In the end you’re saying it before he knows it himself. He doesn’t like that. He nods. -> end ; rel:fugaku_uchiha+5
> “What does it cost?” => “Surprises,” says {T}. He thinks about that. “I miss surprises.” On the wall behind him there’s a drawing of a tomato by a child, and he’s put a frame round it. -> end ; rel:fugaku_uchiha+6 ; heal+2`},
{id:'stone',stage:'who',t:'The Third Line',i:'🪨',p:'The cellar under the Naka Shrine',d:'You can read more of it than last time.',b:`
# stone
The stone under the shrine shows everybody only as much as their eyes can bear. With three tomoe, it’s three lines. The first two you know. The third one’s about somebody who read every fight like a book, and began at the back.
> Read it again, from the end => Backwards, it’s an instruction. You need four hours and all the candles. When you come up, you know who’ll be standing on the steps, and she’s standing there. -> end ; heal+1
> Look for who scratched it out => Somebody’s tried to scratch out the third line, long ago, with a kunai. They stopped in the middle. Next to it, very small: “No. Somebody will need it.” -> end ; trauma+2`},
{id:'ends',stage:'price',t:'You Know How It Ends',i:'🥀',p:'Everywhere',d:'It doesn’t stop when the fight stops.',b:`
# street
It doesn’t switch off any more. You see jokes coming and forget to laugh. You see a couple under the plum tree, and three months later. An old man says hello to you, and you see his chair by the window, empty, and you’ve got to say hello back.
> Sit down with the old man => He’s called Tokuzo, he used to be a cook. You go there on every free day that’s left. You know exactly how many there are. He never finds out why you’ve got so much time. It’s the best chess you’ve ever lost. -> end ; trauma+4 ; heal+5 ; rep+1
> Shut them. Learn to live with your eyes closed => You walk into doors for a month. You burn rice. Somebody taps you on the shoulder and you jump, and it’s so good to be startled that you nearly cry. After that you can shut them whenever you like. -> end ; hp-8 ; happy-3 ; heal+3`},
{id:'test',stage:'test',t:'Blindfold',i:'🎋',p:'The dojo of the clan, evening',d:'They’re the ones wearing it.',b:`
# dojo
[flop:The bamboo sticks are still leaning in the corner. One of them’s got a dent in it. That was your forehead.|Four of the best in the clan, with bamboo sticks. They’re blindfolded, so that nobody can read their eyes. “If you don’t know where we’ll hit,” says the tallest, “it’ll be because we don’t either.”]
The candle goes out.
> Don’t look at them. Look at the end -> page / dent ; test:perception|68
> Stand where nobody will be -> page / dent ; test:speed|65
# page
You see it lying there, the whole fight, like a book somebody’s left open: four sticks, eleven blows, one broken lamp. You turn to the last page and go and stand there. Behind you it clatters, and somebody says “Ow, that was me.” When they light the candle again, you’re sitting on the step, holding the lamp.
> Put the lamp back => “How long have you been sitting there?” asks the tallest. “Since before you began,” you say. It’s true, and you’re not even showing off. A bit. -> end ; learnt ; happy+5 ; standing+4 ; log:Four sticks, eleven blows, and you sat on the step with the lamp.
# dent
You see it coming. All of it, four endings at once, one on top of the other, and you stand in the middle of them and can’t choose.
> Take the stick on the forehead => It’s dark, and then there are stars. “You’ve got to pick one,” says the tallest, and holds something cold against it. “Even if it’s a bad one.” -> end ; flunk ; hp-7`},
{id:'after',stage:'after',t:'A Surprise',i:'🎁',p:'At home, evening',d:'Your eyes are shut. You’ve promised.',b:`
# door
You know what’s behind the door. You’d only have to look. There’s whispering, somebody treads on somebody’s foot, something smells of honey and slightly burnt. You keep your eyes shut. You’ve practised that, too.
> Open the door => It’s for you. All of it, even the crooked cake. You’re so startled that they all begin to laugh, and you with them, a second too late, like everybody else. -> end ; heal+10 ; happy+10 ; line:cake={S} could see everything coming, and kept both eyes shut on birthdays.
> Stand there for a moment longer => It’s nice, not to know. You count to ten. At eight they lose patience and open it from the inside. -> end ; heal+9 ; happy+8`}]);

L('glass',{title:'The Sun, Close Up',icon:'🔥',only:'clan.uchiha',techs:['uchiha_inferno_sovereign'],who:'Madara Uchiha could do it. What he left behind can still be seen',toll:['wound:burned hands|2|10'],
  text:'In the Land of Fire there’s a field made of glass. Nothing’s grown there since one evening, a long time ago.'},[
{id:'field',stage:'why',t:'The Glass Field',i:'🌾',p:'A valley without a name',d:'You go round it at first. Everybody does.',b:`
# valley
It crunches under your sandals. A whole field, melted and set again, with the ripples still in it. In the middle there’s a round patch of ordinary earth, about as big as a person. That’s where he stood.
> Stand there => It’s quiet. All the ripples run away from you. You imagine being able to do this. Then you imagine having to. -> end ; trauma+1 ; q:spot=a round patch of ordinary earth
> Look what’s under the glass => Barley. You can still see the ears. Somebody had sown this field. You take one splinter with you, and you don’t know yet whether it’s for your courage or against it. -> end ; heal+2 ; item:A Splinter of the Glass Field=Barley under glass.`},
{id:'madara',stage:'who',t:'He Doesn’t Turn Round',i:'🪭',yr:[-14,-1],w:{T:'madara_uchiha'},p:'A hill, after a battle',d:'He’s sitting among what’s left.',b:`
# hill @T
{^T} is sitting on his fan and drinking water. Below him, the river’s steaming. “You want to know how big it can get,” he says. He hasn’t looked at you. “Wrong question.”
> “How small?” => Now he looks at you. He holds out his hand. On it there’s a flame no bigger than a grain of rice, and your eyebrows curl. “That one,” says {T}. “When you can hold that one, the big ones are only a matter of letting go.” -> end ; rel:madara_uchiha+6
> “How do you make it stop?” => He says nothing for so long that the river’s stopped steaming. “My brother always asked that,” says {T} then. He shows you. It’s the first thing he shows you. -> end ; rel:madara_uchiha+8 ; heal+2`},
{id:'fugaku',stage:'who',t:'On the Jetty',i:'🌅',yr:[64,70],w:{T:'fugaku_uchiha'},p:'The jetty behind the Uchiha houses',d:'He stood here with his son, too. He mentions it twice.',b:`
# jetty @T
“I can’t do it,” says {T}. That’s not easy for him. “I can tell you what my grandfather told me. He’d seen it.” He looks out over the lake. “He said it wasn’t loud. That was the terrible thing. It was as if somebody had opened a door, and behind it was noon.”
> “And then?” => “Then he learned to swim,” says {T}. It takes you a moment to notice that this was a joke. He shows you his grandfather’s seals, slowly, one after the other, and one of them you’ve never seen. -> end ; rel:fugaku_uchiha+6 ; happy+3
> Breathe in and try it, here and now => The jetty catches fire. {^T} puts it out with one foot, without looking. “The ninth,” he says. “In my family. We always have some planks in the shed.” -> end ; rel:fugaku_uchiha+5 ; hp-5`},
{id:'kiln',stage:'who',t:'The Glassblower',i:'🫙',p:'A workshop with four chimneys',d:'She’s never fought in her life. She knows everything about it.',b:`
# kiln
“Show me,” says the glassblower. You breathe your biggest fire at the wall. She looks at the wall and then at you. “That’s a lot of red,” she says. “Red’s cold.”
She’s called Oshin, and she’s got no eyebrows. She has you sit in front of the furnace for a month and say what colour it is. Red. Orange. Yellow. Then a white that makes a noise in your teeth.
> “And after white?” => “After white you’ve got to stop breathing out,” says Oshin, “and begin to hold.” She holds a drop of glass in the air with nothing but breath, round and perfect. “It wants to be round. Let it.” -> end ; heal+2 ; ryo-150
> Work the bellows and keep quiet => You work the bellows for a month. On the last day she gives you a marble with a tiny flame in it that isn’t moving. “It’s all in there,” says Oshin. “It’s very small and it’s very still.” -> end ; hp-4 ; item:Oshin’s Marble=It’s got a flame in it that doesn’t move.`},
{id:'hands',stage:'price',t:'It Bites the One Who Feeds It',i:'🩹',p:'A dry river bed, far from any house',d:'You’ve got it down to the size of a plum.',b:`
# plum
A white plum of fire between your palms. The stones around you have begun to sweat. It’s perfect. Then a dog comes over the hill, a stupid, friendly, yellow dog, and it’s running straight at you.
> Close your hands => You close your hands. That’s all you can do. The dog licks your face while you scream. It’ll be two years before you can hold chopsticks properly, and the dog’s yours now, whether you like it or not. -> end ; hp-16 ; wound:burned hands|2|12 ; heal+6 ; keep:dog
> Throw it into the sky => It goes up and up and bursts, and it rains warm for an hour. In the next village they ring the bell. Your sleeves are gone and so’s the skin up to your elbows. The dog’s waiting at the bottom of the hill. It thinks you did it for fun. -> end ; hp-12 ; wound:burned arms|2|9 ; ryo-400 ; keep:dog`},
{id:'test',stage:'test',t:'One Grain of Rice',i:'🌞',p:'The middle of the lake',d:'You’re standing on the water. The clan’s standing on the shore.',b:`
# lake
[flop:The lake’s a hand’s breadth lower than it used to be. That’s from last time.|“On the water,” the elders have said. “So that the houses stay standing.” The whole shore’s full of people with buckets. That isn’t very encouraging.]
[dog:The yellow dog’s sitting in the front row.|Somebody’s brought a cushion for the oldest aunt.] You breathe in, and hold it.
> Make it small. Smaller -> noon / steam ; test:ninjutsu|68
> Hold it until it’s quite still -> noon / steam ; test:chakra_control|65
# noon
It isn’t loud. That’s the terrible thing. A grain of rice between your hands, and then it’s noon, at seven in the evening, all the way to the hills. Everybody on the shore’s got a shadow like ink. The water around you doesn’t boil. It simply isn’t there any more. You’re standing on the bottom of the lake, on a round patch of ordinary sand.
Then you make it stop.
> Walk back to the shore => Nobody says anything. The oldest aunt gets up from her cushion and wraps you in her jacket, although you’re the only one here who isn’t cold. -> end ; learnt ; rep+5 ; standing+5 ; log:For one breath it was noon on the lake, at seven in the evening.
# steam
It gets away from you. Not far, only a finger’s breadth. The lake screams. When the steam’s gone, you’re sitting up to your neck in hot water, the boats are upside down, and there’s a smell of fish soup.
> Swim => “Tasty,” says the oldest aunt when you climb out. It’ll be years before you hear the last of the soup. -> end ; flunk ; hp-10`},
{id:'after',stage:'after',t:'Barley',i:'🌾',p:'The valley without a name',d:'You’ve come back here with a sack on your shoulder.',b:`
# valley
It still crunches. You’ve thought about it for a long time: whoever can melt a field like this should be able to do it the other way round. You make a flame the size of a grain of rice. You make it so soft that the glass doesn’t burst but crumbles, hand’s breadth by hand’s breadth, back into sand.
> Work until it’s dark, and then sow => You manage a strip as wide as a cart. You come again next year. The year after that there’s barley there, a yellow line through a black field, and people come and look at it. -> end ; heal+10 ; rep+4 ; line:barley={S} burned a glass field back into earth, and sowed barley there.
> Leave the round patch in the middle as it is => Everything around it’s green in the end. Only there, where he stood, you change nothing. People should be able to stand there and think it over. -> end ; heal+8 ; rep+4`}]);

L('thanks',{title:'With Thanks',icon:'🪭',only:'clan.uchiha',techs:['uchiha_return'],who:'Madara Uchiha’s fan could do it. Fugaku knows where it was made',toll:['wound:a dislocated shoulder|1|10','ryo-1500'],
  text:'Uchihagaeshi: the fan swallows a jutsu whole and gives it back. Every fan can do it once. After that it’s firewood.'},[
{id:'shield',stage:'why',t:'The Door',i:'🚪',p:'A burning inn',d:'All you’ve got is a door.',b:`
# inn
Four children behind you, a wall of fire in front of you, and in your hands a door that you’ve pulled off its hinges. It holds for as long as a door holds. You think: if it could only go back. If it could just turn round and go back to the man who sent it.
> Push => You push. The door breaks, and so does the wall next to it, and all of you roll down a slope in a heap. The smallest child’s still holding the doorknob. She gives it to you. “You dropped this.” -> end ; hp-12 ; heal+4 ; rep+2 ; item:A Doorknob=You dropped this.
> Hold => You hold until somebody comes. Your sleeves are gone. Later you go to the shed, take the big fan down from its hook and look at it for a long time. It’s the shape of a door that wants to be more. -> end ; hp-14 ; rep+2`},
{id:'madara',stage:'who',t:'A Fan on a Chain',i:'⛓️',yr:[-14,-1],w:{T:'madara_uchiha'},p:'The camp of the Uchiha, at dusk',d:'He lends it to nobody. He throws it to you.',b:`
# camp @T
You catch it and it knocks you over. {^T} waits until you’ve got up again.
“It’s from the oldest tree we ever had,” he says. “It listens. Yours only gets hit.” Then he breathes fire at you. No warning, no smile.
> Hold it like a door => It’s swallowed. All of it. The fan’s warm like an animal in your hands and hums. You’ve no idea how to make it give anything back, so you put it down very carefully, facing away from {T}. A hill’s missing the next moment. “Politely,” says {T}. “But not to the hill.” -> end ; rel:madara_uchiha+6 ; hp-5
> Drop it and jump => “Good,” says {T}, to your surprise. “You’re alive. Whoever trusts a fan before he knows it isn’t.” He sits down with you, and explains wood to you until the fire’s burned down. -> end ; rel:madara_uchiha+6`},
{id:'fugaku',stage:'who',t:'The One in the Glass Case',i:'🗝️',yr:[48,70],w:{T:'fugaku_uchiha'},p:'The meeting hall of the clan',d:'He’s got the key on a string round his neck.',b:`
# hall @T
In the glass case there’s a fan with a crack from top to bottom. “My great-uncle’s,” says {T}. “He sent a whole river back to Kiri with it. Then it was firewood.” He opens the case. He’s never done that for anybody, and he looks round first.
> Put your ear against the crack => It’s still humming, very quietly. It sounds like a river. “I thought I was imagining that,” says {T}, and suddenly he’s about nine years old. -> end ; rel:fugaku_uchiha+7 ; heal+3
> “Who built it?” => “A family in the hills. They’re called Kaji, and they don’t like us,” says {T}. “We never paid.” He writes you a letter to take with you. It takes him all evening. It says “Sorry” in it, and he’s crossed it out twice. -> end ; rel:fugaku_uchiha+5 ; happy+3`},
{id:'maker',stage:'who',t:'The Fan-Maker',i:'🪵',p:'A workshop in the hills, full of shavings',d:'He listens to wood. He isn’t pleased to see you.',b:`
# shop
“An Uchiha,” says the old fan-maker. “My grandmother built one for you. You never paid.” He looks at the big fan on your back, knocks on it, and pulls a face. “Deaf as a post. That one’s for show.”
> Pay the old bill => He counts it. He counts it again. “With interest,” he says, and he’s got something in his eye. Then he goes out with you, up the hill, and has you knock on trees until one answers. -> end ; ryo-600 ; heal+3
> “How do you make one that listens?” => “You take a tree that lightning’s struck and that’s gone on growing,” he says. “It knows how that goes: something comes, and you don’t break, you pass it on.” He sighs, and fetches his axe. “That’s for the tree. Not for you.” -> end ; happy+3`},
{id:'shoulder',stage:'price',t:'Firewood',i:'🪓',p:'The shed, then the hospital',d:'It swallows. It just doesn’t give anything back.',b:`
# shed
The first fan swallows a fireball and bursts. The second one gives it back, sideways, and the shed’s gone. With the third one everything’s right, except that your shoulder stays where the fan was and the rest of you goes home without it.
> Have it put back, and build a fourth => “Bite on this,” says the medic. It’s the handle of the third fan. The fourth one takes you all winter, with one arm, and you plane every single hair of the wood yourself. It hums when you come in. -> end ; hp-14 ; wound:a dislocated shoulder|1|10 ; ryo-900
> Ask the wood what’s wrong => You sit in front of the splinters for a week. They’re all broken at the same place: where you held on. You’d been holding on tight all the time. It’s the hardest thing that you’ve ever had to unlearn, and it costs you two more fans. -> end ; ryo-1600 ; hp-6 ; heal+2`},
{id:'test',stage:'test',t:'The Dragon at the Ford',i:'🐉',p:'A ford between two hills',d:'They’ve asked four people to do their worst.',b:`
# ford
[flop:The same ford. It’s a bit wider than it was. That was you.|Four jōnin stand on the other bank, and they’ve got orders to hold nothing back. They’re nice about it. One of them’s brought you a bandage in advance.]
They make a dragon out of the whole river. It lifts its head over the trees, and looks for you.
> Don’t hold on. Say thank you -> back / flood ; test:taijutsu|66
> Wait until it’s all inside -> back / flood ; test:willpower|65
# back
The dragon goes into the fan as a thread goes into a needle, tail and all, and then it’s quiet. The fan’s heavy like a full bucket. It hums. On the other bank they’ve understood, and they begin to run.
You give it back. Politely, and a bit to the left of them.
> Look where the left hill was => “That,” says one of the four, dripping, “was my dragon.” “It’s a very good dragon,” you say. “I’ve only borrowed it.” And the fan’s still in one piece. -> end ; learnt ; happy+6 ; standing+4 ; rep+3 ; log:The fan swallowed a river and gave it back, and it didn’t break.
# flood
You held on. Only for a blink, only with your little finger. The river notices at once.
> Climb down from the tree => It’s a tall tree. The one with the bandage helps you down. -> end ; flunk ; hp-10`},
{id:'after',stage:'after',t:'It Goes on Working',i:'🧺',p:'At home, summer',d:'It’s very hot, and somebody’s had an idea.',b:`
# yard
It’s the hottest day of the year. You wake up from your nap because there’s a wind. Seven children have taken the great war fan down from its hook, all seven of them together, and they’re fanning the whole street with it. The grannies have put their chairs out.
> “Put that back!” => They put it back. It’s very hot again. Everybody looks at you. You look at the grannies. “Ten more minutes,” you say. -> end ; happy+8 ; heal+6
> Blow into it => You breathe one small, cool morning wind into the wood and let it go again, all afternoon. The fan hums. It’s never sounded like that in any fight. -> end ; heal+10 ; line:fan=The big war fan of {S} has never broken. In summer, the whole street sits in front of it.`}]);

/* ======== the nine paths: those without a clan ======== */
L('tiger',{title:'The Seventh Gate',icon:'💢',techs:['lib_tai_daytime_tiger'],who:'Might Guy can do it, and before him his father could, whom nobody took seriously',toll:['wound:torn muscles|2|14'],
  text:'The body has eight gates that keep it from burning itself up. Behind the seventh there’s a tiger. The eighth one you leave shut. You’ll be told why.'},[
{id:'cart',stage:'why',t:'The Cart',i:'🛞',p:'A mountain road, in the rain',d:'You’ve opened everything you’ve got.',b:`
# road
The cart’s hanging over the edge by one wheel, and it’s full of people. You’ve got the rope. You’ve opened gate after gate, your skin’s red, you can hear your own bones. It isn’t enough. It’s nearly enough, and that’s worse.
> Dig your heels in => You hold it until the others come. Eleven people climb out over your back, and one goat. An old woman pats your cheek. Your legs don’t work for a week, and all that week you think about the little bit that was missing. -> end ; hp-12 ; rep+3 ; heal+2
> Let the cart go, and catch the people => Eleven people, a goat, and one box that nobody could catch. The man never says what was in it. He thanks you. You’d rather he’d shouted. -> end ; hp-8 ; trauma+3 ; rep+2`},
{id:'duy',stage:'who',t:'Five in the Morning',i:'🌅',yr:[52,55],when:'village.konoha',w:{T:'might_duy'},p:'Once round Konoha, on your hands',d:'Everybody knows him. Nobody’s ever asked him.',b:`
# wall @T
A man in green tights comes round the corner on his hands. He’s been a genin for as long as anybody can remember. “GOOD MORNING!” shouts {T}, upside down. “Isn’t it one?” Two chūnin laugh. He laughs with them, and means it.
You say what you want. {^T} comes down on to his feet, very slowly. You’ve never heard him talk quietly before.
“Who’s told you that I can do that?”
> “Nobody. I’ve seen how you walk” => He walks like somebody carrying something very heavy, who doesn’t want anybody to notice. {^T} looks round for his boy, who’s doing press-ups and counting wrong. “Twenty years,” he says. “It took me twenty years, and it’s the only thing I can do. I’ll show you. But you’ve got to promise me something first. Run with me. I’ll tell you on the way.” -> end ; rel:might_duy+8 ; keep:duy ; heal+3
> Get down on your hands, too => You manage forty metres. {^T} cries with joy. He carries on crying for the whole lap. By sunrise you know how the sixth gate goes, and four hundred things about his son. -> end ; rel:might_duy+9 ; keep:duy ; hp-4 ; happy+5`},
{id:'guy',stage:'who',t:'Five Hundred Laps',i:'💚',yr:[68,120],when:'village.konoha',w:{T:'might_guy'},p:'The training ground, before sunrise',d:'He’s so happy that it hurts to look at.',b:`
# ground @T
“FINALLY!” shouts {T}, and three crows leave the tree. Then he looks at your knees, your ankles and your wrists, one after the other, like a carpenter. When he’s finished he isn’t shouting any more.
“I can teach you the seventh,” he says. “I’ll stand next to you every day. But first you’re going to do the thing that everybody skips.”
> “What does everybody skip?” => “Resting!” says {T}. He’s completely serious. You run, you lift, you fall over, and then he puts a blanket over you and sits beside you, and doesn’t say a word for an hour. For him that’s harder than the running. -> end ; rel:might_guy+7 ; heal+4
> Start running => He catches you up on his hands. “WRONG!” he shouts, beaming. “BUT WITH SUCH FIRE!” You do five hundred laps, and the last hundred he carries you. -> end ; rel:might_guy+7 ; hp-6 ; happy+4`},
{id:'bones',stage:'who',t:'The Bone-Setter',i:'🦴',p:'A bath-house in the mountains, behind the laundry',d:'Her hands have mended everybody who ever tried it.',b:`
# table
The bone-setter’s called Yae, and she’s ninety. She’s never opened a gate. She’s put back together eleven people who had. She takes your foot, turns it once, and says: “Fifth. And you closed it too fast.”
She has a drawing on the wall with eight little doors in a body. Seven of them have got handles.
> “What’s wrong with the eighth?” => “Nothing. It opens beautifully,” says Yae. “I’ve never had anybody on this table who’d opened it. Think about why.” She lets you think. Then she shows you, with her thumb, where the seventh begins, and that hurts so much that you see your grandmother. -> end ; hp-5 ; keep:yae
> Have her show you all the places where the others tore => It takes all day. She’s kept a list, with names. “He was too proud. She was too sad. That one simply hadn’t eaten.” You learn the list by heart. You eat before you go. -> end ; heal+3 ; keep:yae ; stat:stamina+1`},
{id:'promise',stage:'price',t:'What the Eighth One Costs',i:'🕯️',yr:[68,120],when:'village.konoha',w:{T:'might_guy'},p:'A clearing two days from Konoha',d:'Might Guy, and he’s quiet. All the way there.',b:`
# clearing @T
It’s only a clearing. In the middle the ground’s black, and even now nothing grows there. “I was a boy,” says {T}. “We’d run into the Seven Swordsmen of the Mist, all seven of them. We were as good as dead. And then my father came. The eternal genin.”
He looks at the black spot. “He told me to run. He was smiling. He opened the eighth one, and for a few minutes he was stronger than anybody who’s ever lived. Four of the seven never got up again. And then he was ash, and the wind took him.”
> “Did you see it?” => “I ran,” says {T}. “He’d told me to.” The two of you stand there until the sun goes down. “It’s not a jutsu,” he says at last. “It’s a goodbye. Promise me you’ll never open it for yourself. Only for somebody who’s precious to you, and only if there’s no other way.” You promise. He holds out his little finger. He means that seriously, too. -> practice ; keep:promise ; rel:might_guy+6 ; trauma+3
> Say nothing, and hold his sleeve => He lets you. After a while you notice that he’s doing that thing with his shoulders. “They laughed at him,” says {T}. “Every day. And he laughed with them, and went home and trained.” He wipes his face with the whole of his sleeve, with your hand still on it. “Never for yourself. Promise.” -> practice ; keep:promise ; rel:might_guy+8 ; trauma+3 ; heal+3
# practice @T
On the way back you begin. The sixth. Then the edge of the seventh. Something tears in your thigh, with a noise like a wet sheet. {^T} catches you before you’ve hit the ground.
> Get up again => “No,” says {T}. “That’s the price. Everybody pays it, and everybody thinks they’re the first who won’t.” He carries you home on his back, two days, and sings. -> end ; hp-16 ; wound:torn muscles|2|14
> Stay down => “Good,” says {T} softly. “My father always got up again. I’d have liked it better if he’d stayed down more often.” -> end ; hp-14 ; wound:torn muscles|2|12 ; heal+3`},
{id:'father',stage:'price',t:'The Rule',i:'🤞',yr:[52,56],when:'duy&village.konoha',w:{T:'might_duy'},p:'The wall of Konoha, on your backs',d:'He’s got to tell you something, and he’s been running away from it for three laps.',b:`
# wall @T
“There’s a rule,” says {T}. He’s lying on his back and looking at the clouds, and his son’s asleep on his stomach. “My own. I’ve only got the one.”
“You open the last gate if you’re protecting somebody who’s precious to you, no matter what it costs. And never otherwise. Not if they laugh. Not if you lose. Not if you want to show them.” He thinks. “Most of all not if you want to show them.”
> “And what does it cost?” => {^T} looks down at the small round head on his stomach. “Everything,” he says. “You’re the strongest person in the world for as long as it takes to boil an egg. Then you’re gone. It’s a fair price.” He smiles. “It depends who the egg’s for.” -> tear ; keep:promise ; rel:might_duy+8 ; heal+2 ; trauma+2
> “Have you ever wanted to?” => “Every morning,” says {T}. “When they laugh. That’s why I walk on my hands. It’s hard to open a gate upside down.” -> tear ; keep:promise ; rel:might_duy+9 ; heal+4
# tear @T
That summer you open the seventh for the first time, a crack, for the length of a breath. Your thigh tears. {^T} puts you on one shoulder and the boy on the other and runs to the hospital, shouting “MAKE WAY FOR YOUTH!” People laugh. You laugh with them, for the first time.
> Hold on tight => He’s never been a chūnin. He’s the fastest person you’ve ever met. -> end ; hp-14 ; wound:torn muscles|2|12 ; happy+4`},
{id:'tear',stage:'price',t:'Seven Handles',i:'🩻',p:'Yae’s table, a second time',d:'You’ve come on a stretcher.',b:`
# table
“I told you to eat,” says the bone-setter. You did eat. It tore all the same, the whole length of the thigh, at the very moment when the seventh gate moved.
While she’s working she talks, so that you’ve got something to hold on to. About a man who opened the eighth one, in a forest, so that three children could run away. “They brought me his shoes,” says Yae. “There was nothing else. Green ones. Very worn at the heels.”
> “Did the children live?” => “All three,” says Yae. She pulls the thread tight. “He was a genin. He’d been one for twenty years. Remember that when somebody explains to you what a hero looks like.” -> end ; hp-14 ; wound:torn muscles|2|14 ; trauma+2 ; keep:promise
> Bite on the towel => You bite. She sews. On the wall there’s the drawing with the eight little doors. “You’ll leave that one shut,” says Yae. It isn’t a question. You nod into the towel. -> end ; hp-16 ; wound:torn muscles|2|12 ; keep:promise`},
{id:'test',stage:'test',t:'The Tiger',i:'🐅',p:'The cliff behind the training ground',d:'Blue steam.',b:`
# cliff
[flop:Last year’s dent is still in the cliff. A bird’s nesting in it. You go and stand two metres to the left.|A cliff, thirty metres high. You’ve got one punch. You take the weights off your ankles, and they go into the ground up to the straps.]
One. Two. Three. Your skin’s red. Four, five. Six, and the air begins to flicker. You’ve got your hand on the seventh.
> Open it slowly -> roar / shut ; test:taijutsu|68
> Think of the ones it’s for -> roar / shut ; test:willpower|66
# roar
It isn’t steam, it’s sweat, and it’s blue. There’s not a sound in the whole valley. You put one hand in front of the other, the way it’s been shown to you, and you hit nothing but air.
The air turns round and it’s a tiger.
> Shut the gates again, one by one => The cliff’s got a cave in it now, as big as a temple. You shut the seventh, the sixth, all of them, and you’re still standing. Nobody who’s watching says anything. Then somebody at the back begins to clap, very loudly and completely out of time. -> end ; learnt ; rep+5 ; happy+6 ; hp-8 ; log:You hit the air, and it was a tiger.
# shut
The seventh gate opens by a hand’s breadth, looks at you, and shuts again. That’s all. You fall over sideways like a plank.
> Lie there => “It was open,” somebody’s saying above you. “I saw it. Did you see it? It was OPEN!” It takes you a month to walk properly. You’re grinning the whole time. -> end ; flunk ; hp-14 ; wound:a torn calf|1|8`},
{id:'after',stage:'after',t:'A Pair of Shoes',i:'👞',p:'The memorial stone, five in the morning',d:'His name isn’t on it. Somebody’s put something there.',b:`
# stone
At five in the morning there’s nobody at the stone. You’ve come on your hands, all the way. It took two hours. In front of it there’s a pair of green shoes, very worn at the heels. [dead.might_duy:Somebody polishes them every week.|They’re quite new. Next to them there’s a note: “Whoever needs them! They’ve still got ten thousand laps in them!”]
You’ve got the seventh. You know where the eighth one is, you can feel the handle every time you breathe in.
> Take your hand off the handle => You sit there until the sun comes up. Then you go home the way you came. Two chūnin see you and laugh. You laugh with them. -> end ; heal+10 ; happy+5 ; line:gates={S} could open seven gates and went for a walk on both hands every morning.
> Leave your ankle weights next to the shoes => They sink in a bit. In spring there are daisies growing round them. Every now and then somebody tries to lift them, and goes home thoughtful. -> end ; heal+9 ; rep+3`}]);

/* the eighth gate: nobody has to. It is there, once in a life, and it costs what it costs */
K.event.eighth_gate={title:'The Eighth Gate',icon:'🚪',when:'knows.lib_tai_daytime_tiger',scenes:[
{id:'handle',t:'The Last Handle',i:'🚪',a:[18,70],chance:.12,w:{M:'friend'},ages:{M:[8,90]},mood:'hard',d:'{^M} is behind you. In front of you there are too many.',b:`
# pass @M
A narrow pass, evening. {^M} can’t walk any more. You’ve got {M.his} arm round your neck. In front of you there are nineteen, and behind you there’s rock. You’ve opened seven gates, and eleven of them are down. That leaves eight. You can’t feel your left arm.
You know where the last handle is. You’ve always known. You promised: never for yourself.
“Don’t you dare,” says {M}.
> Leave it shut and hit the rock instead -> through / under ; test:strength|62
> Pick {M} up and run through the middle of them -> through / under ; test:speed|62
> Open the Eighth Gate. You won’t come back => “Shut your eyes,” you say to {M}. “It’s going to be bright.” And then it’s warm, everything’s easy, and there’s nobody in the whole world who’s stronger than you. It lasts as long as it takes to boil an egg. {^M} gets home. {^M.he} tells everybody, every year, at five in the morning, and nobody ever laughs. -> end ; bond:M+30 ; deed:me saved M=the Eighth Gate, for as long as it takes to boil an egg ; line:eighth={S} opened the Eighth Gate for {M}, and never for anybody’s applause. ; die:opened the Eighth Gate to save {M}
# through @M
You’re through, and you don’t know how. Behind you half the mountain’s come down. You run until {M} says that you can stop now, that you could have stopped an hour ago.
“You had your hand on it,” says {M}. “I saw it.”
> “It was locked” => “Liar,” says {M}, and holds you so tight that it hurts everywhere. -> end ; hp-20 ; wound:a broken arm|1|12 ; bond:M+15 ; heal+5 ; deed:me saved M=there were nineteen of them
# under @M
The rock falls the wrong way. When you can see again, it’s dark, {M} is coughing next to you, and on the other side of the stones they’re looking for you. They look for two days. The two of you share one rice cracker and don’t talk about it.
> Hold {M.his} hand => On the third day it’s quiet, and somebody’s digging who knows your name. You never opened it. You lie in the light and you’re so glad about it that you’re ashamed. -> end ; hp-26 ; wound:crushed ribs|2|14 ; bond:M+12 ; trauma+4`}]};
K.price.gate_knees={title:'What the gates cost',type:'body',tech:'lib_tai_daytime_tiger',starts:'Your knees click when you get up. It’s only the beginning, they say, and they say it kindly.',steps:[
  {after:4,x:'It’s going to rain tomorrow. Your left knee’s never been wrong.',fx:['hp-6']},{after:12,x:'You take the stairs one at a time now. The children think that it’s a game, and wait for you on every step.',fx:['hp-8','wound:worn-out knees|3|6']}]};

L('arc',{title:'The Name of the Sword',icon:'⚔️',techs:['clanless_masters_arc'],who:'Sakumo Hatake, Killer B, Mangetsu Hōzuki and Zabuza Momochi are masters. So’s somebody who repairs pots',toll:['ryo-2000','trauma+3'],
  text:'It’s one single cut. There are people who’ve travelled for years to see it, and nearly all of them say they blinked.'},[
{id:'blink',stage:'why',t:'You Blinked',i:'🌙',p:'A bridge, just before dawn',d:'You lost. You’d like to know how.',b:`
# bridge
You’ve still got your sword in your hand. That’s the first thing you notice. The second thing is that your belt’s been cut through, exactly in the middle, and your trousers are on their way down. The old man’s already on the other side of the bridge. You never saw him draw.
> “Again!” => “With those trousers?” he asks over his shoulder. He’s right. By the time you’ve tied them up, there’s only fog. You stand on that bridge every morning for a month. He doesn’t come again. -> end ; happy-2 ; heal+1
> Look at the cut => Not a single thread’s frayed. It’s as if the belt had always been two belts. You keep it. You put it above your bed, and look at it before you go to sleep. -> end ; item:Two Halves of a Belt=It’s as if it had always been two.`},
{id:'sakumo',stage:'who',t:'The White Fang Peels an Apple',i:'🍎',yr:[51,55],when:'village.konoha',w:{T:'sakumo_hatake'},p:'The Hatake house, by the vegetable patch',d:'He’s wearing an apron.',b:`
# patch @T
All of Suna’s afraid of {T}. He’s peeling an apple for his little boy, with a kunai, in one long curl. “Look at the apple,” he says. “Not at the knife. The knife doesn’t know anything.”
He puts the kunai away and picks up his short sword. White light runs along it. And then he’s peeling the apple again, and on the other side of the garden a dead branch falls off the pear tree, the one he’s been meaning to get round to.
> “I blinked” => “Everybody does,” says {T} kindly. “I do it when you do. That’s most of the trick.” He gives you half of the apple. “The rest’s knowing which branch is the dead one. It takes longer.” -> end ; rel:sakumo_hatake+7 ; keep:sakumo ; heal+3
> Peel an apple as well => You need four apples. The boy gives your peelings marks. Two out of ten. Three. {^T} moves your elbow by a finger’s breadth, and it’s a seven. -> end ; rel:sakumo_hatake+8 ; keep:sakumo ; happy+5`},
{id:'bee',stage:'who',t:'Eight Swords and One Rhyme',i:'🎤',yr:[62,120],when:'village.kumo/met.killer_b',w:{T:'killer_b'},p:'A plateau above the clouds',d:'He’ll teach you. He’ll also sing.',b:`
# plateau @T
“Yo! You want the cut that nobody sees? You’ve got to be honey, not only the bees!” {^T} has got eight swords: one in his mouth, one behind his knee. You can’t say where the others are. It doesn’t help that he’s singing.
> Rhyme back => You rhyme “blade” with “lemonade”. It’s quiet above the clouds. Then {T} hugs you with all eight swords, and nothing happens to you, and that’s when you understand how good he is. “A sword’s got a beat,” he says, quite normally. “You cut in the gap.” -> end ; rel:killer_b+9 ; happy+6
> Close your eyes and listen => Seven swords clatter. The eighth one doesn’t make a sound. You point to where it isn’t making one. “WHEEE!” says {T}, and he’s touched. “{S} hears the rest! {S} passes the test!” -> end ; rel:killer_b+8 ; heal+3`},
{id:'tinker',stage:'who',t:'He Mends Pots',i:'🫕',p:'A market, between the baskets and the fish',d:'It’s the old man from the bridge.',b:`
# market
He’s sitting between the baskets and the fish and mending a pot. The sword’s lying next to him, and he uses it to keep his place in a book. “Oh, the trousers,” he says.
He was called something once, in the Land of Iron. There were songs about it. “Terrible songs,” says the tinker. “Hold this.” You hold the pot for him. You hold pots for three months.
> “When do we start with the sword?” => “When you stop asking me when there’s a hole in it,” he says. The next day you say nothing, take the pot, turn it once in your hand and put your finger on the place. He looks at the finger. Then he stands up, and picks up the sword. -> end ; ryo-100 ; keep:tinker ; stat:perception+1
> Mend the pots with him => It turns out you’re not bad at it. In the evening he says, without looking up: “You always hit exactly where it’s broken. Nobody taught you that with a sword, did they?” -> end ; keep:tinker ; happy+4 ; ryo+150`},
{id:'broken',stage:'price',t:'It Has to Break',i:'💔',p:'A forge at the foot of the mountains',d:'You’ve had this sword since you were fifteen.',b:`
# forge
“It’s a good one,” says the smith, and turns your sword over in the light. “That’s the problem. You trust it.” She puts it on the anvil. You’ve had it since you were fifteen. You know every notch: that’s the wolf, that’s the ford, that’s the day you’d rather not have had.
“Either you go on being somebody with a good sword,” says the smith. “Or you break it, and I’ll make a new one out of it, and then it’s only the two of you.”
> Take the hammer yourself => It takes three blows. It sounds like a bell that’s being told something. For half a year you’ve got nothing on your belt, and you learn to walk through dark streets with only your hands and your ears. When the new one’s finished, you find the wolf and the ford in the steel, as fine lines. -> end ; trauma+3 ; ryo-1800 ; heal+4 ; keep:forged
> Ask it to forgive you, and let her do it => You wait outside. You count the blows. Afterwards the smith gives you a splinter as long as a fingernail, wrapped in paper. “For the pocket,” she says. “They all want one.” -> end ; trauma+2 ; ryo-2000 ; keep:forged ; item:A Splinter of the Old Sword=That’s where the wolf was.`},
{id:'fang',stage:'price',t:'The Short Sword over the Door',i:'🐺',yr:[55,58],when:'sakumo&dead.sakumo_hatake',p:'The Hatake house, one autumn',d:'You’ve been asked to come. It’s very tidy there.',b:`
# house
He saved his team and let the mission go, and the whole village has let him know what it thinks of that. Even the ones he saved. Now {who:sakumo_hatake} is dead, and his boy’s standing in the doorway, very straight and very small, and he’s holding the white sword with both hands. “He said you know which branch is the dead one,” says the boy. “What did he mean?”
> Kneel down and tell him => You tell him about the apple. About the curl, and the pear tree. That his father could have cut down anything in this world, and always looked first to see what was still alive. The boy listens. He doesn’t cry. He asks you to tell him the bit with the marks again. -> end ; trauma+7 ; heal+4 ; rel:kakashi_hatake+12 ; keep:forged
> Prune the pear tree with him => You don’t say much. You hold the ladder. He cuts, and every time he looks at you first, and you nod or shake your head. In the evening there’s a small pile of dead wood, and the tree looks lighter. You’ve paid a lot for this cut. So has he. -> end ; trauma+6 ; heal+5 ; rel:kakashi_hatake+13 ; keep:forged`},
{id:'test',stage:'test',t:'The Pause',i:'🍃',p:'A bridge, just before dawn',d:'Somebody’s standing on the other side.',b:`
# bridge
[flop:You’ve got new trousers on, with braces. The one on the other side has noticed.|Fog, a bridge, and on the other side somebody who’s come a very long way because of you. Two swords in two scabbards. Nobody’s said a word for an hour.]
There’s a cut that’s over before it’s begun. The difficult part’s the time before that. You’ve got to want nothing at all.
> Wait -> arc / belt ; test:willpower|68
> Look at the elbow, not at the sword -> arc / belt ; test:perception|66
# arc
A leaf comes down between you. You don’t decide anything. It clicks, and that was the scabbard.
On the other side somebody’s looking down at two halves of a very expensive hat. The leaf’s still in the air. It’s now two leaves.
> Bow => “I blinked,” says the other one, and begins to laugh, and so do you, until the fog’s gone. On the way home your sword’s got a name. You don’t tell anybody. -> end ; learnt ; happy+6 ; rep+5 ; log:One cut on a bridge at dawn, and nobody saw it. Not even the hat.
# belt
You wanted it. Only a bit. Only for a moment.
> Hold your trousers up => The braces have been cut through, both of them, and very neatly. “So close,” says the other one, and sounds as if it was true. -> end ; flunk ; hp-6 ; happy-2`},
{id:'after',stage:'after',t:'They’ve Come to See It',i:'🧳',p:'In front of your door',d:'There are eleven of them. They’ve got luggage.',b:`
# door
They’ve come from four countries. They’re sitting on their luggage in front of your door, and they’d like to see the cut. One of them has been walking since spring. One’s brought a cushion so that he doesn’t miss it.
> Show them the leaky pot => You put a pot into each one’s hands. “When you know where the hole is,” you say, “knock.” Nine of them go home. Two of them stay, and one of those is getting quite good. -> end ; heal+6 ; rep+4 ; line:arc={S} had a sword with a name, and never told anybody what it was.
> Cut a pear for them => One movement. It’s quiet. The pear lies there, whole and yellow, and the one with the cushion says, disappointed: “I think I blinked.” Then he picks it up, and it falls into eleven equal pieces. -> end ; happy+9 ; rep+4`}]);

L('today',{title:'Nobody Dies Today',icon:'💗',techs:['nobody_dies'],who:'Tsunade says it. Rin Nohara said it, too. And every field medic, sooner or later',toll:['trauma+6'],
  text:'It isn’t a jutsu so much as a decision. You can’t take it before you’ve once had to take the other one.'},[
{id:'tag',stage:'why',t:'Black Tags',i:'🏷️',p:'A tent hospital, third night',d:'Red for at once, yellow for later. And black.',b:`
# tent
You’ve got three colours in your pocket. Red: now. Yellow: later. Black: hold his hand, if you’ve got one free. It’s the rule. It’s a good rule. It saves more people than it costs, and you’ve taught it to others.
The boy on stretcher nine’s got a black one. It’s your handwriting. He asks if black’s good.
> “Black’s the best one” => You sit with him. He tells you about a dog that can open doors. Around four he’s asleep and then he’s something else. You take the black tags out of your pocket, all of them, and throw them into the stove. You haven’t got anything better yet. But that’s going to stop. -> end ; trauma+7 ; heal+2 ; keep:nine
> Tear it off, and try => You try for two hours. It doesn’t work. On stretcher twelve somebody with a yellow tag has got worse in the meantime, and only just makes it. You go outside and scream at a tree. There’s got to be something between the rule and this. -> end ; trauma+6 ; hp-5 ; keep:nine`},
{id:'tsunade',stage:'who',t:'The Woman Who’s Losing',i:'🎲',yr:[52,75],pr:30,w:{T:'tsunade_senju'},p:'A gambling hall, far from everything',d:'She’s lost the table. Literally.',b:`
# hall @T
{^T} is the best medic in the world, and she’s sitting in a gambling hall and hasn’t touched a wound in years. There’s a pig on the chair next to her. “I don’t do that any more,” she says. “Go away.”
Somebody at the next table’s cut himself on a glass. She sees the blood, and her hand starts to shake so hard that the dice fall out.
> Bandage the man, and come back => You sit down again. She’s looking at your bandage. “Too tight at the wrist,” she says after a long while. Then, very quietly: “His name was Dan. I had my hands on him, and it ran through my fingers. I said it as well. ‘You’re not going to die today.’” She pushes one of the dice over to you. “It doesn’t work if you only say it. Listen. I’ll tell you once.” -> end ; rel:tsunade_senju+8 ; trauma+2 ; keep:tsunade
> Bet that you can win against her => You win. Everybody wins against her. “What do you want?” she asks, and you tell her about stretcher nine. She’s silent. She gets the pig to hold her glass. “Give me your hands,” says {T}. Hers are quite still now. “Here. And here. And here you don’t let go, no matter what your head tells you.” -> end ; rel:tsunade_senju+9 ; ryo+200 ; keep:tsunade`},
{id:'tsunade2',stage:'who',t:'Rule Number One',i:'💥',when:'village.konoha/met.tsunade_senju',w:{T:'tsunade_senju'},p:'The hospital, or what’s left of the wall',d:'She’s in a good mood. You can tell by the wall.',b:`
# ward @T
“A medic doesn’t die before the patient does,” says {T}. “That’s rule number one. Do you know why there’s a second one? Because of idiots like you, who’d break the first.”
She’s heard about stretcher nine. She’s got one like that as well. She doesn’t say so. She only moves the chair out for you with her foot.
> “Then teach me how to break it properly” => She laughs, and it isn’t a happy laugh. “Give me your hands,” says {T}. She shows you where a life holds on when everything else has let go. It’s a very small place. It’s different in everybody. -> end ; rel:tsunade_senju+7 ; keep:tsunade
> “Did you ever say it aloud?” => “Twice,” says {T}. She turns to the window. “It’s a promise, you know. They hear it.” Then she works with you until the night shift comes, and the night shift doesn’t dare to come in. -> end ; rel:tsunade_senju+8 ; heal+2 ; keep:tsunade`},
{id:'midwife',stage:'who',t:'The Midwife',i:'👶',p:'A village with nine houses',d:'She’s got no jutsu at all. She’s got nine hundred children.',b:`
# house
They’ve told you about a midwife who’s never lost anybody. She’s called Otama, she’s as wide as she’s tall, and she’s never heard of chakra. “Of course I’ve lost some,” she says. “Four. I can tell you what they’d be called.”
A woman’s lying in the back room, and it isn’t going well. Otama talks to her, scolds her, sings to her, for eleven hours. She doesn’t take her hand away once.
> Do exactly what she says => Boil this, hold that, don’t pull such a face. At dawn there’s a cry, thin and furious. “You see,” says Otama. “You thought at two o’clock that she’d die. I saw you thinking it. She did, too. You’re not allowed to think it. That’s all I know.” -> end ; heal+6 ; keep:otama
> Put your green light next to her hand => It’s the first time you notice it: her hand’s the stronger of the two. Your light only mends. She’s decided something. You put your light inside her decision, and at dawn there are two people more than there would have been. -> end ; heal+5 ; keep:otama ; rep+2`},
{id:'list',stage:'price',t:'The List',i:'📜',p:'Your room, a drawer',d:'She said you’d need one.',b:`
# drawer
[tsunade:“You’ll need a list,” she told you. “Everybody’s got one. Whoever hasn’t is lying, or is no good.”|“You’ve got to be able to say what they’d be called,” Otama told you. “Otherwise you’ve got no business saying the other thing.”] You sit down and write. You write down everybody you couldn’t save. You’ve always known how many it was. You’ve never known it like this, one below the other.
> Go to all the families => It takes the whole spring. Some shut the door. Some give you soup. The mother of the boy from stretcher nine wants to know what he said at the end, and you tell her about the dog that can open doors. She laughs, and holds on to you. The dog comes in and looks at you. It really can. -> end ; trauma+6 ; heal+8 ; rep+2
> Learn it by heart and burn it => You can say it forwards and backwards. At night you say it, instead of sleeping. You get thin. Then one evening you say it to the end, and after the last name there’s nothing else, only quiet, and room. -> end ; trauma+8 ; hp-10 ; heal+4`},
{id:'test',stage:'test',t:'Much Too Loudly',i:'🫀',p:'A mountain hut, snowed in',d:'It isn’t an exam. Nobody told you that it would be now.',b:`
# hut
[flop:You didn’t want there to be another time. There’s always another time.|An avalanche, a hut, eight people. You’re the only medic, and you’ve got two hands.] Seven are going to make it. The eighth’s a girl with a red scarf, and her heart’s just stopped.
In your pocket you’ve still got a black tag. You didn’t burn all of them, then.
You say it. Much too loudly. Somebody drops a cup.
> Don’t let go -> beat / quiet ; test:willpower|67
> Look for the small place where life’s holding on -> beat / quiet ; test:chakra_control|68
# beat
It’s a very small place. It’s behind the ribs, a little to the left, and it’s no bigger than a seed. You put both hands round it. You don’t think it. You don’t think it for forty minutes.
Then it knocks against your palm from the inside, annoyed, like somebody who’s been locked in.
> Sit down on the floor => “Why’s everybody looking like that?” asks the girl with the red scarf. You throw the black tag into the stove. It really was the last one. -> end ; learnt ; heal+10 ; rep+6 ; log:Eight people in a snowed-in hut, and eight of them walked out.
# quiet
You hold on. You hold on until somebody takes your hands away, one finger at a time. In the morning the snow’s stopped. Seven of them live. They thank you, and they mean it, and you nod.
> Ask what she was called => Mio. You write it down. Below it you leave a lot of room, and you hate yourself a bit for that, and then you wash your hands and go back in. -> end ; flunk ; trauma+6 ; hp-5`},
{id:'after',stage:'after',t:'The Dog That Can Open Doors',i:'🐕',p:'The hospital, a perfectly ordinary Tuesday',d:'There’s somebody waiting for you.',b:`
# hall
In the waiting room, there are forty people. None of them’s ill. A woman with a stiff arm. A man you carried once. A girl with a [saw.beat:red scarf|yellow scarf], two heads taller. They’ve all been told that today’s your birthday. It isn’t. Somebody misread the list.
Nobody wants to go home again now.
> “Then it’s my birthday” => There’s cake. The dog from stretcher nine’s family opens the door by itself and comes in as well. You look round the room and count. For once it’s the other list. -> end ; heal+12 ; happy+10 ; line:today=Once, forty people sat in {S}’s waiting room and nobody was ill.
> Go outside for a moment => You stand behind the hospital and breathe. Then you go back in, because somebody’s given a child too much cake, and it’s turning green, and nobody dies today. -> end ; heal+11 ; happy+7`}]);

/* ======== the best-known open ones ======== */
L('kirin',{title:'The Beast in the Clouds',icon:'⚡',techs:['lib_lightning_kirin'],who:'Nobody teaches it. The Third Raikage knows about thunderstorms, and the weather knows the rest',toll:['wound:one deaf ear|2|8','hp-10'],
  text:'All the lightning you can make is a spark. Up there, there’s the real thing, for nothing. You only have to show it the way, and not be standing in it.'},[
{id:'tree',stage:'why',t:'The Oak',i:'🌳',p:'A hill in a thunderstorm',d:'You’ve given everything. Then the sky clears its throat.',b:`
# hill
You’ve fought for an hour, and you’re empty. Not a spark left in your fingers. The other one’s got a shield made of iron, and he’s smiling. And then the sky clears its throat, and there’s a white stroke, and the oak next to him’s gone. Simply gone. His smile has, too.
> Look up => It goes on up there for an hour, over your head, enough for a hundred wars, and it doesn’t belong to anybody. -> end ; hp-6 ; happy+3
> Shake hands with him => You’ve both gone deaf for the moment. He points at the sky, you point at the sky, and then you run down the hill together like children. You think about it for weeks. Not about him. -> end ; heal+3 ; rep+1`},
{id:'raikage',stage:'who',t:'Run up the Mountain',i:'🏔️',yr:[20,58],when:'village.kumo',w:{T:'third_raikage'},p:'The highest roof in Kumo',d:'He’s standing in the storm with no shirt on.',b:`
# roof @T
It’s thundering, and {T} is standing on the highest roof there is, with no shirt on, looking up as if somebody had said something rude. The lightning comes down. It hits him. He scratches his shoulder.
“You can’t do it like that,” he says. “Nobody can. You’ll have to be clever about it.” It sounds as if he felt a bit sorry for you.
> “How do you call it?” => “You don’t call. You make it want to come,” says {T}. “Fire into the clouds, big and hot, until it’s so thick up there that you can’t breathe. And then you hold out your hand like to a dog.” He looks at your hand. “Don’t hold it out for long.” -> end ; rel:third_raikage+7
> Take your shirt off as well => He laughs so hard that they hear it down in the valley. Then he puts you under his arm and carries you inside, seconds before the next one. “Courage you’ve got,” says {T}. “Now we’ll see about the rest.” -> end ; rel:third_raikage+9 ; happy+4 ; hp-3`},
{id:'keeper',stage:'who',t:'The Lightning Counter',i:'📏',p:'A hut full of copper, on a bare peak',d:'She’s been struck eleven times. She’s got a favourite.',b:`
# peak
She’s called Raku, her hair stands up in every direction, and she talks a bit too loudly. For forty years she’s been counting lightning. She’s got it all in tables: where, when, how angry. “It’s not aimed,” says Raku. “That’s what everybody gets wrong. It’s looking for something. It’s got its feelers out, like a snail. You see?”
You see it, on the ninth night: thin threads that come down first and feel their way. And then it all follows.
> “And if you held out a thread to it?” => “Then it’d shake hands with you,” shouts Raku, delighted. “I’ve always wanted to see that! From over there. Behind that rock.” -> end ; heal+2 ; happy+3
> Count with her for a month => Four hundred and six. You recognise them by now. The low ones are lazy, the ones after rain are quick. On the last evening Raku gives you her second-best copper wire. The best one she needs herself. -> end ; stat:perception+1 ; item:Raku’s Second-Best Wire=For shaking hands.`},
{id:'ear',stage:'price',t:'It Shakes Hands',i:'👂',p:'A field, no trees, no houses',d:'You hold out a thread.',b:`
# field
Fire into the clouds, big and hot, until the sky’s the colour of a bruise. You hold out your thread. Up there, something turns round. It’s got a face. That isn’t possible, but it’s got one, and a mane, and it sees you.
It comes much, much faster than you’d thought.
> Let go of the thread => Too late by the length of a breath. When you wake up, a hare’s sitting on your chest, and its mouth’s moving, and you can’t hear anything. The right ear comes back after a week. The left one takes two years, and it whistles when the weather changes. -> end ; hp-16 ; wound:one deaf ear|2|8 ; heal+2
> Jump into the ditch => The ditch is full of water. Water was a stupid idea. You’ve got a pattern on your back now, like a fern, and all your hair’s fallen out. It grows back. It’ll never lie flat again. -> end ; hp-18 ; wound:lightning burns|2|10 ; happy+3`},
{id:'test',stage:'test',t:'One per Storm',i:'🌩️',p:'A mountain nobody needs',d:'There’s only one try. After that the sky’s empty.',b:`
# mountain
[flop:Another storm, another mountain. The last one’s still standing, slightly offended.|A mountain that nobody needs, a storm that’s been building up for three days. You’ve climbed up opposite it. There’s only one try in a storm. After that the sky’s empty, and you are too.]
You breathe fire until you see stars. The clouds go round. It’s got its head out.
> Raise your hand, and mean the mountain -> kirin / bush ; test:ninjutsu|67
> Feel for the thread with your eyes shut -> kirin / bush ; test:chakra_control|66
# kirin
It looks at you. It looks at the mountain. You bring your hand down, and it’s as if the sky fell off its hook.
You don’t hear it. It’s too big for that. You only see, when you can see again, that there’s a very great deal of view, over there where the mountain was. In the distance, a goat’s standing on a stone, thinking things over.
> Say thank you to the sky => It rumbles once, a long way off, already on its way to somewhere else. You run down to look for the goat. She’s all right. She doesn’t want to talk about it. -> end ; learnt ; rep+6 ; happy+6 ; log:You held out your hand to a storm, and afterwards a mountain was missing.
# bush
It comes. It’s magnificent. It hits a blackberry bush, forty metres to the left, and there’s nothing left of the bush but a smell of jam.
> Sit down in the rain => The sky’s empty. It’s only rain now, quite soft. You taste one of the blackberries that landed on you. It’s warm. -> end ; flunk ; hp-8 ; happy+2`},
{id:'after',stage:'after',t:'The Dry Summer',i:'🌧️',p:'A village with a cracked well',d:'They don’t want a mountain moved. They want something harder.',b:`
# well
It hasn’t rained for four months. The village elder’s heard that you know the sky personally. “We don’t want any trouble with it,” he says. “We’d only like to ask.”
> Breathe fire into the empty sky for three days => On the third day there’s a cloud, as big as a hat. Then there’s a second one. When it rains, you catch the lightning before it reaches the roofs, and let it out over the lake, one after the other, quite gently. The children count: twenty-nine. -> end ; hp-10 ; heal+9 ; rep+6 ; line:rain={S} asked the sky for rain once, and got it.
> “I can’t promise anything” => “Nobody ever can,” says the elder. You stay a week. It rains on the last night, all by itself, and in the morning they’ve put a hat on you made of straw. It’s got horns, and a mane. -> end ; heal+8 ; happy+6 ; rep+3`}]);

L('mark',{title:'You Were Never on the Way',icon:'💫',techs:['senju_flying_thunder_god'],only:'village.konoha/blood.senju/blood.uzumaki/clan.namikaze',who:'Tobirama Senju invented it. Minato Namikaze made it famous. After that there are three people who can only do it together',toll:['hp-12','trauma+3'],
  text:'Tobirama Senju wrote a formula that makes a road disappear. You’re here, and then you’re there. There’s nothing in between, and that’s the frightening bit.'},[
{id:'late',stage:'why',t:'Four Minutes',i:'⏱️',p:'The gate, out of breath',d:'You’ve never run like that before.',b:`
# gate
You ran for nine hours. You’ve never run like that before. When you get there, it’s been over for four minutes. The tea on the watchman’s table’s still warm.
In the doorpost there’s an old kunai with three prongs. Somebody’s wrapped a strip of paper round the handle, with writing on it that you can’t read. It’s been stuck there since before you were born.
> Pull it out => It doesn’t come out. But for the time it takes to blink you’re standing on the other side of the gate, with your hand still on the handle, and you’re feeling sick. Then you’re back. The watchman hasn’t noticed anything. -> end ; trauma+3 ; keep:kunai
> Copy the writing down => You copy it on to your arm, because you’ve got no paper. You don’t wash that arm for a week. Four minutes. That’s how long it takes to boil an egg, or to be too late. -> end ; trauma+3`},
{id:'tobirama',stage:'who',t:'“Sloppy”',i:'🌊',yr:[2,32],when:'village.konoha',w:{T:'tobirama_senju'},p:'A study with very straight piles of paper',d:'He corrects your arm.',b:`
# study @T
{^T} takes your arm, reads what you’ve written on it, picks up a brush, and corrects it. “Sloppy,” he says. “With that second stroke you’d arrive without your feet.”
On his desk there’s a cup with no tea in it. He puts his hand on it. The tea’s in the kitchen, and so’s he, and now he’s back with a cup of tea. He hasn’t even moved his chair.
> “What’s in between?” => For the first time he looks at you properly. “Everybody asks how fast it is,” says {T}. “It isn’t. There’s no way there, so you can’t be fast.” He’s silent. “I’ve thought about what’s in between for eleven years. I’ve decided to be on time instead.” He clears a corner of the desk for you. It’s exactly one arm wide. -> end ; rel:tobirama_senju+7 ; keep:taught
> Write it again, neatly, on paper => You write it forty times. At thirty-nine he says “Hm.” From him, that’s practically a hug. -> end ; rel:tobirama_senju+6 ; keep:taught ; stat:chakra_control+1`},
{id:'minato',stage:'who',t:'He’s Already Got Your Bag',i:'🟡',yr:[56,62],when:'village.konoha',w:{T:'minato_namikaze'},p:'The roof of the Hokage building, then a rice field, then the roof again',d:'He asks if you’ve eaten. You have, up to now.',b:`
# roof @T
“It isn’t fast at all,” says {T}. “Everybody thinks so. Hold my sleeve.” You hold his sleeve. You’re standing in a rice field, up to your ankles. There’s a frog. “Now back,” says {T}, and there’s the roof again, and the frog’s come along.
He carries it back down himself, by the stairs, because he thinks it’s been through enough.
> “How do you know where you’ll come out?” => “I’ve left something there,” says {T}. He shows you one of his kunai, three prongs, paper round the handle. “A bit of me. That’s the real jutsu. The rest’s only going home.” He gives it to you. “This one’s for you. It means that I can come, too, if you ever need somebody.” -> end ; rel:minato_namikaze+9 ; keep:taught ; heal+5 ; item:A Three-Pronged Kunai=“It means that I can come, too.”
> Be sick into his wastepaper basket => “Kushina did that as well,” says {T}, and holds your hair back or what there is of it. “It gets better. I practised at night so that nobody would see. I once landed on the Third’s dinner table. In my pyjamas.” -> end ; rel:minato_namikaze+8 ; keep:taught ; happy+6`},
{id:'three',stage:'who',t:'One and a Half Each',i:'🛡️',yr:[63,120],when:'village.konoha&dead.minato_namikaze',p:'The guards’ room of the Hokage',d:'Genma, Raidō and Iwashi can do it. If they hold hands.',b:`
# guards
“The Fourth showed us,” says Genma, and shifts the needle in his mouth. “We were his guards. None of us can do it alone. The three of us together can.” They stand in a circle and hold hands. They’ve obviously been laughed at for that before. All three of them look at you.
You don’t laugh. They’re gone. Outside in the yard, there’s a crash and somebody swears.
> Ask them to show you which part each of them does => Genma does the mark. Raidō does the leaving. Iwashi does the arriving, and he’s the one who swears. You write down all three halves. “That’s too many halves,” says Iwashi. “Now you know what our problem is.” -> end ; keep:taught ; happy+5
> “What was he like?” => It goes quiet. “He always asked if we’d eaten,” says Raidō. “You never saw him arrive. You only noticed that you weren’t afraid any more.” Then they teach you until midnight, all three of them at the same time, and they contradict each other all along. -> end ; keep:taught ; heal+5`},
{id:'scroll',stage:'who',t:'The Second Stroke',i:'📜',p:'A reading room without windows',d:'The scroll’s sealed. The margin isn’t.',b:`
# reading
You’re allowed to look at the scroll for one hour, and under supervision. It’s the handwriting of a man who had no time for people who don’t understand things. In the margin, in a different ink, somebody’s written: “Watch the second stroke! Feet!!”
> Work out what that means => It takes you half a year, and it costs three pairs of sandals. They’re somewhere. One of them comes back in spring. It’s wet and has a small crab in it. -> end ; ryo-200 ; keep:taught ; happy+3
> Ask the archivist who wrote it => “The one before you,” says the archivist. “They all write something in the margin. It’s strictly forbidden.” He looks out of the window that isn’t there and pushes a pen across the table to you. -> end ; keep:taught ; heal+3`},
{id:'between',stage:'price',t:'What’s in Between',i:'🕳️',p:'Nowhere',d:'You’ve left. You haven’t arrived.',b:`
# nowhere
You throw the kunai, you leave, and you don’t arrive.
There isn’t anything here. It isn’t dark, dark would be something. You haven’t got any feet. You try to remember what you were called, and it takes much too long. Somewhere, there’s a mark that’s got a bit of you in it. You’ve got to want to go there. But to whom?
> To the one who’s waiting with dinner => There’s a smell of onions. That’s all, onions, in butter. You go after it as you’d go after a rope. Then you’re lying on your own kitchen floor, and nine days have gone by. You eat for an hour without a word. Since then you’ve put your marks only where somebody is. -> end ; hp-14 ; trauma+4 ; heal+5 ; keep:onions
> To yourself. You’ve still got things to do => You make it. You’re lying in the grass, with everything on, feet as well. Your hair’s got a white streak that wasn’t there this morning. You don’t throw the kunai again until winter. -> end ; hp-10 ; trauma+6`},
{id:'test',stage:'test',t:'The Falling Stone',i:'🪨',p:'A gorge, two kunai, one egg',d:'It has to be in between, and there isn’t anything in between.',b:`
# gorge
[flop:They’ve brought a new egg. The old one’s still on the wall of the gorge.|A kunai on this side of the gorge, a kunai on the other. Above it hangs a boulder on a rope, and under it, on a small velvet cushion, there’s an egg. When the rope’s been cut you’ve got one second and a bit. You need four to run there.]
“Ready?” calls somebody. You’re not. The knife’s already on its way.
> Don’t think of the way -> there / late ; test:speed|68
> Think of the mark as somebody’s hand -> there / late ; test:chakra_control|67
# there
You’re not fast. You simply aren’t here any more. The boulder comes down with a crash, the whole gorge is full of dust, and on the other side you’re sitting on a stone with an egg in your hand. It’s still warm.
Nobody saw anything. That’s how you can tell that it was right.
> Boil the egg => It takes four minutes. You look at the clock the whole time. Four minutes. That won’t happen to you again. -> end ; learnt ; heal+6 ; rep+6 ; log:You were here, and then you were there, and the egg was still warm.
# late
You do arrive. You arrive under the boulder, a hand’s breadth away, with a cushion on your head and egg down your neck.
> Crawl out => “One second and a bit!” calls somebody from above. “You needed two!” That’s two less than running. You wipe the egg out of your ear, and feel almost cheerful. -> end ; flunk ; hp-9 ; happy+1`},
{id:'after',stage:'after',t:'On Time',i:'🏮',w:{M:'friend'},p:'A road, in the rain',d:'{^M} has got one of your kunai in {M.his} bag. {^M.he} thinks it’s for opening tins.',b:`
# road @M
You’re at dinner. You’ve got the chopsticks halfway to your mouth, when something pulls at you, very faintly, far away in the south. {^M} has grabbed {M.his} bag. All of it, with both arms.
You’re standing in the rain, in your slippers. There are five of them. {^M} is on the ground, and staring at you.
> “Have you eaten?” => It doesn’t take long. Then you take {M} by the sleeve, and you’re both sitting at the table, dripping, and your rice is still steaming. You were gone for two minutes. {^M} looks at the chopsticks in your hand. -> end ; bond:M+15 ; heal+10 ; deed:me saved M=you came in your slippers ; line:slippers={S} once saved {M} in slippers, between two bites of rice.
> Say nothing, and stand in front of {M} => They look at your slippers. They look at the kunai with the three prongs. One of them’s old enough. “Run,” he says to the others, and they do. {^M} laughs so much that {M.he} has to sit down again in the mud. -> end ; bond:M+14 ; happy+8 ; rep+4 ; deed:me saved M=they saw the kunai and ran`},
{id:'after2',stage:'after',t:'A Mark in Every Kitchen',i:'🏠',p:'Through all the streets, one evening',d:'You’ve got a bag full of small strips of paper.',b:`
# street
You go from door to door with a bag full of small strips of paper. One for under the kitchen table, you say. If something happens, put your hand on it. The baker’s is behind the flour. The old teacher puts hers on the wall and hangs a picture over it.
> Do the last street as well => At night you lie awake, and feel them all, sixty small lights in the dark. You could be with any of them before they’ve finished shouting. You sleep better than you have for years. -> end ; heal+10 ; rep+5 ; line:kitchens=There’s still a strip of paper with {S}’s writing on it in many a kitchen.
> Eat something in every kitchen => By the ninth house you can’t any more. By the fourteenth you’ve been told eleven secrets. In the end you go home on foot. It takes ages, and it’s a lovely evening. -> end ; heal+8 ; happy+8 ; rep+3`}]);

L('hundred',{title:'A Hundred',icon:'💠',techs:['senju_strength_of_hundred'],when:'stat.chakra_control.60',lack:'you need chakra control 60',who:'Tsunade has it. Mito Uzumaki had a mark on her forehead as well, and never said what she kept in it',toll:['hp-10','happy-5'],
  text:'You put a little chakra aside. Every day. You do it for years, and tell nobody. In the end there’s a small blue diamond on your forehead, and everything’s in there.'},[
{id:'empty',stage:'why',t:'Empty',i:'🪫',p:'The road back from the front',d:'There was one more. You’d already used it all.',b:`
# road
Forty wounded, and you’ve got enough in you for thirty-nine. You did the sums at noon. You did them again at four. In the evening you’re kneeling next to the fortieth, and your hands are as dark as anybody else’s.
> Carry him => You carry him for eleven kilometres to somebody who’s still got light in her hands. He lives, just about. The whole way, you’re thinking of all the days when you had too much and simply went to bed. -> end ; hp-10 ; rep+2 ; trauma+2
> Hold his hand and count => He makes it. It’s a matter of luck, and you never want to have to do with luck again. -> end ; trauma+3`},
{id:'mito',stage:'who',t:'Sweets in the Drawer',i:'🍬',yr:[2,48],when:'village.konoha',w:{T:'mito_uzumaki'},p:'A house with a big garden',d:'She’s the most dangerous person in the village. She’s pouring tea.',b:`
# garden @T
{^T} has got a small mark on her forehead, and behind it there’s more than in the rest of the village put together. She’s cutting the crusts off a sandwich. “How long have you got?” she asks. “My husband never had any time. He had trees.”
> “As long as it takes” => “Three years,” says {T}. “Every day. When you’re ill as well. When you’re in love as well. That’s when people forget it.” She puts one finger on your forehead, and it’s as if somebody had opened a very small drawer. “There. Now put something in.” -> end ; rel:mito_uzumaki+7
> Eat the sandwich => “Good,” says {T}. “First you’ve got to have something, and then you can put some aside. My granddaughter doesn’t understand that. She bets.” She laughs so that the mark crinkles. You leave with your pockets full of sweets, and an exercise you’ll be doing for years. -> end ; rel:mito_uzumaki+8 ; happy+4`},
{id:'tsunade',stage:'who',t:'Her One Good Bet',i:'🎰',w:{T:'tsunade_senju'},p:'Wherever there’s a slot machine',d:'She’s got fifty years on you, and looks as if it were five.',b:`
# machine @T
“I’m the unluckiest person in the Five Nations,” says {T}, and puts another coin in. “I’ve never saved up anything in my life, except this.” She taps the diamond on her forehead. The machine flashes. She’s won. She turns quite pale. “Oh no. Something terrible’s going to happen.”
What’s happening is you.
> “Teach me to save” => “It’s boring,” says {T}. “It’s so boring that nobody’s stolen it from me in all these years. A bit every day, to the same place, and it’s never allowed to spill. If you’re angry, it spills. If you cry, it spills.” She looks at you. “I had to start again eleven times. Guess why.” -> end ; rel:tsunade_senju+7
> Bet her that you’ll manage it => She takes the bet. Everybody around you puts their money on you at once. {^T} looks along the row of coins and sighs. “Then I’ll have to teach you properly,” she says. “I’m good at losing. But not on purpose.” -> end ; rel:tsunade_senju+8 ; ryo+300 ; happy+4`},
{id:'jar',stage:'who',t:'The Jar',i:'🏺',p:'A temple with a very long staircase',d:'The monk carries one cup of water up it a day.',b:`
# stairs
Four hundred steps. At the top there’s a jar as tall as a man, and it’s full to the brim. The monk’s name is Jun, he’s seventy-two, and he’s carried a cup of water up here every morning since he was nineteen. “What’s it for?” you ask.
“There was a fire once,” says Jun. “In my thirty-first year. It was enough.” He tips his cup in. Not a drop goes over. “Now I’m doing it again.”
> Carry a cup up => You carry one up every morning for a month. On the last day you notice that you’ve been doing it with chakra as well, for a while now: one cup, always to the same place, behind your forehead. It’s not even been difficult. It’s only been every day. -> end ; heal+4 ; stat:stamina+1
> “What if it spills?” => “Then you’ll be sad,” says Jun, “and it’ll be tomorrow, and you’ll take the cup.” You sit at the top with him for a long time. You can see four villages from there. In the third one there’s a new roof. -> end ; heal+5`},
{id:'years',stage:'price',t:'The Eleven Hundredth Day',i:'📆',p:'Every day',d:'You’re tired. You’re always a little tired now.',b:`
# days
A bit goes behind your forehead every day, and it’s missing everywhere else. You’re cold in summer. You’re asleep by eight. You’ve missed three festivals and somebody’s wedding, and when they ask you say that you’re saving up. “What for?” they ask. You don’t know that yourself. That’s how it works.
Then somebody gets hurt right in front of you, badly, and you’ve got nothing in your hands. Except for that. The whole of it. Three years.
> Use it => Of course you use it. It takes one second, and three years are gone. Somebody opens his eyes and asks what’s for dinner. In the evening you sit on the edge of the bed, look at the wall for a while, and put the first bit aside again. -> end ; heal+8 ; hp-10 ; rep+3 ; happy-3
> Find another way => You find one. It’s with your bare hands, with a belt and a wooden spoon, and it takes until four in the morning. He lives, and he’ll limp. You’ve still got your three years. You look at him limping, and you can’t say whether that was right. -> end ; trauma+6 ; hp-6`},
{id:'test',stage:'test',t:'Not a Drop Over',i:'💠',p:'A quiet room, a bowl, a mirror',d:'It’s full. Now it’s got to be shut.',b:`
# mirror
[flop:The bowl’s got a new crack, and the mirror’s a new one. You sit down again. It’s tomorrow.|There’s so much behind your forehead that you can hear it. It wants to go everywhere at once. You’ve got to fold it up until it’s as small as a grain of rice, and then shut it, and it’s only allowed to open when you say so.]
In front of you there’s a bowl of water. As long as it’s quite smooth, everything’s all right.
> Fold it, and fold it again -> diamond / spill ; test:chakra_control|70
> Think of nothing you’re angry about -> diamond / spill ; test:willpower|67
# diamond
Smaller. Smaller. The water’s smooth. A fly lands on the edge of the bowl and drinks. Then it goes click, behind your forehead, like the lid of a very well-made box.
In the mirror there’s somebody with a small blue diamond on the forehead. You look tired, and happy, and you’ve got some rice on your chin.
> Open it, just for a moment => Black lines run over your skin like ink in water, and nothing hurts any more. Not even the old things. You put out one finger and tap on the table. It’s not a table any longer. Then you shut it again. It’s going to be needed. -> end ; learnt ; heal+6 ; rep+5 ; log:After years of putting a little aside there was a small blue diamond on your forehead.
# spill
A ring runs through the water. Then the bowl jumps, the window goes, and everything you’ve saved up for a year runs out over the floor and into the street. All the geraniums in the neighbourhood are two metres tall the next morning.
> Fetch a broom => The neighbours are delighted. You’re not. You sweep up, you go to bed, and in the morning you put something aside. -> end ; flunk ; hp-7`},
{id:'after',stage:'after',t:'The Forty-First',i:'🌅',p:'The road back from the front, once more',d:'You’ve done the sums at noon.',b:`
# road
Forty wounded, and you’ve got enough for thirty-nine. You did the sums at noon. You did them again at four. And in the evening you kneel down next to the fortieth, and you smile at him, and he doesn’t know why.
> Open it => Black lines, quite calm, down to your fingertips. The fortieth, and the forty-first, whom nobody had told you about. And the donkey. When you’ve finished, the sun’s going down and the entire road’s sitting in the grass eating. -> end ; heal+12 ; rep+6 ; line:diamond={S} put a little aside every day, and in the evening it was enough for everybody. And the donkey.
> Leave it shut. You find that you can manage without => You’ve got better in all those years, simply by practising. It’s enough. It’s only just enough. You touch your forehead, and it’s still there, and you put the bit for today with it. -> end ; heal+9 ; happy+6 ; rep+4`}]);

L('reaper',{title:'The One Behind You',icon:'👹',techs:['uzumaki_reaper_death_seal','sarutobi_reaper_pact'],only:'village.konoha/blood.uzumaki/blood.sarutobi',when:'stat.willpower.55',lack:'you need willpower 55',who:'Hiruzen Sarutobi and Minato Namikaze know it. The Uzumaki made it',toll:['trauma+8'],
  text:'There’s a seal that calls the Reaper. He’ll take whatever you put in front of him, and in a fight he takes the one who called him as well: you win, and you die. Only with salt, a circle and plenty of time can the bargain be cut short.'},[
{id:'mask',stage:'why',t:'The Empty Hook',i:'🎭',p:'An old temple in the forest outside the village',d:'Twenty-seven masks hang there. You count twenty-eight.',b:`
# masks
The Uzumaki hung their masks here, each on its own hook. Children dare each other to go in. You aren’t a child any more, you’re only sheltering from the rain. You count the masks because there’s nothing else to do. Twenty-seven. You count again. Twenty-eight.
One of them’s got a knife between its teeth. When you look again, it’s an empty hook.
> “Who are you?” => It’s a long time before you’re warm again. You didn’t hear an answer, only that somebody very big was thinking it over. In the night you know what you want to ask him for: not for yourself. There are things in this world that can’t be killed. He could take them along. -> end ; trauma+4 ; keep:asked
> Bow to the hook, and leave in the rain => You catch a cold. On the third day of the fever you know the seal, all of it, except for the last sign. Somebody’s left that out on purpose. That’s practically polite. -> end ; hp-8 ; trauma+3`},
{id:'hiruzen',stage:'who',t:'The Third Lights His Pipe',i:'🚬',yr:[36,75],when:'village.konoha',w:{T:'hiruzen_sarutobi'},p:'The Hokage’s office, late',d:'He shuts the window first. Then the curtains.',b:`
# office @T
{^T} has known the scroll for longer than you’ve been alive. He’s silent for a whole pipe. “I’ve never used it,” he says. “I’ve practised it every year. Up to the last sign. It’s like keeping your will in good order.”
> “What happens at the last sign?” => “He puts his hand through you,” says {T}, “and takes hold of the other one. And then he wants to be paid.” [year.63:“Minato paid. For all of us. I should have been the one.” It’s a while before he goes on.|He looks at the pipe.] “There’s a way to cut the bargain short, so that he only gets a piece. I’ll show it to you. Not because I like you. Because I’d like to keep you.” -> end ; rel:hiruzen_sarutobi+6 ; trauma+2 ; keep:taught
> “Why do you keep it, then?” => “So that nobody has to find it,” says {T}. “Whoever finds things like that is in a hurry.” He looks at you over his glasses, the way a grandfather does. “You’re not in a hurry, are you?” It takes a whole winter before he believes you. -> end ; rel:hiruzen_sarutobi+7 ; keep:taught`},
{id:'minato',stage:'who',t:'Kushina’s Shelf',i:'📕',yr:[56,62],when:'village.konoha',w:{T:'minato_namikaze'},p:'A flat with too many books in it',d:'He got it from his wife’s family. He isn’t comfortable with it.',b:`
# flat @T
“It’s from Kushina’s family,” says {T}. He’s got the scroll in his lap and he hasn’t opened it. From the kitchen somebody’s calling that there’s ramen, you know, and that she’s not calling twice. She calls six times.
“I’ve worked it out to the end,” he says quietly. “I hope that I’ll never need it. But I’d rather know what I’d be giving.” He looks towards the kitchen. “I know it quite exactly.”
> “Can one stop him earlier?” => He draws it for you on the back of a shopping list: a second seal, very small, tucked into the first. “He only gets the hand, then. Not the whole of you. I think. Nobody’s tried it.” He folds up the list. It says “eggs” on the other side. -> end ; rel:minato_namikaze+7 ; keep:taught
> Go and eat ramen first => You eat ramen. {^T} laughs, she tells the story about the toad, and for two hours there’s no scroll in the world. Afterwards he shows it to you, and now you’ve understood what the price is. -> end ; rel:minato_namikaze+8 ; heal+4 ; trauma+2 ; keep:taught`},
{id:'nun',stage:'who',t:'The Last Page of the Temple Book',i:'📿',p:'What’s left of an Uzumaki temple, by the sea',d:'The sea’s taken most of it. She stayed.',b:`
# sea
One wall’s still standing, and behind it lives a nun with white hair that used to be red. “They always come when it rains,” she says. She’s got the temple book, and the last page is missing. “I ate it,” says the nun. “When the ships came. I wasn’t going to let them have it.”
> “Do you still know what it said?” => “I’ve got it by heart. And by stomach,” she says, and laughs until she coughs. She draws it in the wet sand, and every wave takes a bit away. You’ve got to learn it faster than the sea can wipe it out. -> end ; keep:taught ; heal+2
> Stay, and build up the second wall => You need a month for the wall. She never says thank you. On the last evening she says: “He isn’t evil, you know. He’s only got a job. Always leave him something for his trouble, but never the thing he asks for.” And then she shows you the sign. -> end ; keep:taught ; hp-4 ; heal+4`},
{id:'hand',stage:'price',t:'He Wants to Be Paid',i:'🥶',p:'A room with no mirrors in it',d:'You’ve taken all the mirrors down. It doesn’t help.',b:`
# room
You make all the signs but the last one, as you do every day. This time it gets cold. You don’t turn round. He’s behind you, very big, with prayer beads, and he’s got plenty of time. You feel how he looks over your shoulder, like somebody reading along.
He’s come for nothing. Somebody’s got to pay him for the journey.
> Give him a memory => You look for one that he’ll like. You give him an afternoon: summer, the river, you were nine. You know that you gave him that. You know it was a good one. You don’t know anything else about it any more. He’s gone. -> end ; trauma+6 ; happy-8 ; keep:river
> Give him your warmth => He’s modest. He only takes it out of your left hand. It’s cold from then on, in summer as well. Children like it if they’ve got a fever. -> end ; hp-14 ; wound:a cold left hand|3|8 ; trauma+3 ; keep:cold`},
{id:'test',stage:'test',t:'The Last Sign',i:'⛩️',p:'A circle of salt, midnight',d:'Something’s been let out that shouldn’t be out.',b:`
# circle
[flop:The salt’s been swept up and strewn again. It’s back in the circle. It remembers you.|Somebody dug up something in the hills that had been lying there for four hundred years with good reason. It’s got too many arms, and it can’t be killed: they’ve tried. Now it’s standing in a circle of salt, and the salt’s turning grey.]
You make the signs. All of them. It gets cold.
> Hold him to the bargain -> sealed / loose ; test:willpower|70
> Set the second, small seal in time -> sealed / loose ; test:chakra_control|67
# sealed
An arm goes through your chest. It doesn’t hurt. It’s only very strange, like a draught in a house that you thought had no windows. He takes hold of the thing, and it screams in a language nobody speaks any more. Then the knife. Then you set the small seal, and he stops.
He bends down to you. You can see your face in his teeth. And he nods, like one craftsman to another, and he’s gone.
> Breathe => The salt’s white again. You put your hand on your chest, and everything’s still there. Nearly everything. In a fight there’s no salt, and no time for the small seal. You both know what he’ll take then. -> end ; learnt ; rep+6 ; trauma+4 ; hp-10 ; log:You called the Reaper, and he only got what he’d been promised.
# loose
Your hand shakes at the last sign. He looks at it. He waits. And you can’t.
> Run, and let the others lay new salt => They lay new salt for four hours. Nobody’s angry with you. “I’d have been worried otherwise,” says the oldest one of them, and gives you his coat. -> end ; flunk ; trauma+4 ; hp-6`},
{id:'after',stage:'after',t:'Twenty-Eight',i:'🎐',p:'The mask temple, in good weather',d:'You’ve brought something along for him.',b:`
# masks
You count. Twenty-eight. The one with the knife between its teeth is hanging on its hook as if it had never been anywhere else. You’ve brought sake and a rice cake, because the nun was right: he’s got a job.
[river:There’s a river near here. You’ve been told that you used to swim there when you were nine.|Your left hand’s cold, as always.]
> Sit with him for a while => You tell him about the day, what the weather was like, who’s had a baby. When you get up, the rice cake’s gone. [river:In its place lies a flat, smooth stone, the kind you find in rivers. You put it in your pocket. It’s warm.|In its place there’s a glove. It’s knitted, very badly, by somebody with enormous hands.] -> end ; heal+12 ; line:reaper={S} brought the Reaper a rice cake every year, and he always ate it.
> Dust all the other masks as well => It takes all day. When you get to the last one, you could swear that it’s holding still for you. -> end ; heal+9 ; happy+4`}]);

L('coffin',{title:'Who Would You Fetch?',icon:'⚰️',techs:['sg_edo','senju_edo_tensei'],only:'village.konoha/blood.senju/met.orochimaru',when:'stat.intelligence.60&level.55',lack:'you need intelligence 60 and level 55',who:'Tobirama Senju invented it and was sorry. Orochimaru isn’t sorry about anything',toll:['trauma+10','rep-10'],
  text:'Impure World Reincarnation: a coffin comes up out of the ground, and there’s somebody in it. It’s forbidden. You’ll find out why, one chapter at a time.'},[
{id:'question',stage:'why',t:'One Question',i:'🪦',p:'The cemetery, a weekday',d:'You’ve still got something to ask.',b:`
# grave
There’s somebody lying here whom you’d like to ask just one question. It isn’t even a big one. You’ve had it for years, it goes to bed with you, and gets up with you. The stone’s wet. It’s very bad at answering.
You’ve heard that there’s a scroll.
> Ask the stone all the same => You ask. A blackbird answers, but it’s talking about something else. On the way home you walk past the archive, and stop, and look at the window for a while. -> end ; trauma+3 ; keep:question
> “It’s for the war,” you tell yourself => It’s a good reason. Nobody’d have to die any more, only the dead. You say it to yourself three times on the way home. By the third time it sounds quite sensible. -> end ; trauma+2`},
{id:'tobirama',stage:'who',t:'The Page He Glued Together',i:'📚',yr:[4,32],when:'village.konoha',w:{T:'tobirama_senju'},p:'His study. He’s standing in front of the shelf',d:'He’s standing in front of it as if it were a dog that bites.',b:`
# study @T
“No,” says {T}. Then he shuts the door from the inside, and that isn’t what people do who mean no. “I was twenty. Two of my brothers were dead. I thought it was a problem, and that problems can be solved.”
“And?”
“I solved it,” says {T}.
> “Whom did you fetch first?” => It’s a very long silence. “Itama,” he says. “He was seven. He asked me why I was so tall.” He takes the scroll off the shelf and he doesn’t give it to you, he holds it out to you, and that’s a difference. “If you still want it, after that, then I’d better be standing next to you.” -> end ; rel:tobirama_senju+6 ; trauma+5 ; keep:taught
> Take the scroll without a word => He doesn’t let go of it at once. “There’s a price in there,” says {T}. “I didn’t hide it. I only wrote it very small.” He explains every line to you, without any feeling in his voice at all, and he washes his hands afterwards for a long time. -> end ; rel:tobirama_senju+4 ; trauma+3 ; keep:taught`},
{id:'orochimaru',stage:'who',t:'He’s Delighted',i:'🐍',yr:[45,120],when:'met.orochimaru',w:{T:'orochimaru'},p:'A cellar. It’s always a cellar',d:'He’s made room for you before you’ve asked.',b:`
# cellar @T
“How lovely,” says {T}. “Somebody with a question.” He’s got two chairs. One’s been standing ready, it seems. “Everybody else comes because they want to win. You’ve lost somebody.” He leans forward. “I had parents, too, you know. I found a white snake’s skin next to their grave when I was small. I’ve been looking for the right question ever since.”
> “Did you fetch them?” => For a moment there’s nothing in his face at all. No smile, nothing. “I’ve got the coffins ready,” says {T}. “I’ve never opened them. Isn’t that funny?” Then he smiles again, and teaches you. He’s a very good teacher. You feel sick the whole time. -> end ; rel:orochimaru+6 ; trauma+4 ; keep:taught
> Sit on the floor => “Careful,” he says. “Clever.” He throws the scroll on to your lap as if it were nothing. “It’s only honest, this jutsu. It says what it costs, straight away. Your village never does.” The worst thing about it is that you’ll think of that sentence quite often. -> end ; rel:orochimaru+4 ; trauma+4 ; keep:taught ; rep-3`},
{id:'archive',stage:'who',t:'Page Sixteen',i:'🗄️',p:'The forbidden shelf, with a lantern',d:'Nobody gave you permission. Nobody stopped you either.',b:`
# shelf
It’s an ugly scroll. It’s written very clearly, that’s what is ugly about it: step one, step two, like a recipe for soup. On page sixteen two pages are glued together. Somebody did it carefully, with rice paste, and wrote on it: “Please don’t.” It’s signed with a T.
> Hold them over steam => Page seventeen’s about the price. You read it once. Then you put the lantern out and sit in the dark, because you don’t want the scroll to see your face. -> end ; trauma+5 ; keep:taught
> Leave them glued, and read around them => It’s possible. You can work out what must be on them, from everything that’s missing. It’s about as big as a person. -> end ; trauma+4 ; keep:taught`},
{id:'body',stage:'price',t:'As Big as a Person',i:'🩶',p:'The prison, then the hospital',d:'The dead need somebody to come back in.',b:`
# price
That’s what is on page seventeen. The dead need somebody to come back in. A living person. Tobirama used prisoners of war. Orochimaru didn’t ask.
The governor of the prison’s got somebody who’ll be executed in the morning. In the hospital there’s old Commander Hatsue, who’ll be dead before that. She’s heard about you. “Take me,” she says. “I was never any use at lying around.”
> Hatsue, if she’s sure => “Do I have to sign something?” she asks. You sit with her until four, and she tells you about the Second and what a terrible dancer he was. When it’s over it isn’t like the scroll says. It’s only very quiet. You bury her ash with every honour there is. You’ll never tell anybody that she patted your hand while you did it. -> end ; trauma+9 ; heal+3 ; keep:hatsue
> The man from the prison => He’s killed four people. You’ve got it in writing. He’s got a hole in his sock, and he asks you what time it is. It’s all quite legal. You go home and take off your shoes, and you put them outside the door. It’s got nothing to do with the shoes. -> end ; trauma+13 ; rep-12 ; keep:prisoner`},
{id:'test',stage:'test',t:'It Knocks',i:'⚰️',p:'A clearing, no moon',d:'You’ve written the name on the paper. It’s only one word.',b:`
# clearing
[flop:The ground here hasn’t closed properly since last time. Nothing grows on it. You take a different place.|One coffin. One name on one strip of paper. You put your hands on the ground.] It comes up slowly, with earth on it, like something that’d rather not.
Whoever’s in there will do what you say. That’s the point of it. If you lose your grip, though, they’ll do what the jutsu says, and it only knows one thing.
> Hold the thread, whatever’s looking at you -> open / shut ; test:chakra_control|70
> Say sorry before you open it -> open / shut ; test:willpower|68
# open
The lid falls off. It’s somebody who died before the villages were built, a great name out of the history books. He looks at his hands, and there are cracks in them. He looks at you.
“Is the war over?” he asks.
> “Yes” => It’s a lie. He looks at you for a long time. “Then why am I here?” he says. He goes back in by himself, quite carefully, and pulls the lid shut from the inside. You can do it now. You sit there until it gets light. -> end ; learnt ; trauma+6 ; rep-3 ; log:A coffin came up out of the ground, and somebody in it asked you if the war was over.
> “No. That’s why” => He nods. He’s been a soldier. “Then say what’s to be done,” he says, and stands there and waits, polite and grey, and the grass goes brown around his feet. You send him back. Your hands don’t shake until later. -> end ; learnt ; trauma+7 ; rep-3 ; log:You fetched somebody back, and he was polite about it.
# shut
The lid moves by a finger’s breadth. A hand comes out, and it isn’t the one you called. You throw everything you’ve got on top of it, your knees, your back, all your weight, and you shout the wrong seal, and the right one, until it sinks.
> Lie there on the cold ground => In the end it’s only grass. Something’s knocking under it, for a long time, and then it isn’t any longer. -> end ; flunk ; hp-14 ; trauma+6`},
{id:'after',stage:'after',t:'The Question',i:'🌫️',p:'The cemetery, a weekday',d:'You could, now.',b:`
# grave
The stone’s wet again. You’ve got the strip of paper in your pocket, with the name on it. You could, now. It would take one minute. There’d be a coffin, and the lid would come off, and there’d be that face, with cracks in it, and you’d ask, and they’d have to answer. They’d have to. That’s the point of it.
[hatsue:“I was never any use at lying around,” old Hatsue said. She patted your hand.|“What time is it?” the man asked. You’d looked at the clock. You’d actually looked.]
> Eat the paper => It tastes of ink. You sit down on the grass and tell the stone about your week. And in the middle of a sentence about the weather you’ve got the answer. You’ve had it for years. It was only that you’d have liked to hear it. -> end ; heal+14 ; line:coffin={S} could have fetched anybody back, and ate the paper instead.
> Put it back into your pocket => Not today. You go home. It rustles at every step. -> end ; trauma+4 ; heal+3 ; happy-3`}]);

L('flame',{title:'Forty People and One Breath',icon:'🌋',techs:['lib_fire_majestic_destroyer_flame'],who:'Madara Uchiha can do it. Whoever wants to stop it has to bring a lot of people and a lot of water',toll:['wound:scorched lungs|2|10'],
  text:'It’s only breath. One single breath, but it’s as wide as a battlefield. Most people have got a sneeze in them, and take it for a dragon.'},[
{id:'wide',stage:'why',t:'Too Wide',i:'🌊',p:'A plain, morning',d:'It’s a good fireball. It’s got edges.',b:`
# plain
Your fireball’s as big as a house. You’re quite proud of it. The other ones look at it coming, take two steps to the side, and let it go by, like a cart. One of them even waves.
> Do it again => The house rolls past. They take two steps to the other side. In the evening you sit by the stream and breathe on a stone, and think about what’s got no side. -> end ; hp-4 ; happy-2
> Wave back => It’s only fair. But that night you can’t sleep. A sunrise, you think. Nobody’s ever stepped aside for a sunrise. -> end ; happy+2 ; heal+1`},
{id:'itachi',stage:'who',t:'He Speaks Very Quietly',i:'🐦‍⬛',yr:[72,78],when:'met.itachi_uchiha',w:{T:'itachi_uchiha'},p:'A tea house by the road, in the rain',d:'You ought to call somebody. You sit down.',b:`
# tea @T
You ought to call somebody. There’s a bounty on him that would buy a street. {^T} has ordered dango for two. “You’re breathing with your shoulders,” he says. “One can hear it.”
> “Why are you telling me that?” => “Because otherwise you’ll burn the village down one day by accident,” says {T}. “I’d be sorry about that.” He puts one finger under your ribs. “From here. As if you wanted to put something out, and not to light it.” Then there’s only a crow on the bench, and it’s taken the last dango. -> end ; rel:itachi_uchiha+5 ; heal+2
> Eat the dango and breathe from lower down => He nods, barely. It’s a while before he coughs, and puts away the handkerchief quickly. “Practise by the water,” says {T}. “And don’t think of anybody while you’re doing it.” It’s the saddest advice you’ve ever been given. -> end ; rel:itachi_uchiha+6 ; trauma+1`},
{id:'madara',stage:'who',t:'Breathe Out',i:'🪭',yr:[-14,-1],w:{T:'madara_uchiha'},p:'A ridge above the enemy’s camp',d:'He yawns first.',b:`
# ridge @T
There are four hundred of them down there, and they’re just having breakfast. {^T} yawns. Then he breathes out, and there isn’t a morning any more.
Forty people on the other side throw up a wall of water, all at once. It holds. When the steam’s gone, {T} is looking at the forty with something like respect. “They practised that,” he says. “Together. We’d never manage that.”
> “How big is your lung?” => “Ordinary,” says {T}. “It isn’t the lung. You all breathe out as if it had to last. I breathe out as if it were the last time.” He gives you his water bottle. “Drink first. That’s the part nobody writes down.” -> end ; rel:madara_uchiha+6
> “Could you teach the forty something, too?” => It’s quiet. “That’s a question for my old friend,” says {T}. He nearly smiles. He turns away and shows you, with his back to you, how to stand. -> end ; rel:madara_uchiha+7 ; heal+2`},
{id:'glassblower',stage:'who',t:'The Bass',i:'🎶',p:'A temple choir, evening rehearsal',d:'He can hold one note for as long as it takes to boil rice.',b:`
# choir
“Fire?” says Brother Daizen. “I don’t know anything about that. But breath I know something about.” He sings the lowest note in the world. The bell above you begins to hum along. A cat gets up and leaves. When he’s finished, the rice is done.
> Sing with him => You sound like a goose. For a whole winter you sound like a goose, every evening, between eleven monks. In spring you’re holding a note, and you notice that the others have stopped a while ago, and that they’re listening. -> end ; heal+4 ; happy+4 ; stat:stamina+1
> “Where do you get it from?” => “I don’t get it from anywhere,” says Daizen, surprised. “I only stop holding on to it.” You breathe out until there’s nothing left, and then you go on. There’s a whole cellar down there. -> end ; heal+4`},
{id:'lungs',stage:'price',t:'It Tastes of Iron',i:'😮‍💨',p:'A quarry, then a bed by the window',d:'You’ve got the breath. The breath has got you.',b:`
# quarry
It works. For four seconds it’s as wide as the quarry and as white as milk. In the fifth one you breathe in.
Nobody’d told you that. You’re not allowed to breathe in. Everybody who knows it thinks that everybody knows it.
> Crawl to the water => You make it to the water. You lie by the window for a month and whistle when you breathe, like a kettle. The nurse says you’re in A minor. You’ll be coughing for two winters. -> end ; hp-16 ; wound:scorched lungs|2|10
> Breathe out what’s left, all of it => You breathe out and out and out until everything goes black. That’s what saves you. When you wake up, the quarry’s got a new floor, and someone’s written on a board next to your bed: DON’T BREATHE IN! You hang it over your door later. -> end ; hp-13 ; wound:a burned throat|2|8 ; happy+2`},
{id:'test',stage:'test',t:'Against Forty',i:'🌅',p:'A dry lake',d:'They’ve found forty volunteers. That took a while.',b:`
# lake
[flop:The forty have practised in the meantime. They’ve even got a song now.|Forty people with water, in two rows. They’ve done nothing but this for a week. “It only counts if we have to take a step back,” says the woman in the middle. She doesn’t look like somebody who takes steps back.]
You drink first. A whole bottle. Then you let go of everything.
> As if it were the last time -> dawn / sneeze ; test:ninjutsu|69
> From the cellar, very slowly -> dawn / sneeze ; test:stamina|66
# dawn
It hasn’t got any edges. It’s simply getting light, from one side of the lake to the other. Then the water comes up to meet it, a whole wall, and for one long, long breath the two of them stand there and lean against each other.
You’ve still got some left. You hadn’t known that.
The woman in the middle takes a step back.
> Don’t breathe in => You shut your mouth, and count to ten. The steam rains down on all forty-one of you, quite warm. “Again?” asks somebody. “NO,” say forty people. -> end ; learnt ; rep+5 ; happy+6 ; log:Forty people held against your breath, and the one in the middle took a step back.
# sneeze
It gets as wide as a street. As wide as two. Then there’s dust in your nose.
> “Excuse me” => “Bless you!” shout forty people. It’s a good-natured lot. You’ve got no eyebrows any more, and neither have the first row. -> end ; flunk ; hp-9 ; happy+1`},
{id:'after',stage:'after',t:'The Forest Fire',i:'🌲',p:'A ridge in August',d:'It’s coming from three sides. They’ve called you.',b:`
# ridge
The forest’s been burning for four days, and it’s coming up the hill on three sides. In the valley behind you there are six villages. The forty with the water are there. They’re grey in the face. “We can’t stop that,” says the woman in the middle. “It’s too wide.” Then she looks at you. “You’re an idiot,” she says. “I know. But could you?”
> Burn a strip before it gets here => It’s fire against fire. You breathe a line along the ridge, eleven kilometres of it, as if with a ruler. The big one comes, finds nothing more to eat, looks at you, and lies down. The forty carry you down the hill, singing. It’s the song about you. -> end ; hp-14 ; heal+10 ; rep+7 ; line:ridge={S} stopped a burning forest with fire. The six villages still sing about it, badly.
> “Only if you stand next to me” => You breathe, and they hold. You do it together, metre by metre, all night. In the morning nobody knows any more where the one stopped and the other began. -> end ; hp-10 ; heal+11 ; rep+6 ; happy+5`}]);

L('needle',{title:'What the Two of Them Never Finished',icon:'🌀',techs:['wind_rasenshuriken'],who:'Minato couldn’t do it, and neither could Jiraiya. Kakashi knows how far they got',toll:['wound:a torn-up arm|3|14'],
  text:'The Rasengan’s only half a jutsu. The Fourth wanted to put his nature into it, and never managed. It’s like looking left and right at the same time.'},[
{id:'half',stage:'why',t:'Something Missing',i:'🎈',p:'A roof, at night, with a balloon',d:'It’s round, it’s blue, it’s perfect. It isn’t finished.',b:`
# roof
It’s turning on your palm, round and blue and quiet. You’ve been able to do it for years. Tonight there’s wind. A leaf blows into it, and for a blink there’s a ring round it, thin as a hair, with a noise like a very small bell. Then the leaf isn’t there any more. Neither’s the chimney.
> Look for another leaf => You use up the whole tree. By morning your landlord’s standing there in his nightshirt, looking at the place where the chimney was. You pay for the chimney. You keep humming that sound. -> end ; ryo-300 ; happy+4
> Write it down before you forget it => You write: wind, ring, bell, chimney. Underneath it: left AND right. You don’t know why you’ve written that. It turns out to be the most important line. -> end ; stat:chakra_control+1`},
{id:'kakashi',stage:'who',t:'Page a Hundred and Twelve',i:'📙',yr:[68,120],when:'village.konoha/met.kakashi_hatake',w:{T:'kakashi_hatake'},p:'A meadow, by a tree, with a book',d:'He’s two hours late. He’s got a good reason. It’s about a black cat.',b:`
# meadow @T
“My teacher tried it,” says {T}, and turns a page. “He got as far as this.” He shows you his palm: a Rasengan, and then a flicker of lightning in it, and it bursts. He shakes his hand out. “So did I. I only do lightning cutting now. You could say it’s what was left over.”
> “Why doesn’t it work?” => “Look to the left,” says {T}. You look to the left. “And now look to the right, too. At the same time.” You can’t. “You see. Spinning it is one thing, the wind’s another. Each of them needs all of you.” He shuts the book, and that’s how you can tell that he’s serious. “So how many of you are there?” -> end ; rel:kakashi_hatake+6 ; keep:hint
> Make a clone, and look right with it => {^T} lowers the book. He looks at you, and at the other you, for quite a long time. “He’d have laughed so much,” he says. You can’t see his mouth, but you can see it all the same. -> end ; rel:kakashi_hatake+9 ; keep:hint ; heal+4`},
{id:'jiraiya',stage:'who',t:'He’s Doing Research',i:'🐸',a:[18,99],yr:[52,78],w:{T:'jiraiya'},p:'A hill above a hot spring',d:'He puts the telescope away. Fairly quickly.',b:`
# hill @T
“Research,” says {T}, and hides the telescope behind his back. When you show him the thing with the ring, he forgets that he’s embarrassed.
“Minato always said that it’s only the first half,” he says. “I thought he was being modest. Three years for a ball, and then he tells me it’s half of one!” He looks into the grass. “He’d have found it. He only needed a bit more time.”
> “Then let’s find it for him” => {^T} blows his nose, long and loud. A toad comes out of his sleeve and asks what’s going on. The three of you sit on that hill until it gets dark, and draw circles in the earth. The toad’s circles are the best. -> end ; rel:jiraiya+8 ; heal+5 ; keep:hint
> “What was he missing?” => “Hands,” says {T}. “He used to say that. ‘I’m two hands short, sensei.’ I never knew what he meant.” You look at your two hands. Then you look at your shadow clone’s two hands. -> end ; rel:jiraiya+7 ; keep:hint ; happy+3`},
{id:'clones',stage:'who',t:'Fifty of You',i:'👥',p:'A waterfall',d:'You’re arguing with yourself. All of you are.',b:`
# fall
There isn’t anybody who can show you this. So you ask the only one who’s interested: you. Fifty shadow clones are standing on the rocks, and they’ve all got an opinion. Number thirty wants a break. Number eleven’s in love with the sound.
> Let them all try something different => In the evening forty-nine have burst and you’ve got forty-nine headaches. The fiftieth says quietly: “I only did the wind. Number twelve did the spinning. It held for a moment.” You look at each other. “Nobody’s got to do it alone,” says number fifty, and pops. -> end ; hp-8 ; keep:hint ; heal+2
> Have them cut the waterfall in two => It takes six weeks. Then one morning the river stands still, left and right, with a gap in the middle so thin that you can’t get a hair through. A fish looks out of one half, and into the other. -> end ; hp-6 ; keep:hint ; happy+4`},
{id:'cells',stage:'price',t:'Under the Microscope',i:'🔬',p:'The hospital, a very bright lamp',d:'It worked. That’s the problem.',b:`
# lamp
It worked. It hit the rock, and the rock’s gone. Your arm’s hanging there, and it’s quite whole on the outside. The medic’s been looking into the microscope for a long time.
“It isn’t broken,” she says. “I could mend that. It’s been cut. Every single thread the chakra goes through, thousands of tiny needles. The same as the rock.” She pushes the lamp away. “Once more, and you’ll never hold chopsticks again.”
> “Then I mustn’t hold on to it” => She looks at you as if you’d said something in a foreign language. Then: “You want to THROW it?” For three years you’ll have an arm that goes to sleep in the middle of a sentence, and for the first few months you have to let others cut up your meat. But you’ve understood it. -> end ; hp-16 ; wound:a torn-up arm|3|14
> Promise her never to do it again => You’re a bad liar. She’s heard better. She puts your arm in plaster up to the shoulder, and she writes on it, in big letters: THROW IT. “If you’ve got to,” says the medic. “Idiot.” -> end ; hp-14 ; wound:a torn-up arm|3|12 ; happy+3`},
{id:'test',stage:'test',t:'Let Go',i:'🎯',p:'A salt flat, no houses as far as you can see',d:'Three of you, one ball, and then the hard part.',b:`
# flat
[flop:The salt flat’s got a hole in it now, and rain’s collected in it. There are ducks.|Three of you. One holds it, one spins it, one gives it the wind. It sings, high and clear, so that your teeth hurt: a white ball, and round it four blades as thin as a thought.]
And now you’ve got to do something that nobody’s ever done with it. You’ve got to let go.
> Look left and right at once -> bell / pop ; test:chakra_control|70
> Throw it as if it were a paper bird -> bell / pop ; test:ninjutsu|67
# bell
It flies. It simply flies, humming, flat over the salt, getting smaller. For a moment there’s nothing. Then there’s a white dome out there, as big as a village, and inside it it’s snowing upwards.
Your arm’s still there. You move all five fingers. You move them again.
> Tell somebody who isn’t here any more => “It was two hands,” you say, to nobody in particular. “You were only two hands short.” The wind goes over the flat, and there’s a tiny sound in it like a bell. -> end ; learnt ; heal+7 ; rep+6 ; log:You finished what the Fourth had begun. You only had to let go.
# pop
It flies nine metres. Then it remembers that it’s impossible.
> Pick salt out of your hair => All three of you do. You find some behind your ears for a week. “Nine metres,” says the one on the left. “Last time it was four,” says the one on the right. -> end ; flunk ; hp-10`},
{id:'after',stage:'after',t:'Three Years for a Ball',i:'🎐',p:'The roof, at night',d:'Somebody small’s sitting there with a water balloon.',b:`
# roof
Somebody small’s sitting on your roof, next to the new chimney, with a water balloon in both hands, and is glaring at it. “It’s impossible,” says somebody small. “It’s got to go left and right at the SAME TIME.”
> Sit down next to them => “Yes,” you say. “It’s impossible.” You hold out your hand under the small ones. It takes until three in the morning. Then it goes pop, and you’re both wet, and somebody small laughs so loudly that all the lights go on in the street. -> end ; heal+10 ; happy+8 ; line:needle={S} finished the Fourth’s jutsu, and afterwards sat on the roof with everybody who wanted to learn it.
> “How many of you are there?” => Somebody small looks at you, thinks, and gets very big eyes. By the end of the week, there are nine of them on your roof, all the same, and your landlord’s moving out. -> end ; happy+10 ; heal+7`}]);

/* ======== all others: two lessons. The first one is only a beginning, the second one is a test ======== */
K.lesson={legend_first:{title:'The first of two lessons',way:['first'],scenes:[
{id:'silk',t:'Only the First Half',i:'📜',p:'A table, a lamp, a very long scroll',d:'There’s a ribbon halfway through it.',b:`
# table
You unroll it, and halfway through there’s a red ribbon. On the ribbon it says: “Up to here. Come back in a year. We mean it.” You look at the ribbon for a long time. It looks like somebody who’s seen people like you before.
> Stop at the ribbon => You practise the first half until you could do it in your sleep, and once you do. That costs you a door. By the end of the year you’re glad about the ribbon. -> end ; ryo-80 ; stat:chakra_control+1
> Look under it => Under the ribbon it says: “We knew it.” And: “Up to here. Come back in a year.” You go home, with red ears. -> end ; happy+3`},
{id:'nose',t:'The Nosebleed',i:'🩸',p:'Behind the house, with a towel',d:'{^jutsu}. You’ve got the beginning of it, at least.',b:`
# yard
{^jutsu}. You’ve read it eleven times. You do the first sign, and everything’s fine. You do the second one, and your nose starts to bleed. That goes on for four weeks. The laundry woman asks if you’re in love.
> “Something like that” => On the last day it doesn’t bleed any more. You’ve only got the beginning, but it belongs to you. The rest will need another year, and more towels. -> end ; hp-5 ; happy+3
> Do it more slowly => Half as fast, and then half of that. At a snail’s pace it works, and suddenly you see how it’s built, like a house without its walls. You’ll be able to go in next year. -> end ; hp-2 ; stat:perception+1`}]}};
K.lesson.legend_second={title:'The second lesson',way:['person','family','sensei','elder','head','box','place','scroll','shelf','abroad','alone'],scenes:[
{id:'once',when:'jrank.S',t:'It Has to Work Once',i:'🌄',p:'As far from any houses as you can get',d:'A whole year for this one morning.',b:`
# far
You’ve walked for half a day so that nothing’s standing around that anybody might need. {^jutsu}. You’ve had it in your head for a year. You’ve dreamed about it. You’ve cooked badly because of it. Now it’s got to go from your head into the world, and it’s only got a door the size of your two hands.
> All at once, with everything you’ve got -> there / not ; test:ninjutsu|64
> Slowly, the way you learned it -> there / not ; test:chakra_control|64
# there
It’s much bigger than in your head. For a moment you’re quite small next to it, and you’re glad that nobody’s there, because you’re standing with your mouth open. Then it’s over, and a long way off a dog’s barking.
> Do it again, to be sure => It’s still there. It’ll always be there now. On the way home you’re so tired that you say good evening to a scarecrow. -> end ; teach:3 ; hp-6 ; happy+6 ; rep+3
# not
It comes as far as your wrists, and then turns round. Everything goes black, and when you wake up, there’s an ant on your nose, and it’s evening.
> Go home => It wasn’t the wrong way. It was only too early. You’ll go again. -> end ; botch:it only came as far as your wrists ; hp-12 ; wound:strained hands|1|6`},
{id:'watch',when:'jrank.S',w:{T:'tutor'},t:'Somebody’s Watching',i:'👀',p:'A bare hill, wind',d:'{^T} has come along. In case.',b:`
# hill @T
{^T} has brought a bucket, a bandage and a book. “In case,” says {T.he}, and sits down behind a rock. The book’s upside down. {^jutsu}. You’ve practised the first half for a year. You’ve only ever talked about the second half.
> “Now” -> yes / no ; test:willpower|63
> Do the first half once more, and then don’t stop -> yes / no ; test:ninjutsu|64
# yes @T
You don’t stop. It’s that simple, and it’s taken a year. When it’s quiet again, the rock’s gone, the one {T} was sitting behind. {^T.he} is standing there with the book in {T.his} hand, and {T.his} hair’s pointing backwards.
> “Sorry” => “Don’t you dare,” says {T}. {^T.his} voice isn’t quite steady. {^T.he} turns the book the right way round and pretends to read. -> end ; teach:4 ; hp-5 ; bond:T+7 ; happy+5
# no @T
“Bucket!” shouts {T}, and that’s the last thing you hear for a while.
> Ask how bad it was => “I’ve seen worse,” says {T}, wringing out your sleeve. “I’ve been worse. Next year.” -> end ; botch:the bucket was needed ; hp-11 ; bond:T+4`}]};
ENGINE.pack('S-rank jutsu',K);
})();
