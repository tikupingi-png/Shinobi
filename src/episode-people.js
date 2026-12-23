/* ---------- Quiet years: your own people (episode-people.js) ----------
   Threads of two or three episodes with the real people of this life. x and y are filled from family, team, partner, children and friends and stay the same people
   from one episode to the next. x.hot = fierce or proud, x.soft = gentle or shy, x.light = sunny or dry. See episode.js for the script. */
(function(){
var E=EPISODE;
E.folk({ozu:{n:'Mrs. Ozu'},goat:{n:'The goat'},mugi:{n:'Mugi'},teppei:{n:'Teppei'},pim:{n:'Yayoi'},kota:{n:'Botan'},nuts:{n:'Sakichi'}});

/* ---- a parent and a song ---- */
E.add('lull',{i:'🎵',w:{x:'parent'},gap:5},[
{t:'The song that stops',a:[5,13],p:'Home, in the evening',d:'{^x} always hums the same song, and always stops at the same place.',b:`
# start
{^x} is washing up and humming. Always the same song. Down, down, up, a little turn, and then...
Then nothing. {^x} rinses a bowl.
It’s like a stair that isn’t there. You’ve been falling off it your whole life.
> “How does it go ON?” => {^x} stops with {x.his} hands in the water. “How does what go on?” {x.He} hadn’t noticed. {x.He} really hadn’t noticed. -> why
> Hum the missing bit yourself. Any old how. => It’s completely wrong. It goes off like a duck. {^x} {x~laugh}. Then: “No. But I wish it did.” -> why ; happy+2 ; keep:duck
# why
“My grandmother used to sing it,” says {x}. “For the bread. While the dough was rising. She said that’s how long it takes, three times through.”
“And the end?”
[x.hot:“She never got to the end! The bread was always done first. Impossible woman.”|x.soft:“I was always asleep by then.” {x.He} smiles at the bowl. “I thought there’d be plenty more evenings to ask.”|“Family secret,” says {x}. “So secret that nobody in the family knows it.”]
> “Then we’ll bake bread and find out.” => You bake bread at nine o’clock at night. It’s as hard as a kunai. You sing it eleven times through, and neither of you falls asleep, and neither of you finds the end. -> ask ; bond:x+6 ; keep:bread ; happy+4
> “Then I’ll ask someone old.” => “You do that,” says {x}. “Ask everyone old. And then you come and tell me.” It sounds like a mission. You’ve never had one before. -> ask ; bond:x+4 ; keep:mission
# ask
The next day you ask Mrs. Ozu, over the fence. “Of course I know that one,” she says and sings you a song about a drunken heron. All nine verses. It’s a different song.
You ask the baker. He goes red. In HIS version there’s a bit that’s not for children.
[clan:You ask the oldest person in the clan. He listens. “It stops,” he says. “That’s how you know it’s ours.”|You ask the old man at the gate. He listens. “I knew somebody who hummed that,” he says, and then he doesn’t say anything for a while.]
You report all this to {x}, in the evening, standing to attention.
> Sing the heron. All nine verses. => By the fourth, {x} has had to put the plate down. “Don’t you DARE sing that in front of visitors,” {x.he} says, and hums it the whole evening. -> bed ; happy+3 ; keep:heron
> “Nobody’s got the end.” => “Then it’s still out there,” says {x}. {x.He} says it as if you’d told {x.him} that a dog was still alive. -> bed ; bond:x+3
# bed
Later you’re lying in bed. Through the wall you can hear {x}, humming quite softly. Down, down, up, the little turn.
And this time, right after it, {x.he} tries out your duck.
> Laugh into the pillow. => “I heard that,” says {x} through the wall. “Go to sleep, {S}.” -> end ; bond:x+4 ; happy+3 ; mem:x=The two of you looked for the end of the bread song. ; log:{^x} has a song that has no end. You’ve promised to look for it.
> Sing it back through the wall. => And so it goes, to and fro, until one of you drops off. It isn’t you. -> end ; bond:x+5 ; keep:wall ; mem:x=The two of you sang the bread song through a wall. ; log:{^x} has a song that has no end. You sang it to each other through the wall.
`},
{t:'Eleven old women',ok:1,a:[16,45],p:'A village with one oven',d:'Somewhere on the road, a stranger’s humming your family’s song. And she doesn’t stop where it stops.',b:`
# start
?lull.bread| Bread always does this to you. You smell it, and you’re back in a kitchen at nine at night, with a loaf as hard as a kunai.
You’re only passing through. One street, one oven, a bench with old women on it.
One of them’s humming. Down, down, up, a little turn.
You stop dead. You’ve known this stair since you were small. You wait for the gap.
And she just goes ON.
> “Again! Please! That last bit!” => “What’s the matter with [she:her|him]?” says the second old woman. “In love,” says the third. “Hungry,” says the first. -> bench ; keep:begged
> Sit down on the bench and sing along. => You sing until the stair, and there you stop, because that’s as far as it goes in your family. The old woman looks at you from the side. “Well?” she says. “Has it got no legs, your song?” -> bench ; keep:sangalong ; happy+3
# bench
It turns out there are eleven of them, and every one knows a different ending.
In one the bread burns. In one a fox gets it. There’s one that lasts half an hour, with a wedding in it, and two of them stop talking to each other about the order of the guests.
“And which is the RIGHT one?” you ask.
Eleven old women look at you as if you’d asked which soup is the right one.
> “I need one for {x}.” => “How old’s the {x.son} of the house, then?” “{^x}’s waited for it since {x.he} was little.” At that they put their heads together, all eleven. It’s like watching a war council. -> choose ; keep:forx
> Learn them all. => It takes three days. You were supposed to be somewhere. You’ve never been so late for such a good reason. -> choose ; keep:all ; stat:intelligence+1
# choose
Back home. {^x} is in the kitchen. It’s the same bowl, even.
You stand in the doorway, and wait, and there it is: down, down, up, the little turn. And there’s the gap.
> Sing the one with the fox. => {^x} drops the bowl. -> sing ; keep:fox
> Sing the one with the wedding. All of it. => At first {x} laughs. After ten minutes {x.he} sits down. After twenty {x.he} is holding on to the edge of the table. -> sing ; keep:wedding
> Sing the duck. => It takes {x} a moment. It’s been [a30:so many|a few] years. “That,” says {x}, and {x.his} voice goes, “that isn’t from any old woman.” -> sing ; keep:duckback
# sing
Neither of you says anything for a while. A bit of bowl is still spinning on the floor.
“So that’s how it goes,” says {x}. [x.hot:“Took you long enough,” and {x.he} turns to the window much too fast.|x.soft:“She’d have liked you so much,” and {x.he} takes your face in both wet hands.|“I’ll have to be careful now,” {x.he} says. “If I sing it to the end the washing-up will be finished.”]
> “There are ten more.” => “Tomorrow,” says {x} at once. “Not all at once. One a day.” For eleven days {x.he} hums something new. On the twelfth {x.he} goes back to the old one, and stops at the stair, and looks at you, and waits for you to do it. -> end ; bond:x+10 ; happy+6 ; heal+8 ; keep:found ; mem:x=You brought the end of the bread song home. ; log:You found the end of {x}’s song. There are eleven of them.
`},
{t:'Three times through',a:[30,90],gap:6,need:'KID/x.old',p:'Your kitchen',d:'[KID:{^KID} can’t sleep.|The dough’s rising, and {x} is late.] It’s time for the song.',b:`
# start
Night. Rain. Flour up to your elbows.
?KID| In the doorway stands {KID}, wide awake. “What are you DOING?”
?KID| “Baking,” you say. “It’s got to rise. You have to sing it three times through.” Then you hear yourself start. Down, down, up.
?!KID| {^x} comes in, slower than {x.he} used to, and sits down by the oven, where it’s warm. {x.His} hands are older than the rest of {x.him}. “Go on, then,” says {x}. You start. Down, down, up.
A little turn. And there you stop. You didn’t do it on purpose. It just runs in the family.
> Leave the gap. Wait and see. => It’s the best gap in the world. You’d forgotten that. -> rise ; keep:gap
> Sing on. The [fox:fox|wedding:wedding|duckback:duck|short] one. => It’s got a bit crooked with the years, or you have. -> rise ; keep:sangon
# rise
First time through. The dough doesn’t move. Second time through. It’s thinking about it.
[lull.heron:Somebody starts on the drunken heron. That’s not allowed. There are rules in this house.|Somebody’s foot is tapping under the table. You don’t look whose.]
You stick your finger in the dough. The dent comes back up slowly, like something waking.
“She used to say it knows when you’re in a hurry,” says {x}. “Then it stays flat. Out of spite.”
> “Third time, then.” => You start the third time. It’s raining on the roof, and nobody anywhere wants anything from you. When was the last time that happened? -> gap ; heal+4
> Give {x} a bit of the dough. The way {x.he} always gave you a bit. => {x.He} rolls it between {x.his} palms. It turns into a small, lopsided dog. It always turned into a dog. You’d forgotten the dog. -> gap ; happy+3 ; bond:x+3
# gap
?KID| “How does it go ON?” asks {KID}, just as cross as you were then.
?KID| And from the chair by the oven, where you thought {x.he} was asleep, {x} says: “Family secret.”
?!KID| “My grandmother,” says {x}, “never got to the end. And then you came home that evening with the whole bench of old women in your mouth.” {x.He} shuts {x.his} eyes. “That was the best day, I think. I’ve gone through them.”
> “Tell it again.” => “You were there,” says {x}. “Tell it anyway.” So {x.he} does. It’s got better. There are fourteen old women in it by now, and you carried {x.him} on your back at some point. You don’t correct one single thing. -> end ; bond:x+8 ; bond:KID+5 ; happy+8 ; heal+10 ; mem:x=You sang the bread song together when {x.he} was old. ; log:You sang the bread song three times through. Nobody fell asleep until it was done.
> Take the loaf out. It’s as hard as a kunai. => {^x} knocks on it. It sounds like a door. “Just like Grandmother’s,” {x.he} says, delighted, and you eat it anyway, all of it, dunked in tea. -> end ; bond:x+8 ; bond:KID+4 ; happy+8 ; heal+8 ; mem:x=You ate terrible bread together and it was perfect. ; log:The bread song, three times through, and a loaf as hard as a door.
`}]);

/* ---- a brother or sister and a bet ---- */
E.add('dare',{i:'🐟',w:{x:'sib'},gap:5},[
{t:'You won’t dare',a:[6,16],ages:{x:[4,30]},p:'The fish pond in {V}',d:'{^x} says you don’t dare. That was {x.his} first mistake.',b:`
# start
“You don’t dare,” says {x}.
You’re both leaning over the wall of the big pond. Down there swims the Admiral. He’s a carp, he’s as long as your arm, and he belongs to the head of the council, who greets him every morning. By name.
“Kiss him,” says {x}. “On the mouth. Then I’ll do your chores till New Year.”
[x.kid:{x.He} is missing two teeth and has never been so serious.|{x.He} is far too old for this and has never been so serious.]
> “Till New Year AND the year after.” => “Done!” You spit in your hands and shake on it. It’s now a contract. It’s more binding than most treaties. -> pond ; keep:twoyears ; stat:willpower+1
> “You first.” => “That isn’t how it works! I invented it!” {^x} thinks. “Both of us,” says {x} then, very generously. “At the same time. From both sides.” -> pond ; keep:both ; bond:x+3
# pond
The Admiral is slippery. The Admiral is strong. The Admiral has got an opinion about it.
There’s a splash. Then there’s another splash. Then you’re both up to your necks in the council’s fish pond, and somebody’s got water lilies on [x.f:her|his] head.
“DID YOU?” yells {x}.
“I GOT THE TAIL!”
“THE TAIL DOESN’T COUNT!”
And at the edge stands the head of the council with his morning tea.
> “It was me. {x.He} was trying to pull me out.” => {^x} looks at you with {x.his} mouth open. A tadpole falls off {x.him}. -> after ; keep:tookblame ; bond:x+8
> “It was {x.him}!” => “It was [she:her|him]!” shouts {x} at the same moment, pointing at you. It’s so perfectly in time that the head of the council has to turn away for a moment. His shoulders shake. -> after ; keep:blamed ; bond:x+2 ; happy+3
> Greet the Admiral. Politely. By his rank. => Silence. The head of the council looks at the carp. The carp looks at you. “At least somebody here has manners,” he says, and gives you both a towel and only one week of raking gravel. -> after ; keep:admiral ; rep+1 ; happy+3
# after
Evening. You’re raking gravel. Wet clothes, cold feet.
“You owe me chores,” you say.
“It was the TAIL,” says {x}. Rake, rake. [tookblame:Then, without looking at you: “Why’d you say it was you?”|“That was the best thing we’ve ever done,” says {x} then.]
> “Because you’d have done it for me.” => {^x} rakes the same spot for a very long time. “I’d have thought about it first,” says {x}. “Then I’d have done it.” -> end ; bond:x+6 ; keep:debt ; mem:x=You two went into the council’s pond over a kiss for a carp. ; log:You and {x} nearly kissed the council’s carp. {^x} owes you one.
> “Double or nothing. The goose at the mill.” => {^x} turns pale. Everybody knows the goose at the mill. “You wouldn’t dare,” whispers {x}, full of hope. -> end ; bond:x+6 ; happy+4 ; keep:debt goose ; mem:x=You two went into the council’s pond over a kiss for a carp. ; log:You and {x} nearly kissed the council’s carp. The bet is still open.
`},
{t:'{^x} at three in the morning',a:[16,55],ages:{x:[13,80]},p:'Your window',d:'Somebody’s throwing little stones at your shutters. Only one person throws that badly.',b:`
# start
Clack. Clack. Then a crash, and a voice, very quietly: “Sorry, flower pot.”
{^x} is standing under your window. {x.He} hasn’t got a coat on. {x.He}’s got something wrapped up in {x.his} arms and {x.his} face looks like the time with the pond, only without the fun in it.
“Can I come in,” says {x}. “I’ve done something stupid.”
> “How stupid? Carp stupid?” => “Bigger,” says {x}. “Longer. Carp with legs.” -> tell ; keep:joked ; happy+2
> Open the door. Put the kettle on. Ask later. => {x.He} drinks two cups without a word. {x.His} hands stop shaking around the bottom of the second one. -> tell ; keep:kettle ; bond:x+4
# tell
It comes out in pieces. A card game. People {x.he} thought were friends. {x.He} lost, then {x.he} lost some more, and then {x.he} put down something that wasn’t {x.hers}.
{^x} unwraps the bundle. [clan:It’s the clan’s old sword. The one from the wall at home. The scabbard, that is. Without the sword.|It’s the box from the wall at home, with the good knives. Without the knives.]
“They’ve got it till sunrise,” says {x}. “I’m not asking you for anything. I only didn’t want to be alone with it.”
[tookblame:“You took it on yourself once. With the fish,” {x.he} says. “I’ve been thinking about that all night.”|blamed:“You can say it was me. It WAS me, this time.”|“I thought of the pond,” {x.he} says. “It’s funny what you think of.”]
> “Get up. We’re going to win it back.” => “At CARDS?” “Who said anything about cards?” -> game ; keep:went
> “How much?” => {x.He} tells you. You go to the floorboard where the money is. {^x} starts crying at the sound of the floorboard, before you’ve even got it open. -> paid ; keep:paid
> “You’re telling them at home. Tomorrow. I’ll be standing next to you.” => {^x} goes white. Then {x.he} nods. It’s the hardest thing you could have said, and you both know who it was easier for. -> told ; keep:told
# game
A cellar. Smoke. Four men, and on the table, between the cups, a bit of home.
“Look,” says one of them, “it’s brought its big [she:sister|brother].”
“[x.older:I’m the big one, actually|That’s right, I did],” says {x}. {x.His} voice hardly shakes.
> Throw the table at them. -> won / lost ; fight:The man with the marked cards
> “One hand. If I lose you get double. If I win you never deal to {x.him} again.” Watch his sleeves. => There’s an ace in there. There are three aces in there. You shake his hand very heartily, and it rains cards. “Oops,” you say. He looks at your face. He decides it’s late. -> won ; stat:perception+1 ; keep:sleeve
# won
You run home through the dawn with it, all the way, neither of you can stop giggling, it’s awful, it isn’t funny at all.
When it’s back on the wall you both stand there and look at it. It’s a tiny bit crooked.
> “That way round?” => “It’s ALWAYS been crooked,” says {x}. You straighten it anyway. The next morning somebody asks why it’s straight all of a sudden. -> end ; bond:x+12 ; happy+5 ; keep:rescued ; mem:x=You came with {x.him} to that cellar at three in the morning. ; log:{^x} gambled away something from the wall at home. You got it back before sunrise.
# lost
They put you both out in the yard with the bottles. {^x} has got a thick lip. You’ve got two.
And then {x} gets up, goes back in by {x.himself}, and lays {x.his} own forehead protector, or whatever else {x.he}’s got that’s worth anything, on the table. You can hear every word. “That’s mine,” says {x}. “That one I’m allowed to lose.”
> Hold {x.him} up on the way home. => {^x} holds you up as well. You’re a bit like two playing cards. It’s back on the wall by sunrise. {^x} never touches a card again. -> end ; bond:x+12 ; hp-4 ; keep:rescued ; mem:x=You were beaten up together in a cellar, and {x.he} paid with something of {x.his} own. ; log:{^x} gambled away something from home, and paid for it with something of {x.his} own.
# paid
The men count the money twice. They’re almost disappointed.
On the way home {x} doesn’t say anything. At the corner {x.he} stops. “Say something. Shout at me.”
> “You owe me chores.” => It takes a moment. Then {x} laughs, with {x.his} whole wet face. “Till New Year,” {x.he} says. “And the year after.” In the morning somebody’s swept your yard. And the next morning. And the one after that. -> end ; bond:x+13 ; ryo-3000 ; keep:rescued chores ; mem:x=You paid {x.his} debt and asked for nothing but chores. ; log:You paid {x}’s gambling debt. {x.He} has been sweeping your yard since.
# told
It’s dreadful. It’s exactly as dreadful as you both imagined, and it takes about as long as a cup of tea.
Then it’s over. And {x} is still there, and so’s the house.
> Go and get breakfast with {x.him}. => “I’ve still got my head,” says {x}, surprised, and feels for it. {x.He} works the whole thing off in a year. {x.He} comes round every Sunday to tell you how much is left. In the last week {x.he} brings cake. -> end ; bond:x+9 ; keep:rescued honest ; mem:x=You stood next to {x.him} when {x.he} had to own up. ; log:{^x} gambled something away and owned up to it. You were standing next to {x.him}.
`},
{t:'The bet is still open',ok:1,a:[35,90],gap:9,ages:{x:[20,90]},p:'The pond, very early',d:'A note from {x}: “Pond. Sunrise. Bring a towel.”',b:`
# start
It’s cold, and you’re a grown [she:woman|man], and you’re standing at a fish pond at sunrise with a towel.
{^x} is already there. {x.He}’s got grey hair coming in at the sides. [x.hot:{x.He} is doing knee bends.|x.soft:{x.He} has brought tea in a bottle, and socks, for afterwards.|{x.He} has brought a net. And a second net, in case the first one laughs.]
“They’re draining it on Monday,” says {x}. “New square. I thought, before that.”
Down there something moves, very slowly. As long as your leg, by now. He’s only got one eye left.
> “He’s STILL ALIVE?” => “Carp get old,” says {x}. “It’s us I’m wondering about.” -> talk ; happy+3
> Salute. “Admiral.” => The Admiral blows a bubble. You both choose to take it as a yes. -> talk ; happy+3
# talk
You sit on the wall first. Neither of you is in all that much of a hurry any more.
“I never told you,” says {x}. “That night. [rescued:With the cards. I’d already been to the bridge. Before I came to you.|You weren’t there, that night. I threw stones at your shutters, and they stayed shut.] I’d stood there for quite a while.”
The sun’s coming up behind the roofs.
[rescued:“And then I thought: no. {S}’s got a light sleep and a big kettle.”|“I didn’t blame you. You were away. I just stood under your window, and that was, that was quite nice too. That it was YOUR window.”]
> Put your arm round {x.him}. Say nothing. => {^x} is heavier than {x.he} used to be. Or you’re both leaning. -> feet ; bond:x+8 ; keep:arm ; heal+8
> “Next time you throw a bigger stone.” => “Next time I’ll use the flower pot,” says {x}, and blows {x.his} nose on your towel. -> feet ; bond:x+8 ; keep:pot ; happy+3
# feet
You dangle your feet in. It’s so cold that you both say the same word.
“You still owe me from the pond,” says {x}. “I raked the left side. The left side was MUCH bigger.”
[goose:“And the goose at the mill,” you say. {^x} looks round at once, over {x.his} shoulder. It’s been dead for years. You never know.|“You always said that,” you say. “It’s been the same size all along. I measured it.” “You MEASURED it?” Of course you did.]
The Admiral comes nearer. He stops an arm’s length away. He’s got time.
> “Do you think he knows us?” => “He’s been telling the frogs about it for years,” says {x}. “In his version we look a lot more stupid.” “Is that possible?” You both think about it. -> jump ; happy+3
> “We could just let him be.” => {^x} looks at you as if you’d started speaking another language. “He’s getting DRAINED on Monday,” says {x}. “This is a rescue. With a kiss in it.” -> jump ; bond:x+3
# jump
“So,” says {x}, and gets up, and takes off {x.his} shoes. “On the mouth. The tail doesn’t count.”
“You don’t dare,” you say.
And {x.he} gives you a grin with [a60:considerably fewer|all the] teeth in it, and suddenly {x.he}’s [x.older:ten|seven] years old.
> JUMP! => Two old fools in cold water. The Admiral waits until you’re both quite near. Then he hits you with his tail, first one, then the other, left, right. He’s been looking forward to that for a lifetime. You catch him together. You carry him to the river, wrapped in both your towels, and he’s kissed on the mouth, twice, and let go. -> end ; bond:x+12 ; happy+12 ; heal+10 ; hp-2 ; mem:x=You kissed the Admiral. Both of you. On the mouth. ; log:You and {x} kissed the carp at last and set him free. All debts are paid.
> Let {x} go first. For once. => {x.He} gets him right on the mouth. {x.He} comes up with a water lily on {x.his} head and roars across the whole village: “CHORES! TILL NEW YEAR!” You do them. Every single one. -> end ; bond:x+13 ; happy+10 ; heal+10 ; mem:x={x.He} won the bet with the carp, after all those years. ; log:{^x} won the bet with the carp. You’re doing chores until New Year.
`}]);

/* ---- the sensei ---- */
E.add('stone',{i:'🪨',w:{x:'sensei'},gap:4},[
{t:'The most important stone in {V}',a:[8,24],p:'A field',d:'{^x} has given you a mission. Guard this stone. {x.He} said nothing else.',b:`
# start
“This,” says {x}, “is the most important stone in {V}. Guard it until I come back.”
It’s a stone. It’s grey. It’s about as big as a cat.
“From whom?” you ask. But {x} has already gone.
> Guard it. A mission’s a mission. => You stand next to it with your arms folded. A cow looks at you. It’s going to be a long day. -> noon ; keep:guarded ; stat:willpower+1
> Look underneath. => Earth. A woodlouse. You put it back exactly as it was. The woodlouse seems annoyed. -> noon ; keep:looked ; stat:perception+1
?MATE| Behind the hedge somebody sneezes. That’ll be {MATE}, who’s guarding a stick.
# noon
Noon. It’s hot. A farmer comes with a cart, and wants that stone. He needs one just that size for his gate. He’ll pay fifty ryō.
“It’s important,” you say.
“Why?” asks the farmer, quite kindly.
> “Because {x} said so.” => “Ah,” says the farmer. “One of THOSE.” He gives you half his melon. He doesn’t stop grinning. -> evening ; keep:loyal ; bond:x+3
> “I don’t know. But if I give it to you I’ll never find out.” => He scratches his neck. “That’s a better answer than I’d have had,” he says, and looks at the stone with new eyes. -> evening ; keep:curious ; stat:intelligence+1
> Sell it. Put another one there. => It looks just the same! You’re a genius! You’ve got fifty ryō and a bad feeling. -> evening ; keep:sold ; ryo+50
# evening
It’s nearly dark when {x} comes across the field, chewing on a straw.
“Well? Did it try to run away?”
[sold:{x.He} looks at the stone. {x.He} looks at you. {x.He} looks at the stone. “It was bigger this morning,” says {x}.|You’re sunburnt, thirsty, and you’ve given it a name by now.]
> “WHAT was so important about it?” => {^x} sits down. On the stone. “It’s flat on top,” {x.he} says, “and it’s got the best view of the sunset in all of {V}. If it had gone, I’d have to stand.” Your mouth falls open. The sky goes orange. -> sun ; keep:asked
> “Nothing got past me, Sensei.” => “No,” says {x}. “I saw. I’ve been lying behind that hedge since ten.” {x.He} moves over on the stone. There’s room for two. -> sun ; keep:proud ; bond:x+3
# sun
It really is a very good sunset.
“One day,” says {x}, “somebody will tell you: hold this, it’s important. And you’ll stand there and ask yourself what for. And it could be a stone. Or it could be somebody who’s watching from behind the hedge.”
[x.hot:“And you’re to hold it ANYWAY. And you’re to be ANGRY about it. Both.”|x.soft:“You mustn’t stop asking. But you mustn’t let go while you ask.”|“I’ve got no idea how to tell the difference, by the way,” {x.he} adds. “If you find out, write.”]
> “Can I keep the stone?” => “It’s a stone,” says {x}. “It’s been waiting for somebody to ask.” -> end ; bond:x+8 ; happy+3 ; keep:kept ; mem:x=You guarded a stone for {x.him} for a whole day. ; log:You guarded a stone for {x} all day long. It has the best view in {V}.
> “I’m never doing that again.” => “No,” says {x} contentedly. “You only need to do it once.” You go home with a sunburn, half a melon, and something you can’t put a name to. -> end ; bond:x+6 ; mem:x=You guarded a stone for {x.him} for a whole day. ; log:You guarded a stone for {x} all day long. You’re still cross about it.
`},
{t:'Somebody missed',ok:1,a:[14,40],p:'The practice ground, at night',d:'{^x} never misses. Yesterday {x.he} missed, and only you saw it.',b:`
# start
It was a tiny thing. A kunai, a post, ten paces. It hit three fingers too far left. {^x} laughed and said something about the wind.
There wasn’t any wind.
Now it’s midnight, and from the practice ground comes: thock. Thock. Then a sound that isn’t thock.
You look over the fence. {^x} is standing there with a lantern, alone, throwing, over and over. And {x.he} is holding {x.his} right hand with {x.his} left.
> Go in. “It’s late, Sensei.” => {x.He} puts the hand behind {x.his} back so quickly that it hurts to watch. -> hand ; keep:wentin
> Stay behind the hedge. {x.He} taught you that one. => You wait until {x.he}’s sat down. Then until {x.he}’s stopped pretending to the dark. Then you cough. -> hand ; keep:hedge ; stat:perception+1
# hand
“It goes numb,” says {x} at last. “Two fingers. Since the winter. Sometimes it’s an hour, sometimes it’s a morning.”
[x.hot:“And if you tell ONE person, I’ll throw you at that post. I can still do that.”|x.soft:“I’ve been practising with the other one. I didn’t want any of you to be frightened.”|“It’s quite interesting, actually,” {x.he} says. “I never knew how much I do with two fingers. I can’t pick my nose, for a start.”]
[war:There’s a war on. They’ll send {x.him} out on Thursday, all the same.|There’s a mission on Thursday. A real one.]
> “You’ve got to tell them.” => “I know,” says {x}. {x.He} says it as if you’d told {x.him} the time. “I’d just like to be somebody else for another week.” -> decide ; keep:tellthem
> Pick up the kunai. “Then teach me to throw it for you.” => {^x} opens {x.his} mouth. {x.He} shuts it again. Nobody’s ever offered {x.him} a hand before. Not literally. -> decide ; keep:myhand ; bond:x+6
> “Is it bad?” => “For a potter, no,” says {x}. “For what I do...” {x.He} looks at the two fingers. They look just the same as the others. That’s the mean thing. -> decide ; keep:askedbad ; bond:x+3
# decide
{^x} gets up. {x.He} puts out the lantern, by mistake, with the wrong hand.
“When you were little,” says {x} in the dark, “I made you guard a stone. Remember?” [miss1:“You didn’t turn up.”|sold:“You sold it.”|“You were so SUNBURNT.”]
“I’m going to ask you for something now. And this time I know what for.”
> “I’m listening.” => “On Thursday,” says {x}, “stand to my left.” That’s all. It’s the biggest thing {x.he}’s ever asked of you, and it sounds like nothing. -> thursday
# thursday
On Thursday you stand to {x.his} left. When it comes, it comes from the right, three of them, out of the reeds.
{x.He} throws. You throw.
The way it looks from outside, {x} hits all three. {x.He} looks at you across the reeds, very quickly. {x.He} knows which one was yours.
> Say nothing. Ever. => People still talk about it, those three throws. {^x} always says: “It was the wind.” -> end ; bond:x+12 ; rep+1 ; keep:secret ; stat:perception+1 ; mem:x=You stood to {x.his} left when {x.his} hand went numb, and never told anyone. ; log:{^x}’s hand is failing. You stood to {x.his} left.
> “Now you’ve got to tell them.” => {x.He} does. That evening. {x.He} tells it so funnily that the whole mess hall is roaring, and nobody notices {x.he} isn’t laughing, except you. They give {x.him} the young ones to teach. {x.He} grumbles for a week and then never again. -> end ; bond:x+10 ; heal+5 ; keep:open ; mem:x=You stood to {x.his} left, and then made {x.him} tell the truth. ; log:{^x}’s hand is failing. You stood to {x.his} left, and then you made {x.him} say so.
`},
{t:'Hold this',ok:1,a:[26,75],gap:6,ages:{x:[45,200]},p:'The field with the stone',d:'{^x} has sent for you. The message says: “It’s important.” Nothing else.',b:`
# start
The field’s smaller than you remember. The stone isn’t.
{^x} is sitting on it. {x.He}’s got old, and {x.he} does it well, like everything. Around {x.him} in the grass there are six children, all sunburnt, all fuming.
“{x.He} made us guard a STONE,” says the smallest one to you. “All DAY.”
“Shocking,” you say.
> “Did it try to run away?” => {^x} looks at you over their heads, and it’s all in there, all those years. “It thought about it,” says {x}. -> bag ; bond:x+4
> Sit down in the grass with them. => It’s a very good sunset. For a while there’s no need for anybody to be anybody. -> bag ; happy+3
# bag
“{S} had to do that as well,” {x} tells the six of them. “Exactly here.”
Six sunburnt faces turn to you. You’ve just turned into a person of interest.
[stone.sold:“SOLD it,” says {x} with relish. “For fifty ryō. And put a different one there.” The children look at you with their mouths open. You’re their hero for ever.|stone.miss1:“Didn’t even turn up,” says {x} with relish. “I sat behind that hedge till dark. All by myself. The cow was very understanding.”|“All day,” says {x}. “Red as a radish. And gave it a NAME.” “What name?” ask six voices. You’re not telling them that.]
> “Do you know what it’s for?” you ask the smallest one. => She folds her arms. “It’s flat on top,” she says. “I worked that out AGES ago. I just didn’t want to spoil it for [x.f:her|him].” {^x} looks at the sky, deeply content. -> ask ; happy+4
> Give them half your melon. => You’d brought one. You don’t know why. You were going past the market, and your hand bought it. -> ask ; happy+3 ; bond:x+3
# ask
When the children have gone, {x} stays sitting there. {x.He} hasn’t got up. You notice that {x.he}’s waiting for you not to notice.
“I’m stopping,” says {x}. “At the end of the summer. Somebody’s got to have these six.”
{x.He} takes your hand and puts something in it. It’s a lantern-lighter’s flint, worn quite round. There’s nothing special about it.
“Hold this,” says {x}. “It’s important.”
> “Why?” => {x.He} beams. {x.He}’s been waiting for that for so long. “No idea,” says {x}. “That’s how you know.” -> last ; keep:why
> Hold it. => “Good,” says {x} after a while. “That’s good. You’ve stopped asking what for.” “I haven’t,” you say. “I just didn’t let go.” -> last ; keep:held ; bond:x+4
# last
“And the final test,” says {x}. “I never gave you one. I kept forgetting. It’s very embarrassing.”
{x.He} holds out {x.his} arms like a child who wants to be lifted down off a wall.
“It’s my knees,” {x.he} says.
> Carry {x.him} home. => {x.He} weighs next to nothing. {x.He} comments on your posture the whole way. At the door {x.he} says: “Passed. Just.” In the autumn you’re standing in a field with six furious children. “This,” you say, “is the most important stone in {V}.” -> end ; bond:x+15 ; happy+8 ; heal+12 ; stat:willpower+1 ; item:A flint worn round=Your sensei said: hold this, it’s important. ; mem:x=You carried {x.him} home from the field with the stone. ; log:{^x} has stopped teaching and handed you a flint and six furious children.
`}]);

/* ---- snowed in with the team ---- */
E.add('hut',{i:'❄️',w:{x:'mate',y:'mate'},gap:6},[
{t:'One blanket',a:[9,30],ages:{x:[7,45],y:[7,45]},p:'A hut in the mountains',d:'You, {x}, {y}, one hut, one blanket, and two metres of snow in front of the door.',b:`
# start
It’s been snowing since yesterday. The door only opens as far as your elbow.
There’s you. There’s {x}, who’s [x.hot:pacing up and down, four steps, turn, four steps|x.soft:sorting the supplies into very small, very fair heaps|lying on the floor and reporting on the state of the ceiling]. There’s {y}, who’s [y.hot:trying to defeat the snow through the crack in the door|y.soft:holding the only blanket and offering it to everybody in turn|telling a story that hasn’t got an end].
Supplies: three rice balls, one onion, one candle. The first person has already said that it’s only snow. That was four hours ago.
> Take charge. Plan. Ration. => “Who made YOU captain?” ask {x} and {y} at the same moment. It’s the first thing they’ve agreed on all day. That’s a kind of leadership too. -> night ; keep:captain ; stat:intelligence+1
> Suggest a game. => “If anybody says I spy,” says {x}, “I’m going out there.” You play it with the ceiling. It lasts three rounds. -> night ; keep:game ; happy+2
> Eat the onion. Now. Whole. As a dare. => You cry for an hour. But they’ve stopped arguing. They’re just watching you, deeply impressed. -> night ; keep:onion ; happy+3
# night
Night. The candle’s nearly down. One blanket, three people. It’s a mathematical problem with elbows.
“All right,” says {y} into the dark. “One true thing each. Nobody’s allowed to be funny. And tomorrow nobody said anything.”
For a while there’s only the wind. Then {x} says, quite flatly: [x.hot:“I’m not brave. I’m just faster than being scared.”|x.soft:“I always think you two would have more fun without me.”|“When I make a joke, I count how long you laugh.”]
Nobody moves.
> “I’m scared I’ll be the one who comes home without you.” => Somebody’s cold foot presses against yours. You never find out whose. -> dawn ; keep:truehome ; q:true=the one who comes home without you
> “I don’t know if I’m any good at this. Or if I just can’t do anything else.” => “Same,” says {y}, very quickly, as if it had been waiting behind {y.his} teeth. -> dawn ; keep:truegood ; q:true=not knowing if you’re any good
> “This is the best I’ve felt all year.” => “It’s MINUS TEN,” says {x}. But somebody pulls the blanket up over all three of you, and this time it’s nearly long enough. -> dawn ; keep:truebest ; q:true=the best you’d felt all year ; happy+3
# dawn
?y| Then it’s {y}’s turn. [y.hot:“If you EVER tell anyone I said this,” says {y}, “I like you both,” and turns to the wall with the whole blanket.|y.soft:“I wrote you each a letter. In case,” says {y}. “I rewrite them every spring. They keep getting longer.”|“I’ve got nothing,” says {y}. Long pause. “That’s the true thing. When you two aren’t there, I’ve got nothing.”]
In the morning the sun’s out, and it’s so white it hurts. All three of you are lying in one heap like puppies.
“Nobody said anything,” says {x}.
“About what?” say you and {y}.
> Carve three marks into the doorpost. => A straight one, a crooked one, a very small one. Nobody says which one’s whose. You’d recognise yours anywhere. -> end ; bond:x+8 ; bond:y+8 ; keep:marks ; mem:x=One night in a hut, under one blanket. ; mem:y=One night in a hut, under one blanket. ; log:You were snowed in with {x} and {y}. Everybody said one true thing.
> Snowball. Into {x}’s neck. Now. => It takes you half a day to get ten metres from the hut. You come home blue and hoarse, and the healer asks what on earth happened up there. “Nothing,” say all three of you. -> end ; bond:x+8 ; bond:y+8 ; happy+5 ; keep:snowball ; mem:x=One night in a hut, under one blanket. ; mem:y=One night in a hut, under one blanket. ; log:You were snowed in with {x} and {y}. Nobody said anything.
`},
{t:'Three marks on a doorpost',a:[24,85],gap:9,ages:{x:[16,120],y:[16,120]},p:'The same hut',d:'“It’s snowing,” says the note. It’s from {x}. {^y} has got one, too.',b:`
# start
You all pretended it was a coincidence. You all brought an onion.
The hut’s still standing. It leans a bit. So do you.
“It’s got smaller,” says {x}. “You’ve got wider,” says {y}. And there it is again, straight away, as if somebody had only put it down for a moment.
[marks:On the doorpost, three marks. They’re grey by now. All three of you touch your own one, when you think nobody’s looking.|On the doorpost, there’s still a dent where somebody’s head hit it, during the snowball business.]
> “Nobody said anything.” => “About what?” say {x} and {y}. It still works. -> fire ; happy+5
> Shut the door before anybody can change their mind. => It only opens as far as your elbow anyway. -> fire ; keep:shut
# fire
{^x} is trying to light the stove. {^y} says it’s the wrong wood. You’ve had this conversation before, word for word, only with more hair.
“Who’s got the food?”
Three onions roll across the table. That’s all there is. You look at them. Nobody thought of anything else. EVERYBODY thought of it.
[hut.onion:“No,” says {x} at once, and points at you. “Not whole. Not again. I had to look after your eyes.”|hut.captain:“And who’s the captain?” asks {y}. Nobody is. You all get up at the same time to fetch the pan.|“I spy with my little eye,” says {y}. “I’m going out there,” says {x}.]
> Onion soup. With snow. => It tastes of smoke and onions and a bit of roof. You all have seconds. -> night ; happy+4
> Fry them. All three. Fight over the burnt bits. => {^y} gets most of the burnt bits. {^x} says it’s injustice. {x.He}’s been saying so since you were young, and {x.he} always gives {x.his} own away in the end. -> night ; happy+4 ; bond:x+2 ; bond:y+2
# night
Night. This time there are three blankets. After an hour you’re all under one again. It’s colder than it used to be, or it’s the bones.
“One true thing,” says {x}. “I’ll go first. [x.hot:I shouted at you both for years, because if I’d stopped I’d have had to say thank you.|x.soft:It was only this spring that I stopped thinking you’d have more fun without me.|I still count. How long you laugh. It’s got longer.]”
“{^y}?”
[y.hot:“I still like you both,” growls {y}. “It hasn’t gone away. I’ve waited.”|y.soft:“I’ve burnt the letters,” says {y}. “I’ve decided to just say it. It takes less paper.”|“I’ve got rather a lot now,” says {y}. “It scares me stiff.”]
And they both wait.
> “I said something in here once. About {q:true}.” => “We know,” says {y}. “We’ve been taking it in turns ever since.” “Taking WHAT in turns?” “Keeping an eye on you,” says {x}. “It’s on Tuesdays, me.” -> end ; bond:x+10 ; bond:y+10 ; happy+8 ; heal+12 ; mem:x=You all went back to the hut. ; mem:y=You all went back to the hut. ; log:You went back to the hut with {x} and {y}. One blanket was enough.
> “If one of us isn’t here next time...” => “Then the other two bring three onions,” says {y}. Nobody says anything for a while after that. Then {x}’s cold foot is there. You know whose it is now. -> end ; bond:x+10 ; bond:y+10 ; heal+10 ; keep:onions ; mem:x=Three onions, whatever happens. That was the deal. ; mem:y=Three onions, whatever happens. That was the deal. ; log:You went back to the hut with {x} and {y}. There’s an agreement now, about onions.
`}]);

/* ---- a team mate who wants out ---- */
E.add('quit',{i:'🌾',w:{x:'mate'},gap:3},[
{t:'{^x} hasn’t slept',a:[11,40],ages:{x:[9,50]},p:'The wall by the east gate',d:'You’ve known {x} long enough to see it: something’s wrong, and {x.he}’s being cheerful about it.',b:`
# start
{x~greet}
It’s what {x.he} always says. It’s only that {x.he} says it half a second too late, like an echo.
You’ve got the watch together. {^x} has peeled an orange, and has gone on peeling it, and there’s nothing left now but some pips and a very clean thumb.
> “What’s wrong?” => “Nothing,” says {x}. And then: “Can you keep it to yourself?” It’s always one or the other. Never both. -> say ; keep:asked
> Say nothing. Give {x.him} your orange. => {x.He} looks at it for a while. “I don’t want to do this any more,” says {x} to the orange. -> say ; keep:orange ; bond:x+4
# say
“I was sitting in the bushes,” says {x}. “The last mission. I was holding my breath. And there was a man down there watering his beans, and he was singing. And I thought: I’d like to be HIM.”
[x.hot:“I’ve been furious ever since. At the BEANS.”|x.soft:“I haven’t told anybody. You’re the first. I’m sorry.”|“It’s very awkward,” says {x}. “I’m rather good at bushes.”]
Down below, {V} is asleep.
[x.canon:“I’m not going to do it,” {x.he} says quickly. “I know who I am. But I’ve THOUGHT it. All the way through, with a fence and everything.”|“If I hand in the headband,” {x.he} says, “what am I then?”]
> “You’d be {x.n} with beans.” => {x.He} laughs, and then doesn’t laugh, and then wipes {x.his} nose with the clean thumb. “That’s not bad,” says {x}. “As a name.” -> bush ; keep:beans ; bond:x+6
> “We need you here.” => It’s true. It lands on {x.him} like a rucksack. You can see {x.him} settle it on {x.his} shoulders. {x.He}’s used to it. -> bush ; keep:need ; bond:x+1
> “I’ve thought it as well.” => {^x} turns round completely. “YOU?” says {x}. “What were yours?” So you tell {x.him}. It’s the first time you’ve said it out loud. It’s got a boat in it. -> bush ; keep:boat ; bond:x+8 ; heal+4
# bush
Towards morning the light comes up, and somewhere behind the wall, somebody’s watering something. You can hear it.
“When do I have to know?” asks {x}.
> “When you know.” => “That’s no help at all,” says {x}, and leans {x.his} shoulder against yours until the relief comes. -> end ; bond:x+5 ; keep:free ; mem:x=You listened to {x.him} on the wall, the night {x.he} nearly stopped. ; log:{^x} told you on night watch that {x.he} thinks about stopping. You didn’t tell anybody.
> “Before the next bush.” => {x.He} nods slowly. “Yes,” says {x}. “I suppose holding your breath only gets worse.” -> end ; bond:x+4 ; keep:pushed ; mem:x=You told {x.him} to decide before the next mission. ; log:{^x} told you on night watch that {x.he} thinks about stopping. You told {x.him} to decide.
> “I’ll cover for you till then.” => You do. Two watches, one report, and one bush. It’s a very uncomfortable bush. You hold your breath. You start listening for people singing. -> end ; bond:x+9 ; hp-2 ; keep:covered ; mem:x=You took {x.his} turn in the bushes while {x.he} thought it over. ; log:{^x} told you on night watch that {x.he} thinks about stopping. You took {x.his} watches.
`},
{t:'Beans',a:[14,60],ages:{x:[12,70]},p:'A garden behind the east wall',d:'{^x} has asked you to come and look at something. “Don’t laugh,” says the note, underlined three times.',b:`
# start
Behind the east wall, where there used to be nettles, there’s a fence. It’s a really awful fence.
Behind the fence stands {x} with a watering can, up to the ankles in mud.
“Well?” says {x}.
There are nineteen sticks in the ground. On one of them, right at the top, there’s a bean.
> “It’s a magnificent bean.” => {^x} goes red all over. “It’s only got one side,” says {x}, “but it’s trying.” -> how ; bond:x+4 ; happy+3
> Laugh. Not at {x.him}. You can’t help it, it’s joy. => {^x} aims the watering can. It’s a very good shot. {x.He}’s still rather good at everything. -> how ; happy+5 ; bond:x+3
# how
?x.canon| “I haven’t stopped,” says {x}. “I’ve still got the headband. But on Sundays I’m not here. On Sundays I’m a man with beans.” [x.f:“Woman,” she corrects herself. “Whatever. They don’t mind.”|He looks ten years younger, with mud on his ear.]
?!x.canon&need| “I stayed,” says {x}. “You said you needed me. So I’m here. And then I needed something as well, so now there are beans.” {x.He} isn’t cross about it. But {x.he}’s been wanting to tell you for a while.
?!x.canon&!need| “I told them,” says {x}. “On Tuesday. I thought the ground would open. They said: well, four days a week, then.” {x.He} stamps on the ground with {x.his} muddy boot. “It’s holding.”
[covered:“You sat in that bush for me,” says {x}. “I’ve worked out how long. It’s forty beans an hour. You’ll be getting them till you’re ninety.”|boat:“And you?” asks {x}. “What about your boat?” {x.He}’s remembered it. You hardly had.|“You’re the only one who didn’t tell me what I ought to be,” says {x}. “Do you know that?”]
> “What do you do when it gets too quiet?” => {^x} thinks about it honestly. “I sing,” says {x}. “Badly. Yesterday there was somebody in the bushes over there, holding their breath. I sang extra loud.” -> visit ; heal+6 ; keep:sings
> “Can I have a stick?” => You get stick number twenty. {^x} writes your name on it. It never gets one single bean on it, and it’s never pulled up. -> visit ; bond:x+5 ; keep:stick
# visit
There’s a cough on the other side of the fence. An old man’s standing there, with a hoe and a face like a ploughed field.
“That’s not how you put in a stick,” he says.
“It’s MY stick,” says {x}.
“It’s upside down.”
“He comes every Sunday,” {x} tells you quietly. “He’s dreadful. He’s taught me everything.” The old man’s already in the bed, turning the sticks round, all of them, humming.
You know that tune. {^x} told you about it, on the wall. A man down there watering his beans, singing.
> “Is that HIM?” => {^x} nods, very small. “I never told him,” says {x}. “How do you say that? ‘I was lying in your bushes with a knife, and you had such a nice voice’?” -> bean ; heal+5 ; keep:singer
> Take a stick. Ask him how it goes. => “Thick end down,” he says. “Like people.” You do eleven. He takes nine of them out again. -> bean ; stat:willpower+1 ; happy+3 ; keep:singer
# bean
{^x} picks the bean. {x.He} breaks it in two, very exactly. It’s the length of a fingernail.
“The first harvest,” {x.he} says solemnly.
You chew for a long time.
> “It tastes of mud.” => “It tastes of SUNDAY,” says {x}. -> end ; bond:x+8 ; happy+7 ; heal+6 ; mem:x=You ate the first bean together. ; log:{^x} has a garden behind the east wall now. The first harvest was one bean.
> “Next year we’ll do pumpkins.” => “WE?” says {x}. You’ve already got mud on your knees. -> end ; bond:x+10 ; happy+7 ; heal+6 ; mem:x=You came back every Sunday with mud on your knees. ; log:{^x} has a garden behind the east wall now. You’re in charge of pumpkins.
`}]);

/* ---- the one you love ---- */
E.add('date',{i:'🍲',w:{x:'partner'},gap:3,need:'peer'},[
{t:'The wrong restaurant',a:[13,60],ages:{x:[13,80]},p:'A side street in {V}',d:'You booked the good place for yourself and {x}. At least, you think that’s the good place.',b:`
# start
The good restaurant is called the Golden Carp. You’re standing in front of the Golden CARD.
“It says ‘Fortunes and Soup’,” {x} reads out.
[a18&x.adult:You’ve put on your good clothes. {^x} has too. It would be a shame to waste them.|You’ve combed your hair with water. {^x} has a flower behind one ear and has been pretending all evening not to know it’s there.]
> “I meant to do that.” => “Did you,” says {x}. {x.He} takes your arm. “I’m so glad. I was afraid you’d made a mistake.” {x.He} knows. {x.He} knows perfectly well. -> soup ; keep:bluff ; happy+3
> “I’m sorry. I read it wrong.” => {^x} looks at the sign. {^x} looks at you. “Fortunes AND soup,” {x.he} says. “Who gets that?” -> soup ; keep:honest ; bond:x+4
# soup
There’s one table. There’s one soup. There’s one very old fortune-teller, who’s also the cook.
She looks into {x}’s bowl. “You will meet somebody,” she announces, “with something on their chin.”
{^x} looks at you. There’s soup on your chin.
“And YOU,” says the old woman to you, “will be asked a question.”
> “What question?” => “I’m not the one who’s asking it,” she says, offended, and goes to stir. -> ask ; keep:question
> Leave the soup on your chin. For the sake of fate. => {^x} {x~laugh}. That’s the moment. You didn’t know it had one, this evening, but that’s it. -> ask ; keep:chin ; bond:x+5 ; happy+3
# ask
You walk home the long way round. By the canal {x} stops.
“She said there’d be a question,” says {x}. [x.hot:“So. Fine. What do you WANT? From, from all this.” {x.His} ears are bright red.|x.soft:“I had one ready. I’ve had it for weeks. Do you, um. Are you happy? With me here?”|“Here it is. If I were a soup, what kind would I be?” And then, when you laugh: “It’s a serious question.”]
> “This. With the wrong sign and everything.” => {^x} doesn’t say anything. {x.He} looks at the water until {x.his} face is back under control. -> home ; bond:x+8 ; q:said=This. With the wrong sign and everything ; keep:answered
> “Somebody who’s still laughing when it goes wrong.” => “That’s lucky,” says {x}. “With you it’ll go wrong ALL the time.” -> home ; bond:x+7 ; q:said=Somebody who’s still laughing when it goes wrong ; keep:answered ; happy+3
> “I don’t know yet. Can I tell you later?” => “Yes,” says {x}. It isn’t the answer {x.he} was hoping for. But {x.he} likes it that you didn’t make one up. -> home ; bond:x+3 ; q:said=Can I tell you later? ; keep:later
# home
[a18&x.adult:At the door you both stand there, as if it were the first time.|You take {x.him} home. The lamp’s on in the window. Somebody’s curtain moves.] {^x} takes your hand. {x.His} fingers are cold, and they don’t let go straight away.
“Next year,” says {x}, “same place. Same mistake.”
> “It’s a promise.” => {^x} wipes the soup off your chin with {x.his} thumb. It’s been there the whole time. -> end ; bond:x+5 ; happy+4 ; keep:promise ; mem:x=The Golden Card. Fortunes and soup. ; log:You took {x} to the wrong restaurant. You’ve promised to get it wrong again.
`},
{t:'Three days of not talking',a:[18,80],ages:{x:[18,120]},p:'Home',d:'You and {x} have had a fight. Nobody remembers what about. Nobody’s going to say so first.',b:`
# start
It’s the third day.
You pass each other in the kitchen like two ships. Very polite ships. “After you.” “No, please.”
It began with a teapot. Or with what you said about the teapot. Or with the way you didn’t say it.
There’s one plate on the table with a cloth over it. {^x} has cooked for you. {x.He} has cooked it FURIOUSLY. You can tell from the carrots.
> Eat it. Say it’s good. => “Is it,” says {x}. That’s two words. That’s twice as many as yesterday. -> rain ; keep:ate ; bond:x+2
> Mend the teapot. In the middle of the table. Without a word. => You glue it. You glue your thumb to it. You go on as if that were normal. {^x} is watching you out of the corner of {x.his} eye, and a muscle’s twitching in {x.his} cheek. -> rain ; keep:mended ; happy+2
> “What did I actually do?” => It’s the wrong question. The bedroom door shuts very quietly. Quietly is worse. -> rain ; keep:asked ; bond:x-2
# rain
In the night it rains, and the roof leaks, exactly above {x.his} side.
You hear {x.him} get up. You hear a bowl being put down. Plink. Plink. Then, after a bit, very small: “{S}?”
“Yes?”
“It wasn’t the teapot.”
> Light the lamp. Sit up. Listen. => It takes until two in the morning. It’s about [ninja:how {x.he} listens for the gate every single time you’re away, and how you come home and talk about teapots|the way you both always say ‘fine’]. You had no idea. You could have had one. -> talk ; keep:listened ; bond:x+8
> “I know. I’m scared too. All the time.” => Plink, says the bowl. “You are NOT,” says {x}. “You never SAY so.” “You never say so either!” “I’m saying it NOW!” You’re both shouting, and it’s the best conversation in three days. -> talk ; keep:shouted ; bond:x+7 ; heal+5
# talk
[date.answered/later:“You told me once what you wanted,” says {x}. “By the canal. ‘{q:said}.’ I wrote it down. I look at it on days like this.”|“You could have asked me the day we got the soup wrong,” says {x}. “I’d have told you then. I thought you knew.”]
You’re lying side by side, both of you staring at the drip.
“We should mend that,” you say.
“Tomorrow,” says {x}.
> Move over. There’s a dry side. Share it. => It’s not wide enough for two. It’s never been wide enough for two. In the morning you’ve got a stiff neck, and the ships have been scrapped. -> end ; bond:x+8 ; happy+7 ; heal+6 ; mem:x=Three days of silence, a leaking roof, and then you talked until two. ; log:You and {x} didn’t speak for three days, over a teapot. It wasn’t the teapot.
> Get up and mend it. Now. In your nightshirt. In the rain. => {^x} holds the ladder and laughs so hard that it wobbles. The neighbours talk about it for years. You’ve got the tile on back to front. It’s never leaked again. -> end ; bond:x+9 ; happy+8 ; hp-2 ; mem:x=You mended the roof in your nightshirt at two in the morning. ; log:You and {x} didn’t speak for three days. It ended on the roof, in the rain, in your nightshirt.
`},
{t:'Fortunes and soup',ok:1,a:[28,95],gap:7,ages:{x:[20,120]},p:'A side street in {V}',d:'The Golden Card is closing for good. {^x} already has {x.his} coat on.',b:`
# start
The sign’s hanging by one nail. The old woman’s got a stick now, and glasses as thick as bottle ends, and there’s one soup left.
“You’re late,” she says. “I saw you in the soup at noon.”
[date.promise:“Same place, same mistake,” says {x}. You have come nearly every year. Twice you came with a broken arm. Once you weren’t speaking.|You sit down at the table. It’s still the only one. It still wobbles.]
> “What do you see this time?” => She takes her glasses off, wipes them, puts them back on. She looks into the bowl for ages. “Carrots,” she says. -> slow ; happy+3
> Hold out {x}’s bowl to her. “{x.Him} first.” => “Always {x.him} first, you,” says the old woman. “That’s not a fortune. That’s just what I’ve noticed.” -> slow ; bond:x+4
# slow
You eat slowly. It’s the last soup. There’s something in it that crunches. It’s always crunched. You’ve never asked.
“You had something on your chin,” says {x}. “The first time.”
[date.chin:“I left it there on purpose.” “I KNOW,” says {x}. “That’s when I thought: well, all right then.”|“And you never SAID anything!” “I did think about it,” says {x}. “But she’d just told my fortune. I didn’t want to spoil it.”]
At the next table there’d be other people now, if there’d ever been a next table.
> “What would have happened if I’d been able to read?” => “Then we’d have gone to the Golden Carp,” says {x}. “I went there once. The soup was perfect.” {x.He} shudders. -> tell ; happy+4 ; bond:x+3
> Ask what it is that crunches. => “Eggshell,” says the old woman. “For luck.” She thinks. “And because of my eyes.” -> tell ; happy+4
# tell
“I made it all up, you know,” says the old woman suddenly. “Forty years. You’ll meet somebody. You’ll be asked a question. That’s true for EVERYBODY.”
She stirs.
“But you two came back. And then I thought, perhaps it’s the soup.”
{^x} reaches under the table for your hand. [nokids:It’s warmer than it was back then. Or yours has got colder.|At home somebody’s probably setting fire to something. Let them.]
> “I’d like to ask a question.” Look at {x}. => “It’s about time,” says {x}. “Well?” “If you were a soup, what kind would you be?” {^x} thinks it over seriously. “This one,” {x.he} says. “With the wrong sign on it.” -> end ; bond:x+12 ; happy+10 ; heal+10 ; item:A crooked shop sign=“Fortunes and Soup.” It hangs in your kitchen now. ; mem:x=The last soup at the Golden Card. ; log:The Golden Card has closed. The sign hangs in your kitchen, on one nail.
> Buy the sign. => She won’t take any money. She takes {x}’s glove instead, just the one. “So that you’ll be missing something,” she says. “That keeps people together.” You nail the sign up at home, crooked, on one nail. -> end ; bond:x+11 ; happy+10 ; heal+10 ; item:A crooked shop sign=“Fortunes and Soup.” It hangs in your kitchen now. ; mem:x=The last soup at the Golden Card. ; log:The Golden Card has closed. The sign hangs in your kitchen, on one nail.
`}]);

/* ---- your child ---- */
E.add('monster',{i:'🌉',w:{x:'kid'},gap:3,pr:12},[
{t:'There’s one under the bridge',a:[18,75],ages:{x:[4,7]},p:'The little bridge by the mill',d:'{^x} won’t cross the little bridge. There’s somebody under it.',b:`
# start
{^x} has stopped in front of the bridge like a small, determined goat.
“No,” says {x}.
“It’s only a bridge.”
“There’s one UNDER it,” says {x}. {x.He} holds up one hand and all its fingers. “He’s got this many teeth.”
> “Five teeth isn’t many.” => {^x} looks at {x.his} hand. {x.He} hadn’t thought of that. “They’re BIG,” {x.he} says after a while. -> look ; happy+2 ; keep:teeth
> Get down on your knees and look underneath. => Water. Stones. A shoe. “Is he there?” whispers {x}. “He’s not in,” you whisper back. “His shoe is, though.” -> look ; keep:shoe ; bond:x+4
> Draw a kunai. “I’ll deal with him.” => {^x} goes white. “NO!” yells {x}, and hangs on to your arm with {x.his} whole weight. “He LIVES there!” -> look ; keep:kunai
# look
“What’s he like?” you ask.
{^x} thinks. “He’s cold,” says {x}. “And nobody ever says hello. They only ever walk over him.” Then, a good deal more quietly: “When you’re away, I tell him where you are.”
You’re crouching on a path, [kage:the whole village is waiting for you|you’re already late], and there’s a lump in your throat as big as a fist.
> “What do you tell him?” => “That you’re coming back,” says {x}. “He asks EVERY time.” -> shop ; keep:comeback ; bond:x+8
> “Then we should bring him something.” => “Soup,” says {x} at once. {x.He}’s had it all planned for ages. {x.He} only needed somebody with a pot. -> shop ; keep:soup ; bond:x+6
# shop
You need a pot. You need soup. You need, {x} says, “a cloth for his neck, because he’s got no neck.”
{x.He} walks ahead of you through the market with {x.his} hands behind {x.his} back. That’s how you walk. Nobody’s ever told you that.
“It’s for somebody I know,” {x} explains to the vegetable lady. “He’s big. He lives in the damp.” The vegetable lady looks at you.
> “My cousin,” you say. => She gives you the good carrots. “I’ve got one like that,” she says. -> gift ; happy+4
> Let {x} do the talking. => It takes an hour. By the end half the market knows about it. Somebody’s given {x.him} a sock, a big one. “Only one,” {x} says in the evening, “because of the other shoe.” -> gift ; happy+4 ; bond:x+3 ; keep:sock
# gift
So now, in the evening, you’re standing on the little bridge with a pot of soup and a blanket.
{^x} leans over the rail. “HELLO,” {x.he} calls, very politely. “I’VE BROUGHT SOMEBODY.”
> Answer. In a deep voice. From behind your hand. => “...thank you...” rumbles the bridge. {^x} stares at the bridge. {^x} stares at you, for a very long time. Then {x.he} takes your hand. {x.He} knows. {x.He}’s decided not to. -> end ; bond:x+8 ; happy+7 ; keep:voice ; mem:x=You brought soup to the monster under the bridge. ; log:There’s a monster under the little bridge. You and {x} took him some soup.
> Keep quiet. Wait with {x.him}. => It gets dark. A frog says something. “That’s him,” breathes {x}, blissful, and walks across the bridge as if it had never been anything else. The next morning the pot’s empty. You never do find out who. -> end ; bond:x+8 ; happy+7 ; keep:quiet ; mem:x=You brought soup to the monster under the bridge. ; log:There’s a monster under the little bridge. Somebody ate the soup.
`},
{t:'Whose tooth is that?',ok:1,a:[22,80],ages:{x:[8,12]},p:'The headmaster’s bench',d:'You’ve been sent for by {x}’s teacher. {^x} hit somebody. {x.He} won’t say why.',b:`
# start
There’s a bench outside the classroom. It’s made for people with very short legs. You’re sitting on it with your knees up to your ears.
Next to you sits {x}. {x.His} lip’s split. {x.He}’s looking straight ahead.
Through the door you can hear somebody crying, and a father shouting.
> “Did you win?” => {^x} looks at you, shocked. Then the corner of {x.his} mouth twitches, and it hurts, because of the lip. “A bit,” says {x}. -> why ; keep:win ; happy+2
> “Tell me.” => “No,” says {x}. It isn’t cheek. {x.He}’s holding something shut, with both hands. -> why ; keep:asked
> Say nothing. You had a bench like this once. => After a while a small shoulder’s leaning against you. It might be by accident. -> why ; bond:x+4 ; keep:silent
# why
The teacher comes out with a tooth in a saucer. “Riku is missing this,” he says. “And I’m missing an explanation.”
{^x} opens {x.his} fist. In it there’s a drawing, crumpled up very small. A bridge. And underneath it, somebody with five teeth and a bowl.
“He said there’s no such thing,” says {x}. “He said you made the voice.” [miss1:You know nothing about a voice. “Mum. Dad. Whoever,” {x} says to the floor. “I used to go there on my own. I told him where you were.”|voice:{x.His} voice goes. “I KNOW you made the voice.”|“I know there isn’t one,” {x.he} says. “I’m not STUPID.”]
“But he LAUGHED at it.”
> “Then the tooth’s a fair price.” => The teacher coughs. “Officially,” you say to {x}, “that was wrong.” “And unofficially?” You’re getting up, you’ve got a cramp in both legs. “Your thumb goes on the OUTSIDE.” -> sorry ; keep:proud ; bond:x+7
> “You don’t hit somebody because he laughs.” => “What do you do, then?” asks {x}. It’s not a trick. {x.He} really wants to know. And you’ve got to think about it for quite a while. -> sorry ; keep:taught ; bond:x+3
# sorry
Riku’s father is still shouting. Riku is seven, he’s got a wet face, and a gap to whistle through.
{^x} goes up to him. {x.He} holds out the tooth, in the saucer.
“He collects them,” {x} says gruffly. “Under the bridge. He’s only got five.”
> Leave them to it. => The next day there’s a pot of soup on the little bridge. And next to it, on a leaf, a tooth. And two children lying on their stomachs with their heads over the edge, waiting. -> end ; bond:x+8 ; happy+6 ; keep:riku ; mem:x=You sat on the short bench with {x.him}. ; log:{^x} knocked out somebody’s tooth over the monster under the bridge. By the next day they were friends.
> Invite Riku’s father for a drink. He looks as though he needs one. => “I’ve got one under the stairs,” he says after the second cup, very quietly. “When I was little. He had a hat.” You drink to the hat. -> end ; bond:x+6 ; happy+5 ; keep:riku father ; mem:x=You sat on the short bench with {x.him}. ; log:{^x} knocked out somebody’s tooth over the monster under the bridge. You made friends with the tooth’s father.
`},
{t:'Now you wait',ok:1,a:[32,95],gap:4,ages:{x:[13,22]},p:'The gate',d:'{^x} is going out through the gate today without you. {x.He} says it’s no big thing.',b:`
# start
“It’s no big thing,” says {x} for the third time.
{x.He}’s got a new rucksack. [x.adult:{x.He}’s as tall as you.|{x.He}’s nearly as tall as you.] {x.His} first long mission: three weeks, over the border, and you’re not going to be there.
You packed socks. {^x} took them out. You put them back in. It’s been going on since yesterday.
> “Have you got everything?” => “YES.” “Socks?” The look {x.he} gives you is your own. You know exactly how it feels from the inside. -> gate ; happy+2
> Say it: “I’m scared.” => {^x} stops with one strap over {x.his} shoulder. “YOU?” {x.he} says. You can see {x.him} rebuild the whole of {x.his} childhood in there, with that in it. -> gate ; keep:saidscared ; bond:x+8
# gate
The others are already waiting on the road. They’re all looking tactfully at trees.
[riku:One of them’s got a gap in his teeth. He waves to you. “We’ll look after each other, [she:ma’am|sir]!” whistles Riku.|One of them drops his rucksack and picks it up again upside down. They’re so young. Were you ever that young?]
“You always went, too,” says {x}. “I stood here every time. Just here.” {x.He} scuffs the ground with {x.his} foot. There really is a dip there. “It’s your turn now.”
> “What did you do, all that time?” => “I told somebody where you were,” says {x}, and goes pink. “It helps.” -> wait ; keep:told ; bond:x+6
> Do up {x.his} top button. {x.He} hates that. => {x.He} lets you. That’s how you know. -> wait ; bond:x+6 ; keep:button
# wait
Three weeks.
[ninja:You’ve faced people who could break stones with their hands.|You’ve lived through a war or two, one way or another.] This is worse.
On the ninth night you’re standing on the little bridge by the mill with a pot of soup. Nobody’s here. You look round twice.
Then you lean over the rail.
> “[x.f:She’s|He’s] somewhere over the border,” you tell the dark. “[x.f:She|He] took the socks.” => Nothing answers. It does help. On the twenty-second day {x} comes up the road with a limp and a sunburn, talking before {x.he}’s even at the gate. You’re standing in the dip. You fit exactly. -> end ; bond:x+12 ; happy+10 ; heal+8 ; mem:x=You waited in the dip by the gate. ; log:{^x} went on {x.his} first long mission. You stood on the bridge and told the monster where {x.he} was.
> Leave the soup and go home. You’re being silly. => In the morning the pot’s empty and washed up. There’s a little note in it, in very old, round handwriting: “THEY ALWAYS COME BACK. THANK YOU FOR ALL THE SOUP.” You never tell anyone. On the twenty-second day {x} comes home. -> end ; bond:x+9 ; happy+10 ; heal+10 ; item:A note from under a bridge=“They always come back. Thank you for all the soup.” ; log:{^x} went on {x.his} first long mission. Somebody under the bridge wrote you a note.
`}]);
E.add('ask',{i:'❓',w:{x:'kid'},gap:4,need:'ninja'},[
{t:'A question at breakfast',a:[22,80],ages:{x:[6,11]},p:'The breakfast table',d:'{^x} has got a question. {x.He}’s been working up to it since Tuesday.',b:`
# start
{^x} is drawing patterns in {x.his} rice porridge. Then {x.he} puts the spoon down.
“Have you ever made somebody dead?”
The pan goes on sizzling. It’s got very loud in here.
> [killer:“Yes.”|“No. But I’ve been there when it happened.”] => {^x} nods, as if you’d told {x.him} how tall a tree is. {x.He} picks the spoon up again and doesn’t eat anything. -> more ; keep:truth ; bond:x+4
> “Who’s been talking to you?” => “Everybody,” says {x}. “At the Academy. We were comparing. You know. Parents.” -> more ; keep:dodge
> “Eat your porridge.” => {^x} eats {x.his} porridge. {x.He} looks at your hands the whole time. You’d never noticed how much hands do at breakfast. -> more ; keep:silent
# more
“Was it a bad one?” asks {x}.
You could say yes. It’d be so easy. They were bad, we’re good, eat up.
[killer:You’re thinking of a face. You always think of the same one.|You’re thinking of somebody’s boots, sticking out of the grass.]
> “I don’t know. I didn’t have time to ask.” => {^x} is quiet for such a long time that your tea gets cold. “I’d have asked,” {x.he} says then. {x.He} isn’t accusing you. {x.He}’s only noticing. -> hands ; keep:didntask ; trauma+4 ; bond:x+6
> “Somebody’s child. They always are.” => “Like me?” asks {x}. “Like you,” you say. “Bigger. But like you.” -> hands ; keep:somebodys ; bond:x+6
> “There was one who let ME go.” => You’ve never told anybody that. A young one, by a stream, with a spear. He looked at you, and looked round, and stepped aside. “What was his name?” asks {x}. You’ve been wondering that for years. -> hands ; keep:letgo ; heal+6 ; bond:x+7
# hands
{^x} has got down from {x.his} chair and gone to the window. Outside, somebody’s sweeping.
“Does he know?” asks {x}. “The one you. Does his mum know where he is?”
You’ve washed that pan three times now.
> “I don’t think so.” => “Somebody ought to tell her,” says {x}. {x.He} thinks. “I’ll put it in with the prayers. She can pick it up there.” -> walk ; heal+4 ; keep:prayers ; bond:x+3
> Put the pan down. Go and stand next to {x.him}. => You both watch the man sweep. He’s doing it very badly. He misses the same leaf every time. It helps, a bit, to be angry about a leaf. -> walk ; bond:x+4
# walk
{^x} slips down from the chair. {x.He} comes round the table and takes your hand, turns it over, examines it, back and front, like something from the river.
“They’re warm,” {x.he} says at last, rather relieved.
“I’m still going to be a [x.f:kunoichi|ninja],” says {x}. “But I’m going to ask.”
> “Then you’ll be a better one than me.” => “Yes,” says {x} kindly, and finishes your breakfast. -> end ; bond:x+8 ; happy+4 ; heal+8 ; keep:better ; mem:x={x.He} asked you at breakfast if you’d ever killed anybody. ; log:{^x} asked you at breakfast whether you’d ever killed anybody.
> “Sometimes there isn’t time.” => “Then I’ll ask QUICKLY,” says {x}. -> end ; bond:x+7 ; heal+5 ; keep:quick ; mem:x={x.He} asked you at breakfast if you’d ever killed anybody. ; log:{^x} asked you at breakfast whether you’d ever killed anybody. {x.He} means to ask first, and quickly.
`},
{t:'Quickly',a:[30,95],gap:6,ages:{x:[14,40]},p:'Your garden step',d:'{^x} has come home from the border with somebody you don’t know.',b:`
# start
{^x} is sitting on the garden step, and next to {x.him} sits a stranger, with a bandaged foot and a bowl of your soup.
“This is Hideki,” says {x}. “He tried to stab me.”
“Good evening,” says Hideki, and gets up so politely that he falls over.
> “Good evening. More soup?” => “Yes please,” say both of them. They’re the same age. It’s unbearable how much the same age they are. -> bowl ; keep:soup ; happy+3
> Step between them. => “It’s all RIGHT,” says {x}. “We’re finished with that bit.” {x.He} moves you gently to one side. When did {x.he} start being able to do that? -> bowl ; stat:strength+1
# bowl
Hideki eats like somebody who isn’t sure if there’ll be more. {^x} pushes the bread over to him without looking. You wonder where {x.he} picked that up. Then you remember who always did that at your table.
“My mum thinks I’m on a training course,” says Hideki into the soup.
“MINE thought I was picking up medicine,” says {x}.
[ask.prayers:“{x.He} asked me if my mother knew where I was,” Hideki says to you. “In the middle of the FIGHT.” You think of a small person at a window, with {x.his} forehead on the glass.|They look at each other and snort, both at once, soup everywhere. Children. They’re children with knives.]
> “Does she worry much?” => “She counts the socks,” says Hideki. You nod. You know about counting socks. -> tell ; happy+3
> Get out the good blanket. => It’s only a blanket. He looks at it as if you’d handed him a passport. -> tell ; bond:x+4 ; heal+3
# tell
“It was dark,” says {x}. “He was on top of me, he had the knife, and I thought, now. Quickly.”
{x.He} looks at you.
“So I asked him what his name was.”
[quick:“You said I’d do it QUICKLY,” {x.he} adds. “It came out as one word. WHATSYOURNAME.”|better:“You said I’d be better at it than you.” {x.His} hands are trembling, now, afterwards. “I don’t know. I was only faster.”|“I don’t know where I got it from,” says {x}. You could tell {x.him}. There was a breakfast once.]
“And I SAID it,” says Hideki, still baffled. “You do, don’t you? If someone asks. And after that I couldn’t do it any more.”
> Sit down with them. You need to. => So there you are, three on a step made for two. Somebody passes you a spoon. -> end ; bond:x+13 ; happy+9 ; heal+15 ; mem:x={x.He} asked a boy with a knife what his name was. ; log:{^x} asked an enemy his name instead of killing him. He stayed for soup.
>?letgo| “There was one who let me go, once. By a stream. I never asked.” => It’s quiet. Hideki has stopped eating. “With a spear?” he says. “My uncle tells that one. He always says he hopes [she:she|he] got home.” -> end ; bond:x+12 ; happy+12 ; heal+22 ; mem:x={x.He} brought home the nephew of the man who once spared you. ; log:{^x} asked an enemy his name. His uncle was the one who once let you go.
`}]);

/* ---- a friend, a hole, and no questions ---- */
E.add('turtle',{i:'🕳️',w:{x:'friend'},gap:3},[
{t:'Bring a shovel',a:[13,80],ages:{x:[12,90]},p:'The hill behind {V}, after midnight',d:'A note from {x}: “Midnight. Bring a shovel. Don’t ask.”',b:`
# start
{^x} is standing on the hill by a very big sack. It’s got a very unfortunate shape.
“You came,” says {x}. {x.He} sounds as if {x.he}’d have understood if you hadn’t.
You’ve got a shovel. You’ve got a friend. You’ve got quite a lot of questions.
> Dig. => It’s good earth. After half an hour you’re both in it up to your hips and you still haven’t asked. You’re rather proud of it. -> dig ; keep:trusted ; bond:x+6 ; stat:strength+1
> “Just tell me how many.” => “How many WHAT?” asks {x}. Then {x.he} looks at the sack, and at you. “Oh no,” says {x}. “No! What do you THINK of me?” -> dig ; keep:howmany ; happy+3
> “Whoever it was, they’ll have had it coming.” => {^x} stares at you, horrified and quite moved. “You’d have helped me even THEN,” says {x}. -> dig ; keep:loyal ; bond:x+5 ; happy+3
# dig
{^x} unties the sack.
In it is a tortoise. An enormous one. As big as a washtub, and as dead as a stone, and with a little ribbon round its neck.
“Her name was Mrs. Commander,” says {x}. [x.hot:“If you laugh, I’ll put you in there with her.”|x.soft:{x.He} strokes the shell. “I got her when I was four. She was supposed to outlive me.”|“She bit three generals,” says {x}. “I’ve never respected anybody more.”]
“I couldn’t bury her in the daytime. People think I’m, you know.” {x.He} waves a hand at {x.himself}, at all of it. “Somebody.”
> Take off your hat. => {^x} hasn’t got a hat, so {x.he} takes off {x.his} forehead protector. It’s the first time you’ve seen {x.him} without it. There’s a white stripe. -> watch ; bond:x+5
> “Was there anything she liked?” => “Lettuce,” says {x}. “And biting.” You’ve got half a pickled radish on you. It has to do. -> watch ; bond:x+5 ; keep:radish
# watch
A light on the path. Somebody’s coming up the hill, with a lantern and a dog.
You both drop flat into the hole. {^x}, you, and Mrs. Commander, cheek to cheek to shell.
The dog stops. The dog looks down at the three of you. It’s got a very thoughtful face.
> Look at the dog. Put a finger to your lips. => The dog thinks it over. It sits down in front of the hole, so that nobody can see in, and scratches its ear until its master’s out of sight. “I’m going to find out where that dog lives,” whispers {x}, “and buy it a SAUSAGE.” -> speech ; happy+5
> “Woof,” says {x} in a very deep voice. => It’s the worst dog you’ve ever heard. The real dog’s so embarrassed that it drags its master all the way back down the hill. -> speech ; happy+5 ; bond:x+3
# speech
You stand by the hole. Somebody ought to say something.
“You do it,” says {x}. “I can’t. My face is doing something.”
> “She was slow, and she never once turned back.” => {^x} makes a sound like a hinge. -> end ; bond:x+10 ; happy+3 ; keep:slow ; mem:x=You buried {x.his} tortoise with {x.him} at midnight, and asked no questions. ; log:You helped {x} bury something at midnight. It was a tortoise. It had a ribbon.
> “Three generals. May the fourth be waiting for her.” => {^x} is laughing and crying at once, and has to hold on to the shovel. -> end ; bond:x+10 ; happy+5 ; keep:generals ; mem:x=You buried {x.his} tortoise with {x.him} at midnight, and asked no questions. ; log:You helped {x} bury something at midnight. It was a tortoise. She’d bitten three generals.
`},
{t:'My turn',a:[16,90],ages:{x:[14,110]},p:'Your place, after midnight',d:'Something’s gone very wrong tonight. There’s only one person you can send for.',b:`
# start
It’s a long story. It’s got a goat cart in it, a wager, and the statue in front of the [v_konoha:council hall|main hall]. The statue’s lying in your yard. In two pieces.
It’s got to be back up by sunrise.
You wrote: “Bring a shovel. Don’t ask.”
And now {x}’s standing at your gate. With a shovel. And a rope, a bucket of mortar, and a false beard.
> “A BEARD?” => “You wrote don’t ask,” says {x}. “I had to prepare for everything.” -> lift ; happy+4
> “I can explain.” => “Don’t you dare,” says {x}. “I’ve been looking forward to this ever since the tortoise.” -> lift ; bond:x+5
# lift
You wouldn’t think how heavy a founder is.
{^x} takes the legs. You take the end that’s got opinions. Half {V} is asleep, and the other half’s a dog.
At the corner by the bathhouse you meet the night watch. He holds up his lantern. He sees two people, a rope, and a pair of stone feet under a blanket.
> “Our uncle. He’s had a bit much.” => “Good night, Uncle,” says the night watch. He’s new. {^x} has bitten right through the false beard. -> rest ; keep:uncle ; happy+4
> [kage:“You haven’t seen the {kagename}.”|“You haven’t seen anything.”] => “I NEVER see anything,” says the night watch, deeply offended, and blows out his lantern so as to see it even less. -> rest ; keep:nothing
> Run. => You run. With a statue. It’s the stupidest thing you’ve ever done, and you do it in step. -> rest ; keep:ran ; stat:strength+1
# rest
You have to put him down behind the fish market. Only for a moment. Your arms are a hand’s width longer than this morning.
[turtle.loyal:“When you thought it was a person in that sack,” pants {x}, “and you just started DIGGING.” {x.He} shakes {x.his} head. “I’ve thought about that every single day.”|turtle.howmany:“You asked me how MANY,” pants {x}. “That night. With the sack.” {x.He}’s started giggling and can’t stop. “How MANY!”|“You didn’t ask,” pants {x}. “That night, with the sack. I’d worked out a whole speech, and then you just dug.”]
The founder’s lying on his back between the crates and looking at the stars. He’s got a very peaceful expression, close to. Nobody’s ever seen him from so close.
> “He’s got a hole in his nose.” => He’s got a swallow’s nest in his nose. You move it, with two fingers and four held breaths, on to his ear. They’re still there today. -> up ; happy+5 ; keep:swallows
> “On three.” => “On three, or after three?” It’s the oldest question there is. You lift at two different times. He’s only got nine toes now. {^x} puts the tenth in {x.his} pocket. -> up ; happy+5 ; keep:toe
# up
The sky’s getting light. The mortar’s holding. The founder’s standing. He’s looking very slightly to the left now. He looks better for it, if anything.
You’re both sitting at his feet with mortar in your hair.
“She’d have liked that,” says {x}. “Mrs. Commander.”
> “So are we even?” => {^x} thinks about it. [x.hot:“Even is for people you don’t like.”|x.soft:“I’d rather not be,” says {x}. “If we’re even, you might stop.”|“No,” says {x}. “The beard was extra.”] -> end ; bond:x+13 ; happy+9 ; heal+6 ; mem:x=You put the founder back up together before sunrise. ; log:{^x} came at midnight with a shovel and a false beard, and didn’t ask.
> “One day I’ll tell you what happened.” => “No you won’t,” says {x} contentedly. The founder still looks to the left today. Schoolchildren learn why. It’s to do with his wisdom. -> end ; bond:x+12 ; happy+9 ; heal+6 ; mem:x=You put the founder back up together before sunrise. ; log:{^x} helped you with the statue. The founder looks to the left now.
`}]);

/* ---- somebody you can't stand ---- */
E.add('pit',{i:'🪤',w:{x:'foe'},gap:3,pr:10},[
{t:'Down the same hole',a:[10,75],ages:{x:[9,90]},p:'A pit, three metres deep',d:'You’ve fallen down a hole. That’s not the bad part. Somebody was already in it.',b:`
# start
You land on something. The something says a word you didn’t think {x} knew.
“You,” says {x}.
“You,” you say.
An old bear pit. Smooth walls, three metres. Up at the top, a circle of sky. Of all the people in the world.
> “Did YOU dig this?” => “And then I got IN it?” says {x}. “Yes. It’s a very subtle plan.” -> try ; keep:accused
> Get off {x.him}. Slowly. With dignity. => You put a hand in {x.his} face doing it. You couldn’t swear it was an accident. -> try ; happy+2 ; keep:dignity
# try
You try it on your own. It’s so smooth that you slide down on your nose. {^x} watches. {^x} tries it. {^x} slides down on {x.his} nose. You watch.
“One of us could stand on the other one’s shoulders,” says nobody. For an hour.
[x.hot:“I’m not standing on the bottom,” says {x} at last.|x.soft:“I’d go at the bottom,” mumbles {x}. “If you didn’t make a thing of it.”|“I hate it when it’s the obvious one,” says {x} at last.]
> “I’ll go at the bottom.” => {^x} looks for the catch. {x.He} looks for quite a while. “Why?” {x.he} asks. “Because I’m hungry,” you say. -> up ; keep:bottom ; bond:x+10
> “Heads or tails?” => It’s tails. You both insist it was obviously an odd toss. Four tosses later you’re on the bottom. Or on top. By then you’ve both lost count. -> up ; keep:coin ; bond:x+5 ; happy+2
# up
{^x} is out. You can hear {x.him} up there, brushing off the dirt.
Then you can’t hear anything any more.
The circle of sky’s empty. It stays empty for quite a while. Of course. Of COURSE.
> “I hope you step in something!” => Then a rope comes down. “I had to go and FIND one,” says {x} from above, absolutely furious. “What did you THINK?” -> rope ; keep:doubted
> Wait. => You count to a hundred. At ninety-three a rope comes down. “You didn’t shout,” says {x} from above. It sounds as if that bothers {x.him}. -> rope ; keep:trusted ; bond:x+8
# rope
You’re both sitting on the edge, legs dangling. There’s one apple between you. It fell in after you, so it’s nobody’s.
“I still can’t stand you,” says {x}.
“Me neither. You.”
> Break the apple in half. Give {x.him} the bigger half. => {^x} measures it. “This doesn’t mean anything,” says {x} with {x.his} mouth full. -> end ; bond:x+14 ; keep:apple ; mem:x=You shared a hole and an apple. It didn’t mean anything. ; log:You fell down a hole and {x} was already in it. It didn’t mean anything.
> “What is it you’ve got against me, actually?” => {x.He} tells you. It’s about something you said once, years ago, in passing. You can’t even remember it. {x.He} knows it by heart. “Oh,” you say. “That was me being an idiot.” {^x} hadn’t got anything ready for that. -> end ; bond:x+18 ; heal+4 ; keep:sorry ; mem:x=You asked {x.him} what {x.he} had against you, and said sorry. ; log:You fell down a hole and {x} was already in it. You found out what {x.he}’d had against you.
`},
{t:'The rope again',a:[14,90],ages:{x:[12,110]},p:'A ravine in the rain',d:'You’re hanging from a root. It’s a long way down. And somebody up there says: “Oh, for heaven’s sake.”',b:`
# start
The path’s gone. It just went. Now you’re hanging from a root over a ravine, and the root’s begun to think it over.
“Oh, for HEAVEN’S sake,” says a voice up there.
{^x} looks over the edge. The rain’s dripping off {x.his} nose on to yours.
“Are you following me?” you pant.
“I live just over there,” says {x}. “YOU’RE following ME.”
> “Have you got a rope?” => “I’ve ALWAYS got a rope,” says {x}. “Since then. What do you think of me?” -> pull ; bond:x+6 ; keep:rope
> “I can manage.” => The root goes crack. “Yes,” says {x}, “I can see that.” {x.He} is already lying on {x.his} stomach with {x.his} arm out. -> pull ; keep:manage
# pull
{x.He} pulls. You climb. The edge crumbles. For a moment you’re both sliding, and {x} says that word again, and digs {x.his} feet in, and doesn’t let go.
{x.He} could have. It’d have been quite easy. Nobody’d have seen.
Then you’re lying next to each other in the mud, looking up into the rain.
> “Why didn’t you let go?” => {x.His} answer takes a while. [x.hot:“Who’d I be angry at then?”|x.soft:“I thought about it afterwards,” says {x}. “Not during.”|“You’d have landed on my beans,” says {x}. “They’re just coming up.”] -> mud ; bond:x+10
> “This doesn’t mean anything.” => “Nothing at all,” says {x}. {x.He} hasn’t let go of your sleeve yet. Neither of you mentions it. -> mud ; bond:x+10 ; happy+3
# mud
It takes a while before either of you can stand.
“Your shoe,” says {x}.
You look down. One foot’s got a shoe on it. The other one’s looking up at the rain. A long way below something goes plop.
[pit.coin:“Heads or tails,” says {x}. “Loser goes barefoot.” Four tosses later you’re hopping. It was OBVIOUSLY an odd toss.|pit.bottom:“You went at the bottom,” says {x} suddenly. “In that pit. I’ve never worked out why.” {x.He} kneels down in the mud with {x.his} back to you. “Get on. Before I think about it.”|{^x} breathes in through {x.his} nose. {x.He} pulls off {x.his} own left shoe and holds it out. “It’s too big for you,” says {x}. “And it stinks. I’m glad.”]
> Accept it. Complain the whole way. => So does {x.he}. You do it in turns. It’s the first conversation you’ve ever had in which you both agreed: about the path, the rain, and the council. -> soup ; happy+4 ; bond:x+5
> “You’re being nice.” => “TAKE that back,” says {x}. You take it back. {x.He} calms down. -> soup ; happy+4 ; bond:x+4
# soup
{x.His} house is small and dreadfully tidy. There’s soup. {x.He} gives you the bowl with the chip in it. Then {x.he} gives you the good one.
On the shelf there’s an apple core, dried up, on a little dish.
{^x} sees you seeing it.
> Don’t say a word. => “Thank you,” says {x} after a while, to the soup. [apple:It’s the bigger half. You’d know it anywhere.|You wonder if that’s the one from the pit. You’re almost certain.] -> end ; bond:x+15 ; happy+7 ; heal+6 ; mem:x={x.He} pulled you out of a ravine, and you saw what was on the shelf. ; do:unfoe ; log:{^x} pulled you out of a ravine. It still doesn’t mean anything. You go there on Fridays.
> “You KEPT it?” => “It’s a WARNING,” says {x}, scarlet. “To myself.” You laugh until you spill the soup. {x.He} throws a cloth at your head. You’ve never felt so welcome anywhere. -> end ; bond:x+14 ; happy+9 ; heal+6 ; mem:x={x.He} pulled you out of a ravine, and you saw what was on the shelf. ; do:unfoe ; log:{^x} pulled you out of a ravine and kept an apple core. You go there on Fridays.
`}]);
E.hook('unfoe',function(C){var p=C.P.x,n=p&&S.npc&&S.npc[p.id];if(!n)return '';if(n.st==='enemy'||n.st==='rival')n.st='';if((n.rel||0)<20)n.rel=20;return '🤝 '+p.n+' isn’t an enemy any more';});

/* ---- somebody who isn't there any more ---- */
E.add('cup',{i:'🕯️',w:{x:'lost'},gap:6},[
{t:'One cup too many',a:[8,90],p:'Your table',d:'You’ve laid the table. You’ve put out one cup too many again.',b:`
# start
It’s nothing much. You’re laying the table, you’re thinking about something else, and then there’s a cup.
{^x}’s cup.
Your hand did it by itself. Your hand hasn’t been told yet.
> Put it back. => You put it back on the shelf. It’s a small sound, a cup on a shelf. You’re still standing there a while later. -> smell ; keep:putback
> Leave it there. Pour some tea. => It steams. You sit down opposite. [LOVE:{^LOVE} comes in, sees it, and just sits down next to you without a word.|You drink yours. The other one gets cold in its own good time.] -> smell ; keep:poured
# smell
In the drawer there’s still a coat, a scarf, something. You’ve been walking round that drawer for quite some time.
You open it. For one breath {x.he}’s there. Completely. Then it’s wool.
> Put it on. => It’s too big, or too small. It’s warm, though. You wear it all day. Nobody says anything, and the baker gives you a bun for nothing. -> walkout ; keep:wore ; heal+6
> Give it to somebody who’s cold. => There’s a boy at the gate who’s always got blue hands. He puts it on and turns up the collar, exactly the way {x} always did. You have to look at a wall. -> walkout ; keep:gave ; heal+8 ; rep+1
# walkout
You go out. It’s one of those evenings when all the windows are lit.
You go past the place where {x} always stopped to look at something. It was never anything special. A cat. A crooked chimney. “Look at THAT,” {x.he}’d say, and you’d be late again.
You stop. You look.
> Say it. “Look at that.” => Next to you a small boy stops too. He looks where you’re looking. “It’s CROOKED,” he says after a while, full of admiration. And off he goes and tells somebody. -> ask ; heal+6
> Walk on quickly. => You’ve gone ten steps. Then you go back the ten steps. It’s a really very crooked chimney. -> ask ; heal+4
# ask
In the evening you try to remember what it was {x} always said. When you went out of the door. There was something. Every time.
It was the most ordinary sentence in the world.
> Say it out loud. => You’d forgotten how it sounded. It sounds a bit like {x}, in your mouth. You go out of the door, just to have it said to you. -> end ; heal+12 ; happy+2 ; keep:said ; log:You put out a cup for {x} by mistake. You remembered what {x.he} always said.
> It’s gone. => You sit on the step until it’s dark. It’s gone. Then somebody goes by, whistling, and calls over the fence: “Take a coat!” And there it is. That was it. TAKE A COAT. You laugh, and then not. -> end ; heal+12 ; keep:coat ; log:You put out a cup for {x} by mistake. “Take a coat,” {x.he} always said.
`},
{t:'The cup gets used',ok:1,a:[14,95],p:'Your table',d:'It’s somebody’s birthday today. Somebody who isn’t having them any more.',b:`
# start
{^x} would have had a birthday today. You didn’t have to look it up. You woke up with it.
The cup’s still on the shelf. It’s got a bit of dust in it.
It’s [cup.coat:cold out. You’ve got your coat on.|a day like any other. That’s the cheek of it.]
> Go to the grave. => There’s already somebody there. You’ve never seen them before. An old man, with flowers that are much too big. -> stranger ; keep:grave
> Cook {x.his} favourite. => You’ve cooked for far too many. You stand there with a ladle and enough food for a wedding. There’s a knock at the door. An old man, with flowers that are much too big. -> stranger ; keep:cooked
# stranger
“You won’t know me,” says the old man. “I only knew {x} for one afternoon.”
He turns his hat round in his hands.
“It was raining, and I was sitting on a wall, and I’d decided something. Something stupid. And {x} sat down next to me and talked about, about a goat, I think. For three hours. And then {x.he} looked at the sky and said, ‘Well then, see you tomorrow.’”
“And then you’ve got to be there, haven’t you? When somebody says that.”
> “{x.He} never told us.” => “No,” says the old man. “I don’t think {x.he} noticed anything. That’s what I’ve been trying to say all this time.” -> coat ; heal+10
> Take down the cup. Wipe it out. => He holds it in both hands. He doesn’t know whose it is. Or he does. -> coat ; keep:used
# coat
He’s still got his hat in his hands. He’s got something else in there too, in the lining. He gets it out with two fingers: a button.
“That came off,” he says. “That afternoon. I found it when I got home. I ought to have brought it back. But then I’d have had to say how I’d come by it.”
It’s an ordinary button. [cup.wore/cup.gave:You know the coat. It’s been one short all this time. You’d always thought it had got lost in the wash.|You know the coat it’s from. You could draw that coat with your eyes shut.]
> “Keep it.” => “I’d hoped you’d say that,” says the old man, and shuts his hand so quickly that you both have to smile. -> pour ; heal+6
> Take it. Hold it for a moment. Give it back. => It’s warm from his hand. For as long as it’s in yours, there are three of you. -> pour ; heal+8
# pour
You sit there until the tea’s finished. You tell him about {x}, what {x.he} was really like, [cup.said:and that sentence at the door|and the thing with the coat, and how loud {x.he} could be in the mornings]. He tells you about the goat.
It’s peculiar. You know somebody your whole life, and there’s still an afternoon left over.
At the door he puts his hat on.
> “Well then. See you tomorrow.” => He stands there quite still for a moment. Then he nods, about seven times. He comes the next day. He brings his own cup. -> end ; heal+20 ; happy+8 ; keep:friend ; log:On {x}’s birthday a stranger told you about one afternoon. He comes for tea now.
> Give him the cup to take home. => “I can’t take that,” says the old man. He takes it. There’s a gap on your shelf now. You look at it sometimes. It’s the shape of something that’s being used. -> end ; heal+20 ; happy+6 ; keep:gavecup ; log:On {x}’s birthday a stranger told you about one afternoon. You gave him the cup.
`}]);

/* ---- the goat next door ---- */
E.add('goat',{i:'🐐',gap:2,pr:-6},[
{t:'She’s on the roof again',a:[7,85],p:'The garden next door',d:'There’s a goat on your roof. She belongs to the neighbour. She’s looking down at you as if YOU were the odd one.',b:`
# start
You wake up because somebody’s walking about over your bed. With hooves.
There’s a goat on the roof. She’s eating your washing. She’s got as far as the second sleeve.
“That’s Duchess,” calls Mrs. Ozu over the fence. She’s ninety, and about as tall as the fence. “She doesn’t like being called down. You have to INVITE her.”
> “Duchess, would you care to come down?” => The goat chews. She thinks it over. She’s in no hurry. She’s got a sock. -> war ; keep:polite ; happy+2
> Climb up and get her. => You’re up. The goat’s down. You’re never quite sure how that happened. Now YOU’RE on the roof, and somebody’s eaten the ladder. Not all of it. The important bit. -> war ; keep:climbed
> Shout. => “BAAAAH,” says the goat, at exactly the same volume. You shout for a quarter of an hour. She’s got more stamina. -> war ; keep:shouted
# war
In the next three weeks she eats: your hat, a door mat, half a scroll about patience.
[kage:On Tuesday she turns up in the {kagename}’s office. Nobody’s able to say how she got past eleven guards. She’s sitting in the chair.|On Tuesday she turns up at the market, and everybody greets her. Nobody greets you.]
You build a fence. She stands next to you while you do it and watches, with interest. The moment you’ve finished she jumps over it. Then back. Then over it again. She LIKES it.
> Build it higher. => She likes that even more. People have started bringing cushions. -> thief ; keep:higher ; stat:stamina+1 ; happy+3
> Pull it down again. Give in. => That night she sleeps outside your door like a dog. You step on her in the morning. You both apologise. -> thief ; keep:gavein ; bond:@goat+10
# thief
Then, one night: footsteps. Two men, with a sack, in Mrs. Ozu’s garden. She’s asleep. She’s deaf as a post after nine.
On your roof stands a goat. She looks at the men. She looks at you. She’s waiting.
> Open the gate for her. => You’ve been in a few fights. You’ve never seen anything like it. She takes them one after the other, with a run-up. The second one asks you for help. “I’m only the neighbour,” you say. -> morning ; happy+4 ; keep:unleashed
> Jump the fence, next to her. => You take the left one. She takes the right one, and then she takes the left one too, because you weren’t quick enough for her. -> morning ; hp-1 ; keep:side ; bond:@goat+10
# morning
Mrs. Ozu comes out at sunrise and finds a sack, a boot and a set of teeth.
“Has she been a nuisance?” she asks.
> “Not at all.” => On your doorstep there’s a cheese. It’s the best cheese in {V}. It’s got one small bite out of it, right in the middle. Somebody wanted it to be clear who it’s from. -> end ; happy+4 ; bond:@ozu+15 ; keep:cheese ; log:Mrs. Ozu’s goat lives on your roof now. There was a burglary. The burglars are recovering.
> “She’s eaten nine of my socks.” => “Then she likes you,” says Mrs. Ozu. “She only ever ate three of my husband’s, and he was a saint.” -> end ; happy+4 ; bond:@ozu+15 ; keep:socks ; log:Mrs. Ozu’s goat lives on your roof now. She’s eaten nine of your socks. It’s an honour.
`},
{t:'The case of the Duchess',a:[9,88],p:'The village hall of {V}',d:'The goat’s been charged. She’s asked for you as her defence. That’s how Mrs. Ozu puts it.',b:`
# start
“Defendant: one goat,” the clerk reads out. “Charges: a wedding cake, a flag, the beard of a visiting merchant.”
“She only ate HALF the beard,” says Mrs. Ozu.
The merchant’s sitting in the front row with a scarf up to his nose. If he wins, Duchess goes to the butcher.
Duchess is standing in the dock. She’s eating the dock.
> “I’d like to question the merchant.” => “Where was your beard at the time?” “On my FACE!” “And what did it smell of?” A long pause. “...Hay,” says the merchant. There’s a murmur in the hall. -> plea ; keep:lawyer ; stat:intelligence+1 ; happy+3
> “I’d like to question the goat.” => You ask her if she’s sorry. She looks round the hall, at every single person. Then she burps. The clerk writes it down. -> plea ; keep:askgoat ; happy+4
> [kage:Put on your hat. The one with the shade.|Tell them about the burglars.] => [kage:Everybody stands up. Duchess doesn’t. She walks over and starts on the brim. You let her. That does more than any speech.|You tell them about the sack, the boot and the teeth. Somebody at the back starts clapping, and is told not to.] -> plea ; keep:hero ; rep+1
# plea
“She’s old,” says Mrs. Ozu suddenly. She’s stood up. You still can’t see her very well. “I’m old too. I also bite. When she comes over my fence in the morning, I know I’ve got to get up.”
It’s very quiet.
“If she isn’t there,” says Mrs. Ozu, “I don’t know that I’d bother.”
> Say nothing more. Sit down. => The merchant takes a long time pulling his scarf down. It really is only half. It doesn’t look too bad. “My mother had a goose,” he says to nobody. He withdraws the charge. -> witness ; bond:@ozu+10
> “She’ll pay for it. In cheese.” => The hall goes into a whisper. THE cheese? The merchant swallows. “How MUCH cheese?” he asks. -> witness ; bond:@ozu+8 ; keep:cheesedeal
# witness
“One more witness,” says the clerk wearily.
It’s a very small girl. She has to be put on a box. She’s holding on to the box.
“I’m scared of the dark,” she says, “and I go to school in the dark. And the goat goes with me.” She thinks hard. “She doesn’t go WITH me. She just happens to be going there. EVERY day.”
You didn’t know that. You look at the goat. The goat’s looking at the ceiling, extremely busy.
[goat.gavein:You think of all the mornings when she wasn’t lying outside your door. So that’s where.|goat.higher:You think of your fence, and which side of it is nearer to the school.|You think of all the mornings when nobody was on your roof. So that’s where.]
> “No further questions.” => Somebody in the third row’s blowing their nose. It’s the clerk. -> verdict ; happy+4
> “Did she ever eat anything of yours?” => “My sums,” says the girl. “They were wrong anyway.” -> verdict ; happy+5
# verdict
Not guilty. Except for the flag, that was on purpose, everybody could see that.
Outside in the sun, Duchess gives you a push from behind, right in the backs of your knees. It’s the warmest thing she’s got.
> Give her your sock. Of your own free will. => She takes it quite gently. She doesn’t eat it. She carries it home. -> end ; happy+6 ; bond:@goat+15 ; keep:sock ; log:You defended a goat in court. She was found not guilty, except for the flag.
> “We’re even.” => She eats your sleeve. You’re never even with a goat. -> end ; happy+6 ; bond:@goat+10 ; log:You defended a goat in court. She was found not guilty, except for the flag.
`},
{t:'Nobody on the roof',ok:1,a:[10,90],gap:3,p:'Your bed, at sunrise',d:'You woke up because it’s so quiet up there.',b:`
# start
?goat.sock| Your sock’s hanging on her horn, these days. She wears it like a medal.
No hooves. You lie there and listen. It’s a very quiet roof.
Over the fence, Mrs. Ozu’s shutters are closed. At this time of day they’ve been open for hours.
> Over the fence. Now. => You take it in one jump. You’ve had a good teacher. -> inside ; stat:speed+1
# inside
Mrs. Ozu’s sitting on the kitchen floor, quite awake and in a very bad temper. Her leg’s pointing the wrong way.
Next to her lies the goat. All night, by the look of it. All along her side, like a stove with horns.
“She wouldn’t go for help,” says Mrs. Ozu. “I TOLD her to. ‘Go and get next door,’ I said. She just lay down.”
“She’s right, too,” says Mrs. Ozu, more quietly. “It was a cold night.”
> Carry her to the healer. => She weighs about as much as a coat. The goat walks beside you the whole way, with her shoulder against your knee, and doesn’t eat a single thing. That’s when you get frightened. -> wait ; keep:carried ; bond:@ozu+15
> Fetch the healer here. Stay with the two of them. => You light the stove. You make tea. Duchess eats the tea leaves, and Mrs. Ozu says “Thank God,” and starts to cry. -> wait ; keep:stayed ; bond:@ozu+15
# wait
The healer’s hands are quick and he hums while he works, and Mrs. Ozu calls him something you’re not going to repeat.
Duchess has put her chin on the edge of the bed. She doesn’t take her eyes off him. When he pulls, and Mrs. Ozu cries out, there’s a sound of horns against wood.
“Would somebody,” says the healer carefully, “kindly hold the goat.”
> Hold the goat. => You put your arms round her neck. She’s trembling. She’s trembling all over, this beast that sent two burglars and a merchant packing. You feel it stop, very slowly. You aren’t sure if it’s hers or yours. -> after ; bond:@goat+12 ; heal+5
> “She’s only asking you to be careful.” => He looks at the goat. He looks at the horns. “I’ll be careful,” says the healer. He has never been so careful in his life. -> after ; happy+4
# after
The leg’s going to take until spring. “And who,” asks Mrs. Ozu, “is going to do the goat?”
They’re both looking at you. They’ve got the same eyebrows.
Every morning at five. Milking, mucking out, being bitten.
> “I am.” => By February you can make the cheese. By March you’re making it well. There’s always a bite missing, right in the middle. In spring Mrs. Ozu comes over the fence, on two sticks, very slowly. Over it. Not round it. “Well,” she says from the top, “I had to see what she sees in it.” -> end ; happy+10 ; heal+10 ; bond:@goat+20 ; stat:stamina+1 ; item:The best cheese in {V}=There’s one bite out of the middle. That’s the signature. ; log:You looked after Mrs. Ozu’s goat all winter. You can make cheese now.
> Knock a door through the fence. => It’s a small door. It’s the right height for a goat, and for Mrs. Ozu. Nobody ever shuts it. In the evening there are sometimes three of you at your stove now, and only one of you has got horns. -> end ; happy+10 ; heal+12 ; bond:@goat+15 ; bond:@ozu+15 ; log:There’s a small door in the fence now. In the evenings there’s a goat at your stove.
`}]);

/* ---- small children and a haunted cupboard ---- */
E.add('ghost',{i:'👻',gap:1,pr:4},[
{t:'The thing in the broom cupboard',a:[5,9],p:'The Academy of {V}, after dark',d:'Mugi, Teppei and Yayoi say it’s haunted. They need somebody who isn’t scared. They’re asking everybody.',b:`
# start
“It BREATHES,” says Mugi. He’s the smallest, and he’s got jam on him.
“It said my name,” says Yayoi.
“It said ‘hrrrrmmm’,” says Teppei.
“That’s nearly my name,” says Yayoi.
All four of you are lying on your stomachs in the Academy corridor. It’s dark. You’re really not allowed to be here. At the end there’s a broom cupboard. And it goes: hrrrrmmm.
> “I’m going in.” => Three pairs of eyes look at you as if you’d just turned into a legend. You’d quite like to take it back now. -> plan ; keep:brave ; stat:willpower+1
> “Mugi goes in. He’s the smallest. It won’t notice him.” => “I’ve got JAM on,” whispers Mugi in horror. “It’ll SMELL me!” That’s a good point. -> plan ; keep:mugi
> “We need a plan.” => Teppei’s got a plan. It’s a drawing. It’s mainly of Teppei. -> plan ; keep:plan ; happy+2
# plan
In the end you all go. In a line, everybody holding on to the shirt in front. Mugi’s got a wooden spoon.
Hrrrrmmm.
The door handle’s ice cold. Something in there scratches.
“If I die,” whispers Teppei, “Yayoi can have my beetle.”
“I don’t WANT your beetle.”
> Fling the door open! => A shape! Huge! White! With a HEAD LIKE A MOP! All four of you scream. The shape screams as well. -> corridor
> Knock. => It goes quiet. Then a very small, very tired voice says: “Occupied.” -> corridor ; keep:knocked ; happy+3
# corridor
Halfway there, Teppei stops. “I need the toilet,” he whispers.
“NOW?”
“It’s because of my legs. They’re scared.”
“Mine aren’t,” says Yayoi. Hers are knocking together. You can hear it.
On the wall there are all the old headmasters, in frames. They’re all looking at you. One of them’s got eyes that follow you.
> Stick your tongue out at him. => The others do it too, all in a row, very solemnly. It works. If you’ve stuck your tongue out at a headmaster, you’re hardly afraid of a cupboard any more. -> open ; happy+4 ; stat:willpower+1
> Take Teppei’s hand. => It’s sticky. He squeezes back. “It’s gone now,” he whispers. “The toilet.” You’d rather not know where. -> open ; happy+3 ; bond:@teppei+6
# open
It’s Mr. Sakichi, the caretaker. He’s sitting on an upturned bucket, in a blanket, with a night light. Behind him there’s a pillow.
“You LIVE here,” says Yayoi.
Mr. Sakichi goes red. The big, strict Mr. Sakichi, who’s got forty-one keys. “My house has got a leak,” he says. “And then it had a bigger leak. And then it was more of a pond.”
“Do you SNORE?” asks Mugi.
“I’ve been told so,” says Mr. Sakichi with dignity.
> “We won’t tell anybody.” => He looks at the four of you, one after another. You put your hands on your hearts. Mugi uses the spoon. -> end ; keep:secret ; happy+4 ; bond:@nuts+15 ; rep+1 ; log:You and your friends hunted the ghost in the Academy cupboard. It was the caretaker. It’s a secret.
> “But there’s got to be a ghost. Or else we screamed for nothing.” => Mr. Sakichi thinks. Then he pulls the blanket over his head. “Like this?” he says. “HRRRRMMM.” You run all the way home, screaming with joy. -> end ; keep:haunt ; happy+6 ; bond:@nuts+12 ; log:You and your friends hunted the ghost in the Academy cupboard. He’s agreed to go on being one.
`},
{t:'The roof brigade',ok:1,a:[6,13],p:'Mr. Sakichi’s house',d:'Mugi’s got a hammer. Yayoi’s got a list. Nobody’s asked a grown-up, and that’s the good thing about it.',b:`
# start
The house really is a pond. There’s a frog in the bed.
“We’re mending it,” says Yayoi. “It’s a surprise. I’ve made a list. One: roof. Two: finished.”
?miss1| (You weren’t there, the night they caught the ghost. Mugi’s told you all about it, about eleven times. There’s a spoon in it.)
Teppei’s brought his beetle. For the morale.
> Up on the roof. => From up here you can see how many holes there are. It’s really more of a hole with some roof in it. -> work ; keep:roof ; stat:stamina+1
> Get the frog out of the bed first. => The frog doesn’t want to go. You can see why. You make him a little pond out of a washing-up bowl. He looks at it. He gets back into the bed. -> work ; keep:frog ; happy+3
# work
You hammer. You mainly hammer thumbs. By noon the roof’s got eleven new boards, and four of them are doors.
[haunt:“HRRRRMMM,” goes Mugi down the chimney. Nobody can work for a while after that.|“What if he doesn’t LIKE it?” asks Mugi. Nobody’s thought of that.]
And then Teppei goes through. Just like that: Teppei, crash, no Teppei.
> “TEPPEI!” => “I’M IN THE BED,” shouts Teppei from below. “THERE’S A FROG.” -> rain ; happy+4
> Jump in after him. => You land beside him. The bed breaks. The frog looks at both of you like an innkeeper. -> rain ; hp-1 ; keep:jumped ; happy+3
# rain
Then it starts to rain. Of course it does.
You’re all standing under the new roof with your heads back. Drip, on Yayoi. Drip, on the frog. You stuff the holes with what you’ve got: Mugi’s sock. Teppei’s other sock. Yayoi’s list.
There’s one left, right over the bed. Nobody’s got any more socks.
> Your jersey. => It fits exactly. You’re freezing. You’re all standing there and listening. No drip. No drip. No drip. It’s the best sound in the world. -> home ; happy+5 ; stat:willpower+1
> “Mugi. The spoon.” => He looks at the spoon. It’s THE spoon. He gives it a kiss. Then he climbs on Teppei’s shoulders and pushes it into the hole himself, and salutes. -> home ; happy+6 ; bond:@mugi+8
# home
In the evening Mr. Sakichi’s standing at the gate with his forty-one keys and doesn’t say anything.
The roof’s crooked. It’s got four doors in it. One of them’s got a knocker.
“Is it all right?” asks Yayoi. “We can do it again.”
Mr. Sakichi sits down on the step. His keys jingle. He’s got his hand over his eyes.
> Sit down next to him. All of you. => “Nobody ever knocked on that cupboard before,” [ghost.knocked:he says to you|he says]. He never puts a proper roof on. When it rains he opens one of the doors and looks out. -> end ; happy+7 ; bond:@nuts+20 ; bond:@mugi+10 ; bond:@teppei+10 ; bond:@pim+10 ; item:Key number forty-two=It fits a broom cupboard at the Academy. Just in case. ; log:You mended Mr. Sakichi’s roof with your friends. It’s got four doors in it.
> “There’s a frog in your bed.” => “I know,” says Mr. Sakichi. “That’s Hideo.” And then he laughs, and it’s exactly the hrrrrmmm. -> end ; happy+8 ; bond:@nuts+18 ; bond:@mugi+10 ; bond:@teppei+10 ; bond:@pim+10 ; item:Key number forty-two=It fits a broom cupboard at the Academy. Just in case. ; log:You mended Mr. Sakichi’s roof with your friends. The frog stayed.
`}]);

/* ---- a Kage without a hat ---- */
E.add('hat',{i:'🎩',need:'kage',gap:3,pr:14},[
{t:'A nobody with noodles',a:[15,95],p:'The night market of {V}',d:'You’ve climbed out of your own office window. For one evening you’re nobody. It itches a bit.',b:`
# start
No hat. An old jacket. A false moustache, which was perhaps too much.
Nobody bows. Somebody steps on your foot and says “Watch it!” It’s heavenly.
At the noodle stall there’s one stool free. The cook puts a bowl in front of you without looking up. “You’re new,” she says. “What do you do?”
> “I push paper.” => “Poor thing,” says the cook, and gives you an extra egg. -> gossip ; happy+3
> “I’m between things.” => “Aren’t we all,” says the man next to you, and lifts his cup. You’ve never been so accepted in all your life. -> gossip ; happy+3
> “I’m the {kagename}.” => The whole stall roars with laughter. Somebody thumps you on the back so hard that the moustache slips. “And I’M the Fire Daimyo!” -> gossip ; happy+5 ; keep:toldtruth
# gossip
“That one up there,” says the cook, and points her ladle at your own window. The light’s on. You left it on so that nobody’d notice. “Never sleeps. Never eats. Somebody ought to have a word.”
“Mine’s been writing to them for two years,” says the man next to you. “About the well in Tanner’s Row. The water’s brown. Never got an answer.”
You’ve never seen a letter about a well.
> “What does it say in the letter?” => He knows it by heart. He says it to his noodles. By the end nobody at the stall’s laughing. -> walk ; keep:listened
> “Perhaps they never got it.” => He looks at you, quite kindly. “That’s what we tell the children,” he says. -> walk ; trauma+3 ; keep:children
# walk
You walk with him for a bit. He’s called Botan. He doesn’t ask why.
It’s a different village by night, when nobody’s got it ready for you. There’s a stair with a step missing. There’s washing hung out to dry that’s never quite going to dry. A child’s asleep on a doorstep next to a bucket, keeping a place in the queue for the pump.
From up there you can see the roofs. They’re lovely roofs.
> Count the things. => By the corner you’ve got eleven. By Tanner’s Row you’ve run out of fingers and started on his. “What are you counting?” asks Botan. “Work,” you say. -> well ; stat:perception+1 ; keep:counted
> Pick up the child and carry it indoors. => It doesn’t wake up. “Fourteen,” it says in its sleep. That’s its number in the queue. You stay and hold its place for a quarter of an hour, until the mother comes. Fourteen’s a good number. -> well ; heal+4 ; bond:@kota+4
# well
It’s midnight, and you’re standing in Tanner’s Row with your sleeves rolled up. The water really is brown.
“What are YOU doing here?” asks the man with the letters. He’s in his slippers.
“I couldn’t sleep,” you say. It’s even true.
> Climb down. => It’s a dead beam and forty years of mud. You both dig until sunrise. At the first light it runs clear, and he pours a bucket over your head for sheer joy. The moustache floats away. He goes completely silent. “Don’t kneel,” you say. “You’ll get your slippers wet.” -> end ; happy+9 ; heal+8 ; rep+4 ; keep:dug ; bond:@kota+15 ; log:You climbed out of your own office window and mended a well. The moustache is lost.
> Tomorrow morning, in the office: “WHERE are the letters about the well?” => There are forty-three of them. They were in the wrong drawer. It’s labelled “Small Things”. You carry the drawer to your own desk and never let anybody take it away again. -> end ; happy+6 ; heal+5 ; rep+3 ; keep:drawer ; bond:@kota+10 ; log:You climbed out of your own office window and came back with a drawer called “Small Things”.
`},
{t:'The usual, please',ok:1,a:[16,95],p:'The night market of {V}',d:'The cook hasn’t opened for three days. You’ve only noticed because you’re hungry. That bothers you.',b:`
# start
The stall’s dark. The stools are upside down. Next to them stands [hat.dug/hat.drawer:Botan from Tanner’s Row, in his slippers.|a man in slippers.]
?miss1| You’ve been coming here in secret for a while, in an old jacket. Nobody’s ever said anything. The egg’s always been extra.
“It’s her son,” he says. “He’s out on one of your, he’s on a mission. He ought to have been back on Sunday.”
You know the list. You signed it. It was one line among thirty.
> Go up to her door. Without the hat. => She opens. She’s got flour on her face from nothing at all. “You,” she says. “The paper-pusher. Come in, it’s cold.” -> kitchen ; keep:went
> Go and get the hat. Then go up. => When she sees the hat, she takes hold of the door frame. Hats only come for one reason. “No,” you say quickly, “no, no, I don’t know anything! I only thought, you ought to be allowed to shout at the right person.” -> kitchen ; keep:hatted
# kitchen
There’s a bowl on the table. It’s for him. She makes it fresh every evening and in the morning she throws it away.
“Does it, up there,” she asks, “do you people think about them? By name?”
> “Not enough.” => She nods. It isn’t forgiveness. It’s more as if you’d finally put a true thing on the table, and now it can be eaten round. -> names ; keep:notenough ; trauma+4
> Ask her his name. And what he’s like. => It takes half the night. He’s afraid of moths. He puts honey in soup. You’ve signed him off with one line, and he puts HONEY in SOUP. -> names ; keep:honey ; heal+4
# names
She clears the bowl away. She puts it back again.
“He was that small,” she says and shows you, over the table. “He wanted to be a frog. We had a talk about that.”
[hat.drawer:You think of a drawer. SMALL THINGS. There ought to be a much bigger one.|hat.dug:You’ve still got a bit of Tanner’s Row under your nails. It never quite comes out.|You turn your cup round. It’s got a chip. It’s the one you always get.]
Out in the street somebody goes by. You both stop breathing. The steps go on.
> Wash up with her. => There’s nothing to wash up. You wash it anyway. She washes, you dry. After the third time round, the plates are cleaner than on the day they were made. -> wait ; bond:@kota+3 ; heal+4
> Tell her about somebody YOU waited for. => You’ve never told that to anybody who bows to you. She listens with her chin in her hand. She doesn’t say “{kagename}” once. -> wait ; heal+8
# wait
Towards four there’s a noise on the stairs. Uneven. One foot, then a stick, then a foot.
You’re both on your feet.
“Mum?” says somebody out there. “Is there any soup?”
> Creep out through the kitchen. => On the stairs you hear a ladle fall. The next evening the stall’s open. Your bowl’s standing there already. There are two eggs in it. “So,” she says. “The usual, {kagename}?” She’s known since the moustache. -> end ; happy+10 ; heal+12 ; bond:@kota+8 ; keep:knew ; log:The cook at the night market has known who you are all along. There are two eggs in your soup.
> Stay. Pass the honey. => He stares at your face, spoon in mid-air. “Is that the...” “That’s the paper-pusher,” says his mother. “Eat.” From then on, you read the lists differently. Slower. One name at a time. -> end ; happy+10 ; heal+12 ; keep:lists ; log:The cook’s son came home. You read the mission lists one name at a time now.
`}]);

/* ---- somebody who can't throw ---- */
E.add('pupil',{i:'🎯',gap:2,need:'ninja'},[
{t:'She’s hit the teacher again',a:[24,80],p:'The practice ground',d:'There’s a child nobody can teach. They’ve run out of people to send her to. That leaves you.',b:`
# start
Thock.
“Sorry!” calls a voice.
The kunai’s sticking in the tree behind you, a hand’s width from your ear. The target’s in the other direction.
“That’s Tsubame,” says the Academy teacher. He’s got his arm in a sling. He’s already walking away. “All the best.”
She’s nine. She’s got a plaster on every finger, and glasses mended with string.
> “Show me again.” => She throws. You hear glass. A long way off somebody says a bad word. “I’m getting BETTER,” says Tsubame. -> why ; happy+3
> Lie down flat on the ground. “Now.” => “They all do that,” says Tsubame sadly. “You’re the first one who’s said it nicely.” -> why ; keep:flat ; happy+3
# why
You try everything. Left hand. Eyes shut. The eyes-shut one is the best so far, it only kills a pumpkin.
“Why do you want to be a ninja, anyway?” you ask on the third day, behind a wall.
“My brother was one,” says Tsubame. She’s picking at her plasters. “He never missed.”
WAS.
> “You’re not looking at the target. When you throw, you look at me.” => She goes red. “I look to see if you’re cross,” she says. -> rain ; keep:cross ; stat:perception+1
> “What was his name?” => “Itsuki,” says Tsubame. “Nobody ever asks that. They always go straight to being sorry.” -> rain ; keep:itsuki ; bond:@kae+6
# rain
On the fifth day it rains, and she comes anyway. She’s brought you a helmet. It’s a cooking pot.
You sit under the eaves and wait. She’s turning a kunai over and over between her fingers. She does it beautifully. She does everything beautifully until the moment when she lets go.
“They said I could work in the kitchen,” says the girl. “It’s nice in the kitchen. Everybody’s nice.”
She doesn’t say anything else. She says it about as cheerfully as somebody talking about a funeral.
> Put on the pot. “Five more.” => Bong. Bong. A yell from the neighbours. Bong. “You’ve got to stop LAUGHING,” she says, “I can’t aim when you’re laughing,” and she’s laughing so much herself that the last one goes into the well. -> see ; happy+5 ; bond:@kae+5
> “What do YOU want?” => She looks at the kunai. “I want it to go where he’d have put it,” she says. -> see ; bond:@kae+6 ; heal+3
# see
You take her glasses off her nose and look through them.
Everything’s crooked. Everything’s a hand’s width to the left.
“Whose are these?” you ask. But you already know.
“They’re his,” says Tsubame. “I can see him better with them.”
> Get her some of her own. Let her keep his in her pocket. => Thock. In the middle. Dead centre. She stands there and looks at it for a very long time. Then she takes the old pair out of her pocket and holds them up so that they can see. -> end ; happy+9 ; heal+8 ; rep+2 ; bond:@kae+25 ; keep:glasses ; log:You taught Tsubame, who never hit anything. It was the glasses.
> Move the target one hand’s width to the left. => Thock. In the middle. Tsubame screams so loudly that the birds go up. “It’s cheating,” she says later. “It’s aiming,” you say. She keeps the glasses. She learns to do the sum in her head. It makes her dangerous later on. -> end ; happy+9 ; heal+8 ; rep+2 ; bond:@kae+25 ; keep:leftwards ; log:You taught Tsubame, who never hit anything. You moved the target.
`},
{t:'Tsubame’s exam',ok:1,a:[27,85],gap:4,p:'The arena',d:'Tsubame’s got her Chūnin exam. She’s asked you not to come. She’s told you the time and the row.',b:`
# start
Row eleven. You’ve got a hat on, and a big scarf.
“I can SEE you,” calls Tsubame from the arena, thirty metres down. Of course she can. She sees everything these days.
?miss1| She’s the girl from down your street. She used to hit everything except the target. You never had time to show her, and she learnt it anyway, from a book, and she’s told you all about it.
Across from her: a boy like a wardrobe.
> Shout advice. => “DON’T,” yell Tsubame and eleven rows. -> fight1 ; happy+2
> Sit on your hands. => It’s the hardest thing you’ve done this year. You’ve got ten finger marks in your legs. -> fight1 ; stat:willpower+1
# fight1
She’s good. She’s so good. Kunai, kunai, wire, and the wardrobe’s on his knees, and she’s got one left, and she draws back her arm, and there it is, wide open: his throat.
And she looks up at you. In the middle of the throw. As she did when she was nine.
> Shake your head. => She lets go. It goes past his ear by a hand’s width. Exactly a hand’s width. She meant that one. -> sheet ; keep:shook ; bond:@kae+6
> Shut your eyes. It’s her throw. => You hear: thock. Then nothing. Then thousands of people breathing out. You open one eye. It’s in the ground between his feet. “I wasn’t looking to see if you were CROSS,” says Tsubame later. “I was looking to see if you’d LOOK.” -> sheet ; keep:shut ; bond:@kae+12
# sheet
The examiners put their heads together. They’re a long time about it. They’re writing.
Tsubame is standing in the middle of the big empty arena, picking at a plaster that isn’t there any more. The wardrobe’s been helped up. He won’t go. He’s standing beside her, about two heads taller, and doesn’t know what to do with his arms.
[pupil.glasses:On her nose there are the new glasses. In her breast pocket there’s a bulge. You know what’s looking out of it.|pupil.leftwards:She’s still got the crooked glasses on. She’s still doing the sum in her head. She’s still never wrong.|She pushes up her glasses. They’re mended with string.]
> Take off the hat and the scarf. => If she looks up now, she’s to see a face. She looks up. She pulls one. -> after ; bond:@kae+6 ; happy+3
> Go down there. It’s forbidden. => A guard says it’s forbidden. [kage:Then he sees who it is and studies the ceiling.|“Yes,” you say, and go down there. He’s got a daughter himself, he says to nobody.] -> after ; keep:wentdown ; bond:@kae+6
# after
She’s failed. “Lack of resolve,” it says on the sheet.
She’s sitting on the steps with you, legs stretched out. The wardrobe comes past, stops, bows so low that something in his jacket rips. Then he sits down too. He’s got buns.
“I had it,” says Tsubame. “I had it, and then I thought, he’s got somebody in row something, too.”
> “Row four. She fainted.” => “That’s my gran,” says the wardrobe. -> end ; happy+9 ; heal+10 ; bond:@kae+20 ; log:Tsubame failed her exam by a hand’s width. On purpose. You’ve never been so proud.
> Tear up the sheet. => “I NEED that,” says Tsubame. “For next year.” She sticks it back together with one of her plasters. The year after, she passes. On her forehead protector there’s a small scratch, right in the middle: a hand’s width, to scale. -> end ; happy+9 ; heal+10 ; bond:@kae+20 ; keep:next ; log:Tsubame failed her exam by a hand’s width. On purpose. The year after, she passed.
`},
{t:'To the left',a:[33,95],need:'!miss1',gap:6,p:'A roof in the rain',d:'Somebody’s been following you for three streets. You know who it is. She lets you know.',b:`
# start
“You’re getting slow,” says a voice from the chimney.
Captain Tsubame. New glasses, thin gold ones. And round her neck, on a string, an old crooked pair.
“I’ve got one now,” she says. “A pupil. They’ve run out of people to send him to.”
> “How bad?” => “He threw a shuriken,” says Tsubame, “and it came BACK.” -> roofs ; happy+4
> Lie down flat on the roof. => It takes her a moment. Then she has to hold on to the chimney with laughter. -> roofs ; happy+5
# roofs
You go over the roofs. She adjusts to your speed so tactfully that you’d hardly notice.
“You’re wheezing,” says Tsubame.
“I’m humming.”
[pupil.next:On her forehead protector there’s that small scratch, exactly in the middle. She’s had offers to have it polished out.|She’s got a row of scratches on her glasses case. One for every time she could have and didn’t. It’s a long row.] [pupil.itsuki:“I told him about Itsuki,” she says. “My boy. He asked what he was called. Straight out. Before I’d even got to the sad bit.”|“I never told you what my brother was called,” she says. “Itsuki.” She says it to the chimney. “It’s time somebody knew.”]
Below you the practice ground’s full of puddles. In the middle there’s a pumpkin with a shuriken in it.
> “I see you’ve started him on pumpkins.” => “He was aiming at the shed,” says Tsubame. -> boy ; happy+5
> Slow down. You’d like this roof to go on a bit. => She slows down too. She doesn’t ask. You taught her that one as well, it seems. -> boy ; heal+6 ; bond:@kae+4
# boy
He’s eight. He’s standing on the practice ground, and he’s angry with his own hands.
“Look,” whispers Tsubame. “He doesn’t look at the target. When he throws he looks...”
“At you,” you say.
“To see if I’m cross.” She swallows. “I don’t know what to do. I know EXACTLY what it is, and I don’t know what to do. What did you do?”
> “I asked your brother’s name.” => She’s quiet. Then she walks over the wet grass, all by herself, crouches down, and asks the boy something. You’re too far away. You can only see him look up. -> end ; happy+11 ; heal+14 ; bond:@kae+20 ; log:Tsubame has a pupil of her own now. She asked you what you did.
> “I hid behind a wall, mostly.” => “I REMEMBER,” says Tsubame. “I thought it was part of the training!” Something hits the wall between you. You both duck. It’s the happiest afternoon in years. -> end ; happy+12 ; heal+12 ; bond:@kae+20 ; log:Tsubame has a pupil of her own now. You hid behind the same wall.
`}]);
E.folk({kae:{n:'Tsubame'}});

/* ---- an old parent forgets ---- */
E.add('hands',{i:'🧤',w:{x:'parent'},gap:3,pr:12},[
{t:'{^x} has put the kettle in the cupboard',a:[24,75],ages:{x:[58,120]},p:'Your old home',d:'{^x} asked you twice today what day it is. The second time {x.he} laughed about it.',b:`
# start
The kettle’s in the cupboard with the coats. You find it because it’s dripping.
“Oh,” says {x}. “There it is.” {x.He} says it lightly. Then {x.he} looks at {x.his} hands, as if they’d played a trick on {x.him}.
> “I once put my forehead protector in the soup.” => It’s true. {^x} laughs, and for a moment it’s just a kettle. -> talk ; happy+2 ; keep:soup ; bond:x+4
> “Since when?” => “Since when what?” says {x}. And then, because {x.he} never was any good at lying to you: “Since autumn.” -> talk ; keep:autumn
# talk
“I know all the old things,” says {x}. “I know what you had on when you fell in the well. I know the name of the dog across the road. It’s only yesterday that’s got a hole in it.”
[x.hot:“And I’m NOT having it,” {x.he} says, and bangs on the table, and the spoons jump.|x.soft:“Don’t be sad,” says {x}. “I’m only telling you so that it doesn’t get you from behind.”|“It’s quite practical,” {x.he} says. “I’ve been surprised by the same cake three days running.”]
> “Then we’ll write it down.” => You write little notes. KETTLE: HERE. STAIRS: CAREFUL. On the inside of the front door {x} sticks one of {x.his} own. It just says your name. “That one’s not because I’d forget,” says {x}. “It just looks nice there.” -> walk ; keep:notes ; bond:x+8
> “Tell me the old things, then. All of them. In order.” => It takes all winter, every Sunday. You had no idea there was a dance in it. And a broken window. And somebody called Hiro whom nobody talks about, and now you know why. -> walk ; keep:stories ; bond:x+10 ; heal+5
# walk
In the evening you go for a walk together, once round the village. {^x} knows the way. {^x} knows every stone.
At the corner {x.he} stops. {x.He} looks left. {x.He} looks right. {x.His} hand gropes about in the air a bit, and finds your sleeve.
{x.He} used to have YOU by the sleeve. Just here. Because of the carts.
> Take {x.his} hand. Look left and right for {x.him}. => “Nothing coming,” you say. “Good,” says {x}, and gives your hand a squeeze. Three short ones. It’s what {x.he} always did outside the Academy. -> end ; bond:x+12 ; happy+3 ; heal+5 ; keep:squeeze ; mem:x=You took {x.his} hand at the corner, because of the carts. ; log:{^x} is starting to forget things. You go for a walk every evening now.
> “Which way shall we go today?” As if it were a choice. => {^x} thinks. “Left,” {x.he} decides, very firmly. Left’s wrong. You go left. It’s a beautiful evening. You see parts of {V} you never knew. -> end ; bond:x+12 ; happy+5 ; heal+5 ; keep:left ; mem:x=You went left together, and it was wrong and lovely. ; log:{^x} is starting to forget things. You go for a walk every evening now, and sometimes you go left.
`},
{t:'Who are you, then?',ok:1,a:[26,80],ages:{x:[60,130]},p:'Your old home',d:'{^x} has got visitors today. The visitor’s you.',b:`
# start
{^x} opens the door, very politely, with {x.his} good jacket on.
“How nice,” says {x}. “Have you come far?”
You’ve got the soup in your hand. It smells the way it’s always smelt. {x.He} looks at you, friendly and curious, and there’s nobody in there you’d know.
> “From round the corner.” => “Then you’ll know my [she:daughter|son]!” says {x}, delighted. -> proud ; keep:stranger
> “It’s me.” => You can see {x.him} look for it. {x.He} looks everywhere. It’s dreadful to watch, it’s like somebody going through their pockets at a gate. “Of course,” says {x} kindly. {x.He} didn’t find it. -> proud ; keep:itsme ; trauma+4
# proud
{^x} pours the tea. {x.His} hands still know how. “I’ve got a [she:daughter|son], you know,” {x.he} says, and leans over, as if it were a secret.
“[she:She|He]’s got such a stubborn head. [kage:And you won’t believe it: {kagename}! MINE!|ninja:Out there every day, in all weathers. A ninja. I can’t sleep, but I don’t say so.|And such a good heart. You mustn’t tell [she:her|him]. It’d go straight to [she:her|his] head.]”
{x.He}’s never told you that. Not in all these years. Now {x.he}’s telling somebody.
> “[she:She|He] sounds nice.” => “[she:She|He]’s IMPOSSIBLE,” says {x}, glowing. {x.He} tells you about the time you fell in the well. {x.He} does all the voices. You laugh till you cry, and nobody can tell which is which. -> photo ; bond:x+8 ; heal+12 ; happy+4
> “What would you like to tell [she:her|him]?” => {^x} gives it a lot of thought. [x.hot:“That I only shouted because I was frightened.”|x.soft:“That it was enough. That [she:she|he] was always enough.”|“That [she:she|he] still owes me a window,” says {x}. And then: “And that I’d give [she:her|him] every window in the house.”] -> photo ; bond:x+8 ; heal+18
# photo
“Wait,” says {x}, “I’ll show you.” {x.He} goes to the drawer. {x.He} knows which one. There’s a small tin in there.
In the tin: a milk tooth. A very bad drawing of a dog. A bill for a window.
“[she:She|He] did all that,” says {x}. {x.He} puts them down in front of you one after another, like treasure. {x.His} fingers are quite sure of themselves.
[hands.stories:You know the story that goes with each of them. {x.He} told you all of them, that winter. Now you tell them back, one by one, and {x} nods as if you’d passed an exam.|You’d no idea that {x.he}’d kept the bill.]
> “That’s supposed to be a dog?” => “It’s a HORSE,” says {x}, scandalised. It IS a horse. You’d forgotten that. You were four, and it was a horse. {x.He}’s the only person in the world who still knows. -> dusk ; happy+5 ; heal+6
> Hold the tooth for a moment. => It weighs nothing. {^x} watches your hand. “Careful,” {x.he} says. “I promised [she:her|him] I’d look after that.” -> dusk ; heal+8
# dusk
It’s getting dark. You’ve got to go. In the hall you put on your shoes. There’s [hands.notes:a note on the door, with your name on it. It’s got quite yellow.|an old coat hook at the height of your hip. Yours.]
{^x} comes with you to the door. Somebody’s coming down the road with a cart.
And {x.his} hand shoots out and grabs you by the sleeve.
“LOOK LEFT!” says {x}.
> Look left. => The cart rattles past. {^x} still has you by the sleeve. {x.He} looks at {x.his} own hand. Then at you. “{S}?” {x.he} says. “How long have you been here?” “I’ve only just come,” you say. -> end ; bond:x+15 ; happy+8 ; heal+15 ; mem:x=“Look left!” {x.he} said, and knew you again. ; log:{^x} didn’t recognise you all afternoon. Then a cart came.
> Squeeze {x.his} hand. Three short ones. => It’s quiet for as long as it takes a cart to go by. Then there’s an answer. One. Two. Three. -> end ; bond:x+15 ; happy+8 ; heal+15 ; mem:x=Three short squeezes, and {x.he} squeezed back. ; log:{^x} didn’t recognise you all afternoon. But {x.his} hand did.
`}]);

/* ---- growing old ---- */
E.add('bench',{i:'🪑',gap:3,pr:6},[
{t:'The bench by the well',a:[58,130],p:'The bench by the well, {V}',d:'There’s a bench by the well where the old people sit. You’ve only sat down because of your shoe. Honestly.',b:`
# start
You’ve got a stone in your shoe. That’s the only reason.
“Aha,” says the left-hand end of the bench.
“Told you,” says the right-hand end. “I said spring. You said somebody like that would hold out till autumn.”
A coin changes hands across your lap. They’ve been BETTING on you.
> “I’m only here because of my shoe.” => “It was my hip,” says the left-hand one. She’s got a face like a walnut and she’s knitting something with too many arms. “It’s always only something.” -> sit ; keep:shoe ; happy+2
> “What was the stake?” => “A bun.” You demand a third of the bun. It’s granted. You’re in. -> sit ; keep:bun ; happy+4
# sit
The left-hand one’s called Masa. She used to blow up bridges. The right-hand one’s called Goro. He used to build them. They’ve been arguing for thirty years about one in particular.
Three young ninja jump across the roofs. One of them slips and catches himself.
“Six,” says Goro. “Four,” says Masa. They look at you.
> “Three. He looked down.” => A respectful pause. “Oh,” says Masa, “[she:she|he]’s GOOD.” -> morning ; stat:perception+1 ; keep:strict
> “Ten. He got up again.” => “Another soft one,” grumbles Goro, and moves up to make more room for you. -> morning ; keep:softy ; happy+3
# morning
You come back the next day. Because of the other shoe.
There are rules. Whoever’s got the sun has to say who’s coming. Whoever’s got the well has to say good morning first. Nobody says “in my day”. Whoever says it buys the buns.
“In my,” begins Goro, about once an hour, and stops, and goes purple.
[kage:People bow as they go by. “Stop that,” Masa calls after them, “it makes a draught.”|A captain walks past, very important. “His mother still cuts his toenails,” says Masa, without moving her lips.]
> “In MY day...” => They fall on you like wolves. You buy the buns. It was worth it. It’s the first thing you’ve bought in years that you didn’t need. -> job ; happy+5
> Say good morning to somebody who never gets one. => It’s the man who empties the drains. He stops with his cart. He looks behind him. “Me?” he says. The next day he’s combed his hair. -> job ; heal+5 ; happy+3
# job
Towards evening a girl comes by, about ten, crying in the way that isn’t meant to be seen. She sits down on the edge of the well with her back to you.
Goro looks at Masa. Masa looks at you. It turns out that THIS is what the bench is for.
“New one goes first,” says Masa.
> Say: “I’ve got a stone in my shoe and I can’t get down there. Would you mind?” => She wipes her nose and kneels down, and while she’s fiddling with the laces it all comes out, by itself, to the shoe. You just hold your foot still. -> end ; happy+7 ; heal+10 ; keep:shoeTrick rin ; bond:@rin2+15 ; stat:willpower+1 ; log:You’ve got a place on the bench by the well now. It’s only because of your shoe.
> Hold out your bit of bun without a word. => She eats it. She doesn’t say what’s wrong. But she comes back tomorrow. And the day after that. You start buying two. -> end ; happy+7 ; heal+8 ; keep:bunTrick rin ; bond:@rin2+15 ; log:You’ve got a place on the bench by the well now. You buy two buns.
`},
{t:'The bridge, once and for all',a:[60,130],p:'A bridge that isn’t there',d:'Masa and Goro want to know who was right. You’re to be the judge. It’s two days on foot. Together you’re over two hundred.',b:`
# start
“It would have held,” says Goro.
“It would NOT have held,” says Masa. “That’s why I hardly had to blow it up.”
Two days’ walk. Three sticks, one flask, [bench.shoe:and your shoe|and a bag of buns]. Masa’s got something in her knitting bag that ticks.
> “What’s that ticking?” => “A sock,” says Masa. -> road ; happy+4
> Don’t ask. => It’s the wisest thing you’ve done in years. You walk on the other side of the road. -> road ; stat:intelligence+1
# road
In the evening three boys with knives are standing on the road. “Money,” says the biggest one.
You look at one another. Goro sighs. Masa puts down her bag, very gently.
> “Six,” you say. “You’ve got your weight on the wrong foot.” => “Four,” says Goro. “And you NEVER stand in front of the sun.” After half an hour they’re standing properly. After an hour they’re carrying your bags. -> bridge ; happy+6 ; keep:taught ; rep+1
> Show them what you used to be. -> bridge / bridge2 ; fight:The boy with the biggest knife
# bridge2
You’re sitting in the road. It was a very short fight. “You’re seventy!” says the boy, horrified. “I didn’t WANT that! Are you all right?” He carries you the rest of the way on his back.
> “Left a bit,” you say from up there. -> bridge ; hp-3 ; happy+4 ; keep:carried
# bridge
Two stumps of stone on either side of a river. Between them, nothing. For forty years.
Goro walks up to the edge. He puts his hand on his stone as if it were a horse.
Masa’s standing on the other side of you. “There were eleven people on it,” she says. “Ours. I had the fuse in my hand, and they told me to. And I didn’t light it until the last one was off. They took my rank away for that.”
Goro doesn’t turn round. “I was number eleven,” he says.
You can hear the river.
“You never SAID,” says Masa.
“You never ASKED,” says Goro.
> Take a step back. Look at the river. => Behind you, two people are being quiet who haven’t been quiet for thirty years. When you turn round again, they’re holding hands. They’re both looking in different directions, very annoyed about it. -> end ; happy+10 ; heal+14 ; keep:judge ; log:You went with Masa and Goro to a bridge that isn’t there any more. You weren’t needed as the judge.
> “It held,” you say. “That’s my ruling.” => “HA!” says Goro. “Overruled!” says Masa. They argue the whole two days home. But they’re arguing arm in arm now. -> end ; happy+11 ; heal+12 ; keep:judge ; log:You ruled that the bridge had held. Masa and Goro are arguing arm in arm now.
`},
{t:'New one goes first',ok:1,a:[63,140],p:'The bench by the well, {V}',d:'Somebody’s standing by the bench, very straight, and says it’s only because of a shoe.',b:`
# start
The left-hand end of the bench is empty, today. Masa’s got a cold. She’s sent her knitting to hold her place. It’s still ticking.
In front of you there’s somebody with grey temples and a very straight back. You know that walk. You taught half the village that walk by shouting numbers at it.
“I’m only here because of my shoe,” says the somebody.
Goro slides a coin over to you. You said spring.
> “Aha.” => It just comes out. It’s a wonderful word. You’ve been waiting years to be allowed to say it. -> rules ; happy+5
> Move over. => There’s a hollow in the wood by now. It’s got your shape. You move over next to it. -> rules ; happy+3 ; bond:@rin2+3
# rules
“There are rules,” you say.
“I’m not staying,” says the one with the straight back.
“Of course not,” say you and Goro.
You explain the rules. The sun, the well, the good mornings. There’s a pause.
“In my day,” says the new one.
[bench.judge:“HA!” shouts Goro. He’s got a very loud voice since the business with the bridge. You can hear Masa laughing three streets away, with her cold.|“HA!” shouts Goro, so loudly that the pigeons go up. Three streets away you can hear Masa laughing, with her cold.]
> “Two with sesame, one without.” => The new one goes off to the baker’s, very stiff. Comes back with four. “In case somebody comes by,” says the new one to the sky. You look at Goro. That one’s got talent. -> girl ; happy+5
> Point at the captain going past. “Well? What do you see?” => A long, professional look. “Bad knee, left,” says the new one. “New boots. In love.” Goro whistles through the gap in his teeth. -> girl ; happy+5 ; stat:perception+1
# girl
The girl from the well comes by. She isn’t a girl any more. She’s got a headband on, and somebody small by the hand.
[bunTrick:She puts two buns on your knee without a word.|shoeTrick:She kneels down in front of you and does up your lace. You can still do it yourself. You’ve never told her.|She nods to you. She’s seen you here so often that you’re something like a landmark.]
“This one here won’t say what’s wrong,” she says, over the little one’s head. “I thought, I’d bring him to the bench.”
You look at Goro. Goro looks at the ticking sock. Then you both look at the one with the straight back.
> “New one goes first.” => It’s terrible to watch. They try it with a speech. The little one looks at you, over the top of it, and rolls his eyes. You wink. Something in his face lets go. -> end ; happy+11 ; heal+15 ; bond:@rin2+15 ; log:There’s a new one on the bench by the well. You said “Aha”.
> Hold out your foot. “I’ve got a stone in my shoe.” => He kneels down and starts to tell the shoe. The sun’s on the wall. Somewhere above you, somebody’s jumping from roof to roof. He slips. He catches himself. “Ten,” you say, without looking up. -> end ; happy+12 ; heal+16 ; bond:@rin2+12 ; log:Somebody small told your shoe everything. You sat still. It’s a skill.
`}]);
E.folk({rin2:{n:'The girl from the well'}});
})();
